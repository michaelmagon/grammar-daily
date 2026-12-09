# Writing the next day's questions

The nightly job follows these steps. Anyone can follow them by hand too.

## 1. Pick the date

The set is for **tomorrow in Philippine time** (Asia/Manila, UTC+8):

```bash
TZ=Asia/Manila date -d tomorrow +%F    # Linux
TZ=Asia/Manila date -v+1d +%F          # macOS
```

If `data/days/<date>.json` already exists, stop. Don't overwrite a published day.

## 2. Choose the grammar patterns

```bash
node scripts/patterns.mjs <date>
```

This lists every grammar pattern in each category from `data/patterns.json`, with the least recently used ones first. Patterns marked ✗ were used too recently and the checker will reject them. For each category, pick the patterns you need from the **top** of its ✓ list, so every pattern gets a turn before any comes back. Each question tests exactly one pattern, and no pattern appears twice in a day.

## 3. Read before writing

- `questions.js`: the categories (`CATEGORIES`, with how many of each per day) and the built-in bank, for style and for examples of every question form.
- The 14 most recent files in `data/days/`, so the new set doesn't repeat or lightly reword sentences.

## 4. Write 20 questions

Save them to `data/days/<date>.json`, **listed from easiest to hardest**:

```json
{
  "date": "2026-12-11",
  "questions": [
    { "c": "sva", "p": "none-of", "d": 1, "q": "None of the milk ___ left.", "o": ["is", "are"], "a": 0, "e": "“Milk” is uncountable, so “none of the milk” takes a singular verb." }
  ]
}
```

| field | meaning |
|---|---|
| `c` | category key from `CATEGORIES` |
| `p` | the grammar pattern it tests, a key under that category in `data/patterns.json` |
| `d` | difficulty tier: 1 warm-up, 2 medium, 3 hard, 4 expert (see below) |
| `q` | the prompt, in one of four forms (see "Question forms" below) |
| `o` | 2–4 options |
| `a` | index of the correct option (0-based). Vary its position. |
| `e` | 1–2 sentence explanation of the rule, written for an English learner |

The number of questions per category must match `perDay` in `CATEGORIES` exactly: **2 each** of `sva`, `structure` and `tense`, and **1 each** of `pos`, `noun`, `pronoun`, `adj`, `adverb`, `article`, `prep`, `phrasal`, `conj`, `voice`, `modifier`, `parallel`, `punct` and `correct`.

