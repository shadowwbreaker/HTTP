// scripts/modules/ColorConfigurator.js
export class ColorConfigurator {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.currentColor = 'black';
        this.currentView = 'front';
        this.configuration = {
            color: 'black',
            wheels: 'standard',
            brakes: 'black',
            interior: 'default',
            price: 225000
        };
        
        this.colorOptions = [];
        this.wheelOptions = [];
        this.brakeOptions = [];
        this.viewButtons = [];
        
        this.init();
    }

    init() {
        this.setupColorOptions();
        this.setupViewControls();
        this.setupWheelOptions();
        this.setupBrakeOptions();
        this.setupConfigurationSaving();
        this.updateColorPreview();
        this.updateConfigurationSummary();

        this.eventBus.on('app:ready', () => {
            console.log('ColorConfigurator initialized');
            this.loadConfiguration();
        });

        // Listen for other configuration changes
        this.eventBus.on('wheels:changed', (data) => {
            this.configuration.wheels = data.wheels;
            this.updateConfigurationSummary();
        });

        this.eventBus.on('brakes:changed', (data) => {
            this.configuration.brakes = data.brakes;
            this.updateConfigurationSummary();
        });
    }

    setupColorOptions() {
        this.colorOptions = document.querySelectorAll('.color-option');
        
        this.colorOptions.forEach(option => {
            // Add click handler
            option.addEventListener('click', () => {
                this.selectColorOption(option);
            });

            // Add keyboard support
            option.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.selectColorOption(option);
                }
            });

            // Add hover effects
            option.addEventListener('mouseenter', () => {
                if (!option.classList.contains('active')) {
                    option.style.transform = 'scale(1.05)';
                }
            });

            option.addEventListener('mouseleave', () => {
                if (!option.classList.contains('active')) {
                    option.style.transform = 'scale(1)';
                }
            });
        });

        console.log(`Found ${this.colorOptions.length} color options`);
    }

    selectColorOption(option) {
        // Remove active class from all options
        this.colorOptions.forEach(opt => {
            opt.classList.remove('active');
            opt.style.transform = 'scale(1)';
        });
        
        // Add active class to clicked option
        option.classList.add('active');
        option.style.transform = 'scale(1.1)';
        
        // Update current color
        this.currentColor = option.getAttribute('data-color');
        this.configuration.color = this.currentColor;
        
        // Update preview
        this.updateColorPreview();
        
        // Update info panel
        this.updateColorInfo(
            option.getAttribute('data-name'),
            option.getAttribute('data-price')
        );

        // Emit event
        this.eventBus.emit('color:changed', { 
            color: this.currentColor,
            configuration: this.configuration 
        });

        // Save configuration
        this.saveConfiguration();
    }

    setupViewControls() {
        this.viewButtons = document.querySelectorAll('.preview-controls button');
        
        this.viewButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.selectView(button);
            });

            // Add keyboard support
            button.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.selectView(button);
                }
            });
        });

        console.log(`Found ${this.viewButtons.length} view controls`);
    }

    selectView(button) {
        // Remove active class from all buttons
        this.viewButtons.forEach(btn => btn.classList.remove('active'));
        
        // Add active class to clicked button
        button.classList.add('active');
        
        // Update current view
        this.currentView = button.getAttribute('data-view');
        
        // Update preview
        this.updateColorPreview();

        // Emit event
        this.eventBus.emit('view:changed', { view: this.currentView });
    }

    setupWheelOptions() {
        this.wheelOptions = document.querySelectorAll('.wheel-option');
        
        if (this.wheelOptions.length > 0) {
            this.wheelOptions.forEach(option => {
                option.addEventListener('click', () => {
                    this.selectWheelOption(option);
                });

                // Add keyboard support
                option.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.selectWheelOption(option);
                    }
                });
            });
            console.log(`Found ${this.wheelOptions.length} wheel options`);
        } else {
            console.log('No wheel options found');
        }
    }

    selectWheelOption(option) {
        this.wheelOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        
        const wheelType = option.getAttribute('data-wheel');
        this.configuration.wheels = wheelType;

        // Emit event
        this.eventBus.emit('wheels:changed', { 
            wheels: wheelType,
            configuration: this.configuration 
        });

        // Save configuration
        this.saveConfiguration();
    }

    setupBrakeOptions() {
        this.brakeOptions = document.querySelectorAll('.brake-option');
        
        if (this.brakeOptions.length > 0) {
            this.brakeOptions.forEach(option => {
                option.addEventListener('click', () => {
                    this.selectBrakeOption(option);
                });

                // Add keyboard support
                option.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.selectBrakeOption(option);
                    }
                });
            });
            console.log(`Found ${this.brakeOptions.length} brake options`);
        } else {
            console.log('No brake options found');
        }
    }

    selectBrakeOption(option) {
        this.brakeOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        
        const brakeColor = option.getAttribute('data-brake');
        this.configuration.brakes = brakeColor;

        // Emit event
        this.eventBus.emit('brakes:changed', { 
            brakes: brakeColor,
            configuration: this.configuration 
        });

        // Save configuration
        this.saveConfiguration();
    }

    setupConfigurationSaving() {
        // Add save configuration button if it doesn't exist
        const saveButton = document.createElement('button');
        saveButton.className = 'btn-main';
        saveButton.innerHTML = '<i class="fas fa-save"></i><span>Сохранить конфигурацию</span>';
        saveButton.style.marginTop = '20px';
        saveButton.addEventListener('click', () => {
            this.saveConfiguration();
            this.showNotification('Конфигурация сохранена!', 'success');
        });

        const infoPanel = document.querySelector('.color-info-panel');
        if (infoPanel) {
            infoPanel.appendChild(saveButton);
        }

        // Add load configuration button
        const loadButton = document.createElement('button');
        loadButton.className = 'btn-secondary';
        loadButton.innerHTML = '<i class="fas fa-folder-open"></i><span>Загрузить конфигурацию</span>';
        loadButton.style.marginTop = '10px';
        loadButton.addEventListener('click', () => {
            this.loadConfiguration();
            this.showNotification('Конфигурация загружена!', 'success');
        });

        if (infoPanel) {
            infoPanel.appendChild(loadButton);
        }
    }

    updateColorPreview() {
        const previewImage = document.querySelector('.color-preview-img');
        if (!previewImage) {
            console.warn('Color preview image not found');
            return;
        }

        const colorHex = this.getColorHex(this.currentColor);
        const darkerColor = this.darkenColor(colorHex, 20);
        
        // Create gradient background
        previewImage.style.background = `
            linear-gradient(135deg, ${colorHex} 0%, ${darkerColor} 50%, ${this.darkenColor(colorHex, 40)} 100%),
            radial-gradient(circle at 30% 30%, rgba(255,255,255,0.1) 0%, transparent 50%),
            radial-gradient(circle at 70% 70%, rgba(0,0,0,0.1) 0%, transparent 50%)
        `;
        
        // Add metallic effect
        previewImage.style.backgroundBlendMode = 'overlay, screen, multiply';
        
        // Add view-specific styling
        previewImage.style.transform = this.getViewTransform(this.currentView);
        
        // Add smooth transition
        previewImage.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
        
        // Add subtle shadow
        previewImage.style.boxShadow = `
            0 20px 40px rgba(0, 0, 0, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.2),
            inset 0 -1px 0 rgba(0, 0, 0, 0.3)
        `;

        console.log(`Updated color preview to: ${this.currentColor} (${colorHex})`);
    }

    getColorHex(colorName) {
        const colorMap = {
            'black': '#1a1a1a',
            'white': '#ffffff',
            'silver': '#c0c0c0',
            'gt-silver': '#a0a0a0',
            'met-black': '#2a2a2a',
            'night-blue': '#1a237e',
            'racing-yellow': '#ffcc00',
            'guards-red': '#c00a0a',
            'miami-blue': '#00a6d6',
            'lava-orange': '#ff7700',
            'python-green': '#2e8b57',
            'ultraviolet': '#6a0dad'
        };
        
        return colorMap[colorName] || '#1a1a1a';
    }

    darkenColor(color, percent) {
        // Handle both hex and rgb colors
        let r, g, b;
        
        if (color.startsWith('#')) {
            const num = parseInt(color.replace("#", ""), 16);
            r = (num >> 16) & 255;
            g = (num >> 8) & 255;
            b = num & 255;
        } else if (color.startsWith('rgb')) {
            const matches = color.match(/(\d+),\s*(\d+),\s*(\d+)/);
            if (matches) {
                r = parseInt(matches[1]);
                g = parseInt(matches[2]);
                b = parseInt(matches[3]);
            } else {
                return color;
            }
        } else {
            return color;
        }
        
        const amt = Math.round(2.55 * percent);
        r = Math.max(0, r - amt);
        g = Math.max(0, g - amt);
        b = Math.max(0, b - amt);
        
        return `rgb(${r}, ${g}, ${b})`;
    }

    getViewTransform(view) {
        const transforms = {
            'front': 'perspective(1200px) rotateY(0deg) rotateX(5deg) scale(0.85)',
            'side': 'perspective(1200px) rotateY(-30deg) rotateX(5deg) scale(0.85)',
            'rear': 'perspective(1200px) rotateY(180deg) rotateX(5deg) scale(0.85)'
        };
        return transforms[view] || transforms.front;
    }

    updateColorInfo(colorName, price) {
        const nameElement = document.querySelector('.color-current-name');
        const priceElement = document.querySelector('.color-price-tag');
        const descriptionElement = document.querySelector('.color-description');
        
        if (nameElement) {
            nameElement.textContent = colorName;
            nameElement.style.background = 'var(--gradient-primary)';
            nameElement.style.webkitBackgroundClip = 'text';
            nameElement.style.webkitTextFillColor = 'transparent';
            nameElement.style.backgroundClip = 'text';
        }
        
        if (priceElement) {
            const priceValue = parseInt(price || '0');
            if (priceValue === 0) {
                priceElement.textContent = 'Включено в базовую цену';
                priceElement.style.color = 'var(--accent-green)';
            } else {
                priceElement.textContent = `+ $${priceValue.toLocaleString()}`;
                priceElement.style.color = 'var(--accent-red)';
            }
        }
        
        if (descriptionElement) {
            descriptionElement.textContent = this.getColorDescription(colorName);
            descriptionElement.style.opacity = '0';
            setTimeout(() => {
                descriptionElement.style.opacity = '1';
                descriptionElement.style.transition = 'opacity 0.3s ease';
            }, 10);
        }

        // Update configuration summary
        this.updateConfigurationSummary();

        console.log(`Updated color info for: ${colorName}`);
    }

    getColorDescription(colorName) {
        const descriptions = {
            'black': 'Классический черный цвет подчеркивает агрессивные линии Porsche 911 GT3 RS и создает впечатляющий визуальный эффект. Идеально сочетается с любым интерьером. Матовая поверхность требует специального ухода.',
            'white': 'Чистый белый цвет выделяет аэродинамические элементы и придает автомобилю современный спортивный вид. Отлично смотрится при любом освещении. Легко поддерживать в чистоте.',
            'silver': 'Элегантный серебристый цвет подчеркивает премиальность автомобиля. Идеально сочетается с хромированными элементами и карбоновыми деталями.',
            'gt-silver': 'Эксклюзивное GT серебро с металлическим эффектом. Создает динамичный образ и подчеркивает гоночный характер автомобиля.',
            'met-black': 'Глубокий черный металлик с эффектом глубины. Под разными углами освещения раскрывает новые оттенки и подчеркивает кузовные линии.',
            'night-blue': 'Темно-синий цвет с металлическим отливом, напоминающий ночное небо. Создает элегантный и сдержанный образ.',
            'racing-yellow': 'Легендарный гоночный желтый цвет — дань наследию Porsche в motorsport. Привлекает внимание и подчеркивает спортивный характер автомобиля.',
            'guards-red': 'Яркий красный цвет символизирует страсть к скорости и производительности. Идеальный выбор для тех, кто хочет выделяться на дороге.',
            'miami-blue': 'Современный ярко-синий цвет, вдохновленный океанскими просторами Майами. Создает свежий и динамичный образ.',
            'lava-orange': 'Насыщенный оранжевый цвет, напоминающий раскаленную лаву. Выразительный выбор для смелых владельцев.',
            'python-green': 'Эксклюзивный зеленый цвет для истинных ценителей. Подчеркивает эксклюзивность и индивидуальность.',
            'ultraviolet': 'Ультрафиолетовый цвет с металлическим эффектом. Современный и технологичный выбор для тех, кто идет в ногу со временем.'
        };
        
        return descriptions[colorName] || 'Эксклюзивный цвет, подчеркивающий уникальный характер Porsche 911 GT3 RS. Идеально сочетается с премиальными материалами отделки и подчеркивает аэродинамические формы кузова.';
    }

    updateConfigurationSummary() {
        const summaryElement = document.querySelector('.configurator-summary');
        if (!summaryElement) {
            // Create summary element if it doesn't exist
            this.createConfigurationSummary();
            return;
        }

        const totalPrice = this.calculateTotalPrice();
        const colorPrice = this.getCurrentColorPrice();
        
        summaryElement.innerHTML = `
            <div class="summary-header">
                <h4><i class="fas fa-cog"></i> Ваша конфигурация</h4>
            </div>
            <div class="summary-items">
                <div class="summary-item">
                    <span class="summary-label">Цвет кузова:</span>
                    <span class="summary-value">${this.getColorName(this.configuration.color)}</span>
                    <span class="summary-price">${colorPrice === 0 ? 'Включено' : `+ $${colorPrice.toLocaleString()}`}</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Диски:</span>
                    <span class="summary-value">${this.getWheelName(this.configuration.wheels)}</span>
                    <span class="summary-price">Включено</span>
                </div>
                <div class="summary-item">
                    <span class="summary-label">Тормоза:</span>
                    <span class="summary-value">${this.getBrakeName(this.configuration.brakes)}</span>
                    <span class="summary-price">Включено</span>
                </div>
                <div class="summary-divider"></div>
                <div class="summary-item summary-total">
                    <span class="summary-label">Общая стоимость:</span>
                    <span class="summary-value">$${totalPrice.toLocaleString()}</span>
                </div>
            </div>
        `;

        // Add CSS for summary
        this.addSummaryStyles();
    }

    createConfigurationSummary() {
        const infoPanel = document.querySelector('.color-info-panel');
        if (!infoPanel) return;

        const summaryElement = document.createElement('div');
        summaryElement.className = 'configurator-summary';
        infoPanel.appendChild(summaryElement);
        
        this.updateConfigurationSummary();
    }

    addSummaryStyles() {
        if (document.getElementById('configurator-summary-styles')) return;

        const styles = `
            .configurator-summary {
                background: rgba(26, 26, 26, 0.8);
                border: 1px solid rgba(212, 0, 0, 0.3);
                border-radius: 12px;
                padding: 20px;
                margin-top: 25px;
                backdrop-filter: blur(10px);
            }
            .summary-header {
                margin-bottom: 15px;
                padding-bottom: 10px;
                border-bottom: 1px solid rgba(255,255,255,0.1);
            }
            .summary-header h4 {
                color: var(--accent-red);
                margin: 0;
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.1rem;
            }
            .summary-items {
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            .summary-item {
                display: grid;
                grid-template-columns: 1fr auto auto;
                gap: 10px;
                align-items: center;
                padding: 8px 0;
            }
            .summary-item:not(:last-child) {
                border-bottom: 1px solid rgba(255,255,255,0.05);
            }
            .summary-label {
                color: var(--text-secondary);
                font-size: 0.9rem;
            }
            .summary-value {
                color: var(--text-primary);
                font-weight: 600;
                text-align: right;
            }
            .summary-price {
                color: var(--accent-green);
                font-size: 0.85rem;
                text-align: right;
                min-width: 80px;
            }
            .summary-divider {
                height: 1px;
                background: rgba(212, 0, 0, 0.3);
                margin: 10px 0;
            }
            .summary-total {
                background: rgba(212, 0, 0, 0.1);
                margin: 0 -20px -20px;
                padding: 15px 20px;
                border-radius: 0 0 12px 12px;
            }
            .summary-total .summary-label {
                color: var(--text-primary);
                font-weight: 700;
                font-size: 1rem;
            }
            .summary-total .summary-value {
                color: var(--accent-red);
                font-weight: 800;
                font-size: 1.2rem;
            }
        `;

        const styleElement = document.createElement('style');
        styleElement.id = 'configurator-summary-styles';
        styleElement.textContent = styles;
        document.head.appendChild(styleElement);
    }

    getColorName(colorKey) {
        const colorNames = {
            'black': 'Черный',
            'white': 'Белый',
            'silver': 'Серебристый',
            'gt-silver': 'GT Серебро',
            'met-black': 'Металлик Черный',
            'night-blue': 'Ночной Синий',
            'racing-yellow': 'Рейсинг Желтый',
            'guards-red': 'Гвардейский Красный',
            'miami-blue': 'Майами Синий',
            'lava-orange': 'Лава Оранж',
            'python-green': 'Питон Зеленый',
            'ultraviolet': 'Ультрафиолет'
        };
        
        return colorNames[colorKey] || colorKey;
    }

    getWheelName(wheelKey) {
        const wheelNames = {
            'standard': 'Стандартные диски',
            'sport': 'Спортивные диски',
            'carbon': 'Карбоновые диски'
        };
        
        return wheelNames[wheelKey] || wheelKey;
    }

    getBrakeName(brakeKey) {
        const brakeNames = {
            'black': 'Черные суппорты',
            'red': 'Красные суппорты',
            'yellow': 'Желтые суппорты'
        };
        
        return brakeNames[brakeKey] || brakeKey;
    }

    getCurrentColorPrice() {
        const activeColorOption = document.querySelector('.color-option.active');
        if (activeColorOption) {
            return parseInt(activeColorOption.getAttribute('data-price') || '0');
        }
        return 0;
    }

    calculateTotalPrice() {
        let basePrice = this.configuration.price || 225000;
        let additionalCost = 0;

        // Calculate color cost
        additionalCost += this.getCurrentColorPrice();

        // Add other option costs here...
        // For now, we only have color pricing

        return basePrice + additionalCost;
    }

    saveConfiguration() {
        const config = {
            ...this.configuration,
            timestamp: new Date().toISOString(),
            totalPrice: this.calculateTotalPrice(),
            colorName: this.getColorName(this.configuration.color)
        };
        
        // Save to localStorage
        try {
            localStorage.setItem('porsche-gt3rs-configuration', JSON.stringify(config));
            console.log('Configuration saved:', config);
            
            // Emit event
            this.eventBus.emit('configuration:saved', { configuration: config });
            
            return config;
        } catch (error) {
            console.error('Failed to save configuration:', error);
            this.showNotification('Ошибка сохранения конфигурации', 'error');
            return null;
        }
    }

    loadConfiguration() {
        try {
            const savedConfig = localStorage.getItem('porsche-gt3rs-configuration');
            if (savedConfig) {
                const config = JSON.parse(savedConfig);
                this.configuration = { ...this.configuration, ...config };
                this.applyConfiguration(config);
                console.log('Configuration loaded:', config);
                return config;
            } else {
                console.log('No saved configuration found');
                return null;
            }
        } catch (error) {
            console.error('Failed to load configuration:', error);
            this.showNotification('Ошибка загрузки конфигурации', 'error');
            return null;
        }
    }

    applyConfiguration(config) {
        // Apply color configuration
        if (config.color) {
            const colorOption = document.querySelector(`.color-option[data-color="${config.color}"]`);
            if (colorOption) {
                this.selectColorOption(colorOption);
            }
        }
        
        // Apply wheel configuration
        if (config.wheels) {
            const wheelOption = document.querySelector(`.wheel-option[data-wheel="${config.wheels}"]`);
            if (wheelOption) {
                this.selectWheelOption(wheelOption);
            }
        }
        
        // Apply brake configuration
        if (config.brakes) {
            const brakeOption = document.querySelector(`.brake-option[data-brake="${config.brakes}"]`);
            if (brakeOption) {
                this.selectBrakeOption(brakeOption);
            }
        }

        console.log('Configuration applied:', config);
    }

    exportConfiguration() {
        const config = this.saveConfiguration();
        if (!config) return null;

        // Create downloadable JSON file
        const dataStr = JSON.stringify(config, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        return URL.createObjectURL(dataBlob);
    }

    importConfiguration(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const config = JSON.parse(e.target.result);
                this.applyConfiguration(config);
                this.showNotification('Конфигурация импортирована!', 'success');
            } catch (error) {
                console.error('Failed to import configuration:', error);
                this.showNotification('Ошибка импорта конфигурации', 'error');
            }
        };
        
        reader.readAsText(file);
    }

    showNotification(message, type = 'info') {
        // Use FormHandler's notification system if available
        if (this.eventBus) {
            this.eventBus.emit('notification:show', { message, type });
        } else {
            // Fallback notification
            const notification = document.createElement('div');
            const backgroundColor = {
                success: '#00C851',
                error: '#ff4444',
                info: '#33b5e5'
            }[type] || '#33b5e5';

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

            document.body.appendChild(notification);

            setTimeout(() => {
                notification.style.animation = 'slideInRight 0.3s ease reverse';
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 3000);
        }
    }

    resetConfiguration() {
        this.configuration = {
            color: 'black',
            wheels: 'standard',
            brakes: 'black',
            interior: 'default',
            price: 225000
        };
        
        // Reset UI to default options
        const defaultColor = document.querySelector('.color-option[data-color="black"]');
        if (defaultColor) this.selectColorOption(defaultColor);
        
        const defaultWheel = document.querySelector('.wheel-option[data-wheel="standard"]');
        if (defaultWheel) this.selectWheelOption(defaultWheel);
        
        const defaultBrake = document.querySelector('.brake-option[data-brake="black"]');
        if (defaultBrake) this.selectBrakeOption(defaultBrake);

        this.showNotification('Конфигурация сброшена к стандартной', 'info');
    }

    destroy() {
        // Cleanup event listeners
        this.colorOptions.forEach(option => {
            option.replaceWith(option.cloneNode(true));
        });
        
        this.wheelOptions.forEach(option => {
            option.replaceWith(option.cloneNode(true));
        });
        
        this.brakeOptions.forEach(option => {
            option.replaceWith(option.cloneNode(true));
        });
        
        this.viewButtons.forEach(button => {
            button.replaceWith(button.cloneNode(true));
        });

        console.log('ColorConfigurator destroyed');
    }
}