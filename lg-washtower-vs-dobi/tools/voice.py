"""Voiceover in the sample voice through the repo's Voicebox tool (see the `vo` skill).

python3 tools/voice.py   -> audio/vo.mp3, lines separated by 2 s of silence
Needs tools/vo/sample.mp3 and sample.txt, and Voicebox (the app, or tools/vo/setup.sh).
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINES = [  # casual marketer style; brand names respelled so the Malay voice says them properly
    'Korang tak penat ke, tiap minggu angkut baju pergi dobi? Dah sampai, kena tunggu pulak!',
    'Belum campur minyak kereta, duit dobi, masa menunggu. Penat weh!',
    'Apa kata kita bawak dobi tu balik ke rumah? Kenalkan, El Ji Wosh Tawer!',
    'Basuh boleh sampai dua puluh lima kilo, kering sampai dua puluh kilo. Dua dalam satu, panel kawalan dia kat tengah. Memang senang!',
    'Lepas ni tak payah dah beratur kat dobi. Boleh lepak santai dengan family.',
    'Jom, stop beratur kat dobi! Singgah El Ji Subscribe Kip Mall Bangi, atau WhatsApp kami sekarang!',
]

SEEDS = [9, 2, 7, 23, 9, 9]  # takes that transcribed cleanest


def main():
    out = ROOT / 'audio'
    out.mkdir(exist_ok=True)
    inputs = []
    for i, (line, seed) in enumerate(zip(LINES, SEEDS)):
        part = out / f'line{i + 1}.mp3'
        subprocess.run([sys.executable, str(ROOT.parent / 'tools/vo/vo.py'), line, '-o', str(part),
                        '--seed', str(seed)], check=True)
        inputs += ['-i', str(part)]
    pads = ''.join(f'[{i}:a]apad=pad_dur={2 if i < len(LINES) - 1 else 0}[p{i}];' for i in range(len(LINES)))
    joined = ''.join(f'[p{i}]' for i in range(len(LINES)))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex',
                    f'{pads}{joined}concat=n={len(LINES)}:v=0:a=1', str(out / 'vo.mp3')], check=True)


if __name__ == '__main__':
    main()
