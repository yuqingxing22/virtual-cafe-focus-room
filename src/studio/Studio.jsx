import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ChevronLeft, ChevronRight, Maximize, Minimize, Pause, Play,
  RotateCcw, Settings, SlidersHorizontal, Square, Volume2, VolumeX, Minus, Plus,
} from "./PenIcons.jsx";
import { Doodle } from "./StudioIcons.jsx";
import { STUDIO_COPY } from "../data/copy.js";
import { useFocusSession } from "../hooks/useFocusSession.js";
import { useLanguage } from "../hooks/useLanguage.js";
import { formatTime } from "../lib/format.js";
import { usePrefersReducedMotion } from "../lib/reducedMotion.js";
import { readStored, writeStored } from "../lib/storage.js";
import { fade, motion, pressable, SPRING } from "../motion/index.js";
import { StudioDock, tools } from "./StudioDock.jsx";
import { StudioMusic, useStudioMusic, VideoPlayer } from "./StudioMusic.jsx";
import { Sheet, Duration, Journal, Preferences, StudioMixer, Wallpapers, inks } from "./StudioPanels.jsx";
import { useStudioSound } from "./useStudioSound.js";
import { useStudioUpdate } from "./wallpapers.js";
import { coffeeCut } from "./drawing/breaks.js";
import InkStill from "./InkStill.jsx";
const InkEffects = lazy(() => import("./InkEffects.jsx"));
const modes = { focus: 25, short: 5, long: 15 };
const returnKey = "cafe-focus-await-return";
const taskLimit = 40;
const segments = typeof Intl.Segmenter === "function" && new Intl.Segmenter(undefined, { granularity: "grapheme" });

function characters(text) {
  const result = [];
  for (const item of segments ? segments.segment(text) : text) {
    result.push(segments ? item.segment : item);
    if (result.length === taskLimit) break;
  }
  return result;
}

function Task({ value, onChange, label, t }) {
  const [draft, setDraft] = useState(null);
  const commit = (text) => onChange(characters(text).join(""));
  return <label className="studio-task">
    <input value={draft ?? value} aria-label={label} aria-describedby="task-limit" placeholder={t.task}
      onCompositionStart={(event) => setDraft(event.target.value)}
      onCompositionEnd={(event) => { setDraft(null); commit(event.target.value); }}
      onChange={(event) => {
        if (event.nativeEvent.isComposing) setDraft(event.target.value);
        else commit(event.target.value);
      }}
      onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) e.currentTarget.blur(); }} />
    <small id="task-limit" aria-label={t.taskLimit(taskLimit)}>{characters(value).length} / {taskLimit}</small>
  </label>;
}

function pendingReturn() {
  try {
    const data = JSON.parse(readStored(returnKey, "null", () => true));
    if (["short", "long"].includes(data?.mode) && typeof data.task === "string") return data;
  } catch { /* Ignore an incomplete write. */ }
  return null;
}

function IconButton({ label, children, ...props }) {
  return <motion.button className="ink-icon" type="button" aria-label={label} data-tip={label}
    whileTap={{ scale: .91 }} transition={SPRING.press} {...props}>{children}</motion.button>;
}

function TimerFace({ value }) {
  const [minutes, seconds] = value.split(":");
  return <span className="timer-face" aria-hidden="true">
    {minutes}<span className="separator">:</span>{seconds}
  </span>;
}

// Keep the new pose on screen while the animation engine loads.
function AnimatedScene(props) {
  const [ready, setReady] = useState(false);
  return <>
    {!ready && <InkStill id={props.id} away={props.away} seated={props.seated} />}
    <Suspense fallback={null}>
      <InkEffects {...props} onReady={setReady} />
    </Suspense>
  </>;
}

