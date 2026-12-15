(() => {
  'use strict';

  /* ========================================================================
     1. Mobile Navigation Drawer
     ======================================================================== */
  const navToggle = document.querySelector('.nav-toggle');
  const primaryNav = document.querySelector('#primary-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  function setMenuOpen(isOpen) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    primaryNav.classList.toggle('is-open', isOpen);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        primaryNav.classList.contains('is-open') &&
        !primaryNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ========================================================================
     2. Active Navigation Link on Scroll
     ======================================================================== */
  const trackedSections = navLinks
    .map((link) => {
      const targetId = link.getAttribute('href');
      if (!targetId || !targetId.startsWith('#')) return null;
      const section = document.querySelector(targetId);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (trackedSections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const match = trackedSections.find((item) => item.section === entry.target);
          if (!match) return;
          navLinks.forEach((l) => l.classList.remove('is-active'));
          match.link.classList.add('is-active');
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    trackedSections.forEach(({ section }) => navObserver.observe(section));
  }

  /* ========================================================================
     3. Subtle Scroll Reveal Animations
     ======================================================================== */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ========================================================================
     4. Editorial Image Lightbox
     ======================================================================== */
  const lightbox = document.querySelector('#lightbox');
  const lightboxImg = document.querySelector('#lightbox-img');
  const lightboxCaption = document.querySelector('#lightbox-caption');
  const lightboxCounter = document.querySelector('#lightbox-counter');
  const lightboxPrev = document.querySelector('#lightbox-prev');
  const lightboxNext = document.querySelector('#lightbox-next');
  const lightboxCloseBtn = document.querySelector('.lightbox-close');
  const lightboxCloseTargets = Array.from(document.querySelectorAll('[data-lightbox-close]'));
  const galleryTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));

  let activeIndex = 0;
  let lastTrigger = null;

  function formatIndex(index, total) {
    const current = String(index + 1).padStart(2, '0');
    const count = String(total).padStart(2, '0');
    return `${current} / ${count}`;
  }

  function renderLightboxItem(index) {
    if (!galleryTriggers.length || !lightboxImg || !lightboxCaption || !lightboxCounter) return;
    activeIndex = (index + galleryTriggers.length) % galleryTriggers.length;
    const trigger = galleryTriggers[activeIndex];
    const src = trigger.getAttribute('data-lightbox-src') || '';
    const alt = trigger.getAttribute('data-lightbox-alt') || '';
    const caption = trigger.getAttribute('data-lightbox-caption') || alt;

    lightboxImg.src = src;
    lightboxImg.alt = alt;
    lightboxCaption.textContent = caption;
    lightboxCounter.textContent = formatIndex(activeIndex, galleryTriggers.length);
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox) return;
    lastTrigger = triggerEl || null;
    renderLightboxItem(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxCloseBtn) {
      lightboxCloseBtn.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxImg) {
      lightboxImg.src = '';
    }
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  if (lightbox && galleryTriggers.length) {
    galleryTriggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => openLightbox(index, trigger));
    });

    lightboxCloseTargets.forEach((target) => {
      target.addEventListener('click', closeLightbox);
    });

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', () => renderLightboxItem(activeIndex - 1));
    }

    if (lightboxNext) {
      lightboxNext.addEventListener('click', () => renderLightboxItem(activeIndex + 1));
    }

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        renderLightboxItem(activeIndex - 1);
      } else if (event.key === 'ArrowRight') {
        renderLightboxItem(activeIndex + 1);
      }
    });
  }

  /* ========================================================================
     5. Video Playback Coordination & Back-to-Top
     ======================================================================== */
  const videos = Array.from(document.querySelectorAll('.showcase-video'));
  videos.forEach((video) => {
    video.addEventListener('play', () => {
      videos.forEach((other) => {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
    });
  });

  const backToTopBtn = document.querySelector('#back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }
})();
