#!/usr/bin/env node
// Validates every daily question file in data/days/ against the rules in GENERATING.md.
// Usage: node scripts/validate.mjs            (all files)
//        node scripts/validate.mjs 2026-12-09 (one day, still checks duplicates against everything)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "questions.js"), "utf8") + ";this.__out = { QUESTIONS, CATEGORIES };", ctx);
const { QUESTIONS, CATEGORIES } = ctx.__out;

const daysDir = path.join(root, "data", "days");
const files = fs.readdirSync(daysDir).filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
const only = process.argv[2];
const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

// Fingerprint = prompt + correct answer, normalized. Same sentence with the same answer = duplicate.
const norm = s => s.toLowerCase().replace(/[“”"'’.,!?]/g, "").replace(/\s+/g, " ").trim();
const fp = q => norm(q.q.startsWith("Which sentence") ? q.o[q.a] : q.q + " => " + q.o[q.a]);
const seen = new Map();
for (const q of QUESTIONS) seen.set(fp(q), `questions.js ${q.id}`);

// Near-duplicate check: content words of the sentence + correct answer.
// Two questions are "too similar" when 75%+ of the smaller word set appears in the other.
const STOP = new Set("the a an and or but to of in on at for with is are was were be been am i you he she it we they me him us them my your his her our their its this that these those im ive dont doesnt didnt which sentence correct than as more most".split(" "));
const words = q => {
  const text = (q.q.startsWith("Which sentence") ? q.o[q.a] : q.q + " " + q.o[q.a]).toLowerCase().replace(/[’']/g, "");
  return new Set(text.split(/[^a-z]+/).filter(w => w.length > 1 && !STOP.has(w)));
};
const similar = (A, B) => {
  const small = A.size <= B.size ? A : B, big = small === A ? B : A;
  if (small.size < 3) return false;
  let n = 0; for (const w of small) if (big.has(w)) n++;
  return n / small.size >= 0.75;
};
const corpus = QUESTIONS.map(q => ({ where: `questions.js ${q.id}`, c: q.c, w: words(q) }));

for (const file of files) {
  const date = file.slice(0, 10);
  const check = !only || only === date;
  let day;
  try { day = JSON.parse(fs.readFileSync(path.join(daysDir, file), "utf8")); }
  catch (e) { err(file, `invalid JSON (${e.message})`); continue; }
  const qs = Array.isArray(day.questions) ? day.questions : [];

  if (check) {
    if (day.date !== date) err(file, `"date" is ${day.date}, expected ${date}`);
    if (qs.length !== 20) err(file, `has ${qs.length} questions, expected 20`);
    const counts = {};
    qs.forEach(q => counts[q.c] = (counts[q.c] || 0) + 1);
    for (const [c, v] of Object.entries(CATEGORIES)) {
      if ((counts[c] || 0) !== v.perDay) err(file, `category "${c}" has ${counts[c] || 0}, expected ${v.perDay}`);
    }
  }

  qs.forEach((q, i) => {
    const where = `${file} #${i + 1}`;
    if (check) {
      if (!CATEGORIES[q.c]) err(where, `unknown category "${q.c}"`);
      if (typeof q.q !== "string" || !q.q.trim()) err(where, "missing prompt q");
      if (!Array.isArray(q.o) || q.o.length < 2 || q.o.length > 4) err(where, "o must have 2–4 options");
      else {
        if (q.o.some(o => typeof o !== "string" || !o.trim())) err(where, "empty option");
        if (new Set(q.o.map(norm)).size !== q.o.length) err(where, "duplicate options");
      }
      if (!Number.isInteger(q.a) || !q.o || q.a < 0 || q.a >= q.o.length) err(where, "a must index into o");
      if (typeof q.e !== "string" || q.e.trim().length < 15) err(where, "explanation e is missing or too short");
      if (typeof q.q === "string") {
        const isWhich = q.q.startsWith("Which sentence");
        const stars = (q.q.match(/\*[^*]+\*/g) || []).length;
        const blanks = (q.q.match(/___/g) || []).length;
        if (q.c === "pos" && stars !== 1) err(where, "parts-of-speech questions need exactly one *highlighted* word");
        if (q.c !== "pos" && stars) err(where, "only pos questions may use *highlight*");
        if (q.c === "correct" && !isWhich) err(where, 'correct-category prompt must be "Which sentence is correct?"');
        if (q.c !== "pos" && !isWhich && blanks !== 1) err(where, "fill-in questions need exactly one ___");
      }
    }
    if (typeof q.q === "string" && Array.isArray(q.o) && q.o[q.a] !== undefined) {
      const key = fp(q);
      if (seen.has(key) && check) err(where, `duplicate of ${seen.get(key)}`);
      if (!seen.has(key)) seen.set(key, where);
      const w = words(q);
      if (check) {
        const near = corpus.find(o => o.c === q.c && !o.where.startsWith(file) && similar(w, o.w));
        if (near) err(where, `too similar to ${near.where}. Write a genuinely new sentence`);
      }
      corpus.push({ where, c: q.c, w });
    }
  });
}

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n` + errors.map(e => "  - " + e).join("\n"));
  process.exit(1);
}
console.log(`✓ ${only || files.length + " day file(s)"} valid`);
