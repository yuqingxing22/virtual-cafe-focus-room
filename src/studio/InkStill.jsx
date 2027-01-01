import { useLayoutEffect, useRef } from "react";
import { drawStudy } from "./drawing/study.js";
import { coffeeCut, drawBreak } from "./drawing/breaks.js";
import { light } from "./drawing/window.js";
import { pen } from "./drawing/pen.js";

// Use a frame of the animation for both thumbnails and reduced motion.
// The original WebP underneath supplies the bookshelf, lamp and stationery.
export default function InkStill({ id, away, seated, thumbnail = false }) {
  const layer = useRef(null);
  useLayoutEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = thumbnail ? 360 : 1254;
    const ctx = canvas.getContext("2d");
    ctx.scale(canvas.width / 1254, canvas.height / 1254);
    const now = new Date();
    const sun = light(now.getHours() + now.getMinutes()/60);
    if (away) drawBreak(pen(ctx), { time: seated ? coffeeCut : 0, sun }, away);
    else drawStudy(pen(ctx), { id, time: 1, sun, rain: .5 });
    if (thumbnail) layer.current.style.backgroundImage = 'url("' + canvas.toDataURL() + '")';
    else layer.current.src = canvas.toDataURL();
  }, [id, away, seated, thumbnail]);
  return thumbnail
    ? <span className="ink-still" ref={layer} />
    : <img alt="" ref={layer} className={away ? "ink-still break-still" : "ink-still desk-still"} />;
}
