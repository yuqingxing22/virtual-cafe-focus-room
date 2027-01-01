// Run with node --test scripts/smoke-test/poses.test.mjs. No browser required.
import assert from "node:assert/strict";
import test from "node:test";
import { coffeeCut, pourPose, sipPose, stretchAngle } from "../../src/studio/drawing/breaks.js";
import { advance, createClock } from "../../src/studio/drawing/camera.js";

test("the kettle clears the filter and pours inside the opening", () => {
  let previous = pourPose(0).tip;
  for (let frame = 0; frame <= coffeeCut*30; frame++) {
    const { tip: [x,y], start, end } = pourPose(frame/30);
    assert.ok(y < 758 && start <= end);
    if (end > start) assert.ok(x > 404 && x < 554);
    assert.ok(Math.hypot(x-previous[0],y-previous[1]) < 2);
    previous = [x,y];
  }
  assert.deepEqual(previous,pourPose(0).tip);
});

test("the mug stays outside the chin and pivots at the lip through the sip", () => {
  let previous = sipPose(0);
  for (let frame = 0; frame <= 360; frame++) {
    const {x,y,a} = sipPose(frame/30);
    const edge = [x + 43*Math.cos(a), y + 43*Math.sin(a)];
    // Contact point on the outside of the cheek, including the ink stroke.
    assert.ok(edge[0] <= 750);
    if (a > 0) assert.ok(Math.hypot(edge[0]-749,edge[1]-573) < .01);
    assert.ok(Math.hypot(x-previous.x,y-previous.y) < 3.1);
    previous = {x,y};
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
