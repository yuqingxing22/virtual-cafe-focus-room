// Run with node --test scripts/smoke-test/poses.test.mjs. No browser required.
import assert from "node:assert/strict";
import test from "node:test";
import { coffeeCut, pourPose, sipPose } from "../../src/studio/drawing/breaks.js";
import { stretchPose } from "../../src/studio/drawing/stretch.js";
import { advance, createClock } from "../../src/studio/drawing/camera.js";

test("coffee falls from the spout into the counter mug before the level rises", () => {
  let previous = pourPose(0);
  assert.equal(previous.filled,0);
  for (let frame = 0; frame <= coffeeCut*30; frame++) {
    const pose = pourPose(frame/30);
    const { tip: [x,y], top, bottom, surface, filled } = pose;
    assert.ok(y <= top && top <= bottom);
    const [wx,wy] = pose.wrist, [ex,ey] = pose.elbow;
    // The wrist stays below the shoulder and above the projecting elbow.
    // Measure an actual reach rather than just testing a joined outline.
    const reach = Math.hypot(ex-wx,ey-wy);
    assert.ok(wy > 680 && wy < ey-95 && wx < ex-80);
    assert.ok(reach > 160 && reach < 180);
    assert.ok(889-y > 65 && 889-y < 175);
    assert.ok(filled >= previous.filled && surface <= previous.surface);
    if (bottom > top) {
      assert.ok(Math.abs(x - 453) < 24 && pose.angle < 0);
      if (top > y) assert.ok(top >= previous.top);
    }
    if (filled > previous.filled) assert.ok(bottom > surface && bottom > 889);
    assert.ok(Math.hypot(x-previous.tip[0],y-previous.tip[1]) < 2.2);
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
  assert.equal(sipPose(2.4).pitch,previous.pitch);
  assert.ok(sipPose(4).pitch < sipPose(4.8).pitch);
  for (let frame = 0; frame <= 360; frame++) {
    const pose = sipPose(frame/30);
    const {x,y,a,headX,headY,pitch,shoulders,rise} = pose;
    // Express the rim in the head's moving coordinate system.
    const dx = x + 43*Math.cos(a) - headX, dy = y + 43*Math.sin(a) - headY;
    const u = dx*Math.cos(pitch) + dy*Math.sin(pitch);
    const v = dy*Math.cos(pitch) - dx*Math.sin(pitch);
    // Allow two board units between the filled shapes for the ink stroke.
    assert.ok(u <= -89.99);
    if (frame >= 120 && frame <= 168) assert.ok(Math.hypot(u+90,v-63) < .01);
    assert.ok(Math.abs(shoulders) < .025 && Math.abs(pitch) < .09 && Math.abs(rise) < 5);
    const reach = Math.hypot(pose.elbowX-pose.wristX, pose.elbowY-pose.wristY);
    assert.ok(reach > 105 && reach < 145);
    assert.ok(pose.elbowY > pose.wristY && y+85 < 800);
    assert.ok(Math.abs(pitch-previous.pitch) < .004);
    assert.ok(Math.hypot(x-previous.x,y-previous.y) < 3.1);
    previous = pose;
  }
  assert.deepEqual(sipPose(12),sipPose(0));
});

test("both arms reach together without stretching the bones or reversing an elbow", () => {
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const onCanvas = ({x,y,angle}, point) => ({
    x: x+point.x*Math.cos(angle)-point.y*Math.sin(angle),
    y: y+point.x*Math.sin(angle)+point.y*Math.cos(angle),
  });
  let previous = stretchPose(0);
  for (let frame = 1; frame <= 720; frame++) {
    const pose = stretchPose(frame/30);
    for (const side of ["left","right"]) {
      const { shoulder, elbow, wrist } = pose[side];
      assert.ok(Math.abs(distance(shoulder,elbow)-151) < .001);
      assert.ok(Math.abs(distance(elbow,wrist)-146) < .001);
      assert.ok(wrist.y < elbow.y && elbow.y < shoulder.y);
      assert.ok(side === "left" ? elbow.x < shoulder.x : elbow.x > shoulder.x);
      assert.equal(wrist.y,pose.hands.y);
      assert.ok(Math.abs(distance(wrist,pose.hands)-40) < .001);
      for (const joint of ["shoulder","elbow","wrist"]) {
        const before = onCanvas(previous,previous[side][joint]);
        const after = onCanvas(pose,pose[side][joint]);
        assert.ok(distance(before,after) < 1.35);
      }
    }
    assert.ok(pose.left.wrist.x < pose.hands.x && pose.hands.x < pose.right.wrist.x);
    assert.ok(Math.abs(pose.nod) < .035);
    assert.ok(Math.abs(pose.angle) < Math.PI/20);
    assert.ok(Math.abs(pose.angle-previous.angle) < .003);
    previous = pose;
  }
});

test("the stretch reaches up before bending, returns to center and loops", () => {
  const rest = stretchPose(0);
  for (const start of [0,12]) {
    const lift = stretchPose(start+1.6);
    assert.ok(lift.hands.y < rest.hands.y-10 && lift.y < rest.y);
    assert.ok(lift.angle === 0);
    assert.ok(stretchPose(start+9.5).angle === 0);
  }
  assert.ok(stretchPose(5).angle > 0);
  assert.equal(stretchPose(5).angle,-stretchPose(17).angle);
  assert.deepEqual(stretchPose(24),rest);
});

test("cut immediately both ways and resume the same stroke, even mid-sip", () => {
  const restored = createClock("short",true);
  advance(restored,"short",1/30);
  assert.ok(restored.rest >= coffeeCut);
  for (const kind of ["short","long"]) {
    for (const stop of [1, 18, 19, 42, 89, 291, 303, 442, 780]) {
      const clock = createClock(null);
      advance(clock,null,1.2);
      for (let i=0; i<stop; i++) {
        advance(clock,kind,1/30);
        assert.equal(clock.kind,kind);
        assert.equal(clock.study,1.2);
        assert.ok(Math.abs(clock.rest-(i+1)/30) < 1e-10);
      }
      advance(clock,null,1/30);
      assert.equal(clock.kind,null);
      assert.equal(clock.study,1.2+1/30);
      assert.equal(clock.rest,0);
    }
  }
});
