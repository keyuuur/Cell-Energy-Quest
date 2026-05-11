# Cell-Energy-Quest

Google Apps Script project for a classroom game about photosynthesis and cellular respiration.

## Purpose

This repository is the starting point for building the Cell Energy Quest project.

## Notes

- Built for Google Apps Script
- Designed for simple, student-friendly iPad use

## Current First Pass

The first playable MVP lives in [src](C:/Users/Keyur/Desktop/Claude%20Code%20YEET/Biology%20Games/Photosynthesis%20&%20Cell%20Respiration%20LOCAL/Cell-Energy-Quest/src).

Files:

- `src/Code.gs`: web app entry point, Google Sheets persistence, unlock logic, best-score logic, attempt logging
- `src/Index.html`: shell page
- `src/Styles.html`: iPad-friendly styling
- `src/GameData.html`: centralized biology content and chapter banks
- `src/Client.html`: quest flow and all four chapters
- `src/appsscript.json`: Apps Script manifest

## Deployment Notes

This repo is structured for a normal Apps Script or `clasp` workflow.

Expected backend behavior:

- Requires the `CELL_ENERGY_QUEST_SPREADSHEET_ID` Script Property and uses that spreadsheet for `StudentProgress`, `AttemptLog`, and `Config`
- Uses the signed-in Google email as the durable student key
- Server-grades submitted choices before saving scores
- Saves best and latest chapter scores
- Unlocks the next chapter only when a student earns `5/10` or higher
- Replays only replace saved chapter scores when the new score is higher

The web app is configured for domain-authenticated access. It intentionally fails closed if `CELL_ENERGY_QUEST_SPREADSHEET_ID` is missing instead of creating a spreadsheet silently.
