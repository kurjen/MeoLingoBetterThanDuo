import React from 'react';

/**
 * Scenic Norwegian fjord backdrop for the landing hero banner:
 * snowy mountains, deep reflective fjord water, red waterfront cabin (rorbu),
 * Nordic evergreens, and a waving Norwegian flag.
 */
export function NorwegianFjordBackdrop() {
  return (
    <svg
      viewBox="0 0 960 360"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full object-cover select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fjordSky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0b1528" />
          <stop offset="35%" stopColor="#17345a" />
          <stop offset="70%" stopColor="#35689b" />
          <stop offset="100%" stopColor="#6ea4cc" />
        </linearGradient>
        <linearGradient id="sunGlow" x1="0.8" y1="0" x2="0.4" y2="0.8">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.42" />
          <stop offset="45%" stopColor="#93c5fd" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mountainFar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#648bb3" />
          <stop offset="100%" stopColor="#1e3a5f" />
        </linearGradient>
        <linearGradient id="mountainMid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#335b84" />
          <stop offset="100%" stopColor="#122640" />
        </linearGradient>
        <linearGradient id="fjordWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e4b75" />
          <stop offset="50%" stopColor="#102c4a" />
          <stop offset="100%" stopColor="#081629" />
        </linearGradient>
        <linearGradient id="cabinRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id="leftFade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0c172b" stopOpacity="1" />
          <stop offset="38%" stopColor="#0c172b" stopOpacity="0.96" />
          <stop offset="62%" stopColor="#0c172b" stopOpacity="0.58" />
          <stop offset="85%" stopColor="#0c172b" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0c172b" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="960" height="360" fill="url(#fjordSky)" />
      <rect width="960" height="360" fill="url(#sunGlow)" />

      {/* Soft clouds */}
      <g opacity="0.25" fill="#e0f2fe">
        <ellipse cx="520" cy="62" rx="95" ry="18" />
        <ellipse cx="575" cy="56" rx="68" ry="14" />
        <ellipse cx="775" cy="48" rx="110" ry="19" />
        <ellipse cx="835" cy="58" rx="70" ry="12" />
      </g>

      {/* Far snowy peaks */}
      <path
        d="M320 225 L435 128 L505 162 L605 74 L695 142 L785 88 L885 152 L960 112 L960 225 Z"
        fill="url(#mountainFar)"
      />
      {/* Snow caps on far peaks */}
      <path
        d="M605 74 L636 104 L618 100 L607 115 L591 102 L575 112 Z"
        fill="#e2f1ff"
        opacity="0.88"
      />
      <path
        d="M785 88 L814 114 L798 111 L784 123 L770 112 L757 118 Z"
        fill="#e2f1ff"
        opacity="0.82"
      />
      <path
        d="M435 128 L458 148 L443 146 L432 156 L418 148 Z"
        fill="#dbeafe"
        opacity="0.7"
      />

      {/* Mid-ground fjord mountains */}
      <path
        d="M360 232 L490 142 L575 190 L665 126 L770 202 L860 140 L960 185 L960 232 Z"
        fill="url(#mountainMid)"
      />
      {/* Snow streaks on mid mountains */}
      <path
        d="M665 126 L686 146 L671 144 L660 156 L649 144 Z"
        fill="#cbd5e1"
        opacity="0.55"
      />

      {/* Fjord Water */}
      <rect x="0" y="226" width="960" height="134" fill="url(#fjordWater)" />

      {/* Water reflections */}
      <g opacity="0.22">
        <path d="M560 236 L650 236 L635 256 L575 256 Z" fill="#93c5fd" />
        <ellipse cx="610" cy="272" rx="85" ry="4" fill="#bae6fd" />
        <ellipse cx="585" cy="292" rx="60" ry="3" fill="#7dd3fc" />
        <ellipse cx="640" cy="312" rx="95" ry="3" fill="#38bdf8" />
        <ellipse cx="545" cy="332" rx="70" ry="2.5" fill="#93c5fd" />
      </g>

      {/* Distant tiny village lights on opposite shore */}
      <g fill="#fef08a" opacity="0.75">
        <circle cx="578" cy="224" r="1.5" />
        <circle cx="592" cy="224" r="1.5" />
        <circle cx="608" cy="223" r="1.5" />
        <circle cx="624" cy="224" r="1.5" />
      </g>

      {/* Rocky peninsula & shoreline on right */}
      <path
        d="M655 292 Q705 268 770 264 L960 256 L960 360 L645 360 Q645 316 655 292 Z"
        fill="#1e293b"
      />
      <path
        d="M652 296 Q715 276 785 272 L960 266 L960 296 L652 296 Z"
        fill="#334155"
      />

      {/* Evergreen trees behind cabin */}
      <g fill="#0f2f24">
        <polygon points="895,180 872,254 918,254" />
        <polygon points="928,162 902,256 954,256" />
        <polygon points="866,198 848,256 884,256" />
        <polygon points="722,212 708,262 736,262" />
      </g>
      <g fill="#144533" opacity="0.8">
        <polygon points="895,180 882,254 912,254" />
        <polygon points="928,162 912,256 946,256" />
      </g>

      {/* Norwegian Red Cabin (Rorbu) */}
      <g transform="translate(758, 186)">
        {/* Cabin main body */}
        <rect x="14" y="28" width="96" height="58" rx="2" fill="url(#cabinRed)" />
        {/* Side gable */}
        <polygon points="14,28 54,0 94,28" fill="#991b1b" />
        {/* Roof */}
        <polygon points="4,30 54,-6 122,26 112,32 54,6 12,34" fill="#1e293b" />
        <polygon points="54,-6 124,24 114,32 54,4" fill="#0f172a" />
        {/* White Norwegian trim */}
        <rect x="12" y="28" width="4" height="58" fill="#f8fafc" />
        <rect x="106" y="28" width="4" height="58" fill="#f8fafc" />
        {/* Warm glowing windows */}
        <g>
          <rect x="26" y="42" width="18" height="20" rx="1.5" fill="#fef08a" stroke="#f8fafc" strokeWidth="2.5" />
          <line x1="35" y1="42" x2="35" y2="62" stroke="#f8fafc" strokeWidth="1.5" />
          <line x1="26" y1="52" x2="44" y2="52" stroke="#f8fafc" strokeWidth="1.5" />

          <rect x="56" y="42" width="18" height="20" rx="1.5" fill="#fde047" stroke="#f8fafc" strokeWidth="2.5" />
          <line x1="65" y1="42" x2="65" y2="62" stroke="#f8fafc" strokeWidth="1.5" />
          <line x1="56" y1="52" x2="74" y2="52" stroke="#f8fafc" strokeWidth="1.5" />

          <rect x="84" y="42" width="14" height="20" rx="1.5" fill="#fef9c3" stroke="#f8fafc" strokeWidth="2" />
          {/* Attic window */}
          <rect x="47" y="12" width="12" height="12" rx="1" fill="#fde68a" stroke="#f8fafc" strokeWidth="2" />
        </g>
        {/* Cabin stone foundation / pier */}
        <rect x="8" y="84" width="108" height="10" rx="2" fill="#475569" />
      </g>

      {/* Flagpole & Waving Norwegian Flag */}
      <g transform="translate(724, 96)">
        <rect x="0" y="0" width="3.5" height="172" rx="1.5" fill="#e2e8f0" />
        <circle cx="1.75" cy="0" r="3" fill="#f8fafc" />
        {/* Waving flag */}
        <g transform="translate(3, 6)">
          <path
            d="M0 0 Q18 -6 36 0 T68 0 L68 42 Q50 48 34 42 T0 42 Z"
            fill="#ba0c2f"
          />
          {/* White cross */}
          <path
            d="M0 16 Q18 10 36 16 T68 16 L68 26 Q50 32 34 26 T0 26 Z"
            fill="#ffffff"
          />
          <path d="M18 -1 L28 -2 L28 43 L18 44 Z" fill="#ffffff" />
          {/* Navy blue Nordic cross */}
          <path
            d="M0 18.5 Q18 12.5 36 18.5 T68 18.5 L68 23.5 Q50 29.5 34 23.5 T0 23.5 Z"
            fill="#00205b"
          />
          <path d="M20.5 -1.5 L25.5 -2 L25.5 43 L20.5 43.5 Z" fill="#00205b" />
        </g>
      </g>

      {/* Left gradient overlay for crisp text readability */}
      <rect width="960" height="360" fill="url(#leftFade)" />
    </svg>
  );
}

/**
 * Miniature Norwegian nature/architecture icon for each CEFR level card.
 */
export function CefrLevelIcon({ code, active }) {
  const accent = active ? '#6ee7b7' : '#94a3b8';
  const soft = active ? '#10b981' : '#475569';

  switch (code) {
    case 'A1':
      // Snowy mountain peak
      return (
        <svg viewBox="0 0 64 44" className="w-12 h-9 opacity-90" aria-hidden="true">
          <path d="M6 38 L24 10 L36 26 L44 16 L58 38 Z" fill={soft} opacity="0.65" />
          <path d="M24 10 L30 19 L25 18 L22 22 L19 18 Z" fill="#f8fafc" />
          <path d="M44 16 L49 23 L45 22 L42 25 L40 22 Z" fill="#e2e8f0" />
        </svg>
      );
    case 'A2':
      // Cozy Norwegian cabin
      return (
        <svg viewBox="0 0 56 44" className="w-11 h-9 opacity-90" aria-hidden="true">
          <rect x="14" y="20" width="28" height="20" rx="2" fill={soft} opacity="0.7" />
          <polygon points="10,21 28,7 46,21" fill={accent} opacity="0.85" />
          <rect x="24" y="28" width="8" height="12" rx="1" fill="#0f172a" />
          <rect x="17" y="24" width="5" height="5" rx="0.8" fill="#fde68a" />
          <rect x="34" y="24" width="5" height="5" rx="0.8" fill="#fde68a" />
        </svg>
      );
    case 'B1':
      // Nordic pine tree
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10 opacity-90" aria-hidden="true">
          <rect x="22" y="34" width="4" height="10" rx="1" fill="#92400e" />
          <polygon points="24,6 12,21 36,21" fill={accent} opacity="0.85" />
          <polygon points="24,14 9,30 39,30" fill={soft} opacity="0.9" />
          <polygon points="24,22 7,37 41,37" fill="#10b981" opacity="0.7" />
        </svg>
      );
    case 'B2':
      // Historic Norwegian waterfront houses (Bryggen / Bakklandet)
      return (
        <svg viewBox="0 0 68 48" className="w-14 h-10 opacity-95" aria-hidden="true">
          <rect x="6" y="18" width="16" height="24" rx="1" fill="#064e3b" stroke={accent} strokeWidth="1.2" />
          <polygon points="6,18 14,9 22,18" fill={accent} opacity="0.85" />
          <rect x="24" y="22" width="18" height="20" rx="1" fill="#065f46" stroke={accent} strokeWidth="1.2" />
          <polygon points="24,22 33,13 42,22" fill={accent} opacity="0.75" />
          <rect x="44" y="15" width="18" height="27" rx="1" fill="#047857" stroke={accent} strokeWidth="1.2" />
          <polygon points="44,15 53,6 62,15" fill={accent} opacity="0.9" />
          <g fill="#fef08a" opacity="0.9">
            <rect x="10" y="23" width="3" height="4" />
            <rect x="15" y="23" width="3" height="4" />
            <rect x="28" y="27" width="3" height="4" />
            <rect x="35" y="27" width="3" height="4" />
            <rect x="48" y="21" width="3" height="4" />
            <rect x="55" y="21" width="3" height="4" />
          </g>
        </svg>
      );
    case 'C1':
    default:
      // Norwegian Royal Palace / grand architecture
      return (
        <svg viewBox="0 0 80 46" className="w-16 h-10 opacity-85" aria-hidden="true">
          <rect x="6" y="20" width="68" height="20" rx="1.5" fill="none" stroke={accent} strokeWidth="1.4" />
          <polygon points="26,20 40,10 54,20" fill="none" stroke={accent} strokeWidth="1.4" />
          <line x1="30" y1="20" x2="30" y2="40" stroke={accent} strokeWidth="1.2" />
          <line x1="36" y1="20" x2="36" y2="40" stroke={accent} strokeWidth="1.2" />
          <line x1="44" y1="20" x2="44" y2="40" stroke={accent} strokeWidth="1.2" />
          <line x1="50" y1="20" x2="50" y2="40" stroke={accent} strokeWidth="1.2" />
          <g fill={accent} opacity="0.65">
            <rect x="11" y="25" width="4" height="5" />
            <rect x="18" y="25" width="4" height="5" />
            <rect x="58" y="25" width="4" height="5" />
            <rect x="65" y="25" width="4" height="5" />
          </g>
          <line x1="40" y1="4" x2="40" y2="10" stroke={accent} strokeWidth="1.3" />
        </svg>
      );
  }
}

