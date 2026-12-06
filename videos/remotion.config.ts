import { Config } from "@remotion/cli/config";

// O caminho desta pasta é longo demais para o Windows extrair o navegador do Remotion; usa o que o projeto
// da Publishub já baixou (ou defina REMOTION_BROWSER).
Config.setBrowserExecutable(
  process.env.REMOTION_BROWSER ??
    "C:/Users/valmi/Publishub-/social-assets/publishub-motion/source/node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe",
);
Config.setVideoImageFormat("jpeg");
