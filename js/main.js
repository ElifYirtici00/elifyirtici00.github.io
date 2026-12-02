const header = document.querySelector('[data-header]');
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
const menuToggleLabel = menuToggle?.querySelector('.sr-only');
let menuTrigger = menuToggle;

const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 24);
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

const setMobileMenuState = (isOpen, restoreFocus = false) => {
  if (!menuToggle || !mobileMenu) return;
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  mobileMenu.classList.toggle('open', isOpen);
  mobileMenu.setAttribute('aria-hidden', String(!isOpen));
  if (isOpen) mobileMenu.removeAttribute('inert');
  else mobileMenu.setAttribute('inert', '');
  if (menuToggleLabel) menuToggleLabel.textContent = isOpen ? 'Close menu' : 'Open menu';
  if (restoreFocus && menuTrigger && typeof menuTrigger.focus === 'function') menuTrigger.focus();
};

menuToggle?.addEventListener('click', () => {
  menuTrigger = menuToggle;
  setMobileMenuState(menuToggle.getAttribute('aria-expanded') !== 'true');
});

document.querySelectorAll('.mobile-menu a').forEach((link) => {
  link.addEventListener('click', () => setMobileMenuState(false, true));
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 800 && menuToggle?.getAttribute('aria-expanded') === 'true') {
    setMobileMenuState(false);
  }
});

const lightbox = document.querySelector('[data-project-lightbox]');
const lightboxImage = lightbox?.querySelector('[data-lightbox-image]');
const lightboxClose = lightbox?.querySelector('[data-lightbox-close]');
let lightboxTrigger = null;

const getLightboxFocusableElements = () => lightbox
  ? [...lightbox.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
  : [];

const closeLightbox = () => {
  if (!lightbox) return;
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  lightbox.setAttribute('inert', '');
  document.body.classList.remove('lightbox-open');
  if (lightboxImage) {
    lightboxImage.removeAttribute('src');
    lightboxImage.alt = '';
  }
  if (lightboxTrigger && typeof lightboxTrigger.focus === 'function') lightboxTrigger.focus();
  lightboxTrigger = null;
};

document.addEventListener('click', (event) => {
  const trigger = event.target.closest?.('.project-image-trigger');
  if (!trigger || !lightbox || !lightboxImage) return;

  const image = trigger.querySelector('img');
  if (!image) return;

  lightboxTrigger = trigger;
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt;
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
  lightbox.removeAttribute('inert');
  document.body.classList.add('lightbox-open');
  lightboxClose?.focus();
});

lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (menuToggle?.getAttribute('aria-expanded') === 'true') {
      setMobileMenuState(false, true);
      return;
    }
    if (lightbox?.classList.contains('is-open')) closeLightbox();
    return;
  }

  if (event.key !== 'Tab' || !lightbox?.classList.contains('is-open')) return;
  const focusableElements = getLightboxFocusableElements();
  if (!focusableElements.length) return;
  const first = focusableElements[0];
  const last = focusableElements[focusableElements.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('visible'));
}

