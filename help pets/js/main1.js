// Основной JavaScript файл для сайта помощи животным

document.addEventListener('DOMContentLoaded', function() {
    
    // Инициализация карусели историй
    initStoriesCarousel();
    
    // Анимация счетчиков
    initCounters();
    
    // Обработка форм
    initForms();
    
    // Плавная прокрутка
    initSmoothScroll();
    
    // Анимация появления элементов при скролле
    initScrollAnimations();
    
    // Инициализация таймера для срочных случаев
    initUrgentCasesTimer();
});

// Карусель историй
function initStoriesCarousel() {
    const track = document.querySelector('.carousel-track');
    const dots = document.querySelectorAll('.carousel-dot');
    const prevBtn = document.querySelector('.carousel-prev');
    const nextBtn = document.querySelector('.carousel-next');
    
    if (!track) return;
    
    let currentIndex = 0;
    const itemWidth = track.querySelector('.carousel-item').offsetWidth;
    const gap = 32; // 2rem gap
    
    // Функция для обновления позиции карусели
    function updateCarousel() {
        const translateX = -currentIndex * (itemWidth + gap);
        track.style.transform = `translateX(${translateX}px)`;
        
        // Обновление активной точки
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }
    
    // Обработчики для точек
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentIndex = index;
            updateCarousel();
        });
    });
    
    // Кнопки навигации
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentIndex = Math.max(0, currentIndex - 1);
            updateCarousel();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const maxIndex = track.children.length - 1;
            currentIndex = Math.min(maxIndex, currentIndex + 1);
            updateCarousel();
        });
    }
    
    // Автопрокрутка
    let autoScroll = setInterval(() => {
        const maxIndex = track.children.length - 1;
        currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
        updateCarousel();
    }, 5000);
    
    // Остановка автопрокрутки при наведении
    track.addEventListener('mouseenter', () => {
        clearInterval(autoScroll);
    });
    
    track.addEventListener('mouseleave', () => {
        autoScroll = setInterval(() => {
            const maxIndex = track.children.length - 1;
            currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
            updateCarousel();
        }, 5000);
    });
}

// Анимация счетчиков
function initCounters() {
    const counters = document.querySelectorAll('.stat-value');
    const speed = 200; // Скорость анимации
    
    counters.forEach(counter => {
        const updateCount = () => {
            const target = +counter.getAttribute('data-target');
            const count = +counter.innerText;
            const increment = target / speed;
            
            if (count < target) {
                counter.innerText = Math.ceil(count + increment);
                setTimeout(updateCount, 1);
            } else {
                counter.innerText = target.toLocaleString();
            }
        };
        
        // Запуск анимации при появлении в области видимости
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    updateCount();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(counter);
    });
}

// Обработка форм
function initForms() {
    const donationForm = document.getElementById('donation-form');
    const volunteerForm = document.getElementById('volunteer-form');
    const contactForm = document.getElementById('contact-form');
    
    if (donationForm) {
        donationForm.addEventListener('submit', function(e) {
            e.preventDefault();
            processDonation(this);
        });
    }
    
    if (volunteerForm) {
        volunteerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            processVolunteerApplication(this);
        });
    }
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            processContactForm(this);
        });
    }
    
    // Обработка выбора суммы пожертвования
    const donationAmounts = document.querySelectorAll('.donation-amount');
    donationAmounts.forEach(amount => {
        amount.addEventListener('click', function() {
            donationAmounts.forEach(a => a.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('custom-amount').value = this.dataset.amount;
        });
    });
}

function processDonation(form) {
    const formData = new FormData(form);
    const amount = formData.get('amount');
    const name = formData.get('name');
    
    // Здесь будет запрос к серверу
    console.log(`Пожертвование: ${name} - ${amount} руб.`);
    
    // Показать сообщение об успехе
    showNotification('Спасибо за ваше пожертвование! Вы помогаете спасать жизни животных.', 'success');
    
    // Сброс формы
    form.reset();
    document.querySelectorAll('.donation-amount').forEach(a => a.classList.remove('active'));
}

function processVolunteerApplication(form) {
    const formData = new FormData(form);
    
    // Здесь будет запрос к серверу
    console.log('Заявка волонтера отправлена');
    
    showNotification('Спасибо за вашу заявку! Мы свяжемся с вами в ближайшее время.', 'success');
    form.reset();
}

function processContactForm(form) {
    const formData = new FormData(form);
    
    // Здесь будет запрос к серверу
    console.log('Контактная форма отправлена');
    
    showNotification('Ваше сообщение отправлено! Мы ответим вам в течение 24 часов.', 'success');
    form.reset();
}

// Плавная прокрутка
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Анимация появления элементов при скролле
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);
    
    // Наблюдаем за элементами, которые нужно анимировать
    document.querySelectorAll('.story-item, .trust-item, .help-card').forEach(el => {
        observer.observe(el);
    });
}

// Таймер для срочных случаев
function initUrgentCasesTimer() {
    const timerElement = document.getElementById('urgent-timer');
    if (!timerElement) return;
    
    // Установим время на 24 часа вперед
    const targetTime = new Date();
    targetTime.setHours(targetTime.getHours() + 24);
    
    function updateTimer() {
        const now = new Date();
        const diff = targetTime - now;
        
        if (diff <= 0) {
            timerElement.innerHTML = 'Время истекло!';
            return;
        }
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        timerElement.innerHTML = `
            <span>${hours.toString().padStart(2, '0')}</span>:
            <span>${minutes.toString().padStart(2, '0')}</span>:
            <span>${seconds.toString().padStart(2, '0')}</span>
        `;
    }
    
    updateTimer();
    setInterval(updateTimer, 1000);
}

// Вспомогательные функции
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="bi bi-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    document.body.appendChild(notification);
    
    // Анимация появления
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Закрытие по клику
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    });
    
    // Автоматическое закрытие
    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Модальные окна
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';
    }
}

// Инициализация модальных окон
document.addEventListener('click', function(e) {
    if (e.target.hasAttribute('data-modal')) {
        e.preventDefault();
        openModal(e.target.getAttribute('data-modal'));
    }
    
    if (e.target.classList.contains('modal-close') || 
        e.target.classList.contains('modal-backdrop')) {
        const modal = e.target.closest('.modal');
        if (modal) {
            closeModal(modal.id);
        }
    }
});

// Закрытие по ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.show').forEach(modal => {
            closeModal(modal.id);
        });
    }
});