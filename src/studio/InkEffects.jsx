import { useEffect, useRef } from "react";
import { Sprite, Texture } from "pixi.js";
import { CanvasStage, useApplication, useTick } from "../canvas/index.js";
import { pen, ease, white } from "./drawing/pen.js";
import { light } from "./drawing/window.js";
import { drawBreak } from "./drawing/breaks.js";
import { drawStudy } from "./drawing/study.js";

function localLight() {
  const now = new Date();
  return light(now.getHours() + now.getMinutes() / 60);
}

function paint(canvas, scene, cut, kind) {
  const ctx = canvas.getContext("2d");
  const side = canvas.width / 1254;
  ctx.setTransform(side, 0, 0, side, 0, 0);
  ctx.clearRect(0, 0, 1254, 1254);
  const p = pen(ctx);
  if (cut < .62) drawStudy(p, scene, Math.min(1, cut / .56));
  else drawBreak(p, scene, kind);
  if (cut > .48 && cut < .84) {
    ctx.globalAlpha = cut < .62 ? ease((cut - .48) / .14) : 1 - ease((cut - .62) / .22);
    ctx.fillStyle = white;
    ctx.fillRect(0, 0, 1254, 1254);
    ctx.globalAlpha = 1;
  }
}

// One vector surface for the moving ink. Pixi owns the clock, scene and resolution.
function Animation({ away, ...props }) {
  const { app } = useApplication();
  const surface = useRef(null);
  const clock = useRef({ study: 0, rest: 0, cut: away ? 1 : 0, kind: away });
  useTick((ticker) => {
    if (!surface.current) return;
    const { canvas, sprite } = surface.current;
    const side = app.screen.width;
    if (!side) return;
    sprite.width = sprite.height = side;
    const c = clock.current;
    const dt = Math.min(.1, ticker.deltaMS / 1000);
    if (away) {
      if (c.kind !== away) c.rest = 0;
      c.kind = away;
    }
    c.cut = Math.max(0, Math.min(1, c.cut + (away ? 1 : -1) * dt / 3.2));
    if (c.cut < .62) c.study += dt;
    else c.rest += dt;
    paint(canvas, { ...props, time: c.cut < .62 ? c.study : c.rest, sun: localLight() }, c.cut, c.kind);
    sprite.texture.source.update();
  });
  useEffect(() => {
    const canvas = document.createElement("canvas");
    // Keep the texture frame square and scale the sprite as the viewport changes.
    canvas.width = canvas.height = Math.min(1254, Math.max(720, Math.ceil(app.screen.width * 2)));
    const sprite = new Sprite(Texture.from(canvas, true));
    app.ticker.maxFPS = 24;
    app.stage.addChild(sprite);
    surface.current = { canvas, sprite };
    return () => {
      surface.current = null;
      sprite.destroy({ texture: true, textureSource: true });
    };
  }, [app]);
  return null;
}

function Still({ away }) {
  const img = useRef(null);
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1254;
    paint(canvas, { time: 4, sun: localLight() }, 1, away);
    img.current.src = canvas.toDataURL();
  }, [away]);
  return <img alt="" ref={img} className="break-still" />;
}

export default function InkEffects(props) {
  if (!props.animated) return props.away ? <Still away={props.away} /> : null;
  return <CanvasStage><Animation {...props} /></CanvasStage>;
}
