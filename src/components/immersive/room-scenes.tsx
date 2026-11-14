import type { RoomKey } from "@/domain/prefs";

/**
 * Original vector scenes for Notia's rooms (Edinburgh-Gothic academia, Victorian
 * glasshouse). Drawn in code so they are tiny, sharp at any size and themeable.
 * If a painted image exists at /rooms/<room>.jpg it is used instead (see RoomBackdrop).
 */

const W = 1600;
const H = 900;

// Deterministic pseudo-random so server and client render identically.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const SPINES = ["#4a2f22", "#5b3a24", "#3c3a2a", "#2f3b33", "#5a4630", "#6b4a2c", "#3a2a2a", "#4d4a38", "#2c3138", "#6a5a3c"];

function Bookcase({ x, y, w, h, seed, shelves = 5 }: { x: number; y: number; w: number; h: number; seed: number; shelves?: number }) {
  const r = rng(seed);
  const sh = h / shelves;
  const books: React.ReactNode[] = [];
  for (let s = 0; s < shelves; s++) {
    let bx = x + 8;
    while (bx < x + w - 14) {
      const bw = 9 + r() * 13;
      const bh = sh * (0.55 + r() * 0.3);
      const lean = r() > 0.93 ? 6 : 0;
      books.push(
        <rect key={`${s}-${bx}`} x={bx} y={y + (s + 1) * sh - bh - 5} width={bw} height={bh} fill={SPINES[Math.floor(r() * SPINES.length)]} opacity={0.75 + r() * 0.25} transform={lean ? `rotate(${lean} ${bx} ${y + (s + 1) * sh - 5})` : undefined} />,
      );
      bx += bw + 1.5 + (r() > 0.9 ? 14 : 0);
    }
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#1a120b" />
      {books}
      {Array.from({ length: shelves + 1 }, (_, i) => (
        <rect key={i} x={x} y={y + i * sh - 4} width={w} height={6} fill="#2a1c11" />
      ))}
      <rect x={x} y={y} width={5} height={h} fill="#2a1c11" />
      <rect x={x + w - 5} y={y} width={5} height={h} fill="#2a1c11" />
    </g>
  );
}

/** Pointed Gothic window with tracery; `sky` is a gradient id. */
function GothicWindow({ x, y, w, h, sky, id }: { x: number; y: number; w: number; h: number; sky: string; id: string }) {
  const arch = h * 0.32;
  const d = `M${x} ${y + h} L${x} ${y + arch} Q${x} ${y} ${x + w / 2} ${y - arch * 0.25} Q${x + w} ${y} ${x + w} ${y + arch} L${x + w} ${y + h} Z`;
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill={`url(#${sky})`} />
      <g clipPath={`url(#${id})`} stroke="#15100b" strokeWidth={5} fill="none">
        <line x1={x + w / 2} y1={y - arch} x2={x + w / 2} y2={y + h} />
        {[0.38, 0.6, 0.82].map((t) => (
          <line key={t} x1={x} y1={y + h * t} x2={x + w} y2={y + h * t} strokeWidth={3} />
        ))}
        <circle cx={x + w / 2} cy={y + arch * 0.75} r={w * 0.2} />
        <path d={`M${x} ${y + arch * 1.6} Q${x + w / 4} ${y + arch * 0.7} ${x + w / 2} ${y + arch * 1.6} Q${x + (3 * w) / 4} ${y + arch * 0.7} ${x + w} ${y + arch * 1.6}`} />
      </g>
      <path d={d} fill="none" stroke="#0f0b07" strokeWidth={12} />
      <path d={d} fill="none" stroke="#3a2c1e" strokeWidth={3} opacity={0.6} />
    </g>
  );
}

function Lamp({ x, y, glow = "#e9b85a", shade = "#3f5a44" }: { x: number; y: number; glow?: string; shade?: string }) {
  return (
    <g>
      <circle className="fx-candle" cx={x} cy={y} r={150} fill={glow} opacity={0.2} filter="url(#blur40)" />
      <circle className="fx-candle" cx={x} cy={y + 6} r={48} fill="#ffe2a0" opacity={0.55} filter="url(#blur12)" />
      <rect x={x - 2.5} y={y + 8} width={5} height={46} fill="#8a6a34" />
      <ellipse cx={x} cy={y + 56} rx={22} ry={5} fill="#6a5028" />
      <path d={`M${x - 34} ${y + 10} Q${x} ${y - 26} ${x + 34} ${y + 10} Z`} fill={shade} />
      <path d={`M${x - 34} ${y + 10} L${x + 34} ${y + 10}`} stroke="#c9a961" strokeWidth={2} />
    </g>
  );
}

