# Modifying Taschen-Dolmetscher

A map of the code for anyone changing the game. The app's source lives in
`src/`; static files (photos, thumbnails, favicon, preview image) live in
`public/`. Setup and commands are in the [README](README.md#for-developers).

---

## How the app is put together

The site is a single page with three views, picked by the part of the
address after `#`:

| Address | View |
|---|---|
| `/` | The game |
| `/#/archive` | Every photograph and reading, without the quiz |
| `/#/sources` | Where every photograph and reading comes from |

The game is played in **rounds of 10**, one question at a time. A right
answer reveals the translation, a photograph and a reading; a wrong one shows
a short strip with a portrait. Players can skip, look back with Previous, and
retry what they missed at the end of each round. Progress, score, language
pair and answer format are saved in the browser's `localStorage`.

---

## Entry points

| File | Purpose |
|---|---|
| `src/main.tsx` | Mounts the React app |
| `src/App.tsx` | Top-level state (score, language pair, format, dark mode), the page switch between game, Archive and Sources, the start-over prompt |
| `src/index.css` | Tailwind setup, colour variables for light and dark mode, font declarations |

---

## Components (`src/components/`)

| File | What it controls |
|---|---|
| `Navbar.tsx` | Top bar: History and How to Play menus, Archive/Game link, theme toggle, desktop score |
| `Header.tsx` | Title, subtitle and the soldier doodles |
| `LanguageSelector.tsx` | The from/to language dropdowns |
| `QuestionsFormat.tsx` | The "multiple choice / type your answer" toggle |
| `TopoBand.tsx` | The band with the topographic-map pattern behind the two controls above |
| `QuestionsContainer.tsx` | The game itself: rounds, Next, Skip, Previous, saving and resuming |
| `Question.tsx` | One question in typing mode |
| `ScoreTracker.tsx` | The score: a pill in the nav bar on desktop, a floating bar on phones |
| `StartOverDialog.tsx` | "Start over?" confirmation before a new game |
| `Footer.tsx` | Dedication band, links, credit line and copyright |

### Question parts (`src/components/question/`)

| File | What it controls |
|---|---|
| `MultiChoiceQuestion.tsx` | One question in multiple-choice mode |
| `QuestionHeader.tsx` | The question, and the translation once it's solved |
| `AnswerChoices.tsx` | The four answer choices; wrong ones get crossed out |
| `SubmitSection.tsx` | The Submit button |
| `FeedbackOverlay.tsx` | The wrong-answer strip with its portrait |
| `ContentSection.tsx` | The photograph and reading shown on a solved card |
| `ImageViewer.tsx` | Full-screen photo with caption and source link, used in the game and the Archive |
| `MediaImage.tsx`, `CollapsibleInfo.tsx`, `InfoText.tsx` | The photo, its caption toggle and the reading text |

### Rounds (`src/components/round/`)

| File | What it controls |
|---|---|
| `RoundProgress.tsx` | "Round 3 of 8 · Question 4 of 10" and the segment strip |
| `RoundSummary.tsx` | The end-of-round screen: score, "To review" list, phrases seen |
| `SolvedCard.tsx` | A solved question shown read-only when looking back with Previous |

### Other pages

| File | What it controls |
|---|---|
| `archive/Archive.tsx` | The Archive: rows of thumbnails with a reading between rows, then all readings |
| `sources/Sources.tsx` | The Sources page: phrasebook, photographs by archive, readings by book, design note |
| `sources/sourceGroups.ts` | Groups photos by archive and readings by book; readable archive names live here |

`ui/` holds the small set of shadcn/ui building blocks (dialog, select, card
and so on) the components above use.

---

## Hooks, utilities and types

| File | What it does |
|---|---|
| `hooks/useHashRoute.ts` | Reads `#/archive` and `#/sources` to pick the page |
| `hooks/useDarkMode.ts`, `contexts/DarkModeContext.tsx` | Light/dark theme, remembered in `localStorage` |
| `hooks/useHighScore.ts` | Best score, remembered in `localStorage` |
| `hooks/useShareScore.ts` | Share sheet or clipboard, and the game's public address |
| `hooks/useColumns.ts` | How many thumbnails fit in an Archive row |
| `utils/savedGame.ts` | Saves and restores the game in progress, score and settings |
| `utils/questionHelpers.ts` | Picks the question and answer for the chosen language pair |
| `utils/helpers.ts` | Shuffling |
| `utils/haptics.ts` | Phone vibration on right and wrong answers |
| `utils/preloadImage.ts` | Starts loading a card's photo before it's revealed |
| `utils/thumbUrl.ts` | Finds a photo's Archive thumbnail |
| `types/` | Shared TypeScript types (`LanguageType`, `QuestionType`, `MediaItem`, `InfoItem`) |

---

## Data (`src/assets/data/`)

| File | Contents |
|---|---|
| `improved_data_deepseek_en_array.json` | The 74 phrases |
| `multiple_choice_data_claude.json` | Four answer choices per phrase, in each language |
| `imagesData_local.json` | The photographs |
| `infoData.json` | The readings |
| `wrongAnswerImages.json` | The portraits shown after a wrong answer |

`imagesData.json` and `original_data.json` are earlier versions and aren't used.

**Phrases and choices go together by position:** the 5th entry in the choices
file belongs to the 5th phrase. Each choice list must include the correct
answer. A phrase looks like this, with `en` listing every accepted English
answer:

```json
{ "de": "Halt!", "en": ["Stop!", "Halt!"], "phonetic": "Stoj!", "ru": "Стой!" }
```

and its choices:

```json
{
  "ru": ["Стой!", "Беги!", "Сиди!", "Лежи!"],
  "en": ["Stop!", "Run!", "Sit!", "Walk!"],
  "de": ["Halt!", "Lauf!", "Sitz!", "Geh!"]
}
```

**Photos and readings are not tied to phrases.** Each game shuffles them and
pairs them with the phrases at random, so there must be at least as many
photos and readings as phrases.

A photograph:

```json
{
  "imgUrl": "images/<file name>.jpg",
  "sourceUrl": "https://… (the page the photo came from)",
  "imgCaption": "Soviet soldiers change their clocks to Moscow time…",
  "altText": "A Soviet soldier on a ladder turns the hands of a large street clock…",
  "photog": "Photographer, where known"
}
```

Optional fields: `credit` and `originalArchive`, shown on the Sources page.

A reading:

```json
{
  "text": "The passage…",
  "sourceChicago": "Author. Title. Place: Publisher, Year.",
  "sourceAPA": "…",
  "worldCatLink": "https://…",
  "googleBooksLink": "https://…"
}
```

Readings from the same book are grouped on the Sources page by their
`sourceChicago` text, so use exactly the same citation for every passage from
one book.

**Changing how many phrases, photos or readings there are** resets games that
players have in progress (their saved order would no longer fit the data).

---

## Common edits

**Change the History or How to Play text**
→ `src/components/Navbar.tsx`, in the `NavigationMenuContent` for `"history"` or `"game"`.

**Add or edit a phrase**
→ Edit the phrase in `improved_data_deepseek_en_array.json` and its choices,
at the same position, in `multiple_choice_data_claude.json`.

**Add a photograph**
→ Put the file in `public/images/`, add its entry to `imagesData_local.json`
(with alt text), then run `pnpm thumbs` to make its Archive thumbnail. If it
comes from a new site, add a readable name for that site to `ARCHIVE_NAMES`
in `src/components/sources/sourceGroups.ts`.

**Add a reading**
→ Add it to `infoData.json`, reusing the exact `sourceChicago` text if the book is already cited.

**Change the wrong-answer portraits**
→ `src/assets/data/wrongAnswerImages.json`.

**Change round length**
→ `ROUND_SIZE` in `src/components/QuestionsContainer.tsx`.

**Change the footer links or credit line**
→ `src/components/Footer.tsx`.

**Change fonts or colours**
→ The `@theme inline` block and the `:root` / `.dark` blocks in `src/index.css`.

---

## Tech stack

- React 19 + TypeScript, built with Vite
- Tailwind CSS v4
- shadcn/ui + Radix UI primitives
- Deployed to <https://taschendolmetscher.org> by GitHub Actions
  (`.github/workflows/deploy.yml`): every push to `main` builds `dist/` and
  publishes it to the `gh-pages` branch, which GitHub Pages serves
