#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
output="${1:-.local/mac}"
app="$output/Focus Studio.app"
build=$(mktemp -d "${TMPDIR:-/tmp}/studio.XXXXXXXX")
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources" "$build/Studio.iconset" .local/swift-cache
swiftc -module-cache-path .local/swift-cache -parse-as-library -target "$(uname -m)-apple-macos13.0" -O macOS/FocusStudio.swift -o "$app/Contents/MacOS/FocusStudio"
swift -module-cache-path .local/swift-cache macOS/icon.swift public/icons/studio-ink.svg "$build/Studio.iconset"
iconutil -c icns "$build/Studio.iconset" -o "$app/Contents/Resources/Studio.icns"
cp macOS/Info.plist "$app/Contents/Info.plist"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
ditto -c -k --keepParent "$app" "$output/Focus-Studio-Mac.zip"
