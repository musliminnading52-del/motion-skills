# Builds assets/base/f_%04d.jpg (40 s @ 30 fps: 4.4 s intro + 35.6 s main) from the user's footage. Usage: bash docs/edl.sh assets/base
U=/root/.claude/uploads/cdaff20c-b743-5c4e-ada0-5f6295e048d3
G1=$U/c114e8fb-3564120733599161305.mp4; G2=$U/e5b731c7-7602398538979047844.mp4; G3=$U/4c948450-1432081151084282901.mp4
G4=$U/512e17e3-3536610641786562603.mp4; G6=$U/9814dd06-4514827038041807710.mp4; G7=$U/e128351f-8982859526887644488.mp4
G8=$U/8fdb6888-6458326692272949449.mp4; G9=$U/15d2ff60-3738657316941911108.mp4; G10=$U/bd4ea395-4021980499142503924.mp4
seg(){ echo "[$1:v]trim=$2:$3,setpts=(PTS-STARTPTS)*$4/($3-$2),fps=30,scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1[$5];"; }
X=""
X+=$(seg 0 0 4.4 4.4 s0)        # intro 0-4.4   G1 fridge on the LG stand
X+=$(seg 4 0 3.7 3.7 s1)        # main 0-3.7    G6 water dispenser close-up (hook)
X+=$(seg 8 0 6.5 6.5 s2)        # 3.7-10.2      G10 doors opened again and again (problem, grey)
X+=$(seg 5 0 3.8 3.8 s3)        # 10.2-14.0     G7 fridge wide (493L)
X+=$(seg 4 3.3 6.1 2.9 s4)      # 14.0-16.9     G6 water dispenser close-up (later part)
X+=$(seg 6 0 2.6 2.6 s5)        # 16.9-19.5     G8 Spaceplus ice system
X+=$(seg 7 0 3.6 3.6 s6)        # 19.5-23.1     G9 both doors open
X+=$(seg 2 0 2.7 2.7 s7)        # 23.1-25.8     G3 Smart Inverter badge
X+=$(seg 3 0 5.1 5.1 s8)        # 25.8-30.9     G4 side pan (price)
X+=$(seg 0 0.5 5.2 4.7 s9)      # 30.9-35.6     G1, blurred under CTA
X+="[s0][s1][s2][s3][s4][s5][s6][s7][s8][s9]concat=n=10:v=1:a=0,trim=0:40[v]"
rm -f "$1"/f_*.jpg
ffmpeg -v error -y -i $G1 -i $G2 -i $G3 -i $G4 -i $G6 -i $G7 -i $G8 -i $G9 -i $G10 -filter_complex "$X" -map "[v]" -q:v 3 "$1/f_%04d.jpg"
