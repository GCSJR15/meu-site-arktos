// auth.js - Sistema de autenticação
document.addEventListener('DOMContentLoaded', function() {
    const loginBox = document.getElementById('loginBox');
    const registerBox = document.getElementById('registerBox');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginMessage = document.getElementById('loginMessage');
    const registerMessage = document.getElementById('registerMessage');
    const switchToRegister = document.getElementById('switchToRegister');
    const switchToLogin = document.getElementById('switchToLogin');
    
    setupPasswordToggle('toggleLoginPassword', 'loginPassword');
    setupPasswordToggle('toggleRegisterPassword', 'registerPassword');
    setupPasswordToggle('toggleRegisterConfirmPassword', 'registerConfirmPassword');
    
    document.getElementById('forgotPassword').addEventListener('click', function(e) {
        e.preventDefault();
        const email = prompt('Digite seu e-mail para redefinir a senha:');
        if (email && isValidEmail(email)) {
            alert(`Instruções de recuperação enviadas para: ${email}\n\n(Demonstração - em produção seria enviado um e-mail real)`);
        }
    });
    
    switchToRegister.addEventListener('click', function(e) {
        e.preventDefault();
        loginBox.classList.add('hidden');
        registerBox.classList.remove('hidden');
        clearMessage(loginMessage);
    });
    
    switchToLogin.addEventListener('click', function(e) {
        e.preventDefault();
        registerBox.classList.add('hidden');
        loginBox.classList.remove('hidden');
        clearMessage(registerMessage);
    });
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        if (!email || !password) {
            showMessage(loginMessage, 'Preencha todos os campos', 'error');
            return;
        }
        
        if (!isValidEmail(email)) {
            showMessage(loginMessage, 'E-mail inválido', 'error');
            return;
        }
        
        loginUser(email, password, rememberMe);
    });
    
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('registerName').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;
        
        if (!name || !email || !password || !confirmPassword) {
            showMessage(registerMessage, 'Preencha todos os campos', 'error');
            return;
        }
        
        if (!isValidEmail(email)) {
            showMessage(registerMessage, 'E-mail inválido', 'error');
            return;
        }
        
        if (password.length < 6) {
            showMessage(registerMessage, 'A senha deve ter pelo menos 6 caracteres', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            showMessage(registerMessage, 'As senhas não coincidem', 'error');
            return;
        }
        
        registerUser(name, email, password);
    });
    
    function setupPasswordToggle(toggleId, inputId) {
        const toggleBtn = document.getElementById(toggleId);
        const passwordField = document.getElementById(inputId);
        
        toggleBtn.addEventListener('click', function() {
            const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordField.setAttribute('type', type);
            toggleBtn.innerHTML = type === 'password' 
                ? '<i class="far fa-eye"></i>' 
                : '<i class="far fa-eye-slash"></i>';
        });
    }
    
    function showMessage(element, text, type) {
        element.textContent = text;
        element.className = 'auth-message ' + type;
    }
    
    function clearMessage(element) {
        element.textContent = '';
        element.className = 'auth-message';
    }
    
    function isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }
    
    function loginUser(email, password, rememberMe) {
        const users = JSON.parse(localStorage.getItem('arktos_users') || '[]');
        let user = users.find(u => u.email === email && u.password === password);
        
        if (!user && email === 'demo@arktos.com' && password === 'demo123') {
            user = {
                name: 'Usuário Demo',
                email: email
            };
        }
        
        if (user) {
            if (rememberMe) {
                localStorage.setItem('arktos_user', JSON.stringify(user));
            } else {
                sessionStorage.setItem('arktos_user', JSON.stringify(user));
            }
            
            showMessage(loginMessage, 'Login realizado com sucesso! Redirecionando...', 'success');
            
            setTimeout(function() {
                window.location.href = 'home.html';
            }, 1000);
        } else {
            showMessage(loginMessage, 'E-mail ou senha incorretos', 'error');
        }
    }
    
    function registerUser(name, email, password) {
        const users = JSON.parse(localStorage.getItem('arktos_users') || '[]');
        
        if (users.some(u => u.email === email)) {
            showMessage(registerMessage, 'Este e-mail já está cadastrado', 'error');
            return;
        }
        
        const newUser = {
            name: name,
            email: email,
            password: password
        };
        
        users.push(newUser);
        localStorage.setItem('arktos_users', JSON.stringify(users));
        
        if (!users.some(u => u.email === 'demo@arktos.com')) {
            users.push({
                name: 'Usuário Demo',
                email: 'demo@arktos.com',
                password: 'demo123'
            });
            localStorage.setItem('arktos_users', JSON.stringify(users));
        }
        
        sessionStorage.setItem('arktos_user', JSON.stringify(newUser));
        
        showMessage(registerMessage, 'Conta criada com sucesso! Redirecionando...', 'success');
        
        setTimeout(function() {
            window.location.href = 'home.html';
        }, 1000);
    }
    
    function initDemoUser() {
        const users = JSON.parse(localStorage.getItem('arktos_users') || '[]');
        const hasDemoUser = users.some(u => u.email === 'demo@arktos.com');
        
        if (!hasDemoUser) {
            users.push({
                name: 'Usuário Demo',
                email: 'demo@arktos.com',
                password: 'demo123'
            });
            localStorage.setItem('arktos_users', JSON.stringify(users));
        }
    }
    
    initDemoUser();
});