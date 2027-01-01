# Buletin NCD Segamat

App web (PWA) untuk menjana buletin penyakit tidak berjangkit bulanan daripada line listing. Untuk Android, Windows dan iPhone.

## Setiap bulan
1. **Kemas kini**: pilih fail `Linelisting_NCD_Segamat` (ada dalam `templat/`, disusun daripada Buletin NCD November 2026) atau line listing pesakit (.xlsx atau .csv), pilih bulan, tekan **Jana buletin**.
2. Baca **Semakan data** dan betulkan angka jika perlu.
3. **Latar**: pilih 1 daripada 22 templat (12 foto, 10 ilustrasi 3D), gelap atau putih. **Poster**: 1 atau 2 halaman isu semasa. **Aktiviti**: tajuk, tarikh, cerita dan gambar.
4. Klik mana-mana halaman untuk menyunting teks atau gambar, kemudian tekan **PowerPoint**, **PDF** atau **Gambar**.

## Cara angka dikira
- Kes aktif: pesakit unik (No. KP) yang statusnya bukan mati, pindah, cicir, discaj atau tidak aktif.
- Kes baru: tarikh daftar atau diagnosis dalam tahun buletin, Januari hingga bulan buletin.
- HbA1c melebihi 10%: bacaan terkini setiap pesakit aktif.
- Kedatangan: jumlah lajur bilangan kedatangan, atau bilangan baris mengikut tarikh lawatan.
- Kolorektal, minda sihat dan ISK: baris dalam tempoh. ISK mengira individu unik.
- Obesiti: BMI 27.5 ke atas.

## Privasi
Fail dibaca dalam peranti sahaja. App menyimpan kiraan mengikut klinik, teks dan gambar yang dipilih, dalam peranti. **Jangan muat naik line listing ke repo ini.**

## Fail
`js/baca.js` pembaca line listing; `js/model.js` penunjuk, contoh dan semakan; `js/halaman.js` susun atur; `js/tema.js` 22 templat; `js/poster.js` kandungan poster; `js/lukis.js` pratonton dan PDF; `js/pptx.js` PowerPoint; `seni/` foto (`f_`) dan ilustrasi 3D. Naikkan `CACHE` dalam `sw.js` setiap kali kod berubah. Uji setempat: `python3 -m http.server`.

PptxGenJS (MIT), jsPDF (MIT), read-excel-file (MIT), Phosphor Icons (MIT), fon Anton dan Carlito (OFL).
