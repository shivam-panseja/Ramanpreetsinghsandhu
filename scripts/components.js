/**
 * Reusable Header & Footer Component
 * Single source of truth across index.html, contact.html, and privacy.html.
 * Works cleanly both over HTTP and directly via file:// without CORS errors.
 */
(function () {
  "use strict";

  window.renderSharedLayout = function renderSharedLayout() {
    const page = document.body.getAttribute("data-page") || "home";
    const isHome = page === "home";
    const anchorPrefix = isHome ? "" : "index.html";

    const headerMount = document.getElementById("siteHeaderMount");
    const footerMount = document.getElementById("siteFooterMount");

    if (headerMount) {
      headerMount.innerHTML = `
        <header class="site-header" role="banner">
          <div class="container header-inner">
            <a href="index.html" class="brand" aria-label="Ramanpreet Singh Sandhu Home">
              <span class="brand-mark" aria-hidden="true">RS</span>
              <span class="brand-text">
                <span class="brand-name" data-i18n="brand_name">Ramanpreet Singh Sandhu</span>
                <span class="brand-sub" data-i18n="brand_sub">Advocate • Guru Har Sahai</span>
              </span>
            </a>

            <nav class="nav-desktop" aria-label="Primary Navigation">
              <ul class="nav-list">
                <li><a href="index.html" class="nav-link ${page === "home" ? "is-active" : ""}" data-i18n="nav_home">Home</a></li>
                <li><a href="${anchorPrefix}#about" class="nav-link" data-i18n="nav_about">About</a></li>
                <li><a href="${anchorPrefix}#activities" class="nav-link" data-i18n="nav_activities">Public Activities</a></li>
                <li><a href="${anchorPrefix}#media" class="nav-link" data-i18n="nav_media">News &amp; Media</a></li>
                <li><a href="contact.html" class="nav-link ${page === "contact" ? "is-active" : ""}" data-i18n="nav_contact">Contact</a></li>
              </ul>
            </nav>

            <div class="header-actions">
              <div class="lang-toggle" role="group" aria-label="Language switcher">
                <button type="button" class="lang-btn is-active" data-lang="en" aria-pressed="true">EN</button>
                <button type="button" class="lang-btn" data-lang="pa" aria-pressed="false">ਪੰਜਾਬੀ</button>
              </div>
              <a href="contact.html" class="btn btn--primary btn--sm" data-i18n="nav_cta">Get in Touch</a>
              <button
                type="button"
                id="menuToggle"
                class="menu-toggle"
                aria-label="Toggle navigation menu"
                aria-expanded="false"
                aria-controls="mobileNav"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>
        </header>

        <nav id="mobileNav" class="nav-mobile" aria-label="Mobile Navigation">
          <ul class="nav-mobile-list">
            <li><a href="index.html" class="nav-mobile-link ${page === "home" ? "is-active" : ""}" data-i18n="nav_home">Home</a></li>
            <li><a href="${anchorPrefix}#about" class="nav-mobile-link" data-i18n="nav_about">About</a></li>
            <li><a href="${anchorPrefix}#activities" class="nav-mobile-link" data-i18n="nav_activities">Public Activities</a></li>
            <li><a href="${anchorPrefix}#media" class="nav-mobile-link" data-i18n="nav_media">News &amp; Media</a></li>
            <li><a href="contact.html" class="nav-mobile-link ${page === "contact" ? "is-active" : ""}" data-i18n="nav_contact">Contact</a></li>
          </ul>
          <a href="contact.html" class="btn btn--primary" style="width:100%;" data-i18n="nav_cta">Get in Touch</a>
        </nav>
      `;
    }

    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer" role="contentinfo">
          <div class="container">
            <div class="footer-grid">
              <div>
                <div class="brand" style="margin-bottom:0.9rem;">
                  <span class="brand-mark" aria-hidden="true">RS</span>
                  <span class="brand-text">
                    <span class="brand-name" style="color:#FFFFFF;" data-i18n="brand_name">Ramanpreet Singh Sandhu</span>
                    <span class="brand-sub" style="color:rgba(255,255,255,0.68);" data-i18n="brand_sub">Advocate • Guru Har Sahai</span>
                  </span>
                </div>
                <p style="font-size:0.92rem; max-width:36ch;" data-i18n="footer_intro">
                  Official public profile website for Ramanpreet Singh Sandhu — Advocate and Aam Aadmi Party representative from Guru Har Sahai, Punjab.
                </p>
              </div>

              <div>
                <h2 class="footer-title" data-i18n="footer_quick_links">Quick Links</h2>
                <ul class="footer-links">
                  <li><a href="index.html" data-i18n="nav_home">Home</a></li>
                  <li><a href="${anchorPrefix}#about" data-i18n="nav_about">About</a></li>
                  <li><a href="${anchorPrefix}#activities" data-i18n="nav_activities">Public Activities</a></li>
                  <li><a href="${anchorPrefix}#media" data-i18n="nav_media">News &amp; Media</a></li>
                  <li><a href="contact.html" data-i18n="nav_contact">Contact</a></li>
                </ul>
              </div>

              <div>
                <h2 class="footer-title" data-i18n="footer_office">Office Details</h2>
                <ul class="footer-links">
                  <li data-i18n="footer_office_addr">Guru Har Sahai, Dist. Ferozepur, Punjab (Exact address pending confirmation)</li>
                  <li data-i18n="footer_office_phone">Phone: Pending office confirmation</li>
                  <li data-i18n="footer_office_email">Email: Pending office confirmation</li>
                </ul>
              </div>

              <div>
                <h2 class="footer-title" data-i18n="footer_social">Official Social</h2>
                <ul class="footer-links">
                  <li>
                    <a href="https://www.instagram.com/ramanpreetsingh_sandhu/" target="_blank" rel="noopener noreferrer">
                      Instagram (@ramanpreetsingh_sandhu)&nbsp;↗
                    </a>
                  </li>
                  <li>
                    <a href="https://www.facebook.com/RamanpreetSinghSandhuPage" target="_blank" rel="noopener noreferrer">
                      Facebook (Official Page)&nbsp;↗
                    </a>
                  </li>
                  <li>
                    <a href="https://x.com/Ramansandhu0900" target="_blank" rel="noopener noreferrer">
                      X (@Ramansandhu0900)&nbsp;↗
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom">
              <p data-i18n="footer_rights">&copy; 2026 Ramanpreet Singh Sandhu. All rights reserved.</p>
              <div style="display:flex; gap:1.25rem; flex-wrap:wrap;">
                <a href="privacy.html" data-i18n="footer_privacy">Privacy Policy</a>
              </div>
            </div>
          </div>
        </footer>
      `;
    }
  };
})();
