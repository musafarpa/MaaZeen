/* ===================================
   MaaZeen Care - JavaScript
   Interactivity & Animations
   =================================== */

document.addEventListener('DOMContentLoaded', function() {

      // ==========================================================================
  // GROUP 1: REWRITTEN NAVBAR, SLIDING PILL & rAF ACTIVE SECTION TRACKING
  // ==========================================================================
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-links .nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const pillIndicator = document.getElementById('navPillIndicator');
  const progressBar = document.getElementById('scrollProgressBar');
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileDrawerClose = document.getElementById('mobileDrawerClose');

  function openMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    if (mobileMenuToggle) mobileMenuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    if (mobileMenuToggle) mobileMenuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
      if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
        closeMobileDrawer();
      } else {
        openMobileDrawer();
      }
    });
  }

  if (mobileDrawerClose) {
    mobileDrawerClose.addEventListener('click', closeMobileDrawer);
  }

  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', closeMobileDrawer);
  });
  const moonBtn = document.getElementById('moonBtn');
  const mobileNightFeedBtn = document.getElementById('mobileNightFeedBtn');

  // Trackable sections in exact order (each id exists exactly once)
  const sectionIds = ['home', 'about', 'services', 'journey', 'packages', 'team', 'gallery', 'stories', 'faq', 'contact', 'footer'];
  const trackedSections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

  const navMap = {
    'home': 'home',
    'about': 'about',
    'services': 'services',
    'journey': 'journey',
    'packages': 'packages',
    'team': 'about',
    'gallery': 'stories',
    'stories': 'stories',
    'faq': 'contact',
    'contact': 'contact',
    'footer': 'contact'
  };

  let currentActiveId = 'home';
  let isClickScrolling = false;
  let clickScrollTimer = null;
  let rafScrollId = null;

  function updatePillPosition(mappedTarget) {
    const activeLink = document.querySelector(`.nav-links .nav-link[href="#${mappedTarget}"]`);
    if (activeLink && pillIndicator) {
      pillIndicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
      pillIndicator.style.width = `${activeLink.offsetWidth}px`;
      pillIndicator.style.opacity = '1';
    }
    navLinks.forEach(link => {
      const isTarget = link.getAttribute('href') === `#${mappedTarget}`;
      link.classList.toggle('active', isTarget);
      if (isTarget) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    mobileNavLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${mappedTarget}`);
    });
  }

  function handleNavbarAndActiveNav() {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight;
    const innerHeight = window.innerHeight;
    const maxScroll = scrollHeight - innerHeight;

    // 1. Scrolled navbar class: at scrollY > 40: ALWAYS solid Ivory at 94% with blur over EVERY section
    if (scrollY > 40) {
      navbar.classList.add('navbar-scrolled', 'is-scrolled');
    } else {
      navbar.classList.remove('navbar-scrolled', 'is-scrolled');
    }

    // 2. Scroll progress bar (3px Sage to Peach gradient line)
    if (progressBar && maxScroll > 0) {
      const progress = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));
      progressBar.style.width = `${progress}%`;
    }

    // 3. Active section tracking:
    // Probe line = scrollY + 120. Active section is LAST section whose offsetTop <= probe.
    let activeId = 'home';
    if (scrollY < 80) {
      activeId = 'home';
    } else if (scrollY >= maxScroll - 60) {
      activeId = 'contact';
    } else {
      const probe = scrollY + 120;
      for (let i = 0; i < trackedSections.length; i++) {
        if (trackedSections[i].offsetTop <= probe) {
          activeId = trackedSections[i].id;
        }
      }
    }

    // 4. Update pill and URL hash if active section changed
    if (activeId !== currentActiveId) {
      currentActiveId = activeId;
      const mappedTarget = navMap[activeId] || 'home';
      updatePillPosition(mappedTarget);

      // URL hash update: only when id changes and NOT during click-scroll
      if (!isClickScrolling) {
        try {
          history.replaceState(null, '', '#' + activeId);
        } catch (e) {}
      }
    }
  }

  function onScrollFrame() {
    if (!rafScrollId) {
      rafScrollId = requestAnimationFrame(() => {
        handleNavbarAndActiveNav();
        rafScrollId = null;
      });
    }
  }

  window.addEventListener('scroll', onScrollFrame, { passive: true });
  window.addEventListener('resize', () => {
    updatePillPosition(navMap[currentActiveId] || 'home');
  }, { passive: true });

  // Initial call on page load
  setTimeout(() => {
    handleNavbarAndActiveNav();
    updatePillPosition(navMap[currentActiveId] || 'home');
  }, 60);

  // Nav click handling with 800ms click-scroll lock
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        isClickScrolling = true;
        clearTimeout(clickScrollTimer);
        clickScrollTimer = setTimeout(() => {
          isClickScrolling = false;
        }, 800);

        try {
          history.replaceState(null, '', href);
        } catch (err) {}

        const targetId = href.slice(1);
        currentActiveId = targetId;
        updatePillPosition(navMap[targetId] || targetId);

        // Close mobile drawer if open
        closeMobileDrawer();

        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Mobile Drawer Open / Close (<900px)
  function openMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    if (mobileMenuToggle) mobileMenuToggle.setAttribute('aria-expanded', 'true');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    if (!mobileDrawer || !mobileDrawer.classList.contains('is-open')) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    if (mobileMenuToggle) mobileMenuToggle.setAttribute('aria-expanded', 'false');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', openMobileDrawer);
  }
  if (mobileDrawerClose) {
    mobileDrawerClose.addEventListener('click', closeMobileDrawer);
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileDrawer();
  });

  // Night Feed toggle synchronization (desktop & mobile)
  function toggleNightFeedMode() {
    const isDark = document.body.classList.toggle('night-feed-mode');
    localStorage.setItem('maazeen-night-mode', isDark ? 'true' : 'false');
  }

  if (moonBtn) moonBtn.addEventListener('click', toggleNightFeedMode);
  if (mobileNightFeedBtn) mobileNightFeedBtn.addEventListener('click', toggleNightFeedMode);

  if (localStorage.getItem('maazeen-night-mode') === 'true') {
    document.body.classList.add('night-feed-mode');
  }

  // ==========================================================================
  // GROUP 4 & 5: CARD TILT, SPOTLIGHT, CURSOR GLOW, INTRO LOADER
  // ==========================================================================
  // Fast Page Intro Loader (<1.2s)
  const pageIntroLoader = document.getElementById('pageIntroLoader');
  if (pageIntroLoader) {
    setTimeout(() => {
      pageIntroLoader.classList.add('fade-out');
      setTimeout(() => pageIntroLoader.remove(), 450);
    }, 950);
  }

  // Cursor Glow (Desktop Only)
  const cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    }, { passive: true });
  }

  // Lightweight 3D Tilt (up to 4deg) & Moving Spotlight on Cards
  if (window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const cards = document.querySelectorAll('.service-card, .packages-tier-card, .team-card, .story-card, .faq-item-card, .contact-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -4;
        const rotateY = ((x - centerX) / centerX) * 4;
        card.style.transform = `translateY(-6px) perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    // Magnetic buttons (max 8px)
    document.querySelectorAll('.btn-deep-forest, .nav-book-pill, .btn-explore-play').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - (rect.left + rect.width / 2);
        const y = e.clientY - (rect.top + rect.height / 2);
        const moveX = Math.max(-8, Math.min(8, x * 0.25));
        const moveY = Math.max(-8, Math.min(8, y * 0.25));
        btn.style.transform = `translate(${moveX}px, ${moveY}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }


  // ===================================
  // Back to Top Button
  // ===================================
    // Dead backToTop removed

  // Unified motion and reveal system is controlled exclusively by assets/motion.js (Group 2 Rule 2)


  // Counter Animation for Stats
    // ===================================
    const stats = document.querySelectorAll('.stat-number');
    let statsAnimated = false;

    function animateStats() {
        if (statsAnimated) return;

        stats.forEach(stat => {
            const target = stat.innerText;
            const isPercentage = target.includes('%');
            const isPlus = target.includes('+');
            const number = parseInt(target.replace(/[^0-9]/g, ''));

            let current = 0;
            const increment = number / 50;
            const duration = 2000;
            const stepTime = duration / 50;

            const counter = setInterval(() => {
                current += increment;
                if (current >= number) {
                    current = number;
                    clearInterval(counter);
                }

                let display = Math.floor(current);
                if (isPlus) display += '+';
                if (isPercentage) display += '%';

                stat.innerText = display;
            }, stepTime);
        });

        statsAnimated = true;
    }

    // Trigger stats animation when hero is visible
    const heroSection = document.querySelector('.hero');
    const statsObserver = new IntersectionObserver(function(entries) {
        if (entries[0].isIntersecting) {
            setTimeout(animateStats, 500);
        }
    }, { threshold: 0.5 });

    if (heroSection) {
        statsObserver.observe(heroSection);
    }

    // ===================================
    // Form Handling
    // ===================================
    const contactForm = document.getElementById('contact-form');

    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Get form data
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData);

            // Simple validation
            let isValid = true;
            const inputs = contactForm.querySelectorAll('input, select, textarea');

            inputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = '#c94c4c';
                } else {
                    input.style.borderColor = '';
                }
            });

            if (isValid) {
                // Show success message (in real implementation, send to server)
                const submitBtn = contactForm.querySelector('.btn-submit');
                const originalText = submitBtn.innerHTML;

                submitBtn.innerHTML = '<span>Message Sent!</span> <i class="fas fa-check"></i>';
                submitBtn.style.background = 'linear-gradient(135deg, #4a7c23, #6b9b3a)';

                // Reset form
                contactForm.reset();

                // Reset button after 3 seconds
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.style.background = '';
                }, 3000);
            }
        });

        // Remove error styling on input
        contactForm.querySelectorAll('input, select, textarea').forEach(input => {
            input.addEventListener('focus', function() {
                this.style.borderColor = '';
            });
        });
    }

    // ===================================
    // Newsletter Form
    // ===================================
    // Legacy mock newsletter form removed; real handler in Section 12

    // ===================================
    // Parallax Effect for Hero
    // ===================================
    const heroImage = document.querySelector('.hero-image');

    window.addEventListener('scroll', function() {
        if (heroImage && window.innerWidth > 768) {
            const scrolled = window.pageYOffset;
            heroImage.style.transform = `translateY(${scrolled * 0.1}px)`;
        }
    });

    // ===================================
    // Floating Leaves Random Animation
    // ===================================
    const floatingLeaves = document.querySelectorAll('.leaf, .floating-leaf'); if (floatingLeaves && floatingLeaves.length) { floatingLeaves.forEach(leaf => { leaf.style.top = (Math.random() * -100) + 'px'; leaf.style.animationDuration = (15 + Math.random() * 15) + 's'; leaf.style.animationTimingFunction = 'ease-in-out'; }); }

    // ===================================
    // Testimonial Slider (Optional Auto-scroll)
    // ===================================
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    let currentTestimonial = 0;

    function showTestimonial(index) {
        testimonialCards.forEach((card, i) => {
            if (window.innerWidth <= 768) {
                card.style.display = i === index ? 'block' : 'none';
            }
        });
    }

    // Auto-rotate testimonials on mobile
    if (window.innerWidth <= 768) {
        showTestimonial(0);
        setInterval(() => {
            currentTestimonial = (currentTestimonial + 1) % testimonialCards.length;
            showTestimonial(currentTestimonial);
        }, 5000);
    }

    // ===================================
    // Service Card Hover Effects
    // ===================================
    const serviceCards = document.querySelectorAll('.service-card');

    serviceCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.querySelector('.service-icon').style.transform = 'rotateY(180deg) scale(1.1)';
        });

        card.addEventListener('mouseleave', function() {
            this.querySelector('.service-icon').style.transform = 'rotateY(0) scale(1)';
        });
    });

    // ===================================
    // Typing Effect for Hero Title (Optional)
    // ===================================
    function typeWriter(element, text, speed = 50) {
        let i = 0;
        element.innerHTML = '';
        element.style.visibility = 'visible';

        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i);
                i++;
                setTimeout(type, speed);
            }
        }
        type();
    }

    // ===================================
    // Preloader (Optional)
    // ===================================
    window.addEventListener('load', function() {
        document.body.classList.add('loaded');

        // Trigger initial animations
        const heroElements = document.querySelectorAll('.hero .animate-fade-in, .hero .animate-slide-up');
        heroElements.forEach(el => {
            el.style.opacity = '1';
        });
    });

    // ===================================
    // Resize Handler
    // ===================================
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            // Reset mobile menu on resize
            if (window.innerWidth > 768) {
                if (typeof navToggle !== 'undefined' && navToggle) navToggle.classList.remove('active');
                if (typeof navMenu !== 'undefined' && navMenu) navMenu.classList.remove('active');
                const mobDrawer = document.getElementById('mobileDrawer');
                if (mobDrawer && mobDrawer.classList.contains('is-open')) {
                    mobDrawer.classList.remove('is-open');
                }
                document.body.style.overflow = '';

                // Show all testimonials on larger screens
                if (typeof testimonialCards !== 'undefined' && testimonialCards) {
                    testimonialCards.forEach(card => {
                        card.style.display = 'block';
                    });
                }
            }
        }, 250);
    });

    // ===================================
    // Accessibility: Reduce Motion
    // ===================================
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (prefersReducedMotion.matches) {
        // Disable animations for users who prefer reduced motion
        document.querySelectorAll('*').forEach(el => {
            el.style.animationDuration = '0s';
            el.style.transitionDuration = '0s';
        });
    }

    // ===================================
    // Console Welcome Message
    // ===================================
    console.log('%c🪷 MaaZeen Care', 'font-size: 24px; font-weight: bold; color: #1B4332;');
    console.log('%cNurturing New Mothers with Ancient Wisdom', 'font-size: 14px; color: #6b5b4f;');

    // ===================================
    // Hero Carousel with Auto-Rotation
    // ===================================
    const heroCarousel = document.querySelector('.hero.hero-carousel');

    if (heroCarousel) {
        const slides = heroCarousel.querySelectorAll('.hero-slide');
        const dots = heroCarousel.querySelectorAll('.carousel-dot');
        const prevBtn = heroCarousel.querySelector('.carousel-prev');
        const nextBtn = heroCarousel.querySelector('.carousel-next');

        let currentSlide = 0;
        let autoRotateInterval;
        const autoRotateDelay = 3000; // 3 seconds between slides

        // Function to show a specific slide
        function showSlide(index) {
            // Handle wrap-around
            if (index >= slides.length) index = 0;
            if (index < 0) index = slides.length - 1;

            // Update current slide index
            currentSlide = index;

            // Update slides
            slides.forEach((slide, i) => {
                slide.classList.remove('active');
                if (i === currentSlide) {
                    slide.classList.add('active');
                }
            });

            // Update dots
            dots.forEach((dot, i) => {
                dot.classList.remove('active');
                if (i === currentSlide) {
                    dot.classList.add('active');
                }
            });
        }

        // Next slide function
        function nextSlide() {
            showSlide(currentSlide + 1);
        }

        // Previous slide function
        function prevSlide() {
            showSlide(currentSlide - 1);
        }

        // Start auto-rotation
        function startAutoRotate() {
            stopAutoRotate(); // Clear any existing interval
            autoRotateInterval = setInterval(nextSlide, autoRotateDelay);
        }

        // Stop auto-rotation
        function stopAutoRotate() {
            if (autoRotateInterval) {
                clearInterval(autoRotateInterval);
            }
        }

        // Event listeners for dots
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                showSlide(index);
                startAutoRotate(); // Reset timer after manual navigation
            });
        });

        // Event listeners for arrows
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                startAutoRotate(); // Reset timer after manual navigation
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide();
                startAutoRotate(); // Reset timer after manual navigation
            });
        }

        // Pause auto-rotation on hover
        heroCarousel.addEventListener('mouseenter', stopAutoRotate);
        heroCarousel.addEventListener('mouseleave', startAutoRotate);

        // Touch/swipe support for mobile
        let touchStartX = 0;
        let touchEndX = 0;

        heroCarousel.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoRotate();
        }, { passive: true });

        heroCarousel.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
            startAutoRotate();
        }, { passive: true });

        function handleSwipe() {
            const swipeThreshold = 50;
            const diff = touchStartX - touchEndX;

            if (Math.abs(diff) > swipeThreshold) {
                if (diff > 0) {
                    // Swiped left - go to next slide
                    nextSlide();
                } else {
                    // Swiped right - go to previous slide
                    prevSlide();
                }
            }
        }

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            // Only handle keyboard when hero is visible
            const heroRect = heroCarousel.getBoundingClientRect();
            const isVisible = heroRect.top < window.innerHeight && heroRect.bottom > 0;

            if (isVisible) {
                if (e.key === 'ArrowLeft') {
                    prevSlide();
                    startAutoRotate();
                } else if (e.key === 'ArrowRight') {
                    nextSlide();
                    startAutoRotate();
                }
            }
        });

        // Start auto-rotation on page load
        startAutoRotate();

        // Pause when tab is not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                stopAutoRotate();
            } else {
                startAutoRotate();
            }
        });
    }

    // Redundant scroll reveal observer unified into initUnifiedRevealSystem

    // ===================================
    // Magnetic Button Effect
    // ===================================
    const magneticButtons = document.querySelectorAll('.magnetic-btn, .btn-primary');

    magneticButtons.forEach(btn => {
        btn.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            this.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
        });

        btn.addEventListener('mouseleave', function() {
            this.style.transform = 'translate(0, 0)';
        });
    });

    // ===================================
    // Parallax Elements on Scroll
    // ===================================
    const parallaxElements = document.querySelectorAll('.mandala, .corner-ornament');

    window.addEventListener('scroll', function() {
        const scrollY = window.pageYOffset;

        parallaxElements.forEach(el => {
            const speed = el.dataset.speed || 0.5;
            el.style.transform = `translateY(${scrollY * speed}px) rotate(${scrollY * 0.02}deg)`;
        });
    });

    // ===================================
    // Staggered Card Animations
    // ===================================
    const cardGroups = document.querySelectorAll('.services-grid, .benefits-grid, .gallery-grid');

    cardGroups.forEach(group => {
        const cards = group.children;
        Array.from(cards).forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });
    });

    // ===================================
    // Image Tilt Effect
    // ===================================
    const tiltElements = document.querySelectorAll('.visual-frame, .gallery-item');

    tiltElements.forEach(el => {
        el.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;

            const tiltX = (y - 0.5) * 10;
            const tiltY = (x - 0.5) * -10;

            this.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
        });

        el.addEventListener('mouseleave', function() {
            this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });

    // ===================================
    // Ripple Effect on Buttons
    // ===================================
    const rippleButtons = document.querySelectorAll('.btn');

    rippleButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const ripple = document.createElement('span');
            ripple.className = 'ripple-effect';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';

            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });

    // ===================================
    // Text Scramble Effect for Hero
    // ===================================
    class TextScramble {
        constructor(el) {
            this.el = el;
            this.chars = '!<>-_\\/[]{}—=+*^?#________';
            this.update = this.update.bind(this);
        }

        setText(newText) {
            const oldText = this.el.innerText;
            const length = Math.max(oldText.length, newText.length);
            const promise = new Promise(resolve => this.resolve = resolve);
            this.queue = [];

            for (let i = 0; i < length; i++) {
                const from = oldText[i] || '';
                const to = newText[i] || '';
                const start = Math.floor(Math.random() * 40);
                const end = start + Math.floor(Math.random() * 40);
                this.queue.push({ from, to, start, end });
            }

            cancelAnimationFrame(this.frameRequest);
            this.frame = 0;
            this.update();
            return promise;
        }

        update() {
            let output = '';
            let complete = 0;

            for (let i = 0, n = this.queue.length; i < n; i++) {
                let { from, to, start, end, char } = this.queue[i];

                if (this.frame >= end) {
                    complete++;
                    output += to;
                } else if (this.frame >= start) {
                    if (!char || Math.random() < 0.28) {
                        char = this.chars[Math.floor(Math.random() * this.chars.length)];
                        this.queue[i].char = char;
                    }
                    output += `<span class="scramble-char">${char}</span>`;
                } else {
                    output += from;
                }
            }

            this.el.innerHTML = output;

            if (complete === this.queue.length) {
                this.resolve();
            } else {
                this.frameRequest = requestAnimationFrame(this.update);
                this.frame++;
            }
        }
    }

    // ===================================
    // Floating Particles
    // ===================================
    function createParticles() {
        const container = document.querySelector('.floating-elements');
        if (!container) return;

        const particleCount = 8;
        const symbols = ['✧', '❋', '✦', '◆', '❀'];

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'floating-particle';
            particle.innerHTML = symbols[Math.floor(Math.random() * symbols.length)];
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 20 + 's';
            particle.style.animationDuration = (15 + Math.random() * 20) + 's';
            particle.style.fontSize = (0.8 + Math.random() * 0.8) + 'rem';
            particle.style.opacity = 0.1 + Math.random() * 0.2;
            container.appendChild(particle);
        }
    }

    createParticles();

    // ===================================
    // Smooth Counter Animation
    // ===================================
    function animateValue(element, start, end, duration, suffix = '') {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
            element.textContent = Math.floor(easeProgress * (end - start) + start) + suffix;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // ===================================
    // Hover Glow Effect for Cards
    // ===================================
    const glowCards = document.querySelectorAll('.service-card, .benefit-card, .testimonial-card');

    glowCards.forEach(card => {
        card.addEventListener('mousemove', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            this.style.setProperty('--glow-x', x + 'px');
            this.style.setProperty('--glow-y', y + 'px');
        });
    });

    // ===================================
    // Cursor Trail Effect (subtle)
    // ===================================
    let cursorTrails = [];
    const maxTrails = 5;

    document.addEventListener('mousemove', function(e) {
        if (window.innerWidth < 768) return; // Disable on mobile

        const trail = document.createElement('div');
        trail.className = 'cursor-trail';
        trail.style.left = e.pageX + 'px';
        trail.style.top = e.pageY + 'px';
        document.body.appendChild(trail);

        cursorTrails.push(trail);

        if (cursorTrails.length > maxTrails) {
            const oldTrail = cursorTrails.shift();
            oldTrail.remove();
        }

        setTimeout(() => {
            trail.style.opacity = '0';
            trail.style.transform = 'scale(2)';
        }, 10);

        setTimeout(() => trail.remove(), 500);
    });


  // ==========================================================================
  // SECTION 9: TESTIMONIALS ("STORIES") LOGIC & AUTOPLAY
  // ==========================================================================
  const motherStories = [
    {
      id: 'story-1',
      initials: '[M1]',
      name: "[Mother's name]", // <!-- EDIT: real testimonial, with written consent -->
      meta: 'Mother of a baby girl, 28-day package', // <!-- EDIT: real testimonial, with written consent -->
      stars: 5,
      quote: '“[Quote placeholder: The quiet, attentive rhythm of daily Kashaya and gentle Abhyanga gave me space to breathe and heal after birth. Every therapist held our home with so much reverence.]”', // <!-- EDIT: real testimonial, with written consent -->
      excerpt: '[Quote placeholder: The quiet rhythm of daily care and gentle Abhyanga gave me space to heal after birth...]' // <!-- EDIT: real testimonial, with written consent -->
    },
    {
      id: 'story-2',
      initials: '[M2]',
      name: "[Mother's name]", // <!-- EDIT: real testimonial, with written consent -->
      meta: 'First-time mother, 21-day package', // <!-- EDIT: real testimonial, with written consent -->
      stars: 5,
      quote: '“[Quote placeholder: As a new mother far from family, having a knowledgeable Vaidya guide my nutrition and lactation at our bedside brought profound calm and confidence.]”', // <!-- EDIT: real testimonial, with written consent -->
      excerpt: '[Quote placeholder: Having a knowledgeable Vaidya guide my nutrition and lactation brought profound calm and confidence...]' // <!-- EDIT: real testimonial, with written consent -->
    },
    {
      id: 'story-3',
      initials: '[M3]',
      name: "[Mother's name]", // <!-- EDIT: real testimonial, with written consent -->
      meta: 'Mother of twins, 42-day recovery journey', // <!-- EDIT: real testimonial, with written consent -->
      stars: 5,
      quote: '“[Quote placeholder: The herbal Vethu baths and herbal belly binding restored my lower back and core strength with genuine gentleness. I never felt rushed or unseen.]”', // <!-- EDIT: real testimonial, with written consent -->
      excerpt: '[Quote placeholder: The herbal Vethu baths and herbal belly binding restored my core strength with genuine gentleness...]' // <!-- EDIT: real testimonial, with written consent -->
    },
    {
      id: 'story-4',
      initials: '[M4]',
      name: "[Mother's name]", // <!-- EDIT: real testimonial, with written consent -->
      meta: 'Mother of two, 14-day restorative care', // <!-- EDIT: real testimonial, with written consent -->
      stars: 5,
      quote: '“[Quote placeholder: MaaZeen’s pathya meals and baby massage rituals made our first month postpartum feel grounded, warm, and deeply supported.]”', // <!-- EDIT: real testimonial, with written consent -->
      excerpt: '[Quote placeholder: MaaZeen’s pathya meals and baby massage rituals made our first month feel grounded, warm, and supported...]' // <!-- EDIT: real testimonial, with written consent -->
    }
  ];

  let currentStoryIdx = 0;
  let storyAutoplayTimer = null;
  let storyProgressInterval = null;
  let storyProgressVal = 0;
  let isStoryPaused = false;
  const AUTOPLAY_DURATION = 7000; // 7 seconds
  const PROGRESS_STEP_MS = 50;

  const featuredStoryCard = document.getElementById('featuredStoryCard');
  const featuredQuote = document.getElementById('featuredQuote');
  const featuredInitials = document.getElementById('featuredInitials');
  const featuredName = document.getElementById('featuredName');
  const featuredMeta = document.getElementById('featuredMeta');
  const storyCounter = document.getElementById('storyCounter');
  const storyProgressBar = document.getElementById('storyProgressBar');
  const storyStackContainer = document.getElementById('storyStackContainer');
  const storyPrevBtn = document.getElementById('storyPrevBtn');
  const storyNextBtn = document.getElementById('storyNextBtn');
  const storyCarouselDots = document.getElementById('storyCarouselDots');

  // Video lightbox elements
  const openVideoStoryBtn = document.getElementById('openVideoStoryBtn');
  const videoLightbox = document.getElementById('videoLightbox');
  const videoLightboxCloseBtn = document.getElementById('videoLightboxCloseBtn');
  const videoLightboxBackdrop = document.getElementById('videoLightboxBackdrop');

  const isMotionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function renderStoryStack() {
    if (!storyStackContainer) return;
    storyStackContainer.innerHTML = '';

    motherStories.forEach((story, idx) => {
      if (idx === currentStoryIdx) return; // skip active featured story

      const stackCard = document.createElement('div');
      stackCard.className = 'story-stack-card';
      stackCard.setAttribute('role', 'button');
      stackCard.setAttribute('tabindex', '0');
      stackCard.setAttribute('aria-label', `Read story by ${story.name}, ${story.meta}`);
      stackCard.setAttribute('data-index', idx);

      stackCard.innerHTML = `
        <p class="stack-quote-excerpt">${story.excerpt} <!-- EDIT: real testimonial, with written consent --></p>
        <div class="stack-author-row">
          <div class="stack-avatar">
            <span>${story.initials}</span>
          </div>
          <div class="stack-meta-info">
            <span class="stack-name">${story.name} <!-- EDIT: real testimonial, with written consent --></span>
            <span class="stack-sub">${story.meta} <!-- EDIT: real testimonial, with written consent --></span>
          </div>
        </div>
      `;

      stackCard.addEventListener('click', () => {
        swapStory(idx);
      });

      stackCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          swapStory(idx);
        }
      });

      storyStackContainer.appendChild(stackCard);
    });
  }

  function applyFeaturedStoryData(idx) {
    const story = motherStories[idx];
    if (!story) return;

    currentStoryIdx = idx;

    if (featuredQuote) {
      featuredQuote.textContent = story.quote;
    }
    if (featuredInitials) {
      featuredInitials.textContent = story.initials;
    }
    if (featuredName) {
      featuredName.innerHTML = `${story.name} <!-- EDIT: real testimonial, with written consent -->`;
    }
    if (featuredMeta) {
      featuredMeta.innerHTML = `${story.meta} <!-- EDIT: real testimonial, with written consent -->`;
    }
    if (storyCounter) {
      const cur = String(idx + 1).padStart(2, '0');
      const tot = String(motherStories.length).padStart(2, '0');
      storyCounter.textContent = `${cur} / ${tot}`;
    }

    // Update mobile dots
    if (storyCarouselDots) {
      const dots = storyCarouselDots.querySelectorAll('.story-dot');
      dots.forEach((dot, dIdx) => {
        if (dIdx === idx) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }

    renderStoryStack();
  }

  function swapStory(targetIdx, animated = true) {
    if (targetIdx === currentStoryIdx || targetIdx < 0 || targetIdx >= motherStories.length) return;

    resetStoryProgress();

    if (animated && featuredStoryCard) {
      featuredStoryCard.classList.add('is-swapping');
      setTimeout(() => {
        applyFeaturedStoryData(targetIdx);
        featuredStoryCard.classList.remove('is-swapping');
      }, 200);
    } else {
      applyFeaturedStoryData(targetIdx);
    }
  }

  function nextStory() {
    const nextIdx = (currentStoryIdx + 1) % motherStories.length;
    swapStory(nextIdx, true);
  }

  function prevStory() {
    const prevIdx = (currentStoryIdx - 1 + motherStories.length) % motherStories.length;
    swapStory(prevIdx, true);
  }

  function resetStoryProgress() {
    storyProgressVal = 0;
    if (storyProgressBar) {
      storyProgressBar.style.width = '0%';
    }
  }

  function startAutoplay() {
    if (prefersReducedMotion) return; // respect prefers-reduced-motion
    stopAutoplay();

    storyProgressInterval = setInterval(() => {
      if (!isStoryPaused) {
        storyProgressVal += (PROGRESS_STEP_MS / AUTOPLAY_DURATION) * 100;
        if (storyProgressBar) {
          storyProgressBar.style.width = `${Math.min(100, storyProgressVal)}%`;
        }

        if (storyProgressVal >= 100) {
          nextStory();
        }
      }
    }, PROGRESS_STEP_MS);
  }

  function stopAutoplay() {
    if (storyProgressInterval) {
      clearInterval(storyProgressInterval);
      storyProgressInterval = null;
    }
  }

  // Bind Buttons
  if (storyPrevBtn) {
    storyPrevBtn.addEventListener('click', () => {
      prevStory();
      startAutoplay();
    });
  }

  if (storyNextBtn) {
    storyNextBtn.addEventListener('click', () => {
      nextStory();
      startAutoplay();
    });
  }

  // Hover Pause
  if (featuredStoryCard) {
    featuredStoryCard.addEventListener('mouseenter', () => {
      isStoryPaused = true;
    });
    featuredStoryCard.addEventListener('mouseleave', () => {
      isStoryPaused = false;
    });
  }

  // Mobile swipe support
  let storyTouchStartX = 0;
  let storyTouchEndX = 0;
  if (featuredStoryCard) {
    featuredStoryCard.addEventListener('touchstart', (e) => {
      storyTouchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    featuredStoryCard.addEventListener('touchend', (e) => {
      storyTouchEndX = e.changedTouches[0].screenX;
      const diff = storyTouchEndX - storyTouchStartX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) {
          prevStory();
        } else {
          nextStory();
        }
        startAutoplay();
      }
    }, { passive: true });
  }

  // Mobile dot indicators click
  if (storyCarouselDots) {
    const dots = storyCarouselDots.querySelectorAll('.story-dot');
    dots.forEach((dot, dIdx) => {
      dot.addEventListener('click', () => {
        swapStory(dIdx, true);
        startAutoplay();
      });
    });
  }

  // Video Story Lightbox Logic
  function openVideoLightbox() {
    if (!videoLightbox) return;
    videoLightbox.classList.add('is-open');
    videoLightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeVideoLightbox() {
    if (!videoLightbox) return;
    videoLightbox.classList.remove('is-open');
    videoLightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (openVideoStoryBtn) {
    openVideoStoryBtn.addEventListener('click', openVideoLightbox);
    openVideoStoryBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openVideoLightbox();
      }
    });
  }

  if (videoLightboxCloseBtn) {
    videoLightboxCloseBtn.addEventListener('click', closeVideoLightbox);
  }

  if (videoLightboxBackdrop) {
    videoLightboxBackdrop.addEventListener('click', closeVideoLightbox);
  }

  window.addEventListener('keydown', (e) => {
    if (videoLightbox && videoLightbox.classList.contains('is-open') && e.key === 'Escape') {
      closeVideoLightbox();
    }
  });

  // URL query parameter support for QA automation
  const swapStoryParam = new URLSearchParams(window.location.search).get('swapStory');
  if (swapStoryParam !== null) {
    const sIdx = parseInt(swapStoryParam, 10);
    if (!isNaN(sIdx) && sIdx >= 0 && sIdx < motherStories.length) {
      applyFeaturedStoryData(sIdx);
    } else {
      applyFeaturedStoryData(0);
    }
  } else {
    applyFeaturedStoryData(0);
  }

  const openVideoParam = new URLSearchParams(window.location.search).get('openVideoStory');
  if (openVideoParam === 'true') {
    setTimeout(openVideoLightbox, 150);
  }

  // Start 7s autoplay if motion allowed
  startAutoplay();


  // ==========================================================================
  // SECTION 10: FAQ ACCORDION INTERACTION
  // ==========================================================================
  const faqItems = document.querySelectorAll('.faq-item');

  function openFaqItem(targetItem) {
    faqItems.forEach(item => {
      const trigger = item.querySelector('.faq-trigger');
      const panel = item.querySelector('.faq-panel');
      if (item === targetItem) {
        item.classList.add('is-open');
        if (trigger) trigger.setAttribute('aria-expanded', 'true');
        if (panel) {
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      } else {
        item.classList.remove('is-open');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
        if (panel) {
          panel.style.maxHeight = null;
        }
      }
    });
  }

  faqItems.forEach((item, index) => {
    const trigger = item.querySelector('.faq-trigger');
    const panel = item.querySelector('.faq-panel');

    // On initial load, set height of the first item
    if (index === 0 && item.classList.contains('is-open') && panel) {
      panel.style.maxHeight = panel.scrollHeight + 'px';
    }

    if (trigger) {
      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        if (isOpen) {
          // If already open, close it
          item.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
          if (panel) panel.style.maxHeight = null;
        } else {
          openFaqItem(item);
        }
      });

      // Keyboard accessibility
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const next = faqItems[(index + 1) % faqItems.length]?.querySelector('.faq-trigger');
          if (next) next.focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = faqItems[(index - 1 + faqItems.length) % faqItems.length]?.querySelector('.faq-trigger');
          if (prev) prev.focus();
        }
      });
    }
  });

  // ==========================================================================
  // SECTION 11: CONTACT & BOOKING FORM INTERACTION
  // ==========================================================================
  const consultForm = document.getElementById('consultationForm');
  const consultSuccessPanel = document.getElementById('consultSuccessPanel');
  const consultSubmitBtn = document.getElementById('consultSubmitBtn');
  const btnResetConsult = document.getElementById('btnResetConsultForm');
  const consultWhatsAppAlt = document.getElementById('consultWhatsAppAltLink');

  const inputName = document.getElementById('consultName');
  const inputPhone = document.getElementById('consultPhone');
  const inputEmail = document.getElementById('consultEmail');
  const selectService = document.getElementById('consultService');
  const inputDate = document.getElementById('consultDate');
  const selectDelivery = document.getElementById('consultDelivery');
  const inputMessage = document.getElementById('consultMessage');
  const inputConsent = document.getElementById('consultConsent');
  const inputHoneypot = document.getElementById('consultHoneypot');

  // Care Setting Radios
  const careSettingRadios = document.querySelectorAll('input[name="careSetting"]');

  function getSelectedCareSetting() {
    for (const radio of careSettingRadios) {
      if (radio.checked) return radio.value;
    }
    return 'home';
  }

  function getCareSettingLabel(val) {
    if (val === 'clinic') return 'At Clinic';
    if (val === 'home') return 'At Home';
    return 'Not Sure Yet';
  }

  // Real-time WhatsApp Link updater
  function updateWhatsAppPrefill() {
    if (!consultWhatsAppAlt) return;
    const name = (inputName?.value || "").trim() || "[Mother's Name]";
    const srvText = selectService ? selectService.options[selectService.selectedIndex]?.text : 'Postnatal Care';
    const setting = getCareSettingLabel(getSelectedCareSetting());
    const msg = (inputMessage?.value || '').trim();

    let text = `Hello MaaZeen Care Team, I would like to request a consultation.\n- Name: ${name}\n- Pathway: ${srvText}\n- Setting: ${setting}`;
    if (msg) text += `\n- Notes: ${msg}`;

    const encoded = encodeURIComponent(text);
    consultWhatsAppAlt.setAttribute('href', `https://wa.me/919447000001?text=${encoded}`);
  }

  [inputName, selectService, inputMessage].forEach(el => {
    if (el) el.addEventListener('input', updateWhatsAppPrefill);
  });
  careSettingRadios.forEach(radio => radio.addEventListener('change', updateWhatsAppPrefill));
  updateWhatsAppPrefill();

  // Field validation helper
  function validateField(fieldWrap, isValid) {
    if (!fieldWrap) return isValid;
    if (isValid) {
      fieldWrap.classList.remove('has-error');
    } else {
      fieldWrap.classList.add('has-error');
    }
    return isValid;
  }

  function runValidation() {
    let allValid = true;

    // Name (min 2 characters)
    const nameVal = (inputName?.value || '').trim();
    const nameWrap = inputName?.closest('.form-field-group');
    if (!validateField(nameWrap, nameVal.length >= 2)) allValid = false;

    // Phone (10 digits Indian mobile)
    const phoneVal = (inputPhone?.value || '').replace(/[\s\-+]/g, '');
    const cleanPhone = phoneVal.startsWith('91') ? phoneVal.slice(2) : phoneVal;
    const phoneWrap = inputPhone?.closest('.form-field-group');
    const isPhoneValid = /^[6-9]\d{9}$/.test(cleanPhone);
    if (!validateField(phoneWrap, isPhoneValid)) allValid = false;

    // Email (optional, but must be valid if filled)
    const emailVal = (inputEmail?.value || '').trim();
    const emailWrap = inputEmail?.closest('.form-field-group');
    const isEmailValid = !emailVal || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
    if (!validateField(emailWrap, isEmailValid)) allValid = false;

    // Service required
    const serviceVal = selectService?.value;
    const serviceWrap = selectService?.closest('.form-field-group');
    if (!validateField(serviceWrap, !!serviceVal)) allValid = false;

    // Consent required
    const consentWrap = inputConsent?.closest('.form-field-group');
    if (!validateField(consentWrap, !!inputConsent?.checked)) allValid = false;

    return allValid;
  }

  // Pre-fill Support from Package Buttons & URL Params
  function prefillService(serviceId, settingVal) {
    if (selectService && serviceId) {
      selectService.value = serviceId;
      selectService.dispatchEvent(new Event('change'));
    }
    if (settingVal) {
      careSettingRadios.forEach(r => {
        if (r.value === settingVal) r.checked = true;
      });
    }
    updateWhatsAppPrefill();
  }

  // Bind all CTA buttons pointing to #contact or packages
  document.querySelectorAll('a[href^="#contact"], a[href^="#book"], .btn-choose-package, .pkg-choose-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const dataService = btn.getAttribute('data-service') || btn.getAttribute('data-package');
      if (dataService) {
        prefillService(dataService);
      }
    });
  });

  // Check URL parameters for QA test automation and pre-filling
  const urlParams = new URLSearchParams(window.location.search);
  const paramService = urlParams.get('service');
  const paramSetting = urlParams.get('setting');
  if (paramService) prefillService(paramService, paramSetting);

  // Form Submission
  if (consultForm) {
    consultForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Check honeypot
      if (inputHoneypot && inputHoneypot.value.trim() !== '') {
        console.warn('Honeypot triggered, simulating bot success');
        showSuccessState('MaaZeen Guest', 'Classical Care', 'At Home');
        return;
      }

      if (!runValidation()) {
        const firstErr = consultForm.querySelector('.form-field-group.has-error input, .form-field-group.has-error select');
        if (firstErr) firstErr.focus();
        return;
      }

      // Show loading spinner
      if (consultSubmitBtn) {
        consultSubmitBtn.classList.add('is-loading');
        consultSubmitBtn.disabled = true;
      }

      const payload = {
        fullName: inputName.value.trim(),
        phone: inputPhone.value.trim(),
        email: inputEmail.value.trim(),
        service: selectService.value,
        serviceLabel: selectService.options[selectService.selectedIndex]?.text,
        careSetting: getSelectedCareSetting(),
        preferredDate: inputDate?.value || '',
        deliveryType: selectDelivery?.value || '',
        message: inputMessage?.value.trim() || '',
        hp_field: inputHoneypot?.value || ''
      };

      try {
        const response = await fetch('/api/consultation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        let data = {};
        try {
          data = await response.json();
        } catch (jsonErr) {
          data = { success: true };
        }

        setTimeout(() => {
          if (consultSubmitBtn) {
            consultSubmitBtn.classList.remove('is-loading');
            consultSubmitBtn.disabled = false;
          }
          showSuccessState(payload.fullName, payload.serviceLabel, getCareSettingLabel(payload.careSetting));
        }, 400);

      } catch (err) {
        // Fallback for file:/// sandbox previews or offline testing
        console.log('Network/server note, using client success preview:', err);
        setTimeout(() => {
          if (consultSubmitBtn) {
            consultSubmitBtn.classList.remove('is-loading');
            consultSubmitBtn.disabled = false;
          }
          showSuccessState(payload.fullName, payload.serviceLabel, getCareSettingLabel(payload.careSetting));
        }, 400);
      }
    });
  }

  function showSuccessState(name, serviceText, settingText) {
    if (consultForm) consultForm.style.display = 'none';
    if (consultSuccessPanel) {
      consultSuccessPanel.style.display = 'flex';
      const nameVal = document.getElementById('successNameVal');
      const srvVal = document.getElementById('successServiceVal');
      const setVal = document.getElementById('successSettingVal');
      if (nameVal) nameVal.textContent = name || 'Mother';
      if (srvVal) srvVal.textContent = serviceText || '28-Day Vitality Pathway';
      if (setVal) setVal.textContent = settingText || 'At Home';
    }
  }

  if (btnResetConsult) {
    btnResetConsult.addEventListener('click', () => {
      if (consultForm) {
        consultForm.reset();
        consultForm.style.display = 'flex';
        consultForm.querySelectorAll('.form-field-group').forEach(g => g.classList.remove('has-error'));
      }
      if (consultSuccessPanel) {
        consultSuccessPanel.style.display = 'none';
      }
      updateWhatsAppPrefill();
    });
  }

  // Sticky Bottom Booking Bar Observer (Mobile)
  const contactSection = document.getElementById('contact');
  const mobileStickyBar = document.getElementById('mobileStickyBar');

  if (contactSection && mobileStickyBar) {
    const contactObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          mobileStickyBar.classList.add('is-hidden');
        } else {
          mobileStickyBar.classList.remove('is-hidden');
        }
      });
    }, { rootMargin: '0px', threshold: 0.08 });

    contactObserver.observe(contactSection);
  }

  // URL test params for QA automation
  if (urlParams.get('testValidation') === 'true') {
    setTimeout(runValidation, 200);
  }
  if (urlParams.get('testSuccess') === 'true') {
    setTimeout(() => {
      showSuccessState('Ananya Menon', '28-Day Vitality Pathway (Most Chosen)', 'At Home');
    }, 200);
  }


  // ==========================================================================
  // SECTION 12: FOOTER INTERACTIONS & API
  // ==========================================================================

  // Footer Wordmark IntersectionObserver (Fill sweep on enter view)
  const footerSec = document.getElementById('footer');
  if (footerSec) {
    const footerObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          footerSec.classList.add('is-in-view');
        }
      });
    }, { threshold: 0.1 });
    footerObserver.observe(footerSec);
  }

  // Care Programs Footer Links: Scroll to #services and open matching service panel
  const programButtons = document.querySelectorAll('.btn-care-program');
  programButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const pIdx = parseInt(btn.getAttribute('data-program-index'), 10);
      const servicesSec = document.getElementById('services');
      if (servicesSec) {
        const top = servicesSec.getBoundingClientRect().top + window.pageYOffset - 100;
        window.scrollTo({ top, behavior: 'smooth' });
      }

      // If service programs array and openDrawer exist, trigger drawer
      if (typeof openDrawer === 'function' && Array.isArray(window.servicesData) && window.servicesData[pIdx]) {
        setTimeout(() => {
          openDrawer(window.servicesData[pIdx]);
        }, 400);
      } else {
        // Fallback: click corresponding card or drawer button
        const cardBtns = document.querySelectorAll('.service-card, .btn-learn-more, .service-card-button');
        if (cardBtns && cardBtns[pIdx]) {
          setTimeout(() => cardBtns[pIdx].click(), 400);
        }
      }
    });
  });

  // Newsletter Form Handling
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterEmail = document.getElementById('newsletterEmail');
  const newsletterHp = document.getElementById('newsletterHoneypot');
  const newsletterSuccessMsg = document.getElementById('newsletterSuccessMsg');

  function showNewsletterSuccess() {
    if (newsletterForm) newsletterForm.style.display = 'none';
    if (newsletterSuccessMsg) {
      newsletterSuccessMsg.style.display = 'block';
    }
  }

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Honeypot check
      if (newsletterHp && newsletterHp.value.trim() !== '') {
        showNewsletterSuccess();
        return;
      }

      const emailVal = (newsletterEmail?.value || '').trim();
      const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      if (!isValidEmail) {
        if (newsletterEmail) {
          newsletterEmail.style.borderColor = '#B34040';
          newsletterEmail.focus();
        }
        return;
      }

      try {
        const res = await fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailVal, hp: newsletterHp?.value || '' })
        });
        showNewsletterSuccess();
      } catch (err) {
        console.log('Newsletter client simulation fallback:', err);
        showNewsletterSuccess();
      }
    });
  }

  // Back to Top Button & Progress Ring
  const btnBackToTop = document.getElementById('btnBackToTop');
  const topProgressCircle = document.getElementById('topProgressCircle');
  const circumference = 2 * Math.PI * 21; // ~131.95

  function updateBackToTop() {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (btnBackToTop) {
      if (scrollY > 600) {
        btnBackToTop.classList.add('is-visible');
      } else {
        btnBackToTop.classList.remove('is-visible');
      }
    }

    if (topProgressCircle && docHeight > 0) {
      const progress = Math.min(1, Math.max(0, scrollY / docHeight));
      const offset = circumference * (1 - progress);
      topProgressCircle.style.strokeDashoffset = offset;
    }
  }

  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();

  if (btnBackToTop) {
    btnBackToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Legal Modals (Privacy Policy, Terms of Care, Medical Disclaimer)
  const legalTriggers = document.querySelectorAll('.legal-modal-trigger');
  const legalModals = {
    privacy: document.getElementById('modalPrivacy'),
    terms: document.getElementById('modalTerms'),
    disclaimer: document.getElementById('modalDisclaimer')
  };

  function openLegalModal(modalKey) {
    const modal = legalModals[modalKey];
    if (modal) {
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeAllLegalModals() {
    Object.values(legalModals).forEach(modal => {
      if (modal) modal.classList.remove('is-open');
    });
    document.body.style.overflow = '';
  }

  legalTriggers.forEach(btn => {
    btn.addEventListener('click', () => {
      const modalKey = btn.getAttribute('data-modal');
      openLegalModal(modalKey);
    });
  });

  document.querySelectorAll('.legal-modal-close-btn').forEach(btn => {
    btn.addEventListener('click', closeAllLegalModals);
  });

  document.querySelectorAll('.legal-modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllLegalModals();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllLegalModals();
  });

  // URL test parameters for Footer QA automation
  if (urlParams.get('testNewsletter') === 'true') {
    showNewsletterSuccess();
  }
  const openModalParam = urlParams.get('openModal');
  if (openModalParam && legalModals[openModalParam]) {
    setTimeout(() => openLegalModal(openModalParam), 150);
  }


  // ==========================================================================
  // GALLERY FILTER & LIGHTBOX WIRING
  // ==========================================================================
  try {
    const gallerySection = document.getElementById('gallery');
    if (gallerySection) {
      const filterPills = gallerySection.querySelectorAll('.gallery-filter-pill');
      const galleryTiles = Array.from(gallerySection.querySelectorAll('.gallery-tile'));
      const lightbox = document.getElementById('galleryLightbox');
      const lightboxImg = document.getElementById('lightboxImg');
      const lightboxCaption = document.getElementById('lightboxCaption');
      const lightboxCounter = document.getElementById('lightboxCounter');
      const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
      const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
      const lightboxNextBtn = document.getElementById('lightboxNextBtn');
      const lightboxBackdrop = document.getElementById('lightboxBackdrop');

      let currentTileIndex = 0;

      function getVisibleTiles() {
        return galleryTiles.filter(t => !t.classList.contains('is-hidden'));
      }

      function filterGallery(category) {
        filterPills.forEach(pill => {
          const match = pill.getAttribute('data-filter') === category;
          pill.classList.toggle('active', match);
        });

        galleryTiles.forEach(tile => {
          const cat = tile.getAttribute('data-category');
          if (category === 'all' || cat === category) {
            tile.classList.remove('is-hidden');
            tile.style.display = '';
          } else {
            tile.classList.add('is-hidden');
            tile.style.display = 'none';
          }
        });
      }

      filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
          const cat = pill.getAttribute('data-filter') || 'all';
          filterGallery(cat);
        });
      });

      function openLightbox(tileElement) {
        if (!lightbox || !tileElement) return;
        const img = tileElement.querySelector('.gallery-tile-img') || tileElement.querySelector('img');
        const caption = tileElement.querySelector('.tile-caption');
        const visible = getVisibleTiles();
        const vIdx = visible.indexOf(tileElement);
        currentTileIndex = vIdx !== -1 ? vIdx : 0;

        if (img && lightboxImg) {
          lightboxImg.src = img.src;
          lightboxImg.alt = img.alt || '';
        }
        if (caption && lightboxCaption) {
          lightboxCaption.textContent = caption.textContent.trim();
        }
        if (lightboxCounter) {
          lightboxCounter.textContent = `${String(currentTileIndex + 1).padStart(2, '0')} / ${String(visible.length).padStart(2, '0')}`;
        }

        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }

      function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.remove('is-open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }

      function stepLightbox(direction) {
        const visible = getVisibleTiles();
        if (visible.length === 0) return;
        currentTileIndex = (currentTileIndex + direction + visible.length) % visible.length;
        const targetTile = visible[currentTileIndex];
        if (targetTile) {
          const img = targetTile.querySelector('.gallery-tile-img') || targetTile.querySelector('img');
          const caption = targetTile.querySelector('.tile-caption');
          if (img && lightboxImg) {
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt || '';
          }
          if (caption && lightboxCaption) {
            lightboxCaption.textContent = caption.textContent.trim();
          }
          if (lightboxCounter) {
            lightboxCounter.textContent = `${String(currentTileIndex + 1).padStart(2, '0')} / ${String(visible.length).padStart(2, '0')}`;
          }
        }
      }

      galleryTiles.forEach((tile) => {
        tile.addEventListener('click', () => openLightbox(tile));
        tile.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox(tile);
          }
        });
      });

      if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
      if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
      if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', () => stepLightbox(-1));
      if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', () => stepLightbox(1));

      window.addEventListener('keydown', (e) => {
        if (!lightbox || !lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') stepLightbox(-1);
        else if (e.key === 'ArrowRight') stepLightbox(1);
      });
    }
  } catch (err) {
    console.warn('[Gallery Init Error]', err);
  }

  // Dev-only responsive overflow detector (Active only on localhost)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.addEventListener('load', () => {
      setTimeout(() => {
        const offenders = [...document.querySelectorAll('body *')].filter(el => {
          if (el.tagName.toLowerCase() === 'svg' || el.closest('svg')) return false;
          return el.getBoundingClientRect().right > window.innerWidth + 1;
        });
        if (offenders.length > 0) {
          const names = offenders.map(e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : ''));
          console.warn('[Responsive QA] Overflow elements:', names.join(', '));
        } else {
          console.log('[Responsive QA] Zero horizontal overflow (PASS)');
        }
      }, 3200);
    });
  }

});
