/* Song ngữ (29-11-2026): ngôn ngữ giao diện theo bộ mẫu (TTV.ngonNgu(), sự kiện "ttv-ngon-ngu").
   Mã trang chạy trước bộ mẫu (defer) nên lúc đầu đọc khoá "ttv-ngon-ngu" của bộ mẫu (chỉ đọc, không ghi).
   Câu chữ bài học (thơ, từ, câu hỏi, lời giảng, việc tốt…) luôn là tiếng Việt, bọc lang="vi".
   CS.chu(el, vi, en) / CS.tt(el, thuộc tính, vi, en) ghi nhớ hai bản; đổi ngôn ngữ thì đổi chữ tại chỗ
   (không vẽ lại trang, nên âm thanh đang phát và bài đang làm không mất). */
(function () {
  function nn() {
    if (window.TTV && TTV.ngonNgu) return TTV.ngonNgu() === "en" ? "en" : "vi";
    try { return localStorage.getItem("ttv-ngon-ngu") === "en" ? "en" : "vi"; } catch (e) { return "vi"; }
  }
  function en() { return nn() === "en"; }
  function t(vi, eng) { return en() ? eng : vi; }
  const DS = new Set();
  const HAM = [];
  function chu(el, vi, eng) {
    el._cs = [vi, eng == null ? vi : eng]; DS.add(el);
    el.textContent = el._cs[en() ? 1 : 0];
    return el;
  }
  function tt(el, ten, vi, eng) {
    el._csTt = el._csTt || {}; el._csTt[ten] = [vi, eng == null ? vi : eng]; DS.add(el);
    el.setAttribute(ten, el._csTt[ten][en() ? 1 : 0]);
    return el;
  }
  /* Chữ tĩnh trong HTML: <x data-en="English">Tiếng Việt</x>, thuộc tính: data-en-aria-label, data-en-title, data-en-alt */
  function quet(goc) {
    (goc || document).querySelectorAll("[data-en]").forEach(function (el) { if (!el._cs) chu(el, el.textContent, el.getAttribute("data-en")); });
    ["aria-label", "title", "alt", "placeholder"].forEach(function (a) {
      (goc || document).querySelectorAll("[data-en-" + a + "]").forEach(function (el) {
        if (!el._csTt || !el._csTt[a]) tt(el, a, el.getAttribute(a) || "", el.getAttribute("data-en-" + a));
      });
    });
  }
  function vi(el) { el.lang = "vi"; return el; }
  function khiDoi(fn) { HAM.push(fn); }
  function ganGoc() {
    const m = nn(), r = document.documentElement;
    r.lang = m; r.setAttribute("data-cs-nn", m);
  }
  function capNhat() {
    ganGoc();
    const k = en() ? 1 : 0;
    DS.forEach(function (el) {
      if (el._cs) el.textContent = el._cs[k];
      if (el._csTt) Object.keys(el._csTt).forEach(function (a) { el.setAttribute(a, el._csTt[a][k]); });
    });
    HAM.forEach(function (f) { try { f(); } catch (e) {} });
  }
  let daVe = nn();
  function lai() { ganGoc(); const m = nn(); if (m !== daVe) { daVe = m; capNhat(); } }
  document.addEventListener("ttv-ngon-ngu", lai);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(lai, 0); });
  window.addEventListener("load", lai);
  ganGoc();
  /* Chủ đề bài (dữ liệu tiếng Việt) – nhãn tiếng Anh cho giao diện */
  const CHU_DE = {
    "Anh em, họ hàng": "Brothers, sisters and family",
    "Anh em, họ hàng, lễ phép": "Family and good manners",
    "Biết ơn ông cha": "Thanking our ancestors",
    "Cha mẹ và chữ Hiếu": "Parents and filial love",
    "Cha mẹ": "Parents",
    "Chữ Hiếu": "Filial love",
    "Con người và sự học": "People and learning",
    "Giữ gìn sức khỏe": "Staying healthy",
    "Học tập": "Learning",
    "Quê hương": "Homeland",
    "Thế giới quanh em": "The world around you",
    "Đạo làm người": "Being a good person"
  };
  function chuDe(s) { return CHU_DE[s] || s; }
  window.CS = { nn: nn, en: en, t: t, chu: chu, tt: tt, quet: quet, vi: vi, khiDoi: khiDoi, capNhat: capNhat, chuDe: chuDe };
})();
