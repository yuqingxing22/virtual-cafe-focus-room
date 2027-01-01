import { clamp, ease, peach, mint, white } from "./pen.js";

// Wall-clock light is independent of the listener's ASMR slot.
const hours = [
  [0, [72, 79, 119], [115, 125, 163]],
  [5, [82, 90, 132], [141, 143, 174]],
  [6.5, [161, 185, 218], [255, 204, 181]],
  [8, [193, 225, 247], [255, 246, 223]],
  [12, [199, 230, 251], [233, 248, 255]],
  [16, [185, 222, 246], [255, 244, 227]],
  [18, [189, 176, 213], [255, 188, 154]],
  [19.5, [103, 111, 163], [223, 165, 182]],
  [21, [77, 84, 124], [114, 128, 161]],
  [24, [72, 79, 119], [115, 125, 163]],
];

export function light(hour) {
  const i = hours.findIndex(([h]) => h > hour);
  const lo = hours[i - 1], hi = hours[i];
  const t = ease((hour - lo[0]) / (hi[0] - lo[0]));
  const shade = (j) => "rgb(" + lo[j].map((v, k) => Math.round(v + t * (hi[j][k] - v))).join(",") + ")";
  return {
    hour, top: shade(1), bottom: shade(2),
    night: 1 - ease((hour - 5) / 2) + ease((hour - 18) / 2),
  };
}

function sky(p, scene, x, y, w, h) {
  const { ctx, path, oval, wash, place } = p;
  const { sun, time } = scene;
  ctx.fillStyle = wash(y, y + h, sun.top, sun.bottom);
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
  ctx.save();
  ctx.globalAlpha *= sun.night;
  for (const [i, a, b] of [[0,.32,.18],[1,.83,.36],[2,.2,.33],[3,.62,.43],[4,.39,.62],[5,.84,.67]]) {
    const f = 1 + .18 * Math.sin(time * 1.5 + i * 3);
    place(x + w * a, y + h * b, 0, f * (i < 2 ? 1 : .36), () =>
      path("M0 -14Q1 -2 12 0Q1 2 0 14Q-1 2 -12 0Q-1 -2 0 -14", white, 1, white));
  }
  const moon = sun.hour < 7 ? sun.hour + 24 : sun.hour;
  place(x + w * .68, y + h * (.22 + .058 * Math.cos((moon - 19) * .53)), -.09, w / 390, () => {
    path("M7 -36C53 -18 30 54 -17 34Q-31 28 -36 14C4 34 26 -12 7 -36Z","#fff0af");
  });
  const f = (time + 2) % 26;
  if (f < 1.4) {
    ctx.save();
    ctx.globalAlpha *= Math.sin(f * Math.PI / 1.4);
    place(x + w * .45 - f * 66, y + h * .23 + f * 47, 0, 1, () => path("M0 0l24 -17",null,3,white));
    ctx.restore();
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha *= 1 - sun.night;
  const day = clamp((sun.hour - 6) / 13);
  oval(x + w * (.28 + day * .47), y + h * (.61 - .39 * Math.sin(day * Math.PI)), 32, 32, "#ffdf8d", 4);
  for (let k = 0; k < 2; k++) {
    const drift = (time * 4 + 110 + k * w * .62) % (w + 260);
    place(x - 120 + drift, y + h * (.25 + .18 * k), 0, k ? .68 : .91, () =>
      path("M-73 3Q-68 -24 -38 -15C-34 -56 22 -55 28 -22Q55 -40 67 -7Q90 -9 92 3Z", "#fffffff0", 3.5));
  }
  ctx.restore();
}

function houses(p, sun) {
  const { path } = p;
  path("M-230 117Q-211 59 -184 83Q-160 41 -135 87Q-103 76 -99 125Z",mint);
  path("M-119 102V63H-95V102M98 103V66H121V101M-205 167L-127 86H-53L-5 146V219H-214ZM6 151L64 93H182V219H6Z",white);
  path("M-54 86L-129 171M-111 96L-135 123M-89 96L-126 136M80 104L48 144M108 105L74 145M136 105L96 151",null,3.7);
  path("M-74 136h12v25h-12ZM-50 136h12v25h-12Z",sun.night > .5 ? "#fff0b0" : "#d9eef9",3.8);
  path("M-12 202Q-19 111 25 135Q36 138 39 152Q76 135 80 177L72 209Z",mint);
}

export function roundWindow(p, scene) {
  const { ctx, path, oval, place } = p;
  place(976,346,0,1,() => {
    oval(0,0,200,209,white);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0,0,180,190,0,0,Math.PI * 2);
    ctx.clip();
    sky(p,scene,-180,-190,360,380);
    houses(p,scene.sun);
    path("M-10 -199H4V-6H190V8H4V201H-10V8H-190V-6H-10Z",white);
    ctx.restore();
    oval(0,0,180,190,null);
  });
}

