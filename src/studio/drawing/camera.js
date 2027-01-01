import { clamp, ease, pen, white } from "./pen.js";
import { coffeeCut, drawBreak } from "./breaks.js";
import { landing } from "./writing.js";
import { drawStudy } from "./study.js";

const size = 1254;
const half = size / 2;

export function createClock(away, seated = false) {
  return { study: 0, rest: seated ? coffeeCut : 0, penTime: 0, catTime: 0, cut: away ? 1 : 0, kind: away, returning: false };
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

// Each edit cuts from a wide shot to an insert: the cup, the sleeping cat or the nib.
// The illustration fills the frame again before the next loop.
const angles = {
  short: [491, 794, 2.45],
  long: [230, 1006, 2.9],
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
  // Cut on the stationary pose. Mixing two silhouettes creates a second
  // hand or head for a few frames, especially when a break is cancelled.
  const before = progress < .21;
  const isBreak = returning ? before : !before;
  const move = before ? ease(progress/.21) : 1-ease((progress-.21)/.79);
  shot(canvas, { ...scene, time: isBreak ? rest : study }, isBreak ? kind : null, move, !before);
}