function Candle({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle className="fx-candle" cx={x} cy={y - 14} r={70} fill="#f0b860" opacity={0.22} filter="url(#blur40)" />
      <rect x={x - 4} y={y} width={8} height={34} fill="#e8dcc0" />
      <path className="fx-candle" d={`M${x} ${y - 20} Q${x + 7} ${y - 6} ${x} ${y} Q${x - 7} ${y - 6} ${x} ${y - 20} Z`} fill="#ffd27a" />
    </g>
  );
}

function Defs() {
  return (
    <defs>
      <filter id="blur40" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="40" />
      </filter>
      <filter id="blur12" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="12" />
      </filter>
      <filter id="blur3">
        <feGaussianBlur stdDeviation="3" />
      </filter>
      <linearGradient id="skyOvercast" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9aa7a8" />
        <stop offset="0.6" stopColor="#6f7f7c" />
        <stop offset="1" stopColor="#3f4b45" />
      </linearGradient>
      <linearGradient id="skyDusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1a2233" />
        <stop offset="0.7" stopColor="#3a4258" />
        <stop offset="1" stopColor="#7a6a5c" />
      </linearGradient>
      <linearGradient id="skyMist" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6f8271" />
        <stop offset="0.55" stopColor="#465a47" />
        <stop offset="1" stopColor="#1f2c22" />
      </linearGradient>
      <linearGradient id="wallUmber" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1c1610" />
        <stop offset="1" stopColor="#2a2016" />
      </linearGradient>
      <linearGradient id="floorWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2b1e13" />
        <stop offset="1" stopColor="#120c07" />
      </linearGradient>
      <linearGradient id="lightShaft" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="#dfe6c8" stopOpacity="0.28" />
        <stop offset="1" stopColor="#dfe6c8" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

function Hall() {
  return (
    <>
      <rect width={W} height={H} fill="url(#wallUmber)" />
      {/* vault ribs */}
      <g stroke="#0e0a06" strokeWidth={16} fill="none" opacity={0.9}>
        <path d="M-40 420 Q400 -160 800 60 Q1200 -160 1640 420" />
        <path d="M250 520 Q800 -260 1350 520" opacity={0.6} />
      </g>
      <GothicWindow id="hw1" x={640} y={150} w={320} h={470} sky="skyOvercast" />
      <GothicWindow id="hw2" x={330} y={210} w={210} h={410} sky="skyOvercast" />
      <GothicWindow id="hw3" x={1060} y={210} w={210} h={410} sky="skyOvercast" />
      <polygon points="640,620 960,620 1180,900 420,900" fill="url(#lightShaft)" />
      <Bookcase x={0} y={170} w={270} h={500} seed={11} shelves={6} />
      <Bookcase x={1330} y={170} w={270} h={500} seed={29} shelves={6} />
      <rect y={640} width={W} height={260} fill="url(#floorWood)" />
      {/* long desks */}
      <path d="M120 760 L1480 760 L1600 900 L0 900 Z" fill="#20150c" />
      <rect x={120} y={752} width={1360} height={10} fill="#3a2716" />
      <Lamp x={380} y={690} />
      <Lamp x={800} y={690} />
      <Lamp x={1220} y={690} />
      <Candle x={590} y={716} />
      <Candle x={1010} y={716} />
    </>
  );
}

function Library() {
  return (
    <>
      <rect width={W} height={H} fill="#17110b" />
      <Bookcase x={40} y={60} w={420} h={300} seed={3} shelves={4} />
      <Bookcase x={500} y={60} w={240} h={300} seed={5} shelves={4} />
      <Bookcase x={860} y={60} w={240} h={300} seed={7} shelves={4} />
      <Bookcase x={1140} y={60} w={420} h={300} seed={9} shelves={4} />
      {/* gallery rail */}
      <rect x={0} y={362} width={W} height={14} fill="#2c1d10" />
      <g stroke="#3a2a18" strokeWidth={3}>
        {Array.from({ length: 54 }, (_, i) => (
          <line key={i} x1={i * 30 + 8} y1={376} x2={i * 30 + 8} y2={420} />
        ))}
      </g>
      <rect x={0} y={418} width={W} height={8} fill="#2c1d10" />
      <Bookcase x={40} y={440} w={420} h={300} seed={13} shelves={4} />
      <Bookcase x={1140} y={440} w={420} h={300} seed={17} shelves={4} />
      <GothicWindow id="lw1" x={690} y={90} w={220} h={560} sky="skyOvercast" />
      <polygon points="690,650 910,650 1150,900 520,900" fill="url(#lightShaft)" />
      {/* rolling ladder */}
      <g stroke="#4a3520" strokeWidth={6} opacity={0.9}>
        <line x1={300} y1={440} x2={250} y2={760} />
        <line x1={345} y1={440} x2={295} y2={760} />
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1={296 - i * 6.2} y1={470 + i * 36} x2={340 - i * 6.2} y2={470 + i * 36} strokeWidth={4} />
        ))}
      </g>
      <rect y={740} width={W} height={160} fill="url(#floorWood)" />
      <path d="M520 800 L1080 800 L1160 900 L440 900 Z" fill="#20150c" />
      <Lamp x={660} y={742} />
      <Lamp x={940} y={742} />
      {/* bust */}
      <g fill="#b9ae98" opacity={0.75}>
        <circle cx={1210} cy={690} r={20} />
        <path d="M1184 742 Q1210 700 1236 742 Z" />
        <rect x={1190} y={742} width={40} height={14} />
      </g>
    </>
  );
}

