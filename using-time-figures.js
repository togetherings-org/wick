/* The drawings in the "Using time" lessons (using-time.js). figures.js says how a drawing works; this adds to it:
     {type: "passing", time: 200, start: 180}                a clock with hands, and how much time has gone by
     {type: "jumps", stops: [835, 860], as: "24", back: true}   times, and how long from each to the next
     {type: "table", caption, head, rows}                       a timetable, or another table: its cells are words
     {type: "both", parts: [...]}                               drawings one under the other
     {type: "buses", now: 600, list: [...], stop: "market"}     the next bus after a time the learner moves
     {type: "map", time: 720, cities: [...], clocks: true}      the world by day and night, at a time in UTC
     {type: "shift", time: 1170}, {type: "seasons", ...}        clocks that buttons move for summer and winter
     {type: "daylight"}                                         how long it's light in summer and in winter */
(function () {
  "use strict";
  var F = window.WickFigures, L = window.WickLessons, U = window.WickUsingTime;

  function make(tag, cls, parent, words) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (words !== undefined) e.textContent = words;
    if (parent) parent.appendChild(e);
    return e;
  }

  // The land, one unit to a degree, from 180 degrees west and 80 degrees north. From Natural Earth (public domain),
  // made simpler, with no borders. The map is flat, with every hour's difference 15 units wide.
  var LAND = "M162 65L164 63L163 59L164 56L167 52L170 50L171 47L174 44L173 43L171 43L171 37L178 36L179 34L175 31L181 29L174 30L175 29L175 26L177 26L174 25L174 22L177 21L177 22L178 22L177 24L182 27L182 29L185 27L188 26L189 23L191 22L191 24L192 23L190 21L186 21L185 18L199 10L208 9L224 14L223 11L226 12L226 13L234 11L240 12L241 10L249 12L247 9L250 7L253 8L253 11L254 12L252 14L255 12L253 9L255 7L260 8L260 6L283 2L273 0L280 0L280 1L285 1L285 2L287 3L294 4L291 6L307 6L311 9L312 8L319 8L320 7L322 6L333 9L339 9L341 11L350 11L350 10L360 11L360 15L358 16L359 18L354 18L350 20L344 20L342 22L343 22L342 25L337 29L336 23L344 18L340 20L339 18L337 19L335 20L335 21L322 21L316 25L321 27L323 26L325 31L323 31L324 34L322 34L321 28L318 34L315 37L310 38L308 40L310 43L309 45L306 46L307 43L305 42L305 41L301 41L302 39L298 41L300 43L302 43L299 45L302 48L302 52L297 56L291 59L291 60L290 62L289 61L290 60L289 59L286 60L289 65L289 68L285 71L285 70L280 67L279 70L283 75L284 79L283 79L286 83L286 86L296 88L295 89L285 87L275 75L278 75L282 78L278 72L279 69L278 64L274 64L274 62L271 57L267 59L260 64L260 70L258 72L253 64L253 59L250 59L246 55L237 54L237 53L233 53L230 50L228 50L232 56L234 56L236 54L237 56L240 58L235 63L223 68L224 70L231 68L231 69L228 76L219 85L221 91L220 96L215 100L215 104L213 106L213 108L210 111L206 114L198 114L198 112L195 107L194 102L192 98L194 91L192 85L189 81L189 76L186 76L184 74L172 76L167 72zM228 36L230 40L229 42L234 43L233 37L230 35L233 35L233 33L228 34zM214 52L218 61L223 67L223 63L218 56L215 52zM208 38L218 39L222 38L217 35L213 35L211 33L209 35zM175 44L178 45L181 43L191 43L190 46L199 50L202 47L209 49L214 49L216 44L215 43L208 43L205 39L203 40L204 42L202 44L199 38L193 34L193 36L199 40L197 40L197 41L195 43L192 42L196 42L195 40L189 36L183 37L179 42zM193 25L200 26L201 25L202 23L204 23L204 20L201 19L201 17L205 14L202 14L198 17L197 19L199 20L196 24zM322 34L325 36L326 37L322 38L322 41L320 45L312 47L310 49L309 47L319 42L320 37zM346 126L353 120L355 121L354 120L355 117L353 114L356 118L359 118L351 126zM293 106L294 102L301 100L306 94L309 95L311 92L312 92L312 91L317 92L316 95L321 97L323 91L326 99L331 102L334 108L330 117L326 119L321 118L319 116L317 115L317 114L316 115L311 112L297 115L295 114L296 112zM310 81L314 81L315 83L318 82L325 84L331 91L328 90L325 88L323 89L318 88L319 87L318 85L313 84zM300 64L301 61L302 61L302 66L304 66L306 69L304 69L303 71L306 71L305 74L304 72L302 73L303 71L302 68L304 69L305 68L302 66L301 68zM299 83L301 79L305 79L304 80L300 80L301 81L303 81L302 82L303 85L301 84L300 86zM289 80L297 73L299 75L297 77L299 79L298 79L296 84L290 83zM231 8L236 5L249 3L238 6L236 8L238 9zM223 102L224 96L228 95L229 92L231 95L227 105L224 105zM190 0L193 0L207 0L202 1L205 2L201 2L200 1L196 3zM156 14L165 13L166 15L161 17L157 16zM107 2L113 1L112 0L162 0L160 1L162 3L160 3L161 6L158 7L158 10L140 15L137 17L137 20L135 20L132 19L128 16L126 13L129 10L125 10L126 9L124 8L125 7L123 5L119 4L111 4zM12 14L16 13L13 12L14 11L23 9L43 11L52 9L63 11L61 8L57 9L54 8L56 6L55 6L58 6L72 8L72 7L76 7L76 9L79 10L75 12L81 12L81 11L80 11L83 10L85 6L83 5L85 4L86 6L90 6L86 8L93 13L94 10L90 9L90 8L93 6L88 5L86 4L83 3L84 2L81 1L94 4L95 4L90 4L92 2L87 2L83 0L109 0L105 1L102 2L102 3L99 4L100 5L94 6L94 7L102 6L112 10L112 12L118 13L116 15L112 14L115 16L115 17L114 17L114 18L106 16L101 15L105 15L107 13L105 12L103 13L103 11L101 10L99 10L99 13L94 14L100 16L96 18L98 17L93 17L93 14L87 18L85 21L88 23L98 25L98 27L100 29L101 27L100 25L103 23L101 21L103 20L102 18L110 19L111 21L112 22L115 20L119 24L124 27L124 30L127 31L127 32L126 33L121 32L122 29L118 30L118 31L114 30L113 31L116 31L115 33L118 34L119 33L120 34L115 37L113 35L110 36L110 38L106 40L104 44L99 49L100 55L96 50L86 50L83 53L83 59L86 62L89 61L90 59L93 58L92 64L97 65L96 69L99 71L100 70L103 71L108 68L109 69L110 68L115 70L119 69L119 71L123 74L129 76L130 80L140 83L144 85L145 87L141 93L139 102L132 105L131 109L126 114L122 115L123 116L122 118L118 119L118 121L115 121L117 123L113 126L114 127L111 131L112 134L115 135L109 135L105 132L105 127L104 127L107 123L106 123L106 117L109 112L110 100L108 97L104 95L99 86L100 83L99 81L103 76L101 71L99 73L94 70L92 67L76 62L74 60L74 57L65 48L71 57L68 55L65 52L66 51L63 47L59 45L56 41L55 32L52 30L52 28L46 22L33 19L28 21L28 20L26 21L26 22L28 22L27 23L25 22L15 26L22 22L13 20L15 20L14 18L15 17L19 16zM57 4L64 2L64 4L70 4L70 3L74 5L66 6L62 5L63 3zM0 11L8 13L10 14L7 16L1 14L0 15z";

  function button(row, words, run, pressed) {
    var b = make("button", "small" + (pressed ? "" : " quiet"), row, words);
    b.type = "button";
    if (pressed !== undefined) b.setAttribute("aria-pressed", pressed ? "true" : "false");
    b.addEventListener("click", run);
    return b;
  }
  /** Part of a drawing again, after a button in it was pressed, with the keyboard still on that button. */
  function redo(holder, f, tr, kept, draw, n) {
    holder.textContent = "";
    draw(holder, f, tr, kept);
    holder.querySelectorAll("button")[n].focus();
    EduGame.say([].map.call(holder.querySelectorAll("[role=img]"), function (e) { return e.getAttribute("aria-label"); }).join(" "));
  }

  // ---- A clock with hands ---------------------------------------------------------------------------

  function passing(holder, f, tr) {
    var c = WickClock.make(make("div", "fig-clock", holder), { words: tr });
    c.help(true);
    c.since(f.start);
    c.set(f.time);
    make("p", "fig-said", holder, tr("fig.gone_by", { time: gone(f, tr) }));
  }
  function gone(f, tr) { return L.text({ minutes: (f.time - f.start + 720) % 720 }, tr); }

  // ---- Times, and the jumps between them ---------------------------------------------------------------
  // A list from the first time to the last. When a plan is worked out backwards, the arrows point up from the last.

  function jumps(holder, f, tr) {
    var list = make("ol", "fig-jumps" + (f.back ? " fig-back" : ""), holder);
    f.stops.forEach(function (t, i) {
      var li = make("li", (f.back ? i === f.stops.length - 1 : i === 0) ? "from" : null, list);
      var time = L.sayTime(L.wrap(t), f.as, tr);
      make("b", null, li, f.names ? tr("fig.at", { time: time, city: tr("city." + f.names[i]) }) : time);
      if (i === f.stops.length - 1) return;
      var leg = make("span", "leg" + (f.skip === i ? " skipped" : ""), li);
      make("i", null, leg, f.back ? "↑" : "↓").setAttribute("aria-hidden", "true");
      var d = L.text({ minutes: f.stops[i + 1] - t }, tr);
      make("span", null, leg, f.skip === i ? tr("fig.skipped", { d: d }) : f.names ? "+ " + d : d);
    });
  }

  // ---- Tables ----------------------------------------------------------------------------------------------

  function table(holder, f, tr) {
    var box = make("div", "fig-table", holder), t = make("table", null, box);
    make("caption", null, t, L.text(f.caption, tr));
    if (f.head) {
      var tr1 = make("tr", null, make("thead", null, t));
      f.head.forEach(function (x) { make("th", null, tr1, L.text(x, tr)).setAttribute("scope", "col"); });
    }
    var body = make("tbody", null, t);
    f.rows.forEach(function (r) {
      var row = make("tr", null, body);
      r.forEach(function (x, i) {
        // A row's first cell names it, unless the table is only times
        var names = i === 0 && r.length > 1 && x.time === undefined, cell = make(names ? "th" : "td", null, row, L.text(x, tr));
        if (names) cell.setAttribute("scope", "row");
      });
    });
    return t;
  }
  function both(holder, f, tr) {
    f.parts.forEach(function (p) { F.draw(make("div", null, holder), p, tr); });
  }

  function next(f) { return f.list.filter(function (t) { return t > f.now; })[0]; }
  function buses(holder, f, tr) {
    F.draw(make("div", null, holder), { type: "digital", time: f.now, as: "24" }, tr);
    var t = table(holder, { caption: { w: "table.buses_to", v: { place: { w: "to." + f.stop } } }, rows: f.list.map(function (x) { return [{ time: x, as: "24" }]; }) }, tr);
    [].forEach.call(t.querySelectorAll("tbody tr"), function (row, i) {
      if (f.list[i] <= f.now) row.className = "past";
      else if (f.list[i] === next(f)) {
        row.className = "next";
        make("span", "note", row.firstChild, tr("fig.next_bus"));
      }
    });
  }

  // ---- The world -------------------------------------------------------------------------------------------------

  // Where the sun is overhead, in degrees east, at a time in UTC. As at the equinoxes, light and dark are halves.
  function sunAt(utc) { return (720 - utc) / 4; }
  function isLight(city, utc) {
    var far = Math.abs(((U.CITIES[city][1] - sunAt(utc)) % 360 + 540) % 360 - 180);
    return far < 90;
  }
  function map(holder, f, tr) {
    var inside = '<rect class="f-sea" width="360" height="136"/><path class="f-land" fill-rule="evenodd" d="' + LAND + '"/>', x, label = [tr("fig.map")];
    if (f.time !== undefined) {
      x = sunAt(f.time) + 180 + 90;                       // the dark half starts a quarter of the way round from the sun
      [-720, -360, 0, 360].forEach(function (by) { inside += '<rect class="f-dark" x="' + (x + by) + '" width="180" height="136"/>'; });
      [-360, 0, 360].forEach(function (by) { inside += '<circle class="f-sun" cx="' + (x - 90 + by) + '" cy="80" r="6"/>'; });
    }
    f.cities.forEach(function (c) {
      var at = U.CITIES[c], cx = at[1] + 180, cy = 80 - at[2];
      inside += '<circle class="f-city" cx="' + cx + '" cy="' + cy + '" r="3.4"/><text class="f-city-name" x="' + Math.min(326, Math.max(34, cx)) + '" y="' + (cy + 15) + '"></text>';
      label.push(f.time === undefined
        ? tr("fig.map_place", { city: tr("city." + c), degrees: Math.abs(at[1]), side: tr(at[1] < 0 ? "fig.west" : "fig.east") })
        : tr(isLight(c, f.time) ? "fig.map_light" : "fig.map_dark", { city: tr("city." + c) }));
    });
    var s = make("div", "fig-svg fig-map", holder);
    // The markup is all from this file and using-time.js's numbers, never words from anywhere else.
    s.innerHTML = '<svg viewBox="0 0 360 136" role="img" focusable="false">' + inside + "</svg>";
    s.firstChild.setAttribute("aria-label", label.join(" "));
    [].forEach.call(s.querySelectorAll("text"), function (e, i) { e.textContent = tr("city." + f.cities[i]); });
    if (!f.clocks) return;
    var list = make("ul", "fig-cities", holder);
    f.cities.forEach(function (c) {
      var li = make("li", null, list);
      make("span", null, li, tr("city." + c));
      make("b", null, li, local(f, c, tr));
    });
  }
  /** The time in a city: with its day, when the figure starts on a Monday (days: true). */
  function local(f, c, tr) {
    var t = f.time + U.CITIES[c][0] * 60, clock = { time: L.wrap(t), as: "24" };
    return L.text(f.days ? { w: "day.time", v: { time: clock, day: { w: "day." + U.DAYS[t < 0 ? 6 : t >= 1440 ? 1 : 0] } } } : clock, tr);
  }

  // ---- Clock changes -------------------------------------------------------------------------------------------------

  function shift(holder, f, tr, kept) {
    var on = !!kept.on;
    F.draw(make("div", null, holder), { type: "digital", time: f.time + (on ? 60 : 0), as: "24" }, tr);
    var row = make("div", "buttons fig-tick", holder);
    button(row, tr("shift.on"), function () { kept.on = true; redo(holder, f, tr, kept, shift, 0); }, on);
    button(row, tr("shift.back"), function () { kept.on = false; redo(holder, f, tr, kept, shift, 1); }, !on);
  }
  function seasons(holder, f, tr, kept) {
    var on = !!kept.on, box = make("div", "fig-pair fig-pair-same", holder);
    [[f.a, f.time], [f.b, f.time + f.winter * 60 + (on ? 60 : 0)]].forEach(function (c) {
      var one = make("figure", "fig-place", box);
      make("figcaption", null, one, tr("city." + c[0]));
      F.draw(make("div", null, one), { type: "digital", time: c[1], as: "24" }, tr);
    });
    var row = make("div", "buttons fig-tick", holder);
    button(row, tr("shift.winter"), function () { kept.on = false; redo(holder, f, tr, kept, seasons, 0); }, !on);
    button(row, tr("shift.summer"), function () { kept.on = true; redo(holder, f, tr, kept, seasons, 1); }, on);
  }
  // Freetown and London, on the longest day and the shortest, to the nearest hour
  function daylight(holder, f, tr) {
    var list = make("div", "fig-light", holder);
    list.setAttribute("role", "img");
    list.setAttribute("aria-label", tr("fig.daylight"));
    [["fig.near", 13, 12], ["fig.far", 17, 8]].forEach(function (p) {
      make("p", null, list, tr(p[0]));
      [["shift.summer", p[1]], ["shift.winter", p[2]]].forEach(function (s) {
        var row = make("div", "row", list);
        make("span", null, row, tr(s[0]));
        var bar = make("span", "bar", row);
        make("span", "light", bar, tr("fig.light_hours", { n: s[1] })).style.width = s[1] / 24 * 100 + "%";
      });
    });
  }

  // ---- Adding them, with a slider for those the learner can move ------------------------------------------------------------

  /** slider: [the word for it, smallest, largest, step, the figure's part it is, what it says]. It's there with `play`. What
      the learner does is kept on the figure, so it's drawn the same in another language. */
  function add(type, draw, slider) {
    F.add(type, function (holder, figure, tr) {
      var box = make("div", "fig fig-type-" + type, holder);
      draw(box, figure, tr, figure);
      if (!figure.play) return;
      var label = make("label", "fig-slider", holder);
      make("span", null, label, tr(slider[0]));
      var input = make("input", null, label);
      input.type = "range"; input.min = slider[1]; input.max = slider[2]; input.step = slider[3]; input.value = figure[slider[4]];
      function words() { input.setAttribute("aria-valuetext", slider[5](figure, tr)); }
      words();
      input.addEventListener("input", function () {
        figure[slider[4]] = Number(input.value);
        box.textContent = "";
        draw(box, figure, tr, figure);
        words();
      });
    });
  }
  add("passing", passing, ["fig.move_clock", 180, 240, 5, "time", gone]);
  add("jumps", jumps);
  add("table", table);
  add("both", both);
  add("buses", buses, ["fig.move_clock", 570, 665, 5, "now", function (f, tr) {
    return L.sayTime(f.now, "24", tr) + ", " + tr("fig.next_bus") + " " + L.sayTime(next(f), "24", tr);
  }]);
  add("map", map, ["fig.move_day", 0, 1425, 15, "time", function (f, tr) {
    return L.sayTime(f.time, "24", tr) + " UTC. " + f.cities.map(function (c) {
      return f.clocks ? tr("city." + c) + " " + local(f, c, tr) + "." : tr(isLight(c, f.time) ? "fig.map_light" : "fig.map_dark", { city: tr("city." + c) });
    }).join(" ");
  }]);
  add("shift", shift);
  add("seasons", seasons);
  add("daylight", daylight);
})();
