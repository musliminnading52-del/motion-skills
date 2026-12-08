# Builds assets/base/f_%04d.jpg (40 s @ 30 fps) from the user's footage. Usage: bash docs/edl.sh assets/base
U=/root/.claude/uploads/cdaff20c-b743-5c4e-ada0-5f6295e048d3
C1=$U/baa42b23-1496351768663415415.mp4; C2=$U/aad78939-2656935074302220025.mp4; C3=$U/a1f2d24f-4338239313416574538.mp4
C4=$U/79911e25-7672089978425724474.mp4; C6=$U/9ddf649a-2949263859067169863.mp4; C7=$U/54db7f93-7387279968227193513.mp4
C8=$U/3de34b11-6936102267308825753.mp4
seg(){ echo "[$1:v]trim=$2:$3,setpts=(PTS-STARTPTS)*$4/($3-$2),fps=30,scale=720:1280,setsar=1[$5];"; }
X=""
X+=$(seg 3 9.0 12.4 3.4 s1)     # 0-3.4    C4 front (hook)
X+=$(seg 6 0 3.4 3.4 s2)        # 3.4-6.8  C8 both doors open wide
X+=$(seg 3 0 6.0 8.8 s3)        # 6.8-15.6 C4 front, slowed (problem, grey)
X+=$(seg 4 0 2.4 2.4 s4)        # 15.6-18  C6 side-by-side interior (reveal)
X+=$(seg 3 18 21 2.4 s5)        # 18-20.4  C4 fridge interior
X+=$(seg 5 0 2.4 1.6 s6)        # 20.4-22  C7 tall door open (ruang luas)
X+=$(seg 2 0.5 3.2 2.7 s7)      # 22-24.7  C3 shelves (LinearCooling)
X+=$(seg 0 0 2.7 2.7 s8)        # 24.7-27.4 C1 Efficient Energy Saving label
X+=$(seg 1 0.5 2.1 1.6 s9)      # 27.4-29  C2 10-year badge
X+=$(seg 3 44 48.6 4.6 s10)     # 29-33.6  C4 both doors open (price)
X+=$(seg 6 0.5 3.9 6.4 s11)     # 33.6-40  C8 slowed, blurred under CTA
X+="[s1][s2][s3][s4][s5][s6][s7][s8][s9][s10][s11]concat=n=11:v=1:a=0,trim=0:40[v]"
rm -f "$1"/f_*.jpg
ffmpeg -v error -y -i $C1 -i $C2 -i $C3 -i $C4 -i $C6 -i $C7 -i $C8 -filter_complex "$X" -map "[v]" -q:v 3 "$1/f_%04d.jpg"
