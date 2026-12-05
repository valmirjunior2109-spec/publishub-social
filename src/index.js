// Publica os posts aprovados cujo horário já chegou.
// Uso:
//   node src/index.js                      publica o que está na hora
//   node src/index.js --dry-run            só mostra o que seria publicado
//   node src/index.js --post 01 --now      publica agora um post (aprovado), ignorando o horário
import { config } from "./config.js";
import { checkInstagram, publishInstagram, verifyInstagram } from "./instagram.js";
import { loadPosts, loadState, mediaFor, saveState } from "./queue.js";
import { checkX, publishX } from "./x.js";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const now = args.includes("--now");
const only = args.includes("--post") ? args[args.indexOf("--post") + 1] : null;

const PUBLISHERS = {
  instagram: { check: checkInstagram, publish: publishInstagram, ready: () => config.instagram.userId && config.instagram.token },
  x: { check: (post) => checkX(post), publish: publishX, ready: () => Object.values(config.x).every(Boolean) },
};

if (dryRun && config.instagram.userId && config.instagram.token) {
  try { console.log(`✓ Instagram conectado: @${await verifyInstagram()}`); }
  catch (err) { console.error(`✗ Instagram: ${err.message}`); process.exitCode = 1; }
}

const state = loadState();
const t = Date.now();
let failures = 0;

for (const post of loadPosts()) {
  if (only && !post.id.startsWith(only)) continue;
  const done = state[post.id] ?? {};
  const pending = (post.platforms ?? []).filter((p) => !done[p]);
  if (!pending.length) continue;

  if (post.status !== "approved") {
    if (only || dryRun) console.log(`· ${post.id}: status "${post.status}", não publica (mude para "approved")`);
    continue;
  }
  const at = Date.parse(post.publishAt);
  if (!now) {
    if (Number.isNaN(at)) { console.error(`✗ ${post.id}: publishAt inválido`); failures++; continue; }
    if (at > t) { if (dryRun) console.log(`· ${post.id}: agendado para ${post.publishAt}`); continue; }
    if (t - at > config.maxLateHours * 3600_000) {
      console.warn(`! ${post.id}: atrasado mais de ${config.maxLateHours} h, pulado. Mude o publishAt ou use --post ${post.id} --now.`);
      continue;
    }
  }

  const media = mediaFor(post);
  for (const platform of pending) {
    const pub = PUBLISHERS[platform];
    if (!pub) { console.error(`✗ ${post.id}: plataforma desconhecida "${platform}"`); failures++; continue; }
    const problems = pub.check(post, media);
    if (problems.length) { console.error(`✗ ${post.id} → ${platform}: ${problems.join("; ")}`); failures++; continue; }

    if (!pub.ready()) { console.warn(`! ${post.id} → ${platform}: sem credenciais, pulado`); continue; }
    if (dryRun) { console.log(`→ ${post.id} → ${platform}: seria publicado agora (${media.length} mídia(s))`); continue; }
    try {
      const result = await pub.publish(post, media);
      state[post.id] = { ...state[post.id], [platform]: { ...result, at: new Date().toISOString() } };
      saveState(state); // salva a cada publicação, para nunca repetir um post se a próxima falhar
      console.log(`✓ ${post.id} → ${platform}: ${result.url ?? result.id}`);
    } catch (err) {
      console.error(`✗ ${post.id} → ${platform}: ${err.message}`);
      failures++;
    }
  }
}

if (failures) process.exitCode = 1;
