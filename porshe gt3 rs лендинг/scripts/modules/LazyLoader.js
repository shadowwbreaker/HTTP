// scripts/modules/LazyLoader.js
export class LazyLoader {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.observer = null;
        this.observedElements = new Set();
        this.fallbackIcons = {
            'design': 'fa-car-side',
            'gallery': 'fa-image',
            'default': 'fa-image'
        };
    }

    async init() {
        if ('IntersectionObserver' in window) {
            this.initIntersectionObserver();
        } else {
            this.loadAllAssets();
        }

        this.setupErrorHandlers();
        this.preloadCriticalImages();

        this.eventBus.on('app:ready', () => {
            console.log('LazyLoader initialized with error handling');
        });
    }

    initIntersectionObserver() {
        this.observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const element = entry.target;
                    
                    if (element.tagName === 'IMG') {
                        this.loadImage(element);
                    } else if (element.hasAttribute('data-bg')) {
                        this.loadBackground(element);
                    }
                    
                    observer.unobserve(element);
                    this.observedElements.delete(element);
                }
            });
        }, {
            rootMargin: '50px 0px',
            threshold: 0.1
        });

        // Observe images
        document.querySelectorAll('img[data-src], img.lazy-image').forEach(img => {
            // Если изображение уже в viewport, загружаем сразу
            const rect = img.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                this.loadImage(img);
            } else {
                this.observer.observe(img);
                this.observedElements.add(img);
            }
        });

        // Observe background elements
        document.querySelectorAll('[data-bg]').forEach(el => {
            this.observer.observe(el);
            this.observedElements.add(el);
        });
    }

    loadImage(img) {
        // Если изображение уже загружено или в процессе, пропускаем
        if (img.classList.contains('loaded') || img.classList.contains('loading')) {
            return;
        }

        const src = img.getAttribute('data-src') || img.src;
        if (!src) {
            this.showImageFallback(img, 'No image source provided');
            return;
        }

        img.classList.add('loading');

        const loadImage = new Image();
        
        // Таймаут для медленных загрузок
        const loadTimeout = setTimeout(() => {
            console.warn('Image load timeout:', src);
            loadImage.onload = null;
            loadImage.onerror = null;
            this.handleImageError(img, 'Load timeout');
        }, 10000);

        loadImage.src = src;
        
        loadImage.onload = () => {
            clearTimeout(loadTimeout);
            img.src = src;
            img.removeAttribute('data-src');
            img.classList.remove('loading');
            img.classList.add('loaded');
            this.hideImageFallback(img);
            this.eventBus.emit('image:loaded', { element: img, src });
        };

        loadImage.onerror = () => {
            clearTimeout(loadTimeout);
            console.error('Failed to load image:', src);
            img.classList.remove('loading');
            img.classList.add('load-error');
            this.handleImageError(img, `Failed to load: ${src}`);
        };
    }

    handleImageError(img, errorMessage) {
        console.warn('Image error:', errorMessage);
        
        // Показываем fallback
        this.showImageFallback(img, errorMessage);
        
        // Эмитируем событие ошибки
        this.eventBus.emit('image:error', { 
            element: img, 
            error: errorMessage,
            src: img.getAttribute('data-src') || img.src
        });

        // Пытаемся загрузить резервное изображение, если есть
        this.loadFallbackImage(img);
    }

    showImageFallback(img, errorMessage) {
        const container = img.closest('.design-image, .gallery-item, .image-container') || img.parentElement;
        if (!container) return;

        // Ищем существующий fallback или создаём новый
        let fallback = container.querySelector('.image-fallback');
        
        if (!fallback) {
            fallback = this.createImageFallback(container, img);
        }

        // Обновляем иконку и текст в зависимости от контекста
        this.updateFallbackContent(fallback, img, errorMessage);
        
        // Показываем fallback
        fallback.style.display = 'flex';
        img.style.display = 'none';
        
        // Добавляем атрибут для отладки
        fallback.setAttribute('data-error', errorMessage);
    }

    createImageFallback(container, img) {
        const fallback = document.createElement('div');
        fallback.className = 'image-fallback';
        fallback.innerHTML = `
            <i class="fas fa-image fa-3x"></i>
            <p>Изображение не загружено</p>
            <small>${this.getImageContext(img)}</small>
        `;
        
        // Вставляем после изображения
        img.parentNode.insertBefore(fallback, img.nextSibling);
        
        return fallback;
    }

    updateFallbackContent(fallback, img, errorMessage) {
        const icon = fallback.querySelector('i');
        const text = fallback.querySelector('p');
        const subtext = fallback.querySelector('small');
        
        const context = this.getImageContext(img);
        const iconClass = this.getFallbackIcon(img);
        
        // Обновляем иконку
        icon.className = `fas ${iconClass} fa-3x`;
        
        // Обновляем текст
        if (text) {
            text.textContent = this.getFallbackText(img);
        }
        
        // Обновляем подтекст
        if (subtext) {
            subtext.textContent = `${context} • ${errorMessage.substring(0, 50)}...`;
        }
    }

    getImageContext(img) {
        if (img.closest('.design-image')) return 'Дизайн';
        if (img.closest('.gallery-item')) return 'Галерея';
        if (img.closest('.hero')) return 'Главный баннер';
        if (img.closest('.tech')) return 'Технологии';
        return 'Изображение';
    }

    getFallbackIcon(img) {
        if (img.closest('.design-image')) return 'fa-car-side';
        if (img.closest('.gallery-item')) {
            const category = img.closest('.gallery-item').classList[1];
            switch(category) {
                case 'exterior': return 'fa-car';
                case 'interior': return 'fa-chair';
                case 'details': return 'fa-cogs';
                case 'performance': return 'fa-tachometer-alt';
                default: return 'fa-image';
            }
        }
        return 'fa-image';
    }

    getFallbackText(img) {
        const alt = img.getAttribute('alt') || '';
        if (alt) {
            return alt.substring(0, 60) + (alt.length > 60 ? '...' : '');
        }
        return 'Изображение не загружено';
    }

    hideImageFallback(img) {
        const container = img.closest('.design-image, .gallery-item, .image-container') || img.parentElement;
        if (!container) return;

        const fallback = container.querySelector('.image-fallback');
        if (fallback) {
            fallback.style.display = 'none';
        }
        img.style.display = 'block';
    }

    loadFallbackImage(img) {
        // Можно добавить логику для загрузки резервных изображений
        // Например, из другого источника или placeholder сервиса
        const fallbackSrc = this.getFallbackImageSource(img);
        if (fallbackSrc && fallbackSrc !== img.src) {
            console.log('Attempting to load fallback image:', fallbackSrc);
            
            const fallbackImg = new Image();
            fallbackImg.onload = () => {
                img.src = fallbackSrc;
                img.style.display = 'block';
                this.hideImageFallback(img);
                img.classList.add('loaded-from-fallback');
            };
            fallbackImg.src = fallbackSrc;
        }
    }

    getFallbackImageSource(img) {
        // Здесь можно определить альтернативные источники для изображений
        // Например, использовать CDN или placeholder
        const originalSrc = img.getAttribute('data-src') || img.src;
        
        // Для демонстрации возвращаем null
        // В реальном проекте можно настроить резервные пути
        return null;
    }

    setupErrorHandlers() {
        // Обработчики для изображений, которые уже есть в DOM
        document.querySelectorAll('img').forEach(img => {
            if (!img.hasAttribute('data-error-handler')) {
                img.setAttribute('data-error-handler', 'true');
                img.addEventListener('error', (e) => {
                    this.handleImageError(e.target, 'Native image error event');
                });
                
                // Также обрабатываем изображения, которые уже сломались
                if (img.complete && img.naturalHeight === 0) {
                    this.handleImageError(img, 'Broken image detected on load');
                }
            }
        });
    }

    preloadCriticalImages() {
        // Предзагрузка критически важных изображений
        const criticalImages = [
            'assets/images/design/aerodynamics.jpg',
            'assets/images/design/interior.jpg',
            'assets/images/gallery/exterior/front.jpg'
        ];
        
        criticalImages.forEach(src => {
            const img = new Image();
            img.src = src;
        });
    }

    loadBackground(element) {
        const bgUrl = element.getAttribute('data-bg');
        if (!bgUrl) return;

        const loadImage = new Image();
        loadImage.onload = () => {
            element.style.backgroundImage = `url(${bgUrl})`;
            element.removeAttribute('data-bg');
            element.classList.add('bg-loaded');
            this.eventBus.emit('background:loaded', { element, bgUrl });
        };

        loadImage.onerror = () => {
            console.warn('Failed to load background:', bgUrl);
            element.classList.add('bg-load-error');
            element.style.background = 'linear-gradient(45deg, #1a1a1a, #2a2a2a)';
        };

        loadImage.src = bgUrl;
    }

    loadAllAssets() {
        // Загрузка всех ассетов без lazy loading
        document.querySelectorAll('img[data-src]').forEach(img => {
            this.loadImage(img);
        });

        document.querySelectorAll('[data-bg]').forEach(el => {
            this.loadBackground(el);
        });
    }

    // Метод для принудительной перезагрузки изображения
    reloadImage(img) {
        img.classList.remove('loaded', 'load-error', 'loading');
        const src = img.getAttribute('data-src') || img.src;
        img.removeAttribute('src');
        setTimeout(() => {
            this.loadImage(img);
        }, 100);
    }

    // Метод для получения статистики загрузки
    getLoadStats() {
        const images = document.querySelectorAll('img');
        const stats = {
            total: images.length,
            loaded: 0,
            errors: 0,
            loading: 0,
            pending: 0
        };

        images.forEach(img => {
            if (img.classList.contains('loaded')) stats.loaded++;
            else if (img.classList.contains('load-error')) stats.errors++;
            else if (img.classList.contains('loading')) stats.loading++;
            else stats.pending++;
        });

        return stats;
    }

    destroy() {
        if (this.observer) {
            this.observedElements.forEach(element => {
                this.observer.unobserve(element);
            });
            this.observer.disconnect();
        }
        this.observedElements.clear();
    }
}