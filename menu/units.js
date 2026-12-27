/* Wick Clocks' menu: after the kit's menu.js has listed the lessons, a card for each unit, this makes two kinds of page:

   - the three units, each with an hourglass for how much of it is done
   - one unit's lessons, in the unit's own style: cards outdoors, clocks on shelves, or places round a big clock whose short hand
     points to the lesson the learner is at, and rests on "Next"

   The pictures are drawn by tools/pictures.py (menu/pictures/). The units that aren't showing are taken out of the page, so the
   kit's keys only reach the one that is. On a phone every unit is a list (menu/look.css). */
(function () {
  "use strict";
  var t = EduGame.t, KEEP = "wick.unit";
  var STYLE = { intro: "intro", reading: "shelves", using: "dial" };      // each unit's data-unit on the menu
  function $(id) { return document.getElementById(id); }
  function make(tag, cls, parent, words) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (words) e.textContent = words;
    if (parent) parent.appendChild(e);
    return e;
  }
  function picture(name, cls, parent) {
    var img = make("img", cls, parent);
    img.alt = "";
    img.src = "menu/pictures/" + name + ".svg";
    return img;
  }
  function still() { return !!window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }

  // ---- The hourglass: the same sand, moved from the top to the bottom as a unit's lessons are done -----------

  var glasses = 0;
  function hourglass(part) {
    var cx = 70, a = 22.88, b = 253.12, tall = 260, half = 44.64, neck = 4.34, m = (a + b) / 2, id = "sand" + (glasses += 1), i, u;
    function curve(p, u) { var v = 1 - u; return v * v * v * p[0] + 3 * u * v * v * p[1] + 3 * u * u * v * p[2] + u * u * u * p[3]; }
    var side = [];                                 // the top half: [y, half its width]
    for (i = 0; i <= 200; i++) { u = i / 200; side.push([curve([a, a + tall * 0.24, m - tall * 0.12, m], u), curve([half, half, neck, neck], u)]); }
    function level(list, amount) {                 // how far along the list that much sand reaches
      for (var s = 0, k = 1; k < list.length; k++) {
        s += Math.abs(list[k][0] - list[k - 1][0]) * (list[k][1] + list[k - 1][1]) / 2;
        if (s >= amount) return list[k][0];
      }
      return list[list.length - 1][0];
    }
    var full = side.filter(function (p) { return p[0] >= a + tall * 0.07; }), all = 0;
    for (i = 1; i < full.length; i++) all += (full[i][0] - full[i - 1][0]) * (full[i][1] + full[i - 1][1]) / 2;
    var shape = "M" + (cx - half) + " " + a + "C" + (cx - half) + " 85.28 " + (cx - neck) + " 106.8 " + (cx - neck) + " " + m + "C" + (cx - neck) + " 169.2 " + (cx - half) + " 190.72 " + (cx - half) + " " + b
      + "H" + (cx + half) + "C" + (cx + half) + " 190.72 " + (cx + neck) + " 169.2 " + (cx + neck) + " " + m + "C" + (cx + neck) + " 106.8 " + (cx + half) + " 85.28 " + (cx + half) + " " + a + "z";
    var sand = "", y;
    if (part < 1) {
      y = level(side.slice().reverse(), all * (1 - part));
      sand += "M0 " + (y - 2).toFixed(1) + "Q70 " + (y + (part ? 6 : 0)).toFixed(1) + " 140 " + (y - 2).toFixed(1) + "V" + m + "H0z";
    }
    if (part > 0) {
      y = level(side.map(function (p) { return [a + b - p[0], p[1]]; }), all * part);
      sand += "M0 254V" + (y + 7).toFixed(1) + "Q70 " + (y - 13).toFixed(1) + " 140 " + (y + 7).toFixed(1) + "V254z";
      if (part < 1) sand += "M67.6 134h4.8V" + y.toFixed(1) + "h-4.8z";
    }
    var box = make("span", "hourglass"), copper = 'fill="url(#' + id + 'c)" stroke="#391812"';
    box.setAttribute("aria-hidden", "true");
    // The markup is all from this file: shapes and numbers, no words.
    box.innerHTML = '<svg viewBox="0 0 140 276" focusable="false"><defs><linearGradient id="' + id + 'c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3a878"/><stop offset=".22" stop-color="#d9814f"/><stop offset=".55" stop-color="#b85f33"/><stop offset="1" stop-color="#8f3f1c"/></linearGradient>'
      + '<clipPath id="' + id + 'g"><path d="' + shape + '"/></clipPath></defs>'
      + [12.3, 119].map(function (x) { return '<rect x="' + x + '" y="22" width="8.7" height="232" ' + copper + ' stroke-width="5"/>'; }).join("")
      + '<path d="' + shape + '" fill="#dcebe9" stroke="#391812" stroke-width="10" stroke-linejoin="round" paint-order="stroke"/>'
      + '<g clip-path="url(#' + id + 'g)"><path d="' + sand + '" fill="#f2b84b"/><path d="M37 27C38 59 48 83 57 98" stroke="#fff" stroke-width="5.6" fill="none" stroke-linecap="round" opacity=".75"/></g>'
      + [8, 253.1].map(function (y) { return '<rect x="8" y="' + y + '" width="124" height="14.9" rx="5" ' + copper + ' stroke-width="10" paint-order="stroke"/>'; }).join("") + "</svg>";
    return box;
  }

  // ---- The big clock of the third unit ----------------------------------------------------------------------------

  var angle = 0, rest = 0, home = 0, shortHand = null;
  /** The short hand to the nth lesson: the short way round, and clockwise when both ways are as long. */
  function turn(n) {
    clearTimeout(home);
    var d = ((n * 60 - angle) % 360 + 360) % 360;
    angle += d > 180 ? d - 360 : d;
    if (shortHand) shortHand.style.transform = "rotate(" + angle + "deg)";
  }
  function leave() { clearTimeout(home); home = setTimeout(function () { turn(rest); }, 600); }   // straight on to another lesson, if there is one
  function bigClock(items) {
    var marks = "", i, box = make("div", "dial");
    for (i = 0; i < 60; i++) {
      marks += '<path class="' + (i % 5 ? "small" : "") + (i % 10 ? "" : " lesson") + '" transform="rotate(' + i * 6 + ')" d="M0-362v' + (i % 5 ? 10 : 18) + '"/>';
    }
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = '<svg viewBox="-396 -396 792 792" focusable="false"><defs><linearGradient id="dialRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3a878"/><stop offset=".22" stop-color="#d9814f"/><stop offset=".55" stop-color="#b85f33"/><stop offset=".85" stop-color="#8f3f1c"/><stop offset="1" stop-color="#b85f33"/></linearGradient>'
      + '<radialGradient id="dialFace" cx=".42" cy=".36" r=".75"><stop class="face-1" offset="0"/><stop class="face-2" offset=".7"/><stop class="face-3" offset="1"/></radialGradient></defs>'
      + '<circle r="394" fill="#391812"/><circle r="388" fill="url(#dialRim)"/><circle r="373" fill="#391812"/><circle r="369" fill="url(#dialFace)"/><g class="marks">' + marks + "</g>"
      + '<g class="hands"><g class="long"><path d="M0 26V-128" stroke-width="9"/><path d="M-10-120L0-152L10-120L0-128z" stroke-width="4"/></g>'
      + '<g class="short"><path d="M0 24V-72" stroke-width="15"/><path d="M-19-66L0-112L19-66L0-76z" stroke-width="5"/></g><circle class="cap" r="15"/><circle r="6" fill="#f3c9a0"/></g></svg>';
    shortHand = box.querySelector(".short");
    items.forEach(function (button, n) {
      button.addEventListener("mouseenter", function () { turn(n); });
      button.addEventListener("focus", function () { turn(n); });
      button.addEventListener("mouseleave", leave);
      button.addEventListener("blur", leave);
      // A finger can't point first: the hand goes there, and then the lesson opens
      var touched = false, ready = false;
      button.addEventListener("pointerdown", function (e) { touched = e.pointerType === "touch"; });
      button.addEventListener("click", function (e) {
        if (!touched || ready || still()) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        ready = true;
        turn(n);
        setTimeout(function () { button.click(); ready = false; }, 350);
      }, true);
    });
    return box;
  }

  // ---- The pages -------------------------------------------------------------------------------------------------------

  EduGame.ready().then(function (info) {
    var site = EduGame.site(), holder = $("egMenuCards"), results = info.results || {}, units = {};
    if (!site) return;
    var ids = site.menu.groups.map(function (g) { return g.id; });
    var cards = [].filter.call(holder.children, function (c) { return c.className.indexOf("eg-menu-card") >= 0; });
    var scene = window.WickScene.make({ sky: $("scene"), menu: true });

    function time(seconds) {
      var s = Math.round(seconds || 0);
      return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60;
    }
    /** A lesson's button: its picture, name, what it's about, and how it went. */
    function dress(button, pkg) {
      var next = button.classList.contains("next"), review = !!pkg.config.menu.review, r = results[pkg.config.level];
      button.textContent = "";
      button.setAttribute("data-lesson", pkg.id);
      if (pkg.done && EduGame.look) button.appendChild(EduGame.look.badge());
      picture(pkg.id, "", make("span", "pic", button));
      var words = make("span", "about", button), name = make("span", "name", words);
      if (review) {
        var star = make("span", "eg-symbol star", name, "★");
        star.setAttribute("aria-hidden", "true");
      }
      name.appendChild(document.createTextNode(review ? t("menu." + pkg.id.replace("-", "_")) : pkg.title));
      if (pkg.description) make("span", "what", words, pkg.description);
      make("span", "status", words, r ? t("best", { right: r.right, total: 10, time: time(r.time) }) : next ? t("kit.menu_next") : t("menu.not_played"));
      if (r && next) make("span", "status", words, t("kit.menu_next"));
    }

    ids.forEach(function (id, n) {
      var lessons = site.packages.filter(function (p) { return p.config.menu.group === id; }), card = cards[n];
      var done = lessons.filter(function (p) { return p.done; }).length, count = t("kit.menu_done", { n: done, total: lessons.length });
      var items = [].slice.call(card.querySelectorAll(".eg-menu-item"));
      items.forEach(function (button, k) { dress(button, lessons[k]); });
      var next = items.map(function (b) { return b.classList.contains("next"); }).indexOf(true);
      units[id] = { card: card, n: n, part: done / lessons.length, count: count, next: next };
      if (id === "using") {
        rest = Math.max(0, next);
        card.insertBefore(bigClock(items), card.firstChild);
        angle = rest * 60;
        shortHand.style.transform = "rotate(" + angle + "deg)";
      }

      var b = make("button", "unit unit-" + id + (done === lessons.length ? " done" : "") + (next >= 0 ? " next" : ""), $("units"));
      b.type = "button";
      if (done === lessons.length && EduGame.look) b.appendChild(EduGame.look.badge());
      picture(id === "using" ? "time-zones" : id === "intro" && window.innerWidth <= 760 ? "measuring-time" : "unit-" + id, "", make("span", "pic", b));
      var words = make("span", "about", b);
      make("span", "kind", words, t("menu.unit", { n: n + 1 }));
      make("span", "name", words, t("menu." + id + "_heading"));
      make("span", "what", words, t("menu." + id + "_about"));
      make("span", "many", words, t("menu.lessons", { n: lessons.length - 1 }));
      var sand = make("span", "sand", b);
      sand.appendChild(hourglass(done / lessons.length));
      make("span", "count", sand, count);
      b.addEventListener("click", function () { show(id, true); });
      units[id].button = b;
    });
    EduGame.arrowNav($("units"), "button.unit");

    /** One unit's lessons, or (null) the three units. */
    function show(id, chosen) {
      var u = units[id], was = document.body.getAttribute("data-open");
      while (holder.firstChild) holder.removeChild(holder.firstChild);
      if (u) holder.appendChild(u.card);
      document.body.setAttribute("data-open", id || "");
      document.body.setAttribute("data-view", u ? "unit" : "units");
      document.body.setAttribute("data-unit", u ? STYLE[id] : "intro");
      $("unitNumber").textContent = u ? t("menu.unit", { n: u.n + 1 }) : "";
      $("unitTitle").textContent = u ? t("menu." + id + "_heading") : t("menu.learn");
      $("sand").textContent = "";
      if (u) {
        $("sand").appendChild(hourglass(u.part));
        make("span", "count", $("sand"), u.count);
      }
      EduGame.setBack(u ? { label: "menu.units", run: function () { show(null, true); } } : null);
      scene.unit(u && id !== "intro" ? "none" : "intro");
      scene.learn();
      scene.fit();
      if (!chosen) return;
      try { window.sessionStorage.setItem(KEEP, id || ""); } catch (e) { /* storage blocked */ }
      window.scrollTo(0, 0);
      if (u) $("unitTitle").focus();
      else if (units[was]) units[was].button.focus();
    }
    // Back from a lesson, the unit it's in. The first time, the three units.
    var last = null;
    try { last = window.sessionStorage.getItem(KEEP); } catch (e) { /* storage blocked */ }
    show(units[last] ? last : null);
    if (EduGame.look) EduGame.look.face($("mascot"), "waiting", true);
  });
})();
