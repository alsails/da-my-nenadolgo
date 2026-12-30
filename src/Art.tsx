import React, { useState } from "react";
import { actors, type Actor } from "./story";
export const art = import.meta.env.BASE_URL + "art/";
export function Portrait({ actor }: { actor: Actor }) {
  return actor === "system" ? null : (
    <img
      className={"portrait " + actor}
      src={art + actor + ".webp"}
      alt={actors[actor].name}
    />
  );
}
const paths = {
  map: "M12 22S4 14 4 9a8 8 0 1116 0c0 5-8 13-8 13ZM15 9a3 3 0 11-6 0 3 3 0 016 0Z",
  crew: "M12 21H2v-3a5 5 0 0112 0v3H12M12 7a4 4 0 11-8 0 4 4 0 018 0M16 4a3 3 0 010 7m1 3q5 0 5 7h-5",
  log: "M12 6Q8 2 2 4v15q6-2 10 2 4-4 10-2V4q-6-2-10 2v15",
  help: "M22 12a10 10 0 11-20 0 10 10 0 0120 0M17 12a5 5 0 11-10 0 5 5 0 0110 0M5 5l3.5 3.5M19 5l-3.5 3.5M5 19l3.5-3.5M19 19l-3.5-3.5",
  arrow: "M2 12h19m-8-8 8 8-8 8",
  download: "M12 2v13m-5-5 5 5 5-5M3 15v6h18v-6",
  phone: "M3 3h5l2 5-3 3 6 6 3-3 5 2v5Q4 22 3 3Z",
  home: "M2 11 12 2l10 9M5 9v12h14V9M10 21v-7h4v7",
  camera: "M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 11-8 0 4 4 0 018 0",
  turn: "M7 22V10q0-3 3-3h11M16 2l5 5-5 5",
};
export function Icon({ id }: { id: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[id]} />
    </svg>
  );
}
export function Forest() {
  return (
    <svg
      className="forest"
      viewBox="0 0 140 60"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M0 60Q60 47 140 42V60Z" />
      {[14, 24, 44, 35, 55, 32, 19, 45, 58, 27].map((h, i) => (
        <path
          key={i}
          transform={
            "translate(" +
            (15 + i * 13) +
            " " +
            (60 - i - h) +
            ") scale(" +
            h / 50 +
            ")"
          }
          d="M0 0l6 13-3-1 7 11-5-1 8 12-6-2 10 13-15-3v10h-4V42l-15 3 10-13-6 2 8-12-5 1 7-11-3 1Z"
        />
      ))}
    </svg>
  );
}
export function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {Array.from({ length: 34 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 100) + "%",
            animationDelay: -i * 0.71 + "s",
            animationDuration: 4 + (i % 6) + "s",
            width: 2 + (i % 3),
          }}
        />
      ))}
    </div>
  );
}
export function Kia() {
  return (
    <svg
      className="kia"
      viewBox="0 0 46 28"
      shapeRendering="crispEdges"
      aria-label="Белая Kia Rio"
      role="img"
    >
      <path
        fill="#101832"
        d="M2 10h4l4-9h26l4 9h4v15h-2v3h-7v-3H11v3H4v-3H2Z"
      />
      <path fill="#fff5df" d="M4 11h3l4-9h24l4 9h3v11H4Z" />
      <path fill="#192842" d="M9 10l4-6h20l4 6Z" />
      <path fill="#546793" d="M11 9l2-5h10l-6 5Z" />
      <path fill="#aebede" d="M4 18h38v5H4Z" />
      <path fill="#c02713" d="M4 13h11v4H4Zm27 0h11v4H31Z" />
      <path stroke="#ffb747" strokeWidth="2" d="M5 14h8m20 0h8" />
      <path fill="#fff" d="M17 17h12v4H17Z" />
      <path stroke="#172443" d="M21 13h4M6 22h34" />
    </svg>
  );
}
const points = [
  [60, 88],
  [66, 75],
  [24, 60],
  [65, 50],
  [47, 41],
  [76, 32],
  [47, 25],
  [79, 13],
];
const curves = [
  "M60 88",
  "Q80 82 66 75",
  "C56 70 24 67 24 60",
  "C24 53 51 53 65 50",
  "C70 46 43 45 47 41",
  "C52 38 84 37 76 32",
  "C70 28 45 29 47 25",
  "C48 22 94 18 79 13",
];
export type Stop = { name: string; art: number };
export function Journey({
  stops,
  close,
}: {
  stops: Stop[];
  close: () => void;
}) {
  const last = stops.length - 1,
    [index, select] = useState(last);
  const car = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (
      !last ||
      !car.current ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M" + points[last - 1].join(" ") + curves[last]);
    const frames = Array.from({ length: 50 }, (_, i) => {
      const { x, y } = path.getPointAtLength((path.getTotalLength() * i) / 49);
      return { left: x + "%", top: y + "%" };
    });
    const drive = car.current.animate(frames, {
      duration: 1100,
      easing: "ease-in-out",
    });
    return () => drive.cancel();
  }, [last]);
  const route = curves.slice(0, last + 1).join(" ");
  return (
    <div className="journey">
      <div className="mapTitle">
        <h1>Куда едем?</h1>
        <button className="close" aria-label="Закрыть" onClick={close}>
          ×
        </button>
      </div>
      <div className="terrain">
        <Snow />
        <svg className="trail" preserveAspectRatio="none" viewBox="0 0 100 100">
          <path
            d={curves.join(" ")}
            fill="none"
            stroke="#fff1d2"
            strokeWidth=".87"
            opacity=".85"
            strokeLinecap="round"
            strokeDasharray=".2 2.7"
          />
          <path
            d={route}
            fill="none"
            stroke="#ff5429"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeDasharray=".35 2.3"
          />
        </svg>
        {stops.map((stop, i) => (
          <button
            key={i}
            className={"pin " + (i === index ? "selected" : "")}
            style={{ left: points[i][0] + "%", top: points[i][1] + "%" }}
            onClick={() => select(i)}
            aria-label={stop.name}
          >
            <img src={art + stop.art + ".webp"} alt="" />
          </button>
        ))}
        <div
          ref={car}
          className="drive"
          style={{
            left: points[last][0] + "%",
            top: points[last][1] + "%",
            transform:
              "translateX(" + (points[last][0] > 50 ? -48 : 48) + "px)",
          }}
        >
          <Kia />
        </div>
      </div>
      <div className="mapFoot">
        <b>
          {index + 1}. {stops[index].name}
        </b>
        <button className="primary" onClick={close}>
          В путь <Icon id="arrow" />
        </button>
      </div>
    </div>
  );
}
export function Sprite({ kind }: { kind: string }) {
  if (kind === "mower")
    return (
      <svg viewBox="0 0 24 24" shapeRendering="crispEdges">
        <path
          stroke="#233046"
          strokeWidth="2"
          fill="none"
          d="M8 16 17 2h6M16 16l5-14"
        />
        <path fill="#851e19" d="M1 14h21v6H1Z" />
        <path fill="#f3411f" d="M2 13h17v4H2Z" />
        <path fill="#23273b" d="M6 8h10v6H6ZM2 17h6v6H2Zm13 0h6v6h-6Z" />
        <path stroke="#fdd792" strokeWidth="2" d="M7 9h8M4 20h2m11 0h2" />
      </svg>
    );
  if (kind === "flower")
    return (
      <svg viewBox="0 0 24 24" shapeRendering="crispEdges">
        {[
          [5, 7],
          [17, 6],
          [12, 16],
        ].map(([x, y], i) => (
          <g key={i} transform={"translate(" + x + "," + y + ")"}>
            <path stroke="#254b34" strokeWidth="2" d="M0 0v7l-4-3" />
            <path
              fill={i === 1 ? "#fff5cd" : "#ff5140"}
              d="M-2-5h4v3h3v4H2v3h-4V2h-3v-4h3Z"
            />
            <path fill="#ffbf27" d="M-2-2h4v4h-4Z" />
          </g>
        ))}
      </svg>
    );
  return kind === "gem" ? (
    <svg viewBox="0 0 32 32" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#072820" d="M9 0H23L30 7V25L23 32H9L2 25V7Z" />
      <path fill="#21fa78" d="M10 2H22L28 8V24L22 30H10L4 24V8Z" />
      <path fill="#afffa3" d="M10 2H22L19 7H13L8 11L4 8Z" />
      <path fill="#059857" d="M22 2L28 8V24L22 20V11L19 7Z" />
      <path fill="#006342" d="M4 24L10 20H22L28 24L22 30H10Z" />
      <path fill="#66ff9c" d="M4 24L10 20L13 25L10 30Z" />
      <path fill="#0ac858" d="M10 30L13 25H19L22 30Z" />
      <path fill="#004c36" d="M12 6H20L24 10V22L20 26H12L8 22V10Z" />
      <path fill="#00d765" d="M13 8H19L22 11V21L19 24H13L10 21V11Z" />
      <path fill="#009b51" d="M10 21L22 11V21L19 24H13Z" />
      <path fill="#efffdc" d="M9 4H11V7H14V9H11V12H9V9H6V7H9ZM14 3H20V5H14Z" />
    </svg>
  ) : null;
}
