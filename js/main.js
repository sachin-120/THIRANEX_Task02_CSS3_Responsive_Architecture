

/**
 * MAIN.JS - ACCESSIBLE PORTFOLIO INTERACTVITY HELPERS
 * WCAG 2.1 Focus Areas: Keyboard traps, active element state, ARIA properties management.
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initContactForm();
  highlightActiveLink();
});

/**
 * Mobile Navigation Drawer & Hamburger Control (WCAG 2.1 2.1.1 Keyboard, 4.1.2 Name, Role, Value)
 */
function initMobileNav() {
  const toggleBtn = document.querySelector('.mobile-nav-toggle');
  
  if (!toggleBtn) return;

  // Create overlay markup dynamically if not in DOM, or fetch it
  let overlay = document.querySelector('.mobile-nav-overlay');
  
  // Toggle Drawer open / close
  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', !isExpanded);
    
    if (overlay) {
      overlay.classList.toggle('open');
      
      if (overlay.classList.contains('open')) {
        // Shift focus to close button inside overlay for keyboard accessibility
        const closeBtn = overlay.querySelector('.mobile-close-btn');
        if (closeBtn) setTimeout(() => closeBtn.focus(), 100);
        
        // Trap focus inside drawer (WCAG 2.1 2.1.2 No Keyboard Trap)
        trapFocus(overlay);
        document.body.style.overflow = 'hidden'; // Stop page scroll
      } else {
        document.body.style.overflow = '';
        toggleBtn.focus(); // Return focus to toggle button
      }
    }
  });

  // Handle close button inside drawer
  const closeBtn = document.querySelector('.mobile-close-btn');
  if (closeBtn && overlay) {
    closeBtn.addEventListener('click', () => {
      overlay.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      toggleBtn.focus();
    });

    // Close on Escape key press
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) {
        overlay.classList.remove('open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        toggleBtn.focus();
      }
    });
  }
}

/**
 * Traps focus inside a container element for keyboard navigation (Tab/Shift+Tab)
 */
function trapFocus(container) {
  const focusableEls = container.querySelectorAll('a[href], button, input, textarea, [tabindex="0"]');
  if (focusableEls.length === 0) return;
  
  const firstFocusable = focusableEls[0];
  const lastFocusable = focusableEls[focusableEls.length - 1];

  container.addEventListener('keydown', function(e) {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) { // Shift + Tab
      if (document.activeElement === firstFocusable) {
        lastFocusable.focus();
        e.preventDefault();
      }
    } else { // Tab
      if (document.activeElement === lastFocusable) {
        firstFocusable.focus();
        e.preventDefault();
      }
    }
  });
}

/**
 * Dynamic highlighting of the current active page link
 */
function highlightActiveLink() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link, .footer-nav-link');

  navLinks.forEach(link => {
    const linkPath = link.getAttribute('href');
    if (linkPath === currentPath) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });
}

/**
 * Accessible Contact Form client-side validation
 * WCAG 2.1 Success Criteria: 3.3.1 Error Identification, 3.3.2 Labels or Instructions, 3.3.3 Error Suggestion
 */
function initContactForm() {
  const form = document.getElementById('accessible-contact-form');
  if (!form) return;

  const inputs = form.querySelectorAll('input[required], textarea[required]');

  inputs.forEach(input => {
    // Check validation on blur
    input.addEventListener('blur', () => {
      validateField(input);
    });

    // Reset error when user starts typing
    input.addEventListener('input', () => {
      const errorSpan = document.getElementById(`${input.id}-error`);
      if (errorSpan) {
        errorSpan.textContent = '';
        errorSpan.style.display = 'none';
        input.removeAttribute('aria-invalid');
      }
    });
  });

  form.addEventListener('submit', (e) => {
    let isFormValid = true;
    
    inputs.forEach(input => {
      const isValid = validateField(input);
      if (!isValid) isFormValid = false;
    });

    if (!isFormValid) {
      e.preventDefault();
      
      // Shift focus to the first invalid field
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
    } else {
      // Dynamic accessible announcement of successful submission
      e.preventDefault();
      
      const statusAlert = document.getElementById('form-status-alert');
      if (statusAlert) {
        statusAlert.textContent = 'Thank you! Your message has been sent successfully. Sachin will get back to you shortly.';
        statusAlert.className = 'status-alert success';
        statusAlert.style.display = 'block';
        
        // Reset form fields
        form.reset();
        
        // Remove error states
        inputs.forEach(input => {
          input.removeAttribute('aria-invalid');
        });
      }
    }
  });
}

/**
 * Validates a single input element and displays accessible description errors
 */
function validateField(input) {
  const errorSpan = document.getElementById(`${input.id}-error`);
  if (!errorSpan) return true;

  let isValid = true;
  let errorMessage = '';

  if (!input.value.trim()) {
    isValid = false;
    errorMessage = `${getLabelText(input)} is a required field.`;
  } else if (input.type === 'email' && !validateEmail(input.value)) {
    isValid = false;
    errorMessage = 'Please enter a valid email address (e.g. name@domain.com).';
  }

  if (!isValid) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', `${input.id}-error`);
    errorSpan.textContent = errorMessage;
    errorSpan.style.display = 'block';
  } else {
    input.removeAttribute('aria-invalid');
    errorSpan.textContent = '';
    errorSpan.style.display = 'none';
  }

  return isValid;
}

/**
 * Returns clean label text associated with the input
 */
function getLabelText(input) {
  const label = document.querySelector(`label[for="${input.id}"]`);
  return label ? label.textContent.replace('*', '').trim() : 'This field';
}

/**
 * Helper to validate email strings
 */
function validateEmail(email) {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).toLowerCase());
}
