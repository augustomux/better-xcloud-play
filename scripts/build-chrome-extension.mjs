// Gera a extensão do Chrome a partir do userscript (fonte única de verdade).
// Uso: node scripts/build-chrome-extension.mjs
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

copyFileSync(
  join(root, "better-xcloud-play.user.js"),
  join(root, "chrome-extension", "content.js"),
);

const manifestPath = join(root, "chrome-extension", "manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
manifest.version = pkg.version;
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

console.log(`Extensão do Chrome sincronizada: versão ${pkg.version}`);
