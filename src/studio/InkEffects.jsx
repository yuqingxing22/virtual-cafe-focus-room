import { useEffect, useRef } from "react";
import { Sprite, Texture } from "pixi.js";
import { CanvasStage, useApplication, useTick } from "../canvas/index.js";
import { light } from "./drawing/window.js";
import { advance, createClock, renderFrame } from "./drawing/camera.js";

function localLight() {
  const now = new Date();
  return light(now.getHours() + now.getMinutes() / 60);
}

// One vector surface for the moving ink. Pixi owns the clock, scene and resolution.
function Animation({ away, seated, onReady, ...props }) {
  const { app } = useApplication();
  const surface = useRef(null);
  const clock = useRef(null);
  if (!clock.current) clock.current = createClock(away, seated);
  useTick((ticker) => {
    if (!surface.current) return;
    const { sprite } = surface.current;
    const side = app.screen.width;
    if (!side) return;
    sprite.width = sprite.height = side;
    const c = clock.current;
    const dt = Math.min(.1, ticker.deltaMS / 1000);
    advance(c, away, dt);
    renderFrame(surface.current, { ...props, sun: localLight(), catTime: c.catTime, penTime: c.penTime }, c);
    sprite.texture.source.update();
    if (!surface.current.ready) {
      surface.current.ready = true;
      onReady(true);
    }
  });
  useEffect(() => {
    const canvas = document.createElement("canvas");
    // Keep the texture frame square and scale the sprite as the viewport changes.
    canvas.width = canvas.height = Math.min(1254, Math.max(720, Math.ceil(app.screen.width * 2)));
    const sprite = new Sprite(Texture.from(canvas, true));
    app.ticker.maxFPS = 30;
    app.stage.addChild(sprite);
    surface.current = { canvas, sprite };
    return () => {
      surface.current = null;
      sprite.destroy({ texture: true, textureSource: true });
    };
  }, [app]);
  return null;
}

export default function InkEffects(props) {
  return <CanvasStage><Animation {...props} /></CanvasStage>;
}
