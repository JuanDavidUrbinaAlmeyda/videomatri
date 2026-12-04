import guion from "../guion.json";
import dur from "./duraciones.json";

export const FPS = 30;
export type Fondo = "nubes" | "atardecer" | "aterrizaje" | "ninguno";
type Def = {
  tipo?: "tablero" | "homenaje" | "llegada";
  lineas?: string[]; // voces que suenan en este segmento, una tras otra
  pantallas?: string[][]; // grupos de fotos/clips que se muestran juntos
  fondo: Fondo;
  etapa: number;
  titulo?: string;
  pre?: number; // segundos de silencio antes de la voz
  post?: number; // segundos después de la voz
  seg?: number; // duración fija si no hay voz
};

export const ETAPAS = ["EMBARQUE", "A BORDO", "DESPEGUE", "CRUCERO", "NUBES", "ANUNCIO", "DESTINO"];

const DEFS: Def[] = [
  { tipo: "tablero", lineas: ["a01", "a02"], fondo: "ninguno", etapa: 0, pre: 3.2, post: 1.2 },
  { lineas: ["a03"], pantallas: [["V01"], ["F10", "F29"], ["F34", "F35"]], fondo: "nubes", etapa: 1, titulo: "BIENVENIDOS A BORDO", post: 1.5 },
  { lineas: ["a04"], pantallas: [["F16"], ["V04"]], fondo: "nubes", etapa: 1, post: 1 },
  { lineas: ["c01"], pantallas: [["F09"]], fondo: "nubes", etapa: 2, titulo: "PUNTO DE PARTIDA" },
  { lineas: ["c02"], pantallas: [["F38", "F06"]], fondo: "nubes", etapa: 2 },
  { lineas: ["c03"], pantallas: [["F02"], ["F28", "F12"]], fondo: "nubes", etapa: 2, titulo: "30 · 07 · 2022", post: 2.5 },
  { lineas: ["a05"], pantallas: [["F08", "F23"], ["V12"], ["F27", "F31"], ["F15", "F14"], ["F20", "F13"]], fondo: "nubes", etapa: 3, titulo: "ALTURA DE CRUCERO", post: 4 },
  { lineas: ["a06"], pantallas: [["F22"], ["F17", "F18"], ["F37", "V06"]], fondo: "nubes", etapa: 3, post: 1 },
  { lineas: ["a07"], pantallas: [["F33"], ["F03", "F07"]], fondo: "nubes", etapa: 3, post: 1 },
  { lineas: ["c04"], pantallas: [["F19"], ["F25", "V09"]], fondo: "nubes", etapa: 3, titulo: "MARZO DE 2025 · HOGAR", post: 2 },
  { lineas: ["c05"], pantallas: [["F05"]], fondo: "atardecer", etapa: 4, post: 1 },
  { tipo: "homenaje", fondo: "atardecer", etapa: 4, seg: 9 },
  { lineas: ["c06"], pantallas: [["V03"], ["V02"], ["V10", "F04"]], fondo: "atardecer", etapa: 5, titulo: "ANUNCIO DEL CAPITÁN", post: 1 },
  { lineas: ["c07"], pantallas: [["F26"], ["F21", "F36"]], fondo: "atardecer", etapa: 5, post: 3 },
  { lineas: ["a08"], pantallas: [["V05"], ["F32", "F24"]], fondo: "atardecer", etapa: 6, titulo: "INICIAMOS EL DESCENSO", post: 1 },
  { lineas: ["c08"], fondo: "aterrizaje", etapa: 6, post: 1.5 },
  { lineas: ["a09"], fondo: "aterrizaje", etapa: 6, titulo: "BIENVENIDOS A SU DESTINO", post: 0 },
  { tipo: "llegada", fondo: "aterrizaje", etapa: 6, seg: 38 },
];

const D = dur as Record<string, number>;
const TXT = Object.fromEntries((guion as { id: string; texto: string }[]).map((l) => [l.id, l.texto]));
const f = (s: number) => Math.round(s * FPS);

export type Voz = { id: string; from: number; dur: number; texto: string };
export type Seg = Def & { from: number; dur: number; voces: Voz[] };

export const SEGS: Seg[] = [];
let cur = 0;
for (const d of DEFS) {
  const voces: Voz[] = [];
  let t = f(d.pre ?? 0.5);
  for (const id of d.lineas ?? []) {
    voces.push({ id, from: cur + t, dur: f(D[id]), texto: TXT[id] });
    t += f(D[id]) + f(0.6);
  }
  const total = d.seg ? f(d.seg) : t - f(0.6) + f(d.post ?? 0.7);
  SEGS.push({ ...d, from: cur, dur: total, voces });
  cur += total;
}
export const TOTAL = cur;
export const VOCES = SEGS.flatMap((s) => s.voces);
export const LLEGADA = SEGS[SEGS.length - 1];
// La marcha entra justo cuando se dicen los nombres.
export const MARCHA_FROM = LLEGADA.from - f(1.6);
