// scripts/modules/Gallery3D.js
export class Gallery3D {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.currentCategory = 'exterior';
        this.activeTab = null;
    }

    init() {
        this.setupGalleryTabs();
        this.setupGalleryItems();
        this.setupLightbox();

        this.eventBus.on('app:ready', () => {
            console.log('Gallery3D initialized');
        });
    }

    setupGalleryTabs() {
        this.tabs = document.querySelectorAll('.gallery-tab');
        this.panels = document.querySelectorAll('[role="tabpanel"]');
        
        this.tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const category = tab.getAttribute('data-category');
                this.switchCategory(category, tab);
            });

            // Keyboard navigation
            tab.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const category = tab.getAttribute('data-category');
                    this.switchCategory(category, tab);
                }
            });
        });

        // Set initial active tab
        const initialTab = document.querySelector('.gallery-tab.active');
        if (initialTab) {
            this.activeTab = initialTab;
        }
    }

    switchCategory(category, tab) {
        // Update tabs
        this.tabs.forEach(t => {
            t.classList.remove('active');
            t.setAttribute('aria-selected', 'false');
        });
        
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        this.activeTab = tab;

        // Update panels
        this.panels.forEach(panel => {
            panel.style.display = 'none';
            panel.setAttribute('hidden', 'true');
        });

        const activePanel = document.getElementById(`${category}-gallery`);
        if (activePanel) {
            activePanel.style.display = 'block';
            activePanel.removeAttribute('hidden');
        }

        this.currentCategory = category;
        this.eventBus.emit('gallery:categoryChanged', { category });
    }

    setupGalleryItems() {
        this.items = document.querySelectorAll('.gallery-item');
        
        this.items.forEach(item => {
            // Click to open lightbox
            item.addEventListener('click', () => {
                const img = item.querySelector('img');
                if (img) {
                    this.openLightbox(img);
                }
            });

            // Keyboard support
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const img = item.querySelector('img');
                    if (img) {
                        this.openLightbox(img);
                    }
                }
            });

            // Enhanced hover effects
            item.addEventListener('mouseenter', () => {
                item.style.transform = 'scale(1.05)';
            });

            item.addEventListener('mouseleave', () => {
                item.style.transform = 'scale(1)';
            });
        });
    }

    setupLightbox() {
        // Create lightbox elements
        this.lightbox = document.createElement('div');
        this.lightbox.className = 'lightbox';
        this.lightbox.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;

        this.lightboxContent = document.createElement('div');
        this.lightboxContent.className = 'lightbox-content';
        this.lightboxContent.style.cssText = `
            position: relative;
            max-width: 90%;
            max-height: 90%;
            text-align: center;
        `;

        this.lightboxImage = document.createElement('img');
        this.lightboxImage.style.cssText = `
            max-width: 100%;
            max-height: 80vh;
            object-fit: contain;
            border-radius: 8px;
        `;

        this.lightboxCaption = document.createElement('div');
        this.lightboxCaption.className = 'lightbox-caption';
        this.lightboxCaption.style.cssText = `
            color: white;
            margin-top: 15px;
            font-family: 'Montserrat', sans-serif;
        `;

        this.closeButton = document.createElement('button');
        this.closeButton.innerHTML = '×';
        this.closeButton.className = 'lightbox-close';
        this.closeButton.style.cssText = `
            position: absolute;
            top: -40px;
            right: 0;
            background: none;
            border: none;
            color: white;
            font-size: 2rem;
            cursor: pointer;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        // Navigation buttons
        this.prevButton = document.createElement('button');
        this.prevButton.innerHTML = '‹';
        this.prevButton.className = 'lightbox-nav lightbox-prev';
        this.prevButton.style.cssText = `
            position: absolute;
            left: 20px;
            top: 50%;
            transform: translateY(-50%);
            background: rgba(255, 255, 255, 0.2);
            border: none;
            color: white;
            font-size: 2rem;
            cursor: pointer;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        this.nextButton = document.createElement('button');
        this.nextButton.innerHTML = '›';
        this.nextButton.className = 'lightbox-nav lightbox-next';
        this.nextButton.style.cssText = `
            position: absolute;
            right: 20px;
            top: 50%;
            transform: translateY(-50%);
            background: rgba(255, 255, 255, 0.2);
            border: none;
            color: white;
            font-size: 2rem;
            cursor: pointer;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        // Assemble lightbox
        this.lightboxContent.appendChild(this.closeButton);
        this.lightboxContent.appendChild(this.prevButton);
        this.lightboxContent.appendChild(this.nextButton);
        this.lightboxContent.appendChild(this.lightboxImage);
        this.lightboxContent.appendChild(this.lightboxCaption);
        this.lightbox.appendChild(this.lightboxContent);
        document.body.appendChild(this.lightbox);

        // Event listeners
        this.closeButton.addEventListener('click', () => this.closeLightbox());
        this.prevButton.addEventListener('click', () => this.navigate(-1));
        this.nextButton.addEventListener('click', () => this.navigate(1));
        
        this.lightbox.addEventListener('click', (e) => {
            if (e.target === this.lightbox) {
                this.closeLightbox();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (this.lightbox.style.display === 'flex') {
                if (e.key === 'Escape') this.closeLightbox();
                if (e.key === 'ArrowLeft') this.navigate(-1);
                if (e.key === 'ArrowRight') this.navigate(1);
            }
        });
    }

    openLightbox(imgElement) {
        const src = imgElement.getAttribute('data-src') || imgElement.src;
        const alt = imgElement.getAttribute('alt') || '';
        const caption = imgElement.closest('.gallery-item').querySelector('h4')?.textContent || '';

        this.lightboxImage.src = src;
        this.lightboxImage.alt = alt;
        this.lightboxCaption.textContent = caption;

        // Store current image index for navigation
        this.currentImages = Array.from(document.querySelectorAll(`.gallery-item.${this.currentCategory} img`));
        this.currentImageIndex = this.currentImages.findIndex(img => 
            (img.getAttribute('data-src') || img.src) === src
        );

        this.lightbox.style.display = 'flex';
        setTimeout(() => {
            this.lightbox.style.opacity = '1';
        }, 10);

        // Trap focus inside lightbox
        this.closeButton.focus();
    }

    closeLightbox() {
        this.lightbox.style.opacity = '0';
        setTimeout(() => {
            this.lightbox.style.display = 'none';
        }, 300);
    }

    navigate(direction) {
        if (!this.currentImages || this.currentImages.length === 0) return;

        this.currentImageIndex = (this.currentImageIndex + direction + this.currentImages.length) % this.currentImages.length;
        const nextImg = this.currentImages[this.currentImageIndex];
        
        const src = nextImg.getAttribute('data-src') || nextImg.src;
        const alt = nextImg.getAttribute('alt') || '';
        const caption = nextImg.closest('.gallery-item').querySelector('h4')?.textContent || '';

        // Fade transition
        this.lightboxImage.style.opacity = '0';
        setTimeout(() => {
            this.lightboxImage.src = src;
            this.lightboxImage.alt = alt;
            this.lightboxCaption.textContent = caption;
            this.lightboxImage.style.opacity = '1';
        }, 200);
    }

    destroy() {
        if (this.lightbox && this.lightbox.parentNode) {
            this.lightbox.parentNode.removeChild(this.lightbox);
        }
    }
}