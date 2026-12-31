// Simpanan dalam peranti (IndexedDB). Tiada data dihantar keluar.
const buka = (nama, cipta = true) => new Promise((ok, no) => { const r = indexedDB.open(nama, 1); let baru = false; r.onupgradeneeded = () => { baru = true; if (cipta) r.result.createObjectStore('kv'); else r.transaction.abort(); }; r.onsuccess = () => ok(r.result); r.onerror = () => baru && !cipta ? ok(null) : no(r.error); });
let db; const mem = new Map();
const tx = async (mod, fn) => { try { db ??= await buka('buletin-ncd-segamat'); } catch { return undefined; } return new Promise((ok, no) => { const t = db.transaction('kv', mod), r = fn(t.objectStore('kv')); t.oncomplete = () => ok(r?.result); t.onerror = () => no(t.error); }); };
export const ambil = async k => (await tx('readonly', s => s.get(k))) ?? mem.get(k);
export const simpan = async (k, v) => { mem.set(k, v); return tx('readwrite', s => s.put(v, k)); };
export const padamSemua = async () => { mem.clear(); return tx('readwrite', s => s.clear()); };
