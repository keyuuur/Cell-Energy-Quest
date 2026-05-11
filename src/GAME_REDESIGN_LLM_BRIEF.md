# Cell Energy Quest Game Redesign Brief for LLM Review

## Purpose of This File

This markdown file is meant to be handed to an LLM before asking it for UI/gameplay redesign ideas.

The current project is functional, deployed, and classroom-testable, but the teacher playtested it and found that it still feels too much like a quiz. The next design task is not simply to make the UI prettier. The next task is to rethink the student experience so it feels more like a game while preserving the Biology learning goals, Google Apps Script platform, Google Sheets progress tracking, and iPad-friendly constraints.

Status note from 2026-05-11:

- A first frontend-only gamified refactor has now been implemented.
- The current direction is `Cell Rescue Mission`: students restore cell systems, route molecule cargo, rescue ATP production, and guide glucose through a courier map.
- A rollout security refactor now makes the backend the source of truth for scoring: the client submits prompt IDs and selected answers, while `Code.gs` validates and grades from server-owned keys.
- The student-facing teacher skip and destructive reset controls were removed.
- The backend contract still uses four active chapter IDs, 40 total points, `5/10` unlocks, expected raw possible values of `10`, `24`, `10`, and `10`, and the existing Google Sheets schema.
- This file is still useful for future deeper redesign ideas because the first pass improves framing/visual state but does not yet turn every interaction into fully spatial molecule manipulation.

Use this file to understand:

- what the game is supposed to teach
- what the original implementation spec asked for
- what code exists now
- what decisions and iterations led to the current state
- why the current version feels quiz-like
- what constraints a future redesign should respect
- what kinds of redesign proposals would be useful

## High-Level Project Goal

`Cell Energy Quest` is a Google Apps Script web app for 9th grade Biology review.

The game is for a classroom station activity. Students play individually on iPads after learning the concepts in class. The goal is review and reinforcement, not first-time instruction.

By the end, a standard 9th grade Biology student should be able to say:

> Photosynthesis uses carbon dioxide, water, and sunlight in chloroplasts to make glucose and oxygen. Aerobic cellular respiration uses glucose and oxygen in mitochondria to make ATP, carbon dioxide, and water. Plants do both photosynthesis and cellular respiration, while animals do cellular respiration. The products of one process can become inputs for the other.

## Core Biology Scope

Required concepts:

- Photosynthesis happens in chloroplasts.
- Aerobic cellular respiration happens in mitochondria.
- Photosynthesis uses carbon dioxide, water, and sunlight.
- Photosynthesis produces glucose and oxygen.
- Aerobic cellular respiration uses glucose and oxygen.
- Aerobic cellular respiration produces ATP, carbon dioxide, and water.
- Glucose is a carbohydrate.
- Glucose is matter.
- Glucose stores chemical energy in its bonds.
- ATP is the usable energy molecule cells use.
- Plants/autotrophs do photosynthesis.
- Plants/autotrophs also do cellular respiration.
- Animals/heterotrophs do cellular respiration.
- The products of photosynthesis become reactants for cellular respiration.
- The products of cellular respiration can become reactants for photosynthesis.
- The word `aerobic` should appear. It can be explained as meaning `with oxygen`.

Formula expectations:

- Formulas can appear as support, but students should not be scored on balanced stoichiometry.
- The UI can show formulas like CO2, H2O, O2, and C6H12O6, ideally with proper subscripts if practical.
- Word equations are more important than formula memorization for this game.

Do not include:

- Chemosynthesis
- Glycolysis
- Krebs cycle
- Electron transport chain
- NADH/FADH2
- Calvin cycle
- Light-dependent vs. light-independent reactions
- Anaerobic respiration or fermentation
- Detailed reaction balancing
- Advanced graph interpretation
- Fungi as heterotroph examples, because this classroom usually treats fungi as decomposers

## Classroom and UX Constraints

Student context:

- 9th grade Biology
- Standard Biology, not AP Biology
- Classroom station activity
- Individual play
- Self-paced
- iPads are the expected student device
- Target completion time was originally 25-35 minutes, but a shorter, tighter version may be better after Chapter 5 removal

Interface constraints:

- Large tap targets
- No hover-only behavior
- No required typing after first and last name entry
- Immediate feedback must be visible and readable
- Drag-and-drop is allowed only if there is a tap-to-place fallback
- Avoid tiny formula-heavy text
- Avoid long paragraphs
- Avoid overly dark gamer UI
- Avoid violence-heavy battle framing
- Bright, clear, biology-themed visuals are preferred

