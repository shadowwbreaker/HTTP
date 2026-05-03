// Дополнительные функции для форм

document.addEventListener('DOMContentLoaded', function() {
    // Калькулятор стоимости
    initCalculator();
    
    // Маска для телефона
    initPhoneMask();
    
    // Валидация форм
    initFormValidation();
});

// Калькулятор стоимости
function initCalculator() {
    const calculatorForm = document.querySelector('.calculator-form');
    
    if (!calculatorForm) return;
    
    calculatorForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Получение значений из формы
        const techniqueType = this.querySelector('select').value;
        const distance = parseInt(this.querySelector('input[type="number"]:nth-of-type(1)').value) || 0;
        const weight = parseInt(this.querySelector('input[type="number"]:nth-of-type(2)').value) || 0;
        const fromCity = this.querySelector('input[type="text"]:nth-of-type(1)').value || '';
        const toCity = this.querySelector('input[type="text"]:nth-of-type(2)').value || '';
        
        // Проверка заполненности полей
        if (!techniqueType || distance <= 0 || weight <= 0) {
            showCalculatorError('Заполните все обязательные поля');
            return;
        }
        
        // Расчет стоимости (упрощенный)
        const basePrices = {
            combine: 50000,
            tractor: 45000,
            'tractor-track': 50000,
            sprayer: 40000,
            seeder: 35000,
            loader: 30000,
            other: 40000
        };
        
        const basePrice = basePrices[techniqueType] || 40000;
        const distanceCost = distance * 55; // 55 руб/км
        const weightMultiplier = weight > 30 ? 1.3 : weight > 20 ? 1.2 : weight > 10 ? 1.1 : 1;
        
        // Учет негабаритности
        let oversizeMultiplier = 1;
        if (techniqueType === 'seeder' || techniqueType === 'tractor-track') {
            oversizeMultiplier = 1.2;
        }
        
        const totalCost = Math.round((basePrice + distanceCost) * weightMultiplier * oversizeMultiplier);
        
        // Форматирование числа
        const formattedCost = totalCost.toLocaleString('ru-RU');
        
        // Показ результата
        showCalculatorResult(formattedCost, techniqueType, distance, weight, fromCity, toCity);
    });
}

