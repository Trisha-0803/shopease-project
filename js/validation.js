// Load order summary on checkout page
document.addEventListener("DOMContentLoaded", function() {
    loadOrderSummary();
    setupPaymentToggle();
    setupCardFormatting();
});

function loadOrderSummary() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const orderItems = document.getElementById("order-items");
    const subtotalElement = document.getElementById("subtotal");
    const totalElement = document.getElementById("total");
    
    if (!orderItems) return;
    
    let subtotal = 0;
    orderItems.innerHTML = '';
    
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        orderItems.innerHTML += `
            <div class="order-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p>Qty: ${item.quantity}</p>
                </div>
                <div class="item-price">
                    ₹${(item.price * item.quantity).toLocaleString()}
                </div>
            </div>
        `;
    });
    
    if (subtotalElement) subtotalElement.textContent = `₹${subtotal.toLocaleString()}`;
    if (totalElement) totalElement.textContent = `₹${(subtotal + 50).toLocaleString()}`;
}

function setupPaymentToggle() {
    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    const cardDetails = document.getElementById("card-details");
    
    paymentRadios.forEach(radio => {
        radio.addEventListener("change", function() {
            if (this.value === "card") {
                cardDetails.style.display = "block";
                document.getElementById("card-number").required = true;
                document.getElementById("expiry").required = true;
                document.getElementById("cvv").required = true;
            } else {
                cardDetails.style.display = "none";
                document.getElementById("card-number").required = false;
                document.getElementById("expiry").required = false;
                document.getElementById("cvv").required = false;
            }
        });
    });
}

function setupCardFormatting() {
    const cardNumber = document.getElementById("card-number");
    const expiry = document.getElementById("expiry");
    
    if (cardNumber) {
        cardNumber.addEventListener("input", function() {
            let value = this.value.replace(/\D/g, '');
            value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
            this.value = value;
        });
    }
    
    if (expiry) {
        expiry.addEventListener("input", function() {
            let value = this.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            this.value = value;
        });
    }
}

function processOrder(event) {
    event.preventDefault();
    
    // Get form values
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();
    const city = document.getElementById("city").value.trim();
    const state = document.getElementById("state").value.trim();
    const zip = document.getElementById("zip").value.trim();
    
    // Validation
    if (!name) {
        showNotification("Please enter your full name", 'error');
        return false;
    }
    
    if (!email || !isValidEmail(email)) {
        showNotification("Please enter a valid email address", 'error');
        return false;
    }
    
    if (!phone) {
        showNotification("Please enter your phone number", 'error');
        return false;
    }
    
    if (!address || !city || !state || !zip) {
        showNotification("Please fill in all address fields", 'error');
        return false;
    }
    
    // Check payment method
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
    
    if (paymentMethod === "card") {
        const cardNumber = document.getElementById("card-number").value.replace(/\s/g, '');
        const expiry = document.getElementById("expiry").value;
        const cvv = document.getElementById("cvv").value;
        
        if (!cardNumber || cardNumber.length < 13) {
            showNotification("Please enter a valid card number", 'error');
            return false;
        }
        
        if (!expiry || expiry.length !== 5) {
            showNotification("Please enter a valid expiry date (MM/YY)", 'error');
            return false;
        }
        
        if (!cvv || cvv.length < 3) {
            showNotification("Please enter a valid CVV", 'error');
            return false;
        }
    }
    
    // Get cart items
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (cart.length === 0) {
        showNotification("Your cart is empty!", 'error');
        return false;
    }
    
    // Calculate total
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 50;
    const total = subtotal + shipping;
    
    // Create order
    const orderData = {
        items: cart,
        total: total,
        subtotal: subtotal,
        shipping: shipping,
        paymentMethod: paymentMethod,
        shippingAddress: `${address}, ${city}, ${state} - ${zip}`,
        customerInfo: {
            name: name,
            email: email,
            phone: phone
        }
    };
    
    // Save order to localStorage
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    const newOrder = {
        id: generateOrderId(),
        date: new Date().toISOString(),
        status: 'Processing',
        ...orderData
    };
    
    orders.push(newOrder);
    localStorage.setItem("orders", JSON.stringify(orders));
    
    // Clear cart and redirect
    localStorage.removeItem("cart");
    showNotification("Order placed successfully! You will receive a confirmation email shortly.", 'success');
    
    setTimeout(() => {
        window.location.href = "cofirmation.html";
    }, 1500);
    
    return false;
}

function generateOrderId() {
    return 'ORD' + Date.now().toString().slice(-8);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Legacy function for backward compatibility
function validate() {
    return processOrder(event);
}