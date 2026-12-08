// Builds dist/ from data/hours.json and src/. Usage: node scripts/build.mjs <base-url>
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const baseUrl = process.argv[2] ?? "./";
const data = JSON.parse(readFileSync("data/hours.json", "utf-8"));
const template = readFileSync("src/index.template.html", "utf-8");

const rows = data.days
  .map((d) =>
    d.closed
      ? `        <tr><td>${d.day}</td><td class="closed">Closed</td></tr>`
      : `        <tr><td>${d.day}</td><td>${d.open} – ${d.close}</td></tr>`
  )
  .join("\n");

const html = template
  .replaceAll("{{TITLE}}", data.title)
  .replaceAll("{{LOCATION}}", data.location)
  .replaceAll("{{BASE_URL}}", baseUrl)
  .replace("{{ROWS}}", rows)
  .replace("{{BUILT}}", new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC")
  .replace("{{COMMIT}}", (process.env.GITHUB_SHA ?? "local").slice(0, 7));

mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", html);
copyFileSync("src/style.css", "dist/style.css");
console.log(`Built dist/index.html with ${data.days.length} days for ${baseUrl}`);
