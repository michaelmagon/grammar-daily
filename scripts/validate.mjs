#!/usr/bin/env node
// Validates every daily question file in data/days/ against the rules in GENERATING.md.
// Usage: node scripts/validate.mjs            (all files)
//        node scripts/validate.mjs 2026-12-09 (one day, still checks history and duplicates against everything)
import { loadRepo, rotationWindow, daysBetween, TIERS_FROM, MIX_FROM, mixFor } from "./lib.mjs";

const { QUESTIONS, CATEGORIES, PATTERNS, days } = loadRepo();
const only = process.argv[2];
const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);

for (const c of Object.keys(CATEGORIES)) if (!PATTERNS[c]) err("data/patterns.json", `no patterns for category "${c}"`);

// Exact duplicate = same sentence with the same answer.
const norm = s => s.toLowerCase().replace(/[“”"'’.,!?]/g, "").replace(/\s+/g, " ").trim();
// Two-line prompts ("What type of sentence is this?\n<sentence>") are compared by their sentence only.
const body = q => q.q.includes("\n") ? q.q.slice(q.q.indexOf("\n") + 1) : q.q;
const fp = q => norm(q.q.startsWith("Which sentence") ? q.o[q.a] : body(q) + " => " + q.o[q.a]);
const seen = new Map();
for (const q of QUESTIONS) seen.set(fp(q), `questions.js ${q.id}`);

// Near duplicate = 75%+ of the smaller set of content words appears in the other question.
const STOP = new Set("the a an and or but to of in on at for with is are was were be been am i you he she it we they me him us them my your his her our their its this that these those im ive dont doesnt didnt which sentence correct than as more most simple compound complex".split(" "));
const words = q => {
  const text = (q.q.startsWith("Which sentence") ? q.o[q.a] : body(q) + " " + q.o[q.a]).toLowerCase().replace(/[’']/g, "");
  return new Set(text.split(/[^a-z]+/).filter(w => w.length > 1 && !STOP.has(w)));
};
const similar = (A, B) => {
  const small = A.size <= B.size ? A : B, big = small === A ? B : A;
  if (small.size < 3) return false;
  let n = 0; for (const w of small) if (big.has(w)) n++;
  return n / small.size >= 0.75;
};
const corpus = QUESTIONS.map(q => ({ where: `questions.js ${q.id}`, c: q.c, w: words(q) }));

const TIER_NAMES = { 1: "warm-up", 2: "medium", 3: "hard", 4: "expert" };

for (const { file, date, day, parseError } of days) {
  if (parseError) { err(file, `invalid JSON (${parseError})`); continue; }
  const check = !only || only === date;
  const qs = Array.isArray(day.questions) ? day.questions : [];

  if (check) {
    if (day.date !== date) err(file, `"date" is ${day.date}, expected ${date}`);
    if (qs.length !== 20) err(file, `has ${qs.length} questions, expected 20`);
    const mix = mixFor(date, CATEGORIES);
    const counts = {};
    qs.forEach(q => counts[q.c] = (counts[q.c] || 0) + 1);
    for (const [c, n] of Object.entries(mix)) {
      if ((counts[c] || 0) !== n) err(file, `category "${c}" has ${counts[c] || 0}, expected ${n}`);
    }

    // Difficulty ramp: 5 questions per tier, listed easiest first, max 2 of one category per tier.
    if (date >= TIERS_FROM) {
      const tiers = { 1: 0, 2: 0, 3: 0, 4: 0 };
      let prev = 0;
      qs.forEach((q, i) => {
        if (![1, 2, 3, 4].includes(q.d)) { err(`${file} #${i + 1}`, "d must be 1, 2, 3 or 4"); return; }
        tiers[q.d]++;
        if (q.d < prev) err(`${file} #${i + 1}`, "questions must be listed easiest first (d must never go down)");
        prev = q.d;
      });
      for (const t of [1, 2, 3, 4]) if (tiers[t] !== 5) err(file, `has ${tiers[t]} ${TIER_NAMES[t]} (d=${t}) questions, expected 5`);
      for (const t of [1, 2, 3, 4]) {
        const per = {};
        qs.filter(q => q.d === t).forEach(q => per[q.c] = (per[q.c] || 0) + 1);
        for (const [c, n] of Object.entries(per)) if (n > 2) err(file, `${TIER_NAMES[t]} tier has ${n} "${c}" questions; spread categories, max 2 per tier`);
      }
    }

    // Pattern rotation (days before MIX_FROM used the old topic list and are frozen)
    const used = new Set();
    if (date >= MIX_FROM) qs.forEach((q, i) => {
      const where = `${file} #${i + 1}`;
      if (!PATTERNS[q.c] || !PATTERNS[q.c][q.p]) { err(where, `p "${q.p}" is not a pattern for "${q.c}" in data/patterns.json`); return; }
      const key = `${q.c}/${q.p}`;
      if (used.has(key)) err(where, `pattern ${key} is used twice in one day`);
      used.add(key);
      const win = rotationWindow(PATTERNS, CATEGORIES, q.c);
      for (const other of days) {
        if (other === undefined || other.date >= date || !other.day) continue;
        const gap = daysBetween(other.date, date);
        if (gap > win) continue;
        if ((other.day.questions || []).some(o => o.c === q.c && o.p === q.p)) {
          err(where, `pattern ${key} was used ${gap} day(s) earlier (${other.date}); "${q.c}" patterns can't repeat within ${win} days. Run node scripts/patterns.mjs ${date}`);
        }
      }
    });
  }

  qs.forEach((q, i) => {
    const where = `${file} #${i + 1}`;
    if (check) {
      if (!(q.c in mixFor(date, CATEGORIES))) err(where, `unknown category "${q.c}"`);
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
        const lines = q.q.split("\n");
        const twoLine = lines.length > 1;
        const stars = (q.q.match(/\*[^*]+\*/g) || []).length;
        const blanks = (q.q.match(/___/g) || []).length;
        if (twoLine && (lines.length !== 2 || !lines[0].trim() || !lines[1].trim())) err(where, "a two-line prompt needs exactly two non-empty lines: the question, then the sentence");
        if (twoLine && isWhich) err(where, '"Which sentence…" prompts are one line; put the sentences in the options');
        if (q.c === "pos" && stars !== 1) err(where, "parts-of-speech questions need exactly one *highlighted* word");
        if (q.c !== "pos" && stars) err(where, "only pos questions may use *highlight*");
        if (q.c === "correct" && q.q !== "Which sentence is correct?") err(where, 'correct-category prompt must be exactly "Which sentence is correct?"');
        if (q.c === "structure" && !isWhich && !twoLine) err(where, 'structure questions are "Which sentence is a … sentence?" or a two-line "What type of sentence is this?\n<sentence>"');
        if (q.c !== "pos" && !isWhich && !twoLine && blanks !== 1) err(where, "fill-in questions need exactly one ___");
        if (twoLine && blanks > 1) err(where, "at most one ___ in a two-line prompt");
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
console.log(`✓ ${only || days.length + " day file(s)"} valid`);
