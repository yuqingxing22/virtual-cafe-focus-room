import { ink, peach, white } from "./pen.js";

// Rear three-quarter view. Hair, cheek, nape and neckline stay on one axis.
// The cup passes behind this silhouette as it approaches the hidden mouth.
export function reader({ path, oval, place }, x, y, scale) {
  place(x,y,0,scale,()=>{
    path("M-79 29Q-81 90 -44 94L-33 113Q31 140 75 102Q56 85 55 46Z",white);
    path("M28 131Q59 125 78 109",null,3.2);
    path("M-96 10C-106 -48 -60 -106 4 -98C75 -96 113 -38 99 20Q85 80 8 82Q-82 85 -96 10Z",ink);
    path("M-37 -91C-10 -117 68 -68 75 9L62 13Q45 -63 -37 -91Z",white);
    path("M-50 -51l-10 14M-49 -39l-4 7M65 -47l5 11",null,2.5,white);
    oval(75,30,28,38,white);
    path("M80 -7C53 1 55 64 84 65M49 14l10 -4M47 25l10 -4M47 36l10 -4M50 47l10 -4M57 56l8 -3",null,3.5);
    path("M-61 60C-60 22 -8 16 7 53L-4 77Z",peach,3.6);
    path("M-56 57C-28 28 -1 43 11 68C25 98 53 163 25 183C-10 212 -68 186 -63 131Q-71 76 -56 57Z",ink);
    path("M-45 88q-6 17 -3 39M-40 105v12M9 112l7 28",null,2.8,white);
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
