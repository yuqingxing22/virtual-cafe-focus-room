import { useEffect, useMemo, useState } from "react";
import { useAmbientAudio } from "../audio/useAmbientAudio.js";
import { assetPath } from "../lib/paths.js";
import { readStored, writeStored } from "../lib/storage.js";
import { TIME_SLOTS } from "../lib/timeSlot.js";

const presets = [
  { seat: "window", slot: "morning", color: "#a6e6c3",
    mix: { birds: .42, keys: .27, rain: 0, cafe: .12, cups: .12, traffic: .08, backCounter: 0 } },
  { seat: "bar", slot: "day", color: "#b8ddfa",
    mix: { birds: .2, keys: .12, rain: .58, cafe: .42, cups: .3, traffic: .12, backCounter: .22 } },
  { seat: "quiet", slot: "night", color: "#a6e6c3",
    mix: { birds: .15, keys: .16, rain: .28, cafe: 0, cups: 0, traffic: .08, backCounter: 0 } },
];
export const ROOMS = [6, 5, 4, 1, 2, 3].map((id) => ({
  ...presets[(id - 1) % 3], id: String(id), src: assetPath("assets/scenes/studio/0" + id + ".webp"),
}));

const roomKey = "cafe-focus-studio-room";
const mixKey = (room) => "cafe-focus-studio-mix-" + room.id;
const validRoom = (id) => ROOMS.some((room) => room.id === id);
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
  const [room, choose] = useState(() => {
    const id = readStored(roomKey, "6", validRoom);
    return ROOMS.find((item) => item.id === id);
  });
  const [mixes, setMixes] = useState(() => ROOMS.map((item) => readMix(item, item === room ? restored : null)));
  const index = ROOMS.indexOf(room);
  const { slot, mix } = mixes[index];
  const modes = useMemo(() => ({ time: slot, jazz: "cafe" }), [slot]);
  const audio = useAmbientAudio(mix, modes);
  const [auto, setAuto] = useState(() => readStored("cafe-focus-studio-asmr",
    readStored("cafe-focus-ambience", "on", (v) => ["on", "off"].includes(v)),
    (value) => ["on", "off"].includes(value)) === "on");

  useEffect(() => {
    writeStored(roomKey, room.id);
    writeStored(mixKey(room), JSON.stringify({ slot, mix }));
  }, [room, slot, mix]);

  const change = (next) => setMixes((all) => all.map((value, i) => i === index ? next : value));
  const toggle = () => {
    if (audio.enabled) audio.stopAudio();
    else audio.ensureAudio();
    setAuto(!audio.enabled);
    writeStored("cafe-focus-studio-asmr", audio.enabled ? "off" : "on");
  };

  return {
    ...audio, room, index, choose, auto, toggle, layerMix: mix, timeSlot: slot,
    reset: () => change(defaults(room)),
    setSlot: (value) => change({ mix, slot: value }),
    setLevel(key, value) {
      if (!audio.enabled && Number(value) > 0) toggle();
      change({ slot, mix: { ...mix, [key]: Number(value) } });
    },
  };
}
