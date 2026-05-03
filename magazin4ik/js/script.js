// Данные товаров
const productsData = [
    {
        id: 1,
        name: "Материнская плата ASUS ROG Strix B650-F Gaming Wi-Fi",
        price: 24999,
        category: "motherboard",
        image: "images/products/asus.jpg",
        description: "Профессиональная платформа для рабочих станций с поддержкой PCIe 5.0 и Wi-Fi 6E"
    },
    {
        id: 2,
        name: "Материнская плата MSI B650",
        price: 18999,
        category: "motherboard",
        image: "images/products/msi.jpg",
        description: "Надежное решение для корпоративных систем с расширенными возможностями охлаждения"
    },
    {
        id: 3,
        name: "Видеокарта NVIDIA GeForce RTX 4080",
        price: 99999,
        category: "gpu",
        image: "images/products/4080.jpg",
        description: "Мощный ускоритель для профессионального рендеринга и вычислений AI"
    },
    {
        id: 4,
        name: "Видеокарта NVIDIA GeForce RTX 5070",
        price: 79999,
        category: "gpu",
        image: "images/products/5070.jpg",
        description: "Новейшая архитектура для требовательных рабочих нагрузок и симуляций"
    },
    {
        id: 5,
        name: "Процессор AMD Ryzen 7 9800X3D",
        price: 45999,
        category: "cpu",
        image: "images/products/proc.jpg",
        description: "Высокопроизводительный процессор с технологией 3D V-Cache для сложных вычислений"
    },
    {
        id: 6,
        name: "Оперативная память DDR5 32GB",
        price: 12999,
        category: "ram",
        image: "images/products/ddr.jpg",
        description: "Серверная память с ECC поддержкой для обеспечения максимальной стабильности"
    }
];

// Основные функции
document.addEventListener('DOMContentLoaded', function() {
    initProducts();
    initFilter();
    initScrollAnimations();
    initCart();
    initScrollProgress();
    
    // Плавное появление контента
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
    
    // Проверка загрузки фона
    checkBackgroundImage();
    
    // Инициализация поиска
    initSearch();
});

// Проверка загрузки фоновых изображений
function checkBackgroundImage() {
    const backgrounds = ['main', 'delivery', 'products', 'about', 'history', 'testimonials'];
    
    backgrounds.forEach(bg => {
        const img = new Image();
        img.src = `images/${bg}.jpg`;
        
        img.onload = function() {
            console.log(`Фоновое изображение ${bg} успешно загружено`);
        };
        
        img.onerror = function() {
            console.log(`Фоновое изображение ${bg} не загружено`);
        };
    });
}

// Инициализация поиска
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.querySelector('.search-btn');
    
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
    
    function performSearch() {
        const query = searchInput.value.trim().toLowerCase();
        if (query) {
            // Здесь можно добавить логику поиска
            console.log('Поиск:', query);
            alert(`Выполняется поиск: ${query}`);
        }
    }
}

// Инициализация товаров
function initProducts() {
    const productsGrid = document.querySelector('.products-grid');
    
    // Очищаем сетку товаров
    productsGrid.innerHTML = '';
    
    // Добавляем товары в сетку
    productsData.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Создание карточки товара
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card scroll-animate';
    card.dataset.category = product.category;
    
    card.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}" onerror="this.parentElement.innerHTML='<div class=\"product-image-placeholder\"><i class=\"fas fa-desktop\"></i></div>'">
        </div>
        <div class="product-info">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-price">${formatPrice(product.price)} руб.</div>
            <div class="product-actions">
                <button class="btn-primary add-to-cart" data-id="${product.id}">В корзину</button>
                <button class="btn-outline quick-view" data-id="${product.id}">Подробнее</button>
            </div>
        </div>
    `;
    
    return card;
}

// Форматирование цены
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

// Инициализация фильтра товаров
function initFilter() {
    const radioInputs = document.querySelectorAll('.radio-filter input[type="radio"]');
    
    radioInputs.forEach(radio => {
        radio.addEventListener('change', function() {
            const filter = this.value;
            filterProducts(filter);
        });
    });
}

// Фильтрация товаров
function filterProducts(filter) {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
            card.style.display = 'flex';
            // Добавляем анимацию при появлении
            card.classList.add('animated');
        } else {
            card.style.display = 'none';
        }
    });
}

// Инициализация анимаций при скролле
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.scroll-animate, .timeline-item');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, {
        threshold: 0.1
    });
    
    animatedElements.forEach(el => {
        observer.observe(el);
    });
}

// Инициализация корзины
function initCart() {
    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    const cartCount = document.querySelector('.cart-count');
    
    // Загружаем корзину из localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    updateCartCount(cart);
    
    // Обработчики для кнопок "В корзину"
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = parseInt(this.dataset.id);
            addToCart(productId, cart);
            updateCartCount(cart);
            
            // Анимация добавления в корзину
            const originalText = this.textContent;
            this.textContent = 'Добавлено ✓';
            this.style.backgroundColor = '#000';
            
            setTimeout(() => {
                this.textContent = originalText;
                this.style.backgroundColor = '';
            }, 1500);
        });
    });
}

// Добавление товара в корзину
function addToCart(productId, cart) {
    const product = productsData.find(p => p.id === productId);
    
    if (product) {
        // Проверяем, есть ли товар уже в корзине
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }
        
        // Сохраняем корзину в localStorage
        localStorage.setItem('cart', JSON.stringify(cart));
    }
}

// Обновление счетчика корзины
function updateCartCount(cart) {
    const cartCount = document.querySelector('.cart-count');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Прогресс бар прокрутки
function initScrollProgress() {
    const progressBar = document.querySelector('.scroll-progress');
    
    window.addEventListener('scroll', () => {
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.scrollY / windowHeight) * 100;
        progressBar.style.width = scrolled + '%';
    });
}

// Плавная прокрутка к якорям
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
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

// Обработчики для кнопок в герое
document.querySelector('.hero-actions .btn-primary').addEventListener('click', function() {
    document.querySelector('#products').scrollIntoView({ behavior: 'smooth' });
});

document.querySelector('.hero-actions .btn-outline').addEventListener('click', function() {
    document.querySelector('#about').scrollIntoView({ behavior: 'smooth' });
});

// Обработчик для кнопки "Весь каталог"
document.querySelector('.products-actions .btn-outline').addEventListener('click', function() {
    alert('Переход к полному каталогу товаров');
});