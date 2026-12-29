import type { WeatherMood } from '../utils/weatherTips';

export type CharacterMood = 'celebration' | WeatherMood;

export function WeatherBackdrop({ mood }: { mood: CharacterMood }) {
  if (mood === 'sunny') {
    return (
      <g aria-hidden="true">
        <g className="neymar-sun-rays" stroke="#FDE047" strokeWidth="3" strokeLinecap="round">
          <line x1="122" y1="-24" x2="122" y2="-17" />
          <line x1="122" y1="13" x2="122" y2="20" />
          <line x1="100" y1="-2" x2="107" y2="-2" />
          <line x1="137" y1="-2" x2="144" y2="-2" />
          <line x1="106" y1="-18" x2="111" y2="-13" />
          <line x1="133" y1="9" x2="138" y2="14" />
          <line x1="138" y1="-18" x2="133" y2="-13" />
          <line x1="111" y1="9" x2="106" y2="14" />
        </g>
        <circle cx="122" cy="-2" r="11" fill="#FBBF24" stroke="#2B1E16" strokeWidth="1.8" />
      </g>
    );
  }

  if (mood === 'night') {
    return (
      <g aria-hidden="true">
        <path
          d="M126 -14 A11.5 11.5 0 1 0 132 7 A8.8 8.8 0 1 1 126 -14 Z"
          fill="#FDE68A"
          stroke="#2B1E16"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <g className="neymar-star-twinkle">
          <path
            d="M24 -12 L25.8 -6.5 L30.8 -4.8 L25.8 -3 L24 2.5 L22.2 -3 L17.2 -4.8 L22.2 -6.5 Z"
            fill="#FEF08A"
          />
        </g>
        <g className="neymar-star-twinkle-delay">
          <path
            d="M98 -18 L99.4 -14 L103 -12.6 L99.4 -11.2 L98 -7.2 L96.6 -11.2 L93 -12.6 L96.6 -14 Z"
            fill="#FDE68A"
          />
          <circle cx="44" cy="-19" r="2.1" fill="#FEF9C3" />
        </g>
      </g>
    );
  }

  if (mood === 'partly') {
    return (
      <g className="neymar-cloud-drift" aria-hidden="true">
        <circle cx="126" cy="-10" r="10" fill="#FBBF24" stroke="#2B1E16" strokeWidth="1.7" />
        <path
          d="M92 8 H129 C136 8 140 3 139 -2 C138 -7 132 -9 128 -8 C126 -15 118 -18 112 -14 C108 -18 99 -15 98 -8 C91 -8 86 -2 87 3 C87 6 89 8 92 8 Z"
          fill="#FFFFFF"
          stroke="#2B1E16"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (mood === 'cloudy') {
    return (
      <g className="neymar-cloud-drift" aria-hidden="true">
        <path
          d="M34 3 H106 C114 3 119 -2 117 -9 C116 -15 110 -18 104 -16 C100 -24 89 -28 79 -22 C73 -27 59 -25 54 -15 C44 -15 35 -9 35 -2 C35 1 37 3 34 3 Z"
          fill="#CBD5E1"
          stroke="#2B1E16"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M46 -1 H102" stroke="#94A3B8" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    );
  }

  if (mood === 'rain') {
    return (
      <g aria-hidden="true">
        <g stroke="#7DD3FC" strokeWidth="2.6" strokeLinecap="round">
          <line className="neymar-raindrop" x1="12" y1="6" x2="8" y2="17" />
          <line className="neymar-raindrop-b" x1="22" y1="38" x2="18" y2="49" />
          <line className="neymar-raindrop-c" x1="8" y1="78" x2="4" y2="89" />
          <line className="neymar-raindrop" x1="130" y1="10" x2="126" y2="21" />
          <line className="neymar-raindrop-b" x1="139" y1="46" x2="135" y2="57" />
          <line className="neymar-raindrop-c" x1="127" y1="88" x2="123" y2="99" />
          <line className="neymar-raindrop-b" x1="18" y1="112" x2="14" y2="123" />
          <line className="neymar-raindrop" x1="132" y1="120" x2="128" y2="131" />
        </g>
      </g>
    );
  }

  if (mood === 'storm') {
    return (
      <g aria-hidden="true">
        <path
          d="M24 2 H116 C126 2 131 -5 129 -12 C127 -20 119 -23 112 -21 C107 -30 93 -33 82 -26 C75 -32 58 -30 52 -19 C40 -19 28 -12 27 -4 C27 0 29 2 24 2 Z"
          fill="#475569"
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          className="neymar-bolt"
          points="108,-1 97,18 106,18 99,38 120,14 110,14 118,-1"
          fill="#FDE047"
          stroke="#1C1917"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <g stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.85">
          <path className="neymar-wind-streak" d="M138 66 Q120 62 104 68" />
          <path className="neymar-wind-streak-b" d="M142 96 Q122 92 108 98" />
          <path className="neymar-wind-streak" d="M36 56 Q16 52 2 58" />
        </g>
        <g stroke="#93C5FD" strokeWidth="2.8" strokeLinecap="round">
          <line className="neymar-raindrop-storm" x1="16" y1="8" x2="7" y2="22" />
          <line className="neymar-raindrop-storm-b" x1="26" y1="42" x2="17" y2="56" />
          <line className="neymar-raindrop-storm-c" x1="12" y1="84" x2="3" y2="98" />
          <line className="neymar-raindrop-storm" x1="132" y1="18" x2="123" y2="32" />
          <line className="neymar-raindrop-storm-b" x1="142" y1="54" x2="133" y2="68" />
          <line className="neymar-raindrop-storm-c" x1="130" y1="98" x2="121" y2="112" />
        </g>
      </g>
    );
  }

  return null;
}

export function RainPuddles({ wide = false }: { wide?: boolean }) {
  return (
    <g aria-hidden="true">
      <ellipse cx="69" cy="186" rx={wide ? 42 : 34} ry="6.5" fill="#7DD3FC" fillOpacity="0.32" />
      <ellipse
        className="neymar-puddle-ripple"
        cx="38"
        cy="185"
        rx="8"
        ry="2.5"
        fill="none"
        stroke="#BAE6FD"
        strokeWidth="1.5"
      />
      <ellipse
        className="neymar-puddle-ripple-delay"
        cx="102"
        cy="186"
        rx="9"
        ry="2.6"
        fill="none"
        stroke="#BAE6FD"
        strokeWidth="1.5"
      />
    </g>
  );
}

export function RainUmbrella({ stripeColor = '#FFDF00' }: { stripeColor?: string }) {
  return (
    <g className="neymar-umbrella-sway" aria-hidden="true">
      <line x1="78" y1="-4" x2="104" y2="71" stroke="#2B1E16" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M104 71 Q107 77 100 77" fill="none" stroke="#2B1E16" strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M14 5 C20 -25, 118 -27, 132 -3 Q112 -11 94 -2 Q72 -12 50 0 Q30 -8 14 5 Z"
        fill="#38BDF8"
        stroke="#2B1E16"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M50 0 C54 -17, 68 -23, 75 -23 C81 -22, 92 -14, 94 -2 Q72 -12 50 0 Z"
        fill={stripeColor}
        stroke="#2B1E16"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <line x1="75" y1="-23" x2="74" y2="-28" stroke="#2B1E16" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

export function FaceExpression({ mood }: { mood: CharacterMood }) {
  if (mood === 'sunny') {
    return (
      <>
        <rect x="65" y="28" width="11" height="7.5" rx="2.5" fill="#1C1917" stroke="#2B1E16" strokeWidth="1.2" />
        <rect x="78" y="28.5" width="9" height="7" rx="2.5" fill="#1C1917" stroke="#2B1E16" strokeWidth="1.2" />
        <line x1="76" y1="31" x2="78" y2="31.3" stroke="#1C1917" strokeWidth="1.8" />
        <line x1="60" y1="31" x2="65" y2="31" stroke="#1C1917" strokeWidth="1.6" />
        <line x1="67.5" y1="30" x2="70" y2="33.5" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.6" strokeLinecap="round" />
        <line x1="80" y1="30.5" x2="82" y2="33.5" stroke="#FFFFFF" strokeWidth="1.1" strokeOpacity="0.6" strokeLinecap="round" />
        <path d="M76 34.5 L77 39 L74 40" stroke="#2B1E16" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M64 43 C64 49, 75 51, 80 46 C81 44, 80 41, 77 41 Q73 40 69 41 C66 41, 64 42, 64 43 Z" fill="none" stroke="#2B1E16" strokeWidth="2" />
        <path d="M68 42 Q74 43 79 42 C79 47.5, 71 48.5, 68 42 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="1.5" />
        <path d="M70 45 Q74 46.8 77 44.5" stroke="#C85A53" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </>
    );
  }

  if (mood === 'night') {
    return (
      <>
        <path d="M68 29 Q71 28 74 29.5" stroke="#2B1E16" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <path d="M78 30 Q80.5 29 83 30.5" stroke="#2B1E16" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <path d="M68.5 33 Q71.5 34.8 74 33" stroke="#2B1E16" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M78 34 Q80.5 35.5 82.8 34" stroke="#2B1E16" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M76 34 L77 39 L74 40" stroke="#2B1E16" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M64 43 C64 49, 75 51, 80 46 C81 44, 80 41, 77 41 Q73 40 69 41 C66 41, 64 42, 64 43 Z" fill="none" stroke="#2B1E16" strokeWidth="1.8" />
        <path d="M69 43.5 Q74 46.2 78.5 43.2" stroke="#2B1E16" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </>
    );
  }

  if (mood === 'partly') {
    return (
      <>
        <path d="M68 29 Q71 27.5 74 29" stroke="#2B1E16" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <path d="M78 30 Q81 28.5 83 30" stroke="#2B1E16" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <circle cx="71.2" cy="33" r="1.7" fill="#2B1E16" />
        <circle cx="80.3" cy="33.8" r="1.7" fill="#2B1E16" />
        <circle cx="71.8" cy="32.4" r="0.6" fill="#FFFFFF" />
        <circle cx="80.9" cy="33.2" r="0.6" fill="#FFFFFF" />
        <path d="M76 34 L77 39 L74 40" stroke="#2B1E16" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M64 43 C64 49, 75 51, 80 46 C81 44, 80 41, 77 41 Q73 40 69 41 C66 41, 64 42, 64 43 Z" fill="none" stroke="#2B1E16" strokeWidth="1.8" />
        <path d="M68.5 43 Q74 46.8 78.5 42.8" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="1.5" strokeLinecap="round" />
      </>
    );
  }

  if (mood === 'cloudy') {
    return (
      <>
        <line x1="67.5" y1="29.5" x2="74" y2="30" stroke="#2B1E16" strokeWidth="1.9" strokeLinecap="round" />
        <line x1="78" y1="30.5" x2="83.5" y2="30" stroke="#2B1E16" strokeWidth="1.9" strokeLinecap="round" />
        <ellipse cx="71.2" cy="33.2" rx="1.8" ry="1.3" fill="#2B1E16" />
        <ellipse cx="80.3" cy="33.8" rx="1.8" ry="1.3" fill="#2B1E16" />
        <path d="M76 34 L77 39 L74 40" stroke="#2B1E16" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M64 43 C64 49, 75 51, 80 46 C81 44, 80 41, 77 41 Q73 40 69 41 C66 41, 64 42, 64 43 Z" fill="none" stroke="#2B1E16" strokeWidth="1.7" />
        <line x1="69" y1="44.2" x2="78" y2="43.5" stroke="#2B1E16" strokeWidth="2" strokeLinecap="round" />
      </>
    );
  }

  if (mood === 'rain') {
    return (
      <>
        <line x1="67.5" y1="30.5" x2="73.5" y2="28.2" stroke="#2B1E16" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="78" y1="28.5" x2="83.5" y2="31" stroke="#2B1E16" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="71.2" cy="33.2" r="1.6" fill="#2B1E16" />
        <circle cx="80.3" cy="33.8" r="1.6" fill="#2B1E16" />
        <path d="M76 34 L77 39 L74 40" stroke="#2B1E16" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M64 43 C64 49, 75 51, 80 46 C81 44, 80 41, 77 41 Q73 40 69 41 C66 41, 64 42, 64 43 Z" fill="none" stroke="#2B1E16" strokeWidth="1.7" />
        <path d="M69 45.8 Q73.8 42.2 78.2 45.5" stroke="#2B1E16" strokeWidth="1.9" fill="none" strokeLinecap="round" />
      </>
    );
  }

  if (mood === 'storm') {
    return (
      <>
        <path d="M67.5 27 Q70.5 24.5 74 26.8" stroke="#2B1E16" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <path d="M78 27 Q81 25 83.8 27.5" stroke="#2B1E16" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <circle cx="71" cy="32.8" r="3" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="1.4" />
        <circle cx="71.2" cy="32.8" r="1.2" fill="#2B1E16" />
        <circle cx="80.3" cy="33.2" r="2.8" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="1.4" />
        <circle cx="80.5" cy="33.2" r="1.1" fill="#2B1E16" />
        <path d="M76 34.5 L77 39 L74 40" stroke="#2B1E16" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="74" cy="44.8" rx="4.2" ry="3.4" fill="#7F1D1D" stroke="#2B1E16" strokeWidth="1.6" />
      </>
    );
  }

  return (
    <>
      <path d="M68 29 Q71 27 74 29" stroke="#2B1E16" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M78 30 Q81 28 83 30" stroke="#2B1E16" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M69 33 Q71.5 31 74 33" stroke="#2B1E16" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M78 34 Q80.5 32 82.5 34" stroke="#2B1E16" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M76 34 L77 39 L74 40" stroke="#2B1E16" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M64 43 C64 49, 75 51, 80 46 C81 44, 80 41, 77 41 Q73 40 69 41 C66 41, 64 42, 64 43 Z" fill="none" stroke="#2B1E16" strokeWidth="2" />
      <path d="M68 42 Q74 43 79 42 C79 47, 71 48, 68 42 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="1.5" />
      <path d="M70 45 Q74 46.5 77 44.5" stroke="#C85A53" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  );
}
