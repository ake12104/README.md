/* Strichfiguren der Übungs-Animationen (Reiter „Training“).
   Reine Geometrie ohne DOM: Haltung (Pose) → Liste einfacher Formen (Shape), die
   ExerciseFigure.tsx als SVG-Elemente rendert (kein innerHTML). Raster 240 × 180, Boden bei y = 168.
   Übernommen aus dem früheren Artifact-Prototyp, Rechenweg unverändert. */

export type Pt = [number, number];
export type View = 'front' | 'side';
/** Markierte Muskeln: arbeiten in der Übung (Farbe --c-muscle) */
export type Highlight = 'lat' | 'back' | 'low' | 'chest' | 'delt' | 'bi' | 'tri' | 'fa' | 'trap' | 'neck' | 'abs' | 'obl';

/** Gliedmaße: Winkel [oben, unten, Längenfaktor oben, Längenfaktor unten] in Grad,
    Ziel der Hand/des Fußes (inverse Kinematik, b = Beugerichtung), relativ zum Rumpf oder Ziel am Kopf. */
export type Limb = number[] | { to: Pt; b?: number } | { rel: [number, number] } | { hd: [number, number]; b?: number };

export interface Pose {
  hip: Pt;
  /** Rumpfwinkel (−90 = aufrecht) */
  t: number;
  /** Kopfwinkel, Standard = Rumpfwinkel */
  h?: number;
  /** Rumpf- bzw. Halslänge als Faktor */
  tl?: number;
  nk?: number;
  /** Schultern hochziehen (Shrugs) */
  sy?: number;
  /** Längenfaktoren Ober-/Unterschenkel (Sitzen von vorn) */
  lsc?: [number, number];
  aR?: Limb;
  aL?: Limb;
  lR?: Limb;
  lL?: Limb;
  /** Fußwinkel in der Seitenansicht */
  fR?: number;
  fL?: number;
}

export type Shape =
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; c: string; w?: number }
  | { t: 'circle'; cx: number; cy: number; r: number; c: string }
  | { t: 'rect'; x: number; y: number; w: number; h: number; rx?: number; c: string }
  | { t: 'poly'; pts: number[]; c: string };

/** Bewegte Geräte, hängen an Händen/Füßen der Figur */
export type Equip =
  | { k: 'db'; h?: 'L' | 'R' }
  | { k: 'db1'; h?: 'L' | 'R' }
  | { k: 'bb'; r?: number }
  | { k: 'bar' }
  | { k: 'cable'; from: Pt; h: 'mid' | 'L' | 'R' | 'both' }
  | { k: 'rope'; from: Pt }
  | { k: 'towel'; to: 'feet' | Pt; both?: boolean }
  | { k: 'roller' }
  | { k: 'plate'; side?: number }
  | { k: 'press'; dx: number; dy: number };

export interface FigureAnim {
  view: View;
  hl: Highlight[];
  /** Haltungen, zwischen denen die Animation weich überblendet (2 = hin und zurück) */
  frames: Pose[];
  /** Feste Geräte (Bank, Kabelturm, Matte …) */
  props?: Shape[];
  dyn?: Equip[];
  /** Verkleinerung um den Bodenmittelpunkt (Überkopf-Übungen) */
  zoom?: number;
  noFloor?: boolean;
  /** Halteübung: langsamere Überblendung */
  hold?: boolean;
}

export const FLOOR_Y = 168;
const FIG = { tor: 52, neck: 15, hr: 10, ua: 28, fa: 26, th: 36, sh: 34, ft: 10, sw: 15, hw: 10 };
const DEG = Math.PI / 180;

