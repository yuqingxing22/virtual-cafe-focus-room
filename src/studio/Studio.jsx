import { lazy, Suspense, useEffect, useState } from "react";
import {
  ChevronLeft, ChevronRight, CloudRain, Maximize, Minimize, Moon, Pause, PencilLine, Play,
  RotateCcw, Settings, SlidersHorizontal, Square, Sun, Volume2, VolumeX,
} from "lucide-react";
import { STUDIO_COPY } from "../data/copy.js";
import { useFocusSession } from "../hooks/useFocusSession.js";
import { useLanguage } from "../hooks/useLanguage.js";
import { formatTime } from "../lib/format.js";
import { usePrefersReducedMotion } from "../lib/reducedMotion.js";
import { readStored, writeStored } from "../lib/storage.js";
import { fade, motion, pressable, SPRING } from "../motion/index.js";
import { StudioDock, tools } from "./StudioDock.jsx";
import { Doodle } from "./StudioIcons.jsx";
import { StudioMusic, useStudioMusic, VideoPlayer } from "./StudioMusic.jsx";
import { Sheet, Duration, Journal, Preferences, StudioMixer, Wallpapers } from "./StudioPanels.jsx";
import { ROOMS, useStudioSound } from "./useStudioSound.js";

const InkEffects = lazy(() => import("./InkEffects.jsx"));
const modes = { focus: 25, short: 5, long: 15 };

function IconButton({ label, children, ...props }) {
  return <motion.button className="ink-icon" type="button" aria-label={label} title={label}
    whileTap={{ scale: .91 }} transition={SPRING.press} {...props}>{children}</motion.button>;
}

function Artwork({ t, sound, playing, animated, gallery }) {
  const { room, index, choose } = sound;
  const shift = (delta) => choose(ROOMS[(index + delta + ROOMS.length) % ROOMS.length]);
  const Icon = { morning: Sun, day: CloudRain, night: Moon }[room.slot];
  return <figure className="studio-art">
    <div className="studio-picture">
      <motion.div className={Number(room.id) < 4 ? "wide-art" : ""} key={room.id}
        variants={fade} initial="hidden" animate="shown">
        <img src={room.src} alt={t.rooms[index]} draggable="false" fetchPriority="high" />
        {animated && <Suspense fallback={null}>
          <InkEffects id={room.id} rain={sound.layerMix.rain} playing={playing} />
        </Suspense>}
      </motion.div>
    </div>
    <figcaption>
      <IconButton label={t.prev} onClick={() => shift(-1)}><ChevronLeft /></IconButton>
      <button className="art-name" onClick={gallery} aria-live="polite">
        <Icon aria-hidden="true" size={21} />{t.rooms[index]}
      </button>
      <IconButton label={t.next} onClick={() => shift(1)}><ChevronRight /></IconButton>
    </figcaption>
  </figure>;
}

function readLengths() {
  const result = { ...modes };
  for (const key of Object.keys(modes)) {
    result[key] = Number(readStored("cafe-focus-studio-" + key, String(modes[key]),
      (value) => Number.isInteger(Number(value)) && value >= 5 && value <= 180));
  }
  return result;
}

