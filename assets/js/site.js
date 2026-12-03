/* Tinyhearth Studio: trailers. Own files only, no third-party requests, no cookies. */
(function () {
  "use strict";
  var data = JSON.parse(document.getElementById("trailer-data").textContent);
  var bySlug = {};
  data.forEach(function (g) { bySlug[g.slug] = g; });
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    (navigator.connection && navigator.connection.saveData);

  /* ---------- pop-up trailer player ---------- */
  var dlg = document.getElementById("trailer");
  var vid = document.getElementById("trailer-video");
  var store = document.getElementById("trailer-store");
  var tabs = dlg.querySelectorAll(".trailer-tab");
  var heroWasPlaying = false;

  function show(slug) {
    var g = bySlug[slug] || data[0];
    vid.poster = g.poster;
    vid.src = g.video;
    store.href = g.play;
    store.setAttribute("aria-label", "Get " + g.name + " on Google Play");
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-trailer") === g.slug;
      t.classList.toggle("on", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    var p = vid.play();
    if (p && p.catch) p.catch(function () {});
  }

  function open(slug) {
    heroWasPlaying = hero && !hero.paused;
    if (hero) hero.pause();
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    document.documentElement.classList.add("no-scroll");
    show(slug);
  }

  function close() {
    vid.pause();
    if (dlg.open) dlg.close();
  }

  dlg.addEventListener("close", function () {
    vid.pause();
    document.documentElement.classList.remove("no-scroll");
    if (hero && heroWasPlaying) { var p = hero.play(); if (p && p.catch) p.catch(function () {}); }
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  dlg.querySelector(".trailer-close").addEventListener("click", close);

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-trailer]");
    if (!b) return;
    e.preventDefault();
    if (dlg.contains(b)) show(b.getAttribute("data-trailer"));
    else open(b.getAttribute("data-trailer"));
  });

  /* ---------- home page: silent background montage ---------- */
  var bg = document.querySelector(".hero-bg");
  var hero = null;
  if (bg && !calm) {
    var vids = bg.querySelectorAll("video");
    var loop = data.filter(function (g) { return g.hero; });
    var now = document.querySelector(".now-playing");
    var heroBtn = document.querySelector(".btn-trailer");
    var i = 0, cur = 0;

    var label = function (g) {
      if (!now) return;
      now.href = g.page;
      now.querySelector("b").textContent = g.name;
      now.classList.add("show");
      if (heroBtn) heroBtn.setAttribute("data-trailer", g.slug);
    };

    var start = function (v, g) {
      v.src = g.video;
      v.muted = true;
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    };

    var next = function () {
      i = (i + 1) % loop.length;
      var nv = vids[1 - cur], ov = vids[cur], g = loop[i];
      nv.oncanplay = function () {
        nv.oncanplay = null;
        nv.classList.add("on");
        ov.classList.remove("on");
        cur = 1 - cur;
        label(g);
        hero = nv;
        setTimeout(function () { ov.pause(); }, 1300);
      };
      start(nv, g);
    };

    vids.forEach(function (v) { v.addEventListener("ended", function () { if (v === hero) next(); }); });
    hero = vids[0];
    start(hero, loop[0]);
    label(loop[0]);

    /* pause when the hero is scrolled away, resume when it comes back */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (dlg.open) return;
          if (en.isIntersecting) { var p = hero.play(); if (p && p.catch) p.catch(function () {}); }
          else hero.pause();
        });
      }, { threshold: 0.15 }).observe(bg);
    }
  }
})();
