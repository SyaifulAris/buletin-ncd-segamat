// Enjin halaman: satu senarai bentuk (inci) dilukis ke kanvas (pratonton, JPG) atau PDF (teks sebenar).
import { MW, MH, muatImej, GANTI } from './tema.js';
const FON = { m: 'Anton', b: 'Carlito Tebal', i: 'Carlito Condong', n: 'Carlito' };
const fonRun = r => r.m ? 'm' : r.b ? 'b' : r.i ? 'i' : 'n';
const uk = document.createElement('canvas').getContext('2d');
export function lebar(teks, saiz, f) { uk.font = `100px "${FON[f]}"`; return uk.measureText(teks).width / 100 * saiz / 72; }
export async function muatFon() {
  const f = [['Anton', 'Anton.ttf'], ['Carlito', 'Carlito.ttf'], ['Carlito Tebal', 'Carlito-Bold.ttf'], ['Carlito Condong', 'Carlito-Italic.ttf']];
  await Promise.all(f.map(async ([n, u]) => { const x = new FontFace(n, `url(fon/${u})`); await x.load(); document.fonts.add(x); }));
}
// **tebal + warna penekanan**  _condong_
export function urai(s, dasar = {}) {
  return String(s ?? '').split('\n').map(b => b.split(/(\*\*[^*]+\*\*|_[^_\s][^_]*_)/).filter(Boolean).map(x => x.startsWith('**') ? { t: x.slice(2, -2), ...dasar, b: true, c: dasar.hc || dasar.c } : /^_.+_$/.test(x) ? { t: x.slice(1, -1), ...dasar, i: true } : { t: x, ...dasar }));
}
const LEBIH = 1.12; // Impact dalam PowerPoint lebih lebar daripada Anton
function susun(o, k) { // susun teks; k = faktor kecilkan
  const bar = []; const P = o.p;
  P.forEach((pr, pi) => {
    let kata = []; (pr.length ? pr : [{ t: '' }]).forEach(r => { const z = { s: (r.s || o.s) * k, c: r.c || o.c, f: fonRun({ m: r.m ?? o.m, b: r.b ?? o.b, i: r.i }) }; r.t.split(/(\s+)/).forEach(w => w !== '' && kata.push({ ...z, t: w, w: lebar(w, z.s, z.f) })); if (r.t === '') kata.push({ ...z, t: '', w: 0 }); });
    let b = [], w = 0; const siap = akhir => { while (b.length > 1 && /^\s+$/.test(b[b.length - 1].t)) b.pop(); if (b.length) bar.push({ r: b, w: b.reduce((s, x) => s + x.w, 0), h: Math.max(...b.map(x => x.s)) / 72 * 1.2 * (o.ls || 1), s: Math.max(...b.map(x => x.s)), sp: akhir && pi < P.length - 1 ? (o.sp || 0) / 72 : 0 }); b = []; w = 0; };
    let i = 0; while (i < kata.length) { // jangan pecahkan perkataan yang bersambung (contoh: tebal + koma)
      let j = i, ww = 0; if (/^\s+$/.test(kata[i].t)) { ww = kata[i].w; j = i + 1; } else while (j < kata.length && !/^\s+$/.test(kata[j].t)) ww += kata[j++].w * (kata[j - 1].f === 'm' ? LEBIH : 1);
      if (w + ww > o.w + .005 && b.length && !/^\s+$/.test(kata[i].t)) siap(false);
      if (b.length || !/^\s+$/.test(kata[i].t)) { b.push(...kata.slice(i, j)); w += ww; } i = j;
    } siap(true);
  });
  return { bar, h: bar.reduce((s, b) => s + b.h + b.sp, 0), w: Math.max(0, ...bar.map(b => b.r.reduce((s, x) => s + x.w * (x.f === 'm' ? LEBIH : 1), 0))) };
}
export function susunTeks(o) {
  let k = 1, r = susun(o, 1); if (o.h) while ((r.h > o.h + .02 || r.w > o.w + .02) && k > .45) { k -= .03; r = susun(o, k); }
  return { ...r, k };
}
export const tinggi = o => susun(o, 1).h;