Teacher/accountability constraints:

- Google Sheets progress saving matters.
- The Google Sheet is the official teacher record.
- Students should not need to screenshot their score for grading, though final score should remain screenshot-friendly.
- Best score should count.
- Replay should be allowed.
- Replaying should only replace a chapter score if the new score is higher.

## Current Platform and File Architecture

The app is a Google Apps Script web app with local `clasp` structure.

Repository layout:

```text
.clasp.json
README.md
src/
  appsscript.json
  Code.gs
  Index.html
  Styles.html
  GameData.html
  Client.html
  LLM_PROJECT_CONTEXT.md
  GAME_REDESIGN_LLM_BRIEF.md
```

Important files:

- `src/Code.gs` is the backend. It serves the app, creates/verifies Sheets, validates student identity, grades attempts server-side, saves progress, logs attempts, and handles unlock logic.
- `src/Index.html` is the Apps Script shell page. It includes styles, game data, and client logic in order.
- `src/Styles.html` is all CSS.
- `src/GameData.html` is the central content/data layer for chapters, biology cards, processes, prompts, rounds, and panels. It intentionally does not contain canonical answer keys.
- `src/Client.html` is the full frontend controller and renderer for launch, progress, chapter hub, chapter screens, student choice collection, saving, and final screen.
- `.clasp.json` points Apps Script push/pull at `src`.

Loading order:

1. `Index.html`
2. `Styles.html`
3. `GameData.html`
4. `Client.html`

## Backend Data Model

The backend creates/uses a Google Spreadsheet with these tabs:

- `StudentProgress`
- `AttemptLog`
- `Config`

`StudentProgress` stores one row per student and includes:

- student name/key
- current chapter
- quest completion status
- best scores
- latest scores
- total and percent scores
- attempt counts
- unlocked chapters
- completed chapters
- flags

`AttemptLog` stores one row per completed chapter attempt and includes:

- timestamp
- student key/name
- chapter ID/name
- attempt number
- chapter score
- raw score
- raw possible
- pass/fail threshold
- whether this attempt became the best score
- score totals after attempt
- details JSON

Important backend behavior:

- Unlock threshold is currently `5/10`.
- Scores are still chapter-based.
- Backend recomputes scores from prompt IDs and selected answers. Browser-submitted raw score, score, or pass/fail fields are not trusted.
- Teacher skip is no longer available to students and `skippedForTesting` does not grant points.
- Student identity is the signed-in Google account email, with typed first/last name used only as display name.
- Some legacy Chapter 5 columns remain for sheet compatibility but are zeroed out.

## Current Game Shape

The active game currently has 4 chapters and 40 total points:

1. `Organelle Command`
2. `Reactant Factory`
3. `Mitochondria Power Plant`
4. `Glucose Journey`

There used to be a fifth chapter, `Misconception Challenge`, but the teacher disliked it and asked for it to be removed.

Progression rule:

- A student needs `5/10` or better on a chapter to unlock the next one.
- There is no student-accessible teacher skip in the rollout-ready version.

## Original Spec Compared to Current Reality

Original spec wanted:

- one continuous classroom adventure
- five locked chapters
- each chapter worth 10 points
- 50 total points
- Reactant Factory as the strictest instructional section
- immediate feedback
- iPad-friendly card-based interactions
- clean biology adventure feel
- Google Sheets progress accountability

Current reality:

- The app now has four active chapters, not five.
- Total score is now 40, not 50.
- Chapter 5 was removed from active play.
- The app is functional and saves progress.
- The chapter flow works.
- The UI is classroom-friendly and readable.
- But the core interaction pattern still often feels like choosing answers to prompts.
- The teacher has now explicitly said it feels too much like a quiz.

## Iteration Timeline

### Initial Build

The first pass implemented the project as an Apps Script game with:

- student name entry
- mission briefing
- chapter hub
- locked progression
- Google Sheets-backed progress
- attempt log
- best score logic
- replay logic
- final score screen
- five original chapters from the spec

### Iteration 1: Organelle Command Simplification

Teacher feedback:

- For Organelle Command, only use `chloroplast` and `mitochondria`.
- Do not use `both` or `neither`.

Result:

- Chapter 1 now asks students to choose between chloroplast and mitochondria only.

### Iteration 2: Reactant Factory Feedback and Visual Help

