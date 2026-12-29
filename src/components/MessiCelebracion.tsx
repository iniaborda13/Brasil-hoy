import {
  FaceExpression,
  RainPuddles,
  RainUmbrella,
  WeatherBackdrop,
  type CharacterMood,
} from './characterShared';

interface MessiCelebracionProps {
  mood?: CharacterMood;
  facing?: 'left' | 'right';
  className?: string;
  title?: string;
}

/**
 * Iconic golden World Cup trophy (Copa del Mundo), rendered around base center (0, 0)
 * rising up to approximately y = -36.
 */
function WorldCupTrophy({
  x,
  y,
  rotate = 0,
  scale = 1,
  sparkle = false,
}: {
  x: number;
  y: number;
  rotate?: number;
  scale?: number;
  sparkle?: boolean;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
      aria-hidden="true"
    >
      {/* Plinth base + signature double green malachite bands */}
      <path
        d="M-8.5 0 L8.5 0 L7.6 -4 L-7.6 -4 Z"
        fill="#EAB308"
        stroke="#2B1E16"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="-7.4" y="-6.2" width="14.8" height="2.4" fill="#15803D" stroke="#2B1E16" strokeWidth="1" />
      <rect x="-7" y="-8.8" width="14" height="2.6" fill="#FACC15" stroke="#2B1E16" strokeWidth="1" />
      <rect x="-6.6" y="-11.1" width="13.2" height="2.3" fill="#15803D" stroke="#2B1E16" strokeWidth="1" />
      {/* Sculpted curved gold stem rising toward the globe */}
      <path
        d="M-6 -11 C-4.2 -17, -6.4 -21.5, -8.5 -25 C-6 -27, -2 -26, 0 -24 C2 -26, 6 -27, 8.5 -25 C6.4 -21.5, 4.2 -17, 6 -11 Z"
        fill="#FACC15"
        stroke="#2B1E16"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M-2.2 -12.5 C-1.5 -17, -2.5 -20.5, -3.5 -22.5 M2.2 -12.5 C1.5 -17, 2.5 -20.5, 3.5 -22.5"
        stroke="#B45309"
        strokeWidth="1.1"
        strokeLinecap="round"
        fill="none"
      />
      {/* Golden globe on top */}
      <circle cx="0" cy="-29.5" r="7.5" fill="#FDE047" stroke="#2B1E16" strokeWidth="1.6" />
      <path
        d="M-5 -31 C-2 -34, 3 -33, 5 -29 C2 -26, -3 -26.5, -5 -31 Z"
        fill="#EAB308"
        opacity="0.7"
      />
      <circle cx="-2.6" cy="-32.2" r="2" fill="#FEF9C3" opacity="0.9" />
      {sparkle && (
        <g className="copa-sparkle">
          <path
            d="M11 -35 L12.3 -31.2 L16 -30 L12.3 -28.8 L11 -25 L9.7 -28.8 L6 -30 L9.7 -31.2 Z"
            fill="#FEF08A"
            stroke="#A16207"
            strokeWidth="0.6"
          />
          <path
            d="M-11 -25 L-10.1 -22.6 L-7.8 -21.8 L-10.1 -21 L-11 -18.5 L-11.9 -21 L-14.2 -21.8 L-11.9 -22.6 Z"
            fill="#FEF9C3"
          />
        </g>
      )}
    </g>
  );
}

function MessiHead({ mood }: { mood: CharacterMood }) {
  return (
    <g className="cabeza-grupo">
      {/* Neck */}
      <path d="M64 48 L63 57 Q70 61 76 57 L75 49 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2" />
      {/* Ear (no earring) */}
      <ellipse cx="59.5" cy="37.5" rx="3.1" ry="4.7" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2" />
      {/* Head shape */}
      <path
        d="M60 24 C60 15, 83 16, 84 28 C85 40, 81 51, 71 51 C63 51, 60 44, 60 35 Z"
        fill="#E6B89C"
        stroke="#2B1E16"
        strokeWidth="2.2"
      />
      {/* Signature Messi neat trimmed beard & jaw contour */}
      <path
        d="M60 36 C60.5 46, 65 51.5, 72 51.5 C79 51.5, 83.2 47, 83.5 40.5 C81 44.5, 77 46.8, 72 46.5 C67 46.2, 63.5 43.2, 62.5 36.5 Z"
        fill="#6B472E"
        stroke="#2B1E16"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Soft sideburn blend */}
      <path d="M60.5 31 L63.5 31.5 L63.2 38 L60.2 37.5 Z" fill="#6B472E" />
      {/* Classic Messi neatly swept short chestnut-brown hair */}
      <path
        d="M58.5 31 C56 23, 59 15, 67 13 C74 11, 82 14, 85 20 C87 23, 86.5 27, 84 27.5 C82 22.5, 77 20.5, 71 21 C66 21.5, 62.5 24, 61.5 31 Z"
        fill="#4A3121"
        stroke="#2B1E16"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Subtle hair sheen lines */}
      <path
        d="M66 16.5 Q72 14 78 16.5 M63 20 Q68 18 73 18.8"
        stroke="#7C563D"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <FaceExpression mood={mood} />
    </g>
  );
}

