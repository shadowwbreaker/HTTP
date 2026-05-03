export class ScrollAnimations {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        this.observer = null;
        this.countersAnimated = false;
        this.animationInstances = new Map();
        this.isMobileMenuOpen = false;
    }

    init() {
        this.initIntersectionObserver();
        this.initCounters();
        this.createParticles();
        this.initMicroAnimations();
        this.initMobileMenu();

        this.eventBus.on('app:ready', () => {
            console.log('ScrollAnimations initialized');
        });
    }

    initIntersectionObserver() {
        this.observer = new IntersectionObserver(
            this.handleIntersection.bind(this),
            this.observerOptions
        );
        
        const animatableElements = document.querySelectorAll(
            '.scroll-reveal, .glass-card, .timeline-item, .feature-item, .quick-stat, .stat, .specs-grid > *, .tech-grid > *'
        );
        
        animatableElements.forEach(el => {
            this.observer.observe(el);
        });
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                if (entry.target.closest('#specs')) {
                    this.animateCounters();
                }

                if (entry.target.classList.contains('timeline-item')) {
                    this.animateTimelineItem(entry.target);
                }

                // Trigger custom animation
                this.triggerElementAnimation(entry.target);
            }
        });
    }

    triggerElementAnimation(element) {
        const animationType = element.getAttribute('data-animation') || 'fadeInUp';
        element.style.animation = `${animationType} 0.8s ease forwards`;
    }

    animateTimelineItem(item) {
        item.style.transition = 'all 0.8s ease';
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
    }

    initCounters() {
        this.counters = document.querySelectorAll('.card-value[data-target]');
        this.animationSpeed = 2000;
    }

    animateCounters() {
        if (this.countersAnimated) return;
        
        this.counters.forEach(counter => {
            const target = parseFloat(counter.getAttribute('data-target'));
            this.animateCounter(counter, target);
        });
        
        this.countersAnimated = true;
    }

    animateCounter(element, target) {
        let current = 0;
        const increment = target / (this.animationSpeed / 16);
        const startTime = Date.now();
        
        const updateCounter = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / this.animationSpeed, 1);
            
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            current = target * easeOutQuart;
            
            if (target % 1 === 0) {
                element.textContent = Math.floor(current);
            } else {
                element.textContent = current.toFixed(1);
            }
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target % 1 === 0 ? target : target.toFixed(1);
            }
        };
        
        updateCounter();
    }

    createParticles() {
        const particlesContainer = document.getElementById('particles');
        if (!particlesContainer) return;
        
        const particleCount = window.innerWidth < 768 ? 15 : 30;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            
            const size = Math.random() * 8 + 3;
            const posX = Math.random() * 100;
            const delay = Math.random() * 15;
            const duration = Math.random() * 10 + 15;
            const opacity = Math.random() * 0.3 + 0.1;
            
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${posX}%`;
            particle.style.animationDelay = `${delay}s`;
            particle.style.animationDuration = `${duration}s`;
            particle.style.opacity = opacity;
            particle.style.background = `radial-gradient(circle, 
                rgba(212, 0, 0, ${opacity}) 0%, 
                rgba(212, 0, 0, 0) 70%)`;
            
            particlesContainer.appendChild(particle);
        }
    }

    initMicroAnimations() {
        this.addButtonRipples();
        this.addCardAnimations();
        this.addTextReveals();
        this.addStatsAnimations();
        this.addHoverEffects();
    }

    addButtonRipples() {
        const buttons = document.querySelectorAll('.btn-main, .btn-secondary, .btn-tertiary');
        
        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                if (!button.classList.contains('btn-main')) {
                    this.createRipple(e, button);
                }
            });
        });
    }

    createRipple(event, element) {
        const circle = document.createElement('span');
        const diameter = Math.max(element.clientWidth, element.clientHeight);
        const radius = diameter / 2;

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - element.getBoundingClientRect().left - radius}px`;
        circle.style.top = `${event.clientY - element.getBoundingClientRect().top - radius}px`;
        circle.classList.add('ripple');

        element.appendChild(circle);

        setTimeout(() => {
            circle.remove();
        }, 600);
    }

    addCardAnimations() {
        const cards = document.querySelectorAll('.glass-card');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                if (!this.isTouchDevice()) {
                    card.style.transform = 'translateY(-10px) scale(1.02)';
                }
            });
            
            card.addEventListener('mouseleave', () => {
                if (!this.isTouchDevice()) {
                    card.style.transform = 'translateY(0) scale(1)';
                }
            });
        });
    }

    addTextReveals() {
        const heroSubtitle = document.querySelector('.hero-subtitle');
        if (heroSubtitle) {
            setTimeout(() => {
                heroSubtitle.classList.add('visible');
            }, 300);
        }
    }

    addStatsAnimations() {
        const stats = document.querySelectorAll('.stat, .quick-stat');
        
        stats.forEach((stat, index) => {
            stat.style.animationDelay = `${index * 0.1}s`;
        });
    }

    addHoverEffects() {
        // Add hover effects to interactive elements
        const interactiveElements = document.querySelectorAll('.nav-link, .gallery-item, .color-option');
        
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                if (!this.isTouchDevice()) {
                    el.style.transform = 'translateY(-2px)';
                }
            });
            
            el.addEventListener('mouseleave', () => {
                if (!this.isTouchDevice()) {
                    el.style.transform = 'translateY(0)';
                }
            });
        });
    }

    isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    initMobileMenu() {
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const navMenu = document.querySelector('.nav-menu');
        const body = document.body;
        const header = document.getElementById('header');
        
        if (mobileMenuBtn && navMenu) {
            // Toggle menu function
            const toggleMenu = (isActive) => {
                this.isMobileMenuOpen = isActive;
                
                if (isActive) {
                    navMenu.classList.add('active');
                    mobileMenuBtn.classList.add('active');
                    mobileMenuBtn.setAttribute('aria-expanded', 'true');
                    body.style.overflow = 'hidden';
                    header.style.background = 'var(--bg-darker)';
                } else {
                    navMenu.classList.remove('active');
                    mobileMenuBtn.classList.remove('active');
                    mobileMenuBtn.setAttribute('aria-expanded', 'false');
                    body.style.overflow = '';
                    header.style.background = '';
                }
                
                // Animate hamburger icon
                const spans = mobileMenuBtn.querySelectorAll('span');
                if (isActive) {
                    spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
                    spans[1].style.opacity = '0';
                    spans[2].style.transform = 'rotate(-45deg) translate(6px, -6px)';
                } else {
                    spans[0].style.transform = 'none';
                    spans[1].style.opacity = '1';
                    spans[2].style.transform = 'none';
                }
            };
            
            // Click handler for mobile menu button
            mobileMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isActive = !navMenu.classList.contains('active');
                toggleMenu(isActive);
            });
            
            // Close menu when clicking on a link
            const navLinks = document.querySelectorAll('.nav-link');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    toggleMenu(false);
                });
            });
            
            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (this.isMobileMenuOpen && 
                    !navMenu.contains(e.target) && 
                    !mobileMenuBtn.contains(e.target)) {
                    toggleMenu(false);
                }
            });
            
            // Close menu on escape key
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isMobileMenuOpen) {
                    toggleMenu(false);
                }
            });
            
            // Close menu on window resize (if it becomes desktop size)
            window.addEventListener('resize', () => {
                if (window.innerWidth > 991 && this.isMobileMenuOpen) {
                    toggleMenu(false);
                }
            });
            
            // Handle scroll events
            window.addEventListener('scroll', () => {
                if (this.isMobileMenuOpen && window.scrollY > 100) {
                    toggleMenu(false);
                }
            });
        }
    }

    destroy() {
        if (this.observer) {
            this.observer.disconnect();
        }
        
        this.animationInstances.forEach((animation, element) => {
            if (typeof animation.cancel === 'function') {
                animation.cancel();
            }
        });
        this.animationInstances.clear();
        
        // Clean up mobile menu event listeners
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const navMenu = document.querySelector('.nav-menu');
        
        if (mobileMenuBtn && navMenu) {
            mobileMenuBtn.replaceWith(mobileMenuBtn.cloneNode(true));
            navMenu.replaceWith(navMenu.cloneNode(true));
        }
    }
}