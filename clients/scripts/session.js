// Check if user is already logged in
async function checkExistingSession() {
    const token = sessionStorage.getItem('access_token');
    const username = sessionStorage.getItem('username');
    
    if (token && username) {
        try {
            // Validate token with server
            const response = await fetch('http://localhost:3000/auth/validate', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            
            if (response.ok) {
                const usernameInput = document.getElementById('usernameInput');
                if (usernameInput) {
                    usernameInput.value = username;
                }
            } else {
                logout();
            }
        } catch (error) {
            console.error('Token validation error:', error);
            logout();
        }
    }
}

// Check if user is authenticated and redirect to login if not
async function requireLogin() {
    const token = sessionStorage.getItem('access_token');
    const username = sessionStorage.getItem('username');
    console.log('Checking login for user:', username);
    
    if (!token || !username) {
        const currentUrl = window.location.pathname.split('/').pop();
        window.location.href = `login.html?redirectTo=${encodeURIComponent(currentUrl)}`;
        return;
    }
    
    try {
        // Validate token with server
        const response = await fetch('http://localhost:3000/auth/validate', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
        
        if (!response.ok) {
            // Token is invalid, redirect to login
            logout();
            const currentUrl = window.location.pathname.split('/').pop();
            window.location.href = `login.html?redirectTo=${encodeURIComponent(currentUrl)}`;
        }
    } catch (error) {
        console.error('Token validation error:', error);
        logout();
        const currentUrl = window.location.pathname.split('/').pop();
        window.location.href = `login.html?redirectTo=${encodeURIComponent(currentUrl)}`;
    }
}

// Check if current page requires login
async function checkPageAuth() {
    // List of pages that require authentication
    const protectedPages = ['polling.html', 'longpolling.html', 'sse.html', 'websocket.html'];
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    if (protectedPages.includes(currentPage)) {
        await requireLogin();
    }
}

// Get URL parameter
function getUrlParameter(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

// Handle login form submission
async function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('usernameInput').value.trim();
    const password = document.getElementById('passwordInput').value.trim();
    
    if (!username || !password) {
        console.error('Please enter both username and password');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:3000/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });
        
        const data = await response.json();
        
        if (response.ok && data.access_token) {
            // Store token and user info in session storage
            sessionStorage.setItem('access_token', data.access_token);
            sessionStorage.setItem('username', data.user.username);
            sessionStorage.setItem('userId', data.user.id);
            sessionStorage.setItem('userRole', data.user.role);
                        
            // Get redirect URL from parameter, default to index.html
            const redirectTo = getUrlParameter('redirectTo') || 'index.html';
            window.location.href = redirectTo;
        } else {
            console.error(data.message || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
    }
}

// Build dynamic navigation based on auth status and role
function buildNavigation() {
    const token = sessionStorage.getItem('access_token');
    const userRole = sessionStorage.getItem('userRole');
    const navLeft = document.querySelector('.nav-left');
    
    if (!navLeft) return;
    
    let navItems = [];
    
    // Everyone can see Index
    navItems.push({ href: 'index.html', label: 'Index' });
    
    // Only logged in users can see polling, longpolling, sse, websocket
    if (token) {
        navItems.push(
            { href: 'polling.html', label: 'Polling' },
            { href: 'longpolling.html', label: 'Long Polling' },
            { href: 'websocket.html', label: 'WebSocket' }
        );
        
        // Only admins can see Logs
        if (userRole === 'ADMIN') {
            navItems.push({ href: 'logs.html', label: 'Logs' });
        }
    }
    
    // Generate HTML for nav items
    navLeft.innerHTML = navItems
        .map(item => `<a href="${item.href}">${item.label}</a>`)
        .join('');
}

// Initialize session display in navigation
function initializeSessionDisplay() {
    const token = sessionStorage.getItem('access_token');
    const username = sessionStorage.getItem('username');
    const userSection = document.getElementById('userSection');
    
    if (userSection) {
        if (token && username) {
            userSection.innerHTML = `
                <span class="username-display">Welcome, <strong>${username}</strong></span>
                <button id="logoutButton" onclick="logout()">Logout</button>
            `;
        } else {
            userSection.innerHTML = `
                <a href="login.html" class="login-link">Login</a>
            `;
        }
    }
}

// Handle logout
function logout() {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('username');
    sessionStorage.removeItem('userId');
    sessionStorage.removeItem('userRole');
    
    // Rebuild navigation and redirect
    buildNavigation();
    initializeSessionDisplay();
    window.location.href = 'login.html';
}

// Get authorization header with token
function getAuthHeader() {
    const token = sessionStorage.getItem('access_token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    // Build dynamic navigation based on auth status and role
    buildNavigation();
    
    // Check authentication for protected pages
    await checkPageAuth();
    
    // Initialize session display (all pages)
    initializeSessionDisplay();
    
    // Initialize login form if on login page
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        await checkExistingSession();
        loginForm.addEventListener('submit', handleLogin);
    }
});