The topics follow the Language Rules section of Wordvice (https://wordvice.com/blog/topic/category/language-rules/): punctuation, verb tenses, phrasal verbs, articles, sentence structure, modifiers, adjectives, adverbs, nouns, pronouns, subject–verb agreement, prepositions, conjunctions, active/passive voice, parallelism, and proofreading. The patterns in `data/patterns.json` break each topic into the specific rules to test. Write your own sentences; don't copy examples from that site.

**Question forms**

| form | `q` looks like | used for |
|---|---|---|
| Fill in the blank | `"She ___ to work every day."` (exactly one `___`) | most topics |
| Part of speech | `"She sings *beautifully*."` (exactly one `*word*`) | `pos` only |
| Pick a sentence | `"Which sentence is correct?"`, `"Which sentence is a complex sentence?"`, `"Which sentence is in the passive voice?"`, `"Which sentence is punctuated correctly?"`, `"Which sentence has a dangling modifier?"` (options are full sentences) | any topic; `correct` always uses exactly `"Which sentence is correct?"` |
| Question + sentence | two lines separated by `\n`: `"What type of sentence is this?\nI like animals because they are cute."` The first line is shown as the question, the second as the sentence. The sentence may contain one `___`. | `structure` (also e.g. `"What is the passive version of this sentence?\n…"` in `voice`, `"What is the subject of this sentence?\n…"` in `structure`) |

**Sentence structure (`structure`).** Mix the two directions over the days: "What type of sentence is this?" with the options `["Simple", "Compound", "Complex", "Compound-complex"]` in that order, and "Which sentence is a compound-complex sentence?" (or simple, compound, complex) with four full sentences, exactly one of that type. The definitions:
- simple: one independent clause (it can have two subjects or two verbs: "Ana and Ben cooked and cleaned.")
- compound: two or more independent clauses joined by for/and/nor/but/or/yet/so, a semicolon, or a semicolon + however/therefore
- complex: one independent clause + at least one dependent clause (because, although, when, if, who, which, that…)
- compound-complex: two or more independent clauses + at least one dependent clause

Count the clauses carefully before you set `a`: every clause needs its own subject and finite verb. Phrases like "after a long day" or "to finish the report" are not clauses. Good traps are long simple sentences, simple sentences with two verbs, and "however" (a transition, not a subordinator).

**Identification questions** (parts of speech, sentence types, "which sentence is passive / has a dangling modifier / means…") have exactly one option that fits. The other options may be perfectly grammatical sentences, but they must clearly *not* fit the label. The same goes for meaning questions in `conj` and `phrasal` ("call ___ the meeting" = cancel): the wrong options can be real words, but only one can make sense in that sentence.

**Difficulty ramp.** The quiz gets harder as it goes, like a daily puzzle. There are exactly 5 questions in each tier, in this order, with at most 2 from the same category in a tier:

| tier | questions | what it feels like |
|---|---|---|
| `d: 1` warm-up | 1–5 | A common pattern in a short, everyday sentence. Most intermediate learners get it right. |
| `d: 2` medium | 6–10 | Needs a specific rule, or has a distractor that sounds natural. |
| `d: 3` hard | 11–15 | Tricky patterns (collective nouns, "the number of", past perfect, by vs until), longer sentences, or more than one tempting wrong option. |
| `d: 4` expert | 16–20 | What advanced learners and many native speakers get wrong: subjunctive, inversion, mixed conditionals, "every … and …", compound-complex sentences with a hidden dependent clause, dangling modifiers that sound natural, sentence-level errors. Use 3–4 options. |

Make the difficulty come from the grammar, not from rare vocabulary or confusing wording.

**Expert questions are hard because the wrong options are tempting, not because there are more of them.** Every wrong option in an Expert question should be something a fluent, educated speaker might actually write: "were" after "The manager, along with her assistants…", "accepted" in "I wish I ___ that offer when I had the chance", "are" after "Every manager and supervisor…". If a wrong option is obviously broken (like "will be sit" or "am sit"), the question isn't Expert: make the distractors subtler, or move it down a tier and write a harder one.

**Quality rules**
- The learner is a working professional whose first language isn't English. Use everyday adult topics like work, travel, family, food and news.
- Exactly one option may be correct in standard American English. If a native speaker might reasonably say another option is fine too (for example casual "who" vs "whom", or "different than"), rewrite the question or drop that option.
- In fill-in and "Which sentence is correct?" questions, every wrong option must be ungrammatical in that sentence, not just a different meaning (identification and meaning questions are the exception, see above). For example, "When I arrived, the meeting ___" can't offer both "had started" and "was starting", because both are correct English.
- Wrong options should be mistakes learners really make, not nonsense.
- Don't reuse a sentence from `questions.js` or any earlier day, and don't lightly reword one either. Adding "at school" to "Mathematics is my favorite subject" is still the same question. The checker rejects questions that share most of their words with an existing one in the same category.
- Use straight ASCII quotes for JSON syntax. Curly quotes “ ” ’ are fine *inside* explanation text.

## 5. Self-check

Before validating, go through every question as if you were taking the quiz, without looking at `a`. If your answer differs from `a`, or you can argue for two options, fix the question. Then read the 20 in order and check that they really do get harder.

## 6. Validate and publish

```bash
node scripts/validate.mjs <date>
```

Fix every problem it reports and run it again until it passes. Then commit only the new file and push to `main`:

```bash
git add data/days/<date>.json
git commit -m "Add questions for <date>"
git push origin main
```

The app downloads `data/days/<today>.json` from the `main` branch and shows the questions in file order. If a day's file is missing, it falls back to the built-in bank, so a missed night doesn't break anything.
