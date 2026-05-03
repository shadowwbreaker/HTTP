// Функционал для страницы каталога
document.addEventListener('DOMContentLoaded', function() {
    // Фильтрация товаров
    const filterProducts = function() {
        const collectionFilter = document.querySelector('input[name="collection"]:checked').value;
        const materialFilters = Array.from(document.querySelectorAll('input[name="material"]:checked'))
            .map(checkbox => checkbox.value);
        const priceRange = document.getElementById('priceRange').value;
        
        const products = document.querySelectorAll('.product-card');
        let visibleCount = 0;
        
        products.forEach(product => {
            const productCollection = product.getAttribute('data-collection');
            const productMaterial = product.getAttribute('data-material');
            const productPrice = parseInt(product.getAttribute('data-price'));
            
            let showProduct = true;
            
            // Фильтр по коллекции
            if (collectionFilter !== 'all' && productCollection !== collectionFilter) {
                showProduct = false;
            }
            
            // Фильтр по материалу
            if (materialFilters.length > 0 && !materialFilters.includes(productMaterial)) {
                showProduct = false;
            }
            
            // Фильтр по цене
            if (productPrice > priceRange) {
                showProduct = false;
            }
            
            if (showProduct) {
                product.style.display = 'block';
                visibleCount++;
            } else {
                product.style.display = 'none';
            }
        });
        
        // Обновление счетчика товаров
        document.querySelector('.products-count strong').textContent = visibleCount;
    };
    
    // Инициализация фильтров
    const initFilters = function() {
        const collectionRadios = document.querySelectorAll('input[name="collection"]');
        const materialCheckboxes = document.querySelectorAll('input[name="material"]');
        const priceRange = document.getElementById('priceRange');
        const resetButton = document.querySelector('.filter-reset');
        
        // Обработчики для радиокнопок коллекций
        collectionRadios.forEach(radio => {
            radio.addEventListener('change', filterProducts);
        });
        
        // Обработчики для чекбоксов материалов
        materialCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', filterProducts);
        });
        
        // Обработчик для диапазона цен
        priceRange.addEventListener('input', function() {
            document.getElementById('priceValue').textContent = 
                this.value.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' руб.';
            filterProducts();
        });
        
        // Кнопка сброса фильтров
        resetButton.addEventListener('click', function() {
            // Сброс радиокнопок
            document.querySelector('input[name="collection"][value="all"]').checked = true;
            
            // Сброс чекбоксов
            materialCheckboxes.forEach(checkbox => {
                checkbox.checked = false;
            });
            
            // Сброс диапазона цен
            priceRange.value = 1500000;
            document.getElementById('priceValue').textContent = '1 500 000 руб.';
            
            // Применение сброса
            filterProducts();
        });
    };
    
    // Сортировка товаров
    const initSorting = function() {
        const sortSelect = document.getElementById('sortSelect');
        
        sortSelect.addEventListener('change', function() {
            const sortValue = this.value;
            const productsContainer = document.querySelector('.products-list');
            const products = Array.from(document.querySelectorAll('.product-card'));
            
            products.sort((a, b) => {
                const priceA = parseInt(a.getAttribute('data-price'));
                const priceB = parseInt(b.getAttribute('data-price'));
                
                switch(sortValue) {
                    case 'price-low':
                        return priceA - priceB;
                    case 'price-high':
                        return priceB - priceA;
                    case 'new':
                        // Для примера - новые товары имеют больший data-price
                        return priceB - priceA;
                    default:
                        return 0; // По популярности - оставляем как есть
                }
            });
            
            // Очистка и перезапись контейнера
            productsContainer.innerHTML = '';
            products.forEach(product => {
                productsContainer.appendChild(product);
            });
        });
    };
    
    // Добавление в корзину
    const initAddToCart = function() {
        const addToCartButtons = document.querySelectorAll('.add-to-cart');
        
        addToCartButtons.forEach(button => {
            button.addEventListener('click', function() {
                const productCard = this.closest('.product-card');
                const productName = productCard.querySelector('h3').textContent;
                const productPrice = productCard.querySelector('.product-price').textContent;
                
                // Здесь должна быть логика добавления в корзину
                alert(`Товар "${productName}" добавлен в корзину!`);
                
                // Анимация кнопки
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = 'scale(1)';
                }, 150);
            });
        });
    };
    
    // Поиск товаров
    const initSearch = function() {
        const searchInput = document.getElementById('search-input');
        
        if (searchInput) {
            searchInput.addEventListener('input', function() {
                const searchTerm = this.value.toLowerCase();
                const products = document.querySelectorAll('.product-card');
                
                products.forEach(product => {
                    const productName = product.querySelector('h3').textContent.toLowerCase();
                    const productDescription = product.querySelector('p').textContent.toLowerCase();
                    
                    if (productName.includes(searchTerm) || productDescription.includes(searchTerm)) {
                        product.style.display = 'block';
                    } else {
                        product.style.display = 'none';
                    }
                });
            });
        }
    };
    
    // Инициализация всего функционала каталога
    initFilters();
    initSorting();
    initAddToCart();
    initSearch();
    
    console.log('Каталог инициализирован');
});