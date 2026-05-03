// scripts/modules/FormHandler.js
export class FormHandler {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.forms = new Map();
        this.isSubmitting = false;
    }

    init() {
        this.setupTestDriveForm();
        this.setupNewsletterForms();
        this.setupContactForms();

        this.eventBus.on('app:ready', () => {
            console.log('FormHandler initialized');
        });
    }

    setupTestDriveForm() {
        const form = document.getElementById('test-drive-form');
        if (!form) return;

        this.forms.set('test-drive', form);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleTestDriveSubmit(form);
        });

        this.setupFormValidation(form);
        this.setupPhoneMask(form);
    }

    setupFormValidation(form) {
        const inputs = form.querySelectorAll('input, select, textarea');

        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateField(input);
            });

            input.addEventListener('input', () => {
                this.clearFieldError(input);
                
                // Real-time validation for specific fields
                if (input.type === 'email') {
                    this.validateEmail(input);
                }
            });
        });
    }

    setupPhoneMask(form) {
        const phoneInput = form.querySelector('input[type="tel"]');
        if (!phoneInput) return;

        phoneInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.startsWith('7') || value.startsWith('8')) {
                value = value.substring(1);
            }
            
            if (value.length > 0) {
                value = '+7 ' + value;
            }
            
            if (value.length > 4) {
                value = value.substring(0, 4) + ' ' + value.substring(4);
            }
            if (value.length > 8) {
                value = value.substring(0, 8) + ' ' + value.substring(8);
            }
            if (value.length > 12) {
                value = value.substring(0, 12) + ' ' + value.substring(12);
            }
            if (value.length > 15) {
                value = value.substring(0, 15);
            }
            
            e.target.value = value;
        });
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        switch (field.type) {
            case 'text':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Это поле обязательно для заполнения';
                } else if (value.length < 2) {
                    isValid = false;
                    errorMessage = 'Имя должно содержать минимум 2 символа';
                }
                break;
                
            case 'tel':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Телефон обязателен для заполнения';
                } else if (!this.isValidPhone(value)) {
                    isValid = false;
                    errorMessage = 'Введите корректный номер телефона';
                }
                break;
                
            case 'email':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Email обязателен для заполнения';
                } else if (!this.isValidEmail(value)) {
                    isValid = false;
                    errorMessage = 'Введите корректный email адрес';
                }
                break;
                
            case 'select-one':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Пожалуйста, выберите дилерский центр';
                }
                break;
        }

        if (!isValid) {
            this.showFieldError(field, errorMessage);
        } else {
            this.clearFieldError(field);
        }

        return isValid;
    }

    validateEmail(field) {
        const value = field.value.trim();
        if (!value) return true;
        
        if (!this.isValidEmail(value)) {
            this.showFieldError(field, 'Введите корректный email адрес');
            return false;
        }
        
        this.clearFieldError(field);
        return true;
    }

    isValidPhone(phone) {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showFieldError(field, message) {
        this.clearFieldError(field);
        
        field.classList.add('error');
        
        const errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.textContent = message;
        errorElement.setAttribute('role', 'alert');
        
        field.parentNode.appendChild(errorElement);
    }

    clearFieldError(field) {
        field.classList.remove('error');
        const existingError = field.parentNode.querySelector('.field-error');
        if (existingError) {
            existingError.remove();
        }
    }

    async handleTestDriveSubmit(form) {
        if (this.isSubmitting) return;
        
        const inputs = form.querySelectorAll('input, select, textarea');
        let isFormValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isFormValid = false;
            }
        });

        if (!isFormValid) {
            this.showNotification('Пожалуйста, исправьте ошибки в форме', 'error');
            return;
        }

        this.isSubmitting = true;
        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.innerHTML;
        
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Отправка...</span>';
        submitButton.disabled = true;

        try {
            const formData = this.collectFormData(form);
            await this.submitFormData(formData);
            
            this.showNotification('Заявка успешно отправлена! Мы свяжемся с вами в течение 15 минут', 'success');
            form.reset();
            
            this.trackConversion('test_drive_request');
            
        } catch (error) {
            console.error('Form submission error:', error);
            this.showNotification('Ошибка при отправке формы. Пожалуйста, попробуйте еще раз.', 'error');
        } finally {
            submitButton.innerHTML = originalText;
            submitButton.disabled = false;
            this.isSubmitting = false;
        }
    }

    collectFormData(form) {
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        return data;
    }

    async submitFormData(formData) {
        // Simulate API call - replace with actual endpoint
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Simulate random success/failure for demo
                if (Math.random() > 0.1) { // 90% success rate
                    resolve({ success: true, message: 'Form submitted successfully' });
                } else {
                    reject(new Error('Network error'));
                }
            }, 2000);
        });
    }

    setupNewsletterForms() {
        const newsletterForms = document.querySelectorAll('form[data-newsletter]');
        
        newsletterForms.forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleNewsletterSubmit(form);
            });
        });
    }

    handleNewsletterSubmit(form) {
        const emailInput = form.querySelector('input[type="email"]');
        const email = emailInput.value.trim();
        
        if (!this.isValidEmail(email)) {
            this.showNotification('Пожалуйста, введите корректный email адрес', 'error');
            return;
        }

        this.showNotification('Спасибо за подписку на рассылку!', 'success');
        form.reset();
        this.trackConversion('newsletter_subscription');
    }

    setupContactForms() {
        const contactForms = document.querySelectorAll('form[data-contact]');
        
        contactForms.forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleContactSubmit(form);
            });
        });
    }

    handleContactSubmit(form) {
        // Similar to test drive form handling
        console.log('Contact form submitted', form);
        this.showNotification('Сообщение отправлено! Мы ответим вам в ближайшее время.', 'success');
        form.reset();
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        const backgroundColor = {
            success: '#00C851',
            error: '#ff4444',
            info: '#33b5e5',
            warning: '#ffbb33'
        }[type] || '#33b5e5';

        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${backgroundColor};
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            max-width: 400px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            font-family: 'Montserrat', sans-serif;
            font-weight: 500;
        `;
        notification.textContent = message;
        notification.setAttribute('role', 'alert');

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    trackConversion(type) {
        console.log(`Conversion tracked: ${type}`);
        
        // Google Analytics
        if (typeof gtag !== 'undefined') {
            gtag('event', 'conversion', {
                'event_category': 'form_submission',
                'event_label': type
            });
        }
        
        // Facebook Pixel
        if (typeof fbq !== 'undefined') {
            fbq('track', 'Lead');
        }
    }

    destroy() {
        this.forms.clear();
    }
}