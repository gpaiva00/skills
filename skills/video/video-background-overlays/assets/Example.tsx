// Exemplo real (ep. 1 de "Como a IA generativa funciona?"). Use como modelo, não como texto fixo.
// Copie para src/, com layout.ts em src/ e Backgrounds/Elements/Pop em src/components/.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BORDER, C, DISPLAY, shadow } from "./design";
import { Hl, Pill, Sticker } from "./components/Elements";
import { BgDaily, BgGenerate, BgQuestions, BgUniverse, FadeIn } from "./components/Backgrounds";
import { WordCaptions } from "./components/WordCaptions";
import { useFonts } from "./fonts";
import { AT, CAPTIONS, END, KEEP, TOTAL_SEC } from "./cuts";
import { spotFor, Spot, wordAt } from "./layout";

export const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);
export const EXEMPLO_FRAMES = s(TOTAL_SEC);

// Os cortes (jump cuts) aplicados a uma fonte de vídeo do bruto
const Cuts: React.FC<{ render: (trimBefore: number) => React.ReactNode }> = ({ render }) => {
  let acc = 0;
  return (
    <>
      {KEEP.map(([a, b], i) => {
        const from = acc;
        acc += b - a;
        return (
          <Sequence key={i} name={`Corte ${i + 1}`} from={s(from)} durationInFrames={s(b - a) + 1}>
            {render(s(a))}
          </Sequence>
        );
      })}
    </>
  );
};

// Gabriel recortado, sem o fundo (vídeo com transparência)
const Pessoa: React.FC = () => (
  <Cuts render={(tb) => <OffthreadVideo src={staticFile("pessoa-alpha.webm")} transparent muted trimBefore={tb} style={{ width: "100%", height: "100%" }} />} />
);
const Voz: React.FC = () => <Cuts render={(tb) => <Audio src={staticFile("bruto.mp4")} trimBefore={tb} />} />;

