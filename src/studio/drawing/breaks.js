import { ink, white, mint, blue, peach, cream, ease } from "./pen.js";
import { reader, steam } from "./reader.js";
import { cat } from "./companion.js";
import { panorama } from "./window.js";

function plant(p,x,y,size,t) {
  const {path,place}=p;
  place(x,y,0,size,()=>{
    path("M-10 -75Q-22 -191 -64 -239M17 -75Q34 -187 81 -180M8 -75Q-26 -278 46 -314M33 -63Q64 -141 104 -147M-27 -76Q-47 -166 -104 -172",null,5);
    [[-67,-229,-.5],[-90,-155,-1.1],[16,-198,.5],[87,-194,.81],[45,-299,.46],[100,-121,1.11]].forEach(([a,b,r],i)=>{
      place(a,b,r+.07*Math.sin(t+i),1,()=>{
        path("M0 22C-61 24 -58 -44 -20 -62Q-5 -70 0 -82C56 -55 60 21 0 22Z",mint);
        path("M0 28L0 -36M0 -5L19 -24M-15 -33L-1 -19",null,3.5);
      });
    });
    path("M-83 -96H77L59 -3Q0 6 -64 0ZM-91 -109H85V-88H-91Z",white);
    path("M-72 -77l6 47",null,3.2);
  });
}

function counter(p,t) {
  const {path,oval,place,wash}=p;
  path("M135 381Q310 377 595 380V400L132 403ZM180 402V462L228 404M508 401l51 58V401",white);
  for(let i=0;i<3;i++) {
    place(207+i*131,379,i===2?.04:0,.94,()=>{
      path("M-46 -111Q0 -122 47 -112L49 -7Q47 1 40 0H-39Q-51 0 -46 -111Z",i===1?blue:white);
      path("M-50 -131H51L53 -110H-51Z",i===1?white:cream);
      oval(0,-58,23,18,white);
      path("M-9 -54q0-15 13-12q12 4 3 14q-10 11-16-2Zm3 4 12-15",null,3);
    });
  }
  place(0,-32,0,1,()=>{
    path("M903 77V198M878 237V203H928V235");
    path("M772 327C798 174 1008 175 1038 324Q922 368 772 327Z",wash(216,334,"#fff0ba",cream));
    path("M772 327Q902 299 1038 324M869 315C869 382 944 382 943 314",white);
  });
  path("M83 831Q572 816 1171 828L1172 866Q689 861 84 869ZM160 870L163 1114M1120 868V1113",white,5);
  path("M200 911H557M200 1011H560M325 959H401",null,4);
  plant(p,209,814,.86,t);
}

function mug(p,t,x,y,amount){
  const {path,oval,place,wash}=p;
  place(x,y,0,1,()=>{
    oval(0,-8,113,23,white);
    path("M-64 -99C-144 -136 -133 -7 -56 -38L-62 -55C-109 -37 -119 -102 -65 -83Z",peach);
    path("M-78 -119Q-72 -19 -51 -13Q-13 4 48 -12Q68 -16 75 -119Z",wash(-130,0,"#ffcebe",peach));
    oval(-1,-119,76,18,white);
    oval(-1,-114,47+amount*19,7+amount*4,"#614035",0);
    path("M49 -84l-5 31",null,6,white);
    steam(p,-34,-129,t);
  });
}

// Rotate a rigid glass pot about its handle. Project the lip into world
// coordinates so the stream never separates from the spout.
function pour(p,t) {
  const {path,place,oval,ctx}=p;
  const loop=t%15;
  const tilt=ease((loop-.7)/2)-ease((loop-6.9)/2);
  const y=547-44*tilt+4*Math.sin(t*1.4);
  const angle=-.67*tilt;
  const lipX=648-226*Math.cos(angle)+76*Math.sin(angle);
  const lipY=y-226*Math.sin(angle)-76*Math.cos(angle);
  const on = ease((tilt-.72)/.27);
  if(on>0){
    path(`M${lipX} ${lipY} Q${lipX-8} ${lipY+14} ${lipX-7} ${lipY+on*(724-lipY)}`,null,8,"#724833");
    if(on>.9)oval(lipX-7,715,12+4*Math.sin(5*t),3,null,2.5,"#c78f65");
  }
  place(648,y,angle,1,()=>{
    path("M-34 -34Q32 -66 34 -5L27 33Q18 66 -34 50L-30 33Q8 46 12 21Q28 -36 -32 -11Z",ink);
    path("M-182 -70L-226 -76L-192 -31C-217 5 -227 60 -178 86Q-102 113 -41 82Q11 59 -40 -48L-42 -72Z",white);
    ctx.save();
    ctx.clip(new Path2D("M-179 -64L-221 -72L-186 -31C-212 5 -221 57 -175 81Q-102 107 -42 77Q7 59 -46 -46L-47 -64Z"));
    ctx.rotate(-angle);
    const surface=-13-59*tilt+17*ease((loop-3)/5);
    ctx.fillStyle="#765244";
    ctx.fillRect(-300,surface,400,320);
    ctx.restore();
    path("M-189 -72Q-119 -108 -35 -75L-35 -59L-189 -60Z",ink);
    oval(-114,-97,15,8,ink);
    path("M-177 5q-15 35 6 47",null,5,white);
    path("M22 -19Q50 -46 66 -17L82 4L48 44C18 33 0 24 6 -3Q7 -17 25 -10L37 -6M10 6l16 7M16 21l11 5",white);
  });
  path(`M898 652Q876 ${y+112} 719 ${y-4}Q690 ${y} 674 ${y+46}C780 ${y+159} 846 807 950 724`,white,5);
  path(`M715 ${y+7}l-24 36M843 711l37 2`);
}

