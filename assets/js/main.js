// PantryHero landing page — interaksi minimal
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Skeleton pra-muat ---------- */
  // Kelas .reveal sudah ada di HTML sejak awal, jadi isi tidak pernah
  // tampil lalu hilang. Skeleton hanya menutupinya sampai halaman siap.
  var skeleton = document.getElementById("ph-skeleton");
  var startedAt = Date.now();

  function hideSkeleton() {
    if (!skeleton) return;
    var wait = Math.max(0, 550 - (Date.now() - startedAt));
    setTimeout(function () {
      skeleton.classList.add("is-out");
      var el = skeleton;
      skeleton = null;
      setTimeout(function () {
        if (el && el.parentNode) el.parentNode.removeChild(el);
        initReveal();
      }, 450);
    }, wait);
  }

  window.addEventListener("load", hideSkeleton);
  // jaring pengaman bila load tertahan (mis. font lambat)
  setTimeout(hideSkeleton, 2400);

  /* ---------- Reveal saat di-scroll ---------- */
  var revealReady = false;

  function initReveal() {
    if (revealReady) return;
    revealReady = true;

    var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

    // jeda bertingkat per kelompok, berdasarkan urutan saudaranya
    var counts = new Map();
    items.forEach(function (el) {
      var parent = el.parentElement;
      var i = counts.get(parent) || 0;
      counts.set(parent, i + 1);
      el.style.setProperty("--d", Math.min(i * 60, 300) + "ms");
    });

    function showAll() {
      items.forEach(function (el) { el.classList.add("in"); });
    }

    if (reduceMotion || !("IntersectionObserver" in window)) {
      showAll();
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    items.forEach(function (el) { io.observe(el); });
  }

  if (document.readyState === "complete") hideSkeleton();

  /* ---------- Pratinjau HP: ketuk untuk layar kedua ---------- */
  var art = document.getElementById("hero-art");
  if (art) {
    art.addEventListener("click", function () {
      if (!window.matchMedia("(max-width: 560px)").matches) return;
      art.classList.toggle("is-peek");
    });
  }

  /* ---------- Tahun footer ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  function toast(html) {
    if (!toastEl) return;
    toastEl.innerHTML = html;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 6500);
  }

  function formatSize(bytes) {
    if (!bytes || bytes < 1024) return null;
    var mb = bytes / (1024 * 1024);
    return "± " + mb.toFixed(mb < 10 ? 1 : 0).replace(".", ",") + " MB";
  }

  /* ---------- Tombol unduh APK ---------- */
  var apkLinks = Array.prototype.slice.call(document.querySelectorAll("[data-apk]"));
  var sizeEl = document.getElementById("apk-size");
  var apkReady = null; // null = belum dicek

  function checkApk() {
    if (apkReady !== null) return Promise.resolve(apkReady);
    // file yang dipakai tombol pertama (semua tombol memakai path yang sama)
    var href = apkLinks.length ? apkLinks[0].getAttribute("href") : null;
    if (!href) {
      apkReady = false;
      return Promise.resolve(false);
    }
    return fetch(href, { method: "HEAD", cache: "no-store" })
      .then(function (res) {
        apkReady = res.ok;
        if (res.ok) {
          var len = res.headers.get("content-length");
          var label = formatSize(parseInt(len, 10));
          if (label && sizeEl) sizeEl.textContent = label;
        }
        return apkReady;
      })
      .catch(function () {
        apkReady = false;
        return false;
      });
  }

  apkLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (apkReady === true) return; // sudah tersedia, biarkan browser mengunduh
      e.preventDefault();
      var name = link.getAttribute("data-apk-name") || "PantryHeroV1.1.apk";
      checkApk().then(function (ok) {
        if (ok) {
          window.location.href = link.getAttribute("href");
        } else {
          toast(
            "<b>File APK belum tersedia.</b> Unggah <code>" + name +
            "</code> ke folder <code>download/</code> di proyek ini, lalu tombol ini langsung berfungsi."
          );
        }
      });
    });
  });

  checkApk();
})();