// ---------- Pecahkan carta & jadual kepada bentuk asas ----------
export function carta(o) {
  const { x, y, w, h, t } = o, out = [], n = o.n, maks = o.maks, lg = [], x0 = x + .34, x1 = x + w - .05;
  if (o.lalu) lg.push([o.lalu.n, t.mut, 'k']); lg.push([o.kini.n, t.red, 'k']); (o.garis || []).forEach(g => lg.push([g.n, g.c, g.d ? 'd' : 'g']));
  const lw = lg.map(([a]) => lebar(a, 10, 'n') + .5), tw = lw.reduce((a, b) => a + b, 0); let lx = x + Math.max(0, (w - tw) / 2);
  lg.forEach(([a, c, k], i) => { if (k === 'k') out.push({ k: 'rect', x: lx, y: y + .045, w: .2, h: .1, f: c }); else out.push({ k: 'line', x1: lx, y1: y + .095, x2: lx + .24, y2: y + .095, c, sw: 1.6, d: k === 'd' }); out.push({ k: 'txt', x: lx + .29, y: y, w: lw[i], s: 10, c: t.tx, p: [[{ t: a }]] }); lx += lw[i]; });
  const y0 = y + h - .24, yt = y + .32, Y = v => y0 - v / maks * (y0 - yt), bw = (x1 - x0) / n;
  for (let v = 0; v <= maks + 1e-9; v += o.unit) { out.push({ k: 'line', x1: x0, y1: Y(v), x2: x1, y2: Y(v), c: v ? t.bg2 : t.mut, sw: .75 }, { k: 'txt', x: x - .02, y: Y(v) - .09, w: .3, s: 10.5, c: t.tx2, al: 'r', p: [[{ t: v.toLocaleString('en-US') }]] }); }
  if (o.lalu) out.push({ k: 'poly', f: t.mut, a: .7, pts: [[x0 + bw / 2, y0], ...o.lalu.v.slice(0, n).map((v, i) => [x0 + bw * (i + .5), Y(v || 0)]), [x0 + bw * (Math.min(n, o.lalu.v.length) - .5), y0]] });
  o.kini.v.slice(0, n).forEach((v, i) => { if (v > 0) out.push({ k: 'rect', x: x0 + bw * i + bw * .13, y: Y(v), w: bw * .74, h: y0 - Y(v), f: i === o.me - 1 ? t.hi : t.red }); });
  (o.garis || []).forEach(g => { if (g.v) { const pt = g.v.slice(0, n).map((v, i) => [x0 + bw * (i + .5), Y(v)]); out.push({ k: 'path', pts: pt, c: g.c, sw: 1.3, d: g.d }); } else if (g.a <= maks) out.push({ k: 'line', x1: x0, y1: Y(g.a), x2: x1, y2: Y(g.a), c: g.c, sw: 1.6, d: g.d }); });
  const kini = o.kini.v[o.me - 1]; if (kini != null) out.push({ k: 'txt', x: x0 + bw * (o.me - .5) - .4, y: Y(kini) - .24, w: .8, s: 13, b: true, c: t.hi, al: 'c', p: [[{ t: String(kini) }]] });
  for (let i = 0; i < n; i += 7) out.push({ k: 'txt', x: x0 + bw * (i + .5) - .3, y: y0 + .04, w: .6, s: 10.5, c: t.tx2, al: 'c', p: [[{ t: String(i + 1) }]] });
  return out;
}
export function jadual(o) {
  const out = []; let y = o.y;
  o.baris.forEach(b => { let x = o.x; const W = o.lebar.reduce((a, c) => a + c, 0); if (b.f) out.push({ k: 'rect', x, y, w: W, h: o.rh, f: b.f }); else if (o.garis) out.push({ k: 'line', x1: x, y1: y + o.rh, x2: x + W, y2: y + o.rh, c: o.garis, sw: .75 });
    b.s.forEach((c, i) => { const w = b.penuh ? W : o.lebar[i]; if (c.f) out.push({ k: 'rect', x, y, w, h: o.rh, f: c.f }); out.push({ k: 'txt', x: x + (i ? .02 : o.ml || 0), y, w: w - (i ? .07 : o.ml || 0), h: o.rh, va: 'm', s: c.s || o.s, c: c.c, b: c.b, al: i ? 'r' : 'l', p: [[{ t: String(c.t) }]] }); x += w; }); y += o.rh; });
  return out;
}
// Carta bar mengikut klinik: menegak atau mendatar, satu atau dua siri. Nilai boleh berupa teks seperti "50+".
export const nilai = v => v == null ? 0 : typeof v === 'number' ? v : parseFloat(String(v).replace(/[,+\s]/g, '')) || 0;
const label = (v, dp) => v == null ? '–' : typeof v === 'string' ? v : v.toLocaleString('en-US', { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 });
export function bar(o) {
  const { x, y, w, h, t } = o, out = [], n = o.kat.length, S = o.siri, maks = Math.max(1, ...S.flatMap(s => s.v.map(nilai)));
  let y1 = y; if (S.length > 1) { let lx = x + w / 2 - S.reduce((a, s) => a + lebar(s.n, 11, 'n') + .5, 0) / 2; S.forEach(s => { out.push({ k: 'rect', x: lx, y: y + .05, w: .13, h: .13, f: s.c }, { k: 'txt', x: lx + .2, y: y + .01, w: 2.4, s: 11, c: t.tx, p: [[{ t: s.n }]] }); lx += lebar(s.n, 11, 'n') + .5; }); y1 += .28; }
  if (o.mendatar) { const lw = Math.max(...o.kat.map(k => lebar(k, 10.5, 'n'))) + .1, rh = (y + h - y1) / n, X = x + lw, bw = w - lw - .5; o.kat.forEach((k, i) => { const v = S[0].v[i]; out.push({ k: 'txt', x, y: y1 + rh * i, w: lw - .07, h: rh, va: 'm', s: 10.5, c: t.tx2, al: 'r', p: [[{ t: k }]] }, { k: 'rect', x: X, y: y1 + rh * i + rh * .14, w: Math.max(.012, nilai(v) / maks * bw), h: rh * .72, f: S[0].c }, { k: 'txt', x: X + nilai(v) / maks * bw + .06, y: y1 + rh * i, w: .6, h: rh, va: 'm', s: 11, b: true, c: t.tx, p: [[{ t: label(v, o.dp) }]] }); }); out.push({ k: 'line', x1: X, y1, x2: X, y2: y + h, c: t.mut, sw: .75 }); return out; }
  const y0 = y + h - .4, yt = y1 + .22, cw = w / n, g = cw * .74 / S.length; o.kat.forEach((k, i) => { S.forEach((s, j) => { const v = s.v[i], bh = nilai(v) / maks * (y0 - yt), X = x + cw * i + cw * .13 + g * j; if (bh > 0) out.push({ k: 'rect', x: X, y: y0 - bh, w: g * (S.length > 1 ? .96 : 1), h: bh, f: s.c }); out.push({ k: 'txt', x: X - .2, y: y0 - bh - .2, w: g + .4, s: S.length > 1 ? 10 : 11, b: true, c: t.tx, al: 'c', p: [[{ t: label(v, o.dp) }]] }); }); out.push({ k: 'txt', x: x + cw * i + .01, y: y0 + .04, w: cw - .02, h: .36, s: 10, c: t.tx2, al: 'c', p: [[{ t: k }]] }); });
  out.push({ k: 'line', x1: x, y1: y0, x2: x + w, y2: y0, c: t.mut, sw: .75 }); return out;
}
export const pecah = L => L.flatMap(o => o.k === 'bar' ? bar(o) : o.k === 'carta' ? carta(o) : o.k === 'jadual' ? jadual(o) : [o]);

