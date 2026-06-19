/* =====================================================
   AURA GLASSES — script.js
   GSAP + ScrollTrigger powered animations
===================================================== */

(function () {
  "use strict";

  // ── Register ScrollTrigger plugin ──────────────────
  gsap.registerPlugin(ScrollTrigger);

  // ── Helpers ────────────────────────────────────────
  const qs = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // ── 1. NAV — scroll-aware ───────────────────────────
  (function initNav() {
    const nav = qs("#nav");
    ScrollTrigger.create({
      start: "top -60",
      onUpdate: (self) => {
        nav.classList.toggle("scrolled", self.scroll() > 60);
      },
    });
  })();

  // ── 2. HERO — staggered entrance ───────────────────
  (function initHero() {
    if (prefersReducedMotion) {
      // Just show everything immediately
      gsap.set(
        [
          "#hero-eyebrow",
          "#hero-headline",
          "#hero-sub",
          "#hero-actions",
          "#hero-visual",
          "#hero-scroll-cue",
        ],
        { opacity: 1, transform: "none" },
      );
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    tl.to("#hero-eyebrow", {
      opacity: 1,
      y: 0,
      duration: 0.9,
      delay: 0.15,
    })
      .to("#hero-headline", { opacity: 1, y: 0, duration: 1.1 }, "-=0.6")
      .to("#hero-sub", { opacity: 1, y: 0, duration: 0.9 }, "-=0.7")
      .to("#hero-actions", { opacity: 1, y: 0, duration: 0.8 }, "-=0.6")
      .to(
        "#hero-visual",
        { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: "power3.out" },
        "-=0.8",
      )
      .to("#hero-scroll-cue", { opacity: 1, duration: 1 }, "-=0.3");
  })();

  // ── 3. HERO GLASSES — idle float animation ─────────
  (function initHeroFloat() {
    if (prefersReducedMotion) return;

    gsap.to("#hero-visual", {
      y: -10,
      duration: 3.5,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
  })();

  // ── 4. FEATURES — pin + rotate + panel fade ────────
  (function initFeatures() {
    const featureSection = qs(".features");
    const glassesEl = qs("#glasses-feature");
    const panels = qsa(".feature-panel");

    if (!featureSection || !glassesEl || panels.length === 0) return;

    // Total scroll distance = number of panels × viewport height
    const panelCount = panels.length;
    const scrollLength = panelCount * 100; // in vh units via end offset

    // Pin the sticky visual (GSAP ScrollTrigger handles the stickiness;
    // CSS sticky ensures smooth pinning without layout jump)
    const stickyTrigger = ScrollTrigger.create({
      trigger: ".features",
      start: "top top",
      end: `+=${panelCount * 100}%`,
      pin: false, // CSS sticky handles this
    });

    // Glasses rotation + scale as a single scrub timeline
    const rotTl = gsap.timeline({
      scrollTrigger: {
        trigger: ".features",
        start: "top top",
        end: `+=${panelCount * 100}%`,
        scrub: 1.5,
      },
    });

    rotTl
      .to(glassesEl, {
        rotateY: 180,
        scale: 1.18,
        duration: panelCount,
        ease: "none",
      })
      .to(
        glassesEl,
        {
          filter:
            "drop-shadow(0 0 60px rgba(110,231,255,0.3)) drop-shadow(0 0 120px rgba(167,139,250,0.18))",
          duration: panelCount / 2,
          ease: "none",
        },
        0,
      );

    // Each panel fades in and out as it scrolls into/out of view
    panels.forEach((panel, i) => {
      const inner = qs(".feature-panel__inner", panel);
      const isLeft =
        inner && inner.classList.contains("feature-panel__inner--left");

      const enterX = isLeft ? -30 : 30;

      gsap.set(inner, { opacity: 0, x: enterX });

      ScrollTrigger.create({
        trigger: ".features",
        start: `top+=${i * 100}% top`,
        end: `top+=${(i + 1) * 100}% top`,
        onEnter: () => {
          gsap.to(inner, {
            opacity: 1,
            x: 0,
            duration: 0.7,
            ease: "power3.out",
          });
        },
        onLeave: () => {
          gsap.to(inner, {
            opacity: 0,
            x: isLeft ? -20 : 20,
            duration: 0.4,
            ease: "power2.in",
          });
        },
        onEnterBack: () => {
          gsap.to(inner, {
            opacity: 1,
            x: 0,
            duration: 0.5,
            ease: "power3.out",
          });
        },
        onLeaveBack: () => {
          gsap.to(inner, {
            opacity: 0,
            x: enterX,
            duration: 0.4,
            ease: "power2.in",
          });
        },
      });
    });
  })();

  // ── 5. EXPLODED VIEW — layer separation ────────────
  (function initExploded() {
    const layers = [
      {
        el: "#layer-frame",
        yOffset: -48,
        xOffset: 0,
        rotation: -6,
        scaleV: 1.05,
      },
      { el: "#layer-lens", yOffset: 0, xOffset: 0, rotation: 0, scaleV: 1.0 },
      { el: "#layer-chip", yOffset: 52, xOffset: 0, rotation: 8, scaleV: 1.1 },
    ];

    // Set initial state — all stacked
    layers.forEach(({ el }) => {
      gsap.set(el, { opacity: 0, y: 0, x: 0, rotation: 0, scale: 0.9 });
    });

    // Entrance — layers fade in together
    gsap.to(
      layers.map((l) => l.el),
      {
        opacity: 1,
        scale: 1,
        stagger: 0.08,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".exploded__stage",
          start: "top 70%",
          toggleActions: "play none none reverse",
        },
      },
    );

    // Explode — layers spread apart
    const explodeTl = gsap.timeline({
      scrollTrigger: {
        trigger: ".exploded__stage",
        start: "top 40%",
        end: "bottom 60%",
        scrub: 1.8,
        toggleActions: "play none none reverse",
      },
    });

    layers.forEach(({ el, yOffset, xOffset, rotation, scaleV }) => {
      explodeTl.to(
        el,
        {
          y: yOffset,
          x: xOffset,
          rotation,
          scale: scaleV,
          ease: "none",
          duration: 1,
        },
        0,
      );
    });

    // Mark layers active for CSS-driven spec label reveal
    layers.forEach(({ el }) => {
      ScrollTrigger.create({
        trigger: ".exploded__stage",
        start: "top 40%",
        onEnter: () => qs(el).classList.add("is-active"),
        onLeaveBack: () => qs(el).classList.remove("is-active"),
      });
    });

    // Spec cards — stagger in
    gsap.from(qsa(".spec-card"), {
      opacity: 0,
      y: 24,
      stagger: 0.08,
      duration: 0.7,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".exploded__specs-grid",
        start: "top 85%",
        toggleActions: "play none none reverse",
      },
    });
  })();

  // ── 6. CTA — pricing card entrance ────────────────
  (function initCTA() {
    const card = qs("#pricing-card");
    if (!card) return;

    gsap.to(card, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: "power4.out",
      scrollTrigger: {
        trigger: card,
        start: "top 82%",
        toggleActions: "play none none reverse",
      },
    });

    // Section header words — slide up
    const ctaTitle = qs(".cta-section__title");
    if (ctaTitle) {
      gsap.from(ctaTitle, {
        opacity: 0,
        y: 30,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ctaTitle,
          start: "top 88%",
        },
      });
    }
  })();

  // ── 7. PREORDER BUTTON — magnetic hover ────────────
  (function initMagneticButton() {
    const btn = qs("#preorder-btn");
    if (!btn) return;

    const STRENGTH = 0.38; // magnetic pull intensity

    function onMove(e) {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * STRENGTH;
      const dy = (e.clientY - cy) * STRENGTH;

      gsap.to(btn, {
        x: dx,
        y: dy,
        duration: 0.4,
        ease: "power2.out",
      });
    }

    function onLeave() {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: "elastic.out(1, 0.5)",
      });
      btn.classList.remove("is-hovered");
    }

    function onEnter() {
      btn.classList.add("is-hovered");
    }

    btn.addEventListener("mousemove", onMove);
    btn.addEventListener("mouseleave", onLeave);
    btn.addEventListener("mouseenter", onEnter);

    // Touch — no magnetic effect needed, just scale feedback
    btn.addEventListener(
      "touchstart",
      () => {
        gsap.to(btn, { scale: 0.97, duration: 0.15 });
      },
      { passive: true },
    );

    btn.addEventListener(
      "touchend",
      () => {
        gsap.to(btn, { scale: 1, duration: 0.3, ease: "elastic.out(1, 0.6)" });
      },
      { passive: true },
    );
  })();

  // ── 8. SECTION HEADERS — generic scroll reveal ─────
  (function initGenericReveals() {
    // Eyebrows
    gsap.utils.toArray(".section-eyebrow").forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 16,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
        },
      });
    });

    // Section titles
    gsap.utils.toArray(".section-title").forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 24,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
        },
      });
    });
  })();

  // ── 9. GLASSES SVG — ambient HUD blink ─────────────
  (function initHUDBlink() {
    if (prefersReducedMotion) return;

    // Pulse the HUD overlay rects periodically
    const hudElements = document.querySelectorAll(
      ".glasses-svg rect[stroke='#6ee7ff'], .glasses-svg rect[stroke='#a78bfa']",
    );

    hudElements.forEach((el, i) => {
      gsap.to(el, {
        opacity: 0.15,
        duration: 1.2,
        delay: i * 0.4,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });
    });
  })();

  // ── 10. FEATURE SECTION HEIGHT ─────────────────────
  // Set the features__panels height equal to panels × 100vh
  // so the CSS sticky visual scrolls correctly
  (function setFeaturesHeight() {
    const panels = qsa(".feature-panel");
    const wrapper = qs(".features__sticky-container");
    if (!wrapper || panels.length === 0) return;

    function updateHeight() {
      const totalHeight = panels.length * window.innerHeight;
      wrapper.style.height = `${totalHeight}px`;
      qs(".features__panels").style.height = `${totalHeight}px`;
    }

    updateHeight();
    window.addEventListener("resize", () => {
      updateHeight();
      ScrollTrigger.refresh();
    });
  })();

  // ── 11. SMOOTH ANCHOR SCROLLING ────────────────────
  (function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        const targetId = this.getAttribute("href").slice(1);
        const target = document.getElementById(targetId);
        if (!target) return;

        e.preventDefault();
        const navH = qs("#nav").offsetHeight;
        const top =
          target.getBoundingClientRect().top + window.pageYOffset - navH;

        window.scrollTo({ top, behavior: "smooth" });
      });
    });
  })();

  // ── 12. FOOTER — fade in ───────────────────────────
  (function initFooter() {
    gsap.from(".footer", {
      opacity: 0,
      y: 20,
      duration: 0.8,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".footer",
        start: "top 95%",
      },
    });
  })();
})();
