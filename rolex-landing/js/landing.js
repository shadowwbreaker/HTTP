// Специфические функции для лендинга
document.addEventListener('DOMContentLoaded', function() {
    // Дополнительная инициализация для лендинга
    console.log('Лендинг инициализирован');
    
    // Параллакс эффект для герой-секции
    const hero = document.querySelector('.hero');
    if (hero) {
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const parallax = document.querySelector('.custom-hero-image');
            if (parallax) {
                parallax.style.transform = `translateY(${scrolled * 0.5}px)`;
            }
        });
    }
    
    // Инициализация формы с новым дизайном
    const initForm = function() {
        const form = document.querySelector('.form');
        const inputs = document.querySelectorAll('.input-field');
        
        if (form) {
            // Добавляем обработчики для полей ввода
            inputs.forEach(input => {
                input.addEventListener('focus', function() {
                    this.parentElement.style.boxShadow = 'inset 2px 5px 10px rgb(0, 0, 0)';
                });
                
                input.addEventListener('blur', function() {
                    this.parentElement.style.boxShadow = 'inset 2px 5px 10px rgb(5, 5, 5)';
                });
            });
        }
    };
    
    initForm();
});