// Показать ошибку калькулятора
function showCalculatorError(message) {
    const calculatorForm = document.querySelector('.calculator-form');
    const existingResult = calculatorForm.nextElementSibling;
    
    if (existingResult && existingResult.classList.contains('calculator-result')) {
        existingResult.remove();
    }
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'calculator-result';
    errorDiv.innerHTML = `
        <div style="
            background-color: #fff0f0;
            border: 1px solid #ffcccc;
            border-radius: 8px;
            padding: 20px;
            margin-top: 20px;
            text-align: center;
        ">
            <p style="color: #d32f2f; margin: 0;">${message}</p>
        </div>
    `;
    
    calculatorForm.parentNode.insertBefore(errorDiv, calculatorForm.nextSibling);
    
    // Автоматическое удаление через 5 секунд
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// Показать результат калькулятора
function showCalculatorResult(cost, technique, distance, weight, fromCity, toCity) {
    const calculatorForm = document.querySelector('.calculator-form');
    const existingResult = calculatorForm.nextElementSibling;
    
    if (existingResult && existingResult.classList.contains('calculator-result')) {
        existingResult.remove();
    }
    
    const techniqueNames = {
        combine: 'Комбайн зерноуборочный',
        tractor: 'Трактор колёсный',
        'tractor-track': 'Трактор гусеничный',
        sprayer: 'Опрыскиватель',
        seeder: 'Сеялка',
        loader: 'Погрузчик',
        other: 'Другая техника'
    };
    
    const resultDiv = document.createElement('div');
    resultDiv.className = 'calculator-result';
    resultDiv.innerHTML = `
        <div style="
            background-color: #f8f9fa;
            border-radius: 12px;
            padding: 24px;
            margin-top: 24px;
        ">
            <h4 style="color: #333; margin-bottom: 16px; font-size: 1.25rem;">Ориентировочная стоимость перевозки</h4>
            
            <div style="margin-bottom: 20px;">
                <div style="font-size: 2.5rem; font-weight: 700; color: #8a6a7b; margin-bottom: 8px;">
                    ${cost} ₽
                </div>
                <p style="color: #666; margin-bottom: 0;">*Точную стоимость уточнит менеджер после осмотра техники</p>
            </div>
            
            <div style="
                background-color: white;
                border-radius: 8px;
                padding: 16px;
                margin-bottom: 20px;
            ">
                <h5 style="color: #333; margin-bottom: 12px; font-size: 1rem;">Детали расчёта:</h5>
                <div style="display: grid; gap: 10px;">
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: #666;">Техника:</span>
                        <span style="font-weight: 500; text-align: right;">${techniqueNames[technique] || 'Не указана'}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: #666;">Расстояние:</span>
                        <span style="font-weight: 500;">${distance} км</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: #666;">Вес:</span>
                        <span style="font-weight: 500;">${weight} т</span>
                    </div>
                    ${fromCity || toCity ? `
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: #666;">Маршрут:</span>
                        <span style="font-weight: 500; text-align: right;">${fromCity ? fromCity + ' → ' : ''}${toCity || ''}</span>
                    </div>
                    ` : ''}
                </div>
            </div>
            
            <p style="color: #666; font-size: 0.9rem; margin-bottom: 20px; text-align: center;">
                Для получения точного расчёта и оформления заявки заполните контактную форму
            </p>
            
            <button id="toContactForm" style="
                width: 100%;
                background-color: #8a6a7b;
                color: white;
                border: none;
                border-radius: 8px;
                padding: 14px;
                font-size: 1rem;
                font-weight: 500;
                cursor: pointer;
                transition: background-color 0.3s;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
            " onmouseover="this.style.backgroundColor='#6d4f5e'" 
            onmouseout="this.style.backgroundColor='#8a6a7b'">
                <i class="fas fa-arrow-right"></i>
                Перейти к оформлению заявки
            </button>
        </div>
    `;
    
    calculatorForm.parentNode.insertBefore(resultDiv, calculatorForm.nextSibling);
    
    // Обработчик для кнопки перехода к форме
    document.getElementById('toContactForm')?.addEventListener('click', () => {
        document.querySelector('#contact').scrollIntoView({ behavior: 'smooth' });
    });
}

// Маска для телефона
function initPhoneMask() {
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    
    phoneInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = this.value.replace(/\D/g, '');
            
            if (value.length > 0) {
                if (value[0] === '7' || value[0] === '8') {
                    value = value.substring(1);
                }
                
                let formattedValue = '+7';
                
                if (value.length > 0) {
                    formattedValue += ' (' + value.substring(0, 3);
                }
                if (value.length >= 4) {
                    formattedValue += ') ' + value.substring(3, 6);
                }
                if (value.length >= 7) {
                    formattedValue += '-' + value.substring(6, 8);
                }
                if (value.length >= 9) {
                    formattedValue += '-' + value.substring(8, 10);
                }
                
                this.value = formattedValue;
            }
        });
        
        // При потере фокуса проверяем минимальную длину
        input.addEventListener('blur', function() {
            const digits = this.value.replace(/\D/g, '');
            if (digits.length < 11 && digits.length > 0) {
                this.classList.add('error');
            } else {
                this.classList.remove('error');
            }
        });
    });
}

// Валидация форм
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            input.addEventListener('focus', function() {
                this.classList.remove('error');
            });
            
            // Валидация при вводе
            input.addEventListener('input', function() {
                validateField(this);
            });
            
            // Валидация при потере фокуса
            input.addEventListener('blur', function() {
                validateField(this);
            });
        });
    });
}

// Валидация отдельного поля
function validateField(field) {
    field.classList.remove('error');
    
    if (field.hasAttribute('required') && !field.value.trim()) {
        field.classList.add('error');
        return false;
    }
    
    if (field.type === 'email' && field.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value)) {
            field.classList.add('error');
            return false;
        }
    }
    
    if (field.type === 'tel' && field.value.trim()) {
        const digits = field.value.replace(/\D/g, '');
        if (digits.length < 11) {
            field.classList.add('error');
            return false;
        }
    }
    
    return true;
}