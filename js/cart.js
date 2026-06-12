const cart = JSON.parse(localStorage.getItem("cart")) || [];
const cartContainer = document.getElementById("cart");

function displayCart() {
  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="empty-cart">
        <h3>Your cart is empty</h3>
        <p>Add some products to get started!</p>
        <a href="products.html" class="continue-shopping">Continue Shopping</a>
      </div>
    `;
    return;
  }

  let total = 0;
  cartContainer.innerHTML = '';

  cart.forEach((item, index) => {
    total += item.price * item.quantity;
    
    cartContainer.innerHTML += `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="item-details">
          <h3>${item.name}</h3>
          <p class="price">₹${item.price.toLocaleString()}</p>
          <div class="quantity-controls">
            <button onclick="updateQuantity(${index}, -1)">-</button>
            <span class="quantity">${item.quantity}</span>
            <button onclick="updateQuantity(${index}, 1)">+</button>
          </div>
        </div>
        <div class="item-total">
          <p>₹${(item.price * item.quantity).toLocaleString()}</p>
          <button class="remove-btn" onclick="removeFromCart(${index})">Remove</button>
        </div>
      </div>
    `;
  });

  cartContainer.innerHTML += `
    <div class="cart-summary">
      <h3>Total: ₹${total.toLocaleString()}</h3>
      <button class="checkout-btn" onclick="proceedToCheckout()">Proceed to Checkout</button>
    </div>
  `;
}

function updateQuantity(index, change) {
  cart[index].quantity += change;
  
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }
  
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
  updateCartCount();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
  updateCartCount();
}

function updateCartCount() {
  const countElement = document.getElementById("count");
  if (countElement) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    countElement.textContent = totalItems;
  }
}

function proceedToCheckout() {
  if (cart.length > 0) {
    window.location.href = "checkout.html";
  }
}

// Initialize cart display
document.addEventListener("DOMContentLoaded", function() {
  displayCart();
  updateCartCount();
});