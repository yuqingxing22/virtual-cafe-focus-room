import { ease, ink, peach, white } from "./pen.js";
import { reader, steam } from "./reader.js";
import { arch, butter, chair, livingRoom, plant } from "./room.js";

export const coffeeCut = 10;

function counter(p, scene) {
  const {path, oval, place} = p;
  arch(p,scene,94,70,411,547);
  path("M544 326Q541 316 557 316H765Q783 315 779 342H547Z",white,5);
  path("M584 316V175Q590 158 625 163V316Z",peach);
  path("M625 163Q660 156 658 174V316H625Z",white);
  path("M658 192L697 181Q706 183 740 306L702 316Z",butter);
  path("M71 1042L70 1172M110 1042V1171M608 1041V1172M72 1005H1084V1041H67Q39 1041 48 1018Q51 1005 72 1005Z",white,5);
  oval(381,1105,16,16,butter);
  plant(p,170,1003,.8);
  place(304,1004,0,.81,()=>{
    path("M-42 -148Q-53 -115 -47 -11Q-37 8 44 -5Q51 -104 41 -148Z",white,5);
    path("M-45 -143L-46 -166Q-16 -177 46 -166V-144Q4 -131 -45 -143Z",butter);
    for (const [x,y] of [[-25,-24],[-4,-25],[21,-25],[0,-48],[-24,-46],[22,-47],[-9,-68],[11,-71]]) {
      oval(x,y,11,12,"#9a6949",3.8);
    }
  });
}

function cup({path,oval,wash,ctx}, held = false, angle = 0) {
  path("M-38 13C-83 -9 -78 61 -35 54L-34 43C-65 50 -68 9 -38 24Z",peach);
  path("M-43 0L-37 73Q-32 90 28 81Q40 81 43 0Z",wash(0,85,"#ffbfb0",peach),5);
  oval(0,0,43,held ? 9 : 15,white);
  if (held) {
    // Keep the liquid level. As she tips the mug, the far edge recedes
    // and the coffee reaches the edge nearest her lips.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0,0,39,6.6,0,0,Math.PI*2);
    ctx.clip();
    ctx.rotate(-angle);
    oval(0,4+angle*13,44,8,"#593731",0);
    ctx.restore();
  }
}

// The counter cup has a deeper ellipse than the one seen from the chair.
const mug = { x: 453, y: 889, scale: 1.38 };
const coffee = "#623e2d";

export function pourPose(time) {
  // Pivot the kettle in the grip. The elbow rises a little with the wrist.
  const tilt = ease((time-.72)/2.46) - ease((time-6.05)/2.45);
  const rock = Math.sin((time-2.8)*1.65)*tilt;
  const angle = .41 - .615*tilt;
  const scale = .82;
  const x = 666 - 10*tilt + 6*rock;
  const y = 742 - 42*tilt - 2*rock;
  const c = scale*Math.cos(angle), s = scale*Math.sin(angle);
  const at = (u,v) => [x+u*c-v*s, y+u*s+v*c];
  const tip = at(-270,88);
  const start = ease((time-6.48)/.28);
  const end = ease((time-2.28)/.28);
  const filled = ease((time-2.56)/4);
  const surface = mug.y + 40 - 20*ease((time-2.56)/.64) - 14*filled;
  // The leading and trailing edges fall in the same direction. Once the
  // stream detaches, let the tail fall while the kettle is already lifting.
  const depth = surface + 7 - tip[1];
  return {
    x,y,angle,scale,tilt,tip,wrist: at(57,33),elbow: [811-12*tilt,913-51*tilt],filled,surface,
    top: tip[1] + start*depth, bottom: tip[1] + end*depth,
  };
}

function fillMug(p, time, pose) {
  const { path, oval, place, ctx } = p;
  const { tip:[tx], top, bottom, surface, filled } = pose;
  const { x,y,scale } = mug;
  place(x,y,0,scale,()=>cup(p));

  // Start below the visible lip. Both the liquid and the last drop must
  // disappear behind the near wall of the mug, never over its front.
  const rx = 40*scale, ry = 12.4*scale;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.clip();
  oval(x,surface,rx,ry,coffee,0);
  ctx.restore();
  if (bottom > top) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,0,0,Math.PI);
    ctx.lineTo(x-rx,0);
    ctx.lineTo(x+rx,0);
    ctx.clip();
    path(`M${tx} ${top}Q${tx-3} ${(top+bottom)/2} ${tx} ${bottom}`,null,7,coffee);
    if (bottom >= surface) {
      ctx.globalAlpha *= ease((bottom-surface)/7)*ease((bottom-top)/30);
      oval(tx,surface,12+2*Math.sin(9*time),3.5,null,2.6,"#e6aa76");
    }
    ctx.restore();
  }
  ctx.save();
  ctx.globalAlpha *= filled*.72;
  steam(p,x+22,y-28,time);
  ctx.restore();
}

