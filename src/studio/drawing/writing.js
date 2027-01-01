import { ease, ink, peach, white } from "./pen.js";

// All the contours from the nape to the collar share a single drawing.
// Only the far edge of the sleeve bends as the writing hand travels.
function writer({ path }) {
  path("M536 1010Q526 956 599 892L800 904L780 1046Q653 1089 536 1010Z", ink);
  path("M586 558Q554 611 588 645Q599 657 624 651L642 678Q610 716 613 790L628 934C626 1059 722 1090 797 1046C880 998 879 816 833 737Q793 663 702 647L665 578Z", white);
  path("M642 678Q673 646 705 646M652 684Q676 657 699 656M785 694l17 22M652 967l10 31", null, 4);
}

// Draw over the sleeve so the tip of the ponytail rests on the shoulder.
function bowedHead({ path, oval }) {
  // The crown faces the viewer. The lower edge of the headphones points
  // toward the paper, with the cheek tucked behind the near ear.
  oval(707,562,24,32,white);
  path("M532 573C518 501 566 454 628 455C698 453 740 506 718 574C700 630 651 650 593 636Q543 625 532 573Z",ink);
  path("M535 582C519 511 611 422 688 480C629 454 548 526 553 581Z",white,4);
  path("M568 520l7 -12M682 501l7 13M692 513l4 9",null,2.6,white);
  oval(551,585,29,35,white);
  path("M549 551C581 559 582 605 555 619M565 559l-8 4M575 570l-9 4M579 583l-9 4M578 595l-8 4M571 608l-8 3",null,3.6);
  path("M623 605C621 559 680 545 698 586L682 607Z",peach,3.4);
  path("M643 585C608 609 639 651 652 692C676 771 777 728 743 674C719 640 720 595 690 582Q664 570 643 585Z",ink);
  path("M699 612q16 19 19 47M705 636l4 14M641 612l3 16",null,2.6,white);
}

// Millimetre-scale pen gestures, in board units: glide, downstroke, hook, lift.
// The final stroke trails off, then the hand arcs back above the page.
const strokes = [
  [0,0,0,0], [.13,4,-3,.06], [.23,3,3,-.07], [.42,8,-4,.02],
  [.56,9,2,-.045], [.72,13,-2,.055], [.81,15,0,.02], [1,18,-3,0],
];

function penTip(t) {
  const phase = t % 7.6;
  const index = Math.min(3, Math.floor(phase / 1.5));
  const beat = Math.min(1, (phase - index * 1.5) / 1.26);
  const next = strokes.findIndex(([end]) => end >= beat);
  const last = strokes[Math.max(0, next - 1)], target = strokes[next];
  const k = ease((beat-last[0]) / (target[0]-last[0] || 1));
  const at = (i) => last[i] + (target[i] - last[i]) * k;
  const reset = ease((phase-6.18)/1.42);
  const lift = Math.sin(Math.PI * reset);
  const x = (18*index + at(1)) * .78 * (1-reset);
  const pause = index < 3 ? Math.sin(Math.PI * ease((phase-index*1.5-1.26)/.24)) : 0;
  return { x, y: at(2)*(1-reset) - 4*pause - 18*lift, turn: at(3) + .12*lift, reset };
}

// Finish the stroke on paper before the lens leaves the desk, even mid-lift.
export function landing(t) {
  const phase = t % 7.6;
  const end = phase > 5.76 ? 7.6 : Math.floor(phase / 1.5)*1.5 + 1.26;
  return t + (end < phase ? end + .24 : end) - phase;
}

function write(p, t, cafe) {
  const { path, place } = p;
  const { x, y, turn, reset } = penTip(t);
  const tx = (cafe ? 436 : 467) + x;
  const ty = (cafe ? 823 : 854) - .18*x + y;
  place(tx-x, cafe ? 823 : 854, 0, 1, () => {
    const extent = reset ? 58 : x;
    p.ctx.globalAlpha *= 1-reset;
    p.ctx.beginPath();
    p.ctx.rect(0,-20,extent,32);
    p.ctx.clip();
    for(let i=0;i<4;i++) {
      place(i*14.04, -i*2.53, 0, 1, () => path("M0 0l3-4 0 6 4-7 1 6 3-5 3-1", null, 2.3));
    }
  });
  place(tx, ty, 0, 1, () => {
    path("M23 -30Q21 -52 45 -53Q57 -54 71 -34L93 -5L64 20Q29 2 23 -30Z", white);
    place(0, 0, turn, 1, () => {
      path("M0 0L6 -19L62 -89Q73 -95 75 -83L19 -10Z",white);
      path("M7 -19L18 -10M61 -86L71 -78M1 -1l5 -13 6 6Z",ink);
    });
    path("M65 17Q44 9 31 -11Q25 -18 15 -15C1 -13 1 -29 14 -32Q16 -46 41 -40L53 -30M14 -32Q26 -34 35 -28",white,4.1);
  });

  const wristX = tx+64, wristY = ty+10;
  const elbowX = 626 + .64*x;
  const elbowY = (cafe ? 873 : 921) + .12*y;
  path(`M661 700Q627 708 ${elbowX-24} ${elbowY-87}
    L${wristX+23} ${wristY-38}Q${wristX-10} ${wristY-26} ${wristX-8} ${wristY+17}
    Q${elbowX+48} ${elbowY+84} ${elbowX+71} ${elbowY-26}Q707 815 703 758`,white);
  path(`M661 701q18 7 27 34M684 705l11 16M${elbowX-24} ${elbowY-87}l10 18
    M${wristX+34} ${wristY-27}q-13 13 -10 39`, null, 3.7);
}

export function drawWriter(p, t, cafe) {
  // Legs are occluded by the desk and chair.
  if (cafe) p.path("M550 993Q449 1017 492 1175M555 1102L535 1180", white);
  else p.path("M519 938Q494 1000 512 1124M591 1040L568 1115", white);
  p.place(cafe ? -16 : 0, cafe ? 60 : 0, 0, 1, () => {
    writer(p);
    write(p, t, cafe);
    p.place(23,-4,0,1,()=>bowedHead(p));
  });
}