// ---------- Kanvas ----------
export async function keKanvas(hal, K0, lebarPx, skala) { const K = document.createElement("canvas");
  const s = lebarPx / MW; K.width = Math.round(lebarPx); K.height = Math.round(MH * s); const c = K.getContext('2d');
  c.drawImage(await muatImej(await hal.latar(skala)), 0, 0, K.width, K.height); c.scale(s, s); c.lineJoin = 'round';
  for (const o of pecah(hal.L)) {
    c.globalAlpha = o.a ?? 1; c.setLineDash([]);
    if (o.k === 'rect') { c.beginPath(); o.r ? c.roundRect(o.x, o.y, o.w, o.h, o.r) : c.rect(o.x, o.y, o.w, o.h); if (o.f) { c.fillStyle = o.f; c.fill(); } if (o.gc) { c.strokeStyle = o.gc; c.lineWidth = 1.2 / 72; c.stroke(); } }
    else if (o.k === 'ell') { c.beginPath(); c.arc(o.x + o.w / 2, o.y + o.w / 2, o.w / 2, 0, 7); c.fillStyle = o.f; c.fill(); if (o.gc) { c.strokeStyle = o.gc; c.lineWidth = 1.2 / 72; c.stroke(); } }
    else if (o.k === 'poly') { c.beginPath(); o.pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.closePath(); c.fillStyle = o.f; c.fill(); if (o.gc) { c.strokeStyle = o.gc; c.lineWidth = 1.2 / 72; c.stroke(); } }
    else if (o.k === 'line' || o.k === 'path') { c.beginPath(); (o.pts || [[o.x1, o.y1], [o.x2, o.y2]]).forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.strokeStyle = o.c; c.lineWidth = o.sw / 72; if (o.d) c.setLineDash([.045, .04]); c.stroke(); }
    else if (o.k === 'img') { const im = await muatImej(o.u); c.drawImage(im, o.x, o.y, o.w, o.h); }
    else if (o.k === 'txt') { c.textBaseline = 'alphabetic'; tulis(o, (t, x, y, r) => { c.fillStyle = r.c; const q = r.s / 72; c.save(); c.translate(x, y); c.scale(q / 100, q / 100); c.font = `100px "${FON[r.f]}"`; c.fillText(t, 0, 0); c.restore(); }); }
  }
  K0.width = K.width; K0.height = K.height; K0.getContext("2d").drawImage(K, 0, 0); return K0;
}
function tulis(o, f) {
  const z = susunTeks(o); let y = o.y; if (o.h && o.va === 'm') y += (o.h - z.h) / 2; else if (o.h && o.va === 'b') y += o.h - z.h;
  for (const b of z.bar) { let x = o.x; if (o.al === 'c') x += (o.w - b.w) / 2; else if (o.al === 'r') x += o.w - b.w; const yb = y + b.h / 2 + b.s / 72 * .355; for (const r of b.r) { if (r.t.trim()) f(r.t, x, yb, r); x += r.w; } y += b.h + b.sp; }
}

