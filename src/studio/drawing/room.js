import { ink, mint, peach, white } from "./pen.js";
import { sky } from "./window.js";

export const butter = "#fff1c6";

// The view is drawn behind the glazing bars. Nothing on the character layer
// needs cutting out when the sky changes, even between the raised arms.
export function arch(p, scene, x, y, w, h, panoramic = false) {
  const { ctx, path, place } = p;
  place(x, y, 0, 1, () => {
    const r = w / 2;
    const arch = (d) => new Path2D(`M${d} ${h-d}V${r}A${r-d} ${r-d} 0 0 1 ${w-d} ${r}V${h-d}Z`);
    path(arch(0), white, 5);
    const glass = arch(19);
    ctx.save();
    ctx.clip(glass);
    sky(p, scene, 16, 16, w-32, h-32, panoramic);
    const color = scene.sun.night > .5 ? "#fff2b6" : "#d3eafd";
    for (const side of [1,-1]) {
      place(side === 1 ? 18 : w-18, h-18, 0, w / 520, () => {
        ctx.scale(side, 1);
        const dy = side === 1 ? 0 : 18;
        ctx.translate(0, dy);
        path("M40 -80V-133H64V-80M-18 -104H112L193 -14V23H-19Z", white);
        path("M112 -103L31 0M82 -93L42 -43M54 -93L28 -61", null, 3.7);
        path("M99 -47h12v24H99ZM127 -47h12v24H127Z", color, 3.3);
        path("M-19 -74Q20 -93 23 -48Q61 -66 68 -14Q93 -17 86 16H-19Z",mint);
      });
    }
    // Leave one clear pane behind the raised arms.
    if (panoramic) path(`M0 ${h*.69}H${w}v16H${r+8}V${h}h-16V${h*.69+16}H0Z`,white);
    else path(`M${r-8} 0h16V${h*.53}H${w}v16H${r+8}V${h}h-16V${h*.53+16}H0v-16H${r-8}Z`,white);
    ctx.restore();
    path(glass, null, 5);
  });
}

export function plant({ path, place }, x, y, scale) {
  place(x, y, 0, scale, () => {
    path("M-42 -86Q-5 -196 69 -153M9 -80Q67 -174 6 -198M-4 -90Q-85 -214 -135 -100Q-157 -43 -100 7Q-63 39 -104 132");
    path("M-65 -93Q0 -106 64 -93L50 -13Q48 4 -41 -2Q-56 -3 -65 -93Z", white);
    path("M-63 -93Q0 -81 63 -94");
    for (const [u,v,a] of [[12,-189,-.14],[76,-142,-.48],[-63,-151,.61],[-121,-99,.8],[-30,-87,-.14],[-111,-25,.59],[-89,30,-.34],[-111,89,.5],[-100,135,-.28]]) {
      place(u,v,a,1,() => path("M0 24C-54 -4 -25 -41 0 -19C17 -48 52 -16 0 24Z",mint,5));
    }
  });
}

export function lamp({ path, oval, place }, x, y, scale) {
  place(x,y,0,scale,()=>{
    path("M-78 -9Q-60 -32 75 -12L76 11Q27 32 -78 12Z",butter);
    path("M-78 -10Q-36 11 74 -11");
    path("M-6 -7V-674C-6 -945 -202 -940 -256 -844L-268 -849C-211 -963 6 -955 6 -677V-7Z",white);
    path("M-353 -786Q-258 -817 -173 -761Q-275 -721 -353 -786Z",butter);
    oval(-268,-772,26,26,white);
    path("M-353 -786C-304 -903 -197 -890 -173 -761Q-264 -800 -353 -786Z",butter);
  });
}

export function chair({ path, wash }, occupied) {
  const fabric = wash(683,1140,"#fff5d5",butter);
  path("M562 1140L559 1171Q558 1197 591 1186L602 1141M958 1135L963 1171Q969 1193 995 1179L994 1124", butter);
  path("M454 985Q448 859 528 853C522 753 615 721 728 752C830 639 1042 619 1090 804Q1116 914 1024 1081Q1002 1169 634 1152Q402 1152 454 985Z",fabric,5);
  path("M530 851Q531 895 547 927M456 974Q512 909 664 920L910 942V1050Q579 1089 453 1050Z",butter);
  occupied?.();
  path("M780 1052C781 926 895 805 1010 847Q1057 874 1051 940Q1035 1046 997 1091Q942 1139 781 1119Z",fabric,0);
  path("M780 1052C781 926 895 805 1010 847",null,5);
}

function sleepingCat({path,oval,place}, t) {
  oval(0,0,160,71,butter,5);
  const breath = 2.5*Math.sin(t*Math.PI/2);
  const ear = 9*Math.pow(Math.max(0, Math.sin(t*Math.PI/6)),68);
  place(0,breath,0,1,()=>{
    path(`M-106 -27Q-81 -117 15 -108L20 -143Q24 -157 47 -126L77 -124Q${109+ear} ${-155+ear} 101 -130L100 -109Q109 -80 88 -61C128 35 -117 14 -106 -27Z`,ink);
    path("M15 -108Q59 -104 70 -83M-48 -18C-11 -17 76 -65 90 -31",null,3.4,white);
  });
}

export function livingRoom(p, scene, wide) {
  const { path, place } = p;
  if (wide) {
    arch(p,scene,315,60,596,735,true);
    lamp(p,1182,1028,.69);
    place(575,391,0,.55,()=>chair(p));
  } else {
    arch(p,scene,111,64,453,636);
    lamp(p,1124,1082,1);
  }
  place(wide ? 4 : -11, wide ? 153 : 32,0,wide ? .82 : .955,()=>{
    path("M205 851L168 962Q164 987 186 977L229 848M412 846L430 947Q444 970 452 953L437 842",white);
    path("M93 819C85 773 500 771 488 825C481 867 92 866 93 819Z",white);
    path("M283 799Q274 771 298 769L425 771Q409 787 425 816L290 813Z",peach);
    path("M295 776Q287 755 300 745L357 730L461 740Q448 759 457 779L426 790L301 787Z",mint);
    path("M426 790Q419 771 428 757L461 740Q451 762 457 779Z",white);
    path("M298 746L427 757");
    plant(p,wide ? 221 : 207,819,wide ? 1 : .93);
  });
  place(205,wide ? 1064 : 1109,0,wide ? .82 : .88,()=>sleepingCat(p,scene.time));
}
