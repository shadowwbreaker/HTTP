// custom.js - дополнительные скрипты для сайта АгроТранс

document.addEventListener('DOMContentLoaded', function() {
    // Анимация статистики
    const statNumbers = document.querySelectorAll('.agro-stat-number');
    
    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
    
    // Активация анимации при скролле
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const statNumber = entry.target;
                const target = parseInt(statNumber.getAttribute('data-count'));
                if (!statNumber.classList.contains('animated')) {
                    animateValue(statNumber, 0, target, 2000);
                    statNumber.classList.add('animated');
                }
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(statNumber => {
        observer.observe(statNumber);
    });
    
    // Обработка формы в стиле Uiverse
    const contactFormCustom = document.querySelector('.contact-form-custom');
    if (contactFormCustom) {
        const formFields = contactFormCustom.querySelectorAll('.form-field');
        const submitBtn = contactFormCustom.querySelector('.form-btn');
        
        // Добавляем обработчик события submit
        contactFormCustom.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Валидация обязательных полей
            const requiredFields = this.querySelectorAll('input[required]');
            let isValid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    field.parentElement.style.boxShadow = 'inset 2px 5px 10px rgb(220, 53, 69)';
                    isValid = false;
                    
                    // Сброс стиля при вводе
                    field.addEventListener('input', () => {
                        field.parentElement.style.boxShadow = 'inset 2px 5px 10px rgb(5, 5, 5)';
                    });
                } else {
                    field.parentElement.style.boxShadow = 'inset 2px 5px 10px rgb(5, 5, 5)';
                }
            });
            
            if (!isValid) {
                alert('Пожалуйста, заполните обязательные поля');
                return;
            }
            
            // Имитация отправки
            const originalText = submitBtn.innerHTML;
            
            submitBtn.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Отправка...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                alert('Заявка успешно отправлена! Мы свяжемся с вами в ближайшее время.');
                contactFormCustom.reset();
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }, 1500);
        });
        
        // Анимация при фокусе на полях формы
        formFields.forEach(field => {
            const input = field.querySelector('input, textarea, select');
            
            input.addEventListener('focus', function() {
                field.style.boxShadow = 'inset 2px 5px 10px rgba(138, 106, 123, 0.5)';
            });
            
            input.addEventListener('blur', function() {
                if (!this.value.trim()) {
                    field.style.boxShadow = 'inset 2px 5px 10px rgb(5, 5, 5)';
                }
            });
        });
    }
    
    // Добавление года в футер
    const currentYear = new Date().getFullYear();
    const footerText = document.querySelector('.text-nowrap');
    if (footerText) {
        footerText.innerHTML = footerText.innerHTML.replace('&copy;', `&copy; ${currentYear}`);
    }
    
    // Плавная прокрутка для якорных ссылок
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = document.querySelector('#navbar').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Плавная прокрутка для кнопок
    document.querySelectorAll('button[onclick*="scrollIntoView"]').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const targetElement = document.querySelector('#contact');
            if (targetElement) {
                const headerHeight = document.querySelector('#navbar').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Фиксация шапки при скролле
    window.addEventListener('scroll', function() {
        const header = document.querySelector('#header');
        if (window.scrollY > 50) {
            header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.boxShadow = 'none';
        }
    });
    
    // Анимация кейсов при наведении
    const caseCards = document.querySelectorAll('.case-card');
    caseCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            const image = this.querySelector('.case-image img');
            if (image) {
                image.style.transform = 'scale(1.08)';
            }
        });
        
        card.addEventListener('mouseleave', function() {
            const image = this.querySelector('.case-image img');
            if (image) {
                image.style.transform = 'scale(1)';
            }
        });
    });
});