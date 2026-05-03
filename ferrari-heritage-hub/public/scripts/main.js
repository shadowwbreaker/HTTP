// Ferrari Heritage Hub - Premium Animation Script v3
document.addEventListener('DOMContentLoaded', function() {
  // Smooth scrolling with offset
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      
      if (href === '#' || href.startsWith('http') || href.startsWith('mailto')) {
        return;
      }
      
      if (href.startsWith('#') && window.location.pathname === this.pathname) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const headerOffset = 80;
          const elementPosition = target.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      }
    });
  });
  
  // Intersection Observer for scroll animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        
        // Анимация для раздела статистики
        if (entry.target.classList.contains('data-stats-section')) {
          animateStats();
        }
      }
    });
  }, observerOptions);
  
  // Observe all sections
  document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
  });
  
  // Observe individual elements
  document.querySelectorAll('.model-chess-item, .legend-detail, .bio-section, .timeline-item').forEach(el => {
    observer.observe(el);
  });
  
  // Parallax effect for hero background
  const heroBackground = document.querySelector('.hero-background');
  if (heroBackground) {
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      const rate = scrolled * -0.5;
      heroBackground.style.transform = `translate3d(0, ${rate}px, 0)`;
    });
  }
  
  // Image hover effects
  document.querySelectorAll('.vertical-image, .legendary-item img, .stats-image img').forEach(img => {
    img.addEventListener('mouseenter', function() {
      this.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    });
    
    img.addEventListener('mouseleave', function() {
      this.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
    });
  });
  
  // Button ripple effect
  document.querySelectorAll('.premium-button').forEach(button => {
    button.addEventListener('mouseenter', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: rgba(230, 36, 41, 0.2);
        transform: scale(0);
        animation: ripple 0.6s linear;
        width: ${rect.width * 2}px;
        height: ${rect.width * 2}px;
        top: ${y - rect.width}px;
        left: ${x - rect.width}px;
        pointer-events: none;
      `;
      
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(ripple);
      
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });
  
  // Технологические элементы - динамическое обновление
  const updateTechElements = () => {
    const chips = document.querySelectorAll('.chip-wrapper');
    chips.forEach((chip, index) => {
      const delay = index * 1000;
      setTimeout(() => {
        chip.style.animation = 'float 20s infinite ease-in-out';
      }, delay);
    });
  };
  
  // Анимация статистических элементов
  const animateStats = () => {
    const statValues = document.querySelectorAll('.stat-value');
    const statItems = document.querySelectorAll('.stat-item');
    const detailItems = document.querySelectorAll('.stats-detail-item');
    const dataPoints = document.querySelectorAll('.data-point');
    const dataLines = document.querySelectorAll('.data-line');
    
    // Анимация значений
    statValues.forEach((value, index) => {
      setTimeout(() => {
        value.style.opacity = '1';
        value.style.transform = 'translateY(0)';
      }, index * 200);
    });
    
    // Анимация карточек статистики
    statItems.forEach((item, index) => {
      setTimeout(() => {
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
      }, index * 150 + 300);
    });
    
    // Анимация деталей
    detailItems.forEach((item, index) => {
      setTimeout(() => {
        item.style.opacity = '1';
        item.style.transform = 'translateX(0)';
      }, index * 200 + 600);
    });
    
    // Анимация точек данных
    dataPoints.forEach((point, index) => {
      setTimeout(() => {
        point.style.animation = 'pulse 2s infinite';
        point.style.opacity = '1';
      }, index * 300 + 900);
    });
    
    // Анимация линий данных
    dataLines.forEach((line, index) => {
      setTimeout(() => {
        line.style.width = line.style.width;
        line.style.opacity = '0.8';
      }, index * 400 + 1200);
    });
    
    // Анимация бейджа
    const badge = document.querySelector('.stats-badge');
    if (badge) {
      setTimeout(() => {
        badge.style.transform = 'scale(1)';
        badge.style.opacity = '1';
      }, 1600);
    }
  };
  
  // Timeline animation
  const animateTimeline = () => {
    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach((item, index) => {
      setTimeout(() => {
        item.style.opacity = '1';
        item.style.transform = 'translateX(0)';
      }, index * 300);
    });
  };
  
  // Add CSS for animations
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ripple {
      to {
        transform: scale(1);
        opacity: 0;
      }
    }
    
    .animated {
      animation-play-state: running !important;
    }
    
    /* Enhance existing animations */
    section {
      animation-play-state: paused;
    }
    
    section.animated {
      animation-play-state: running;
    }
    
    /* Subtle glow effect for accent elements */
    .accent-red-glow {
      text-shadow: 0 0 30px rgba(230, 36, 41, 0.3);
    }
    
    /* Image loading animation */
    img {
      opacity: 0;
      transition: opacity 0.5s ease;
    }
    
    img.loaded {
      opacity: 1;
    }
    
    /* Timeline initial state */
    .timeline-item {
      opacity: 0;
      transform: translateX(50px);
      transition: all 0.8s ease;
    }
    
    .timeline-item:nth-child(even) {
      transform: translateX(-50px);
    }
    
    .timeline-item.animated {
      opacity: 1;
      transform: translateX(0);
    }
    
    /* Stats initial state */
    .stat-value {
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.6s ease;
    }
    
    .stat-item {
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.6s ease;
    }
    
    .stats-detail-item {
      opacity: 0;
      transform: translateX(-20px);
      transition: all 0.6s ease;
    }
    
    .data-point, .data-line {
      opacity: 0;
    }
    
    .stats-badge {
      transform: scale(0.9);
      opacity: 0;
      transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }
  `;
  document.head.appendChild(style);
  
  // Update current hash on scroll for legends page
  if (window.location.pathname.includes('legends.html')) {
    const legendSections = document.querySelectorAll('.legend-detail');
    
    const legendObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          window.history.replaceState(null, null, `#${id}`);
        }
      });
    }, {
      threshold: 0.5,
      rootMargin: '-20% 0px -70% 0px'
    });
    
    legendSections.forEach(section => legendObserver.observe(section));
  }
  
  // Preload images for smoother experience
  const preloadImages = () => {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      const imgObj = new Image();
      imgObj.src = img.src;
      
      imgObj.onload = function() {
        img.classList.add('loaded');
      };
      
      imgObj.onerror = function() {
        img.classList.add('loaded');
      };
      
      // Если изображение уже загружено
      if (img.complete) {
        img.classList.add('loaded');
      }
    });
  };
  
  preloadImages();
  
  // Initialize page with scroll to hash
  setTimeout(() => {
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }
    
    // Инициализация технологических элементов
    updateTechElements();
    
    // Инициализация таймлайна
    animateTimeline();
  }, 100);
  
  // Performance optimization: debounce scroll events
  let scrollTimeout;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      // Update active section indicator if needed
    }, 100);
  });
  
  // Interactive tech elements
  document.querySelectorAll('.chip-wrapper').forEach(chip => {
    chip.addEventListener('mouseenter', function() {
      this.style.transform = 'scale(1.1)';
    });
    
    chip.addEventListener('mouseleave', function() {
      this.style.transform = 'scale(1)';
    });
  });
  
  // Interactive stats items
  document.querySelectorAll('.stat-item').forEach(item => {
    item.addEventListener('mouseenter', function() {
      this.style.boxShadow = '0 10px 30px rgba(230, 36, 41, 0.2)';
    });
    
    item.addEventListener('mouseleave', function() {
      this.style.boxShadow = 'none';
    });
  });
  
  // Console branding
  console.log('%c🏎️ Ferrari Heritage Hub', 'color: #E62429; font-size: 18px; font-weight: bold;');
  console.log('%cPremium Minimalist Experience', 'color: #888; font-size: 14px;');
  console.log('%cТехнологические элементы активированы', 'color: #E62429;');
});