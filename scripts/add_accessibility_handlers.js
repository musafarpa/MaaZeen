const fs = require('fs');

let js = fs.readFileSync('script.js', 'utf8');

// Global Modal & Drawer Escape Key & Focus Trap Manager
const a11yModalManager = `
  // ==========================================================================
  // GLOBAL ACCESSIBILITY: ESCAPE KEY & FOCUS TRAP ON ALL MODALS & PANELS
  // ==========================================================================
  let lastActiveElementBeforeModal = null;

  function trapFocus(modalElement) {
    if (!modalElement) return;
    const focusableElements = modalElement.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusableElements.length) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    firstElement.focus();

    modalElement.addEventListener('keydown', function(e) {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    });
  }

  function closeAllActiveOverlays() {
    // 1. Legal Modals
    document.querySelectorAll('.legal-modal-backdrop.is-open').forEach(m => {
      m.classList.remove('is-open');
    });

    // 2. Lightbox Modal
    const lightbox = document.getElementById('galleryLightbox');
    if (lightbox && !lightbox.hasAttribute('aria-hidden')) {
      lightbox.setAttribute('aria-hidden', 'true');
    }

    // 3. Service Drawer
    const drawerBackdrop = document.getElementById('serviceDrawerBackdrop');
    const drawerPanel = document.getElementById('serviceDrawerPanel');
    if (drawerPanel && drawerPanel.classList.contains('is-open')) {
      drawerPanel.classList.remove('is-open');
      if (drawerBackdrop) drawerBackdrop.classList.remove('is-open');
    }

    // 4. Mobile Drawer
    const mobileDrawer = document.getElementById('mobileDrawer');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      mobileDrawer.classList.remove('is-open');
      if (mobileMenuToggle) mobileMenuToggle.classList.remove('is-active');
    }

    if (lastActiveElementBeforeModal && typeof lastActiveElementBeforeModal.focus === 'function') {
      lastActiveElementBeforeModal.focus();
      lastActiveElementBeforeModal = null;
    }
  }

  // Escape key global listener
  window.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      closeAllActiveOverlays();
    }
  });

  // Attach focus trap on legal modal open
  document.querySelectorAll('.legal-modal-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      lastActiveElementBeforeModal = trigger;
      setTimeout(() => {
        const openModal = document.querySelector('.legal-modal-backdrop.is-open .legal-modal-dialog');
        if (openModal) trapFocus(openModal);
      }, 50);
    });
  });

  // Attach focus trap on service drawer open
  document.querySelectorAll('.btn-care-program, .btn-service-detail').forEach(trigger => {
    trigger.addEventListener('click', () => {
      lastActiveElementBeforeModal = trigger;
      setTimeout(() => {
        const drawer = document.getElementById('serviceDrawerPanel');
        if (drawer && drawer.classList.contains('is-open')) trapFocus(drawer);
      }, 50);
    });
  });
`;

if (!js.includes('GLOBAL ACCESSIBILITY: ESCAPE KEY & FOCUS TRAP')) {
  js = js.replace('// End of DOMContentLoaded listener', a11yModalManager + '\n  // End of DOMContentLoaded listener');
  if (!js.includes('GLOBAL ACCESSIBILITY: ESCAPE KEY & FOCUS TRAP')) {
    js = js.replace('});', a11yModalManager + '\n});');
  }
  fs.writeFileSync('script.js', js, 'utf8');
  console.log('Successfully injected global Escape key & Focus Trap handlers in script.js');
} else {
  console.log('Handlers already present in script.js');
}
