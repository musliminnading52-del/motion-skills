# Builds assets/base/f_%04d.jpg (40 s @ 30 fps: 4.9 s intro + 35.1 s main) from the user's footage. Usage: bash docs/edl.sh assets/base
U=/root/.claude/uploads/cdaff20c-b743-5c4e-ada0-5f6295e048d3
J1=$U/657ee8e2-5183759081639707464.mp4; J2=$U/e55efeb9-9212394023487939701.mp4; J3=$U/6ddadb44-2739383113961251540.mp4
J4=$U/50ecb917-4492915014477491617.mp4; J6=$U/32f54dab-7842927976218361567.mp4; J7=$U/60c7430c-5610759463971762671.mp4
J8=$U/d74f1f88-5821515103692770482.mp4; J9=$U/38f3c1f8-6151892533609080483.mp4
seg(){ echo "[$1:v]trim=$2:$3,setpts=(PTS-STARTPTS)*$4/($3-$2),fps=30,scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1[$5];"; }
X=""
X+=$(seg 3 0 4.9 4.9 s0)        # intro 0-4.9   J4 LG logo over the fridge
X+=$(seg 4 0 3.5 3.5 s1)        # main 0-3.5    J6 both sides open (hook)
X+=$(seg 2 0 4.1 4.1 s2)        # 3.5-7.6       J3 closed doors, hand (problem, grey)
X+=$(seg 2 4.1 8.0 3.7 s3)      # 7.6-11.3      J3 door opens (635L reveal)
X+=$(seg 5 0 3.5 3.5 s4)        # 11.3-14.8     J7 interior pan (LinearCooling)
X+=$(seg 0 0 5.6 5.6 s5)        # 14.8-20.4     J1 water dispenser (UV)
X+=$(seg 1 0 4.0 4.0 s6)        # 20.4-24.4     J2 Smart Inverter 10-year badge
X+=$(seg 6 0 5.6 5.6 s7)        # 24.4-30.0     J8 door bins (price)
X+=$(seg 7 0 5.1 5.1 s8)        # 30.0-35.1     J9 badge, blurred under CTA
X+="[s0][s1][s2][s3][s4][s5][s6][s7][s8]concat=n=9:v=1:a=0,trim=0:40[v]"
rm -f "$1"/f_*.jpg
ffmpeg -v error -y -i $J1 -i $J2 -i $J3 -i $J4 -i $J6 -i $J7 -i $J8 -i $J9 -filter_complex "$X" -map "[v]" -q:v 3 "$1/f_%04d.jpg"
