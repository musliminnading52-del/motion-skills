# Laporan editing: LG Subscribe Recruitment 2027

## Arah kreatif
Selepas arahan "jangan masuk video product, fokus video trip Pioneer Group dan ceritakan apa yang best", babak produk
diganti dengan trip dan aktiviti team. Tiada footage produk dalam video.

## Analisis empat video rujukan
Saya melihat frame keempat-empat video. Muzik dan bunyi tidak didengar, hanya diukur, jadi ruangan audio terhad.

| | [Kunming, China](https://youtu.be/BVeu_dmJ_Rk) (23:20) | [Seoul, Korea](https://youtu.be/m04xzxrhDgw) (15:01) | [7 Years Journey](https://youtu.be/i57rtPM4YD8) (2:26) | [Cameron Highlands](https://youtu.be/W43SvCYvrYw) (2:20) |
|---|---|---|---|---|
| Hook 0–3 s | Stone Forest kabur laju, terus ke foto berkumpulan | Kolaj surat khabar koyak, "ANNYEONGHASEYO!" | Foto senget muncul satu demi satu pada latar gelap | Animasi daun gelap, tajuk muncul sekitar 5 s (lambat) |
| Gaya | Vlog harian, warna tinggi kontras | Vlog harian, warna teal/oren | Garis masa 2019–2026 | Montaj pantas |
| Susunan | Hari demi hari, diselang temu bual | Hari demi hari, 3 blok temu bual | Setiap tahun satu kad | Sampai → ladang → BBQ → balik |
| Sudut kamera | Selfie, foto berkumpulan, close-up makanan | Selfie, POV rail bike, drone | Foto berkumpulan, drone atas | Dashcam, drone, handheld |
| Transition | Kertas koyak, light leak, flash | Kertas koyak, light leak, whip | Potong terus, kad gelap | Light leak warna merah/oren |
| Rentak potong | Tidak dikira | 443 potongan, purata 2.0 s | 77, purata 1.9 s | 111, purata 1.3 s |
| Speed ramp / zoom | Zoom kabur | Whip kabur | Zoom perlahan pada foto | Zoom kabur |
| Tipografi | Putih tebal, lower third merah | Kuning condensed + skrip tangan ("DAY 2") | Condensed italic putih/emas | Hashtag tetap di bawah |
| Kapsyen | Sari kata, karaoke perkataan pada blok akhir | Sari kata putih kecil, soalan ditaip | Tiada | Tiada |
| Paper cut | Transition koyak | Kolaj surat khabar | Polaroid bertampal | Tiada |
| Penyampai | Temu bual ahli, tengah atau kiri | Temu bual ahli, tengah | Tiada | Tiada |
| Jalan cerita | Trip sebagai ganjaran "Achievers" | Trip + "kenapa join?" | 7 tahun, satu keluarga | Kebersamaan |
| CTA | "JOIN US NOW" | "JOIN US NOW!", hubungi team leader | "Mari sertai kami" | "Thank you", logo |
| Kekuatan audio (60 s awal) | Tidak diukur | −8.4 LUFS | −13.9 LUFS | −7.8 LUFS |

**Yang diambil:** kolaj surat khabar dan kertas koyak (Seoul), foto senget bertampal (7 Years), tajuk kuning condensed dengan
tulisan tangan (Seoul), rentak potong 1–2 s (Cameron), cerita "trip sebagai ganjaran" (Kunming), dan alasan join yang
disebut ahli sendiri (Seoul). **Yang dielak:** pembukaan perlahan dan tajuk lewat (Cameron).

## Bahan yang digunakan
| Bahan | Status |
|---|---|
| 4 video Pioneer Group | 1080p, 25 klip diguna |
| Presenter | 3 daripada 4 foto. Foto tablet tidak diguna kerana rambut terpotong dalam foto asal. Wajah tidak diubah |
| Logo LG Subscribe, logo Pioneer Group | Fail yang dimuat naik |
| Voice-over | ElevenLabs, Voice ID dalam brief, 11 take |
| Muzik dan SFX | Disintesis dalam `scripts/audio.py` (124 bpm, ada rentak kompang). Tiada sampel, tiada isu lesen. Muzik asal video trip tidak diguna |
| `lg-subscribe-cta` | Diguna sebagai penutup 8 s, kata kunci komen **TEAM** |
| SPX | Tiada integrasi dalam repo. SPX Graphics ialah sistem overlay siaran langsung, jadi semua grafik dibuat dalam Remotion |

## Perkara yang perlu disahkan sebelum siar
1. **RM3,000 – RM10,000** datang daripada brief dan tidak disahkan. Syarat pendapatan ada pada skrin setiap kali angka itu dipaparkan.
2. **Kelayakan trip.** Banner asal menyebut "World Tour 2.0 Achievers", jadi nota "Trip untuk ahli yang layak" dikekalkan.
3. **Kebenaran wajah.** Ahli team, termasuk beberapa kanak-kanak dalam foto berkumpulan drone, kelihatan. Semak jika video ini dijadikan iklan berbayar.
4. **Nombor WhatsApp** tiada dalam brief, jadi tidak dipaparkan. Letakkan pautan pada bio atau kapsyen.
5. "Zero Deposit" dan kelebihan pelanggan lain tidak disebut kerana fokus ditukar kepada trip.

## Quality control (fail akhir `recruitment-lg-subscribe-2027.mp4`)
| Semakan | Keputusan |
|---|---|
| Format | H.264 High, 1080×1920, 30 fps, 59.5 s, AAC 48 kHz |
| Black frame / frame beku | Tiada (blackdetect, freezedetect) |
| Glitch render satu frame | Tiada (`scripts/repair.py`) |
| Kelantangan | −13.6 LUFS, puncak sebenar −1.9 dBFS, tiada clipping |
| Suara berbanding muzik | 14.8 dB lebih kuat semasa bercakap |
| Presenter | Ada dalam semua babak termasuk CTA (hanya dilindungi kertas transisi kira-kira 0.2 s) |
| Kapsyen | Ikut masa perkataan daripada ElevenLabs |
| Belum disemak | Bunyi belum didengar oleh manusia. Dengar sekali sebelum siar, terutama sebutan "KIPMall", "Kunming" dan "hanbok" |

Dibaiki semasa QC: kapsyen bertindih antara dua take, kertas menutup wajah, angka income terpotong, skrin kosong semasa tukar
foto, baris "TEAM LG SUBSCRIBE!" hilang dalam CTA, kertas transisi hitam, suara CTA terlalu kuat.
