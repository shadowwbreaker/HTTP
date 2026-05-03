// script.js
// Handles: product data, rendering catalog on index+catalog pages, filters, product page population, thumbnails
(function () {
  // ---------- DATA ----------
  const PRODUCTS = [
    {
      id: 1,
      model: 'Rolex Submariner 116610',
      short: 'Submariner',
      img: 'submariner-1.jpg',
      images: ['submariner-1.jpg','submariner-2.jpg','submariner-3.jpg'],
      year: 2020,
      condition: 'preowned',
      price: 1450000,
      currency: '₽',
      specs: ['Калибр: 3135','Корпус: Сталь 904L','Диаметр: 40 мм','Водозащита: 300 м','Стекло: Сапфировое'],
      desc: 'Full set. Обслуживание 2023. Сертификат и коробка. Идеальное состояние.'
    },
    {
      id: 2,
      model: 'Rolex Daytona 116500',
      short: 'Daytona',
      img: 'daytona-1.jpg',
      images: ['daytona-1.jpg','daytona-2.jpg','daytona-3.jpg'],
      year: 2019,
      condition: 'new',
      price: 3800000,
      currency: '₽',
      specs: ['Калибр: 4130','Корпус: Сталь','Диаметр: 40 мм','Хронограф','Стекло: Сапфировое'],
      desc: 'Новый в заводской упаковке. Полный комплект документов.'
    },
    {
      id: 3,
      model: 'Rolex GMT-Master II',
      short: 'GMT-Master',
      img: 'gmt-1.jpg',
      images: ['gmt-1.jpg','gmt-2.jpg','gmt-3.jpg'],
      year: 2018,
      condition: 'preowned',
      price: 2290000,
      currency: '₽',
      specs: ['Калибр: 3186','Корпус: Сталь','Диаметр: 40 мм','Вторичная часовая зона','Безель: Cerachrom'],
      desc: 'Коробка и документы в комплекте. Отличное состояние.'
    },
    {
      id: 4,
      model: 'Rolex Explorer II',
      short: 'Explorer',
      img: 'explorer-1.jpg',
      images: ['explorer-1.jpg','explorer-2.jpg','explorer-3.jpg'],
      year: 2021,
      condition: 'new',
      price: 1750000,
      currency: '₽',
      specs: ['Калибр: 3285','Корпус: Сталь','Диаметр: 42 мм','Запас хода: 70 часов'],
      desc: 'Популярная модель для путешественников. Новый, полный комплект.'
    },
    {
      id: 5,
      model: 'Rolex Datejust 36',
      short: 'Datejust',
      img: 'datejust-1.jpg',
      images: ['datejust-1.jpg','datejust-2.jpg','datejust-3.jpg'],
      year: 2022,
      condition: 'new',
      price: 1950000,
      currency: '₽',
      specs: ['Калибр: 3235','Корпус: Сталь/Золото','Диаметр: 36 мм','Циферблат: Бриллианты'],
      desc: 'Классическая модель с бриллиантами. Элегантный выбор.'
    },
    {
      id: 6,
      model: 'Rolex Yacht-Master',
      short: 'Yacht-Master',
      img: 'yacht-master-1.jpg',
      images: ['yacht-master-1.jpg','yacht-master-2.jpg','yacht-master-3.jpg'],
      year: 2020,
      condition: 'preowned',
      price: 2650000,
      currency: '₽',
      specs: ['Калибр: 3135','Корпус: Платина','Диаметр: 40 мм','Водозащита: 100 м'],
      desc: 'Эксклюзивная модель в отличном состоянии. Полный комплект.'
    }
  ];

  // ---------- UTIL ----------
  function $(sel, node = document) { return node.querySelector(sel); }
  function $all(sel, node = document) { return Array.from(node.querySelectorAll(sel)); }

  // ---------- MOBILE MENU ----------
  function initMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const nav = document.querySelector('.nav');
    
    if (mobileMenuBtn && nav) {
      mobileMenuBtn.addEventListener('click', function() {
        this.classList.toggle('active');
        nav.classList.toggle('active');
      });
      
      // Закрытие меню при клике на ссылку
      const navLinks = $all('.nav a');
      navLinks.forEach(link => {
        link.addEventListener('click', () => {
          mobileMenuBtn.classList.remove('active');
          nav.classList.remove('active');
        });
      });
    }
  }

  // ---------- RENDER CATALOG ----------
  function renderCatalog(targetId, products = PRODUCTS) {
    const container = document.getElementById(targetId);
    if (!container) return;
    container.innerHTML = '';
    products.forEach(p => {
      const a = document.createElement('a');
      a.className = 'product-card card';
      a.href = 'product.html?id=' + p.id;
      a.innerHTML = `
        <img src="images/models/${p.img}" alt="${p.model}" onerror="this.src='https://via.placeholder.com/400x400?text=Rolex'">
        <h3>${p.model}</h3>
        <p>${p.year} • ${p.condition === 'new' ? 'New' : 'Pre-owned'} • Full Set</p>
        <strong>${formatPrice(p.price)} ${p.currency}</strong>
      `;
      container.appendChild(a);
    });
    
    // Re-attach hover animations
    const productCards = $all('.product-card');
    productCards.forEach(card => {
      card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-10px)';
        card.style.transition = 'transform 0.3s ease';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0)';
      });
    });
  }

  // ---------- FILTERS ----------
  function populateFilterOptions() {
    const modelSelects = [$('select#filterModel'), $('select#catalogModel')].filter(Boolean);
    const yearSelects = [$('select#filterYear')].filter(Boolean);
    const models = Array.from(new Set(PRODUCTS.map(p => p.short)));
    const years = Array.from(new Set(PRODUCTS.map(p => p.year))).sort((a,b)=>b-a);

    modelSelects.forEach(select => {
      models.forEach(m => {
        const opt = document.createElement('option'); 
        opt.value = m; 
        opt.textContent = m; 
        select.appendChild(opt);
      });
    });
    yearSelects.forEach(select => {
      years.forEach(y => {
        const opt = document.createElement('option'); 
        opt.value = y; 
        opt.textContent = y; 
        select.appendChild(opt);
      });
    });
  }

  function applyFiltersTo(containerId, filters) {
    const container = document.getElementById(containerId);
    if (!container) return;
    let list = PRODUCTS.slice();

    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(p => 
        p.model.toLowerCase().includes(q) || 
        p.short.toLowerCase().includes(q)
      );
    }
    if (filters.model && filters.model !== 'all') list = list.filter(p => p.short === filters.model);
    if (filters.condition && filters.condition !== 'all') list = list.filter(p => p.condition === filters.condition);
    if (filters.year && filters.year !== 'all') list = list.filter(p => String(p.year) === String(filters.year));
    if (filters.sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
    if (filters.sort === 'price-desc') list.sort((a,b)=>b.price-a.price);

    renderCatalog(containerId, list);
  }

  // ---------- PRODUCT PAGE ----------
  function populateProductPage() {
    if (!location.pathname.includes('product.html')) return;
    const params = new URLSearchParams(location.search);
    const id = Number(params.get('id')) || PRODUCTS[0].id;
    const p = PRODUCTS.find(x=>x.id===id) || PRODUCTS[0];

    const titleEl = document.getElementById('prodTitle');
    const metaEl = document.getElementById('prodMeta');
    const priceEl = document.getElementById('prodPrice');
    const specsEl = document.getElementById('prodSpecs');

    if (titleEl) titleEl.textContent = p.model;
    if (metaEl) metaEl.textContent = `${p.year} • ${p.condition === 'new' ? 'New' : 'Pre-owned'} • Full set`;
    if (priceEl) priceEl.textContent = formatPrice(p.price) + ' ' + p.currency;
    if (specsEl) {
      specsEl.innerHTML = '';
      p.specs.forEach(s=>{
        const li = document.createElement('li'); 
        li.textContent = s; 
        specsEl.appendChild(li);
      });
    }

    const mainImg = document.getElementById('mainImg');
    if (mainImg) {
      mainImg.src = 'images/models/' + p.images[0];
      mainImg.alt = p.model;
    }
    
    const thumbs = document.querySelectorAll('.thumbs img');
    thumbs.forEach((t,i)=>{
      t.src = 'images/models/' + (p.images[i] || p.images[0]);
      t.alt = p.model + ' вид ' + (i+1);
    });

    const buyBtn = document.getElementById('buyBtn');
    if (buyBtn) {
      buyBtn.addEventListener('click', () => {
        alert(`Спасибо за интерес к ${p.model}!\n\nЦена: ${formatPrice(p.price)} ${p.currency}\n\nМы свяжемся с вами в Telegram для оформления заказа.`);
      });
    }
    
    // Update page title
    document.title = p.model + ' | Rolex Store';
  }

  // ---------- HELPER ----------
  function formatPrice(n) { 
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); 
  }

  // change image
  window.changeImage = function (el) {
    const main = document.getElementById('mainImg');
    if (main && el && el.src) {
      main.src = el.src;
      main.alt = el.alt;
    }
  };

  // ---------- SCROLL ANIMATIONS ----------
  function initScrollAnimations() {
    const scrollElements = $all('.history-row, .review-row, .card, .product-card');
    
    const elementInView = (el, offset = 100) => {
      const elementTop = el.getBoundingClientRect().top;
      return elementTop <= (window.innerHeight - offset);
    };
    
    const displayScrollElement = (el) => {
      el.classList.add('visible');
    };

    const handleScrollAnimation = () => {
      scrollElements.forEach(el => {
        if (elementInView(el, 150)) {
          displayScrollElement(el);
        }
      });
    };
    
    // Initialize
    scrollElements.forEach(el => {
      el.classList.remove('visible');
    });
    
    window.addEventListener('scroll', handleScrollAnimation);
    window.addEventListener('load', handleScrollAnimation);
    handleScrollAnimation(); // Check on load
  }

  // ---------- SMOOTH SCROLL ----------
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          const headerHeight = 80;
          const targetPosition = target.offsetTop - headerHeight;
          
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  // ---------- INIT ----------
  document.addEventListener('DOMContentLoaded', function () {
    // Initialize mobile menu
    initMobileMenu();
    
    // Render catalog
    renderCatalog('catalogList');
    renderCatalog('catalogFull');
    populateFilterOptions();

    // Index page filters
    const searchInput = document.getElementById('searchInput');
    const filterModel = document.getElementById('filterModel');
    const filterCondition = document.getElementById('filterCondition');
    const filterYear = document.getElementById('filterYear');
    const clearFilters = document.getElementById('clearFilters');

    if (searchInput || filterModel || filterCondition || filterYear) {
      const doApply = () => applyFiltersTo('catalogList', {
        search: searchInput && searchInput.value,
        model: filterModel && filterModel.value,
        condition: filterCondition && filterCondition.value,
        year: filterYear && filterYear.value,
        sort: null
      });
      
      if (searchInput) searchInput.addEventListener('input', doApply);
      if (filterModel) filterModel.addEventListener('change', doApply);
      if (filterCondition) filterCondition.addEventListener('change', doApply);
      if (filterYear) filterYear.addEventListener('change', doApply);
      
      if (clearFilters) {
        clearFilters.addEventListener('click', () => {
          if (searchInput) searchInput.value = '';
          if (filterModel) filterModel.value = 'all';
          if (filterCondition) filterCondition.value = 'all';
          if (filterYear) filterYear.value = 'all';
          doApply();
        });
      }
    }

    // Catalog page filters
    if (document.getElementById('catalogFull')) {
      const searchCatalog = document.getElementById('searchCatalog');
      const catalogModel = document.getElementById('catalogModel');
      const catalogCondition = document.getElementById('catalogCondition');
      const clearCatalog = document.getElementById('clearCatalog');
      
      const applyCatalog = () => applyFiltersTo('catalogFull', {
        search: searchCatalog && searchCatalog.value,
        model: catalogModel && catalogModel.value,
        condition: catalogCondition && catalogCondition.value,
        year: null,
        sort: null
      });
      
      if (searchCatalog) searchCatalog.addEventListener('input', applyCatalog);
      if (catalogModel) catalogModel.addEventListener('change', applyCatalog);
      if (catalogCondition) catalogCondition.addEventListener('change', applyCatalog);
      
      if (clearCatalog) {
        clearCatalog.addEventListener('click', () => {
          if (searchCatalog) searchCatalog.value = '';
          if (catalogModel) catalogModel.value = 'all';
          if (catalogCondition) catalogCondition.value = 'all';
          applyCatalog();
        });
      }
    }

    // Product page
    populateProductPage();

    // Hero gentle move
    const hero = document.querySelector('.hero');
    if (hero) {
      let t = 0;
      setInterval(()=> {
        t += 0.2;
        hero.style.backgroundPosition = `${50 + Math.sin(t) * 2}% center`;
      }, 80);
    }

    // Initialize animations and smooth scroll
    initScrollAnimations();
    initSmoothScroll();

    console.log('Rolex Store initialized successfully');
  });

})();