// home.js - Funcionalidades do site principal (atualizado)

document.addEventListener('DOMContentLoaded', function() {
    // Elementos principais
    const userWelcome = document.getElementById('userWelcome');
    const logoutBtn = document.getElementById('logoutBtn');
    const cartCount = document.getElementById('cartCount');
    const productsGrid = document.getElementById('productsGrid');
    const loadMoreBtn = document.getElementById('loadMore');
    const clearFiltersBtn = document.getElementById('clearFilters');
    const visibleCountEl = document.getElementById('visibleCount');
    const totalCountEl = document.getElementById('totalCount');
    
    // Filtros
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    // Estado da aplicação
    let allProducts = [];
    let displayedProducts = [];
    let currentFilter = 'all';
    let itemsPerPage = 6;
    let currentPage = 1;
    let activeFilters = {
        category: 'all',
        price: null
    };
    
    // Inicialização
    checkAuth();
    loadProducts();
    setupEventListeners();
    updateCartCount();
    
    // Funções principais
    function checkAuth() {
        const userData = localStorage.getItem('arktos_user') || sessionStorage.getItem('arktos_user');
        
        if (!userData) {
            window.location.href = 'index.html';
            return;
        }
        
        try {
            const user = JSON.parse(userData);
            const userName = user.name || user.email.split('@')[0];
            userWelcome.textContent = `Olá, ${userName}`;
        } catch (e) {
            console.error('Erro ao carregar dados:', e);
        }
    }
    
    function loadProducts() {
        // Catálogo completo com 15 produtos e imagens reais
        allProducts = [
            {
                id: 1,
                title: 'Blazer Essential',
                price: 589.90,
                category: 'blazers',
                description: 'Blazer minimalista em algodão premium. Corte moderno e atemporal.',
                image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&h=800&fit=crop',
                tags: ['premium', 'formal', 'workwear']
            },
            {
                id: 2,
                title: 'T-Shirt Premium',
                price: 129.90,
                category: 'shirts',
                description: 'Camiseta em algodão penteado 200 fios. Acabamento premium.',
                image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=800&fit=crop',
                tags: ['basic', 'casual', 'cotton']
            },
            {
                id: 3,
                title: 'Pants Modern',
                price: 389.90,
                category: 'pants',
                description: 'Calça em twill de algodão. Corte reto e confortável.',
                image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&h=800&fit=crop',
                tags: ['casual', 'modern', 'comfort']
            },
            {
                id: 4,
                title: 'Jacket Urban',
                price: 789.90,
                category: 'jackets',
                description: 'Jaqueta corta-vento com capuz removível.',
                image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&h=800&fit=crop',
                tags: ['urban', 'streetwear', 'waterproof']
            },
            {
                id: 5,
                title: 'Sweater Basic',
                price: 249.90,
                category: 'sweaters',
                description: 'Moleton em algodão com acabamento premium.',
                image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=800&fit=crop',
                tags: ['winter', 'comfort', 'casual']
            },
            {
                id: 6,
                title: 'Shirt Oxford',
                price: 199.90,
                category: 'shirts',
                description: 'Camisa social em oxford 100% algodão.',
                image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=800&fit=crop',
                tags: ['formal', 'office', 'classic']
            },
            {
                id: 7,
                title: 'Shorts Classic',
                price: 159.90,
                category: 'pants',
                description: 'Shorts em sarja de algodão. Acima do joelho.',
                image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&h=800&fit=crop',
                tags: ['summer', 'casual', 'beach']
            },
            {
                id: 8,
                title: 'Vest Tailored',
                price: 429.90,
                category: 'blazers',
                description: 'Colete alfaiatado em lã merino.',
                image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop',
                tags: ['formal', 'tailored', 'premium']
            },
            {
                id: 9,
                title: 'Coat Winter',
                price: 899.90,
                category: 'jackets',
                description: 'Casaco de inverno com forro térmico.',
                image: 'https://images.unsplash.com/photo-1544928147-79a2dbc1f389?w=600&h=800&fit=crop',
                tags: ['winter', 'warm', 'premium']
            },
            {
                id: 10,
                title: 'Hoodie Street',
                price: 279.90,
                category: 'sweaters',
                description: 'Moletom com capuz e bolso canguru.',
                image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=800&fit=crop',
                tags: ['streetwear', 'casual', 'hoodie']
            },
            {
                id: 11,
                title: 'Polo Sport',
                price: 149.90,
                category: 'shirts',
                description: 'Polo em piqué de algodão com logo bordado.',
                image: 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=600&h=800&fit=crop',
                tags: ['sport', 'casual', 'summer']
            },
            {
                id: 12,
                title: 'Suit Premium',
                price: 1299.90,
                category: 'suits',
                description: 'Terno slim fit em lã virgem italiana.',
                image: 'https://images.unsplash.com/photo-1594938351146-8b96c01d37ee?w=600&h=800&fit=crop',
                tags: ['formal', 'premium', 'luxury']
            },
            {
                id: 13,
                title: 'Tank Essential',
                price: 89.90,
                category: 'shirts',
                description: 'Regata básica em algodão modal.',
                image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=800&fit=crop',
                tags: ['summer', 'basic', 'gym']
            },
            {
                id: 14,
                title: 'Cardigan Knit',
                price: 329.90,
                category: 'sweaters',
                description: 'Cardigã em malha de cashmere.',
                image: 'https://images.unsplash.com/photo-1574180045827-681f8a1a9622?w=600&h=800&fit=crop',
                tags: ['winter', 'knit', 'comfort']
            },
            {
                id: 15,
                title: 'Overcoat Long',
                price: 1099.90,
                category: 'jackets',
                description: 'Sobretudo longo em lã camel.',
                image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&h=800&fit=crop',
                tags: ['winter', 'formal', 'luxury']
            }
        ];
        
        displayedProducts = [...allProducts];
        updateProductsDisplay();
    }
    
    function setupEventListeners() {
        // Logout
        logoutBtn.addEventListener('click', function() {
            localStorage.removeItem('arktos_user');
            sessionStorage.removeItem('arktos_user');
            window.location.href = 'index.html';
        });
        
        // Filtros
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                const filterType = this.parentElement.id.includes('category') ? 'category' : 'price';
                const filterValue = this.getAttribute('data-filter');
                
                // Atualizar botões ativos
                if (filterType === 'category') {
                    document.querySelectorAll('#categoryFilters .filter-btn').forEach(btn => {
                        btn.classList.remove('active');
                    });
                } else {
                    document.querySelectorAll('#priceFilters .filter-btn').forEach(btn => {
                        btn.classList.remove('active');
                    });
                }
                this.classList.add('active');
                
                // Atualizar filtros ativos
                activeFilters[filterType] = filterValue === 'all' ? null : filterValue;
                
                // Aplicar filtros
                applyFilters();
            });
        });
        
        // Limpar filtros
        clearFiltersBtn.addEventListener('click', function() {
            // Resetar filtros
            activeFilters = {
                category: null,
                price: null
            };
            
            // Resetar botões
            filterButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-filter') === 'all') {
                    btn.classList.add('active');
                }
            });
            
            // Aplicar filtros (mostrar tudo)
            applyFilters();
        });
        
        // Carregar mais produtos
        loadMoreBtn.addEventListener('click', function() {
            currentPage++;
            updateProductsDisplay();
        });
        
        // Smooth scroll para links internos
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                
                if (href === '#') return;
                
                e.preventDefault();
                const targetElement = document.querySelector(href);
                
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
    
    function applyFilters() {
        let filtered = [...allProducts];
        
        // Aplicar filtro de categoria
        if (activeFilters.category) {
            filtered = filtered.filter(product => product.category === activeFilters.category);
        }
        
        // Aplicar filtro de preço
        if (activeFilters.price) {
            switch (activeFilters.price) {
                case 'price-0-200':
                    filtered = filtered.filter(product => product.price <= 200);
                    break;
                case 'price-200-500':
                    filtered = filtered.filter(product => product.price > 200 && product.price <= 500);
                    break;
                case 'price-500-1000':
                    filtered = filtered.filter(product => product.price > 500 && product.price <= 1000);
                    break;
                case 'price-1000+':
                    filtered = filtered.filter(product => product.price > 1000);
                    break;
            }
        }
        
        displayedProducts = filtered;
        currentPage = 1; // Resetar para primeira página
        updateProductsDisplay();
    }
    
    function updateProductsDisplay() {
        // Calcular produtos para mostrar
        const startIndex = 0; // Sempre mostrar desde o início após filtrar
        const endIndex = currentPage * itemsPerPage;
        const productsToShow = displayedProducts.slice(startIndex, endIndex);
        
        // Atualizar contadores
        totalCountEl.textContent = displayedProducts.length;
        visibleCountEl.textContent = Math.min(endIndex, displayedProducts.length);
        
        // Mostrar/esconder botão "Carregar Mais"
        if (endIndex >= displayedProducts.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'inline-block';
        }
        
        // Renderizar produtos
        renderProducts(productsToShow);
    }
    
    function renderProducts(products) {
        let html = '';
        
        products.forEach(product => {
            html += `
                <div class="product-card" data-category="${product.category}" data-price="${product.price}">
                    <div class="product-image" style="background-image: url('${product.image}')"></div>
                    <div class="product-info">
                        <h3 class="product-title">${product.title}</h3>
                        <p class="product-price">R$ ${product.price.toFixed(2).replace('.', ',')}</p>
                        <p class="product-description">${product.description}</p>
                        <div class="product-actions">
                            <a href="product.html?id=${product.id}" class="btn btn-primary btn-small">Ver Detalhes</a>
                            <button class="btn btn-secondary btn-small add-to-cart" data-product='${JSON.stringify(product)}'>
                                <i class="fas fa-shopping-bag"></i>
                                Comprar
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        productsGrid.innerHTML = html;
        
        // Adicionar eventos aos botões de compra
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', function() {
                const product = JSON.parse(this.getAttribute('data-product'));
                addToCart({
                    ...product,
                    size: 'M',
                    color: '#000000',
                    quantity: 1
                });
                
                ArktosUtils.showNotification(`${product.title} adicionado ao carrinho!`, 'success');
            });
        });
    }
    
    function addToCart(product) {
        let cart = JSON.parse(localStorage.getItem('arktos_cart')) || [];
        
        const existingItemIndex = cart.findIndex(item => 
            item.id === product.id && 
            item.size === product.size && 
            item.color === product.color
        );
        
        if (existingItemIndex > -1) {
            cart[existingItemIndex].quantity += product.quantity;
        } else {
            const cartItem = {
                id: product.id,
                title: product.title,
                price: product.price,
                category: product.category,
                size: product.size,
                color: product.color,
                quantity: product.quantity,
                image: product.image
            };
            cart.push(cartItem);
        }
        
        localStorage.setItem('arktos_cart', JSON.stringify(cart));
        updateCartCount();
    }
    
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('arktos_cart')) || [];
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
    
    // Inicializar Utils se disponível
    if (typeof ArktosUtils === 'undefined') {
        // Fallback básico para showNotification
        window.ArktosUtils = {
            showNotification: function(message, type = 'success') {
                alert(message);
            }
        };
    }
});