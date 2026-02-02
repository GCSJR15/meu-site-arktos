// product.js - Página de detalhes do produto

document.addEventListener('DOMContentLoaded', function() {
    // Elementos principais
    const userWelcome = document.getElementById('userWelcome');
    const logoutBtn = document.getElementById('logoutBtn');
    const cartCount = document.getElementById('cartCount');
    const relatedProducts = document.getElementById('relatedProducts');
    const mainImage = document.getElementById('mainImage');
    const thumbnails = document.querySelectorAll('.thumbnail');
    const sizeOptions = document.querySelectorAll('.size-option');
    const colorOptions = document.querySelectorAll('.color-option');
    const quantityInput = document.getElementById('quantity');
    const minusBtn = document.querySelector('.quantity-btn.minus');
    const plusBtn = document.querySelector('.quantity-btn.plus');
    const addToCartBtn = document.getElementById('addToCart');
    const buyNowBtn = document.getElementById('buyNow');
    
    // Estado do produto
    let currentProduct = {
        id: 1,
        title: 'Blazer Essential',
        price: 589.90,
        category: 'Blazer',
        size: 'P',
        color: '#000000',
        quantity: 1
    };
    
    // Verifica autenticação
    checkAuth();
    updateCartCount();
    loadRelatedProducts();
    
    // Event Listeners
    logoutBtn.addEventListener('click', handleLogout);
    
    // Thumbnail clicks
    thumbnails.forEach(thumb => {
        thumb.addEventListener('click', function() {
            const imageSrc = this.getAttribute('data-image');
            mainImage.src = imageSrc;
            
            // Atualiza thumbnails ativas
            thumbnails.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Tamanhos
    sizeOptions.forEach(option => {
        option.addEventListener('click', function() {
            sizeOptions.forEach(o => o.classList.remove('active'));
            this.classList.add('active');
            currentProduct.size = this.getAttribute('data-size');
        });
    });
    
    // Cores
    colorOptions.forEach(option => {
        option.addEventListener('click', function() {
            colorOptions.forEach(o => o.classList.remove('active'));
            this.classList.add('active');
            currentProduct.color = this.getAttribute('data-color');
        });
    });
    
    // Quantidade
    minusBtn.addEventListener('click', function() {
        let value = parseInt(quantityInput.value);
        if (value > 1) {
            quantityInput.value = value - 1;
            currentProduct.quantity = value - 1;
        }
    });
    
    plusBtn.addEventListener('click', function() {
        let value = parseInt(quantityInput.value);
        if (value < 10) {
            quantityInput.value = value + 1;
            currentProduct.quantity = value + 1;
        }
    });
    
    quantityInput.addEventListener('change', function() {
        let value = parseInt(this.value);
        if (value < 1) this.value = 1;
        if (value > 10) this.value = 10;
        currentProduct.quantity = parseInt(this.value);
    });
    
    // Adicionar ao carrinho
    addToCartBtn.addEventListener('click', function() {
        addToCart(currentProduct);
        showNotification('Produto adicionado ao carrinho!');
    });
    
    // Comprar agora
    buyNowBtn.addEventListener('click', function() {
        addToCart(currentProduct);
        window.location.href = 'cart.html';
    });
    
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
            console.error('Erro ao carregar dados do usuário:', e);
        }
    }
    
    function handleLogout() {
        localStorage.removeItem('arktos_user');
        sessionStorage.removeItem('arktos_user');
        window.location.href = 'index.html';
    }
    
    function addToCart(product) {
        let cart = JSON.parse(localStorage.getItem('arktos_cart')) || [];
        
        // Verifica se produto já está no carrinho
        const existingItemIndex = cart.findIndex(item => 
            item.id === product.id && 
            item.size === product.size && 
            item.color === product.color
        );
        
        if (existingItemIndex > -1) {
            // Atualiza quantidade
            cart[existingItemIndex].quantity += product.quantity;
        } else {
            // Adiciona novo item
            const cartItem = {
                id: product.id,
                title: product.title,
                price: product.price,
                category: product.category,
                size: product.size,
                color: product.color,
                quantity: product.quantity,
                image: 'https://via.placeholder.com/100x120/1a1a1a/ffffff?text=ARKTOS'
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
    
    function loadRelatedProducts() {
        const products = [
            {
                id: 2,
                title: 'T-Shirt Premium',
                price: 129.90,
                category: 'Camisetas',
                image: 'https://via.placeholder.com/300x400/2a2a2a/ffffff?text=T-SHIRT'
            },
            {
                id: 3,
                title: 'Pants Modern',
                price: 389.90,
                category: 'Calças',
                image: 'https://via.placeholder.com/300x400/3a3a3a/ffffff?text=PANTS'
            },
            {
                id: 4,
                title: 'Jacket Urban',
                price: 789.90,
                category: 'Jaquetas',
                image: 'https://via.placeholder.com/300x400/4a4a4a/ffffff?text=JACKET'
            },
            {
                id: 5,
                title: 'Sweater Basic',
                price: 249.90,
                category: 'Moletons',
                image: 'https://via.placeholder.com/300x400/5a5a5a/ffffff?text=SWEATER'
            }
        ];
        
        let html = '';
        products.forEach(product => {
            html += `
                <div class="product-card">
                    <div class="product-image" style="background-image: url('${product.image}')"></div>
                    <div class="product-info">
                        <h3 class="product-title">${product.title}</h3>
                        <p class="product-price">R$ ${product.price.toFixed(2).replace('.', ',')}</p>
                        <p class="product-description">${product.category} premium da coleção ARKTOS.</p>
                        <div class="product-actions">
                            <a href="product.html?id=${product.id}" class="btn btn-primary btn-small">Ver Detalhes</a>
                            <button class="btn btn-secondary btn-small" data-product='${JSON.stringify(product)}'>Comprar</button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        relatedProducts.innerHTML = html;
        
        // Adiciona eventos aos botões de compra
        document.querySelectorAll('.product-actions .btn-secondary').forEach(button => {
            button.addEventListener('click', function() {
                const product = JSON.parse(this.getAttribute('data-product'));
                addToCart({...product, size: 'M', color: '#000000', quantity: 1});
                showNotification(`${product.title} adicionado ao carrinho!`);
            });
        });
    }
    
    function showNotification(message) {
        // Cria elemento de notificação
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-check-circle"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Estilos da notificação
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: rgba(26, 26, 26, 0.95);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 8px;
            padding: 15px 20px;
            color: #ffffff;
            font-family: 'Inter', sans-serif;
            font-size: 14px;
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Remove após 3 segundos
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
        
        // Adiciona estilos de animação
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }
});