/* Gallery page: reads window.GALLERY (made by tools/make_gallery.py) and shows it as a
   photo wall with filters, a "show more" button and a full-screen viewer. */
(function () {
  var items = (window.GALLERY || []).map(function (it, i) {
    it.i = i;
    return it;
  });
  var grid = document.getElementById("g-grid");
  if (!grid) return;
  var more = document.getElementById("g-more");
  var filters = document.getElementById("g-filters");
  var empty = document.getElementById("g-empty");
  var visCount = 0,
    STEP = 24,
    filter = "all",
    shown = 0,
    list = [];
  /* Preview mode (About page): data-rows="2" shows only the first 2 rows (3 on phones), no filters, link button. */
  var preview = parseInt(grid.getAttribute("data-rows"), 10) || 0;
  var limit = parseInt(grid.getAttribute("data-limit"), 10) || 0;
  if (preview) STEP = 1e9;

  function counts() {
    var p = items.filter(function (x) {
      return x.type === "photo";
    }).length;
    return { all: items.length, photo: p, video: items.length - p };
  }
  function buildFilters() {
    if (!filters) return;
    var c = counts();
    var defs = [
      ["all", "All"],
      ["photo", "Photos"],
      ["video", "Videos"],
    ];
    filters.innerHTML = defs
      .filter(function (d) {
        return d[0] === "all" || c[d[0]] > 0;
      })
      .map(function (d) {
        return (
          '<button type="button" class="chip-btn" data-f="' +
          d[0] +
          '" aria-pressed="' +
          (d[0] === filter) +
          '">' +
          d[1] +
          " <span>" +
          c[d[0]] +
          "</span></button>"
        );
      })
      .join("");
  }
  function ratio(it) {
    // width / height, with a sensible guess when unknown
    return it.w && it.h ? it.w / it.h : it.type === "video" ? 0.56 : 1.5;
  }
  function tile(it) {
    var cap = it.caption
      ? '<span class="g-cap">' + it.caption.replace(/</g, "&lt;") + "</span>"
      : "";
    var media =
      it.type === "video"
        ? '<video src="' +
          it.src +
          '#t=0.1" preload="metadata" muted playsinline></video><span class="g-play" aria-hidden="true"></span>'
        : '<img src="' +
          it.src +
          '" alt="' +
          (it.caption || "Club photo").replace(/"/g, "&quot;") +
          '" loading="lazy" decoding="async" />';
    return (
      '<button type="button" class="g-item" data-i="' +
      it.i +
      '" aria-label="Open ' +
      (it.type === "video" ? "video" : "photo") +
      " " +
      (it.i + 1) +
      '">' +
      media +
      cap +
      "</button>"
    );
  }
  function render(reset) {
    if (reset) {
      grid.innerHTML = "";
      shown = 0;
      list = items.filter(function (x) {
        return filter === "all" || x.type === filter;
      });
      if (limit) list = list.slice(0, limit);
    }
    var next = list.slice(shown, shown + STEP);
    grid.insertAdjacentHTML("beforeend", next.map(tile).join(""));
    shown += next.length;
    if (empty) empty.hidden = list.length > 0;
    layout();
  }

  /* ---- gap-free mosaic: pack tiles into rows that fill the full width exactly ---- */
  var ROW_MIX = [1.18, 0.86, 1, 0.92, 1.1, 0.84]; // rows alternate tall/short for a bento feel
  function layout() {
    var W = grid.clientWidth;
    if (!W) return;
    var phone = window.matchMedia("(max-width: 820px)").matches;
    var gap = phone ? 8 : 10,
      base = phone ? 150 : 250;
    var tiles = grid.children,
      n = tiles.length,
      all = shown >= list.length;
    var y = 0,
      k = 0,
      row = 0,
      visible = 0;
    var maxRows = preview ? preview + (phone ? 1 : 0) : 0;
    while (k < n) {
      if (maxRows && row >= maxRows) break;
      var target = base * ROW_MIX[row % ROW_MIX.length];
      var sum = 0,
        j = k,
        h;
      while (j < n) {
        sum += ratio(list[j]);
        j++;
        h = (W - gap * (j - k - 1)) / sum;
        if (h <= target) break; // row is full
      }
      var full = h <= target;
      if (!full) {
        // ran out of items before the row filled
        if (!all) break; // more are coming: hold these back for the next batch
        if (h > target * 2.5) {
          h = target;
        } // lone leftovers: keep a normal height, left aligned
      }
      var x = 0,
        used = 0;
      for (var m = k; m < j; m++) used += ratio(list[m]) * h;
      var scale =
        full || h <= target * 2.5 ? (W - gap * (j - k - 1)) / used : 1;
      for (m = k; m < j; m++) {
        var w = ratio(list[m]) * h * scale,
          t = tiles[m];
        t.hidden = false;
        t.style.cssText =
          "left:" +
          x.toFixed(1) +
          "px;top:" +
          y.toFixed(1) +
          "px;width:" +
          w.toFixed(1) +
          "px;height:" +
          h.toFixed(1) +
          "px";
        x += w + gap;
      }
      visible = j;
      y += h + gap;
      k = j;
      row++;
    }
    visCount = visible;
    for (var q = visible; q < n; q++) tiles[q].hidden = true;
    grid.style.height = Math.max(0, y - gap) + "px";
    if (!preview && more) {
      var left = list.length - visible;
      more.hidden = left <= 0;
      var span = more.querySelector("span");
      if (span) span.textContent = "Show more (" + left + " left)";
    }
  }
  var rz;
  window.addEventListener("resize", function () {
    clearTimeout(rz);
    rz = setTimeout(layout, 80);
  });

  if (filters)
    filters.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-f]");
      if (!b) return;
      filter = b.getAttribute("data-f");
      buildFilters();
      render(true);
    });
  if (more && !preview)
    more.addEventListener("click", function () {
      render(false);
    });
  var total = document.getElementById("g-total");
  if (total) total.textContent = items.length;

  /* ---- full-screen viewer ---- */
  var lb = document.getElementById("lb"),
    stage = document.getElementById("lb-stage"),
    lbCap = document.getElementById("lb-cap"),
    lbCount = document.getElementById("lb-count"),
    cur = -1,
    lastFocus = null;
  function show(k) {
    var seq = preview ? list.slice(0, visCount) : list;
    if (!seq.length) return;
    cur = (k + seq.length) % seq.length;
    var it = seq[cur];
    stage.innerHTML =
      it.type === "video"
        ? '<video src="' + it.src + '" controls autoplay playsinline></video>'
        : '<img src="' +
          it.src +
          '" alt="' +
          (it.caption || "Club photo").replace(/"/g, "&quot;") +
          '" />';
    lbCap.textContent = it.caption || "";
    lbCount.textContent = cur + 1 + " / " + seq.length;
  }
  function open(idx) {
    lastFocus = document.activeElement;
    var k = (preview ? list.slice(0, visCount) : list).findIndex(function (x) {
      return x.i === idx;
    });
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    show(k);
    document.getElementById("lb-close").focus();
  }
  function close() {
    lb.hidden = true;
    stage.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  grid.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest(".g-item");
    if (t) open(parseInt(t.getAttribute("data-i"), 10));
  });
  document.getElementById("lb-close").addEventListener("click", close);
  document.getElementById("lb-prev").addEventListener("click", function () {
    show(cur - 1);
  });
  document.getElementById("lb-next").addEventListener("click", function () {
    show(cur + 1);
  });
  lb.addEventListener("click", function (e) {
    if (e.target === lb || e.target === stage) close();
  });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(cur - 1);
    else if (e.key === "ArrowRight") show(cur + 1);
  });
  var tx = null;
  lb.addEventListener(
    "touchstart",
    function (e) {
      tx = e.touches[0].clientX;
    },
    { passive: true },
  );
  lb.addEventListener("touchend", function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx;
    tx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });

  buildFilters();
  render(true);
})();
