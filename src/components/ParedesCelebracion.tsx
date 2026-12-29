import {
  FaceExpression,
  RainPuddles,
  RainUmbrella,
  WeatherBackdrop,
  type CharacterMood,
} from './characterShared';

interface ParedesCelebracionProps {
  mood?: CharacterMood;
  facing?: 'left' | 'right';
  className?: string;
  title?: string;
}

/**
 * Iconic CONMEBOL Copa Sudamericana trophy rendered around base center (0, 0)
 * rising to approximately y = -41:
 * - Dark mahogany stepped wooden pedestal with silver winner plaque rows
 * - Two undulating silver pillars framing a circular CONMEBOL emblem
 * - Gleaming silver soccer-ball globe with engraved horizontal ribbon band
 */
function CopaSudamericanaTrophy({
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
      {/* Stepped dark mahogany wooden pedestal */}
      <path
        d="M-8.5 0 L8.5 0 L7.8 -3.4 L-7.8 -3.4 Z"
        fill="#3A1E0E"
        stroke="#2B1E16"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M-7.2 -3.4 L7.2 -3.4 L6.4 -13.2 L-6.4 -13.2 Z"
        fill="#5C3218"
        stroke="#2B1E16"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Wooden base highlight edge */}
      <line x1="-5.2" y1="-4.5" x2="-4.6" y2="-12.2" stroke="#854D27" strokeWidth="1" opacity="0.65" />
      {/* Winner plaque rows (silver plates on pedestal) */}
      <g fill="#E2E8F0" stroke="#334155" strokeWidth="0.35">
        <rect x="-4.8" y="-11.4" width="2.5" height="1.5" rx="0.2" />
        <rect x="-1.25" y="-11.4" width="2.5" height="1.5" rx="0.2" />
        <rect x="2.3" y="-11.4" width="2.5" height="1.5" rx="0.2" />
        <rect x="-4.9" y="-8.9" width="2.5" height="1.5" rx="0.2" />
        <rect x="-1.25" y="-8.9" width="2.5" height="1.5" rx="0.2" />
        <rect x="2.4" y="-8.9" width="2.5" height="1.5" rx="0.2" />
        <rect x="-5" y="-6.4" width="2.5" height="1.5" rx="0.2" />
        <rect x="-1.25" y="-6.4" width="2.5" height="1.5" rx="0.2" />
        <rect x="2.5" y="-6.4" width="2.5" height="1.5" rx="0.2" />
      </g>

      {/* Polished silver collar supporting the twin undulating pillars */}
      <rect
        x="-6.6"
        y="-15.4"
        width="13.2"
        height="2.5"
        rx="0.8"
        fill="#CBD5E1"
        stroke="#2B1E16"
        strokeWidth="1.2"
      />

      {/* Two graceful undulating silver pillars */}
      <path
        d="M-5.2 -15.4 C-8.2 -19.2, -3.5 -22.2, -6.2 -26.8 L-3.6 -27.2 C-1.2 -22.4, -5.2 -19.4, -2.5 -15.4 Z"
        fill="#E2E8F0"
        stroke="#2B1E16"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M5.2 -15.4 C8.2 -19.2, 3.5 -22.2, 6.2 -26.8 L3.6 -27.2 C1.2 -22.4, 5.2 -19.4, 2.5 -15.4 Z"
        fill="#CBD5E1"
        stroke="#2B1E16"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Bright chrome highlights along pillars */}
      <path
        d="M-4.3 -16.4 C-6.1 -19.4, -3.1 -22.3, -4.9 -26"
        stroke="#FFFFFF"
        strokeWidth="0.95"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M4.3 -16.4 C6.1 -19.4, 3.1 -22.3, 4.9 -26"
        stroke="#F8FAFC"
        strokeWidth="0.85"
        strokeLinecap="round"
        fill="none"
      />

      {/* Circular CONMEBOL emblem centered between pillars */}
      <circle cx="0" cy="-21.4" r="3.4" fill="#F1F5F9" stroke="#2B1E16" strokeWidth="1.15" />
      <circle cx="0" cy="-21.4" r="2.2" fill="#0F4C81" />
      <circle cx="0" cy="-21.4" r="1" fill="#FACC15" />

      {/* Silver neck cap beneath the soccer ball */}
      <rect
        x="-5.8"
        y="-28.1"
        width="11.6"
        height="1.9"
        rx="0.7"
        fill="#CBD5E1"
        stroke="#2B1E16"
        strokeWidth="1.1"
      />

      {/* Gleaming silver soccer-ball globe */}
      <circle cx="0" cy="-34" r="7.4" fill="#E2E8F0" stroke="#2B1E16" strokeWidth="1.5" />
      {/* Subtle metallic crescent shade on lower-right */}
      <path
        d="M-4.2 -28.2 A7.2 7.2 0 0 0 7.1 -33.2 A7.4 7.4 0 0 1 -4.2 -28.2 Z"
        fill="#94A3B8"
        opacity="0.75"
      />
      {/* Subtle soccer-ball seam accents on upper hemisphere */}
      <path
        d="M-2.2 -39.2 L0 -37.2 L2.6 -39 M-5.2 -36.8 L-2.4 -35.8 L-1.8 -37.2 M5.2 -36.8 L2.6 -35.8"
        stroke="#64748B"
        strokeWidth="0.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
      {/* Specular chrome highlight */}
      <circle cx="-2.7" cy="-37.1" r="1.9" fill="#FFFFFF" opacity="0.92" />
      {/* Signature engraved horizontal ribbon band encircling the sphere */}
      <path
        d="M-7.5 -33.6 Q0 -31.8 7.5 -33.6 L7.3 -31.6 Q0 -29.8 -7.3 -31.6 Z"
        fill="#F8FAFC"
        stroke="#334155"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <line x1="-4.8" y1="-32" x2="4.8" y2="-32" stroke="#475569" strokeWidth="0.7" strokeDasharray="1.3 0.9" />

      {sparkle && (
        <g className="copa-sparkle">
          <path
            d="M11.2 -39.5 L12.4 -36 L15.8 -34.8 L12.4 -33.6 L11.2 -30 L10 -33.6 L6.6 -34.8 L10 -36 Z"
            fill="#FFFFFF"
            stroke="#64748B"
            strokeWidth="0.55"
          />
          <path
            d="M-10.8 -29.2 L-9.9 -26.8 L-7.6 -26 L-9.9 -25.2 L-10.8 -22.7 L-11.7 -25.2 L-14 -26 L-11.7 -26.8 Z"
            fill="#E0F2FE"
          />
        </g>
      )}
    </g>
  );
}

