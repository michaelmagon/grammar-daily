#!/usr/bin/env node
// Shows which grammar patterns can be used on a given date, least recently used first.
// Usage: node scripts/patterns.mjs [YYYY-MM-DD]   (default: tomorrow in Asia/Manila)
import { loadRepo, rotationWindow, daysBetween, tomorrowInManila, mixFor } from "./lib.mjs";

const { CATEGORIES, PATTERNS, days } = loadRepo();
const date = process.argv[2] || tomorrowInManila();

const lastUsed = {};
for (const { date: d, day } of days) {
  if (!day || d >= date) continue;
  for (const q of day.questions || []) if (q.p) lastUsed[`${q.c}/${q.p}`] = d;
}

console.log(`Patterns for ${date}: pick from the top of each list (never used, or longest ago).\n`);
const mix = mixFor(date, CATEGORIES);
for (const [c, cat] of Object.entries(CATEGORIES)) {
  if (!mix[c]) continue;
  const win = rotationWindow(PATTERNS, CATEGORIES, c);
  const rows = Object.entries(PATTERNS[c] || {}).map(([p, desc]) => {
    const last = lastUsed[`${c}/${p}`];
    const gap = last ? daysBetween(last, date) : Infinity;
    return { p, desc, last, gap, ok: gap > win };
  }).sort((a, b) => b.gap - a.gap || a.p.localeCompare(b.p));
  console.log(`## ${c}: ${cat.name}  (need ${cat.perDay}; a pattern can't repeat within ${win} days)`);
  for (const r of rows) {
    const when = r.last ? `last used ${r.last}` : "never used";
    console.log(`  ${r.ok ? "✓" : "✗"} ${r.p.padEnd(28)} ${when.padEnd(22)} ${r.desc}`);
  }
  console.log("");
}
