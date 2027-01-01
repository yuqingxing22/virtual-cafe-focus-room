import { useEffect, useRef, useState } from "react";
import { Bean, Bird, Car, Check, CloudRain, Coffee, Keyboard, Pause, Play, Utensils, X } from "lucide-react";
import SoundSlider from "../components/SoundSlider.jsx";
import StampCard from "../components/StampCard.jsx";
import TimeSlotButtons from "../components/TimeSlotButtons.jsx";
import { formatMinutes } from "../lib/format.js";
import { motion, pressable, rise } from "../motion/index.js";
import { ROOMS } from "./useStudioSound.js";

export function Sheet({ children, close, title, t }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog className="studio-sheet" ref={ref} aria-labelledby="studio-sheet-title"
      onClick={(e) => { if (e.target === ref.current) close(); }}
      onCancel={(e) => { e.preventDefault(); close(); }}>
      <motion.div variants={rise} initial="hidden" animate="shown">
        <div className="studio-row">
          <h2 id="studio-sheet-title">{title}</h2>
          <button className="ink-icon" onClick={close} aria-label={t.close}><X /></button>
        </div>
        {children}
      </motion.div>
    </dialog>
  );
}

export function Wallpapers({ sound, t, close }) {
  return <>
    <div className="studio-gallery">
      {ROOMS.map((room, i) => <motion.button {...pressable} key={room.id} aria-pressed={room === sound.room}
        onClick={() => { sound.choose(room); close(); }}>
        <img src={room.src} alt="" />
        {room === sound.room && <Check size={20} />}
        {t.rooms[i]}
      </motion.button>)}
    </div>
    <small>{t.perRoom}</small>
  </>;
}

const layers = { rain: CloudRain, cafe: Coffee, keys: Keyboard, cups: Utensils, traffic: Car, backCounter: Bean, birds: Bird };

export function StudioMixer({ t, copy, sound }) {
  const keys = Object.keys(layers).filter((key) => key !== "birds" || sound.timeSlot === "morning");
  return <>
    <div className="studio-row mix-play">
      <strong>{t.rooms[sound.index]}</strong>
      <button className="studio-button" aria-pressed={sound.enabled} onClick={sound.toggle}>
        {sound.enabled ? <Pause size={15} /> : <Play size={15} />}
        {sound.enabled ? t.quiet : t.audio}
      </button>
    </div>
    <TimeSlotButtons copy={copy} value={sound.timeSlot} onChange={sound.setSlot} />
    <div className="studio-levels">
      {keys.map((key) => {
        const Icon = layers[key];
        return <div key={key}>
          <SoundSlider icon={<Icon />} label={copy.soundLabels[key]} value={sound.layerMix[key]}
            onChange={(value) => sound.setLevel(key, value)} />
          <span>{Math.round(sound.layerMix[key] * 100)}%</span>
        </div>;
      })}
    </div>
    <div className="studio-row">
      <small>{keys.some((key) => sound.layerMix[key] > 0) ? t.perRoom : t.silent}</small>
      <button className="ink-link" onClick={sound.reset}>{t.defaults}</button>
    </div>
  </>;
}

export function Journal({ visits, copy, t, lang }) {
  const today = new Date().toDateString();
  const minutes = visits.reduce((sum, v) => sum + (new Date(v.at).toDateString() === today ? v.minutes : 0), 0);
  return <>
    <div className="studio-row"><strong>{t.today}</strong><strong>{formatMinutes(minutes, copy)}</strong></div>
    <StampCard visits={visits} copy={copy} />
    {!visits.length && <p>{t.noEntries}</p>}
    {visits.slice(-10).reverse().map((visit, i) =>
      <div className="studio-row log-line" key={i}>
        <small>{new Date(visit.at).toLocaleDateString(lang, { month: "short", day: "numeric" })}</small>
        <span>{visit.task || t.focus}</span>
        <strong>{formatMinutes(visit.minutes, copy)}</strong>
      </div>)}
  </>;
}

export function Duration({ copy, t, minutes, save }) {
  const [value, setValue] = useState(String(minutes));
  const valid = Number.isInteger(Number(value)) && Number(value) >= 5 && Number(value) <= 180;
  return <>
    <div className="studio-presets">
      {[5, 15, 25, 45, 60, 90].map((n) =>
        <button key={n} aria-pressed={Number(value) === n} onClick={() => setValue(String(n))}>
          {n} {copy.minuteShort}
        </button>)}
    </div>
    <form className="studio-row" onSubmit={(e) => { e.preventDefault(); if (valid) save(Number(value)); }}>
      <input type="number" min="5" max="180" step="1" aria-label={copy.durationAria} aria-invalid={!valid}
        inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} />
      <span>{copy.minutes}</span>
      <button className="studio-button" disabled={!valid}>{t.save}</button>
    </form>
    {!valid && <small role="alert">{copy.durationHint(5, 180)}</small>}
  </>;
}

export function Preferences({ copy, t, lang, setLang, animated, setAnimated, reduced, busy }) {
  return <>
    <div className="studio-row">
      {copy.languageLabel}
      <div className="studio-tabs">
        <button aria-pressed={lang === "zh"} onClick={() => setLang("zh")}>中文</button>
        <button aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
      </div>
    </div>
    <label className="studio-row">{t.moving}
      <input type="checkbox" checked={!reduced && animated} disabled={reduced} onChange={(e) => setAnimated(e.target.checked)} />
    </label>
    {reduced && <small>{t.reduced}</small>}
    {busy ? <small>{t.classicLater}</small> : <a href="?cafe" className="studio-button"><Coffee size={19} />{t.classic}</a>}
    <div className="studio-row info-links">
      <a href="/privacy.html" target="_blank" rel="noreferrer">{copy.privacyLink}</a>
      <a href="https://github.com/yuqingxing22/virtual-cafe-focus-room/issues" target="_blank" rel="noreferrer">{copy.feedbackLink}</a>
    </div>
  </>;
}