function pour(p, pose) {
  const { path, place, oval } = p;
  const { x,y,angle,scale,wrist:[wx,wy],elbow:[ex,ey] } = pose;
  place(x,y,angle,scale,()=>{
    const metal="#585657";
    path("M-100 1Q-48 -73 13 -7Q75 64 -50 80L-55 61Q47 51 -6 0Q-47 -33 -83 17Z",ink);
    path("M-113 119C-196 155 -204 18 -270 88Q-273 94 -268 78C-204 -7 -181 136 -127 103Z",metal,5);
    path("M-157 33Q-135 0 -70 -12L-13 82Q-3 100 -51 126Q-102 154 -112 139Z",metal,5);
    path("M-158 33C-170 14 -82 -32 -70 -12C-54 4 -145 56 -158 33Z",metal,5);
    oval(-127,-20,15,15,metal,5);
    path("M74 14Q37 -41 -7 -44Q-32 -48 -53 -32C-67 -18 -48 -13 -33 -19L-16 -19Q-51 -17 -32 3Q-38 15 -21 21Q-19 34 1 33Q5 44 26 43L57 70L89 33Z",white,5);
    path("M-16 -19Q-4 -15 9 1M-32 3Q-17 6 -6 -12M-21 21Q-5 19 4 -2M1 33Q16 27 18 11",null,4);
  });

  // Behind the upper arm, the forearm runs all the way to a ribbed cuff.
  path(`M${wx-33} ${wy+23} Q${ex-76} ${ey+5} ${ex-26} ${ey+42}
    Q${ex+76} ${ey+48} ${ex+42} ${ey-55} L${wx+31} ${wy-22}
    Q${wx-13} ${wy-17} ${wx-33} ${wy+23}Z`,white,5);
  path(`M${wx-25} ${wy+40} q19 -38 70 -44`,null,4);
}

// Straight back view for the stretch.
function backView({path,oval,place}, angle = 0) {
  oval(0,0,75,79,ink);
  path("M-76 -2C-76 -107 77 -107 76 -2L64 -1C62 -90 -63 -90 -64 0Z",white,4);
  oval(-73,14,15,27,white,4);
  oval(73,14,15,27,white,4);
  path("M-33 65Q-5 28 31 65L26 86H-29Z",peach,4);
  place(0,65,-angle*.76,1,()=>{
    path("M-31 20C-18 -22 28 -13 34 29C39 71 61 128 12 134C-47 141 -40 79 -31 20Z",ink);
    path("M10 38q13 16 11 41M-23 51l-1 20",null,3,white);
  });
}

// Both earpieces are visible from behind. Keep the nape inside the collar
// and let the tied hair hang down the back as she looks down at the cup.
function pouringHead({path,oval,place}, tilt) {
  place(922-12*tilt,440+7*tilt,-.068-.035*tilt,1,()=>{
    path("M-44 74L-46 143Q8 172 75 133L62 77Z",white,5);
    path("M-124 19C-147 -56 -81 -134 0 -128C82 -131 146 -65 128 14C118 80 66 118 -5 118Q-105 117 -124 19Z",ink);
    path("M-122 22C-141 -143 105 -201 135 13L117 17C95 -153 -125 -110 -104 25Z",white,5);
    oval(-114,42,24,41,white,5);
    oval(128,30,21,40,white,5);
    path("M-115 2C-93 15 -92 62 -113 82M-102 20l5 -2M-100 31l7 -2M-99 43l7 -2M-100 54l7 -2M-102 65l6 -2",null,3.4);
    path("M-57 -60l-9 15M-49 -54l-5 10M76 -45l9 16",null,3.2,white);
    path("M-28 100C-20 53 56 48 73 98L66 125L-19 120Z",peach,4);
    place(24,96,.105+.028*tilt,1,()=>{
      path("M-48 29C-37 -28 47 -27 54 39C60 99 98 197 18 212C-60 225 -70 151 -55 76Z",ink);
      path("M-32 49q-9 31 -8 66M-27 72l-2 18M31 55q15 36 12 70",null,3.5,white);
    });
  });
}

