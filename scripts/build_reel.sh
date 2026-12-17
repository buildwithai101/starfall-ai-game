#!/usr/bin/env bash
# One-command build: serve -> gameplay events -> frames -> music -> MP4 -> cover.
set -e
cd "$(dirname "$0")/.."
python3 -m http.server 8769 >/dev/null 2>&1 & SERVER=$!
trap "kill $SERVER 2>/dev/null" EXIT
sleep 1
python3 video/export_events.py
python3 video/render.py 0 900
(cd video && python3 make_music.py && ffmpeg -y -framerate 30 -i frames/f%05d.jpg -i music.wav \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart starfall_reel5.mp4)
python3 video/make_cover.py
echo "Done -> video/starfall_reel5.mp4 and assets/cover/"
