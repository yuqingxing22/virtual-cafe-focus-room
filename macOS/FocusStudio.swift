import Cocoa
import WebKit
import UniformTypeIdentifiers

private let site = URL(string: "https://cafe.tempomyplanner.com/")!
private let check = CommandLine.arguments.contains("--check")
private let zh = Locale.preferredLanguages.first?.hasPrefix("zh") == true
private func text(_ en: String, _ cn: String) -> String { zh ? cn : en }

@main @MainActor
final class Studio: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, NSWindowDelegate {
    static func main() {
        let app = NSApplication.shared
        let delegate = Studio()
        app.delegate = delegate
        app.setActivationPolicy(check ? .accessory : .regular)
        withExtendedLifetime(delegate) { app.run() }
    }

    private var window: NSWindow!
    private var web: WKWebView!
    private var item: NSStatusItem!
    private var desktop = false
    private var pinAfterExit = false
    private var lastFrame = NSRect.zero
    private let title = "Focus Studio"

    func applicationDidFinishLaunching(_ notification: Notification) {
        let config = WKWebViewConfiguration()
        if check { config.websiteDataStore = .nonPersistent() }
        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.uiDelegate = self
        let frame = NSScreen.main!.visibleFrame
        let size = NSSize(width: min(frame.width * 0.9, 1390), height: min(frame.height * 0.9, 900))
        window = NSWindow(contentRect: NSRect(origin: .zero, size: size), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = title
        window.contentView = web
        window.minSize = NSSize(width: 360, height: 600)
        window.isReleasedWhenClosed = false
        window.delegate = self
        window.center()
        if !check {
            makeMenus()
            showStudio()
        }
        refresh()
    }

    private func makeMenus() {
        let app = NSMenu()
        app.addItem(withTitle: text("Show studio", "打开工作室"), action: #selector(showStudio), keyEquivalent: "1")
        app.addItem(withTitle: text("Pin behind desktop icons", "铺到桌面图标下方"), action: #selector(pin), keyEquivalent: "2")
        app.addItem(.separator())
        app.addItem(withTitle: text("Reload studio & wallpapers", "重新载入工作室和壁纸"), action: #selector(refresh), keyEquivalent: "r")
        app.addItem(withTitle: text("Quit Focus Studio", "退出 Focus Studio"), action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        for entry in app.items { entry.target = entry.action == #selector(NSApplication.terminate(_:)) ? NSApp : self }
        let menu = NSMenu()
        menu.addItem(withTitle: title, action: nil, keyEquivalent: "").submenu = app
        let edit = NSMenu(title: text("Edit", "编辑"))
        for (label, action, key) in [
            (text("Undo", "撤销"), "undo:", "z"), (text("Cut", "剪切"), "cut:", "x"),
            (text("Copy", "复制"), "copy:", "c"), (text("Paste", "粘贴"), "paste:", "v"),
            (text("Select All", "全选"), "selectAll:", "a")
        ] { edit.addItem(withTitle: label, action: NSSelectorFromString(action), keyEquivalent: key) }
        menu.addItem(withTitle: edit.title, action: nil, keyEquivalent: "").submenu = edit
        NSApp.mainMenu = menu
        item = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        item.button?.image = NSApp.applicationIconImage
        item.button?.imageScaling = .scaleProportionallyDown
        item.button?.toolTip = title
        item.menu = app.copy() as? NSMenu
    }

    @objc func refresh() {
        web.load(URLRequest(url: site.appending(queryItems: [URLQueryItem(name: "desktop", value: "mac")]), cachePolicy: .reloadIgnoringLocalCacheData))
    }

    @objc func pin() {
        guard !desktop else { return }
        if window.styleMask.contains(.fullScreen) {
            pinAfterExit = true
            window.toggleFullScreen(nil)
            return
        }
        let screen = window.screen ?? NSScreen.main!
        lastFrame = window.frame
        desktop = true
        window.styleMask = .borderless
        window.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
        window.level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.desktopWindow)) + 1)
        window.ignoresMouseEvents = true
        window.setFrame(screen.frame, display: true)
        window.orderFrontRegardless()
        web.evaluateJavaScript("document.documentElement.dataset.desktop = 'pinned'")
    }

    @objc func showStudio() {
        if desktop {
            desktop = false
            window.ignoresMouseEvents = false
            window.level = .normal
            window.collectionBehavior = []
            window.styleMask = [.titled, .closable, .miniaturizable, .resizable]
            window.title = title
            window.setFrame(lastFrame, display: true)
            web.evaluateJavaScript("delete document.documentElement.dataset.desktop")
        }
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationDidChangeScreenParameters(_ notification: Notification) {
        if desktop, let screen = window.screen ?? NSScreen.main { window.setFrame(screen.frame, display: true) }
    }

    func windowDidExitFullScreen(_ notification: Notification) {
        if pinAfterExit { pinAfterExit = false; pin() }
    }

    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        showStudio()
        return true
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    // Keep the app on its own origin. User-initiated links open in the default browser.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if action.targetFrame?.isMainFrame == false ||
            (action.targetFrame != nil && url.scheme == "https" && url.host == site.host && url.port == nil) {
            decisionHandler(.allow)
        } else {
            if action.navigationType == .linkActivated && url.scheme == "https" { NSWorkspace.shared.open(url) }
            decisionHandler(.cancel)
        }
    }

    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        guard frame.isMainFrame, frame.securityOrigin.host == site.host, !desktop else { completionHandler(nil); return }
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.jpeg, .png, .webP]
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.canChooseDirectories = false
        panel.beginSheetModal(for: window) { result in completionHandler(result == .OK ? panel.urls : nil) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if desktop { webView.evaluateJavaScript("document.documentElement.dataset.desktop = 'pinned'") }
        if check {
            DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
                webView.evaluateJavaScript("!!document.querySelector('.studio .studio-dock') && !!window.indexedDB") { result, error in
                    print("WKWebView / Studio / IndexedDB", result ?? "unavailable", error?.localizedDescription ?? "")
                    exit(result as? Bool == true ? 0 : 1)
                }
            }
        }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code == NSURLErrorCancelled { return }
        if check { print(error.localizedDescription); exit(1) }
        showStudio()
        let alert = NSAlert()
        alert.messageText = text("Connect to the internet to open Focus Studio.", "请联网后打开 Focus Studio。")
        alert.addButton(withTitle: text("Try again", "重试"))
        alert.addButton(withTitle: text("Quit", "退出"))
        alert.beginSheetModal(for: window) { reply in
            if reply == .alertFirstButtonReturn { self.refresh() } else { NSApp.terminate(nil) }
        }
    }
}
