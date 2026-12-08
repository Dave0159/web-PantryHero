// PantryHero landing page — interaksi minimal
(function () {
  "use strict";

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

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
      var name = link.getAttribute("data-apk-name") || "pantryhero.apk";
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