function leaves({ path }) {
  path("M-10 -6C-3 -39 35 -52 40 -33Q43 -23 20 -10C74 -11 52 28 31 16L16 8C37 45 -9 48 -9 12Q-26 48 -40 24Q-49 2 -10 -6", "#a7e6b3",4);
}

export function cafeWindow(p, scene) {
  const { ctx, path, place } = p;
  ctx.save();
  ctx.clip(new Path2D("M190 706V305A187 190 0 0 1 564 305V683L282 726L273 693Z"));
  sky(p,scene,189,112,379,630);
  path("M173 398Q233 261 374 248M224 331Q244 230 198 210M277 297Q324 273 352 305",null,5);
  [[216,246,1],[277,184,1.2],[308,239,.67],[336,166,.74],[342,318,.9],[412,303,.8],[224,389,.72]].forEach(([x,y,r],i) =>
    place(x,y,.4 * i + Math.sin(scene.time * 1.3 + i) * .07,r,() => leaves(p)));
  path("M188 754V567Q203 547 222 577Q269 543 252 594Q314 586 300 648Q332 621 353 653C324 588 384 616 391 649Q425 566 449 628V758Z","#a3e9af",4);
  path("M207 680q-8 -58 30 -77m-30 38-11-24m56 26q12-3 8 8m12 14 7 3m-13-51q11-14 16-1m43 92q-8-10 19-17m15-19 16-9",null,3.5);
  path("M480 665V496Q481 486 486 496L491 664Z",white,3.5);
  path("M363 558Q381 539 482 499Q553 519 605 557Q480 563 363 558Z",peach,4);
  path("M403 546Q481 533 567 545M482 507L453 538M438 541l-10 15M531 542l9 13M425 672Q420 651 446 651Q471 650 475 670L483 726M425 670L444 733M445 670L458 716M427 668H476M483 658H529M483 669H530M502 669V716",null,3.7);
  if (scene.rain > 0) {
    for (let i=1; i<=Math.ceil(62 * scene.rain); i++) {
      const t = (scene.time * (.20 + (i % 3) * .03) + i * .387) % 1;
      place(199 + ((i * 101 + 444 - t * 231) % 427),117 + 548*t,0,.7 + i%4*.15,() =>
        path("M0 0l-13 32",null,2.8,scene.sun.night > .48 ? "#d6eaff9e" : "#485664bf"));
    }
  }
  path("M387 100H401V436L570 424V438L401 450V741H387V451L174 464V451L387 437Z",white);
  ctx.restore();
}

export function panorama(p,scene) {
  const {ctx,path,place}=p;
  const frame = new Path2D("M171 908L172 433C174 31 1044 -70 1056 442V907Z");
  path(frame,white,5);
  ctx.save();
  ctx.clip(frame);
  sky(p,scene,169,66,890,846);
  place(627,599,0,2.03,() => houses(p,scene.sun));
  // Clear sky behind the silhouette, and a low hedge behind its paws.
  path("M148 828Q164 783 188 811Q212 766 244 818Q266 798 290 836Q323 823 335 855Q343 825 383 857L398 917H148Z",mint);
  path("M1063 563Q912 518 829 611Q1003 535 1066 598M961 545Q962 492 889 432M891 562Q857 546 790 534",null,5);
  for (const [i,x,y,r] of [[1,884,432,1.2],[2,955,490,1.2],[3,997,565,1.1],[4,866,560,1.1],[5,779,533,1],[6,816,615,1.2],[7,1020,468,1.15]]) {
    place(x,y,i+Math.cos(scene.time*1.2+i)*.09,r,()=>leaves(p));
  }
  path("M144 499H595V50H619V499H1070V521H619V920H595V521H144Z",white,5);
  ctx.restore();
  path("M140 908V424C142 0 1073 -114 1086 436V909",null,5);
  path("M98 904Q614 899 1127 903L1134 934H100L98 904ZM193 935V1118M1041 934V1120",white,5);
}
