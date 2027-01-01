// The shared-characters board: GitHub issues with the "gallery" label (added by the owner after a look), shown as cards.
// A post is written by anyone, so its text only ever goes in as text, and only files uploaded to GitHub are linked.
(function () {
  var REPO = "Namer-kimhyojin/screen-pet";
  var API = "https://api.github.com/repos/" + REPO + "/issues?labels=gallery&state=open&sort=created&direction=desc&per_page=100";
  var KEY = "screenpet-board";
  var KEEP = 5 * 60 * 1000; // GitHub allows 60 anonymous requests an hour
  var IMG = /https:\/\/github\.com\/user-attachments\/assets\/[0-9a-fA-F-]{36}/;
  var ZIP = /https:\/\/github\.com\/user-attachments\/files\/\d+\/[A-Za-z0-9._-]+\.zip(?![A-Za-z0-9._-])/i;

  // An issue form writes "### <label>" and the answer below it. The labels are those of .github/ISSUE_TEMPLATE/character.yml.
  function parse(issue) {
    var part = {};
    ("\n" + String(issue.body || "").replace(/\r/g, "")).split("\n### ").slice(1).forEach(function (s) {
      var cut = s.indexOf("\n");
      var key = (cut < 0 ? s : s.slice(0, cut)).split("/")[0].trim();
      var text = cut < 0 ? "" : s.slice(cut).trim();
      if (!(key in part)) part[key] = text === "_No response_" ? "" : text;
    });
    var img = IMG.exec(part["그림"] || "");
    var zip = ZIP.exec(part["캐릭터 ZIP"] || "");
    if (!part["캐릭터 이름"] || !zip) return null;
    return {
      name: part["캐릭터 이름"].slice(0, 40),
      about: (part["소개"] || "").slice(0, 200),
      img: img && img[0],
      zip: zip[0],
      by: issue.user ? issue.user.login : "",
      url: "https://github.com/" + REPO + "/issues/" + Number(issue.number)
    };
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function link(cls, href, ko, en) {
    var a = el("a", cls);
    a.href = href;
    [["ko", ko], ["en", en]].forEach(function (t) {
      var s = el("span", "", t[1]);
      s.lang = t[0];
      a.appendChild(s);
    });
    return a;
  }
  function card(c) {
    var e = el("article", "pet");
    var pic = el("div", "pet-pic");
    if (c.img) {
      var i = el("img");
      i.src = c.img;
      i.alt = c.name;
      i.loading = "lazy";
      pic.appendChild(i);
    }
    e.appendChild(pic);
    e.appendChild(el("h3", "", c.name));
    if (c.by) e.appendChild(el("p", "by", "@" + c.by));
    if (c.about) e.appendChild(el("p", "", c.about));
    var row = el("div", "pet-links");
    row.appendChild(link("btn primary", c.zip, "ZIP 받기", "Download ZIP"));
    row.appendChild(link("", c.url, "글 보기", "View post"));
    e.appendChild(row);
    return e;
  }
  function state(name) {
    document.querySelectorAll("[data-state]").forEach(function (p) { p.hidden = p.dataset.state !== name; });
  }
  function show(list) {
    var board = document.getElementById("board");
    board.textContent = "";
    list.forEach(function (c) { board.appendChild(card(c)); });
    state(list.length ? "" : "empty");
  }

  var kept = null;
  try { kept = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
  if (kept && Date.now() - kept.at < KEEP) return show(kept.list);
  state("loading");
  fetch(API, { headers: { Accept: "application/vnd.github+json" } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (issues) {
      var list = issues.filter(function (i) { return !i.pull_request; }).map(parse).filter(Boolean);
      show(list);
      try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), list: list })); } catch (e) {}
    })
    .catch(function () { state("error"); });
})();