const dirv = (a: number): Pt => [Math.cos(a * DEG), Math.sin(a * DEG)];
const atp = (p: Pt, len: number, a: number): Pt => [p[0] + len * Math.cos(a * DEG), p[1] + len * Math.sin(a * DEG)];
const addv = (p: Pt, v: Pt, s = 1): Pt => [p[0] + v[0] * s, p[1] + v[1] * s];
const angOf = (a: Pt, b: Pt): number => Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG;
const fx = (n: number): number => Math.round(n * 10) / 10;
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Zwei Haltungen mischen: Zahlen linear, gleich lange Listen elementweise, sonst Umschalten bei 50 %. */
function mix(a: unknown, b: unknown, t: number): unknown {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((x, i) => mix(x, b[i], t));
  if (isObj(a) && isObj(b)) {
    const o: Record<string, unknown> = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = k in a && k in b ? mix(a[k], b[k], t) : k in a ? a[k] : b[k];
    return o;
  }
  return t < 0.5 ? a : b;
}
export const mixPose = (a: Pose, b: Pose, t: number): Pose => mix(a, b, t) as Pose;

/** Zweigelenk-IK: Ellbogen/Knie so, dass Hand/Fuß das Ziel erreicht */
function ik2(A: Pt, T: Pt, l1: number, l2: number, bend: number): [Pt, Pt] {
  const dx = T[0] - A[0];
  const dy = T[1] - A[1];
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.05);
  const base = Math.atan2(dy, dx);
  const c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [
    [A[0] + l1 * Math.cos(base + bend * c), A[1] + l1 * Math.sin(base + bend * c)],
    [A[0] + d * Math.cos(base), A[1] + d * Math.sin(base)],
  ];
}

export interface Skeleton {
  view: View;
  H: Pt;
  d: Pt;
  n: Pt;
  S: Pt;
  SR: Pt;
  SL: Pt;
  HR: Pt;
  HL: Pt;
  N: Pt;
  hd: Pt;
  hn: Pt;
  /** [Schulter/Hüfte, Ellbogen/Knie, Hand/Fuß] */
  armR: Pt[];
  armL: Pt[];
  legR: Pt[];
  legL: Pt[];
  footR?: number;
  footL?: number;
}

export function solveFigure(p: Pose, view: View): Skeleton {
  const t = p.t;
  const d = dirv(t);
  const n: Pt = [-d[1], d[0]];
  const H = p.hip;
  const S0 = addv(H, d, FIG.tor * (p.tl ?? 1));
  let S: Pt, SR: Pt, SL: Pt, HR: Pt, HL: Pt;
  if (view === 'front') {
    const up = p.sy || 0;
    S = addv(S0, d, up * 0.5);
    SR = addv(addv(S0, n, FIG.sw), d, up);
    SL = addv(addv(S0, n, -FIG.sw), d, up);
    HR = addv(H, n, FIG.hw);
    HL = addv(H, n, -FIG.hw);
  } else {
    S = S0;
    SR = S0;
    SL = addv(S0, [-1.5, -1]);
    HR = H;
    HL = addv(H, [-1.5, -0.5]);
  }
  const ha = p.h ?? t;
  const hd = dirv(ha);
  const hn: Pt = [-hd[1], hd[0]];
  const N = addv(S, hd, FIG.neck * (p.nk ?? 1));

  const limb = (base: Pt, s: Limb, l1: number, l2: number, defB: number): Pt[] => {
    if (Array.isArray(s)) {
      const m = atp(base, l1 * (s[2] ?? 1), s[0]);
      return [base, m, atp(m, l2 * (s[3] ?? 1), s[1])];
    }
    if ('rel' in s) {
      const a1 = t + s.rel[0];
      const m = atp(base, l1, a1);
      return [base, m, atp(m, l2, a1 + s.rel[1])];
    }
    const target = 'hd' in s ? addv(addv(N, hd, s.hd[0]), hn, s.hd[1]) : s.to;
    const [m, e] = ik2(base, target, l1, l2, s.b ?? defB);
    return [base, m, e];
  };
  // Spiegeln an der Rumpfachse (Vorderansicht: linke Seite folgt der rechten)
  const refl = (q: Pt): Pt => {
    const v: Pt = [q[0] - H[0], q[1] - H[1]];
    const dt = v[0] * d[0] + v[1] * d[1];
    return [H[0] + 2 * dt * d[0] - v[0], H[1] + 2 * dt * d[1] - v[1]];
  };
  const mir = (s: Limb): Limb => {
    if (Array.isArray(s)) return [2 * t - s[0], 2 * t - s[1], s[2] ?? 1, s[3] ?? 1];
    if ('hd' in s) return { ...s, hd: [s.hd[0], -s.hd[1]], b: -(s.b ?? 1) };
    if ('to' in s) return { ...s, to: refl(s.to), b: -(s.b ?? 1) };
    return s;
  };
  const front = view === 'front';
  const aR = p.aR || [90, 90];
  const lR = p.lR || [90, 90];
  const aL = p.aL || (front ? mir(aR) : aR);
  const lL = p.lL || (front ? mir(lR) : lR);
  const th = FIG.th * (p.lsc?.[0] ?? 1);
  const sh = FIG.sh * (p.lsc?.[1] ?? 1);
  return {
    view, H, d, n, S, SR, SL, HR, HL, N, hd, hn,
    armR: limb(SR, aR, FIG.ua, FIG.fa, 1),
    armL: limb(SL, aL, FIG.ua, FIG.fa, front ? -1 : 1),
    legR: limb(HR, lR, th, sh, -1),
    legL: limb(HL, lL, th, sh, front ? 1 : -1),
    footR: p.fR,
    footL: p.fL ?? p.fR,
  };
}

