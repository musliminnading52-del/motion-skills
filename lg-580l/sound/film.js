// Sound-only film for the Remotion ad: its hit list becomes audio/sfx.wav. Times = film seconds (VO words + 0.3).
import * as M from './lib/motion.js';
import { tm } from './timemap.js';
const B = (t) => tm(t) / 0.5; // hit times are on the old VO timeline, mapped to the Aisyah VO
const cut = (t) => [B(t), 'cut', 'whoosh', { len: 0.3 }];
M.film({
  hits: [
    [B(0.05), 'open', 'impact'], [B(1.98), 'q2', 'whoosh', { len: 0.4, from: 600, to: 2400 }], cut(2.0),
    [B(4.0), 'riser', 'riser', { len: 0.8 }], [B(4.2), 'reveal', 'impact'], [B(6.22), '580L', 'thud', { pitch: 70 }],
    cut(7.9), [B(7.98), 'glass', 'bell', { pitch: 'A5' }], cut(11.0), cut(14.2), [B(14.62), 'fitmax', 'pop', { pitch: 'C6' }],
    cut(17.9), [B(18.06), '4mm', 'thud', { pitch: 80 }], cut(19.7), [B(19.82), 'zero', 'pop', { pitch: 'D6' }],
    cut(23.9), cut(25.5), [B(25.62), 'laci', 'pop', { pitch: 'E6' }],
    [B(29.3), 'riser', 'riser', { len: 1.2 }], [B(29.5), 'price cut', 'sub', { len: 0.8 }], [B(30.83), 'RM63', 'impact'], [B(30.9), 'coins', 'coins'],
    [B(33.5), '12 bulan', 'bell', { pitch: 'A5' }], cut(35.4), [B(36.86), 'v1', 'click'], [B(37.95), 'v2', 'click'], cut(38.8), [B(39.26), 'v3', 'click'],
    [B(42.2), 'cta', 'impact'], [B(43.5), 'like', 'pop', { pitch: 'C6' }], [B(44.18), 'follow', 'pop', { pitch: 'E6' }], [B(44.7), 'share', 'pop', { pitch: 'G6' }],
    [B(45.34), 'nak tahu', 'click'], [B(46.46), 'wa', 'bell', { pitch: 'D6' }], [B(47.98), '019', 'type', { len: 0.3 }], [B(48.3), '899', 'type', { len: 0.25 }], [B(48.54), '7187', 'type', { len: 0.5 }], [B(51.5), 'end', 'bell', { pitch: 'A5' }],
  ],
  draw(ctx) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1080, 1920); },
});
