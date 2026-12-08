import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, DISPLAY } from "../design";

// Fundos lúdicos que substituem a parede neutra. Cada um muda conforme o assunto da fala.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Entra com fade nos primeiros frames
export const FadeIn: React.FC<{ children: React.ReactNode; frames?: number }> = ({ children, frames = 10 }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(frame, [0, frames], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

// Gancho: fundo lilás com pontos de interrogação flutuando
export const BgQuestions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(170deg,#d9ccff 0%,#ffd1ec 60%,#fff1c9 100%)", overflow: "hidden" }}>
      {Array.from({ length: 16 }).map((_, i) => {
        const x = rnd(i) * 1000;
        const y = ((rnd(i + 50) * 2200 - t * (40 + rnd(i + 9) * 50)) % 2200 + 2200) % 2200 - 140;
        const size = 90 + rnd(i + 3) * 160;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: DISPLAY, fontWeight: 800, fontSize: size, color: i % 3 ? "rgba(17,17,17,.10)" : "rgba(255,62,181,.35)", transform: `rotate(${(rnd(i + 7) - 0.5) * 50 + Math.sin(t + i) * 8}deg)` }}>
            ?
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Dia a dia: papel quadriculado com ícones de apps que a gente já usa, flutuando devagar
const DAILY = ["🔓", "✉️", "🗺️", "📸", "🎵", "🛒", "🎬", "🌦️", "💬", "🚗"];
export const BgDaily: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill
      style={{
        background: C.beige,
        backgroundImage: `linear-gradient(${C.line} 2px, transparent 2px), linear-gradient(90deg, ${C.line} 2px, transparent 2px)`,
        backgroundSize: "60px 60px",
        backgroundPosition: `0 ${t * 20}px`,
        overflow: "hidden",
      }}
    >
      {Array.from({ length: 14 }).map((_, i) => {
        const x = rnd(i + 20) * 960;
        const y = rnd(i + 40) * 1800 + Math.sin(t * 0.8 + i) * 30;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 120, height: 120, borderRadius: 30, background: "#fff", border: `3px solid ${C.line}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, opacity: 0.75, transform: `rotate(${(rnd(i) - 0.5) * 24}deg)` }}>
            {DAILY[i % DAILY.length]}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// Gerar: raios coloridos girando e formas "nascendo" do centro
export const BgGenerate: React.FC<{ word?: string; wordFrom?: number }> = ({ word, wordFrom = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const wIn = interpolate(t, [wordFrom, wordFrom + 0.35], [0, 1], clamp) * interpolate(t, [wordFrom + 1.8, wordFrom + 2.2], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: C.yellow, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${t * 12}deg at 50% 45%, #ffd84d 0deg 12deg, #ffe58a 12deg 24deg)` }} />
      {Array.from({ length: 22 }).map((_, i) => {
        const p = ((t * 0.35 + rnd(i)) % 1);
        const ang = rnd(i + 5) * Math.PI * 2;
        const r = p * 1100;
        const shapes = ["●", "▲", "■", "✦", "◆"];
        return (
          <div key={i} style={{ position: "absolute", left: 540 + Math.cos(ang) * r, top: 860 + Math.sin(ang) * r * 1.2, transform: `translate(-50%,-50%) scale(${0.4 + p * 1.6}) rotate(${p * 360}deg)`, opacity: interpolate(p, [0, 0.1, 0.8, 1], [0, 1, 1, 0]), fontSize: 60, color: [C.pink, C.black, "#7c5cff", "#fff"][i % 4] }}>
            {shapes[i % shapes.length]}
          </div>
        );
      })}
      {word && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 290, letterSpacing: "-0.05em", color: C.black, opacity: wIn, transform: `scale(${interpolate(wIn, [0, 1], [1.4, 1])})` }}>
          {word}
        </div>
      )}
    </AbsoluteFill>
  );
};

// Universo de textos: palavras, fotos e notas saindo do centro e se misturando
const WORDS = ["casa", "amor", "mar", "livro", "receita", "música", "história", "ciência", "cidade", "poema", "notícia", "lei", "futebol", "carta", "aula", "filme", "café", "viagem", "código", "arte"];
export const BgUniverse: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #4a338f, #12102a 70%)", overflow: "hidden" }}>
      {Array.from({ length: 90 }).map((_, i) => {
        const ang = (i * 137.5 * Math.PI) / 180;
        const speed = 0.5 + ((i * 7) % 10) / 10;
        const r = ((frame / fps) * 140 * speed + i * 31) % 1000;
        const kind = i % 7;
        const content = kind === 0 ? "♪" : kind === 1 ? "🖼️" : kind === 2 ? "“…”" : WORDS[i % WORDS.length];
        return (
          <div key={i} style={{ position: "absolute", left: 540 + Math.cos(ang) * r, top: 860 + Math.sin(ang) * r * 1.3, transform: "translate(-50%,-50%)", opacity: interpolate(r, [0, 120, 850, 1000], [0, 1, 1, 0]), color: i % 3 ? "#fff" : C.yellow, fontFamily: DISPLAY, fontWeight: 700, fontSize: 28 + (r / 1000) * 40, textShadow: "0 0 18px rgba(255,216,77,.6)", whiteSpace: "nowrap" }}>
            {content}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
