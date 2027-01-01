// Small ink sketches. White hides the lines behind overlapping objects.
const art = {
  wallpapers: <>
    <path d="M10 11Q21 8 34 5L39 28 31 30"/>
    <path fill="white" d="M4 9Q20 9 32 11L30 36Q14 34 2 34Z"/>
    <circle cx="23" cy="17" r="2.7"/>
    <path d="M6 26Q9 22 13 19L22 28M19 24 24 21 28 26M6 29Q17 29 26 30"/>
  </>,
  sound: <>
    <path d="M4 24C0 -2 38 -4 37 22L37 26M9 20C8 1 33 4 32 21"/>
    <path d="M12 20C-2 18 -1 36 12 34Q15 29 12 20ZM28 19C41 17 41 35 29 34Q25 27 28 19Z"/>
    <path d="M8 21Q7 28 9 33M32 20Q34 26 32 33M20 19V30M16 23V26M24 22V27" strokeWidth="1.8"/>
  </>,
  music: <>
    <path d="M12 10Q20 9 33 5L33 12 12 17ZM12 15Q13 24 12 30M33 11 33.5 26"/>
    <path d="M12 29C9 24 -1 30 3 35C6 39 15 34 12 29ZM33 25C30 20 20 26 24 31C27 35 36 30 33 25Z"/>
    <path d="M3 12 6 15M8 6 9 9M34 34 37 32" strokeWidth="1.9"/>
  </>,
  journal: <>
    <path d="M6 6Q21 6 30 5L31 35 6 36ZM3 12H9M3 19H9M3 26H9M14 13 23 12M14 18H19M14 29H16"/>
    <path fill="white" d="M19 29 20 22 33 8Q37 5 39 11L25 27Z"/>
    <path d="M20 22 25 27M31 11 35 15"/>
  </>,
  focus: <>
    <path d="M20 9C1 10 2 38 21 37C40 37 39 8 20 9ZM17 4l8-.4M21 4v5M32 12l3-4 2 2"/>
    <path d="M21 14Q20 19 21 23L27 26M11 23h1.5M29.5 22H31M21 31v1"/>
  </>,
  short: <>
    <path d="M5 16Q16 17 30 15C31 23 28 31 18 31Q6 32 5 16ZM30 18C42 13 40 28 29 26M3 34Q19 38 34 34"/>
    <path d="M13 11C8 7 16 6 13 3M21 11C17 8 24 6 22 3M10 21q.5 4 4 5"/>
  </>,
  long: <>
    <path d="M21 5C2 5 -1 32 18 36Q32 39 37 23C22 30 13 15 21 5Z"/>
    <path d="M30 5q0 7 6 7-6 1-6 7-1-6-6-7 6-1 6-7Z" strokeWidth="2"/>
  </>,
};

export function Doodle({ name }) {
  return <svg viewBox="0 0 42 41" fill="none" stroke="currentColor" strokeWidth="2.45"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{art[name]}</svg>;
}
