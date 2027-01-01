import { useEffect, useMemo, useState } from "react";
import { useAmbientAudio } from "../audio/useAmbientAudio.js";
import { assetPath } from "../lib/paths.js";
import { readStored, writeStored } from "../lib/storage.js";
import { TIME_SLOTS } from "../lib/timeSlot.js";
import { useWallpapers } from "./wallpapers.js";

// Keep the published IDs stable so each scene retains its own local ASMR mix.
const cafe = {
  seat: "bar", slot: "day", color: "#b8ddfa",
  mix: { birds: .2, keys: .12, rain: .58, cafe: .42, cups: .3, traffic: .12, backCounter: .22 },
};
export const ROOMS = [
  { id: "6", src: assetPath("assets/scenes/studio/06.webp"), seat: "quiet", slot: "night", color: "#a6e6c3",
    mix: { birds: .15, keys: .16, rain: .28, cafe: 0, cups: 0, traffic: .08, backCounter: 0 } },
  { id: "5", src: assetPath("assets/scenes/studio/05.webp"), ...cafe },
];

const roomKey = "cafe-focus-studio-room";
const mixKey = (room) => "cafe-focus-studio-mix-" + room.id;
const validRoom = (id) => ROOMS.some((room) => room.id === id) || id.startsWith("local-");
const defaults = ({ mix, slot }) => ({ mix, slot });

function readMix(room, restored) {
  try {
    const { mix, slot } = restored?.layerMix
      ? { mix: restored.layerMix, slot: restored.timeSlot }
      : JSON.parse(readStored(mixKey(room), "{}", () => true));
    if (TIME_SLOTS.includes(slot) && Object.keys(room.mix).every((key) =>
      Number.isFinite(mix[key]) && mix[key] >= 0 && mix[key] <= 1)) return { mix, slot };
  } catch {
    // First visit or unreadable storage.
  }
  return defaults(room);
}

export function useStudioSound(restored) {
  const library = useWallpapers();
  const rooms = useMemo(() => [...ROOMS, ...library.pictures.map((pic) => ({ ...cafe, ...pic }))],
    [library.pictures]);
  const [choice, select] = useState(() => readStored(roomKey, ROOMS[0].id, () => true));
  const selected = validRoom(choice) ? choice : ROOMS[0].id;
  const index = Math.max(0, rooms.findIndex((entry) => entry.id === selected));
  const room = rooms[index];
  const [mixes, setMixes] = useState(() => {
    // A resumed timer from a retired scene must not overwrite the current wallpaper's mix.
    const initial = selected.startsWith("local-") ? { ...cafe, id: selected } : room;
    return { [selected]: readMix(initial, selected === choice ? restored : null) };
  });
  const { slot, mix } = useMemo(() => mixes[room.id] ?? readMix(room), [room, mixes]);
  const modes = useMemo(() => ({ time: slot, jazz: "cafe" }), [slot]);
  const audio = useAmbientAudio(mix, modes);
  const [auto, setAuto] = useState(() => readStored("cafe-focus-studio-asmr",
    readStored("cafe-focus-ambience", "on", (v) => ["on", "off"].includes(v)),
    (value) => ["on", "off"].includes(value)) === "on");

  useEffect(() => {
    if (room.id !== selected) return;
    writeStored(roomKey, room.id);
    writeStored(mixKey(room), JSON.stringify({ slot, mix }));
  }, [room, selected, slot, mix]);

  const change = (next) => {
    if (room.id !== selected) select(room.id);
    setMixes((all) => ({ ...all, [room.id]: next }));
  };
  const toggle = () => {
    if (audio.enabled) audio.stopAudio();
    else audio.ensureAudio();
    setAuto(!audio.enabled);
    writeStored("cafe-focus-studio-asmr", audio.enabled ? "off" : "on");
  };

  return {
    ...audio, room, rooms, index, choose: (item) => select(item.id), auto, toggle, layerMix: mix, timeSlot: slot,
    library,
    async upload(file) {
      const id = await library.add(file);
      if (!id) return false;
      select(id);
      return true;
    },
    async remove(item) {
      if (!item.personal || !await library.remove(item.id)) return;
      select((current) => current === item.id ? ROOMS[0].id : current);
      try { localStorage.removeItem(mixKey(item)); } catch { /* Private browsing. */ }
    },
    reset: () => change(defaults(room)),
    setSlot: (value) => change({ mix, slot: value }),
    setLevel(key, value) {
      if (!audio.enabled && Number(value) > 0) toggle();
      change({ slot, mix: { ...mix, [key]: Number(value) } });
    },
  };
}
