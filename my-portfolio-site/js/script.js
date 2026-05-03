// Инициализация частиц для герой-секции с тёмно-синими частицами
function initParticles() {
    if (typeof particlesJS !== 'undefined') {
        particlesJS('particles-js', {
            particles: {
                number: {
                    value: 60,
                    density: {
                        enable: true,
                        value_area: 800
                    }
                },
                color: {
                    value: "#1e3a8a" // Тёмно-синий
                },
                shape: {
                    type: "circle",
                    stroke: {
                        width: 0,
                        color: "#000000"
                    }
                },
                opacity: {
                    value: 0.5,
                    random: true,
                    anim: {
                        enable: true,
                        speed: 1,
                        opacity_min: 0.1,
                        sync: false
                    }
                },
                size: {
                    value: 3,
                    random: true,
                    anim: {
                        enable: true,
                        speed: 2,
                        size_min: 0.1,
                        sync: false
                    }
                },
                line_linked: {
                    enable: true,
                    distance: 150,
                    color: "#1e3a8a", // Тёмно-синий
                    opacity: 0.2,
                    width: 1
                },
                move: {
                    enable: true,
                    speed: 1,
                    direction: "none",
                    random: true,
                    straight: false,
                    out_mode: "out",
                    bounce: false,
                    attract: {
                        enable: false,
                        rotateX: 600,
                        rotateY: 1200
                    }
                }
            },
            interactivity: {
                detect_on: "canvas",
                events: {
                    onhover: {
                        enable: true,
                        mode: "grab"
                    },
                    onclick: {
                        enable: true,
                        mode: "push"
                    },
                    resize: true
                },
                modes: {
                    grab: {
                        distance: 140,
                        line_linked: {
                            opacity: 0.4
                        }
                    },
                    push: {
                        particles_nb: 4
                    }
                }
            },
            retina_detect: true
        });
    }
}

// Плавная прокрутка по якорным ссылкам
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const headerHeight = document.querySelector('.header').offsetHeight;
            const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;

            window.scrollTo({
                top: targetPosition,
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
            entry.target.style.animation = `fadeUp 0.6s ease ${entry.target.dataset.delay || '0s'} forwards`;
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Наблюдаем за элементами
document.querySelectorAll('.portfolio-item, .process-step, .feature, .stat').forEach((item, index) => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(30px)';
    item.dataset.delay = `${(index + 1) * 0.1}s`;
    observer.observe(item);
});

// Данные для модального окна
const portfolioData = {
    1: {
        title: 'Космический шлем "Туманность Ориона"',
        category: 'Космический шлем с AR',
        price: '127,500 руб.',
        description: 'Этот шлем - не просто защита, а полноценный центр управления для космического исследователя. Оснащён системой дополненной реальности, которая проецирует навигационные данные, показатели жизнеобеспечения и информацию об окружающей среде прямо на визор. Внутренняя система климат-контроля поддерживает идеальные условия в течение 48 часов.',
        materials: 'Углепластик, баллистическое стекло, система AR проекции, сенсоры окружающей среды',
        dimensions: 'Высота: 35см, Ширина: 28см, Вес: 1.8кг',
        features: ['AR проекция', 'Климат-контроль', '48ч автономности', 'Защита от радиации'],
        image: 'images/portfolio/item1.jpg'
    },
    2: {
        title: 'Планетарий "Галактика Андромеда"',
        category: 'Персональный планетарий',
        price: '89,700 руб.',
        description: 'Создайте собственную вселенную у себя дома. Этот персональный планетарий проецирует 5 миллиардов звёзд с невероятной точностью. Использует реальные астрономические данные для создания абсолютно точной карты ночного неба. Идеально подходит для образовательных целей, медитации или создания неповторимой атмосферы.',
        materials: 'Поликарбонатный корпус, лазерная проекционная система, процессор с базой звёзд',
        dimensions: 'Диаметр: 25см, Высота: 18см, Вес: 3.2кг',
        features: ['5 млрд звёзд', 'Точная карта неба', 'Управление через приложение', 'Обновляемая база'],
        image: 'images/portfolio/item2.jpg'
    },
    3: {
        title: 'Телескоп "Хаббл"',
        category: 'Профессиональный телескоп с AI',
        price: '156,300 руб.',
        description: 'Для тех, кто хочет прикоснуться к тайнам вселенной. Этот телескоп оснащён системой искусственного интеллекта, которая автоматически наводится на экзопланеты, туманности и галактики. Не требует астрономических знаний - просто выберите объект в приложении, и телескоп сделает всё остальное.',
        materials: 'Алюминиевый сплав, оптическое стекло с покрытием, моторизированная платформа',
        dimensions: 'Длина: 120см, Диаметр: 20см, Вес: 8.5кг',
        features: ['AI наведение', 'Автотрекинг', 'Мобильное приложение', 'Профессиональная оптика'],
        image: 'images/portfolio/item3.jpg'
    }
};

// Модальное окно для быстрого просмотра товара
const modal = document.getElementById('modal');
const modalBody = document.querySelector('.modal__body');

document.querySelectorAll('.portfolio-item__view-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const itemId = this.getAttribute('data-id');
        const itemData = portfolioData[itemId];

        if (itemData) {
            modalBody.innerHTML = `
                <div class="modal-product">
                    <div class="modal-product__gallery">
                        <img src="${itemData.image}" alt="${itemData.title}">
                    </div>
                    <div class="modal-product__info">
                        <h2>${itemData.title}</h2>
                        <p class="modal-product__category">${itemData.category}</p>
                        <p class="modal-product__price">${itemData.price}</p>
                        
                        <div class="modal-product__details">
                            <p><strong>Материалы:</strong> ${itemData.materials}</p>
                            <p><strong>Размеры:</strong> ${itemData.dimensions}</p>
                            <div class="modal-product__features">
                                <strong>Особенности:</strong>
                                <div class="features-list">
                                    ${itemData.features.map(feature => `<span class="feature-tag">${feature}</span>`).join('')}
                                </div>
                            </div>
                        </div>
                        
                        <div class="modal-product__description">
                            <p>${itemData.description}</p>
                        </div>

                        <a href="#contact" class="cta-button cta-button--large">Заказать этот артефакт</a>
                    </div>
                </div>
            `;
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    });
});

