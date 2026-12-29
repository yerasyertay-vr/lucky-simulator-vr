/* Lucky Simulator VR — site behaviour. No cookies, no storage, no network requests. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var cfg = window.LUCKY_SITE_CONFIG || {};

  /* ---- store buttons: "Coming Soon" until config.storeUrl is set */
  var url = (cfg.storeUrl || "").trim();
  var live = /^https:\/\//i.test(url);
  document.querySelectorAll("[data-store-button]").forEach(function (b) {
    var small = b.getAttribute("data-variant") === "small";
    var label = b.querySelector("[data-store-label]") || b;
    if (live) {
      b.setAttribute("href", url);
      b.setAttribute("target", "_blank");
      b.setAttribute("rel", "noopener");
      b.removeAttribute("aria-disabled");
      label.textContent = small ? "Get the game" : (cfg.storeButtonText || "Get it on Meta Horizon Store");
    } else {
      b.removeAttribute("href");
      b.setAttribute("aria-disabled", "true");
      b.setAttribute("role", "link");
      label.textContent = small ? "Coming Soon" : (cfg.comingSoonText || "Coming Soon to Meta Horizon Store");
    }
  });

  /* ---- contact + privacy links from config */
  if (cfg.supportEmail) {
    document.querySelectorAll("[data-support-email]").forEach(function (a) { a.href = "mailto:" + cfg.supportEmail; });
    document.querySelectorAll("[data-support-email-text]").forEach(function (s) { s.textContent = cfg.supportEmail; });
  }
  if (cfg.privacyPolicyUrl) {
    document.querySelectorAll("[data-privacy-link]").forEach(function (a) { a.href = cfg.privacyPolicyUrl; });
  }
  document.querySelectorAll("[data-year]").forEach(function (y) {
    var yr = new Date().getFullYear(); if (yr > 2026) y.textContent = "2026–" + yr;
  });

  /* ---- header state + mobile menu */
  var header = document.querySelector(".site-header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 20); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var toggle = document.querySelector(".nav-toggle"), nav = document.getElementById("site-nav");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("open", open);
  }
  toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---- reveal on scroll */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- pause the trailer when it scrolls out of view */
  var video = document.getElementById("trailer-video");
  if (video && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (!en.isIntersecting && !video.paused) video.pause(); });
    }, { threshold: 0.15 }).observe(video);
  }

  /* ---- screenshot lightbox */
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot"));
  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector(".lb-img"), lbCap = lb.querySelector(".lb-caption");
  var current = 0, lastFocus = null;
  function show(i) {
    current = (i + shots.length) % shots.length;
    var s = shots[current];
    lbImg.src = s.getAttribute("data-full");
    lbImg.alt = s.getAttribute("data-caption");
    lbCap.textContent = s.getAttribute("data-caption") + "  (" + (current + 1) + " / " + shots.length + ")";
    var nxt = new Image(); nxt.src = shots[(current + 1) % shots.length].getAttribute("data-full");
  }
  function open(i) {
    lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.classList.add("no-scroll");
    lb.querySelector(".lb-close").focus();
  }
  function close() { lb.hidden = true; document.body.classList.remove("no-scroll"); lbImg.removeAttribute("src"); if (lastFocus) lastFocus.focus(); }
  shots.forEach(function (s, i) { s.addEventListener("click", function () { open(i); }); });
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
    else if (e.key === "Tab") {   // keep focus inside the dialog
      var f = lb.querySelectorAll("button"), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var tx = null;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  });
})();
