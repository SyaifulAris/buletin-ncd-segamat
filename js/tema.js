// 10 templat latar bergambar, setiap satu ada versi gelap dan putih.
export const MW = 8.268, MH = 11.693;
const G = (bg, bg2, red, amb, drd, mut, tx2) => ({ gelap: 1, bg, bg2, red, amb, drd, mut, tx2, tx: '#FFFFFF', on: '#FFFFFF' });
const P = (red, amb, drd, bg2, mut, tx2) => ({ gelap: 0, bg: '#FFFFFF', bg2, red, amb, drd, mut, tx2, tx: '#16060A', on: '#FFFFFF' });
export const TEMA = [
  { id: 'gula', nama: 'Gula dalam darah', g: G('#0C0406', '#260D12', '#F02B38', '#F5B83D', '#8E0F1C', '#5E2A30', '#D9C5C3'), p: P('#D3101F', '#A84300', '#8E0F1C', '#FBE9EA', '#E3C3C6', '#5F454A') },
  { id: 'murung', nama: 'Kemurungan', g: G('#060A18', '#131C38', '#FF5252', '#9CC4FF', '#22397E', '#334677', '#BCC8E2'), p: P('#C9152B', '#23509E', '#1B2F6B', '#E8EEFA', '#BBC9E6', '#46536F') },
  { id: 'obes', nama: 'Obesiti', g: G('#140803', '#30170B', '#FF5A2E', '#FFC04D', '#8A300C', '#6B4028', '#E3CBBB'), p: P('#CF3308', '#9A4A00', '#8A300C', '#FDEDE2', '#EACBB6', '#654A3B') },
  { id: 'jari', nama: 'Periksa darah', g: G('#03110F', '#0C2A26', '#FF4A4A', '#63E0C8', '#0E5A50', '#2B5C54', '#B7D6D0'), p: P('#CE1626', '#00695C', '#0A4F47', '#E2F4F0', '#B4D8D1', '#3F5C57') },
  { id: 'darah', nama: 'Dalam salur darah', g: G('#1A0205', '#3A0A10', '#FF4038', '#FFD98A', '#A0101C', '#7C2C31', '#E8C4BE'), p: P('#B80D1A', '#8F4B00', '#7A0912', '#FCE4E4', '#E6B8BA', '#67393E') },
  { id: 'tekanan', nama: 'Darah tinggi', g: G('#12040F', '#2E0F28', '#FF4568', '#FF9EC4', '#80164A', '#65304F', '#E2C2D3'), p: P('#C40F3C', '#93235E', '#74103F', '#FBE6EF', '#E5BACE', '#634354') },
  { id: 'lemak', nama: 'Arteri tersumbat', g: G('#120C02', '#2E2209', '#F9502F', '#FFC83A', '#7D560A', '#665022', '#E0D3B4'), p: P('#C62A10', '#865800', '#6E4A06', '#FCF2D9', '#E4D2A2', '#5E5237') },
  { id: 'usus', nama: 'Kanser usus', g: G('#160507', '#331014', '#FF4C3E', '#FFB199', '#84151F', '#6A2F33', '#E5C5BF'), p: P('#C01A17', '#A0421F', '#7A1018', '#FCE9E4', '#E7C2B9', '#66443F') },
  { id: 'rokok', nama: 'Rokok', g: G('#0D0D0E', '#232326', '#FF5324', '#FFB02E', '#8C2A0C', '#4E4E54', '#CFCFD4'), p: P('#C93A0A', '#8F5300', '#2F2F34', '#EFEFF1', '#C8C8CE', '#4E4E55') },
  { id: 'teh', nama: 'Minuman manis', g: G('#120A06', '#2C1A10', '#FF4A42', '#F0B27A', '#7A3414', '#63442F', '#E0CBBB'), p: P('#C8201C', '#8A4A17', '#5E2F17', '#F8ECE1', '#E0C8B4', '#5F4B3D') },
];
export const cariTema = (id, cerah) => { const t = TEMA.find(x => x.id === id) || TEMA[0], w = cerah ? t.p : t.g; return { ...w, hi: w.amb, id: t.id + (cerah ? '-p' : '-g'), asas: t.id, seni: t.id }; };
export const SENI = { gula: 'Gula dalam darah', murung: 'Kemurungan', obes: 'Obesiti', jari: 'Periksa darah', darah: 'Dalam salur darah', tekanan: 'Darah tinggi', lemak: 'Arteri tersumbat', usus: 'Kanser usus', rokok: 'Rokok', teh: 'Minuman manis', minda: 'Fikiran kusut', sel: 'Sel darah' };
// kedudukan [x, y, lebar] dalam inci mengikut mod; imej segi empat atau menegak
const DUDUK = {
  gula: { muka: [0, -.55, 8.268], kepala: [0, -4.75, 8.268] }, tekanan: { muka: [0, 1.9, 8.268], kepala: [0, -1.25, 8.268] }, lemak: { muka: [.5, 3.4, 7.2], kepala: [0, -.25, 8.268] }, minda: { muka: [0, 2.3, 8.268], kepala: [0, -1, 8.268] }, sel: { muka: [0, 1, 8.268], kepala: [0, -2.4, 8.268] },
  murung: { muka: [.55, 3.0, 7.3], kepala: [1.6, .1, 5.9] }, obes: { muka: [.65, 3.1, 7.1], kepala: [2.0, .0, 5.9] }, jari: { muka: [.868, 3.0, 7.4], kepala: [2.168, .35, 6.1] }, rokok: { muka: [.2, 3.0, 7.9], kepala: [1.3, .0, 6.4] }, teh: { muka: [.55, 3.2, 7.2], kepala: [1.7, .1, 6.0] },
  darah: { muka: [0, 0, 8.268], kepala: [0, -3.1, 8.268] }, usus: { muka: [-.6, .4, 9.4], kepala: [0, -4.7, 8.268] },
  'darah-p': { muka: [.85, 2.35, 6.6], kepala: [1.75, -1.35, 6.1] }, 'usus-p': { muka: [-1.4, 3.5, 8.6], kepala: [0, -.35, 8.268] },
};
const imejCache = new Map();
export const GANTI = {}, TIADA = new Set();
export const pasangImej = o => { for (const [k, v] of Object.entries(o || {})) { GANTI[k] = v; imejCache.delete(k); TIADA.delete(k); } };
export function muatImej(url) {
  if (!imejCache.has(url)) imejCache.set(url, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { imejCache.delete(url); no(new Error('Imej gagal dimuat: ' + url.slice(0, 60))); }; i.src = GANTI[url] || url; }));
  return imejCache.get(url);
}
export const IMEJ = [['img/kkm.png', 'Logo KKM'], ['img/membantu.png', 'Logo Kami Sedia Membantu'], ['img/ncd.png', 'Logo Unit NCD'], ['img/potret.png', 'Potret Pegawai Kesihatan'], ['img/pasukan.png', 'Gambar pasukan']];
export const semakImej = () => Promise.all(IMEJ.map(([u]) => /potret|pasukan/.test(u) ? GANTI[u] || TIADA.add(u) : muatImej(u).catch(() => TIADA.add(u))));
export const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
export const rgba = (h, a) => `rgba(${[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))},${a})`;
export const kunciSeni = s => !s ? '-' : s.length > 40 ? s.length + s.slice(-60) : s;
const latarCache = new Map();
// mod: null (halaman data) | 'muka' (kulit) | 'kepala' (gambar di atas) | 'kecil' (gambar di penjuru)
export function latar(t, mod, seni, skala = 150) {
  const k = [t.id, mod, kunciSeni(seni), skala].join('|');
  if (!latarCache.has(k)) { if (latarCache.size > 60) latarCache.delete(latarCache.keys().next().value); latarCache.set(k, bina(t, mod, seni, skala)); }
  return latarCache.get(k);
}
async function bina(t, mod, seni, u) {
  const W = MW * u, H = MH * u, K = kanvas(W, H), c = K.getContext('2d'); c.fillStyle = t.bg; c.fillRect(0, 0, K.width, K.height);
  if (!mod || !seni) { // corak lembut sel darah
    const im = await muatImej('seni/sel-kabur.webp'); c.globalAlpha = t.gelap ? .12 : .035; const L = kanvas(W, H), l = L.getContext('2d'); l.drawImage(im, 0, 0, W, H); l.globalCompositeOperation = 'source-in'; l.fillStyle = t.gelap ? t.drd : t.red; l.fillRect(0, 0, W, H); c.drawImage(L, 0, 0); c.globalAlpha = 1; return K.toDataURL('image/jpeg', .88);
  }
  const muka = mod === 'muka', sendiri = seni.startsWith('data:'), kod = !sendiri && !t.gelap && DUDUK[seni + '-p'] ? seni + '-p' : seni;
  if (t.gelap) { const g = c.createRadialGradient(W * .55, H * (muka ? .52 : .2), 0, W * .55, H * (muka ? .52 : .2), W * .85); g.addColorStop(0, rgba(t.drd, .8)); g.addColorStop(1, rgba(t.drd, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  const L = kanvas(W, H), l = L.getContext('2d'), im = await muatImej(sendiri ? seni : `seni/${seni}-${t.gelap ? 'g' : 'p'}.webp`);
  if (sendiri) { const h = (muka ? 11.693 : 5.4) * u, s = Math.max(W / im.width, h / im.height); l.beginPath(); l.rect(0, 0, W, h); l.clip(); l.drawImage(im, (W - im.width * s) / 2, (h - im.height * s) * .4, im.width * s, im.height * s); }
  else { const [x, y, w] = DUDUK[kod][muka ? 'muka' : 'kepala']; l.drawImage(im, x * u, y * u, w * u, w * u * im.height / im.width); }
  l.globalCompositeOperation = 'destination-out'; const pudar = (x0, y0, x1, y1, z) => { const q = l.createLinearGradient(x0, y0, x1, y1); z.forEach(([p, a]) => q.addColorStop(p, `rgba(0,0,0,${a})`)); l.fillStyle = q; l.fillRect(0, 0, W, H); };
  const penuh = sendiri || /^(darah|gula)$/.test(kod) && t.gelap || kod === 'darah' || kod === 'usus' || kod === 'sel' || kod === 'tekanan';
  if (muka) { if (penuh) pudar(0, 1.4 * u, 0, 5.4 * u, [[0, t.gelap ? .75 : .88], [.45, t.gelap ? .6 : .75], [1, 0]]); pudar(0, 7.9 * u, 0, 9.5 * u, [[0, 0], [1, 1]]); }
  else { pudar(0, (t.gelap ? 3.5 : 3.1) * u, 0, (t.gelap ? 5.6 : 4.5) * u, [[0, 0], [1, 1]]); pudar(0, 0, 0, 1.5 * u, [[0, t.gelap ? .75 : .1], [.4, t.gelap ? .6 : .05], [1, 0]]);
    if (!t.gelap && /^(tekanan|lemak|sel|minda|data:)/.test(seni)) { l.save(); l.translate(1.5 * u, .66 * u); l.scale(1, .3); const g = l.createRadialGradient(0, 0, 0, 0, 0, 3.4 * u); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.6, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g; l.fillRect(-W, -H, 3 * W, 3 * H); l.restore(); } }
  c.drawImage(L, 0, 0); return K.toDataURL('image/jpeg', .9);
}
