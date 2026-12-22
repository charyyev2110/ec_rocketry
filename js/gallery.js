/* Gallery page: reads window.GALLERY (made by tools/make_gallery.py) and shows it as a
   photo wall with filters, a "show more" button and a full-screen viewer. */
(function () {
  var items = (window.GALLERY || []).map(function (it, i) { it.i = i; return it; });
  var grid = document.getElementById("g-grid");
  if (!grid) return;
  var more = document.getElementById("g-more");
  var filters = document.getElementById("g-filters");
  var empty = document.getElementById("g-empty");
  var STEP = 24, filter = "all", shown = 0, list = [];

  function counts() {
    var p = items.filter(function (x) { return x.type === "photo"; }).length;
    return { all: items.length, photo: p, video: items.length - p };
  }
  function buildFilters() {
    var c = counts();
    var defs = [["all", "All"], ["photo", "Photos"], ["video", "Videos"]];
    filters.innerHTML = defs.filter(function (d) { return d[0] === "all" || c[d[0]] > 0; }).map(function (d) {
      return '<button type="button" class="chip-btn" data-f="' + d[0] + '" aria-pressed="' + (d[0] === filter) + '">' + d[1] + ' <span>' + c[d[0]] + "</span></button>";
    }).join("");
  }
  function shape(it) {
    if (!it.w || !it.h) return it.type === "video" ? "g-p" : "g-l";   // size unknown: guess
    var r = it.w / it.h;
    return r < 0.85 ? "g-p" : r > 1.25 ? "g-l" : "g-s";
  }
  function tile(it, k) {
    var cap = it.caption ? '<span class="g-cap">' + it.caption.replace(/</g, "&lt;") + "</span>" : "";
    var media = it.type === "video"
      ? '<video src="' + it.src + '#t=0.1" preload="metadata" muted playsinline></video><span class="g-play" aria-hidden="true"></span>'
      : '<img src="' + it.src + '" alt="' + (it.caption || "Club photo").replace(/"/g, "&quot;") + '" loading="lazy" decoding="async" />';
    return '<button type="button" class="g-item ' + shape(it) + (k % 8 === 0 ? " g-big" : "") + '" data-i="' + it.i + '" aria-label="Open ' + (it.type === "video" ? "video" : "photo") + " " + (it.i + 1) + '">' + media + cap + "</button>";
  }
  function render(reset) {
    if (reset) { grid.innerHTML = ""; shown = 0; list = items.filter(function (x) { return filter === "all" || x.type === filter; }); }
    var next = list.slice(shown, shown + STEP);
    var base = shown;
    grid.insertAdjacentHTML("beforeend", next.map(function (it, j) { return tile(it, base + j); }).join(""));
    shown += next.length;
    var left = list.length - shown;
    more.hidden = left <= 0;
    var span = more.querySelector("span");
    if (span) span.textContent = "Show more (" + left + " left)";
    if (empty) empty.hidden = list.length > 0;
  }
  filters.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-f]");
    if (!b) return;
    filter = b.getAttribute("data-f");
    buildFilters();
    render(true);
  });
  more.addEventListener("click", function () { render(false); });

  /* ---- full-screen viewer ---- */
  var lb = document.getElementById("lb"), stage = document.getElementById("lb-stage"),
      lbCap = document.getElementById("lb-cap"), lbCount = document.getElementById("lb-count"), cur = -1, lastFocus = null;
  function show(k) {
    var seq = list; if (!seq.length) return;
    cur = (k + seq.length) % seq.length;
    var it = seq[cur];
    stage.innerHTML = it.type === "video"
      ? '<video src="' + it.src + '" controls autoplay playsinline></video>'
      : '<img src="' + it.src + '" alt="' + (it.caption || "Club photo").replace(/"/g, "&quot;") + '" />';
    lbCap.textContent = it.caption || "";
    lbCount.textContent = (cur + 1) + " / " + seq.length;
  }
  function open(idx) {
    lastFocus = document.activeElement;
    var k = list.findIndex(function (x) { return x.i === idx; });
    lb.hidden = false; document.body.style.overflow = "hidden"; show(k);
    document.getElementById("lb-close").focus();
  }
  function close() {
    lb.hidden = true; stage.innerHTML = ""; document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  grid.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest(".g-item");
    if (t) open(parseInt(t.getAttribute("data-i"), 10));
  });
  document.getElementById("lb-close").addEventListener("click", close);
  document.getElementById("lb-prev").addEventListener("click", function () { show(cur - 1); });
  document.getElementById("lb-next").addEventListener("click", function () { show(cur + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target === stage) close(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(cur - 1);
    else if (e.key === "ArrowRight") show(cur + 1);
  });
  var tx = null;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });

  /* row height follows the real grid width so tiles keep good proportions on any screen */
  function sizeRows() {
    var w = grid.clientWidth, phone = window.matchMedia("(max-width: 820px)").matches;
    var gap = phone ? 8 : 10, cols = phone ? 4 : 6;
    var col = (w - gap * (cols - 1)) / cols;
    grid.style.setProperty("--u", (col * (phone ? 0.68 : 0.5)).toFixed(1) + "px");
  }
  window.addEventListener("resize", sizeRows);
  sizeRows();

  buildFilters();
  render(true);
})();
