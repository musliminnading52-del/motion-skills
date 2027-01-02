#!/bin/sh
# usage: sh scripts/build.sh <lg-subscribe-cta skill folder>   -> out/recruitment-lg-subscribe-2027.mp4 and the thumbnail
# BROWSER=/path/to/chromium uses an installed browser instead of Remotion's download.
set -e
cd "$(dirname "$0")/.."; mkdir -p out
B=${BROWSER:+--browser-executable=$BROWSER}
npx remotion render src/index.ts Recruitment out/main.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=256k --log=error $B
npx remotion render src/index.ts CtaLayer out/cta-layer.mov --codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le --muted --log=error $B
npx remotion still src/index.ts Thumbnail out/recruitment-lg-subscribe-thumbnail.png --frame=30 --log=error $B
python3 scripts/repair.py out/main.mp4
sh scripts/finish.sh "$1"
