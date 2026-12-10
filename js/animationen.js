/* Schimmelfix Animationen
   - Lenis: weiches Nachgleiten beim Scrollen mit Mausrad/Trackpad
   - Einblenden beim Scrollen (Karten einer Reihe leicht versetzt)
   - Parallax für Hero-Foto und CTA-Hintergrund
   - Prozess-Linie zeichnet sich beim Scrollen
   Bei „Bewegung reduzieren“ im Betriebssystem passiert nichts davon. */
(function () {
  "use strict";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  /* ---------- Smooth Scroll ---------- */

  var lenis = null;
  if (typeof window.Lenis === "function") {
    lenis = new window.Lenis({ autoRaf: true, lerp: 0.09, smoothWheel: true });
  }

  /* ---------- Einblenden beim Scrollen ---------- */

  // Elemente einer Gruppe, die nebeneinander stehen, kommen nacheinander
  var groups = [
    ".home-usp-item",
    ".home-review",
    ".home-compare-pair",
    ".home-process-card, .home-process-media",
    ".home-cta-title, .home-cta-card",
    ".home-section-title",
    ".cta-title, .cta-text, .cta-section .arrow-button, .cta-benefits",
    ".banner._2 .div-block-5 > *",
    ".banner._2 .div-block-6",
    ".banner.dascyk .text-container > *",
    ".blog-article-body > *",
    ".kontakt-form-card, .kontakt-card",
    ".impressum-zeile, .rechtliches-karte, .rechtliches-text > *",
    ".blog-card, .blog-article-figure",
    ".footer-grid-content"
  ];

  var STEP = 90;
  var MAX_DELAY = 360;
  var targets = [];

  groups.forEach(function (selector) {
    var counter = new Map();
    document.querySelectorAll(selector).forEach(function (el) {
      // Was beim Laden schon sichtbar ist, bleibt einfach stehen (kein Flackern)
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
        return;
      }
      var parent = el.parentElement;
      var index = counter.get(parent) || 0;
      counter.set(parent, index + 1);
      el.style.setProperty("--reveal-delay", Math.min(index * STEP, MAX_DELAY) + "ms");
      el.classList.add("js-reveal");
      targets.push(el);
    });
  });

  // Nach dem Einblenden die Animations-Klassen wieder entfernen,
  // damit eigene Hover-Effekte (z. B. Anheben der Buttons) wieder greifen
  var REVEAL_DURATION = 900;

  function reveal(el) {
    el.classList.add("is-visible");
    var delay = parseInt(el.style.getPropertyValue("--reveal-delay"), 10) || 0;
    window.setTimeout(function () {
      el.classList.remove("js-reveal", "is-visible");
      el.style.removeProperty("--reveal-delay");
    }, delay + REVEAL_DURATION + 50);
  }

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    targets.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    targets.forEach(reveal);
  }

  /* ---------- Parallax und Prozess-Linie ---------- */

  var heroImage = document.querySelector(".home-hero-image");
  var hero = document.querySelector(".home-hero");
  // Kopfbild der Unterseiten (liegt in ::before, die Variable wird vererbt)
  var pageHeader = document.querySelector(".navbar + .banner.abc, .blog-header");
  var ctaImages = document.querySelectorAll(".cta-bg-image");
  var processList = document.querySelector(".home-process-list");

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function update() {
    var vh = window.innerHeight;

    if (heroImage && hero) {
      var heroHeight = hero.offsetHeight;
      var y = clamp(window.scrollY * 0.18, 0, heroHeight * 0.05);
      heroImage.style.setProperty("--parallax", y + "px");
    }

    if (pageHeader) {
      var headerY = clamp(window.scrollY * 0.18, 0, pageHeader.offsetHeight * 0.05);
      pageHeader.style.setProperty("--parallax", headerY + "px");
    }

    ctaImages.forEach(function (img) {
      var section = img.closest(".cta-section");
      var rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > vh) {
        return;
      }
      var progress = (vh / 2 - (rect.top + rect.height / 2)) / vh;
      img.style.setProperty("--parallax", clamp(progress * rect.height * 0.08, -rect.height * 0.05, rect.height * 0.05) + "px");
    });

    if (processList) {
      var listRect = processList.getBoundingClientRect();
      var done = clamp((vh * 0.65 - listRect.top) / listRect.height, 0, 1);
      processList.style.setProperty("--line-progress", done.toFixed(3));
    }
  }

  if (lenis) {
    lenis.on("scroll", update);
  } else {
    window.addEventListener("scroll", update, { passive: true });
  }
  window.addEventListener("resize", update);
  update();
})();
