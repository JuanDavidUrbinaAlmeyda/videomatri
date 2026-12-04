import React from "react";
import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as mono } from "@remotion/google-fonts/RobotoMono";
import { loadFont as serif } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as script } from "@remotion/google-fonts/GreatVibes";
import { Flap, Tablero } from "./Tablero";
import { ETAPAS, FPS, Fondo, LLEGADA, MARCHA_FROM, SEGS, Seg, TOTAL, VOCES } from "./timeline";
import mediaJson from "./media.json";

const MONO = mono("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
const SERIF = serif("italic", { weights: ["400", "600"], subsets: ["latin"] }).fontFamily;
const SCRIPT = script("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const ORO = "#e6c47a";
const MEDIA = mediaJson as Record<string, { w: number; h: number; v: boolean; d: number }>;
const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// Desde qué segundo arranca cada clip y a qué velocidad.
const CLIP: Record<string, { ini?: number; vel?: number }> = { V04: { ini: 14 }, V09: { ini: 18 }, V12: { vel: 0.65 }, V05: { vel: 0.85 }, V02: { vel: 0.9 } };

const Tarjeta: React.FC<{ id: string; i: number; n: number; durF: number }> = ({ id, i, n, durF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = MEDIA[id];
  const s = Math.min((n === 1 ? 1180 : 800) / m.w, 730 / m.h);
  const ent = spring({ frame: frame - i * 7, fps, config: { damping: 200 } });
  const sal = interpolate(frame, [durF - 12, durF], [1, 0], C);
  const kb = interpolate(frame, [0, durF], [1.02, 1.1]);
  const rot = n === 1 ? 0 : i % 2 ? 1.6 : -1.6;
  const fit: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})` };
  const c = CLIP[id] ?? {};
  return (
    <div style={{ width: m.w * s, height: m.h * s, border: "12px solid #fbf8f1", boxShadow: "0 30px 80px rgba(0,0,0,0.55)", overflow: "hidden",
      background: "#111", opacity: ent * sal, transform: `translateY(${(1 - ent) * 70}px) rotate(${rot}deg) scale(${0.93 + 0.07 * ent})` }}>
      {m.v
        ? <OffthreadVideo muted src={staticFile(`media/${id}.mp4`)} trimBefore={Math.round((c.ini ?? 0) * FPS)} playbackRate={c.vel ?? 1} style={fit} />
        : <Img src={staticFile(`media/${id}.jpeg`)} style={fit} />}
    </div>
  );
};

const Pantalla: React.FC<{ ids: string[]; durF: number }> = ({ ids, durF }) => {
  const frame = useCurrentFrame();
  const halo = interpolate(frame, [0, 15, durF - 12, durF], [0, 0.4, 0.4, 0], C);
  const solo = ids.length === 1 && !MEDIA[ids[0]].v;
  return (
    <AbsoluteFill>
      {solo && <Img src={staticFile(`media/${ids[0]}.jpeg`)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) brightness(0.6)", opacity: halo, transform: "scale(1.15)" }} />}
      <AbsoluteFill style={{ top: 110, bottom: 190, height: "auto", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 80 }}>
        {ids.map((id, i) => <Tarjeta key={id} id={id} i={i} n={ids.length} durF={durF} />)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Titulo: React.FC<{ texto: string }> = ({ texto }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 8, 95, 115], [0, 1, 1, 0], C);
  return (
    <div style={{ position: "absolute", top: 118, left: 70, fontFamily: MONO, fontWeight: 700, fontSize: 34, letterSpacing: 5, opacity: o,
      background: "rgba(8,12,20,0.78)", padding: "10px 22px", borderLeft: `5px solid ${ORO}` }}>
      <Flap text={texto} start={4} color={ORO} />
    </div>
  );
};

const Montaje: React.FC<{ seg: Seg }> = ({ seg }) => {
  const p = seg.pantallas ?? [];
  const cada = Math.floor(seg.dur / Math.max(1, p.length));
  return (
    <AbsoluteFill>
      {p.map((ids, i) => {
        const d = i === p.length - 1 ? seg.dur - cada * i : cada;
        return <Sequence key={i} from={cada * i} durationInFrames={d}><Pantalla ids={ids} durF={d} /></Sequence>;
      })}
      {seg.titulo && <Titulo texto={seg.titulo} />}
    </AbsoluteFill>
  );
};

const Homenaje: React.FC<{ durF: number }> = ({ durF }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [25, 70, durF - 45, durF - 10], [0, 1, 1, 0], C);
  const luz = (k: number) => 0.75 + 0.25 * Math.sin(frame / 14 + k * 2);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: o }}>
      <div style={{ display: "flex", gap: 90, marginBottom: 46 }}>
        {[0, 1].map((k) => <div key={k} style={{ width: 18, height: 18, borderRadius: 9, background: "#fff", opacity: luz(k), boxShadow: `0 0 34px 16px rgba(255,236,190,0.85)` }} />)}
      </div>
      <div style={{ fontFamily: SERIF, fontSize: 62, color: "#fff", textAlign: "center", lineHeight: 1.35, textShadow: "0 3px 22px rgba(0,0,0,0.75)" }}>
        Y a quienes hoy nos acompañan<br />desde lo más alto
      </div>
    </AbsoluteFill>
  );
};

const Llegada: React.FC<{ durF: number }> = ({ durF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ent = spring({ frame: frame - 12, fps, config: { damping: 200 }, durationInFrames: 50 });
  const o2 = interpolate(frame, [70, 110], [0, 1], C);
  const fin = interpolate(frame, [durF - 60, durF], [1, 0], C);
  return (
    <AbsoluteFill style={{ opacity: fin }}>
      {Array.from({ length: 38 }).map((_, i) => {
        const x = random(`x${i}`) * 1920, r = 6 + random(`r${i}`) * 22, v = 0.35 + random(`v${i}`) * 0.8;
        const y = 1120 - ((frame * v + random(`y${i}`) * 1200) % 1250);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: r, background: ORO, opacity: 0.1 + random(`o${i}`) * 0.3, filter: "blur(2px)" }} />;
      })}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: ORO, fontWeight: 700 }}>
          <Flap text="✈ LLEGADAS · VUELO LJ 2026 · ATERRIZÓ" start={6} color={ORO} />
        </div>
        <div style={{ fontFamily: SCRIPT, fontSize: 250, color: "#fff", lineHeight: 1.15, marginTop: 10, opacity: ent, transform: `scale(${0.9 + 0.1 * ent})`, textShadow: "0 6px 40px rgba(0,0,0,0.7)" }}>
          Liseth <span style={{ color: ORO }}>&amp;</span> Jhon
        </div>
        <div style={{ opacity: o2, textAlign: "center" }}>
          <div style={{ width: 420, height: 2, background: ORO, margin: "10px auto 26px" }} />
          <div style={{ fontFamily: SERIF, fontSize: 54, color: "#fff" }}>Felices para siempre</div>
          <div style={{ fontFamily: MONO, fontSize: 34, letterSpacing: 10, color: ORO, marginTop: 20 }}>08 · 12 · 2026</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Tramos seguidos con el mismo fondo comparten un solo video continuo.
const TRAMOS = SEGS.reduce<{ fondo: Fondo; from: number; to: number }[]>((a, s) => {
  const u = a[a.length - 1];
  if (u && u.fondo === s.fondo) u.to = s.from + s.dur; else a.push({ fondo: s.fondo, from: s.from, to: s.from + s.dur });
  return a;
}, []).filter((t) => t.fondo !== "ninguno");
const BUCLE: Record<string, number> = { nubes: 19 * FPS, atardecer: 16 * FPS };

const FondoTramo: React.FC<{ fondo: Fondo; durF: number }> = ({ fondo, durF }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 24, durF - 24, durF], [0, 1, 1, 0], C);
  const v = <OffthreadVideo muted src={staticFile(`stock/${fondo}.mp4`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${1.03 + 0.02 * Math.sin(frame / 90)})` }}>
      {BUCLE[fondo] ? <Loop durationInFrames={BUCLE[fondo] - 2}>{v}</Loop> : v}
    </AbsoluteFill>
  );
};

