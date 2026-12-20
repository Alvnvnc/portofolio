# Form study — Gapura

Alasan bentuk 3D hero diganti, dan bagaimana bentuk itu diturunkan.

## Masalah dengan bentuk sekarang

Bentuk lama adalah tiga torus bersarang + oktahedron di tengah — "atom" /
"data-sphere". Itu bentuk default yang dipakai di mana-mana untuk
merepresentasikan data. Ia tidak menyebut apa pun tentang pemiliknya, dan
karena tidak punya siluet yang khas, ia hanya terbaca sebagai tekstur.

## Konsep

Halaman ini sudah punya satu kata kunci yang berulang: **celah**. Sel-sel grid
dipisah 1px, jendela 3D muncul di antara sel, dan seluruh komposisi bekerja
karena ada bagian yang kosong. Bentuk hero seharusnya menyatakan ide yang sama,
bukan ide lain.

**Gapura** adalah gerbang terbelah Nusantara (candi bentar): dua menara
simetris dengan celah tegak lurus di tengah. Celah itu bukan cacat — ia pintu
masuk. Bentuk ini:

- punya akar lokal, bukan motif generik;
- siluetnya khas dan simetris, jadi aman diputar pelan;
- memakai bahasa visual yang sama dengan grid halaman (celah = struktur);
- terbaca bahkan di dither 2px, karena kontras gelap-terangnya datang dari
  bidang sisi yang lebar, bukan dari detail kecil.

## Metode

| Tahap | Berkas | Isi |
|---|---|---|
| Konsep | `01-kandidat.svg` | 7 arah disaring jadi 3: gapura, keystone, release stack |
| Bentuk | `02-coretan.svg` | 3 konstruksi 3D isometrik: polos, tangga ke dalam, koridor |
| Sketsa | `03-revisi.svg` | perbaikan proporsi celah 24% → 14%, kontrol elevasi |
| Coretan | `04-final.svg` | koridor diperbaiki jadi trapesium menyempit |
| Penyempurnaan | diuji di dither 2px, tinggi 360/260/180/120px | tinta 10–13%, stabil |
| Tekstur & lingkungan | `ENV3-desk.png`, `OPT-*.png` | diuji di jendela hero 700×420 |

## Spesifikasi akhir (terukur, bukan dikira)

```
tier      6, rasio menyusut 0,88 (tetap)
celah     30 dari lebar total 214  = 14%   (candi bentar asli 10–15%)
tinggi    300, H:W = 1,40
tebal     80, satu bidang rata (tidak menipis per tier)
lorong    trapesium menyempit 5,0 → 2,25 lebar
finial    2 buah, 34 × 24 × 44
palet     ink #232323 / abu sisi #9a-#d9 / kertas #fff
```

## Kenapa tiga kandidat lain ditolak

- **Keystone** — satu batu kunci menahan dua tiang. Siluet bagus, tapi generik:
  tidak menyebut apa pun tentang pemiliknya.
- **Release stack** — tumpukan rilis bertingkat. Jujur soal "lapisan", tapi
  bentuknya piramida biasa dan terasa seperti template.
- **Tangga ke dalam** (varian gapura, ditolak) — kedalaman diambil dari bentuk,
  sehingga celah jadi bergerigi dan siluetnya kotor pada dither. Kedalaman harus
  datang dari garis koridor, bukan dari geometri.

## Biaya implementasi

Nol primitif baru. Yang dibutuhkan: 12 `box()`, 2 `box()` finial, dan 4 `tube()`
untuk koridor — semuanya sudah ada di `src/lib/webgl/topology-engine.ts`
(`box`, `boxEdges`, `cylinder`, `torus`, `tube`, `polyhedron`).
Tidak ada mesh impor, tidak ada tambahan dependensi.
