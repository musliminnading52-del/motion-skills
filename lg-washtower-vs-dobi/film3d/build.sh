#!/bin/sh
# Renders ../out/video3d.mp4 (60 s, 1080x1920, 30 fps).
# First: sh ../refs/fetch.sh; put the six voice lines in ../audio/vo1.mp3..vo6.mp3; npm packages three + playwright.
set -e
cd "$(dirname "$0")"
O=../out; mkdir -p $O/parts
pids=""
for i in 0 1 2 3; do
  node render.mjs video $O/parts/$i.mp4 30 $((i * 15)) $((i * 15 + 15)) > $O/parts/$i.log 2>&1 &
  pids="$pids $!"
done
for p in $pids; do wait $p || { cat $O/parts/*.log; exit 1; }; done
printf "file '%s'\n" 0.mp4 1.mp4 2.mp4 3.mp4 > $O/parts/list.txt
python3 ../../lg-aircond-tips/audio/music.py $O/music.wav

# voice start times in ms: keep in step with VO_AT in src/shots.js
inputs=""; delays=""; mix=""; i=1
for ms in 600 8800 18200 26000 39600 51000; do
  inputs="$inputs -i ../audio/vo$i.mp3"
  delays="$delays[$((i + 1)):a]adelay=$ms:all=1[v$i];"
  mix="$mix[v$i]"
  i=$((i + 1))
done
ffmpeg -y -v error -f concat -safe 0 -i $O/parts/list.txt -i $O/music.wav $inputs -filter_complex \
  "$delays${mix}amix=inputs=6:normalize=0,apad=whole_dur=60,asplit[vo][key];[1:a]volume=0.3[m];[m][key]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=350[duck];[duck][vo]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5[a]" \
  -map 0:v -map "[a]" -t 60 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart $O/video3d.mp4
# self-check: 1080x1920, 1800 frames
ffprobe -v error -select_streams v -show_entries stream=width,height,nb_frames -of csv=p=0 $O/video3d.mp4 | grep -qx '1080,1920,1800' || { echo "bad output"; exit 1; }
echo "wrote $O/video3d.mp4"
