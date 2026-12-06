// Gera as artes dos carrosséis (1080 × 1350) a partir de posts/*.json, com o Edge ou o Chrome em modo headless.
// Uso: node src/render.js            (todos os posts)
//      node src/render.js 01         (só os posts cujo nome começa com "01")
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { loadPosts, ROOT } from "./queue.js";

const run = promisify(execFile);

const BROWSERS = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

const browser = BROWSERS.find((p) => existsSync(p));
if (!browser) {
  console.error("Nenhum Edge ou Chrome encontrado. Defina BROWSER com o caminho do executável.");
  process.exit(1);
}

const template = readFileSync(join(ROOT, "design/slide.html"), "utf8");
const logo = readFileSync(join(ROOT, "brand/simbolo.svg"), "utf8");
const buildDir = join(ROOT, "build");
mkdirSync(buildDir, { recursive: true });

const filter = process.argv[2];
const posts = loadPosts().filter((p) => p.slides?.length && (!filter || p.id.startsWith(filter)));

for (const post of posts) {
  const outDir = join(ROOT, "media", post.id);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  for (const [i, slide] of post.slides.entries()) {
    const page = i + 1;
    const inject = `<script>window.SLIDE=${JSON.stringify(slide)};window.PAGE=${page};window.TOTAL=${post.slides.length};window.LOGO=${JSON.stringify(logo)};</script>`;
    const html = template.replace('<div class="slide" id="root"></div>', `<div class="slide" id="root"></div>${inject}`);
    const htmlPath = join(buildDir, `${post.id}-${page}.html`);
    writeFileSync(htmlPath, html);

    const png = resolve(outDir, `${String(page).padStart(2, "0")}.png`);
    await run(browser, [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--window-size=1080,1350",
      "--virtual-time-budget=8000",
      `--screenshot=${png}`,
      pathToFileURL(htmlPath).href,
    ]);
    if (!existsSync(png)) throw new Error(`O navegador não gerou ${png}`);
  }
  console.log(`✓ ${post.id}: ${post.slides.length} slides em media/${post.id}/`);
}
