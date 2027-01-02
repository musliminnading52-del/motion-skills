# Papercut deck: slide -> deck animasi -> video bersuara (16:9, Bahasa Melayu)

Enjin sahaja. Kandungan, foto presenter, logo dan suara tidak masuk git (repo awam).

```sh
pip install numpy scipy pillow "rembg[cpu]" faster-whisper    # node perlukan playwright; ffmpeg
mkdir -p a vo clips && cp slides.example.py slides.py
python cut.py <folder foto 1-4.webp> && python stick.py       # -> a/m1..4.webp, a/tex.png
# letak sendiri: a/logo.png dan a/f.woff2 (Red Hat Display variable, OFL: npm @fontsource-variable/red-hat-display)
python build.py                                               # -> deck.html, vo.json, phrases.json
# jana suara daripada vo.json -> vo/1.mp3, vo/2.mp3, ...
python stt.py vo/*.mp3                                        # semak sebutan + masa perkataan
python cues.py 1 2                                            # semua nombor slide -> cues.json
node clip.js 1 2                                              # -> clips/01.mp4, ...
```

- `deck.html`: satu fail. Klik atau → untuk setiap langkah, N skrip, F skrin penuh.
- `slide(...)` dalam `build.py`: `data-s="n"` ialah langkah ke-n; `cue=[...]` ialah frasa skrip yang mencetuskannya.
  Build gagal kalau bilangan langkah dan cue tak sama.
- `vo_text.py`: nombor dan RM ditukar kepada perkataan Melayu supaya TTS tak salah baca.
- `clip.js`: animasi dikawal bingkai demi bingkai; bila slide diam, bingkai yang sama diguna semula.
- Gabung klip: `ffmpeg -f concat -safe 0 -i list.txt -c copy penuh.mp4`.
