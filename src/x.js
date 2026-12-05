// Publicação no X pela API v2 (OAuth 1.0a do usuário dono da conta).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { TwitterApi } from "twitter-api-v2";
import { config } from "./config.js";
import { ROOT } from "./queue.js";

const MIME = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", mp4: "video/mp4" };

/** O X conta todo link como 23 caracteres. */
function xLength(text) {
  return [...text.replace(/https?:\/\/\S+/g, "x".repeat(23))].length;
}

export function checkX(post) {
  const text = post.x?.text ?? post.text ?? "";
  const problems = [];
  if (!text) problems.push("sem texto para o X");
  if (xLength(text) > 280) problems.push(`texto com ${xLength(text)} caracteres (máximo 280)`);
  return problems;
}

async function load(item) {
  if (item.path) {
    const ext = item.path.split(".").pop().toLowerCase();
    return { buffer: readFileSync(join(ROOT, item.path)), type: MIME[ext] };
  }
  const res = await fetch(item.url);
  if (!res.ok) throw new Error(`X: não consegui baixar ${item.url} (${res.status})`);
  return { buffer: Buffer.from(await res.arrayBuffer()), type: res.headers.get("content-type")?.split(";")[0] };
}

export async function publishX(post, media) {
  const { appKey, appSecret, accessToken, accessSecret } = config.x;
  if (!appKey || !appSecret || !accessToken || !accessSecret) throw new Error("Defina X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN e X_ACCESS_SECRET");
  const client = new TwitterApi({ appKey, appSecret, accessToken, accessSecret });

  // No X vão no máximo 4 imagens; num carrossel, as primeiras (a capa primeiro)
  const xMedia = (post.x?.media ?? media).slice(0, post.x?.maxImages ?? 1);
  const mediaIds = [];
  for (const item of xMedia) {
    const { buffer, type } = await load(item);
    const isVideo = type?.startsWith("video/");
    mediaIds.push(await client.v2.uploadMedia(buffer, { media_type: type, media_category: isVideo ? "tweet_video" : "tweet_image" }));
  }

  const text = post.x?.text ?? post.text;
  const { data } = await client.v2.tweet(mediaIds.length ? { text, media: { media_ids: mediaIds } } : { text });
  return { id: data.id, url: `https://x.com/i/web/status/${data.id}` };
}
