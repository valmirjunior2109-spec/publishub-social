import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import T0 from "./timelines.json";
import { Background, C, CTA, Caption, Caret, Cursor, Em, F, Note, Pop, Scene, Statement, Window, typed, useIn } from "./ui";

const T = T0.done;

const Bubble: React.FC<{ at: number; side: "user" | "agent"; children: React.ReactNode }> = ({ at, side, children }) => (
  <Pop at={at} y={30} style={{ display: "flex", justifyContent: side === "user" ? "flex-end" : "flex-start" }}>
    <div style={{
      maxWidth: 720, padding: "30px 36px", borderRadius: 30, fontFamily: F.sans, fontSize: 40, lineHeight: 1.35,
      background: side === "user" ? C.indigo : C.card2, color: "#fff",
      borderBottomRightRadius: side === "user" ? 8 : 30, borderBottomLeftRadius: side === "agent" ? 8 : 30,
    }}>{children}</div>
  </Pop>
);

const Chat: React.FC = () => {
  const frame = useCurrentFrame();
  const typing = frame >= T.chat.typing && frame < T.chat.agent;
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 70px" }}>
      <Window title="AI coding agent" style={{ marginTop: 140 }}>
        <div style={{ padding: 40, display: "flex", flexDirection: "column", gap: 28, minHeight: 560 }}>
          <Bubble at={T.chat.user} side="user">Make the pricing button purple.</Bubble>
          {typing && (
            <div style={{ display: "flex", gap: 12, padding: "26px 34px", background: C.card2, borderRadius: 30, alignSelf: "flex-start" }}>
              {[0, 1, 2].map((i) => <span key={i} style={{ width: 16, height: 16, borderRadius: 8, background: C.muted, opacity: 0.4 + 0.6 * Math.abs(Math.sin((frame + i * 5) / 6)) }} />)}
            </div>
          )}
          <Bubble at={T.chat.agent} side="agent">
            <span style={{ color: C.ok, fontWeight: 600 }}>✓ Done.</span> Updated 4 files.<br />
            <span style={{ color: C.muted, fontSize: 34 }}>Build passed · no lint errors</span>
          </Bubble>
        </div>
      </Window>
    </AbsoluteFill>
  );
};

