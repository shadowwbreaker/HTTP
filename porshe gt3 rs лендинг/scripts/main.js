// scripts/main.js
import { SmoothScroll } from './modules/SmoothScroll.js';
import { LazyLoader } from './modules/LazyLoader.js';
import { FormHandler } from './modules/FormHandler.js';
import { AnimatedTitle } from './modules/AnimatedTitle.js';
import { ScrollAnimations } from './modules/ScrollAnimations.js';
import { Gallery3D } from './modules/Gallery3D.js';
import { ColorConfigurator } from './modules/ColorConfigurator.js';
import { PerformanceOptimizer } from './modules/PerformanceOptimizer.js';

class PorscheApp {
    constructor() {
        this.modules = new Map();
        this.eventBus = this.createEventBus();
        this.init();
    }

    createEventBus() {
        const events = {};
        return {
            on(event, callback) {
                if (!events[event]) events[event] = [];
                events[event].push(callback);
            },
            emit(event, data) {
                if (events[event]) {
                    events[event].forEach(callback => callback(data));
                }
            },
            off(event, callback) {
                if (events[event]) {
                    events[event] = events[event].filter(cb => cb !== callback);
                }
            }
        };
    }

    async init() {
        try {
            // Инициализация модулей с улучшенной обработкой ошибок
            this.modules.set('performance', new PerformanceOptimizer(this.eventBus));
            this.modules.set('lazyLoader', new LazyLoader(this.eventBus));
            this.modules.set('smoothScroll', new SmoothScroll(this.eventBus));
            
            this.modules.set('animatedTitle', new AnimatedTitle(this.eventBus));
            this.modules.set('scrollAnimations', new ScrollAnimations(this.eventBus));
            this.modules.set('gallery3D', new Gallery3D(this.eventBus));
            this.modules.set('colorConfigurator', new ColorConfigurator(this.eventBus));
            this.modules.set('formHandler', new FormHandler(this.eventBus));

            // Инициализация всех модулей
            for (let [name, module] of this.modules) {
                if (typeof module.init === 'function') {
                    try {
                        await module.init();
                        console.log(`Module ${name} initialized successfully`);
                    } catch (error) {
                        console.error(`Error initializing module ${name}:`, error);
                    }
                }
            }

            this.setupGlobalErrorHandling();
            this.eventBus.emit('app:ready');
            this.hidePreloader();

            // Мониторинг состояния загрузки изображений
            this.monitorImageLoading();

        } catch (error) {
            console.error('Error initializing PorscheApp:', error);
            this.showError(error);
        }
    }

    setupGlobalErrorHandling() {
        // Глобальная обработка ошибок
        window.addEventListener('error', (e) => {
            console.error('Global error:', e.error);
        });

        // Обработка ошибок загрузки изображений
        this.eventBus.on('image:error', (data) => {
            console.warn('Image loading error:', data);
            this.showImageErrorNotification(data);
        });

        // Обработка успешной загрузки изображений
        this.eventBus.on('image:loaded', (data) => {
            console.log('Image loaded successfully:', data.src);
        });
    }

    showImageErrorNotification(data) {
        // Можно показать уведомление пользователю, если много изображений не загружается
        const errorCount = document.querySelectorAll('.load-error').length;
        if (errorCount > 3) {
            console.warn(`Multiple image loading errors detected: ${errorCount} images failed to load`);
        }
    }

    monitorImageLoading() {
        // Периодическая проверка состояния загрузки изображений
        setInterval(() => {
            const lazyLoader = this.modules.get('lazyLoader');
            if (lazyLoader && typeof lazyLoader.getLoadStats === 'function') {
                const stats = lazyLoader.getLoadStats();
                if (stats.errors > 0) {
                    console.log('Image loading stats:', stats);
                }
            }
        }, 10000); // Каждые 10 секунд
    }

    hidePreloader() {
        const preloader = document.getElementById('loading-spinner');
        if (preloader) {
            preloader.style.opacity = '0';
            setTimeout(() => {
                preloader.style.display = 'none';
                // После скрытия прелоадера запускаем проверку изображений
                this.checkImageLoadingStatus();
            }, 500);
        }
    }

    checkImageLoadingStatus() {
        // Проверяем статус загрузки изображений после скрытия прелоадера
        setTimeout(() => {
            const brokenImages = document.querySelectorAll('.load-error, img[naturalHeight="0"]');
            if (brokenImages.length > 0) {
                console.warn(`Found ${brokenImages.length} broken images, attempting to reload...`);
                
                // Пытаемся перезагрузить сломанные изображения
                brokenImages.forEach((img, index) => {
                    setTimeout(() => {
                        const lazyLoader = this.modules.get('lazyLoader');
                        if (lazyLoader && typeof lazyLoader.reloadImage === 'function') {
                            lazyLoader.reloadImage(img);
                        }
                    }, index * 1000); // Стаagger reload attempts
                });
            }
        }, 2000);
    }

    showError(error) {
        console.error('Application error:', error);
        // Показываем пользовательское сообщение об ошибке
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #ff4444;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 10000;
            font-family: 'Montserrat', sans-serif;
        `;
        errorDiv.textContent = 'Произошла ошибка при загрузке страницы. Пожалуйста, обновите страницу.';
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    destroy() {
        // Очистка всех модулей
        for (let [name, module] of this.modules) {
            if (typeof module.destroy === 'function') {
                try {
                    module.destroy();
                } catch (error) {
                    console.error(`Error destroying module ${name}:`, error);
                }
            }
        }
        this.modules.clear();
    }
}

// Инициализация приложения
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.porscheApp = new PorscheApp();
    });
} else {
    window.porscheApp = new PorscheApp();
}

// Глобальные методы для отладки
window.debugImages = function() {
    const lazyLoader = window.porscheApp?.modules?.get('lazyLoader');
    if (lazyLoader && typeof lazyLoader.getLoadStats === 'function') {
        const stats = lazyLoader.getLoadStats();
        console.log('Image Loading Statistics:', stats);
        return stats;
    }
    return null;
};

window.reloadBrokenImages = function() {
    const brokenImages = document.querySelectorAll('.load-error');
    console.log(`Reloading ${brokenImages.length} broken images...`);
    
    brokenImages.forEach((img, index) => {
        setTimeout(() => {
            const lazyLoader = window.porscheApp?.modules?.get('lazyLoader');
            if (lazyLoader && typeof lazyLoader.reloadImage === 'function') {
                lazyLoader.reloadImage(img);
            }
        }, index * 500);
    });
};

export default PorscheApp;