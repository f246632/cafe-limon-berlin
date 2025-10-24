/**
 * Café Limon - Main JavaScript
 * Modern, smooth functionality for website interactions
 */

class CafeLimon {
  constructor() {
    this.navbar = document.querySelector('.navbar');
    this.navLinks = document.querySelectorAll('.nav-link');
    this.mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    this.navMenu = document.querySelector('.nav-menu');
    this.sections = document.querySelectorAll('section[id]');
    this.contactForm = document.querySelector('.contact-form');
    this.scrollOffset = 80; // Offset for sticky navbar height

    this.init();
  }

  init() {
    this.setupSmoothScroll();
    this.setupStickyNavbar();
    this.setupActiveNavigation();
    this.setupMobileMenu();
    this.setupScrollAnimations();
    this.setupFormValidation();
    this.setupLazyLoading();
    console.log('✨ Café Limon initialized');
  }

  /**
   * Smooth Scroll Navigation
   */
  setupSmoothScroll() {
    this.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');

        // Check if it's an anchor link
        if (href && href.startsWith('#')) {
          e.preventDefault();
          const targetId = href.substring(1);
          const targetSection = document.getElementById(targetId);

          if (targetSection) {
            const targetPosition = targetSection.offsetTop - this.scrollOffset;

            window.scrollTo({
              top: targetPosition,
              behavior: 'smooth'
            });

            // Close mobile menu if open
            if (this.navMenu && this.navMenu.classList.contains('active')) {
              this.toggleMobileMenu();
            }
          }
        }
      });
    });
  }

  /**
   * Sticky Navigation with Background
   */
  setupStickyNavbar() {
    let lastScroll = 0;
    const scrollThreshold = 100;

    window.addEventListener('scroll', () => {
      const currentScroll = window.pageYOffset;

      if (currentScroll > scrollThreshold) {
        this.navbar?.classList.add('scrolled');
      } else {
        this.navbar?.classList.remove('scrolled');
      }

      lastScroll = currentScroll;
    });
  }

  /**
   * Active Navigation State on Scroll
   */
  setupActiveNavigation() {
    const observerOptions = {
      root: null,
      rootMargin: `-${this.scrollOffset}px 0px -70% 0px`,
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          this.updateActiveNav(id);
        }
      });
    }, observerOptions);

    this.sections.forEach(section => {
      observer.observe(section);
    });
  }

  updateActiveNav(activeId) {
    this.navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${activeId}`) {
        link.classList.add('active');
      }
    });
  }

  /**
   * Mobile Menu Toggle
   */
  setupMobileMenu() {
    if (!this.mobileMenuToggle || !this.navMenu) return;

    this.mobileMenuToggle.addEventListener('click', () => {
      this.toggleMobileMenu();
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (this.navMenu.classList.contains('active') &&
          !this.navMenu.contains(e.target) &&
          !this.mobileMenuToggle.contains(e.target)) {
        this.toggleMobileMenu();
      }
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.navMenu.classList.contains('active')) {
        this.toggleMobileMenu();
      }
    });
  }

  toggleMobileMenu() {
    this.navMenu?.classList.toggle('active');
    this.mobileMenuToggle?.classList.toggle('active');

    // Prevent body scroll when menu is open
    document.body.style.overflow =
      this.navMenu?.classList.contains('active') ? 'hidden' : '';
  }

  /**
   * Scroll Animations with IntersectionObserver
   */
  setupScrollAnimations() {
    const animatedElements = document.querySelectorAll(
      '.fade-in, .slide-up, .slide-in-left, .slide-in-right, .menu-item, .gallery-item'
    );

    const animationObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // Stagger animations for menu items
          if (entry.target.classList.contains('menu-item')) {
            setTimeout(() => {
              entry.target.classList.add('animate');
            }, index * 100);
          } else {
            entry.target.classList.add('animate');
          }

          animationObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(element => {
      animationObserver.observe(element);
    });
  }

  /**
   * Form Validation
   */
  setupFormValidation() {
    if (!this.contactForm) return;

    const inputs = this.contactForm.querySelectorAll('input, textarea');
    const submitButton = this.contactForm.querySelector('button[type="submit"]');

    // Real-time validation
    inputs.forEach(input => {
      input.addEventListener('blur', () => {
        this.validateField(input);
      });

      input.addEventListener('input', () => {
        if (input.classList.contains('error')) {
          this.validateField(input);
        }
      });
    });

    // Form submission
    this.contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;
      inputs.forEach(input => {
        if (!this.validateField(input)) {
          isValid = false;
        }
      });

      if (isValid) {
        this.submitForm(submitButton);
      }
    });
  }

  validateField(field) {
    const value = field.value.trim();
    const type = field.type;
    const name = field.name;
    let isValid = true;
    let errorMessage = '';

    // Remove previous error
    this.clearFieldError(field);

    // Required field validation
    if (field.hasAttribute('required') && !value) {
      isValid = false;
      errorMessage = `${this.getFieldLabel(field)} is required`;
    }
    // Email validation
    else if (type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid email address';
      }
    }
    // Phone validation (if present)
    else if (type === 'tel' && value) {
      const phoneRegex = /^[\d\s\-\+\(\)]+$/;
      if (!phoneRegex.test(value) || value.length < 10) {
        isValid = false;
        errorMessage = 'Please enter a valid phone number';
      }
    }
    // Minimum length validation
    else if (field.hasAttribute('minlength') && value) {
      const minLength = parseInt(field.getAttribute('minlength'));
      if (value.length < minLength) {
        isValid = false;
        errorMessage = `Minimum ${minLength} characters required`;
      }
    }

    if (!isValid) {
      this.showFieldError(field, errorMessage);
    }

    return isValid;
  }

  getFieldLabel(field) {
    const label = field.closest('.form-group')?.querySelector('label');
    return label ? label.textContent.replace('*', '').trim() : field.name;
  }

  showFieldError(field, message) {
    field.classList.add('error');

    const formGroup = field.closest('.form-group');
    if (formGroup) {
      let errorElement = formGroup.querySelector('.error-message');

      if (!errorElement) {
        errorElement = document.createElement('span');
        errorElement.className = 'error-message';
        formGroup.appendChild(errorElement);
      }

      errorElement.textContent = message;
    }
  }

  clearFieldError(field) {
    field.classList.remove('error');

    const formGroup = field.closest('.form-group');
    const errorElement = formGroup?.querySelector('.error-message');

    if (errorElement) {
      errorElement.remove();
    }
  }

  async submitForm(button) {
    const originalText = button.textContent;

    // Show loading state
    button.textContent = 'Sending...';
    button.disabled = true;

    // Simulate form submission (replace with actual API call)
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Show success state
      this.showFormSuccess();
      this.contactForm.reset();

      button.textContent = '✓ Sent!';
      setTimeout(() => {
        button.textContent = originalText;
        button.disabled = false;
      }, 3000);

    } catch (error) {
      console.error('Form submission error:', error);
      this.showFormError('Something went wrong. Please try again.');
      button.textContent = originalText;
      button.disabled = false;
    }
  }

  showFormSuccess() {
    const message = document.createElement('div');
    message.className = 'form-message success';
    message.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
        <path d="M16 6L8 14L4 10" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>Thank you! We'll get back to you soon.</span>
    `;

    this.contactForm.insertBefore(message, this.contactForm.firstChild);

    setTimeout(() => {
      message.classList.add('show');
    }, 10);

    setTimeout(() => {
      message.classList.remove('show');
      setTimeout(() => message.remove(), 300);
    }, 5000);
  }

  showFormError(errorText) {
    const message = document.createElement('div');
    message.className = 'form-message error';
    message.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
        <circle cx="10" cy="10" r="8" stroke-width="2"/>
        <path d="M10 6V10" stroke-width="2" stroke-linecap="round"/>
        <circle cx="10" cy="14" r="0.5" fill="currentColor"/>
      </svg>
      <span>${errorText}</span>
    `;

    this.contactForm.insertBefore(message, this.contactForm.firstChild);

    setTimeout(() => {
      message.classList.add('show');
    }, 10);

    setTimeout(() => {
      message.classList.remove('show');
      setTimeout(() => message.remove(), 300);
    }, 5000);
  }

  /**
   * Lazy Loading Images
   */
  setupLazyLoading() {
    const lazyImages = document.querySelectorAll('img[data-src], img[loading="lazy"]');

    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;

            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
            }

            img.classList.add('loaded');
            imageObserver.unobserve(img);
          }
        });
      }, {
        rootMargin: '50px 0px'
      });

      lazyImages.forEach(img => {
        imageObserver.observe(img);
      });
    } else {
      // Fallback for older browsers
      lazyImages.forEach(img => {
        if (img.dataset.src) {
          img.src = img.dataset.src;
        }
      });
    }
  }

  /**
   * Utility: Debounce function
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Utility: Throttle function
   */
  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new CafeLimon();
  });
} else {
  new CafeLimon();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CafeLimon;
}
