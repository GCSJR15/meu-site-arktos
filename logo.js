// logo.js - Sistema avançado de controle da logo

class ArktosLogo {
    constructor(elementId) {
        this.logoElement = document.getElementById(elementId);
        if (this.logoElement) {
            this.init();
        }
    }
    
    init() {
        this.logoElement.addEventListener('click', () => this.onClick());
        this.logoElement.addEventListener('mouseenter', () => this.onHoverEnter());
        this.logoElement.addEventListener('mouseleave', () => this.onHoverLeave());
        this.checkViewport();
    }
    
    onClick() {
        this.logoElement.classList.add('logo-click');
        setTimeout(() => {
            this.logoElement.classList.remove('logo-click');
        }, 300);
        
        if (this.logoElement.classList.contains('logo-large')) {
            window.location.href = 'home.html';
        }
    }
    
    onHoverEnter() {
        this.logoElement.classList.add('logo-hover');
    }
    
    onHoverLeave() {
        this.logoElement.classList.remove('logo-hover');
    }
    
    checkViewport() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.logoElement.classList.add('logo-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(this.logoElement);
    }
    
    startLoadingAnimation() {
        this.logoElement.classList.add('logo-loading');
    }
    
    stopLoadingAnimation() {
        this.logoElement.classList.remove('logo-loading');
    }
    
    showSuccess() {
        this.logoElement.classList.add('logo-success');
        setTimeout(() => {
            this.logoElement.classList.remove('logo-success');
        }, 2000);
    }
    
    showError() {
        this.logoElement.classList.add('logo-error');
        setTimeout(() => {
            this.logoElement.classList.remove('logo-error');
        }, 2000);
    }
    
    changeColorMode(mode) {
        this.logoElement.classList.remove('logo-light', 'logo-colorful', 'logo-dark');
        if (mode === 'light' || mode === 'colorful' || mode === 'dark') {
            this.logoElement.classList.add(`logo-${mode}`);
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    const logos = document.querySelectorAll('.arktos-logo');
    
    logos.forEach((logo, index) => {
        if (!logo.id) {
            logo.id = `arktos-logo-${index}`;
        }
        new ArktosLogo(logo.id);
    });
});