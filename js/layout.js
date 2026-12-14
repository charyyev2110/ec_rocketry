/* Shared parts of every page: header/menu, footer, altimeter and the mobile Donate bar.
   Edit them here once and every page updates.
   To add a page: add one line to NAV, then create the page file (copy an existing one). */
(function () {
  var DONATE = "https://secure.qgiv.com/event/1157084/";

  // [page id (matches <body data-page="...">), file, label]
  var NAV = [
    ["home", "index.html", "Home"],
    ["timeline", "timeline.html", "Timeline"],
    ["about", "about.html", "About"],
    ["teams", "teams.html", "Teams"],
    ["investors", "investors.html", "Investors"],
    ["results", "irec-2025.html", "IREC 2025"],
  ];

  var ARROW =
    '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var ROCKET =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1c3 3 4.5 7 4.5 11v5h-9v-5C7.5 8 9 4 12 1z" fill="#3ddc7a"/><path d="M7.5 13L3 18v3l4.5-2zM16.5 13l4.5 5v3l-4.5-2z" fill="#a3b4da"/><circle cx="12" cy="9" r="1.8" fill="#040a1c"/></svg>';

  var current = document.body.getAttribute("data-page") || "home";

  var links = NAV.map(function (n) {
    var cur = n[0] === current ? ' aria-current="page"' : "";
    return '<li><a href="' + n[1] + '"' + cur + ">" + n[2] + "</a></li>";
  }).join("");

  var header =
    '<div class="grain" aria-hidden="true"></div>' +
    '<div class="stars" aria-hidden="true"></div>' +
    '<div class="stars s2" aria-hidden="true"></div>' +
    '<header class="hdr"><div class="wrap"><nav class="pill" aria-label="Main">' +
    '<a class="brand" href="index.html">' + ROCKET +
    '<span class="bt"><b>Edmonds Rocketry Club</b><small>Edmonds College &middot; Lynnwood, WA</small></span></a>' +
    '<ul class="tabs" id="tabs">' + links +
    '<li class="m-only"><a class="give" href="' + DONATE + '" target="_blank" rel="noopener">Donate</a></li></ul>' +
    '<a class="give" href="' + DONATE + '" target="_blank" rel="noopener">Donate</a>' +
    '<button class="menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="tabs" aria-label="Menu"><span></span><span></span><span></span></button>' +
    "</nav></div></header>";

  var footer =
    '<footer class="foot">' +
    '<img class="foot-bg" src="img/launch-footer.jpg" alt="A rocket climbing on a trail of white smoke above spectators at a launch field" loading="lazy" />' +
    '<div class="foot-shade"></div>' +
    '<div class="wrap foot-inner">' +
    '<div class="foot-cta"><p class="eyebrow">Help us reach the sky</p>' +
    '<h2>Dream big. <span class="grad">Fly high.</span></h2>' +
    '<p class="lead">Your gift builds the rocket, pays for test flights and takes our team to IREC 2027.</p>' +
    '<div class="btns"><a class="btn go" href="' + DONATE + '" target="_blank" rel="noopener">Donate on Qgiv ' + ARROW + "</a>" +
    '<a class="btn ghost" href="investors.html">See giving levels</a></div></div>' +
    '<div class="foot-cols">' +
    '<div class="foot-brand"><b>Edmonds Rocketry Club</b>' +
    "<p>A student club at Edmonds College, building and launching rockets in Lynnwood, Washington.</p>" +
    "<address>20000 68th Ave. W<br />Lynnwood, WA 98036</address></div>" +
    '<div><h4>Explore</h4><ul>' +
    '<li><a href="index.html">Home</a></li><li><a href="timeline.html">Timeline</a></li>' +
    '<li><a href="about.html">About</a></li><li><a href="teams.html">Teams</a></li>' +
    '<li><a href="irec-2025.html">IREC 2025</a></li></ul></div>' +
    '<div><h4>Support</h4><ul>' +
    '<li><a href="' + DONATE + '" target="_blank" rel="noopener">Donate on Qgiv</a></li>' +
    '<li><a href="investors.html">Giving levels</a></li>' +
    '<li><a href="investors.html#sponsor-contact">Sponsors and contact</a></li></ul></div></div>' +
    '<div class="foot-base"><span>Edmonds Rocketry Club, a student club at Edmonds College</span>' +
    "<span>Student-run site, not the official college website.</span></div>" +
    "</div></footer>" +
    '<div class="alt-read" id="altread" aria-hidden="true">Alt <b><span id="alt">0</span> ft</b><i></i></div>' +
    '<div class="dock"><a class="btn go" href="' + DONATE + '" target="_blank" rel="noopener">Donate to the team ' + ARROW + "</a></div>";

  document.getElementById("site-header").outerHTML = header;
  document.getElementById("site-footer").outerHTML = footer;
})();