Teacher feedback:

- Chapter 2 felt bland.
- Add a picture or visual hint to help students decide what reaction is being built.
- Add feedback while students work through it.
- If a student gets one answer wrong, tell them after they run the reaction and let them try again.
- If they fail again, reveal the correct answer, give no points, and move on.

Result:

- Chapter 2 now has scene hint cards.
- Students can run the reaction and receive corrective feedback.
- First failed attempt gives feedback and allows retry.
- Second failed attempt reveals the correct setup and awards no points for that round.

Important limitation:

- The visuals are currently emoji/stylized scene cards, not true image assets.

### Iteration 3: Temporary Teacher Skip

Teacher feedback:

- Add a temporary teacher skip button for faster testing.
- It should skip a chapter and bypass the minimum requirement.
- It will be removed later before rollout.

Result:

- `Teacher Skip Chapter` appears in testing locations.
- It saves a passing score and unlocks the next chapter.

### Iteration 4: Chapter 3 Formatting Bug

Teacher feedback:

- A screenshot showed a visible formatting issue in Chapter 3.

Result:

- Option-card styling was fixed so checkbox/radio controls and labels do not overlap awkwardly.

### Iteration 5: Chapters 3 and 4 Felt Too Quiz-Like

Teacher feedback:

- Chapters 3 and 4 seemed like just quizzes.
- Make them more fun.

Result:

- Chapter 3 was reframed as `Mitochondria Power Plant` with ATP emergency scenarios.
- Chapter 4 was reframed as `Glucose Journey` with comic/story panels.

Important limitation:

- Even after this iteration, the underlying interaction still often feels like selecting answers from choices.

### Iteration 6: Remove Chapter 5

Teacher feedback:

- The teacher did not like Chapter 5 and asked to remove it.

Result:

- `Misconception Challenge` was removed from the active game.
- Total score changed from 50 to 40.
- Frontend and backend chapter order changed to four chapters.
- Legacy backend fields remain for compatibility but are not active.

### Iteration 7: GPT-5.5 Review and Refactor

Teacher request:

- Have GPT-5.5 review/refactor the project that GPT-5.4 created.
- Clean up code.
- Push to Apps Script and GitHub.
- Update LLM context.

Important review findings:

- `story_single` panels in Glucose Journey rendered as radio buttons but scored as multi-select.
- Backend trusted client-submitted scores too much.
- Reset logic risked lock deadlock by calling a lock-acquiring helper while already locked.
- Teacher skip is exposed to all users, which is acceptable only while testing.
- Duplicate taps could create duplicate attempt logs.

Result:

- Fixed `story_single` scoring.
- Added client-side `saveInProgress` guard.
- Backend now clamps/derives normal attempt scores.
- Reset behavior was fixed.
- Backend scoring/attempt extraction was consolidated.
- Unused checkbox helpers were removed.
- Apps Script was pushed and versioned deployment updated.
- GitHub was pushed.

### Current Latest Feedback: Still Too Quiz-Like

Teacher feedback:

- The app sounds and feels too much like a quiz.
- The teacher wants it to feel more like a game for students.
- If immediate gamification is not wise, create/update markdown context for an LLM to review all specs and iterations before proposing UI/gameplay options.

Current decision:

- Do not rush into random UI changes.
- Document the problem clearly.
- Ask the next LLM for thoughtful game redesign directions before implementation.

## Why the Current Version Feels Like a Quiz

The current version is more playful than the original raw quiz, but several mechanics still signal `quiz` to students:

- Chapters are framed as discrete scored sections.
- The hub shows scores and locks, which feels like test progression.
- Many interactions still ask a prompt and present choices.
- Feedback is mostly right/wrong explanatory text.
- Game state does not feel like a world changing because of student actions.
- There are few visible resources, meters, characters, goals, or consequences.
- The student is not managing a system; they are mostly answering.
- Reactant Factory is closer to a game, but still mostly slot-checking.
- Mitochondria Power Plant sounds game-like, but the interaction is still selecting one supply and one result.
- Glucose Journey sounds narrative, but panels still behave like multiple choice questions.

Important design diagnosis:

- The problem is not just visual style.
- The core interaction loop needs to change from `answer a question` to `solve a mission by manipulating a biological system`.

## Current Chapter-by-Chapter State

### Chapter 1: Organelle Command

Current gameplay:

