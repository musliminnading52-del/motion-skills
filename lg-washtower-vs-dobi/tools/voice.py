"""Voiceover in the sample voice through the repo's Voicebox tool (see the `vo` skill).

python3 tools/voice.py   -> audio/vo.mp3, lines separated by 2 s of silence
Needs tools/vo/sample.mp3 and sample.txt, and Voicebox (the app, or tools/vo/setup.sh).
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINES = [  # written the way the sample recording talks; brand names respelled for the Malay voice
    'Ok, sekejap. Korang tiap minggu angkut baju pergi dobi, lepas tu kena tunggu lagi?',
    'Belum kira minyak kereta, duit dobi, dengan masa menunggu tu.',
    'Benda ni betul-betul ubah cara korang basuh baju. Kenalkan, El Ji Wosh Tawer.',
    'Basuh sampai dua puluh lima kilo, kering sampai dua puluh kilo. Dua dalam satu, panel kawalan dia kat tengah.',
    'Lepas ni tak payah dah beratur kat dobi. Masa tu boleh lepak dengan family.',
    'Datang El Ji Subscribe Kip Mall Bangi, atau WhatsApp sekarang. Percayalah, korang tak nak terlepas.',
]

SEEDS = [7, 41, 23, 23, 41, 7]  # takes closest to the sample voice with the words intact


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
