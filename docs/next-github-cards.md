# Catatan lanjutan: animasi kartu dan GitHub stats sendiri

Ditulis 1 Desember 2026, sesi malam. Baca ini dulu sebelum menyentuh
`src/lib/readme-svg.ts`.

## Status sekarang

Sudah selesai dan terverifikasi:

- Donut bahasa interaktif di situs: hover/focus preview, klik pin, legend
  `aria-pressed`.
- Panel streak di situs: angka, flame, longest, active 30, heatmap 14 minggu.
- Kartu README: `/readme/languages.svg` dan `/readme/streak.svg`, light/dark,
  800x300, timestamp UTC, cache header `no-store`.
- Flame bersama di `src/lib/flame.ts`.
- Animasi masuk untuk kedua kartu README: CSS di dalam SVG, `?motion=off`
  untuk versi diam. Sudah diuji di tab langsung dan di dalam `<img>`. Perubahan
  ini belum di-commit.
- Portfolio sudah di-commit dan di-push di `9393b28`, lalu deploy live. Kedua
  URL mengembalikan 200 `image/svg+xml` saat dicek.
- Integrasi profil sudah di-commit lokal di `07628b3`, tetapi belum di-push.
  Branch profil tertinggal 4 commit dari `origin/main`, jadi rebase dulu.
- Catatan integrasi profil di `C:\Users\Faiz\Documents\GitHub\f-wafa\docs\readme-cards.md`.

Yang masih lokal dan belum masuk repo:

- `portfolio/docs/next-github-cards.md`, catatan ini.
- `f-wafa/docs/readme-cards.md`, belum di-track.
- `f-wafa/AGENTS.md` ada di disk, tetapi `f-wafa/.gitignore` sekarang
  mengabaikannya. Kalau pointer itu tetap ingin dipublikasikan, pindahkan
  isinya ke `docs/readme-cards.md` atau hapus baris ignore-nya.

Catatan rumah tangga:

- `959da6c` mem-commit perubahan otomatis `next-env.d.ts` (`.next/dev` ke
  `.next`). File itu akan berubah lagi setiap dev/build. Jangan jadikan bagian
  dari perubahan fitur.
- Screenshot situs bisa kosong karena `.reveal-pending` (opacity 0) saat tab
  tidak fokus. Di console browser, hapus class itu sebelum screenshot. Itu
  bukan bug produk.
- Server dev sudah dimatikan, port 3000 bebas.
- Rate limit GitHub tanpa token 60/jam dan sempat habis. Reset 17:54 waktu
  lokal. Pasang `GITHUB_TOKEN` sebelum kerja data.

## 1. Animasi masuk kartu README (selesai 2 Desember 2026)

Sudah diterapkan: satu animasi masuk, tanpa loop. Arc donut menggambar dari
seam masing-masing, teks tengah dan legend menyusul, heatmap muncul per
kolom, dan flame ikut naik bersama angka. Route menerima `?motion=off` untuk
frame akhir tanpa `<style>`.

Bagian di bawah adalah spesifikasi awal yang sudah dipakai. Simpan sebagai
referensi kalau nanti ada kartu baru.

Masalah: kartu sekarang statis. Pembaca terbiasa melihat kartu README yang
bergerak halus saat halaman dimuat. Tambahkan animasi masuk, bukan animasi
terus-menerus.

### Batasan teknis

- SVG dirender lewat `<img>` dan proxy camo GitHub. JavaScript tidak jalan.
  CSS `@keyframes` dan SMIL di dalam SVG tetap jalan.
- Tidak boleh ada font atau aset eksternal. Semua bentuk dan warna di dalam
  file.
- Jaga ukuran di bawah sekitar 20 KB per kartu. Hindari filter blur dan
  bayangan besar.
- `prefers-reduced-motion` di dalam SVG sebagai image tidak konsisten antar
  browser. Sediakan juga fallback eksplisit `?motion=off` yang mengembalikan
  markup tanpa `<style>` animasi.
- Camo menyimpan byte lama. Animasi tetap diputar browser setiap kali gambar
  dimuat, jadi cache bukan alasan untuk tidak beranimasi.

