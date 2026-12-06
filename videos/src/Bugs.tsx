import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import T0 from "./timelines.json";
import { Background, C, CTA, Caption, Em, F, Pop, Scene, Statement } from "./ui";

const T = T0.bugs;

type Line = { t: string; c?: string };
const BUGS: { title: string; label: string; code: Line[]; result: string }[] = [
  {
    title: "The env variable that never left your laptop", label: ".env.local  vs  production",
    code: [{ t: "STRIPE_SECRET_KEY=sk_test_…", c: C.ok }, { t: "STRIPE_SECRET_KEY=", c: C.fail }], result: "→ checkout returns 500",
  },
  {
    title: "A hardcoded localhost", label: "api.ts",
    code: [{ t: "fetch(" }, { t: '  "http://localhost:3000/api/plans"', c: C.warn }, { t: ")" }], result: "→ works on your laptop. Nowhere else.",
  },
  {
    title: "A path with the wrong case", label: "build log · Linux",
    code: [{ t: 'import Button from "./components/button"', c: C.warn }, { t: "// the file is Button.tsx", c: C.muted }], result: "→ Module not found",
  },
  {
    title: "CORS between your own domains", label: "browser console",
    code: [{ t: "app.com → api.app.com" }, { t: "blocked by CORS policy", c: C.fail }], result: "→ the form “does nothing”",
  },
  {
    title: "One http:// on an https:// page", label: "browser console",
    code: [{ t: "Mixed Content: http://cdn…/widget.js", c: C.fail }, { t: "was blocked", c: C.fail }], result: "→ the widget silently disappears",
  },
];

const Bug: React.FC<{ i: number; at: number }> = ({ i, at }) => {
  const b = BUGS[i];
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 80px" }}>
      <div style={{ marginTop: 160 }}>
        <Pop at={at}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
            <span style={{ fontFamily: F.pixel, fontWeight: 700, fontSize: 150, lineHeight: 1, color: C.ink, textShadow: `9px 9px 0 ${C.indigoDeep}` }}>{i + 1}</span>
            <span style={{ fontFamily: F.pixel, fontWeight: 500, fontSize: 44, color: C.muted }}>/5</span>
          </div>
        </Pop>
        <Pop at={at + 4}>
          <div style={{ marginTop: 26, fontFamily: F.display, fontWeight: 800, fontSize: 70, lineHeight: 1.08, letterSpacing: "-0.025em", color: C.ink }}>{b.title}</div>
        </Pop>
        <Pop at={at + 12}>
          <div style={{ marginTop: 44, background: C.card, border: `3px solid ${C.line}`, borderRadius: 26, overflow: "hidden" }}>
            <div style={{ padding: "18px 28px", borderBottom: `3px solid ${C.line}`, fontFamily: F.pixel, fontSize: 28, color: C.muted, letterSpacing: "0.05em", textTransform: "uppercase" }}>{b.label}</div>
            <div style={{ padding: "28px 30px", fontFamily: F.mono, fontSize: 34, lineHeight: 1.55 }}>
              {b.code.map((l, k) => <div key={k} style={{ color: l.c ?? "#e6e6f0", whiteSpace: "pre-wrap" }}>{l.t}</div>)}
            </div>
          </div>
        </Pop>
        <Pop at={at + 30}>
          <div style={{ marginTop: 30, fontFamily: F.sans, fontWeight: 600, fontSize: 42, color: C.fail }}>{b.result}</div>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.min(5, Math.floor(interpolate(frame, [8, 50], [0, 5.99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px" }}>
      <Pop at={0}>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 112, lineHeight: 1.03, letterSpacing: "-0.03em", color: C.ink }}>
          It worked<br />in the preview.
        </div>
      </Pop>
      <Pop at={22}>
        <div style={{ marginTop: 30, fontFamily: F.display, fontWeight: 800, fontSize: 112, lineHeight: 1.03, letterSpacing: "-0.03em", color: C.fail }}>
          It broke in production.
        </div>
      </Pop>
      <Pop at={36}>
        <div style={{ marginTop: 60, fontFamily: F.pixel, fontWeight: 700, fontSize: 44, color: C.indigo, letterSpacing: "0.04em" }}>
          {n} BUGS AI-BUILT APPS HIT AFTER DEPLOY →
        </div>
      </Pop>
    </AbsoluteFill>
  );
};

export const Bugs: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <Scene from={0} to={T.bugs[0]}><Hook /></Scene>
    {T.bugs.map((at, i) => (
      <Scene key={i} from={at} to={i < 4 ? T.bugs[i + 1] : T.statement.a}><Bug i={i} at={at} /></Scene>
    ))}
    <Scene from={T.statement.a} to={T.cta.in}>
      <Statement a={T.statement.a} b={T.statement.b} first="None of them shows up in the diff." second={<>All of them show up <Em>in a browser.</Em></>} />
    </Scene>
    <Scene from={T.cta.in} to={T.durationInFrames}>
      <CTA at={T.cta.in} url={T.cta.url} title={<>Check your live app <Em>in a real browser.</Em></>} />
    </Scene>
    <Caption at={T.bugs[0]} until={T.statement.a}>Works on <Em>my</Em> machine.</Caption>
    <Audio src={staticFile("bugs.wav")} />
  </AbsoluteFill>
);
