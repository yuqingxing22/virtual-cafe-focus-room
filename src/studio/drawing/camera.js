import { clamp, ease, pen, white } from "./pen.js";
import { drawBreak } from "./breaks.js";
import { landing } from "./writing.js";
import { drawStudy } from "./study.js";

const size = 1254;
const half = size / 2;

export function createClock(away) {
  return { study: 0, rest: 0, penTime: 0, catTime: 0, cut: away ? 1 : 0, kind: away, returning: false };
}

export function advance(c, away, dt) {
  // Preserve the current edit if the user cancels mid-shot.
  if (c.cut === 0) c.returning = false;
  if (c.cut === 1) c.returning = true;
  if (away) {
    if (!c.cut || c.kind !== away) c.rest = 0;
    c.kind = away;
  }
  if (away && c.cut === 0) {
    c.start = c.penTime;
    c.end = landing(c.start);
  }
  c.cut = clamp(c.cut + (away ? dt : -dt) / (c.returning ? 2.35 : 2.95));
  if (!away) c.penTime += dt;
  else if (c.start !== undefined) {
    c.penTime = c.start + (c.end-c.start)*ease(c.cut/.16);
  }
  c.catTime += dt;
  if (c.cut < 1) c.study += dt;
  if (c.cut > 0) c.rest += dt;
}

// Each edit cuts from a wide shot to an insert: the cup, the windowsill or the nib.
// The illustration fills the frame again before the next loop.
const angles = {
  short: [473, 666, 2.24],
  long: [258, 817, 2.62],
  desk: [511, 802, 2.38],
};

function shot(canvas, scene, kind, amount, detail) {
  const ctx = canvas.getContext("2d");
  const unit = canvas.width / size;
  ctx.setTransform(unit, 0, 0, unit, 0, 0);
  const bg = scene.picture?.current;
  const composite = kind || (amount > 0 && bg?.naturalWidth);
  if (!composite) {
    ctx.clearRect(0, 0, size, size);
    drawStudy(pen(ctx), scene);
    return;
  }

  const [x,y,scale] = detail ? angles[kind || "desk"] : [627,605,1.055];
  const zoom = 1 + amount * (scale - 1);
  ctx.fillStyle = white;
  ctx.fillRect(0, 0, size, size);
  ctx.save();
  ctx.translate(half, half);
  ctx.scale(zoom, zoom);
  ctx.translate(-half + (half - x)*amount, -half + (half - y)*amount);
  const p = pen(ctx);
  if (kind) drawBreak(p, scene, kind);
  else {
    ctx.filter = "brightness(1.018)";
    ctx.drawImage(bg, 0, 0, size, size);
    ctx.filter = "none";
    drawStudy(p, scene);
  }
  ctx.restore();

  // Feather the paper at the edge of a close-up so a rectangular crop never
  // cuts through the foreground ink. The everyday wide shot is unmasked.
  if (zoom > 1.02) {
    const frame = ctx.createRadialGradient(half, half, 430, half, half, half);
    frame.addColorStop(0, "rgba(255,255,255,0)");
    frame.addColorStop(1, white);
    ctx.fillStyle = frame;
    ctx.globalAlpha = ease((zoom-1.02)/.15);
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 1;
  }
}

export function renderFrame(surface, scene, clock) {
  const { canvas } = surface;
  const { cut, returning, kind, study, rest } = clock;
  const progress = returning ? 1-cut : cut;
  const mix = ease((progress - .175) / .092);
  const incoming = returning ? null : kind;
  const outgoing = returning ? kind : null;
  const take = (target, place, move, close) =>
    shot(target, { ...scene, time: place ? rest : study }, place, move, close);

  if (mix < 1) take(canvas, outgoing, ease(progress / .31), false);
  if (mix === 0) return;
  const pullBack = 1 - ease((progress - .255) / .745);
  if (mix === 1) {
    take(canvas, incoming, pullBack, true);
    return;
  }
  // A short exposure overlap. Composite finished shots, never individual strokes.
  if (!surface.insert) {
    surface.insert = document.createElement("canvas");
    surface.insert.width = surface.insert.height = canvas.width;
  }
  take(surface.insert, incoming, pullBack, true);
  const ctx = canvas.getContext("2d");
  ctx.globalAlpha = mix;
  ctx.drawImage(surface.insert, 0, 0, size, size);
  ctx.globalAlpha = 1;
}
