#!/bin/sh
# usage: sh scripts/prep.sh <folder with the four Pioneer Group films, <youtube id>.mp4> <folder with presenter/logo .webp>
# -> public/video/*.mp4 (1920x1080, 30 fps). A file may be a lower resolution; it is scaled, never reframed here.
set -e
cd "$(dirname "$0")/.."
mkdir -p public/video
while read name f s d; do
  [ -n "$name" ] && printf 'ffmpeg -v error -y -ss %s -t %s -i "%s/%s.mp4" -an -vf "fps=30,scale=1920:1080:flags=lanczos,eq=contrast=0.95:saturation=0.95" -c:v libx264 -preset fast -crf 17 -g 15 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 public/video/%s.mp4\0' "$s" "$d" "$1" "$f" "$name"
done <<X | xargs -0 -P4 -I{} sh -c '{}'
k_museum BVeu_dmJ_Rk 8.35 0.9
k_airport BVeu_dmJ_Rk 94.7 2.1
k_selfie BVeu_dmJ_Rk 154.35 1.4
k_costume BVeu_dmJ_Rk 452.05 2.0
k_boat BVeu_dmJ_Rk 829.15 5.1
k_makan BVeu_dmJ_Rk 672.3 2.1
s_hello m04xzxrhDgw 1.1 1.8
s_hands m04xzxrhDgw 221.1 2.5
s_rail m04xzxrhDgw 304.95 1.0
s_food m04xzxrhDgw 323.45 0.85
s_food2 m04xzxrhDgw 326.2 0.9
s_nami m04xzxrhDgw 364.0 2.2
s_boat m04xzxrhDgw 375.95 1.5
s_boatself m04xzxrhDgw 377.75 3.2
s_zip m04xzxrhDgw 393.9 3.0
s_cherry m04xzxrhDgw 402.0 1.3
s_ajak m04xzxrhDgw 468.1 4.5
s_couple m04xzxrhDgw 640.0 3.4
c_tea W43SvCYvrYw 39.5 0.9
c_group W43SvCYvrYw 44.6 1.0
c_bbq W43SvCYvrYw 92.25 0.85
j_futsal i57rtPM4YD8 94.0 1.75
j_badminton i57rtPM4YD8 118.9 1.6
j_family i57rtPM4YD8 133.5 5.6
j_gala i57rtPM4YD8 60.3 1.1
X
[ -z "$2" ] || python3 -I scripts/images.py "$2"
