/* Tigey Meeowy — Inline Storybook SVG Art Library
 * Includes directional Tigey sprites (RIGHT, LEFT, UP, DOWN), obstacles (Ice & Vines),
 * Stone Walls, Rainbow Goal, FX, UI Icons, and Friend Album Collectibles
 * (including grey-black leopard with bright green eyes & anthracite seal).
 * Zero external assets, zero blur filters for legacy Safari compatibility.
 */
(function (root) {
  'use strict';

  function happySparkleOverlay() {
    return '<g class="rainbow-shimmer">' +
      '<path d="M18 16 L20 21 L25 23 L20 25 L18 30 L16 25 L11 23 L16 21 Z" fill="#FFD43B" stroke="#E09F00" stroke-width="0.8"/>' +
      '<path d="M84 14 L85.5 18 L89.5 19.5 L85.5 21 L84 25 L82.5 21 L78.5 19.5 L82.5 18 Z" fill="#FFE066"/>' +
    '</g>';
  }

  /* ================= PLAYABLE HERO DIRECTIONAL SPRITES ================= */
  function getHeroSvg(heroId, facing, mood) {
    var body;
    if (!heroId || heroId === 'tigey') body = getTigeySvg(facing, mood);
    else if (heroId === 'leopard') body = getLeopardBoardSvg(facing, mood);
    else if (heroId === 'seal') body = getSealBoardSvg(facing, mood);
    else if (heroId === 'hedgehog') body = getHedgehogBoardSvg(facing, mood);
    else if (heroId === 'fox') body = getFoxBoardSvg(facing, mood);
    else if (heroId === 'squirrel') body = getSquirrelBoardSvg(facing, mood);
    else if (heroId === 'owl') body = getOwlBoardSvg(facing, mood);
    else body = getTigeySvg(facing, mood);

    if (mood === 'happy' && heroId && heroId !== 'tigey') {
      return '<g>' + body + happySparkleOverlay() + '</g>';
    }
    return body;
  }

  function heroDirBeacon(facing, colorOuter, colorInner) {
    if (facing === 'UP') {
      return '<g class="flame-spark-bob"><path d="M50 3 L58 14 L50 20 L42 14 Z" fill="' + colorOuter + '" stroke="#FFFFFF" stroke-width="1.6"/><circle cx="50" cy="12" r="3" fill="' + colorInner + '"/></g>';
    }
    if (facing === 'DOWN') {
      return '<g class="flame-spark-bob"><path d="M50 97 L42 86 L50 80 L58 86 Z" fill="' + colorOuter + '" stroke="#FFFFFF" stroke-width="1.6"/><circle cx="50" cy="88" r="3" fill="' + colorInner + '"/></g>';
    }
    // RIGHT (also mirrored cleanly inside LEFT flip group!)
    return '<g class="flame-spark-bob"><path d="M97 44 L86 36 L81 44 L86 52 Z" fill="' + colorOuter + '" stroke="#FFFFFF" stroke-width="1.6"/><circle cx="88" cy="44" r="3" fill="' + colorInner + '"/></g>';
  }

  function bonkStarOverlay(x, y) {
    return '<path d="M' + x + ' ' + y + ' l2 4 4-1 -3 3 2 4 -4-2 -3 3 0-4 -4-1 4-2 z" fill="#FFD43B" stroke="#D97706" stroke-width="1"/>';
  }

  /* 1. Shadow — Grey-Black Leopard with Bright Green Eyes (Board Sprites) */
  function getLeopardBoardSvg(facing, mood) {
    var beacon = heroDirBeacon(facing, '#2EE85C', '#C7FFD4');
    var bonk = mood === 'bonk' ? bonkStarOverlay(50, 14) : '';
    if (facing === 'UP') {
      return '<g>' +
        '<ellipse cx="50" cy="85" rx="26" ry="7" fill="#C9B387" opacity="0.55"/>' +
        beacon +
        '<ellipse cx="50" cy="64" rx="22" ry="18" fill="#3B3F48" stroke="#1E2026" stroke-width="3"/>' +
        '<circle cx="42" cy="61" r="3.4" fill="none" stroke="#17191E" stroke-width="2"/>' +
        '<circle cx="58" cy="65" r="3.4" fill="none" stroke="#17191E" stroke-width="2"/>' +
        '<circle cx="34" cy="31" r="8.5" fill="#343840" stroke="#1E2026" stroke-width="2.6"/>' +
        '<circle cx="66" cy="31" r="8.5" fill="#343840" stroke="#1E2026" stroke-width="2.6"/>' +
        '<ellipse cx="50" cy="40" rx="20" ry="16" fill="#3C4049" stroke="#1E2026" stroke-width="3"/>' +
        '<circle cx="44" cy="37" r="2.6" fill="#17191E"/><circle cx="56" cy="37" r="2.6" fill="#17191E"/>' +
        '<path d="M50 79 C57 90 71 89 74 79" fill="none" stroke="#343840" stroke-width="7" stroke-linecap="round"/>' +
        bonk + '</g>';
    }
    if (facing === 'DOWN') {
      return '<g>' +
        '<ellipse cx="50" cy="84" rx="26" ry="7" fill="#C9B387" opacity="0.55"/>' +
        '<path d="M72 67 C84 65 88 53 81 47" fill="none" stroke="#343840" stroke-width="7" stroke-linecap="round"/>' +
        '<ellipse cx="50" cy="65" rx="21" ry="16" fill="#3B3F48" stroke="#1E2026" stroke-width="3"/>' +
        '<ellipse cx="50" cy="68" rx="12" ry="9" fill="#525864"/>' +
        '<circle cx="33" cy="27" r="9" fill="#343840" stroke="#1E2026" stroke-width="2.6"/>' +
        '<circle cx="67" cy="27" r="9" fill="#343840" stroke="#1E2026" stroke-width="2.6"/>' +
        '<ellipse cx="50" cy="44" rx="22" ry="19" fill="#3C4049" stroke="#1E2026" stroke-width="3"/>' +
        '<ellipse cx="50" cy="53" rx="12" ry="8" fill="#5A606D"/>' +
        '<ellipse cx="41" cy="44" rx="6" ry="5.5" fill="#2EE85C" stroke="#134E22" stroke-width="1.8"/>' +
        '<ellipse cx="41" cy="44" rx="2" ry="4" fill="#0E2414"/><circle cx="39.5" cy="42.4" r="1.5" fill="#FFF"/>' +
        '<ellipse cx="59" cy="44" rx="6" ry="5.5" fill="#2EE85C" stroke="#134E22" stroke-width="1.8"/>' +
        '<ellipse cx="59" cy="44" rx="2" ry="4" fill="#0E2414"/><circle cx="57.5" cy="42.4" r="1.5" fill="#FFF"/>' +
        '<polygon points="46,50 54,50 50,54" fill="#1E2026"/>' +
        '<path d="M44 57 Q50 61 56 57" fill="none" stroke="#1E2026" stroke-width="2.2" stroke-linecap="round"/>' +
        beacon + bonk + '</g>';
    }
    var flip = facing === 'LEFT' ? '<g transform="translate(100,0) scale(-1,1)">' : '<g>';
    return flip +
      '<ellipse cx="47" cy="84" rx="28" ry="7" fill="#C9B387" opacity="0.55"/>' +
      '<path d="M24 64 C10 60 8 44 16 37" fill="none" stroke="#343840" stroke-width="7.5" stroke-linecap="round"/>' +
      '<ellipse cx="45" cy="64" rx="22" ry="17" fill="#3B3F48" stroke="#1E2026" stroke-width="3"/>' +
      '<circle cx="38" cy="59" r="3.6" fill="none" stroke="#17191E" stroke-width="2.1"/>' +
      '<circle cx="50" cy="62" r="3.6" fill="none" stroke="#17191E" stroke-width="2.1"/>' +
      '<ellipse cx="36" cy="80" rx="8" ry="5.5" fill="#343840" stroke="#1E2026" stroke-width="2.4"/>' +
      '<ellipse cx="57" cy="80" rx="8" ry="5.5" fill="#343840" stroke="#1E2026" stroke-width="2.4"/>' +
      '<circle cx="44" cy="25" r="8.5" fill="#343840" stroke="#1E2026" stroke-width="2.6"/>' +
      '<circle cx="57" cy="40" r="19" fill="#3C4049" stroke="#1E2026" stroke-width="3"/>' +
      '<ellipse cx="74" cy="45" rx="10" ry="8" fill="#5A606D" stroke="#1E2026" stroke-width="2.4"/>' +
      '<ellipse cx="81" cy="42" rx="3.8" ry="2.8" fill="#1E2026"/>' +
      '<ellipse cx="62" cy="38" rx="6" ry="5.5" fill="#2EE85C" stroke="#134E22" stroke-width="1.8"/>' +
      '<ellipse cx="62.5" cy="38" rx="2" ry="4" fill="#0E2414"/><circle cx="60.5" cy="36.2" r="1.5" fill="#FFF"/>' +
      '<path d="M71 49 Q76 52 80 48" fill="none" stroke="#1E2026" stroke-width="2.2" stroke-linecap="round"/>' +
      heroDirBeacon('RIGHT', '#2EE85C', '#C7FFD4') + bonk + '</g>';
  }

  /* 2. Pebble — Anthracite Seal (Board Sprites) */
  function getSealBoardSvg(facing, mood) {
    var beacon = heroDirBeacon(facing, '#38BDF8', '#E0F2FE');
    var bonk = mood === 'bonk' ? bonkStarOverlay(50, 14) : '';
    if (facing === 'UP') {
      return '<g>' +
        '<ellipse cx="50" cy="85" rx="25" ry="7" fill="#B3E5FC" opacity="0.65"/>' +
        beacon +
        '<ellipse cx="26" cy="56" rx="11" ry="6" transform="rotate(-25 26 56)" fill="#2B3037" stroke="#181B20" stroke-width="2.4"/>' +
        '<ellipse cx="74" cy="56" rx="11" ry="6" transform="rotate(25 74 56)" fill="#2B3037" stroke="#181B20" stroke-width="2.4"/>' +
        '<path d="M38 82 L32 93 L50 86 L68 93 L62 82 Z" fill="#2B3037" stroke="#181B20" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<ellipse cx="50" cy="56" rx="22" ry="27" fill="#323840" stroke="#181B20" stroke-width="3"/>' +
        '<path d="M40 42 Q50 36 60 42" fill="none" stroke="#505863" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="50" cy="28" rx="6" ry="4" fill="#4C545F"/><ellipse cx="50" cy="25" rx="3.5" ry="2.2" fill="#16181C"/>' +
        bonk + '</g>';
    }
    if (facing === 'DOWN') {
      return '<g>' +
        '<ellipse cx="50" cy="84" rx="28" ry="8" fill="#B3E5FC" opacity="0.7"/>' +
        '<ellipse cx="25" cy="68" rx="10" ry="6" transform="rotate(22 25 68)" fill="#2B3037" stroke="#181B20" stroke-width="2.4"/>' +
        '<ellipse cx="75" cy="68" rx="10" ry="6" transform="rotate(-22 75 68)" fill="#2B3037" stroke="#181B20" stroke-width="2.4"/>' +
        '<ellipse cx="50" cy="58" rx="24" ry="24" fill="#323840" stroke="#181B20" stroke-width="3"/>' +
        '<ellipse cx="50" cy="67" rx="15" ry="12" fill="#505863"/>' +
        '<circle cx="40" cy="46" r="4.6" fill="#15171B"/><circle cx="38.6" cy="44.4" r="1.8" fill="#FFF"/>' +
        '<circle cx="60" cy="46" r="4.6" fill="#15171B"/><circle cx="58.6" cy="44.4" r="1.8" fill="#FFF"/>' +
        '<ellipse cx="50" cy="57" rx="11" ry="7.5" fill="#4C545F"/>' +
        '<ellipse cx="50" cy="53" rx="4.5" ry="3.2" fill="#15171B"/>' +
        '<path d="M44 60 Q50 64 56 60" fill="none" stroke="#181B20" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M39 57 L29 55 M39 60 L30 62 M61 57 L71 55 M61 60 L70 62" stroke="#9AA3AE" stroke-width="1.8" stroke-linecap="round"/>' +
        beacon + bonk + '</g>';
    }
    var flip = facing === 'LEFT' ? '<g transform="translate(100,0) scale(-1,1)">' : '<g>';
    return flip +
      '<ellipse cx="48" cy="84" rx="30" ry="8" fill="#B3E5FC" opacity="0.7"/>' +
      '<path d="M25 70 C14 64 8 58 8 68 C11 74 16 76 20 77 C14 80 10 83 13 87 C20 87 26 82 30 78 Z" fill="#2B3037" stroke="#181B20" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M78 70 C80 48 68 28 50 28 C34 28 24 44 20 62 C18 76 26 84 46 84 C68 84 77 80 78 70 Z" fill="#323840" stroke="#181B20" stroke-width="3"/>' +
      '<path d="M62 34 C50 31 40 38 34 50" fill="none" stroke="#4D5560" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="56" cy="68" rx="15" ry="11" fill="#505863"/>' +
      '<path d="M52 70 C44 74 36 80 41 85 C48 86 56 81 58 75 Z" fill="#2B3037" stroke="#181B20" stroke-width="2.4"/>' +
      '<ellipse cx="72" cy="50" rx="10" ry="7.5" fill="#4C545F" stroke="#24282E" stroke-width="1.8"/>' +
      '<ellipse cx="79" cy="46" rx="4.2" ry="3" fill="#15171B"/>' +
      '<circle cx="65" cy="39" r="4.5" fill="#15171B"/><circle cx="63.6" cy="37.5" r="1.7" fill="#FFF"/>' +
      '<path d="M68 53 Q74 56 78 52" fill="none" stroke="#181B20" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M76 50 L85 48 M76 53 L84 55" stroke="#9AA3AE" stroke-width="1.8" stroke-linecap="round"/>' +
      heroDirBeacon('RIGHT', '#38BDF8', '#E0F2FE') + bonk + '</g>';
  }

  /* 3. Bramble — Cozy Hedgehog (Board Sprites + Spiky Roll-Ball Action Form!) */
  function getHedgehogBoardSvg(facing, mood) {
    if (mood === 'fire') {
      // Curled into an adorable spiky rolling ball to bump-crush obstacles!
      return '<g>' +
        '<ellipse cx="50" cy="84" rx="24" ry="6" fill="#C9B387" opacity="0.55"/>' +
        '<path d="M50 18 L58 28 L71 24 L72 37 L84 41 L77 52 L84 64 L72 68 L71 80 L58 76 L50 86 L42 76 L29 80 L28 68 L16 64 L23 52 L16 41 L28 37 L29 24 L42 28 Z" fill="#7C4F2B" stroke="#4D2E16" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="50" cy="52" r="22" fill="#9E6B43"/>' +
        '<path d="M40 48 A11 11 0 1 1 56 60" fill="none" stroke="#F7DFC2" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="50" cy="52" r="5" fill="#F7DFC2"/>' +
      '</g>';
    }
    var beacon = heroDirBeacon(facing, '#D97706', '#FEF08A');
    var bonk = mood === 'bonk' ? bonkStarOverlay(50, 14) : '';
    if (facing === 'UP') {
      return '<g>' +
        '<ellipse cx="50" cy="85" rx="26" ry="7" fill="#C9B387" opacity="0.55"/>' +
        beacon +
        '<ellipse cx="50" cy="24" rx="8" ry="6" fill="#F7DFC2" stroke="#6B4223" stroke-width="2.2"/>' +
        '<circle cx="50" cy="19" r="3.4" fill="#3B2314"/>' +
        '<path d="M22 68 L16 56 L24 48 L22 36 L34 34 L40 24 L50 30 L60 24 L66 34 L78 36 L76 48 L84 56 L78 68 C78 80 66 84 50 84 C34 84 22 80 22 68 Z" fill="#7C4F2B" stroke="#4D2E16" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M34 52 L42 44 L50 52 L58 44 L66 52 M34 66 L44 58 L54 66 L64 58" fill="none" stroke="#A56F42" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        bonk + '</g>';
    }
    if (facing === 'DOWN') {
      return '<g>' +
        '<ellipse cx="50" cy="84" rx="27" ry="7" fill="#C9B387" opacity="0.55"/>' +
        '<path d="M20 68 L14 56 L22 48 L18 36 L30 34 L34 22 L45 28 L50 18 L55 28 L66 22 L70 34 L82 36 L78 48 L86 56 L80 68 C80 78 68 82 50 82 C32 82 20 78 20 68 Z" fill="#7C4F2B" stroke="#4D2E16" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M26 64 C26 44 37 38 50 38 C63 38 74 44 74 64 C74 76 64 81 50 81 C36 81 26 76 26 64 Z" fill="#F7DFC2" stroke="#6B4223" stroke-width="2.4"/>' +
        '<circle cx="40" cy="56" r="4.2" fill="#2A190F"/><circle cx="38.8" cy="54.6" r="1.5" fill="#FFF"/>' +
        '<circle cx="60" cy="56" r="4.2" fill="#2A190F"/><circle cx="58.8" cy="54.6" r="1.5" fill="#FFF"/>' +
        '<ellipse cx="33" cy="63" rx="4.5" ry="2.6" fill="#FF9494" opacity="0.58"/>' +
        '<ellipse cx="67" cy="63" rx="4.5" ry="2.6" fill="#FF9494" opacity="0.58"/>' +
        '<ellipse cx="50" cy="63" rx="4.6" ry="3.5" fill="#3B2314"/>' +
        '<path d="M44 68 Q50 73 56 68" fill="none" stroke="#4D2E16" stroke-width="2.2" stroke-linecap="round"/>' +
        beacon + bonk + '</g>';
    }
    var flip = facing === 'LEFT' ? '<g transform="translate(100,0) scale(-1,1)">' : '<g>';
    return flip +
      '<ellipse cx="48" cy="83" rx="29" ry="7" fill="#C9B387" opacity="0.55"/>' +
      /* Spiky dome covering back */
      '<path d="M18 72 L12 60 L20 52 L16 40 L28 38 L30 26 L43 31 L50 22 L59 31 L67 42 L60 76 C44 80 24 80 18 72 Z" fill="#7C4F2B" stroke="#4D2E16" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M26 52 L34 45 L38 54 M38 38 L46 33 L50 42" fill="none" stroke="#A56F42" stroke-width="3" stroke-linecap="round"/>' +
      /* Cute cozy tan face & snout pointing RIGHT */
      '<path d="M46 42 C60 39 74 44 84 56 C78 72 64 78 46 76 C44 64 44 52 46 42 Z" fill="#F7DFC2" stroke="#6B4223" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<circle cx="54" cy="43" r="6" fill="#F2D3B1" stroke="#6B4223" stroke-width="2.2"/>' +
      '<ellipse cx="36" cy="79" rx="7" ry="4.5" fill="#E8C299" stroke="#6B4223" stroke-width="2.2"/>' +
      '<ellipse cx="58" cy="79" rx="7" ry="4.5" fill="#E8C299" stroke="#6B4223" stroke-width="2.2"/>' +
      '<circle cx="66" cy="53" r="4.2" fill="#2A190F"/><circle cx="64.8" cy="51.6" r="1.6" fill="#FFF"/>' +
      '<ellipse cx="64" cy="62" rx="4.2" ry="2.6" fill="#FF9494" opacity="0.58"/>' +
      '<circle cx="83" cy="56" r="4.4" fill="#3B2314"/>' +
      '<path d="M71 64 Q76 67 80 63" fill="none" stroke="#4D2E16" stroke-width="2.2" stroke-linecap="round"/>' +
      heroDirBeacon('RIGHT', '#D97706', '#FEF08A') + bonk + '</g>';
  }

  /* 4. Rusty — Playful Red Fox (Board Sprites) */
  function getFoxBoardSvg(facing, mood) {
    var beacon = heroDirBeacon(facing, '#F97316', '#FEF08A');
    var bonk = mood === 'bonk' ? bonkStarOverlay(50, 14) : '';
    if (facing === 'UP') {
      return '<g>' +
        '<ellipse cx="50" cy="85" rx="26" ry="7" fill="#C9B387" opacity="0.55"/>' +
        beacon +
        '<polygon points="30,39 26,18 44,30" fill="#EB6B24" stroke="#7A310B" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<polygon points="27,24 26,18 33,22" fill="#4A2512"/>' +
        '<polygon points="70,39 74,18 56,30" fill="#EB6B24" stroke="#7A310B" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<polygon points="73,24 74,18 67,22" fill="#4A2512"/>' +
        '<ellipse cx="50" cy="63" rx="21" ry="18" fill="#EB6B24" stroke="#7A310B" stroke-width="3"/>' +
        '<ellipse cx="50" cy="39" rx="19" ry="15" fill="#EB6B24" stroke="#7A310B" stroke-width="3"/>' +
        /* Big fluffy white-tipped tail at bottom */
        '<path d="M46 77 C56 91 74 90 78 78 C71 74 62 74 52 77 Z" fill="#EB6B24" stroke="#7A310B" stroke-width="2.6"/>' +
        '<path d="M68 85 C74 84 78 81 78 78 C74 75 70 76 66 79 Z" fill="#FFF9F0"/>' +
        bonk + '</g>';
    }
    if (facing === 'DOWN') {
      return '<g>' +
        '<ellipse cx="50" cy="84" rx="26" ry="7" fill="#C9B387" opacity="0.55"/>' +
        '<polygon points="29,43 26,19 45,32" fill="#EB6B24" stroke="#7A310B" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<polygon points="27,25 26,19 33,23" fill="#4A2512"/>' +
        '<polygon points="71,43 74,19 55,32" fill="#EB6B24" stroke="#7A310B" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<polygon points="73,25 74,19 67,23" fill="#4A2512"/>' +
        '<ellipse cx="50" cy="66" rx="20" ry="15" fill="#EB6B24" stroke="#7A310B" stroke-width="2.8"/>' +
        '<path d="M39 62 Q50 78 61 62 Z" fill="#FFF9F0"/>' +
        '<path d="M27 48 C27 33 38 28 50 28 C62 28 73 33 73 48 C73 59 60 66 50 67 C40 66 27 59 27 48 Z" fill="#EB6B24" stroke="#7A310B" stroke-width="2.8"/>' +
        '<path d="M28 49 C35 46 42 50 50 65 C38 65 29 58 28 49 Z" fill="#FFF9F0"/>' +
        '<path d="M72 49 C65 46 58 50 50 65 C62 65 71 58 72 49 Z" fill="#FFF9F0"/>' +
        '<circle cx="40" cy="45" r="4" fill="#2A170D"/><circle cx="38.8" cy="43.6" r="1.5" fill="#FFF"/>' +
        '<circle cx="60" cy="45" r="4" fill="#2A170D"/><circle cx="58.8" cy="43.6" r="1.5" fill="#FFF"/>' +
        '<ellipse cx="50" cy="56" rx="4.2" ry="3.2" fill="#3B2010"/>' +
        beacon + bonk + '</g>';
    }
    var flip = facing === 'LEFT' ? '<g transform="translate(100,0) scale(-1,1)">' : '<g>';
    return flip +
      '<ellipse cx="47" cy="84" rx="28" ry="7" fill="#C9B387" opacity="0.55"/>' +
      /* Fluffy white-tipped tail on left */
      '<path d="M30 68 C10 68 6 48 16 34 C24 36 30 46 32 60 Z" fill="#EB6B24" stroke="#7A310B" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M16 34 C11 40 11 48 16 53 C21 50 24 45 25 40 C22 36 19 34 16 34 Z" fill="#FFF9F0"/>' +
      '<ellipse cx="47" cy="65" rx="20" ry="15" fill="#EB6B24" stroke="#7A310B" stroke-width="2.8"/>' +
      '<ellipse cx="57" cy="69" rx="10" ry="8" fill="#FFF9F0"/>' +
      '<ellipse cx="38" cy="80" rx="7" ry="4.5" fill="#4A2512"/>' +
      '<ellipse cx="58" cy="80" rx="7" ry="4.5" fill="#4A2512"/>' +
      '<polygon points="44,32 40,14 57,26" fill="#EB6B24" stroke="#7A310B" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<polygon points="41,20 40,14 46,18" fill="#4A2512"/>' +
      '<circle cx="57" cy="41" r="18" fill="#EB6B24" stroke="#7A310B" stroke-width="2.8"/>' +
      '<path d="M62 41 L84 46 L68 55 C60 55 56 48 62 41 Z" fill="#FFF9F0" stroke="#7A310B" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="83" cy="46" r="4" fill="#3B2010"/>' +
      '<circle cx="62" cy="38" r="4.2" fill="#2A170D"/><circle cx="60.8" cy="36.6" r="1.5" fill="#FFF"/>' +
      heroDirBeacon('RIGHT', '#F97316', '#FEF08A') + bonk + '</g>';
  }

  /* 5. Nutkin — Fluffy Squirrel (Board Sprites) */
  function getSquirrelBoardSvg(facing, mood) {
    var beacon = heroDirBeacon(facing, '#F59E0B', '#FEF3C7');
    var bonk = mood === 'bonk' ? bonkStarOverlay(50, 14) : '';
    if (facing === 'UP') {
      return '<g>' +
        '<ellipse cx="50" cy="85" rx="25" ry="7" fill="#C9B387" opacity="0.55"/>' +
        beacon +
        '<ellipse cx="38" cy="27" rx="5.5" ry="8.5" fill="#CC773A" stroke="#6E3B16" stroke-width="2.4"/>' +
        '<ellipse cx="62" cy="27" rx="5.5" ry="8.5" fill="#CC773A" stroke="#6E3B16" stroke-width="2.4"/>' +
        '<ellipse cx="50" cy="42" rx="18" ry="15" fill="#CC773A" stroke="#6E3B16" stroke-width="2.8"/>' +
        '<ellipse cx="50" cy="64" rx="19" ry="16" fill="#CC773A" stroke="#6E3B16" stroke-width="2.8"/>' +
        /* Big fluffy curly tail resting behind */
        '<ellipse cx="50" cy="76" rx="17" ry="13" fill="#C47034" stroke="#6E3B16" stroke-width="2.8"/>' +
        '<path d="M40 76 Q50 68 60 76" fill="none" stroke="#E09356" stroke-width="4.5" stroke-linecap="round"/>' +
        bonk + '</g>';
    }
    if (facing === 'DOWN') {
      return '<g>' +
        '<ellipse cx="50" cy="84" rx="26" ry="7" fill="#C9B387" opacity="0.55"/>' +
        '<path d="M62 72 C84 74 90 52 84 36 C78 24 64 26 64 38" fill="#C47034" stroke="#6E3B16" stroke-width="2.8"/>' +
        '<ellipse cx="38" cy="26" rx="5.5" ry="8.5" fill="#CC773A" stroke="#6E3B16" stroke-width="2.4"/>' +
        '<ellipse cx="60" cy="26" rx="5.5" ry="8.5" fill="#CC773A" stroke="#6E3B16" stroke-width="2.4"/>' +
        '<ellipse cx="49" cy="66" rx="18" ry="15" fill="#CC773A" stroke="#6E3B16" stroke-width="2.8"/>' +
        '<ellipse cx="49" cy="68" rx="11" ry="10" fill="#FFF1D6"/>' +
        '<ellipse cx="49" cy="44" rx="20" ry="17" fill="#CC773A" stroke="#6E3B16" stroke-width="2.8"/>' +
        '<ellipse cx="49" cy="51" rx="12" ry="8" fill="#FFF1D6"/>' +
        '<circle cx="40" cy="42" r="4" fill="#2A170D"/><circle cx="38.8" cy="40.6" r="1.5" fill="#FFF"/>' +
        '<circle cx="58" cy="42" r="4" fill="#2A170D"/><circle cx="56.8" cy="40.6" r="1.5" fill="#FFF"/>' +
        '<ellipse cx="49" cy="49" rx="3.6" ry="2.6" fill="#4A2512"/>' +
        '<ellipse cx="49" cy="70" rx="6.5" ry="7" fill="#B8763E" stroke="#5C3414" stroke-width="2"/>' +
        '<path d="M42 66 C42 61 56 61 56 66 Z" fill="#6E401C"/>' +
        beacon + bonk + '</g>';
    }
    var flip = facing === 'LEFT' ? '<g transform="translate(100,0) scale(-1,1)">' : '<g>';
    return flip +
      '<ellipse cx="48" cy="84" rx="27" ry="7" fill="#C9B387" opacity="0.55"/>' +
      /* Iconic huge curly S-tail on left */
      '<path d="M38 78 C14 82 6 58 14 34 C20 18 40 18 44 32 C46 39 38 44 34 40 C30 48 34 60 44 66 Z" fill="#C47034" stroke="#6E3B16" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M19 37 C22 28 30 24 36 30" fill="none" stroke="#E09356" stroke-width="4.5" stroke-linecap="round"/>' +
      '<ellipse cx="52" cy="66" rx="18" ry="15" fill="#CC773A" stroke="#6E3B16" stroke-width="2.8"/>' +
      '<ellipse cx="58" cy="68" rx="10" ry="10" fill="#FFF1D6"/>' +
      '<ellipse cx="52" cy="24" rx="5.5" ry="8.5" fill="#CC773A" stroke="#6E3B16" stroke-width="2.4"/>' +
      '<circle cx="59" cy="42" r="17" fill="#CC773A" stroke="#6E3B16" stroke-width="2.8"/>' +
      '<ellipse cx="73" cy="47" rx="9" ry="7.5" fill="#FFF1D6" stroke="#6E3B16" stroke-width="2.2"/>' +
      '<circle cx="80" cy="44" r="3.4" fill="#4A2512"/>' +
      '<circle cx="64" cy="39" r="4" fill="#2A170D"/><circle cx="62.8" cy="37.6" r="1.5" fill="#FFF"/>' +
      /* Acorn in front paw */
      '<ellipse cx="71" cy="67" rx="6" ry="7" fill="#B8763E" stroke="#5C3414" stroke-width="2"/>' +
      '<path d="M64 63 C64 58 78 58 78 63 Z" fill="#6E401C"/>' +
      heroDirBeacon('RIGHT', '#F59E0B', '#FEF3C7') + bonk + '</g>';
  }

  /* 6. Rosie — Light Pink Owl with Turquoise Accents (Board Sprites, Spreading Wings on Fly!) */
  function getOwlBoardSvg(facing, mood) {
    var beacon = heroDirBeacon(facing, '#26C6DA', '#E0F7FA');
    var bonk = mood === 'bonk' ? bonkStarOverlay(50, 14) : '';
    var flying = (mood === 'fire' || mood === 'happy');
    if (facing === 'UP') {
      var wingL = flying ? 'M26 52 C8 38 10 24 30 38' : 'M28 52 C18 62 20 75 30 78';
      var wingR = flying ? 'M74 52 C92 38 90 24 70 38' : 'M72 52 C82 62 80 75 70 78';
      return '<g>' +
        '<ellipse cx="50" cy="85" rx="24" ry="6.5" fill="#C9B387" opacity="0.5"/>' +
        beacon +
        '<path d="' + wingL + '" fill="#FFA8C8" stroke="#B56584" stroke-width="2.6"/>' +
        '<path d="' + wingR + '" fill="#FFA8C8" stroke="#B56584" stroke-width="2.6"/>' +
        '<polygon points="30,39 34,20 45,32" fill="#FFC2D9" stroke="#B56584" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<polygon points="32,28 34,20 40,26" fill="#26C6DA"/>' +
        '<polygon points="70,39 66,20 55,32" fill="#FFC2D9" stroke="#B56584" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<polygon points="68,28 66,20 60,26" fill="#26C6DA"/>' +
        '<ellipse cx="50" cy="56" rx="24" ry="26" fill="#FFC2D9" stroke="#B56584" stroke-width="3"/>' +
        '<path d="M38 56 Q50 64 62 56 M40 66 Q50 74 60 66" fill="none" stroke="#26C6DA" stroke-width="3.2" stroke-linecap="round"/>' +
        '<polygon points="44,80 56,80 50,90" fill="#26C6DA" stroke="#B56584" stroke-width="2"/>' +
        bonk + '</g>';
    }
    if (facing === 'DOWN') {
      var dWingL = flying ? 'M26 52 C8 38 10 24 30 40' : 'M26 52 C17 62 19 75 29 77';
      var dWingR = flying ? 'M74 52 C92 38 90 24 70 40' : 'M74 52 C83 62 81 75 71 77';
      return '<g>' +
        '<ellipse cx="50" cy="84" rx="24" ry="6.5" fill="#C9B387" opacity="0.5"/>' +
        '<path d="' + dWingL + '" fill="#FFA8C8" stroke="#B56584" stroke-width="2.6"/>' +
        '<path d="' + dWingR + '" fill="#FFA8C8" stroke="#B56584" stroke-width="2.6"/>' +
        '<polygon points="28,39 33,20 45,32" fill="#FFC2D9" stroke="#B56584" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<polygon points="31,28 33,20 39,26" fill="#26C6DA"/>' +
        '<polygon points="72,39 67,20 55,32" fill="#FFC2D9" stroke="#B56584" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<polygon points="69,28 67,20 61,26" fill="#26C6DA"/>' +
        '<ellipse cx="50" cy="54" rx="24" ry="26" fill="#FFC2D9" stroke="#B56584" stroke-width="3"/>' +
        '<ellipse cx="50" cy="64" rx="15" ry="13" fill="#FFF0F6"/>' +
        '<path d="M40 62 Q44 66 48 62 M52 62 Q56 66 60 62 M45 70 Q50 74 55 70" fill="none" stroke="#26C6DA" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle cx="39" cy="45" r="9.5" fill="#FFF7FA" stroke="#26C6DA" stroke-width="2.5"/>' +
        '<circle cx="61" cy="45" r="9.5" fill="#FFF7FA" stroke="#26C6DA" stroke-width="2.5"/>' +
        '<circle cx="39" cy="45" r="4.4" fill="#2B2230"/><circle cx="37.4" cy="43.4" r="1.7" fill="#FFF"/>' +
        '<circle cx="61" cy="45" r="4.4" fill="#2B2230"/><circle cx="59.4" cy="43.4" r="1.7" fill="#FFF"/>' +
        '<polygon points="46,49 54,49 50,57" fill="#FFB74D" stroke="#B87414" stroke-width="1.8"/>' +
        beacon + bonk + '</g>';
    }
    var flip = facing === 'LEFT' ? '<g transform="translate(100,0) scale(-1,1)">' : '<g>';
    var sideWing = flying
      ? '<path d="M46 52 C24 32 14 26 24 46 C30 56 40 60 48 58 Z" fill="#FFA8C8" stroke="#B56584" stroke-width="2.6"/><path d="M24 40 L38 48" stroke="#26C6DA" stroke-width="3.2" stroke-linecap="round"/>'
      : '<ellipse cx="42" cy="60" rx="16" ry="11" transform="rotate(-18 42 60)" fill="#FFA8C8" stroke="#B56584" stroke-width="2.6"/><path d="M32 62 Q42 68 52 60" fill="none" stroke="#26C6DA" stroke-width="3" stroke-linecap="round"/>';
    return flip +
      '<ellipse cx="49" cy="84" rx="25" ry="6.5" fill="#C9B387" opacity="0.5"/>' +
      '<polygon points="24,72 12,78 26,80" fill="#26C6DA" stroke="#B56584" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="45,30 40,14 56,24" fill="#FFC2D9" stroke="#B56584" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<polygon points="42,21 40,14 48,19" fill="#26C6DA"/>' +
      '<ellipse cx="50" cy="54" rx="24" ry="26" fill="#FFC2D9" stroke="#B56584" stroke-width="3"/>' +
      '<ellipse cx="62" cy="63" rx="10" ry="13" fill="#FFF0F6"/>' +
      '<path d="M58 60 Q63 64 67 60 M58 68 Q63 72 67 68" fill="none" stroke="#26C6DA" stroke-width="2.5" stroke-linecap="round"/>' +
      sideWing +
      '<circle cx="62" cy="42" r="10" fill="#FFF7FA" stroke="#26C6DA" stroke-width="2.5"/>' +
      '<circle cx="63.5" cy="42" r="4.5" fill="#2B2230"/><circle cx="62" cy="40.4" r="1.7" fill="#FFF"/>' +
      '<polygon points="71,44 82,48 71,52" fill="#FFB74D" stroke="#B87414" stroke-width="2" stroke-linejoin="round"/>' +
      heroDirBeacon('RIGHT', '#26C6DA', '#E0F7FA') + bonk + '</g>';
  }

  function getHeroPortraitSvg(heroId) {
    if (!heroId || heroId === 'tigey') return getIconSvg('tigey_head');
    return getFriendSvg(heroId, true);
  }

  /* ================= TIGEY MEEOWY DIRECTIONAL SPRITES ================= */
  /* All Tigey SVGs use a 100x100 coordinate box cleanly positioned inside any tile */
  function getTigeySvg(facing, mood) {
    var m = mood || 'normal';
    if (facing === 'UP') return tigeyUp(m);
    if (facing === 'DOWN') return tigeyDown(m);
    if (facing === 'LEFT') return tigeySide('LEFT', m);
    return tigeySide('RIGHT', m);
  }

  function tigeySide(dir, mood) {
    var flipOpen = dir === 'LEFT' ? '<g transform="translate(100,0) scale(-1,1)">' : '<g>';
    var eyes = '';
    if (mood === 'happy') {
      eyes = '<path d="M56 39 Q61 33 66 39" fill="none" stroke="#2B160C" stroke-width="3.4" stroke-linecap="round"/>';
    } else if (mood === 'bonk') {
      eyes = '' +
        '<circle cx="61" cy="38" r="5.2" fill="#FFFFFF" stroke="#2B160C" stroke-width="2.2"/>' +
        '<circle cx="62" cy="38" r="2.2" fill="#2B160C"/>' +
        '<path d="M53 20 L55 24 L59 22 L56 26 L59 29 L55 28 L53 31 L52 27 L48 27 L52 25 Z" fill="#FFD43B" stroke="#D97706" stroke-width="1"/>';
    } else {
      eyes = '' +
        '<circle cx="61" cy="38" r="4.6" fill="#2B160C"/>' +
        '<circle cx="59.6" cy="36.4" r="1.7" fill="#FFFFFF"/>';
    }

    var mouth = mood === 'fire'
      ? '<ellipse cx="78" cy="48" rx="5.5" ry="4.5" fill="#C92A2A" stroke="#4A2511" stroke-width="2"/><ellipse cx="78" cy="49.5" rx="3" ry="2" fill="#FF8787"/>'
      : '<path d="M72 48 Q77 52 82 47" fill="none" stroke="#4A2511" stroke-width="2.6" stroke-linecap="round"/>';

    var spark = '' +
      '<g class="flame-spark-bob">' +
        '<path d="M84 43 C87 38 93 38 97 43 C93 48 87 48 84 43 Z" fill="#FF5D26" stroke="#C93506" stroke-width="1.4"/>' +
        '<path d="M87 43 C89 40.5 92 40.5 94.5 43 C92 45.5 89 45.5 87 43 Z" fill="#FFE066"/>' +
      '</g>';

    return '' +
      flipOpen +
        /* Ground shadow */
        '<ellipse cx="47" cy="84" rx="28" ry="7" fill="#C9B387" opacity="0.55"/>' +
        /* Swishing striped tail on left */
        '<path d="M24 64 C10 60 8 44 16 37 C20 33 25 36 22 41 C17 47 20 54 27 56" fill="none" stroke="#FF922B" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M24 64 C10 60 8 44 16 37" fill="none" stroke="#4A2511" stroke-width="8" stroke-linecap="round" stroke-dasharray="3 7"/>' +
        /* Back paws */
        '<ellipse cx="32" cy="79" rx="8" ry="6" fill="#E87A19" stroke="#4A2511" stroke-width="2.5"/>' +
        '<ellipse cx="60" cy="79" rx="8" ry="6" fill="#E87A19" stroke="#4A2511" stroke-width="2.5"/>' +
        /* Plump tiger body */
        '<ellipse cx="45" cy="64" rx="22" ry="17" fill="#FF922B" stroke="#4A2511" stroke-width="3"/>' +
        /* Cream belly */
        '<ellipse cx="48" cy="70" rx="14" ry="9" fill="#FFF2D6"/>' +
        /* Body stripes */
        '<path d="M35 49 L38 58 M44 47 L46 57 M53 49 L52 58" stroke="#4A2511" stroke-width="3.6" stroke-linecap="round"/>' +
        /* Front paws */
        '<ellipse cx="37" cy="81" rx="8" ry="5.5" fill="#FF922B" stroke="#4A2511" stroke-width="2.5"/>' +
        '<ellipse cx="56" cy="81" rx="8" ry="5.5" fill="#FF922B" stroke="#4A2511" stroke-width="2.5"/>' +
        /* Back ear */
        '<circle cx="48" cy="24" r="8.5" fill="#E87A19" stroke="#4A2511" stroke-width="2.6"/>' +
        /* Head */
        '<circle cx="57" cy="40" r="19" fill="#FF922B" stroke="#4A2511" stroke-width="3"/>' +
        /* Front ear */
        '<circle cx="43" cy="26" r="9" fill="#FF922B" stroke="#4A2511" stroke-width="2.6"/>' +
        '<circle cx="43" cy="26" r="4.5" fill="#FFE0B5"/>' +
        /* Head stripes */
        '<path d="M49 23 L52 30 M57 21 L58 29 M64 23 L62 30" stroke="#4A2511" stroke-width="3.2" stroke-linecap="round"/>' +
        /* Protruding directional snout pointing RIGHT */
        '<ellipse cx="75" cy="44" rx="11" ry="9" fill="#FFF2D6" stroke="#4A2511" stroke-width="2.6"/>' +
        /* Cute nose at snout tip */
        '<ellipse cx="83" cy="41" rx="4.2" ry="3.2" fill="#4A2511"/>' +
        /* Rosy cheek */
        '<ellipse cx="64" cy="47" rx="4.5" ry="3" fill="#FF8787" opacity="0.58"/>' +
        eyes +
        mouth +
        spark +
      '</g>';
  }

  function tigeyUp(mood) {
    var fireGlow = mood === 'fire'
      ? '<path d="M42 18 C45 6 55 6 58 18 Z" fill="#FF5D26"/><path d="M46 17 C48 10 52 10 54 17 Z" fill="#FFE066"/>'
      : '';
    var bonkStar = mood === 'bonk'
      ? '<path d="M26 22 L28 26 L32 25 L29 28 L31 32 L27 30 L24 33 L24 29 L20 28 L24 26 Z" fill="#FFD43B" stroke="#D97706" stroke-width="1"/>'
      : '';

    return '' +
      '<g>' +
        /* Ground shadow */
        '<ellipse cx="50" cy="85" rx="26" ry="7" fill="#C9B387" opacity="0.55"/>' +
        /* Upward flame-spark beacon unmistakably pointing UP */
        '<g class="flame-spark-bob">' +
          '<path d="M50 3 C57 10 57 19 50 22 C43 19 43 10 50 3 Z" fill="#FF5D26" stroke="#C93506" stroke-width="1.6"/>' +
          '<path d="M50 8 C53.5 12 53.5 17 50 19 C46.5 17 46.5 12 50 8 Z" fill="#FFE066"/>' +
        '</g>' +
        fireGlow +
        /* Upward snout tip peeking past top of head */
        '<ellipse cx="50" cy="24" rx="9" ry="6" fill="#FFF2D6" stroke="#4A2511" stroke-width="2.4"/>' +
        '<ellipse cx="50" cy="20" rx="3.8" ry="2.4" fill="#4A2511"/>' +
        /* Upward paws peeking out */
        '<ellipse cx="32" cy="48" rx="7" ry="6" fill="#FF922B" stroke="#4A2511" stroke-width="2.5"/>' +
        '<ellipse cx="68" cy="48" rx="7" ry="6" fill="#FF922B" stroke="#4A2511" stroke-width="2.5"/>' +
        /* Back paws */
        '<ellipse cx="36" cy="79" rx="8" ry="6" fill="#E87A19" stroke="#4A2511" stroke-width="2.5"/>' +
        '<ellipse cx="64" cy="79" rx="8" ry="6" fill="#E87A19" stroke="#4A2511" stroke-width="2.5"/>' +
        /* Plump tiger back (rear view) */
        '<ellipse cx="50" cy="64" rx="22" ry="18" fill="#FF922B" stroke="#4A2511" stroke-width="3"/>' +
        /* Back stripes */
        '<path d="M35 58 Q50 63 65 58 M34 67 Q50 72 66 67" fill="none" stroke="#4A2511" stroke-width="3.6" stroke-linecap="round"/>' +
        /* Ears seen from behind */
        '<circle cx="33" cy="31" r="8.5" fill="#FF922B" stroke="#4A2511" stroke-width="2.6"/>' +
        '<circle cx="33" cy="30" r="4" fill="#E87A19"/>' +
        '<circle cx="67" cy="31" r="8.5" fill="#FF922B" stroke="#4A2511" stroke-width="2.6"/>' +
        '<circle cx="67" cy="30" r="4" fill="#E87A19"/>' +
        /* Head from behind */
        '<ellipse cx="50" cy="39" rx="20" ry="16" fill="#FF922B" stroke="#4A2511" stroke-width="3"/>' +
        /* Crown stripes */
        '<path d="M41 31 L43 41 M50 28 L50 42 M59 31 L57 41" stroke="#4A2511" stroke-width="3.4" stroke-linecap="round"/>' +
        /* Cute wagging tail curled at bottom */
        '<path d="M50 79 C55 90 69 90 72 80" fill="none" stroke="#FF922B" stroke-width="7.5" stroke-linecap="round"/>' +
        '<path d="M50 79 C55 90 69 90 72 80" fill="none" stroke="#4A2511" stroke-width="7.5" stroke-linecap="round" stroke-dasharray="3 6"/>' +
        bonkStar +
      '</g>';
  }

  function tigeyDown(mood) {
    var eyes = '';
    if (mood === 'happy') {
      eyes = '' +
        '<path d="M36 45 Q41 39 46 45" fill="none" stroke="#2B160C" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M54 45 Q59 39 64 45" fill="none" stroke="#2B160C" stroke-width="3.4" stroke-linecap="round"/>';
    } else if (mood === 'bonk') {
      eyes = '' +
        '<circle cx="41" cy="44" r="5" fill="#FFFFFF" stroke="#2B160C" stroke-width="2.2"/>' +
        '<circle cx="41" cy="44" r="2" fill="#2B160C"/>' +
        '<circle cx="59" cy="44" r="5" fill="#FFFFFF" stroke="#2B160C" stroke-width="2.2"/>' +
        '<circle cx="59" cy="44" r="2" fill="#2B160C"/>' +
        '<path d="M72 20 L74 24 L78 23 L75 26 L77 30 L73 28 L70 31 L70 27 L66 26 L70 24 Z" fill="#FFD43B" stroke="#D97706" stroke-width="1"/>';
    } else {
      eyes = '' +
        '<circle cx="41" cy="44" r="4.3" fill="#2B160C"/>' +
        '<circle cx="39.6" cy="42.5" r="1.6" fill="#FFFFFF"/>' +
        '<circle cx="59" cy="44" r="4.3" fill="#2B160C"/>' +
        '<circle cx="57.6" cy="42.5" r="1.6" fill="#FFFFFF"/>';
    }

    var mouth = mood === 'fire'
      ? '<ellipse cx="50" cy="60" rx="6" ry="5" fill="#C92A2A" stroke="#4A2511" stroke-width="2"/><ellipse cx="50" cy="62" rx="3.2" ry="2.2" fill="#FF8787"/>'
      : '<path d="M44 58 Q47 62 50 58 Q53 62 56 58" fill="none" stroke="#4A2511" stroke-width="2.5" stroke-linecap="round"/>';

    return '' +
      '<g>' +
        /* Ground shadow */
        '<ellipse cx="50" cy="84" rx="26" ry="7" fill="#C9B387" opacity="0.55"/>' +
        /* Tail peeking on side */
        '<path d="M71 67 C82 65 86 54 80 48" fill="none" stroke="#FF922B" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M71 67 C82 65 86 54 80 48" fill="none" stroke="#4A2511" stroke-width="7" stroke-linecap="round" stroke-dasharray="3 6"/>' +
        /* Body */
        '<ellipse cx="50" cy="65" rx="21" ry="16" fill="#FF922B" stroke="#4A2511" stroke-width="3"/>' +
        '<ellipse cx="50" cy="68" rx="13" ry="10" fill="#FFF2D6"/>' +
        /* Paws */
        '<ellipse cx="36" cy="79" rx="8" ry="5.5" fill="#FF922B" stroke="#4A2511" stroke-width="2.5"/>' +
        '<ellipse cx="64" cy="79" rx="8" ry="5.5" fill="#FF922B" stroke="#4A2511" stroke-width="2.5"/>' +
        /* Ears */
        '<circle cx="33" cy="27" r="9" fill="#FF922B" stroke="#4A2511" stroke-width="2.6"/>' +
        '<circle cx="33" cy="27" r="4.5" fill="#FFE0B5"/>' +
        '<circle cx="67" cy="27" r="9" fill="#FF922B" stroke="#4A2511" stroke-width="2.6"/>' +
        '<circle cx="67" cy="27" r="4.5" fill="#FFE0B5"/>' +
        /* Head */
        '<ellipse cx="50" cy="45" rx="22" ry="19" fill="#FF922B" stroke="#4A2511" stroke-width="3"/>' +
        /* Forehead & cheek stripes */
        '<path d="M43 27 L46 35 M50 26 L50 36 M57 27 L54 35" stroke="#4A2511" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M29 46 L35 47 M71 46 L65 47" stroke="#4A2511" stroke-width="2.8" stroke-linecap="round"/>' +
        /* Cream muzzle */
        '<ellipse cx="50" cy="54" rx="14" ry="10" fill="#FFF2D6"/>' +
        /* Rosy cheeks */
        '<ellipse cx="35" cy="52" rx="4.5" ry="2.8" fill="#FF8787" opacity="0.58"/>' +
        '<ellipse cx="65" cy="52" rx="4.5" ry="2.8" fill="#FF8787" opacity="0.58"/>' +
        eyes +
        '<polygon points="46,50 54,50 50,55" fill="#4A2511"/>' +
        mouth +
        /* Downward flame-spark beacon unmistakably pointing DOWN */
        '<g class="flame-spark-bob">' +
          '<path d="M50 96 C43 89 43 80 50 77 C57 80 57 89 50 96 Z" fill="#FF5D26" stroke="#C93506" stroke-width="1.6"/>' +
          '<path d="M50 91 C46.5 87 46.5 82 50 80 C53.5 82 53.5 87 50 91 Z" fill="#FFE066"/>' +
        '</g>' +
      '</g>';
  }

  /* ================= BOARD TILES, OBSTACLES & RAINBOW GOAL ================= */
  function getWallSvg(variant) {
    var mossLeft = (variant % 2 === 0)
      ? '<path d="M14 26 Q22 14 34 22 Q40 16 48 24 L44 30 L16 30 Z" fill="#6EB94E" stroke="#427A2B" stroke-width="2"/>'
      : '<path d="M54 25 Q63 14 74 22 Q82 17 86 27 L82 32 L54 31 Z" fill="#6EB94E" stroke="#427A2B" stroke-width="2"/>';
    var pebble = (variant % 3 === 0)
      ? '<ellipse cx="72" cy="72" rx="8" ry="5" fill="#706962"/>'
      : '<ellipse cx="28" cy="70" rx="7" ry="4.5" fill="#706962"/>';

    return '' +
      '<g>' +
        /* Base shadow */
        '<rect x="7" y="14" width="86" height="80" rx="20" fill="#3B3632"/>' +
        /* Main rounded stone block */
        '<rect x="7" y="8" width="86" height="78" rx="20" fill="#5E5852" stroke="#3B3632" stroke-width="3.5"/>' +
        /* Top bevel highlight */
        '<rect x="14" y="14" width="72" height="22" rx="11" fill="#787169" opacity="0.65"/>' +
        /* Stone texture line */
        '<path d="M22 54 L46 54 M58 46 L78 46" stroke="#47423D" stroke-width="3" stroke-linecap="round"/>' +
        pebble +
        mossLeft +
      '</g>';
  }

  function getIceBlockSvg() {
    return '' +
      '<g>' +
        /* Cool icy shadow */
        '<rect x="10" y="17" width="80" height="75" rx="18" fill="#1D8FC4" opacity="0.45"/>' +
        /* Translucent bright cyan ice cube */
        '<rect x="10" y="10" width="80" height="76" rx="18" fill="#5CD1FF" stroke="#1884BA" stroke-width="3.5"/>' +
        /* Lighter inner icy body */
        '<rect x="16" y="16" width="68" height="64" rx="13" fill="#9EE7FF" opacity="0.72"/>' +
        /* Crisp white diagonal crystal glints */
        '<polygon points="22,22 44,22 22,48" fill="#FFFFFF" opacity="0.78"/>' +
        '<polygon points="56,22 68,22 30,68 22,68" fill="#FFFFFF" opacity="0.42"/>' +
        /* Snowflake / frost crystal center emblem */
        '<path d="M50 34 L50 64 M37 42 L63 56 M63 42 L37 56" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.9"/>' +
        '<circle cx="50" cy="49" r="4" fill="#E3F8FF"/>' +
        /* Twinkle dots */
        '<circle cx="74" cy="28" r="3" fill="#FFFFFF"/>' +
        '<circle cx="28" cy="72" r="2.5" fill="#FFFFFF"/>' +
      '</g>';
  }

  function getVinesSvg() {
    return '' +
      '<g>' +
        /* Ground shadow */
        '<ellipse cx="50" cy="84" rx="34" ry="9" fill="#5A4528" opacity="0.32"/>' +
        /* Woven chestnut bramble twigs */
        '<circle cx="50" cy="52" r="35" fill="#8C5828" stroke="#573414" stroke-width="3"/>' +
        '<path d="M22 42 Q50 26 78 44 M20 60 Q50 76 80 58 M34 24 Q52 52 32 78 M66 24 Q48 52 68 78" fill="none" stroke="#573414" stroke-width="4.5" stroke-linecap="round"/>' +
        /* Bright vibrant lime-emerald leaves for high contrast */
        '<ellipse cx="30" cy="36" rx="13" ry="8" transform="rotate(-25 30 36)" fill="#52C41A" stroke="#2D7A0B" stroke-width="2.2"/>' +
        '<ellipse cx="70" cy="36" rx="13" ry="8" transform="rotate(25 70 36)" fill="#73D13D" stroke="#2D7A0B" stroke-width="2.2"/>' +
        '<ellipse cx="28" cy="64" rx="13" ry="8" transform="rotate(20 28 64)" fill="#73D13D" stroke="#2D7A0B" stroke-width="2.2"/>' +
        '<ellipse cx="72" cy="64" rx="13" ry="8" transform="rotate(-20 72 64)" fill="#52C41A" stroke="#2D7A0B" stroke-width="2.2"/>' +
        '<ellipse cx="50" cy="28" rx="12" ry="8" fill="#95DE64" stroke="#2D7A0B" stroke-width="2.2"/>' +
        '<ellipse cx="50" cy="74" rx="12" ry="8" fill="#52C41A" stroke="#2D7A0B" stroke-width="2.2"/>' +
        /* Bright golden-orange buds/flowers */
        '<circle cx="42" cy="48" r="6.5" fill="#FFB703" stroke="#C77800" stroke-width="2"/>' +
        '<circle cx="42" cy="48" r="2.2" fill="#FFF3BF"/>' +
        '<circle cx="60" cy="56" r="6" fill="#FF7A45" stroke="#C43E00" stroke-width="2"/>' +
        '<circle cx="60" cy="56" r="2" fill="#FFF3BF"/>' +
      '</g>';
  }

  function getObstacleSvg(theme) {
    return theme === 'vines' ? getVinesSvg() : getIceBlockSvg();
  }

  function getClearedResidueSvg(theme) {
    if (theme === 'vines') {
      return '' +
        '<g opacity="0.85">' +
          '<circle cx="34" cy="64" r="5" fill="#FFB703"/>' +
          '<circle cx="34" cy="64" r="2" fill="#FFF9DB"/>' +
          '<circle cx="66" cy="40" r="4.5" fill="#FF8787"/>' +
          '<circle cx="66" cy="40" r="1.8" fill="#FFF9DB"/>' +
          '<ellipse cx="50" cy="72" rx="7" ry="4" fill="#8CE99A" opacity="0.7"/>' +
        '</g>';
    }
    return '' +
      '<g opacity="0.75">' +
        '<ellipse cx="50" cy="62" rx="22" ry="10" fill="#A5E7FF"/>' +
        '<ellipse cx="44" cy="59" rx="9" ry="3.5" fill="#E6F9FF"/>' +
        '<circle cx="70" cy="52" r="4.5" fill="#A5E7FF"/>' +
      '</g>';
  }

  function getRainbowGoalSvg() {
    return '' +
      '<g>' +
        /* Cozy sunlit meadow patch */
        '<ellipse cx="50" cy="78" rx="40" ry="14" fill="#A3DF72" stroke="#6AB04C" stroke-width="2.2"/>' +
        /* Vivid 6-band Rainbow Arch */
        '<path d="M14 72 A36 36 0 0 1 86 72" fill="none" stroke="#FF595E" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="M20 72 A30 30 0 0 1 80 72" fill="none" stroke="#FF924C" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="M26 72 A24 24 0 0 1 74 72" fill="none" stroke="#FFCA3A" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="M32 72 A18 18 0 0 1 68 72" fill="none" stroke="#52B788" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="M38 72 A12 12 0 0 1 62 72" fill="none" stroke="#3B95F0" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path d="M44 72 A6 6 0 0 1 56 72" fill="none" stroke="#9B5DE5" stroke-width="5.5" stroke-linecap="round"/>' +
        /* Fluffy white clouds at the rainbow base */
        '<g fill="#FFFFFF" stroke="#DCE7F3" stroke-width="1.8">' +
          '<circle cx="18" cy="74" r="9"/>' +
          '<circle cx="27" cy="72" r="8"/>' +
          '<circle cx="12" cy="76" r="6.5"/>' +
          '<circle cx="82" cy="74" r="9"/>' +
          '<circle cx="73" cy="72" r="8"/>' +
          '<circle cx="88" cy="76" r="6.5"/>' +
        '</g>' +
        /* Twinkling golden stars */
        '<g class="rainbow-shimmer">' +
          '<path d="M50 11 L52 17 L58 19 L52 21 L50 27 L48 21 L42 19 L48 17 Z" fill="#FFD43B" stroke="#E09F00" stroke-width="1.2"/>' +
          '<path d="M22 26 L23.5 30 L27.5 31.5 L23.5 33 L22 37 L20.5 33 L16.5 31.5 L20.5 30 Z" fill="#FFE066"/>' +
          '<path d="M78 24 L79.5 28 L83.5 29.5 L79.5 31 L78 35 L76.5 31 L72.5 29.5 L76.5 28 Z" fill="#FFE066"/>' +
        '</g>' +
      '</g>';
  }

  /* ================= BOARD FX & HINT OVERLAYS ================= */
  function getHeroActionFxSvg(heroId, dir) {
    if (!heroId || heroId === 'tigey') return getFlameBreathSvg(dir);
    var rot = 0;
    if (dir === 'DOWN') rot = 90;
    else if (dir === 'LEFT') rot = 180;
    else if (dir === 'UP') rot = 270;

    if (heroId === 'hedgehog') {
      return '<g class="fx-burst">' +
        '<path d="M50 12 L59 34 L82 26 L70 46 L90 58 L67 64 L72 86 L50 72 L28 86 L33 64 L10 58 L30 46 L18 26 L41 34 Z" fill="#F59E0B" opacity="0.88"/>' +
        '<circle cx="50" cy="50" r="16" fill="#FEF08A"/>' +
        '<circle cx="24" cy="24" r="5" fill="#7C4F2B"/><circle cx="78" cy="76" r="5" fill="#7C4F2B"/>' +
      '</g>';
    }
    if (heroId === 'owl') {
      return '<g class="fx-burst">' +
        '<circle cx="50" cy="50" r="34" fill="#26C6DA" opacity="0.28"/>' +
        '<path d="M22 44 Q50 14 78 44" fill="none" stroke="#FFC2D9" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M26 56 Q50 28 74 56" fill="none" stroke="#26C6DA" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M50 20 L54 32 L66 36 L54 40 L50 52 L46 40 L34 36 L46 32 Z" fill="#E0F7FA"/>' +
      '</g>';
    }
    if (heroId === 'leopard') {
      return '<g class="fx-flame" transform="rotate(' + rot + ' 50 50)">' +
        '<path d="M18 24 Q52 28 84 22" fill="none" stroke="#2EE85C" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M14 50 Q52 54 88 48" fill="none" stroke="#86EFAC" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M18 76 Q52 80 84 74" fill="none" stroke="#2EE85C" stroke-width="7" stroke-linecap="round"/>' +
      '</g>';
    }
    if (heroId === 'seal') {
      return '<g class="fx-flame" transform="rotate(' + rot + ' 50 50)">' +
        '<path d="M14 50 C30 22 68 20 88 50 C68 80 30 78 14 50 Z" fill="#38BDF8" opacity="0.88"/>' +
        '<circle cx="42" cy="36" r="7" fill="#E0F2FE"/><circle cx="64" cy="48" r="9" fill="#FFFFFF" opacity="0.85"/><circle cx="46" cy="64" r="6" fill="#BAE6FD"/>' +
      '</g>';
    }
    if (heroId === 'fox') {
      return '<g class="fx-burst">' +
        '<path d="M50 18 A32 32 0 1 1 20 62" fill="none" stroke="#F97316" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M50 28 A22 22 0 1 1 30 56" fill="none" stroke="#FDE047" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="76" cy="28" rx="9" ry="5" transform="rotate(-30 76 28)" fill="#FB923C"/>' +
        '<ellipse cx="26" cy="72" rx="9" ry="5" transform="rotate(25 26 72)" fill="#FACC15"/>' +
      '</g>';
    }
    if (heroId === 'squirrel') {
      return '<g class="fx-flame" transform="rotate(' + rot + ' 50 50)">' +
        '<path d="M16 50 H60" stroke="#FDE047" stroke-width="6" stroke-linecap="round" stroke-dasharray="6 6"/>' +
        '<ellipse cx="72" cy="50" rx="13" ry="11" fill="#B8763E" stroke="#5C3414" stroke-width="2.6"/>' +
        '<path d="M62 39 C56 44 56 56 62 61 Z" fill="#6E401C"/>' +
      '</g>';
    }
    return getFlameBreathSvg(dir);
  }

  function getHeroActionIconSvg(heroId) {
    if (!heroId || heroId === 'tigey') return getCommandIconSvg('FIRE');
    if (heroId === 'hedgehog') {
      // Spiky curled roll-crush ball + spin arrow
      return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M24 6 L29 12 L37 10 L36 18 L43 22 L38 28 L42 35 L34 36 L32 43 L24 39 L16 43 L14 36 L6 35 L10 28 L5 22 L12 18 L11 10 L19 12 Z" fill="#FFF3DC" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M17 22 A8 8 0 1 1 28 30" fill="none" stroke="#6B3B18" stroke-width="3.6" stroke-linecap="round"/>' +
        '<polygon points="29,25 32,33 24,31" fill="#6B3B18"/>' +
      '</svg>';
    }
    if (heroId === 'owl') {
      // Spreading turquoise-trimmed wings + swoop up-forward chevron
      return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M24 30 C16 14 5 12 6 24 C7 32 15 34 24 32 C33 34 41 32 42 24 C43 12 32 14 24 30 Z" fill="#FFFFFF" stroke="#E0F7FA" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<path d="M11 23 Q17 27 22 28 M37 23 Q31 27 26 28" fill="none" stroke="#26C6DA" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M18 14 L24 8 L30 14" fill="none" stroke="#E0F7FA" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
    }
    if (heroId === 'leopard') {
      // Three gleaming claw-swipe arcs
      return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M10 34 Q22 18 36 10" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M14 40 Q26 24 40 16" fill="none" stroke="#DCFCE7" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M8 26 Q18 14 28 8" fill="none" stroke="#DCFCE7" stroke-width="4" stroke-linecap="round"/>' +
      '</svg>';
    }
    if (heroId === 'seal') {
      // Joyful splashing wave + water drops
      return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M7 33 C11 19 23 13 31 19 C26 21 25 26 30 27 C34 28 38 25 41 29 C38 37 14 40 7 33 Z" fill="#FFFFFF"/>' +
        '<circle cx="15" cy="14" r="3.2" fill="#E0F2FE"/><circle cx="36" cy="14" r="2.8" fill="#E0F2FE"/>' +
      '</svg>';
    }
    if (heroId === 'fox') {
      // Swirling wind gust
      return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M8 20 H29 C34 20 36 13 31 11 C27 10 25 13 26 16" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M6 28 H35 C41 28 42 36 36 38 C32 39 29 36 31 33" fill="none" stroke="#FEF08A" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M12 36 H24" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>' +
      '</svg>';
    }
    if (heroId === 'squirrel') {
      // Bouncy acorn
      return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="24" cy="29" rx="11" ry="12" fill="#FFF3DC"/>' +
        '<path d="M11 22 C11 13 37 13 37 22 Z" fill="#FFFFFF" stroke="#FEF3C7" stroke-width="1.5"/>' +
        '<path d="M24 14 V8" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>' +
      '</svg>';
    }
    return getCommandIconSvg('FIRE');
  }

  function getFlameBreathSvg(dir) {
    var rot = 0;
    if (dir === 'DOWN') rot = 90;
    else if (dir === 'LEFT') rot = 180;
    else if (dir === 'UP') rot = 270;
    return '' +
      '<g class="fx-flame" transform="rotate(' + rot + ' 50 50)">' +
        '<path d="M12 50 C28 24 64 20 92 50 C64 80 28 76 12 50 Z" fill="#FF5D26" opacity="0.92"/>' +
        '<path d="M20 50 C34 32 60 30 82 50 C60 70 34 68 20 50 Z" fill="#FF9F1C"/>' +
        '<path d="M30 50 C40 39 58 39 70 50 C58 61 40 61 30 50 Z" fill="#FFF3BF"/>' +
      '</g>';
  }

  function getMeltFxSvg(theme) {
    if (theme === 'vines') {
      return '' +
        '<g class="fx-burst">' +
          '<circle cx="30" cy="30" r="8" fill="#FF922B"/>' +
          '<circle cx="70" cy="32" r="7" fill="#FFD43B"/>' +
          '<circle cx="52" cy="22" r="6" fill="#FF6B6B"/>' +
          '<circle cx="28" cy="68" r="7" fill="#8CE99A"/>' +
          '<circle cx="72" cy="66" r="8" fill="#FFB703"/>' +
          '<path d="M50 38 L54 47 L63 50 L54 53 L50 62 L46 53 L37 50 L46 47 Z" fill="#FFF3BF"/>' +
        '</g>';
    }
    return '' +
      '<g class="fx-burst">' +
        '<circle cx="32" cy="34" r="11" fill="#FFFFFF" opacity="0.88"/>' +
        '<circle cx="64" cy="30" r="13" fill="#FFFFFF" opacity="0.85"/>' +
        '<circle cx="48" cy="46" r="14" fill="#E3F8FF" opacity="0.9"/>' +
        '<circle cx="28" cy="66" r="6" fill="#5CD1FF"/>' +
        '<circle cx="72" cy="64" r="7" fill="#5CD1FF"/>' +
        '<circle cx="52" cy="74" r="5" fill="#9EE7FF"/>' +
      '</g>';
  }

  function getPuffSvg() {
    return '' +
      '<g class="fx-burst">' +
        '<circle cx="42" cy="48" r="11" fill="#FFFFFF" opacity="0.85" stroke="#E8DEC8" stroke-width="2"/>' +
        '<circle cx="58" cy="44" r="9" fill="#FFF9EC" opacity="0.85" stroke="#E8DEC8" stroke-width="2"/>' +
        '<circle cx="50" cy="58" r="7" fill="#FFFFFF" opacity="0.8"/>' +
        '<circle cx="34" cy="36" r="3.5" fill="#FF922B"/>' +
        '<circle cx="68" cy="36" r="3" fill="#FFD43B"/>' +
      '</g>';
  }

  function getHintPawSvg() {
    return '' +
      '<g class="hint-paw-anim">' +
        '<circle cx="50" cy="50" r="38" fill="#FFE066" opacity="0.34" stroke="#F59F00" stroke-width="3" stroke-dasharray="7 5"/>' +
        '<ellipse cx="50" cy="58" rx="14" ry="11" fill="#FF922B" opacity="0.88"/>' +
        '<circle cx="35" cy="42" r="5.5" fill="#FF922B" opacity="0.88"/>' +
        '<circle cx="45" cy="35" r="5.5" fill="#FF922B" opacity="0.88"/>' +
        '<circle cx="56" cy="35" r="5.5" fill="#FF922B" opacity="0.88"/>' +
        '<circle cx="65" cy="42" r="5.5" fill="#FF922B" opacity="0.88"/>' +
      '</g>';
  }

  function getHintObstacleGlowSvg() {
    return '' +
      '<g class="hint-obs-anim">' +
        '<rect x="5" y="5" width="90" height="90" rx="22" fill="none" stroke="#FF6B2B" stroke-width="6"/>' +
        '<rect x="10" y="10" width="80" height="80" rx="18" fill="#FFE066" opacity="0.28"/>' +
      '</g>';
  }

  /* ================= FRIEND ALBUM COLLECTIBLE SVGS ================= */
  function getFriendSvg(id, unlocked) {
    if (!unlocked) {
      return getFriendSilhouetteSvg(id);
    }
    if (id === 'leopard') return friendLeopardSvg();
    if (id === 'seal') return friendSealSvg();
    if (id === 'hedgehog') return friendHedgehogSvg();
    if (id === 'fox') return friendFoxSvg();
    if (id === 'squirrel') return friendSquirrelSvg();
    if (id === 'owl') return friendOwlSvg();
    return friendLeopardSvg();
  }

  /* 1. Grey-black leopard with unmistakable bright green eyes */
  function friendLeopardSvg() {
    return '' +
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="60" cy="60" r="54" fill="#EEF4EC" stroke="#C5DCC2" stroke-width="3"/>' +
        /* Curled spotted tail */
        '<path d="M84 86 C100 84 106 66 96 54" fill="none" stroke="#343840" stroke-width="10" stroke-linecap="round"/>' +
        '<circle cx="96" cy="76" r="3" fill="#17191E"/>' +
        '<circle cx="100" cy="64" r="3" fill="#17191E"/>' +
        /* Plump grey-black leopard body */
        '<ellipse cx="60" cy="85" rx="28" ry="20" fill="#3B3F48" stroke="#1E2026" stroke-width="3"/>' +
        '<ellipse cx="60" cy="89" rx="16" ry="11" fill="#525864"/>' +
        /* Subtle darker rosettes on body */
        '<circle cx="43" cy="82" r="4.5" fill="none" stroke="#1B1D22" stroke-width="2.4"/>' +
        '<circle cx="76" cy="82" r="4.5" fill="none" stroke="#1B1D22" stroke-width="2.4"/>' +
        /* Paws */
        '<ellipse cx="45" cy="99" rx="9" ry="6" fill="#343840" stroke="#1E2026" stroke-width="2.5"/>' +
        '<ellipse cx="75" cy="99" rx="9" ry="6" fill="#343840" stroke="#1E2026" stroke-width="2.5"/>' +
        /* Rounded ears */
        '<circle cx="35" cy="34" r="11" fill="#343840" stroke="#1E2026" stroke-width="3"/>' +
        '<circle cx="35" cy="34" r="5.5" fill="#5C626E"/>' +
        '<circle cx="85" cy="34" r="11" fill="#343840" stroke="#1E2026" stroke-width="3"/>' +
        '<circle cx="85" cy="34" r="5.5" fill="#5C626E"/>' +
        /* Charcoal / grey-black head */
        '<ellipse cx="60" cy="54" rx="29" ry="25" fill="#3C4049" stroke="#1E2026" stroke-width="3"/>' +
        /* Darker leopard rosettes & spots on forehead and cheeks */
        '<circle cx="51" cy="36" r="3.4" fill="none" stroke="#191B20" stroke-width="2.2"/>' +
        '<circle cx="69" cy="36" r="3.4" fill="none" stroke="#191B20" stroke-width="2.2"/>' +
        '<circle cx="60" cy="33" r="2.6" fill="#191B20"/>' +
        '<circle cx="36" cy="55" r="3.2" fill="none" stroke="#191B20" stroke-width="2.1"/>' +
        '<circle cx="84" cy="55" r="3.2" fill="none" stroke="#191B20" stroke-width="2.1"/>' +
        '<circle cx="39" cy="64" r="2.4" fill="#191B20"/>' +
        '<circle cx="81" cy="64" r="2.4" fill="#191B20"/>' +
        /* Soft slate-grey muzzle */
        '<ellipse cx="60" cy="65" rx="16" ry="11" fill="#5A606D"/>' +
        /* UNMISTAKABLE BRIGHT GREEN EYES */
        '<ellipse cx="47" cy="52" rx="8.2" ry="7.4" fill="#2EE85C" stroke="#134E22" stroke-width="2.2"/>' +
        '<circle cx="47" cy="52" r="5.4" fill="#6BFF8A"/>' +
        '<ellipse cx="47" cy="52" rx="2.4" ry="5.2" fill="#0E2414"/>' +
        '<circle cx="44.5" cy="49.5" r="2.1" fill="#FFFFFF"/>' +
        '<circle cx="49.5" cy="54.2" r="1.1" fill="#FFFFFF"/>' +
        '<ellipse cx="73" cy="52" rx="8.2" ry="7.4" fill="#2EE85C" stroke="#134E22" stroke-width="2.2"/>' +
        '<circle cx="73" cy="52" r="5.4" fill="#6BFF8A"/>' +
        '<ellipse cx="73" cy="52" rx="2.4" ry="5.2" fill="#0E2414"/>' +
        '<circle cx="70.5" cy="49.5" r="2.1" fill="#FFFFFF"/>' +
        '<circle cx="75.5" cy="54.2" r="1.1" fill="#FFFFFF"/>' +
        /* Friendly nose, smile & whiskers */
        '<polygon points="55,61 65,61 60,66" fill="#23252C"/>' +
        '<path d="M53 69 Q56.5 73 60 69 Q63.5 73 67 69" fill="none" stroke="#1E2026" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M34 62 L44 63 M34 67 L44 66 M86 62 L76 63 M86 67 L76 66" stroke="#22252B" stroke-width="1.8" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* 2. Anthracite seal */
  function friendSealSvg() {
    return '' +
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="60" cy="60" r="54" fill="#E6F5FC" stroke="#B6DFF2" stroke-width="3"/>' +
        /* Gentle icy water ripple beneath seal */
        '<ellipse cx="60" cy="95" rx="42" ry="11" fill="#B3E5FC"/>' +
        '<ellipse cx="60" cy="95" rx="30" ry="6" fill="#E1F5FE"/>' +
        /* Cute split tail flipper on right */
        '<path d="M84 78 C96 72 104 62 106 72 C102 79 97 82 91 83 C98 86 105 88 103 94 C95 95 86 90 80 86 Z" fill="#2C3138" stroke="#181B20" stroke-width="2.6" stroke-linejoin="round"/>' +
        /* Sleek rounded anthracite-grey body */
        '<path d="M24 76 C22 54 34 32 54 32 C72 32 82 48 87 68 C90 82 82 93 62 93 C36 93 25 89 24 76 Z" fill="#323840" stroke="#1A1D22" stroke-width="3"/>' +
        /* Smooth anthracite sheen highlight */
        '<path d="M40 38 C52 35 64 41 72 56" fill="none" stroke="#4D5560" stroke-width="6" stroke-linecap="round"/>' +
        /* Soft lighter anthracite-slate chest/belly */
        '<ellipse cx="47" cy="74" rx="18" ry="14" fill="#505863"/>' +
        /* Side flipper */
        '<path d="M55 77 C64 81 74 87 69 94 C61 96 51 90 48 83 Z" fill="#2B3037" stroke="#1A1D22" stroke-width="2.6"/>' +
        /* Cute plump snout */
        '<ellipse cx="38" cy="59" rx="13" ry="9" fill="#4C545F" stroke="#24282E" stroke-width="2"/>' +
        /* Glossy dark button nose */
        '<ellipse cx="37" cy="54" rx="5.5" ry="3.8" fill="#16181C"/>' +
        '<ellipse cx="35.5" cy="52.8" rx="1.8" ry="1" fill="#6C7582"/>' +
        /* Friendly big shiny dark eyes */
        '<circle cx="35" cy="44" r="5" fill="#15171B"/>' +
        '<circle cx="33.4" cy="42.4" r="2" fill="#FFFFFF"/>' +
        '<circle cx="53" cy="44" r="5" fill="#15171B"/>' +
        '<circle cx="51.4" cy="42.4" r="2" fill="#FFFFFF"/>' +
        /* Warm happy smile */
        '<path d="M32 62 Q37.5 66.5 43 62" fill="none" stroke="#1A1D22" stroke-width="2.4" stroke-linecap="round"/>' +
        /* Whiskers */
        '<path d="M27 58 L15 56 M27 61 L16 63 M49 58 L61 56 M49 61 L60 63" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* 3. Cozy Hedgehog */
  function friendHedgehogSvg() {
    return '' +
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="60" cy="60" r="54" fill="#FFF4E6" stroke="#E8C9A1" stroke-width="3"/>' +
        /* Ground shadow */
        '<ellipse cx="60" cy="95" rx="34" ry="8" fill="#E3CEB4" opacity="0.7"/>' +
        /* Spiky chestnut quill crown & dome */
        '<path d="M24 78 L16 66 L24 58 L19 46 L30 42 L31 30 L43 32 L49 21 L60 28 L71 21 L77 32 L89 30 L90 42 L101 46 L96 58 L104 66 L96 78 C96 89 82 94 60 94 C38 94 24 89 24 78 Z" fill="#7C4F2B" stroke="#4D2E16" stroke-width="3" stroke-linejoin="round"/>' +
        /* Inner warm quill texture tufts */
        '<path d="M32 48 L38 40 L44 47 M52 38 L60 30 L68 38 M76 47 L82 40 L88 48 M28 65 L35 58 L39 66 M81 66 L85 58 L92 65" fill="none" stroke="#A56F42" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        /* Cute rounded little ears poking out */
        '<circle cx="37" cy="54" r="7.5" fill="#F2D3B1" stroke="#6B4223" stroke-width="2.4"/>' +
        '<circle cx="37" cy="54" r="3.8" fill="#F4A8A8"/>' +
        '<circle cx="83" cy="54" r="7.5" fill="#F2D3B1" stroke="#6B4223" stroke-width="2.4"/>' +
        '<circle cx="83" cy="54" r="3.8" fill="#F4A8A8"/>' +
        /* Cozy cream face & round belly */
        '<path d="M32 72 C32 52 45 44 60 44 C75 44 88 52 88 72 C88 86 76 93 60 93 C44 93 32 86 32 72 Z" fill="#F7DFC2" stroke="#6B4223" stroke-width="2.6"/>' +
        /* Little paws tucked in front */
        '<ellipse cx="44" cy="91" rx="8" ry="5.5" fill="#E8C299" stroke="#6B4223" stroke-width="2.2"/>' +
        '<ellipse cx="76" cy="91" rx="8" ry="5.5" fill="#E8C299" stroke="#6B4223" stroke-width="2.2"/>' +
        /* Bright shiny eyes */
        '<circle cx="48" cy="64" r="4.6" fill="#2A190F"/>' +
        '<circle cx="46.5" cy="62.4" r="1.8" fill="#FFFFFF"/>' +
        '<circle cx="72" cy="64" r="4.6" fill="#2A190F"/>' +
        '<circle cx="70.5" cy="62.4" r="1.8" fill="#FFFFFF"/>' +
        /* Rosy cheeks */
        '<ellipse cx="40" cy="72" rx="5.5" ry="3.4" fill="#FF9494" opacity="0.58"/>' +
        '<ellipse cx="80" cy="72" rx="5.5" ry="3.4" fill="#FF9494" opacity="0.58"/>' +
        /* Adorable button nose & happy smile */
        '<ellipse cx="60" cy="71" rx="5.2" ry="4" fill="#3B2314"/>' +
        '<ellipse cx="58.5" cy="69.8" rx="1.6" ry="1" fill="#8C6B54"/>' +
        '<path d="M53 77 Q56.5 81 60 77 Q63.5 81 67 77" fill="none" stroke="#4D2E16" stroke-width="2.4" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* 4. Playful Red Fox */
  function friendFoxSvg() {
    return '' +
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="60" cy="60" r="54" fill="#ECF9F0" stroke="#B4E3C3" stroke-width="3"/>' +
        /* Ground shadow */
        '<ellipse cx="58" cy="98" rx="34" ry="7" fill="#CBEAD5"/>' +
        /* Big fluffy sweeping fox tail with white tip */
        '<path d="M72 86 C96 88 108 68 98 48 C90 48 80 56 76 72 Z" fill="#EB6B24" stroke="#7A310B" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<path d="M98 48 C103 55 103 64 98 70 C92 67 89 62 87 56 C91 51 95 48 98 48 Z" fill="#FFF9F0"/>' +
        /* Sitting fox body */
        '<ellipse cx="56" cy="81" rx="23" ry="18" fill="#EB6B24" stroke="#7A310B" stroke-width="2.8"/>' +
        /* Fluffy white chest ruff */
        '<path d="M44 74 Q56 96 68 74 Q56 78 44 74 Z" fill="#FFF9F0"/>' +
        /* Cute dark espresso fox paws */
        '<ellipse cx="45" cy="96" rx="7.5" ry="5" fill="#4A2512" stroke="#2D1508" stroke-width="2"/>' +
        '<ellipse cx="67" cy="96" rx="7.5" ry="5" fill="#4A2512" stroke="#2D1508" stroke-width="2"/>' +
        /* Tall pointy fox ears with dark tips */
        '<polygon points="30,49 26,20 48,36" fill="#EB6B24" stroke="#7A310B" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<polygon points="27,28 26,20 35,26" fill="#4A2512"/>' +
        '<polygon points="32,44 30,28 43,38" fill="#FFE6CC"/>' +
        '<polygon points="82,49 86,20 64,36" fill="#EB6B24" stroke="#7A310B" stroke-width="2.8" stroke-linejoin="round"/>' +
        '<polygon points="85,28 86,20 77,26" fill="#4A2512"/>' +
        '<polygon points="80,44 82,28 69,38" fill="#FFE6CC"/>' +
        /* Fox head */
        '<path d="M27 56 C27 38 40 31 56 31 C72 31 85 38 85 56 C85 68 70 76 56 77 C42 76 27 68 27 56 Z" fill="#EB6B24" stroke="#7A310B" stroke-width="2.8"/>' +
        /* Iconic creamy white cheek ruffs */
        '<path d="M28 57 C36 53 45 58 56 75 C42 75 29 67 28 57 Z" fill="#FFF9F0"/>' +
        '<path d="M84 57 C76 53 67 58 56 75 C70 75 83 67 84 57 Z" fill="#FFF9F0"/>' +
        /* Bright happy eyes */
        '<circle cx="44" cy="52" r="4.5" fill="#2A170D"/>' +
        '<circle cx="42.5" cy="50.4" r="1.7" fill="#FFFFFF"/>' +
        '<circle cx="68" cy="52" r="4.5" fill="#2A170D"/>' +
        '<circle cx="66.5" cy="50.4" r="1.7" fill="#FFFFFF"/>' +
        /* Rosy cheeks */
        '<ellipse cx="37" cy="60" rx="4.5" ry="2.6" fill="#FF8C8C" opacity="0.55"/>' +
        '<ellipse cx="75" cy="60" rx="4.5" ry="2.6" fill="#FF8C8C" opacity="0.55"/>' +
        /* Pointy dark button nose & sweet smile */
        '<ellipse cx="56" cy="64" rx="5" ry="3.8" fill="#3B2010"/>' +
        '<path d="M50 69 Q53 73 56 69 Q59 73 62 69" fill="none" stroke="#4A2512" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* 5. Fluffy Squirrel with Acorn */
  function friendSquirrelSvg() {
    return '' +
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="60" cy="60" r="54" fill="#FFF7DF" stroke="#EED48E" stroke-width="3"/>' +
        /* Ground shadow */
        '<ellipse cx="58" cy="98" rx="33" ry="7" fill="#EAD8A9"/>' +
        /* Giant iconic fluffy S-curved squirrel tail towering behind */
        '<path d="M64 88 C94 92 108 66 102 40 C98 22 76 18 70 32 C66 41 75 47 80 43 C84 52 78 66 64 72 Z" fill="#C47034" stroke="#6E3B16" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M95 43 C93 32 84 26 77 32 C85 37 89 48 86 60 C83 70 76 76 68 80" fill="none" stroke="#E09356" stroke-width="5.5" stroke-linecap="round"/>' +
        /* Squirrel body */
        '<ellipse cx="50" cy="79" rx="20" ry="18" fill="#CC773A" stroke="#6E3B16" stroke-width="2.8"/>' +
        /* Warm cream belly */
        '<ellipse cx="47" cy="82" rx="12" ry="12" fill="#FFF1D6"/>' +
        /* Feet */
        '<ellipse cx="41" cy="95" rx="9" ry="5" fill="#C47034" stroke="#6E3B16" stroke-width="2.2"/>' +
        '<ellipse cx="60" cy="95" rx="9" ry="5" fill="#C47034" stroke="#6E3B16" stroke-width="2.2"/>' +
        /* Cute tufted ears */
        '<ellipse cx="36" cy="34" rx="6.5" ry="10" transform="rotate(-14 36 34)" fill="#CC773A" stroke="#6E3B16" stroke-width="2.6"/>' +
        '<ellipse cx="36" cy="35" rx="3" ry="5.5" transform="rotate(-14 36 35)" fill="#F7CFA8"/>' +
        '<ellipse cx="60" cy="33" rx="6.5" ry="10" transform="rotate(14 60 33)" fill="#CC773A" stroke="#6E3B16" stroke-width="2.6"/>' +
        '<ellipse cx="60" cy="34" rx="3" ry="5.5" transform="rotate(14 60 34)" fill="#F7CFA8"/>' +
        /* Round squirrel head & chubby cheeks */
        '<ellipse cx="48" cy="52" rx="22" ry="19" fill="#CC773A" stroke="#6E3B16" stroke-width="2.8"/>' +
        '<ellipse cx="46" cy="59" rx="14" ry="9" fill="#FFF1D6"/>' +
        /* Eyes */
        '<circle cx="38" cy="49" r="4.4" fill="#2A170D"/>' +
        '<circle cx="36.6" cy="47.5" r="1.7" fill="#FFFFFF"/>' +
        '<circle cx="56" cy="49" r="4.4" fill="#2A170D"/>' +
        '<circle cx="54.6" cy="47.5" r="1.7" fill="#FFFFFF"/>' +
        /* Rosy cheeks */
        '<ellipse cx="32" cy="56" rx="4.5" ry="2.8" fill="#FF9494" opacity="0.58"/>' +
        '<ellipse cx="62" cy="56" rx="4.5" ry="2.8" fill="#FF9494" opacity="0.58"/>' +
        /* Nose & cute smile */
        '<ellipse cx="46" cy="56" rx="3.8" ry="2.8" fill="#4A2512"/>' +
        '<path d="M41 60 Q46 65 51 60" fill="none" stroke="#4A2512" stroke-width="2.2" stroke-linecap="round"/>' +
        /* Cute Acorn held in paws! */
        '<ellipse cx="46" cy="83" rx="8" ry="9" fill="#B8763E" stroke="#5C3414" stroke-width="2.2"/>' +
        '<path d="M37 78 C37 72 55 72 55 78 Z" fill="#6E401C" stroke="#4D2B10" stroke-width="2"/>' +
        '<line x1="46" y1="73" x2="46" y2="69" stroke="#4D2B10" stroke-width="2.6" stroke-linecap="round"/>' +
        /* Front paws hugging the acorn */
        '<ellipse cx="37" cy="82" rx="5.5" ry="4" fill="#CC773A" stroke="#6E3B16" stroke-width="2"/>' +
        '<ellipse cx="55" cy="82" rx="5.5" ry="4" fill="#CC773A" stroke="#6E3B16" stroke-width="2"/>' +
      '</svg>';
  }

  /* 6. Light Pink Owl with Turquoise Accents */
  function friendOwlSvg() {
    return '' +
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="60" cy="60" r="54" fill="#EAFBFB" stroke="#9EE6E4" stroke-width="3"/>' +
        /* Turquoise crescent moon & tiny star accent */
        '<path d="M90 22 A10 10 0 1 0 99 35 A7.5 7.5 0 1 1 90 22 Z" fill="#26C6DA"/>' +
        '<path d="M27 25 L28.8 29.5 L33.5 31 L28.8 32.5 L27 37 L25.2 32.5 L20.5 31 L25.2 29.5 Z" fill="#4DD0E1"/>' +
        /* Cozy wooden perch branch */
        '<path d="M18 96 Q60 91 102 96" fill="none" stroke="#9C7354" stroke-width="6.5" stroke-linecap="round"/>' +
        /* Light pink ear tufts with vivid turquoise tips */
        '<polygon points="31,42 36,21 49,34" fill="#FFC2D9" stroke="#B56584" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<polygon points="34,31 36,21 43,28" fill="#26C6DA"/>' +
        '<polygon points="89,42 84,21 71,34" fill="#FFC2D9" stroke="#B56584" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<polygon points="86,31 84,21 77,28" fill="#26C6DA"/>' +
        /* Plump light pink owl body */
        '<ellipse cx="60" cy="62" rx="30" ry="33" fill="#FFC2D9" stroke="#B56584" stroke-width="3"/>' +
        /* Turquoise forehead feather crown accent */
        '<path d="M51 33 Q60 39 69 33" fill="none" stroke="#26C6DA" stroke-width="3.6" stroke-linecap="round"/>' +
        /* Soft blush belly with scalloped turquoise feather accents */
        '<ellipse cx="60" cy="74" rx="19" ry="18" fill="#FFF0F6"/>' +
        '<path d="M47 70 Q51.5 75 56 70 M64 70 Q68.5 75 73 70 M54 79 Q60 85 66 79" fill="none" stroke="#26C6DA" stroke-width="3" stroke-linecap="round"/>' +
        /* Cozy light-pink wings with turquoise wing stripes */
        '<path d="M31 55 C21 65 23 80 34 83" fill="#FFA8C8" stroke="#B56584" stroke-width="2.6"/>' +
        '<path d="M27 66 C26 71 28 76 32 78" fill="none" stroke="#26C6DA" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M89 55 C99 65 97 80 86 83" fill="#FFA8C8" stroke="#B56584" stroke-width="2.6"/>' +
        '<path d="M93 66 C94 71 92 76 88 78" fill="none" stroke="#26C6DA" stroke-width="3.2" stroke-linecap="round"/>' +
        /* Eye discs rimmed in turquoise */
        '<circle cx="47" cy="50" r="12" fill="#FFF7FA" stroke="#26C6DA" stroke-width="2.8"/>' +
        '<circle cx="73" cy="50" r="12" fill="#FFF7FA" stroke="#26C6DA" stroke-width="2.8"/>' +
        /* Big friendly dark eyes with turquoise glint */
        '<circle cx="47" cy="50" r="5.5" fill="#2B2230"/>' +
        '<circle cx="45" cy="48" r="2.1" fill="#FFFFFF"/>' +
        '<circle cx="49" cy="52" r="1.2" fill="#80DEEA"/>' +
        '<circle cx="73" cy="50" r="5.5" fill="#2B2230"/>' +
        '<circle cx="71" cy="48" r="2.1" fill="#FFFFFF"/>' +
        '<circle cx="75" cy="52" r="1.2" fill="#80DEEA"/>' +
        /* Soft rosy cheeks */
        '<ellipse cx="36" cy="60" rx="4.2" ry="2.5" fill="#FF85B3" opacity="0.55"/>' +
        '<ellipse cx="84" cy="60" rx="4.2" ry="2.5" fill="#FF85B3" opacity="0.55"/>' +
        /* Cute golden-apricot beak */
        '<polygon points="55,55 65,55 60,64" fill="#FFB74D" stroke="#B87414" stroke-width="2" stroke-linejoin="round"/>' +
        /* Little feet */
        '<path d="M48 93 L45 98 M52 93 L52 98 M68 93 L68 98 M72 93 L75 98" stroke="#E09F1F" stroke-width="3.2" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* Soft silhouettes for locked Friend Album slots (no CSS filters needed) */
  function getFriendSilhouetteSvg(id) {
    var shape = '';
    if (id === 'leopard') {
      shape = '<circle cx="35" cy="34" r="11"/><circle cx="85" cy="34" r="11"/><ellipse cx="60" cy="54" rx="29" ry="25"/><ellipse cx="60" cy="85" rx="28" ry="20"/><path d="M84 86 C100 84 106 66 96 54" fill="none" stroke="#B7ABA0" stroke-width="10" stroke-linecap="round"/>';
    } else if (id === 'seal') {
      shape = '<path d="M24 76 C22 54 34 32 54 32 C72 32 82 48 87 68 C90 82 82 93 62 93 C36 93 25 89 24 76 Z"/><path d="M84 78 C96 72 104 62 106 72 C102 79 97 82 91 83 C98 86 105 88 103 94 C95 95 86 90 80 86 Z"/>';
    } else if (id === 'hedgehog') {
      shape = '<path d="M24 78 L16 66 L24 58 L19 46 L30 42 L31 30 L43 32 L49 21 L60 28 L71 21 L77 32 L89 30 L90 42 L101 46 L96 58 L104 66 L96 78 C96 89 82 94 60 94 C38 94 24 89 24 78 Z"/>';
    } else if (id === 'fox') {
      shape = '<polygon points="30,49 26,20 48,36"/><polygon points="82,49 86,20 64,36"/><path d="M27 56 C27 38 40 31 56 31 C72 31 85 38 85 56 C85 68 70 76 56 77 C42 76 27 68 27 56 Z"/><ellipse cx="56" cy="81" rx="23" ry="18"/><path d="M72 86 C96 88 108 68 98 48 C90 48 80 56 76 72 Z"/>';
    } else if (id === 'squirrel') {
      shape = '<ellipse cx="36" cy="34" rx="6.5" ry="10"/><ellipse cx="60" cy="33" rx="6.5" ry="10"/><ellipse cx="48" cy="52" rx="22" ry="19"/><ellipse cx="50" cy="79" rx="20" ry="18"/><path d="M64 88 C94 92 108 66 102 40 C98 22 76 18 70 32 C66 41 75 47 80 43 C84 52 78 66 64 72 Z"/>';
    } else {
      shape = '<polygon points="31,42 36,21 49,34"/><polygon points="89,42 84,21 71,34"/><ellipse cx="60" cy="62" rx="30" ry="33"/>';
    }

    return '' +
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="60" cy="60" r="54" fill="#ECE4D9" stroke="#D5C8B8" stroke-width="3"/>' +
        '<g fill="#B7ABA0">' + shape + '</g>' +
        '<text x="60" y="68" text-anchor="middle" font-size="28" font-weight="900" fill="#ECE4D9">?</text>' +
      '</svg>';
  }

  /* ================= UI ICONS ================= */
  function getCommandIconSvg(cmd, color) {
    var col = color || '#FFFFFF';
    if (cmd === 'UP') {
      return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path d="M24 8 L40 25 H30 V40 H18 V25 H8 Z" fill="' + col + '" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round"/></svg>';
    }
    if (cmd === 'DOWN') {
      return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path d="M24 40 L40 23 H30 V8 H18 V23 H8 Z" fill="' + col + '" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round"/></svg>';
    }
    if (cmd === 'LEFT') {
      return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path d="M8 24 L25 8 V18 H40 V30 H25 V40 Z" fill="' + col + '" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round"/></svg>';
    }
    if (cmd === 'RIGHT') {
      return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path d="M40 24 L23 8 V18 H8 V30 H23 V40 Z" fill="' + col + '" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round"/></svg>';
    }
    if (cmd === 'FIRE') {
      return '' +
        '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M24 6 C32 14 38 22 36 32 C34 39 29 43 24 43 C18 43 13 39 12 31 C11 24 15 19 18 15 C18 19 20 21 21 21 C20 15 21 10 24 6 Z" fill="#FFF3BF" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round"/>' +
          '<path d="M24 20 C28 24 30 29 29 34 C28 38 26 40 24 40 C21 40 19 38 19 34 C19 30 21 26 24 20 Z" fill="#FF922B"/>' +
        '</svg>';
    }
    return '';
  }

  function getIconSvg(name) {
    switch (name) {
      case 'play':
        return '<svg viewBox="0 0 48 48"><path d="M14 9 L39 24 L14 39 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/></svg>';
      case 'stop':
        return '<svg viewBox="0 0 48 48"><rect x="13" y="13" width="22" height="22" rx="5" fill="#FFFFFF"/></svg>';
      case 'step':
        return '<svg viewBox="0 0 48 48"><path d="M11 11 L29 24 L11 37 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round"/><rect x="32" y="11" width="6" height="26" rx="3" fill="#FFFFFF"/></svg>';
      case 'undo':
        return '<svg viewBox="0 0 48 48"><path d="M18 12 L8 22 L18 32" fill="none" stroke="#5C3D00" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 22 H29 C35 22 40 26 40 32 C40 36 37 39 33 39 H25" fill="none" stroke="#5C3D00" stroke-width="5" stroke-linecap="round"/></svg>';
      case 'clear':
        return '<svg viewBox="0 0 48 48"><path d="M12 15 H36 M19 15 V10 H29 V15 M15 15 L17 38 H31 L33 15" fill="none" stroke="#B83B3B" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 22 V32 M27 22 V32" stroke="#B83B3B" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'clear_white':
        return '<svg viewBox="0 0 48 48"><path d="M12 15 H36 M19 15 V10 H29 V15 M15 15 L17 38 H31 L33 15" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 22 V32 M27 22 V32" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/></svg>';
      case 'hint':
        return '<svg viewBox="0 0 48 48"><path d="M24 8 C16 8 11 14 11 21 C11 26 14 29 17 32 V36 H31 V32 C34 29 37 26 37 21 C37 14 32 8 24 8 Z" fill="#FFD43B" stroke="#9C6500" stroke-width="3" stroke-linejoin="round"/><line x1="18" y1="40" x2="30" y2="40" stroke="#9C6500" stroke-width="3.5" stroke-linecap="round"/><path d="M24 14 V18 M17 17 L20 20 M31 17 L28 20" stroke="#FFF9DB" stroke-width="2.5" stroke-linecap="round"/></svg>';
      case 'album':
        return '<svg viewBox="0 0 48 48"><rect x="10" y="7" width="28" height="34" rx="5" fill="#9B6EF3" stroke="#5A2EA6" stroke-width="3"/><line x1="16" y1="7" x2="16" y2="41" stroke="#5A2EA6" stroke-width="3"/><circle cx="27" cy="24" r="6" fill="#FFE066"/><circle cx="22" cy="17" r="2.2" fill="#FFE066"/><circle cx="27" cy="15" r="2.2" fill="#FFE066"/><circle cx="32" cy="17" r="2.2" fill="#FFE066"/></svg>';
      case 'builder':
        return '<svg viewBox="0 0 48 48"><rect x="8" y="8" width="14" height="14" rx="4" fill="#2ECC71" stroke="#187D42" stroke-width="2.5"/><rect x="26" y="8" width="14" height="14" rx="4" fill="#FFD43B" stroke="#B88200" stroke-width="2.5"/><rect x="8" y="26" width="14" height="14" rx="4" fill="#5CD1FF" stroke="#1982B8" stroke-width="2.5"/><path d="M27 33 H39 M33 27 V39" stroke="#187D42" stroke-width="4" stroke-linecap="round"/></svg>';
      case 'sound_on':
        return '<svg viewBox="0 0 48 48"><path d="M10 19 H18 L28 11 V37 L18 29 H10 Z" fill="#2E86DE" stroke="#1B5FA6" stroke-width="2.5" stroke-linejoin="round"/><path d="M34 18 Q39 24 34 30 M38 13 Q45 24 38 35" fill="none" stroke="#2E86DE" stroke-width="3.2" stroke-linecap="round"/></svg>';
      case 'sound_off':
        return '<svg viewBox="0 0 48 48"><path d="M10 19 H18 L28 11 V37 L18 29 H10 Z" fill="#A0AEC0" stroke="#718096" stroke-width="2.5" stroke-linejoin="round"/><path d="M33 18 L43 30 M43 18 L33 30" stroke="#E03131" stroke-width="3.5" stroke-linecap="round"/></svg>';
      case 'gear':
        return '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="8" fill="none" stroke="#7D6C5B" stroke-width="4.5"/><path d="M24 7 V13 M24 35 V41 M7 24 H13 M35 24 H41 M12 12 L16 16 M32 32 L36 36 M36 12 L32 16 M16 32 L12 36" stroke="#7D6C5B" stroke-width="4.5" stroke-linecap="round"/></svg>';
      case 'close':
        return '<svg viewBox="0 0 48 48"><path d="M14 14 L34 34 M34 14 L14 34" stroke="#B83B3B" stroke-width="5" stroke-linecap="round"/></svg>';
      case 'star':
        return '<svg viewBox="0 0 48 48"><path d="M24 4 L30 16 L43 18 L33 27 L36 41 L24 34 L12 41 L15 27 L5 18 L18 16 Z" fill="#FFD43B" stroke="#D98C00" stroke-width="2.6" stroke-linejoin="round"/></svg>';
      case 'smiling_star':
        return '<svg viewBox="0 0 64 64"><path d="M32 4 L40 21 L59 24 L45 37 L49 56 L32 47 L15 56 L19 37 L5 24 L24 21 Z" fill="#FFD43B" stroke="#D98C00" stroke-width="3" stroke-linejoin="round"/><circle cx="25" cy="31" r="2.8" fill="#5C3A00"/><circle cx="39" cy="31" r="2.8" fill="#5C3A00"/><path d="M26 37 Q32 43 38 37" fill="none" stroke="#5C3A00" stroke-width="2.8" stroke-linecap="round"/></svg>';
      case 'sparkle_flame':
        return '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#FFF3BF" stroke="#F59F00" stroke-width="3"/><path d="M32 10 C42 20 48 30 45 42 C43 50 37 54 32 54 C25 54 19 49 19 40 C19 33 22 27 26 22 C26 27 28 29 29 29 C28 22 29 15 32 10 Z" fill="#FF6B2B" stroke="#C93506" stroke-width="2.4"/><path d="M32 28 C36 33 38 39 37 44 C36 48 34 50 32 50 C29 50 27 48 27 44 C27 39 29 34 32 28 Z" fill="#FFE066"/><path d="M13 14 L15 19 L20 21 L15 23 L13 28 L11 23 L6 21 L11 19 Z" fill="#FFB703"/><path d="M51 12 L52.5 16 L56.5 17.5 L52.5 19 L51 23 L49.5 19 L45.5 17.5 L49.5 16 Z" fill="#FFB703"/></svg>';
      case 'streak':
        return '<svg viewBox="0 0 48 48"><path d="M24 5 C33 14 38 22 36 32 C34 39 29 43 24 43 C18 43 13 38 13 31 C13 24 16 19 19 15 C19 19 21 21 22 21 C21 15 21 10 24 5 Z" fill="#FF6B2B"/><path d="M24 21 C28 25 30 30 29 35 C28 38 26 40 24 40 C21 40 19 38 19 35 C19 31 21 26 24 21 Z" fill="#FFE066"/></svg>';
      case 'next':
        return '<svg viewBox="0 0 48 48"><path d="M10 24 H34 M24 12 L38 24 L24 36" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      case 'replay':
        return '<svg viewBox="0 0 48 48"><path d="M35 20 A12 12 0 1 0 36 28" fill="none" stroke="#8C5B00" stroke-width="4.5" stroke-linecap="round"/><path d="M36 10 V21 H25" fill="none" stroke="#8C5B00" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      case 'check':
        return '<svg viewBox="0 0 48 48"><path d="M10 25 L20 35 L39 14" fill="none" stroke="#218838" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      case 'waving_paw':
        return '<svg viewBox="0 0 48 48"><ellipse cx="24" cy="30" rx="10" ry="8" fill="#E69524"/><circle cx="13" cy="20" r="4" fill="#E69524"/><circle cx="20" cy="14" r="4" fill="#E69524"/><circle cx="28" cy="14" r="4" fill="#E69524"/><circle cx="35" cy="20" r="4" fill="#E69524"/><path d="M6 12 Q8 8 12 8 M42 12 Q40 8 36 8" fill="none" stroke="#E69524" stroke-width="2.5" stroke-linecap="round"/></svg>';
      case 'eraser':
        return '<svg viewBox="0 0 48 48"><rect x="10" y="10" width="28" height="28" rx="6" fill="#F5EAD0" stroke="#CBB68E" stroke-width="3" stroke-dasharray="4 3"/></svg>';
      case 'save':
        return '<svg viewBox="0 0 48 48"><path d="M10 10 H32 L38 16 V38 H10 Z" fill="#2ECC71" stroke="#187D42" stroke-width="3" stroke-linejoin="round"/><rect x="16" y="10" width="14" height="10" fill="#FFFFFF"/><rect x="16" y="26" width="16" height="12" rx="2" fill="#E8FAEF"/></svg>';
      case 'back':
        return '<svg viewBox="0 0 48 48"><path d="M36 24 H14 M24 12 L12 24 L24 36" fill="none" stroke="#5C4332" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      case 'sparkle':
        return '<svg viewBox="0 0 48 48"><path d="M24 4 L29 19 L44 24 L29 29 L24 44 L19 29 L4 24 L19 19 Z" fill="#FFD43B" stroke="#D98C00" stroke-width="2"/></svg>';
      case 'rainbow_mini':
        return '<svg viewBox="0 0 48 48"><path d="M8 34 A16 16 0 0 1 40 34" fill="none" stroke="#FF595E" stroke-width="4" stroke-linecap="round"/><path d="M13 34 A11 11 0 0 1 35 34" fill="none" stroke="#FFCA3A" stroke-width="4" stroke-linecap="round"/><path d="M18 34 A6 6 0 0 1 30 34" fill="none" stroke="#3B95F0" stroke-width="4" stroke-linecap="round"/></svg>';
      case 'grid_s':
        return '<svg viewBox="0 0 48 48"><rect x="9" y="13" width="13" height="10" rx="2" fill="#5C85B5"/><rect x="26" y="13" width="13" height="10" rx="2" fill="#5C85B5"/><rect x="9" y="26" width="13" height="10" rx="2" fill="#5C85B5"/><rect x="26" y="26" width="13" height="10" rx="2" fill="#5C85B5"/></svg>';
      case 'grid_m':
        return '<svg viewBox="0 0 48 48"><rect x="6" y="11" width="10" height="11" rx="2" fill="#5C85B5"/><rect x="19" y="11" width="10" height="11" rx="2" fill="#5C85B5"/><rect x="32" y="11" width="10" height="11" rx="2" fill="#5C85B5"/><rect x="6" y="26" width="10" height="11" rx="2" fill="#5C85B5"/><rect x="19" y="26" width="10" height="11" rx="2" fill="#5C85B5"/><rect x="32" y="26" width="10" height="11" rx="2" fill="#5C85B5"/></svg>';
      case 'grid_l':
        return '<svg viewBox="0 0 48 48"><rect x="6" y="8" width="9" height="8" rx="1.5" fill="#5C85B5"/><rect x="19" y="8" width="9" height="8" rx="1.5" fill="#5C85B5"/><rect x="32" y="8" width="9" height="8" rx="1.5" fill="#5C85B5"/><rect x="6" y="20" width="9" height="8" rx="1.5" fill="#5C85B5"/><rect x="19" y="20" width="9" height="8" rx="1.5" fill="#5C85B5"/><rect x="32" y="20" width="9" height="8" rx="1.5" fill="#5C85B5"/><rect x="6" y="32" width="9" height="8" rx="1.5" fill="#5C85B5"/><rect x="19" y="32" width="9" height="8" rx="1.5" fill="#5C85B5"/><rect x="32" y="32" width="9" height="8" rx="1.5" fill="#5C85B5"/></svg>';
      case 'tigey_head':
        return '<svg viewBox="0 0 64 64"><circle cx="17" cy="20" r="8" fill="#FF922B" stroke="#4A2511" stroke-width="2.5"/><circle cx="47" cy="20" r="8" fill="#FF922B" stroke="#4A2511" stroke-width="2.5"/><ellipse cx="32" cy="35" rx="21" ry="18" fill="#FF922B" stroke="#4A2511" stroke-width="2.8"/><path d="M26 18 L28 25 M32 17 L32 26 M38 18 L36 25" stroke="#4A2511" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="32" cy="42" rx="12" ry="8" fill="#FFF3DC"/><circle cx="24" cy="34" r="3.2" fill="#2B160C"/><circle cx="40" cy="34" r="3.2" fill="#2B160C"/><polygon points="29,39 35,39 32,42" fill="#4A2511"/><path d="M27 45 Q30 48 32 45 Q34 48 37 45" fill="none" stroke="#4A2511" stroke-width="2" stroke-linecap="round"/></svg>';
      case 'reduced_burst':
        return '' +
          '<svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M40 220 A120 120 0 0 1 280 220" fill="none" stroke="#FF595E" stroke-width="14" stroke-linecap="round" opacity="0.55"/>' +
            '<path d="M58 220 A102 102 0 0 1 262 220" fill="none" stroke="#FFCA3A" stroke-width="14" stroke-linecap="round" opacity="0.55"/>' +
            '<path d="M76 220 A84 84 0 0 1 244 220" fill="none" stroke="#52B788" stroke-width="14" stroke-linecap="round" opacity="0.55"/>' +
            '<path d="M94 220 A66 66 0 0 1 226 220" fill="none" stroke="#3B95F0" stroke-width="14" stroke-linecap="round" opacity="0.55"/>' +
            '<path d="M160 32 L166 50 L184 56 L166 62 L160 80 L154 62 L136 56 L154 50 Z" fill="#FFD43B"/>' +
            '<path d="M70 84 L74 96 L86 100 L74 104 L70 116 L66 104 L54 100 L66 96 Z" fill="#FF924C"/>' +
            '<path d="M250 84 L254 96 L266 100 L254 104 L250 116 L246 104 L234 100 L246 96 Z" fill="#9B5DE5"/>' +
            '<circle cx="112" cy="70" r="7" fill="#52B788"/>' +
            '<circle cx="208" cy="70" r="7" fill="#3B95F0"/>' +
          '</svg>';
      default:
        return '';
    }
  }

  root.TigeyArt = {
    getHeroSvg: getHeroSvg,
    getHeroPortraitSvg: getHeroPortraitSvg,
    getHeroActionIconSvg: getHeroActionIconSvg,
    getHeroActionFxSvg: getHeroActionFxSvg,
    getTigeySvg: getTigeySvg,
    getWallSvg: getWallSvg,
    getIceBlockSvg: getIceBlockSvg,
    getVinesSvg: getVinesSvg,
    getObstacleSvg: getObstacleSvg,
    getClearedResidueSvg: getClearedResidueSvg,
    getRainbowGoalSvg: getRainbowGoalSvg,
    getFlameBreathSvg: getFlameBreathSvg,
    getMeltFxSvg: getMeltFxSvg,
    getPuffSvg: getPuffSvg,
    getHintPawSvg: getHintPawSvg,
    getHintObstacleGlowSvg: getHintObstacleGlowSvg,
    getFriendSvg: getFriendSvg,
    getCommandIconSvg: getCommandIconSvg,
    getIconSvg: getIconSvg
  };
})(typeof window !== 'undefined' ? window : this);
