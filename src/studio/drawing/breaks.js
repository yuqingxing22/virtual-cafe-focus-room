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
  plant(p,204,1002,1);
  place(322,1002,0,.92,()=>{
    path("M-42 -148Q-53 -115 -47 -11Q-37 8 44 -5Q51 -104 41 -148Z",white,5);
    path("M-45 -143L-46 -166Q-16 -177 46 -166V-144Q4 -131 -45 -143Z",butter);
    for (const [x,y] of [[-25,-24],[-4,-25],[21,-25],[0,-48],[-24,-46],[22,-47],[-9,-68],[11,-71]]) {
      oval(x,y,11,12,"#9a6949",3.8);
    }
  });
}

function cup({path,oval,wash}, open) {
  path("M-38 13C-83 -9 -78 61 -35 54L-34 43C-65 50 -68 9 -38 24Z",peach);
  path("M-43 0L-37 73Q-32 90 28 81Q40 81 43 0Z",wash(0,85,"#ffbfb0",peach),5);
  oval(0,0,43,9,white);
  if (open) oval(0,2,37,5,"#593731",0);
}

// Kettle pose and the free surface are in the same coordinates. Once the
// wrist levels off, the last water falls away instead of travelling back up.
export function pourPose(time) {
  const tilt = ease((time-1.1)/2.2) - ease((time-5.55)/2.2);
  const angle = .113 - .156*tilt;
  const x = 756 + 9*Math.sin((time-2)*1.5)*tilt;
  const y = 606 - 13*tilt;
  const at = (u,v) => [x+u*Math.cos(angle)-v*Math.sin(angle), y+u*Math.sin(angle)+v*Math.cos(angle)];
  return {
    x,y,angle, tip: at(-270,88), cuff: at(64,34),
    start: ease((time-6.48)/.18), end: ease((time-2.28)/.19),
  };
}

function pour(p, time) {
  const { path, place, oval } = p;
  const { x,y,angle,tip:[tx,ty],cuff:[cx,cy],start,end } = pourPose(time);
  path("M425 869Q478 860 533 869V885Q483 898 425 885Z",white,5);
  oval(479,770,82,12,white);
  if (end > start) {
    const a = ty + start*(774-ty), b = ty + end*(774-ty);
    path(`M${tx} ${a}Q${tx-4} ${(a+b)/2} ${tx+1} ${b}`,null,4.2);
    if (end === 1) oval(tx,774,7+2*Math.sin(8*time),2,null,2.5,"#ab6949");
  }
  path("M398 770L444 872Q479 882 514 872L560 770Q485 793 398 770Z",white,4.7);
  path("M443 802l18 43M480 806v40M514 802l-14 42",null,3.6);
  // Far sleeve goes behind the body. The wrist is a shared point on the grip.
  path(`M${cx-17} ${cy+30}L${cx+16} ${cy-43}Q900 593 993 770L929 829Q842 777 ${cx-17} ${cy+30}Z`,white,5);
  place(x,y,angle,1,()=>{
    const metal="#585657";
    path("M-100 1Q-48 -73 13 -7Q75 64 -37 80L-40 61Q47 51 -6 0Q-47 -33 -83 17Z",ink);
    path("M-113 119C-196 155 -204 18 -270 88Q-273 94 -268 78C-204 -7 -181 136 -127 103Z",metal,5);
    path("M-157 33Q-135 0 -70 -12L7 89Q20 107 -40 136Q-100 166 -112 141Z",metal,5);
    path("M-158 33C-170 14 -82 -32 -70 -12C-54 4 -145 56 -158 33Z",metal,5);
    oval(-127,-20,15,15,metal,5);
    path("M73 -1Q28 -55 -12 -57C-35 -58 -64 -43 -43 -36L-18 -36Q-64 -29 -38 -13Q-49 0 -27 6Q-31 22 -11 22Q-12 45 22 38L47 51Z",white,5);
    path("M-18 -36L14 0M-38 -13Q-15 -9 -6 -22M-27 6Q-3 5 3 -12M-11 22Q5 23 14 -1",null,4);
    path("M91 3L69 -9Q48 4 36 59L65 72",white,5);
  });
}

