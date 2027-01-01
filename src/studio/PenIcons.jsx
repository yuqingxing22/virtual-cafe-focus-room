// Single-stroke pen drawings on a 32 pt grid. Shared by the Mac and browser Studio.
function pen(d, wash = "", tint = "#ffdc83") {
  return function Mark({ size = 24, ...props }) {
    return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" fill="none"
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" {...props}>
      {wash && <path d={wash} fill={tint} stroke="none" />}
      <path d={d} />
    </svg>;
  };
}

export const ChevronLeft = pen("M21 5Q11 12 9 16L21 27");
export const ChevronRight = pen("M11 5Q22 14 23 16Q20 20 11 27");
export const X = pen("M7 8Q14 13 25 25M24 7Q15 16 7 24");
export const Check = pen("M4 17l8 8Q20 11 28 6");
export const Plus = pen("M5 16Q19 16 27 15M16 5l-.6 22");
export const Maximize = pen("M4 12l.5-8L13 4M20 4l8 .5-.4 8M4 20l.5 8 8-.4M28 20l-.5 7-8 .5");
export const Minimize = pen("M4 12l8-.5L12 4M20 4l.4 8 8 .4M4 20l7.5.2.2 8M28 20l-8 .5-.3 8");
export const Volume2 = pen("M4 11l6-.5q5-5 7-5l-.5 22-6.5-5.5H4ZM22 11q5 5 0 10M26 7q8 9 0 18","M5 12l5-1 6-5v19l-6-4H5Z","#9fdcc8");
export const VolumeX = pen("M3 11l7-.5 6-5q1 11 0 21L9 21H3ZM22 12l7 8m-.2-8-7 8");
export const Settings = pen("M12 5l1-3 5 .3 1 3 4 2 3-1 3 5-3 3v4l3 2-3 5-4-1-3 2-1 4-5-.3-1-3-4-2-3 1-3-5 3-3v-4l-3-2 3-5 4 1Z M15 11c-6 .6-5 11 2 10 6-.7 5-11-2-10Z","M15 11c-6 .6-5 11 2 10 6-.7 5-11-2-10Z");
export const Play = pen("M8 5Q6 12 8 27Q12 27 26 16Q20 10 8 5Z");
export const Pause = pen("M7 5h6l-.5 22H7ZM20 5l5 .3V27h-5Z");
export const Square = pen("M6 6Q14 5 26 6L25 26 6 25Z");
export const RotateCcw = pen("M4 5l1 8 8-1M6 11c6-13 25-6 21 9-3 10-17 11-21 1");
export const SlidersHorizontal = pen("M5 9l7 .3M19 9h9M5 22h14M25 22h3M15 5c-5 0-5 8 0 8s5-8 0-8ZM22 18c-5 0-5 8 0 8s5-8 0-8Z","M12 5h6v8h-6ZM19 18h6v8h-6Z","#f7bca7");
export const PencilLine = pen("M4 27l2-7L21 4q3-3 7 3L12 24ZM18 8l6 5M7 20l4 4M17 27q6-1 11 0","M7 19L20 6l6 5-14 12Z");
export const Moon = pen("M19 3C0 2-2 28 16 29q10 0 13-11C19 23 12 11 19 3Z","M19 3C0 2-2 28 16 29q10 0 13-11C19 23 12 11 19 3Z");
export const Sun = pen("M15 9c-10 1-8 15 1 14C26 23 26 8 15 9ZM16 2v3m10 1-2 2m6 8-3 .1M26 26l-2-2M16 27v3M8 24l-2 2M5 16H2M8 8 6 6","M15 9c-10 1-8 15 1 14C26 23 26 8 15 9Z");
export const Sunrise = pen("M8 20c0-12 16-12 16 0M3 21l26-1M7 26h17M16 4v3M5 9l3 3m16-1 3-3","M8 20c0-12 16-12 16 0");
export const CloudRain = pen("M7 19C0 19 1 9 9 10c2-11 18-8 16 2 7-1 6 8-1 7M11 21l-2 5m9-6-3 9m9-7-1 4","M7 18C0 19 1 9 9 10c2-11 18-8 16 2 7-1 6 8-1 7Z","#c2dff7");
export const Coffee = pen("M4 12h19c0 9-2 13-10 13S4 19 4 12Zm19 1c9-3 9 8-1 7M3 28q12 2 22-1M11 8c3-2-3-3 0-6m6 6q-3-2 0-4","M4 12h19c0 9-2 13-10 13S4 19 4 12Z","#b6e9ce");
export const Bean = pen("M22 4C11 1-3 19 8 27c11 8 29-17 14-23ZM21 5c-10 4-2 18-13 21","M22 4C11 1-3 19 8 27c11 8 29-17 14-23Z","#e3c4a0");
export const Bird = pen("M27 17C27 4 14 4 12 15L3 18l6 5q13 8 18-6l3-3-3-1M22 12v1M18 18q-2 4-6 3M15 26v3m5-4v3");
export const Car = pen("M3 23 2 14l5-1 5-6 10 1 4 7 4 2-1 6h-3M12 23l7 .2M6 14l19 1M16 9v5M8 20c-5 0-5 7 0 7 4 0 5-7 0-7ZM23 20c-5 0-4 7 0 7 5 0 4-7 0-7Z");
export const Keyboard = pen("M2 8l27-1 1 17-27 1ZM7 12h1m4 0h1m4 0h1m4 0h1M8 16l1 .1m5 0h1m5 0h2M10 21l11-.5");
export const Utensils = pen("M4 4c0 9 0 11 5 11 6 0 5-6 5-11M9 4v24m14 0V16c-6-1-5-13 0-13s6 12 0 13Z");
export const SkipBack = pen("M6 6v20m20-21L11 16l15 11Z");
export const SkipForward = pen("M26 6v20M6 5l15 11L6 27Z");
export const ExternalLink = pen("M17 5l10-.5V15M26 6 13 19M10 8H5l.5 19 19-.5V21");
export const Trash = pen("M4 8l24-.5m-16 0 1-4h6l1 4M7 10l2 18 14 .3L25 10m-12 4 1 9m5-9-.5 9");
export const Fold = pen("M7 6q-4 9 0 20M24 8l-9 8 9 8");
export const Expand = pen("M6 6q-3 9 0 20M14 8l9 8-9 8");
export const Flower = pen("M12 10C9 0 23 1 20 10c8-7 15 5 5 8 9 4 1 14-6 6 1 10-13 6-9-2-9 4-11-10-2-9-7-6 2-11 4-3Z","M12 10C9 0 23 1 20 10c8-7 15 5 5 8 9 4 1 14-6 6 1 10-13 6-9-2-9 4-11-10-2-9-7-6 2-11 4-3Z","#ffb4a7");