// Закрытие модального окна
document.querySelector('.modal__close').addEventListener('click', closeModal);
modal.addEventListener('click', function(e) {
    if (e.target === modal) closeModal();
});

function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Закрытие модального окна по ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && modal.style.display === 'block') {
        closeModal();
    }
});

// Обработка формы
document.querySelector('.contact-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const name = formData.get('name');
    
    // Создаём эффект отправки
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '🚀 Отправляем в космос...';
    submitBtn.disabled = true;
    
    // Имитация отправки
    setTimeout(() => {
        // В реальном проекте здесь будет AJAX запрос
        showNotification(`Благодарим за заявку, ${name}! Наш космический инженер свяжется с вами в ближайшее время.`);
        this.reset();
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 2000);
});

// Показать уведомление
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification__content">
            <span class="notification__icon">✨</span>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Анимация появления
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Автоматическое скрытие
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// Изменение стиля шапки при скролле
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    const scrollY = window.scrollY;
    
    if (scrollY > 100) {
        header.style.background = 'rgba(0, 0, 0, 0.95)';
        header.style.backdropFilter = 'blur(20px)';
        header.style.borderBottomColor = 'rgba(30, 58, 138, 0.3)';
    } else {
        header.style.background = 'rgba(0, 0, 0, 0.8)';
        header.style.backdropFilter = 'blur(20px)';
        header.style.borderBottomColor = 'rgba(51, 51, 51, 0.5)';
    }
});

// Параллакс эффект для фона
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll('.stars, .stars2, .stars3');
    
    parallaxElements.forEach((element, index) => {
        const speed = 0.5 * (index + 1);
        element.style.transform = `translateY(${scrolled * speed * 0.1}px)`;
    });
});

// Анимация цифр в статистике
function animateNumbers() {
    const stats = document.querySelectorAll('.stat__number');
    
    stats.forEach(stat => {
        const target = parseInt(stat.textContent);
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            stat.textContent = Math.floor(current) + (stat.textContent.includes('+') ? '+' : '');
        }, 30);
    });
}

// Запуск анимации чисел при попадании в область видимости
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateNumbers();
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

// Наблюдаем за секцией статистики
const statsSection = document.querySelector('.about__stats');
if (statsSection) {
    statsObserver.observe(statsSection);
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    initParticles();
    
    // Добавляем стили для уведомлений
    const notificationStyles = `
        <style>
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                background: var(--color-bg-card);
                border: 1px solid var(--color-accent);
                border-radius: 12px;
                padding: 1rem 1.5rem;
                color: var(--color-text);
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                transform: translateX(400px);
                transition: transform 0.3s ease;
                z-index: 3000;
                max-width: 400px;
            }
            
            .notification.show {
                transform: translateX(0);
            }
            
            .notification__content {
                display: flex;
                align-items: center;
                gap: 12px;
            }
            
            .notification__icon {
                font-size: 1.5rem;
            }
            
            .features-list {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                margin-top: 8px;
            }
            
            .feature-tag {
                background: rgba(30, 58, 138, 0.1);
                border: 1px solid var(--color-accent);
                border-radius: 6px;
                padding: 4px 8px;
                font-size: 0.8rem;
                color: var(--color-accent);
            }
        </style>
    `;
    
    document.head.insertAdjacentHTML('beforeend', notificationStyles);
});

// Предзагрузка критических изображений
function preloadImages() {
    const criticalImages = [
        'images/hero-bg.jpg',
        'images/about-photo.jpg',
        'images/portfolio/item1.jpg',
        'images/portfolio/item2.jpg',
        'images/portfolio/item3.jpg'
    ];
    
    criticalImages.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

// Запускаем предзагрузку
preloadImages();