const Hud: React.FC = () => {
  const frame = useCurrentFrame();
  const seg = SEGS.find((s) => frame < s.from + s.dur) ?? LLEGADA;
  if (seg.tipo === "tablero" || seg.tipo === "llegada") return null;
  const de = SEGS.filter((s) => s.etapa === seg.etapa);
  const ini = de[0].from, fin = de[de.length - 1].from + de[de.length - 1].dur;
  const pos = (seg.etapa + (frame - ini) / (fin - ini)) / ETAPAS.length;
  const o = interpolate(frame, [SEGS[1].from, SEGS[1].from + 20, LLEGADA.from - 20, LLEGADA.from], [0, 1, 1, 0], C);
  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 92, opacity: o, fontFamily: MONO, color: "#fff",
      background: "linear-gradient(rgba(5,8,14,0.85), rgba(5,8,14,0))", display: "flex", alignItems: "center", padding: "0 70px", gap: 40, fontSize: 24, letterSpacing: 3 }}>
      <div style={{ color: ORO, fontWeight: 700 }}>VUELO LJ 2026</div>
      <div style={{ flex: 1, position: "relative", height: 40 }}>
        <div style={{ position: "absolute", top: 19, left: 0, right: 0, height: 2, background: "rgba(255,255,255,0.3)" }} />
        <div style={{ position: "absolute", top: 19, left: 0, width: `${pos * 100}%`, height: 2, background: ORO }} />
        <div style={{ position: "absolute", top: -3, left: `${pos * 100}%`, transform: "translateX(-50%)", fontSize: 34, color: ORO }}>✈</div>
      </div>
      <div style={{ fontWeight: 500 }}>{ETAPAS[seg.etapa]} → FELICES PARA SIEMPRE</div>
    </div>
  );
};

