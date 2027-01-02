#!/bin/sh
# usage: sh scripts/finish.sh <lg-subscribe-cta skill folder>   Joins the 8 s LG Subscribe CTA with the skill's own script, then lays our layer and last voice line over it.
set -e
cd "$(dirname "$0")/../out"
python3 "$1/scripts/add_cta.py" main.mp4 -k TEAM -t "untuk sertai kami" -o joined.mp4
C=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 main.mp4)
ffmpeg -v error -y -i joined.mp4 -i cta-layer.mov -i ../public/audio/cta-voice.wav -filter_complex "\
[1:v]setpts=PTS-STARTPTS+$C/TB,scale=out_color_matrix=bt709:out_range=tv,format=yuva420p[l];[0:v][l]overlay=eof_action=pass:format=yuv420[v];\
[0:a]volume='if(between(t,$C,$C+4.9),0.3,1)':eval=frame[b];[2:a]volume=1.45,adelay=delays=$(python3 -c "print(round($C*1000))"):all=1[s];[b][s]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.79:level=0[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 20 -maxrate 10M -bufsize 20M -profile:v high -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart recruitment-lg-subscribe-2027.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact recruitment-lg-subscribe-2027.mp4