function brew(p, scene) {
  const { path } = p;
  const pose = pourPose(scene.time);
  const {tilt,elbow:[ex,ey]} = pose;
  counter(p, scene);
  fillMug(p,scene.time,pose);
  path("M848 1016L819 1175H1154L1110 1028Z",ink);
  path("M1051 617C1152 617 1182 746 1189 879Q1196 967 1088 964Z",white,5);
  path(`M865 578Q${943-8*tilt} ${544+6*tilt} 1049 588
    Q1128 618 1137 731C1138 821 1126 903 1153 1018Q1167 1067 1132 1084
    Q1000 1125 818 1080Q797 1067 812 1012Q833 935 815 850L799 695Q800 608 865 578Z`,white,5);
  path("M1138 780q-1 -61 -32 -97M1115 727l-16 -24M820 1027l24 -52M1110 1001l8 30M832 1056q36 12 101 12",null,4);
  path("M866 578Q946 633 1020 583",null,4);
  pour(p,pose);
  // Shoulder, upper sleeve and elbow form a single open contour.
  path(`M866 578Q789 ${600-12*tilt} ${ex-26} ${ey-161}
    C${ex-51} ${ey-72} ${ex-70} ${ey+15} ${ex-31} ${ey+40}
    C${ex+33} ${ey+83} ${ex+77} ${ey+4} 870 714`,white,5);
  path(`M${ex-26} ${ey-161}l-5 39M${ex-26} ${ey+21}q13 12 27 10M844 ${622-12*tilt}q-18 23 -24 43`,null,4);
  pouringHead(p,tilt);
}

export function sipPose(t) {
  const phase = t%12;
  const lift = ease((phase-1.8)/2.2)-ease((phase-5.6)/2.55);
  const tilt = ease((phase-4)/.8)-ease((phase-5)/.6);
  // The hands lead. The shoulders follow and the chin dips a moment later.
  // Ease the head up a little as the cup tilts, then settle after the hands.
  const lean = ease((phase-2.1)/1.9)-ease((phase-5.95)/2.65);
  const nod = ease((phase-2.5)/1.5)-ease((phase-5.9)/1.95);
  const shoulders = -.022*lean;
  const rise = -3.5*lean - 1.4*Math.sin(phase*Math.PI/3);
  const pitch = -.038 - .051*nod + .048*tilt;
  // Head rotates around the collar (826,615) in upper-body coordinates.
  const c = Math.cos(pitch), s = Math.sin(pitch);
  const headX = 826 + 108*s, headY = 615 - 108*c;
  const mouthX = headX - 90*c - 63*s;
  const mouthY = headY - 90*s + 63*c;
  const lipX = 704 + (mouthX-704)*lift - 40*lift*(1-lift);
  const lipY = 673 + (mouthY-673)*lift;
  const a = .22*tilt;
  const x = lipX - 43*Math.cos(a), y = lipY - 43*Math.sin(a);
  return { x,y,a,lipX,lipY,headX,headY,pitch,shoulders,rise,lift,
    wristX:x+54*Math.cos(a)-98*Math.sin(a), wristY:y+54*Math.sin(a)+98*Math.cos(a),
    elbowX:784-49*lift, elbowY:860-49*lift };
}

function drink(p,t) {
  const {path,place} = p;
  const pose = sipPose(t);
  // Feet planted in front of the seat, with the far knee slightly ahead.
  path("M449 950L429 1082Q424 1101 384 1118C354 1133 360 1153 394 1154L476 1153Q500 1152 499 1127L543 963Z",white,5);
  path("M436 1038q38 15 84 13",null,4);
  path("M574 956L547 1142Q541 1161 480 1175C452 1182 451 1206 505 1208L596 1206Q628 1206 625 1169L673 979Z",white,5);
  path("M554 1107q38 13 86 9",null,4);
  path("M773 842C682 830 536 795 482 862Q454 905 431 978Q548 1041 712 1019L889 987L867 883Z",ink);
  path("M545 961Q558 881 607 876Q662 870 692 878M579 925l-8 30",null,3.6,white);
  place(838,966+pose.rise,pose.shoulders,1,()=>{
    place(-838,-966,0,1,()=>upperBody(p,t,pose));
  });
}

