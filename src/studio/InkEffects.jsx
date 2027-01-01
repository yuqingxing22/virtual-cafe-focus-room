import { useEffect, useRef } from "react";
import { CanvasStage, useApplication, useTick } from "../canvas/index.js";

// Coordinates in each original drawing, before the illustration is fit to its container.
// Each pane is a rectangle of clear glass, clear of the frame, trees and reader.
const anchors = {
  1: { mug: [252, 702], glass: [[1050, 185, 285, 120]], notes: [680, 206] },
  2: { mug: [903, 834], glass: [[218, 320, 214, 110], [473, 94, 116, 195], [96, 327, 80, 120]], notes: [851, 436] },
  3: { mug: [1017, 834], stars: [[959, 232], [1024, 163], [1307, 270]], notes: [515, 386] },
  4: { glass: [[855, 475, 105, 143], [1018, 459, 85, 161]], notes: [646, 397] },
  5: { mug: [228, 875], glass: [[410, 200, 104, 220], [276, 345, 100, 88], [210, 475, 150, 91]], notes: [629, 455] },
  6: { stars: [[909, 224], [1100, 294], [935, 391], [862, 282]], notes: [749, 414] },
};

function drawSteam(g, [x, y], time) {
  for (let i = 0; i < 2; i++) {
    const f = (time * .32 + i / 2) % 1;
    const a = x - 9 + i * 18 + Math.sin(time * 1.5 + i) * 6;
    const b = y - 10 - f * 55;
    g.moveTo(a, b).bezierCurveTo(a + 22, b - 24, a - 20, b - 28, a + 4, b - 53)
      .stroke({ color: 0x383537, width: 4, alpha: Math.sin(f * Math.PI) * .58, cap: "round" });
  }
}

function drawStars(g, stars, time) {
  stars.forEach(([x, y], i) => {
    const pulse = (1 + Math.sin(time * 1.7 + i * 1.8)) / 2;
    const r = 4 + pulse * (i < 2 ? 18 : 10);
    g.moveTo(x, y - r).quadraticCurveTo(x + 2, y - 2, x + r * .82, y)
      .quadraticCurveTo(x + 2, y + 2, x, y + r).quadraticCurveTo(x - 2, y + 2, x - r * .82, y)
      .quadraticCurveTo(x - 2, y - 2, x, y - r).fill({ color: 0xfff7cd, alpha: pulse });
  });
}

function drawRain(g, panes, time, level) {
  for (const [x, y, w, h] of panes) {
    for (let i = 0; i < Math.ceil(level * w / 9); i++) {
      const f = (time * (.51 + (i % 3) * .19) + i * .38) % 1;
      const a = x + (i * .618 % 1) * (w - 25) + 23 - f * 14;
      const b = y + (h - 25) * f;
      g.moveTo(a, b).lineTo(a - 8, b + 20)
        .stroke({ width: 3.6, color: 0x457bab, alpha: Math.sin(f * Math.PI) * .7, cap: "round" });
    }
  }
}

function Lines({ id, rain, playing }) {
  const { app } = useApplication();
  const drawing = useRef(null);
  const clock = useRef(0);
  useEffect(() => { app.ticker.maxFPS = 24; }, [app]);
  useTick((ticker) => {
    const g = drawing.current;
    if (!g) return;
    clock.current += ticker.deltaMS / 1000;
    const time = clock.current;
    const { mug, glass, notes, stars } = anchors[id];
    g.clear();
    g.scale.set(app.screen.width / (Number(id) < 4 ? 1448 : 1254));
    if (mug) drawSteam(g, mug, time);
    if (stars) drawStars(g, stars, time);
    if (id === "6") {
      // Dust slowly passing through the desk lamp's beam.
      for (let i = 0; i < 9; i++) {
        const f = (time * .14 + i * .61) % 1;
        const x = 365 + (i * 37 % 95) + Math.sin(time * 1.2 + i) * 7;
        g.circle(x, 620 - f * 87, 3.5).fill({ color: 0xe5ad3e, alpha: .76 * Math.sin(f * Math.PI) });
      }
      const f = (time + 1) % 16;
      if (f < 1.5) {
        const x = 924 - 66 * f;
        const y = 244 + 51 * f;
        g.moveTo(x, y).lineTo(x + 29, y - 23)
          .stroke({ color: 0xfff5d1, width: 3, alpha: Math.sin(f / 1.5 * Math.PI), cap: "round" });
      }
    }
    if (glass) drawRain(g, glass, time, rain);
    // A leaf drifting past the open window in the two morning scenes.
    if (id === "4" || id === "1") {
      const f = (time / 5) % 1;
      const [x, y] = glass[0];
      const a = x + 46 + 28 * Math.sin(f * 7);
      const b = y + f * 117;
      g.moveTo(a, b).quadraticCurveTo(a + 21, b + 3, a + 23, b - 21)
        .quadraticCurveTo(a, b - 22, a, b).fill({ color: 0x4aab80, alpha: .84 * Math.sin(f * Math.PI) });
    }
    if (playing) {
      const f = time * .38 % 1;
      const x = notes[0] + 36 * f;
      const y = notes[1] - 56 * f;
      const ink = { color: 0x241e1e, alpha: Math.sin(f * Math.PI) * .84 };
      g.ellipse(x, y, 10, 7).fill(ink);
      g.moveTo(x + 8, y).lineTo(x + 8, y - 33).lineTo(x + 23, y - 24).stroke({ ...ink, width: 5 });
    }
  });
  return <pixiGraphics ref={drawing} draw={() => {}} />;
}

export default function InkEffects(props) {
  return <CanvasStage><Lines {...props} /></CanvasStage>;
}