function ArgentinaJersey({ facingLeft, hunched = false }: { facingLeft: boolean; hunched?: boolean }) {
  const numberTransform = facingLeft ? 'translate(136 0) scale(-1 1)' : undefined;
  const clipId = hunched ? 'messi-jersey-hunched' : 'messi-jersey-regular';
  const torsoPath = hunched
    ? 'M46 58 Q68 63 92 61 L88 100 Q68 103 49 100 Z'
    : 'M48 56 Q68 61 90 60 L87 100 Q68 103 49 100 Z';

  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <path d={torsoPath} />
        </clipPath>
      </defs>
      {/* White base jersey */}
      <path d={torsoPath} fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Vertical Albiceleste celeste stripes clipped cleanly inside jersey */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="46" y="54" width="9" height="52" fill="#74ACDF" />
        <rect x="63.5" y="54" width="9.5" height="52" fill="#74ACDF" />
        <rect x="81" y="54" width="12" height="52" fill="#74ACDF" />
      </g>
      {/* Crisp outline on top of stripes */}
      <path d={torsoPath} fill="none" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Crew neck collar (white & dark navy trim) */}
      <path
        d="M60 55 Q70 65 80 57 L77 54 Q70 61 63 54 Z"
        fill="#0F172A"
        stroke="#2B1E16"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* World Champions gold patch center */}
      <ellipse cx="68.3" cy="67" rx="3.2" ry="4" fill="#FACC15" stroke="#A16207" strokeWidth="0.8" />
      {/* AFA-inspired shield + 3 golden championship stars */}
      <g transform="translate(80 68)">
        <circle cx="-3" cy="-5.2" r="0.95" fill="#FACC15" />
        <circle cx="0" cy="-6.2" r="1.05" fill="#FACC15" />
        <circle cx="3" cy="-5.2" r="0.95" fill="#FACC15" />
        <path
          d="M-3 -3 H3 V2.2 C3 4.3 0 5.6 0 5.6 C0 5.6 -3 4.3 -3 2.2 Z"
          fill="#74ACDF"
          stroke="#0F172A"
          strokeWidth="0.9"
        />
        <line x1="0" y1="-3" x2="0" y2="5" stroke="#FFFFFF" strokeWidth="1.5" />
      </g>
      {/* Crisp readable dark navy #10 with white halo stroke over stripes */}
      <text
        x="68"
        y="90"
        transform={numberTransform}
        fontFamily="Impact, 'Arial Black', sans-serif"
        fontSize="18.5"
        fill="#0F172A"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        paintOrder="stroke"
        strokeLinejoin="round"
        textAnchor="middle"
        letterSpacing="0.5"
      >
        10
      </text>
    </>
  );
}

