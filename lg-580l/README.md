# LG 580L Black Glass (GXJB18HBGVR, Fit & Max): 55 s TikTok ad (Remotion)

9:16, 1080x1920, 30 fps. Output: `out/lg-580l/final.mp4`.

## Product facts used
lg.com/my has no live page for GXJB18HBGVR (404 on the product and LG Subscribe URLs). LG Subscribe sales posts list it as **580L**
(the brief said 508L; the user confirmed 580L). Claims are limited to what the footage itself shows:
4-door black glass, "Fit & Max", "4mm Side Clearance", "Zero Clearance" (LG Malaysia: doors open wide even close to walls),
spacious interior with flexible drawers. Offer: **RM63/bulan, 12 bulan pertama sahaja** (no standard fee or contract total shown).
WhatsApp 019 899 7187 (Jannah LG, LG Subscribe Manager) is the user's own number from earlier briefs.

## Voice-over (ElevenLabs eleven_v4, voice Aisyah iHhlCVnG0eGUNtDlEX1c, unstretched, +0.3 s)
> [excited] Nak peti sejuk premium? Tak perlu bayar besar sekali gus! Kenalkan LG Refrigerator 580L, Black Glass. Empat pintu,
> kaca hitam yang mewah, nampak elegan di mana-mana dapur. Siri Fit & Max, direka untuk muat rapat, ruang tepi cuma 4mm. Dengan
> Zero Clearance, pintu boleh dibuka luas, walaupun rapat ke dinding. Ruang dalam luas, laci fleksibel, susun buah dan sayur dengan
> kemas. [dramatically] Dan harganya… [excited] RM63 sebulan sahaja! Untuk 12 bulan pertama. [warmly] Dengan LG Subscribe, anda
> bayar bulanan, bukan sekali gus. Peti sejuk premium LG, terus ke rumah anda. [excited] Jangan tunggu lama! Like, follow dan share.
> Nak tahu lebih lanjut? WhatsApp Jannah sekarang, 019 899 7187!

## Timeline (film seconds, Aisyah VO)
| # | Time | Footage | On screen |
|---|---|---|---|
| 01 Hook | 0–4.3 | r6 closed black glass (fast zoom), r1 Fit & Max stand | NAK PETI SEJUK PREMIUM? / TAK PERLU BAYAR BESAR SEKALI GUS! |
| 02 Reveal | 4.3–14.7 | r10, r9, r11 doors open | LG REFRIGERATOR · 580L · BLACK GLASS · 4 pintu |
| 03 Value | 14.7–30.2 | r1, r3 (4mm sign), r4 (Zero Clearance), r5, r12 (drawers) | Fit & Max · 4mm · Zero Clearance · Ruang dalam |
| 04 Offer | 30.2–36.5 | r8 dimmed | RM63 counter / BULAN · UNTUK 12 BULAN PERTAMA SAHAJA! |
| 05 Value prop | 36.5–43.7 | r2, r5 | LG SUBSCRIBE: bayar bulanan, bukan sekali gus · premium LG · terus ke rumah |
| 06 CTA | 43.7–55 | r11 blurred | JANGAN TUNGGU LAMA! · LIKE/FOLLOW/SHARE · WhatsApp notification · 019 899 7187 · JANNAH LG |

Visuals are authored on the first (Shazrina) timeline and mapped onto the Aisyah VO by word anchors (`src/timemap.js`).

Captions for all social media: `captions.md`.

## Assets
Clips: user uploads `video6113853999889261926`–`…939` re-encoded to `public/r1..r12.mp4` (not committed). Fonts: `public/display.otf`, `ui.otf`.
Audio: `sound/` is a motion-reel sound-only film: synth music (beats.py, A minor house), SFX from its hit list (sfx.mjs), mixed with the VO
to -14 LUFS (mix.mjs) → copy `sound/audio/mix.wav` to `public/mix.wav`.

Render: `npx remotion render src/index.jsx Ad ../out/lg-580l/final.mp4 --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`
