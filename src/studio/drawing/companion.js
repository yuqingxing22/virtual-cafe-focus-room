import { ease, ink, white } from "./pen.js";

function flick(t, start) {
  return ease((t - start) / .12) - ease((t - start - .12) / .34);
}

// Back view throughout. A paw can reach out, but the hips stay on the same perch.
export function cat(p, t, x, y, scale = 1, facing = 1) {
  const { ctx, path, place } = p;
  const s = t % 34;
  const settle = (delay) => ease((s - 3.8 - delay) / 3.4) - ease((s - 21 - delay) / 3.3);
  const hips = settle(.1);
  const shoulders = settle(.55);
  const chin = ease((s - 5.1) / 3.5) - ease((s - 20.6) / 2.4);
  const reach = ease((s - 4.2) / 2.6) - ease((s - 22.3) / 2.6);
  const breath = 2.1 * Math.sin(1.54*t) + .55 * Math.sin(2.9*t);
  const glance = ease((s - 27) / 1.4) - ease((s - 30.2) / 2.1);
  const listen = ease((s - 14.1) / .75) - ease((s - 15.2) / 1.8);
  const headX = -5 - 48*shoulders - 5*glance;
  const headY = -138 + 62*shoulders + 44*chin - 9*listen - 5*glance + breath*(1 - .85*chin);
  place(x, y, 0, scale, () => {
    ctx.scale(facing, 1);
    // A slow wave travels down the tail. The tip keeps curling after the base rests.
    const loose = 1 - .76*hips;
    const sweep = loose * 27 * Math.sin(.91*t);
    const tip = loose * 42 * Math.sin(.91*t - 1.35) + 9*Math.sin(1.34*t - .5);
    const curl = 7*Math.cos(1.41*t) + 8*listen;
    const tail = `M${19+12*hips} -19 C${66+sweep} 42 ${tip-15} 77 ${tip+4} 119
      c12 ${26+curl} 43 ${15+curl} ${36+curl} -8`;
    path(tail, null, 28, white);
    path(tail, null, 21);
    // The front legs extend first. The shoulder blades follow, then the chin.
    if (reach > 0) {
      path(`M-16 -23Q${-38-57*reach} -27 ${-32-63*reach} -9
        Q${-34-64*reach} 4 ${-16-57*reach} 2L12 -3`, ink);
    }
    const neck = headY + 18;
    const back = -78 + 14*hips + breath;
    path(`M-42 -7 C${-60-15*hips} -54 ${headX-24} ${neck+34} ${headX-20} ${neck-12}
      L${headX+17} ${neck-6} C${22-56*hips} ${back+9} ${57+16*hips} ${back-12} ${49+15*hips} -24
      Q${45+15*hips} 6 7 2 Q-26 4 -42 -7Z`, ink);
    path(`M${-30+44*hips} ${-56+10*hips+breath} q-20 13 -10 35`, null, 3, white);
    const ear = flick(s, 2.1) + flick(s, 13.8) + flick(s, 28.1);
    const farEar = flick(s, 9.6) + flick(s, 14.3) + flick(s, 28.5);
    const tilt = .044*Math.sin(t*.83) - .16*glance - .24*chin + .11*listen;
    place(headX, headY, tilt, 1, () => {
      path(`M-31 -12 Q-31 -40 ${-23-16*ear} ${-48+16*ear} L-7 -29
        Q5 -32 17 -28 Q${35+14*farEar} ${-46+7*farEar} ${35+9*farEar} ${-40+11*farEar}
        L32 -11 C43 40 -49 42 -31 -12Z`, ink);
      path("M-42 -6l-14 -3m14 12-15 3M42 -2l15 -2M42 6l13 5", null, 4);
    });
  });
}

export function companion(p, scene) {
  if (scene.id === "6") cat(p, scene.catTime ?? scene.time, 1038, 858);
  else cat(p, scene.catTime ?? scene.time, 346, 724, .61, -1);
}