### Gerakan yang cocok

- Donut bahasa: gambar tiap arc dengan `stroke-dasharray` / `stroke-dashoffset`,
  durasi 700 sampai 900 ms, `ease-out`, jeda 40 sampai 60 ms antar slice.
- Teks tengah: fade dan geser 4 px, mulai 250 ms setelah arc pertama.
- Legend: fade bertahap, atau bar tipis tumbuh dari 0 ke share.
- Streak: flame hanya scale 1 ke 1.04 dan opacity 0.9 ke 1, loop 2.4 detik,
  hanya kalau `current > 0`. Angka dan label fade masuk.
- Heatmap: 14 kolom muncul kiri ke kanan, jeda 25 sampai 35 ms.
- Kartu stats baru: bar atau garis menggambar sekali, angka fade.

Aturan: satu animasi masuk, maksimal satu loop pelan (flame). Tidak ada
shimmer, glow, bounce, atau gerakan yang menutupi data.

### Implementasi

1. Tambah helper di `src/lib/readme-motion.ts`, misalnya
   `motionStyle(enabled)` dan `stagger(delay)`.
2. `buildLanguageCard`, `buildStreakCard`, dan builder stats menerima opsi
   `motion: boolean`. Kalau false, jangan keluarkan `<style>` atau atribut
   animasi.
3. Route membaca `searchParams.get("motion") !== "off"`. Default animasi nyala.
4. Kalau memakai CSS, taruh `<style>` di dalam `<defs>` dan pakai class pendek.
   Kalau memakai SMIL, `begin="0.2s"` lebih mudah untuk stagger, tetapi CSS
   lebih kecil dan lebih mudah dirawat untuk arc.
5. Pastikan kondisi akhir sama persis dengan kartu statis. Screenshot setelah
   2 detik harus identik dengan `?motion=off` selain posisi piksel animasi.

### Verifikasi

- Buka URL langsung, screenshot sekitar 150 ms dan 2 detik. Cek tidak ada
  lompatan layout dan teks tidak berkedip.
- Buat harness lokal `<picture><img src="/readme/..."></picture>` untuk
  memastikan animasi jalan di dalam `<img>`, bukan hanya di tab langsung.
- Cek `?motion=off` benar-benar diam dan tetap 800x300.
- Validasi XML, tidak ada `<script>` atau `href=`, `npm run typecheck`,
  `npm run lint`, `npm run build`.
- Setelah deploy, cek di README profil lewat jendela privat. Kalau camo
  menyajikan salinan lama, tambah `?v=YYYYMMDD`.

## 2. Kartu GitHub stats sendiri (berikutnya)

Tujuan: ganti kartu pihak ketiga `stats.card` di README profil dengan
`/readme/stats.svg` milik portfolio, isinya lebih kaya dan tampilannya lebih
baik. Situs mendapat versi interaktif. README hanya bisa animasi, bukan
interaktif, karena tidak ada JavaScript di `<img>`.

### Data yang sudah tersedia (tanpa panggilan API baru)

Dari `fetchSnapshot()` di `src/lib/github.ts`:

- public repositories, project repositories, followers
- jumlah bahasa dan repository bahasa
- hari sejak akun dibuat, last push, member since
- dari `getGitHubActivity()`: total kontribusi setahun (119), current streak,
  longest streak, active days 30, active days setahun

### Data yang perlu ditambah

Perluas `GitHubRepo` dengan `stargazers_count`, `forks_count`,
`open_issues_count`, `watchers_count`, `size`, `created_at`. Jumlahkan di
`Snapshot` dan `GitHubStats`: `stars`, `forks`, `openIssues`, `repoBytes`.
Tidak ada request tambahan, repositori sudah diambil.

Kalau ingin total commit, pull request, issue, dan "contributed to" yang
setara github-readme-stats, perlu GraphQL dan `GITHUB_TOKEN`:

- REST tanpa token: 60/jam, sudah terbukti habis.
- GraphQL `contributionsCollection` butuh token `read:user`.
- Simpan token hanya di env Vercel dan `.env.local`. Jangan pernah render ke
  client.
