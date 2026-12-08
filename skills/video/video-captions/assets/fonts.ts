import { useState } from "react";
import { continueRender, delayRender } from "remotion";
import "./fonts/local.css";

// Espera as fontes do design (Bricolage Grotesque + DM Sans) antes de renderizar cada frame.
export const useFonts = () => {
  const [handle] = useState(() => delayRender("Carregando fontes"));
  useState(() => {
    Promise.all([
      document.fonts.load("800 60px 'Bricolage Grotesque'"),
      document.fonts.load("700 60px 'Bricolage Grotesque'"),
      document.fonts.load("600 60px 'DM Sans'"),
      document.fonts.load("500 60px 'DM Sans'"),
    ]).then(() => continueRender(handle), () => continueRender(handle));
    return null;
  });
};
