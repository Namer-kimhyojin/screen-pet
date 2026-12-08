// Language: ?lang=ko|en, then the last choice, then the browser's language. Korean for Korean, English otherwise.
(function () {
  var html = document.documentElement;
  var q = new URLSearchParams(location.search).get("lang");
  var saved = null;
  try { saved = localStorage.getItem("screenpet-lang"); } catch (e) {}
  var pick = q || saved || (navigator.language || "en");
  var lang = /^ko/i.test(pick) ? "ko" : "en";
  set(lang);

  function set(l) {
    html.setAttribute("data-lang", l);
    html.setAttribute("lang", l);
    var t = document.querySelector('meta[name="title-' + l + '"]');
    if (t) document.title = t.content;
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.lang === l ? "true" : "false");
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".lang button");
    if (b) {
      set(b.dataset.lang);
      try { localStorage.setItem("screenpet-lang", b.dataset.lang); } catch (err) {}
    }
    var c = e.target.closest("[data-copy]");
    if (c && navigator.clipboard) {
      navigator.clipboard.writeText(c.dataset.copy).then(function () {
        var done = c.parentElement.querySelector(".copied");
        if (done) { done.hidden = false; setTimeout(function () { done.hidden = true; }, 1800); }
      });
    }
  });
  document.addEventListener("DOMContentLoaded", function () { set(html.getAttribute("data-lang")); });
})();
