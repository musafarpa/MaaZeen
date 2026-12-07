/**
 * ==========================================================================
 * MaaZeen — Premium Unified Motion & Animation Layer
 * File: assets/motion.js
 * 
 * Rules:
 * 1. Content is VISIBLE BY DEFAULT in CSS ([data-anim] { opacity: 1; transform: none; }).
 * 2. JS only adds .anim-init to elements BELOW the viewport at load time.
 * 3. Deep links (#packages, #contact, #faq, #services) reveal immediately without delay.
 * 4. Safety net guarantees everything is .anim-play within 1.5s and on load + 1.0s.
 * 5. prefers-reduced-motion & mobile (<900px) safeguards applied.
 * 6. Turn off all motion cleanly with window.MOTION_OFF = true.
 * ==========================================================================
 */

(function () {
  'use strict';

  // Master switch to turn off all motion
  window.MOTION_OFF = window.MOTION_OFF || false;

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 899px)').matches;

  /**
   * Helper to force-reveal a section or all elements
   */
  function revealTargetSection(hash) {
    if (!hash || hash.length < 2) return;
    try {
      const target = document.querySelector(hash);
      if (target) {
        target.querySelectorAll('[data-anim]').forEach(el => {
          el.classList.remove('anim-init');
          el.classList.add('anim-play');
        });
        if (target.hasAttribute('data-anim')) {
          target.classList.remove('anim-init');
          target.classList.add('anim-play');
        }

        // Also reveal any sibling elements within range
        const tRect = target.getBoundingClientRect();
        const tTop = tRect.top + window.pageYOffset;
        const tBottom = tTop + (tRect.height || 600);
        document.querySelectorAll('[data-anim]').forEach(el => {
          const eRect = el.getBoundingClientRect();
          const eTop = eRect.top + window.pageYOffset;
          if (eTop >= tTop - 400 && eTop <= tBottom + 400) {
            el.classList.remove('anim-init');
            el.classList.add('anim-play');
          }
        });
      }
    } catch (err) {
      // Ignore invalid query selector
    }
  }

  /**
   * Safe initialization of motion layer
   */
  function initMotionLayer() {
    if (window.MOTION_OFF || isReducedMotion) {
      document.querySelectorAll('[data-anim]').forEach(el => {
        el.classList.remove('anim-init');
        el.classList.add('anim-play');
      });
      return;
    }

    const windowH = window.innerHeight || 800;
    const currentHash = window.location.hash;
    const targetSection = (currentHash && currentHash.length > 1) ? document.querySelector(currentHash) : null;

    const animElements = Array.from(document.querySelectorAll('[data-anim]'));

    // 1. Initial State Assignment (ONLY for elements below viewport)
    animElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      const inView = rect.top < windowH + 150 && rect.bottom > -100;
      const isTargeted = targetSection && (targetSection.contains(el) || el === targetSection);

      if (inView || isTargeted) {
        el.classList.add('anim-play');
        el.classList.remove('anim-init');
      } else {
        el.classList.add('anim-init');
      }

      // Stagger index calculation for children in stagger containers
      const parentStagger = el.closest('[data-anim="stagger"]');
      if (parentStagger && parentStagger !== el) {
        const siblings = Array.from(parentStagger.querySelectorAll('[data-anim]')).filter(c => c.closest('[data-anim="stagger"]') === parentStagger);
        const idx = siblings.indexOf(el);
        el.style.setProperty('--stagger-idx', idx >= 0 ? Math.min(idx, 8) : 0);
      }
    });

    // If initial deep link is present, reveal target section immediately
    if (currentHash) {
      revealTargetSection(currentHash);
    }

    // Listen to hash changes and anchor clicks
    window.addEventListener('hashchange', () => {
      revealTargetSection(window.location.hash);
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', () => {
        const hash = anchor.getAttribute('href');
        revealTargetSection(hash);
      });
    });

    // 2. IntersectionObserver for Reveal Animations (Plays ONCE, then unobserves)
    // rootMargin '0px 0px 100px 0px' & threshold 0 ensure elements start playing 100px BEFORE entering viewport
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.classList.add('anim-play');
          el.classList.remove('anim-init');
          el.style.willChange = 'opacity, transform, filter, clip-path';

          // Clean up will-change after animation settles
          el.addEventListener('transitionend', function handler() {
            el.style.willChange = 'auto';
            el.removeEventListener('transitionend', handler);
          });

          obs.unobserve(el);
        }
      });
    }, {
      root: null,
      threshold: 0,
      rootMargin: '0px 0px 100px 0px'
    });

    animElements.forEach(el => {
      if (!el.classList.contains('anim-play')) {
        revealObserver.observe(el);
      }
    });

    // 3. SAFETY NETS: Prevent any stuck hidden elements under all circumstances
    // Safety Net A: 1.5s after DOMContentLoaded
    setTimeout(() => {
      document.querySelectorAll('.anim-init').forEach(el => {
        el.classList.remove('anim-init');
        el.classList.add('anim-play');
        el.style.willChange = 'auto';
      });
    }, 1500);

    // Safety Net B: 2.5s after DOMContentLoaded
    setTimeout(() => {
      document.querySelectorAll('.anim-init').forEach(el => {
        el.classList.remove('anim-init');
        el.classList.add('anim-play');
        el.style.willChange = 'auto';
      });
    }, 2500);

    // Safety Net C: 1.0s after window "load"
    window.addEventListener('load', () => {
      setTimeout(() => {
        document.querySelectorAll('[data-anim]:not(.anim-play), .anim-init').forEach(el => {
          el.classList.remove('anim-init');
          el.classList.add('anim-play');
          el.style.willChange = 'auto';
        });
      }, 1000);
    });

    // Safety Net D: Scroll check throttle (ensures fast scroll / wheel never skips elements)
    let scrollThrottleTimer = null;
    window.addEventListener('scroll', () => {
      if (!scrollThrottleTimer) {
        scrollThrottleTimer = setTimeout(() => {
          scrollThrottleTimer = null;
          const h = window.innerHeight || 800;
          document.querySelectorAll('.anim-init').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.top < h + 150 && r.bottom > -150) {
              el.classList.remove('anim-init');
              el.classList.add('anim-play');
            }
          });
        }, 120);
      }
    }, { passive: true });

    // 4. Section Off-screen Observer (Pause infinite animations when offscreen)
    const sections = document.querySelectorAll('section, footer');
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-offscreen');
        } else {
          entry.target.classList.add('is-offscreen');
        }
      });
    }, { threshold: 0.01 });

    sections.forEach(sec => sectionObserver.observe(sec));

    // 5. Visibility Change (Pause infinite loops when tab is in background)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        document.body.classList.add('tab-hidden');
      } else {
        document.body.classList.remove('tab-hidden');
      }
    });

    // 6. Desktop-Only Micro-Interactions
    if (!isMobile) {
      initDesktopInteractions();
    }

    // 7. Trust Strip Stats Counter
    initNumberCounters();

    // 8. Navbar Scroll Progress & Shrink
    initNavbarScrollProgress();
  }

  /**
   * Desktop Micro-Interactions: Cursor Spotlight, Card 3D Tilt, Magnetic Buttons
   */
  function initDesktopInteractions() {
    // A. Cursor Glow Spotlight (soft Sage 240px, 12% opacity)
    let glow = document.querySelector('.cursor-glow');
    if (!glow) {
      glow = document.createElement('div');
      glow.className = 'cursor-glow';
      glow.setAttribute('aria-hidden', 'true');
      document.body.appendChild(glow);
    }

    let mouseX = -999;
    let mouseY = -999;
    let currentX = -999;
    let currentY = -999;
    let rafGlowId = null;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!rafGlowId) {
        rafGlowId = requestAnimationFrame(updateGlowPosition);
      }
    }, { passive: true });

    function updateGlowPosition() {
      currentX += (mouseX - currentX) * 0.15;
      currentY += (mouseY - currentY) * 0.15;
      glow.style.transform = `translate3d(${Math.round(currentX)}px, ${Math.round(currentY)}px, 0)`;

      if (Math.abs(mouseX - currentX) > 0.5 || Math.abs(mouseY - currentY) > 0.5) {
        rafGlowId = requestAnimationFrame(updateGlowPosition);
      } else {
        rafGlowId = null;
      }
    }

    // B. Hero Parallax on mouse move
    const heroHalo = document.querySelector('.hero-halo');
    const heroImg = document.querySelector('.hero-arch-mask img');
    const heroLeaves = document.querySelectorAll('.hero-leaves-top-right, .hero-leaves-bottom-left');

    if (heroHalo || heroImg || heroLeaves.length > 0) {
      const heroSection = document.getElementById('home');
      if (heroSection) {
        heroSection.addEventListener('mousemove', (e) => {
          const rect = heroSection.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width - 0.5;
          const relY = (e.clientY - rect.top) / rect.height - 0.5;

          if (heroHalo) heroHalo.style.transform = `translate3d(${relX * 12}px, ${relY * 12}px, 0)`;
          if (heroImg) heroImg.style.transform = `scale(1.02) translate3d(${relX * 6}px, ${relY * 6}px, 0)`;
          heroLeaves.forEach(leaf => {
            leaf.style.transform = `translate3d(${relX * 18}px, ${relY * 18}px, 0)`;
          });
        }, { passive: true });

        heroSection.addEventListener('mouseleave', () => {
          if (heroHalo) heroHalo.style.transform = '';
          if (heroImg) heroImg.style.transform = '';
          heroLeaves.forEach(leaf => leaf.style.transform = '');
        });
      }
    }

    // C. 3D Tilt & Cursor Spotlight on Cards
    const interactiveCards = document.querySelectorAll(
      '.service-card, .service-card-small, .package-card, .team-member-card, .story-card, .story-stack-card, .faq-item-card, .contact-card, .contact-form-card'
    );

    interactiveCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${Math.round(x)}px`);
        card.style.setProperty('--my', `${Math.round(y)}px`);

        // Subtle 3D Tilt (max 4deg)
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -3;
        const rotateY = ((x - centerX) / centerX) * 3;
        card.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // D. Magnetic Buttons (max 8px movement)
    const magneticBtns = document.querySelectorAll('.nav-book-pill, .btn-deep-forest, .btn-featured-book, .btn-doc-consult, .btn-submit-consultation');
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.2;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
        const clampedX = Math.max(-8, Math.min(8, x));
        const clampedY = Math.max(-8, Math.min(8, y));
        btn.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
      }, { passive: true });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /**
   * Trust Strip Numbers Counter Animation
   */
  function initNumberCounters() {
    const counterElements = document.querySelectorAll('.stat-number, .stat-num, [data-counter]');
    if (counterElements.length === 0) return;

    let hasCounted = false;
    const trustStrip = document.querySelector('.hero-stats, .team-trust-strip, .stories-stats-strip');

    const counterObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !hasCounted) {
          hasCounted = true;
          counterElements.forEach(el => animateSingleCounter(el));
          obs.disconnect();
        }
      });
    }, { threshold: 0.1 });

    if (trustStrip) {
      counterObserver.observe(trustStrip);
    } else if (counterElements[0]) {
      counterObserver.observe(counterElements[0]);
    }

    function animateSingleCounter(el) {
      const rawText = el.textContent.trim();
      const numMatch = rawText.match(/\d+[\d,]*/);
      if (!numMatch) return;

      const targetNum = parseInt(numMatch[0].replace(/,/g, ''), 10);
      const suffix = rawText.replace(numMatch[0], '');
      const duration = 1600; // 1.6s
      const startTime = performance.now();

      function updateNumber(now) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        // ease-out cubic
        const easeVal = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.floor(easeVal * targetNum);

        el.textContent = currentVal.toLocaleString() + suffix;

        if (progress < 1) {
          requestAnimationFrame(updateNumber);
        } else {
          el.textContent = rawText; // Ensure exact final text
        }
      }

      requestAnimationFrame(updateNumber);
    }
  }

  /**
   * Navbar Scroll Progress Bar & Height Transition
   */
  function initNavbarScrollProgress() {
    const navbar = document.getElementById('navbar');
    let progressBar = document.getElementById('scrollProgressBar');

    if (!progressBar && navbar) {
      progressBar = document.createElement('div');
      progressBar.id = 'scrollProgressBar';
      progressBar.className = 'scroll-progress-bar';
      progressBar.setAttribute('aria-hidden', 'true');
      navbar.appendChild(progressBar);
    }

    function handleScroll() {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;

      if (navbar) {
        if (scrollY > 40) {
          navbar.classList.add('navbar-scrolled', 'is-scrolled');
        } else {
          navbar.classList.remove('navbar-scrolled', 'is-scrolled');
        }
      }

      if (progressBar && docHeight > 0) {
        const progress = Math.min(1, Math.max(0, scrollY / docHeight));
        progressBar.style.transform = `scaleX(${progress})`;
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  // Self-initialize on DOMContentLoaded, or immediately if DOM is already ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMotionLayer);
  } else {
    initMotionLayer();
  }

})();