const Subtitulo: React.FC = () => {
  const frame = useCurrentFrame();
  const v = VOCES.find((x) => frame >= x.from - 3 && frame < x.from + x.dur + 8);
  if (!v || frame >= LLEGADA.from) return null;
  // Reparte la línea en frases, cada una con tiempo proporcional a su largo.
  const partes = v.texto.replace("L J veinte veintiséis", "LJ 2026").match(/[^.:;]+[.:;!]*\s*/g) ?? [v.texto];
  const grupos: string[] = [];
  for (const p of partes) { const u = grupos.length - 1; if (u >= 0 && (grupos[u] + p).length < 95) grupos[u] += p; else grupos.push(p); }
  const total = grupos.reduce((a, g) => a + g.length, 0);
  let acc = 0, txt = grupos[grupos.length - 1];
  const t = ((frame - v.from) / v.dur) * total;
  for (const g of grupos) { acc += g.length; if (t < acc) { txt = g; break; } }
  return (
    <div style={{ position: "absolute", bottom: 54, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: SERIF, fontSize: 44, color: "#fff", background: "rgba(6,10,18,0.62)", padding: "14px 40px", borderRadius: 10, maxWidth: 1640, textAlign: "center", lineHeight: 1.3 }}>
        {txt.trim()}
      </div>
    </div>
  );
};

// La música baja mientras hay voz y sube en las pausas.
const volCanon = (frame: number) => {
  const dist = Math.min(...VOCES.map((v) => (frame < v.from ? v.from - frame : frame > v.from + v.dur ? frame - v.from - v.dur : 0)));
  const base = interpolate(dist, [0, 18], [0.29, 0.66], C);
  return base * interpolate(frame, [0, 45], [0, 1], C) * interpolate(frame, [MARCHA_FROM - 30, MARCHA_FROM + 15], [1, 0], C);
};

export const Vuelo: React.FC = () => (
  <AbsoluteFill style={{ background: "#05080e" }}>
    <Audio src={staticFile("stock/canon.mp3")} volume={volCanon} />
    <Sequence from={MARCHA_FROM}><Audio src={staticFile("stock/marcha.mp3")} volume={(f) => interpolate(f, [0, 20], [0.5, 1], C)} /></Sequence>
    {VOCES.map((v) => <Sequence key={v.id} from={v.from} durationInFrames={v.dur + 15}><Audio src={staticFile(`voz/${v.id}.mp3`)} /></Sequence>)}
    {TRAMOS.map((t, i) => (
      <Sequence key={i} from={Math.max(0, t.from - 12)} durationInFrames={t.to - t.from + 24}><FondoTramo fondo={t.fondo} durF={t.to - t.from + 24} /></Sequence>
    ))}
    {SEGS.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.dur + (s.tipo === "tablero" ? 15 : 0)}>
        {s.tipo === "tablero" ? <TableroFuera durF={s.dur + 15} />
          : s.tipo === "homenaje" ? <Homenaje durF={s.dur} />
          : s.tipo === "llegada" ? <><AbsoluteFill style={{ background: "rgba(5,8,14,0.62)" }} /><Llegada durF={s.dur} /></>
          : <><AbsoluteFill style={{ background: s.fondo === "aterrizaje" ? "rgba(5,8,14,0.15)" : "rgba(5,8,14,0.38)" }} /><Montaje seg={s} /></>}
      </Sequence>
    ))}
    <Hud />
    <Subtitulo />
  </AbsoluteFill>
);

const TableroFuera: React.FC<{ durF: number }> = ({ durF }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(frame, [durF - 20, durF], [1, 0], C) }}><Tablero /></AbsoluteFill>;
};

export const DURACION = TOTAL;
