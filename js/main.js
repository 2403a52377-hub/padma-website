/* ============================================================
   PADMA — Premium Business Website
   Main JavaScript (ES6+)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ──────────────────────────────────────────────
  // 1. Lucide Icons Initialization
  // ──────────────────────────────────────────────
  lucide.createIcons();

  // ──────────────────────────────────────────────
  // 2. Navbar Scroll Effect & Scroll-Top Visibility
  // ──────────────────────────────────────────────
  const navbar = document.querySelector('#navbar');
  const scrollTopBtn = document.querySelector('.scroll-top');

  const handleNavbarScroll = () => {
    const y = window.scrollY;

    // Compact navbar after scrolling past hero area
    if (y > 50) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }

    // Show / hide the scroll-to-top button
    if (y > 500) {
      scrollTopBtn?.classList.add('visible');
    } else {
      scrollTopBtn?.classList.remove('visible');
    }
  };

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });

  // ──────────────────────────────────────────────
  // 3. Mobile Menu Toggle
  // ──────────────────────────────────────────────
  const mobileToggle = document.querySelector('#mobileToggle');
  const navMenu = document.querySelector('#navMenu');

  mobileToggle?.addEventListener('click', () => {
    navMenu?.classList.toggle('active');
    mobileToggle.classList.toggle('active');
  });

  // Close mobile menu when any nav-link is clicked
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu?.classList.remove('active');
      mobileToggle?.classList.remove('active');
    });
  });

  // ──────────────────────────────────────────────
  // 4. Active Nav Link on Scroll
  // ──────────────────────────────────────────────
  const sections = document.querySelectorAll('section[id]');

  const highlightActiveLink = () => {
    const scrollPos = window.scrollY + 120; // offset for fixed navbar

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', highlightActiveLink, { passive: true });

  // ──────────────────────────────────────────────
  // 5. Smooth Scrolling (with navbar offset)
  // ──────────────────────────────────────────────
  const NAVBAR_OFFSET = 80;

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#' || href.length < 2) return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const targetTop = target.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;

      window.scrollTo({
        top: targetTop,
        behavior: 'smooth',
      });
    });
  });

  // ──────────────────────────────────────────────
  // 6. Portfolio Filtering
  // ──────────────────────────────────────────────
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      let visibleIndex = 0;

      portfolioItems.forEach(item => {
        if (filter === 'all' || item.dataset.category === filter) {
          item.classList.remove('hide');
          // Staggered entrance animation
          item.style.transitionDelay = `${visibleIndex * 0.08}s`;
          visibleIndex++;
        } else {
          item.classList.add('hide');
          item.style.transitionDelay = '0s';
        }
      });
    });
  });

  // ──────────────────────────────────────────────
  // 7. Lightbox
  // ──────────────────────────────────────────────
  const lightbox = document.querySelector('.lightbox');
  const lightboxImg = document.querySelector('.lightbox-img');
  const lightboxGradient = document.querySelector('.lightbox-gradient');
  const lightboxClose = document.querySelector('.lightbox-close');

  const openLightbox = (item) => {
    const imgWrapper = item.querySelector('.portfolio-img-wrapper');
    if (!imgWrapper) return;

    // Check for a real <img> inside the wrapper first
    const realImg = imgWrapper.querySelector('img');
    if (realImg) {
      lightboxImg && (lightboxImg.src = realImg.src);
      lightboxImg && (lightboxImg.style.display = 'block');
      lightboxGradient && (lightboxGradient.style.display = 'none');
    } else {
      // Fall back to the wrapper's inline background (gradient or image)
      const bg = imgWrapper.style.background || imgWrapper.style.backgroundImage || '';
      lightboxGradient && (lightboxGradient.style.background = bg);
      lightboxGradient && (lightboxGradient.style.display = 'block');
      lightboxImg && (lightboxImg.style.display = 'none');
    }

    lightbox?.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox?.classList.remove('active');
    document.body.style.overflow = '';
  };

  portfolioItems.forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
  });

  lightboxClose?.addEventListener('click', closeLightbox);

  // Close when clicking the backdrop (not the content)
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // ──────────────────────────────────────────────
  // 8. Testimonials Slider
  // ──────────────────────────────────────────────
  const testimonialsTrack = document.querySelector('.testimonials-track');
  const testimonialCards = document.querySelectorAll('.testimonial-card');
  const sliderDotsContainer = document.querySelector('.slider-dots');
  const prevBtn = document.querySelector('.slider-btn.prev');
  const nextBtn = document.querySelector('.slider-btn.next');

  let currentSlide = 0;
  let autoPlayTimer = null;

  /** How many cards are visible at the current viewport width */
  const getVisibleCards = () => {
    if (window.innerWidth > 1024) return 3;
    if (window.innerWidth > 768) return 2;
    return 1;
  };

  /** Maximum slide index */
  const getMaxSlide = () => Math.max(testimonialCards.length - getVisibleCards(), 0);

  /** Move the track to the current slide position */
  const updateSlider = () => {
    const visibleCards = getVisibleCards();
    const offset = currentSlide * (100 / visibleCards);
    if (testimonialsTrack) {
      testimonialsTrack.style.transform = `translateX(-${offset}%)`;
    }
    updateDots();
  };

  /** Build dot indicators dynamically */
  const createDots = () => {
    if (!sliderDotsContainer) return;
    sliderDotsContainer.innerHTML = '';
    const totalDots = getMaxSlide() + 1;

    for (let i = 0; i < totalDots; i++) {
      const dot = document.createElement('button');
      dot.classList.add('slider-dot');
      if (i === currentSlide) dot.classList.add('active');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => {
        currentSlide = i;
        updateSlider();
      });
      sliderDotsContainer.appendChild(dot);
    }
  };

  /** Highlight the active dot */
  const updateDots = () => {
    const dots = document.querySelectorAll('.slider-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlide);
    });
  };

  // Navigation buttons
  nextBtn?.addEventListener('click', () => {
    if (currentSlide < getMaxSlide()) {
      currentSlide++;
      updateSlider();
    }
  });

  prevBtn?.addEventListener('click', () => {
    if (currentSlide > 0) {
      currentSlide--;
      updateSlider();
    }
  });

  // Auto-play (advance every 5 s, wrap around)
  const startAutoPlay = () => {
    stopAutoPlay();
    autoPlayTimer = setInterval(() => {
      currentSlide = currentSlide < getMaxSlide() ? currentSlide + 1 : 0;
      updateSlider();
    }, 5000);
  };

  const stopAutoPlay = () => {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  };

  // Pause on hover, resume on leave
  const sliderContainer = testimonialsTrack?.parentElement;
  sliderContainer?.addEventListener('mouseenter', stopAutoPlay);
  sliderContainer?.addEventListener('mouseleave', startAutoPlay);

  // Recalculate on resize
  window.addEventListener('resize', () => {
    if (currentSlide > getMaxSlide()) currentSlide = getMaxSlide();
    createDots();
    updateSlider();
  });

  // Initialize slider (only if elements exist)
  if (testimonialCards.length) {
    createDots();
    updateSlider();
    startAutoPlay();
  }

  // ──────────────────────────────────────────────
  // 9. Animated Counters (IntersectionObserver)
  // ──────────────────────────────────────────────
  const statNumbers = document.querySelectorAll('.stat-number');

  /**
   * Animate a counter from 0 → target over ~2 000 ms
   * using requestAnimationFrame with an ease-out-expo curve.
   */
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 2000; // ms
    let startTime = null;

    const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutExpo(progress);
      const current = Math.floor(easedProgress * target);

      el.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target); // animate only once
        }
      });
    },
    { threshold: 0.5 }
  );

  statNumbers.forEach(el => counterObserver.observe(el));

  // ──────────────────────────────────────────────
  // 10. Scroll Reveal Animation
  // ──────────────────────────────────────────────
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px',
    }
  );

  revealElements.forEach(el => revealObserver.observe(el));

  // ──────────────────────────────────────────────
  // 11. Scroll to Top
  // ──────────────────────────────────────────────
  scrollTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ──────────────────────────────────────────────
  // 12. Contact Form Validation
  // ──────────────────────────────────────────────
  const contactForm = document.querySelector('#contactForm');

  /**
   * Show / clear an inline error on a form group.
   * Expects each .form-group to contain a <span class="error-message">.
   */
  const setFieldError = (field, message) => {
    const group = field.closest('.form-group');
    if (!group) return;

    if (message) {
      group.classList.add('error');
      const span = group.querySelector('.error-message') || createErrorSpan(group);
      span.textContent = message;
    } else {
      group.classList.remove('error');
      const span = group.querySelector('.error-message');
      if (span) span.textContent = '';
    }
  };

  /** Lazily create the error-message span if it doesn't exist */
  const createErrorSpan = (group) => {
    const span = document.createElement('span');
    span.classList.add('error-message');
    group.appendChild(span);
    return span;
  };

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameField    = contactForm.querySelector('#name');
    const mobileField  = contactForm.querySelector('#mobile');
    const serviceField = contactForm.querySelector('#service');
    const messageField = contactForm.querySelector('#message');

    let isValid = true;

    // Name: required, min 2 chars
    if (!nameField?.value.trim() || nameField.value.trim().length < 2) {
      setFieldError(nameField, 'Name must be at least 2 characters.');
      isValid = false;
    } else {
      setFieldError(nameField, '');
    }

    // Mobile: required, exactly 10 digits
    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileField?.value.trim() || !mobileRegex.test(mobileField.value.trim())) {
      setFieldError(mobileField, 'Please enter a valid 10-digit mobile number.');
      isValid = false;
    } else {
      setFieldError(mobileField, '');
    }

    // Service: required (non-empty value)
    if (!serviceField?.value) {
      setFieldError(serviceField, 'Please select a service.');
      isValid = false;
    } else {
      setFieldError(serviceField, '');
    }

    // Message: required, min 10 chars
    if (!messageField?.value.trim() || messageField.value.trim().length < 10) {
      setFieldError(messageField, 'Message must be at least 10 characters.');
      isValid = false;
    } else {
      setFieldError(messageField, '');
    }

    // If all valid — show success, reset form
    if (isValid) {
      const successEl = document.querySelector('.form-success');
      successEl?.classList.add('show');
      contactForm.reset();

      // Auto-hide after 5 seconds
      setTimeout(() => {
        successEl?.classList.remove('show');
      }, 5000);
    }
  });

}); // end DOMContentLoaded
