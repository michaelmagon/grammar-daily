# Grammar Daily

A daily English grammar game: 20 questions a day covering the [Wordvice Language Rules](https://wordvice.com/blog/topic/category/language-rules/) topics: subject–verb agreement, sentence structure (simple, compound, complex, compound-complex), verb tenses, parts of speech, nouns, pronouns, adjectives, adverbs, articles, prepositions, phrasal verbs, conjunctions, active and passive voice, modifiers, parallelism, punctuation and proofreading. Every answer comes with a short explanation.

## Play

**Online:** https://michaelmagon.github.io/grammar-daily/. Works on any phone, tablet or computer, nothing to install.

**On a Mac, offline:** download this repo (green **Code** button → **Download ZIP**, or `git clone`), then double-click **Grammar Daily.app**. You can also open `index.html` in any browser.

The first time, macOS may say the app is from an unidentified developer. Right-click it → **Open** → **Open**. You only have to do this once.

Progress (scores, streaks, mastery) is saved in the browser on each Mac.

## How new questions arrive

- Every night a scheduled Claude job writes the next day's 20 questions to `data/days/YYYY-MM-DD.json`, following [GENERATING.md](GENERATING.md), and pushes them here.
- When you press **Play**, the app downloads that day's file from this repo.
- If you're offline or a day's file is missing, the app builds a set from the built-in bank in `questions.js`.
- Each day gets harder as you go: Warm-up (1–5), Medium (6–10), Hard (11–15) and Expert (16–20).
- Every question is tagged with a grammar pattern from `data/patterns.json`. A pattern can't come back until the others in its category have had a turn (`node scripts/patterns.mjs` shows what's available).
- Questions from past days are added to **Practice** mode.

## Checking questions

```bash
node scripts/validate.mjs
```

This checks the format, the easy-to-hard order, pattern rotation, the mix of categories (2 each of agreement, sentence structure and tenses, and 1 of each other topic), and duplicates. It also runs on GitHub after every push.
