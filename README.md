# STARFALL — an AI-built arcade game  (Reel #5, v2)

Dodge rocks and comets, catch stars, build combos, grab power-ups, survive 3 lives. Pure HTML + JavaScript Canvas — **no game engine, no libraries**.
It even ships with an **autopilot** (a 11-line bot) that plays for you. This repo also contains the code that turns the game into a cinematic 1080×1920 Instagram Reel (30 s, 30 fps, no voiceover).

हिंदी सार: `project/` में असली playable game है, `video/` में reel renderer, `assets/cover/` में cover और `docs/` में GitHub details।

## Features
- Title screen, game-over screen with score count-up and **saved best score**
- Power-ups: 🛡️ Shield, 🧲 Magnet, ⏳ Slow-mo
- ☄️ Comets with warning markers (from level 2), level-ups every 8 s with banners and rising speed
- Combo meter that decays, floating score pop-ups, hit-stop, screen shake, particles and engine trail
- Sound effects (WebAudio, `M` to mute) — no audio files needed
- An **autopilot bot** (11 lines) that plays the game

## Play
Open `project/index.html` in a browser (or `cd project && python3 -m http.server 8000`).

| Control | Action |
|---|---|
| Mouse / touch drag | Move the ship |
| ← → keys | Move |
| **A** | Toggle AUTOPILOT |
| Tap / Space / Enter | Retry after game over |
| `?seed=123` in the URL | A different, repeatable run |

The reel shows autopilot on the default run (seed 99). It scores **4,060** and loses its last life at ~22.4 s — the score you are challenged to beat.

## How it works
- Fixed-step simulation (60 Hz), seeded RNG → fully deterministic (background effects use their own RNG)
- `autopilot()` tries candidate x-positions, penalises danger from rocks and comets and rewards nearby stars and power-ups
- The video renderer steps the same game and exports gameplay events (`video/events.json`) so sound effects match what you see

## Folder structure
```
reel5-starfall-ai-game/
├─ project/                 index.html  style.css  game.js
├─ video/                   reel.html  render.py  export_events.py  make_music.py  make_cover.py  events.json
├─ docs/                    GITHUB_REPO.md  REEL_FORMULA.md
├─ scripts/build_reel.sh    one-command build
├─ assets/                  cover/  screenshots/  audio/  demo/
├─ LICENSE  index.html (GitHub Pages redirect)  package.json  requirements.txt  .gitignore  content_history.json
```

## Requirements
Python 3.10+, ffmpeg, Chromium via Playwright. Node.js is optional (only for `npm run ...` shortcuts).
```bash
pip install -r requirements.txt
python3 -m playwright install chromium
```

## Build the reel
```bash
bash scripts/build_reel.sh        # or: npm run all
```
Step by step:
```bash
python3 -m http.server 8769 &     # keep running, from the project root
python3 video/export_events.py    # gameplay events -> video/events.json
python3 video/render.py 0 900     # frames (resumable)
cd video && python3 make_music.py
ffmpeg -framerate 30 -i frames/f%05d.jpg -i music.wav -c:v libx264 -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart starfall_reel5.mp4
cd .. && python3 video/make_cover.py
```

## GitHub
Repo name, description, README/.gitignore/License settings and push commands: `docs/GITHUB_REPO.md`.

## Troubleshooting
Black frames → server must run on port **8769** from the project root. Interrupted render → re-run `render.py`.

License: MIT.
