import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { BODY, BORDER, C, DISPLAY, shadow } from "../design";

export const Pill: React.FC<{ children: React.ReactNode; bg?: string; size?: number }> = ({
  children,
  bg = C.yellow,
  size = 44,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      background: bg,
      border: BORDER,
      borderRadius: 999,
      padding: "14px 34px",
      fontFamily: DISPLAY,
      fontWeight: 700,
      fontSize: size,
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      boxShadow: shadow(7),
      color: C.black,
      whiteSpace: "nowrap",
    }}
  >
    <span style={{ fontSize: size * 0.7 }}>✦</span>
    {children}
  </div>
);

export const Hl: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.pink }) => (
  <span style={{ background: bg, padding: "0 .14em", display: "inline-block", transform: "rotate(-1.2deg)" }}>
    {children}
  </span>
);

export const Sticker: React.FC<{ children: React.ReactNode; bg?: string; size?: number }> = ({
  children,
  bg = C.card,
  size = 80,
}) => (
  <div
    style={{
      background: bg,
      border: BORDER,
      borderRadius: 22,
      boxShadow: shadow(9),
      padding: "20px 36px",
      fontFamily: DISPLAY,
      fontWeight: 800,
      letterSpacing: "-0.03em",
      lineHeight: 1.02,
      fontSize: size,
      color: C.black,
    }}
  >
    {children}
  </div>
);

const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 34, letterSpacing: "0.05em", textTransform: "uppercase" }}>
    {children}
  </div>
);

// Card com barra de alcance que esvazia
export const ReachCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = interpolate(frame, [1.2 * fps, 3.2 * fps], [1, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <div style={{ width: 880, background: C.card, border: BORDER, borderRadius: 24, boxShadow: shadow(10), padding: "32px 42px" }}>
      <Tag>Alcance do post</Tag>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 58, letterSpacing: "-0.03em", marginTop: 12 }}>
        Pra quem não segue
      </div>
      <div style={{ marginTop: 28, height: 60, border: BORDER, borderRadius: 30, background: C.beige, padding: 5 }}>
        <div style={{ width: `${v * 100}%`, minWidth: 44, height: "100%", borderRadius: 24, background: C.pink, border: `3px solid ${C.black}` }} />
      </div>
    </div>
  );
};

// Lista que vai sendo marcada
export const CheckList: React.FC<{ items: string[]; title: string; every: number; start: number }> = ({
  items,
  title,
  every,
  start,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ width: 780, background: C.card, border: BORDER, borderRadius: 24, boxShadow: shadow(10), padding: "36px 46px", display: "flex", flexDirection: "column", gap: 26 }}>
      <Tag>{title}</Tag>
      {items.map((t, i) => {
        const on = frame >= (start + i * every) * fps;
        const s = on ? interpolate(frame - (start + i * every) * fps, [0, 4, 8], [0.6, 1.2, 1], { extrapolateRight: "clamp" }) : 1;
        return (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 26, fontFamily: BODY, fontWeight: 600, fontSize: 52 }}>
            <div
              style={{
                width: 64, height: 64, borderRadius: 12, border: BORDER, flex: "none",
                background: on ? C.green : "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 800, fontSize: 40, transform: `scale(${s})`,
              }}
            >
              {on ? "✓" : ""}
            </div>
            {t}
          </div>
        );
      })}
    </div>
  );
};