function coffee(p,scene) {
  const {path,place}=p;
  const t=scene.time;
  counter(p,t);
  mug(p,t,440,828,ease((t%15-3)/4));
  const lean=.025*Math.sin(1.3*t);
  place(926,948,lean,1,()=>{
    place(-926,-948,0,1,()=>{
      path("M782 939L764 1120Q903 1152 1084 1112L1061 943Z",ink);
      path("M785 642Q819 581 918 569Q993 555 1036 622Q1079 721 1091 949Q1081 1014 895 1009Q809 1008 748 966Q756 837 767 731Z",white,5);
      path("M833 848Q828 920 853 967M1007 655l18 43M986 999l39-19",null,4);
      // Face the counter with the near ear on the right.
      reader(p,t,882,596,-.13+.04*Math.sin(t),1.21,-1);
    });
  });
  pour(p,t);
  // Forearm nearest the viewer rests along the counter.
  path("M655 789Q579 777 564 804L559 822H666L684 804Z",white);
  path("M581 820l7-13m11 13 5-11",null,3.5);
  path("M952 688C928 800 941 889 808 870L633 837Q623 812 644 780L813 771Q807 657 846 633",white,5);
  path("M818 770l26-19M661 783l-8 49M864 642l-19 23",null,4);
}

function stretch(p,scene) {
  const {path,place,oval}=p;
  const t=scene.time;
  panorama(p,scene);
  plant(p,1076,902,.86,t);
  cat(p,t,243,898,.95,0,-1);
  const a = ease((t%14-.35)/3)-ease((t%14-8)/3);
  const sway=Math.sin(t*.93)*a;
  place(608,988, .055*sway,1,()=>{
    place(-608,-988-21*a,0,1,()=>{
      path("M462 940L435 1129Q602 1156 774 1132L745 950Z",ink,5);
      path("M601 1081l-3 52",null,4,white);
      path("M498 582Q527 557 570 554H656Q726 557 749 596L788 981Q675 1040 430 977Q467 664 498 582Z",white,5);
      for(const sign of [-1,1]){
        place(611+104*sign,605,sign*(1-a)*1.52,1,()=>{
          p.ctx.scale(sign,1);
          path("M-31 24C-29 -95 57 -185 -101 -338L-37 -393C103 -237 178 -153 30 101",white,5);
          path("M-85 -320l66-53M48 -210l36 31M17 -56l2-30",null,4);
          path("M-93 -345Q-143 -367 -145 -400Q-145 -413 -132 -406L-119 -397Q-143 -438 -124 -440Q-121 -453 -109 -447Q-99 -457 -89 -439Q-66 -421 -46 -388Z",white,4.5);
          path("M-124 -440l18 25M-109 -446l17 23M-89 -437l11 13",null,3.2);
        });
      }
      path("M498 809l22 113M682 951l26-54M460 966q59 30 136 31",null,4);
      // Head viewed from behind, ponytail resting down the back.
      place(609,445-10*a,.07*sway,1,()=>{
        path("M-53 64L-55 114Q-3 138 53 113L52 55Z",white);
        oval(0,0,114,115,ink);
        path("M-108 -10C-108 -159 109 -156 109 -11L97 -11C89 -133 -87 -134 -97 -9Z",white,3.7);
        oval(-110,12,23,37,white);
        oval(110,12,23,37,white);
        path("M-113 49q8 44 48 64M113 50q2 47-29 79M-97 11l8 13");
        path("M-68 -30l9 22M73 -36L65 -13",null,3.5,white);
        path("M-44 73Q-2 43 41 75L39 95H-47Z",peach,3.5);
        place(-7,81,-.15*sway,1,()=>{
          path("M-33 1C-81 44 -122 255 7 250C98 246 36 157 46 79Q58 1 4 -1Z",ink);
          path("M-43 71Q-61 113 -52 144M16 40l8 44",null,3,white);
        });
      });
    });
  });
}

export function drawBreak(p,scene,kind) {
  p.ctx.fillStyle=white;
  p.ctx.fillRect(0,0,1254,1254);
  if(kind==="short") coffee(p,scene);
  else stretch(p,scene);
}
