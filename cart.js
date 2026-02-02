// cart.js - Sistema de carrinho de compras melhorado

document.addEventListener('DOMContentLoaded', function() {
    // Elementos principais
    const userWelcome = document.getElementById('userWelcome');
    const logoutBtn = document.getElementById('logoutBtn');
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    const clearCartBtn = document.getElementById('clearCart');
    const subtotalEl = document.getElementById('subtotal');
    const shippingEl = document.getElementById('shipping');
    const totalPriceEl = document.getElementById('totalPrice');
    const calculateShippingBtn = document.getElementById('calculateShipping');
    const applyCouponBtn = document.getElementById('applyCoupon');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const zipCodeInput = document.getElementById('zipCode');
    const couponCodeInput = document.getElementById('couponCode');
    
    // Estado do carrinho
    let cart = [];
    let shippingCost = 0;
    let discount = 0;
    let selectedShippingIndex = 0;
    
    // Inicialização
    checkAuth();
    loadCart();
    updateCartDisplay();
    updateSummary();
    setupEventDelegation();
    setupInputDebouncing();
    
    // Event Listeners
    logoutBtn.addEventListener('click', handleLogout);
    clearCartBtn.addEventListener('click', clearCart);
    calculateShippingBtn.addEventListener('click', calculateShipping);
    applyCouponBtn.addEventListener('click', applyCoupon);
    checkoutBtn.addEventListener('click', checkout);
    
    // Configura debounce para inputs
    function setupInputDebouncing() {
        zipCodeInput.addEventListener('input', debounce(function() {
            if (this.value.replace(/\D/g, '').length === 8) {
                calculateShipping();
            }
        }, 800));
        
        couponCodeInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                applyCoupon();
            }
        });
    }
    
    // Configura event delegation
    function setupEventDelegation() {
        cartItems.addEventListener('click', function(e) {
            const cartItem = e.target.closest('.cart-item');
            if (!cartItem) return;
            
            const index = parseInt(cartItem.dataset.index);
            
            // Botão de diminuir quantidade
            if (e.target.classList.contains('minus') || 
                e.target.closest('.minus')) {
                updateQuantity(index, -1);
            }
            
            // Botão de aumentar quantidade
            if (e.target.classList.contains('plus') || 
                e.target.closest('.plus')) {
                updateQuantity(index, 1);
            }
            
            // Botão de remover
            if (e.target.classList.contains('item-remove') || 
                e.target.closest('.item-remove')) {
                removeItem(index);
            }
            
            // Botão salvar para depois
            if (e.target.classList.contains('save-later') || 
                e.target.closest('.save-later')) {
                saveForLater(index);
            }
        });
        
        // Input de quantidade com debounce
        cartItems.addEventListener('input', debounce(function(e) {
            if (e.target.classList.contains('quantity-input')) {
                const index = parseInt(e.target.closest('.cart-item').dataset.index);
                const newValue = parseInt(e.target.value);
                if (!isNaN(newValue) && newValue >= 1) {
                    updateQuantity(index, 0, newValue);
                }
            }
        }, 500));
        
        // Shipping options
        document.addEventListener('click', function(e) {
            if (e.target.closest('.shipping-option')) {
                const option = e.target.closest('.shipping-option');
                const price = parseFloat(option.dataset.price);
                const optionIndex = parseInt(option.dataset.index);
                selectShipping(price, optionIndex);
            }
        });
    }
    
    // Funções principais
    function checkAuth() {
        const userData = localStorage.getItem('arktos_user') || sessionStorage.getItem('arktos_user');
        
        if (!userData) {
            window.location.href = 'index.html';
            return;
        }
        
        try {
            const user = JSON.parse(userData);
            const userName = sanitizeInput(user.name || user.email.split('@')[0]);
            userWelcome.textContent = `Olá, ${userName}`;
            userWelcome.title = user.email;
        } catch (e) {
            console.error('Erro ao carregar dados do usuário:', e);
            showToast('Erro ao carregar dados da sessão', 'error');
            setTimeout(() => window.location.href = 'index.html', 2000);
        }
    }
    
    function handleLogout() {
        if (confirm('Tem certeza que deseja sair?')) {
            localStorage.removeItem('arktos_user');
            sessionStorage.removeItem('arktos_user');
            showToast('Logout realizado com sucesso', 'success');
            setTimeout(() => window.location.href = 'index.html', 1000);
        }
    }
    
    function loadCart() {
        try {
            const cartData = localStorage.getItem('arktos_cart');
            if (cartData) {
                cart = JSON.parse(cartData);
                
                // Validação da estrutura
                if (!Array.isArray(cart)) {
                    console.warn('Carrinho corrompido, resetando...');
                    cart = [];
                    saveCart();
                }
                
                // Validação de cada item
                cart = cart.filter(item => 
                    item && 
                    typeof item === 'object' &&
                    item.id && 
                    item.title && 
                    item.price && 
                    item.quantity
                );
            } else {
                cart = [];
            }
        } catch (error) {
            console.error('Erro ao carregar carrinho:', error);
            cart = [];
            saveCart();
            showToast('Erro ao carregar carrinho. Tente novamente.', 'error');
        }
        updateCartCount();
    }
    
    function updateCartCount() {
        const totalItems = cart.reduce((total, item) => total + (item.quantity || 0), 0);
        cartCount.textContent = totalItems;
        cartCount.setAttribute('aria-label', `${totalItems} itens no carrinho`);
        
        // Atualiza título da página
        if (totalItems > 0) {
            document.title = `(${totalItems}) ARKTOS | Carrinho`;
        } else {
            document.title = 'ARKTOS | Carrinho';
        }
    }
    
    function updateCartDisplay() {
        if (cart.length === 0) {
            emptyCart.style.display = 'flex';
            cartItems.innerHTML = '';
            return;
        }
        
        emptyCart.style.display = 'none';
        
        let html = '';
        cart.forEach((item, index) => {
            const itemTotal = (item.price || 0) * (item.quantity || 1);
            const safeTitle = sanitizeInput(item.title || 'Produto sem nome');
            const safeColor = sanitizeInput(item.color || '#CCCCCC');
            const safeSize = sanitizeInput(item.size || 'Único');
            
            html += `
                <div class="cart-item" data-index="${index}">
                    <div class="item-image">
                        <img src="${item.image || 'img/placeholder.jpg'}" alt="${safeTitle}" loading="lazy">
                        ${item.quantity > 1 ? `<span class="item-quantity-badge">${item.quantity}</span>` : ''}
                    </div>
                    <div class="item-details">
                        <h3 class="item-title">${safeTitle}</h3>
                        <div class="item-variants">
                            <span>Tamanho: ${safeSize}</span> | 
                            <span>Cor: <span class="color-preview" style="background-color: ${safeColor};" 
                                  title="${safeColor}"></span></span>
                            ${item.category ? `<span class="item-category">${item.category}</span>` : ''}
                        </div>
                        <div class="item-pricing">
                            <div class="item-unit-price">R$ ${(item.price || 0).toFixed(2).replace('.', ',')} cada</div>
                            <div class="item-total-price">R$ ${itemTotal.toFixed(2).replace('.', ',')}</div>
                        </div>
                    </div>
                    <div class="item-actions">
                        <div class="item-quantity">
                            <button class="quantity-btn minus" aria-label="Diminuir quantidade">
                                <i class="fas fa-minus"></i>
                            </button>
                            <input type="number" 
                                   class="quantity-input" 
                                   value="${item.quantity || 1}" 
                                   min="1" 
                                   max="99"
                                   aria-label="Quantidade do produto">
                            <button class="quantity-btn plus" aria-label="Aumentar quantidade">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                        <div class="item-action-buttons">
                            <button class="item-remove" aria-label="Remover item do carrinho">
                                <i class="fas fa-trash"></i>
                                <span class="btn-text">Remover</span>
                            </button>
                            <button class="save-later" aria-label="Salvar item para depois">
                                <i class="far fa-bookmark"></i>
                                <span class="btn-text">Salvar</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        cartItems.innerHTML = html;
    }
    
    function updateSummary() {
        const subtotal = cart.reduce((total, item) => {
            return total + ((item.price || 0) * (item.quantity || 1));
        }, 0);
        
        const total = Math.max(0, subtotal + shippingCost - discount);
        
        subtotalEl.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
        shippingEl.textContent = shippingCost === 0 ? 'Grátis' : `R$ ${shippingCost.toFixed(2).replace('.', ',')}`;
        
        // Adiciona elemento de desconto se houver
        let discountEl = document.getElementById('discountEl');
        if (discount > 0 && !discountEl) {
            const summaryDetails = document.querySelector('.summary-details');
            const discountRow = document.createElement('div');
            discountRow.className = 'summary-row discount-applied';
            discountRow.id = 'discountEl';
            discountRow.innerHTML = `
                <span>Desconto</span>
                <span class="discount-amount">-R$ ${discount.toFixed(2).replace('.', ',')}</span>
            `;
            summaryDetails.insertBefore(discountRow, summaryDetails.querySelector('.summary-row.total'));
        } else if (discountEl) {
            if (discount > 0) {
                discountEl.querySelector('.discount-amount').textContent = `-R$ ${discount.toFixed(2).replace('.', ',')}`;
            } else {
                discountEl.remove();
            }
        }
        
        totalPriceEl.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
        totalPriceEl.setAttribute('aria-label', `Total da compra: R$ ${total.toFixed(2).replace('.', ',')}`);
    }
    
    function clearCart() {
        if (cart.length === 0) {
            showToast('O carrinho já está vazio', 'warning');
            return;
        }
        
        if (confirm('Tem certeza que deseja limpar todo o carrinho?')) {
            localStorage.removeItem('arktos_cart');
            cart = [];
            updateCartDisplay();
            updateSummary();
            updateCartCount();
            showToast('Carrinho limpo com sucesso', 'success');
        }
    }
    
    function calculateShipping() {
        const zipCode = zipCodeInput.value.trim().replace(/\D/g, '');
        
        if (!zipCode || zipCode.length !== 8) {
            showToast('Por favor, digite um CEP válido (8 dígitos)', 'error');
            zipCodeInput.focus();
            return;
        }
        
        // Formata CEP
        const formattedCEP = zipCode.replace(/^(\d{5})(\d{3})$/, '$1-$2');
        zipCodeInput.value = formattedCEP;
        
        // Mostra loading
        calculateShippingBtn.classList.add('loading');
        calculateShippingBtn.disabled = true;
        
        // Cache de frete (1 hora)
        const cacheKey = `shipping_${zipCode}`;
        const cached = localStorage.getItem(cacheKey);
        
        const simulateAPI = () => {
            return new Promise(resolve => {
                setTimeout(() => {
                    const shippingOptions = [
                        { name: 'PAC', price: 15.90, days: '7-10 dias úteis', delivery: '7-10' },
                        { name: 'SEDEX', price: 25.90, days: '3-5 dias úteis', delivery: '3-5' },
                        { name: 'Expresso', price: 39.90, days: '1-2 dias úteis', delivery: '1-2' }
                    ];
                    resolve(shippingOptions);
                }, 800);
            });
        };
        
        const processShipping = (options) => {
            // Salva no cache
            localStorage.setItem(cacheKey, JSON.stringify({
                data: options,
                timestamp: Date.now()
            }));
            
            displayShippingOptions(options);
            showToast(`Frete calculado para CEP ${formattedCEP}`, 'success');
        };
        
        if (cached) {
            const { data, timestamp } = JSON.parse(cached);
            if (Date.now() - timestamp < 3600000) { // 1 hora
                processShipping(data);
                return;
            }
        }
        
        simulateAPI()
            .then(processShipping)
            .catch(error => {
                console.error('Erro no cálculo de frete:', error);
                showToast('Erro ao calcular frete. Tente novamente.', 'error');
            })
            .finally(() => {
                calculateShippingBtn.classList.remove('loading');
                calculateShippingBtn.disabled = false;
            });
    }
    
    function displayShippingOptions(options) {
        const shippingOptionsEl = document.getElementById('shippingOptions');
        
        if (!options || options.length === 0) {
            shippingOptionsEl.innerHTML = `
                <div class="shipping-error">
                    <i class="fas fa-exclamation-circle"></i>
                    <span>Não há opções de frete para este CEP</span>
                </div>
            `;
            return;
        }
        
        let html = '';
        options.forEach((option, index) => {
            const isSelected = index === selectedShippingIndex;
            html += `
                <div class="shipping-option ${isSelected ? 'selected' : ''}" 
                     data-price="${option.price}" 
                     data-index="${index}"
                     role="button"
                     tabindex="0"
                     aria-label="${option.name}, ${option.days}, R$ ${option.price.toFixed(2).replace('.', ',')}"
                     aria-checked="${isSelected}">
                    <div class="shipping-option-content">
                        <div class="shipping-type">
                            <i class="fas fa-${option.name === 'Expresso' ? 'bolt' : option.name === 'SEDEX' ? 'rocket' : 'truck'}"></i>
                            <div>
                                <strong>${option.name}</strong>
                                <span class="shipping-days">${option.days}</span>
                            </div>
                        </div>
                        <div class="shipping-price-info">
                            <span class="shipping-price">R$ ${option.price.toFixed(2).replace('.', ',')}</span>
                            <i class="fas fa-check-circle ${isSelected ? 'visible' : ''}"></i>
                        </div>
                    </div>
                    ${option.delivery ? `<div class="delivery-estimate">Entrega: ${option.delivery} dias</div>` : ''}
                </div>
            `;
        });
        
        shippingOptionsEl.innerHTML = html;
        
        // Seleciona a primeira opção por padrão
        if (options.length > 0 && selectedShippingIndex < options.length) {
            selectShipping(options[selectedShippingIndex].price, selectedShippingIndex);
        }
    }
    
    function selectShipping(price, index) {
        shippingCost = price;
        selectedShippingIndex = index;
        updateSummary();
        
        // Atualiza visualmente todas as opções
        document.querySelectorAll('.shipping-option').forEach((opt, i) => {
            opt.classList.toggle('selected', i === index);
            opt.setAttribute('aria-checked', i === index);
            const checkIcon = opt.querySelector('.fa-check-circle');
            if (checkIcon) {
                checkIcon.classList.toggle('visible', i === index);
            }
        });
    }
    
    function applyCoupon() {
        const couponCode = couponCodeInput.value.trim().toUpperCase();
        
        if (!couponCode) {
            showToast('Por favor, digite um código de cupom', 'warning');
            couponCodeInput.focus();
            return;
        }
        
        // Cupons válidos
        const validCoupons = {
            'ARKTOS10': { type: 'percentage', value: 0.10, minPurchase: 0 },
            'ARKTOS20': { type: 'percentage', value: 0.20, minPurchase: 100 },
            'ARKTOS30': { type: 'percentage', value: 0.30, minPurchase: 200 },
            'FRETEGRATIS': { type: 'shipping', value: 0, minPurchase: 50 },
            'ARKTOS50': { type: 'fixed', value: 50, minPurchase: 300 }
        };
        
        const coupon = validCoupons[couponCode];
        
        if (!coupon) {
            showToast('Cupom inválido ou expirado', 'error');
            couponCodeInput.classList.add('error');
            setTimeout(() => couponCodeInput.classList.remove('error'), 2000);
            return;
        }
        
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        
        if (subtotal < coupon.minPurchase) {
            showToast(`Valor mínimo para este cupom: R$ ${coupon.minPurchase.toFixed(2).replace('.', ',')}`, 'warning');
            return;
        }
        
        let newDiscount = discount;
        let message = '';
        
        switch (coupon.type) {
            case 'percentage':
                newDiscount = subtotal * coupon.value;
                message = `Cupom aplicado! ${coupon.value * 100}% de desconto.`;
                break;
                
            case 'fixed':
                newDiscount = Math.min(coupon.value, subtotal);
                message = `Cupom aplicado! R$ ${coupon.value.toFixed(2).replace('.', ',')} de desconto.`;
                break;
                
            case 'shipping':
                shippingCost = 0;
                newDiscount = discount; // Mantém desconto anterior se houver
                message = 'Cupom aplicado! Frete grátis ativado.';
                break;
        }
        
        // Verifica se já há um cupom aplicado
        const existingCoupon = localStorage.getItem('arktos_applied_coupon');
        if (existingCoupon && existingCoupon !== couponCode) {
            if (!confirm('Já existe um cupom aplicado. Deseja substituí-lo?')) {
                return;
            }
        }
        
        discount = newDiscount;
        localStorage.setItem('arktos_applied_coupon', couponCode);
        
        showToast(message, 'success');
        updateSummary();
        
        // Limpa o campo
        couponCodeInput.value = '';
        couponCodeInput.placeholder = `Cupom ${couponCode} aplicado!`;
        setTimeout(() => {
            couponCodeInput.placeholder = 'Código do cupom';
        }, 3000);
    }
    
    function checkout() {
        if (cart.length === 0) {
            showToast('Seu carrinho está vazio', 'warning');
            return;
        }
        
        // Valida CEP se houver produtos no carrinho
        if (cart.length > 0 && !zipCodeInput.value) {
            showToast('Informe o CEP para calcular o frete', 'warning');
            zipCodeInput.focus();
            return;
        }
        
        if (shippingCost === undefined && cart.length > 0) {
            showToast('Selecione uma opção de frete', 'warning');
            return;
        }
        
        // Mostra loading no botão
        checkoutBtn.classList.add('loading');
        checkoutBtn.disabled = true;
        
        // Simulação de processamento
        setTimeout(() => {
            const order = {
                id: 'ARKTOS-' + Date.now(),
                items: cart.map(item => ({
                    ...item,
                    total: item.price * item.quantity
                })),
                subtotal: cart.reduce((total, item) => total + (item.price * item.quantity), 0),
                shipping: shippingCost,
                discount: discount,
                total: cart.reduce((total, item) => total + (item.price * item.quantity), 0) + shippingCost - discount,
                date: new Date().toISOString(),
                status: 'pending',
                coupon: localStorage.getItem('arktos_applied_coupon') || null
            };
            
            // Salva o pedido
            localStorage.setItem('arktos_last_order', JSON.stringify(order));
            
            // Salva histórico de pedidos
            let orderHistory = JSON.parse(localStorage.getItem('arktos_order_history')) || [];
            orderHistory.unshift(order);
            if (orderHistory.length > 10) orderHistory = orderHistory.slice(0, 10);
            localStorage.setItem('arktos_order_history', JSON.stringify(orderHistory));
            
            // Limpa o carrinho e cupom
            localStorage.removeItem('arktos_cart');
            localStorage.removeItem('arktos_applied_coupon');
            
            // Reseta estado
            cart = [];
            discount = 0;
            shippingCost = 0;
            
            // Atualiza interface
            updateCartDisplay();
            updateSummary();
            updateCartCount();
            
            // Prepara dados para redirecionamento
            sessionStorage.setItem('arktos_checkout_data', JSON.stringify({
                orderId: order.id,
                total: order.total,
                itemsCount: order.items.reduce((sum, item) => sum + item.quantity, 0)
            }));
            
            // Simulação de redirecionamento para checkout
            showToast(`Pedido ${order.id} criado com sucesso!`, 'success');
            
            // Em um sistema real, redirecionaria para gateway de pagamento
            setTimeout(() => {
                checkoutBtn.classList.remove('loading');
                checkoutBtn.disabled = false;
                
                if (confirm(`Compra finalizada com sucesso!\n\nTotal: R$ ${order.total.toFixed(2).replace('.', ',')}\nID do Pedido: ${order.id}\n\nClique em OK para ir para a página de pedidos.`)) {
                    window.location.href = 'checkout.html'; // Página hipotética de pedidos
                }
            }, 1500);
            
        }, 1500);
    }
    
    // Funções auxiliares
    function updateQuantity(index, change, newValue) {
        if (index < 0 || index >= cart.length) {
            console.error('Índice inválido:', index);
            return;
        }
        
        let newQuantity;
        if (newValue !== undefined) {
            newQuantity = parseInt(newValue);
            if (isNaN(newQuantity) || newQuantity < 1) newQuantity = 1;
        } else {
            newQuantity = cart[index].quantity + change;
        }
        
        // Limites (1-99)
        newQuantity = Math.max(1, Math.min(99, newQuantity));
        
        if (newQuantity !== cart[index].quantity) {
            cart[index].quantity = newQuantity;
            
            // Feedback visual
            const itemEl = document.querySelector(`.cart-item[data-index="${index}"]`);
            if (itemEl) {
                itemEl.classList.add('updating');
                setTimeout(() => itemEl.classList.remove('updating'), 300);
                
                // Atualiza input
                const input = itemEl.querySelector('.quantity-input');
                if (input) {
                    input.value = newQuantity;
                }
                
                // Atualiza badge na imagem
                const badge = itemEl.querySelector('.item-quantity-badge');
                if (badge) {
                    badge.textContent = newQuantity;
                    badge.style.display = newQuantity > 1 ? 'block' : 'none';
                }
            }
            
            saveCart();
            showToast('Quantidade atualizada', 'success');
        }
    }
    
    function removeItem(index) {
        if (index < 0 || index >= cart.length) {
            console.error('Índice inválido para remover:', index);
            return;
        }
        
        const itemName = cart[index].title;
        
        if (confirm(`Remover "${itemName}" do carrinho?`)) {
            cart.splice(index, 1);
            saveCart();
            showToast(`"${itemName}" removido do carrinho`, 'success');
        }
    }
    
    function saveForLater(index) {
        const item = cart[index];
        
        let savedItems = JSON.parse(localStorage.getItem('arktos_saved_items')) || [];
        
        // Verifica se já existe
        const exists = savedItems.some(saved => saved.id === item.id && saved.size === item.size && saved.color === item.color);
        
        if (exists) {
            showToast('Este item já está salvo para depois', 'warning');
            return;
        }
        
        savedItems.push(item);
        localStorage.setItem('arktos_saved_items', JSON.stringify(savedItems));
        
        // Remove do carrinho
        cart.splice(index, 1);
        saveCart();
        
        showToast('Item salvo para compras futuras', 'success');
    }
    
    function saveCart() {
        try {
            localStorage.setItem('arktos_cart', JSON.stringify(cart));
            updateCartDisplay();
            updateSummary();
            updateCartCount();
        } catch (error) {
            console.error('Erro ao salvar carrinho:', error);
            showToast('Erro ao salvar carrinho. Tente novamente.', 'error');
        }
    }
    
    // Utilitários
    function sanitizeInput(input) {
        if (typeof input !== 'string') return '';
        const div = document.createElement('div');
        div.textContent = input;
        return div.innerHTML;
    }
    
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    function showToast(message, type = 'info') {
        // Remove toast existente
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'assertive');
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
            </div>
            <div class="toast-content">
                <span class="toast-message">${sanitizeInput(message)}</span>
            </div>
            <button class="toast-close" aria-label="Fechar notificação">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        document.body.appendChild(toast);
        
        // Anima entrada
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Auto-remove
        const autoRemove = setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 5000);
        
        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            clearTimeout(autoRemove);
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        });
        
        // Remove ao clicar fora (opcional)
        toast.addEventListener('click', (e) => {
            if (e.target === toast) {
                clearTimeout(autoRemove);
                toast.classList.remove('show');
                setTimeout(() => toast.remove(), 300);
            }
        });
    }
    
    // Inicializa toast container
    const style = document.createElement('style');
    style.textContent = `
        .toast {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #1a1a1a;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 15px;
            max-width: 350px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            border-left: 4px solid #666;
            transform: translateX(150%);
            transition: transform 0.3s ease;
            z-index: 9999;
        }
        .toast.show { transform: translateX(0); }
        .toast-success { border-left-color: #4CAF50; }
        .toast-error { border-left-color: #f44336; }
        .toast-warning { border-left-color: #ff9800; }
        .toast-info { border-left-color: #2196F3; }
        .toast-icon { font-size: 1.2rem; }
        .toast-success .toast-icon { color: #4CAF50; }
        .toast-error .toast-icon { color: #f44336; }
        .toast-warning .toast-icon { color: #ff9800; }
        .toast-info .toast-icon { color: #2196F3; }
        .toast-content { flex: 1; }
        .toast-close {
            background: transparent;
            border: none;
            color: #888;
            cursor: pointer;
            padding: 5px;
        }
        .toast-close:hover { color: white; }
    `;
    document.head.appendChild(style);
    
    // Carrega cupom salvo
    const savedCoupon = localStorage.getItem('arktos_applied_coupon');
    if (savedCoupon) {
        couponCodeInput.value = savedCoupon;
        applyCoupon();
    }
});