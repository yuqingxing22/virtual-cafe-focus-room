import { pen } from "./pen.js";
import { coffeeCut, drawBreak } from "./breaks.js";
import { drawStudy } from "./study.js";

export function createClock(away, seated = false) {
  return { study: 0, rest: seated ? coffeeCut : 0, kind: away };
}

// Cut on the next frame. Pause the desk so the pen picks up where it left off.
export function advance(clock, away, dt) {
  if (away !== clock.kind) {
    clock.rest = 0;
    clock.kind = away;
  }
  if (away) clock.rest += dt;
  else clock.study += dt;
}

export function renderFrame({ canvas }, scene, { kind, study, rest }) {
  const ctx = canvas.getContext("2d");
  const unit = canvas.width / 1254;
  ctx.setTransform(unit, 0, 0, unit, 0, 0);
  if (kind) {
    drawBreak(pen(ctx), { ...scene, time: rest }, kind);
  } else {
    // The underlying wallpaper already supplies the static part of the desk.
    ctx.clearRect(0, 0, 1254, 1254);
    drawStudy(pen(ctx), { ...scene, time: study });
  }
}