// ---------- PDF ----------
const b64 = async u => { const a = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
let fonPDF;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export async function kePDF(hals, tajuk, maju) {
  const { jsPDF } = window.jspdf, D = new jsPDF({ unit: 'in', format: [MW, MH], compress: true });
  fonPDF ??= Promise.all([['Anton', 'm'], ['Carlito', 'n'], ['Carlito-Bold', 'b'], ['Carlito-Italic', 'i']].map(async ([n, k]) => [n + '.ttf', k, await b64(`fon/${n}.ttf`)]));
  for (const [n, k, d] of await fonPDF) { D.addFileToVFS(n, d); D.addFont(n, 'F' + k, 'normal'); }
  D.setProperties({ title: tajuk, creator: 'Buletin NCD Segamat' });
  for (let i = 0; i < hals.length; i++) {
    maju?.(i + 1, hals.length); const h = hals[i]; if (i) D.addPage([MW, MH]);
    const bg = await h.latar(); D.addImage(bg, 'JPEG', 0, 0, MW, MH, h.kunciLatar, 'FAST');
    const gaya = o => o.f && o.gc ? 'FD' : o.f ? 'F' : 'S', cat = o => { if (o.f) D.setFillColor(...hex(o.f)); if (o.gc) { D.setDrawColor(...hex(o.gc)); D.setLineWidth(1.2 / 72); } };
    for (const o of pecah(h.L)) {
      D.setGState(new D.GState({ opacity: o.a ?? 1 }));
      if (o.k === 'rect') { cat(o); o.r ? D.roundedRect(o.x, o.y, o.w, o.h, o.r, o.r, gaya(o)) : D.rect(o.x, o.y, o.w, o.h, gaya(o)); }
      else if (o.k === 'ell') { cat(o); D.circle(o.x + o.w / 2, o.y + o.w / 2, o.w / 2, gaya(o)); }
      else if (o.k === 'poly') { cat(o); D.lines(o.pts.slice(1).map((p, j) => [p[0] - o.pts[j][0], p[1] - o.pts[j][1]]), o.pts[0][0], o.pts[0][1], [1, 1], gaya(o), true); }
      else if (o.k === 'line' || o.k === 'path') { D.setDrawColor(...hex(o.c)); D.setLineWidth(o.sw / 72); D.setLineDashPattern(o.d ? [.045, .04] : [], 0); const q = o.pts || [[o.x1, o.y1], [o.x2, o.y2]]; D.lines(q.slice(1).map((p, j) => [p[0] - q[j][0], p[1] - q[j][1]]), q[0][0], q[0][1]); D.setLineDashPattern([], 0); }
      else if (o.k === 'img') D.addImage(await imejData(o.u), /png/.test(o.u.slice(0, 30)) || /\.png$/.test(o.u) ? 'PNG' : 'JPEG', o.x, o.y, o.w, o.h, 'i' + kunci(o.u), 'FAST');
      else if (o.k === 'txt') tulis(o, (t, x, y, r) => { D.setFont('F' + r.f, 'normal'); D.setFontSize(r.s); D.setTextColor(...hex(r.c)); D.text(t, x, y); });
    }
  }
  return D.output('blob');
}
const kun = new Map(); const kunci = u => { if (!kun.has(u)) kun.set(u, kun.size); return kun.get(u); };
const dataCache = new Map();
export async function imejData(u) { // kembalikan data URL
  if (u.startsWith('data:')) return u; if (GANTI[u]) return GANTI[u]; if (!dataCache.has(u)) dataCache.set(u, (async () => { const b = await (await fetch(u)).blob(); return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); })()); return dataCache.get(u);
}
