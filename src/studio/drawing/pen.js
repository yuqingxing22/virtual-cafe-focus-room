// All coordinates share the original 1254 × 1254 illustration board.
export const ink = "#232122";
export const white = "#fff";
export const mint = "#9be3b4";
export const peach = "#ffb3a6";
export const blue = "#d4eafa";
export const cream = "#f4e3c0";
export const clamp = (v) => Math.max(0, Math.min(1, v));
export function ease(v) {
  const a = clamp(v);
  return a * a * (3 - 2 * a);
}

export function pen(ctx) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  function path(d, fill, width = 4.6, color = ink) {
    const shape = typeof d === "string" ? new Path2D(d) : d;
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(shape);
    }
  }
  function oval(x, y, rx, ry, fill, width, color) {
    const shape = new Path2D();
    shape.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    path(shape, fill, width, color);
  }
  function place(x, y, angle, scale, draw) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    draw();
    ctx.restore();
  }
  function wash(top, bottom, a, b) {
    const grad = ctx.createLinearGradient(0, top, 40, bottom);
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    return grad;
  }
  return { ctx, path, oval, place, wash };
}
