// Confere todos os posts sem publicar nada: JSON, data, limites de cada rede e se as artes existem.
import { checkInstagram } from "./instagram.js";
import { loadPosts, mediaFor } from "./queue.js";
import { checkX } from "./x.js";

let bad = 0;
for (const post of loadPosts()) {
  const problems = [];
  if (!["draft", "approved"].includes(post.status)) problems.push(`status "${post.status}" (use draft ou approved)`);
  if (Number.isNaN(Date.parse(post.publishAt))) problems.push("publishAt inválido");
  const media = mediaFor(post);
  if (post.platforms?.includes("instagram")) problems.push(...checkInstagram(post, media).map((p) => `instagram: ${p}`));
  if (post.platforms?.includes("x")) problems.push(...checkX(post).map((p) => `x: ${p}`));
  console.log(`${problems.length ? "✗" : "✓"} ${post.id} [${post.status}] ${post.publishAt} · ${media.length} imagem(ns)${problems.length ? "\n   " + problems.join("\n   ") : ""}`);
  if (problems.length) bad++;
}
if (bad) process.exitCode = 1;
