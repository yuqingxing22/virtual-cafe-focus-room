import { clamp, ease, ink, white } from "./pen.js";

// Poses are anchored to the hind paws. The tail follows the hips with a delay.
export function cat(p, t, x, y, scale = 1, lift = 0, facing = 1, crouch = 0) {
  const { ctx, path, oval, place } = p;
  place(x, y, 0, scale, () => {
    ctx.scale(facing, 1);
    const sway = Math.sin(t * 1.52) * 21;
    const curl = Math.sin(t * 1.52 - .9) * 19;
    const tail = `M15 -26 C${56+sway} 44 ${2+curl-80*lift} 68 ${16-91*lift+sway} 113 q8 33 32 21 q13 -7 3 -22`;
    place(0,-38*lift,1.23*lift,1,() => {
      path(tail,null,28,white);
      path(tail,null,21);
    });
    ctx.translate(0, -21*lift);
    place(0,0,.72*lift,1,() => {
      const dip = 55*crouch;
      path(`M-42 -8C-64 -57 -31 -91 -27 ${-121+dip}L10 ${-127+dip}C20 -98 68 -70 49 -16Q44 6 1 2Q-25 3 -42 -8`,ink);
      if (lift > 0) {
        const k = Math.sin(lift * Math.PI);
        place(-20,-20,.48*lift,1,()=>path(`M-12 -2L${-39*lift} ${29-16*k}L${-55*lift} 38`,null,19));
        place(10,-94,-.7*lift,1,()=>path(`M-5 -5Q28 ${8+28*k} ${68*lift} -7`,null,17));
      }
      path("M-29 -60Q-44 -40 -33 -17",null,3,white);
      const look = .1*Math.sin(.87*t)+.09*Math.sin(.48*t) - .45*lift;
      place(-6,-136 + dip + 2*Math.sin(2.1*t),look,1,() => {
        path("M-31 -12Q-29 -42 -21 -48L-7 -30Q5 -32 17 -28Q35 -44 35 -38L32 -11C43 40 -49 42 -31 -12Z",ink);
        path("M-42 -6l-14 -3m14 12-15 3M42 -2l15 -2M42 6l13 5",null,4);
        if (Math.cos(t*.42) < -.48 && lift === 0) {
          const blink = Math.abs(Math.sin(t*2.3)) < .13;
          oval(-9,-6,3,blink?.8:4,white,0);
          oval(14,-6,3,blink?.8:4,white,0);
          path("M-2 3q3 6 6 0q3 6 6 0",null,2.2,white);
        }
      });
    });
  });
}

export function companion(p, scene) {
  const { id, time } = scene;
  const desk = id === "6";
  const t = time % 42;
  const books = [1027,858,1], sill = [1046,550,.8], page = [420,746,.67];
  const table = [346,871,.63], ledge = [329,727,.61];
  const route = desk
    ? [[0,books],[7,books],[7.78,sill],[18,sill],[19.16,page],[30,page],[31.1,sill],[36,sill],[36.8,books],[42,books]]
    : [[0,ledge],[13,ledge],[13.74,table],[26,table],[26.72,ledge],[42,ledge]];
  const i = route.findIndex(([end]) => end > t);
  const [start,from] = route[i-1], [end,to] = route[i];
  if (from === to) {
    const squash = .30 * (1 - ease((t-start)/.27)) + .36 * ease((t-end+.32)/.32);
    cat(p,time,...from,0,1, (i === 1 && t < 1) || i === route.length-1 && t > 41 ? 0 : squash);
    return;
  }
  const f = clamp((t - start)/(end - start));
  const arc = 4*f*(1-f);
  const x = from[0]+(to[0]-from[0])*f;
  const y = from[1]+(to[1]-from[1])*f - (Math.abs(to[0]-from[0]) > 500 ? 280 : desk ? 145 : 92)*arc;
  cat(p,time,x,y,from[2]+(to[2]-from[2])*f,arc,Math.sign(to[0]-from[0]),.32*(1-arc));
}
