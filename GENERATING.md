# Writing the next day's questions

The nightly job follows these steps. Anyone can follow them by hand too.

## 1. Pick the date

The set is for **tomorrow in Philippine time** (Asia/Manila, UTC+8):

```bash
TZ=Asia/Manila date -d tomorrow +%F    # Linux
TZ=Asia/Manila date -v+1d +%F          # macOS
```

If `data/days/<date>.json` already exists, stop. Don't overwrite a published day.

## 2. Read before writing

- `questions.js`: the categories (`CATEGORIES`, with how many of each per day) and the built-in bank, for style.
- The 14 most recent files in `data/days/`, so the new set doesn't repeat sentences, and so topics within each category rotate. For example, if the last few agreement questions were all "neither/nor", use other patterns.

## 3. Write 20 questions

Save them to `data/days/<date>.json`:

```json
{
  "date": "2026-12-09",
  "questions": [
    { "c": "sva", "q": "The list of names ___ on the wall.", "o": ["is", "are"], "a": 0, "e": "The subject is “list” (singular); “of names” doesn’t change it." }
  ]
}
```

| field | meaning |
|---|---|
| `c` | category key from `CATEGORIES` |
| `q` | the prompt. Fill-in questions use exactly one `___`. Parts of speech (`pos`) mark exactly one word as `*word*`. The `correct` category uses the prompt `Which sentence is correct?` and full sentences as options. |
| `o` | 2–4 options |
| `a` | index of the correct option (0-based). Vary its position. |
| `e` | 1–2 sentence explanation of the rule, written for an English learner |

The number of questions per category must match `perDay` in `CATEGORIES` exactly (4 sva, 3 pos, 3 tense, 2 article, 2 prep, 2 pronoun, 1 compare, 2 words, 1 correct).

**Quality rules**
- The learner is a working professional whose first language isn't English. Use everyday adult topics like work, travel, family, food and news.
- Mix difficulty: about 8 easy, 8 medium and 4 hard questions. Hard means trickier patterns, such as collective nouns, "the number of" vs "a number of", the subjunctive, mixed conditionals or dangling modifiers.
- Exactly one option may be correct in standard American English. If a native speaker might reasonably say another option is fine too (for example casual "who" vs "whom", or "different than"), rewrite the question or drop that option.
- Every wrong option must be ungrammatical in that sentence, not just a different meaning. For example, "When I arrived, the meeting ___" can't offer both "had started" and "was starting", because both are correct English.
- Wrong options should be mistakes learners really make, not nonsense.
- Don't reuse a sentence from `questions.js` or any earlier day, and don't lightly reword one either. Adding "at school" to "Mathematics is my favorite subject" is still the same question. Write a new sentence, and where you can, test a different pattern than the built-in question does. The checker rejects questions that share most of their words with an existing one in the same category.
- Use straight ASCII quotes for JSON syntax. Curly quotes “ ” ’ are fine *inside* explanation text.

## 4. Self-check

Before validating, go through every question as if you were taking the quiz, without looking at `a`. If your answer differs from `a`, or you can argue for two options, fix the question.

## 5. Validate and publish

```bash
node scripts/validate.mjs <date>
```

Fix every problem it reports and run it again until it passes. Then commit only the new file and push to `main`:

```bash
git add data/days/<date>.json
git commit -m "Add questions for <date>"
git push origin main
```

The app downloads `data/days/<today>.json` from the `main` branch. If a day's file is missing, it falls back to the built-in bank, so a missed night doesn't break anything.
