// Language: ?lang=, then the last choice, then the browser's language. Nine languages, same as the app.
// A page lists the languages it has in <meta name="langs">; without it, ko and en. Missing languages fall back to English.
(function () {
  var ALL = ["ko", "en", "ja", "zh-Hans", "zh-Hant", "es", "de", "fr", "pt-BR"];
  var html = document.documentElement;
  var q = new URLSearchParams(location.search).get("lang");
  var saved = null;
  try { saved = localStorage.getItem("screenpet-lang"); } catch (e) {}
  var want = norm(q) || norm(saved) || norm(navigator.language) || "en";
  apply(want);

  function norm(v) {
    if (!v) return null;
    if (ALL.indexOf(v) >= 0) return v;
    var s = String(v).toLowerCase();
    if (/^ko/.test(s)) return "ko";
    if (/^ja/.test(s)) return "ja";
    if (/^zh/.test(s)) return /hant|-tw|-hk|-mo/.test(s) ? "zh-Hant" : "zh-Hans";
    if (/^es/.test(s)) return "es";
    if (/^de/.test(s)) return "de";
    if (/^fr/.test(s)) return "fr";
    if (/^pt/.test(s)) return "pt-BR";
    if (/^en/.test(s)) return "en";
    return null;
  }
  function pageLangs() {
    var m = document.querySelector('meta[name="langs"]');
    return m ? m.content.split(/\s+/) : ["ko", "en"];
  }
  function apply(l) {
    want = l;
    var use = pageLangs().indexOf(l) >= 0 ? l : "en";
    html.setAttribute("data-lang", use);
    html.setAttribute("lang", use);
    var t = document.querySelector('meta[name="title-' + use + '"]');
    if (t) document.title = t.content;
    document.querySelectorAll("select.lang").forEach(function (s) { s.value = l; });
  }
  document.addEventListener("change", function (e) {
    if (e.target.matches && e.target.matches("select.lang")) {
      apply(e.target.value);
      try { localStorage.setItem("screenpet-lang", e.target.value); } catch (err) {}
    }
  });
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-copy]");
    if (c && navigator.clipboard) {
      navigator.clipboard.writeText(c.dataset.copy).then(function () {
        var done = c.parentElement.querySelector(".copied");
        if (done) { done.hidden = false; setTimeout(function () { done.hidden = true; }, 1800); }
      });
    }
  });
  document.addEventListener("DOMContentLoaded", function () { apply(want); });
})();
