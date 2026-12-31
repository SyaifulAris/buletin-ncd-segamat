// Eksport PowerPoint: teks, carta, jadual dan peta kekal boleh disunting.
import { MW, MH, latar } from './tema.js';
import { susunTeks, imejData, nilai } from './lukis.js';
const h = c => c.slice(1);
export async function kePPTX(hals, t, tajuk, maju) {
  const P = new window.PptxGenJS(); P.defineLayout({ name: 'A4', width: MW, height: MH }); P.layout = 'A4'; P.title = tajuk; P.author = 'Unit NCD, PKD Segamat'; P.company = 'PKD Segamat';
  P.theme = { headFontFace: 'Impact', bodyFontFace: 'Calibri' };
  const contoh = hals.find(x => x.induk), objek = [];
  if (contoh) for (const o of contoh.L.filter(o => o.induk)) if (o.k === 'txt' && !o.noHal) objek.push({ text: { text: o.p.map(r => r.map(z => z.t).join('')).join('\n'), options: { ...kotak(o), fontSize: o.s, bold: !!o.b, color: h(o.p[0][0].b ? o.p[0][0].c : o.c), fontFace: 'Calibri', objectName: o.nama || 'Kepala' } } });
  P.defineSlideMaster({ title: 'KANDUNGAN', background: contoh ? { data: await latar(t, null, null) } : { color: h(t.bg) }, objects: [...objek, { placeholder: { options: { name: 'title', type: 'title', x: .55, y: 1.12, w: MW - 1.1, h: .75, fontFace: 'Impact', fontSize: 33, color: h(t.tx), align: 'left', valign: 'middle', margin: 0 }, text: '' } }], slideNumber: { x: MW - 1.55, y: MH - .5, w: 1, h: .25, align: 'right', fontSize: 10, bold: true, color: h(t.tx), fontFace: 'Calibri', margin: 0 } });
  P.defineSlideMaster({ title: 'KOSONG', background: { color: h(t.bg) } });
  for (let i = 0; i < hals.length; i++) {
    maju?.(i + 1, hals.length); const H = hals[i], s = P.addSlide({ masterName: H.induk ? 'KANDUNGAN' : 'KOSONG' }); if (H.seni || !H.induk) s.background = { data: await H.latar() };
    if (H.nota) s.addNotes(H.nota);
    for (const o of H.L) {
      if (o.induk) continue; const nm = o.nama ? { objectName: o.nama } : {}, isiF = o.f ? { fill: { color: h(o.f), transparency: Math.round((1 - (o.a ?? 1)) * 100) } } : {}, tepi = o.gc ? { line: { color: h(o.gc), width: 1.2 } } : {};
      if (o.k === 'txt') { if (o.tajuk && H.induk) s.addText(run(o), { placeholder: 'title', x: o.x, y: o.y, w: o.w, h: o.h || 1.35, fontFace: 'Impact', margin: 0, lineSpacingMultiple: o.ls || 1, valign: { m: 'middle', b: 'bottom' }[o.va] || 'top', align: 'left' }); else s.addText(run(o), { ...kotak(o), isTextBox: true, ...nm }); }
      else if (o.k === 'rect') s.addShape(o.r ? 'roundRect' : 'rect', { x: o.x, y: o.y, w: o.w, h: o.h, ...isiF, ...tepi, ...(o.r ? { rectRadius: o.r } : {}), ...nm });
      else if (o.k === 'ell') s.addShape('ellipse', { x: o.x, y: o.y, w: o.w, h: o.w, ...isiF, ...tepi, ...nm });
      else if (o.k === 'poly') { const X = o.pts.map(p => p[0]), Y = o.pts.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y); s.addShape('custGeom', { x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y, ...isiF, ...tepi, ...nm, points: [...o.pts.map((p, j) => ({ x: p[0] - x, y: p[1] - y, ...(j ? {} : { moveTo: true }) })), { close: true }] }); }
      else if (o.k === 'line') s.addShape('line', { x: Math.min(o.x1, o.x2), y: Math.min(o.y1, o.y2), w: Math.abs(o.x2 - o.x1), h: Math.abs(o.y2 - o.y1), line: { color: h(o.c), width: o.sw, ...(o.d ? { dashType: 'sysDash' } : {}) }, ...nm });
      else if (o.k === 'img') s.addImage({ data: await imejData(o.u), x: o.x, y: o.y, w: o.w, h: o.h, altText: o.alt || '', ...nm });
      else if (o.k === 'bar') barPPT(P, s, o);
      else if (o.k === 'jadual') jadualPPT(s, o);
    }
  }
  return P.write({ outputType: 'blob' });
}
function run(o) { // guna saiz selepas penyesuaian muat
  const k = susunTeks(o).k, out = []; o.p.forEach((pr, i) => { const R = pr.length ? pr : [{ t: '' }]; R.forEach((r, j) => { const m = r.m ?? o.m; out.push({ text: r.t, options: { fontSize: Math.round((r.s || o.s) * k * 2) / 2, color: h(r.c || o.c), bold: !m && !!(r.b ?? o.b), italic: !!r.i, fontFace: m ? 'Impact' : 'Calibri', ...(j === R.length - 1 && i < o.p.length - 1 ? { breakLine: true } : {}), ...(o.sp ? { paraSpaceAfter: o.sp } : {}) } }); }); }); return out;
}
const kotak = o => ({ x: o.x, y: o.y, w: o.w, h: o.h || Math.max(.22, susunTeks(o).h + .04), margin: 0, align: { c: 'center', r: 'right' }[o.al] || 'left', valign: { m: 'middle', b: 'bottom' }[o.va] || 'top', lineSpacingMultiple: o.ls || 1 });
function barPPT(P, s, o) {
  const t = o.t, L = q => q.v.map(v => typeof v === 'string' && /\+$/.test(v)), min = [...new Set(o.siri.flatMap(q => q.v.filter(v => typeof v === 'string' && /\+$/.test(v)).map(nilai)))], banyak = min.length > 1, kat = banyak ? o.kat.map((k, i) => o.siri.some(q => L(q)[i]) ? k + ' (+)' : k) : o.kat, fmt = (min.length === 1 ? `[=${min[0]}]"${min[0]}+";` : '') + '#,##0' + (o.dp ? '.' + '0'.repeat(o.dp) : '');
  s.addChart(P.charts.BAR, o.siri.map(q => ({ name: q.n, labels: kat, values: q.v.map(v => v == null ? 0 : nilai(v)) })), { x: o.x - .08, y: o.y, w: o.w + .16, h: o.h, barDir: o.mendatar ? 'bar' : 'col', barGrouping: 'clustered', barGapWidthPct: 35, chartColors: o.siri.map(q => h(q.c)), objectName: 'Carta: ' + o.nama, altText: o.nama,
    showLegend: o.siri.length > 1, legendPos: 't', legendFontSize: 11, legendColor: h(t.tx), legendFontFace: 'Calibri', showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: fmt, dataLabelColor: h(t.tx), dataLabelFontSize: o.siri.length > 1 ? 10 : 11, dataLabelFontBold: true, dataLabelFontFace: 'Calibri',
    catAxisLabelColor: h(t.tx2), catAxisLabelFontSize: 10, catAxisLabelFontFace: 'Calibri', valAxisHidden: true, valAxisMinVal: 0, valAxisLineShow: false, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, ...(o.mendatar ? { catAxisOrientation: 'maxMin' } : {}) });
}
function jadualPPT(s, o) {
  s.addTable(o.baris.map(b => b.s.map((c, i) => ({ text: String(c.t), options: { fontSize: c.s || o.s, fontFace: 'Calibri', color: h(c.c), bold: !!c.b, align: i ? 'right' : 'left', valign: 'middle', margin: [0, i ? .05 : 0, 0, i ? .02 : o.ml || 0], ...(c.f || b.f ? { fill: { color: h(c.f || b.f) } } : {}), ...(b.penuh ? { colspan: o.lebar.length } : {}), border: [{ type: 'none' }, { type: 'none' }, o.garis ? { type: 'solid', pt: .5, color: h(o.garis) } : { type: 'none' }, { type: 'none' }] } }))), { x: o.x, y: o.y, w: o.lebar.reduce((a, b) => a + b, 0), colW: o.lebar, rowH: o.rh, objectName: o.nama });
}