- Students see prompts.
- Students choose chloroplast or mitochondria.
- Choices are logged locally, then the backend grades the full chapter at save time.
- 10 prompts, 1 point each.

Why it feels quiz-like:

- It is essentially binary classification.
- The prompts are text-first.
- There is no persistent game object or world state.

Possible redesign direction:

- Turn it into a cell-dispatch game.
- Students route incoming `job tickets` to organelles in a living cell.
- The cell could have visible energy/sugar needs, and each correct dispatch activates part of the cell.

### Chapter 2: Reactant Factory

Current gameplay:

- Students build photosynthesis or respiration by placing inputs, organelle, and outputs.
- Some rounds ask students to connect products of one process to inputs of the other.
- Students get generic progress feedback during the run; canonical correctness is server-graded at save time.

Why it is closest to a game:

- Students manipulate components.
- Mistakes can be corrected.
- There is a visible setup/building metaphor.

Why it can still feel quiz-like:

- It is still checking correctness of slots.
- The scene hints are text/emoji cards, not immersive visuals.
- There is not much visible cause/effect after a successful reaction.

Possible redesign direction:

- Make it a working cell factory or energy pipeline.
- Students drag/tap molecules into machines and watch products flow out.
- Wrong inputs could clog the machine, dim the cell, or show a useful visual failure.

### Chapter 3: Mitochondria Power Plant

Current gameplay:

- Scenario says a cell needs ATP.
- Students choose the supply pack.
- Students choose the output/purpose.
- Choices are logged locally, then the backend grades the full chapter at save time.

Why it feels quiz-like:

- It is still one scenario plus two choices.
- The student is not managing ATP demand in a system.
- There is no active power meter, crisis timer, machine, or map.

Possible redesign direction:

- Turn it into an ATP rescue/repair mission.
- Student must keep a cell's ATP meter from crashing by feeding mitochondria glucose and oxygen.
- Cell tasks could light up when ATP is restored.

### Chapter 4: Glucose Journey

Current gameplay:

- Students follow a glucose story.
- Students choose story cards or identity/route choices.
- 5 panels, 2 points each.

Why it feels quiz-like:

- Comic framing helps, but the interaction is still multiple choice.
- The glucose molecule does not feel like a controllable character/token yet.
- Route selection is not spatial or exploratory.

Possible redesign direction:

- Turn it into a map/path game.
- Glucose is a courier moving from leaf/chloroplast to storage, animal food chain, or mitochondria.
- Students choose paths on a map and collect/transform molecule tokens.

## Redesign Goals for the Next LLM

A strong redesign proposal should make the app feel like a game by adding:

- a clear player role
- a visible game world or system
- manipulable objects
- cause/effect feedback
- mission goals beyond `get the answer right`
- state changes students can see
- playful success/failure moments
- biology accuracy embedded in action
- scoring that feels like mission performance, not a quiz grade

Good game loops might include:

- route molecules through a cell
- power cell tasks by maintaining ATP
- build reaction machines from parts
- repair broken energy pathways
- deliver molecule cargo between organelles
- balance a cell's resources
- unlock visual upgrades to the cell as concepts are mastered

Avoid shallow gamification:

- Do not merely add badges, confetti, or points on top of quiz questions.
- Do not just rename questions as missions.
- Do not make the UI look game-like while keeping the same answer-selection loop.
- Do not add complex mechanics that create cognitive overload.

## Preserve These Product Requirements

A redesign should preserve:

- Google Apps Script deployment
- Google Sheets progress saving
- iPad-friendly use
- first/last name entry
- autosave after meaningful chapter/mission completion
- replay support
- best score logic
- visible feedback that does not require exposing answer keys in downloaded code
- no AP-level biology
- no required typing after name entry
- four active chapters unless the teacher explicitly wants a fifth back
- server-side grading for persisted scores

Potentially negotiable:

- Exact chapter names
- Exact chapter boundaries
- Whether score is shown constantly
- Whether the hub looks like a score dashboard or a game map
- Whether `5/10` unlock remains visible to students or becomes hidden behind mission-complete language
- Whether each chapter remains exactly 10 points internally as long as the backend receives a 0-10 chapter score

## Implementation Constraints for Future Code Changes

If redesign ideas later become code changes, be careful with:

