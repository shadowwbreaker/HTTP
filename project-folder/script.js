/**
 * Скрипт для лендинга ФинПравоГарант
 * УДАЛЕНА АНИМАЦИЯ CIRCULAR TEXT + ОПТИМИЗАЦИЯ
 */

document.addEventListener('DOMContentLoaded', function() {
  // Инициализация всех скриптов
  initHeaderScroll();
  initFadeInAnimations();
  initFAQAccordion();
  initMobileMenu();
  initModal();
  initForms();
  initTrustCarousel();
  initScrollVelocity();
  
  console.log('Лендинг ФинПравоГарант загружен. Анимация CircularText удалена, сайт оптимизирован.');
});

/**
 * Изменение хедера при скролле
 */
function initHeaderScroll() {
  const header = document.querySelector('.header');
  const heroHeight = document.querySelector('.hero').offsetHeight;
  
  header.classList.remove('scrolled');
  
  window.addEventListener('scroll', function() {
    if (window.scrollY > heroHeight * 0.1) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
  
  if (window.scrollY > heroHeight * 0.1) {
    header.classList.add('scrolled');
  }
}

/**
 * Ускоренная анимация появления элементов при скролле
 */
function initFadeInAnimations() {
  const fadeElements = document.querySelectorAll(
    '.service-card, .solution-card, .case-card, .faq-item, .stat, ' +
    '.not-alone__image, .not-alone__text, ' +
    '.target-card, .mistake-card, .not-working__item, ' +
    '.risk-item'
  );
  
  const observerOptions = {
    root: null,
    rootMargin: '-100px 0px -100px 0px',
    threshold: 0.01
  };
  
  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        
        const index = Array.from(fadeElements).indexOf(entry.target);
        entry.target.style.transitionDelay = `${index * 0.03}s`;
        
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  fadeElements.forEach(element => {
    if (!element.classList.contains('fade-in')) {
      element.classList.add('fade-in');
    }
    observer.observe(element);
  });
}

/**
 * Аккордеон для FAQ
 */
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-item__question');
    const toggleBtn = item.querySelector('.faq-toggle');
    
    const clickHandler = function() {
      faqItems.forEach(otherItem => {
        if (otherItem !== item && otherItem.classList.contains('active')) {
          otherItem.classList.remove('active');
        }
      });
      
      item.classList.toggle('active');
    };
    
    question.addEventListener('click', clickHandler);
    toggleBtn.addEventListener('click', clickHandler);
  });
}

/**
 * Мобильное меню
 */
function initMobileMenu() {
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const headerNav = document.querySelector('.header__nav');
  const headerContact = document.querySelector('.header__contact');
  
  if (!mobileMenuBtn) return;
  
  mobileMenuBtn.addEventListener('click', function() {
    this.classList.toggle('active');
    
    if (headerNav) {
      headerNav.style.display = headerNav.style.display === 'flex' ? 'none' : 'flex';
      headerNav.style.position = 'absolute';
      headerNav.style.top = '80px';
      headerNav.style.left = '0';
      headerNav.style.width = '100%';
      headerNav.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
      headerNav.style.backdropFilter = 'blur(10px)';
      headerNav.style.flexDirection = 'column';
      headerNav.style.padding = '20px';
      headerNav.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
      headerNav.style.zIndex = '1000';
    }
    
    if (headerContact) {
      headerContact.style.display = headerContact.style.display === 'flex' ? 'none' : 'flex';
      headerContact.style.position = 'absolute';
      headerContact.style.top = headerNav ? 'calc(80px + 220px)' : '80px';
      headerContact.style.left = '0';
      headerContact.style.width = '100%';
      headerContact.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
      headerContact.style.backdropFilter = 'blur(10px)';
      headerContact.style.flexDirection = 'column';
      headerContact.style.padding = '20px';
      headerContact.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
      headerContact.style.zIndex = '999';
      headerContact.style.gap = '15px';
      headerContact.style.alignItems = 'center';
    }
    
    const spans = this.querySelectorAll('span');
    if (this.classList.contains('active')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
    } else {
      spans[0].style.transform = 'none';
      spans[1].style.opacity = '1';
      spans[2].style.transform = 'none';
    }
  });
  
  const navLinks = document.querySelectorAll('.nav__link');
  navLinks.forEach(link => {
    link.addEventListener('click', function() {
      mobileMenuBtn.classList.remove('active');
      if (headerNav) headerNav.style.display = 'none';
      if (headerContact) headerContact.style.display = 'none';
      
      const spans = mobileMenuBtn.querySelectorAll('span');
      spans[0].style.transform = 'none';
      spans[1].style.opacity = '1';
      spans[2].style.transform = 'none';
    });
  });
  
  document.addEventListener('click', function(event) {
    if (!headerNav || !mobileMenuBtn) return;
    
    const isClickInsideMenu = headerNav.contains(event.target) || mobileMenuBtn.contains(event.target);
    
    if (!isClickInsideMenu && headerNav.style.display === 'flex') {
      mobileMenuBtn.classList.remove('active');
      headerNav.style.display = 'none';
      if (headerContact) headerContact.style.display = 'none';
      
      const spans = mobileMenuBtn.querySelectorAll('span');
      spans[0].style.transform = 'none';
      spans[1].style.opacity = '1';
      spans[2].style.transform = 'none';
    }
  });
}

/**
 * Модальное окно
 */
function initModal() {
  const modal = document.getElementById('consult-modal');
  const modalOverlay = modal.querySelector('.modal__overlay');
  const modalClose = modal.querySelector('.modal__close');
  const consultButtons = document.querySelectorAll('[data-modal="consult"]');
  
  function openModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  
  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
  
  consultButtons.forEach(button => {
    button.addEventListener('click', openModal);
  });
  
  modalOverlay.addEventListener('click', closeModal);
  modalClose.addEventListener('click', closeModal);
  
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}

