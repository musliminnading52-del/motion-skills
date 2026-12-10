#!/usr/bin/env bash
# raw/*.mp4 (352x640 phone clips) -> public/clips/*.mp4: 1080w Lanczos upscale + unsharp, all-intra for frame-accurate seeking
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p public/clips
for f in raw/*.mp4; do
  ffmpeg -loglevel error -y -i "$f" -an -vf "scale=1080:-2:flags=lanczos,unsharp=5:5:0.9:5:5:0.0" -c:v libx264 -crf 17 -preset fast -g 1 -pix_fmt yuv420p "public/clips/$(basename "$f")"
done
echo "clips ready"