// Elemento posicionado no espaço livre (nunca em cima do rosto) e com entrada em mola
const Smart: React.FC<{ name: string; t0: number; t1: number; w: number; h: number; prefer?: Spot["zone"][]; rotate?: number; children: React.ReactNode }> = ({ name, t0, t1, w, h, prefer, rotate = 0, children }) => {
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
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k}) rotate(${rotate}deg)`, opacity: Math.min(1, inn * 3) * out }}>{children}</div>
    </div>
  );
};

// Gancho: "IA" aparece quando é falado, depois "ou IA generativa?"
const HookWords: React.FC<{ genAt: number }> = ({ genAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: frame - genAt * fps, fps, config: { damping: 10, stiffness: 200 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 180, letterSpacing: "-0.04em", lineHeight: 1, transform: "rotate(-3deg)" }}>IA</div>
      <div style={{ transform: `scale(${k}) rotate(3deg)`, opacity: Math.min(1, k * 2) }}>
        <Sticker size={84}>ou IA <Hl>generativa</Hl>?</Sticker>
      </div>
    </div>
  );
};

// Ícone grande em card (dia a dia)
const Tile: React.FC<{ icon: string; label: string; bg?: string }> = ({ icon, label, bg = C.card }) => (
  <div style={{ width: 290, height: 300, background: bg, border: BORDER, borderRadius: 30, boxShadow: shadow(9), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
    <div style={{ fontSize: 130 }}>{icon}</div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, textAlign: "center", lineHeight: 1 }}>{label}</div>
  </div>
);

// Os três exemplos do dia a dia aparecem lado a lado, cada um quando é falado
const DailyRow: React.FC<{ at: number[] }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items: [string, string][] = [["🔓", "Rosto"], ["🗑️", "Spam"], ["🗺️", "Mapa"]];
  return (
    <div style={{ display: "flex", gap: 30 }}>
      {items.map(([ic, lb], i) => {
        const k = spring({ frame: frame - at[i] * fps, fps, config: { damping: 10, stiffness: 200 } });
        return (
          <div key={lb} style={{ transform: `scale(${k}) rotate(${[-4, 2, -2][i]}deg)`, opacity: Math.min(1, k * 2) }}>
            <Tile icon={ic} label={lb} bg={[C.card, C.yellow, C.card][i]} />
          </div>
        );
      })}
    </div>
  );
};

const TextCard: React.FC = () => (
  <div style={{ width: 520, background: C.card, border: BORDER, borderRadius: 24, boxShadow: shadow(10), padding: 34 }}>
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 50 }}>📝 um texto</div>
    {[1, 0.85, 1, 0.6].map((w, i) => (
      <div key={i} style={{ height: 24, width: `${w * 100}%`, background: C.line, borderRadius: 12, marginTop: 16 }} />
    ))}
  </div>
);
const ImageCard: React.FC = () => (
  <div style={{ width: 460, background: C.card, border: BORDER, borderRadius: 24, boxShadow: shadow(10), padding: 18 }}>
    <Img src={staticFile("fotos/paisagem-ia.jpg")} style={{ width: "100%", height: 330, objectFit: "cover", borderRadius: 14 }} />
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, marginTop: 10 }}>🖼️ uma imagem</div>
  </div>
);

export const Exemplo: React.FC = () => {
  useFonts();
  // momentos-chave tirados da fala
  const W = useMemo(() => {
    const ia = wordAt("inteligência", 2);
    const gen = wordAt("generativa?", 4);
    const rosto = wordAt("rosto,", AT[7]);
    const spam = wordAt("spam", AT[8]);
    const mapa = wordAt("mapa", AT[9]);
    const gerar = wordAt("gerar.", AT[19]);
    const texto = wordAt("texto", AT[20]);
    const imagem = wordAt("imagem", AT[20]);
    const novo = wordAt("novo,", AT[20]);
    const padroes = wordAt("padrões", AT[21]);
    return { ia, gen, rosto, spam, mapa, gerar, texto, imagem, novo, padroes };
  }, []);

  return (
    <AbsoluteFill style={{ background: C.black }}>
      {/* ---------- FUNDOS (trocam com o assunto) ---------- */}
      <Sequence name="Fundo: perguntas" durationInFrames={s(AT[3] + 0.5)}><BgQuestions /></Sequence>
      <Sequence name="Fundo: dia a dia" from={s(END[5])} durationInFrames={s(AT[10] + 0.5 - END[5])}><FadeIn><BgDaily /></FadeIn></Sequence>
      <Sequence name="Fundo: gerar" from={s(END[17])} durationInFrames={s(AT[21] - END[17])}><FadeIn><BgGenerate word="GERAR" wordFrom={W.gerar - END[17]} /></FadeIn></Sequence>
      <Sequence name="Fundo: universo de textos" from={s(AT[21] - 0.2)}><FadeIn frames={18}><BgUniverse /></FadeIn></Sequence>

      {/* ---------- GABRIEL RECORTADO ---------- */}
      <Pessoa />
      <Voz />

      {/* ---------- ELEMENTOS NA FRENTE ---------- */}
      <Sequence name="Selo da série" durationInFrames={s(W.ia - 0.1)}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}><Pill>Como a IA generativa funciona? 1/3</Pill></AbsoluteFill>
      </Sequence>
      <Smart name="IA ou IA generativa" t0={W.ia} t1={AT[3]} w={900} h={400} prefer={["top"]}>
        <HookWords genAt={W.gen - W.ia} />
      </Smart>

      {/* Dia a dia: cada exemplo aparece quando é falado */}
      <Smart name="Você já usa IA" t0={AT[6]} t1={AT[7]} w={820} h={150} prefer={["top"]}>
        <Sticker size={80}>Você já usa <Hl bg={C.yellow}>IA</Hl></Sticker>
      </Smart>
      <Smart name="Rosto, spam, mapa" t0={W.rosto - 0.1} t1={AT[10]} w={930} h={330} prefer={["top", "below"]}>
        <DailyRow at={[0.1, W.spam - W.rosto + 0.1, W.mapa - W.rosto + 0.1]} />
      </Smart>

      {/* Gerar: "GERAR" fica no fundo, atrás da cabeça */}
      <Smart name="IA generativa (selo)" t0={AT[18] + 0.3} t1={W.gerar} w={760} h={160} prefer={["top"]}>
        <Sticker size={84}>IA <Hl>generativa</Hl></Sticker>
      </Smart>

      {/* Conteúdo novo: texto e imagem surgem ao lado quando são falados */}
      <Smart name="conteúdo novo" t0={W.novo - 0.5} t1={AT[21]} w={700} h={130} prefer={["top"]} rotate={-2}>
        <Pill bg={C.pink} size={56}>conteúdo novo</Pill>
      </Smart>
      <Smart name="Card texto" t0={W.texto} t1={AT[21]} w={520} h={300} prefer={["left", "below", "right"]} rotate={-4}>
        <TextCard />
      </Smart>
      <Smart name="Card imagem" t0={W.imagem} t1={AT[21]} w={460} h={430} prefer={["right", "below", "left"]} rotate={4}>
        <ImageCard />
      </Smart>

      {/* Padrões: o universo de textos aparece no fundo */}
      <Smart name="padrões" t0={W.padroes} t1={TOTAL_SEC} w={820} h={170} prefer={["top"]} rotate={-2}>
        <Sticker size={74} bg={C.yellow}>combina <Hl>padrões</Hl></Sticker>
      </Smart>

      {/* Legendas palavra por palavra */}
      <Sequence name="Legendas"><WordCaptions captions={CAPTIONS} /></Sequence>
    </AbsoluteFill>
  );
};



