// Publicação no Instagram pela Graph API: cria o contêiner de mídia, espera o processamento e publica.
import { config, mediaUrl } from "./config.js";

const { userId, token, host, version } = config.instagram;
const base = `https://${host}/${version}`;

async function call(method, path, params = {}) {
  const url = new URL(`${base}/${path}`);
  const body = new URLSearchParams({ ...params, access_token: token });
  const res = method === "GET"
    ? await fetch(`${url}?${body}`)
    : await fetch(url, { method, body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) {
    const e = json.error || {};
    throw new Error(`Instagram ${path}: ${e.message || res.statusText} (code ${e.code ?? res.status}${e.error_subcode ? `/${e.error_subcode}` : ""})`);
  }
  return json;
}

async function waitUntilReady(containerId) {
  for (let i = 0; i < 120; i++) { // vídeo pode levar alguns minutos para processar
    const { status_code } = await call("GET", containerId, { fields: "status_code" });
    if (status_code === "FINISHED") return;
    if (status_code === "ERROR" || status_code === "EXPIRED") throw new Error(`Instagram: o contêiner ${containerId} terminou com ${status_code}`);
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error(`Instagram: o contêiner ${containerId} não ficou pronto em 10 minutos`);
}

function itemParams(item, inCarousel) {
  const url = mediaUrl(item);
  const p = item.type === "video"
    ? { media_type: inCarousel ? "VIDEO" : "REELS", video_url: url }
    : { image_url: url };
  if (inCarousel) p.is_carousel_item = "true";
  else if (item.type === "video") {
    p.share_to_feed = "true"; // o Reel também aparece no feed do perfil
    if (item.thumbOffsetMs != null) p.thumb_offset = String(item.thumbOffsetMs); // o quadro da capa
  }
  return p;
}

export function checkInstagram(post, media) {
  const problems = [];
  const caption = post.instagram?.caption ?? post.text ?? "";
  if (!media.length) problems.push("o Instagram exige pelo menos uma imagem ou vídeo (rode npm run render)");
  if (media.length > 10) problems.push(`carrossel com ${media.length} itens (máximo 10)`);
  if ([...caption].length > 2200) problems.push(`legenda com ${[...caption].length} caracteres (máximo 2200)`);
  if ((caption.match(/#[\p{L}\p{N}_]+/gu) || []).length > 30) problems.push("mais de 30 hashtags");
  return problems;
}

export async function publishInstagram(post, media) {
  if (!userId || !token) throw new Error("Defina IG_USER_ID e IG_ACCESS_TOKEN");
  const caption = post.instagram?.caption ?? post.text ?? "";

  let creationId;
  if (media.length === 1) {
    ({ id: creationId } = await call("POST", `${userId}/media`, { ...itemParams(media[0], false), caption }));
  } else {
    const children = [];
    for (const item of media) {
      const { id } = await call("POST", `${userId}/media`, itemParams(item, true));
      children.push(id);
    }
    for (const id of children) await waitUntilReady(id);
    ({ id: creationId } = await call("POST", `${userId}/media`, { media_type: "CAROUSEL", children: children.join(","), caption }));
  }
  await waitUntilReady(creationId);
  const { id } = await call("POST", `${userId}/media_publish`, { creation_id: creationId });
  const { permalink } = await call("GET", id, { fields: "permalink" }).catch(() => ({}));
  return { id, url: permalink };
}

/** Confere o token sem publicar: devolve o @ da conta. */
export async function verifyInstagram() {
  const me = await call("GET", "me", { fields: "user_id,username" });
  if (userId && me.user_id && String(me.user_id) !== String(userId)) {
    throw new Error(`o token é da conta ${me.user_id} (@${me.username}), mas IG_USER_ID é ${userId}`);
  }
  // só responde se o token tiver a permissão de publicar (instagram_business_content_publish)
  const limit = await call("GET", `${userId}/content_publishing_limit`, { fields: "quota_usage,config" });
  const used = limit.data?.[0]?.quota_usage ?? 0, total = limit.data?.[0]?.config?.quota_total ?? "?";
  return `${me.username} (pode publicar: ${used}/${total} posts nas últimas 24 h)`;
}
