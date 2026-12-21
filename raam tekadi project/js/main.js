/* ==========================================================================
   श्री तीर्थ रामटेकड़ी — interactions
   Dependency-free. Works from file:// as well as a web server.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isEnglish = document.documentElement.lang === "en";

  /* --- Sticky header shadow ---------------------------------------------- */
  var header = document.getElementById("siteHeader");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* --- Mobile navigation -------------------------------------------------- */
  var nav = document.getElementById("primaryNav");
  var toggle = document.querySelector(".nav-toggle");

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }

  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-open", open);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024) closeNav();
    });
  }

  /* --- Dropdown navigation ------------------------------------------------ */
  var navParents = Array.prototype.slice.call(document.querySelectorAll(".nav-parent"));

  function closeDropdowns(except) {
    navParents.forEach(function (btn) {
      var item = btn.closest(".nav-item");
      if (!item || item === except) return;
      item.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    });
  }

  navParents.forEach(function (btn) {
    btn.addEventListener("click", function (event) {
      event.stopPropagation();
      var item = btn.closest(".nav-item");
      if (!item) return;
      var willOpen = !item.classList.contains("is-open");
      closeDropdowns(item);
      item.classList.toggle("is-open", willOpen);
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".nav-item")) closeDropdowns(null);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeDropdowns(null);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 1024) closeDropdowns(null);
  });

  /* --- Scroll reveal ------------------------------------------------------ */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && !reduceMotion) {
    var groups = new Map();
    revealEls.forEach(function (el) {
      var parent = el.parentElement;
      var list = groups.get(parent) || [];
      list.push(el);
      groups.set(parent, list);
    });
    groups.forEach(function (list) {
      list.forEach(function (el, index) {
        el.style.transitionDelay = Math.min(index * 70, 350) + "ms";
      });
    });

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* --- Lightbox ----------------------------------------------------------- */
  var triggers = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  var dialog = null;
  var dialogImg = null;
  var dialogCap = null;

  function buildDialog() {
    dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", isEnglish ? "View larger image" : "चित्र को बड़ा देखें");
    dialog.innerHTML =
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="lightbox-close" aria-label="' +
      (isEnglish ? "Close" : "बंद करें") +
      '">✕</button>';
    document.body.appendChild(dialog);
    dialogImg = dialog.querySelector("img");
    dialogCap = dialog.querySelector("figcaption");

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.querySelector(".lightbox-close").addEventListener("click", function () {
      dialog.close();
    });
    dialog.addEventListener("close", function () {
      dialogImg.removeAttribute("src");
    });
  }

  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      if (!dialog) buildDialog();
      var full = trigger.getAttribute("data-lightbox");
      var img = trigger.querySelector("img");
      dialogImg.src = full;
      dialogImg.alt = (img && img.alt) || "";
      dialogCap.textContent = trigger.getAttribute("data-caption") || (img && img.alt) || "";
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        window.open(full, "_blank", "noopener");
      }
    });
  });

  /* --- Back to top -------------------------------------------------------- */
  var toTop = document.querySelector(".to-top");
  if (toTop) {
    var updateTop = function () {
      toTop.classList.toggle("is-visible", window.scrollY > 600);
    };
    updateTop();
    window.addEventListener("scroll", updateTop, { passive: true });
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* --- Footer year (Devanagari on Hindi pages, Latin on English) ---------- */
  var year = document.getElementById("year");
  if (year) {
    var digits = "०१२३४५६७८९";
    var current = String(new Date().getFullYear());
    year.textContent = isEnglish
      ? current
      : current.replace(/\d/g, function (d) {
          return digits[Number(d)];
        });
  }
})();