/**
 * Friendly illustrated portrait cards for preset Norwegian personas.
 */
export function PersonaPortrait({ persona }) {
  if (persona.id === 'sander') {
    return (
      <svg
        viewBox="0 0 140 165"
        className="w-full h-full object-cover"
        role="img"
        aria-label={`${persona.name} portrait`}
      >
        <defs>
          <linearGradient id="sanderBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94b8d0" />
            <stop offset="55%" stopColor="#6b8ba4" />
            <stop offset="100%" stopColor="#4c6b58" />
          </linearGradient>
          <linearGradient id="sanderSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8d5ba" />
            <stop offset="100%" stopColor="#e8b896" />
          </linearGradient>
        </defs>
        {/* Outdoor Stavanger fjord bokeh background */}
        <rect width="140" height="165" fill="url(#sanderBg)" />
        <circle cx="24" cy="30" r="26" fill="#dbeafe" opacity="0.35" />
        <circle cx="118" cy="46" r="22" fill="#d1fae5" opacity="0.28" />
        <path d="M0 112 Q45 96 90 108 T140 102 L140 165 L0 165 Z" fill="#3f5d4b" opacity="0.45" />

        {/* Classic Norwegian Marius-style knit sweater */}
        <path d="M16 165 C18 126 38 114 70 114 C102 114 122 126 124 165 Z" fill="#1e293b" />
        {/* Knit yoke pattern */}
        <path d="M32 130 Q70 142 108 130" stroke="#f8fafc" strokeWidth="4" fill="none" strokeDasharray="6 5" />
        <path d="M24 142 Q70 156 116 142" stroke="#cbd5e1" strokeWidth="3" fill="none" strokeDasharray="4 4" />
        <path d="M22 154 Q70 166 118 154" stroke="#94a3b8" strokeWidth="2.5" fill="none" strokeDasharray="5 5" />
        {/* Crewneck collar */}
        <path d="M51 114 Q70 127 89 114" fill="none" stroke="#f1f5f9" strokeWidth="5" strokeLinecap="round" />

        {/* Neck */}
        <rect x="58" y="96" width="24" height="22" rx="8" fill="#dfb08e" />

        {/* Ears */}
        <ellipse cx="39" cy="68" rx="6" ry="9" fill="#ebb997" />
        <ellipse cx="101" cy="68" rx="6" ry="9" fill="#ebb997" />

        {/* Face */}
        <rect x="41" y="34" width="58" height="72" rx="28" fill="url(#sanderSkin)" />

        {/* Light beard / stubble */}
        <path
          d="M42 74 C43 96 54 106 70 106 C86 106 97 96 98 74 C93 84 85 88 70 88 C55 88 47 84 42 74 Z"
          fill="#b08963"
          opacity="0.48"
        />

        {/* Hair (warm Scandinavian blond) */}
        <path
          d="M39 58 C38 30 52 20 72 20 C92 20 103 33 101 58 C97 45 90 38 78 36 C65 34 52 38 43 48 Z"
          fill="#c69c6d"
        />
        <path
          d="M47 33 C58 22 80 22 93 34 C82 30 66 29 53 35 Z"
          fill="#ddb889"
          opacity="0.7"
        />

        {/* Eyebrows */}
        <path d="M51 57 Q58 54 64 56" stroke="#8c6742" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M76 56 Q82 54 89 57" stroke="#8c6742" strokeWidth="2.6" strokeLinecap="round" fill="none" />

        {/* Eyes */}
        <circle cx="58" cy="64" r="3.2" fill="#1e3a5f" />
        <circle cx="82" cy="64" r="3.2" fill="#1e3a5f" />
        <circle cx="59" cy="63" r="1" fill="#ffffff" />
        <circle cx="83" cy="63" r="1" fill="#ffffff" />

        {/* Nose */}
        <path d="M70 65 L68 76 Q70 78 73 76" stroke="#c79573" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* Warm smile */}
        <path d="M59 84 Q70 93 81 84" stroke="#7c2d12" strokeWidth="2.4" strokeLinecap="round" fill="#ffffff" />
      </svg>
    );
  }

  if (persona.id === 'marte') {
    return (
      <svg
        viewBox="0 0 140 165"
        className="w-full h-full object-cover"
        role="img"
        aria-label={`${persona.name} portrait`}
      >
        <defs>
          <linearGradient id="marteBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="55%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
          <linearGradient id="marteSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fce0cb" />
            <stop offset="100%" stopColor="#f0c3a4" />
          </linearGradient>
        </defs>
        {/* Soft daylight bokeh */}
        <rect width="140" height="165" fill="url(#marteBg)" />
        <circle cx="28" cy="34" r="24" fill="#f8fafc" opacity="0.42" />
        <circle cx="114" cy="40" r="26" fill="#fef3c7" opacity="0.32" />
        <rect x="0" y="100" width="140" height="65" fill="#475569" opacity="0.22" />

        {/* Back hair (long golden blonde) */}
        <path
          d="M36 56 C30 85 28 120 34 150 L106 150 C112 120 110 85 104 56 C99 28 86 20 70 20 C54 20 41 28 36 56 Z"
          fill="#d9b27c"
        />

        {/* Cozy navy knit sweater */}
        <path d="M18 165 C22 126 42 115 70 115 C98 115 118 126 122 165 Z" fill="#1e3a5f" />
        <path d="M52 116 Q70 130 88 116" fill="none" stroke="#335c8d" strokeWidth="4" strokeLinecap="round" />

        {/* Neck */}
        <rect x="60" y="96" width="20" height="22" rx="8" fill="#ebc0a0" />

        {/* Face */}
        <rect x="44" y="36" width="52" height="68" rx="26" fill="url(#marteSkin)" />

        {/* Front hair framing face */}
        <path
          d="M42 54 C42 30 54 21 70 21 C86 21 98 30 98 54 C92 40 83 34 70 35 C57 34 48 40 42 54 Z"
          fill="#e6c696"
        />
        <path d="M40 54 C36 82 37 112 43 136 L51 132 C46 108 46 82 48 58 Z" fill="#e6c696" />
        <path d="M100 54 C104 82 103 112 97 136 L89 132 C94 108 94 82 92 58 Z" fill="#e6c696" />

        {/* Soft cheeks */}
        <ellipse cx="53" cy="76" rx="6" ry="3.5" fill="#fda4af" opacity="0.32" />
        <ellipse cx="87" cy="76" rx="6" ry="3.5" fill="#fda4af" opacity="0.32" />

        {/* Eyebrows */}
        <path d="M52 57 Q58 54.5 64 56.5" stroke="#9e7b52" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M76 56.5 Q82 54.5 88 57" stroke="#9e7b52" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* Eyes */}
        <circle cx="58" cy="64" r="3.1" fill="#1e3a5f" />
        <circle cx="82" cy="64" r="3.1" fill="#1e3a5f" />
        <circle cx="59" cy="63" r="1" fill="#ffffff" />
        <circle cx="83" cy="63" r="1" fill="#ffffff" />

        {/* Nose */}
        <path d="M70 65 L69 75 Q70 77 72.5 75" stroke="#d4a07e" strokeWidth="1.8" strokeLinecap="round" fill="none" />

        {/* Bright smile */}
        <path d="M60 83 Q70 92 80 83" stroke="#9f1239" strokeWidth="2.2" strokeLinecap="round" fill="#ffffff" />
      </svg>
    );
  }

  if (persona.id === 'maja') {
    return (
      <svg
        viewBox="0 0 140 165"
        className="w-full h-full object-cover"
        role="img"
        aria-label={`${persona.name} portrait`}
      >
        <defs>
          <linearGradient id="majaBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f3b8a4" />
            <stop offset="55%" stopColor="#dce8e4" />
            <stop offset="100%" stopColor="#7caaa5" />
          </linearGradient>
          <linearGradient id="majaSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f9dcc8" />
            <stop offset="100%" stopColor="#e9b99d" />
          </linearGradient>
        </defs>
        <rect width="140" height="165" fill="url(#majaBg)" />
        <circle cx="110" cy="30" r="22" fill="#fff7ed" opacity="0.55" />
        <path d="M0 100 L20 82 L39 100 L39 165 L0 165 Z" fill="#557c7b" opacity="0.55" />
        <path d="M94 91 L109 68 L124 91 L124 165 L94 165 Z" fill="#486f70" opacity="0.65" />
        <path d="M44 94 L60 72 L77 94 L77 165 L44 165 Z" fill="#668c86" opacity="0.55" />
        <path d="M15 165 C19 126 41 114 70 114 C99 114 121 126 125 165 Z" fill="#203c48" />
        <path d="M51 116 L70 140 L89 116" fill="#f8f4ee" />
        <path d="M60 116 L70 132 L80 116" fill="#cf715f" />
        <rect x="59" y="96" width="22" height="24" rx="8" fill="#e8b99b" />
        <path d="M39 62 C35 31 52 18 72 18 C94 18 105 36 101 69 L97 118 L84 126 L46 120 L39 62 Z" fill="#38241f" />
        <rect x="42" y="34" width="56" height="73" rx="27" fill="url(#majaSkin)" />
        <path d="M41 62 C41 31 55 20 73 20 C92 20 102 35 100 59 C89 42 76 37 61 43 C52 46 46 53 41 62 Z" fill="#38241f" />
        <path d="M47 57 Q57 52 64 56" stroke="#55352b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M77 56 Q84 52 92 57" stroke="#55352b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <ellipse cx="57" cy="65" rx="3.2" ry="3.6" fill="#31505a" />
        <ellipse cx="83" cy="65" rx="3.2" ry="3.6" fill="#31505a" />
        <circle cx="58" cy="64" r="1" fill="#ffffff" />
        <circle cx="84" cy="64" r="1" fill="#ffffff" />
        <path d="M70 66 L68 76 Q70 78 73 76" stroke="#c58f71" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M59 85 Q70 94 81 85" stroke="#9f4f4c" strokeWidth="2.3" strokeLinecap="round" fill="#ffffff" />
      </svg>
    );
  }

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${persona.avatarBg || 'from-emerald-400 to-teal-600'} flex items-center justify-center text-5xl`}
    >
      {persona.emoji}
    </div>
  );
}
