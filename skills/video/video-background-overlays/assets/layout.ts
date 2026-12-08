// Posicionamento inteligente: usa a posição da cabeça do Gabriel em cada frame
// (faceTrack.json, gerado pelo recorte) pra achar espaço livre e nunca cobrir o rosto.
import track from "./faceTrack.json";
import { CAPTIONS, KEEP } from "./cuts";

const W = 1080;
const H = 1920;
const SAFE_TOP = 150; // abaixo da interface do Reels
const CAPTION_TOP = 1620; // a legenda ocupa daqui pra baixo
const GAP = 36;
const SRC_FPS = 30; // fps do vídeo usado no recorte

// tempo no vídeo final -> frame do bruto
export const srcFrame = (outSec: number) => {
  let acc = 0;
  for (const [a, b] of KEEP) {
    if (outSec <= acc + (b - a)) return Math.round((a + (outSec - acc)) * SRC_FPS);
    acc += b - a;
  }
  const last = KEEP[KEEP.length - 1];
  return Math.round(last[1] * SRC_FPS);
};

type Box = { x0: number; y0: number; x1: number; y1: number };
// caixa da cabeça (cabelo até o queixo) somada em toda a janela de tempo
export const headBox = (t0: number, t1: number): Box => {
  const T = track as number[][];
  let b: Box = { x0: W, y0: H, x1: 0, y1: 0 };
  for (let t = t0; t <= t1; t += 1 / 15) {
    const r = T[Math.min(T.length - 1, srcFrame(t))];
    if (!r) continue;
    b = { x0: Math.min(b.x0, r[0]), y0: Math.min(b.y0, r[1]), x1: Math.max(b.x1, r[2]), y1: Math.max(b.y1, r[3]) };
  }
  return b;
};

export type Spot = { x: number; y: number; scale: number; zone: "top" | "left" | "right" | "below" };

// Escolhe onde um elemento de w x h cabe sem tocar na cabeça.
// Ordem de preferência: em cima, ao lado (lado mais largo), abaixo do queixo.
export const spotFor = (t0: number, t1: number, w: number, h: number, prefer: Spot["zone"][] = ["top", "left", "right", "below"]): Spot => {
  const hb = headBox(t0, t1);
  const zones: Record<Spot["zone"], { x: number; y: number; w: number; h: number }> = {
    top: { x: 40, y: SAFE_TOP, w: W - 80, h: hb.y0 - GAP - SAFE_TOP },
    left: { x: 30, y: Math.max(SAFE_TOP, hb.y0 - 60), w: hb.x0 - GAP - 30, h: hb.y1 - hb.y0 + 120 },
    right: { x: hb.x1 + GAP, y: Math.max(SAFE_TOP, hb.y0 - 60), w: W - 30 - hb.x1 - GAP, h: hb.y1 - hb.y0 + 120 },
    below: { x: 40, y: hb.y1 + GAP, w: W - 80, h: CAPTION_TOP - GAP - hb.y1 - GAP },
  };
  let best: Spot | null = null;
  let bestScore = -1;
  prefer.forEach((z, i) => {
    const Z = zones[z];
    if (Z.w <= 0 || Z.h <= 0) return;
    const scale = Math.min(1, Z.w / w, Z.h / h);
    // prefere a zona onde o elemento fica maior, com bônus pela ordem pedida
    const score = scale * (1 - i * 0.08);
    if (scale >= 0.45 && score > bestScore) {
      bestScore = score;
      best = { zone: z, scale, x: Z.x + (Z.w - w * scale) / 2, y: Z.y + (Z.h - h * scale) / 2 };
    }
  });
  return best ?? { zone: "below", scale: 0.6, x: (W - w * 0.6) / 2, y: CAPTION_TOP - h * 0.6 - GAP };
};

// Momento (s) em que uma palavra é dita. n = qual ocorrência (0 = primeira) a partir de "after".
export const wordAt = (word: string, after = 0, n = 0): number => {
  const norm = (s: string) => s.trim().toLowerCase().replace(/[.,?!]/g, "");
  let k = 0;
  for (const c of CAPTIONS) {
    if (c.startMs / 1000 < after) continue;
    if (norm(c.text) === norm(word)) {
      if (k === n) return c.startMs / 1000;
      k++;
    }
  }
  return after;
};
