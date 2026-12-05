// A fila: um arquivo por post em posts/, e o que já foi publicado em state/published.json.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const POSTS_DIR = join(ROOT, "posts");
const STATE_FILE = join(ROOT, "state", "published.json");

export function loadPosts() {
  return readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const post = JSON.parse(readFileSync(join(POSTS_DIR, f), "utf8"));
      return { id: f.replace(/\.json$/, ""), ...post };
    });
}

/** As imagens de um post: as que o render.js gerou (media/<id>/NN.png), ou a lista "media" do próprio post. */
export function mediaFor(post) {
  if (post.media?.length) return post.media;
  const dir = join(ROOT, "media", post.id);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".png") || f.endsWith(".jpg"))
    .sort()
    .map((f) => ({ type: "image", path: `media/${post.id}/${f}` }));
}

export function loadState() {
  return existsSync(STATE_FILE) ? JSON.parse(readFileSync(STATE_FILE, "utf8")) : {};
}

export function saveState(state) {
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + "\n");
}
