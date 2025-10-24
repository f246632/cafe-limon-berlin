/**
 * Café Limon - Gallery & Lightbox
 * Full-featured image gallery with smooth lightbox
 */

class GalleryLightbox {
  constructor() {
    this.galleryItems = document.querySelectorAll('.gallery-item img, [data-lightbox]');
    this.currentIndex = 0;
    this.images = [];
    this.lightbox = null;
    this.isOpen = false;
    this.touchStartX = 0;
    this.touchEndX = 0;

    this.init();
  }

  init() {
    if (this.galleryItems.length === 0) return;

    this.createLightbox();
    this.setupGalleryItems();
    this.setupKeyboardNavigation();
    console.log('🖼️  Gallery lightbox initialized');
  }

  /**
   * Create Lightbox HTML Structure
   */
  createLightbox() {
    this.lightbox = document.createElement('div');
    this.lightbox.className = 'lightbox';
    this.lightbox.innerHTML = `
      <div class="lightbox-overlay"></div>
      <div class="lightbox-container">
        <button class="lightbox-close" aria-label="Close lightbox">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>

        <button class="lightbox-prev" aria-label="Previous image">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15 18L9 12L15 6"/>
          </svg>
        </button>

        <button class="lightbox-next" aria-label="Next image">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 18L15 12L9 6"/>
          </svg>
        </button>

        <div class="lightbox-content">
          <img class="lightbox-image" src="" alt="">
          <div class="lightbox-loader">
            <div class="spinner"></div>
          </div>
        </div>

        <div class="lightbox-caption"></div>

        <div class="lightbox-counter">
          <span class="current">1</span>
          <span class="separator">/</span>
          <span class="total">1</span>
        </div>
      </div>
    `;

    document.body.appendChild(this.lightbox);
    this.setupLightboxEvents();
  }

  /**
   * Setup Gallery Items Click Events
   */
  setupGalleryItems() {
    this.galleryItems.forEach((item, index) => {
      const img = item.tagName === 'IMG' ? item : item.querySelector('img');

      if (img) {
        this.images.push({
          src: img.dataset.fullsize || img.src,
          thumb: img.src,
          alt: img.alt || '',
          caption: img.dataset.caption || img.alt || ''
        });

        // Make clickable
        const clickTarget = item.tagName === 'IMG' ? item.parentElement : item;
        clickTarget.style.cursor = 'pointer';

        clickTarget.addEventListener('click', (e) => {
          e.preventDefault();
          this.openLightbox(index);
        });
      }
    });
  }

  /**
   * Setup Lightbox Event Listeners
   */
  setupLightboxEvents() {
    // Close button
    const closeBtn = this.lightbox.querySelector('.lightbox-close');
    closeBtn.addEventListener('click', () => this.closeLightbox());

    // Overlay click to close
    const overlay = this.lightbox.querySelector('.lightbox-overlay');
    overlay.addEventListener('click', () => this.closeLightbox());

    // Navigation buttons
    const prevBtn = this.lightbox.querySelector('.lightbox-prev');
    const nextBtn = this.lightbox.querySelector('.lightbox-next');

    prevBtn.addEventListener('click', () => this.showPrevious());
    nextBtn.addEventListener('click', () => this.showNext());

    // Touch swipe support
    this.lightbox.addEventListener('touchstart', (e) => {
      this.touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    this.lightbox.addEventListener('touchend', (e) => {
      this.touchEndX = e.changedTouches[0].screenX;
      this.handleSwipe();
    }, { passive: true });

    // Prevent container clicks from closing
    const container = this.lightbox.querySelector('.lightbox-container');
    container.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  /**
   * Keyboard Navigation
   */
  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;

      switch(e.key) {
        case 'Escape':
          this.closeLightbox();
          break;
        case 'ArrowLeft':
          this.showPrevious();
          break;
        case 'ArrowRight':
          this.showNext();
          break;
      }
    });
  }

