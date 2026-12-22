/* Behavior shared by every page: altimeter + stars, timeline progress,
   mobile menu and the glass-card hover glow. */
(function () {
  function readout() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    var h = 1 - p; // 1 at the top of the page, 0 at the bottom
    var alt = Math.round(h * 1000) * 10; // 10,000 ft at the top, 0 ft at the bottom
    var a = document.getElementById("alt");
    var ar = document.getElementById("altread");
    if (a) a.textContent = alt.toLocaleString("en-US");
    if (ar) ar.style.setProperty("--p", (h * 100).toFixed(1) + "%");
    document.documentElement.style.setProperty(
      "--sp",
      Math.min(1, 0.2 + h * 0.9).toFixed(2),
    );
    timeline();
  }

  // Timeline page: the green line fills and the dots light up as you scroll.
  function timeline() {
    var ol = document.querySelector(".tl");
    if (!ol) return;
    var r = ol.getBoundingClientRect();
    var line = window.innerHeight * 0.6;
    ol.style.setProperty(
      "--tpn",
      Math.min(1, Math.max(0, (line - r.top) / r.height)).toFixed(3),
    );
    for (var i = 0; i < ol.children.length; i++) {
      ol.children[i].classList.toggle(
        "done",
        ol.children[i].getBoundingClientRect().top + 30 < line,
      );
    }
  }

  // Mobile menu
  var btn = document.getElementById("menuBtn");
  var tabsEl = document.getElementById("tabs");
  function setMenu(open) {
    if (!btn || !tabsEl) return;
    tabsEl.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (btn) {
    btn.addEventListener("click", function () {
      setMenu(btn.getAttribute("aria-expanded") !== "true");
    });
    tabsEl.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest(".pill")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
  }

  var tick = false;
  window.addEventListener(
    "scroll",
    function () {
      if (!tick) {
        tick = true;
        requestAnimationFrame(function () {
          tick = false;
          readout();
        });
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", readout);

  // Glow that follows the cursor on glass cards
  document.addEventListener(
    "pointermove",
    function (e) {
      var g = e.target && e.target.closest ? e.target.closest(".glass") : null;
      if (!g) return;
      var r = g.getBoundingClientRect();
      g.style.setProperty("--mx", e.clientX - r.left + "px");
      g.style.setProperty("--my", e.clientY - r.top + "px");
    },
    { passive: true },
  );

  readout();
})();
