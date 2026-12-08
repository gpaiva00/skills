import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BORDER, C, DISPLAY, shadow } from "../design";
import { spotFor, Spot } from "../layout";

// Peças reutilizáveis testadas no ep. 1 (v2 a v4). Copie para src/components/.

const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);

// Elemento no espaço livre (nunca sobre o rosto), entre t0 e t1 (s do vídeo final), com entrada em mola.
// w e h: tamanho natural do elemento. O spotFor reduz a escala se não couber.
export const Smart: React.FC<{
  name: string;
  t0: number;
  t1: number;
  w: number;
  h: number;
  prefer?: Spot["zone"][];
  rotate?: number;
  children: React.ReactNode;
}> = ({ name, t0, t1, w, h, prefer, rotate = 0, children }) => {
  const spot = useMemo(() => spotFor(t0, t1, w, h, prefer), [t0, t1, w, h, prefer]);
  return (
    <Sequence name={`${name} (${spot.zone})`} from={s(t0)} durationInFrames={Math.max(1, s(t1 - t0))}>
      <SmartIn spot={spot} w={w} h={h} rotate={rotate}>{children}</SmartIn>
    </Sequence>
  );
};

const SmartIn: React.FC<{ spot: Spot; w: number; h: number; rotate: number; children: React.ReactNode }> = ({ spot, w, h, rotate, children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const inn = spring({ frame, fps, config: { damping: 11, stiffness: 180, mass: 0.7 } });
  const out = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const k = interpolate(inn, [0, 1], [0.4, 1]) * interpolate(out, [0, 1], [0.7, 1]);
  return (
    <div style={{ position: "absolute", left: spot.x, top: spot.y, width: w, height: h, transformOrigin: "0 0", transform: `scale(${spot.scale})` }}>
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k}) rotate(${rotate}deg)`, opacity: Math.min(1, inn * 3) * out }}>
        {children}
      </div>
    </div>
  );
};

// Card quadrado com ícone e rótulo (290 x 300). Dentro de FullTake ele é ampliado pelo `scale` do take.
export const Tile: React.FC<{ icon: string; label: string; bg?: string }> = ({ icon, label, bg = C.card }) => (
  <div style={{ width: 290, height: 300, background: bg, border: BORDER, borderRadius: 30, boxShadow: shadow(9), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
    <div style={{ fontSize: 130 }}>{icon}</div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, textAlign: "center", lineHeight: 1 }}>{label}</div>
  </div>
);

// Palavra grande na parede, ATRÁS da pessoa: desenhe antes da camada da pessoa recortada.
// Regra: uma linha só, e a cabeça cobre no máximo um terço da palavra. Ajuste `top` pelo faceTrack
// (a base da palavra fica um pouco abaixo do topo da cabeça).
export const BehindWord: React.FC<{ children: React.ReactNode; color?: string; top?: number; size?: number }> = ({ children, color = C.pink, top = 330, size = 200 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const k = spring({ frame, fps, config: { damping: 12, stiffness: 160 } });
  const out = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: top, opacity: out }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size, letterSpacing: "-0.05em", lineHeight: 0.9, whiteSpace: "nowrap", color, transform: `scale(${interpolate(k, [0, 1], [1.4, 1])})`, opacity: Math.min(1, k * 2), textShadow: `8px 8px 0 ${C.black}` }}>
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Nuvem de palavras saindo de trás da cabeça, só na metade de cima. Também vai ATRÁS da pessoa.
// Use com moderação (22 palavras): mais que isso vira poluição.
export const WordCloud: React.FC<{ words: string[]; center?: [number, number]; count?: number }> = ({ words, center = [540, 760], count = 22 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      {Array.from({ length: count }).map((_, i) => {
        const ang = Math.PI + (i / count) * Math.PI + Math.sin(i * 7.3) * 0.15;
        const r = ((frame / fps) * 150 * (0.6 + ((i * 7) % 10) / 15) + i * 97) % 760;
        const op = interpolate(r, [0, 140, 640, 760], [0, 1, 1, 0]);
        return (
          <div key={i} style={{ position: "absolute", left: center[0] + Math.cos(ang) * r * 1.1, top: center[1] + Math.sin(ang) * r * 0.9, transform: "translate(-50%,-50%)", opacity: op, fontFamily: DISPLAY, fontWeight: 800, fontSize: 34 + (r / 760) * 34, color: i % 4 === 0 ? C.pink : "rgba(17,17,17,.75)", whiteSpace: "nowrap" }}>
            {words[i % words.length]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
