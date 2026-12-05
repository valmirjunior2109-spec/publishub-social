import { existsSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./queue.js";

const envFile = join(ROOT, ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const env = (k, fallback) => process.env[k]?.trim() || fallback;

export const config = {
  /** Endereço público onde as imagens de media/ ficam acessíveis (o Instagram baixa a imagem por URL). */
  mediaBaseUrl: env("MEDIA_BASE_URL")?.replace(/\/+$/, ""),
  /** Posts atrasados mais do que isso não são publicados (evita soltar posts velhos se o agendador ficou parado). */
  maxLateHours: Number(env("MAX_LATE_HOURS", "24")),
  instagram: {
    userId: env("IG_USER_ID"),
    token: env("IG_ACCESS_TOKEN"),
    // graph.instagram.com para "Instagram API with Instagram Login"; graph.facebook.com se o login for pelo Facebook
    host: env("IG_GRAPH_HOST", "graph.instagram.com"),
    version: env("IG_GRAPH_VERSION", "v24.0"),
  },
  x: {
    appKey: env("X_API_KEY"),
    appSecret: env("X_API_SECRET"),
    accessToken: env("X_ACCESS_TOKEN"),
    accessSecret: env("X_ACCESS_SECRET"),
  },
};

export function mediaUrl(item) {
  if (item.url) return item.url;
  if (!config.mediaBaseUrl) throw new Error("Defina MEDIA_BASE_URL: o Instagram só aceita imagens por uma URL pública.");
  return `${config.mediaBaseUrl}/${item.path}`;
}
