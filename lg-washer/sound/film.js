// Sound-only film for the Remotion ad: supplies the hit list that sfx.mjs turns into audio/sfx.wav.
// Times are film seconds (VO words /1.05 + 0.2); the picture lives in ../src.
import * as M from './lib/motion.js';
const B = (t) => t / 0.5;
const cut = (t) => [B(t), 'cut', 'whoosh', { len: 0.3 }];
M.film({
  hits: [
    [B(0.1), 'open', 'impact'], [B(1.3), 'q2', 'pop', { pitch: 'A5' }], [B(3.17), 'stop', 'thud', { pitch: 70 }],
    cut(4.3), [B(6.3), '15/8', 'impact'], cut(8.1), [B(9.42), 'satu', 'pop', { pitch: 'D6' }],
    cut(10.5), [B(10.6), 'aidd', 'pop', { pitch: 'C6' }], cut(15.3), [B(15.35), 'turbo', 'pop', { pitch: 'D6' }], [B(17.84), '39', 'coins'],
    cut(19.5), [B(19.55), 'allergy', 'pop', { pitch: 'E6' }], cut(22.7), [B(22.72), 'pet', 'pop', { pitch: 'F6' }], [B(23.82), '99', 'bell', { pitch: 'A5' }],
    cut(26.6), [B(26.65), 'disp', 'pop', { pitch: 'G6' }], cut(30.5), [B(30.55), 'thinq', 'pop', { pitch: 'A6' }],
    [B(33.1), 'subscribe', 'impact'], [B(34.75), 'c1', 'click'], [B(35.74), 'c2', 'click'], [B(36.96), 'c3', 'click'], [B(37.99), 'c4', 'bell', { pitch: 'G5' }],
    [B(39.8), 'price', 'impact'], [B(40.66), 'rm53', 'coins'], [B(42.75), '12bulan', 'bell', { pitch: 'A5' }],
    [B(44.1), 'cta', 'impact'], [B(45.46), '019', 'type', { len: 0.3 }], [B(45.76), '899', 'type', { len: 0.25 }], [B(45.99), '7187', 'type', { len: 0.5 }], [B(47.5), 'end', 'bell', { pitch: 'D6' }],
  ],
  draw(ctx) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1080, 1920); },
});
