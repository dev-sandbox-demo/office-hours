// Validates data/hours.json and the built page. Exits 1 on any problem.
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync("data/hours.json", "utf-8"));
const html = readFileSync("dist/index.html", "utf-8");
const problems = [];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

if (data.days.map((d) => d.day).join() !== WEEK.join()) {
  problems.push("days must list Monday to Sunday exactly once, in order");
}
for (const d of data.days) {
  if (d.closed) continue;
  for (const field of ["open", "close"]) {
    if (!TIME.test(d[field] ?? "")) problems.push(`${d.day}: ${field} "${d[field]}" is not a valid HH:MM time`);
  }
  if (TIME.test(d.open) && TIME.test(d.close) && d.close <= d.open) {
    problems.push(`${d.day}: close ${d.close} must be after open ${d.open}`);
  }
}
for (const day of WEEK) {
  if (!html.includes(`<td>${day}</td>`)) problems.push(`built page is missing ${day}`);
}
if (html.includes("{{")) problems.push("built page still contains a {{placeholder}}");

if (problems.length) {
  console.error(`Check failed with ${problems.length} problem(s):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log("Check passed: 7 days, valid times, no leftover placeholders.");
