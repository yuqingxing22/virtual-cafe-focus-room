import { ease, ink, peach, white } from "./pen.js";

// All the contours from the nape to the collar share a single drawing.
// Only the far edge of the sleeve bends as the writing hand travels.
function writer({ path, oval, place }) {
  path("M536 1010Q526 956 599 892L800 904L780 1046Q653 1089 536 1010Z", ink);
  path("M586 558Q563 601 589 631Q601 646 625 635L642 678Q610 716 613 790L628 934C626 1059 722 1090 797 1046C880 998 879 816 833 737Q793 663 702 647L665 578Z", white);
  path("M642 678Q673 646 705 646M652 684Q676 657 699 656M785 694l17 22M652 967l10 31", null, 4);
  // Hair follows the bowed head, with the tie behind the ear.
  place(23,-8,0,1,() => {
    path("M529 592C505 553 524 503 575 474C635 440 706 473 723 534C740 596 685 643 623 631Q593 628 576 603L562 580Q553 609 521 616Q535 603 529 592Z", ink);
    path("M522 571q-9 15 -18 -2M537 609q-3 13 -15 15", null, 3.6);
    path("M676 482C647 439 554 481 553 573L569 570C568 506 634 453 676 482Z", white, 4);
    path("M635 584l17 -6M627 611l14 -9M683 514l9 15M679 524l4 7", null, 2.6, white);
    path("M567 616Q562 655 617 665L626 678", null, 4);
    oval(570,584,31,36,white);
    path("M572 549C601 564 602 607 570 620M587 556l-8 4M596 566l-9 4M600 578l-9 4M600 590l-8 4M594 604l-8 3", null, 3.6);
    path("M660 602C642 557 703 537 721 572L696 592Z",peach,3.4);
    path("M678 574C645 600 674 646 676 689C680 770 791 751 775 693C765 659 766 598 731 574Q708 557 678 574Z",ink);
    path("M735 612q11 15 12 46M735 636l3 14M661 610l3 16",null,2.6,white);
  });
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
  });
}
