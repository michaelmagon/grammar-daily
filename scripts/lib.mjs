// Shared helpers for validate.mjs and patterns.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Day files from this date on must use the easy → hard ramp (field d).
export const TIERS_FROM = "2026-12-09";

export function loadRepo() {
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, "questions.js"), "utf8") + ";this.__out = { QUESTIONS, CATEGORIES };", ctx);
  const { QUESTIONS, CATEGORIES } = ctx.__out;
  const PATTERNS = JSON.parse(fs.readFileSync(path.join(root, "data", "patterns.json"), "utf8"));
  const dir = path.join(root, "data", "days");
  const days = fs.readdirSync(dir).filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().map(file => {
    const date = file.slice(0, 10);
    try { return { file, date, day: JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) }; }
    catch (e) { return { file, date, day: null, parseError: e.message }; }
  });
  return { QUESTIONS, CATEGORIES, PATTERNS, days };
}

// A pattern can't come back until roughly every other pattern in its category has had a turn
// (capped at 14 days). E.g. 22 sva patterns, 4 per day → no repeat within 4 days.
export function rotationWindow(PATTERNS, CATEGORIES, c) {
  const n = Object.keys(PATTERNS[c] || {}).length;
  const k = CATEGORIES[c].perDay;
  return Math.min(14, Math.max(1, Math.floor(n / k) - 1));
}

export const daysBetween = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);

export function tomorrowInManila() {
  const now = new Date(Date.now() + 8 * 3600e3 + 864e5);
  return now.toISOString().slice(0, 10);
}