function Observatory() {
  const r = rng(77);
  return (
    <>
      <rect width={W} height={H} fill="#12131a" />
      {/* dome */}
      <path d="M100 620 Q100 40 800 40 Q1500 40 1500 620 Z" fill="#1c1d27" />
      <path d="M690 44 L910 44 L960 620 L640 620 Z" fill="url(#skyDusk)" />
      {Array.from({ length: 46 }, (_, i) => (
        <circle key={i} cx={660 + r() * 280} cy={70 + r() * 430} r={0.8 + r() * 1.6} fill="#f4ead0" opacity={0.4 + r() * 0.6} />
      ))}
      <g stroke="#0c0d12" strokeWidth={7} fill="none" opacity={0.85}>
        {[250, 400, 550, 1050, 1200, 1350].map((x) => (
          <path key={x} d={`M${x} 620 Q${x + (800 - x) * 0.25} 120 800 44`} />
        ))}
        <path d="M100 620 Q100 40 800 40 Q1500 40 1500 620" strokeWidth={12} />
      </g>
      <rect y={620} width={W} height={280} fill="#17120d" />
      <rect y={612} width={W} height={12} fill="#2a2018" />
      {/* telescope */}
      <g>
        <path d="M720 640 L1020 250 L1058 280 L770 668 Z" fill="#8a6a34" />
        <path d="M1020 250 L1058 280 L1098 232 L1052 198 Z" fill="#a8843f" />
        <rect x={742} y={600} width={26} height={170} fill="#3a2a18" />
        <path d="M650 800 L755 700 L860 800 Z" fill="#2a1e12" />
        <circle cx={755} cy={640} r={24} fill="#6a5028" />
      </g>
      {/* desk with instruments */}
      <path d="M980 770 L1500 770 L1600 900 L900 900 Z" fill="#20150c" />
      <circle cx={1180} cy={730} r={36} fill="none" stroke="#b8975a" strokeWidth={5} />
      <ellipse cx={1180} cy={730} rx={36} ry={12} fill="none" stroke="#b8975a" strokeWidth={3} />
      <rect x={1176} y={766} width={8} height={10} fill="#8a6a34" />
      <Lamp x={1380} y={706} shade="#4a3a5a" />
      <Candle x={320} y={600} />
    </>
  );
}