  /**
   * Handle Touch Swipe
   */
  handleSwipe() {
    const swipeThreshold = 50;
    const diff = this.touchStartX - this.touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        this.showNext();
      } else {
        this.showPrevious();
      }
    }
  }

  /**
   * Open Lightbox
   */
  openLightbox(index) {
    this.currentIndex = index;
    this.isOpen = true;

    this.lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';

    this.loadImage(index);
    this.updateCounter();
    this.updateNavigationButtons();

    // Animate in
    requestAnimationFrame(() => {
      this.lightbox.classList.add('show');
    });
  }

  /**
   * Close Lightbox
   */
  closeLightbox() {
    this.lightbox.classList.remove('show');

    setTimeout(() => {
      this.lightbox.classList.remove('active');
      document.body.style.overflow = '';
      this.isOpen = false;
    }, 300);
  }

  /**
   * Load Image
   */
  loadImage(index) {
    const image = this.images[index];
    const imgElement = this.lightbox.querySelector('.lightbox-image');
    const loader = this.lightbox.querySelector('.lightbox-loader');
    const caption = this.lightbox.querySelector('.lightbox-caption');

    // Show loader
    loader.classList.add('active');
    imgElement.style.opacity = '0';

    // Create new image to preload
    const tempImg = new Image();

    tempImg.onload = () => {
      imgElement.src = image.src;
      imgElement.alt = image.alt;

      // Update caption
      if (image.caption) {
        caption.textContent = image.caption;
        caption.style.display = 'block';
      } else {
        caption.style.display = 'none';
      }

      // Hide loader and show image
      loader.classList.remove('active');
      imgElement.style.opacity = '1';
    };

    tempImg.onerror = () => {
      loader.classList.remove('active');
      console.error('Failed to load image:', image.src);

      // Show error state
      caption.textContent = 'Failed to load image';
      caption.style.display = 'block';
    };

    tempImg.src = image.src;
  }

  /**
   * Show Previous Image
   */
  showPrevious() {
    this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
    this.loadImage(this.currentIndex);
    this.updateCounter();
    this.updateNavigationButtons();
    this.animateTransition('prev');
  }

  /**
   * Show Next Image
   */
  showNext() {
    this.currentIndex = (this.currentIndex + 1) % this.images.length;
    this.loadImage(this.currentIndex);
    this.updateCounter();
    this.updateNavigationButtons();
    this.animateTransition('next');
  }

  /**
   * Update Counter
   */
  updateCounter() {
    const current = this.lightbox.querySelector('.lightbox-counter .current');
    const total = this.lightbox.querySelector('.lightbox-counter .total');

    current.textContent = this.currentIndex + 1;
    total.textContent = this.images.length;
  }

  /**
   * Update Navigation Buttons
   */
  updateNavigationButtons() {
    const prevBtn = this.lightbox.querySelector('.lightbox-prev');
    const nextBtn = this.lightbox.querySelector('.lightbox-next');

    // Hide buttons if only one image
    if (this.images.length <= 1) {
      prevBtn.style.display = 'none';
      nextBtn.style.display = 'none';
    } else {
      prevBtn.style.display = 'flex';
      nextBtn.style.display = 'flex';
    }
  }

  /**
   * Animate Transition
   */
  animateTransition(direction) {
    const imgElement = this.lightbox.querySelector('.lightbox-image');
    const translateValue = direction === 'next' ? '-20px' : '20px';

    imgElement.style.transform = `translateX(${translateValue})`;
    imgElement.style.opacity = '0';

    setTimeout(() => {
      imgElement.style.transform = 'translateX(0)';
      imgElement.style.opacity = '1';
    }, 50);
  }

  /**
   * Preload Adjacent Images
   */
  preloadAdjacentImages() {
    const prevIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
    const nextIndex = (this.currentIndex + 1) % this.images.length;

    [prevIndex, nextIndex].forEach(index => {
      const img = new Image();
      img.src = this.images[index].src;
    });
  }

  /**
   * Public API: Open specific image
   */
  open(index) {
    if (index >= 0 && index < this.images.length) {
      this.openLightbox(index);
    }
  }

  /**
   * Public API: Close lightbox
   */
  close() {
    this.closeLightbox();
  }

  /**
   * Public API: Get current index
   */
  getCurrentIndex() {
    return this.currentIndex;
  }

  /**
   * Public API: Get total images
   */
  getTotalImages() {
    return this.images.length;
  }
}

// Initialize when DOM is ready
let galleryInstance = null;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    galleryInstance = new GalleryLightbox();
  });
} else {
  galleryInstance = new GalleryLightbox();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GalleryLightbox;
}
