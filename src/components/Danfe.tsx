/** The danfe (Himalayan monal), drawn from its real colours: green head and wire crest, blue eye patch, copper neck,
 *  gold-green shoulder, blue-violet wing, white rump and rufous tail. It stands on y=430 of a 700 x 440 drawing. */
export function Danfe(props: React.SVGProps<SVGGElement>) {
  const crest = [[-46, 12], [-28, 0], [-8, -6], [13, -5], [33, 3], [50, 17]];
  return (
    <g {...props}>
      <defs>
        <linearGradient id="d-tail" x1="0" x2="1"><stop offset="0" stopColor="#a8481d" /><stop offset="1" stopColor="#d9803f" /></linearGradient>
        <linearGradient id="d-wing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#15808c" /><stop offset=".45" stopColor="#2b4bb0" /><stop offset="1" stopColor="#3a2a86" /></linearGradient>
        <linearGradient id="d-neck" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stopColor="#c2471c" /><stop offset=".55" stopColor="#d98a2b" /><stop offset="1" stopColor="#5f9a3c" /></linearGradient>
        <linearGradient id="d-head" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1fa36f" /><stop offset="1" stopColor="#0a5f55" /></linearGradient>
        <clipPath id="d-body"><path d="M196 172C176 240 190 318 262 352C340 384 440 356 500 286C470 226 400 196 330 190C290 184 262 150 254 120Z" /></clipPath>
      </defs>
      <g stroke="#6d6a78" strokeWidth="9" strokeLinecap="round" fill="none">
        <path d="M300 350L292 424M292 426H258M292 426L270 434M292 426L312 430" />
        <path d="M358 350L364 424M364 426H330M364 426L342 434M364 426L384 430" />
      </g>
      <path d="M452 262C540 262 640 288 690 330C700 344 694 356 680 358C600 368 510 346 440 314Z" fill="url(#d-tail)" />
      <path d="M470 288C550 300 620 316 684 344M462 304C540 326 600 340 662 352M480 274C560 282 630 300 688 332" stroke="#7d3212" strokeWidth="3" fill="none" opacity=".6" />
      <path d="M196 172C176 240 190 318 262 352C340 384 440 356 500 286C470 226 400 196 330 190C290 184 262 150 254 120Z" fill="#141a3d" />
      <g clipPath="url(#d-body)">
        <path d="M180 180C170 260 200 350 300 370L240 380L150 300Z" fill="#26306b" />
        <path d="M418 214C462 224 496 252 520 292L462 326C440 290 424 250 418 214Z" fill="#fff6ea" />
      </g>
      <path d="M262 214C320 176 410 200 462 262C492 292 520 300 548 306C500 336 420 338 350 316C290 296 254 260 262 214Z" fill="url(#d-wing)" />
      <g fill="none" stroke="#8fd3e8" strokeWidth="3.5" strokeLinecap="round" opacity=".75">
        <path d="M286 238q12 20 32 14q10 20 32 12q12 18 34 9q12 16 34 7" />
        <path d="M296 268q14 16 32 10q12 17 33 9q14 15 34 7q14 12 32 5" />
        <path d="M340 304C400 322 460 322 516 308M400 296C440 306 480 306 520 304" opacity=".7" />
      </g>
      <path d="M190 108C168 150 176 196 204 226C250 262 330 252 372 214C322 206 282 170 262 104Z" fill="url(#d-neck)" />
      <path d="M190 118C172 156 180 200 210 232C222 214 226 176 214 138Z" fill="#0d6d5f" />
      <g fill="none" stroke="#ffd98f" strokeWidth="3" strokeLinecap="round" opacity=".7">
        <path d="M232 158q8 14 22 8M240 188q9 14 24 7q8 12 22 6M250 216q10 12 26 5q10 10 26 3q10 7 22 1" />
      </g>
      <g stroke="#137a5c" strokeWidth="4" fill="none" strokeLinecap="round">
        {crest.map(([x, y], i) => <path key={i} d={`M${222 + i * 3} 66Q${226 + x * 0.35} 34 ${238 + x} ${y}`} />)}
      </g>
      {crest.map(([x, y], i) => (
        <ellipse key={i} cx={238 + x} cy={y - 5} rx="6.5" ry="11" fill={i % 2 ? "#1fa36f" : "#1597a0"}
          transform={`rotate(${x * 0.8} ${238 + x} ${y})`} />
      ))}
      <path d="M176 92C182 60 226 48 252 74C272 98 266 134 236 142C204 148 170 130 176 92Z" fill="url(#d-head)" />
      <path d="M182 90C164 90 148 100 143 121C156 117 168 117 183 117Z" fill="#4b4655" />
      <path d="M182 90C166 90 153 97 147 109C159 102 170 101 182 101Z" fill="#8d8797" />
      <path d="M184 96C196 80 226 82 236 100C226 118 198 120 184 106Z" fill="#55c4dc" />
      <circle cx="209" cy="99" r="8.5" fill="#1b1230" /><circle cx="206" cy="96" r="2.6" fill="#fff" />
    </g>
  );
}