/**
 * Обработка форм
 */
function initForms() {
  const forms = document.querySelectorAll('form');
  
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const formData = new FormData(this);
      const formValues = Object.fromEntries(formData.entries());
      
      console.log('Данные формы:', formValues);
      
      showFormSuccessMessage(this);
    });
  });
}

function showFormSuccessMessage(form) {
  const originalContent = form.innerHTML;
  
  form.innerHTML = `
    <div class="form-success" style="text-align: center; padding: 20px;">
      <h3 style="margin-bottom: 16px; color: rgba(15, 15, 15, 0.9);">Заявка принята!</h3>
      <p style="color: rgba(15, 15, 15, 0.7); margin-bottom: 20px;">
        Наш юрист свяжется с вами в течение 30 минут
      </p>
      <button type="button" class="btn btn-secondary" id="close-success">
        Вернуться на сайт
      </button>
    </div>
  `;
  
  document.getElementById('close-success').addEventListener('click', function() {
    form.innerHTML = originalContent;
    initForms();
    
    const modal = document.getElementById('consult-modal');
    if (modal && modal.classList.contains('active')) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
}

/**
 * Карусель для логотипов
 */
function initTrustCarousel() {
  const logoCarousel = document.querySelector('.logo-carousel');
  if (!logoCarousel) return;
  
  function isMobile() {
    return window.innerWidth <= 768;
  }
  
  let isDragging = false;
  let startPosition = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;
  let animationID;
  
  if (isMobile()) {
    logoCarousel.style.cursor = 'grab';
    
    logoCarousel.addEventListener('mousedown', dragStart);
    logoCarousel.addEventListener('mouseup', dragEnd);
    logoCarousel.addEventListener('mouseleave', dragEnd);
    logoCarousel.addEventListener('mousemove', drag);
    
    logoCarousel.addEventListener('touchstart', dragStart);
    logoCarousel.addEventListener('touchend', dragEnd);
    logoCarousel.addEventListener('touchmove', drag);
    
    logoCarousel.addEventListener('contextmenu', e => e.preventDefault());
  }
  
  function dragStart(e) {
    if (!isMobile()) return;
    
    if (e.type === 'touchstart') {
      startPosition = e.touches[0].clientX;
    } else {
      startPosition = e.clientX;
      e.preventDefault();
    }
    
    isDragging = true;
    logoCarousel.style.cursor = 'grabbing';
    animationID = requestAnimationFrame(animation);
  }
  
  function drag(e) {
    if (!isDragging || !isMobile()) return;
    
    let currentPosition = 0;
    if (e.type === 'touchmove') {
      currentPosition = e.touches[0].clientX;
    } else {
      currentPosition = e.clientX;
    }
    
    const diff = currentPosition - startPosition;
    currentTranslate = prevTranslate + diff;
  }
  
  function dragEnd() {
    if (!isMobile()) return;
    
    isDragging = false;
    logoCarousel.style.cursor = 'grab';
    cancelAnimationFrame(animationID);
    
    const carouselWidth = logoCarousel.scrollWidth;
    const containerWidth = logoCarousel.parentElement.offsetWidth;
    
    if (currentTranslate > 0) {
      currentTranslate = 0;
    } else if (currentTranslate < containerWidth - carouselWidth) {
      currentTranslate = containerWidth - carouselWidth;
    }
    
    prevTranslate = currentTranslate;
    setCarouselPosition();
  }
  
  function animation() {
    setCarouselPosition();
    if (isDragging) requestAnimationFrame(animation);
  }
  
  function setCarouselPosition() {
    logoCarousel.style.transform = `translateX(${currentTranslate}px)`;
  }
  
  window.addEventListener('resize', function() {
    if (!isMobile()) {
      logoCarousel.style.transform = 'none';
      logoCarousel.style.cursor = 'default';
    } else {
      logoCarousel.style.cursor = 'grab';
      currentTranslate = 0;
      prevTranslate = 0;
      setCarouselPosition();
    }
  });
}

/**
 * Скроллящийся текст
 */
function initScrollVelocity() {
  const scrollVelocityTrack = document.querySelector('.scroll-velocity__track');
  if (!scrollVelocityTrack) return;
  
  const originalContent = scrollVelocityTrack.innerHTML;
  scrollVelocityTrack.innerHTML = originalContent + originalContent + originalContent;
  
  let scrollSpeed = 0;
  let lastScrollY = window.scrollY;
  let lastTime = Date.now();
  
  function updateScrollSpeed() {
    const currentTime = Date.now();
    const timeDelta = currentTime - lastTime;
    
    if (timeDelta > 0) {
      const currentScrollY = window.scrollY;
      const scrollDelta = Math.abs(currentScrollY - lastScrollY);
      scrollSpeed = Math.min(scrollDelta / timeDelta * 100, 10);
      
      lastScrollY = currentScrollY;
      lastTime = currentTime;
      
      const baseDuration = 30;
      const adjustedDuration = baseDuration / (1 + scrollSpeed * 0.5);
      
      scrollVelocityTrack.style.animationDuration = `${adjustedDuration}s`;
    }
    
    requestAnimationFrame(updateScrollSpeed);
  }
  
  updateScrollSpeed();
  
  scrollVelocityTrack.addEventListener('mouseenter', function() {
    this.style.animationPlayState = 'paused';
  });
  
  scrollVelocityTrack.addEventListener('mouseleave', function() {
    this.style.animationPlayState = 'running';
  });
}

/**
 * Полифилл для Intersection Observer
 */
if (!('IntersectionObserver' in window)) {
  document.addEventListener('DOMContentLoaded', function() {
    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(element => {
      element.classList.add('visible');
    });
  });
}