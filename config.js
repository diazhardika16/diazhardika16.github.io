/*
 * PENGATURAN BERSAMA - satu-satunya tempat mengisi alamat (URL) Web App dan hak akses halaman.
 * Setelah di-deploy, tempel URL berakhiran /exec ke baris yang sesuai di bawah.
 * Mengubah URL TIDAK perlu mengedit file HTML lain.
 */
window.CONFIG = {
  // Proyek Apps Script "AUTH" (login)
  AUTH: "PASTE_URL_WEB_APP_AUTH_DI_SINI",

  // Backend tiap halaman
  DEALING:   "https://script.google.com/macros/s/AKfycbzbDDuntrbhNC_-UhyDkzP6D3ICp13iTFFVrHSzAfXcnLc8vG5dobEkduYwRhkXtsDx/exec",
  PENGAJUAN: "PASTE_URL_WEB_APP_PENGAJUAN_DI_SINI",
  PROSES:    "PASTE_URL_WEB_APP_PROSES_DI_SINI",
  REKON:     "https://script.google.com/macros/s/AKfycbx3aWbv1usHAXgeHeD3gXIAvLIN4Ed0ivYF7t-pbHxpOCxZ2T3XCjIT9s3jVt8xixPfPQ/exec",
  DBP:       "PASTE_URL_WEB_APP_DATABASE_PENGAJUAN_DI_SINI",

  /*
   * Halaman apa yang boleh dibuka oleh peran apa.
   * Ini hanya mengatur tampilan di sisi browser (menu & pengalihan).
   * Pembatasan yang sebenarnya dijaga lagi di server (lihat ROLE_DIIZINKAN di tiap proyek Apps Script),
   * jadi kalau mengubah daftar ini, ubah juga daftar peran di backend yang bersangkutan.
   */
  HALAMAN: [
    { nama: "Input Data",        href: "form-dealing.html",       alias: ["", "index.html"], peran: ["admin", "input"] },
    { nama: "Pengajuan",         href: "pengajuan.html",          peran: ["admin", "pengajuan"] },
    { nama: "Proses Transaksi",  href: "proses.html",             peran: ["admin"] },
    { nama: "Rekonsiliasi",      href: "rekonsiliasi.html",       peran: ["admin"] },
    { nama: "Database Pengajuan", href: "database-pengajuan.html", peran: ["admin"] }
  ],

  // Lama sesi login (jam) mengikuti pengaturan di proyek AUTH (MASA_JAM); ini hanya untuk teks.
  NAMA_PERAN: { admin: "Admin", pengajuan: "User Pengajuan", input: "User Input" }
};
