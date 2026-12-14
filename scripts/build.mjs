import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const part1Path = path.join(rootDir, "src", "vault_part1.html");
const part2Path = path.join(rootDir, "src", "vault_part2.js");
const logosPath = path.join(rootDir, "src", "assets", "logos_base64.json");
const kitsPath = path.join(rootDir, "src", "assets", "kits_base64.json");
const outPath = path.join(rootDir, "index.html");

const part1 = fs.readFileSync(part1Path, "utf8");
const part2 = fs.readFileSync(part2Path, "utf8");
const logosJson = fs.readFileSync(logosPath, "utf8");
const kitsJson = fs.readFileSync(kitsPath, "utf8");

const finalHtml = part1 + "\n" + part2
    .replace("__LOGOS_JSON_PLACEHOLDER__", logosJson)
    .replace("__KITS_JSON_PLACEHOLDER__", kitsJson);

fs.writeFileSync(outPath, finalHtml, "utf8");
console.log(`Built ${outPath} (${fs.statSync(outPath).size} bytes)`);