const ln = (a: Pt, b: Pt, c: string, w?: number): Shape => ({ t: 'line', x1: fx(a[0]), y1: fx(a[1]), x2: fx(b[0]), y2: fx(b[1]), c, ...(w ? { w } : {}) });
const ci = (p: Pt, r: number, c: string): Shape => ({ t: 'circle', cx: fx(p[0]), cy: fx(p[1]), r, c });

type Layer = 'back' | 'far' | 'front';

/** Bewegte Geräte einer Ebene zeichnen (hinter der Figur, zwischen fernen und nahen Gliedern, davor) */
function equipment(k: Skeleton, anim: FigureAnim, out: Shape[], layer: Layer): void {
  const side = k.view !== 'front';
  const R = k.armR[2];
  const L = k.armL[2];
  const mid: Pt = [(R[0] + L[0]) / 2, (R[1] + L[1]) / 2];
  const dumbbellFront = (hp: Pt) =>
    out.push(ln(addv(hp, [-8, 0]), addv(hp, [8, 0]), 'eq2', 3), ln(addv(hp, [-8, -4.5]), addv(hp, [-8, 4.5]), 'eq', 5.5), ln(addv(hp, [8, -4.5]), addv(hp, [8, 4.5]), 'eq', 5.5));
  for (const q of anim.dyn ?? []) {
    switch (q.k) {
      case 'db': {
        const hands = q.h === 'R' ? [R] : q.h === 'L' ? [L] : [R, L];
        if (side) {
          if (layer === 'far' && q.h !== 'R') out.push(ci(L, 6.5, 'eq far'));
          if (layer === 'front') out.push(ci(R, 6.8, 'eq'), ci(R, 2.6, 'eqi'));
        } else if (layer === 'front') for (const hp of hands) dumbbellFront(hp);
        break;
      }
      case 'db1': {
        if (layer !== 'front') break;
        const hp = q.h === 'L' ? L : R;
        if (side) out.push(ci(hp, 7.5, 'eq'), ci(hp, 2.8, 'eqi'));
        else dumbbellFront(hp);
        break;
      }
      case 'bb': {
        if (layer !== 'front') break;
        if (side) out.push(ci(R, q.r || 12, 'eq plate'), ci(R, 2.8, 'eqi'));
        else {
          const u = dirv(angOf(L, R));
          const e1 = addv(L, u, -22);
          const e2 = addv(R, u, 22);
          out.push(ln(e1, e2, 'eq2', 3), ln(addv(e1, [0, -9]), addv(e1, [0, 9]), 'eq', 5), ln(addv(e2, [0, -9]), addv(e2, [0, 9]), 'eq', 5));
        }
        break;
      }
      case 'bar': {
        if (layer !== 'front') break;
        const u = dirv(angOf(L, R));
        out.push(ln(addv(L, u, -10), addv(R, u, 10), 'eq2', 3.5));
        break;
      }
      case 'cable': {
        if (layer !== 'back') break;
        out.push(ln(q.from, q.h === 'mid' ? mid : q.h === 'L' ? L : R, 'cab', 1.6));
        if (q.h === 'both') out.push(ln(q.from, L, 'cab', 1.6));
        break;
      }
      case 'rope':
        if (layer === 'front') out.push(ln(q.from, mid, 'cab', 1.6), ci(mid, 2.5, 'eq2'));
        break;
      case 'towel': {
        if (layer !== 'back') break;
        const f: Pt[] = q.to === 'feet' ? [k.legR[2], k.legL[2]] : [q.to, q.to];
        out.push(ln(R, f[0], 'twl', 3));
        if (!side || q.both) out.push(ln(L, f[1], 'twl', 3));
        break;
      }
      case 'roller':
        if (layer === 'front') out.push(ci(R, 8, 'eq'), ci(R, 2.5, 'eqi'));
        break;
      case 'plate':
        if (layer === 'front') {
          const c = addv(k.N, k.hn, (q.side || 1) * 12);
          out.push(ci(c, 7, 'eq plate'), ci(c, 2, 'eqi'));
        }
        break;
      case 'press':
        if (layer === 'front') out.push(ci(addv(k.armR[1], [q.dx, q.dy]), 3.2, 'push'));
        break;
    }
  }
}

