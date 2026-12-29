# Flute

A black-and-white Android music player built around one rule: a song should not stop in the middle.

Flute is actively developed and released in the open. This repository hosts the web player and the Android APK releases with in-app updates.

## Download

- **Latest Android app:** [flute-latest.apk](flute-latest.apk)
- Older builds are kept in this repository for reference; `version.json` is what the in-app updater reads.

## Features

- **Playback recovery** — if a stream link expires or errors mid-song, Flute fetches a fresh link and resumes the same song from the same position instead of skipping or stopping.
- **Dhun, a smart queue** — Up Next learns from what you actually play and keeps the queue filled with songs that fit, instead of repeating the same few tracks.
- **Two quality modes** — Low and High, so data use stays in your control.
- **Background playback** — lock-screen and notification controls, headphone controls, and playback that keeps going with the screen off.
- **Downloads** — save songs for offline listening; frequently played songs can be kept automatically.
- **Search** — songs, artists and albums, with artist pages showing popular and latest tracks.
- **In-app updates** — the app checks this repository and updates itself, no app store needed.

## How it is built

- Web player: served from this repository (`index.html` plus bundled assets), with a service worker (`sw.js`) for offline opening.
- Android app: a native shell around the web player, with native playback, media notification and link resolving, so updates to the player reach the app without a new install.
- Releases are frequent and public: builds are committed here, with notes in [PATCH-NOTES.md](PATCH-NOTES.md).

## Maintainer

Built and maintained by [Suryansh Sharma](https://github.com/suryansh9016-bot) — primary maintainer, handling releases, issue triage and playback fixes.
