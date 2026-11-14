"use client";

import { usePathname } from "next/navigation";
import { roomForPath } from "@/domain/prefs";
import { usePrefs } from "@/components/prefs-provider";
import { RoomScene, sceneKeyFor } from "./room-scenes";

const MOTES = [
  [18, 30, 0], [32, 55, 3], [47, 22, 6], [58, 48, 1.5], [66, 30, 8], [74, 60, 4.5], [41, 68, 10], [85, 40, 7],
];

/**
 * The room behind the interface (Immersive mode only). Purely decorative and
 * aria-hidden. `paintings` lists rooms that have a painted image in /public/rooms.
 */
export function RoomBackdrop({ paintings }: { paintings: string[] }) {
  const path = usePathname();
  const { prefs } = usePrefs();
  if (prefs.mode !== "immersive") return null;
  const room = roomForPath(path);
  const scene = sceneKeyFor(room);
  const rainy = scene !== "observatory" && scene !== "archive";
  return (
    <div className="room-backdrop" aria-hidden>
      <div className="room-drift">
        {paintings.includes(scene) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={scene} src={`/rooms/${scene}.jpg`} alt="" className="room-art object-cover" />
        ) : (
          <RoomScene key={scene} room={room} className="room-art" />
        )}
      </div>
      <div className="room-fx">
        {rainy && <div className="fx-rain" />}
        {MOTES.map(([l, t, d], i) => (
          <span key={i} className="fx-mote" style={{ left: `${l}%`, top: `${t}%`, animationDelay: `${d}s` }} />
        ))}
      </div>
      <div className="room-vignette" />
      <div className="room-grain" />
    </div>
  );
}