export function HeroScene() {
  return (
    <svg className="scene" viewBox="0 0 1440 760" preserveAspectRatio="xMaxYMax slice" role="img"
      aria-label="Illustration of a danfe, the Himalayan monal, standing on a rock in front of snowy mountains">
      <defs>
        <linearGradient id="h-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6b981" /><stop offset=".7" stopColor="#fde3bd" /></linearGradient>
        <linearGradient id="h-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8e9fd6" /><stop offset="1" stopColor="#c3c4df" /></linearGradient>
      </defs>
      <rect width="1440" height="760" fill="url(#h-sky)" />
      <circle cx="772" cy="330" r="62" fill="#fff3d9" />
      <path d="M0 540L150 470L260 500L430 425L520 470L650 405L760 440L850 350L1010 176L1130 300L1220 252L1440 420V760H0Z" fill="url(#h-far)" />
      <path d="M1010 176L1130 300L1096 292L1068 330L1034 284L1000 322L966 268L930 292ZM650 405L720 427L694 430L668 444L644 428L608 426ZM430 425L484 452L452 448L430 460L404 446L374 450Z" fill="#fffaf0" />
      <path d="M1010 176L1130 300L1096 292L1068 330L1044 268ZM650 405L720 427L694 430ZM430 425L484 452L452 448Z" fill="#dfe1f3" />
      <path d="M0 590C130 500 230 540 340 480C460 420 560 520 700 500C850 470 930 400 1060 440C1200 480 1300 420 1440 470V760H0Z" fill="#5470b8" />
      <path d="M0 640C180 570 300 620 470 580C640 540 740 610 900 580C1090 540 1240 580 1440 540V760H0Z" fill="#2f4797" />
      <path d="M700 760C760 690 850 672 940 664C1010 640 1130 640 1230 652C1320 656 1390 640 1440 650V760Z" fill="#101a4a" />
      <path d="M940 664C1010 640 1130 640 1230 652C1180 672 1010 676 940 664Z" fill="#33448f" />
      <g fill="#101a4a"><path d="M0 700C140 660 260 700 420 690C560 684 640 720 760 720V760H0Z" /></g>
      <Danfe transform="translate(740 206) scale(1.03)" />
      <g>
        {[[1310, 640, 1], [1375, 610, 1.25], [1425, 650, 0.9], [905, 706, 0.8], [850, 730, 0.95]].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M0 10Q-40 8 -52 34Q-20 36 0 14Q20 40 52 32Q40 6 0 10ZM0 10Q-10 40 6 60Q18 36 0 10Z" fill="#1d6b55" />
            {[[-16, 0], [14, -2], [0, -18], [-2, 6]].map(([a, b], j) => <circle key={j} cx={a} cy={b} r="16" fill={j % 2 ? "#d9354f" : "#b8203f"} />)}
            <circle cx="0" cy="-4" r="5" fill="#ffd9c2" />
          </g>
        ))}
      </g>
    </svg>
  );
}
