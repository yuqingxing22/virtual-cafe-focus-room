import { useRef, useState } from "react";
import { ExternalLink, Pause, Play, SkipBack, SkipForward, Volume2, X, ChevronLeft, ChevronRight } from "./PenIcons.jsx";
import { motion, SPRING } from "../motion/index.js";
import { usePrefersReducedMotion } from "../lib/reducedMotion.js";
import { JAZZ_STATIONS } from "../data/jazzStations.js";
import { StationCover } from "../components/IPod/covers.jsx";
import { useStationPlayer } from "../components/IPod/useStationPlayer.js";
import YouTubeStation from "../components/YouTubeStation.jsx";
import SoundSlider from "../components/SoundSlider.jsx";
import { readStored, writeStored } from "../lib/storage.js";
import { YOUTUBE_STATIONS, parseYouTubeId } from "../lib/youtube.js";

const SPOTIFY_KEY = "cafe-focus-studio-spotify";
const JAZZ_KEY = "cafe-focus-jazz-station";

function spotifyLink(value) {
  try {
    const url = new URL(value);
    if (url.origin !== "https://open.spotify.com") return null;
    const match = url.pathname.match(/^\/(?:intl-[a-z-]+\/)?(track|album|playlist)\/([a-zA-Z0-9]{22})\/?$/);
    return match && "https://open.spotify.com/" + match[1] + "/" + match[2];
  } catch {
    return null;
  }
}

// Music is independent of the ASMR switch. Changing source stops the previous player.
export function useStudioMusic() {
  const jazz = useStationPlayer(JAZZ_STATIONS, .3);
  const [source, setSource] = useState("jazz");
  const [station, setStation] = useState(() => {
    const id = readStored(JAZZ_KEY, "", () => true);
    return Math.max(0, JAZZ_STATIONS.findIndex((item) => item.id === id));
  });
  const [video, setVideo] = useState(null);
  const [unavailable, setUnavailable] = useState(null);
  const [volume, setVolume] = useState(.35);

  function stop() {
    if (jazz.playing) jazz.toggle();
    setVideo(null);
  }

  return {
    source, jazz, video, volume, setVolume, station, unavailable, setUnavailable, stop,
    playing: jazz.playing || Boolean(video),
    select(tab) {
      if (source !== tab) stop();
      setSource(tab);
    },
    play(index) {
      setVideo(null);
      setStation(index);
      writeStored(JAZZ_KEY, JAZZ_STATIONS[index].id);
      if (!jazz.failed && jazz.stationIndex === index) jazz.toggle();
      else jazz.playTrack(index, 0);
    },
    watch(id) {
      if (jazz.playing) jazz.toggle();
      setUnavailable(null);
      setVideo(id);
    },
  };
}

function Records({ music, lang, t }) {
  const [front, setFront] = useState(music.station);
  const count = JAZZ_STATIONS.length;
  const reduced = usePrefersReducedMotion();
  const wheel = useRef(0);
  const move = (step) => setFront((index) => (index + step + count) % count);
  const selected = JAZZ_STATIONS[front];
  const spin = front === music.station && music.jazz.playing && !reduced;
  return <div className="records" onKeyDown={(e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      if (e.target.classList.contains("sleeve")) e.currentTarget.querySelector(".record-title").focus();
      move(e.key === "ArrowRight" ? 1 : -1);
    }
  }} onWheel={(e) => {
    if (Math.abs(e.deltaX) > Math.max(12, Math.abs(e.deltaY)) && Date.now() - wheel.current > 360) {
      wheel.current = Date.now();
      move(Math.sign(e.deltaX));
    }
  }}>
    <motion.div className="record-stack" drag={reduced ? false : "x"} dragMomentum={false}
      dragConstraints={{ left: 0, right: 0 }} dragElastic={.42}
      onPanEnd={(_, { offset, velocity }) => {
        if (Math.abs(offset.x) > Math.max(14, Math.abs(offset.y)) &&
          (Math.abs(offset.x) > 40 || Math.abs(velocity.x) > 300)) move(-Math.sign(offset.x));
      }}>
      {JAZZ_STATIONS.map((entry, i) => {
        const gap = (i - front + count * 1.5) % count - count / 2;
        const distance = Math.abs(gap);
        const active = !distance;
        return <motion.button key={entry.id} className="sleeve" initial={false}
          aria-label={entry.name[lang]} aria-pressed={i === music.station && music.jazz.playing}
          aria-hidden={distance > 1} tabIndex={active ? 0 : -1}
          style={{ zIndex: count - distance, pointerEvents: distance > 1 ? "none" : "auto" }}
          animate={{ x: (gap * 92 - (active ? 13 : 0)) + "%", y: active ? 0 : 13,
            scale: active ? 1 : .75, rotate: active ? -4 : gap * 10, opacity: active ? 1 : distance === 1 ? .72 : 0 }}
          transition={reduced ? { duration: 0 } : SPRING.press}
          onClick={() => active ? music.play(i) : setFront(i)}>
          <motion.span className="vinyl" animate={{ x: active ? "35%" : "0%" }}
            transition={reduced ? { duration: 0 } : SPRING.soft}>
            <motion.span animate={{ rotate: active && spin ? 360 : 0 }}
              transition={active && spin ? { duration: 6, repeat: Infinity, ease: "linear" } : { duration: 0 }} />
          </motion.span>
          <StationCover station={entry} decorative />
        </motion.button>;
      })}
    </motion.div>
    <div className="record-pick">
      <button aria-label={t.previousRecord} onClick={() => move(-1)}><ChevronLeft size={20} /></button>
      <button className="record-title" onClick={() => music.play(front)} aria-label={selected.name[lang] + " · " +
        (front === music.station && music.jazz.playing ? t.stop : t.music)}>
        {front === music.station && music.jazz.playing ? <Pause size={17} /> : <Play size={17} />}
        <span aria-live="polite">{selected.name[lang]}</span>
      </button>
      <button aria-label={t.nextRecord} onClick={() => move(1)}><ChevronRight size={20} /></button>
    </div>
    <div className="record-dots" aria-hidden="true">{JAZZ_STATIONS.map((entry, i) =>
      <i key={entry.id} data-selected={i === front} />)}</div>
  </div>;
}

