// checkout.js - Sistema de checkout aprimorado

class CheckoutSystem {
    constructor() {
        this.init();
    }
    
    init() {
        this.state = {
            cart: [],
            user: null,
            shippingCost: 0,
            selectedShipping: null,
            discount: 0,
            couponCode: '',
            paymentMethod: 'credit',
            orderData: null,
            currentStep: 1,
            isProcessing: false
        };
        
        this.elements = {
            userWelcome: document.getElementById('userWelcome'),
            logoutBtn: document.getElementById('logoutBtn'),
            cartCount: document.getElementById('cartCount'),
            checkoutItems: document.getElementById('checkoutItems'),
            checkoutSubtotal: document.getElementById('checkoutSubtotal'),
            checkoutShipping: document.getElementById('checkoutShipping'),
            checkoutDiscount: document.getElementById('checkoutDiscount'),
            checkoutTotal: document.getElementById('checkoutTotal'),
            confirmTotal: document.getElementById('confirmTotal'),
            totalItems: document.getElementById('totalItems'),
            applyCouponBtn: document.getElementById('applyCheckoutCoupon'),
            confirmOrderBtn: document.getElementById('confirmOrder'),
            shippingMethods: document.getElementById('shippingMethods'),
            estimatedCity: document.getElementById('estimatedCity'),
            estimatedTime: document.getElementById('estimatedTime'),
            paymentTabs: document.querySelectorAll('.payment-tab'),
            tabContents: document.querySelectorAll('.tab-content'),
            confirmationModal: document.getElementById('confirmationModal'),
            errorModal: document.getElementById('errorModal'),
            globalLoader: document.getElementById('globalLoader'),
            loaderMessage: document.getElementById('loaderMessage'),
            progressSteps: document.querySelectorAll('.progress-step')
        };
        
        this.bindEvents();
        this.initialize();
    }
    
