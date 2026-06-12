// Main JavaScript for ShopEase

// Update cart count in navbar
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const countElement = document.getElementById("count");
  if (countElement) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    countElement.textContent = totalItems;
  }
}

// Initialize cart count on page load
document.addEventListener("DOMContentLoaded", function() {
  updateCartCount();
});