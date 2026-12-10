# LG Fit & Max 580L Black Glass: LG Subscribe TikTok ad (Remotion)

**Output:** `out/lg-subscribe-580l.mp4`. 1080×1920, 30 fps, 59.0 s, H.264 + AAC, −14 LUFS (final audio normalised with ffmpeg after render: remux `public/audio/mix.wav` with loudnorm).

## Build

```bash
npm install
./prep.sh                       # raw/ -> public/clips (upscaled)
python3 mix.py                 # public/audio/mix.wav (VO + music + SFX, built from src/timeline.json)
npm run render                 # out/lg-subscribe-580l.mp4
npm run studio                 # live preview
```

All edit decisions sit in `src/timeline.json`: shots, VO placement, SFX hits, dim zones. `Ad.tsx` and `mix.py` both read this file, so picture and sound use the same timings.

## Product facts used (and where they come from)

The model **GXJB18HBGVR has no page on lg.com/my.** A direct URL check and LG Malaysia's own site search both came up empty on 10 Dec 2026. The user approved using an authorised LG Subscribe agent's listing instead:
<https://www.lgstoremalaysia.com/showproducts/productid/6875720/> (ITG Smart Enterprise, Agent ID LGM202724).

| Claim in video | Source |
|---|---|
| 580L Multi-Door, Black Glass | agent listing; capacity changed from 508L in the brief to 580L after confirming with the user |
| Auto Ice Maker | agent listing |
| 4mm side gap (Fit & Max) | agent listing, plus the "4mm Side Clearance" sign seen in the footage |
| RM63/month, first 12 months only | user brief. The agent listing shows RM63 for some plans, followed by a higher rate. The higher rate is **not** shown in the video |
| RM0 deposit, free delivery | agent's LG fridge subscription page |
| Warranty for the plan period, technician service | agent listing |

Not used (not confirmed for this model): LinearCooling, DoorCooling+, Smart Inverter, ThinQ, energy numbers. No WhatsApp number appears in the video.

## Voice-over (ElevenLabs)

Voice: **Shahrul – Energetic Social Media Creator** (`1uDSnuWUOvbosqTWAzfW`), model `eleven_v4`, one 45.5 s take.
The take is cut at sentence gaps and each sentence is placed by `vo` in the timeline. Pauses are added between sentences. The voice is never stretched or re-timed.

```
[excited] Nak peti sejuk premium? Tak perlu bayar besar sekali gus!

Ini dia, LG Fit and Max. Peti sejuk multi-door, lima ratus lapan puluh liter, kemasan Black Glass. Mewah habis!

Ruang besar untuk satu keluarga. Ada Auto Ice Maker, ais sentiasa siap. Rekaan Fit and Max cuma perlukan empat milimeter di setiap sisi. Peti besar pun muat dalam dapur biasa.

[confident] Dan yang paling best... langgan dengan LG Subscribe, hanya enam puluh tiga ringgit sebulan! Harga ini untuk dua belas bulan pertama sahaja.

Tiada deposit. Penghantaran percuma. Waranti sepanjang tempoh pelan, siap servis juruteknik. Senang, jimat, terus guna peti premium LG.

[excited] Jangan tunggu lama! Nak tahu lebih lanjut? WhatsApp sekarang! Like, follow, dan share video ni.

# second take, public/audio/vo_cta.mp3, appended by mix.py
[excited] Atau, jom walk-in ke LG Subscribe Kipmall Bangi. Kami tunggu anda di sana!
```

## Timeline

| Time | Scene | Footage (clip) | On-screen | Sound |
|---|---|---|---|---|
| 0.0–4.6 | 01 Hook | F closed push-in → J all doors open, 1.2× ramp | "NAK PETI SEJUK PREMIUM?" → "TAK PERLU BAYAR BESAR SEKALI GUS!" | impact at 0.1, riser |
| 4.6–13.8 | 02 Reveal | A closed orbit → G top open → E all-open push | LG REFRIGERATOR / FIT & MAX, MULTI-DOOR chip, 0→580L counter, BLACK GLASS | impact, ticks on counter |
| 13.8–25.7 | 03 Value | H wide open → I interior → C "4mm" sign (0.7× slow-mo) → D bottom open | Feature cards 01 RUANG BESAR 580L, 02 AUTO ICE MAKER, animated 4MM bracket, "PETI BESAR MUAT DAPUR BIASA" | whooshes, pops |
| 25.7–35.4 | 04 Offer | H / B / E, dimmed and blurred behind graphics | LG SUBSCRIBE badge, "YANG PALING BEST…", **RM0→RM63 / BULAN** neon count, red banner "UNTUK 12 BULAN PERTAMA SAHAJA!", disclaimer | 6 s riser → bass impact at 30.3, ding |
| 35.4–45.3 | 05 Subscribe value | J / H / F | "KENAPA LANGGAN?" checklist: RM0 DEPOSIT, PENGHANTARAN PERCUMA, WARANTI SEPANJANG PELAN, SERVIS JURUTEKNIK, then "SENANG. JIMAT. PREMIUM." | pops |
| 45.3–59.0 | 06 CTA | A closed → E slow 0.8× → D bottom-open push | "JANGAN TUNGGU LAMA!", "NAK TAHU LEBIH LANJUT?", WhatsApp button, ❤️ LIKE ➕ FOLLOW ↗️ SHARE with +1 notifications, end card RM63/bln* 12 BULAN PERTAMA SAHAJA, 📍 "ATAU JOM WALK-IN: LG SUBSCRIBE KIPMALL BANGI" card at 52.9 s | UI clicks, impact at 51.4 |

Every scene also has: a soft blur-in on each cut, a light-streak and flash on each cut, Ken Burns push/pull with parallax drift, a black-red grade with vignette, floating particles, a progress bar, and word-synced captions taken from the ElevenLabs timestamps (key words in gold). All text stays inside the TikTok safe area (top 150, bottom 370, left 60, right 140).

## Assets

- `raw/A–J.mp4` → `public/clips/` (via `prep.sh`): the user's 10 raw clips, 352×640. They are upscaled to 1080 wide with Lanczos plus unsharp, and re-encoded all-intra so seeking is frame-accurate.
  A=266e2f03, B=e02002bf, C=355e1fcd, D=c9b7a111, E=b8665233, F=0cb31409, G=be50e661, H=ad3e00e1, I=ba61b73c, J=10ac0f9b.
- `public/audio/vo_raw.mp3`: the ElevenLabs take. `public/audio/mix.wav`: the final mix.
- Music and SFX are synthesised in `mix.py`, so there are no third-party licences.
- `public/fonts/`: the repo's display and UI fonts, also used in `lg-fridge`.
