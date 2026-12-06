import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadGeistMono } from "@remotion/google-fonts/GeistMono";
import { loadFont as loadPixel } from "@remotion/google-fonts/PixelifySans";

export const F = {
  display: loadMontserrat("normal", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily,
  sans: loadGeist("normal", { weights: ["400", "500", "600"], subsets: ["latin"] }).fontFamily,
  mono: loadGeistMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily,
  pixel: loadPixel("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily,
};

export const C = {
  bg: "#020002", card: "#121212", card2: "#1a1a24", line: "#262626",
  ink: "#ffffff", muted: "#a9aac2", indigo: "#6e74f7", indigoDeep: "#4a50d9",
  fail: "#ff6b75", ok: "#57d98c", warn: "#ffbf69", code: "#c9cbff",
};

/** 0 → 1 com mola, a partir do quadro `at`. */
export function useIn(at: number, damping = 16) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping, mass: 0.7 } });
}

export const Pop: React.FC<{ at: number; children: React.ReactNode; y?: number; style?: React.CSSProperties; until?: number }> = ({ at, children, y = 40, style, until }) => {
  const frame = useCurrentFrame();
  const p = useIn(at);
  const out = until ? interpolate(frame, [until - 8, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  if (frame < at) return null;
  return <div style={{ opacity: p * out, transform: `translateY(${(1 - p) * y}px)`, ...style }}>{children}</div>;
};

/** Mostra a cena só entre `from` e `to`, com um corte rápido para cima na entrada. */
export const Scene: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const p = interpolate(frame, [from, from + 8], [0, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>{children}</AbsoluteFill>;
};

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{
        backgroundImage: "radial-gradient(rgba(110,116,247,.18) 2px, transparent 2px)",
        backgroundSize: "44px 44px", backgroundPosition: `0 ${-(frame * 0.6) % 44}px`,
        maskImage: "linear-gradient(180deg, transparent 0%, #000 35%, #000 75%, transparent 100%)", opacity: 0.6,
      }} />
      <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 45%, rgba(110,116,247,.10), transparent 70%)" }} />
    </AbsoluteFill>
  );
};

export const Logo: React.FC<{ size?: number }> = ({ size = 64 }) => (
  <div style={{ display: "flex", alignItems: "center", fontFamily: F.pixel, fontWeight: 700, fontSize: size * 0.72, color: C.ink }}>
    <Img src={staticFile("simbolo.svg")} style={{ width: size, height: size }} />
    <span style={{ marginLeft: -size * 0.1 }}>ublishub</span>
  </div>
);

/** A legenda fixa no alto (o gancho), legível sem som. */
export const Caption: React.FC<{ at: number; until?: number; children: React.ReactNode }> = ({ at, until, children }) => (
  <Pop at={at} until={until} y={-30} style={{ position: "absolute", top: 210, left: 80, right: 80, textAlign: "center" }}>
    <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 76, lineHeight: 1.08, letterSpacing: "-0.02em", color: C.ink, textShadow: "0 4px 30px rgba(0,0,0,.8)" }}>{children}</div>
  </Pop>
);

export const Em: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.indigo }) => <span style={{ color }}>{children}</span>;

export const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.indigo }) => (
  <div style={{ fontFamily: F.pixel, fontWeight: 700, fontSize: 36, letterSpacing: "0.06em", textTransform: "uppercase", color, display: "flex", alignItems: "center", gap: 16 }}>
    <span style={{ width: 16, height: 16, background: color, display: "inline-block" }} />{children}
  </div>
);

export function typed(text: string, from: number, to: number, frame: number) {
  const n = Math.round(interpolate(frame, [from, to], [0, text.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return text.slice(0, n);
}

export const Caret: React.FC = () => {
  const frame = useCurrentFrame();
  return <span style={{ display: "inline-block", width: 4, height: "1em", background: C.indigo, marginLeft: 4, verticalAlign: "-0.12em", opacity: Math.floor(frame / 15) % 2 ? 0 : 1 }} />;
};

export const Window: React.FC<{ title: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ title, children, style }) => (
  <div style={{ background: C.card, border: `3px solid ${C.line}`, borderRadius: 34, overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,.6)", ...style }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "26px 32px", borderBottom: `3px solid ${C.line}`, background: "#0e0e14" }}>
      {["#3a3a4a", "#3a3a4a", "#3a3a4a"].map((c, i) => <span key={i} style={{ width: 18, height: 18, background: c }} />)}
      <div style={{ marginLeft: 18, flex: 1, background: "#17171f", borderRadius: 999, padding: "10px 26px", fontFamily: F.mono, fontSize: 28, color: C.muted }}>{title}</div>
    </div>
    {children}
  </div>
);

export const Cursor: React.FC<{ x: number; y: number; pressed?: boolean }> = ({ x, y, pressed }) => (
  <svg width="64" height="64" viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, transform: `scale(${pressed ? 0.85 : 1})`, filter: "drop-shadow(0 4px 8px rgba(0,0,0,.6))" }}>
    <path d="M4 2 L4 19 L8.5 14.8 L11.5 21.5 L14.2 20.3 L11.3 13.8 L17.5 13.8 Z" fill="#fff" stroke="#000" strokeWidth="1.3" />
  </svg>
);

/** A frase grande no meio, em duas batidas. */
export const Statement: React.FC<{ a: number; b: number; first: React.ReactNode; second: React.ReactNode }> = ({ a, b, first, second }) => (
  <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px" }}>
    <Pop at={a}><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 104, lineHeight: 1.05, letterSpacing: "-0.03em", color: C.muted }}>{first}</div></Pop>
    <div style={{ height: 50 }} />
    <Pop at={b}><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 104, lineHeight: 1.05, letterSpacing: "-0.03em", color: C.ink }}>{second}</div></Pop>
  </AbsoluteFill>
);

export const CTA: React.FC<{ at: number; url: number; title: React.ReactNode }> = ({ at, url, title }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(Math.max(0, frame - url) / 6) * 0.025;
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px" }}>
      <Pop at={at}><Logo size={110} /></Pop>
      <div style={{ height: 60 }} />
      <Pop at={at + 8}><div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 96, lineHeight: 1.06, letterSpacing: "-0.03em", color: C.ink }}>{title}</div></Pop>
      <div style={{ height: 60 }} />
      <Pop at={url}>
        <div style={{ display: "inline-flex", transform: `scale(${pulse})`, transformOrigin: "left center", background: C.indigo, color: "#fff", fontFamily: F.display, fontWeight: 800, fontSize: 50, padding: "30px 56px", borderRadius: 999, boxShadow: `12px 12px 0 ${C.indigoDeep}` }}>
          Free check · link in bio
        </div>
        <div style={{ marginTop: 44, fontFamily: F.mono, fontSize: 40, color: C.code }}>getpublishub.com/check</div>
        <div style={{ marginTop: 18, fontFamily: F.sans, fontSize: 34, color: C.muted }}>No sign-up. Your public pages, in a real browser.</div>
      </Pop>
    </AbsoluteFill>
  );
};

export const Footer: React.FC = () => (
  <div style={{ position: "absolute", bottom: 120, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 0.85 }}>
    <Logo size={54} />
  </div>
);

export const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: F.sans, fontStyle: "italic", fontSize: 28, color: C.muted, marginTop: 22, textAlign: "center" }}>{children}</div>
);
