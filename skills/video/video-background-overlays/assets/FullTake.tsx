import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BORDER, C, DISPLAY, shadow } from "../design";

// Take de tela cheia: cobre a pessoa por alguns segundos e mostra UM elemento centrado.
// Entra com fade + escala e sai da mesma forma. Coloque dentro de <Sequence from durationInFrames>.
// Pense nele como o "slide" da ideia: título curto em cima, o elemento no centro.
export const FullTake: React.FC<{
  children: React.ReactNode;
  title?: string; // título grande acima do elemento (ex.: "Loop", "Dica")
  bg?: string;
  scale?: number; // aumenta o elemento pra ocupar a tela (cards do canal têm ~300 px)
}> = ({ children, title, bg = C.beige, scale: k = 1.6 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const inn = spring({ frame, fps, config: { damping: 14, stiffness: 160, mass: 0.7 } });
  const out = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(inn, [0, 1], [0.92, 1]) * interpolate(out, [0, 1], [0.96, 1]);
  return (
    <AbsoluteFill style={{ background: bg, opacity: Math.min(1, inn * 2) * out }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${scale})` }}>
        {title ? <BigTitle>{title}</BigTitle> : null}
        <div style={{ marginTop: title ? 60 + 120 * (k - 1) : 0, transform: `scale(${k})` }}>{children}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Título grande no estilo do canal. Também serve sobre o rosto, no topo livre do quadro.
export const BigTitle: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.yellow }) => (
  <div
    style={{
      fontFamily: DISPLAY,
      fontWeight: 800,
      fontSize: 110,
      letterSpacing: "-0.03em",
      lineHeight: 1,
      color: C.black,
      background: bg,
      border: BORDER,
      borderRadius: 20,
      boxShadow: shadow(8),
      padding: "10px 32px",
      whiteSpace: "nowrap",
      transform: "rotate(-2deg)",
    }}
  >
    {children}
  </div>
);
