import { useEffect, useRef, useState } from "react";
import { Bean, Bird, Car, Check, CloudRain, Coffee, Keyboard, Pause, PencilLine, Play, Utensils, X, Plus, Trash, Sunrise, Sun, Moon } from "./PenIcons.jsx";
import { readStored } from "../lib/storage.js";
import InkStill from "./InkStill.jsx";
import SoundSlider from "../components/SoundSlider.jsx";
import StampCard from "../components/StampCard.jsx";
import TimeSlotButtons from "../components/TimeSlotButtons.jsx";
import { formatMinutes } from "../lib/format.js";
import { motion, pressable, rise } from "../motion/index.js";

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

function Cover({ room, alt, className }) {
  return <span className={className || "gallery-cover"}>
    <img src={room.src} alt={alt} loading="lazy" />
    {!room.personal && <InkStill id={room.id} thumbnail />}
  </span>;
}

export function Wallpapers({ sound, t, close }) {
  const input = useRef(null);
  const [removing, remove] = useState("");
  const [loading, setLoading] = useState(false);
  const { ready, error } = sound.library;
  async function add(file) {
    if (loading || !file) return;
    setLoading(true);
    try {
      if (await sound.upload(file) && input.current?.closest("dialog:not([inert])")) close();
    } finally { setLoading(false); }
  }
  return <>
    <input hidden type="file" ref={input} accept="image/jpeg,image/png,image/webp"
      onChange={(e) => { add(e.target.files[0]); e.target.value = ""; }} />
    <button className="import-photo" disabled={!ready || loading} onClick={() => input.current.click()}
      onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files[0]); }}>
      <Plus />{t.upload}<small>{t.private}</small>
    </button>
    {error && <small role="alert">{t[error]}</small>}
    {[true, false].map((personal) => {
      const rooms = sound.rooms.filter((room) => !!room.personal === personal);
      return !!rooms.length && <section key={String(personal)}>
        <h3>{personal ? t.personal : t.builtIn}</h3>
        <div className="studio-gallery" data-personal={personal}>
          {rooms.map((room, i) => <div key={room.id}>
            <motion.button {...pressable} aria-pressed={room === sound.room}
              onClick={() => { sound.choose(room); close(); }}>
              <Cover room={room} alt={room.name || t.rooms[i]} />
              {room === sound.room && <Check className="selected-photo" size={20} />}
            </motion.button>
            {personal && (removing === room.id
              ? <div className="remove-photo">
                  <button onClick={() => sound.remove(room)}>{t.confirmRemove}</button>
                  <button aria-label={t.cancel} onClick={() => remove("")}><X size={16} /></button>
                </div>
              : <button className="delete-photo" aria-label={t.remove + " " + room.name}
                  onClick={() => remove(room.id)}><Trash size={16} /></button>)}
          </div>)}
        </div>
      </section>;
    })}
    <small>{t.perRoom}</small>
  </>;
}

const layers = { rain: CloudRain, cafe: Coffee, keys: Keyboard, cups: Utensils, traffic: Car, backCounter: Bean, birds: Bird };

