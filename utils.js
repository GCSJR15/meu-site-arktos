// utils.js - Funções utilitárias para o Sistema ARKTOS
// Versão: 2.0.0
// Data: 2024

class ArktosUtils {
    // ============ FORMATADORES ============
    
    /**
     * Formata valor para moeda brasileira
     * @param {number} value - Valor numérico
     * @param {boolean} showSymbol - Mostrar símbolo R$
     * @returns {string} Valor formatado
     */
    static formatCurrency(value, showSymbol = true) {
        if (isNaN(value)) return 'R$ 0,00';
        
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    }
    
    /**
     * Formata número com separadores
     * @param {number} value - Valor numérico
     * @param {number} decimals - Casas decimais
     * @returns {string} Número formatado
     */
    static formatNumber(value, decimals = 2) {
        return new Intl.NumberFormat('pt-BR', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(value);
    }
    
    /**
     * Formata CEP brasileiro
     * @param {string} cep - CEP (com ou sem formatação)
     * @returns {string} CEP formatado (XXXXX-XXX)
     */
    static formatCEP(cep) {
        const cleaned = cep.replace(/\D/g, '');
        if (cleaned.length !== 8) return cep;
        return cleaned.replace(/(\d{5})(\d{3})/, '$1-$2');
    }
    
    /**
     * Formata telefone brasileiro
     * @param {string} phone - Número de telefone
     * @returns {string} Telefone formatado
     */
    static formatPhone(phone) {
        const cleaned = phone.replace(/\D/g, '');
        
        if (cleaned.length === 11) {
            return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
        } else if (cleaned.length === 10) {
            return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
        } else if (cleaned.length === 9) {
            return cleaned.replace(/(\d{5})(\d{4})/, '$1-$2');
        } else if (cleaned.length === 8) {
            return cleaned.replace(/(\d{4})(\d{4})/, '$1-$2');
        }
        
        return phone;
    }
    
    /**
     * Formata CPF
     * @param {string} cpf - Número do CPF
     * @returns {string} CPF formatado
     */
    static formatCPF(cpf) {
        const cleaned = cpf.replace(/\D/g, '');
        if (cleaned.length !== 11) return cpf;
        return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }
    
    /**
     * Formata CNPJ
     * @param {string} cnpj - Número do CNPJ
     * @returns {string} CNPJ formatado
     */
    static formatCNPJ(cnpj) {
        const cleaned = cnpj.replace(/\D/g, '');
        if (cleaned.length !== 14) return cnpj;
        return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    }
    
    /**
     * Formata data
     * @param {Date|string} date - Data a ser formatada
     * @param {string} format - Formato (date, datetime, time, relative)
     * @returns {string} Data formatada
     */
    static formatDate(date, format = 'date') {
        const d = date instanceof Date ? date : new Date(date);
        
        if (isNaN(d.getTime())) return 'Data inválida';
        
        switch (format) {
            case 'date':
                return d.toLocaleDateString('pt-BR');
            case 'datetime':
                return d.toLocaleString('pt-BR');
            case 'time':
                return d.toLocaleTimeString('pt-BR');
            case 'iso':
                return d.toISOString();
            case 'relative':
                return this.getRelativeTime(d);
            default:
                return d.toLocaleDateString('pt-BR');
        }
    }
    
    // ============ VALIDADORES ============
    
    /**
     * Valida email
     * @param {string} email - Email a ser validado
     * @returns {boolean} True se válido
     */
    static isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    /**
     * Valida CEP brasileiro
     * @param {string} cep - CEP a ser validado
     * @returns {boolean} True se válido
     */
    static isValidCEP(cep) {
        return /^\d{5}-?\d{3}$/.test(cep);
    }
    
    /**
     * Valida CPF
     * @param {string} cpf - CPF a ser validado
     * @returns {boolean} True se válido
     */
    static isValidCPF(cpf) {
        cpf = cpf.replace(/\D/g, '');
        
        if (cpf.length !== 11) return false;
        if (/^(\d)\1{10}$/.test(cpf)) return false;
        
        let sum = 0;
        for (let i = 0; i < 9; i++) {
            sum += parseInt(cpf.charAt(i)) * (10 - i);
        }
        
        let remainder = 11 - (sum % 11);
        if (remainder === 10 || remainder === 11) remainder = 0;
        if (remainder !== parseInt(cpf.charAt(9))) return false;
        
        sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += parseInt(cpf.charAt(i)) * (11 - i);
        }
        
        remainder = 11 - (sum % 11);
        if (remainder === 10 || remainder === 11) remainder = 0;
        if (remainder !== parseInt(cpf.charAt(10))) return false;
        
        return true;
    }
    
