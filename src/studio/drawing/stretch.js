import { ease, ink, peach, white } from "./pen.js";
import { butter, livingRoom } from "./room.js";

const upper = 151, lower = 146;

// Work in the frame of the shoulders. Both wrists follow the hands.
// The elbow is the outward intersection of the two arm-length circles.
function arm(side, hands) {
  const shoulder = { x: 104*side, y: 0 };
  const wrist = { x: hands.x+40*side, y: hands.y };
  const dx = wrist.x-shoulder.x, dy = wrist.y-shoulder.y;
  const length = Math.hypot(dx,dy);
  const along = (upper*upper-lower*lower+length*length)/(2*length);
  const out = side*Math.sqrt(upper*upper-along*along);
  const elbow = {
    x: shoulder.x+(along*dx-out*dy)/length,
    y: shoulder.y+(along*dy+out*dx)/length,
  };
  return { side, shoulder, elbow, wrist };
}

export function stretchPose(time) {
  const t = time%24;
  const phase = t%12;
  const side = t < 12 ? 1 : -1;
  // Lift first. Head and clasp follow the ribs by a fraction of a second.
  // Soften the elbows as the torso comes back upright.
  const bend = (delay) => side*(ease((phase-1.6-delay)/3)-ease((phase-6.2-delay)/3.2));
  const reach = ease((phase-.2)/2.5)-ease((phase-7.85)/3.25);
  const lean = bend(0), follow = bend(.16);
  const breath = Math.sin(t*Math.PI/3);
  const angle = .155*lean;
  const x = 604+19*lean, y = 494-9*reach+2*lean*lean-1.4*breath;
  const hands = { x: 9*follow, y: -241-23*reach-1.25*breath };
  return {
    x, y, angle, hands, nod: .127*follow-angle,
    left: arm(-1,hands), right: arm(1,hands),
  };
}

// The upper back follows the shoulders. The lower edge stays on the skirt.
function sweater({path}, {x,y,angle}) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const at = (u,v) => `${x+c*u-s*v} ${y+s*u+c*v}`;
  path(`M521 681C526 635 ${at(-83,101)} ${at(-101,46)}
    Q${at(-100,-22)} ${at(-32,-24)}L${at(32,-24)}
    Q${at(100,-22)} ${at(101,46)}C${at(83,101)} 682 635 688 680
    Q693 713 607 712Q515 711 521 681Z`,white,5);
  path(`M${at(-77,80)}q5 19 18 33M${at(72,111)}l-11 25M536 681q26 9 59 9`,null,3.8);
}

// Trace the sleeve from the underarm to the outside of the elbow and back
// from the wrist to the collar. The cuff is perpendicular to the forearm.
function sleeve({ctx,path}, {side,elbow,wrist}) {
  const ex = side*elbow.x, ey = elbow.y;
  const wx = side*wrist.x, wy = wrist.y;
  const dx = (ex-wx)/lower, dy = (ey-wy)/lower;
  const cuff = (along,across) => `${wx+along*dx+across*dy} ${wy+along*dy-across*dx}`;
  ctx.save();
  ctx.scale(side,1);
  path(`M101 46
    C123 -15 ${ex+32} ${ey+58} ${ex+32} ${ey+7}
    C${ex+35} ${ey-31} ${cuff(62,30)} ${cuff(0,23)}
    L${cuff(0,-23)}
    Q${cuff(63,-29)} ${ex-32} ${ey+9}
    C${ex-32} ${ey+56} 105 -53 68 -36
    Q52 -25 32 -24`,white,5);
  path(`M${cuff(17,-24)}Q${cuff(20,0)} ${cuff(17,24)}
    M${ex-32} ${ey+9}l8 -11M68 -36q18 7 29 26M101 46l-4 -25`,null,3.8);
  ctx.restore();
}

// A loose overhead clasp. Fingers of the right hand curl over the left.
function clasp({path}) {
  path("M57 -7Q43 -23 35 -38Q27 -52 10 -51L-14 -40L-9 -18Q11 -15 22 6L34 20Z",white,4.5);
  path("M-57 -8Q-46 -20 -38 -34L-23 -49Q-14 -56 -6 -51L17 -40Q30 -37 28 -28Q25 -15 2 -11Q-18 -7 -35 20Z",white,4.5);
  path("M20 -48Q9 -59 0 -54Q-10 -61 -17 -52Q-26 -53 -28 -45Q-36 -39 -29 -33L-17 -24Q-11 -19 -6 -24Q4 -17 9 -25Q20 -24 20 -33",white,4.3);
  path("M-17 -52L8 -26M-28 -45L-6 -24M0 -54l13 12",null,3.4);
}

function head({path,oval,place}, {angle,nod}) {
  path("M-31 -61L-36 -24Q0 -3 36 -24L31 -61Z",white,4.5);
  path("M-49 -27Q0 15 49 -27",null,3.5);
  place(0,-26,nod,1,()=>{
    place(0,-77,0,1,()=>{
      oval(0,0,66,68,ink);
      path("M-68 3C-75 -95 75 -95 68 3L57 4C62 -79 -62 -79 -57 4Z",white,4);
      oval(-64,13,13,22,white,4.5);
      oval(64,13,13,22,white,4.5);
      path("M-28 -32l-5 9M-21 -30l-3 5M37 -7l5 7",null,2.6,white);
      path("M-27 55Q-3 24 26 54L20 71H-23Z",peach,4);
      place(0,61,-.86*(angle+nod),1,()=>{
        path("M-24 8C-14 -18 21 -14 26 14C33 57 53 113 7 119C-43 124 -32 58 -24 8Z",ink);
        path("M-15 33l-2 21M11 24q10 16 9 40",null,2.8,white);
      });
    });
  });
}

export function stretch(p,scene) {
  const { path, oval, place } = p;
  livingRoom(p,scene,true);
  oval(605,1134,266,62,butter);
  path("M503 945L485 1099C453 1131 451 1151 485 1152L525 1151Q539 1150 538 1127L566 945Z",white,5);
  path("M645 945L668 1128Q667 1152 684 1151L726 1152C759 1152 756 1131 721 1099L706 945Z",white,5);
  path("M489 1061q23 11 58 3M662 1064q32 9 56 -3",null,4);
  path("M533 668L468 962Q599 1009 741 963L675 667Z",ink);
  const pose = stretchPose(scene.time);
  sweater(p,pose);
  place(pose.x,pose.y,pose.angle,1,()=>{
    place(pose.hands.x,pose.hands.y,0,1,()=>clasp(p));
    sleeve(p,pose.left);
    sleeve(p,pose.right);
    head(p,pose);
  });
}
