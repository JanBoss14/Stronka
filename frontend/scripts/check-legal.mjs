// Fails while seller data or legal documents still contain placeholders (⬛ or {{VAR}} without a value).
// Run before every production deploy: npm run check:legal
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../src/", import.meta.url).pathname;
const files = ["config/company.ts", ...readdirSync(join(root, "content")).map((f) => `content/${f}`)];
let problems = 0;
for (const f of files) {
  readFileSync(join(root, f), "utf8").split("\n").forEach((line, i) => {
    if (line.includes("⬛") && !line.trim().startsWith("//") && !line.includes('PLACEHOLDER = "⬛"') && !line.includes("startsWith(PLACEHOLDER)")) {
      problems++;
      console.log(`${f}:${i + 1}: ${line.trim().slice(0, 140)}`);
    }
  });
}
const vars = readFileSync(join(root, "config/company.ts"), "utf8");
for (const f of files.filter((f) => f.startsWith("content/"))) {
  for (const [, k] of readFileSync(join(root, f), "utf8").matchAll(/\{\{(\w+)\}\}/g)) {
    if (!vars.includes(`${k}:`)) { problems++; console.log(`${f}: nieznana zmienna {{${k}}}`); }
  }
}
if (problems) {
  console.error(`\n✗ ${problems} niewypełnionych pozycji. Uzupełnij src/config/company.ts i src/content/*.md przed publikacją.`);
  process.exit(1);
}
console.log("✓ Dane sprzedawcy i dokumenty prawne są kompletne.");
