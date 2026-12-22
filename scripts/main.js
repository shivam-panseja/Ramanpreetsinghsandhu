/**
 * Main Interactive Controller
 * - Reusable Header & Footer synchronization / mobile menu
 * - English / Punjabi language switching (persisted in localStorage)
 * - Scroll header elevation & IntersectionObserver reveal animations
 * - Activity & Gallery category filtering
 * - Accessible Photo Lightbox modal
 * - Contact form validation, spam protection & submission feedback
 */
(function () {
  "use strict";

  const STORAGE_LANG_KEY = "rss_preferred_lang";

  // Optional: Configure a real form endpoint (e.g., Formspree / Web3Forms) before deployment.
  const FORM_ENDPOINT = "";
  const OFFICE_EMAIL_FALLBACK = "office@ramanpreetsandhu.in";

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

  /* --------------------------------------------------------------------------
     6. Contact Form Validation & Submission
     -------------------------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const statusBox = document.getElementById("formStatus");
    const submitBtn = document.getElementById("submitBtn");

    function setError(fieldId, message) {
      const input = document.getElementById(fieldId);
      const err = document.getElementById(fieldId + "Error");
      if (input) input.classList.toggle("is-invalid", Boolean(message));
      if (err) err.textContent = message || "";
    }

    function validate() {
      let valid = true;
      const name = form.fullName.value.trim();
      const mobile = form.mobile.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();
      const consent = form.consent.checked;

      if (name.length < 2) {
        setError("fullName", "Please enter your full name.");
        valid = false;
      } else {
        setError("fullName", "");
      }

      const digits = mobile.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 13) {
        setError("mobile", "Please enter a valid 10-digit mobile number.");
        valid = false;
      } else {
        setError("mobile", "");
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setError("email", "Please enter a valid email address.");
        valid = false;
      } else {
        setError("email", "");
      }

      if (!subject) {
        setError("subject", "Please select a subject.");
        valid = false;
      } else {
        setError("subject", "");
      }

      if (message.length < 10) {
        setError("message", "Please enter at least 10 characters in your message.");
        valid = false;
      } else {
        setError("message", "");
      }

      if (!consent) {
        setError("consent", "Please accept the privacy consent to continue.");
        valid = false;
      } else {
        setError("consent", "");
      }

      return valid;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      statusBox.className = "form-status";
      statusBox.textContent = "";

      // Honeypot spam protection
      if (form.website && form.website.value.trim() !== "") {
        return;
      }

      if (!validate()) {
        statusBox.className = "form-status form-status--error is-visible";
        statusBox.textContent = "Please review the highlighted fields above and try again.";
        return;
      }

      const payload = {
        fullName: form.fullName.value.trim(),
        mobile: form.mobile.value.trim(),
        email: form.email.value.trim(),
        subject: form.subject.value.trim(),
        message: form.message.value.trim()
      };

      submitBtn.disabled = true;

      try {
        if (FORM_ENDPOINT) {
          const res = await fetch(FORM_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload)
          });
          if (!res.ok) throw new Error("Request failed");

          statusBox.className = "form-status form-status--success is-visible";
          statusBox.textContent =
            "Thank you. Your message has been sent to the office. We will respond at the earliest opportunity.";
          form.reset();
        } else {
          // Preview mode when backend endpoint is awaiting official office email setup
          const mailSubject = encodeURIComponent(`[Website Enquiry] ${payload.subject} — ${payload.fullName}`);
          const mailBody = encodeURIComponent(
            `Name: ${payload.fullName}\nMobile: ${payload.mobile}\nEmail: ${payload.email}\nSubject: ${payload.subject}\n\nMessage:\n${payload.message}`
          );

          statusBox.className = "form-status form-status--success is-visible";
          statusBox.innerHTML =
            `<strong>Enquiry validated!</strong> Your message from <strong>${payload.fullName.replace(/</g, "&lt;")}</strong> is ready. ` +
            `Once the official office email endpoint is configured, submissions will send directly from this page. ` +
            `Meanwhile, you can also <a href="mailto:${OFFICE_EMAIL_FALLBACK}?subject=${mailSubject}&body=${mailBody}" style="text-decoration:underline;font-weight:600;">open this message in your email app</a>.`;
          form.reset();
        }
      } catch (_err) {
        statusBox.className = "form-status form-status--error is-visible";
        statusBox.textContent =
          "Unable to send right now. Please try again shortly or contact the office directly via email/phone.";
      } finally {
        submitBtn.disabled = false;
      }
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
    initContactForm();
  });
})();
