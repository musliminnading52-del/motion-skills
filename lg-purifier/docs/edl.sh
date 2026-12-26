# Builds assets/base/f_%04d.jpg (40 s @ 30 fps) from the user's footage. Usage: bash docs/edl.sh assets/base
U=/root/.claude/uploads/cdaff20c-b743-5c4e-ada0-5f6295e048d3
P1=$U/55eb45bf-2130328568163576295.mp4; P2=$U/44f422f4-1168048529252826157.mp4; P3=$U/b58c609d-157861722886558748.mp4
P4=$U/8e3b31a6-2006349498002701560.mp4; P6=$U/e3e859ed-7327221064630770550.mp4; P8=$U/a2553e66-7110840446159088083.mp4
P9=$U/0c7dcdb7-6132725892191266601.mp4
seg(){ echo "[$1:v]trim=$2:$3,setpts=(PTS-STARTPTS)*$4/($3-$2),fps=30,scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1[$5];"; }
X=""
X+=$(seg 5 0 3.6 3.6 s1)        # 0-3.6     P8 water outlet close-up (hook)
X+=$(seg 0 0 7.9 7.9 s2)        # 3.6-11.5  P1 purifiers on the stand (problem, grey)
X+=$(seg 4 0 2.5 2.5 s3)        # 11.5-14.0 P6 dark blue Objet unit
X+=$(seg 6 0 3.9 3.9 s4)        # 14.0-17.9 P9 white unit (filtration)
X+=$(seg 5 3.6 6.3 2.7 s5)      # 17.9-20.6 P8 outlet (UVnano)
X+=$(seg 3 0 2.1 2.1 s6)        # 20.6-22.7 P4 control panel (stainless pipes)
X+=$(seg 2 3.5 7.0 3.5 s7)      # 22.7-26.2 P3 hand dispensing, 120 ml on display
X+=$(seg 0 7.9 13.4 5.5 s8)     # 26.2-31.7 P1 colours on the stand (price)
X+=$(seg 1 0 6.5 8.3 s9)        # 31.7-40   P2 white unit slowed, blurred under CTA
X+="[s1][s2][s3][s4][s5][s6][s7][s8][s9]concat=n=9:v=1:a=0,trim=0:40[v]"
rm -f "$1"/f_*.jpg
ffmpeg -v error -y -i $P1 -i $P2 -i $P3 -i $P4 -i $P6 -i $P8 -i $P9 -filter_complex "$X" -map "[v]" -q:v 3 "$1/f_%04d.jpg"
