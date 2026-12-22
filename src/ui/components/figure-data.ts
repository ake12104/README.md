/* Haltungen und Geräte je Übung für die Animationen im Reiter „Training“.
   Schlüssel = Übungs-ID aus core/exercises.ts (ein Test prüft, dass beide Listen übereinstimmen).
   Koordinaten im 240 × 180-Raster, Winkel in Grad; aus dem früheren Artifact-Prototyp übernommen. */
import type { FigureAnim } from './figure';

export const FIGURES: Record<string, FigureAnim> = {
  klimmzug: {
    view: 'front',
    hl: ['lat', 'bi'],
    noFloor: true,
    props: [
      { t: 'line', x1: 60, y1: 8, x2: 180, y2: 8, c: 'eq', w: 4 },
      { t: 'line', x1: 64, y1: 8, x2: 64, y2: 0, c: 'eq2', w: 3 },
      { t: 'line', x1: 176, y1: 8, x2: 176, y2: 0, c: 'eq2', w: 3 },
    ],
    frames: [
      { hip: [120, 116], t: -90, lR: [87, 91], aR: { to: [143, 10], b: 1 } },
      { hip: [120, 82], t: -90, lR: [80, 100], aR: { to: [143, 10], b: 1 } },
    ],
  },
  latzug: {
    view: 'front',
    hl: ['lat'],
    props: [
      { t: 'rect', x: 98, y: 128, w: 44, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 120, y1: 135, x2: 120, y2: 168, c: 'eq2', w: 5 },
      { t: 'line', x1: 120, y1: 0, x2: 120, y2: 6, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'bar' }, { k: 'cable', from: [120, 4], h: 'mid' }],
    frames: [
      { hip: [120, 122], t: -90, lsc: [0.32, 1], lR: [80, 92], aR: { to: [146, 20], b: 1 } },
      { hip: [120, 122], t: -95, lsc: [0.32, 1], lR: [80, 92], aR: { to: [150, 68], b: 1 } },
    ],
  },
  kabelrudern: {
    view: 'side',
    hl: ['back', 'bi'],
    props: [
      { t: 'line', x1: 196, y1: 6, x2: 196, y2: 168, c: 'eq2', w: 5 },
      { t: 'circle', cx: 191, cy: 112, r: 4, c: 'eq' },
      { t: 'rect', x: 30, y: 134, w: 74, h: 8, rx: 2, c: 'eq' },
      { t: 'line', x1: 160, y1: 120, x2: 160, y2: 168, c: 'eq', w: 6 },
    ],
    dyn: [{ k: 'cable', from: [191, 112], h: 'mid' }],
    frames: [
      { hip: [76, 128], t: -68, h: -60, lR: { to: [154, 142], b: -1 }, aR: { to: [146, 104], b: -1 } },
      { hip: [76, 128], t: -96, h: -88, lR: { to: [154, 142], b: -1 }, aR: { to: [104, 104], b: -1 } },
    ],
  },
  hyperext: {
    view: 'side',
    hl: ['low'],
    props: [
      { t: 'line', x1: 40, y1: 168, x2: 128, y2: 88, c: 'eq2', w: 6 },
      { t: 'circle', cx: 114, cy: 108, r: 8, c: 'eq' },
      { t: 'circle', cx: 68, cy: 158, r: 6.5, c: 'eq' },
    ],
    frames: [
      { hip: [120, 100], t: 82, h: 86, lR: { to: [66, 150], b: 1 }, aR: { rel: [165, -150] } },
      { hip: [120, 100], t: -42, h: -40, lR: { to: [66, 150], b: 1 }, aR: { rel: [165, -150] } },
    ],
  },
  'kh-rudern': {
    view: 'side',
    hl: ['back', 'lat'],
    props: [
      { t: 'rect', x: 34, y: 131, w: 126, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 43, y1: 138, x2: 43, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 151, y1: 138, x2: 151, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'db1' }],
    frames: [
      { hip: [88, 95], t: -15, h: -5, lL: { to: [58, 128], b: 1 }, lR: { to: [104, 166], b: -1 }, aL: { to: [140, 130], b: 1 }, aR: [92, 90] },
      { hip: [88, 95], t: -15, h: -5, lL: { to: [58, 128], b: 1 }, lR: { to: [104, 166], b: -1 }, aL: { to: [140, 130], b: 1 }, aR: { to: [116, 104], b: -1 } },
    ],
  },
  'kh-pullover': {
    view: 'side',
    hl: ['lat', 'chest'],
    props: [
      { t: 'rect', x: 62, y: 131, w: 100, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 71, y1: 138, x2: 71, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 153, y1: 138, x2: 153, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'db1' }],
    frames: [
      { hip: [140, 122], t: 180, h: 182, lR: { to: [182, 165], b: -1 }, lL: { to: [180, 165.5], b: -1 }, aR: { to: [42, 134], b: -1 } },
      { hip: [140, 122], t: 180, h: 182, lR: { to: [182, 165], b: -1 }, lL: { to: [180, 165.5], b: -1 }, aR: { to: [94, 72], b: -1 } },
    ],
  },
  superman: {
    view: 'side',
    hl: ['low', 'back'],
    props: [
      { t: 'rect', x: 28, y: 165, w: 200, h: 4, rx: 2, c: 'mat' },
    ],
    frames: [
      { hip: [108, 158], t: 0, h: 4, aR: [0, 0], lR: [180, 180], fR: 90 },
      { hip: [108, 158], t: -9, h: -14, aR: [-13, -13], lR: [189, 189], fR: 98 },
    ],
  },
  tischrudern: {
    view: 'side',
    hl: ['back', 'lat'],
    props: [
      { t: 'rect', x: 14, y: 92, w: 84, h: 6, rx: 1.5, c: 'eq' },
      { t: 'line', x1: 22, y1: 98, x2: 22, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 62, y1: 98, x2: 62, y2: 168, c: 'eq2', w: 4 },
    ],
    frames: [
      { hip: [137.06, 151.84], t: 190, lR: { to: [206, 164], b: -1 }, fR: -20, h: 189, aR: { to: [94, 93], b: 1 } },
      { hip: [139.81, 141.21], t: 199, lR: { to: [206, 164], b: -1 }, fR: -20, h: 199, aR: { to: [94, 93], b: 1 } },
    ],
  },
  'liegender-latzug': {
    view: 'front',
    hl: ['lat', 'back'],
    noFloor: true,
    props: [
      { t: 'rect', x: 62, y: 2, w: 116, h: 176, rx: 10, c: 'mat' },
    ],
    frames: [
      { hip: [120, 104], t: -90, lR: [88, 92], aR: [-62, -62] },
      { hip: [120, 104], t: -90, lR: [88, 92], aR: [42, -42] },
    ],
  },
  ytw: {
    view: 'front',
    hl: ['back', 'delt'],
    noFloor: true,
    props: [
      { t: 'rect', x: 62, y: 2, w: 116, h: 176, rx: 10, c: 'mat' },
    ],
    frames: [
      { hip: [120, 104], t: -90, lR: [88, 92], aR: [-58, -58] },
      { hip: [120, 104], t: -90, lR: [88, 92], aR: [0, 0] },
      { hip: [120, 104], t: -90, lR: [88, 92], aR: [40, -38] },
    ],
  },
  schraegbank: {
    view: 'side',
    hl: ['chest', 'delt'],
    props: [
      { t: 'line', x1: 150, y1: 130, x2: 84, y2: 84, c: 'eq', w: 7 },
      { t: 'rect', x: 118, y: 130, w: 48, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 127, y1: 137, x2: 127, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 157, y1: 137, x2: 157, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'bb' }],
    frames: [
      { hip: [138, 122], t: -145, h: -150, lR: { to: [182, 165], b: -1 }, aR: { to: [106, 80], b: 1 } },
      { hip: [138, 122], t: -145, h: -150, lR: { to: [182, 165], b: -1 }, aR: { to: [98, 40], b: 1 } },
    ],
  },
  bankdruecken: {
    view: 'side',
    hl: ['chest', 'tri'],
    props: [
      { t: 'rect', x: 62, y: 131, w: 100, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 71, y1: 138, x2: 71, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 153, y1: 138, x2: 153, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'bb' }],
    frames: [
      { hip: [140, 122], t: 180, h: 182, lR: { to: [182, 165], b: -1 }, lL: { to: [180, 165.5], b: -1 }, aR: { to: [98, 103], b: 1 } },
      { hip: [140, 122], t: 180, h: 182, lR: { to: [182, 165], b: -1 }, lL: { to: [180, 165.5], b: -1 }, aR: { to: [92, 70], b: 1 } },
    ],
  },
  'kabel-flys': {
    view: 'front',
    hl: ['chest'],
    props: [
      { t: 'line', x1: 12, y1: 6, x2: 12, y2: 168, c: 'eq2', w: 5 },
      { t: 'circle', cx: 17, cy: 30, r: 4, c: 'eq' },
      { t: 'line', x1: 228, y1: 6, x2: 228, y2: 168, c: 'eq2', w: 5 },
      { t: 'circle', cx: 223, cy: 30, r: 4, c: 'eq' },
    ],
    dyn: [{ k: 'cable', from: [17, 30], h: 'L' }, { k: 'cable', from: [223, 30], h: 'R' }],
    frames: [
      { hip: [120, 96], t: -90, lR: [86, 92], aR: { to: [192, 38], b: -1 } },
      { hip: [120, 96], t: -90, lR: [86, 92], aR: { to: [125, 84], b: -1 } },
    ],
  },
  dips: {
    view: 'side',
    hl: ['chest', 'tri'],
    props: [
      { t: 'line', x1: 96, y1: 86, x2: 152, y2: 86, c: 'eq', w: 5 },
      { t: 'line', x1: 146, y1: 86, x2: 146, y2: 168, c: 'eq2', w: 4 },
    ],
    frames: [
      { hip: [107, 86], t: -78, h: -76, lR: [100, 140], aR: { to: [122, 86], b: 1 } },
      { hip: [102, 118], t: -62, h: -55, lR: [108, 152], aR: { to: [122, 86], b: 1 } },
    ],
  },
  'kh-schraeg': {
    view: 'side',
    hl: ['chest', 'delt'],
    props: [
      { t: 'line', x1: 150, y1: 130, x2: 84, y2: 84, c: 'eq', w: 7 },
      { t: 'rect', x: 118, y: 130, w: 48, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 127, y1: 137, x2: 127, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 157, y1: 137, x2: 157, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [138, 122], t: -145, h: -150, lR: { to: [182, 165], b: -1 }, aR: { to: [108, 84], b: 1 } },
      { hip: [138, 122], t: -145, h: -150, lR: { to: [182, 165], b: -1 }, aR: { to: [98, 40], b: 1 } },
    ],
  },
  'kh-flys': {
    view: 'side',
    hl: ['chest'],
    props: [
      { t: 'rect', x: 62, y: 120, w: 100, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 71, y1: 127, x2: 71, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 153, y1: 127, x2: 153, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [140, 111], t: 180, h: 182, lR: { to: [182, 165], b: -1 }, lL: { to: [180, 165.5], b: -1 }, aR: { to: [100, 156], b: 1 } },
      { hip: [140, 111], t: 180, h: 182, lR: { to: [182, 165], b: -1 }, lL: { to: [180, 165.5], b: -1 }, aR: { to: [92, 60], b: 1 } },
    ],
  },
  'floor-press': {
    view: 'side',
    hl: ['chest', 'tri'],
    props: [
      { t: 'rect', x: 40, y: 165, w: 160, h: 4, rx: 2, c: 'mat' },
    ],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [128, 159], t: 180, h: 182, lR: { to: [168, 165], b: -1 }, lL: { to: [166, 165.5], b: -1 }, aR: { to: [84, 127], b: 1 } },
      { hip: [128, 159], t: 180, h: 182, lR: { to: [168, 165], b: -1 }, lL: { to: [166, 165.5], b: -1 }, aR: { to: [80, 106], b: 1 } },
    ],
  },
  liegestuetz: {
    view: 'side',
    hl: ['chest', 'tri'],
    frames: [
      { hip: [115.32, 154.26], t: -8, lR: { to: [46, 164], b: 1 }, fR: 160, h: -8, aR: { to: [160, 165], b: 1 } },
      { hip: [109.44, 134.42], t: -25, lR: { to: [46, 164], b: 1 }, fR: 160, h: -25, aR: { to: [160, 165], b: 1 } },
    ],
  },
  'decline-ls': {
    view: 'side',
    hl: ['chest', 'delt'],
    props: [
      { t: 'rect', x: 16, y: 136, w: 46, h: 32, rx: 2, c: 'eq2 boxp' },
    ],
    frames: [
      { hip: [109.62, 143.32], t: 6, lR: { to: [40, 136], b: 1 }, fR: 160, h: 6, aR: { to: [162, 165], b: 1 } },
      { hip: [108.47, 121.45], t: -12, lR: { to: [40, 136], b: 1 }, fR: 160, h: -12, aR: { to: [162, 165], b: 1 } },
    ],
  },
  'incline-ls': {
    view: 'side',
    hl: ['chest'],
    props: [
      { t: 'rect', x: 150, y: 124, w: 50, h: 44, rx: 2, c: 'eq2 boxp' },
    ],
    frames: [
      { hip: [140, 127.95], t: -31, lR: { to: [80, 164], b: 1 }, fR: 160, h: -31, aR: { to: [168, 124], b: 1 } },
      { hip: [129.5, 114.5], t: -45, lR: { to: [80, 164], b: 1 }, fR: 160, h: -45, aR: { to: [168, 124], b: 1 } },
    ],
  },
  'lh-curl': {
    view: 'side',
    hl: ['bi'],
    dyn: [{ k: 'bb', r: 10 }],
    frames: [
      { hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [92, 90] },
      { hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [86, -64] },
    ],
  },
  scott: {
    view: 'side',
    hl: ['bi'],
    props: [
      { t: 'line', x1: 117, y1: 73, x2: 142, y2: 98, c: 'eq', w: 7 },
      { t: 'line', x1: 148, y1: 100, x2: 148, y2: 168, c: 'eq2', w: 5 },
      { t: 'rect', x: 76, y: 132, w: 40, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 96, y1: 139, x2: 96, y2: 168, c: 'eq2', w: 5 },
    ],
    dyn: [{ k: 'bb', r: 9 }],
    frames: [
      { hip: [100, 128], t: -82, h: -76, lR: [4, 92], aR: [45, 26] },
      { hip: [100, 128], t: -82, h: -76, lR: [4, 92], aR: [45, -76] },
    ],
  },
  bayesian: {
    view: 'side',
    hl: ['bi'],
    props: [
      { t: 'line', x1: 18, y1: 6, x2: 18, y2: 168, c: 'eq2', w: 5 },
      { t: 'circle', cx: 23, cy: 146, r: 4, c: 'eq' },
    ],
    dyn: [{ k: 'cable', from: [23, 146], h: 'R' }],
    frames: [
      { hip: [118, 96], t: -90, lR: [80, 94], lL: [100, 86], aR: [112, 122] },
      { hip: [118, 96], t: -90, lR: [80, 94], lL: [100, 86], aR: [110, -52] },
    ],
  },
  hammer: {
    view: 'side',
    hl: ['bi', 'fa'],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [92, 90] },
      { hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [86, -66] },
    ],
  },
  'kh-curl': {
    view: 'side',
    hl: ['bi'],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [92, 90] },
      { hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [84, -62] },
    ],
  },
  'schraeg-curl': {
    view: 'side',
    hl: ['bi'],
    props: [
      { t: 'line', x1: 150, y1: 132, x2: 86, y2: 80, c: 'eq', w: 7 },
      { t: 'rect', x: 116, y: 132, w: 52, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 125, y1: 139, x2: 125, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 159, y1: 139, x2: 159, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [138, 124], t: -136, h: -118, lR: { to: [184, 165], b: -1 }, aR: [96, 96] },
      { hip: [138, 124], t: -136, h: -118, lR: { to: [184, 165], b: -1 }, aR: [96, -70] },
    ],
  },
  'konz-curl': {
    view: 'side',
    hl: ['bi'],
    props: [
      { t: 'rect', x: 50, y: 134, w: 78, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 59, y1: 141, x2: 59, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 119, y1: 141, x2: 119, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'db1' }],
    frames: [
      { hip: [100, 127], t: -54, h: -40, lR: [2, 92], aR: [98, 92] },
      { hip: [100, 127], t: -54, h: -40, lR: [2, 92], aR: [98, -58] },
    ],
  },
  'handtuch-curl': {
    view: 'side',
    hl: ['bi'],
    dyn: [{ k: 'towel', to: 'feet' }],
    frames: [
      { hip: [112, 96], t: -90, lR: [64, 96], lL: [91, 89.5], aR: [88, 60] },
      { hip: [112, 96], t: -90, lR: [64, 96], lL: [91, 89.5], aR: [88, -54] },
    ],
  },
  'tuer-curl': {
    view: 'side',
    hl: ['bi', 'fa'],
    props: [
      { t: 'line', x1: 152, y1: 0, x2: 152, y2: 168, c: 'eq', w: 7 },
    ],
    frames: [
      { hip: [119.8, 101.1], t: -112, h: -108, lR: { to: [146, 165], b: -1 }, aR: { to: [149, 66], b: 1 } },
      { hip: [136.3, 96.7], t: -98, h: -94, lR: { to: [146, 165], b: -1 }, aR: { to: [149, 60], b: 1 } },
    ],
  },
  'tisch-untergriff': {
    view: 'side',
    hl: ['bi', 'back'],
    props: [
      { t: 'rect', x: 14, y: 92, w: 84, h: 6, rx: 1.5, c: 'eq' },
      { t: 'line', x1: 22, y1: 98, x2: 22, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 62, y1: 98, x2: 62, y2: 168, c: 'eq2', w: 4 },
    ],
    frames: [
      { hip: [137.06, 151.84], t: 190, lR: { to: [206, 164], b: -1 }, fR: -20, h: 189, aR: { to: [94, 93], b: 1 } },
      { hip: [139.81, 141.21], t: 199, lR: { to: [206, 164], b: -1 }, fR: -20, h: 199, aR: { to: [94, 93], b: 1 } },
    ],
  },
  pushdown: {
    view: 'side',
    hl: ['tri'],
    props: [
      { t: 'line', x1: 200, y1: 6, x2: 200, y2: 168, c: 'eq2', w: 5 },
      { t: 'circle', cx: 195, cy: 22, r: 4, c: 'eq' },
    ],
    dyn: [{ k: 'rope', from: [195, 22] }],
    frames: [
      { hip: [128, 96], t: -84, lR: [90, 90], lL: [91, 89.5], aR: [88, -22], h: -80 },
      { hip: [128, 96], t: -84, lR: [90, 90], lL: [91, 89.5], aR: [92, 84], h: -80 },
    ],
  },
  'kabel-overhead': {
    view: 'side',
    hl: ['tri'],
    zoom: 0.84,
    props: [
      { t: 'line', x1: 14, y1: 6, x2: 14, y2: 168, c: 'eq2', w: 5 },
      { t: 'circle', cx: 19, cy: 120, r: 4, c: 'eq' },
    ],
    dyn: [{ k: 'rope', from: [19, 120] }],
    frames: [
      { hip: [118, 96], t: -80, lR: [80, 94], lL: [100, 86], aR: [-100, 116], h: -78 },
      { hip: [118, 96], t: -80, lR: [80, 94], lL: [100, 86], aR: [-100, -88], h: -78 },
    ],
  },
  'eng-bank': {
    view: 'side',
    hl: ['tri', 'chest'],
    props: [
      { t: 'rect', x: 62, y: 131, w: 100, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 71, y1: 138, x2: 71, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 153, y1: 138, x2: 153, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'bb' }],
    frames: [
      { hip: [140, 122], t: 180, h: 182, lR: { to: [182, 165], b: -1 }, lL: { to: [180, 165.5], b: -1 }, aR: { to: [102, 104], b: 1 } },
      { hip: [140, 122], t: 180, h: 182, lR: { to: [182, 165], b: -1 }, lL: { to: [180, 165.5], b: -1 }, aR: { to: [92, 70], b: 1 } },
    ],
  },
  stirndruecken: {
    view: 'side',
    hl: ['tri'],
    props: [
      { t: 'rect', x: 62, y: 120, w: 100, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 71, y1: 127, x2: 71, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 153, y1: 127, x2: 153, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'bb', r: 9 }],
    frames: [
      { hip: [140, 111], t: 180, h: 182, lR: { to: [182, 165], b: -1 }, lL: { to: [180, 165.5], b: -1 }, aR: [-104, 166] },
      { hip: [140, 111], t: 180, h: 182, lR: { to: [182, 165], b: -1 }, lL: { to: [180, 165.5], b: -1 }, aR: [-104, -96] },
    ],
  },
  'kh-overhead': {
    view: 'side',
    hl: ['tri'],
    zoom: 0.84,
    dyn: [{ k: 'db1' }],
    frames: [
      { hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [-98, 116] },
      { hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [-98, -90] },
    ],
  },
  kickback: {
    view: 'side',
    hl: ['tri'],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [94, 102], t: -22, h: -12, lR: { to: [112, 165], b: -1 }, lL: { to: [108, 165.5], b: -1 }, aR: [158, 92] },
      { hip: [94, 102], t: -22, h: -12, lR: { to: [112, 165], b: -1 }, lL: { to: [108, 165.5], b: -1 }, aR: [158, 160] },
    ],
  },
  'stuhl-dips': {
    view: 'side',
    hl: ['tri'],
    props: [
      { t: 'rect', x: 36, y: 118, w: 46, h: 6, rx: 2, c: 'eq' },
      { t: 'line', x1: 42, y1: 124, x2: 42, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 76, y1: 124, x2: 76, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 40, y1: 118, x2: 40, y2: 78, c: 'eq2', w: 4 },
    ],
    frames: [
      { hip: [95, 120], t: -95, h: -92, lR: { to: [142, 165], b: -1 }, aR: { to: [79, 119], b: 1 } },
      { hip: [96, 148], t: -96, h: -90, lR: { to: [142, 165], b: -1 }, aR: { to: [79, 119], b: 1 } },
    ],
  },
  diamond: {
    view: 'side',
    hl: ['tri', 'chest'],
    frames: [
      { hip: [115.32, 154.26], t: -8, lR: { to: [46, 164], b: 1 }, fR: 160, h: -8, aR: { to: [154, 165], b: 1 } },
      { hip: [109.44, 134.42], t: -25, lR: { to: [46, 164], b: 1 }, fR: 160, h: -25, aR: { to: [154, 165], b: 1 } },
    ],
  },
  'tisch-ext': {
    view: 'side',
    hl: ['tri'],
    props: [
      { t: 'rect', x: 168, y: 98, w: 68, h: 6, rx: 1.5, c: 'eq' },
      { t: 'line', x1: 176, y1: 104, x2: 176, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 228, y1: 104, x2: 228, y2: 168, c: 'eq2', w: 4 },
    ],
    frames: [
      { hip: [118.63, 122.86], t: -36, lR: { to: [62, 164], b: 1 }, fR: 160, h: -36, aR: { to: [176, 99], b: 1 } },
      { hip: [109.74, 112.81], t: -47, lR: { to: [62, 164], b: 1 }, fR: 160, h: -47, aR: { to: [176, 99], b: 1 } },
    ],
  },
  schulterdruecken: {
    view: 'front',
    hl: ['delt', 'tri'],
    props: [
      { t: 'rect', x: 102, y: 52, w: 36, h: 76, rx: 5, c: 'eq2 boxp' },
      { t: 'rect', x: 92, y: 126, w: 56, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 120, y1: 133, x2: 120, y2: 168, c: 'eq2', w: 5 },
    ],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [120, 122], t: -90, lsc: [0.32, 1], lR: [80, 92], aR: { to: [148, 66], b: 1 } },
      { hip: [120, 122], t: -90, lsc: [0.32, 1], lR: [80, 92], aR: { to: [129, 18], b: 1 } },
    ],
  },
  seitheben: {
    view: 'front',
    hl: ['delt'],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [120, 96], t: -90, lR: [86, 92], aR: [78, 84] },
      { hip: [120, 96], t: -90, lR: [86, 92], aR: [-4, 4] },
    ],
  },
  'kabel-seitheben': {
    view: 'front',
    hl: ['delt'],
    props: [
      { t: 'line', x1: 14, y1: 6, x2: 14, y2: 168, c: 'eq2', w: 5 },
      { t: 'circle', cx: 19, cy: 158, r: 4, c: 'eq' },
    ],
    dyn: [{ k: 'cable', from: [19, 158], h: 'R' }],
    frames: [
      { hip: [128, 96], t: -90, lR: [86, 92], aR: [100, 100], aL: [104, 30] },
      { hip: [128, 96], t: -90, lR: [86, 92], aR: [-3, 4], aL: [104, 30] },
    ],
  },
  'face-pull': {
    view: 'side',
    hl: ['delt', 'back'],
    props: [
      { t: 'line', x1: 214, y1: 6, x2: 214, y2: 168, c: 'eq2', w: 5 },
      { t: 'circle', cx: 209, cy: 40, r: 4, c: 'eq' },
    ],
    dyn: [{ k: 'rope', from: [209, 40] }],
    frames: [
      { hip: [110, 96], t: -90, lR: [84, 94], lL: [98, 86], aR: { to: [164, 42], b: -1 } },
      { hip: [110, 96], t: -90, lR: [84, 94], lL: [98, 86], aR: { to: [118, 32], b: -1 } },
    ],
  },
  'reverse-fly': {
    view: 'front',
    hl: ['delt', 'back'],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [120, 98], t: -90, tl: 0.38, nk: 0.5, lR: [84, 96], aR: [88, 92] },
      { hip: [120, 98], t: -90, tl: 0.38, nk: 0.5, lR: [84, 96], aR: [-6, 4] },
    ],
  },
  frontheben: {
    view: 'side',
    hl: ['delt'],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [88, 88] },
      { hip: [112, 96], t: -90, lR: [90, 90], lL: [91, 89.5], aR: [-4, -6] },
    ],
  },
  pike: {
    view: 'side',
    hl: ['delt', 'tri'],
    frames: [
      { hip: [118, 100], t: 35, h: 50, lR: { to: [82, 165], b: 1 }, aR: { to: [184, 165], b: 1 }, fR: 160 },
      { hip: [128, 110], t: 47, h: 62, lR: { to: [82, 165], b: 1 }, aR: { to: [184, 165], b: 1 }, fR: 160 },
    ],
  },
  'wand-seitheben': {
    view: 'front',
    hl: ['delt'],
    hold: true,
    props: [
      { t: 'rect', x: 164, y: 0, w: 8, h: 168, c: 'eq2 boxp' },
    ],
    dyn: [{ k: 'press', dx: 3, dy: 0 }],
    frames: [
      { hip: [124, 96], t: -90, lR: [86, 92], aR: [74, 84] },
      { hip: [124, 96], t: -90, lR: [86, 92], aR: [70, 82] },
    ],
  },
  shrugs: {
    view: 'front',
    hl: ['trap'],
    dyn: [{ k: 'db' }],
    frames: [
      { hip: [120, 96], t: -90, lR: [86, 92], aR: [86, 89] },
      { hip: [120, 96], t: -90, lR: [86, 92], aR: [86, 89], sy: 11 },
    ],
  },
  'nacken-curl': {
    view: 'side',
    hl: ['neck'],
    props: [
      { t: 'rect', x: 74, y: 128, w: 102, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 83, y1: 135, x2: 83, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 167, y1: 135, x2: 167, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'plate', side: 1 }],
    frames: [
      { hip: [124, 119], t: 180, h: 150, lR: { to: [172, 165], b: -1 }, aR: { rel: [160, -150] } },
      { hip: [124, 119], t: 180, h: 218, lR: { to: [172, 165], b: -1 }, aR: { rel: [160, -150] } },
    ],
  },
  'nacken-ext': {
    view: 'side',
    hl: ['neck', 'trap'],
    props: [
      { t: 'rect', x: 40, y: 128, w: 136, h: 7, rx: 2, c: 'eq' },
      { t: 'line', x1: 49, y1: 135, x2: 49, y2: 168, c: 'eq2', w: 4 },
      { t: 'line', x1: 167, y1: 135, x2: 167, y2: 168, c: 'eq2', w: 4 },
    ],
    dyn: [{ k: 'plate', side: -1 }],
    frames: [
      { hip: [120, 119], t: 0, h: 42, lR: [180, 180], fR: 90, aR: [96, 92] },
      { hip: [120, 119], t: 0, h: -22, lR: [180, 180], fR: 90, aR: [96, 92] },
    ],
  },
  'nacken-seit': {
    view: 'front',
    hl: ['neck'],
    frames: [
      { hip: [120, 96], t: -90, lR: [86, 92], aR: { hd: [0, 11.5], b: 1 }, h: -90, aL: [96, 92] },
      { hip: [120, 96], t: -90, lR: [86, 92], aR: { hd: [0, 11.5], b: 1 }, h: -68, aL: [96, 92] },
    ],
  },
  'kopfheben-rl': {
    view: 'side',
    hl: ['neck'],
    props: [
      { t: 'rect', x: 36, y: 165, w: 164, h: 4, rx: 2, c: 'mat' },
    ],
    frames: [
      { hip: [128, 159], t: 180, h: 182, lR: { to: [168, 165], b: -1 }, lL: { to: [166, 165.5], b: -1 }, aR: [4, 2] },
      { hip: [128, 159], t: 180, h: 222, lR: { to: [168, 165], b: -1 }, lL: { to: [166, 165.5], b: -1 }, aR: [4, 2] },
    ],
  },
  'kopfheben-bl': {
    view: 'side',
    hl: ['neck', 'trap'],
    props: [
      { t: 'rect', x: 28, y: 165, w: 194, h: 4, rx: 2, c: 'mat' },
    ],
    frames: [
      { hip: [108, 158], t: 0, h: 14, aR: [176, 180], lR: [180, 180], fR: 90 },
      { hip: [108, 158], t: 0, h: -24, aR: [176, 180], lR: [180, 180], fR: 90 },
    ],
  },
  'handtuch-shrugs': {
    view: 'front',
    hl: ['trap'],
    hold: true,
    dyn: [{ k: 'towel', to: 'feet' }],
    frames: [
      { hip: [120, 96], t: -90, lR: [86, 92], aR: [84, 88] },
      { hip: [120, 96], t: -90, lR: [86, 92], aR: [84, 88], sy: 7 },
    ],
  },
  'kabel-crunch': {
    view: 'side',
    hl: ['abs'],
    props: [
      { t: 'line', x1: 214, y1: 6, x2: 214, y2: 168, c: 'eq2', w: 5 },
      { t: 'circle', cx: 209, cy: 22, r: 4, c: 'eq' },
      { t: 'rect', x: 40, y: 165, w: 160, h: 4, rx: 2, c: 'mat' },
    ],
    dyn: [{ k: 'rope', from: [209, 22] }],
    frames: [
      { hip: [98, 128], t: -74, h: -66, lR: [90, 180], fR: 90, aR: { hd: [-2, 9], b: 1 } },
      { hip: [98, 128], t: -12, h: 24, lR: [90, 180], fR: 90, aR: { hd: [-2, 9], b: 1 } },
    ],
  },
  'beinheben-haengend': {
    view: 'side',
    hl: ['abs'],
    noFloor: true,
    props: [
      { t: 'line', x1: 60, y1: 6, x2: 180, y2: 6, c: 'eq', w: 4 },
      { t: 'line', x1: 64, y1: 6, x2: 64, y2: -2, c: 'eq2', w: 3 },
      { t: 'line', x1: 176, y1: 6, x2: 176, y2: -2, c: 'eq2', w: 3 },
    ],
    frames: [
      { hip: [118, 110], t: -90, h: -90, aR: { to: [118, 8], b: 1 }, lR: [90, 90] },
      { hip: [118, 110], t: -94, h: -90, aR: { to: [118, 8], b: 1 }, lR: [-2, -2] },
    ],
  },
  holzhacker: {
    view: 'front',
    hl: ['obl'],
    props: [
      { t: 'line', x1: 14, y1: 6, x2: 14, y2: 168, c: 'eq2', w: 5 },
      { t: 'circle', cx: 19, cy: 22, r: 4, c: 'eq' },
    ],
    dyn: [{ k: 'cable', from: [19, 22], h: 'mid' }],
    frames: [
      { hip: [126, 96], t: -98, lR: [74, 96], aR: { to: [86, 26], b: -1 }, aL: { to: [82, 30], b: 1 } },
      { hip: [126, 96], t: -82, lR: [74, 96], aR: { to: [160, 120], b: 1 }, aL: { to: [156, 124], b: -1 } },
    ],
  },
  'ab-roller': {
    view: 'side',
    hl: ['abs'],
    props: [
      { t: 'rect', x: 30, y: 165, w: 206, h: 4, rx: 2, c: 'mat' },
    ],
    dyn: [{ k: 'roller' }],
    frames: [
      { hip: [96, 130], t: -28, h: 10, lR: { to: [64, 163], b: -1 }, fR: 90, aR: { to: [148, 158], b: 1 } },
      { hip: [126, 142], t: -6, h: 2, lR: { to: [64, 163], b: -1 }, fR: 90, aR: { to: [220, 158], b: 1 } },
    ],
  },
  crunch: {
    view: 'side',
    hl: ['abs'],
    props: [
      { t: 'rect', x: 36, y: 165, w: 164, h: 4, rx: 2, c: 'mat' },
    ],
    frames: [
      { hip: [128, 159], t: 180, h: 184, lR: { to: [168, 165], b: -1 }, lL: { to: [166, 165.5], b: -1 }, aR: { rel: [160, -150] } },
      { hip: [128, 159], t: 205, h: 222, lR: { to: [168, 165], b: -1 }, lL: { to: [166, 165.5], b: -1 }, aR: { rel: [160, -150] } },
    ],
  },
  'reverse-crunch': {
    view: 'side',
    hl: ['abs'],
    props: [
      { t: 'rect', x: 36, y: 165, w: 164, h: 4, rx: 2, c: 'mat' },
    ],
    frames: [
      { hip: [130, 159], t: 180, h: 182, aR: [2, 0], lR: [-80, 0], fR: -60 },
      { hip: [126, 150], t: 171, h: 180, aR: [4, 0], lR: [-128, -14], fR: -80 },
    ],
  },
  'russian-twist': {
    view: 'front',
    hl: ['obl'],
    props: [
      { t: 'rect', x: 40, y: 165, w: 160, h: 4, rx: 2, c: 'mat' },
    ],
    dyn: [{ k: 'db1', h: 'R' }],
    frames: [
      { hip: [120, 150], t: -100, tl: 0.85, lsc: [0.5, 0.72], lR: [-30, 150], aR: { to: [86, 120], b: 1 }, aL: { to: [86, 124], b: 1 } },
      { hip: [120, 150], t: -80, tl: 0.85, lsc: [0.5, 0.72], lR: [-30, 150], aR: { to: [154, 120], b: -1 }, aL: { to: [154, 124], b: -1 } },
    ],
  },
  seitstuetz: {
    view: 'front',
    hl: ['obl'],
    props: [
      { t: 'rect', x: 30, y: 165, w: 180, h: 4, rx: 2, c: 'mat' },
    ],
    frames: [
      { hip: [106, 154], t: -18.43, h: -26.43, lR: { to: [38, 162], b: 1 }, lL: { to: [38, 157], b: -1 }, aR: [92, 130, 1, 0.35], aL: [-78, -80] },
      { hip: [108, 145], t: -11.94, h: -19.94, lR: { to: [38, 162], b: 1 }, lL: { to: [38, 157], b: -1 }, aR: [90, 130, 1, 0.35], aL: [-78, -80] },
    ],
  },
  plank: {
    view: 'side',
    hl: ['abs', 'low'],
    hold: true,
    props: [
      { t: 'rect', x: 20, y: 165, w: 180, h: 4, rx: 2, c: 'mat' },
    ],
    frames: [
      { hip: [98.07, 147.66], t: -13.5, lR: { to: [30, 164], b: 1 }, fR: 160, h: -10, aR: [92, 2] },
      { hip: [98.31, 148.73], t: -12.6, lR: { to: [30, 164], b: 1 }, fR: 160, h: -9, aR: [92, 2] },
    ],
  },
  'dead-bug': {
    view: 'side',
    hl: ['abs'],
    props: [
      { t: 'rect', x: 20, y: 165, w: 190, h: 4, rx: 2, c: 'mat' },
    ],
    frames: [
      { hip: [130, 159], t: 180, h: 182, aR: [-90, -90], aL: [-88, -88], lR: [-88, 0], lL: [-86, 2], fR: -90 },
      { hip: [130, 159], t: 180, h: 182, aR: [184, 184], aL: [-88, -88], lR: [-88, 0], lL: [4, 4], fR: -90 },
      { hip: [130, 159], t: 180, h: 182, aR: [-90, -90], aL: [-88, -88], lR: [-88, 0], lL: [-86, 2], fR: -90 },
      { hip: [130, 159], t: 180, h: 182, aR: [-90, -90], aL: [184, 184], lR: [4, 4], lL: [-86, 2], fR: -90 },
    ],
  },
};
