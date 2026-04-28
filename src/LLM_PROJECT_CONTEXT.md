# Cell Energy Quest LLM Context

## Project Goal

`Cell Energy Quest` is a Google Apps Script web app for 9th grade Biology review.

The instructional goal is for students to understand:

- Photosynthesis happens in chloroplasts.
- Aerobic cellular respiration happens in mitochondria.
- Photosynthesis uses carbon dioxide, water, and sunlight to make glucose and oxygen.
- Aerobic cellular respiration uses glucose and oxygen to make ATP, carbon dioxide, and water.
- The products of one process can become inputs for the other.

This is designed as a classroom station game with:

- iPad-friendly controls
- immediate feedback
- chapter-based progression
- Google Sheets-backed progress saving
- replay support where only higher scores replace saved scores

## Current Game Shape

The current game has 4 chapters and 40 total points:

1. `Organelle Command`
2. `Reactant Factory`
3. `Mitochondria Power Plant`
4. `Glucose Journey`

There used to be a fifth chapter, `Misconception Challenge`, but it was removed later in iteration.

Progression rule:

- a student needs `5/10` or better on a chapter to unlock the next one
- there is also a temporary `Teacher Skip` button for testing that bypasses this requirement

## Why There Is a `src/` Folder

The repository uses a local Apps Script + `clasp` style structure instead of placing `.gs` and `.html` files at repo root.

That choice came from the implementation spec, which recommended a local layout like:

```text
src/Code.gs
src/index.html
src/styles.html
src/client.js.html
src/gameData.js.html
appsscript.json
```

This keeps the Apps Script source files grouped together and works cleanly with `.clasp.json`.

## File Interaction Map

### `src/Code.gs`

This is the backend and server-side Apps Script entrypoint.

Main responsibilities:

- serves the app with `doGet()`
- includes HTML partials with `include_()`
- creates and verifies required Google Sheet tabs/headers
- creates/loads student progress rows
- saves chapter attempts
- recalculates best/latest totals and unlock state
- appends attempt history rows to `AttemptLog`
- handles quest reset

Important functions:

- `doGet()`
- `getAppBootstrapData()`
- `getOrCreateStudentProgress()`
- `getStudentProgress()`
- `saveChapterAttempt()`
- `resetStudentQuest()`
- `getUnlockedChapters_()`
- `isQuestComplete_()`
- `calculateTotalFromMap_()`

Backend data model:

- `StudentProgress` tab stores one row per student
- `AttemptLog` tab stores one row per completed chapter attempt
- `Config` exists but is not actively used yet

Important note:

- Chapter 5 was removed from gameplay, but some legacy sheet columns for `misconception_*` still remain in the row schema for compatibility. They are now forced to `0`.

### `src/Index.html`

This is the shell HTML page returned by Apps Script.

It:

- sets up the page frame
- creates the root app container
- includes `Styles.html`
- includes `GameData.html`
- includes `Client.html`

Loading order matters:

1. styles
2. data/constants
3. client logic

### `src/Styles.html`

This contains all CSS for the game.

Main responsibilities:

- overall visual system
- iPad-friendly sizing and spacing
- card/button styling
- chapter hub layout
- chapter interaction layouts
- scene/mission/story card styling

Recent important change:

- fixed layout/styling for option cards in Chapter 3 so choice controls and labels do not overlap or render awkwardly

### `src/GameData.html`

This is the centralized front-end content/data layer.

It contains:

- `CHAPTER_ORDER`
- `TOTAL_POSSIBLE_SCORE`
- `CHAPTER_LABELS`
- `BIO_PROCESSES`
- `BIO_CARDS`
- `ORGANELLE_COMMAND_BANK`
- `REACTANT_FACTORY_ROUNDS`
- `MITOCHONDRIA_POWER_BANK`
- `GLUCOSE_JOURNEY_PANELS`

This file is important because biology/game content is intentionally centralized here instead of being scattered through UI rendering logic.

If future edits involve:

- changing chapter content
- changing prompts
- changing round scenarios
- changing biology vocabulary

this file is usually the first place to inspect.

### `src/Client.html`

This is the entire front-end app/controller layer.

Main responsibilities:

- bootstrap the app on load
- start/resume students
- render all screens
- track session state
- calculate and submit chapter results
- manage chapter retries, feedback, and replay flow
- handle the temporary teacher skip

Major sections:

- launch screen
- continue screen
- mission briefing
- chapter hub
- chapter render functions
- score/result/final summary rendering
- helper functions for selection, scoring, formatting, and UI updates

Important state objects:

- `appState.student`
- `appState.progress`
- `appState.session`

### `src/appsscript.json`

Apps Script manifest.

It sets:

- timezone
- runtime version
- web app config

### `.clasp.json` at repo root

Not in `src`, but important.

It links this repo to the Apps Script project and points `clasp` at `src` as the root directory for push/pull operations.

## Runtime Flow

### Launch Flow

1. Browser loads Apps Script web app.
2. `Code.gs` serves `Index.html`.
3. `Client.html` runs `initApp()`.
4. `initApp()` calls `getAppBootstrapData()`.
5. App renders launch screen.
6. Student enters first/last name.
7. Frontend calls `getOrCreateStudentProgress()`.
8. Existing progress is loaded or a new row is created.
9. Student goes to mission briefing or continue screen.

### Chapter Completion Flow

1. Student finishes a chapter in the client.
2. `finishChapter()` builds a save payload.
3. `saveChapterResult()` calls backend `saveChapterAttempt()`.
4. Backend clamps and derives non-skip scores from raw score/raw possible before saving.
5. Backend updates best/latest scores, attempts, unlocked chapters, totals, percent, and completion status.
6. Backend appends an `AttemptLog` row.
7. Updated progress is returned to the client.
8. Client renders chapter result or final score flow.