- Kalau token tidak ada, kartu tetap tampil dengan angka REST dan label
  sumbernya. Jangan menebak.

### Bentuk kartu

- 800x300, sama dengan dua kartu lain, supaya profil tetap rapi saat ditumpuk.
- Light/dark lewat `?theme=dark`, header cache sama, timestamp `Updated ...`.
- Isi yang disarankan: satu angka utama (kontribusi setahun atau stars),
  empat sampai enam metrik pendukung, satu bar bahasa tipis, dan footer
  `github.com/f-wafa`.
- Jangan mengulang donut bahasa. Kartu stats melengkapi, bukan menduplikasi.
- Angka besar memakai `tabular-nums` agar tidak bergeser saat animasi.

### Versi situs

Bagian `#github` sekarang punya empat sel angka datar di atas donut. Ganti
dengan panel stats yang:

- Menampilkan definisi saat hover/focus, misalnya "Public repositories"
  menjelaskan repo yang dihitung.
- Punya tautan ke repo atau ke GitHub untuk angka tertentu.
- Kalau data mendukung, beri toggle `All time` / `Last year` dengan
  `aria-pressed`. Jangan mengarang data yang tidak ada.
- Tetap benar di 390 px. Cek `scrollWidth === innerWidth`.
- Jangan menambah deretan angka besar kedua. Integrasikan ke panel yang ada.

### Integrasi profil setelah kartu jadi

1. Deploy portfolio, pastikan `/readme/stats.svg` 200 dan `image/svg+xml`.
2. Di `C:\Users\Faiz\Documents\GitHub\f-wafa`, ganti hanya `stats.card` di
   `scripts/profile-content.mjs` ke URL baru (light dan `?theme=dark`).
3. Update assertion `stats.card` di `scripts/test-profile.mjs` baris 151 dan
   152, yang sekarang mengecek `username`, `hide_border`, `bg_color`.
4. `node scripts/build-profile.mjs`, lalu `node scripts/test-profile.mjs`.
5. Update `docs/readme-cards.md` supaya ketiga kartu berasal dari portfolio.

### Definisi selesai

- [ ] `/readme/stats.svg` 800x300, light/dark, XML valid, tanpa script/href.
- [ ] Angka cocok dengan API GitHub dan dengan panel situs.
- [ ] Animasi masuk jalan di `<img>`, `?motion=off` diam.
- [ ] Kartu tidak menduplikasi donut atau streak.
- [ ] Panel situs bisa dioperasikan keyboard dan terbaca screen reader.
- [ ] `npm run typecheck`, `npm run lint`, `npm run build` pass.
- [ ] Profil memakai tiga kartu portfolio dan `test-profile.mjs` pass.

## 3. Perintah yang dipakai

```powershell
cd C:\Users\Faiz\Documents\GitHub\portfolio
npm run typecheck
npm run lint
npm run build
npm run start
```

```powershell
$urls = @(
  "http://localhost:3000/readme/languages.svg",
  "http://localhost:3000/readme/streak.svg",
  "http://localhost:3000/readme/stats.svg"
)
foreach ($url in $urls) {
  $r = Invoke-WebRequest -Uri $url -UseBasicParsing
  $x = [xml]$r.Content
  [pscustomobject]@{
    Url = $url
    Status = $r.StatusCode
    Type = $r.Headers["Content-Type"]
    Size = "$($x.svg.GetAttribute('width'))x$($x.svg.GetAttribute('height'))"
    Script = ($r.Content -match "<script")
    Href = ($r.Content -match "href=")
  }
}
```

## 4. File penting

- `src/lib/readme-svg.ts`: builder kartu, geometri donut, flame, heatmap.
- `src/lib/readme-motion.ts`: belum ada, buat untuk animasi.
- `src/app/readme/languages.svg/route.ts`: pola route, cache, tema.
- `src/lib/github.ts`: snapshot, stats, activity, fallback.
- `src/lib/language-slices.ts`: pengelompokan bahasa dan format share.
- `src/components/github/language-donut.tsx`: donut situs.
- `src/components/github/streak-panel.tsx`: panel streak situs.
- `f-wafa/docs/readme-cards.md`: handoff untuk agen profil.
