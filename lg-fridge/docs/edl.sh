# Builds assets/base/f_%04d.jpg (40 s @ 30 fps) from the user's footage. Usage: bash docs/edl.sh assets/base
U=/root/.claude/uploads/cdaff20c-b743-5c4e-ada0-5f6295e048d3
A=$U/4f26f89a-2651279869545612388.mp4; B=$U/654c9c83-3863573796597460221.mp4; C=$U/954179b9-8588767117873098208.mp4
D=$U/6ddb51ae-8676318431903619361.mp4; E=$U/de55e79e-123.mp4; F=$U/bf195afe-2090538942846897715.mp4
G=$U/dd83472a-456.mp4; H=$U/9837ace0-494358270635266657.mp4
seg(){ echo "[$1:v]trim=$2:$3,setpts=(PTS-STARTPTS)*$4/($3-$2),fps=30,scale=464:848,setsar=1[$5];"; }
X=""
X+=$(seg 7 0 3.2 3.2 s1)        # 0-3.2   H full fridge + LG logo (hook)
X+=$(seg 4 0 3.2 3.2 s2)        # 3.2-6.4 E price tag
X+=$(seg 0 0 5.2 8.6 s3)        # 6.4-15  A spec label, slowed (problem, greyed in film.js)
X+=$(seg 2 3.0 5.3 2.0 s4)      # 15-17   C reveal
X+=$(seg 5 0 4.5 3.0 s5)        # 17-20   F all four doors open
X+=$(seg 1 2.0 7.4 3.0 s6)      # 20-23   B interior
X+=$(seg 3 0.2 3.4 3.2 s7)      # 23-26.2 D Smart Inverter badge
X+=$(seg 6 2.4 5.6 3.1 s8)      # 26.2-29.3 G control panel / Wi-Fi
X+=$(seg 2 0.5 5.2 4.6 s9)      # 29.3-33.9 C hero (price)
X+=$(seg 1 13.2 15.7 6.1 s10)   # 33.9-40 B tail (blurred under CTA)
X+="[s1][s2][s3][s4][s5][s6][s7][s8][s9][s10]concat=n=10:v=1:a=0,trim=0:40[v]"
rm -f "$1"/f_*.jpg
ffmpeg -v error -y -i $A -i $B -i $C -i $D -i $E -i $F -i $G -i $H -filter_complex "$X" -map "[v]" -q:v 3 "$1/f_%04d.jpg"
