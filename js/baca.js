// Pembaca line listing. Berjalan dalam peranti: hanya kiraan mengikut klinik yang keluar daripada fail ini.
import { IND, cariKlinik, nom } from './model.js';
const kecil = s => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
// medan: [nama, corak tajuk lajur, corak dikecualikan]
export const MEDAN = {
  klinik: ['Klinik', /klinik|fasiliti|facility|\bkk\b|tempat (rawatan|saring)|premis/, /tarikh|status|no\.?\s|temujanji|rujuk/],
  id: ['No. KP / no. pesakit', /\b(no|nombor)\b.*(kp|k\/p|ic\b|pengenalan|mykad|daftar|rekod|rn\b|mrn)|^(ic|mykad|mrn|rn|kp|nric)\b|pengenalan/, /tarikh|tel/],
  diag: ['Penyakit / diagnosis', /diagnos|penyakit|komorbid|co-?morbid/, /tarikh|tahun|umur/],
  dm: ['Lajur diabetes (Ya/Tidak)', /^(dm|t2dm|diabetes( mellitus)?|kencing manis)( ?\(.*\))?$/],
  ht: ['Lajur hipertensi (Ya/Tidak)', /^(hpt|ht|htn|hipertensi|hypertension|darah tinggi)( ?\(.*\))?$/],
  li: ['Lajur dislipidemia (Ya/Tidak)', /^(dlp|dislipid\w*|dyslipid\w*|hiperlipid\w*|kolesterol tinggi)( ?\(.*\))?$/],
  daftar: ['Tarikh daftar / diagnosis', /(tarikh|tkh|date).*(daftar|diagnos|regist|kes baru|mula)/],
  tarikh: ['Tarikh lawatan / saringan', /^(tarikh|tkh|date)$|(tarikh|tkh|date).*(lawat|hadir|datang|rawat|terakhir|saring|ujian|test|visit|program)/, /lahir|birth|akan datang|seterusnya|temujanji|hba|rujuk|lapor/],
  status: ['Status pesakit', /^status$|status.*(pesakit|kes|rawatan|aktif)/],
  hba: ['Bacaan HbA1c', /hb ?a1c|\ba1c\b/, /tarikh|date|tkh/],
  bil: ['Bilangan kedatangan', /(bil|jumlah|kekerapan|no\. of).*(datang|lawat|hadir|visit)/],
  bmi: ['BMI', /\bbmi\b|\bijt\b|jisim tubuh/, /kategori|status/],
  hasil: ['Keputusan ujian', /keputusan|result|\bifobt\b|\bfit\b|hasil ujian/, /tarikh|date|kolonoskopi|colonoscopy/],
  rujuk: ['Dirujuk ke hospital', /rujuk|refer/, /tarikh|date|sebab/],
  kanser: ['Kanser dikesan', /kanser|cancer|histopat|\bhpe\b|malignan/, /tarikh|saringan|jenis saringan/],
  alarm: ['Alarm kes / berisiko', /alarm|berisiko|risiko|tahap|kategori skor/, /tarikh|faktor/],
  interv: ['Intervensi', /interven|tindakan/, /tarikh/],
};
export const JENIS = { dm: 'Diabetes', ht: 'Hipertensi', li: 'Dislipidemia', campur: 'NCD campuran (DM, HPT, lipid)', us: 'Saringan kolorektal', mi: 'Saringan minda sihat', sk: 'Saringan kesihatan (ISK)', ringkas: 'Jadual angka mengikut klinik', bdm: 'Kes baru bulanan: diabetes', bht: 'Kes baru bulanan: hipertensi', bli: 'Kes baru bulanan: dislipidemia', aktiviti: 'Senarai aktiviti', abai: 'Abaikan helaian ini' };
const PERLU = { dm: ['klinik', 'id', 'status', 'daftar', 'hba', 'bil', 'tarikh', 'bmi'], ht: ['klinik', 'id', 'status', 'daftar', 'bil', 'tarikh', 'bmi'], li: ['klinik', 'id', 'status', 'daftar', 'bmi'], campur: ['klinik', 'id', 'diag', 'dm', 'ht', 'li', 'status', 'daftar', 'hba', 'bil', 'tarikh', 'bmi'], us: ['klinik', 'id', 'tarikh', 'hasil', 'rujuk', 'kanser'], mi: ['klinik', 'id', 'tarikh', 'alarm', 'interv'], sk: ['klinik', 'id', 'tarikh', 'bmi'] };
export const medanJenis = j => PERLU[j] || [];
const padan = (h, k) => { const [, a, b] = MEDAN[k]; return a.test(h) && !(b && b.test(h)); };
const kodInd = h => { const s = kecil(h).replace(/[^a-z0-9%]+/g, ' ').trim(); return Object.keys(IND).find(k => kecil(IND[k][0]).replace(/[^a-z0-9%]+/g, ' ').trim() === s || k.toLowerCase() === s); };
export function tarikh(v) {
  if (v instanceof Date) return isNaN(v) ? null : new Date(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate());
  if (typeof v === 'number' && v > 20000 && v < 80000) { const d = new Date(Math.round((v - 25569) * 864e5)); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
  const s = String(v ?? '').trim(); let m = s.match(/^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{2,4})/); if (m && +m[2] <= 12) return new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], m[2] - 1, +m[1]);
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return new Date(+m[1], m[2] - 1, +m[3]); return null;
}
export function bacaCSV(teks) { const b = teks.slice(0, 3000), p = (b.match(/;/g) || []).length > (b.match(/,/g) || []).length ? ';' : ',', O = [[]]; let s = '', q = false; for (let i = 0; i < teks.length; i++) { const c = teks[i]; if (q) { if (c === '"') { if (teks[i + 1] === '"') { s += '"'; i++; } else q = false; } else s += c; } else if (c === '"') q = true; else if (c === p) { O.at(-1).push(s); s = ''; } else if (c === '\n') { O.at(-1).push(s.replace(/\r$/, '')); s = ''; O.push([]); } else s += c; } if (s) O.at(-1).push(s); return O; }
// Kenal pasti satu helaian: baris tajuk, jenis dan padanan lajur
const BL = [/^jan/, /^feb/, /^ma[cr]/, /^apr/, /^(mei|may)/, /^jun/, /^jul/, /^(ogo|aug)/, /^sep/, /^(okt|oct)/, /^nov/, /^(dis|dec)/], bulanKe = h => BL.findIndex(r => r.test(kecil(h)) && kecil(h).length < 11);
export const tetap = j => /^(ringkas|abai|bdm|bht|bli|aktiviti)$/.test(j);
export function kenal(fail, helai, data) {
  for (let i = 0; i < Math.min(30, data.length); i++) { const h = (data[i] || []).map(x => kecil(x)), g = h.map(bulanKe), H = (data[i] || []).map(x => String(x ?? '').trim()), as = { fail, helai, hb: i, H, data, bil: data.slice(i + 1).filter(b => b?.some(z => z != null && z !== '')).length };
    if (g.filter(x => x >= 0).length >= 6 && h.some(x => /klinik/.test(x))) { const n = kecil(helai + ' ' + fail); return { ...as, kol: { klinik: h.findIndex(x => /klinik/.test(x)), sebenar: h.findIndex(x => /jumlah sebenar/.test(x)) }, bulan: g, jenis: /hipertensi|hpt|htn/.test(kecil(helai)) ? 'bht' : /lipid|kolesterol/.test(kecil(helai)) ? 'bli' : /diabet|\bdm\b/.test(kecil(helai)) ? 'bdm' : /hipertensi|hpt/.test(n) ? 'bht' : /lipid/.test(n) ? 'bli' : 'bdm' }; }
    const p = h.findIndex(x => /^(nama )?program|^tajuk/.test(x)), c = h.findIndex(x => /cerita|laporan|ringkasan aktiviti/.test(x)); if (p >= 0 && c >= 0) return { ...as, kol: { program: p, cerita: c, tkh: h.findIndex(x => /tarikh/.test(x)), edisi: h.findIndex(x => /edisi|bulan buletin/.test(x)) }, jenis: 'aktiviti' }; }
  let hb = -1, sk = 0, kol = {}, ind = null;
  data.slice(0, 30).forEach((b, i) => { const h = (b || []).map(kecil), I = h.map(kodInd); const ni = I.filter(Boolean).length; if (ni && h.some(x => /klinik/.test(x)) && ni * 5 > sk) { sk = ni * 5; hb = i; ind = I; kol = { klinik: h.findIndex(x => /klinik/.test(x)) }; return; }
    const k = {}; h.forEach((x, c) => { if (!x || x.length > 70) return; for (const m in MEDAN) if (k[m] == null && padan(x, m)) { k[m] = c; break; } }); const n = Object.keys(k).length + (k.klinik != null ? 1 : 0); if (n > sk && n >= 2) { sk = n; hb = i; kol = k; ind = null; } });
  if (hb < 0) return null; const nama = kecil(fail + ' ' + helai), H = data[hb].map(x => String(x ?? '').replace(/\s+/g, ' ').trim());
  let jenis = ind ? 'ringkas' : /minda|mental|dass|phq|mhpss/.test(nama) || kol.alarm != null && kol.interv != null ? 'mi' : /kolorektal|colorectal|ifobt|\bcrc\b|usus/.test(nama) || kol.hasil != null && (kol.kanser != null || kol.rujuk != null) ? 'us' : kol.diag != null || [kol.dm, kol.ht, kol.li].filter(x => x != null).length > 1 ? 'campur' : /\bisk\b|saringan kesihatan|nhsi/.test(nama) ? 'sk' : /diabet|\bt?2?dm\b|kencing manis/.test(nama) || kol.hba != null ? 'dm' : /hipertensi|hypertens|\bhpt\b|\bhtn?\b|darah tinggi/.test(nama) ? 'ht' : /lipid|kolesterol|\bdlp\b/.test(nama) ? 'li' : 'abai';
  return { fail, helai, hb, H, kol, ind, jenis, data, bil: data.length - hb - 1 };
}
const tolak = /^(-|–|0|n|no|tidak|tiada|bukan|belum|tdk|x|na|n\/a|nil|negatif|neg|normal|false)$|^(tidak|tiada|bukan|belum|negati|normal)/;
const ya = v => { const s = kecil(v); return !!s && !tolak.test(s); };
const tamat = /\bmati\b|meninggal|kematian|pindah|disc(aj|harge)|tidak aktif|tak aktif|inactive|cicir|default|ltfu|lost|tutup|transfer/;
const DIAG = { dm: /diabet|\bt?[12]?dm\b|kencing manis/, ht: /hipertens|hypertens|\bhpt\b|\bhtn?\b|darah tinggi/, li: /lipid|\bdlp\b|kolesterol|cholesterol/ };
// S: senarai helaian; kembalikan { d, semak, terkini }
export function jana(S, K, tahun, bulan, sasaran = []) {
  const d = {}, bulanan = {}, semak = [], tiadaK = new Map(), n = K.length, akhir = new Date(tahun, bulan, 0, 23, 59), awal = new Date(tahun, 0, 1), dalam = t => t && t >= awal && t <= akhir;
  const set = {}; const tambah = (k, i, kunci) => { (set[k] ??= Array.from({ length: n }, () => new Set()))[i].add(kunci); }, plus = (k, i, x) => { (d[k] ??= { v: Array(n).fill(0), j: null }).v[i] += x; }, wujud = k => { set[k] ??= Array.from({ length: n }, () => new Set()); };
  let aktiviti = null;
  S.forEach((h, si) => { if (h.jenis === 'abai') return; const { kol: c, data, hb } = h, G = (b, k) => c[k] == null || c[k] < 0 ? undefined : b[c[k]];
    if (h.jenis === 'aktiviti') { aktiviti ??= []; for (const b of data.slice(hb + 1)) { const p = String(b?.[c.program] ?? '').trim(); if (!p) continue; const t = tarikh(b[c.tkh]), e = c.edisi >= 0 && b[c.edisi] != null && b[c.edisi] !== '' ? (nom(b[c.edisi]) || BL.findIndex(r => r.test(kecil(b[c.edisi]))) + 1) : t ? t.getMonth() + 1 : 0; if (e !== bulan || (t && Math.abs(t.getFullYear() - tahun) > 1)) continue; aktiviti.push({ tajuk: p, tarikh: t ? `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}` : '', teks: String(b[c.cerita] ?? '').replace(/\r/g, '').trim(), foto: [] }); } return; }
    if (/^b(dm|ht|li)$/.test(h.jenis)) { const k = h.jenis.slice(1) + 'N', v = Array(n).fill(null); let j = null; for (const b of data.slice(hb + 1)) { const s = b?.[c.klinik]; if (s == null || s === '') continue; if (/jumlah|total/i.test(s)) { if (/rasmi/i.test(s) && c.sebenar >= 0) j = nom(b[c.sebenar]); continue; } const i = cariKlinik(s, K); if (i < 0) { tiadaK.set(String(s), (tiadaK.get(String(s)) || 0) + 1); continue; } const sb = c.sebenar >= 0 ? nom(b[c.sebenar]) : null; if (sb != null) { v[i] = sb; continue; } let t = 0, kos = 0, isi = 0; h.bulan.forEach((m, q) => { if (m < 0 || m >= bulan) return; const x = nom(b[q]); if (x == null) kos++; else { t += x; isi++; } }); if (isi) v[i] = kos ? t + '+' : t; } if (v.some(x => x != null)) bulanan[k] = { v, j }; return; }
    if (h.jenis === 'ringkas') { for (const b of data.slice(hb + 1)) { const s = b?.[c.klinik]; if (s == null || s === '' || /^campuran/i.test(s)) continue; const jumlah = /^\s*(jumlah|total)/i.test(s), i = cariKlinik(s, K); if (!jumlah && i < 0) { tiadaK.set(String(s), (tiadaK.get(String(s)) || 0) + 1); continue; } h.ind.forEach((k, q) => { if (!k) return; const v = typeof b[q] === 'string' ? b[q].trim() : b[q]; if (v == null || v === '' || nom(v) == null) return; d[k] ??= { v: Array(n).fill(null), j: null }; if (jumlah) d[k].j = nom(v); else d[k].v[i] = /\+$/.test(String(v)) ? String(v) : nom(v); }); } return; }
    if (c.klinik == null || c.klinik < 0) { const i = cariKlinik(h.helai, K) >= 0 ? cariKlinik(h.helai, K) : cariKlinik(h.fail, K); if (i < 0) { semak.push({ tahap: 'awas', teks: `${h.fail} (${h.helai}): lajur klinik tidak dijumpai, helaian ini tidak dikira.` }); return; } h.tetap = i; } else h.tetap = null;
    const P = h.jenis === 'campur' ? ['dm', 'ht', 'li'] : [h.jenis], hbTerkini = new Map(); let luar = 0, tanpaT = 0, kosong = 0;
    for (const x of P) if (/^(dm|ht|li)$/.test(x)) { if (h.jenis !== 'campur' || c.diag != null || c[x] != null) { wujud(x + 'A'); if (c.daftar != null) wujud(x + 'N'); if (x === 'dm' && c.hba != null) wujud('dmH'); } }
    if (h.jenis === 'us') { wujud('usU'); if (c.hasil != null) wujud('usP'); if (c.rujuk != null) wujud('usR'); if (c.kanser != null) wujud('usK'); } if (h.jenis === 'mi') { wujud('miS'); if (c.alarm != null) wujud('miA'); if (c.interv != null) wujud('miI'); } if (h.jenis === 'sk') wujud('skN'); if (c.bmi != null) wujud('obA');
    data.slice(hb + 1).forEach((b, r) => { if (!b || b.filter(z => z != null && z !== '').length < 2) return; const kk = h.tetap ?? cariKlinik(G(b, 'klinik'), K); if (kk < 0) { const s = String(G(b, 'klinik') ?? '').trim(); if (!s) kosong++; else tiadaK.set(s, (tiadaK.get(s) || 0) + 1); return; }
      const idp = String(G(b, 'id') ?? '').replace(/[^0-9a-z]/gi, '').toLowerCase(), kunci = idp || `${si}:${r}`, unik = `${si}:${r}`, tk = tarikh(G(b, 'tarikh')), td = tarikh(G(b, 'daftar')), adaT = c.tarikh != null;
      if (/^(us|mi|sk)$/.test(h.jenis)) { if (adaT) { if (!tk) tanpaT++; else if (!dalam(tk)) { luar++; return; } } 
        if (h.jenis === 'us') { tambah('usU', kk, unik); const hs = kecil(G(b, 'hasil')); if (/pos|\+|reaktif|abnormal/.test(hs) && !/neg|non|tidak/.test(hs)) tambah('usP', kk, unik); if (ya(G(b, 'rujuk'))) tambah('usR', kk, unik); if (ya(G(b, 'kanser')) && !/menunggu|pending|benign/.test(kecil(G(b, 'kanser')))) tambah('usK', kk, unik); }
        else if (h.jenis === 'mi') { tambah('miS', kk, unik); const a = kecil(G(b, 'alarm')); if (ya(a) && !/rendah|ringan|minimal|low|mild/.test(a)) tambah('miA', kk, unik); if (ya(G(b, 'interv'))) tambah('miI', kk, unik); }
        else tambah('skN', kk, kunci); }
      else for (const x of P) { if (h.jenis === 'campur' && !(ya(G(b, x)) || DIAG[x].test(kecil(G(b, 'diag'))))) continue; const aktif = !tamat.test(kecil(G(b, 'status')));
        if (td && td > akhir) continue; if (aktif) tambah(x + 'A', kk, kunci); if (dalam(td)) tambah(x + 'N', kk, kunci);
        if (x === 'dm' && aktif && c.hba != null) { const a = parseFloat(String(G(b, 'hba') ?? '').replace(',', '.')); if (a > 2 && a < 25) { const l = hbTerkini.get(kunci), w = +(tk || td || 0); if (!l || w >= l.w) hbTerkini.set(kunci, { w, a, kk }); } }
        if (x !== 'li') { const bl = nom(G(b, 'bil')); if (c.bil != null) { if (bl) plus(x + 'V', kk, bl); } else if (adaT && dalam(tk)) plus(x + 'V', kk, 1); } }
      const bm = parseFloat(String(G(b, 'bmi') ?? '').replace(',', '.')); if (bm >= 27.5 && bm < 90) tambah('obA', kk, kunci); });
    for (const [q, z] of hbTerkini) if (z.a > 10) tambah('dmH', z.kk, q);
    if (luar) semak.push({ tahap: 'info', teks: `${h.helai}: ${luar} baris di luar tempoh tidak dikira.` }); if (tanpaT) semak.push({ tahap: 'awas', teks: `${h.helai}: ${tanpaT} baris tanpa tarikh yang sah masih dikira.` }); if (kosong) semak.push({ tahap: 'awas', teks: `${h.helai}: ${kosong} baris tanpa nama klinik tidak dikira.` });
    if (/^(dm|ht|li|campur)$/.test(h.jenis) && c.id == null) semak.push({ tahap: 'info', teks: `${h.helai}: tiada lajur No. KP atau no. pesakit, jadi pesakit berulang tidak dapat dibuang.` });
    if (/^(dm|ht|li|campur)$/.test(h.jenis) && c.status == null) semak.push({ tahap: 'info', teks: `${h.helai}: tiada lajur status, jadi semua pesakit dikira aktif.` });
  });
  for (const k in set) d[k] = { v: set[k].map(s => s.size), j: null };
  for (const k in bulanan) d[k] = { v: bulanan[k].v, j: bulanan[k].j ?? d[k]?.j ?? null };
  if (d.skN && sasaran.some(Boolean)) d.skP = { v: d.skN.v.map((v, i) => sasaran[i] ? Math.round(v / sasaran[i] * 1e4) / 100 : null), j: null };
  if (tiadaK.size) semak.push({ tahap: 'awas', teks: `Klinik tidak dikenali: ${[...tiadaK].slice(0, 8).map(([a, b]) => `${a} (${b} baris)`).join(', ')}${tiadaK.size > 8 ? ' dan lain-lain' : ''}. Tambah ejaan ini dalam Tetapan > Senarai klinik.` });
  return { d, semak, aktiviti };
}
// Tarikh terkini dalam fail (untuk cadangan bulan)
export function terkini(S, kini = new Date()) { let m = null; for (const h of S) for (const k of ['tarikh', 'daftar']) if (h.kol[k] != null && !tetap(h.jenis)) for (const b of h.data.slice(h.hb + 1)) { const t = tarikh(b?.[h.kol[k]]); if (t && t <= kini && (!m || t > m)) m = t; } return m; }