    /**
     * Valida CNPJ
     * @param {string} cnpj - CNPJ a ser validado
     * @returns {boolean} True se válido
     */
    static isValidCNPJ(cnpj) {
        cnpj = cnpj.replace(/\D/g, '');
        
        if (cnpj.length !== 14) return false;
        if (/^(\d)\1{13}$/.test(cnpj)) return false;
        
        // Validação do primeiro dígito verificador
        let length = cnpj.length - 2;
        let numbers = cnpj.substring(0, length);
        const digits = cnpj.substring(length);
        let sum = 0;
        let pos = length - 7;
        
        for (let i = length; i >= 1; i--) {
            sum += numbers.charAt(length - i) * pos--;
            if (pos < 2) pos = 9;
        }
        
        let result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
        if (result !== parseInt(digits.charAt(0))) return false;
        
        // Validação do segundo dígito verificador
        length = length + 1;
        numbers = cnpj.substring(0, length);
        sum = 0;
        pos = length - 7;
        
        for (let i = length; i >= 1; i--) {
            sum += numbers.charAt(length - i) * pos--;
            if (pos < 2) pos = 9;
        }
        
        result = sum % 11 < 2 ? 0 : 11 - (sum % 11);
        if (result !== parseInt(digits.charAt(1))) return false;
        
        return true;
    }
    
    /**
     * Valida telefone brasileiro
     * @param {string} phone - Telefone a ser validado
     * @returns {boolean} True se válido
     */
    static isValidPhone(phone) {
        const cleaned = phone.replace(/\D/g, '');
        return cleaned.length >= 10 && cleaned.length <= 11;
    }
    
    // ============ NOTIFICAÇÕES ============
    
