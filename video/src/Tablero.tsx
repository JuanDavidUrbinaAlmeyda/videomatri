import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/RobotoMono";

const { fontFamily } = loadFont("normal", { weights: ["500", "700"], subsets: ["latin"] });
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const AMBAR = "#ffc531";

// Texto tipo tablero de aeropuerto: cada letra gira hasta asentarse.
export const Flap: React.FC<{ text: string; start: number; color?: string }> = ({ text, start, color = "#f2f2f2" }) => {
  const frame = useCurrentFrame();
  return (
    <span style={{ color, whiteSpace: "pre" }}>
      {text.split("").map((ch, i) => {
        const settle = start + 8 + i * 1.6;
        if (frame < start) return " ";
        if (frame >= settle || ch === " ") return ch;
        return CHARS[Math.floor(random(`${text}-${i}-${Math.floor(frame / 2)}`) * CHARS.length)];
      }).join("")}
    </span>
  );
};

const FILAS = [
  ["06:15", "AV 9312", "BOGOTA", "3", "ABORDANDO"],
  ["06:40", "LA 4108", "CARTAGENA", "5", "A TIEMPO"],
  ["07:05", "AV 8520", "MEDELLIN", "2", "DEMORADO"],
  ["08:12", "LJ 2026", "FELICES PARA SIEMPRE", "8", "A TIEMPO (POR FIN)"],
  ["08:30", "CM 0417", "PANAMA", "6", "A TIEMPO"],
];
const COLS = ["150px", "230px", "1fr", "150px", "470px"];
const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: COLS.join(" "), columnGap: 28, alignItems: "center" };

export const Tablero: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [150, 300], [1, 1.07], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dim = interpolate(frame, [150, 210], [1, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeIn = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #1a2230 0%, #07090d 75%)", fontFamily, opacity: fadeIn }}>
      <AbsoluteFill style={{ padding: "70px 110px", transform: `scale(${zoom})`, transformOrigin: "50% 62%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", color: AMBAR, fontWeight: 700 }}>
          <div style={{ fontSize: 64, letterSpacing: 6 }}>✈ SALIDAS · DEPARTURES</div>
          <div style={{ fontSize: 40, color: "#f2f2f2" }}>08 · 12 · 2026</div>
        </div>
        <div style={{ ...grid, marginTop: 44, paddingBottom: 14, borderBottom: `3px solid ${AMBAR}`, color: "#8c96a6", fontSize: 28, letterSpacing: 3 }}>
          <div>HORA</div><div>VUELO</div><div>DESTINO</div><div>PUERTA</div><div>ESTADO</div>
        </div>
        {FILAS.map((f, r) => {
          const es = f[1] === "LJ 2026";
          const start = 18 + r * 9;
          const blink = es && frame > 150 ? 0.75 + 0.25 * Math.sin(frame / 4) : 1;
          return (
            <div key={r} style={{ ...grid, height: 112, fontSize: 44, fontWeight: 500, borderBottom: "1px solid #222a36",
              opacity: es ? 1 : dim, background: es && frame > 150 ? "rgba(255,197,49,0.09)" : "transparent" }}>
              {f.map((c, i) => (
                <div key={i} style={{ opacity: i === 4 ? blink : 1 }}>
                  <Flap text={c} start={start + i * 5} color={es ? AMBAR : i === 4 && c === "DEMORADO" ? "#ff6b5e" : undefined} />
                </div>
              ))}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
