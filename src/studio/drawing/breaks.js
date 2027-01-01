import { ease, ink, peach, white } from "./pen.js";
import { ponytail, reader, steam } from "./reader.js";
import { arch, butter, chair, livingRoom, plant } from "./room.js";
import { stretch } from "./stretch.js";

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

const coffee = "#623e2d";
const fullSurface = .35; // Depth of the surface as a fraction of the opening's radius.

function cup({path,oval,wash,ctx}, rimDepth, surfaceDepth, angle = 0) {
  path("M-38 13C-83 -9 -78 61 -35 54L-34 43C-65 50 -68 9 -38 24Z",peach);
  path("M-43 0L-37 73Q-32 90 28 81Q40 81 43 0Z",wash(0,85,"#ffbfb0",peach),5);
  oval(0,0,43,rimDepth,white);
  const innerDepth = rimDepth*.83;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0,0,40,innerDepth,0,0,Math.PI*2);
  ctx.clip();
  ctx.rotate(-angle);
  oval(0,surfaceDepth*innerDepth+angle*13,40,innerDepth,coffee,0);
  ctx.restore();
}

// The counter cup has a deeper ellipse than the one seen from the chair.
const mug = { x: 453, y: 889, scale: 1.38 };
const counterRim = 15;
const counterDepth = counterRim*.83*mug.scale;

export function pourPose(time) {
  // Pivot the kettle in the grip. The elbow rises a little with the wrist.
  const tilt = ease((time-.72)/2.46) - ease((time-6.05)/2.45);
  const rock = Math.sin((time-2.8)*1.65)*tilt;
  const angle = .41 - .615*tilt;
  const scale = .82;
  // Clear the filled mug sideways before lowering the kettle onto the counter.
  const withdraw = ease((time-6.78)/1.52);
  const lower = ease((time-7.15)/2.12);
  const x = 666 - 10*tilt + 6*rock + 110*withdraw;
  const y = 742 - 42*tilt - 2*rock + 182*lower;
  const c = scale*Math.cos(angle), s = scale*Math.sin(angle);
  const at = (u,v) => [x+u*c-v*s, y+u*s+v*c];
  const tip = at(-270,88);
  const start = ease((time-6.48)/.28);
  const end = ease((time-2.28)/.28);
  const filled = ease((time-2.56)/4);
  const surface = mug.y + 40 - 20*ease((time-2.56)/.64) - (20-fullSurface*counterDepth)*filled;
  const wrist = at(57,33);
  const restWristX = wrist[0]-110*withdraw, restWristY = wrist[1]-182*lower;
  const dx = 811-12*tilt-restWristX, dy = 913-51*tilt-restWristY;
  const swing = -1.04*lower;
  const elbow = [wrist[0]+dx*Math.cos(swing)-dy*Math.sin(swing),
    wrist[1]+dy*Math.cos(swing)+dx*Math.sin(swing)];
  // The leading and trailing edges fall in the same direction. Once the
  // stream detaches, let the tail fall while the kettle is already lifting.
  const depth = Math.max(0, surface + 7 - tip[1]);
  return {
    x,y,angle,scale,tilt,tip,wrist,elbow,filled,surface,
    top: tip[1] + start*depth, bottom: tip[1] + end*depth,
  };
}

function fillMug(p, time, pose) {
  const { path, oval, place, ctx } = p;
  const { tip:[tx], top, bottom, surface, filled } = pose;
  const { x,y,scale } = mug;
  place(x,y,0,scale,()=>cup(p,counterRim,(surface-y)/counterDepth));

  // Hide the falling stream behind the near wall of the cup.
  const rx = 40*scale, ry = counterDepth;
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
  place(x,y,0,scale,()=>steam(p,-9,-17,time));
  ctx.restore();
}

function pour(p, pose) {
  const { path, place, oval } = p;
  const { x,y,angle,scale,tilt,wrist:[wx,wy],elbow:[ex,ey] } = pose;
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

  // Trace the sleeve once around the bent arm. Its inner seam ends at the
  // elbow crease and the cuff stays perpendicular to the reaching forearm.
  const forearm = Math.hypot(ex-wx,ey-wy);
  const ux = (ex-wx)/forearm, uy = (ey-wy)/forearm;
  const nx = 31*uy, ny = -31*ux;
  const creaseX = ex-48, creaseY = ey-48;
  path(`M855 580Q789 ${600-12*tilt} ${creaseX-23} ${creaseY-88}
    Q${creaseX-4} ${creaseY-31} ${creaseX} ${creaseY}
    Q${(wx+ex)/2} ${(wy+ey)/2-42} ${wx+nx} ${wy+ny}
    Q${wx-4*ux} ${wy-4*uy} ${wx-nx} ${wy-ny}
    Q${ex-31} ${ey+47} ${ex+3} ${ey+42}
    C${ex+65} ${ey+36} ${ex+35} ${ey-78} 889 709`,white,5);
  path(`M${wx+nx+12*ux} ${wy+ny+12*uy}q${-nx-4*ux} ${-ny-4*uy} ${-2*nx} ${-2*ny}
    M${creaseX} ${creaseY}l7 20M844 ${622-12*tilt}q-18 23 -24 43`,null,4);
}

