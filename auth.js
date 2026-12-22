/*
 * Sesi login bersama. Dimuat SEBELUM menu.js, tepat setelah <body>:
 *   <script src="config.js"></script><script src="auth.js"></script><script src="menu.js"></script>
 * Halaman login memasang  window.AUTH_LEWATI = true  sebelum memuat file ini.
 */
(function () {
  "use strict";
  var KUNCI = "authToken";
  var CFG = window.CONFIG || {};

  function b64urlKeTeks(s) {
    s = String(s).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s), esc = "";
    for (var i = 0; i < bin.length; i++) esc += "%" + ("00" + bin.charCodeAt(i).toString(16)).slice(-2);
    return decodeURIComponent(esc);
  }
  function namaFile() {
    try { return decodeURIComponent(location.pathname.split("/").pop() || "").toLowerCase(); } catch (e) { return ""; }
  }
  function cariHalaman(file) {
    var h = CFG.HALAMAN || [];
    for (var i = 0; i < h.length; i++) {
      if (h[i].href.toLowerCase() === file || (h[i].alias || []).indexOf(file) > -1) return h[i];
    }
    return null;
  }

  var Auth = {
    token: function () {
      try { return sessionStorage.getItem(KUNCI) || ""; } catch (e) { return ""; }
    },
    // Isi sesi (hanya untuk tampilan; server tetap memeriksa tanda tangan token)
    sesi: function () {
      var t = Auth.token();
      if (!t || t.indexOf(".") < 0) return null;
      try {
        var p = JSON.parse(b64urlKeTeks(t.split(".")[0]));
        if (!p || !p.u || !p.r || !p.e || p.e * 1000 < Date.now()) return null;
        return { user: p.u, nama: p.n || p.u, peran: p.r, exp: p.e };
      } catch (e) { return null; }
    },
    peran: function () { var s = Auth.sesi(); return s ? s.peran : ""; },
    bolehBuka: function (peran, h) { return !!h && (h.peran || []).indexOf(peran) > -1; },
    halamanAwal: function (peran) {
      var h = CFG.HALAMAN || [];
      for (var i = 0; i < h.length; i++) if (Auth.bolehBuka(peran, h[i])) return h[i].href;
      return "login.html";
    },
    simpan: function (token) {
      try { sessionStorage.setItem(KUNCI, token); } catch (e) {}
    },
    keluar: function (pesan) {
      try { sessionStorage.removeItem(KUNCI); } catch (e) {}
      var next = namaFile();
      var q = [];
      if (pesan) q.push("pesan=" + encodeURIComponent(pesan));
      if (next && next !== "login.html") q.push("next=" + encodeURIComponent(next));
      location.replace("login.html" + (q.length ? "?" + q.join("&") : ""));
    },

    // Masuk: kirim lewat form POST ke iframe tersembunyi (sandi tidak muncul di URL)
    login: function (username, sandi) {
      return new Promise(function (resolve, reject) {
        if (!CFG.AUTH || CFG.AUTH.indexOf("PASTE_") === 0) {
          reject(new Error("URL layanan login (AUTH) belum diisi di config.js."));
          return;
        }
        var reqId = String(Date.now()) + Math.random().toString(36).slice(2, 7);
        var nama = "authFrame" + reqId;
        var fr = document.createElement("iframe");
        fr.name = nama; fr.style.display = "none"; fr.title = "login";
        var f = document.createElement("form");
        f.method = "POST"; f.action = CFG.AUTH; f.target = nama; f.style.display = "none";
        function tambah(k, v) {
          var i = document.createElement("input");
          i.type = "hidden"; i.name = k; i.value = v; f.appendChild(i);
        }
        tambah("aksi", "login"); tambah("username", username); tambah("sandi", sandi); tambah("reqId", reqId);
        document.body.appendChild(fr); document.body.appendChild(f);
        function bersih() {
          clearTimeout(timer);
          window.removeEventListener("message", onMsg);
          f.remove(); fr.remove();
        }
        function onMsg(ev) {
          var okOrigin = ev.origin.indexOf("googleusercontent.com") > -1 || ev.origin.indexOf("script.google.com") > -1;
          var d = ev.data;
          if (!okOrigin || !d || d.source !== "auth-app" || d.reqId !== reqId) return;
          bersih();
          if (d.ok && d.token) { Auth.simpan(d.token); resolve(d); }
          else reject(new Error(Auth.pesanError(d.error)));
        }
        var timer = setTimeout(function () {
          bersih(); reject(new Error("Server login tidak merespons. Coba lagi."));
        }, 45000);
        window.addEventListener("message", onMsg);
        f.submit();
      });
    },
    pesanError: function (kode) {
      var m = {
        LOGIN_GAGAL: "Username atau kata sandi salah.",
        TERKUNCI: "Terlalu banyak percobaan gagal. Tunggu 15 menit lalu coba lagi.",
        USER_NONAKTIF: "Akun ini dinonaktifkan. Hubungi admin.",
        KODE_BELUM_DIATUR: "Kunci rahasia di server belum diatur (AUTH_RAHASIA).",
        AKSES_DITOLAK: "Sesi tidak valid atau sudah habis. Silakan masuk lagi.",
        PERAN_DITOLAK: "Akun Anda tidak punya izin untuk tindakan ini."
      };
      return m[kode] || (kode ? String(kode) : "Terjadi kesalahan.");
    }
  };
  window.Auth = Auth;

  // ----- Penjaga halaman -----
  if (window.AUTH_LEWATI) return;
  var s = Auth.sesi();
  if (!s) { document.documentElement.style.visibility = "hidden"; Auth.keluar(Auth.token() ? "Sesi sudah habis. Silakan masuk lagi." : ""); return; }
  var h = cariHalaman(namaFile());
  if (h && !Auth.bolehBuka(s.peran, h)) {
    var tujuan = Auth.halamanAwal(s.peran);
    if (tujuan !== namaFile()) { document.documentElement.style.visibility = "hidden"; location.replace(tujuan + "?ditolak=1"); }
  }
})();
