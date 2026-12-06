import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import T0 from "./timelines.json";
import { Background, C, CTA, Caption, Em, F, Pop, Scene, Statement, useIn } from "./ui";

const T = T0.green;

const CHECKS = [
  { label: "Build", detail: "compiled in 14s" },
  { label: "Lint", detail: "0 problems" },
  { label: "Type check", detail: "0 errors" },
  { label: "Unit tests", detail: "48 / 48 passed" },
  { label: "AI agent", detail: "“Done.”" },
];

const Tick: React.FC<{ at: number; label: string; detail: string }> = ({ at, label, detail }) => {
  const p = useIn(at, 12);
  return (
    <Pop at={at} y={30}>
      <div style={{ display: "flex", alignItems: "center", gap: 34, padding: "30px 0", borderBottom: `2px solid ${C.line}` }}>
        <div style={{ width: 76, height: 76, background: C.ok, boxShadow: "7px 7px 0 #2f8a55", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.6 + 0.4 * p})` }}>
          <svg width="46" height="46" viewBox="0 0 24 24"><path d="M4 12.5 L9.5 18 L20 6" stroke="#020002" strokeWidth="3.6" fill="none" strokeLinecap="square" /></svg>
        </div>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 62, color: C.ink, flex: 1 }}>{label}</div>
        <div style={{ fontFamily: F.mono, fontSize: 32, color: C.muted }}>{detail}</div>
      </div>
    </Pop>
  );
};

const Fail: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = frame >= T.fail && frame < T.fail + 12 ? Math.sin((frame - T.fail) * 2.4) * (12 - (frame - T.fail)) * 2 : 0;
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 80px" }}>
      <Pop at={T.real}><div style={{ fontFamily: F.pixel, fontWeight: 700, fontSize: 40, color: C.muted, letterSpacing: "0.05em" }}>MEANWHILE, A REAL USER ON AN IPHONE:</div></Pop>
      <div style={{ height: 50 }} />
      <Pop at={T.fail} y={0}>
        <div style={{ transform: `translateX(${shake}px)`, display: "flex", alignItems: "center", gap: 34, padding: "40px 44px", border: `4px solid ${C.fail}`, borderRadius: 28, background: "rgba(255,107,117,.08)" }}>
          <div style={{ width: 96, height: 96, background: C.fail, boxShadow: "8px 8px 0 #a8343d", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="54" height="54" viewBox="0 0 24 24"><path d="M5 5 L19 19 M19 5 L5 19" stroke="#020002" strokeWidth="3.8" strokeLinecap="square" /></svg>
          </div>
          <div>
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 80, color: C.ink }}>Checkout</div>
            <div style={{ fontFamily: F.sans, fontSize: 38, color: C.muted, marginTop: 6 }}>The “Pay” button is off-screen.</div>
          </div>
        </div>
      </Pop>
      <Pop at={T.fail + 24}>
        <div style={{ marginTop: 36, fontFamily: F.mono, fontSize: 32, color: C.fail }}>.checkout-summary {"{"} width: 1180px {"}"}</div>
        <div style={{ marginTop: 18, fontFamily: F.sans, fontStyle: "italic", fontSize: 28, color: C.muted }}>Illustrative example</div>
      </Pop>
    </AbsoluteFill>
  );
};

const Product: React.FC = () => {
  const rows = [
    { c: C.fail, t: "JavaScript crashes" },
    { c: C.fail, t: "Failed requests (4xx, 5xx)" },
    { c: C.fail, t: "Layout that breaks on a phone" },
  ];
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px" }}>
      <Pop at={T.product.in}>
        <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 86, lineHeight: 1.06, letterSpacing: "-0.03em", color: C.ink }}>
          Publishub opens your live app in a <Em>real browser</Em>, desktop and phone.
        </div>
      </Pop>
      <div style={{ height: 50 }} />
      {rows.map((r, i) => (
        <Pop key={i} at={T.product.rows[i]} y={24}>
          <div style={{ display: "flex", alignItems: "center", gap: 28, padding: "18px 0" }}>
            <span style={{ width: 30, height: 30, background: r.c, boxShadow: "5px 5px 0 #a8343d" }} />
            <span style={{ fontFamily: F.sans, fontSize: 46, color: "#e6e6f0" }}>{r.t}</span>
          </div>
        </Pop>
      ))}
    </AbsoluteFill>
  );
};

export const Green: React.FC = () => {
  const frame = useCurrentFrame();
  const dim = interpolate(frame, [T.real - 6, T.real], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Background />
      <Scene from={0} to={T.real}>
        <AbsoluteFill style={{ justifyContent: "center", padding: "0 80px", opacity: dim }}>
          <div style={{ marginTop: 120 }}>
            {CHECKS.map((c, i) => <Tick key={i} at={T.checks[i]} label={c.label} detail={c.detail} />)}
          </div>
        </AbsoluteFill>
      </Scene>
      <Scene from={T.real} to={T.statement.a}><Fail /></Scene>
      <Scene from={T.statement.a} to={T.product.in}>
        <Statement a={T.statement.a} b={T.statement.b} first="Green checks test the code." second={<>Your users test <Em>the app.</Em></>} />
      </Scene>
      <Scene from={T.product.in} to={T.cta.in}><Product /></Scene>
      <Scene from={T.cta.in} to={T.durationInFrames}>
        <CTA at={T.cta.in} url={T.cta.url} title={<>Find it <Em>before they do.</Em></>} />
      </Scene>

      <Caption at={0} until={T.real}>Everything was <Em color={C.ok}>green.</Em></Caption>
      <Caption at={T.real} until={T.statement.a}>Except the part <Em color={C.fail}>that makes money.</Em></Caption>

      <Audio src={staticFile("green.wav")} />
    </AbsoluteFill>
  );
};