- `CHAPTER_ORDER` in `GameData.html`
- `TOTAL_POSSIBLE_SCORE` in `GameData.html`
- `CHAPTER_LABELS` in `GameData.html`
- backend `CHAPTER_ORDER` and `CHAPTER_META` in `Code.gs`
- backend score fields and attempt fields
- `saveChapterAttempt(payload)` payload expectations
- `finishChapter()` and `saveChapterResult()` in `Client.html`
- server-owned grading data in `SERVER_GRADEBOOK`
- progress mapping in `mapRowToProgress_()`
- legacy Chapter 5 fields in `Code.gs`

Useful frontend functions to inspect:

- `renderLaunchScreen()`
- `renderMissionBriefing()`
- `renderChapterHub()`
- `startChapter()`
- `renderOrganelleCommand()`
- `renderReactantFactory()`
- `renderMitochondriaPowerPlant()`
- `renderGlucoseJourney()`
- `finishChapter()`
- `saveChapterResult()`
- `renderChapterResult()`
- `renderFinalScore()`

## What the Next LLM Should Produce

When asked for redesign options, the next LLM should produce 3-5 concrete directions, not generic advice.

Each direction should include:

- a short title
- the player fantasy/role
- the core gameplay loop
- how each current chapter could map into that loop
- what the student taps/manipulates
- what feedback looks like
- how scoring/progress is represented
- what art/visual assets would help
- implementation complexity
- risks or tradeoffs
- why it would feel less like a quiz

The strongest proposals should keep the Biology simple but make the actions feel embodied. For example, instead of asking `Which products of photosynthesis become inputs for respiration?`, the student might physically route glucose and oxygen tokens from a chloroplast machine into a mitochondria machine and watch ATP appear.

## Candidate Redesign Directions to Explore

These are not final decisions. They are seed ideas for the next LLM.

### Option A: Cell Rescue Mission

Player role:

- The student is a cell engineer responding to emergencies inside a living cell.

Game loop:

- A cell problem appears.
- The student routes molecules or activates organelles to solve it.
- The cell visibly recovers when the biology is correct.

Why it could work:

- Chapter 3 already has ATP emergency language.
- The whole game could become `keep the cell alive/powered`.
- Scores can become `cell stability`, `ATP restored`, or `mission rating`.

### Option B: Molecule Courier Map

Player role:

- The student guides molecule cargo through a cell-energy map.

Game loop:

- Pick up molecule tokens.
- Deliver them to the correct organelle/machine.
- Watch products emerge.
- Use products as cargo for the next system.

Why it could work:

- It naturally teaches inputs/outputs and process connections.
- Glucose Journey can become spatial rather than multiple choice.
- Reactant Factory can become a machine on the map.

### Option C: Energy Factory Builder

Player role:

- The student builds and repairs a two-machine cell factory: chloroplast station and mitochondria station.

Game loop:

- Choose machine parts.
- Feed machines with correct resources.
- Route outputs into storage or the next machine.
- Fix jams caused by wrong resources.

Why it could work:

- It preserves the strongest part of Reactant Factory.
- It turns all chapters into a single system instead of separate quizzes.
- It supports visual cause/effect.

### Option D: Cell City Power Grid

Player role:

- The student manages a city-like cell where buildings need ATP and plant zones make glucose.

Game loop:

- Diagnose which resource is missing.
- Send molecules to chloroplasts or mitochondria.
- Restore power to cell districts.
- Connect outputs from one district to inputs for another.

Why it could work:

- It creates a persistent world state.
- It can make progress visual without feeling like test scoring.
- It may be more engaging for students if styled clearly and not overcomplicated.

## Suggested Evaluation Criteria for Redesign Options

Use these questions to judge proposals:

- Does the student do something other than select an answer?
- Does the student see a world/system respond to their action?
- Is the Biology learned through manipulation, not just text?
- Would it work with large iPad tap targets?
- Can it be built in Apps Script without a heavy game engine?
- Can the backend still save chapter scores and attempts?
- Can it be completed in a classroom station time window?
- Does it avoid AP-level details?
- Does it still reinforce inputs, outputs, organelles, glucose, ATP, and the process connection?
- Would the teacher be able to understand and test it quickly?

## Current Best Recommendation

Do not immediately implement a full redesign until the teacher chooses a direction.

The current code can support a more game-like UI, but the decision affects:

- chapter structure
- visual style
- data structures in `GameData.html`
- render functions in `Client.html`
- scoring presentation
- possibly CSS layout in `Styles.html`

The safest next step is to generate several concrete gameplay/UI directions, choose one, and then refactor the frontend toward that chosen direction while preserving backend compatibility.