function brew(p, scene) {
  const {path,place} = p;
  counter(p, scene);
  place(479,890,0,1.34,()=>cup(p,false));
  pour(p,scene.time);
  path("M769 1068L753 1175H1142L1117 1060Z",ink);
  path("M807 805Q785 654 922 568Q1076 517 1144 698Q1213 829 1167 1070Q1071 1170 753 1091Z",white,5);
  path("M698 948Q631 920 571 985Q562 1004 601 999Q653 995 700 1001Z",white,5);
  path("M580 985Q600 966 633 970M586 998Q595 982 623 982",null,4);
  path("M948 663Q838 649 804 872L701 920Q674 956 695 1015C901 1101 1010 1044 1003 800",white,5);
  path("M803 871l24-16M708 925q-16 47 1 92M947 682q21 20 25 54M1111 1004l11 -27",null,4);
  reader(p,950,409,1.52);
}

export function sipPose(t) {
  const phase = t%12;
  const lift = ease((phase-1.8)/2.2)-ease((phase-5.6)/2.55);
  const tilt = ease((phase-4)/.8)-ease((phase-5)/.6);
  // Rotate about the right edge of the mug, exactly where the lip meets it.
  const lipX = 685 + 64*lift - 12*lift*(1-lift);
  const lipY = 682 - 109*lift;
  const a = .28*tilt;
  const x = lipX - 43*Math.cos(a), y = lipY - 43*Math.sin(a);
  return { x,y,a,lipX,lipY, wristX:x-14*Math.cos(a)-80*Math.sin(a),
    wristY:y-14*Math.sin(a)+80*Math.cos(a) };
}

function drink(p,t) {
  const {path,place,ctx} = p;
  const {x,y,a,wristX:wx,wristY:wy} = sipPose(t);
  path("M526 942Q564 741 622 734C679 713 685 747 777 827L866 978L570 973Z",ink);
  path("M490 980Q535 961 550 882Q594 884 602 933L576 984Q573 1016 512 1017Q449 1010 490 980Z",white,5);
  path("M479 1006Q543 1009 589 916L645 917L617 987C608 1035 457 1055 479 1006Z",white,5);
  path("M742 702Q763 625 827 603C916 575 1003 668 958 923L838 996Q739 969 721 889Z",white,5);
  path("M883 649l28 25M729 876l24 40",null,4);
  place(x,y,a,1,()=>{
    path("M26 35Q45 -1 57 28Q67 47 105 82L80 130L33 82Z",white);
    cup(p,true);
    path("M-18 84C-46 71 -67 51 -52 29Q-48 22 -42 31L-26 49C-38 11 -12 21 4 56L9 71L-8 92Z", white,4.7);
    path("M-49 43l10 14",null,3);
  });
  ctx.save();
  ctx.globalAlpha *= .58;
  steam(p,x-10,y-15,t);
  ctx.restore();
  // One continuous contour from the shoulder to the moving cuff, never
  // swivelling a detached forearm or changing which hand holds the cup.
  const ex = 708 + (682-y)*.14, ey = 872 - (682-y)*.46;
  path(`M796 681Q756 685 ${ex-5} ${ey-88}
    L${wx+30} ${wy-30}Q${wx-14} ${wy-24} ${wx-29} ${wy+10}
    Q${ex-71} ${ey+14} ${ex-27} ${ey+17}
    Q${ex+64} ${ey+34} 843 750`, white,5);
  path(`M${wx+36} ${wy-15}q-36 2 -54 42M${ex-5} ${ey-88}l-4 25M800 704q12 10 18 29`, null,4);
  reader(p,826,507,1);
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
    oval(0,-267,75,79,ink);
    path("M-76 -269C-76 -374 77 -374 76 -269L64 -268C62 -357 -63 -357 -64 -267Z",white,4);
    oval(-73,-253,15,27,white,4);
    oval(73,-253,15,27,white,4);
    path("M-33 -202Q-5 -239 31 -202L26 -181H-29Z",peach,4);
    place(0,-202,-angle*.76,1,()=>{
      path("M-31 20C-18 -22 28 -13 34 29C39 71 61 128 12 134C-47 141 -40 79 -31 20Z",ink);
      path("M10 38q13 16 11 41M-23 51l-1 20",null,3,white);
    });
  });
}

export function drawBreak(p,scene,kind) {
  p.ctx.fillStyle=white;
  p.ctx.fillRect(0,0,1254,1254);
  if (kind === "long") stretch(p,scene);
  else if (scene.time < coffeeCut) brew(p,scene);
  else sip(p,scene);
}
