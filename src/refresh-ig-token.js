// O token de longa duração do Instagram vale 60 dias. Rode isto antes de vencer e troque o IG_ACCESS_TOKEN pelo novo.
import { config } from "./config.js";

const { token } = config.instagram;
if (!token) { console.error("Defina IG_ACCESS_TOKEN"); process.exit(1); }
const res = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`);
const json = await res.json();
if (!res.ok || json.error) { console.error(json.error?.message ?? res.statusText); process.exit(1); }
console.log(`Novo token (vale ${Math.round(json.expires_in / 86400)} dias). Atualize o IG_ACCESS_TOKEN no .env e no GitHub:\n${json.access_token}`);
