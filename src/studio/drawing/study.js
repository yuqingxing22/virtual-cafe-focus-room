import { ink, white, mint, peach, blue, ease, cream } from "./pen.js";
import { reader, steam } from "./reader.js";
import { companion } from "./companion.js";
import { roundWindow, cafeWindow } from "./window.js";

// Re-ink the surfaces revealed when the reader and cat vacate their places.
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
  path("M425 823L656 781L761 884M396 928L815 858M872 866L395 955",null,4);
  path("M267 718L301 723L321 751L321 802H267Z",white,0);
  path("M402 911Q389 904 407 893Q420 887 429 905M414 904L425 918",null,4);
  path("M418 845L555 820M431 862L578 836M445 877L590 851M457 891L564 871",null,3.4);
  path("M417 845l65-12M433 861l51-10",null,5,peach);
  // The books stay put after the cat jumps.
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

function seat(p, cafe, push, front) {
  const { path, place, wash } = p;
  place(96*push, 16*push, 0,1,()=>{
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
  });
}

function writing(p,t) {
  const {path,place} = p;
  const f=t%6;
  const stroke=(Math.sin(t*12)+Math.sin(t*7))*2;
  const dx=50*(ease(f/4.5)-ease((f-4.8)/1.2))+stroke;
  const dy=-dx*.18+Math.sin(t*9)*3-17*Math.sin(ease((f-4.65)/1.3)*Math.PI);
  place(dx,dy,0,1,()=>{
    path("M505 832Q490 819 509 804Q517 776 543 793L581 836L554 865Q523 844 505 832Z",white);
    place(492,849,.029*stroke,1,()=>{
      path("M0 0L7 -19L62 -88Q72 -94 73 -83L19 -11Z",white);
      path("M8 -19L18 -11M61 -86L69 -79M0 0l7 -13 5 6Z",ink);
    });
    path("M548 858Q534 855 520 832Q516 828 505 832C492 835 493 817 506 814Q503 795 535 805M505 814Q515 811 525 817",white);
  });
  path(`M673 707Q631 713 596 834Q${557+dx} ${808+dy} ${540+dx} ${870+dy}C${533+dx} ${925+dy} 634 968 666 923Q701 855 693 769`,white);
  path("M671 711Q685 721 692 746M692 715l8 18M598 828l13 21M587 875l5-34",null,4);
}

function readerAtTable(p, scene, cafe, rise, exit) {
  const {path,place} = p;
  const t=scene.time;
  const breath=Math.sin(t*1.56);
  const nod= Math.sin(.72*t)*.034 + .09*Math.sin(ease((t%12-7)/3)*Math.PI);
  const x=rise*80+exit*625;
  const y=-rise*261-Math.abs(Math.sin(exit*6.28))*19;
  const stride = 67*Math.sin(exit*Math.PI*2);
  const hem=cafe?1090:1010;
  place(x,y,0,1,()=>{
    place(0,hem,0,1,()=>{
      // Knees unfold behind the desk. Stagger the legs during the step out.
      const knee = (cafe ? 501 : 520) + 90*rise;
      const ankle = knee + stride;
      const end = 112 + (cafe ? 267 : 344)*rise;
      if (rise > .12) {
        path(`M704 58L${726-stride} ${end}H${808-stride}L797 67Z`,white,0);
        path(`M704 58L${726-stride} ${end}M${808-stride} ${end}L797 67`);
      }
      path(`M559 -97Q${knee-15} -35 ${knee} 25L${ankle} ${end}L${ankle+81} ${end}L${knee+110} 37`,white,0);
      path(`M559 -97Q${knee-15} -35 ${knee} 25L${ankle} ${end}M${ankle+81} ${end}L${knee+110} 37`);
      const edge = 531 + rise*47;
      path(`M627 -119Q${edge} -83 ${edge} ${-2+79*rise}Q${edge+70} ${65+rise*65} ${778+rise*67} ${36+rise*46}L824 -96Z`,ink);
    });
    const release = ease((rise-.025)/.64);
    const angle = (cafe ? .17 : .05)*rise + breath*.007;
    place(721,hem,angle,1,()=>{
      place(-721,-hem,0,1,()=>{
        if(cafe){
          if (rise <= .025) {
            path("M536 789L561 727C507 685 543 660 590 666L620 715L568 812Z",white);
            path("M546 683l4 18M557 674l3 23M534 787l37 8");
          }
          path("M569 822Q598 705 705 703Q760 682 826 846Q937 1090 779 1132Q655 1160 611 1074L633 976Q639 938 574 888Z",white);
          if (rise <= .025) {
            path("M615 721L547 835Q498 797 492 871C487 918 585 930 629 858",white);
            path("M540 847l20 -32M524 852l-8 18");
          }
          path("M628 800l18 38M650 860l29 82M622 897l10 64M641 1034l-16 36M688 734l27-5");
          reader(p,t,619,706+breath*3,-.13+nod,.99,-1);
        } else {
          path("M631 713Q661 654 758 639Q826 623 850 754Q881 909 827 1003Q791 1075 715 1065Q641 1060 627 945L588 887Z",white);
          path("M806 673l14 24");
          reader(p,t,683,641+breath*3,nod,1);
        }
        if (rise > .025) {
          // Elbow straightens and the wrist turns as she pushes away.
          const wristX = 675 - (cafe ? 144 : 104)*(1-release) - stride*.35;
          const wristY = 974 - (cafe ? 174 : 117)*(1-release);
          const elbowX = 618 - (cafe ? 125 : 88)*(1-release);
          const elbowY = 897 + 19*(1-release);
          place(wristX, wristY, (cafe ? 2.99 : 2.12)*(1-release), 1, () => {
            path("M-23 -8Q-23 37 4 44Q31 45 20 -9Z",white);
            path("M10 41l2 -13",null,3);
          });
          path(`M653 749Q${elbowX} 786 ${elbowX} ${elbowY}L${wristX-25} ${wristY}Q${wristX-9} ${wristY+12} ${wristX+24} ${wristY-7}L${elbowX+63} ${elbowY-9}L707 782`,white);
        } else if (!cafe) writing(p,t);
      });
    });
  });
}

export function drawStudy(p,scene,leave) {
  const cafe=scene.id==="5";
  const rise=ease((leave-.07)/.52);
  const exit=ease((leave-.48)/.5);
  const push=ease(leave/.46);
  if(cafe) {
    coffeeDesk(p);
    cafeWindow(p,scene);
    p.path("M564 306V587M580 307L580 531M476 709L559 698M466 727L567 716",null,4);
    steam(p,226,877,scene.time);
  } else {
    studyDesk(p);
    roundWindow(p,scene);
    steam(p,289,807,scene.time);
    if (rise > .025) {
      p.path("M525 881L596 795Q604 790 607 801L544 880L522 888ZM534 874l10 6M589 802l11 9",white,4);
    }
  }
  seat(p,cafe,push,false);
  companion(p,scene);
  readerAtTable(p,scene,cafe,rise,exit);
  seat(p,cafe,push,true);
  if (scene.playing && !leave) {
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
