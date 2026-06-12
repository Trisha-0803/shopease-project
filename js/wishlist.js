// Wishlist functionality
document.addEventListener("DOMContentLoaded", function() {
    displayWishlist();
    updateCartCount();
});

function displayWishlist() {
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    const container = document.getElementById("wishlist-items");
    
    if (!container) return;
    
    if (wishlist.length === 0) {
        container.innerHTML = `
            <div class="empty-wishlist">
                <h3>Your wishlist is empty</h3>
                <p>Add some products to your wishlist to see them here!</p>
                <a href="products.html" class="continue-shopping">Browse Products</a>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    wishlist.forEach(productId => {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        
        const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
        const stars = generateStars(product.rating);
        
        container.innerHTML += `
            <div class="wishlist-item">
                <img src="${product.image}" alt="${product.name}">
                <div class="item-details">
                    <h3>${product.name}</h3>
                    <p class="brand">${product.brand}</p>
                    <div class="rating">
                        ${stars}
                        <span class="rating-text">(${product.reviews} reviews)</span>
                    </div>
                    <div class="price-container">
                        <span class="price">₹${product.price.toLocaleString()}</span>
                        ${product.originalPrice > product.price ? `<span class="original-price">₹${product.originalPrice.toLocaleString()}</span>` : ''}
                        ${discount > 0 ? `<span class="discount">${discount}% OFF</span>` : ''}
                    </div>
                    <p class="description">${product.description}</p>
                </div>
                <div class="item-actions">
                    <button onclick="addToCartFromWishlist(${product.id})" ${!product.inStock ? 'disabled' : ''}>
                        ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                    <button class="remove-btn" onclick="removeFromWishlist(${product.id})">
                        Remove
                    </button>
                </div>
            </div>
        `;
    });
}

function addToCartFromWishlist(id) {
    addToCart(id);
    removeFromWishlist(id);
}

function removeFromWishlist(id) {
    let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    wishlist = wishlist.filter(productId => productId !== id);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    displayWishlist();
    showNotification("Removed from wishlist", 'info');
}