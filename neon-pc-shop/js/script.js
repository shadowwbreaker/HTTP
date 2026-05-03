// Инициализация Swiper
document.addEventListener('DOMContentLoaded', function() {
    // Swiper для новых поступлений
    var swiper = new Swiper(".mySwiper", {
        slidesPerView: 4,
        spaceBetween: 20,
        autoplay: {
            delay: 3000,
            disableOnInteraction: false,
        },
        pagination: {
            el: ".new-arrival-pagination",
            clickable: true,
        },
        breakpoints: {
            0: {
                slidesPerView: 1,
            },
            572: {
                slidesPerView: 2,
            },
            1024: {
                slidesPerView: 4,
            }
        },
    });

    // Конфигуратор ПК
    const configurator = {
        currentStep: 1,
        totalSteps: 4,
        selectedComponents: {
            cpu: { name: 'Intel Core i5-13600K', price: 25000 },
            gpu: { name: 'NVIDIA RTX 4070 Ti', price: 60000 },
            ram: { name: '32GB DDR5 5600MHz', price: 15000 },
            storage: { name: '2TB NVMe Gen4 SSD', price: 12000 }
        },
        basePrice: 55000, // Базовая цена за остальные компоненты
        
        init() {
            this.setupStepNavigation();
            this.setupComponentSelection();
            this.updatePreview();
        },
        
        setupStepNavigation() {
            const prevBtn = document.getElementById('prev-step');
            const nextBtn = document.getElementById('next-step');
            const steps = document.querySelectorAll('.config-step');
            
            prevBtn.addEventListener('click', () => {
                if (this.currentStep > 1) {
                    this.currentStep--;
                    this.updateStepDisplay();
                }
            });
            
            nextBtn.addEventListener('click', () => {
                if (this.currentStep < this.totalSteps) {
                    this.currentStep++;
                    this.updateStepDisplay();
                }
            });
            
            steps.forEach(step => {
                step.addEventListener('click', () => {
                    const stepNumber = parseInt(step.getAttribute('data-step'));
                    if (stepNumber <= this.currentStep) {
                        this.currentStep = stepNumber;
                        this.updateStepDisplay();
                    }
                });
            });
        },
        
        setupComponentSelection() {
            const componentOptions = document.querySelectorAll('.component-option');
            
            componentOptions.forEach(option => {
                option.addEventListener('click', () => {
                    const category = option.closest('.component-category');
                    const categoryName = this.getCategoryName(category);
                    
                    // Снимаем выделение со всех опций в этой категории
                    category.querySelectorAll('.component-option').forEach(opt => {
                        opt.classList.remove('selected');
                    });
                    
                    // Выделяем текущую опцию
                    option.classList.add('selected');
                    
                    // Сохраняем выбранный компонент
                    const price = parseInt(option.getAttribute('data-price'));
                    const spec = option.getAttribute('data-spec');
                    this.selectedComponents[categoryName] = { name: spec, price: price };
                    
                    // Обновляем предварительный просмотр
                    this.updatePreview();
                });
            });
        },
        
        getCategoryName(categoryElement) {
            const icon = categoryElement.querySelector('h4 i');
            if (icon.classList.contains('fa-microchip')) return 'cpu';
            if (icon.classList.contains('fa-desktop')) return 'gpu';
            if (icon.classList.contains('fa-memory')) return 'ram';
            if (icon.classList.contains('fa-hdd')) return 'storage';
            return '';
        },
        
        updateStepDisplay() {
            // Обновляем активные шаги
            const steps = document.querySelectorAll('.config-step');
            steps.forEach(step => {
                const stepNumber = parseInt(step.getAttribute('data-step'));
                if (stepNumber === this.currentStep) {
                    step.classList.add('active');
                } else if (stepNumber < this.currentStep) {
                    step.classList.remove('active');
                    step.style.opacity = '1';
                } else {
                    step.classList.remove('active');
                    step.style.opacity = '0.6';
                }
            });
            
            // Обновляем содержимое шагов
            const stepContents = document.querySelectorAll('.config-step-content');
            stepContents.forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`step-${this.currentStep}`).classList.add('active');
            
            // Обновляем кнопки навигации
            const prevBtn = document.getElementById('prev-step');
            const nextBtn = document.getElementById('next-step');
            
            prevBtn.disabled = this.currentStep === 1;
            nextBtn.innerHTML = this.currentStep === this.totalSteps ? 
                '<span>Завершить</span>' : '<span>Далее</span>';
        },
        
        updatePreview() {
            // Обновляем спецификации
            document.getElementById('preview-cpu').textContent = this.selectedComponents.cpu.name;
            document.getElementById('preview-gpu').textContent = this.selectedComponents.gpu.name;
            document.getElementById('preview-ram').textContent = this.selectedComponents.ram.name;
            document.getElementById('preview-storage').textContent = this.selectedComponents.storage.name;
            
            // Обновляем цену
            const totalPrice = this.basePrice + 
                this.selectedComponents.cpu.price + 
                this.selectedComponents.gpu.price + 
                this.selectedComponents.ram.price + 
                this.selectedComponents.storage.price;
            
            document.getElementById('total-price').textContent = 
                this.formatPrice(totalPrice) + ' ₽';
        },
        
        formatPrice(price) {
            return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        }
    };

    // Инициализация конфигуратора
    configurator.init();

    // Обработка формы контактов
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Спасибо! Мы свяжемся с вами в ближайшее время.');
            this.reset();
        });
    }

    // Обработка радио-кнопок фильтров
    const radioInputs = document.querySelectorAll('.checkbox-wrapper input');
    radioInputs.forEach(input => {
        input.addEventListener('change', function() {
            // Снимаем выделение со всех чекбоксов
            radioInputs.forEach(radio => {
                if (radio !== this) {
                    radio.checked = false;
                }
            });
            
            // Здесь можно добавить логику фильтрации продуктов
            console.log('Выбран фильтр:', this.parentElement.querySelector('.label').textContent);
        });
    });

    // Обработка кнопок добавления в корзину
    const addToCartButtons = document.querySelectorAll('.btn-glow');
    let cartCount = 0;
    let cartTotal = 0;

    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            cartCount++;
            document.querySelector('.badge').textContent = cartCount;
            
            // Анимация кнопки
            this.classList.add('animate__animated', 'animate__pulse');
            setTimeout(() => {
                this.classList.remove('animate__animated', 'animate__pulse');
            }, 1000);
            
            // Здесь можно добавить логику добавления товара в корзину
            alert('Товар добавлен в корзину!');
        });
    });

    // Обработка кнопки добавления сборки из конфигуратора
    const addToCartConfig = document.getElementById('add-to-cart-config');
    if (addToCartConfig) {
        addToCartConfig.addEventListener('click', function() {
            cartCount++;
            document.querySelector('.badge').textContent = cartCount;
            
            // Анимация кнопки
            this.classList.add('animate__animated', 'animate__pulse');
            setTimeout(() => {
                this.classList.remove('animate__animated', 'animate__pulse');
            }, 1000);
            
            alert('Ваша сборка добавлена в корзину!');
        });
    }

    // Плавная прокрутка для навигационных ссылок
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Анимация появления элементов при скролле
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Наблюдаем за всеми секциями для анимации при скролле
    document.querySelectorAll('section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });

    // Анимация карточек продуктов
    document.querySelectorAll('.card-modern').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });

    // Анимация карточек отзывов
    document.querySelectorAll('.review-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });

    // Анимация блоков достижений при наведении
    document.querySelectorAll('.achievement-item').forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.boxShadow = '0 10px 20px rgba(0, 243, 255, 0.2)';
            this.style.borderColor = 'var(--neon-blue)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = 'none';
            this.style.borderColor = 'var(--glass-border)';
        });
    });
});

// Добавляем стили для анимации
const style = document.createElement('style');
style.textContent = `
    .animate__animated {
        animation-duration: 1s;
        animation-fill-mode: both;
    }
    
    .animate__pulse {
        animation-name: pulse;
    }
    
    @keyframes pulse {
        0% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.05);
        }
        100% {
            transform: scale(1);
        }
    }
`;
document.head.appendChild(style);