/** Figur in Zeichenreihenfolge (hinten → vorn) */
export function figureShapes(anim: FigureAnim, pose: Pose): Shape[] {
  const k = solveFigure(pose, anim.view);
  const hl = new Set(anim.hl);
  const out: Shape[] = [];
  const side = k.view !== 'front';
  const limbS = (L: Pt[], c: string, w1: number, w2: number, foot: number | undefined, isLeg: boolean) => {
    out.push(ln(L[0], L[1], c, w1), ln(L[1], L[2], c, w2));
    if (!isLeg) return;
    if (side) out.push(ln(L[2], atp(L[2], FIG.ft, foot ?? angOf(L[1], L[2]) - 90), c, 6));
    else out.push(ci(L[2], 4.5, c.replace('b', 'bf')));
  };
  const armHL = (L: Pt[], near: boolean) => {
    const u = dirv(angOf(L[0], L[1]));
    const bn: Pt = [u[1], -u[0]];
    const a = addv(L[0], u, 5);
    const b = addv(L[1], u, -3);
    if (hl.has('bi')) out.push(ln(addv(a, bn, side ? 3 : 0), addv(b, bn, side ? 3 : 0), 'hl', side ? 5.5 : 7));
    if (hl.has('tri')) out.push(ln(addv(a, bn, side ? -3 : 0), addv(b, bn, side ? -3 : 0), 'hl', side ? 5.5 : 7));
    if (hl.has('fa')) {
      const f = dirv(angOf(L[1], L[2]));
      out.push(ln(addv(L[1], f, 2), addv(L[2], f, -3), 'hl', 6));
    }
    if (hl.has('delt') && (near || !side)) out.push(ci(L[0], 6.5, 'hl'));
  };
  const { H, S, d, n } = k;
  const len = Math.hypot(S[0] - H[0], S[1] - H[1]) || 1;
  const P = (along: number, perp: number): Pt => addv(addv(H, d, along), n, perp);

  equipment(k, anim, out, 'back');
  if (side) {
    limbS(k.legL, 'b far', 11, 9.5, k.footL, true);
    limbS(k.armL, 'b far', 9, 8, undefined, false);
    if (hl.has('bi') || hl.has('tri') || hl.has('fa')) armHL(k.armL, false);
    equipment(k, anim, out, 'far');
    out.push(ln(H, S, 'b', 17));
    if (hl.has('chest')) out.push(ln(P(len * 0.52, 5.5), P(len - 4, 5.5), 'hl', 7));
    if (hl.has('abs')) out.push(ln(P(5, 5.5), P(len * 0.5, 5.5), 'hl', 7));
    if (hl.has('obl')) out.push(ln(P(6, 1), P(len * 0.5, 1), 'hl', 6));
    if (hl.has('back') || hl.has('lat')) out.push(ln(P(len * 0.42, -5.5), P(len - 4, -5.5), 'hl', 7));
    if (hl.has('low')) out.push(ln(P(4, -5.5), P(len * 0.42, -5.5), 'hl', 7));
    limbS(k.legR, 'b', 12, 10.5, k.footR, true);
    out.push(ln(S, k.N, hl.has('neck') ? 'hl' : 'b', 7));
    if (hl.has('trap')) out.push(ln(addv(S, n, -3), addv(addv(k.N, k.hd, -6), k.hn, -3.5), 'hl', 6));
    out.push(ci(k.N, FIG.hr, 'b head'));
    limbS(k.armR, 'b', 10, 9, undefined, false);
    armHL(k.armR, true);
  } else {
    limbS(k.legL, 'b', 12, 10.5, undefined, true);
    limbS(k.legR, 'b', 12, 10.5, undefined, true);
    const { SR, SL, HR, HL } = k;
    out.push({ t: 'poly', pts: [SR, SL, HL, HR].flatMap((q) => [fx(q[0]), fx(q[1])]), c: 'b torso' });
    out.push(ln(S, k.N, hl.has('neck') ? 'hl' : 'b', 8));
    if (hl.has('trap')) {
      const nb = addv(S, k.hd, 3);
      out.push(ln(addv(nb, n, 3), addv(SR, d, 1), 'hl', 6), ln(addv(nb, n, -3), addv(SL, d, 1), 'hl', 6));
    }
    if (hl.has('chest')) out.push(ln(P(len - 9, 3), P(len - 7, 11), 'hl', 9), ln(P(len - 9, -3), P(len - 7, -11), 'hl', 9));
    if (hl.has('abs')) out.push(ln(P(6, 0), P(len * 0.55, 0), 'hl', 9));
    if (hl.has('obl')) out.push(ln(P(7, 9.5), P(len * 0.5, 11), 'hl', 5), ln(P(7, -9.5), P(len * 0.5, -11), 'hl', 5));
    if (hl.has('lat')) out.push(ln(P(len - 11, 12.5), P(len * 0.42, 10.5), 'hl', 5), ln(P(len - 11, -12.5), P(len * 0.42, -10.5), 'hl', 5));
    if (hl.has('back')) out.push(ln(P(len - 5, 0), P(len * 0.45, 0), 'hl', 10));
    if (hl.has('low')) out.push(ln(P(4, 0), P(len * 0.35, 0), 'hl', 9));
    out.push(ci(k.N, FIG.hr, 'b head'));
    limbS(k.armL, 'b', 10, 9, undefined, false);
    limbS(k.armR, 'b', 10, 9, undefined, false);
    armHL(k.armL, true);
    armHL(k.armR, true);
  }
  equipment(k, anim, out, 'front');
  return out;
}

const ease = (x: number): number => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

/** Haltung zum Zeitpunkt ms: Überblenden mit Pausen an den Umkehrpunkten, endlos */
export function poseAt(anim: FigureAnim, ms: number): Pose {
  const fr = anim.frames;
  const n = fr.length;
  const seg = anim.hold ? 1400 : 1200;
  const pause = 260;
  const cycle = n === 2 ? 2 * (seg + pause) : n * (seg + pause);
  let t = ((ms % cycle) + cycle) % cycle;
  if (n === 2) {
    if (t < pause) return fr[0];
    t -= pause;
    if (t < seg) return mixPose(fr[0], fr[1], ease(t / seg));
    t -= seg;
    if (t < pause) return fr[1];
    t -= pause;
    return mixPose(fr[1], fr[0], ease(t / seg));
  }
  const i = Math.floor(t / (seg + pause));
  const r = t - i * (seg + pause);
  return r < pause ? fr[i] : mixPose(fr[i], fr[(i + 1) % n], ease((r - pause) / seg));
}

/** Startversatz je Übung, damit nicht alle Karten im Gleichtakt laufen */
export function animOffset(id: string): number {
  let h = 7;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 2400;
}