function ArgentinaStandingLegs({ wide = false }: { wide?: boolean }) {
  if (wide) {
    return (
      <g className="piernas-firmes">
        <g id="messi-pierna-izq-firme">
          <path d="M49 114 L46 143 L59 143 L62 114 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M46 141 L45 170 L58 170 L59 141 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="46" y1="146" x2="59" y2="146" stroke="#74ACDF" strokeWidth="2.6" />
          <line x1="46" y1="150.5" x2="58.5" y2="150.5" stroke="#74ACDF" strokeWidth="1.6" />
          <path d="M44 169 C42 173, 41 179, 45 181 L64 181 C67 181, 67 176, 62 174 L58 169 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M48 175 L61 177" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="46" y1="181" x2="46" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="53" y1="181" x2="53" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="61" y1="181" x2="61" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
        <g id="messi-pierna-der-firme">
          <path d="M74 114 L78 143 L91 143 L87 114 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M78 141 L79 170 L92 170 L91 141 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="78" y1="146" x2="91" y2="146" stroke="#74ACDF" strokeWidth="2.6" />
          <line x1="78.5" y1="150.5" x2="91" y2="150.5" stroke="#74ACDF" strokeWidth="1.6" />
          <path d="M78 169 C76 173, 76 179, 80 181 L99 181 C102 181, 102 176, 97 174 L92 169 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M82 175 L95 177" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="80" y1="181" x2="80" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="87" y1="181" x2="87" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="95" y1="181" x2="95" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>
    );
  }

  return (
    <g className="piernas-firmes">
      <g id="messi-pierna-izq-parado">
        <path d="M51 114 L51 143 L64 143 L64 114 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M51 141 L51 170 L63 170 L64 141 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="51" y1="146" x2="64" y2="146" stroke="#74ACDF" strokeWidth="2.6" />
        <line x1="51" y1="150.5" x2="63.5" y2="150.5" stroke="#74ACDF" strokeWidth="1.6" />
        <path d="M50 169 C48 173, 47 179, 51 181 L69 181 C72 181, 72 176, 67 174 L63 169 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M54 175 L66 177" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        <line x1="52" y1="181" x2="52" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="59" y1="181" x2="59" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="66" y1="181" x2="66" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <g id="messi-pierna-der-parado">
        <path d="M73 114 L73 143 L86 143 L86 114 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M73 141 L73 170 L85 170 L86 141 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="73" y1="146" x2="86" y2="146" stroke="#74ACDF" strokeWidth="2.6" />
        <line x1="73" y1="150.5" x2="85.5" y2="150.5" stroke="#74ACDF" strokeWidth="1.6" />
        <path d="M72 169 C70 173, 69 179, 73 181 L92 181 C95 181, 95 176, 90 174 L85 169 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M76 175 L88 177" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        <line x1="74" y1="181" x2="74" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="81" y1="181" x2="81" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="89" y1="181" x2="89" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </g>
  );
}

function ArgentinaShorts({ dance = false, wide = false }: { dance?: boolean; wide?: boolean }) {
  const path = dance
    ? 'M49 99 L87 98 L96 118 L79 124 L71 113 L66 122 L48 120 Z'
    : wide
      ? 'M46 99 L90 99 L95 120 L74 121 L69 111 L64 121 L43 120 Z'
      : 'M49 99 L87 99 L91 120 L73 121 L69 111 L64 121 L46 120 Z';
  return (
    <g>
      <path d={path} fill="#111827" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Subtle celeste side trim stripes */}
      <line x1={wide ? 49 : 51} y1="101" x2={wide ? 46 : 49} y2="119" stroke="#74ACDF" strokeWidth="2" strokeLinecap="round" />
      <line x1={wide ? 87 : 85} y1="101" x2={wide ? 92 : 89} y2="118" stroke="#74ACDF" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function MessiDanceBody({ mood, facingLeft }: { mood: CharacterMood; facingLeft: boolean }) {
  return (
    <>
      <g className="pierna-baile-izq">
        <path d="M51 112 L51 143 L64 143 L65 112 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <g className="pantorrilla-baile-izq">
          <path d="M51 140 L51 170 L64 170 L64 140 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="51" y1="145" x2="64" y2="145" stroke="#74ACDF" strokeWidth="2.6" />
          <line x1="51" y1="149.5" x2="64" y2="149.5" stroke="#74ACDF" strokeWidth="1.6" />
          <path d="M50 169 C48 173, 47 179, 51 181 L70 181 C73 181, 73 176, 68 174 L63 169 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M54 175 L67 177" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="52" y1="181" x2="52" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="59" y1="181" x2="59" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="67" y1="181" x2="67" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>

      <g className="pierna-levantada">
        <path d="M70 107 L92 128 L83 139 L65 117 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <g className="pantorrilla-levantada">
          <path d="M84 127 L77 156 L89 160 L96 131 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="83" y1="133" x2="94" y2="136" stroke="#74ACDF" strokeWidth="2.6" />
          <line x1="82" y1="137.5" x2="93" y2="140.5" stroke="#74ACDF" strokeWidth="1.6" />
          <path d="M76 155 L73 164 C72 167, 75 169, 79 170 L95 174 C98 175, 100 171, 96 167 L88 158 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M79 164 L92 169" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
          <line x1="76" y1="169" x2="75" y2="172" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="84" y1="171" x2="83" y2="174" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="92" y1="173" x2="91" y2="176" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>

      <g className="torso-grupo">
        <ArgentinaShorts dance />

        {/* Back arm (pumping lively!) */}
        <g className="brazo-sup-izq">
          <path d="M49 58 L27 59 Q22 63 27 67 L49 68 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M51 56 L36 57 L36 69 L51 70 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="36" y1="57" x2="36" y2="69" stroke="#74ACDF" strokeWidth="3.2" />
          <g className="antebrazo-izq">
            <path d="M23 64 L22 39 L30 39 L31 64 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="27" cy="63" r="4" fill="#E6B89C" />
            <circle cx="26" cy="37" r="5" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.1" />
          </g>
        </g>

        {/* Front arm hoisting the sparkling World Cup Trophy! */}
        <g className="brazo-sup-der">
          <path d="M88 58 L110 59 Q115 63 110 67 L88 68 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M86 56 L101 57 L101 69 L86 70 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="101" y1="57" x2="101" y2="69" stroke="#74ACDF" strokeWidth="3.2" />
          <g className="antebrazo-der">
            <path d="M106 64 L107 39 L115 39 L114 64 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="110" cy="63" r="4" fill="#E6B89C" />
            {/* World Cup held in hand with golden sparkle! */}
            <WorldCupTrophy x={112} y={35} rotate={6} scale={1.08} sparkle />
            <circle cx="111" cy="37" r="5" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.1" />
          </g>
        </g>

        <ArgentinaJersey facingLeft={facingLeft} />
        <MessiHead mood={mood} />
      </g>
    </>
  );
}

function MessiPartlyBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <ArgentinaStandingLegs />
      <g className="torso-grupo">
        <ArgentinaShorts />

        {/* Back arm holding the World Cup proudly against hip */}
        <g className="brazo-cadera">
          <path d="M51 57 L38 66 L44 75 L54 67 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="38" y1="66" x2="44" y2="75" stroke="#74ACDF" strokeWidth="3.2" />
          <path
            d="M48 61 L31 78 Q28 84 33 88 L45 92 L49 85 L39 81 L50 69 Z"
            fill="#E6B89C"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <WorldCupTrophy x={37} y={96} rotate={-10} scale={0.96} sparkle />
          <circle cx="43" cy="90" r="4.6" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2" />
        </g>

        {/* Front arm waving cheerfully */}
        <g className="brazo-saludo">
          <path d="M88 59 L109 62 Q113 66 109 70 L87 69 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M86 56 L100 59 L99 70 L85 69 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="100" y1="59" x2="99" y2="70" stroke="#74ACDF" strokeWidth="3.2" />
          <g className="antebrazo-saludo">
            <path d="M105 66 L108 42 L116 43 L113 67 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="109" cy="65.5" r="3.9" fill="#E6B89C" />
            <ellipse cx="112" cy="40" rx="5.2" ry="5.6" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2" />
          </g>
        </g>

        <ArgentinaJersey facingLeft={facingLeft} />
        <MessiHead mood="partly" />
      </g>
    </>
  );
}

function MessiNightBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <ArgentinaStandingLegs />
      <g className="torso-grupo">
        <ArgentinaShorts />

        <path d="M51 58 L38 71 L46 78 L55 68 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="38" y1="71" x2="46" y2="78" stroke="#74ACDF" strokeWidth="3.2" />
        <path d="M86 58 L99 71 L91 78 L82 68 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="99" y1="71" x2="91" y2="78" stroke="#74ACDF" strokeWidth="3.2" />

        <ArgentinaJersey facingLeft={facingLeft} />

        {/* Hugging the World Cup warmly at waist/side under the moonlight */}
        <WorldCupTrophy x={91} y={102} rotate={12} scale={0.95} sparkle />

        <g className="brazos-cruzados">
          <path
            d="M40 75 L46 99 Q53 103 82 100 L83 92 Q61 94 50 90 L46 73 Z"
            fill="#E6B89C"
            stroke="#2B1E16"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M97 75 L91 100 Q84 104 58 100 L59 92 Q79 95 87 90 L91 73 Z"
            fill="#E6B89C"
            stroke="#2B1E16"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </g>

        <MessiHead mood="night" />
      </g>
    </>
  );
}

function MessiCloudyBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <ArgentinaStandingLegs />
      <g className="torso-grupo">
        <ArgentinaShorts />

        <g className="brazo-reposo-izq">
          <path d="M48 62 L40 103 L49 104 L54 66 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="44" cy="106" r="4.8" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.1" />
          <path d="M51 57 L41 72 L50 76 L56 62 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="41" y1="72" x2="50" y2="76" stroke="#74ACDF" strokeWidth="3.2" />
        </g>

        {/* Front arm holding World Cup relaxed low at his side */}
        <g className="brazo-reposo-der">
          <path d="M89 62 L97 103 L88 104 L83 66 Z" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <WorldCupTrophy x={99} y={114} rotate={14} scale={0.94} />
          <circle cx="93" cy="106" r="4.8" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.1" />
          <path d="M86 57 L96 72 L87 76 L81 62 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="96" y1="72" x2="87" y2="76" stroke="#74ACDF" strokeWidth="3.2" />
        </g>

        <ArgentinaJersey facingLeft={facingLeft} hunched />
        <MessiHead mood="cloudy" />
      </g>
    </>
  );
}

function MessiRainBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <RainPuddles />
      <ArgentinaStandingLegs />
      <g className="torso-grupo">
        <RainUmbrella stripeColor="#FFFFFF" />
        <ArgentinaShorts />

        <path d="M51 59 L40 73 L48 79 L56 68 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="40" y1="73" x2="48" y2="79" stroke="#74ACDF" strokeWidth="3.2" />

        <path
          d="M86 64 L103 77 L109 70 L91 58 Z"
          fill="#E6B89C"
          stroke="#2B1E16"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M85 57 L98 65 L93 74 L82 67 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="98" y1="65" x2="93" y2="74" stroke="#74ACDF" strokeWidth="3.2" />

        <ArgentinaJersey facingLeft={facingLeft} hunched />

        {/* World Cup kept dry tucked under back arm! */}
        <WorldCupTrophy x={44} y={99} rotate={-14} scale={0.92} />
        <path
          d="M43 75 L48 93 Q55 97 72 95 L71 87 Q58 88 51 84 L48 73 Z"
          fill="#E6B89C"
          stroke="#2B1E16"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        <circle cx="104" cy="70" r="5.3" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2.1" />

        <MessiHead mood="rain" />
      </g>
    </>
  );
}

function MessiStormBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <RainPuddles wide />
      <ArgentinaStandingLegs wide />
      <g className="torso-grupo">
        <ArgentinaShorts wide />

        <ArgentinaJersey facingLeft={facingLeft} hunched />
        <MessiHead mood="storm" />

        {/* Back arm shields head from lightning & wind */}
        <g className="brazo-cubrir-izq">
          <path d="M51 59 L35 56 L36 68 L51 69 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="35" y1="56" x2="36" y2="68" stroke="#74ACDF" strokeWidth="3.2" />
          <path
            d="M36 66 L29 53 Q27 46 34 41 L55 24 L61 30 L42 46 L43 63 Z"
            fill="#E6B89C"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="58" cy="26" r="4.8" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2" />
        </g>

        {/* Front arm tightly cradling the World Cup safe against chest */}
        <g className="brazo-cubrir-der">
          <path d="M86 59 L102 58 L101 70 L86 70 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="102" y1="58" x2="101" y2="70" stroke="#74ACDF" strokeWidth="3.2" />
          <WorldCupTrophy x={95} y={96} rotate={10} scale={0.9} />
          <path
            d="M101 66 L105 83 Q104 92 92 96 L84 95 L86 88 L96 84 L94 67 Z"
            fill="#E6B89C"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="88" cy="91" r="4.7" fill="#E6B89C" stroke="#2B1E16" strokeWidth="2" />
        </g>
      </g>
    </>
  );
}

export function MessiCelebracion({
  mood = 'celebration',
  facing = 'left',
  className = '',
  title = 'Celebración de Messi con la Copa del Mundo',
}: MessiCelebracionProps) {
  const isWeatherMood = mood !== 'celebration';
  const isDancing = mood === 'celebration' || mood === 'sunny';
  const facingLeft = facing === 'left';
  const viewBox = isWeatherMood ? '-16 -34 174 232' : '-14 -26 168 224';
  const moodClass = isWeatherMood ? `neymar-weather neymar-mood-${mood}` : 'neymar-dance';
  const shadowRx = mood === 'storm' ? 38 : isDancing ? 28 : 30;

  return (
    <div
      className={`neymar-celebracion ${moodClass} shrink-0 ${className}`.trim()}
      role="img"
      aria-label={title}
    >
      <svg viewBox={viewBox} width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <WeatherBackdrop mood={mood} />
        <g transform={facingLeft ? 'translate(140 0) scale(-1 1)' : undefined}>
          <ellipse className="sombra-suelo" cx="69" cy="186" rx={shadowRx} ry="5" fill="#000000" />
          {isDancing && <MessiDanceBody mood={mood} facingLeft={facingLeft} />}
          {mood === 'partly' && <MessiPartlyBody facingLeft={facingLeft} />}
          {mood === 'night' && <MessiNightBody facingLeft={facingLeft} />}
          {mood === 'cloudy' && <MessiCloudyBody facingLeft={facingLeft} />}
          {mood === 'rain' && <MessiRainBody facingLeft={facingLeft} />}
          {mood === 'storm' && <MessiStormBody facingLeft={facingLeft} />}
        </g>
      </svg>
    </div>
  );
}
