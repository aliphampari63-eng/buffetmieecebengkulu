/* ==========================================================================
   Pangsit Bengkulu — pangsit.js
   Kumpulan animasi & interaksi untuk semua halaman:
   - Navbar & menu mobile
   - Scroll reveal (fade + slide masuk saat elemen terlihat)
   - Parallax lembut pada hero
   - Filter menu (menu.html)
   - Tilt 3D pada kartu unggulan
   - Ripple effect pada tombol
   - Animasi bintang rating (testimoni)
   - Tombol "kembali ke atas"
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     0. Suntik CSS animasi (biar file ini "plug and play" tanpa perlu
        edit file CSS manapun)
  --------------------------------------------------------------------- */
  function injectStyles() {
    const css = `
      /* Reveal saat scroll */
      [data-reveal] {
        opacity: 0;
        transform: translateY(28px);
        transition: opacity .7s cubic-bezier(.22,.61,.36,1),
                    transform .7s cubic-bezier(.22,.61,.36,1);
        will-change: opacity, transform;
      }
      [data-reveal].is-visible {
        opacity: 1;
        transform: translateY(0);
      }
      [data-reveal="zoom"] { transform: scale(.92); }
      [data-reveal="zoom"].is-visible { transform: scale(1); }
      [data-reveal="left"] { transform: translateX(-32px); }
      [data-reveal="left"].is-visible { transform: translateX(0); }
      [data-reveal="right"] { transform: translateX(32px); }
      [data-reveal="right"].is-visible { transform: translateX(0); }

      /* Navbar saat discroll */
      .navbar { transition: box-shadow .3s ease, padding .3s ease, background-color .3s ease; }
      .navbar.pb-scrolled {
        box-shadow: 0 4px 20px rgba(0,0,0,0.10);
        background-color: rgba(251, 250, 238, 0.98);
      }
      .navbar.pb-scrolled .navbar-inner { padding-top: 10px; padding-bottom: 10px; }

      /* Catatan: animasi hamburger + buka/tutup mobile-nav sudah
         dipindahkan ke Home.css (digabung di sana), jadi tidak
         disuntik lagi dari sini supaya tidak dobel. */

      /* Ripple effect */
      .pb-ripple { position: relative; overflow: hidden; }
      .pb-ripple-circle {
        position: absolute;
        border-radius: 50%;
        transform: scale(0);
        animation: pb-ripple-anim .6s ease-out;
        background: rgba(255,255,255,0.55);
        pointer-events: none;
      }
      @keyframes pb-ripple-anim {
        to { transform: scale(2.6); opacity: 0; }
      }

      /* Tilt 3D pada kartu besar */
      .pb-tilt { transition: transform .15s ease-out; transform-style: preserve-3d; }

      /* Filter menu: transisi tampil/sembunyi halus */
      .menu-item {
        opacity: 1;
        transform: scale(1);
        transition: transform .35s ease, box-shadow .25s ease, opacity .35s ease;
      }
      .menu-item.pb-filter-hide {
        opacity: 0;
        transform: scale(.92);
        pointer-events: none;
        position: absolute;
        visibility: hidden;
      }
      .menu-category { transition: opacity .3s ease, max-height .35s ease; }
      .menu-category.pb-hide { display: none; }

      /* Tombol kembali ke atas */
      .pb-to-top {
        position: fixed;
        right: 20px;
        bottom: 20px;
        width: 46px;
        height: 46px;
        border-radius: 999px;
        background-color: var(--color-primary, #b7102a);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 6px 18px rgba(0,0,0,0.22);
        opacity: 0;
        transform: translateY(16px) scale(.85);
        pointer-events: none;
        transition: opacity .3s ease, transform .3s ease;
        z-index: 55;
        cursor: pointer;
      }
      .pb-to-top.show { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }
      .pb-to-top:hover { filter: brightness(1.08); transform: translateY(-3px) scale(1); }
      .pb-to-top .material-symbols-outlined { font-size: 22px; }

      /* Bintang rating animasi "pop" berurutan */
      .star-rating .material-symbols-outlined {
        display: inline-block;
        opacity: 0;
        transform: scale(0) rotate(-40deg);
        transition: opacity .35s ease, transform .4s cubic-bezier(.34,1.56,.64,1);
      }
      .star-rating.pb-stars-in .material-symbols-outlined { opacity: 1; transform: scale(1) rotate(0deg); }
      .star-rating.pb-stars-in .material-symbols-outlined:nth-child(1) { transition-delay: 0s; }
      .star-rating.pb-stars-in .material-symbols-outlined:nth-child(2) { transition-delay: .06s; }
      .star-rating.pb-stars-in .material-symbols-outlined:nth-child(3) { transition-delay: .12s; }
      .star-rating.pb-stars-in .material-symbols-outlined:nth-child(4) { transition-delay: .18s; }
      .star-rating.pb-stars-in .material-symbols-outlined:nth-child(5) { transition-delay: .24s; }

      /* Hormati preferensi pengguna yang mematikan animasi */
      @media (prefers-reduced-motion: reduce) {
        [data-reveal], .mobile-nav a, .star-rating .material-symbols-outlined {
          transition: none !important;
          opacity: 1 !important;
          transform: none !important;
        }
      }
    `;
    const style = document.createElement("style");
    style.setAttribute("data-pangsit-js", "true");
    style.textContent = css;
    document.head.appendChild(style);
  }

  /* ---------------------------------------------------------------------
     1. Navbar: efek scroll + toggle menu mobile
  --------------------------------------------------------------------- */
  function initNavbar() {
    const navbar = document.querySelector(".navbar");
    if (navbar) {
      const onScroll = () => {
        navbar.classList.toggle("pb-scrolled", window.scrollY > 12);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    const toggleBtn = document.querySelector(".mobile-menu-toggle");
    const mobileNav = document.querySelector(".mobile-nav");
    if (toggleBtn && mobileNav) {
      // Animasi ikon & buka/tutup panel sepenuhnya diatur oleh CSS
      // (lihat Home.css) berdasarkan class "open" dan atribut
      // aria-expanded — JS di sini hanya bertugas toggle keduanya.
      toggleBtn.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
      });

      // Tutup menu mobile otomatis saat salah satu link diklik
      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mobileNav.classList.remove("open");
          toggleBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  /* ---------------------------------------------------------------------
     2. Scroll reveal — tandai elemen yang akan animasi masuk
  --------------------------------------------------------------------- */
  function markRevealTargets() {
    const selectors = [
      ".story-card",
      ".bento-card",
      ".menu-item",
      ".testimonial-card",
      ".info-card",
      ".mobile-map-card",
      ".about-image",
      ".about-text",
      ".section-heading",
      ".page-header",
      ".menu-hero",
      ".about-hero-content",
    ];
    const els = document.querySelectorAll(selectors.join(","));
    els.forEach((el, i) => {
      if (!el.hasAttribute("data-reveal")) {
        el.setAttribute("data-reveal", "");
      }
      // beri jeda bertahap agar terasa mengalir, dibatasi supaya tidak kelamaan
      const delay = Math.min((i % 6) * 90, 450);
      el.style.transitionDelay = delay + "ms";
    });
  }

  function initScrollReveal() {
    const targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ---------------------------------------------------------------------
     3. Bintang rating "pop" berurutan saat masuk viewport
  --------------------------------------------------------------------- */
  function initStarRatings() {
    const groups = document.querySelectorAll(".star-rating");
    if (!groups.length || !("IntersectionObserver" in window)) {
      groups.forEach((g) => g.classList.add("pb-stars-in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("pb-stars-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    groups.forEach((g) => observer.observe(g));
  }

  /* ---------------------------------------------------------------------
     4. Parallax lembut pada gambar hero (index.html)
  --------------------------------------------------------------------- */
  function initHeroParallax() {
    const heroImg = document.querySelector(".hero-bg img");
    if (!heroImg) return;
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const offset = window.scrollY * 0.25;
          heroImg.style.transform = `translateY(${offset}px) scale(1.08)`;
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ---------------------------------------------------------------------
     5. Tilt 3D untuk kartu besar (bento-card-large, story-card-wide, dst)
  --------------------------------------------------------------------- */
  function initTiltCards() {
    const isTouch = window.matchMedia("(hover: none)").matches;
    if (isTouch) return; // lewati di perangkat sentuh

    const cards = document.querySelectorAll(
      ".bento-card-large, .story-card-wide, .testimonial-card-featured, .testimonial-card-wide"
    );

    cards.forEach((card) => {
      card.classList.add("pb-tilt");
      const strength = 8; // derajat maksimum

      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) translateY(-4px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg) translateY(0)";
      });
    });
  }

  /* ---------------------------------------------------------------------
     6. Ripple effect pada tombol
  --------------------------------------------------------------------- */
  function initRipple() {
    const selector = ".btn, .add-btn, .get-directions, .filter-btn";
    document.querySelectorAll(selector).forEach((btn) => {
      btn.classList.add("pb-ripple");
      btn.addEventListener("click", function (e) {
        const rect = btn.getBoundingClientRect();
        const circle = document.createElement("span");
        const size = Math.max(rect.width, rect.height);
        circle.className = "pb-ripple-circle";
        circle.style.width = circle.style.height = size + "px";
        circle.style.left = (e.clientX - rect.left - size / 2) + "px";
        circle.style.top = (e.clientY - rect.top - size / 2) + "px";
        btn.appendChild(circle);
        circle.addEventListener("animationend", () => circle.remove());
      });
    });
  }

  /* ---------------------------------------------------------------------
     7. Filter menu (khusus menu.html)
  --------------------------------------------------------------------- */
  function initMenuFilter() {
    const filterBtns = document.querySelectorAll(".filter-btn");
    const categories = document.querySelectorAll(".menu-category");
    if (!filterBtns.length || !categories.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.getAttribute("data-category");

        categories.forEach((cat) => {
          const match = target === "semua" || cat.getAttribute("data-category") === target;
          cat.classList.toggle("pb-hide", !match);

          // animasi kecil ulang untuk item di kategori yang tampil
          if (match) {
            cat.querySelectorAll(".menu-item").forEach((item, i) => {
              item.classList.remove("pb-filter-hide");
              item.style.transitionDelay = (i * 60) + "ms";

              // PERBAIKAN: item yang ditandai data-reveal (lihat
              // markRevealTargets) defaultnya opacity:0 sampai
              // IntersectionObserver mendeteksinya masuk viewport.
              // Kalau kategori ini sebelumnya disembunyikan lewat
              // display:none (pb-hide) sebelum sempat terdeteksi,
              // observer tidak akan otomatis mendeteksi ulang saat
              // kategori dimunculkan lagi (khususnya di browser
              // mobile) -> item nyangkut opacity:0 selamanya.
              // Jadi di sini kita paksa tampil begitu kategorinya
              // cocok dengan filter yang dipilih.
              if (item.hasAttribute("data-reveal")) {
                item.classList.add("is-visible");
              }
            });
          }
        });
      });
    });
  }

  /* ---------------------------------------------------------------------
     8. Tombol "kembali ke atas"
  --------------------------------------------------------------------- */
  function initBackToTop() {
    const btn = document.createElement("button");
    btn.className = "pb-to-top";
    btn.setAttribute("aria-label", "Kembali ke atas");
    btn.innerHTML = '<span class="material-symbols-outlined">arrow_upward</span>';
    document.body.appendChild(btn);

    window.addEventListener(
      "scroll",
      () => {
        btn.classList.toggle("show", window.scrollY > 480);
      },
      { passive: true }
    );

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------------------------------------------------------------
     Jalankan semua saat DOM siap
  --------------------------------------------------------------------- */
  function init() {
    injectStyles();
    initNavbar();
    markRevealTargets();
    initScrollReveal();
    initStarRatings();
    initHeroParallax();
    initTiltCards();
    initRipple();
    initMenuFilter();
    initBackToTop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();