function Jazz({ music, copy, lang, t }) {
  const { jazz, station, play } = music;
  const item = JAZZ_STATIONS[station];
  const track = item.tracks[jazz.trackIndex];
  return <>
    <Records music={music} lang={lang} t={t} />
    <div className="studio-track">
      <div><strong>{track.title}</strong><small>{track.artist}</small></div>
      <button aria-label={copy.prevTrack} onClick={() => jazz.stationIndex === null ? play(station) : jazz.skip(-1)}><SkipBack /></button>
      <button aria-label={jazz.playing ? copy.pauseMusic : copy.playMusic} onClick={() => play(station)}>
        {jazz.playing ? <Pause /> : <Play />}
      </button>
      <button aria-label={copy.nextTrack} onClick={() => jazz.stationIndex === null ? play(station) : jazz.skip(1)}><SkipForward /></button>
    </div>
    {jazz.failed && <p role="alert">{copy.trackFailed}</p>}
    <SoundSlider label={copy.soundLabels.jazz} value={jazz.volume} icon={<Volume2 />} onChange={jazz.setVolume} />
  </>;
}

function Spotify({ t, music }) {
  const [input, setInput] = useState(() => readStored(SPOTIFY_KEY, "", spotifyLink));
  const link = spotifyLink(input);
  return <>
    <p>{t.spotifyHelp}</p>
    <input aria-label={t.paste} type="url" placeholder={t.paste} value={input}
      onChange={(event) => setInput(event.target.value)} />
    {input && !link && <p role="alert">{t.invalid}</p>}
    <a className="studio-button" href={link ?? "https://open.spotify.com/"} target="_blank"
      rel="noopener noreferrer" aria-disabled={!!input && !link}
      onClick={(event) => {
        if (input && !link) return event.preventDefault();
        writeStored(SPOTIFY_KEY, link || "");
        music.stop();
      }}>
      {t.open} <ExternalLink size={17} />
    </a>
  </>;
}

export function StudioMusic({ music, copy, t, lang, close }) {
  const [input, setInput] = useState("");
  const id = parseYouTubeId(input);
  const watch = (value) => { music.watch(value); close(); };
  return <>
    <div className="studio-tabs">
      {["jazz", "YouTube", "Spotify"].map((tab) =>
        <button key={tab} aria-pressed={music.source === tab} onClick={() => music.select(tab)}>
          {tab === "jazz" ? t.jazz : tab}
        </button>)}
    </div>
    {music.source === "jazz" && <Jazz music={music} copy={copy} lang={lang} t={t} />}
    {music.source === "Spotify" && <Spotify music={music} t={t} />}
    {music.source === "YouTube" && <>
      <div className="studio-presets">
        {YOUTUBE_STATIONS.map((station) =>
          <button key={station.id} aria-pressed={station.id === music.video}
            onClick={() => watch(station.id)}>{station.name[lang]}</button>)}
      </div>
      <form className="studio-row" onSubmit={(event) => { event.preventDefault(); if (id) watch(id); }}>
        <input placeholder={copy.youtubePaste} aria-label={copy.youtubePaste} inputMode="url"
          value={input} onChange={(event) => setInput(event.target.value)} />
        <button className="studio-button" disabled={!id}>{copy.youtubeUse}</button>
      </form>
      {input && !id && <p role="alert">{copy.youtubeInvalid}</p>}
      <SoundSlider label="YouTube" value={music.volume} onChange={(v) => music.setVolume(Number(v))} icon={<Volume2 />} />
      <small>{copy.youtubeNote}</small>
    </>}
  </>;
}

export function VideoPlayer({ music, t, copy, inert }) {
  if (!music.video) return null;
  return <aside className="studio-video" inert={inert}>
    <div className="studio-row">
      <a href={"https://www.youtube.com/watch?v=" + music.video} rel="noreferrer" target="_blank" onClick={music.stop}>
        {t.playYouTube} <ExternalLink size={14} />
      </a>
      <button aria-label={t.stop} onClick={music.stop}><X /></button>
    </div>
    <YouTubeStation videoId={music.video} volume={music.volume} playing onUnavailable={music.setUnavailable} />
    {music.unavailable === music.video && <small role="alert">{copy.youtubeUnavailable}</small>}
  </aside>;
}
