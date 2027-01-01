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
    // Maintain reach as the forearm unfolds to put the kettle down.
    const reach = Math.hypot(ex-wx,ey-wy);
    assert.ok(wy > 680 && wx < ex-80);
    assert.ok(reach > 160 && reach < 180);
    if (frame/30 <= 6.78) {
      assert.ok(wy < ey-95 && 889-y > 65 && 889-y < 175);
    }
    if (y >= 869) assert.ok(x > 520);
    assert.ok(filled >= previous.filled && surface <= previous.surface);
    if (bottom > top) {
      assert.ok(Math.abs(x - 453) < 24 && pose.angle < 0);
      if (top > y) assert.ok(top >= previous.top);
    }
    if (filled > previous.filled) assert.ok(bottom > surface && bottom > 889);
    assert.ok(Math.hypot(x-previous.tip[0],y-previous.tip[1]) < 4.1);
    previous = pose;
  }
  assert.equal(previous.filled,1);
  assert.equal(previous.top,previous.bottom);
  // The lowest point of the kettle base and its outline meet the counter.
  assert.ok(Math.abs(previous.y + 79.1 + 2 - 1005) < 1);
  assert.deepEqual(previous,pourPose(coffeeCut-.5));
  assert.ok(previous.elbow[1] < previous.wrist[1]);
});

test("the rim meets the lip before the mug tips, with the elbow following the grip", () => {
  const entry = sipPose(0), rest = sipPose(12);
  assert.ok(entry.y > rest.y+15 && entry.pitch < rest.pitch && entry.shoulders < rest.shoulders);
  assert.equal(entry.a,0);
  assert.equal(sipPose(1.48).y,rest.y);
  assert.ok(sipPose(1.95).y < rest.y && sipPose(1.95).shoulders === 0);
  assert.ok(sipPose(2.4).shoulders < 0 && sipPose(2.4).pitch === rest.pitch);
  const contact = sipPose(4.32), tilted = sipPose(5.16);
  assert.equal(contact.a,0);
  assert.ok(tilted.a > .2 && tilted.pitch > contact.pitch);
  assert.ok(tilted.elbowY < contact.elbowY-4 && tilted.rise > contact.rise);

  let previous = entry;
  for (let frame = 0; frame <= 360; frame++) {
    const t = frame/30;
    const p = sipPose(t);
    const dx = p.x + 43*Math.cos(p.a) - p.headX, dy = p.y + 43*Math.sin(p.a) - p.headY;
    const u = dx*Math.cos(p.pitch) + dy*Math.sin(p.pitch);
    const v = dy*Math.cos(p.pitch) - dx*Math.sin(p.pitch);
    // The drawn lip is at (-98,72). The outer ink strokes meet before
    // the filled shapes do. Keep the rim outside the face through release.
    assert.ok(u <= -99.99);
    const gap = Math.hypot(u+100,v-72);
    if (t >= 4.32 && t <= 5.68) assert.ok(gap < .01);
    if (t <= 3.9 || t >= 6.1) assert.ok(gap > 4);
    assert.ok(Math.abs(Math.hypot(p.elbowX-837,p.elbowY-689)-155) < .001);
    assert.ok(Math.abs(Math.hypot(p.elbowX-p.wristX,p.elbowY-p.wristY)-126) < .001);
    assert.ok(p.elbowY > p.wristY);
    assert.ok(Math.abs(p.pitch-previous.pitch) < .004);
    assert.ok(Math.hypot(p.x-previous.x,p.y-previous.y) < 2);
    previous = p;
  }
  assert.deepEqual(sipPose(24),rest);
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
