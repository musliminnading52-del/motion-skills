# Builds assets/base/f_%04d.jpg (18.4 s @ 30 fps, film time 15.6-34) from the user's 664L footage. Usage: bash docs/edl.sh assets/base
U=/root/.claude/uploads/cdaff20c-b743-5c4e-ada0-5f6295e048d3
C1=$U/baa42b23-1496351768663415415.mp4; C3=$U/a1f2d24f-4338239313416574538.mp4
C4=$U/79911e25-7672089978425724474.mp4; C8=$U/3de34b11-6936102267308825753.mp4
seg(){ echo "[$1:v]trim=$2:$3,setpts=(PTS-STARTPTS)*$4/($3-$2),fps=30,scale=720:1280,setsar=1[$5];"; }
X=""
X+=$(seg 3 0 3.8 3.8 s1)       # 15.6-19.4 C8 both doors open wide (reveal)
X+=$(seg 1 0.5 3.35 3.0 s2)    # 19.4-22.4 C3 shelves (LinearCooling)
X+=$(seg 0 0 2.1 2.1 s3)       # 22.4-24.5 C1 energy label (Smart Inverter)
X+=$(seg 2 44 49 5.0 s4)       # 24.5-29.5 C4 both doors open (price)
X+=$(seg 3 0.5 3.9 4.5 s5)     # 29.5-34   C8 slowed, blurred under CTA
X+="[s1][s2][s3][s4][s5]concat=n=5:v=1:a=0,trim=0:18.4[v]"
rm -f "$1"/f_*.jpg
ffmpeg -v error -y -i $C1 -i $C3 -i $C4 -i $C8 -filter_complex "$X" -map "[v]" -q:v 3 "$1/f_%04d.jpg"