export function StudioMixer({ t, copy, sound }) {
  const keys = Object.keys(layers).filter((key) => key !== "birds" || sound.timeSlot === "morning");
  return <>
    <div className="studio-row mix-play">
      <Cover className="mix-cover" room={sound.room} alt={sound.room.name || t.rooms[sound.index]} />
      <button className="studio-button" aria-pressed={sound.enabled} onClick={sound.toggle}>
        {sound.enabled ? <Pause size={15} /> : <Play size={15} />}
        {sound.enabled ? t.quiet : t.audio}
      </button>
    </div>
    <TimeSlotButtons copy={copy} value={sound.timeSlot} onChange={sound.setSlot}
      icons={{ morning: Sunrise, day: Sun, night: Moon }} />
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

function Memo({ t }) {
  const key = "cafe-focus-notebook";
  const [failed, setFailed] = useState(false);
  return <>
    <label className="memo-field">
      <PencilLine size={18} />
      <textarea rows="2" maxLength={360} aria-label={t.note} placeholder={t.note}
        defaultValue={readStored(key, "", () => true)}
        onChange={(e) => {
          try {
            localStorage.setItem(key, e.target.value);
            setFailed(false);
          } catch { setFailed(true); }
        }} />
    </label>
    {failed && <small role="alert">{t.noteError}</small>}
  </>;
}

export function Journal({ visits, copy, t, lang }) {
  const today = new Date().toDateString();
  const minutes = visits.reduce((sum, v) => sum + (new Date(v.at).toDateString() === today ? v.minutes : 0), 0);
  return <>
    <div className="memo-date">
      <small>{t.today} · {new Date().toLocaleDateString(lang, { month: "short", day: "numeric" })}</small>
      <div><strong>{minutes}</strong> {copy.minuteShort}</div>
    </div>
    {visits.length > 0 && <StampCard Stamp={Coffee} visits={visits} copy={copy} />}
    <Memo t={t} />
    {visits.length ? <div className="studio-history">
      {visits.slice(-10).reverse().map((visit, i) =>
        <div className="studio-row log-line" key={i}>
          <small>{new Date(visit.at).toLocaleDateString(lang, { month: "short", day: "numeric" })}</small>
          <span>{visit.task || t.focus}</span>
          <strong>{formatMinutes(visit.minutes, copy)}</strong>
        </div>)}
    </div> : <small className="empty-history">{t.noEntries}</small>}
  </>;
}

export const inks = ["", "#a6e6c3", "#ffe290", "#ffb7aa", "#cdc3ff", "#b8ddfa"];

export function Duration({ copy, t, minutes, save, ink, roomColor }) {
  const [value, setValue] = useState(String(minutes));
  const [color, setColor] = useState(ink);
  const valid = Number.isInteger(Number(value)) && Number(value) >= 5 && Number(value) <= 180;
  return <form className="duration-settings" style={{ "--accent": inks[color] || roomColor }}
    onSubmit={(e) => { e.preventDefault(); if (valid) save(Number(value), color); }}>
    <div className="timer-tuner">
      <label>
        <input type="number" min="5" max="180" step="1" aria-label={copy.durationAria} aria-invalid={!valid}
          inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} />
        <small>{t.length}</small>
      </label>
      <input type="range" min="5" max="180" step="1" aria-label={t.length}
        value={valid ? value : minutes} onChange={(e) => setValue(e.target.value)} />
    </div>
    <div className="studio-presets">
      {[5, 15, 25, 45, 60, 90].map((n) =>
        <button key={n} type="button" aria-pressed={Number(value) === n} onClick={() => setValue(String(n))}>
          {n} {copy.minuteShort}
        </button>)}
    </div>
    <div className="ink-colors" role="group" aria-label={t.accent}>
      {inks.map((item, i) => <button key={i} type="button" aria-pressed={color === i} title={t.colors[i]}
        aria-label={t.colors[i]} style={{ "--swatch": item || roomColor }} onClick={() => setColor(i)}>
        {color === i && <Check size={20} />}
      </button>)}
    </div>
    {!valid && <small role="alert">{copy.durationHint(5, 180)}</small>}
    <button className="studio-button" disabled={!valid}>{t.save}</button>
  </form>;
}

export function Preferences({ copy, t, lang, setLang, animated, setAnimated, reduced, busy, update }) {
  function refresh() {
    const url = new URL(location.href);
    url.searchParams.set("fresh", String(Date.now()));
    location.replace(url);
  }
  return <>
    {new URLSearchParams(location.search).get("desktop") === "mac" && <small>{t.desktopHelp}</small>}
    {update && (busy ? <small>{t.refreshLater}</small> :
      <button className="studio-button" onClick={refresh}>{t.refresh}</button>)}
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
