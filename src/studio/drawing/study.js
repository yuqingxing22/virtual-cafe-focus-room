import { ink, white, mint, peach, blue, cream } from "./pen.js";
import { steam } from "./reader.js";
import { drawWriter } from "./writing.js";
import { companion } from "./companion.js";
import { roundWindow, cafeWindow } from "./window.js";

// Surround the new writing and resting poses with the original desk details.
function studyDesk(p) {
  const {path} = p;
  path("M561 522L603 445H775L785 487L815 551L881 744L916 758L924 878L905 1190H518L511 934L474 798L562 737Z",white,0);
  path("M421 644Q430 618 551 624L693 729L520 786L422 652Z",white);
  path("M433 652L521 775Q556 728 688 741L550 624Q450 620 433 652Z",white);
  path("M463 654Q499 637 543 644L559 662L479 679Z","#e1f6e7",1);
  path("M468 661l9 -12M479 669l14 -22M489 673l17 -27M504 668l12 -21M519 665l13 -18M532 663l9 -15",null,5,mint);
  path("M461 656Q505 641 542 644M479 678Q513 665 559 662M491 694Q519 680 562 679M503 706Q533 691 580 692M515 720Q554 705 591 705M527 733Q566 718 604 719",null,3.7);
  path("M698 700L807 683L907 799L905 854L873 873L420 950L410 919L486 819Z",white,0);
  path("M637 728L807 699L909 837L908 858L872 866V1095M819 856L909 837",null,4.6);
  path("M425 823L656 781L761 884M411 927L815 858M872 866L410 953",null,4);
  path("M267 718L301 723L321 751L321 802H267Z",white,0);
  path("M402 911Q389 904 407 893Q420 887 429 905M414 904L425 918",null,4);
  path("M418 845L555 820M431 862L461 856M445 877L590 851M457 891L564 871",null,3.4);
  path("M417 845l65-12M433 861l29-6",null,5,peach);
  // The book stack and tail overlap the original silhouette.
  path("M914 601H1167V1025H913Z",white,0);
  for (const [i,c] of [blue,peach,white].entries()) {
    p.place(924+i*14,917-i*32,0,1-i*.085,()=>{
      path("M2 11L84 -27L220 0L222 33L140 70L3 46Q-9 34 2 11Z",c);
      path("M2 11L135 35L220 0M139 35Q130 53 140 70M150 47L208 22",null,4.1);
      if(i===2) path("M16 22l-9 9M32 25L15 39M52 28L32 42M72 31L50 46M92 34L72 50M112 38L89 52",null,5,mint);
    });
  }
}

function coffeeDesk(p) {
  const { path } = p;
  path("M512 515L724 510L749 709L826 758L845 829L990 812V1213H471V1001L520 941L480 910L479 817L511 767Z",white,0);
  path("M318 822L344 803L474 795L525 784L651 803L648 972L485 1029L399 996L383 911L357 884Z",white,0);
  path("M420 1052C663 1033 700 844 501 811",null,4.6);
  path("M451 1031C674 1009 671 822 483 796",null,4.6);
  // The open book rests on the right-hand edge of the laptop.
  path("M308 819L372 843L369 861L278 902L276 887L358 850L306 832",white);
  path("M275 888L370 844M298 829L336 844L309 855",null,3.3);
  path("M349 819L395 911L509 890L628 868L565 776Q519 768 474 792Q433 758 358 807L359 817Z",white);
  path("M360 813L400 898Q467 873 508 887Q542 862 617 857L564 774Q513 769 475 792L508 886",white);
  path("M376 812Q427 778 462 794M382 822Q429 791 468 805M390 834Q428 807 476 816M397 845Q440 820 481 829",null,3.7);
  path("M415 860l25 -11M449 846l28-4",null,10,mint);
  path("M496 794Q512 784 554 784M505 804Q534 795 561 796M519 818L576 810M525 835Q558 821 589 825",null,3.6);
  // Upper right corner of the stack, in front of the open book.
  path("M399 944L463 909L567 930L506 966Z","#d9f5e0");
  path("M403 945L505 966V984L402 966Z",mint);
  path("M505 965L567 931L562 950L505 981Z",white);
  path("M387 970L400 964L506 982L570 953L562 979L501 1011L387 992Z",blue);
  path("M505 982Q497 1000 502 1010M563 976L508 1003",null,3.7);
}

function seat(p, cafe, front) {
  const { path, wash } = p;
  if (cafe) {
    if (!front) {
      path("M550 1112C545 1062 842 1052 873 1104C922 1210 552 1201 550 1139Z",cream);
      path("M551 1136L535 1181M874 1137L881 1181M751 1181V1204M762 1182V1203");
    } else {
      path("M831 1036Q828 1112 790 1175L828 1168Q853 1120 862 1030Z",white);
      path("M830 1145l-1 4M836 1117l-1 4M844 1080l-1 3M849 1057l-1 3",null,6);
      path("M692 1005Q696 882 878 851Q963 831 950 926Q941 1013 860 1034C790 1059 674 1105 692 1005Z",wash(851,1096,"#f6e9ce","#efdcb7"));
    }
  } else if (!front) {
    path("M700 1067L696 1176L722 1177L726 1064Z",ink);
    path("M580 1012C577 965 819 943 842 1017C873 1129 524 1148 580 1012Z",cream);
    path("M578 1036L566 1115");
  } else {
    path("M773 936Q782 1001 756 1063Q759 1085 791 1048Q829 1003 816 934Z",white);
    path("M778 1046l-1 3M789 1019l-1 4M793 994l-1 4",null,5.7);
    path("M650 911C660 828 732 784 852 768C914 763 909 845 884 898C863 949 792 979 724 984Q633 994 650 911Z",wash(780,990,"#f7e9d0","#efddb9"));
  }
}

export function drawStudy(p,scene) {
  const cafe=scene.id==="5";
  if(cafe) {
    coffeeDesk(p);
    cafeWindow(p,scene);
    p.path("M564 306V587M580 307L580 531M476 709L559 698M466 727L567 716",null,4);
    steam(p,226,877,scene.time);
  } else {
    studyDesk(p);
    roundWindow(p,scene);
    steam(p,289,807,scene.time);
  }
  seat(p,cafe,false);
  companion(p,scene);
  drawWriter(p,scene.penTime ?? scene.time,cafe);
  seat(p,cafe,true);
  if (scene.playing) {
    const f = scene.time * .38 % 1;
    p.ctx.save();
    p.ctx.globalAlpha *= Math.sin(f * Math.PI);
    p.place((cafe?651:755) + 36*f,(cafe?489:411)-56*f,0,1,()=>{
      p.oval(0,0,10,7,ink,0);
      p.path("M8 0V-34L23 -25");
    });
    p.ctx.restore();
  }
}
