// loading.js - Controle da tela de loading (atualizado para 1 segundo)
document.addEventListener('DOMContentLoaded', function() {
    const loadingScreen = document.getElementById('loadingScreen');
    const authContainer = document.getElementById('authContainer');
    
    // Reduzido para 1 segundo (era 2 segundos)
    setTimeout(function() {
        loadingScreen.classList.add('fade-out');
        
        setTimeout(function() {
            loadingScreen.style.display = 'none';
            
            const user = localStorage.getItem('arktos_user') || sessionStorage.getItem('arktos_user');
            
            if (user) {
                window.location.href = 'home.html';
            } else {
                authContainer.classList.remove('hidden');
            }
        }, 800); // Tempo da animação de fade out
    }, 1000); // TEMPO REDUZIDO PARA 1 SEGUNDO
});