function Artwork({ t, sound, playing, animated, away, seated }) {
  const { room, rooms, index, choose } = sound;
  const picture = useRef(null);
  const shift = (delta) => choose(rooms[(index + delta + rooms.length) % rooms.length]);
  const title = away ? (away === "short" ? t.coffeeScene : t.stretchScene) : room.name || t.rooms[index];
  const id = room.personal ? "6" : room.id;
  return <figure className="studio-art" aria-live="polite" aria-label={title} data-scene={away || "desk"}>
    {(!room.personal || away) && <div className="studio-picture">
      <motion.div key={room.id} variants={fade} initial="hidden" animate="shown">
        {!room.personal && <img ref={picture} src={room.src} alt="" draggable="false" fetchPriority="high" />}
        {animated
          ? <AnimatedScene id={id} picture={picture} rain={sound.layerMix.rain} playing={playing} away={away} seated={seated} />
          : <InkStill id={id} away={away} seated={away === "short"} />}
      </motion.div>
    </div>}
    <figcaption>
      {!away && <>
        <IconButton label={t.prev} onClick={() => shift(-1)}><ChevronLeft /></IconButton>
        <IconButton label={t.next} onClick={() => shift(1)}><ChevronRight /></IconButton>
      </>}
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
  const [ink, setInk] = useState(() => Number(readStored("cafe-focus-ink", "0", (v) => !!inks[v])));
  const [small, setSmall] = useState(false);
  const update = useStudioUpdate();
  const tool = tools.includes(panel) ? panel : "";
  const close = () => show("");
  const [full, setFull] = useState(Boolean(document.fullscreenElement));
  const [animated, setAnimated] = useState(() => readStored("cafe-focus-motion", "on", () => true) !== "off");
  const reduced = usePrefersReducedMotion();
  const [pending] = useState(() => restored ? null : pendingReturn());
  const [scene, setScene] = useState(restored ? "focus" : pending ? "complete" : "idle");
  const [mode, setMode] = useState(restored?.studioMode || pending?.mode || "focus");
  const [nextMode, setNextMode] = useState(null);
  const [lengths, setLengths] = useState(() =>
    restored ? { ...readLengths(), [restored.studioMode]: restored.minutes } : readLengths());
  const [task, setTask] = useState(() => characters(restored?.task ?? pending?.task ?? "").join(""));
  const minutes = lengths[mode];
  const busy = scene === "focus";
  const done = scene === "complete";
  const away = mode !== "focus" && (busy || done) ? mode : null;
  const awaitingReturn = !!away && done;
  const sound = useStudioSound(restored);
  const photo = !!sound.room.personal && !away;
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
    document.title = awaitingReturn ? t.restDone + " · Focus Studio" :
      busy ? time + " · " + (mode === "focus" && task.trim() || t[mode]) : "Focus Studio · " + copy.appName;
  }, [awaitingReturn, busy, time, task, t, mode, copy]);
  useEffect(() => {
    if (awaitingReturn) {
      setSmall(false);
      show("");
      writeStored(returnKey, JSON.stringify({ mode, task }));
    }
  }, [awaitingReturn, mode, task]);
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
    if (awaitingReturn) writeStored(returnKey, "");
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
    <main className="studio" data-tinted={!!ink} data-photo={photo} style={{ "--accent": inks[ink] || sound.room.color }}>
      {photo && <motion.img key={sound.room.id} alt="" className="user-wallpaper"
        variants={fade} initial="hidden" animate="shown" src={sound.room.src} />}
      <header className="studio-head" inert={!!tool}>
        <h1><img alt="" src="/icons/studio-ink.svg" />Focus Studio</h1>
        <div>
          <IconButton label={sound.enabled ? t.quiet : t.audio} aria-pressed={sound.enabled} onClick={sound.toggle}>
            {sound.enabled ? <Volume2 /> : <VolumeX />}
          </IconButton>
          {document.fullscreenEnabled && <IconButton label={full ? t.exit : t.full}
            onClick={() => (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})}>
            {full ? <Minimize /> : <Maximize />}
          </IconButton>}
          <IconButton label={t.settings} data-update={update} onClick={() => show("settings")}><Settings /></IconButton>
        </div>
      </header>

      <div className="studio-desk" inert={!!tool}>
        <Artwork t={t} sound={sound} animated={animated && !reduced} playing={music.playing} away={away}
          seated={away === "short" && (done || minutes*60 - session.remaining >= coffeeCut)} />
        <section className="studio-clock" aria-label={copy.durationAria} data-small={small}>
          {awaitingReturn ? <div className="return-scene">
            <h2 role="alert">{t.restDone}</h2>
            <motion.button className="studio-button" onClick={() => reset("focus")} {...pressable}>
              <RotateCcw size={20} />{t.back}
            </motion.button>
            <small>{t.pinnedReturn}</small>
          </div> : <>
            <button className="timer-fold" aria-label={small ? t.openTimer : t.foldTimer}
              data-tip={small ? t.openTimer : t.foldTimer}
              aria-expanded={!small} onClick={() => setSmall(!small)}>
              {small ? <><Plus size={18} />{time}</> : <Minus size={19} />}
            </button>
            <div className="clock-modes">
              {Object.keys(modes).map((key) => <button key={key} aria-pressed={key === mode}
                aria-label={t[key]} data-tip={t[key]}
                onClick={() => { if (mode !== key) changeMode(key); }}>
                {mode === key && <motion.span className="mode-marker" layoutId={reduced ? undefined : "mode-marker"} transition={SPRING.press} />}
                <Doodle name={key} />
              </button>)}
            </div>
            {done ? <div className="studio-done" role="status">
              {session.sessionResult === "completed" ? t.completed : copy.sessionEnded}
              {session.lastVisit?.stamp && <small>{copy.stampEarned}</small>}
            </div> : <div className="digits" data-long={time.length > 5}>
              {busy ? <span role="timer" aria-label={copy.remainingAria(time)}><TimerFace value={time} /></span>
                : <button title={t.adjust} aria-label={t.adjust + " " + time} onClick={() => show("adjust")}><TimerFace value={time} /></button>}
            </div>}
            {mode === "focus" ?
              <Task value={task} onChange={setTask} label={copy.taskLabel} t={t} />
              : <p className="rest-hint">{t.takeBreak}</p>}
            <div className="timer-actions">
              <motion.button className="studio-button" aria-label={startLabel} data-tip={startLabel}
                onClick={start} {...pressable}>
                {running ? <Pause /> : <Play />}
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
          </>}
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
        {panel === "settings" && <Preferences {...context} {...{ setLang, animated, setAnimated, reduced, busy, update }} />}
        {panel === "adjust" && <Duration {...context} ink={ink} roomColor={sound.room.color} minutes={minutes} save={(next, color) => {
          setInk(color);
          writeStored("cafe-focus-ink", String(color));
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
