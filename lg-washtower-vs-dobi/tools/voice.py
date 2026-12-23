"""Voiceover in a Malaysian neural voice.

pip install edge-tts, then: python tools/voice.py -> audio/vo.mp3, lines separated by 2 s of silence.
edge-tts calls Microsoft Edge's read-aloud service, which grants no commercial licence:
for a published ad, generate the same voice name with Azure Speech.
"""
import asyncio
import os
import ssl
import subprocess
from pathlib import Path

import edge_tts
import edge_tts.communicate

ROOT = Path(__file__).resolve().parent.parent
VOICE = 'ms-MY-OsmanNeural'
LINES = [  # (text, speaking rate that transcribed cleanest)
    ('Ok, sekejap! Korang tiap minggu angkut baju pergi dobi, lepas tu kena tunggu lagi?', '-6%'),
    ('Belum kira duit minyak lagi, duit dobi, dengan masa menunggu tu!', '-6%'),
    ('Benda ni betul-betul ubah cara korang basuh baju. Kenalkan, LG Wash Tower!', '-6%'),
    ('Basuh sampai dua puluh lima kilo, kering sampai dua puluh kilo! Dua dalam satu, panel kawalan dia kat tengah.',
     '+5%'),
    ('Lepas ni tak payah dah beratur kat dobi. Masa tu, boleh lepak dengan family.', '-6%'),
    ('Datang ke LG Subscribe Kip Mall di Bangi, atau WhatsApp sekarang! Percayalah, korang tak nak terlepas.', '+0%'),
]

if os.environ.get('SSL_CERT_FILE'):  # behind a proxy with its own CA; verification stays on
    edge_tts.communicate.SSL_CTX = ssl.create_default_context(cafile=os.environ['SSL_CERT_FILE'])


def main():
    out = ROOT / 'audio'
    out.mkdir(exist_ok=True)
    inputs, pads = [], ''
    for i, (text, rate) in enumerate(LINES):
        src = out / f'src{i + 1}.mp3'
        asyncio.run(edge_tts.Communicate(text, VOICE, rate=rate).save(str(src)))
        inputs += ['-i', str(src)]
        pads += f'[{i}:a]apad=pad_dur={2 if i < len(LINES) - 1 else 0}[p{i}];'
    joined = ''.join(f'[p{i}]' for i in range(len(LINES)))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex',
                    f'{pads}{joined}concat=n={len(LINES)}:v=0:a=1', str(out / 'vo.mp3')], check=True)


if __name__ == '__main__':
    main()
