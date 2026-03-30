// ===== PRELOADER =====
window.addEventListener('load', () => {
  const preloader = document.querySelector('.preloader');
  if (preloader) {
    setTimeout(() => preloader.classList.add('hidden'), 600);
  }
});

// ===== NAV SCROLL =====
const nav = document.querySelector('.nav');
const navLogoImg = document.querySelector('.nav__logo img');

window.addEventListener('scroll', () => {
  if (nav) {
    nav.classList.toggle('nav--scrolled', window.scrollY > 80);

  }
});

// ===== MOBILE NAV =====
const toggle = document.querySelector('.nav__toggle');
const navLinks = document.querySelector('.nav__links');
const navLinksOriginalParent = navLinks ? navLinks.parentNode : null;

function closeMenu() {
  toggle.classList.remove('active');
  navLinks.classList.remove('open');
  document.body.style.overflow = '';

  // Move nav__links back into the nav
  if (navLinks.parentNode !== navLinksOriginalParent) {
    navLinksOriginalParent.appendChild(navLinks);
  }

  // Fade out and remove backdrop
  const backdrop = document.getElementById('nav-backdrop');
  if (backdrop) {
    backdrop.style.opacity = '0';
    backdrop.style.backdropFilter = 'blur(0px) grayscale(0%)';
    backdrop.style.webkitBackdropFilter = 'blur(0px) grayscale(0%)';
    setTimeout(() => backdrop.remove(), 400);
  }
}

function openMenu() {
  toggle.classList.add('active');
  document.body.style.overflow = 'hidden';

  // Move nav__links to body so it escapes the nav's stacking context
  document.body.appendChild(navLinks);
  navLinks.classList.add('open');

  // Create backdrop for blur/grayscale effect behind the menu
  if (!document.getElementById('nav-backdrop')) {
    const backdrop = document.createElement('div');
    backdrop.id = 'nav-backdrop';
    backdrop.style.cssText = `
      position: fixed;
      inset: 0;
      backdrop-filter: blur(0px) grayscale(0%);
      -webkit-backdrop-filter: blur(0px) grayscale(0%);
      transition: backdrop-filter 0.4s ease, -webkit-backdrop-filter 0.4s ease, opacity 0.4s ease;
      z-index: 9998;
      pointer-events: none;
      opacity: 0;
    `;
    document.body.insertBefore(backdrop, navLinks);
    // Trigger fade-in on next frame
    requestAnimationFrame(() => {
      backdrop.style.opacity = '1';
      backdrop.style.backdropFilter = 'blur(6px) grayscale(100%)';
      backdrop.style.webkitBackdropFilter = 'blur(6px) grayscale(100%)';
    });
  }
}

if (toggle && navLinks) {
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    navLinks.classList.contains('open') ? closeMenu() : openMenu();
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => closeMenu());
  });

  navLinks.addEventListener('click', (e) => {
    if (e.target === navLinks) closeMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) closeMenu();
  });
}

// ===== LETTER BLUR-IN ANIMATION =====
function splitAndAnimate(el, startDelay, perCharDelay) {
  if (!el) return;
  const text = el.textContent;
  el.textContent = '';
  let charIndex = 0;

  // Split by words to preserve natural word wrapping
  const words = text.split(' ');
  words.forEach((word, wordIdx) => {
    // Wrap each word in a no-break container
    const wordWrap = document.createElement('span');
    wordWrap.style.whiteSpace = 'nowrap';
    wordWrap.style.display = 'inline-block';

    [...word].forEach((char) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = char;
      span.style.animationDelay = `${(startDelay + charIndex * perCharDelay).toFixed(3)}s`;
      wordWrap.appendChild(span);
      charIndex++;
    });

    el.appendChild(wordWrap);

    // Add a space between words (except after last word)
    if (wordIdx < words.length - 1) {
      const space = document.createElement('span');
      space.className = 'char char--space';
      space.textContent = ' ';
      space.style.animationDelay = `${(startDelay + charIndex * perCharDelay).toFixed(3)}s`;
      el.appendChild(space);
      charIndex++;
    }
  });
}

function initHeroAnimations() {
  // "Rest Easy." — handled by inline script's splitGradientAndAnimate
  // Eyebrow and subtitle use CSS fade-in only (no split animation)
}

// Check if page is already loaded (happens if script runs after DOMContentLoaded)
if (document.readyState === 'loading') {
  window.addEventListener('load', initHeroAnimations);
} else {
  // Page is already loaded, run immediately
  initHeroAnimations();
}

// ===== GRADIENT ANIMATION HANDLED BY INLINE SCRIPT =====
// The inline IIFE script handles .hero-gradient:not(#hero-title) with splitGradientAndAnimate
// This ensures per-character animation without conflicts

// ===== FADE IN ON SCROLL =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// ===== SCROLL TO TOP =====
const scrollBtn = document.querySelector('.scroll-top');
if (scrollBtn) {
  window.addEventListener('scroll', () => {
    scrollBtn.classList.toggle('visible', window.scrollY > 600);
  });
  scrollBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ===== COUNTER ANIMATION (per-element, triggers when each enters viewport) =====
function animateSingleCounter(el) {
  // Prevent double-firing
  if (el.dataset.animated) return;
  el.dataset.animated = 'true';

  const target = parseFloat(el.getAttribute('data-count'));
  const prefix = el.getAttribute('data-prefix') || '';
  const suffix = el.getAttribute('data-suffix') || '';
  const duration = 2000;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;

    el.textContent = Number.isInteger(target)
      ? prefix + Math.floor(current).toLocaleString() + suffix
      : prefix + current.toFixed(1) + suffix;

    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateSingleCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

// ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