const Signup: React.FC = () => {
  const frame = useCurrentFrame();
  const B = T.browser;
  const email = typed("maria@shopmail.com", B.typeFrom, B.typeTo, frame);
  const cx = interpolate(frame, [B.typeTo, B.cursorTo], [780, 560], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cy = interpolate(frame, [B.typeTo, B.cursorTo], [400, 540], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const clicked = frame >= B.click;
  const consoleIn = useIn(B.console, 18);
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 70px" }}>
      <div style={{ position: "relative", marginTop: 160 }}>
        <Window title="yourapp.com/signup">
          <div style={{ padding: "56px 56px 64px" }}>
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 58, color: C.ink }}>Create your account</div>
            <div style={{ marginTop: 40, fontFamily: F.sans, fontSize: 30, color: C.muted }}>Email</div>
            <div style={{ marginTop: 12, border: `3px solid ${frame >= B.typeFrom && !clicked ? C.indigo : C.line}`, borderRadius: 18, padding: "24px 28px", fontFamily: F.sans, fontSize: 38, color: C.ink, minHeight: 92 }}>
              {email}{frame >= B.typeFrom && frame < B.click && <Caret />}
            </div>
            <div style={{ marginTop: 36, background: C.indigo, borderRadius: 18, padding: "28px 0", textAlign: "center", fontFamily: F.display, fontWeight: 800, fontSize: 40, color: "#fff", opacity: clicked ? 0.75 : 1, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
              {clicked ? (
                <>
                  <span style={{ width: 40, height: 40, border: "6px solid rgba(255,255,255,.35)", borderTopColor: "#fff", borderRadius: 40, transform: `rotate(${(frame - B.click) * 14}deg)` }} />
                  Creating account…
                </>
              ) : "Create account"}
            </div>
          </div>
        </Window>
        <Cursor x={cx} y={cy} pressed={frame >= B.click && frame < B.click + 4} />
        <div style={{
          position: "absolute", left: 0, right: 0, top: "100%", marginTop: 30,
          opacity: consoleIn, transform: `translateY(${(1 - consoleIn) * 80}px)`,
          background: "#0b0b10", border: `3px solid ${C.fail}`, borderRadius: 24, padding: "28px 34px",
          fontFamily: F.mono, fontSize: 31, lineHeight: 1.6, color: C.ink,
        }}>
          <div style={{ color: C.fail }}>POST /api/signup  404 (Not Found)</div>
          <div><span style={{ color: C.fail }}>Uncaught TypeError:</span> Cannot read properties of undefined (reading 'id')</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Row: React.FC<{ at: number; ok?: boolean; page: string; text: string }> = ({ at, ok, page, text }) => (
  <Pop at={at} y={24}>
    <div style={{ display: "flex", gap: 24, alignItems: "flex-start", padding: "22px 0", borderTop: `2px solid ${C.line}` }}>
      <span style={{ flex: "none", width: 26, height: 26, marginTop: 10, background: ok ? C.ok : C.fail, boxShadow: `5px 5px 0 ${ok ? "#2f8a55" : "#a8343d"}` }} />
      <div>
        <div style={{ fontFamily: F.mono, fontSize: 32, color: ok ? C.ok : C.ink }}>{page}</div>
        <div style={{ fontFamily: F.sans, fontSize: 32, color: C.muted, marginTop: 4 }}>{text}</div>
      </div>
    </div>
  </Pop>
);

const Check: React.FC = () => {
  const frame = useCurrentFrame();
  const K = T.check;
  const url = typed("yourapp.com", K.typeFrom, K.typeTo, frame);
  const scan = interpolate(frame, [K.click, K.scanTo], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pages = Math.round(scan * 14);
  const copyPulse = frame >= K.copy ? 1 + Math.sin((frame - K.copy) / 5) * 0.03 : 1;
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 70px" }}>
      <div style={{ marginTop: 120 }}>
        <Window title="getpublishub.com/check">
          <div style={{ padding: "44px 48px 48px" }}>
            <div style={{ fontFamily: F.pixel, fontWeight: 700, fontSize: 32, color: C.indigo, letterSpacing: "0.05em" }}>PUBLISHUB CHECK</div>
            <div style={{ display: "flex", gap: 18, marginTop: 22 }}>
              <div style={{ flex: 1, border: `3px solid ${C.line}`, borderRadius: 16, padding: "20px 24px", fontFamily: F.mono, fontSize: 34, color: C.ink }}>
                {url}{frame >= K.typeFrom && frame < K.click && <Caret />}
              </div>
              <div style={{ background: C.indigo, borderRadius: 16, padding: "20px 32px", fontFamily: F.display, fontWeight: 800, fontSize: 34, color: "#fff", transform: `scale(${frame >= K.click && frame < K.click + 5 ? 0.92 : 1})` }}>Check</div>
            </div>
            {frame >= K.click && (
              <div style={{ marginTop: 30 }}>
                <div style={{ fontFamily: F.sans, fontSize: 30, color: C.muted }}>
                  {scan < 1 ? `Opening pages in a real browser… ${pages}/14` : "14 pages · desktop + phone"}
                </div>
                <div style={{ marginTop: 14, height: 14, background: C.line, borderRadius: 8, overflow: "hidden" }}>
                  <div style={{ width: `${scan * 100}%`, height: "100%", background: C.indigo }} />
                </div>
              </div>
            )}
            <div style={{ marginTop: 26 }}>
              <Row at={K.rows[0]} page="/signup" text="POST /api/signup failed (404)" />
              <Row at={K.rows[1]} page="/pricing" text="JavaScript crash on load" />
              <Row at={K.rows[2]} page="/checkout" text="Layout overflows on a phone" />
              <Row at={K.rows[3]} ok page="11 pages OK" text="" />
            </div>
            <Pop at={K.copy}>
              <div style={{ marginTop: 26, transform: `scale(${copyPulse})`, border: `3px solid ${C.indigo}`, borderRadius: 16, padding: "22px 0", textAlign: "center", fontFamily: F.display, fontWeight: 700, fontSize: 34, color: C.code }}>
                Copy report for your coding agent
              </div>
            </Pop>
          </div>
        </Window>
        <Note>Illustrative example</Note>
      </div>
    </AbsoluteFill>
  );
};

export const Done: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <Scene from={0} to={T.browser.in}><Chat /></Scene>
    <Scene from={T.browser.in} to={T.statement.a}><Signup /></Scene>
    <Scene from={T.statement.a} to={T.check.in}>
      <Statement a={T.statement.a} b={T.statement.b} first="The agent checked the code." second={<>Nobody checked <Em>the app.</Em></>} />
    </Scene>
    <Scene from={T.check.in} to={T.cta.in}><Check /></Scene>
    <Scene from={T.cta.in} to={T.durationInFrames}>
      <CTA at={T.cta.in} url={T.cta.url} title={<>Check your app <Em>before your users do.</Em></>} />
    </Scene>

    <Caption at={0} until={T.browser.caption}>Your AI agent said <Em>“Done.”</Em></Caption>
    <Caption at={T.browser.caption} until={T.statement.a}>Your sign-up page <Em color={C.fail}>disagrees.</Em></Caption>
    <Caption at={T.check.in} until={T.cta.in}>A second check, <Em>outside the agent.</Em></Caption>

    <Audio src={staticFile("done.wav")} />
  </AbsoluteFill>
);