function upperBody(p,t,pose) {
  const {path,place,ctx} = p;
  const {x,y,a,headX,headY,pitch,lift,wristX:wx,wristY:wy,elbowX:ex,elbowY:ey} = pose;
  path("M758 694Q770 620 830 601C920 595 974 651 963 809L959 929Q902 998 738 967Q692 957 717 872Z",white,5);
  path("M735 945q52 14 86 10M715 919l31 -32M931 750l7 33",null,4);

  // Far fingers wrap the handle. The near hand cradles the base, leaving
  // the rim and the gap under the chin visible all the way to contact.
  const farX = x-29*Math.cos(a)-88*Math.sin(a);
  const farY = y-29*Math.sin(a)+88*Math.cos(a);
  path(`M${farX} ${farY}C${farX+14} ${farY+68} ${ex-94} ${ey+18} ${ex-24} ${ey+6}
    Q${ex+11} ${ey+14} 805 724L${x+36} ${y+76}Z`,white,5);
  place(x,y,a,1,()=>{
    path("M-29 88C-50 75 -73 57 -72 37Q-70 18 -49 17L-36 59L32 55L13 81Q-12 82 -29 88Z",white,4.5);
    cup(p,true,a);
    path("M-63 26Q-46 19 -39 30L-39 36Q-30 38 -34 47Q-27 55 -41 61Q-61 64 -69 47Q-74 32 -63 26Z",white,4);
    path("M-59 39l20 -3M-54 51l20 -4",null,3.3);
    path("M44 117L20 94C-5 86 -14 75 -8 66Q-18 55 -7 48C-9 32 8 34 31 46Q33 19 46 29Q57 36 64 57L87 92L77 119Z",white,4.6);
    path("M31 46l5 10M-7 48l20 9M-8 66l19 7",null,3.5);
  });
  ctx.save();
  ctx.globalAlpha *= .51;
  steam(p,x-11,y-16,t);
  ctx.restore();

  // The elbow swings forward as the forearm becomes vertical. The cuff
  // flattens with it, instead of turning the whole sleeve with the cup.
  const bendX = ex-17+54*lift, bendY = ey-72;
  const fall = 19-13*lift;
  path(`M813 660Q774 676 ${bendX} ${bendY}
    L${wx+35} ${wy-fall}Q${wx-1} ${wy-5} ${wx-36} ${wy+fall}
    Q${ex-66} ${ey+41} ${ex-9} ${ey+47}
    C${ex+64} ${ey+52} 865 767 881 716`,white,5);
  path(`M${wx+43-9*lift} ${wy-fall+17}q-39 4 -70 ${2*fall}
    M${bendX} ${bendY}l3 20M848 667q17 15 21 29`,null,4);
  reader(p,headX,headY,1,pitch);
}

function sip(p, scene) {
  livingRoom(p,scene,false);
  chair(p,()=>drink(p,scene.time-coffeeCut));
}

// Both feet and the waist stay planted. The cuffs, clasped fingers and
// shoulders share one arc. Hold upright for a breath between sides.
export function stretchAngle(t) {
  const s = t % 24;
  const bend = (delay) => ease((s-delay)/3)-ease((s-delay-4.6)/3.2);
  return .155*(bend(1.6)-bend(13.6));
}

function stretch(p,scene) {
  const { path, oval, place } = p;
  livingRoom(p,scene,true);
  oval(605,1134,266,62,butter);
  path("M497 940L473 1095Q402 1147 462 1147L533 1148L564 940ZM638 944L662 1146H739Q794 1146 722 1094L710 949Z",white,5);
  path("M480 1058q37 11 65 2M654 1060q34 7 64 -1");
  path("M533 668L462 962Q568 1009 734 963L675 667Z",ink);
  const angle = stretchAngle(scene.time);
  place(604,683,angle,1,()=>{
    // Joined arms, back and hem, with the hands already above the head.
    path("M-77 -8Q-65 -74 -106 -182C-124 -248 -145 -347 -76 -422L-38 -390Q-81 -296 -31 -245H35Q75 -285 39 -398L86 -416Q145 -300 102 -176Q65 -78 82 -15Q85 30 0 26Q-77 29 -77 -8Z",white,5);
    path("M-76 -421Q-57 -469 -28 -473C-12 -475 33 -462 43 -458L57 -431Q17 -435 -9 -436Q-30 -433 -40 -391Z",white,5);
    path("M44 -392L21 -435C4 -441 -4 -462 -44 -468Q-67 -473 -51 -487Q-37 -508 -21 -501Q-6 -516 19 -494Q63 -471 86 -414Z",white,5);
    path("M-59 -481q23 -8 45 10M-47 -491q18 -5 41 10",null,3.6);
    path("M-63 -440Q-40 -459 -4 -477C20 -489 45 -458 30 -447Q12 -430 -23 -424L-39 -394L-74 -419",white,5);
    path("M-5 -463l23 -11M4 -453l24 -13M12 -443l18 -11",null,3.4);
    path("M-76 -422l38 30M40 -395l48 -22M-85 -397l35 27M49 -374l45 -23M-72 -129l18 27M50 -89Q34 -41 -32 -27",null,4);
    path("M-31 -216L-31 -246H31V-216Q-2 -201 -31 -216Z",white,5);
    place(0,-267,0,1,()=>backView(p,angle));
  });
}

export function drawBreak(p,scene,kind) {
  p.ctx.fillStyle=white;
  p.ctx.fillRect(0,0,1254,1254);
  if (kind === "long") stretch(p,scene);
  else if (scene.time < coffeeCut) brew(p,scene);
  else sip(p,scene);
}