function ParedesHead({ mood }: { mood: CharacterMood }) {
  return (
    <g className="cabeza-grupo">
      {/* Neck */}
      <path d="M64 48 L63 57 Q70 61 76 57 L75 49 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2" />
      {/* Ear */}
      <ellipse cx="59.5" cy="37.5" rx="3.1" ry="4.7" fill="#E4B497" stroke="#2B1E16" strokeWidth="2" />
      {/* Head shape */}
      <path
        d="M60 24 C60 15, 83 16, 84 28 C85 40, 81 51, 71 51 C63 51, 60 44, 60 35 Z"
        fill="#E4B497"
        stroke="#2B1E16"
        strokeWidth="2.2"
      />
      {/* Paredes signature neat light-brown trimmed beard & jaw contour */}
      <path
        d="M60 36 C60.5 46, 65 51.6, 72 51.6 C79 51.6, 83.2 47, 83.5 40.5 C81.2 44.5, 77 46.8, 72 46.5 C67 46.2, 63.5 43.2, 62.5 36.5 Z"
        fill="#7A5B3E"
        stroke="#2B1E16"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Subtle tapered sideburn fade */}
      <path d="M60.4 30.5 L63.5 31.2 L63.2 38 L60.2 37.5 Z" fill="#7A5B3E" opacity="0.88" />
      {/* Light-brown / dark-blonde neatly styled textured hair with slight quiff */}
      <path
        d="M58.5 31 C56.5 23, 59 15.5, 65.5 13 C69.5 11.4, 74.5 10.6, 80.5 12.6 C85.2 14.2, 87.6 18.8, 86.2 24.4 C85.6 26.8, 84.8 27.6, 83.8 27.4 C82.4 22.8, 78 20.6, 71.5 21.2 C66.2 21.7, 62.5 24, 61.5 31 Z"
        fill="#6E5236"
        stroke="#2B1E16"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Swept textured blonde-brown highlights */}
      <path
        d="M64.5 16.5 Q71.5 12.8 79.5 15.2 M67.5 19.6 Q74.5 17 81.5 19 M62.5 20.5 Q67.5 18.2 72 19"
        stroke="#B89762"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <FaceExpression mood={mood} />
    </g>
  );
}