    bindEvents() {
        // Navegação
        this.elements.logoutBtn.addEventListener('click', () => this.handleLogout());
        
        // Cupom
        this.elements.applyCouponBtn.addEventListener('click', () => this.applyCoupon());
        
        // Finalizar pedido
        this.elements.confirmOrderBtn.addEventListener('click', () => this.confirmOrder());
        
        // Métodos de pagamento
        this.elements.paymentTabs.forEach(tab => {
            tab.addEventListener('click', (e) => this.switchPaymentTab(e));
        });
        
        // Modais
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => this.closeModals());
        });
        
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) this.closeModals();
            });
        });
        
        // Validação em tempo real
        this.setupRealTimeValidation();
        
        // Formatação de campos
        this.setupFieldFormatting();
        
        // Progresso do checkout
        this.setupProgressTracking();
        
        // Retry button
        document.getElementById('retryButton')?.addEventListener('click', () => {
            this.closeModals();
            this.confirmOrder();
        });
        
        // Download nota fiscal
        document.getElementById('downloadInvoice')?.addEventListener('click', () => {
            this.downloadInvoice();
        });
        
        // Print order
        document.getElementById('printOrder')?.addEventListener('click', () => {
            window.print();
        });
        
        // View order details
        document.getElementById('viewOrderDetails')?.addEventListener('click', () => {
            this.viewOrderDetails();
        });
        
        // Close error modal
        document.getElementById('closeErrorModal')?.addEventListener('click', () => {
            this.closeModals();
        });
    }
    
    async initialize() {
        try {
            this.checkAuth();
            await this.loadCart();
            this.updateCartDisplay();
            this.updateSummary();
            await this.loadShippingMethods();
            this.updateProgress();
            
            // Preencher dados do usuário se disponíveis
            this.fillUserData();
            
            // Atualizar botão de confirmação
            this.updateConfirmButton();
        } catch (error) {
            console.error('Erro na inicialização:', error);
            this.showError('Erro ao carregar checkout', 'Não foi possível carregar sua compra. Tente novamente.');
        }
    }
    
    checkAuth() {
        const userData = localStorage.getItem('arktos_user') || sessionStorage.getItem('arktos_user');
        
        if (!userData) {
            window.location.href = 'index.html';
            return;
        }
        
        try {
            this.state.user = JSON.parse(userData);
            const userName = this.state.user.name || this.state.user.email.split('@')[0];
            this.elements.userWelcome.textContent = `Olá, ${userName}`;
            this.elements.userWelcome.title = this.state.user.email;
        } catch (e) {
            console.error('Erro ao carregar dados do usuário:', e);
        }
    }
    
    handleLogout() {
        if (confirm('Tem certeza que deseja sair?')) {
            localStorage.removeItem('arktos_user');
            sessionStorage.removeItem('arktos_user');
            localStorage.removeItem('arktos_cart');
            window.location.href = 'index.html';
        }
    }
    
    async loadCart() {
        const cartData = localStorage.getItem('arktos_cart');
        
        if (!cartData) {
            this.showNotification('Seu carrinho está vazio', 'warning');
            setTimeout(() => window.location.href = 'cart.html', 1500);
            throw new Error('Carrinho vazio');
        }
        
        try {
            this.state.cart = JSON.parse(cartData);
            
            if (this.state.cart.length === 0) {
                this.showNotification('Seu carrinho está vazio', 'warning');
                setTimeout(() => window.location.href = 'cart.html', 1500);
                throw new Error('Carrinho vazio');
            }
            
            this.updateCartCount();
        } catch (error) {
            console.error('Erro ao carregar carrinho:', error);
            this.state.cart = [];
            this.updateCartCount();
        }
    }
    
    updateCartCount() {
        const totalItems = this.state.cart.reduce((total, item) => total + item.quantity, 0);
        this.elements.cartCount.textContent = totalItems;
        this.elements.totalItems.textContent = totalItems;
    }
    
    updateCartDisplay() {
        if (!this.state.cart.length) {
            this.elements.checkoutItems.innerHTML = `
                <div class="empty-cart-message">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Seu carrinho está vazio</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        this.state.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            const colorName = item.colorName || item.color;
            
            html += `
                <div class="summary-item">
                    <div class="summary-item-image">
                        <img src="${item.image || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=200&h=250&fit=crop'}" 
                             alt="${item.title}"
                             loading="lazy">
                        <span class="item-quantity">${item.quantity}</span>
                    </div>
                    <div class="summary-item-info">
                        <div class="summary-item-title">${item.title}</div>
                        <div class="summary-item-details">
                            <span class="size">Tamanho: ${item.size}</span>
                            <span class="color">
                                Cor: 
                                <span class="color-preview" style="background-color: ${item.colorHex || '#666'}"></span>
                                ${colorName}
                            </span>
                        </div>
                        <div class="summary-item-details">
                            ${item.category ? `<span class="category">${item.category}</span>` : ''}
                        </div>
                        <div class="summary-item-price">R$ ${itemTotal.toFixed(2).replace('.', ',')}</div>
                    </div>
                </div>
            `;
        });
        
        this.elements.checkoutItems.innerHTML = html;
    }
    
    updateSummary() {
        const subtotal = this.state.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const total = subtotal + this.state.shippingCost - this.state.discount;
        
        // Formatar valores
        const formatCurrency = (value) => `R$ ${value.toFixed(2).replace('.', ',')}`;
        
        this.elements.checkoutSubtotal.textContent = formatCurrency(subtotal);
        this.elements.checkoutShipping.textContent = this.state.shippingCost === 0 ? 'Grátis' : formatCurrency(this.state.shippingCost);
        this.elements.checkoutDiscount.textContent = this.state.discount === 0 ? 'R$ 0,00' : `-${formatCurrency(this.state.discount)}`;
        this.elements.checkoutTotal.textContent = formatCurrency(total);
        this.elements.confirmTotal.textContent = formatCurrency(total);
        
        // Atualizar opções de parcelamento
        this.updateInstallments(total);
        
        // Atualizar estado do botão
        this.updateConfirmButton();
    }
    
    updateInstallments(total) {
        const installmentsSelect = document.getElementById('installments');
        if (!installmentsSelect) return;
        
        // Limpar opções existentes
        installmentsSelect.innerHTML = '';
        
        // Calcular parcelas (1-12x)
        const maxInstallments = 12;
        const minInstallmentValue = 50; // Valor mínimo por parcela
        
        for (let i = 1; i <= maxInstallments; i++) {
            const installmentValue = total / i;
            
            if (installmentValue >= minInstallmentValue) {
                const option = document.createElement('option');
                option.value = i;
                
                if (i === 1) {
                    option.textContent = `À vista: ${formatCurrency(total)}`;
                } else if (i <= 6) {
                    option.textContent = `${i}x de ${formatCurrency(installmentValue)} sem juros`;
                } else {
                    // Com juros a partir da 7ª parcela (simulação)
                    const interestRate = 0.02; // 2% ao mês
                    const valueWithInterest = total * Math.pow(1 + interestRate, i - 6);
                    const installmentWithInterest = valueWithInterest / i;
                    option.textContent = `${i}x de ${formatCurrency(installmentWithInterest)} (com juros)`;
                }
                
                installmentsSelect.appendChild(option);
            }
        }
        
        // Função auxiliar para formatação
        function formatCurrency(value) {
            return `R$ ${value.toFixed(2).replace('.', ',')}`;
        }
    }
    
    async loadShippingMethods() {
        // Mostrar loader
        const loader = this.elements.shippingMethods.querySelector('.loader');
        if (loader) loader.style.display = 'block';
        
        try {
            // Simular API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Métodos de envio baseados no subtotal
            const subtotal = this.state.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
            
            const methods = [
                {
                    id: 'pac',
                    name: 'PAC',
                    price: subtotal > 300 ? 0 : 19.90,
                    delivery: '7-10 dias úteis',
                    description: 'Entrega econômica',
                    icon: 'fas fa-truck'
                },
                {
                    id: 'sedex',
                    name: 'SEDEX',
                    price: subtotal > 500 ? 0 : 29.90,
                    delivery: '3-5 dias úteis',
                    description: 'Entrega rápida',
                    icon: 'fas fa-shipping-fast'
                },
                {
                    id: 'express',
                    name: 'Expresso',
                    price: 49.90,
                    delivery: '1-2 dias úteis',
                    description: 'Entrega mais rápida',
                    icon: 'fas fa-rocket'
                }
            ];
            
            let html = '';
            methods.forEach((method, index) => {
                const isSelected = index === 0;
                if (isSelected) {
                    this.state.selectedShipping = method;
                    this.state.shippingCost = method.price;
                }
                
                const priceDisplay = method.price === 0 ? 'Grátis' : `R$ ${method.price.toFixed(2).replace('.', ',')}`;
                
                html += `
                    <div class="shipping-method ${isSelected ? 'selected' : ''}" 
                         data-method='${JSON.stringify(method)}'>
                        <div class="checkmark"></div>
                        <div class="shipping-info">
                            <div class="shipping-name">
                                <i class="${method.icon}"></i>
                                ${method.name}
                            </div>
                            <div class="shipping-details">
                                <span>${method.description}</span>
                                <span class="shipping-price">${priceDisplay}</span>
                            </div>
                            <div class="shipping-details">
                                <span><i class="fas fa-clock"></i> Entrega: ${method.delivery}</span>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            this.elements.shippingMethods.innerHTML = html;
            
            // Adicionar eventos aos métodos de envio
            document.querySelectorAll('.shipping-method').forEach(methodEl => {
                methodEl.addEventListener('click', (e) => {
                    if (!e.target.closest('.checkmark')) return;
                    
                    const method = JSON.parse(methodEl.getAttribute('data-method'));
                    this.selectShippingMethod(method, methodEl);
                });
            });
            
            // Atualizar estimativa de cidade
            this.updateCityEstimate();
            
        } catch (error) {
            console.error('Erro ao carregar métodos de envio:', error);
            this.elements.shippingMethods.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>Não foi possível carregar os métodos de envio.</p>
                    <button class="btn-retry" onclick="checkoutSystem.loadShippingMethods()">
                        Tentar novamente
                    </button>
                </div>
            `;
        } finally {
            if (loader) loader.style.display = 'none';
        }
    }
    
    selectShippingMethod(method, element) {
        this.state.selectedShipping = method;
        this.state.shippingCost = method.price;
        
        // Atualizar seleção visual
        document.querySelectorAll('.shipping-method').forEach(el => {
            el.classList.remove('selected');
        });
        
        element.classList.add('selected');
        
        // Atualizar resumo
        this.updateSummary();
        
        // Atualizar estimativa de tempo
        this.elements.estimatedTime.textContent = method.delivery;
        
        // Avançar para próximo passo
        this.nextStep();
    }
    
    updateCityEstimate() {
        const cep = document.getElementById('cep')?.value;
        
        if (cep && cep.length === 9) {
            // Simular consulta de cidade baseada no CEP
            const isSP = cep.startsWith('01');
            const city = isSP ? 'São Paulo, SP' : 'Sua cidade';
            
            this.elements.estimatedCity.textContent = city;
        }
    }
    
    switchPaymentTab(event) {
        const tab = event.currentTarget;
        const tabId = tab.getAttribute('data-tab');
        
        // Atualizar tabs
        this.elements.paymentTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.state.paymentMethod = tabId;
        
        // Mostrar conteúdo correspondente
        this.elements.tabContents.forEach(content => {
            content.classList.remove('active');
            if (content.id === `${tabId}Tab`) {
                content.classList.add('active');
            }
        });
        
        // Atualizar preview do cartão
        if (tabId === 'credit') {
            this.updateCardPreview();
        }
        
        // Avançar para próximo passo
        this.nextStep();
    }
    
    updateCardPreview() {
        const cardNumber = document.getElementById('cardNumber')?.value || '**** **** **** ****';
        const cardName = document.getElementById('cardName')?.value || 'SEU NOME';
        const cardExpiry = document.getElementById('cardExpiry')?.value || 'MM/AA';
        
        // Atualizar display
        const cardNumberDisplay = document.getElementById('cardNumberDisplay');
        const cardNameDisplay = document.getElementById('cardNameDisplay');
        const cardExpiryDisplay = document.getElementById('cardExpiryDisplay');
        
        if (cardNumberDisplay) {
            // Manter apenas os últimos 4 dígitos visíveis
            const lastFour = cardNumber.replace(/\s/g, '').slice(-4);
            const masked = '**** **** **** ' + lastFour;
            cardNumberDisplay.textContent = masked || '**** **** **** ****';
        }
        
        if (cardNameDisplay) {
            cardNameDisplay.textContent = cardName.toUpperCase() || 'SEU NOME';
        }
        
        if (cardExpiryDisplay) {
            cardExpiryDisplay.textContent = cardExpiry || 'MM/AA';
        }
        
        // Detectar bandeira do cartão
        this.detectCardBrand(cardNumber);
    }
    
    detectCardBrand(cardNumber) {
        const cleanNumber = cardNumber.replace(/\s/g, '');
        let brand = 'generic';
        
        if (/^4/.test(cleanNumber)) {
            brand = 'visa';
        } else if (/^5[1-5]/.test(cleanNumber)) {
            brand = 'mastercard';
        } else if (/^3[47]/.test(cleanNumber)) {
            brand = 'amex';
        }
        
        // Atualizar ícone no preview
        const cardType = document.querySelector('.card-type i');
        if (cardType) {
            cardType.className = `fab fa-cc-${brand}`;
        }
    }
    
    setupRealTimeValidation() {
        // CEP - Auto-completar endereço
        const cepInput = document.getElementById('cep');
        if (cepInput) {
            cepInput.addEventListener('blur', async () => {
                const cep = cepInput.value.replace(/\D/g, '');
                
                if (cep.length === 8) {
                    await this.fetchAddressByCEP(cep);
                    this.updateCityEstimate();
                }
            });
        }
        
        // Cartão de crédito - Preview em tempo real
        const cardInputs = ['cardNumber', 'cardName', 'cardExpiry'];
        cardInputs.forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('input', () => this.updateCardPreview());
            }
        });
        
        // Validação de formulário
        const validateForm = () => {
            this.updateConfirmButton();
        };
        
        // Adicionar eventos de input em todos os campos obrigatórios
        document.querySelectorAll('input[required], select[required]').forEach(input => {
            input.addEventListener('input', validateForm);
            input.addEventListener('change', validateForm);
        });
        
        // Termos de serviço
        const termsCheckbox = document.getElementById('termsAgreement');
        if (termsCheckbox) {
            termsCheckbox.addEventListener('change', validateForm);
        }
    }
    
    async fetchAddressByCEP(cep) {
        if (!cep || cep.length !== 8) return;
        
        this.showLoader('Buscando endereço...');
        
        try {
            // Usar ViaCEP
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data = await response.json();
            
            if (!data.erro) {
                // Preencher campos automaticamente
                document.getElementById('address').value = data.logradouro || '';
                document.getElementById('neighborhood').value = data.bairro || '';
                document.getElementById('city').value = data.localidade || '';
                document.getElementById('state').value = data.uf || '';
                
                // Focar no campo número
                document.getElementById('number').focus();
                
                this.showNotification('Endereço preenchido automaticamente!', 'success');
            } else {
                this.showNotification('CEP não encontrado', 'warning');
            }
        } catch (error) {
            console.error('Erro ao buscar CEP:', error);
            this.showNotification('Erro ao buscar endereço', 'error');
        } finally {
            this.hideLoader();
        }
    }
    
    setupFieldFormatting() {
        // Formatar CEP
        document.getElementById('cep')?.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length > 5) {
                value = value.substring(0, 5) + '-' + value.substring(5, 8);
            }
            
            e.target.value = value;
        });
        
        // Formatar telefone
        document.getElementById('phone')?.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length > 11) value = value.substring(0, 11);
            
            if (value.length > 10) {
                value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
            } else if (value.length > 6) {
                value = value.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
            } else if (value.length > 2) {
                value = value.replace(/(\d{2})(\d{0,5})/, '($1) $2');
            } else if (value.length > 0) {
                value = value.replace(/(\d{0,2})/, '($1');
            }
            
            e.target.value = value;
        });
        
        // Formatar número do cartão
        document.getElementById('cardNumber')?.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            let formatted = '';
            
            for (let i = 0; i < value.length; i++) {
                if (i > 0 && i % 4 === 0) formatted += ' ';
                formatted += value[i];
            }
            
            e.target.value = formatted.substring(0, 19);
        });
        
        // Formatar validade do cartão
        document.getElementById('cardExpiry')?.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            
            e.target.value = value.substring(0, 5);
        });
    }
    
    setupProgressTracking() {
        // Observar scroll para atualizar progresso
        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const currentScroll = window.scrollY;
            
            if (Math.abs(currentScroll - lastScroll) > 50) {
                this.updateProgress();
                lastScroll = currentScroll;
            }
        });
        
        // Atualizar progresso ao interagir com formulários
        document.querySelectorAll('.checkout-section').forEach(section => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const sectionId = entry.target.id;
                        this.updateStepFromSection(sectionId);
                    }
                });
            }, { threshold: 0.5 });
            
            observer.observe(section);
        });
    }
    
    updateStepFromSection(sectionId) {
        let step = 1;
        
        switch(sectionId) {
            case 'addressSection':
                step = 1;
                break;
            case 'shippingSection':
                step = 2;
                break;
            case 'paymentSection':
                step = 3;
                break;
        }
        
        if (step !== this.state.currentStep) {
            this.state.currentStep = step;
            this.updateProgress();
        }
    }
    
    updateProgress() {
        this.elements.progressSteps.forEach((step, index) => {
            const stepNumber = parseInt(step.getAttribute('data-step'));
            
            if (stepNumber < this.state.currentStep) {
                step.classList.add('completed');
                step.classList.remove('active');
            } else if (stepNumber === this.state.currentStep) {
                step.classList.add('active');
                step.classList.remove('completed');
            } else {
                step.classList.remove('active', 'completed');
            }
        });
    }
    
    nextStep() {
        if (this.state.currentStep < 4) {
            this.state.currentStep++;
            this.updateProgress();
            
            // Scroll para a próxima seção
            const sections = ['addressSection', 'shippingSection', 'paymentSection'];
            const nextSection = document.getElementById(sections[this.state.currentStep - 1]);
            
            if (nextSection) {
                nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }
    
    fillUserData() {
        if (!this.state.user) return;
        
        // Preencher dados básicos
        if (this.state.user.name) {
            document.getElementById('name').value = this.state.user.name;
        }
        
        if (this.state.user.email) {
            document.getElementById('email').value = this.state.user.email;
        }
        
        // Tentar carregar endereço salvo
        const savedAddress = localStorage.getItem('arktos_user_address');
        if (savedAddress) {
            try {
                const address = JSON.parse(savedAddress);
                Object.keys(address).forEach(key => {
                    const element = document.getElementById(key);
                    if (element) {
                        element.value = address[key];
                    }
                });
            } catch (e) {
                console.error('Erro ao carregar endereço salvo:', e);
            }
        }
    }
    
    updateConfirmButton() {
        const isValid = this.validateForms();
        const button = this.elements.confirmOrderBtn;
        
        if (isValid) {
            button.disabled = false;
            button.title = 'Clique para finalizar sua compra';
        } else {
            button.disabled = true;
            button.title = 'Preencha todos os campos obrigatórios';
        }
    }
    
    validateForms() {
        // Validar informações pessoais
        const requiredFields = [
            'name', 'email', 'phone', 'cep', 
            'address', 'number', 'neighborhood', 
            'city', 'state'
        ];
        
        for (const fieldId of requiredFields) {
            const field = document.getElementById(fieldId);
            if (!field || !field.value.trim()) {
                return false;
            }
        }
        
        // Validar e-mail
        const email = document.getElementById('email').value;
        if (!this.isValidEmail(email)) {
            return false;
        }
        
        // Validar CEP
        const cep = document.getElementById('cep').value.replace(/\D/g, '');
        if (cep.length !== 8) {
            return false;
        }
        
        // Validar telefone
        const phone = document.getElementById('phone').value.replace(/\D/g, '');
        if (phone.length < 10) {
            return false;
        }
        
        // Validar termos
        const terms = document.getElementById('termsAgreement');
        if (!terms || !terms.checked) {
            return false;
        }
        
        // Validar método de pagamento
        if (this.state.paymentMethod === 'credit') {
            const cardFields = ['cardNumber', 'cardName', 'cardExpiry', 'cardCVC'];
            for (const fieldId of cardFields) {
                const field = document.getElementById(fieldId);
                if (!field || !field.value.trim()) {
                    return false;
                }
            }
            
            // Validar número do cartão (pelo menos 16 dígitos)
            const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
            if (cardNumber.length < 16) {
                return false;
            }
            
            // Validar validade (MM/AA)
            const expiry = document.getElementById('cardExpiry').value;
            if (!/^\d{2}\/\d{2}$/.test(expiry)) {
                return false;
            }
            
            // Validar CVC (3 ou 4 dígitos)
            const cvc = document.getElementById('cardCVC').value;
            if (!/^\d{3,4}$/.test(cvc)) {
                return false;
            }
        }
        
        return true;
    }
    
    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    async applyCoupon() {
        const couponInput = document.getElementById('checkoutCoupon');
        const code = couponInput.value.trim().toUpperCase();
        
        if (!code) {
            this.showNotification('Digite um código de cupom', 'warning');
            couponInput.focus();
            return;
        }
        
        this.showLoader('Validando cupom...');
        
        try {
            // Simular validação do cupom
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            const validCoupons = {
                'ARKTOS10': {
                    type: 'percentage',
                    value: 0.10,
                    minPurchase: 0,
                    message: '10% de desconto aplicado!'
                },
                'ARKTOS20': {
                    type: 'percentage',
                    value: 0.20,
                    minPurchase: 500,
                    message: '20% de desconto aplicado!'
                },
                'FRETEGRATIS': {
                    type: 'shipping',
                    value: 0,
                    message: 'Frete grátis ativado!'
                },
                'PIX5': {
                    type: 'pix_bonus',
                    value: 0.05,
                    message: '5% extra para pagamento via PIX!'
                }
            };
            
            if (validCoupons.hasOwnProperty(code)) {
                const coupon = validCoupons[code];
                const subtotal = this.state.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
                
                // Verificar condições
                if (coupon.minPurchase > 0 && subtotal < coupon.minPurchase) {
                    this.showNotification(`Este cupom requer compra mínima de R$ ${coupon.minPurchase.toFixed(2).replace('.', ',')}`, 'warning');
                    return;
                }
                
                this.state.couponCode = code;
                
                switch (coupon.type) {
                    case 'percentage':
                        this.state.discount = subtotal * coupon.value;
                        break;
                    case 'shipping':
                        this.state.shippingCost = 0;
                        this.state.discount = 0;
                        break;
                    case 'pix_bonus':
                        // Bonus será aplicado apenas se escolher PIX
                        if (this.state.paymentMethod === 'pix') {
                            this.state.discount = subtotal * coupon.value;
                        }
                        break;
                }
                
                // Feedback visual
                couponInput.classList.add('success');
                this.elements.applyCouponBtn.disabled = true;
                this.elements.applyCouponBtn.innerHTML = '<i class="fas fa-check"></i> Aplicado';
                
                this.showNotification(coupon.message, 'success');
                this.updateSummary();
                
            } else {
                this.showNotification('Cupom inválido ou expirado', 'error');
                couponInput.classList.add('error');
                
                // Remover classe de erro após 2 segundos
                setTimeout(() => {
                    couponInput.classList.remove('error');
                }, 2000);
            }
            
        } catch (error) {
            console.error('Erro ao aplicar cupom:', error);
            this.showNotification('Erro ao validar cupom', 'error');
        } finally {
            this.hideLoader();
        }
    }
    
    async confirmOrder() {
        if (this.state.isProcessing) return;
        
        // Validar formulários
        if (!this.validateForms()) {
            this.showNotification('Preencha todos os campos obrigatórios corretamente', 'warning');
            this.scrollToFirstError();
            return;
        }
        
        // Confirmar com o usuário
        if (!confirm('Confirmar finalização do pedido?')) {
            return;
        }
        
        this.state.isProcessing = true;
        this.showLoader('Processando seu pedido...');
        
        try {
            // Coletar dados do pedido
            const orderData = this.collectOrderData();
            
            // Simular processamento
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Criar ID do pedido
            const orderId = 'ARK' + Date.now().toString().slice(-8);
            orderData.id = orderId;
            orderData.status = 'processing';
            orderData.createdAt = new Date().toISOString();
            
            // Salvar pedido
            this.saveOrder(orderData);
            
            // Limpar carrinho
            this.clearCart();
            
            // Mostrar confirmação
            this.showConfirmation(orderData);
            
        } catch (error) {
            console.error('Erro ao processar pedido:', error);
            this.showError('Erro no Processamento', 'Ocorreu um erro ao processar seu pedido. Por favor, tente novamente.');
        } finally {
            this.state.isProcessing = false;
            this.hideLoader();
        }
    }
    
    collectOrderData() {
        const subtotal = this.state.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const total = subtotal + this.state.shippingCost - this.state.discount;
        
        // Coletar dados do endereço
        const addressData = {};
        ['name', 'email', 'phone', 'cep', 'address', 'number', 'complement', 
         'neighborhood', 'city', 'state', 'deliveryNotes'].forEach(field => {
            const element = document.getElementById(field);
            if (element) {
                addressData[field] = element.value.trim();
            }
        });
        
        // Salvar endereço para uso futuro
        localStorage.setItem('arktos_user_address', JSON.stringify(addressData));
        
        return {
            items: [...this.state.cart],
            shipping: this.state.selectedShipping,
            paymentMethod: this.state.paymentMethod,
            address: addressData,
            subtotal: subtotal,
            shippingCost: this.state.shippingCost,
            discount: this.state.discount,
            coupon: this.state.couponCode || null,
            total: total,
            user: {
                id: this.state.user?.id,
                email: this.state.user?.email,
                name: this.state.user?.name
            }
        };
    }
    
    saveOrder(orderData) {
        try {
            // Obter pedidos existentes
            const existingOrders = JSON.parse(localStorage.getItem('arktos_orders') || '[]');
            
            // Adicionar novo pedido
            existingOrders.unshift(orderData);
            
            // Manter apenas os últimos 50 pedidos
            if (existingOrders.length > 50) {
                existingOrders.splice(50);
            }
            
            // Salvar no localStorage
            localStorage.setItem('arktos_orders', JSON.stringify(existingOrders));
            
            // Enviar para "API" (simulação)
            this.sendOrderToAPI(orderData);
            
        } catch (error) {
            console.error('Erro ao salvar pedido:', error);
        }
    }
    
    async sendOrderToAPI(orderData) {
        // Em um sistema real, enviaria para o backend
        console.log('Pedido enviado para API:', orderData);
        
        // Simular envio
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Retornar sucesso (simulação)
        return { success: true, orderId: orderData.id };
    }
    
    clearCart() {
        localStorage.removeItem('arktos_cart');
        this.state.cart = [];
        this.updateCartCount();
        this.updateCartDisplay();
    }
    
    showConfirmation(orderData) {
        // Preencher dados do modal
        document.getElementById('orderNumber').textContent = orderData.id;
        document.getElementById('orderTotal').textContent = 
            `R$ ${orderData.total.toFixed(2).replace('.', ',')}`;
        
        // Atualizar tempo de entrega estimado
        const deliveryTime = orderData.shipping?.delivery || '3-5 dias úteis';
        document.getElementById('modalDeliveryTime').textContent = deliveryTime;
        
        // Mostrar modal
        this.elements.confirmationModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        // Rolar para o topo
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Atualizar passo final
        this.state.currentStep = 4;
        this.updateProgress();
        
        // Enviar dados para analytics (simulação)
        this.trackOrderConfirmation(orderData);
    }
    
    trackOrderConfirmation(orderData) {
        // Simular envio para Google Analytics
        console.log('Evento de conversão:', {
            transaction_id: orderData.id,
            value: orderData.total,
            currency: 'BRL',
            items: orderData.items.map(item => ({
                id: item.id,
                name: item.title,
                price: item.price,
                quantity: item.quantity
            }))
        });
    }
    
    closeModals() {
        // Fechar todos os modais
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.classList.add('hidden');
        });
        
        // Restaurar scroll do body
        document.body.style.overflow = '';
    }
    
    showError(title, message) {
        document.getElementById('errorTitle').textContent = title;
        document.getElementById('errorMessage').textContent = message;
        this.elements.errorModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
    
    showLoader(message = 'Carregando...') {
        if (this.elements.loaderMessage) {
            this.elements.loaderMessage.textContent = message;
        }
        this.elements.globalLoader.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
    
    hideLoader() {
        this.elements.globalLoader.classList.add('hidden');
        document.body.style.overflow = '';
    }
    
    showNotification(message, type = 'info') {
        // Criar notificação
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 
                              type === 'error' ? 'exclamation-circle' : 
                              type === 'warning' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        `;
        
        // Adicionar ao body
        document.body.appendChild(notification);
        
        // Animação de entrada
        setTimeout(() => notification.classList.add('show'), 10);
        
        // Fechar notificação
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });
        
        // Auto-remover após 5 segundos
        setTimeout(() => {
            if (notification.parentNode) {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }
    
    scrollToFirstError() {
        const firstError = document.querySelector('.error-message:not([style*="display: none"])');
        if (firstError) {
            firstError.closest('.form-group')?.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
            
            // Adicionar destaque temporário
            const input = firstError.previousElementSibling;
            if (input) {
                input.classList.add('error-highlight');
                setTimeout(() => input.classList.remove('error-highlight'), 2000);
            }
        }
    }
    
    downloadInvoice() {
        // Simular download da nota fiscal
        this.showNotification('Preparando nota fiscal...', 'info');
        
        setTimeout(() => {
            const invoiceContent = `
                =================================
                NOTA FISCAL ARKTOS
                =================================
                Pedido: ${this.state.orderData?.id || 'ARK000000'}
                Data: ${new Date().toLocaleDateString('pt-BR')}
                Cliente: ${document.getElementById('name')?.value || 'Cliente'}
                =================================
                ITENS:
                ${this.state.cart.map(item => 
                    `${item.quantity}x ${item.title} - R$ ${(item.price * item.quantity).toFixed(2)}`
                ).join('\n')}
                =================================
                SUBTOTAL: R$ ${(this.state.orderData?.subtotal || 0).toFixed(2)}
                FRETE: R$ ${(this.state.orderData?.shippingCost || 0).toFixed(2)}
                DESCONTO: R$ ${(this.state.orderData?.discount || 0).toFixed(2)}
                TOTAL: R$ ${(this.state.orderData?.total || 0).toFixed(2)}
                =================================
                Obrigado por comprar na ARKTOS!
                =================================
            `;
            
            const blob = new Blob([invoiceContent], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `nota-fiscal-${this.state.orderData?.id || 'ARKTOS'}.txt`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showNotification('Nota fiscal baixada com sucesso!', 'success');
        }, 1000);
    }
    
    viewOrderDetails() {
        // Redirecionar para página de pedidos
        window.location.href = 'account.html#orders';
    }
}

// Inicializar o sistema quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.checkoutSystem = new CheckoutSystem();
});

