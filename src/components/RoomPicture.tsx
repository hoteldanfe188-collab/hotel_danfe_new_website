import type { Room } from "@/lib/hotel";

const palettes = [
  { wall: "#0f7470", floor: "#0a5552", cover: "#d9803f", fold: "#b8431a", wood: "#6b3418" },
  { wall: "#2f4797", floor: "#1d2f70", cover: "#55b9c9", fold: "#15808c", wood: "#53331f" },
  { wall: "#b8431a", floor: "#8c3012", cover: "#2f4797", fold: "#1d2f70", wood: "#4c2413" },
];

/** The first uploaded photo of a room, or a plain drawing until there is one. */
export function RoomPicture({ room, index = 0 }: { room: Room; index?: number }) {
  const photo = room.photos[0];
  // Photos are already small and come from our own address, so next/image is not needed.
  if (photo) return <img className="picture" src={`/photos/${photo.id}`} alt={photo.alt} />;
  const c = palettes[index % palettes.length];
  const twin = room.beds.startsWith("2");
  const beds = twin ? [[90, 190], [330, 190]] : room.max_guests > 3 ? [[50, 280], [370, 170]] : [[150, 310]];
  return (
    <svg className="picture" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Drawing standing in for a photo of the ${room.name.toLowerCase()}`}>
      <rect width="600" height="420" fill={c.wall} /><rect y="340" width="600" height="80" fill={c.floor} />
      <g transform="translate(190 36)">
        <rect x="-10" y="-10" width="240" height="160" fill={c.wood} /><rect width="220" height="140" fill="#f8cf9f" />
        <circle cx="160" cy="40" r="17" fill="#fff3d9" />
        <path d="M0 100L50 50L85 82L125 36L170 84L220 58V140H0Z" fill="#8e9fd6" /><path d="M125 36L147 60L132 57L122 68L108 56Z" fill="#fff" />
        <path d="M0 122Q60 88 120 110T220 100V140H0Z" fill="#2f4797" /><path d="M107 0h6v140h-6z" fill={c.wood} />
      </g>
      {beds.map(([x, w], i) => (
        <g key={i} transform={`translate(${x} 214)`}>
          <path d={`M0 150V14Q0 0 14 0H${w - 14}Q${w} 0 ${w} 14V150Z`} fill={c.wood} />
          <rect x="8" y="62" width={w - 16} height="100" rx="8" fill="#fff" />
          {(w > 200 ? [20, w / 2 + 6] : [30]).map((p, j) => <rect key={j} x={p} y="38" width={w > 200 ? w / 2 - 26 : w - 60} height="42" rx="14" fill={j ? "#eceef8" : "#f6f7fc"} />)}
          <path d={`M2 100Q${w / 2} 88 ${w - 2} 100V176H2Z`} fill={c.cover} /><path d={`M2 100Q${w / 2} 88 ${w - 2} 100V120Q${w / 2} 108 2 120Z`} fill={c.fold} />
        </g>
      ))}
    </svg>
  );
}
