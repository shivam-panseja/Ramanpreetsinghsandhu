/**
 * Main Interactive Controller
 * - Reusable Header & Footer synchronization / mobile menu
 * - English / Punjabi language switching (persisted in localStorage)
 * - Scroll header elevation & IntersectionObserver reveal animations
 * - Activity & Gallery category filtering
 * - Accessible Photo Lightbox modal
 */
(function () {
  "use strict";

  const STORAGE_LANG_KEY = "rss_preferred_lang";

  /* --------------------------------------------------------------------------
     1. Language Switcher (EN / PA)
     -------------------------------------------------------------------------- */
  function applyLanguage(lang) {
    const dict = (window.SITE_TRANSLATIONS && window.SITE_TRANSLATIONS[lang]) || window.SITE_TRANSLATIONS.en;
    if (!dict) return;

    document.documentElement.lang = lang === "pa" ? "pa" : "en";
    localStorage.setItem(STORAGE_LANG_KEY, lang);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const isMatch = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
  }

  function initLanguage() {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    const initial = saved === "pa" ? "pa" : "en";
    applyLanguage(initial);

    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".lang-btn");
      if (!btn) return;
      const lang = btn.getAttribute("data-lang");
      if (lang) applyLanguage(lang);
    });
  }

  /* --------------------------------------------------------------------------
     2. Sticky Header & Mobile Drawer
     -------------------------------------------------------------------------- */
  function initHeader() {
    const header = document.querySelector(".site-header");
    const menuBtn = document.getElementById("menuToggle");
    const mobileNav = document.getElementById("mobileNav");

    if (header) {
      const onScroll = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 12);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    if (menuBtn && mobileNav) {
      const toggleMenu = (forceOpen) => {
        const isOpen = typeof forceOpen === "boolean" ? forceOpen : !mobileNav.classList.contains("is-open");
        mobileNav.classList.toggle("is-open", isOpen);
        menuBtn.setAttribute("aria-expanded", String(isOpen));
        document.body.style.overflow = isOpen ? "hidden" : "";
      };

      menuBtn.addEventListener("click", () => toggleMenu());

      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => toggleMenu(false));
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && mobileNav.classList.contains("is-open")) {
          toggleMenu(false);
          menuBtn.focus();
        }
      });
    }
  }

  /* --------------------------------------------------------------------------
     3. Scroll Reveal Animations
     -------------------------------------------------------------------------- */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* --------------------------------------------------------------------------
     4. Reusable Category Filter (Activities & Photo Gallery)
     -------------------------------------------------------------------------- */
  function initFilterGroup(containerId, itemSelector) {
    const bar = document.getElementById(containerId);
    if (!bar) return;

    const buttons = bar.querySelectorAll(".filter-btn");
    const items = document.querySelectorAll(itemSelector);

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");

        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        items.forEach((item) => {
          const cat = item.getAttribute("data-category");
          const show = filter === "all" || cat === filter;
          item.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     5. Photo Gallery Lightbox Modal
     -------------------------------------------------------------------------- */
  function initLightbox() {
    const lightbox = document.getElementById("galleryLightbox");
    const items = Array.from(document.querySelectorAll(".gallery-item"));
    if (!lightbox || !items.length) return;

    const imgEl = document.getElementById("lightboxImg");
    const catEl = document.getElementById("lightboxCat");
    const titleEl = document.getElementById("lightboxTitle");
    const closeBtn = document.getElementById("lightboxClose");
    const prevBtn = document.getElementById("lightboxPrev");
    const nextBtn = document.getElementById("lightboxNext");

    let currentIndex = 0;
    let lastFocused = null;

    function getVisibleItems() {
      return items.filter((item) => !item.classList.contains("is-hidden"));
    }

    function renderItem(item) {
      const img = item.querySelector("img");
      const cat = item.querySelector(".gallery-cat");
      const title = item.querySelector(".gallery-title");

      imgEl.src = img ? img.src : "";
      imgEl.alt = img ? img.alt : "";
      catEl.textContent = cat ? cat.textContent : "";
      titleEl.textContent = title ? title.textContent : "";
    }

    function openAt(item) {
      const visible = getVisibleItems();
      currentIndex = Math.max(0, visible.indexOf(item));
      lastFocused = document.activeElement;
      renderItem(visible[currentIndex]);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function close() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    function step(delta) {
      const visible = getVisibleItems();
      if (!visible.length) return;
      currentIndex = (currentIndex + delta + visible.length) % visible.length;
      renderItem(visible[currentIndex]);
    }

    items.forEach((item) => {
      item.addEventListener("click", () => openAt(item));
    });

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", () => step(-1));
    nextBtn.addEventListener("click", () => step(1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) close();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (typeof window.renderSharedLayout === "function") {
      window.renderSharedLayout();
    }
    initLanguage();
    initHeader();
    initReveal();
    initFilterGroup("activitiesFilter", "#activitiesGrid .card");
    initFilterGroup("galleryFilter", "#galleryGrid .gallery-item");
    initLightbox();
  });
})();
