# Grammar Daily

A daily English grammar game: 20 questions a day on subject–verb agreement, parts of speech, tenses, articles, prepositions, pronouns, comparisons and commonly confused words. Every answer comes with a short explanation.

## Play

Download this repo (green **Code** button → **Download ZIP**, or `git clone`), then double-click **Grammar Daily.app**. You can also open `index.html` in any browser.

The first time, macOS may say the app is from an unidentified developer. Right-click it → **Open** → **Open**. You only have to do this once.

Progress (scores, streaks, mastery) is saved in the browser on each Mac.

## How new questions arrive

- Every night a scheduled Claude job writes the next day's 20 questions to `data/days/YYYY-MM-DD.json`, following [GENERATING.md](GENERATING.md), and pushes them here.
- When you press **Play**, the app downloads that day's file from this repo.
- If you're offline or a day's file is missing, the app builds a set from the built-in bank in `questions.js`.
- Questions from past days are added to **Practice** mode.

## Checking questions

```bash
node scripts/validate.mjs
```

This checks the format, the mix of categories (4 agreement, 3 parts of speech, 3 tenses, 2 articles, 2 prepositions, 2 pronouns, 1 comparison, 2 confusing words, 1 correct sentence), and duplicates. It also runs on GitHub after every push.
