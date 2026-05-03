// scripts/modules/SmoothScroll.js
export class SmoothScroll {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.scrollPosition = 0;
        this.lastScrollY = window.scrollY;
        this.ticking = false;
        this.header = document.getElementById('header');
    }

    init() {
        this.setupSmoothScroll();
        this.handleHeaderScroll();
        this.initParallax();
        this.setupScrollToTop();
        
        this.eventBus.on('app:ready', () => {
            console.log('SmoothScroll initialized');
        });
    }

    setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    this.scrollToElement(target);
                }
            });
        });
    }

    scrollToElement(element, offset = 80) {
        const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }

    handleHeaderScroll() {
        const updateHeader = () => {
            const currentScrollY = window.scrollY;
            
            if (currentScrollY > 100) {
                this.header.classList.add('scrolled');
                
                if (currentScrollY > this.lastScrollY && currentScrollY > 200) {
                    this.header.style.transform = 'translateY(-100%)';
                } else {
                    this.header.style.transform = 'translateY(0)';
                }
            } else {
                this.header.classList.remove('scrolled');
                this.header.style.transform = 'translateY(0)';
            }
            
            this.lastScrollY = currentScrollY;
            this.ticking = false;
        };

        window.addEventListener('scroll', () => {
            if (!this.ticking) {
                window.requestAnimationFrame(updateHeader);
                this.ticking = true;
            }
        });
    }

    initParallax() {
        const parallaxElements = document.querySelectorAll('[data-parallax]');
        
        if (parallaxElements.length === 0) return;

        const updateParallax = () => {
            const scrolled = window.pageYOffset;
            
            parallaxElements.forEach(element => {
                const rate = element.getAttribute('data-parallax-rate') || 0.5;
                const movement = -(scrolled * rate);
                element.style.transform = `translateY(${movement}px)`;
            });
        };

        window.addEventListener('scroll', updateParallax);
    }

    setupScrollToTop() {
        const scrollBtn = document.createElement('button');
        scrollBtn.innerHTML = '↑';
        scrollBtn.className = 'scroll-to-top';
        scrollBtn.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            background: var(--accent-red);
            color: white;
            border: none;
            cursor: pointer;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.3s ease;
            z-index: 1000;
            font-size: 1.2rem;
            font-weight: bold;
        `;

        document.body.appendChild(scrollBtn);

        const toggleScrollBtn = () => {
            if (window.scrollY > 500) {
                scrollBtn.style.opacity = '1';
                scrollBtn.style.transform = 'translateY(0)';
            } else {
                scrollBtn.style.opacity = '0';
                scrollBtn.style.transform = 'translateY(20px)';
            }
        };

        scrollBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

        window.addEventListener('scroll', toggleScrollBtn);
        toggleScrollBtn(); // Initial check
    }

    destroy() {
        // Cleanup event listeners if needed
        const scrollBtn = document.querySelector('.scroll-to-top');
        if (scrollBtn) {
            scrollBtn.remove();
        }
    }
}