function BocaJersey({ facingLeft, hunched = false }: { facingLeft: boolean; hunched?: boolean }) {
  const numberTransform = facingLeft ? 'translate(136 0) scale(-1 1)' : undefined;
  const clipId = hunched ? 'paredes-jersey-hunched' : 'paredes-jersey-regular';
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
      {/* Classic Boca Juniors royal blue jersey */}
      <path d={torsoPath} fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Iconic horizontal golden chest band clipped cleanly inside jersey */}
      <g clipPath={`url(#${clipId})`}>
        <rect x="44" y="72.5" width="52" height="19.5" fill="#F5C400" />
        <line x1="44" y1="72.5" x2="96" y2="72.5" stroke="#00224A" strokeWidth="0.9" opacity="0.45" />
        <line x1="44" y1="92" x2="96" y2="92" stroke="#00224A" strokeWidth="0.9" opacity="0.45" />
      </g>
      {/* Crisp outline over the band */}
      <path d={torsoPath} fill="none" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Gold trim collar */}
      <path
        d="M60 55 Q70 65 80 57 L77 54 Q70 61 63 54 Z"
        fill="#F5C400"
        stroke="#2B1E16"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Boca-inspired blue & gold shield on chest */}
      <g transform="translate(80 66.8)">
        <path
          d="M-3.4 -3.2 H3.4 V2 C3.4 4.2 0 5.6 0 5.6 C0 5.6 -3.4 4.2 -3.4 2 Z"
          fill="#002C5C"
          stroke="#F5C400"
          strokeWidth="1.15"
        />
        <rect x="-2.8" y="-0.3" width="5.6" height="2" fill="#F5C400" />
        <circle cx="-1.5" cy="-1.6" r="0.55" fill="#F5C400" />
        <circle cx="0" cy="-1.8" r="0.55" fill="#F5C400" />
        <circle cx="1.5" cy="-1.6" r="0.55" fill="#F5C400" />
      </g>
      {/* Signature #5 in crisp deep navy right on the gold band */}
      <text
        x="68"
        y="89.2"
        transform={numberTransform}
        fontFamily="Impact, 'Arial Black', sans-serif"
        fontSize="19"
        fill="#00224A"
        stroke="#F5C400"
        strokeWidth="1.4"
        paintOrder="stroke"
        strokeLinejoin="round"
        textAnchor="middle"
      >
        5
      </text>
    </>
  );
}

function BocaStandingLegs({ wide = false }: { wide?: boolean }) {
  if (wide) {
    return (
      <g className="piernas-firmes">
        <g id="paredes-pierna-izq-firme">
          <path d="M49 114 L46 143 L59 143 L62 114 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M46 141 L45 170 L58 170 L59 141 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="46" y1="146" x2="59" y2="146" stroke="#F5C400" strokeWidth="2.6" />
          <line x1="46" y1="150.5" x2="58.5" y2="150.5" stroke="#F5C400" strokeWidth="1.5" />
          <path d="M44 169 C42 173, 41 179, 45 181 L64 181 C67 181, 67 176, 62 174 L58 169 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M48 175 L61 177" stroke="#003B7B" strokeWidth="2" strokeLinecap="round" />
          <line x1="46" y1="181" x2="46" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="53" y1="181" x2="53" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="61" y1="181" x2="61" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
        <g id="paredes-pierna-der-firme">
          <path d="M74 114 L78 143 L91 143 L87 114 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M78 141 L79 170 L92 170 L91 141 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="78" y1="146" x2="91" y2="146" stroke="#F5C400" strokeWidth="2.6" />
          <line x1="78.5" y1="150.5" x2="91" y2="150.5" stroke="#F5C400" strokeWidth="1.5" />
          <path d="M78 169 C76 173, 76 179, 80 181 L99 181 C102 181, 102 176, 97 174 L92 169 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M82 175 L95 177" stroke="#003B7B" strokeWidth="2" strokeLinecap="round" />
          <line x1="80" y1="181" x2="80" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="87" y1="181" x2="87" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="95" y1="181" x2="95" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>
    );
  }

  return (
    <g className="piernas-firmes">
      <g id="paredes-pierna-izq-parado">
        <path d="M51 114 L51 143 L64 143 L64 114 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M51 141 L51 170 L63 170 L64 141 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="51" y1="146" x2="64" y2="146" stroke="#F5C400" strokeWidth="2.6" />
        <line x1="51" y1="150.5" x2="63.5" y2="150.5" stroke="#F5C400" strokeWidth="1.5" />
        <path d="M50 169 C48 173, 47 179, 51 181 L69 181 C72 181, 72 176, 67 174 L63 169 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M54 175 L66 177" stroke="#003B7B" strokeWidth="2" strokeLinecap="round" />
        <line x1="52" y1="181" x2="52" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="59" y1="181" x2="59" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="66" y1="181" x2="66" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <g id="paredes-pierna-der-parado">
        <path d="M73 114 L73 143 L86 143 L86 114 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M73 141 L73 170 L85 170 L86 141 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="73" y1="146" x2="86" y2="146" stroke="#F5C400" strokeWidth="2.6" />
        <line x1="73" y1="150.5" x2="85.5" y2="150.5" stroke="#F5C400" strokeWidth="1.5" />
        <path d="M72 169 C70 173, 69 179, 73 181 L92 181 C95 181, 95 176, 90 174 L85 169 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M76 175 L88 177" stroke="#003B7B" strokeWidth="2" strokeLinecap="round" />
        <line x1="74" y1="181" x2="74" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="81" y1="181" x2="81" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="89" y1="181" x2="89" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </g>
  );
}

