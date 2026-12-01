import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import bricolageLatin from "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2?url";
import interLatin from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import jetBrainsLatin from "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url";
import readexLatin from "@fontsource-variable/readex-pro/files/readex-pro-latin-wght-normal.woff2?url";
import readexArabic from "@fontsource-variable/readex-pro/files/readex-pro-arabic-wght-normal.woff2?url";
import instrumentSerifLatinItalic from "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2?url";
import "./index.css";
import "./light.css";
import "./pro.css";
import "./stellar.css";
import "./enhancements.css";
import "./logo-motion.css";
import App from "./App";

const latinUnicodeRange =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const arabicUnicodeRange =
  "U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC,U+102E0-102FB,U+10E60-10E7E,U+10EC2-10EC4,U+10EFC-10EFF,U+1EE00-1EE03,U+1EE05-1EE1F,U+1EE21-1EE22,U+1EE24,U+1EE27,U+1EE29-1EE32,U+1EE34-1EE37,U+1EE39,U+1EE3B,U+1EE42,U+1EE47,U+1EE49,U+1EE4B,U+1EE4D-1EE4F,U+1EE51-1EE52,U+1EE54,U+1EE57,U+1EE59,U+1EE5B,U+1EE5D,U+1EE5F,U+1EE61-1EE62,U+1EE64,U+1EE67-1EE6A,U+1EE6C-1EE72,U+1EE74-1EE77,U+1EE79-1EE7C,U+1EE7E,U+1EE80-1EE89,U+1EE8B-1EE9B,U+1EEA1-1EEA3,U+1EEA5-1EEA9,U+1EEAB-1EEBB,U+1EEF0-1EEF1";

function fontFace(
  family: string,
  weight: string,
  url: string,
  unicodeRange: string,
  style = "normal",
  format = "woff2-variations",
) {
  return `@font-face {
    font-family: "${family}";
    font-style: ${style};
    font-display: swap;
    font-weight: ${weight};
    src: url("${url}") format("${format}");
    unicode-range: ${unicodeRange};
  }`;
}

const fontStyles = document.createElement("style");
fontStyles.id = "portfolio-font-subsets";
fontStyles.textContent = [
  fontFace("Bricolage Grotesque Variable", "200 800", bricolageLatin, latinUnicodeRange),
  fontFace("Inter Variable", "100 900", interLatin, latinUnicodeRange),
  fontFace("JetBrains Mono Variable", "100 800", jetBrainsLatin, latinUnicodeRange),
  fontFace("Readex Pro Variable", "160 700", readexLatin, latinUnicodeRange),
  fontFace("Readex Pro Variable", "160 700", readexArabic, arabicUnicodeRange),
  fontFace("Instrument Serif", "400", instrumentSerifLatinItalic, latinUnicodeRange, "italic", "woff2"),
].join("\n");
document.getElementById(fontStyles.id)?.remove();
document.head.append(fontStyles);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