    /**
     * Mostra notificação toast
     * @param {string} message - Mensagem
     * @param {string} type - Tipo (success, error, warning, info)
     * @param {number} duration - Duração em ms
     * @param {string} position - Posição (top-right, top-left, bottom-right, bottom-left)
     */
    static showNotification(message, type = 'success', duration = 5000, position = 'top-right') {
        this._ensureNotificationStyles();
        
        // Remove notificações antigas
        const existing = document.querySelectorAll('.arktos-notification');
        if (existing.length > 3) {
            existing[0].remove();
        }
        
        // Cria notificação
        const notification = document.createElement('div');
        notification.className = `arktos-notification arktos-notification-${type} arktos-notification-${position}`;
        notification.style.animation = 'arktos-notification-slideIn 0.3s ease';
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        
        notification.innerHTML = `
            <div class="arktos-notification-content">
                <i class="${icons[type]}"></i>
                <span>${message}</span>
                <button class="arktos-notification-close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Botão de fechar
        const closeBtn = notification.querySelector('.arktos-notification-close');
        closeBtn.addEventListener('click', () => this._removeNotification(notification));
        
        // Remove automático
        if (duration > 0) {
            setTimeout(() => this._removeNotification(notification), duration);
        }
        
        return notification;
    }
    
    /**
     * Remove notificação
     * @private
     */
    static _removeNotification(notification) {
        if (!notification || !notification.parentNode) return;
        
        notification.style.animation = 'arktos-notification-slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }
    
    /**
     * Garante que os estilos das notificações existem
     * @private
     */
    static _ensureNotificationStyles() {
        if (document.querySelector('#arktos-notification-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'arktos-notification-styles';
        style.textContent = `
            .arktos-notification {
                position: fixed;
                background: rgba(26, 26, 26, 0.95);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 8px;
                padding: 15px 20px;
                color: #ffffff;
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                font-size: 14px;
                z-index: 99999;
                box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
                backdrop-filter: blur(10px);
                max-width: 400px;
                min-width: 300px;
            }
            
            .arktos-notification-top-right {
                top: 20px;
                right: 20px;
            }
            
            .arktos-notification-top-left {
                top: 20px;
                left: 20px;
            }
            
            .arktos-notification-bottom-right {
                bottom: 20px;
                right: 20px;
            }
            
            .arktos-notification-bottom-left {
                bottom: 20px;
                left: 20px;
            }
            
            .arktos-notification-success {
                border-left: 4px solid #10B981;
            }
            
            .arktos-notification-error {
                border-left: 4px solid #EF4444;
            }
            
            .arktos-notification-warning {
                border-left: 4px solid #F59E0B;
            }
            
            .arktos-notification-info {
                border-left: 4px solid #3B82F6;
            }
            
            .arktos-notification-content {
                display: flex;
                align-items: center;
                gap: 12px;
            }
            
            .arktos-notification-content i:first-child {
                font-size: 1.2rem;
                flex-shrink: 0;
            }
            
            .arktos-notification-success .arktos-notification-content i:first-child {
                color: #10B981;
            }
            
            .arktos-notification-error .arktos-notification-content i:first-child {
                color: #EF4444;
            }
            
            .arktos-notification-warning .arktos-notification-content i:first-child {
                color: #F59E0B;
            }
            
            .arktos-notification-info .arktos-notification-content i:first-child {
                color: #3B82F6;
            }
            
            .arktos-notification-content span {
                flex: 1;
                line-height: 1.4;
            }
            
            .arktos-notification-close {
                background: transparent;
                border: none;
                color: #9CA3AF;
                cursor: pointer;
                padding: 5px;
                border-radius: 4px;
                transition: all 0.2s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            
            .arktos-notification-close:hover {
                color: #ffffff;
                background: rgba(255, 255, 255, 0.1);
            }
            
            @keyframes arktos-notification-slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes arktos-notification-slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            
            .arktos-notification-top-left,
            .arktos-notification-bottom-left {
                animation-name: arktos-notification-slideInLeft;
            }
            
            @keyframes arktos-notification-slideInLeft {
                from { transform: translateX(-100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // ============ LOADING OVERLAY ============
    
    /**
     * Cria overlay de loading
     * @param {string} message - Mensagem do loading
     * @returns {object} Objeto com métodos de controle
     */
    static createLoadingOverlay(message = 'Carregando...') {
        this._ensureLoadingStyles();
        
        const overlay = document.createElement('div');
        overlay.className = 'arktos-loading-overlay';
        
        overlay.innerHTML = `
            <div class="arktos-loading-content">
                <div class="arktos-loading-spinner">
                    <div class="arktos-loading-spinner-inner"></div>
                </div>
                <div class="arktos-loading-text">${message}</div>
            </div>
        `;
        
        const controller = {
            element: overlay,
            
            show: function() {
                document.body.appendChild(this.element);
                document.body.style.overflow = 'hidden';
            },
            
            hide: function() {
                if (this.element.parentNode) {
                    this.element.remove();
                    document.body.style.overflow = '';
                }
            },
            
            updateMessage: function(newMessage) {
                const textEl = this.element.querySelector('.arktos-loading-text');
                if (textEl) {
                    textEl.textContent = newMessage;
                }
            },
            
            setProgress: function(percent) {
                const spinner = this.element.querySelector('.arktos-loading-spinner-inner');
                if (spinner) {
                    spinner.style.background = `
                        conic-gradient(
                            #3B82F6 ${percent}%,
                            rgba(59, 130, 246, 0.1) ${percent}%
                        )
                    `;
                }
            }
        };
        
        return controller;
    }
    
    /**
     * Garante que os estilos do loading existem
     * @private
     */
    static _ensureLoadingStyles() {
        if (document.querySelector('#arktos-loading-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'arktos-loading-styles';
        style.textContent = `
            .arktos-loading-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.85);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 99998;
                backdrop-filter: blur(5px);
            }
            
            .arktos-loading-content {
                text-align: center;
                padding: 40px;
                background: rgba(26, 26, 26, 0.95);
                border-radius: 16px;
                border: 1px solid rgba(255, 255, 255, 0.1);
                min-width: 300px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            }
            
            .arktos-loading-spinner {
                width: 60px;
                height: 60px;
                border-radius: 50%;
                background: rgba(59, 130, 246, 0.1);
                margin: 0 auto 20px;
                position: relative;
            }
            
            .arktos-loading-spinner-inner {
                position: absolute;
                top: 3px;
                left: 3px;
                right: 3px;
                bottom: 3px;
                border-radius: 50%;
                background: conic-gradient(#3B82F6 0%, rgba(59, 130, 246, 0.1) 0%);
                animation: arktos-loading-rotate 1s linear infinite;
            }
            
            .arktos-loading-text {
                color: #ffffff;
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                font-size: 15px;
                font-weight: 500;
                letter-spacing: 0.5px;
            }
            
            @keyframes arktos-loading-rotate {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // ============ CALCULADORAS ============
    
    /**
     * Calcula valor das parcelas
     * @param {number} total - Valor total
     * @param {number} installments - Número de parcelas
     * @param {number} interestRate - Taxa de juros mensal (%)
     * @returns {object} Objeto com detalhes
     */
    static calculateInstallments(total, installments = 10, interestRate = 0) {
        if (interestRate <= 0) {
            const installmentValue = total / installments;
            return {
                installmentValue,
                total,
                totalWithInterest: total,
                interestRate: 0,
                installments,
                interestAmount: 0
            };
        }
        
        const monthlyRate = interestRate / 100;
        const installmentValue = total * monthlyRate / (1 - Math.pow(1 + monthlyRate, -installments));
        const totalWithInterest = installmentValue * installments;
        
        return {
            installmentValue,
            total,
            totalWithInterest,
            interestRate,
            installments,
            interestAmount: totalWithInterest - total
        };
    }
    
    /**
     * Calcula idade a partir da data de nascimento
     * @param {Date|string} birthdate - Data de nascimento
     * @returns {number} Idade
     */
    static calculateAge(birthdate) {
        const today = new Date();
        const birthDate = new Date(birthdate);
        
        if (isNaN(birthDate.getTime())) return 0;
        
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        return age;
    }
    
    /**
     * Obtém tempo relativo (há x tempo)
     * @param {Date} date - Data
     * @returns {string} Tempo relativo
     */
    static getRelativeTime(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffSec = Math.floor(diffMs / 1000);
        const diffMin = Math.floor(diffSec / 60);
        const diffHour = Math.floor(diffMin / 60);
        const diffDay = Math.floor(diffHour / 24);
        
        if (diffSec < 60) return 'agora mesmo';
        if (diffMin < 60) return `há ${diffMin} minuto${diffMin !== 1 ? 's' : ''}`;
        if (diffHour < 24) return `há ${diffHour} hora${diffHour !== 1 ? 's' : ''}`;
        if (diffDay < 7) return `há ${diffDay} dia${diffDay !== 1 ? 's' : ''}`;
        
        return this.formatDate(date, 'date');
    }
    
    // ============ MANIPULAÇÃO DE DADOS ============
    
    /**
     * Faz deep clone de objeto
     * @param {object} obj - Objeto a ser clonado
     * @returns {object} Clone
     */
    static deepClone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj);
        if (obj instanceof Array) return obj.map(item => this.deepClone(item));
        if (typeof obj === 'object') {
            const cloned = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    cloned[key] = this.deepClone(obj[key]);
                }
            }
            return cloned;
        }
        return obj;
    }
    
    /**
     * Remove valores vazios de objeto
     * @param {object} obj - Objeto
     * @returns {object} Objeto limpo
     */
    static cleanObject(obj) {
        const cleaned = { ...obj };
        Object.keys(cleaned).forEach(key => {
            if (cleaned[key] === null || cleaned[key] === undefined || cleaned[key] === '') {
                delete cleaned[key];
            }
        });
        return cleaned;
    }
    
    /**
     * Formata objeto para query string
     * @param {object} params - Parâmetros
     * @returns {string} Query string
     */
    static toQueryString(params) {
        return Object.keys(params)
            .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
            .join('&');
    }
    
    // ============ STORAGE ============
    
    /**
     * Salva com expiração
     * @param {string} key - Chave
     * @param {any} value - Valor
     * @param {number} ttl - Tempo de vida em ms
     */
    static setWithExpiry(key, value, ttl) {
        const item = {
            value,
            expiry: Date.now() + ttl,
            timestamp: Date.now()
        };
        localStorage.setItem(key, JSON.stringify(item));
    }
    
    /**
     * Obtém com expiração
     * @param {string} key - Chave
     * @returns {any|null} Valor ou null
     */
    static getWithExpiry(key) {
        const itemStr = localStorage.getItem(key);
        if (!itemStr) return null;
        
        try {
            const item = JSON.parse(itemStr);
            if (Date.now() > item.expiry) {
                localStorage.removeItem(key);
                return null;
            }
            return item.value;
        } catch {
            return null;
        }
    }
    
    /**
     * Salva item no storage
     * @param {string} key - Chave
     * @param {any} value - Valor
     * @returns {boolean} Sucesso
     */
    static setStorageItem(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error(`Erro ao salvar ${key}:`, e);
            return false;
        }
    }
    
    /**
     * Obtém item do storage
     * @param {string} key - Chave
     * @param {any} fallback - Valor padrão
     * @returns {any} Valor
     */
    static getStorageItem(key, fallback = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : fallback;
        } catch {
            return fallback;
        }
    }
    
    // ============ URL & ROUTING ============
    
    /**
     * Obtém parâmetro da URL
     * @param {string} name - Nome do parâmetro
     * @returns {string|null} Valor
     */
    static getUrlParameter(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    }
    
    /**
     * Define parâmetro na URL
     * @param {string} param - Nome
     * @param {string} value - Valor
     */
    static setUrlParameter(param, value) {
        const url = new URL(window.location);
        url.searchParams.set(param, value);
        window.history.pushState({}, '', url);
    }
    
    /**
     * Obtém segmentos da URL
     * @returns {string[]} Segmentos
     */
    static getUrlSegments() {
        return window.location.pathname.split('/').filter(Boolean);
    }
    
    // ============ MÁSCARAS ============
    
    /**
     * Aplica máscara a input
     * @param {string} value - Valor
     * @param {string} type - Tipo (cpf, cnpj, phone, cep, money)
     * @returns {string} Valor mascarado
     */
    static maskInput(value, type) {
        const unmasked = value.replace(/\D/g, '');
        
        switch (type) {
            case 'cpf':
                return this.formatCPF(unmasked);
            case 'cnpj':
                return this.formatCNPJ(unmasked);
            case 'phone':
                return this.formatPhone(unmasked);
            case 'cep':
                return this.formatCEP(unmasked);
            case 'money':
                if (unmasked.length === 0) return '';
                const numeric = parseInt(unmasked) / 100;
                return this.formatCurrency(numeric);
            default:
                return value;
        }
    }
    
    /**
     * Remove máscara
     * @param {string} value - Valor mascarado
     * @returns {string} Valor limpo
     */
    static unmaskInput(value) {
        return value.replace(/\D/g, '');
    }
    
    // ============ PERFORMANCE ============
    
    /**
     * Debounce function
     */
    static debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func(...args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func(...args);
        };
    }
    
    /**
     * Throttle function
     */
    static throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
    
    // ============ DOM & UI ============
    
    /**
     * Cria elemento com atributos
     */
    static createElement(tag, attributes = {}, children = []) {
        const element = document.createElement(tag);
        
        // Atributos
        for (const [key, value] of Object.entries(attributes)) {
            if (key === 'style' && typeof value === 'object') {
                Object.assign(element.style, value);
            } else if (key === 'dataset') {
                Object.assign(element.dataset, value);
            } else if (key === 'class') {
                element.className = value;
            } else if (key === 'classList') {
                element.classList.add(...value);
            } else if (key.startsWith('on') && typeof value === 'function') {
                const eventName = key.substring(2).toLowerCase();
                element.addEventListener(eventName, value);
            } else {
                element.setAttribute(key, value);
            }
        }
        
        // Children
        if (typeof children === 'string') {
            element.innerHTML = children;
        } else if (Array.isArray(children)) {
            children.forEach(child => {
                if (child instanceof Node) {
                    element.appendChild(child);
                } else {
                    element.appendChild(document.createTextNode(String(child)));
                }
            });
        }
        
        return element;
    }
    
    /**
     * Scroll para elemento
     */
    static scrollToElement(elementId, offset = 80, behavior = 'smooth') {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;
        
        window.scrollTo({
            top: offsetPosition,
            behavior
        });
    }
    
    /**
     * Copia para clipboard
     */
    static async copyToClipboard(text) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(text);
            } else {
                const textArea = document.createElement('textarea');
                textArea.value = text;
                textArea.style.position = 'fixed';
                textArea.style.opacity = '0';
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                textArea.remove();
            }
            this.showNotification('Copiado para a área de transferência', 'success');
            return true;
        } catch (err) {
            this.showNotification('Erro ao copiar', 'error');
            console.error('Erro ao copiar:', err);
            return false;
        }
    }
    
    // ============ DETECÇÃO ============
    
    /**
     * Detecta dispositivo móvel
     */
    static isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }
    
    /**
     * Detecta touch
     */
    static isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
    
    /**
     * Obtém tamanho da tela
     */
    static getScreenSize() {
        const width = window.innerWidth;
        if (width < 576) return 'xs';
        if (width < 768) return 'sm';
        if (width < 992) return 'md';
        if (width < 1200) return 'lg';
        if (width < 1400) return 'xl';
        return 'xxl';
    }
    
    // ============ UTILITÁRIOS GERAIS ============
    
    /**
     * Gera ID único
     */
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    /**
     * Gera UUID v4
     */
    static generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }
    
    /**
     * Delay assíncrono
     */
    static delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    /**
     * Retry com backoff exponencial
     */
    static async retry(fn, retries = 3, delayMs = 1000) {
        try {
            return await fn();
        } catch (error) {
            if (retries <= 0) throw error;
            await this.delay(delayMs);
            return this.retry(fn, retries - 1, delayMs * 2);
        }
    }
    
    /**
     * Wrap promise com loading
     */
    static async withLoading(promise, message = 'Carregando...') {
        const loading = this.createLoadingOverlay(message);
        try {
            loading.show();
            const result = await promise;
            loading.hide();
            return result;
        } catch (error) {
            loading.hide();
            throw error;
        }
    }
    
    /**
     * Download de arquivo
     */
    static downloadFile(content, filename, type = 'text/plain') {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Exporta para uso global
if (typeof window !== 'undefined') {
    window.ArktosUtils = ArktosUtils;
}

// Export para módulos ES6
export default ArktosUtils;