// As trilhas dos 3 Reels, sintetizadas do zero (nenhuma amostra, nenhuma música de terceiros), no mesmo estilo
// dos vídeos da Publishub: chillhop em 120 BPM (Rhodes, 808, caixa seca) e os gestos da tela sincronizados.
// Lê src/timelines.json, o mesmo arquivo que a animação. Saída: public/<reel>.wav
//
//   node scripts/sound.mjs

import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createMixer } from "./synth.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const ALL = JSON.parse(readFileSync(join(here, "../src/timelines.json"), "utf8"));
mkdirSync(join(here, "../public"), { recursive: true });

const BEAT = 0.5;
const BAR = BEAT * 4;
const PROG = [
  { root: 38, chord: [53, 57, 60, 64], arp: [69, 72, 76, 72] }, // Dm9
  { root: 43, chord: [53, 59, 64, 69], arp: [71, 74, 77, 74] }, // G13
  { root: 36, chord: [52, 55, 59, 62], arp: [67, 71, 74, 71] }, // Cmaj9
  { root: 45, chord: [55, 60, 64, 67], arp: [72, 76, 79, 76] }, // Am9
];
const chordAt = (t) => PROG[((Math.floor(t / BAR + 1e-6) % 4) + 4) % 4];

function band(T) {
  const m = createMixer(T);
  const { midi, voice, biquad, noise, decay, SR } = m;

  function rhodes(at, notes, dur, { gain = 0.05, strum = 0.014, bright = 1 } = {}) {
    notes.forEach((n, i) => {
      const f = midi(n);
      const lp = biquad("lp", 2600 * bright, 0.6);
      voice(at + i * strum, dur + 0.8, (t) => {
        const mod = Math.sin(2 * Math.PI * f * t) * (1.6 * bright * Math.exp(-t / 0.25) + 0.25);
        const env = decay(t, 0.004, 1.6) * (t > dur ? Math.max(0, 1 - (t - dur) / 0.8) : 1);
        return lp(Math.sin(2 * Math.PI * f * t + mod) * env);
      }, { gain, pan: -0.3 + (i / Math.max(1, notes.length - 1)) * 0.6, send: 0.3 });
    });
  }
  function pluck(at, note, { gain = 0.016, pan = 0 } = {}) {
    const f = midi(note);
    const lp = biquad("lp", 3200, 0.7);
    voice(at, 0.22, (t) => lp(Math.sin(2 * Math.PI * f * t + Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t / 0.04)) * decay(t, 0.002, 0.06)), { gain, pan, send: 0.35 });
  }
  function bass808(at, note, dur = 0.9, gain = 0.26) {
    const f = midi(note);
    let ph = 0;
    voice(at, dur, (t) => {
      ph += (2 * Math.PI * f * (1 + 1.2 * Math.exp(-t / 0.025))) / SR;
      return Math.tanh(Math.sin(ph) * 1.8) * Math.min(1, t / 0.003) * Math.exp(-t / (dur * 0.55)) * Math.min(1, (dur - t) / 0.05);
    }, { gain });
  }
  function kick(at, gain = 0.32) {
    let ph = 0;
    voice(at, 0.18, (t) => { ph += (2 * Math.PI * (60 + 110 * Math.exp(-t / 0.018))) / SR; return Math.sin(ph) * decay(t, 0.001, 0.06); }, { gain });
  }
  function snare(at, gain = 0.14) {
    const bp = biquad("bp", 1900, 0.7);
    voice(at, 0.3, (t) => bp(noise()) * 1.6 * decay(t, 0.001, 0.09) + Math.sin(2 * Math.PI * 190 * t) * decay(t, 0.001, 0.05) * 0.8, { gain, pan: 0.05, send: 0.18 });
  }
  function hatS(at, gain = 0.02) {
    const hp = biquad("hp", 7500);
    voice(at, 0.06, (t) => hp(noise()) * decay(t, 0.0008, 0.016), { gain, pan: 0.22 });
  }
  /** O "erro": um acorde menor e áspero, grave. */
  function error(at, gain = 0.05) {
    rhodes(at, [50, 53, 56, 59], 0.9, { gain, strum: 0.004, bright: 0.6 });
    bass808(at, 32, 1.2, 0.26);
  }
  function keys(a, b, gain = 0.045) {
    for (let bi = Math.ceil(a / BAR - 1e-6); bi * BAR < b - 0.01; bi++) {
      const t0 = bi * BAR;
      rhodes(t0, chordAt(t0).chord, Math.min(BAR, b - t0) - 0.1, { gain });
    }
  }
  function arpeggio(a, b, gain) {
    const step = BEAT / 2;
    for (let n = Math.ceil(a / step - 1e-6); n * step < b - 0.01; n++) {
      const t = n * step;
      pluck(t, chordAt(t).arp[n % 4], { gain, pan: n % 2 ? 0.35 : -0.35 });
    }
  }
  function drums(a, b) {
    for (let t0 = Math.ceil(a / BAR - 1e-6) * BAR; t0 < b - 0.01; t0 += BAR) {
      const ch = chordAt(t0);
      const hit = (dt, fn) => { if (t0 + dt < b - 0.005) fn(t0 + dt); };
      hit(0, (t) => { kick(t); bass808(t, ch.root, 0.95); });
      hit(BEAT * 1.5, (t) => { kick(t, 0.22); bass808(t, ch.root, 0.4, 0.18); });
      hit(BEAT * 2, (t) => snare(t));
      hit(BEAT * 3.5, (t) => bass808(t, ch.root + 7, 0.35, 0.14));
      for (let e = 0; e < 8; e++) hit(e * (BEAT / 2), (t) => hatS(t, e % 2 ? 0.013 : 0.02));
    }
  }
  /** O final de todos: Cmaj9 aberto, e a música vai até o fim. */
  function outro(cta, end) {
    rhodes(cta, [48, 52, 55, 59, 62, 67], BAR * 2, { gain: 0.05, strum: 0.03 });
    bass808(cta, 36, 1.6, 0.24);
    keys(cta + BAR * 2, end - 0.6, 0.04);
    drums(cta + BAR, end - 0.6);
  }
  const typing = (a, b) => { for (let t = a; t < b; t += 0.075) m.key(t, { gain: 0.035, pan: Math.sin(t * 9) * 0.3 }); };
  return { ...m, rhodes, error, keys, arpeggio, drums, outro, typing, kick, bass808 };
}

