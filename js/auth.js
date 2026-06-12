// Authentication functionality
document.addEventListener("DOMContentLoaded", function() {
    updateCartCount();
    createDemoAccount(); // Create demo account on page load
    checkUserLogin();
});

// Create demo account for easy testing
function createDemoAccount() {
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const demoUser = {
        id: 1,
        name: "Demo User",
        email: "demo@shopease.com",
        phone: "1234567890",
        password: "demo123",
        registeredDate: new Date().toISOString()
    };
    
    if (!users.find(u => u.email === demoUser.email)) {
        users.push(demoUser);
        localStorage.setItem("users", JSON.stringify(users));
        console.log("Demo account created - Email: demo@shopease.com, Password: demo123");
    }
}

// Fill demo credentials for easy testing
function fillDemoCredentials() {
    document.getElementById('login-email').value = 'demo@shopease.com';
    document.getElementById('login-password').value = 'demo123';
}

// Show notification function
function showNotification(message, type = 'info') {
    // Remove existing notification if any
    let existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function showTab(tabName) {
    const tabs = document.querySelectorAll('.auth-tab');
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    tabBtns.forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName + '-tab').classList.add('active');
    
    // Find the clicked button and make it active
    const clickedBtn = Array.from(tabBtns).find(btn => btn.textContent.toLowerCase().includes(tabName));
    if (clickedBtn) {
        clickedBtn.classList.add('active');
    }
}

function handleLogin(event) {
    event.preventDefault();
    console.log("Login attempt started");
    
    const form = event.target;
    const email = form.querySelector('input[type="email"]').value;
    const password = form.querySelector('input[type="password"]').value;
    
    console.log("Login credentials:", { email, password });
    
    // Get stored users
    const users = JSON.parse(localStorage.getItem("users")) || [];
    console.log("Stored users:", users);
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
        showNotification(`Welcome back, ${user.name}!`, 'success');
        console.log("Login successful");
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    } else {
        showNotification('Invalid email or password. Try the demo account or sign up first.', 'error');
        console.log("Login failed - user not found");
    }
}

function handleSignup(event) {
    event.preventDefault();
    console.log("Signup attempt started");
    
    const form = event.target;
    const name = form.querySelector('input[type="text"]').value;
    const email = form.querySelector('input[type="email"]').value;
    const phone = form.querySelector('input[type="tel"]').value;
    const password = form.querySelectorAll('input[type="password"]')[0].value;
    const confirmPassword = form.querySelectorAll('input[type="password"]')[1].value;
    
    console.log("Signup data:", {name, email, phone});
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters long', 'error');
        return;
    }
    
    // Get existing users
    let users = JSON.parse(localStorage.getItem("users")) || [];
    
    // Check if user already exists
    if (users.find(u => u.email === email)) {
        showNotification('User already exists with this email', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now(),
        name,
        email,
        phone,
        password,
        registeredDate: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(newUser));
    
    console.log("User created successfully:", newUser);
    
    showNotification(`Account created successfully! Welcome, ${name}!`, 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

function checkUserLogin() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (currentUser && window.location.pathname.includes('login.html')) {
        console.log("User already logged in");
        // Show notification but don't auto-redirect
        showNotification(`You're already logged in as ${currentUser.name}. Click here to go home or logout first.`, 'info');
        
        // Update the login form to show logout option instead
        const loginContainer = document.querySelector('.auth-container');
        if (loginContainer) {
            loginContainer.innerHTML = `
                <div class="logged-in-info">
                    <h2>Already Logged In</h2>
                    <p>You are currently logged in as <strong>${currentUser.name}</strong></p>
                    <div class="logged-in-actions">
                        <button onclick="window.location.href='index.html'" class="home-btn">Go to Home</button>
                        <button onclick="logout()" class="logout-btn">Logout</button>
                    </div>
                </div>
            `;
        }
    }
}

function logout() {
    localStorage.removeItem("currentUser");
    showNotification('Logged out successfully', 'info');
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1000);
}

// Update navigation based on login status
function updateNavigation() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const loginLink = document.querySelector('nav a[href="login.html"]');
    
    if (currentUser && loginLink) {
        loginLink.textContent = currentUser.name;
        loginLink.href = '#';
        loginLink.onclick = function(e) {
            e.preventDefault();
            if (confirm('Do you want to logout?')) {
                logout();
            }
        };
    }
}

// Update cart count function for login page
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const countElement = document.getElementById("count");
    if (countElement) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        countElement.textContent = totalItems;
    }
}