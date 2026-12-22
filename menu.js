/*
 * Menu navigasi bersama untuk semua halaman.
 * Daftar halaman diatur di config.js (CONFIG.HALAMAN); menu hanya menampilkan halaman yang boleh dibuka peran yang sedang login.
 * Setiap halaman memuatnya dengan: config.js, auth.js, lalu menu.js (tepat setelah <body>).
 */
(function () {
  "use strict";

  // Daftar halaman dan peran yang boleh membukanya ada di config.js (CONFIG.HALAMAN)
  var MENU = (window.CONFIG && window.CONFIG.HALAMAN) || [];
  var SESI = (window.Auth && Auth.sesi && Auth.sesi()) || null;
  var MEREK = "DNK GROUP";

  var css =
    ".menu-utama{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;background:#1c1c1c;" +
    "padding:8px 14px;font-family:Arial,Helvetica,sans-serif;position:sticky;top:0;z-index:40}" +
    ".menu-utama .merek{color:#ffd700;font-weight:700;letter-spacing:.06em;font-size:13px;margin-right:12px}" +
    ".menu-utama a{color:#fff;text-decoration:none;font-size:13.5px;font-weight:600;padding:7px 12px;border-radius:3px}" +
    ".menu-utama a:hover{background:#3a3a3a}" +
    ".menu-utama a[aria-current=\"page\"]{background:#ffff00;color:#111}" +
    ".menu-utama .akun{margin-left:auto;display:flex;align-items:center;gap:10px;color:#ddd;font-size:13px}" +
    ".menu-utama .akun button{font:inherit;font-size:13px;font-weight:700;background:#d90000;color:#fff;border:0;border-radius:3px;padding:6px 12px;cursor:pointer}" +
    ".menu-utama .akun button:hover{background:#a80000}" +
    ".menu-utama a:focus-visible{outline:3px solid #fff;outline-offset:1px}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var file = "";
  try { file = decodeURIComponent(location.pathname.split("/").pop() || "").toLowerCase(); } catch (e) { file = ""; }

  var nav = document.createElement("nav");
  nav.className = "menu-utama";
  nav.setAttribute("aria-label", "Menu utama");

  var merek = document.createElement("span");
  merek.className = "merek";
  merek.textContent = MEREK;
  nav.appendChild(merek);

  MENU.forEach(function (m) {
    if (SESI && (m.peran || []).indexOf(SESI.peran) < 0) return; // sembunyikan halaman yang tidak boleh dibuka
    var a = document.createElement("a");
    a.href = m.href;
    a.textContent = m.nama;
    var cocok = m.href.toLowerCase() === file || (m.alias || []).indexOf(file) > -1;
    if (cocok) a.setAttribute("aria-current", "page");
    nav.appendChild(a);
  });

  if (SESI) {
    var kanan = document.createElement("span");
    kanan.className = "akun";
    var namaPeran = ((window.CONFIG && CONFIG.NAMA_PERAN) || {})[SESI.peran] || SESI.peran;
    var info = document.createElement("span");
    info.className = "akun-info";
    info.textContent = SESI.nama + " (" + namaPeran + ")";
    var keluar = document.createElement("button");
    keluar.type = "button";
    keluar.textContent = "Logout";
    keluar.addEventListener("click", function () {
      try { sessionStorage.removeItem("authToken"); } catch (e) {}
      location.replace("login.html");
    });
    kanan.appendChild(info);
    kanan.appendChild(keluar);
    nav.appendChild(kanan);
  }

  document.body.insertBefore(nav, document.body.firstChild);

  // Simpan tinggi menu agar layar kode akses (gerbang) di halaman lain tidak menutupi menu
  function ukurMenu() {
    document.documentElement.style.setProperty("--tinggi-menu", nav.offsetHeight + "px");
  }
  ukurMenu();
  window.addEventListener("resize", ukurMenu);
})();
