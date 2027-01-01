import { ink, peach, white } from "./pen.js";

// Seated facing the window, seen over her left shoulder. Keep the ear on
// the cup side, the ponytail at the nape and the lip on the jaw contour.
export function reader({ path, oval, place }, x, y, scale, pitch = 0) {
  place(x,y,pitch,scale,()=>{
    path("M-92 18Q-91 41 -100 54Q-104 60 -96 61L-94 63Q-94 68 -98 70Q-100 72 -96 74Q-93 75 -94 77Q-86 94 -56 92L-52 89L-38 116Q13 133 63 105L43 46Z",white);
    path("M-97 72q4 2 9 0",null,2.7);
    path("M-30 126Q15 140 62 112",null,3.7);
    path("M-98 6C-105 -51 -66 -102 2 -101C72 -103 116 -43 99 22Q84 85 8 81Q-81 74 -98 6Z",ink);
    path("M-86 7C-86 -71 -17 -124 48 -91C-21 -97 -65 -43 -70 11Z",white);
    path("M29 -61l10 12M35 -66l5 6M68 8l-13 10",null,2.8,white);
    oval(-73,19,26,35,white);
    path("M-74 -15C-51 -11 -47 47 -76 53M-51 3l-8 -2M-48 13l-9 -2M-48 23l-9 -2M-50 33l-8 -2M-56 43l-7 -3",null,3.4);
    path("M5 65C5 20 67 17 80 53L72 75Z",peach,4);
    path("M9 71C20 27 72 31 83 67C96 114 137 184 72 194C1 205 11 117 9 71Z",ink);
    path("M31 81q-4 21 3 46M39 99l1 11M72 86q9 14 13 39",null,3,white);
  });
}

export function steam(p,x,y,time) {
  for (let i=0;i<3;i++) {
    const f=(time/3+i/3)%1;
    p.ctx.save();
    p.ctx.globalAlpha*=Math.sin(f*Math.PI)*.62;
    p.place(x-16+i*16,y-f*54,Math.sin(time*Math.PI*2/3+i)*.11,1,()=>p.path("M0 0C-12 -22 16 -20 2 -46",null,4.1));
    p.ctx.restore();
  }
}
