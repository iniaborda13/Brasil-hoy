import {
  FaceExpression,
  RainPuddles,
  RainUmbrella,
  WeatherBackdrop,
  type CharacterMood,
} from './characterShared';

export type NeymarMood = CharacterMood;

interface NeymarCelebracionProps {
  mood?: NeymarMood;
  facing?: 'left' | 'right';
  className?: string;
  title?: string;
}

function NeymarHead({ mood }: { mood: NeymarMood }) {
  return (
    <g className="cabeza-grupo">
      <path d="M64 48 L63 57 Q70 61 76 57 L75 49 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2" />
      <ellipse cx="59" cy="38" rx="3.2" ry="5" fill="#D4956A" stroke="#2B1E16" strokeWidth="2" />
      <polygon points="58,42 59.5,44 58,46 56.5,44" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="0.8" />
      <path
        d="M60 24 C60 15, 83 16, 84 28 C85 40, 81 51, 71 51 C63 51, 60 44, 60 35 Z"
        fill="#D4956A"
        stroke="#2B1E16"
        strokeWidth="2.2"
      />
      <path d="M60 33 C60 25, 64 22, 68 23 L67 34 L62 35 Z" fill="#8C6249" />
      <path
        d="M58 33 L55 29 L59 26 L56 21 L62 20 L61 15 L68 17 L71 12 L75 16 L81 13 L81 18 L87 17 L84 22 L88 25 L83 28 C80 23, 72 22, 66 24 C63 26, 61 30, 60 33 Z"
        fill="#2B1E16"
        stroke="#2B1E16"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M69 16 L71 13 L74 16 M76 16 L80 14 L80 17"
        stroke="#A67B5B"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <FaceExpression mood={mood} />
    </g>
  );
}

function JerseyTorso({ facingLeft, hunched = false }: { facingLeft: boolean; hunched?: boolean }) {
  const numberTransform = facingLeft ? 'translate(136 0) scale(-1 1)' : undefined;
  return (
    <>
      <path
        d={
          hunched
            ? 'M46 58 Q68 63 92 61 L88 100 Q68 103 49 100 Z'
            : 'M48 56 Q68 61 90 60 L87 100 Q68 103 49 100 Z'
        }
        fill="#FFDF00"
        stroke="#2B1E16"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M60 55 Q70 65 80 57 L77 54 Q70 61 63 54 Z"
        fill="#009C3B"
        stroke="#2B1E16"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M77 67 L83 68 L82 74 Q80 76 77 74 Z" fill="#009C3B" />
      <text
        x="68"
        y="88"
        transform={numberTransform}
        fontFamily="Impact, 'Arial Black', sans-serif"
        fontSize="18"
        fill="#009C3B"
        textAnchor="middle"
        letterSpacing="0.5"
      >
        10
      </text>
    </>
  );
}

function StandingLegs({ wide = false }: { wide?: boolean }) {
  if (wide) {
    // Wider braced stance for heavy storm wind
    return (
      <g className="piernas-firmes">
        <g id="pierna-izq-firme">
          <path d="M49 114 L46 143 L59 143 L62 114 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M46 141 L45 170 L58 170 L59 141 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="46" y1="146" x2="59" y2="146" stroke="#009C3B" strokeWidth="2.2" />
          <path d="M44 169 C42 173, 41 179, 45 181 L64 181 C67 181, 67 176, 62 174 L58 169 Z" fill="#43B02A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="46" y1="181" x2="46" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="53" y1="181" x2="53" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="61" y1="181" x2="61" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
        <g id="pierna-der-firme">
          <path d="M74 114 L78 143 L91 143 L87 114 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M78 141 L79 170 L92 170 L91 141 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="78" y1="146" x2="91" y2="146" stroke="#009C3B" strokeWidth="2.2" />
          <path d="M78 169 C76 173, 76 179, 80 181 L99 181 C102 181, 102 176, 97 174 L92 169 Z" fill="#43B02A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="80" y1="181" x2="80" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="87" y1="181" x2="87" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="95" y1="181" x2="95" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>
    );
  }

  // Calm grounded stance on both feet (partly, night, cloudy, rain)
  return (
    <g className="piernas-firmes">
      <g id="pierna-izq-parado">
        <path d="M51 114 L51 143 L64 143 L64 114 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M51 141 L51 170 L63 170 L64 141 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="51" y1="146" x2="64" y2="146" stroke="#009C3B" strokeWidth="2.2" />
        <path d="M50 169 C48 173, 47 179, 51 181 L69 181 C72 181, 72 176, 67 174 L63 169 Z" fill="#43B02A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="52" y1="181" x2="52" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="59" y1="181" x2="59" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="66" y1="181" x2="66" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <g id="pierna-der-parado">
        <path d="M73 114 L73 143 L86 143 L86 114 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M73 141 L73 170 L85 170 L86 141 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="73" y1="146" x2="86" y2="146" stroke="#009C3B" strokeWidth="2.2" />
        <path d="M72 169 C70 173, 69 179, 73 181 L92 181 C95 181, 95 176, 90 174 L85 169 Z" fill="#43B02A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="74" y1="181" x2="74" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="81" y1="181" x2="81" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="89" y1="181" x2="89" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </g>
  );
}