/* ---------- Reel 1: "Done." ---------- */
{
  const T = ALL.done;
  const s = band(T);
  const { sec } = s;
  const END = sec(T.durationInFrames);
  s.keys(0, sec(T.statement.a));
  s.arpeggio(0, sec(T.statement.a), 0.016);
  s.kick(0, 0.28); s.bass808(0, 38, 0.9, 0.18);
  s.click(sec(T.chat.user), { gain: 0.22 });
  s.bell(sec(T.chat.agent), 84, { gain: 0.05, d: 0.9 });
  s.typing(sec(T.browser.typeFrom), sec(T.browser.typeTo));
  s.click(sec(T.browser.click), { gain: 0.3 });
  s.error(sec(T.browser.console));
  s.boom(sec(T.statement.a), 0.3);
  s.drums(sec(T.statement.a), sec(T.cta.in));
  s.keys(sec(T.statement.a), sec(T.cta.in), 0.04);
  s.typing(sec(T.check.typeFrom), sec(T.check.typeTo));
  s.click(sec(T.check.click), { gain: 0.3 });
  s.riser(sec(T.check.click), sec(T.check.scanTo) - sec(T.check.click), 0.05);
  T.check.rows.forEach((f, i) => (i < 3 ? s.blip(sec(f), 57, { gain: 0.08 }) : s.bell(sec(f), 88, { gain: 0.05 })));
  s.click(sec(T.check.copy), { gain: 0.2 });
  s.outro(sec(T.cta.in), END);
  s.bell(sec(T.cta.url), 88, { gain: 0.03, d: 1.2 });
  for (const f of T.wipes) s.whoosh(sec(f) - 0.12, 0.26, 500, 3500, 0.05);
  s.render(join(here, "../public/done.wav"));
}

/* ---------- Reel 2: "Everything was green." ---------- */
{
  const T = ALL.green;
  const s = band(T);
  const { sec } = s;
  const END = sec(T.durationInFrames);
  s.keys(0, sec(T.real));
  s.arpeggio(0, sec(T.real), 0.016);
  s.kick(0, 0.28); s.bass808(0, 38, 0.9, 0.18);
  T.checks.forEach((f, i) => s.bell(sec(f), [76, 79, 83, 86, 88][i], { gain: 0.05, d: 0.7 }));
  s.error(sec(T.fail), 0.06);
  s.boom(sec(T.fail), 0.34);
  s.drums(sec(T.statement.a), sec(T.cta.in));
  s.keys(sec(T.statement.a), sec(T.cta.in), 0.04);
  T.product.rows.forEach((f) => s.blip(sec(f), 57, { gain: 0.07 }));
  s.outro(sec(T.cta.in), END);
  s.bell(sec(T.cta.url), 88, { gain: 0.03, d: 1.2 });
  for (const f of T.wipes) s.whoosh(sec(f) - 0.12, 0.26, 500, 3500, 0.05);
  s.render(join(here, "../public/green.wav"));
}

/* ---------- Reel 3: "5 bugs" ---------- */
{
  const T = ALL.bugs;
  const s = band(T);
  const { sec } = s;
  const END = sec(T.durationInFrames);
  s.keys(0, sec(T.bugs[0]));
  s.kick(0, 0.3); s.bass808(0, 38, 0.9, 0.2);
  s.error(sec(22), 0.05);
  s.boom(sec(T.bugs[0]), 0.3);
  s.drums(sec(T.bugs[0]), sec(T.cta.in));
  s.keys(sec(T.bugs[0]), sec(T.cta.in), 0.04);
  s.arpeggio(sec(T.bugs[0]), sec(T.cta.in), 0.011);
  T.bugs.forEach((f) => { s.bell(sec(f), 81, { gain: 0.04, d: 0.6 }); s.blip(sec(f + 30), 57, { gain: 0.07 }); });
  s.outro(sec(T.cta.in), END);
  s.bell(sec(T.cta.url), 88, { gain: 0.03, d: 1.2 });
  for (const f of T.wipes) s.whoosh(sec(f) - 0.12, 0.26, 500, 3500, 0.05);
  s.render(join(here, "../public/bugs.wav"));
}
