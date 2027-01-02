# LG Subscribe recruitment 2027: "Jom jana cari duit Raya bersama kami!" (Remotion, 1080×1920, 30 fps, 51.5 s + 8 s CTA)

Footage is Pioneer Group's own trip and team films. No product footage.

```bash
npm install
sh scripts/prep.sh <folder with <youtube id>.mp4 of the four films> <folder with 1..2.webp logos and 3..6.webp presenter>   # needs rembg
npm run audio     # needs public/audio/<take>.mp3, numpy, scipy, ffmpeg
npm run build -- <lg-subscribe-cta skill folder>   # -> out/recruitment-lg-subscribe-2027.mp4 and the thumbnail
node scripts/stills.mjs Recruitment /tmp/stills 2 15 41.8   # single frames for checking
```

`public/` (footage, presenter, voice, logos) is not in git because the repo is public. `BROWSER=/path/to/chromium` uses an installed browser.

- `src/timeline.json` drives everything: scene lengths, when each voice take starts, word times from ElevenLabs, SFX on those words. New takes need new times.
- `RecruitmentHook.tsx` (hook, problem), `TripShowcase.tsx` (opportunity, Seoul, Kunming, Malaysia, easy start), `IncomeAnimation.tsx`, `RecruitmentCTA.tsx`; kit in `ui.tsx`, `PresenterCutout.tsx`, `PaperCutTransition.tsx`, `KineticCaption.tsx`, `USPCard.tsx`.
- Music and SFX are synthesised in `scripts/audio.py` (no third-party assets). The films' own music is not used.
- `scripts/repair.py` runs after the render: Chromium now and then loses raster tiles on one frame; it finds and re-renders them.
- Presenter photo 3 is not used: the hair is cut off in the photo.
- SPX: the repo has no SPX setup, and SPX Graphics plays live HTML overlays, so it has no part in a rendered MP4.

## Claims (checked 2027-01-02)

| Claim | Source |
|---|---|
| Seoul 21–26 Apr 2025; Kunming 1–6 May 2026; "World Tour 2.0 Achievers" (so: for members who qualify) | Title cards and banner in [World Tour 1.0](https://youtu.be/m04xzxrhDgw) and [2.0](https://youtu.be/BVeu_dmJ_Rk) |
| Cameron Highlands Perfect 10 Gathering with BBQ; futsal, badminton; gala 2024; seven years, 2019–2026 | [Gathering film](https://youtu.be/W43SvCYvrYw), [7 Years Journey](https://youtu.be/i57rtPM4YD8) |
| No stock to keep, no shop to open, part time is fine, support team | Team members' own words, World Tour 1.0 film, 12:46–14:00 |
| RM3,000–RM10,000 potential income | Client's brief. Not verified; shown with the client's condition on screen |
