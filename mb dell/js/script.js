class LuxuryEstateApp {
    constructor() {
        this.properties = [];
        this.teamMembers = [];
        this.testimonials = [];
        this.blogPosts = [];
        
        this.init();
    }

    async init() {
        // Initialize modules
        this.initializeNavigation();
        this.initializeAnimations();
        this.initializeForms();

        // Load data
        await this.loadProperties();
        await this.loadTeamMembers();
        await this.loadTestimonials();
        await this.loadBlogPosts();

        // Render components
        this.renderProperties();
        this.renderTeamMembers();
        this.renderTestimonials();
        this.renderBlogPosts();

        // Initialize event listeners
        this.initializeEventListeners();
    }

    async loadProperties() {
        this.properties = [
            {
                id: 1,
                title: "Роскошный пентхаус в Бурж Халифа",
                price: "$5,200,000",
                location: "Дубай, ОАЭ",
                type: "penthouse",
                image: "images/properties/penthouse-burj.jpg",
                features: {
                    bedrooms: 4,
                    bathrooms: 5,
                    area: "680 м²"
                }
            },
            {
                id: 2,
                title: "Современная вилла на Палм Джумейра",
                price: "$3,800,000",
                location: "Дубай, ОАЭ",
                type: "villa",
                image: "images/properties/villa-dubai.jpg",
                features: {
                    bedrooms: 5,
                    bathrooms: 6,
                    area: "850 м²"
                }
            },
            {
                id: 3,
                title: "Апартаменты в историческом центре",
                price: "$1,200,000",
                location: "Лондон, Великобритания",
                type: "apartment",
                image: "images/properties/apartment-london.jpg",
                features: {
                    bedrooms: 3,
                    bathrooms: 2,
                    area: "145 м²"
                }
            },
            {
                id: 4,
                title: "Элитный пентхаус в Майами",
                price: "$4,500,000",
                location: "Майами, США",
                type: "penthouse",
                image: "images/properties/penthouse-miami.jpg",
                features: {
                    bedrooms: 4,
                    bathrooms: 4,
                    area: "420 м²"
                }
            },
            {
                id: 5,
                title: "Коммерческое помещение в центре",
                price: "$2,100,000",
                location: "Дубай, ОАЭ",
                type: "commercial",
                image: "images/properties/commercial-dubai.jpg",
                features: {
                    units: 8,
                    bathrooms: 3,
                    area: "1200 м²"
                }
            },
            {
                id: 6,
                title: "Вилла с приватным пляжем",
                price: "$6,700,000",
                location: "Дубай, ОАЭ",
                type: "villa",
                image: "images/properties/villa-beach.jpg",
                features: {
                    bedrooms: 6,
                    bathrooms: 7,
                    area: "1100 м²"
                }
            }
        ];
    }

    async loadTeamMembers() {
        this.teamMembers = [
            {
                id: 1,
                name: "Ахмед Аль-Мактум",
                role: "Генеральный директор",
                description: "Основатель компании с 20-летним опытом в элитной недвижимости Дубая"
            },
            {
                id: 2,
                name: "Александр Петров",
                role: "Руководитель отдела продаж",
                description: "15+ лет опыта в международной недвижимости"
            },
            {
                id: 3,
                name: "Елена Соколова",
                role: "Старший риелтор",
                description: "Специалист по зарубежной недвижимости"
            },
            {
                id: 4,
                name: "Дмитрий Иванов",
                role: "Эксперт по инвестициям",
                description: "Финансовый аналитик с 10-летним стажем"
            },
            {
                id: 5,
                name: "Ольга Кузнецова",
                role: "Юридический консультант",
                description: "Специалист по международному праву"
            },
            {
                id: 6,
                name: "Мохаммед Аль-Рашид",
                role: "Директор по развитию",
                description: "Эксперт по рынку недвижимости ОАЭ"
            }
        ];
    }

    async loadTestimonials() {
        this.testimonials = [
            {
                id: 1,
                text: "Команда LuxuryEstate помогла мне найти идеальную квартиру в Дубае. Профессиональный подход и внимание к деталям впечатляют. Отдельная благодарность Александру за терпение и помощь в оформлении всех документов!",
                author: "Михаил Семенов",
                role: "Инвестор",
                company: "TechInvest Ltd",
                rating: 5,
                date: "15 января 2023",
                avatar: "images/team/client1.jpg"
            },
            {
                id: 2,
                text: "Благодаря специалистам LuxuryEstate мы нашли дом нашей мечты в Майами. Весь процесс был организован на высшем уровне. Особенно хочу отметить юридическое сопровождение от Ольги - всё было сделано безупречно!",
                author: "Анна Ковалева",
                role: "Бизнес-леди",
                company: "Fashion Group",
                rating: 5,
                date: "3 марта 2023",
                avatar: "images/team/client2.jpg"
            },
            {
                id: 3,
                text: "Я доверяю LuxuryEstate уже несколько лет. Они помогли мне с покупкой и продажей нескольких объектов. Всегда на высоте! Рекомендую как надежного партнера в сфере элитной недвижимости.",
                author: "Сергей Волков",
                role: "Предприниматель",
                company: "Volkov Holdings",
                rating: 5,
                date: "28 февраля 2023",
                avatar: "images/team/client3.jpg"
            },
            {
                id: 4,
                text: "Отличный сервис! Помогли подобрать инвестиционную недвижимость в Дубае. Все документы оформили быстро и профессионально. Особенно понравился анализ рынка от Дмитрия - очень детальный и полезный.",
                author: "Алиша Джонсон",
                role: "Инвестор",
                company: "Global Investments",
                rating: 4,
                date: "10 апреля 2023",
                avatar: "images/team/client4.jpg"
            }
        ];
    }

    async loadBlogPosts() {
        this.blogPosts = [
            {
                id: 1,
                title: "Топ-5 трендов на рынке элитной недвижимости в 2023 году",
                excerpt: "Анализ текущей ситуации и прогнозы развития рынка премиальной недвижимости в Дубае и worldwide. Рассматриваем ключевые тенденции в дизайне, локациях и инвестиционных возможностях для discerning покупателей.",
                date: "15 мая 2023",
                readTime: "5 мин",
                tags: ["тренды", "анализ", "инвестиции"]
            },
            {
                id: 2,
                title: "Как правильно инвестировать в зарубежную недвижимость",
                excerpt: "Руководство для начинающих инвесторов: от выбора страны до оформления документов. Рассматриваем налоговые аспекты, юридические нюансы и стратегии управления недвижимостью на расстоянии.",
                date: "2 апреля 2023",
                readTime: "7 мин",
                tags: ["инвестиции", "руководство", "зарубеж"]
            },
            {
                id: 3,
                title: "Тенденции в дизайне интерьеров для элитной недвижимости",
                excerpt: "Обзор современных направлений в оформлении премиальных апартаментов и вилл. От скандинавского минимализма до роскошного ар-деко - какие стили выбирают сегодня самые взыскательные клиенты.",
                date: "18 марта 2023",
                readTime: "4 мин",
                tags: ["дизайн", "интерьеры", "тренды"]
            },
            {
                id: 4,
                title: "Дубай 2040: перспективы рынка недвижимости",
                excerpt: "Анализ городского плана развития Дубая до 2040 года и его влияние на рынок недвижимости. Какие районы покажут наибольший рост и где лучше всего инвестировать сегодня для максимальной прибыли завтра.",
                date: "5 марта 2023",
                readTime: "6 мин",
                tags: ["Дубай", "прогнозы", "инвестиции"]
            }
        ];
    }

    renderProperties() {
        const grid = document.getElementById('properties-grid');
        if (!grid) return;

        grid.innerHTML = this.properties.map(property => {
            const features = property.type === 'commercial' 
                ? `<span>${property.features.units} помещений</span>
                   <span>${property.features.bathrooms} ванные</span>
                   <span>${property.features.area}</span>`
                : `<span>${property.features.bedrooms} спален</span>
                   <span>${property.features.bathrooms} ванные</span>
                   <span>${property.features.area}</span>`;

            return `
                <div class="property-card" data-type="${property.type}">
                    <img src="${property.image}" alt="${property.title}" class="property-image">
                    <div class="property-info">
                        <div class="property-price">${property.price}</div>
                        <div class="property-location">${property.location}</div>
                        <h3>${property.title}</h3>
                        <div class="property-features">
                            ${features}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    renderTeamMembers() {
        const grid = document.getElementById('team-grid');
        if (!grid) return;

        grid.innerHTML = this.teamMembers.map((member, index) => `
            <div class="team-card" style="--index: ${index}">
                <div class="team-info">
                    <div class="team-name">${member.name}</div>
                    <div class="team-role">${member.role}</div>
                    <p>${member.description}</p>
                </div>
            </div>
        `).join('');
    }

    renderTestimonials() {
        const grid = document.getElementById('testimonials-grid');
        if (!grid) return;

        grid.innerHTML = this.testimonials.map(testimonial => {
            const stars = '★'.repeat(testimonial.rating) + '☆'.repeat(5 - testimonial.rating);
            return `
                <div class="testimonial-card">
                    <div class="testimonial-rating">${stars}</div>
                    <div class="testimonial-text">"${testimonial.text}"</div>
                    <div class="testimonial-author">
                        <img src="${testimonial.avatar}" alt="${testimonial.author}" class="author-avatar">
                        <div class="author-info">
                            <h4>${testimonial.author}</h4>
                            <p>${testimonial.role}</p>
                            <p>${testimonial.company}</p>
                        </div>
                    </div>
                    <div class="testimonial-date">${testimonial.date}</div>
                </div>
            `;
        }).join('');
    }

    renderBlogPosts() {
        const grid = document.getElementById('blog-grid');
        if (!grid) return;

        grid.innerHTML = this.blogPosts.map(post => `
            <div class="blog-card">
                <div class="blog-content">
                    <div class="blog-date">${post.date}</div>
                    <h3 class="blog-title">${post.title}</h3>
                    <p class="blog-excerpt">${post.excerpt}</p>
                    <div class="blog-meta">
                        <div class="blog-tags">
                            ${post.tags.map(tag => `<span class="blog-tag">${tag}</span>`).join('')}
                        </div>
                        <span>${post.readTime}</span>
                    </div>
                    <button class="btn read-more-btn" data-id="${post.id}" style="margin-top: 1rem;">Читать далее</button>
                </div>
            </div>
        `).join('');
    }

    initializeNavigation() {
        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    const headerHeight = document.querySelector('header').offsetHeight;
                    const targetPosition = targetElement.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });

        // Header background on scroll
        window.addEventListener('scroll', () => {
            const header = document.querySelector('header');
            if (window.scrollY > 100) {
                header.style.backgroundColor = 'rgba(33, 33, 33, 0.95)';
                header.style.backdropFilter = 'blur(10px)';
            } else {
                header.style.backgroundColor = 'var(--secondary-color)';
                header.style.backdropFilter = 'none';
            }
        });
    }

    initializeAnimations() {
        // Intersection Observer for scroll animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);

        // Observe elements for animation
        const animateElements = document.querySelectorAll('.property-card, .team-card, .testimonial-card, .blog-card');
        animateElements.forEach(el => {
            el.classList.add('animate-on-scroll');
            observer.observe(el);
        });
    }

    initializeForms() {
        const contactForm = document.querySelector('.form');
        if (contactForm) {
            const submitBtn = contactForm.querySelector('.button2');
            const cancelBtn = contactForm.querySelector('.button1');
            
            submitBtn.addEventListener('click', (e) => this.handleFormSubmit(e));
            cancelBtn.addEventListener('click', (e) => this.handleFormCancel(e));
        }

        // Form validation
        this.initializeFormValidation();
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        const form = document.querySelector('.form');
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const message = document.getElementById('message').value;
        
        // Basic validation
        if (!name || !email || !message) {
            this.showNotification('Пожалуйста, заполните все обязательные поля', 'error');
            return;
        }
        
        if (!this.isValidEmail(email)) {
            this.showNotification('Введите корректный email адрес', 'error');
            return;
        }
        
        // Show loading state
        const submitBtn = document.querySelector('.button2');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Отправка...';
        submitBtn.disabled = true;
        
        // Simulate API call
        setTimeout(() => {
            // Show success message
            this.showNotification('Спасибо за ваше сообщение! Мы свяжемся с вами в ближайшее время.', 'success');
            
            // Reset form
            document.getElementById('name').value = '';
            document.getElementById('email').value = '';
            document.getElementById('phone').value = '';
            document.getElementById('message').value = '';
            
            // Restore button
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }, 2000);
    }

    handleFormCancel(e) {
        e.preventDefault();
        document.getElementById('name').value = '';
        document.getElementById('email').value = '';
        document.getElementById('phone').value = '';
        document.getElementById('message').value = '';
        this.showNotification('Форма очищена', 'info');
    }

    initializeFormValidation() {
        const inputs = document.querySelectorAll('.input-field');
        
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearFieldError(input));
        });
    }

    validateForm() {
        const inputs = document.querySelectorAll('.input-field[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        return isValid;
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';
        
        // Clear previous error
        this.clearFieldError(field);
        
        // Required validation
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'Это поле обязательно для заполнения';
        }
        
        // Email validation
        else if (field.type === 'email' && value && !this.isValidEmail(value)) {
            isValid = false;
            errorMessage = 'Введите корректный email адрес';
        }
        
        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }
        
        return isValid;
    }

    clearFieldError(field) {
        field.classList.remove('error');
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    }

    showFieldError(field, message) {
        field.classList.add('error');
        
        const errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        errorElement.style.color = 'var(--danger-color)';
        errorElement.style.fontSize = '0.8rem';
        errorElement.style.marginTop = '0.25rem';
        
        field.parentNode.appendChild(errorElement);
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Add styles
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            borderRadius: '5px',
            color: 'white',
            fontWeight: '600',
            zIndex: '10000',
            maxWidth: '300px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
        });
        
        if (type === 'success') {
            notification.style.backgroundColor = '#00ff88';
        } else if (type === 'error') {
            notification.style.backgroundColor = 'var(--danger-color)';
        } else {
            notification.style.backgroundColor = 'var(--highlight-color)';
        }
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 5 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.5s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 500);
        }, 5000);
    }

    initializeEventListeners() {
        // Filter properties
        const filterCheckboxes = document.querySelectorAll('.filter-checkbox');
        filterCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => this.filterProperties());
        });

        // View all properties
        const viewAllBtn = document.querySelector('.view-all-btn');
        if (viewAllBtn) {
            viewAllBtn.addEventListener('click', () => this.showAllProperties());
        }

        // Start search buttons
        const startSearchBtns = document.querySelectorAll('.start-search-btn, .cta-search-btn');
        startSearchBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelector('#properties').scrollIntoView({ 
                    behavior: 'smooth' 
                });
            });
        });

        // Learn more button
        const learnMoreBtn = document.querySelector('.learn-more-btn');
        if (learnMoreBtn) {
            learnMoreBtn.addEventListener('click', () => {
                alert('Больше информации о нашей компании можно найти в разделе "О нас"');
            });
        }

        // Contact button
        const contactBtn = document.querySelector('.contact-btn');
        if (contactBtn) {
            contactBtn.addEventListener('click', () => {
                document.querySelector('#contact').scrollIntoView({ 
                    behavior: 'smooth' 
                });
            });
        }

        // Social buttons
        const socialBtns = document.querySelectorAll('.social-btn');
        socialBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const platform = e.target.dataset.social;
                this.handleSocialClick(platform);
            });
        });

        // Read more buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('read-more-btn')) {
                const postId = e.target.dataset.id;
                this.showBlogPost(postId);
            }
        });

        // Close notifications when clicked
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('notification')) {
                e.target.remove();
            }
        });
    }

    filterProperties() {
        const selectedFilters = Array.from(document.querySelectorAll('.filter-checkbox:checked'))
            .map(checkbox => checkbox.dataset.filter);

        const propertyCards = document.querySelectorAll('.property-card');

        propertyCards.forEach(card => {
            if (selectedFilters.length === 0 || selectedFilters.includes(card.dataset.type)) {
                card.style.display = 'block';
                // Trigger re-animation
                setTimeout(() => {
                    card.classList.add('animate-in');
                }, 50);
            } else {
                card.style.display = 'none';
            }
        });
    }

    showAllProperties() {
        const checkboxes = document.querySelectorAll('.filter-checkbox');
        checkboxes.forEach(checkbox => checkbox.checked = false);
        
        const propertyCards = document.querySelectorAll('.property-card');
        propertyCards.forEach(card => {
            card.style.display = 'block';
            // Trigger re-animation
            setTimeout(() => {
                card.classList.add('animate-in');
            }, 50);
        });
    }

    handleSocialClick(platform) {
        const urls = {
            facebook: 'https://facebook.com/luxuryestate',
            instagram: 'https://instagram.com/luxuryestate',
            linkedin: 'https://linkedin.com/company/luxuryestate'
        };

        if (urls[platform]) {
            window.open(urls[platform], '_blank');
        }
    }

    showBlogPost(postId) {
        // In a real app, this would navigate to the blog post page
        const post = this.blogPosts.find(p => p.id == postId);
        if (post) {
            alert(`Открывается статья: "${post.title}"\n\nВ полной версии сайта здесь будет переход на страницу статьи.`);
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LuxuryEstateApp();
});