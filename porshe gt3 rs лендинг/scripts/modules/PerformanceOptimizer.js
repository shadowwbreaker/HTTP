// scripts/modules/PerformanceOptimizer.js
export class PerformanceOptimizer {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.observers = new Map();
        this.debounceTimers = new Map();
    }

    init() {
        this.setupPerformanceMonitoring();
        this.optimizeAnimations();
        this.setupResourceManagement();
        this.setupIntersectionObservers();

        this.eventBus.on('app:ready', () => {
            console.log('PerformanceOptimizer initialized');
        });
    }

    setupPerformanceMonitoring() {
        // Monitor Core Web Vitals
        if ('PerformanceObserver' in window) {
            try {
                // LCP (Largest Contentful Paint)
                const lcpObserver = new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    const lastEntry = entries[entries.length - 1];
                    console.log('LCP:', lastEntry.startTime);
                    this.eventBus.emit('metrics:lcp', { value: lastEntry.startTime });
                });
                lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

                // FID (First Input Delay)
                const fidObserver = new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    entries.forEach(entry => {
                        const delay = entry.processingStart - entry.startTime;
                        console.log('FID:', delay);
                        this.eventBus.emit('metrics:fid', { value: delay });
                    });
                });
                fidObserver.observe({ type: 'first-input', buffered: true });

                // CLS (Cumulative Layout Shift)
                let clsValue = 0;
                const clsObserver = new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    entries.forEach(entry => {
                        if (!entry.hadRecentInput) {
                            clsValue += entry.value;
                            console.log('CLS:', clsValue);
                            this.eventBus.emit('metrics:cls', { value: clsValue });
                        }
                    });
                });
                clsObserver.observe({ type: 'layout-shift', buffered: true });

            } catch (e) {
                console.warn('Performance monitoring not supported:', e);
            }
        }

        // Monitor memory usage
        if ('memory' in performance) {
            setInterval(() => {
                const memory = performance.memory;
                console.log('Memory usage:', {
                    used: Math.round(memory.usedJSHeapSize / 1048576),
                    total: Math.round(memory.totalJSHeapSize / 1048576),
                    limit: Math.round(memory.jsHeapSizeLimit / 1048576)
                });
            }, 30000);
        }
    }

    optimizeAnimations() {
        // Reduce animations for users who prefer reduced motion
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.documentElement.style.setProperty('--transition', '0.01s');
            document.documentElement.style.setProperty('--transition-slow', '0.01s');
            document.documentElement.style.setProperty('--transition-bounce', '0.01s');
            
            // Disable complex animations
            const animatedElements = document.querySelectorAll('[data-animation]');
            animatedElements.forEach(el => {
                el.style.animation = 'none';
            });
        }

        // Use will-change for elements that will be animated
        const animatedElements = document.querySelectorAll('.glass-card, .gallery-item, .color-option');
        animatedElements.forEach(el => {
            el.style.willChange = 'transform, opacity';
        });

        // Optimize scroll animations
        this.optimizeScrollAnimations();
    }

    optimizeScrollAnimations() {
        let ticking = false;
        
        const updateScrollAnimations = () => {
            // Batch DOM reads and writes
            const scrollY = window.scrollY;
            const viewportHeight = window.innerHeight;
            
            // Perform all measurements first
            const elements = document.querySelectorAll('.scroll-reveal');
            const updates = [];
            
            elements.forEach(el => {
                const rect = el.getBoundingClientRect();
                const elementTop = rect.top + scrollY;
                const elementVisible = 150;
                
                if (scrollY > elementTop - viewportHeight + elementVisible) {
                    updates.push(() => el.classList.add('visible'));
                }
            });
            
            // Then apply all updates
            updates.forEach(update => update());
            ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollAnimations);
                ticking = true;
            }
        });
    }

    setupResourceManagement() {
        // Preload critical resources
        this.preloadCriticalResources();
        
        // Manage image loading based on connection
        this.manageResourceLoading();
        
        // Setup memory management
        this.setupMemoryManagement();
    }

    preloadCriticalResources() {
        // Preload above-the-fold images
        const criticalImages = [
            'assets/images/design-aerodynamics.jpg',
            'assets/images/design-interior.jpg'
        ];
        
        criticalImages.forEach(src => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'image';
            link.href = src;
            document.head.appendChild(link);
        });

        // Preload critical fonts
        const fontLink = document.createElement('link');
        fontLink.rel = 'preload';
        fontLink.as = 'style';
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&display=swap';
        document.head.appendChild(fontLink);
    }

    manageResourceLoading() {
        // Adjust loading based on connection
        if ('connection' in navigator) {
            const connection = navigator.connection;
            
            if (connection.saveData || connection.effectiveType === 'slow-2g') {
                // Limit non-essential resources
                this.limitNonEssentialResources();
            }
            
            // Monitor connection changes
            connection.addEventListener('change', () => {
                this.adjustLoadingStrategy(connection.effectiveType);
            });
        }
    }

    limitNonEssentialResources() {
        // Defer non-critical images
        const nonCriticalImages = document.querySelectorAll('img[data-src]:not(.hero img)');
        nonCriticalImages.forEach(img => {
            img.setAttribute('loading', 'lazy');
        });
        
        // Reduce animation complexity
        document.documentElement.style.setProperty('--animation-complexity', 'simple');
    }

    adjustLoadingStrategy(connectionType) {
        const strategies = {
            'slow-2g': 'minimal',
            '2g': 'basic',
            '3g': 'standard',
            '4g': 'enhanced'
        };
        
        const strategy = strategies[connectionType] || 'standard';
        this.eventBus.emit('connection:changed', { type: connectionType, strategy });
    }

    setupMemoryManagement() {
        // Clean up unused resources
        this.eventBus.on('image:loaded', ({ element }) => {
            // Remove data-src after loading to free memory
            setTimeout(() => {
                if (element.hasAttribute('data-src')) {
                    element.removeAttribute('data-src');
                }
            }, 1000);
        });

        // Monitor and clean up unused observers
        setInterval(() => {
            this.cleanupUnusedObservers();
        }, 30000);
    }

    cleanupUnusedObservers() {
        for (let [key, observer] of this.observers) {
            if (observer.unusedFor > 60000) { // 60 seconds
                observer.instance.disconnect();
                this.observers.delete(key);
            }
        }
    }

    setupIntersectionObservers() {
        // Lazy load background images
        const bgObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const element = entry.target;
                    const bgUrl = element.getAttribute('data-bg');
                    if (bgUrl) {
                        element.style.backgroundImage = `url(${bgUrl})`;
                        element.removeAttribute('data-bg');
                        bgObserver.unobserve(element);
                    }
                }
            });
        });

        document.querySelectorAll('[data-bg]').forEach(el => {
            bgObserver.observe(el);
        });

        this.observers.set('backgrounds', {
            instance: bgObserver,
            unusedFor: 0
        });
    }

    debounce(func, wait, immediate = false) {
        const key = func.toString();
        
        return (...args) => {
            const later = () => {
                this.debounceTimers.delete(key);
                if (!immediate) func.apply(this, args);
            };
            
            const callNow = immediate && !this.debounceTimers.has(key);
            clearTimeout(this.debounceTimers.get(key));
            this.debounceTimers.set(key, setTimeout(later, wait));
            
            if (callNow) func.apply(this, args);
        };
    }

    throttle(func, limit) {
        let inThrottle;
        
        return (...args) => {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Performance metrics reporting
    reportMetric(name, value, tags = {}) {
        const metric = {
            name,
            value,
            tags,
            timestamp: Date.now(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };
        
        // Send to analytics (simplified)
        if (typeof gtag !== 'undefined') {
            gtag('event', 'performance', metric);
        }
        
        this.eventBus.emit('metric:reported', metric);
    }

    destroy() {
        // Cleanup all observers
        for (let [key, observer] of this.observers) {
            observer.instance.disconnect();
        }
        this.observers.clear();
        
        // Clear all timers
        for (let [key, timer] of this.debounceTimers) {
            clearTimeout(timer);
        }
        this.debounceTimers.clear();
    }
}