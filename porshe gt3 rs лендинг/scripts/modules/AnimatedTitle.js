// scripts/modules/AnimatedTitle.js
export class AnimatedTitle {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.animationId = null;
    }

    init() {
        this.createAnimatedGradient();
        this.observeTitle();
        this.setupTitleAnimation();

        this.eventBus.on('app:ready', () => {
            console.log('AnimatedTitle initialized');
        });
    }

    createAnimatedGradient() {
        const gradient = document.getElementById('titleGradient');
        if (!gradient) return;

        const stops = gradient.querySelectorAll('stop');
        let time = 0;
        
        const animateGradient = () => {
            time += 0.01;
            stops.forEach((stop, index) => {
                const offset = Math.sin(time + index * 0.5) * 0.2 + 0.5;
                stop.setAttribute('offset', `${Math.max(0, Math.min(1, offset)) * 100}%`);
            });
            this.animationId = requestAnimationFrame(animateGradient);
        };
        
        animateGradient();
    }

    observeTitle() {
        const title = document.querySelector('.animated-title-container');
        if (!title) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    title.classList.add('visible');
                    this.triggerTextAnimation();
                }
            });
        }, { threshold: 0.5 });

        observer.observe(title);
    }

    triggerTextAnimation() {
        const titleText = document.querySelector('.title-text');
        if (titleText) {
            titleText.style.animation = 'textGlow 3s ease-in-out infinite alternate';
        }

        // Animate title parts sequentially
        const titleParts = document.querySelectorAll('.title-part-1, .title-gt3rs');
        titleParts.forEach((part, index) => {
            setTimeout(() => {
                part.style.animation = `fadeInUp 0.8s ease ${index * 0.2}s forwards`;
            }, index * 200);
        });
    }

    setupTitleAnimation() {
        const titleSvg = document.querySelector('.title-svg');
        if (!titleSvg) return;

        const dashPath = titleSvg.querySelector('.dash');
        const spinPath = titleSvg.querySelector('.spin');
        
        if (dashPath && spinPath) {
            // Initial dash animation
            setTimeout(() => {
                dashPath.style.strokeDasharray = '500';
                dashPath.style.strokeDashoffset = '500';
                dashPath.style.animation = 'dash 2s ease-in-out forwards';
            }, 1000);

            // Spin animation
            setTimeout(() => {
                spinPath.style.animation = 'spin 1.5s ease-in-out forwards';
            }, 1500);
        }
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}