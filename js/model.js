// Penunjuk NCD, data contoh dan semakan. Semua data adalah kiraan mengikut klinik, tiada maklumat pesakit.
export const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
export const BLN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];
export const KLINIK = 'Segamat | kk segamat\nBandar IOI | ioi\nLabis\nBuloh Kasap | buluh kasap\nBatu Anam\nJementah\nPemanis\nAir Panas\nBekok\nChaah | cha\'ah, chaah\nPalong Timur | palong';
// kod: [nama penuh, kumpulan]
export const IND = {
  dmA: ['Diabetes: kes aktif', 'dm'], dmH: ['Diabetes: HbA1c melebihi 10%', 'dm'], dmN: ['Diabetes: kes baru', 'dm'], dmV: ['Diabetes: kedatangan', 'dm'],
  htA: ['Hipertensi: kes aktif', 'ht'], htN: ['Hipertensi: kes baru', 'ht'], htV: ['Hipertensi: kedatangan', 'ht'],
  liA: ['Dislipidemia: kes aktif', 'li'], liN: ['Dislipidemia: kes baru', 'li'],
  obA: ['Obesiti: BMI 27.5 ke atas', 'ob'],
  usU: ['Kolorektal: ujian', 'us'], usP: ['Kolorektal: positif', 'us'], usR: ['Kolorektal: dirujuk', 'us'], usK: ['Kolorektal: kanser dikesan', 'us'],
  miS: ['Minda sihat: saringan', 'mi'], miA: ['Minda sihat: alarm kes', 'mi'], miI: ['Minda sihat: intervensi', 'mi'],
  skN: ['Saringan kesihatan: individu disaring', 'sk'], skP: ['Saringan kesihatan: pencapaian (%)', 'sk'],
};
export const f0 = n => n == null ? '–' : Math.round(n).toLocaleString('en-US');
export const nom = v => v == null || v === '' ? null : typeof v === 'number' ? v : /^[\d,.\s]+\+?$/.test(v) ? parseFloat(String(v).replace(/[,\s+]/g, '')) : null;
export const senaraiKlinik = tet => tet.klinik.split('\n').map(l => l.split('|')).filter(a => a[0].trim()).map(([n, a = '']) => ({ n: n.trim(), a: [n, ...a.split(',')].map(padat).filter(Boolean) }));
export function padat(s) { return String(s ?? '').toLowerCase().replace(/klinik kesihatan|klinik desa|klinik|\bkk\b/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(); }
const mentah = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export function cariKlinik(s, K) { const p = padat(s), m = mentah(s); if (!p && !m) return -1; let b = -1, l = 0; K.forEach((k, i) => k.a.forEach(a => { if ((p === a || (` ${p} `).includes(` ${a} `) || (` ${m} `).includes(` ${a} `)) && a.length > l) { b = i; l = a.length; } })); 
  // "KK Bandar IOI, Segamat": nama klinik lain diutamakan daripada nama daerah
  if (b >= 0 && padat(K[b].n) === 'segamat') { const c = K.findIndex((k, i) => i !== b && k.a.some(a => (` ${p} `).includes(` ${a} `))); if (c >= 0) return c; } return b; }
export const ada = (M, k) => !!M.d[k] && (M.d[k].j != null || M.d[k].v?.some(v => nom(v) != null));
export const kira = (M, k) => (M.d[k]?.v || []).reduce((s, v) => s + (nom(v) || 0), 0);
export const jum = (M, k) => M.d[k]?.j ?? (M.d[k] ? kira(M, k) : null);
export const jumT = (M, k) => f0(jum(M, k)) + (M.d[k]?.j == null && M.d[k]?.v?.some(v => /\+$/.test(String(v))) ? '+' : '');
export const tempoh = M => M.bulan === 1 ? `Jan ${M.tahun}` : `Jan–${BLN[M.bulan - 1]} ${M.tahun}`;
export const hariTempoh = M => Math.round((new Date(M.tahun, M.bulan, 1) - new Date(M.tahun, 0, 1)) / 864e5);
export const setiapHari = (M, k) => { const n = jum(M, k) / hariTempoh(M); return n >= 1.5 ? String(Math.round(n)) : n >= .95 ? '1' : null; };
const c = (v, j = null) => ({ v, j });
export const CONTOH = () => ({ contoh: true, tahun: 2026, bulan: 11, dijana: 0, d: {
  dmA: c([1810, 1802, 1808, 655, 569, 733, 406, 309, 365, 1108, 193], 9767), dmH: c([157, 136, 226, 68, 62, 70, 63, 78, 57, 131, 134]), dmV: c([5132, 5241, 7156, 4723, 1974, 2935, 2206, 1311, 1378, 3918, 913], 36993), dmN: c(['51+', '52+', '59+', 44, 13, 51, 40, '50+', 23, '50+', 21], 709),
  htA: c([1365, 2061, 2045, 848, 550, 634, 558, 363, 400, 665, 360], 9835), htV: c([3166, 3725, 4960, 2530, 1177, 1799, 2824, 1249, 1215, 2008, 1874], 26581), htN: c(['54+', '49+', '74+', '50+', 17, 55, 42, '51+', 40, 42, 9], 974),
  liA: c([103, 251, 12, 46, 51, 11, 25, 26, 99, 19, 32], 594), liN: c([22, 115, 4, 21, 5, 11, 15, 6, 18, 12, 1], 230),
  usU: c([57, 351, 44, 36, 10, 15, 0, 16, 0, 34, 0]), usP: c([14, 64, 3, 5, 1, 1, 0, 3, 0, 7, 0]), usR: c([14, 64, 3, 5, 1, 1, 0, 3, 0, 7, 0]), usK: c([0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1]),
  miS: c([465, 410, 338, 396, 268, 139, 568, 333, 332, 351, 364]), miA: c([93, 52, 42, 21, 16, 21, 17, 10, 6, 20, 19]), miI: c([26, 17, 16, 21, 5, 1, 10, 2, 2, 12, 19]),
  skP: c([130.07, 114.19, 115.48, 88.69, 91.01, 57.14, 128.78, 73.57, 71.83, 107.92, 70.26]), skN: c([], 19538) } });
export function semakan(M, K) {
  const o = [], n = k => IND[k][0], S = (tahap, teks) => o.push({ tahap, teks }); 
  for (const k in M.d) { const d = M.d[k]; if (d.v?.some(v => /\+$/.test(String(v)))) S('awas', `${n(k)}: ${d.v.map((v, i) => /\+$/.test(String(v)) ? K[i]?.n : 0).filter(Boolean).join(', ')} belum lengkap: ada bulan yang kosong dalam line listing (contoh 51+). Isi bulan itu atau jumlah sebenar.`); else if (d.j != null && d.v?.length && kira(M, k) !== d.j) S('awas', `${n(k)}: jumlah rasmi ${f0(d.j)} tetapi angka klinik berjumlah ${f0(kira(M, k))}.`); }
  const banding = (a, b, t) => { if (M.d[a]?.v && M.d[b]?.v) M.d[a].v.forEach((v, i) => { if (nom(v) != null && nom(M.d[b].v[i]) != null && nom(v) > nom(M.d[b].v[i])) S('awas', `${K[i]?.n}: ${t}`); }); };
  banding('dmH', 'dmA', 'bilangan HbA1c melebihi 10% lebih besar daripada kes aktif diabetes.'); banding('usP', 'usU', 'ujian kolorektal positif lebih banyak daripada ujian.'); banding('usK', 'usU', 'kanser dikesan lebih banyak daripada ujian direkod.'); banding('miA', 'miS', 'alarm kes lebih banyak daripada saringan.'); banding('miI', 'miA', 'intervensi lebih banyak daripada alarm kes.');
  if (M.d.dmH?.v && M.d.dmA?.v) M.d.dmH.v.forEach((v, i) => { const a = nom(M.d.dmA.v[i]); if (a > 30 && nom(v) / a > .4) S('awas', `${K[i]?.n}: ${Math.round(nom(v) / a * 100)}% pesakit diabetes HbA1c melebihi 10% (${v} daripada ${a}). Sahkan angka ini.`); });
  return [...o, ...(M.semak || [])];
}