// Adicionar estilos para notificações
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        position: fixed;
        top: 100px;
        right: 20px;
        background: rgba(26, 26, 26, 0.95);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 15px 20px;
        display: flex;
        align-items: center;
        gap: 15px;
        min-width: 300px;
        max-width: 400px;
        z-index: 10001;
        transform: translateX(400px);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        backdrop-filter: blur(10px);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification-success {
        border-left: 4px solid #00cc88;
    }
    
    .notification-error {
        border-left: 4px solid #ff4757;
    }
    
    .notification-warning {
        border-left: 4px solid #ffa502;
    }
    
    .notification-info {
        border-left: 4px solid #2ed573;
    }
    
    .notification i {
        font-size: 1.5rem;
        flex-shrink: 0;
    }
    
    .notification-success i {
        color: #00cc88;
    }
    
    .notification-error i {
        color: #ff4757;
    }
    
    .notification-warning i {
        color: #ffa502;
    }
    
    .notification-info i {
        color: #2ed573;
    }
    
    .notification span {
        color: #ffffff;
        font-size: 14px;
        line-height: 1.4;
        flex: 1;
    }
    
    .notification-close {
        background: transparent;
        border: none;
        color: #888888;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.3s ease;
    }
    
    .notification-close:hover {
        color: #ffffff;
        background: rgba(255, 255, 255, 0.1);
    }
    
    .error-highlight {
        animation: pulse 1s infinite;
    }
    
    @keyframes pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(255, 71, 87, 0.4); }
        50% { box-shadow: 0 0 0 4px rgba(255, 71, 87, 0); }
    }
    
    .btn-retry {
        background: rgba(255, 107, 107, 0.1);
        border: 1px solid rgba(255, 107, 107, 0.3);
        color: #ff6b6b;
        padding: 8px 16px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 600;
        transition: all 0.3s ease;
        margin-top: 10px;
    }
    
    .btn-retry:hover {
        background: rgba(255, 107, 107, 0.2);
    }
    
    .btn-outline {
        background: transparent;
        border: 2px solid rgba(255, 255, 255, 0.2);
        color: #ffffff;
        padding: 10px 20px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        margin: 5px;
    }
    
    .btn-outline:hover {
        border-color: #ffffff;
        background: rgba(255, 255, 255, 0.05);
    }
    
    .loader-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10002;
        backdrop-filter: blur(5px);
    }
    
    .loader-content {
        text-align: center;
        color: white;
    }
    
    .loader-content .loader {
        width: 60px;
        height: 60px;
        border: 4px solid rgba(255, 255, 255, 0.1);
        border-top: 4px solid #ff6b6b;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin: 0 auto 20px;
    }
    
    .loader-content p {
        font-size: 16px;
        font-weight: 500;
        margin: 0;
    }
`;

document.head.appendChild(notificationStyles);