// Small two-colour pen drawings for the Studio toolbar.
export function Doodle({ name }) {
  const art = {
    cup: <>
      <path d="M30 18C42 13 41 30 30 29M3 34Q19 40 35 34"/>
      <path fill="#a6e6c3" d="M5 15Q17 13 32 15C32 29 28 33 19 33S5 30 5 15Z"/>
      <path fill="white" d="M5 15C6 12 32 12 32 15S5 19 5 15Z"/>
      <path d="M12 9C8 5 15 5 13 2M19 8C17 5 22 4 21 1M26 9L27 6"/>
      <path d="M11 23Q11 27 14 28" stroke="white"/>
    </>,
    wallpapers: <>
      <path fill="#fce5a1" d="M8 11 34 4 39 29 24 32"/>
      <path fill="white" d="M3 8 34 10 32 36 2 34Z"/>
      <path fill="#bce0fa" d="M6 12 30 13 29 29 5 28Z" stroke="none"/>
      <circle cx="23" cy="17" r="3" fill="#ffdc7f" strokeWidth="1.6"/>
      <path d="M6 26 13 18 21 26M19 24 24 21 29 27" fill="#9fdfb8"/>
      <path d="M6 29 28 30"/>
    </>,
    sound: <>
      <path d="M4 24C0 -1 36 -5 36 21L36 26M8 21C8 1 32 4 32 21"/>
      <path fill="#a7e9c8" d="M12 20C-2 18 -1 36 12 34Q15 29 12 20ZM28 19C41 17 41 35 29 34Q25 27 28 19Z"/>
      <path d="M8 21 9 33M32 20 32 33M20 18V30M16 22V26M24 21V27" strokeWidth="1.7"/>
    </>,
    music: <>
      <path fill="#f7b5ae" d="M12 10 33 5 33 12 12 17Z"/>
      <path d="M12 15V30M33 11V26"/>
      <ellipse cx="7.8" cy="31" rx="5.5" ry="4.2" fill="#f7b5ae" transform="rotate(-22 8 31)"/>
      <ellipse cx="29" cy="27" rx="5.5" ry="4.2" fill="#f7b5ae" transform="rotate(-22 29 27)"/>
      <path d="M3 12 6 15M8 6 9 9M34 34 37 32" strokeWidth="1.7"/>
    </>,
    journal: <>
      <path fill="#ffe4a0" d="M6 6 30 5 31 35 6 36Z"/>
      <path d="M3 12H9M3 19H9M3 26H9M14 13 23 12M14 18H19M14 29H17"/>
      <path fill="#fff" d="M19 29 20 22 33 8Q37 5 39 11L25 27Z"/>
      <path d="M20 22 25 27M31 11 35 15"/>
    </>,
  };
  return <svg viewBox="0 0 42 41" fill="none" stroke="currentColor" strokeWidth="2.3"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{art[name]}</svg>;
}