function Desk() {
  return (
    <>
      <rect width={W} height={H} fill="url(#wallUmber)" />
      <GothicWindow id="dw1" x={140} y={60} w={520} h={640} sky="skyOvercast" />
      <polygon points="140,700 660,700 1100,900 60,900" fill="url(#lightShaft)" />
      <Bookcase x={1120} y={90} w={480} h={420} seed={41} shelves={5} />
      {/* desk surface */}
      <path d="M0 690 L1600 690 L1600 900 L0 900 Z" fill="#24170c" />
      <rect y={684} width={W} height={10} fill="#3d2815" />
      {/* books stack */}
      <g>
        <rect x={820} y={650} width={210} height={26} fill="#4a2f22" />
        <rect x={835} y={626} width={190} height={24} fill="#2f3b33" />
        <rect x={826} y={604} width={200} height={22} fill="#6b4a2c" />
        <rect x={826} y={604} width={10} height={22} fill="#c9a961" opacity={0.6} />
      </g>
      {/* open book */}
      <g>
        <path d="M430 700 Q540 668 650 700 L650 760 Q540 730 430 760 Z" fill="#e6dcc2" opacity={0.92} />
        <path d="M650 700 Q760 668 870 700 L870 760 Q760 730 650 760 Z" fill="#d9cfb4" opacity={0.92} />
        <g stroke="#8a7f68" strokeWidth={1.5} opacity={0.7}>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M455 ${712 + i * 10} Q540 ${690 + i * 10} 630 ${712 + i * 10} M670 ${712 + i * 10} Q760 ${690 + i * 10} 850 ${712 + i * 10}`} fill="none" />
          ))}
        </g>
      </g>
      <Lamp x={1180} y={600} />
      {/* small anthurium in a pot */}
      <g>
        <path d="M1400 690 L1470 690 L1460 640 L1410 640 Z" fill="#8d5a3d" />
        <path d="M1435 640 Q1420 590 1390 570" stroke="#2e4a35" strokeWidth={4} fill="none" />
        <path d="M1435 640 Q1450 580 1482 560" stroke="#2e4a35" strokeWidth={4} fill="none" />
        <path d="M1390 570 q-34 -8 -26 -44 q32 -4 42 22 q4 14 -16 22 Z" fill="#35583f" />
        <path d="M1482 560 q34 -10 24 -46 q-32 -2 -40 24 q-2 14 16 22 Z" fill="#2d4c38" />
      </g>
      <Candle x={300} y={650} />
    </>
  );
}

function Conservatory() {
  const panes: React.ReactNode[] = [];
  for (let i = 0; i <= 16; i++) panes.push(<line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={640} />);
  return (
    <>
      <rect width={W} height={H} fill="url(#skyMist)" />
      {/* misty foliage outside the glass */}
      <g filter="url(#blur12)" opacity={0.55}>
        <ellipse cx={200} cy={520} rx={260} ry={190} fill="#2f4a33" />
        <ellipse cx={1400} cy={500} rx={280} ry={210} fill="#2b4630" />
        <ellipse cx={800} cy={600} rx={420} ry={120} fill="#3a5a3c" />
      </g>
      {/* glass + iron frame */}
      <g stroke="#0c100c" strokeWidth={5} opacity={0.92}>
        {panes}
        <line x1={0} y1={420} x2={W} y2={420} strokeWidth={8} />
        <line x1={0} y1={640} x2={W} y2={640} strokeWidth={12} />
      </g>
      {/* gable roof ribs and Gothic arches */}
      <g stroke="#0a0d0a" strokeWidth={14} fill="none">
        <path d="M-20 300 L800 -60 L1620 300" />
        <path d="M-20 420 Q200 150 400 420 Q600 150 800 420 Q1000 150 1200 420 Q1400 150 1620 420" strokeWidth={9} />
      </g>
      <g stroke="#0a0d0a" strokeWidth={4} fill="none" opacity={0.9}>
        {[200, 600, 1000, 1400].map((x) => (
          <g key={x}>
            <circle cx={x} cy={300} r={34} />
            <path d={`M${x - 34} 300 Q${x} 250 ${x + 34} 300 M${x} 266 L${x} 334`} />
          </g>
        ))}
      </g>
      <polygon points="560,0 1040,0 1300,900 300,900" fill="url(#lightShaft)" opacity={0.45} />
      {/* hanging lanterns */}
      {[330, 1270].map((x) => (
        <g key={x}>
          <line x1={x} y1={0} x2={x} y2={210} stroke="#0a0d0a" strokeWidth={3} />
          <circle className="fx-candle" cx={x} cy={240} r={90} fill="#f0c06a" opacity={0.2} filter="url(#blur40)" />
          <path d={`M${x - 20} 214 L${x + 20} 214 L${x + 14} 262 L${x - 14} 262 Z`} fill="#f3d187" opacity={0.75} />
          <path d={`M${x - 24} 214 L${x} 196 L${x + 24} 214 Z M${x - 16} 262 L${x + 16} 262 L${x} 274 Z`} fill="#0a0d0a" />
        </g>
      ))}
      {/* stone floor */}
      <rect y={640} width={W} height={260} fill="#191b16" />
      <g stroke="#15170f" strokeWidth={2} opacity={0.7}>
        {[690, 750, 820].map((y) => (
          <line key={y} x1={0} y1={y} x2={W} y2={y} />
        ))}
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={i * 140 - 40} y1={640} x2={i * 180 - 240} y2={900} />
        ))}
      </g>
      {/* edge foliage silhouettes */}
      <g fill="#14231a" opacity={0.95}>
        <path d="M0 900 L0 520 q70 40 60 150 q80 -90 150 -40 q-80 30 -90 120 q90 -40 150 20 q-110 10 -150 150 Z" />
        <path d="M1600 900 L1600 500 q-80 50 -64 160 q-80 -90 -150 -36 q84 28 92 120 q-90 -40 -150 22 q112 8 150 134 Z" />
      </g>
    </>
  );
}

function Archive() {
  const drawers: React.ReactNode[] = [];
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < 9; c++)
      drawers.push(
        <g key={`${r}-${c}`}>
          <rect x={90 + c * 68} y={150 + r * 62} width={60} height={54} fill="#2a1c11" stroke="#120c07" strokeWidth={2} />
          <rect x={108 + c * 68} y={166 + r * 62} width={24} height={12} fill="#d9cfb4" opacity={0.55} />
          <circle cx={120 + c * 68} cy={190 + r * 62} r={3.5} fill="#b8975a" />
        </g>,
      );
  return (
    <>
      <rect width={W} height={H} fill="url(#wallUmber)" />
      <path d="M-40 380 Q800 -220 1640 380" stroke="#0e0a06" strokeWidth={18} fill="none" />
      {drawers}
      <GothicWindow id="aw1" x={850} y={140} w={200} h={380} sky="skyOvercast" />
      <Bookcase x={1150} y={120} w={420} h={480} seed={61} shelves={6} />
      <rect y={640} width={W} height={260} fill="url(#floorWood)" />
      <path d="M560 770 L1240 770 L1340 900 L460 900 Z" fill="#20150c" />
      <g>
        <path d="M800 772 Q880 752 960 772 L960 806 Q880 788 800 806 Z" fill="#e6dcc2" opacity={0.9} />
        <path d="M960 772 Q1040 752 1120 772 L1120 806 Q1040 788 960 806 Z" fill="#d9cfb4" opacity={0.9} />
      </g>
      <Lamp x={700} y={708} />
    </>
  );
}

function Chamber() {
  return (
    <>
      <rect width={W} height={H} fill="#15110c" />
      <GothicWindow id="cw1" x={250} y={120} w={240} h={500} sky="skyOvercast" />
      <GothicWindow id="cw2" x={680} y={90} w={240} h={530} sky="skyOvercast" />
      <GothicWindow id="cw3" x={1110} y={120} w={240} h={500} sky="skyOvercast" />
      <rect y={640} width={W} height={260} fill="url(#floorWood)" />
      <path d="M380 760 L1220 760 L1340 900 L260 900 Z" fill="#20150c" />
      <rect x={380} y={752} width={840} height={10} fill="#3a2716" />
      <Candle x={560} y={716} />
      <Candle x={1040} y={716} />
      <path d="M720 764 L880 764 L900 800 L700 800 Z" fill="#e6dcc2" opacity={0.85} />
    </>
  );
}

const SCENES: Record<string, () => React.ReactNode> = { hall: Hall, library: Library, observatory: Observatory, desk: Desk, conservatory: Conservatory, archive: Archive, chamber: Chamber };
const ALIAS: Partial<Record<RoomKey, string>> = { record: "observatory", study: "desk" };

export const sceneKeyFor = (room: RoomKey) => ALIAS[room] ?? room;

export function RoomScene({ room, className }: { room: RoomKey; className?: string }) {
  const Scene = SCENES[sceneKeyFor(room)] ?? Hall;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <Defs />
      <Scene />
    </svg>
  );
}
