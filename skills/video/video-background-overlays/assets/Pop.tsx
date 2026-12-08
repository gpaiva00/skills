import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// Elemento que entra com "pop" (mola) e sai encolhendo nos últimos frames.
export const Pop: React.FC<{
  children: React.ReactNode;
  x: number;
  y: number;
  rotate?: number;
  width?: number;
  center?: boolean;
}> = ({ children, x, y, rotate = 0, width, center }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const inn = spring({ frame, fps, config: { damping: 11, stiffness: 180, mass: 0.7 } });
  const out = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(inn, [0, 1], [0.5, 1]) * interpolate(out, [0, 1], [0.75, 1]);
  const opacity = Math.min(1, inn * 3) * out;
  return (
    <div
      style={{
        position: "absolute",
        left: center ? 0 : x,
        right: center ? 0 : undefined,
        top: y,
        width,
        display: "flex",
        justifyContent: center ? "center" : "flex-start",
        transform: `scale(${scale}) rotate(${rotate}deg)`,
        transformOrigin: "center",
        opacity,
      }}
    >
      {children}
    </div>
  );
};