function BocaShorts({ dance = false, wide = false }: { dance?: boolean; wide?: boolean }) {
  const path = dance
    ? 'M49 99 L87 98 L96 118 L79 124 L71 113 L66 122 L48 120 Z'
    : wide
      ? 'M46 99 L90 99 L95 120 L74 121 L69 111 L64 121 L43 120 Z'
      : 'M49 99 L87 99 L91 120 L73 121 L69 111 L64 121 L46 120 Z';
  return (
    <g>
      <path d={path} fill="#002D62" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
      {/* Gold side trim stripes */}
      <line x1={wide ? 49 : 51} y1="101" x2={wide ? 46 : 49} y2="119" stroke="#F5C400" strokeWidth="2.2" strokeLinecap="round" />
      <line x1={wide ? 87 : 85} y1="101" x2={wide ? 92 : 89} y2="118" stroke="#F5C400" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

function ParedesDanceBody({ mood, facingLeft }: { mood: CharacterMood; facingLeft: boolean }) {
  return (
    <>
      <g className="pierna-baile-izq">
        <path d="M51 112 L51 143 L64 143 L65 112 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <g className="pantorrilla-baile-izq">
          <path d="M51 140 L51 170 L64 170 L64 140 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="51" y1="145" x2="64" y2="145" stroke="#F5C400" strokeWidth="2.6" />
          <line x1="51" y1="149.5" x2="64" y2="149.5" stroke="#F5C400" strokeWidth="1.5" />
          <path d="M50 169 C48 173, 47 179, 51 181 L70 181 C73 181, 73 176, 68 174 L63 169 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M54 175 L67 177" stroke="#003B7B" strokeWidth="2" strokeLinecap="round" />
          <line x1="52" y1="181" x2="52" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="59" y1="181" x2="59" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="67" y1="181" x2="67" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>

      <g className="pierna-levantada">
        <path d="M70 107 L92 128 L83 139 L65 117 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <g className="pantorrilla-levantada">
          <path d="M84 127 L77 156 L89 160 L96 131 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="83" y1="133" x2="94" y2="136" stroke="#F5C400" strokeWidth="2.6" />
          <line x1="82" y1="137.5" x2="93" y2="140.5" stroke="#F5C400" strokeWidth="1.5" />
          <path d="M76 155 L73 164 C72 167, 75 169, 79 170 L95 174 C98 175, 100 171, 96 167 L88 158 Z" fill="#F8FAFC" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M79 164 L92 169" stroke="#003B7B" strokeWidth="2" strokeLinecap="round" />
          <line x1="76" y1="169" x2="75" y2="172" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="84" y1="171" x2="83" y2="174" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="92" y1="173" x2="91" y2="176" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>

      <g className="torso-grupo">
        <BocaShorts dance />

        {/* Back arm pumping lively */}
        <g className="brazo-sup-izq">
          <path d="M49 58 L27 59 Q22 63 27 67 L49 68 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M51 56 L36 57 L36 69 L51 70 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="36" y1="57" x2="36" y2="69" stroke="#F5C400" strokeWidth="3.2" />
          <g className="antebrazo-izq">
            <path d="M23 64 L22 39 L30 39 L31 64 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="27" cy="63" r="4" fill="#E4B497" />
            <circle cx="26" cy="37" r="5" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.1" />
          </g>
        </g>

        {/* Front arm hoisting the gleaming silver Copa Sudamericana */}
        <g className="brazo-sup-der">
          <path d="M88 58 L110 59 Q115 63 110 67 L88 68 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M86 56 L101 57 L101 69 L86 70 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="101" y1="57" x2="101" y2="69" stroke="#F5C400" strokeWidth="3.2" />
          <g className="antebrazo-der">
            <path d="M106 64 L107 39 L115 39 L114 64 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="110" cy="63" r="4" fill="#E4B497" />
            <CopaSudamericanaTrophy x={112} y={36} rotate={6} scale={1.06} sparkle />
            <circle cx="111" cy="37" r="5" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.1" />
          </g>
        </g>

        <BocaJersey facingLeft={facingLeft} />
        <ParedesHead mood={mood} />
      </g>
    </>
  );
}

function ParedesPartlyBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <BocaStandingLegs />
      <g className="torso-grupo">
        <BocaShorts />

        {/* Back arm holding Copa Sudamericana proudly on hip */}
        <g className="brazo-cadera">
          <path d="M51 57 L38 66 L44 75 L54 67 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="38" y1="66" x2="44" y2="75" stroke="#F5C400" strokeWidth="3.2" />
          <path
            d="M48 61 L31 78 Q28 84 33 88 L45 92 L49 85 L39 81 L50 69 Z"
            fill="#E4B497"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <CopaSudamericanaTrophy x={37} y={96} rotate={-10} scale={0.95} sparkle />
          <circle cx="43" cy="90" r="4.6" fill="#E4B497" stroke="#2B1E16" strokeWidth="2" />
        </g>

        {/* Front arm waving cheerfully */}
        <g className="brazo-saludo">
          <path d="M88 59 L109 62 Q113 66 109 70 L87 69 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M86 56 L100 59 L99 70 L85 69 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="100" y1="59" x2="99" y2="70" stroke="#F5C400" strokeWidth="3.2" />
          <g className="antebrazo-saludo">
            <path d="M105 66 L108 42 L116 43 L113 67 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="109" cy="65.5" r="3.9" fill="#E4B497" />
            <ellipse cx="112" cy="40" rx="5.2" ry="5.6" fill="#E4B497" stroke="#2B1E16" strokeWidth="2" />
          </g>
        </g>

        <BocaJersey facingLeft={facingLeft} />
        <ParedesHead mood="partly" />
      </g>
    </>
  );
}

function ParedesNightBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <BocaStandingLegs />
      <g className="torso-grupo">
        <BocaShorts />

        <path d="M51 58 L38 71 L46 78 L55 68 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="38" y1="71" x2="46" y2="78" stroke="#F5C400" strokeWidth="3.2" />
        <path d="M86 58 L99 71 L91 78 L82 68 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="99" y1="71" x2="91" y2="78" stroke="#F5C400" strokeWidth="3.2" />

        <BocaJersey facingLeft={facingLeft} />

        {/* Holding the Sudamericana warmly beside crossed arms */}
        <CopaSudamericanaTrophy x={92} y={102} rotate={11} scale={0.94} sparkle />

        <g className="brazos-cruzados">
          <path
            d="M40 75 L46 99 Q53 103 82 100 L83 92 Q61 94 50 90 L46 73 Z"
            fill="#E4B497"
            stroke="#2B1E16"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M97 75 L91 100 Q84 104 58 100 L59 92 Q79 95 87 90 L91 73 Z"
            fill="#E4B497"
            stroke="#2B1E16"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </g>

        <ParedesHead mood="night" />
      </g>
    </>
  );
}

function ParedesCloudyBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <BocaStandingLegs />
      <g className="torso-grupo">
        <BocaShorts />

        <g className="brazo-reposo-izq">
          <path d="M48 62 L40 103 L49 104 L54 66 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="44" cy="106" r="4.8" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.1" />
          <path d="M51 57 L41 72 L50 76 L56 62 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="41" y1="72" x2="50" y2="76" stroke="#F5C400" strokeWidth="3.2" />
        </g>

        {/* Front arm holding Sudamericana relaxed low at side */}
        <g className="brazo-reposo-der">
          <path d="M89 62 L97 103 L88 104 L83 66 Z" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <CopaSudamericanaTrophy x={99} y={114} rotate={14} scale={0.92} />
          <circle cx="93" cy="106" r="4.8" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.1" />
          <path d="M86 57 L96 72 L87 76 L81 62 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="96" y1="72" x2="87" y2="76" stroke="#F5C400" strokeWidth="3.2" />
        </g>

        <BocaJersey facingLeft={facingLeft} hunched />
        <ParedesHead mood="cloudy" />
      </g>
    </>
  );
}

function ParedesRainBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <RainPuddles />
      <BocaStandingLegs />
      <g className="torso-grupo">
        <RainUmbrella stripeColor="#F5C400" />
        <BocaShorts />

        <path d="M51 59 L40 73 L48 79 L56 68 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="40" y1="73" x2="48" y2="79" stroke="#F5C400" strokeWidth="3.2" />

        <path
          d="M86 64 L103 77 L109 70 L91 58 Z"
          fill="#E4B497"
          stroke="#2B1E16"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M85 57 L98 65 L93 74 L82 67 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="98" y1="65" x2="93" y2="74" stroke="#F5C400" strokeWidth="3.2" />

        <BocaJersey facingLeft={facingLeft} hunched />

        {/* Trophy kept dry tucked under back arm */}
        <CopaSudamericanaTrophy x={44} y={99} rotate={-13} scale={0.9} />
        <path
          d="M43 75 L48 93 Q55 97 72 95 L71 87 Q58 88 51 84 L48 73 Z"
          fill="#E4B497"
          stroke="#2B1E16"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        <circle cx="104" cy="70" r="5.3" fill="#E4B497" stroke="#2B1E16" strokeWidth="2.1" />

        <ParedesHead mood="rain" />
      </g>
    </>
  );
}

function ParedesStormBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <RainPuddles wide />
      <BocaStandingLegs wide />
      <g className="torso-grupo">
        <BocaShorts wide />

        <BocaJersey facingLeft={facingLeft} hunched />
        <ParedesHead mood="storm" />

        {/* Back arm shields head from lightning & wind */}
        <g className="brazo-cubrir-izq">
          <path d="M51 59 L35 56 L36 68 L51 69 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="35" y1="56" x2="36" y2="68" stroke="#F5C400" strokeWidth="3.2" />
          <path
            d="M36 66 L29 53 Q27 46 34 41 L55 24 L61 30 L42 46 L43 63 Z"
            fill="#E4B497"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="58" cy="26" r="4.8" fill="#E4B497" stroke="#2B1E16" strokeWidth="2" />
        </g>

        {/* Front arm tightly cradling the Copa Sudamericana safe against chest */}
        <g className="brazo-cubrir-der">
          <path d="M86 59 L102 58 L101 70 L86 70 Z" fill="#003B7B" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="102" y1="58" x2="101" y2="70" stroke="#F5C400" strokeWidth="3.2" />
          <CopaSudamericanaTrophy x={95} y={96} rotate={10} scale={0.88} />
          <path
            d="M101 66 L105 83 Q104 92 92 96 L84 95 L86 88 L96 84 L94 67 Z"
            fill="#E4B497"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="88" cy="91" r="4.7" fill="#E4B497" stroke="#2B1E16" strokeWidth="2" />
        </g>
      </g>
    </>
  );
}

export function ParedesCelebracion({
  mood = 'celebration',
  facing = 'left',
  className = '',
  title = 'Celebración de Leandro Paredes con la Copa Sudamericana',
}: ParedesCelebracionProps) {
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
          {isDancing && <ParedesDanceBody mood={mood} facingLeft={facingLeft} />}
          {mood === 'partly' && <ParedesPartlyBody facingLeft={facingLeft} />}
          {mood === 'night' && <ParedesNightBody facingLeft={facingLeft} />}
          {mood === 'cloudy' && <ParedesCloudyBody facingLeft={facingLeft} />}
          {mood === 'rain' && <ParedesRainBody facingLeft={facingLeft} />}
          {mood === 'storm' && <ParedesStormBody facingLeft={facingLeft} />}
        </g>
      </svg>
    </div>
  );
}
