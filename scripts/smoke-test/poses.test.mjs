// Run with node --test scripts/smoke-test/poses.test.mjs. No browser required.
import assert from "node:assert/strict";
import test from "node:test";
import { coffeeCut, pourPose, sipPose, stretchAngle } from "../../src/studio/drawing/breaks.js";
import { advance, createClock } from "../../src/studio/drawing/camera.js";

test("coffee falls from the spout into the counter mug before the level rises", () => {
  let previous = pourPose(0);
  assert.equal(previous.filled,0);
  for (let frame = 0; frame <= coffeeCut*30; frame++) {
    const pose = pourPose(frame/30);
    const { tip: [x,y], top, bottom, surface, filled } = pose;
    assert.ok(y < 840 && y <= top && top <= bottom);
    assert.ok(filled >= previous.filled && surface <= previous.surface);
    if (bottom > top) {
      assert.ok(Math.abs(x - 479) < 45);
      if (top > y) assert.ok(top >= previous.top);
    }
    if (filled > previous.filled) assert.ok(bottom > surface && bottom > 870);
    assert.ok(Math.hypot(x-previous.tip[0],y-previous.tip[1]) < 2);
    previous = pose;
  }
  assert.equal(previous.filled,1);
  assert.equal(previous.top,previous.bottom);
  assert.deepEqual(previous.tip,pourPose(0).tip);
});

test("shoulders follow the hands and the rim follows the chin through a small nod", () => {
  let previous = sipPose(0);
  assert.ok(sipPose(2).shoulders === 0);
  assert.ok(sipPose(2).y < previous.y);
  assert.ok(sipPose(2.4).shoulders < 0);
  assert.equal(sipPose(2.4).pitch,0);
  assert.ok(sipPose(4).pitch < sipPose(4.8).pitch);
  for (let frame = 0; frame <= 360; frame++) {
    const pose = sipPose(frame/30);
    const {x,y,a,headX,headY,pitch,shoulders,rise} = pose;
    // Express the rim in the head's moving coordinate system.
    const dx = x + 43*Math.cos(a) - headX, dy = y + 43*Math.sin(a) - headY;
    const u = dx*Math.cos(pitch) + dy*Math.sin(pitch);
    const v = dy*Math.cos(pitch) - dx*Math.sin(pitch);
    assert.ok(u <= -76);
    if (frame >= 120 && frame <= 168) assert.ok(Math.hypot(u+77,v-66) < .01);
    assert.ok(Math.abs(shoulders) < .025 && Math.abs(pitch) < .06 && Math.abs(rise) < 5);
    assert.ok(Math.abs(pitch-previous.pitch) < .004);
    assert.ok(Math.hypot(x-previous.x,y-previous.y) < 3.1);
    previous = pose;
  }
  assert.deepEqual(sipPose(12),sipPose(0));
});

test("the stretch pauses upright and changes direction without snapping", () => {
  let previous = 0;
  for (let frame = 0; frame <= 720; frame++) {
    const angle = stretchAngle(frame/30);
    assert.ok(Math.abs(angle) < Math.PI/20);
    assert.ok(Math.abs(angle-previous) < .003);
    if (frame % 360 === 0) assert.equal(angle,0);
    previous = angle;
  }
});

test("restoring after pouring stays seated and cancelling any shot returns to the desk", () => {
  assert.equal(createClock("short",true).rest,coffeeCut);
  for (const kind of ["short","long"]) {
    for (const stop of [1, 18, 19, 42, 89, 291, 303, 442, 780]) {
      const clock = createClock(null);
      for (let i=0; i<stop+100; i++) advance(clock, i<stop ? kind : null, 1/30);
      assert.equal(clock.cut,0);
      assert.ok(Number.isFinite(clock.penTime));
    }
  }
});
