import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import type { Caption } from "@remotion/captions";

type Token = { text: string; fromMs: number; toMs: number };
type Page = { text: string; startMs: number; durationMs: number; tokens: Token[] };

// Agrupa palavras em telas curtas: quebra na pontuação, a cada N palavras ou numa pausa.
export const paginate = (captions: Caption[], maxWords = 4, gapMs = 350): Page[] => {
  const pages: Page[] = [];
  let cur: Token[] = [];
  const flush = () => {
    if (!cur.length) return;
    const startMs = cur[0].fromMs;
    pages.push({ tokens: cur, startMs, durationMs: cur[cur.length - 1].toMs - startMs, text: cur.map((t) => t.text).join("") });
    cur = [];
  };
  captions.forEach((c, i) => {
    if (cur.length && c.startMs - cur[cur.length - 1].toMs > gapMs) flush();
    cur.push({ text: c.text, fromMs: c.startMs, toMs: c.endMs });
    const next = captions[i + 1];
    if (/[.?!:,]$/.test(c.text.trim()) || cur.length >= maxWords || c.pageBreakAfter || !next) flush();
  });
  return pages;
};
import { BORDER, C, DISPLAY, shadow } from "../design";

// Legenda palavra por palavra: a palavra falada ganha fundo colorido no instante da fala.
const PageView: React.FC<{ page: Page; y: number }> = ({ page, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = page.startMs + (frame / fps) * 1000;
  const enter = interpolate(frame, [0, 5], [0.85, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: y,
          maxWidth: 960,
          transform: `translateY(-50%) scale(${enter})`,
          background: C.card,
          border: BORDER,
          borderRadius: 18,
          boxShadow: shadow(7),
          padding: "14px 22px",
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 58,
          letterSpacing: "-0.02em",
          lineHeight: 1.18,
          textAlign: "center",
          color: C.black,
          whiteSpace: "pre-wrap",
        }}
      >
        {page.tokens.map((tk, i) => {
          const active = nowMs >= tk.fromMs && nowMs < tk.toMs;
          const lead = tk.text.match(/^\s*/)?.[0] ?? "";
          return (
            <React.Fragment key={tk.fromMs}>
              {i === 0 ? "" : lead}
              <span
                style={{
                  display: "inline-block",
                  padding: "0 .1em",
                  margin: "0 .02em",
                  borderRadius: 8,
                  background: active ? C.pink : "transparent",
                  transform: active ? "rotate(-1.5deg) scale(1.06)" : "none",
                }}
              >
                {tk.text.trimStart()}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// zones: posição vertical por trecho (em segundos do vídeo final). Fora dos trechos vale `y`.
// Use para subir a legenda acima do rosto ou descê-la para baixo de um take de tela cheia.
export type CaptionZone = { fromSec: number; toSec: number; y: number };

export const WordCaptions: React.FC<{
  captions: Caption[];
  y?: number;
  maxWords?: number;
  zones?: CaptionZone[];
}> = ({ captions, y = 1740, maxWords = 4, zones = [] }) => {
  const { fps } = useVideoConfig();
  const pages = useMemo(() => paginate(captions, maxWords), [captions, maxWords]);
  const yFor = (sec: number) => zones.find((z) => sec >= z.fromSec && sec < z.toSec)?.y ?? y;
  return (
    <AbsoluteFill>
      {pages.map((p, i) => {
        const next = pages[i + 1];
        const endMs = Math.min(next ? next.startMs : Infinity, p.startMs + p.durationMs + 400);
        const from = Math.round((p.startMs / 1000) * fps);
        const dur = Math.max(1, Math.round(((endMs - p.startMs) / 1000) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`Legenda: ${p.text.trim()}`}>
            <PageView page={p} y={yFor(p.startMs / 1000)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// Para teste sem áudio: gera tempos de palavra a partir do roteiro, distribuindo pela duração de cada frase.
// No vídeo real, troque por captions.json gerado pela transcrição (mesmo formato Caption).
export const captionsFromScript = (phrases: [number, number, string][]): Caption[] =>
  phrases.flatMap(([s, e, text]) => {
    const words = text.split(" ");
    const total = words.reduce((a, w) => a + w.length + 2, 0);
    let t = s * 1000;
    return words.map((w) => {
      const d = ((w.length + 2) / total) * (e - s) * 1000;
      const c: Caption = { text: " " + w, startMs: t, endMs: t + d, timestampMs: t + d / 2, confidence: null };
      t += d;
      return c;
    });
  });
