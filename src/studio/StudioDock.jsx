import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Expand, Fold, X } from "./PenIcons.jsx";
import { readStored, writeStored } from "../lib/storage.js";
import { AnimatePresence, animate, motion, SPRING, useIsPresent, useMotionValue } from "../motion/index.js";
import { Doodle } from "./StudioIcons.jsx";

export const tools = ["wallpapers", "sound", "music", "journal"];

function ToolPanel({ active, t, close, reduced, children }) {
  const heading = useRef(null);
  const present = useIsPresent();
  const pull = useMotionValue(0);
  const index = tools.indexOf(active);
  const folded = reduced ? { opacity: 0 } : { opacity: 0, scale: .84, x: -12 };

  useLayoutEffect(() => {
    pull.set(0);
    heading.current.focus({ preventScroll: true });
  }, [active, pull]);

  return <motion.dialog className="studio-sheet tool-panel" id="studio-tool" open inert={!present}
    aria-labelledby="tool-title" data-tool={active} layout={!reduced} layoutDependency={active}
    style={{ "--center": (index + .5) / tools.length }}
    initial={folded} animate={{ opacity: 1, scale: 1, x: 0 }}
    transition={{ ...SPRING.press, opacity: { duration: .14 } }}
    exit={{ ...folded, transition: { duration: .15 } }}>
    <motion.div style={{ y: pull }}>
      <motion.div className="studio-row tool-heading"
        onPan={(_, info) => { if (!reduced) pull.set(Math.max(0, info.offset.y) * .6); }}
        onPanEnd={(_, { offset, velocity }) => {
          if (offset.y > 65 || (offset.y > 16 && velocity.y > 450)) close();
          else animate(pull, 0, SPRING.press);
        }}>
        <h2 id="tool-title" ref={heading} tabIndex={-1}><Doodle name={active} />{t[active]}</h2>
        <button className="ink-icon" onClick={close} aria-label={t.close}><X size={20} /></button>
      </motion.div>
      <motion.div className="tool-content" key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ duration: .19, delay: .04 }}>{children}</motion.div>
    </motion.div>
  </motion.dialog>;
}

// The panel and its four triggers share one focus area. A modal on the panel
// alone would make the other three tools unreachable until it closed.
export function StudioDock({ active, show, label, t, soundOn, musicOn, reduced, children }) {
  const dock = useRef(null);
  const previous = useRef(null);
  const [hover, setHover] = useState("");
  const [folded, setFolded] = useState(() => readStored("cafe-focus-sidebar", "open", () => true) === "closed");
  const hidden = folded && !active;
  const close = () => show("");

  useLayoutEffect(() => {
    if (active) {
      previous.current = dock.current.querySelector('[aria-expanded="true"]');
      dock.current.scrollIntoView({ block: "nearest" });
    } else {
      const trigger = previous.current;
      if (trigger) (trigger.isConnected ? trigger : dock.current.querySelector(".fold-dock")).focus({ preventScroll: true });
    }
  }, [active]);

  useEffect(() => {
    if (!active) return;
    function dismiss(event) {
      if (event.key === "Escape" && !event.isComposing) {
        event.preventDefault();
        show("");
      }
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [active, show]);

  return <div className="studio-tray" data-folded={hidden}>
    {active && <div className="tool-backdrop" onClick={close} aria-hidden="true" />}
    <AnimatePresence>
      {active && <ToolPanel active={active} close={close} t={t} reduced={reduced}>{children}</ToolPanel>}
    </AnimatePresence>
    <motion.nav className="studio-dock" ref={dock} aria-label={label} onPointerLeave={() => setHover("")}
      layout={reduced ? false : "size"} transition={SPRING.press}>
      {!hidden && tools.map((key) => <motion.button key={key} onClick={() => show(active === key ? "" : key)}
        onHoverStart={() => setHover(key)} whileTap={{ scale: .94 }} transition={SPRING.press}
        aria-label={t[key]} data-tip={t[key]}
        aria-haspopup="dialog" aria-expanded={active === key} aria-controls={active === key ? "studio-tool" : undefined}
        data-on={key === "sound" ? soundOn : key === "music" && musicOn}>
        {(hover || active) === key && <motion.span className="dock-lens" layoutId="dock-lens"
          transition={SPRING.press} />}
        <motion.span className="tool-icon" animate={!reduced && hover === key ? { y: -3, scale: 1.13 } : { y: 0, scale: 1 }}
          transition={SPRING.press}><Doodle name={key} /></motion.span>
      </motion.button>)}
      <button className="fold-dock" aria-label={hidden ? t.expand : t.fold} data-tip={hidden ? t.expand : t.fold}
        aria-expanded={!hidden} onClick={() => {
          close();
          setHover("");
          setFolded(!hidden);
          writeStored("cafe-focus-sidebar", hidden ? "open" : "closed");
        }}>{hidden ? <Expand /> : <Fold />}</button>
    </motion.nav>
  </div>;
}
