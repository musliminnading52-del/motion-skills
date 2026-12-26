#!/bin/sh -e
# Run from the repo root after rendering: VO (+CTA, 1.141x so it ends inside 60 s) ducking the music bed.
F=lg-aircond-tips; O=out/$F
python3 $F/audio/music.py $F/audio/music.wav
ffmpeg -v error -y -i $O/video_9x16.mp4 -i $F/audio/vo/take.mp3 -i $F/audio/vo/cta.mp3 -i $F/audio/music.wav -filter_complex "[1:a]aresample=48000,apad,atrim=0:59.77[a1];[2:a]aresample=48000[a2];[a1][a2]concat=n=2:v=0:a=1,atempo=1.141,adelay=200:all=1,apad,atrim=0:60,asplit[vo][key];[3:a]volume=0.32[m];[m][key]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=300[duck];[vo][duck]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -t 60 $O/aircond-7tips-cta.mp4