function DanceBody({ mood, facingLeft }: { mood: NeymarMood; facingLeft: boolean }) {
  return (
    <>
      {/* Articulated left leg (steps & bounces) */}
      <g className="pierna-baile-izq">
        <path d="M51 112 L51 143 L64 143 L65 112 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <g className="pantorrilla-baile-izq">
          <path d="M51 140 L51 170 L64 170 L64 140 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="51" y1="145" x2="64" y2="145" stroke="#009C3B" strokeWidth="2.2" />
          <path d="M50 169 C48 173, 47 179, 51 181 L70 181 C73 181, 73 176, 68 174 L63 169 Z" fill="#43B02A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="52" y1="181" x2="52" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="59" y1="181" x2="59" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="67" y1="181" x2="67" y2="184" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>

      {/* Articulated right leg (lifts high & kicks down dynamically, rooted inside shorts) */}
      <g className="pierna-levantada">
        <path d="M70 107 L92 128 L83 139 L65 117 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <g className="pantorrilla-levantada">
          <path d="M84 127 L77 156 L89 160 L96 131 Z" fill="#FFFFFF" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="83" y1="133" x2="94" y2="136" stroke="#009C3B" strokeWidth="2.2" />
          <path d="M76 155 L73 164 C72 167, 75 169, 79 170 L95 174 C98 175, 100 171, 96 167 L88 158 Z" fill="#43B02A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="76" y1="169" x2="75" y2="172" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="84" y1="171" x2="83" y2="174" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="92" y1="173" x2="91" y2="176" stroke="#2B1E16" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>

      <g className="torso-grupo">
        <path
          d="M49 99 L87 98 L96 118 L79 124 L71 113 L66 122 L48 120 Z"
          fill="#1E50B5"
          stroke="#2B1E16"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Two-segment articulated LEFT arm (shoulder -> elbow -> hand pumping high & low!) */}
        <g className="brazo-sup-izq">
          <path d="M49 58 L27 59 Q22 63 27 67 L49 68 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M51 56 L36 57 L36 69 L51 70 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="36" y1="57" x2="36" y2="69" stroke="#009C3B" strokeWidth="3" />
          <g className="antebrazo-izq">
            <path d="M23 64 L22 39 L30 39 L31 64 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="27" cy="63" r="4" fill="#D4956A" />
            <circle cx="26" cy="37" r="5" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.1" />
          </g>
        </g>

        {/* Two-segment articulated RIGHT arm (alternates high & low with left arm!) */}
        <g className="brazo-sup-der">
          <path d="M88 58 L110 59 Q115 63 110 67 L88 68 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M86 56 L101 57 L101 69 L86 70 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="101" y1="57" x2="101" y2="69" stroke="#009C3B" strokeWidth="3" />
          <g className="antebrazo-der">
            <path d="M106 64 L107 39 L115 39 L114 64 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="110" cy="63" r="4" fill="#D4956A" />
            <circle cx="111" cy="37" r="5" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.1" />
          </g>
        </g>

        <JerseyTorso facingLeft={facingLeft} />
        <NeymarHead mood={mood} />
      </g>
    </>
  );
}

function PartlyBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <StandingLegs />
      <g className="torso-grupo">
        <path
          d="M49 99 L87 99 L91 120 L73 121 L69 111 L64 121 L46 120 Z"
          fill="#1E50B5"
          stroke="#2B1E16"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Back arm casually resting on hip */}
        <g className="brazo-cadera">
          <path
            d="M48 61 L30 78 Q27 83 32 88 L49 98 L53 91 L39 82 L50 69 Z"
            fill="#D4956A"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M51 57 L38 66 L44 75 L54 67 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="38" y1="66" x2="44" y2="75" stroke="#009C3B" strokeWidth="3" />
        </g>

        {/* Front arm raised in relaxed greeting wave */}
        <g className="brazo-saludo">
          <path d="M88 59 L109 62 Q113 66 109 70 L87 69 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M86 56 L100 59 L99 70 L85 69 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="100" y1="59" x2="99" y2="70" stroke="#009C3B" strokeWidth="3" />
          <g className="antebrazo-saludo">
            <path d="M105 66 L108 42 L116 43 L113 67 Z" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="109" cy="65.5" r="3.9" fill="#D4956A" />
            <ellipse cx="112" cy="40" rx="5.2" ry="5.6" fill="#D4956A" stroke="#2B1E16" strokeWidth="2" />
          </g>
        </g>

        <JerseyTorso facingLeft={facingLeft} />
        <NeymarHead mood="partly" />
      </g>
    </>
  );
}

function NightBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <StandingLegs />
      <g className="torso-grupo">
        <path
          d="M49 99 L87 99 L91 120 L73 121 L69 111 L64 121 L46 120 Z"
          fill="#1E50B5"
          stroke="#2B1E16"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Sleeves angled gently down against the cool evening breeze */}
        <path d="M51 58 L38 71 L46 78 L55 68 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="38" y1="71" x2="46" y2="78" stroke="#009C3B" strokeWidth="3" />
        <path d="M86 58 L99 71 L91 78 L82 68 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="99" y1="71" x2="91" y2="78" stroke="#009C3B" strokeWidth="3" />

        <JerseyTorso facingLeft={facingLeft} />

        {/* Crossed arms resting calmly at waist level (leaving "10" fully readable!) */}
        <g className="brazos-cruzados">
          <path
            d="M40 75 L46 99 Q53 103 79 100 L80 92 Q59 94 50 90 L46 73 Z"
            fill="#D4956A"
            stroke="#2B1E16"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M97 75 L91 100 Q84 104 58 100 L59 92 Q79 95 87 90 L91 73 Z"
            fill="#D4956A"
            stroke="#2B1E16"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </g>

        <NeymarHead mood="night" />
      </g>
    </>
  );
}

function CloudyBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <StandingLegs />
      <g className="torso-grupo">
        <path
          d="M49 99 L87 99 L91 120 L73 121 L69 111 L64 121 L46 120 Z"
          fill="#1E50B5"
          stroke="#2B1E16"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Both arms hanging calmly straight down by his sides (simple standing posture) */}
        <g className="brazo-reposo-izq">
          <path
            d="M48 62 L40 103 L49 104 L54 66 Z"
            fill="#D4956A"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="106" r="4.8" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.1" />
          <path d="M51 57 L41 72 L50 76 L56 62 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="41" y1="72" x2="50" y2="76" stroke="#009C3B" strokeWidth="3" />
        </g>

        <g className="brazo-reposo-der">
          <path
            d="M89 62 L97 103 L88 104 L83 66 Z"
            fill="#D4956A"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="93" cy="106" r="4.8" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.1" />
          <path d="M86 57 L96 72 L87 76 L81 62 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="96" y1="72" x2="87" y2="76" stroke="#009C3B" strokeWidth="3" />
        </g>

        <JerseyTorso facingLeft={facingLeft} hunched />
        <NeymarHead mood="cloudy" />
      </g>
    </>
  );
}

function RainBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <RainPuddles />
      <StandingLegs />
      <g className="torso-grupo">
        <RainUmbrella />
        <path
          d="M49 99 L87 99 L91 120 L73 121 L69 111 L64 121 L46 120 Z"
          fill="#1E50B5"
          stroke="#2B1E16"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Back sleeve & arm tucked tight against body for warmth */}
        <path d="M51 59 L40 73 L48 79 L56 68 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="40" y1="73" x2="48" y2="79" stroke="#009C3B" strokeWidth="3" />

        {/* Front arm extended forward gripping the umbrella pole */}
        <path
          d="M86 64 L103 77 L109 70 L91 58 Z"
          fill="#D4956A"
          stroke="#2B1E16"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M85 57 L98 65 L93 74 L82 67 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
        <line x1="98" y1="65" x2="93" y2="74" stroke="#009C3B" strokeWidth="3" />

        <JerseyTorso facingLeft={facingLeft} hunched />

        {/* Tucked back hand over stomach */}
        <path
          d="M43 75 L48 93 Q55 97 72 95 L71 87 Q58 88 51 84 L48 73 Z"
          fill="#D4956A"
          stroke="#2B1E16"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        {/* Fist gripping umbrella pole */}
        <circle cx="104" cy="70" r="5.3" fill="#D4956A" stroke="#2B1E16" strokeWidth="2.1" />

        <NeymarHead mood="rain" />
      </g>
    </>
  );
}

function StormBody({ facingLeft }: { facingLeft: boolean }) {
  return (
    <>
      <RainPuddles wide />
      <StandingLegs wide />
      <g className="torso-grupo">
        <path
          d="M46 99 L90 99 L95 120 L74 121 L69 111 L64 121 L43 120 Z"
          fill="#1E50B5"
          stroke="#2B1E16"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        <JerseyTorso facingLeft={facingLeft} hunched />
        <NeymarHead mood="storm" />

        {/* Both arms raised defensively shielding sides of his head against thunder & wind! */}
        <g className="brazo-cubrir-izq">
          <path d="M51 59 L35 56 L36 68 L51 69 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="35" y1="56" x2="36" y2="68" stroke="#009C3B" strokeWidth="3" />
          <path
            d="M36 66 L29 53 Q27 46 34 41 L55 24 L61 30 L42 46 L43 63 Z"
            fill="#D4956A"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="58" cy="26" r="4.8" fill="#D4956A" stroke="#2B1E16" strokeWidth="2" />
        </g>

        <g className="brazo-cubrir-der">
          <path d="M86 59 L102 56 L101 68 L86 69 Z" fill="#FFDF00" stroke="#2B1E16" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="102" y1="56" x2="101" y2="68" stroke="#009C3B" strokeWidth="3" />
          <path
            d="M101 66 L109 53 Q111 46 104 41 L86 24 L80 30 L97 46 L95 63 Z"
            fill="#D4956A"
            stroke="#2B1E16"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="83" cy="26" r="4.8" fill="#D4956A" stroke="#2B1E16" strokeWidth="2" />
        </g>
      </g>
    </>
  );
}

export function NeymarCelebracion({
  mood = 'celebration',
  facing = 'left',
  className = '',
  title = 'Celebración de gol',
}: NeymarCelebracionProps) {
  const isWeatherMood = mood !== 'celebration';
  const isDancing = mood === 'celebration' || mood === 'sunny';
  const facingLeft = facing === 'left';
  const viewBox = isWeatherMood ? '-16 -32 174 230' : '-12 -18 164 216';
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
          {isDancing && <DanceBody mood={mood} facingLeft={facingLeft} />}
          {mood === 'partly' && <PartlyBody facingLeft={facingLeft} />}
          {mood === 'night' && <NightBody facingLeft={facingLeft} />}
          {mood === 'cloudy' && <CloudyBody facingLeft={facingLeft} />}
          {mood === 'rain' && <RainBody facingLeft={facingLeft} />}
          {mood === 'storm' && <StormBody facingLeft={facingLeft} />}
        </g>
      </svg>
    </div>
  );
}