export default function Studio({ restored }) {
  const { copy, lang, setLang } = useLanguage();
  const t = STUDIO_COPY[lang];
  const [panel, show] = useState("");
  const tool = tools.includes(panel) ? panel : "";
  const close = () => show("");
  const [full, setFull] = useState(Boolean(document.fullscreenElement));
  const [animated, setAnimated] = useState(() => readStored("cafe-focus-motion", "on", () => true) !== "off");
  const reduced = usePrefersReducedMotion();
  const [scene, setScene] = useState(restored ? "focus" : "idle");
  const [mode, setMode] = useState(restored?.studioMode || "focus");
  const [nextMode, setNextMode] = useState(null);
  const [lengths, setLengths] = useState(() =>
    restored ? { ...readLengths(), [restored.studioMode]: restored.minutes } : readLengths());
  const [task, setTask] = useState(restored?.task ?? "");
  const minutes = lengths[mode];
  const busy = scene === "focus";
  const done = scene === "complete";
  const sound = useStudioSound(restored);
  const music = useStudioMusic();
  const session = useFocusSession({
    restored, scene, setScene,
    plan: { task, seat: sound.room.seat, drink: null, minutes, studioMode: mode },
    sound: { ...sound, stopAudio: () => { sound.stopAudio(); music.stop(); } },
  });
  const time = formatTime(busy ? session.remaining : minutes * 60);
  const running = session.isRunning;
  const startLabel = busy ? (running ? copy.pause : copy.resume) : done ? t.again :
    (mode === "focus" ? t.start : t.restStart);

  useEffect(() => {
    document.title = busy ? time + " · " + (task.trim() || t[mode]) : "Focus Studio · " + copy.appName;
  }, [busy, time, task, t, mode, copy]);
  useEffect(() => {
    const sync = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  useEffect(() => { writeStored("cafe-focus-motion", animated ? "on" : "off"); }, [animated]);

  function start() {
    if (running) return session.pause();
    if (sound.auto && !sound.enabled) sound.ensureAudio();
    if (busy) session.resume();
    else session.start();
  }

  function reset(next) {
    if (busy) session.end();
    session.reset();
    setScene("idle");
    setMode(next);
    close();
  }

  function changeMode(next) {
    if (!busy) return reset(next);
    setNextMode(next);
    show("confirm");
  }

  const context = { t, copy, lang, close };
  const title = panel === "confirm" ? (nextMode === mode ? t.resetAsk : t.changeAsk) : t[panel];

  return (
    <main className="studio" style={{ "--accent": sound.room.color }}>
      <header className="studio-head" inert={!!tool}>
        <h1><Doodle name="cup" />Focus Studio</h1>
        <div>
          <IconButton label={sound.enabled ? t.quiet : t.audio} aria-pressed={sound.enabled} onClick={sound.toggle}>
            {sound.enabled ? <Volume2 /> : <VolumeX />}
          </IconButton>
          {document.fullscreenEnabled && <IconButton label={full ? t.exit : t.full}
            onClick={() => (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}>
            {full ? <Minimize /> : <Maximize />}
          </IconButton>}
          <IconButton label={t.settings} onClick={() => show("settings")}><Settings /></IconButton>
        </div>
      </header>

      <div className="studio-desk" inert={!!tool}>
        <Artwork t={t} sound={sound} animated={animated && !reduced} playing={music.playing} gallery={() => show("wallpapers")} />
        <section className="studio-clock" aria-label={copy.durationAria}>
          <div className="clock-modes">
            {Object.keys(modes).map((key) => <button key={key} aria-pressed={key === mode}
              onClick={() => { if (mode !== key) changeMode(key); }}>
              {mode === key && <motion.span className="mode-marker" layoutId="mode-marker" transition={SPRING.press} />}
              {t[key]}
            </button>)}
          </div>
          {done ? <div className="studio-done" role="status">
            {mode === "focus" ? session.sessionResult === "completed" ? t.completed : copy.sessionEnded : t.restDone}
            {session.lastVisit?.stamp && <small>{copy.stampEarned}</small>}
          </div> : <div className="digits" data-long={time.length > 5}>
            {busy ? <span role="timer" aria-label={copy.remainingAria(time)}>{time}</span>
              : <button title={t.adjust} aria-label={t.adjust + " " + time} onClick={() => show("adjust")}>{time}</button>}
            <svg aria-hidden="true" viewBox="0 0 42 42"><path d="M5 20 10 4M17 25 32 11M24 37 39 33" /></svg>
          </div>}
          {mode === "focus" ?
            <label className="studio-task">
              <PencilLine aria-hidden="true" size={19} />
              <input value={task} maxLength={120} aria-label={copy.taskLabel} placeholder={t.task}
                onChange={(event) => setTask(event.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) e.currentTarget.blur(); }} />
            </label> : <p className="rest-hint">{t.takeBreak}</p>}
          <div className="timer-actions">
            <motion.button className="studio-button" onClick={start} {...pressable}>
              {running ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}{startLabel}
            </motion.button>
            <IconButton label={busy ? copy.end : done ? t.back : t.adjust} onClick={() => {
              if (busy) changeMode(mode);
              else if (done) reset("focus");
              else show("adjust");
            }}>
              {busy ? <Square size={18} /> : done ? <RotateCcw /> : <SlidersHorizontal size={21} />}
            </IconButton>
          </div>
          {busy && session.restoredNotice && <small className="studio-notice">{t.saved}</small>}
        </section>
      </div>

      <StudioDock active={tool} show={show} label={copy.roomControls} t={t} reduced={reduced}
        soundOn={sound.enabled} musicOn={music.playing}>
        {panel === "wallpapers" && <Wallpapers {...context} sound={sound} />}
        {panel === "sound" && <StudioMixer {...context} sound={sound} />}
        {panel === "music" && <StudioMusic {...context} music={music} />}
        {panel === "journal" && <Journal {...context} visits={session.visits} />}
      </StudioDock>

      <VideoPlayer music={music} t={t} copy={copy} inert={!!tool} />
      {panel && !tool && <Sheet title={title} close={close} t={t}>
        {panel === "settings" && <Preferences {...context} {...{ setLang, animated, setAnimated, reduced, busy }} />}
        {panel === "adjust" && <Duration {...context} minutes={minutes} save={(next) => {
          setLengths({ ...lengths, [mode]: next });
          writeStored("cafe-focus-studio-" + mode, String(next));
          close();
        }} />}
        {panel === "confirm" && <>
          <p>{t.resetHelp}</p>
          <div className="studio-row">
            <button onClick={close}>{t.cancel}</button>
            <button className="studio-button" onClick={() => reset(nextMode)}>{copy.end}</button>
          </div>
        </>}
      </Sheet>}
    </main>
  );
}
