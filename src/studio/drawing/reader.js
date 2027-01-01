import { ink, peach, white } from "./pen.js";

// Neck pivot is (0, 0). The lower tie swings after each nod.
export function reader(p, time, x, y, angle, scale, facing = 1) {
  const { path, oval, ctx, place } = p;
  place(x,y,angle,scale,() => {
    ctx.scale(facing,1);
    path("M-31 -57C-32 -12 -17 -6 -4 22L49 1L33 -44Z",white);
    path("M45 -105C96 -100 110 -27 55 -24L64 -6",white);
    path("M-83 -111C-79 -202 58 -216 86 -138Q95 -105 75 -84Q103 -73 84 -64Q66 -58 52 -61Q32 7 -51 -22C-82 -29 -100 -73 -83 -111",ink);
    path("M76 -84Q94 -77 97 -97");
    path("M-40 -174C-13 -211 34 -182 58 -104L46 -101Q7 -181 -40 -174Z",white);
    oval(59,-70,28,32,white);
    path("M56 -100Q26 -76 52 -42M38 -87l10 -4M33 -78l10 -4M32 -68l10 -4M34 -58l10 -5M39 -50l8 -5M64 -40L72 -17",null,3.6);
    path("M-14 -90l-16 1M-14 -51l15 9M62 -135l7 17",null,2,white);
    path("M-86 -93C-74 -111 -33 -94 -37 -64L-55 -52Z",peach,2.5);
    place(-74,-88,.07*Math.sin(time*1.8)-angle*.45,1,() => {
      path("M-9 -6C-45 -2 -31 39 -43 74C-71 155 20 158 34 99C51 27 29 -13 -9 -6Z",ink);
      path("M-11 35l-3 24M-5 44l-.7 11M32 21q6 18 4 40",null,2.7,white);
    });
  });
}

export function steam(p,x,y,time) {
  for (let i=0;i<3;i++) {
    const f=(time*.34+i/3)%1;
    p.ctx.save();
    p.ctx.globalAlpha*=Math.sin(f*Math.PI)*.62;
    p.place(x-16+i*16,y-f*54,Math.sin(time+i)*.11,1,()=>p.path("M0 0C-12 -22 16 -20 2 -46",null,4.1));
    p.ctx.restore();
  }
}