Client-side save note:

- `appState.ui.saveInProgress` prevents duplicate saves from rapid double taps while `google.script.run` is still pending.
- This is a classroom reliability guard, not a full security model.

## Chapter-by-Chapter Notes

### Chapter 1: `Organelle Command`

Current version:

- only `chloroplast` vs `mitochondria`
- no more `both` or `neither` student choices
- 10 prompts, 1 point each

Reason for change:

- user asked to simplify the chapter and remove `both` / `neither`

### Chapter 2: `Reactant Factory`

Current version:

- still the most conceptually strict chapter
- reaction-building chapter with slots/cards
- has scene hint cards
- students get feedback after trying to run the reaction
- if they fail once, they get feedback and can retry
- if they fail twice, the app reveals the correct answer, gives no points for that round, and moves on

Reason for change:

- user said it felt too bland
- user wanted picture-like guidance and more in-progress feedback

Implementation note:

- the “pictures” are currently stylized scene hint cards using emoji + descriptive scene text, not real embedded images
- this was a speed-first functional improvement, not a final art pass

### Chapter 3: `Mitochondria Power Plant`

Original version:

- checkbox-based quiz-like structure

Current version:

- scenario/mission framing
- “ATP emergency” style round setup
- student chooses:
  - one fuel pack
  - one power result

Reason for change:

- user said Chapters 3 and 4 felt like plain quizzes
- also a formatting/layout issue was noticed in Chapter 3 and fixed during this redesign

### Chapter 4: `Glucose Journey`

Original version:

- multiple quiz-like question panels

Current version:

- more comic/story framing
- story cards / route choice / journey language
- still scored, but presented more like an adventure path than a plain quiz
- single-card story panels use `story_single`; shared helper `isSingleChoicePanel()` keeps rendering and scoring aligned

Reason for change:

- user wanted it to feel more fun and less like a quiz

### Chapter 5: `Misconception Challenge`

Status:

- removed from the active game flow

Reason for removal:

- user explicitly said they did not like Chapter 5 and wanted it removed

Important implementation note:

- references were removed from the client/game flow and scoring logic
- legacy sheet columns remain in the backend schema but are zeroed out for compatibility

## Iterative Decisions That Led to the Current Code

### Initial build decisions

- used Google Apps Script because the spec preferred it over Vercel
- used a Google Sheet backend because teacher accountability was a core product requirement
- created a multi-file Apps Script layout with `src/`
- centralized biology content in `GameData.html`
- built autosave, best-score logic, replay logic, and unlock logic first

### First-pass gameplay decisions

- implemented all five original spec chapters
- made Reactant Factory the strictest scoring section
- built a temporary teacher skip for faster testing

### Iteration after user feedback

1. User asked to simplify Organelle Command.
   - removed `both` and `neither` as answer categories

2. User said Reactant Factory felt bland.
   - added stronger scene hints
   - added retry feedback
   - added reveal-after-second-failure behavior

3. User asked for a temporary teacher skip button.
   - added skip buttons across the hub/final/chapter screens
   - teacher skip saves a passing score so chapter unlock flow continues

4. User reported a visible formatting issue in Chapter 3.
   - fixed option-card layout/styling

5. User said Chapters 3 and 4 felt too quiz-like.
   - redesigned both to be more scenario/story driven

6. User said they did not like Chapter 5.
   - removed it from active play
   - changed total score from `50` to `40`
   - changed percent calculations to use `TOTAL_POSSIBLE_SCORE`

7. User asked GPT-5.5 to review the project and requested a refactor/cleanup pass.
   - fixed a Glucose Journey bug where `story_single` panels rendered as radio buttons but scored as multi-select
   - fixed launch copy that still said five chapters
   - added a client-side save-in-progress guard to reduce duplicate attempt logs from rapid taps
   - changed backend reset behavior so missing students do not call a lock-acquiring function while a lock is already held
   - clamped and derived server-side saved scores from raw score/raw possible for normal attempts
   - consolidated backend score/attempt extraction around `CHAPTER_META`
   - removed old unused checkbox helper functions from the client

## Known Temporary / Intentional Tradeoffs

- `Teacher Skip` is temporary and should be removed before classroom rollout.
- Chapter 2 visual hints are not true image assets yet.
- Some backend progress-sheet columns remain from the removed Chapter 5 for compatibility.
- The app structure is functional-first; visual polish can still be improved later.
- The backend now clamps and derives normal attempt scores, but the app is still not a high-security assessment system because gameplay runs in the browser.

## Things an LLM Should Be Careful About Next

- Do not reintroduce Chapter 5 accidentally through `CHAPTER_ORDER`, totals, or percent math.
- If changing score totals, update both frontend and backend calculations.
- If removing the teacher skip, remove both UI buttons and `teacherSkipChapter()`.
- If replacing emoji scene hints with real images, update Chapter 2/3/4 render paths without breaking layout on iPads.
- Be careful with Google Sheet compatibility. The backend currently expects the existing header schema.
- Keep `story_single` / single-choice rendering and scoring aligned through `isSingleChoicePanel()`.
- Preserve the save-in-progress guard or replace it with an equivalent duplicate-submit protection.
- If changing chapter IDs, update:
  - `CHAPTER_ORDER`
  - `CHAPTER_LABELS`
  - backend `CHAPTER_META`
  - score extraction
  - attempts extraction
  - save payloads

## Best First Files to Read for Future Edits

If a future LLM needs to work on this project, start here:

1. `src/GameData.html`
2. `src/Client.html`
3. `src/Code.gs`
4. `src/Styles.html`

That order gives the fastest understanding of:

- what the game currently is
- how the player moves through it
- how data is saved
- how the UI is styled
