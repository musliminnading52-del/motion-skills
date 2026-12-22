"""Voiceover with Chatterbox Multilingual (MIT), the engine Voicebox uses for Malay.

pip install chatterbox-tts   (Python 3.11; downloads the model on first run)
python tools/voice.py [reference.wav]   -> audio/vo.mp3, lines separated by 2 s of silence
A reference recording (about 10 s) clones that voice: only use one whose owner agreed.
"""
import subprocess
import sys
from pathlib import Path

import torch
import torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

ROOT = Path(__file__).resolve().parent.parent
LINES = [  # brand names respelled so the Malay voice says them properly
    'Setiap minggu kena angkut baju, pergi dobi, lepas tu kena tunggu lagi?',
    'Belum kira masa perjalanan, kos dobi dan masa menunggu.',
    'Sekarang, bawa pengalaman dobi ke rumah. Ini El Ji Wash Tower.',
    'Basuh sampai dua puluh lima kilo. Kering sampai dua puluh kilo. Dua dalam satu menara, panel kawalan di tengah.',
    'Tak perlu lagi beratur di dobi. Masa yang ada boleh diluangkan bersama keluarga.',
    'Stop beratur di dobi! Datang ke El Ji Subscribe, Kip Mall Bangi, atau WhatsApp sekarang.',
]


def main():
    torch.manual_seed(7)
    model = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
    extra = {'audio_prompt_path': sys.argv[1]} if len(sys.argv) > 1 else {}
    parts = []
    for line in LINES:
        wav = model.generate(line, language_id='ms', **extra)
        parts += [wav, torch.zeros(1, 2 * model.sr)]
    out = ROOT / 'audio'
    out.mkdir(exist_ok=True)
    torchaudio.save(str(out / 'vo.wav'), torch.cat(parts[:-1], dim=1), model.sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out / 'vo.wav'), '-b:a', '192k', str(out / 'vo.mp3')],
                   check=True)


if __name__ == '__main__':
    main()
