# LG WashTower 25kg/20kg vs Dobi

60 s, 1080 × 1920, 30 fps, Bahasa Melayu. Kempen: **"MASIH NAK BERATUR DI DOBI, SEDANGKAN BOLEH BASUH DI RUMAH?"**

Status: **draf penuh untuk kelulusan** (3D animasi gaya `zach-3d-films`, `film3d/`). Belum versi akhir: lihat "Belum selesai".

## Cara render

```sh
sh refs/fetch.sh                      # gambar rasmi LG (tidak disimpan dalam repo)
# letak suara di audio/vo1.mp3 .. vo6.mp3
cd film3d && npm i three@0.169 playwright && sh build.sh   # -> out/video3d.mp4
```

Satu frame: `node render.mjs stills 1.5,27,52 ../out/st`.
`tools/` ialah draf 2D yang lama (`boards.py`, `draft.py`).

## Fakta produk (disemak 22 Dis 2026)

Model: **WT2520NHEGR** (Objet, hijau/krim, skrin sentuh).

| Fakta | Sumber |
|---|---|
| Basuh 25 kg, pengering 20 kg, satu badan | halaman produk lg.com/my |
| Center Control, AI DD™, TurboWash™ 360, Allergy Care, Dual Inverter Heat Pump™, LG ThinQ™ | lg.com/my |
| W 700 × H 1890 × D 830 mm | penjual sahaja; sahkan pada helaian spesifikasi LG |

[LG Subscribe WT2520NHEGR](https://www.lg.com/my/lg-subscribe/washer-dryers/wt2520nhegr/) · [spesifikasi penjual](https://www.lgsmarthome.my/en/products/washer-dryers/wt2520nhegr)

Peraturan: tiada masa kitaran, tiada dakwaan jimat atau "lebih murah daripada dobi", tiada dobi berjenama, tiada tunjuk 25 kg dipindah terus ke pengering (20 kg), tiada harga.

## Storyboard dan shot list

| Masa (s) | Gambar | Kamera | Di skrin |
|---|---|---|---|
| 0–3 | Dobi penuh, tiga orang beratur | tolak masuk perlahan | ayat kempen |
| 3–5.5 | Mak masuk dengan dua bakul berat | ikut dari depan | ayat kempen |
| 5.5–8 | Muka penat, berpeluh, mengeluh | close-up | sari kata |
| 8–11 | Duduk di bangku, tongkat dagu, pegang telefon | dolly sisi | sari kata |
| 11–13.5 | Jam dinding berpusing laju, orang lalu-lalang | tolak masuk | sari kata |
| 13.5–16 | Barisan bakul penuh | slide sisi | PERJALANAN · KOS DOBI · MENUNGGU |
| 16–18 | Masuk ke drum dobi yang berpusing, kilat putih | match cut | |
| 18–22 | WashTower didedahkan di bilik laundry | naik dari bawah ke atas, undur | |
| 22–25.6 | Produk penuh, cahaya menyapu | orbit kecil | LG WASHTOWER 25KG / 20KG |
| 25.6–28.6 | Pintu bawah dibuka, drum basuh | tolak masuk | BASUH 25KG |
| 28.6–30.9 | Pintu atas dibuka, drum pengering | tolak masuk | KERING 20KG |
| 30.9–35 | Menara penuh ke panel tengah, skrin menyala | zoom ke panel | SATU MENARA, KAWALAN DI TENGAH |
| 35–39.5 | Mak masukkan baju, tutup pintu, tekan panel | ikut tangan | |
| 39.5–44.5 | Keluarga di ruang tamu, WashTower di belakang | perlahan | sari kata |
| 44.5–50 | Keluarga ketawa | undur | |
| 50–54.6 | Hero shot | tolak masuk | STOP BERATUR DI DOBI! · BAWA PENGALAMAN DOBI KE RUMAH ANDA. · LG WASHTOWER 25KG / 20KG |
| 54.6–60 | End card | pegun | JOM DATANG KE LG SUBSCRIBE KIPMALL BANGI · WHATSAPP SEKARANG! · Seksyen 6, Bandar Baru Bangi |

## Voice over

ElevenLabs, voice ID `JUcmMscRoK44lYS1HbIG`, `eleven_v4`, satu fail setiap baris.

| Mula (s) | Baris |
|---|---|
| 0.6 | Setiap minggu kena angkut baju, pergi dobi, lepas tu kena tunggu lagi? |
| 8.8 | Belum kira masa perjalanan, kos dobi dan masa menunggu. |
| 18.2 | Sekarang, bawa pengalaman dobi ke rumah. Ini LG WashTower. |
| 26.0 | Basuh sampai dua puluh lima kilo. Kering sampai dua puluh kilo. Dua dalam satu menara, panel kawalan di tengah. |
| 39.6 | Tak perlu lagi beratur di dobi. Masa yang ada boleh diluangkan bersama keluarga. |
| 51.0 | Stop beratur di dobi! Jom datang ke LG Subscribe Kip Mall Bangi. WhatsApp sekarang! |

Muzik: bed synth asal (`../lg-aircond-tips/audio/music.py`), direndahkan bila ada suara. Campuran sekitar −14 LUFS.

## Rujukan visual dan ketepatan produk

`refs/fetch.sh` memuat turun gambar galeri lg.com/my. Dalam `film3d/`, produk ialah kotak 3D berkadar sebenar yang dibalut gambar tersebut:

| Bahagian | Sumber |
|---|---|
| Depan, logo, panel, muka pintu | `nhegr-01-front-lightoff.jpg` |
| Sisi | `nhegr-08-side.jpg` |
| Panel menyala | `nhegr-11-panelon.jpg` |
| Drum (pintu terbuka) | `nhegr-03-frontopen.jpg`: separuh kanan dicermin, kerana pintu melindungi separuh kiri |

Anggaran (bukan daripada gambar): bahagian dalam pintu, engsel tidak dilukis, kedalaman pintu, penutup belakang dan atas. Video rasmi LG tidak disemak.

Gambar LG, suara dan video tidak disimpan dalam repo ini (repo awam).

## Belum selesai sebelum versi akhir

1. Nombor WhatsApp untuk end card.
2. Kelulusan penggunaan logo dan gambar LG untuk iklan ini.
3. Pastikan unit WT2520NHEGR ada untuk dilihat di kedai sebelum CTA "datang".
4. Watak ialah 3D kartun (gaya zach-3d-films), bukan manusia fotorealistik. Untuk manusia realistik perlu rakaman sebenar atau video AI, dengan produk dikomposit daripada gambar LG.
