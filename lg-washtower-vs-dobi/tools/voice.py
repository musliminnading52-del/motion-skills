"""Voiceover: a Malaysian neural voice gives the delivery, voice conversion gives it the sample's timbre.

pip install chatterbox-tts edge-tts   (Python 3.11), then: python tools/voice.py -> audio/vo.mp3
Needs ../tools/vo/sample.mp3, the user's own recording (not in git).
edge-tts calls Microsoft Edge's read-aloud service, which grants no commercial licence:
for a published ad, make the source lines with Azure Speech (same voice name).
"""
import asyncio
import os
import ssl
import subprocess
from pathlib import Path

import edge_tts
import edge_tts.communicate
import torch
import torchaudio
from chatterbox.vc import ChatterboxVC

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
    sample = ROOT.parent / 'tools/vo/sample.mp3'
    out = ROOT / 'audio'
    out.mkdir(exist_ok=True)
    vc = ChatterboxVC.from_pretrained(device='cpu')
    torch.manual_seed(7)
    parts = []
    for i, (text, rate) in enumerate(LINES, 1):
        src = out / f'src{i}.mp3'
        asyncio.run(edge_tts.Communicate(text, VOICE, rate=rate).save(str(src)))
        parts += [vc.generate(str(src), target_voice_path=str(sample)), torch.zeros(1, 2 * vc.sr)]
    torchaudio.save(str(out / 'vo.wav'), torch.cat(parts[:-1], dim=1), vc.sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out / 'vo.wav'), '-b:a', '192k', str(out / 'vo.mp3')],
                   check=True)


if __name__ == '__main__':
    main()