// In this rear three-quarter view the fringe points down and left. The
// collar stays on the shoulder line while the crown moves toward the cup.
function pouringHead(p, tilt) {
  const {path,oval,place} = p;
  const x = 864 - 12*tilt;
  const y = 472 + 11*tilt;
  const angle = Math.atan2(mug.y-y,mug.x-x) - Math.atan2(80,-68);
  path(`M${x-18} ${y+59}Q${x-35} ${y+96} ${x+3} ${y+102}
    Q${x+18} ${y+107} 880 588Q923 617 974 581
    Q951 553 ${x+66} ${y+32}Z`,white,5);
  place(x,y,angle,1,()=>{
    oval(98,7,22,30,white,5);
    // A sliver of jaw below the near ear makes the downward pitch legible.
    path("M-89 32C-101 53 -101 72 -91 85Q-91 103 -74 106Q-49 114 -27 93L9 59Z",white,4.8);
    path("M-104 29C-129 -24 -107 -91 -46 -116C20 -147 93 -113 113 -49C137 20 94 89 33 104Q-52 119 -104 29Z",ink);
    path("M-95 49C-137 -19 -81 -127 8 -125Q57 -124 81 -95C8 -142 -96 -62 -78 43Z",white,5);
    path("M-62 -41l6 -14M-53 -42l3 -7M69 -62l9 15M77 -45l4 8",null,3,white);
    place(-79,51,-.35,1,()=>{
      oval(0,0,32,41,white,5);
      path("M-5 -40C29 -30 33 27 7 40M17 -27l-7 3M24 -14l-8 3M26 1l-8 2M24 16l-7 2",null,3.4);
    });
    ponytail(p,73,72,1.1,-angle*.76);
  });
}

function brew(p, scene) {
  const { path } = p;
  const pose = pourPose(scene.time);
  const {tilt} = pose;
  counter(p, scene);
  fillMug(p,scene.time,pose);
  path("M848 1016L819 1175H1154L1110 1028Z",ink);
  path("M1051 617C1152 617 1182 746 1189 879Q1196 967 1088 964Z",white,5);
  path(`M855 580Q${922-8*tilt} ${538+6*tilt} 1049 588
    Q1128 618 1137 731C1138 821 1126 903 1153 1018Q1167 1067 1132 1084
    Q1000 1125 818 1080Q797 1067 812 1012Q833 935 815 850L799 695Q800 608 865 578Z`,white,5);
  path("M1138 780q-1 -61 -32 -97M1115 727l-16 -24M820 1027l24 -52M1110 1001l8 30M832 1056q36 12 101 12",null,4);
  path("M865 581Q906 631 982 585",null,4);
  pour(p,pose);
  pouringHead(p,tilt);
}

export function sipPose(t) {
  // Only the first shot opens with her leaning over the mug in her lap.
  const settling = 1-ease(t/1.48);
  const phase = t%12;
  const lift = ease((phase-1.65)/2.3) - ease((phase-5.94)/2.65);
  const lean = ease((phase-2.02)/2.25) - ease((phase-6.23)/2.6);
  const nod = ease((phase-2.48)/1.84) - ease((phase-6.08)/2.1);
  const meet = ease((phase-3.72)/.6) - ease((phase-5.68)/.6);
  const tip = ease((phase-4.38)/.78) - ease((phase-5.32)/.71);
  const shoulders = -.023*lean - .022*settling;
  const rise = -2.7*lean + 1.15*tip - 1.15*Math.sin(phase*Math.PI/3);
  const pitch = -.028 - .065*nod + .045*tip - .061*settling;
  // Rotate the head around the collar. The small visible lip lies below the ear.
  const c = Math.cos(pitch), s = Math.sin(pitch);
  const headX = 826 + 108*s, headY = 615 - 108*c;
  const mouthX = headX - 100*c - 72*s, mouthY = headY - 100*s + 72*c;
  // Slow the lift just shy of the face. Close the last gap as the chin lowers,
  // then bring the mug level as it begins to leave the lip.
  const lipX = 704 - 12*settling + lift*(mouthX-704 - 7*(1-meet) - 29*(1-lift));
  const lipY = 673 + 17*settling + lift*(mouthY-673 + 5*(1-meet));
  const a = .23*tip;
  const x = lipX - 43*Math.cos(a), y = lipY - 43*Math.sin(a);
  const wristX = x + 54*Math.cos(a) - 98*Math.sin(a);
  const wristY = y + 54*Math.sin(a) + 98*Math.cos(a);
  // Solve the two sleeve segments from shoulder to grip. Choose the lower
  // elbow so the forearm can fold as she turns the cup in her hands.
  const dx = wristX-837, dy = wristY-689, distance = Math.hypot(dx,dy);
  const along = (155**2 - 126**2 + distance**2)/(2*distance);
  const across = Math.sqrt(155**2 - along**2);
  const elbowX = 837 + (along*dx + across*dy)/distance;
  const elbowY = 689 + (along*dy - across*dx)/distance;
  return { x,y,a,lipX,lipY,headX,headY,pitch,shoulders,rise,lift,
    wristX,wristY,elbowX,elbowY };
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
    cup(p,9,fullSurface,a);
    path("M-63 26Q-46 19 -39 30L-39 36Q-30 38 -34 47Q-27 55 -41 61Q-61 64 -69 47Q-74 32 -63 26Z",white,4);
    path("M-59 39l20 -3M-54 51l20 -4",null,3.3);
    path("M44 117L20 94C-5 86 -14 75 -8 66Q-18 55 -7 48C-9 32 8 34 31 46Q33 19 46 29Q57 36 64 57L87 92L77 119Z",white,4.6);
    path("M31 46l5 10M-7 48l20 9M-8 66l19 7",null,3.5);
  });
  ctx.save();
  ctx.globalAlpha *= .72;
  steam(p,x-9,y-17,t+coffeeCut);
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

export function drawBreak(p,scene,kind) {
  p.ctx.fillStyle=white;
  p.ctx.fillRect(0,0,1254,1254);
  if (kind === "long") stretch(p,scene);
  else if (scene.time < coffeeCut) brew(p,scene);
  else sip(p,scene);
}
