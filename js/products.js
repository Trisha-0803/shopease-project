let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Expanded product catalog with categories
const products = [
  // Electronics
  {
    id: 1,
    name: "Premium Headphones",
    price: 2999,
    originalPrice: 3999,
    image: "image/headphones.jpg.jpeg",
    description: "High-quality wireless headphones with noise cancellation",
    category: "electronics",
    rating: 4.5,
    reviews: 128,
    inStock: true,
    featured: true,
    brand: "AudioTech"
  },
  {
    id: 2,
    name: "Gaming Laptop",
    price: 75999,
    originalPrice: 89999,
    image: "image/laptop.jpg.jpeg",
    description: "Powerful gaming laptop with latest graphics card",
    category: "electronics",
    rating: 4.7,
    reviews: 89,
    inStock: true,
    featured: true,
    brand: "GameForce"
  },
  {
    id: 3,
    name: "Smartphone",
    price: 25999,
    originalPrice: 29999,
    image: "image/phone.jpg.jpeg",
    description: "Latest smartphone with advanced camera features",
    category: "electronics",
    rating: 4.3,
    reviews: 245,
    inStock: true,
    featured: true,
    brand: "TechPro"
  },
  // Additional Products
  {
    id: 4,
    name: "Wireless Mouse",
    price: 1299,
    originalPrice: 1599,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=200&h=200&fit=crop&crop=center",
    description: "Ergonomic wireless mouse with precision tracking",
    category: "electronics",
    rating: 4.2,
    reviews: 67,
    inStock: true,
    featured: false,
    brand: "ClickMaster"
  },
  {
    id: 5,
    name: "Bluetooth Speaker",
    price: 3499,
    originalPrice: 4299,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200&h=200&fit=crop&crop=center",
    description: "Portable Bluetooth speaker with rich bass",
    category: "electronics",
    rating: 4.4,
    reviews: 156,
    inStock: true,
    featured: false,
    brand: "SoundWave"
  },
  {
    id: 6,
    name: "Smart Watch",
    price: 8999,
    originalPrice: 12999,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop&crop=center",
    description: "Fitness tracking smartwatch with health monitoring",
    category: "electronics",
    rating: 4.6,
    reviews: 203,
    inStock: true,
    featured: false,
    brand: "FitTech"
  },
  {
    id: 7,
    name: "Casual T-Shirt",
    price: 799,
    originalPrice: 999,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&h=200&fit=crop&crop=center",
    description: "Comfortable cotton casual t-shirt",
    category: "clothing",
    rating: 4.1,
    reviews: 89,
    inStock: true,
    featured: false,
    brand: "ComfortWear"
  },
  {
    id: 8,
    name: "Running Shoes",
    price: 4999,
    originalPrice: 6999,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&h=200&fit=crop&crop=center",
    description: "Lightweight running shoes for athletes",
    category: "clothing",
    rating: 4.5,
    reviews: 134,
    inStock: true,
    featured: false,
    brand: "SportMax"
  }
];

// Categories for filtering
const categories = [
  { id: 'all', name: 'All Products' },
  { id: 'electronics', name: 'Electronics' },
  { id: 'clothing', name: 'Clothing' },
  { id: 'featured', name: 'Featured' }
];

// Current filter state
let currentFilter = 'all';
let currentSort = 'name';

// Get product review statistics and display
function getProductRatingDisplay(productId) {
  // Try to use star rating component if available
  if (typeof starRating !== 'undefined') {
    if (typeof reviewsManager !== 'undefined') {
      const stats = reviewsManager.getProductReviewStats(productId);
      return {
        stars: starRating.createDisplayRating(stats.averageRating, stats.totalReviews, 'medium'),
        rating: stats.averageRating,
        count: stats.totalReviews,
        text: `${stats.averageRating}/5 (${stats.totalReviews} reviews)`
      };
    } else {
      // Star rating available but reviews not loaded yet - show no reviews
      return {
        stars: starRating.createDisplayRating(0, 0, 'medium'),
        rating: 0,
        count: 0,
        text: 'No reviews yet'
      };
    }
  }
  
  // Fallback to simple display if star rating not loaded
  return {
    stars: '<span style="color: #ddd;">☆☆☆☆☆</span>',
    rating: 0,
    count: 0,
    text: 'No reviews yet'
  };
}

// Function to display products with filtering
function displayProducts(productsToShow = null) {
  console.log("displayProducts called", { productsToShow });
  
  let container = document.getElementById("products");
  
  if (!container) {
    console.error("Products container not found");
    return;
  }

  let filteredProducts = productsToShow || getFilteredProducts();
  console.log("Filtered products:", filteredProducts);
  
  container.innerHTML = '';

  if (filteredProducts.length === 0) {
    container.innerHTML = '<p class="no-products">No products found matching your criteria.</p>';
    return;
  }

  filteredProducts.forEach(product => {
    const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    
    // Get actual review data instead of hardcoded ratings
    const reviewDisplay = getProductRatingDisplay(product.id);
    
    container.innerHTML += `
      <div class="card" data-category="${product.category}">
        ${discount > 0 ? `<div class="discount-badge">${discount}% OFF</div>` : ''}
        ${!product.inStock ? '<div class="out-of-stock-badge">Out of Stock</div>' : ''}
        <img src="${product.image}" alt="${product.name}" onclick="openProductModal(${product.id})">
        <div class="product-info">
          <h3>${product.name}</h3>
          <p class="brand">${product.brand}</p>
          <div class="rating">
            ${reviewDisplay.stars}
            <span class="rating-text">(${reviewDisplay.count} reviews)</span>
          </div>
          <div class="price-container">
            <p class="price">₹${product.price.toLocaleString()}</p>
            ${product.originalPrice > product.price ? `<p class="original-price">₹${product.originalPrice.toLocaleString()}</p>` : ''}
          </div>
          <p class="description">${product.description}</p>
          <div class="product-actions">
            <button onclick="addToCart(${product.id})" ${!product.inStock ? 'disabled' : ''}>
              ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button class="wishlist-btn" onclick="toggleWishlist(${product.id})" title="Add to Wishlist">
              <span class="heart" id="heart-${product.id}">♡</span>
            </button>
          </div>
        </div>
      </div>
    `;
  });
  
  updateWishlistButtons();
  console.log("Products displayed successfully");
}

// Filter products based on current filter
function getFilteredProducts() {
  let filtered = products;
  
  if (currentFilter === 'featured') {
    filtered = products.filter(p => p.featured);
  } else if (currentFilter !== 'all') {
    filtered = products.filter(p => p.category === currentFilter);
  }
  
  // Sort products
  filtered.sort((a, b) => {
    switch (currentSort) {
      case 'price-low':
        return a.price - b.price;
      case 'price-high':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'name':
      default:
        return a.name.localeCompare(b.name);
    }
  });
  
  return filtered;
}

// Set up category filters
function setupFilters() {
  const filterContainer = document.getElementById('category-filters');
  if (!filterContainer) return;
  
  filterContainer.innerHTML = '';
  categories.forEach(category => {
    filterContainer.innerHTML += `
      <button class="filter-btn ${currentFilter === category.id ? 'active' : ''}" 
              onclick="setFilter('${category.id}')">
        ${category.name}
      </button>
    `;
  });
}

// Set current filter
function setFilter(filterId) {
  currentFilter = filterId;
  setupFilters();
  displayProducts();
}

// Set current sort
function setSort(sortType) {
  currentSort = sortType;
  displayProducts();
}

// Add product to cart
function addToCart(id) {
  let product = products.find(p => p.id === id);
  if (!product || !product.inStock) return;
  
  cart = JSON.parse(localStorage.getItem("cart")) || [];
  let existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  showNotification(`${product.name} added to cart!`, 'success');
}

// Wishlist functionality
function toggleWishlist(id) {
  let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  const index = wishlist.indexOf(id);
  
  if (index > -1) {
    wishlist.splice(index, 1);
    showNotification("Removed from wishlist", 'info');
  } else {
    wishlist.push(id);
    showNotification("Added to wishlist", 'success');
  }
  
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
  updateWishlistButtons();
}

// Update wishlist button states
function updateWishlistButtons() {
  const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  wishlist.forEach(id => {
    const heart = document.getElementById(`heart-${id}`);
    if (heart) {
      heart.textContent = '♥';
      heart.style.color = '#ff4757';
    }
  });
}

// Show notification
function showNotification(message, type = 'info') {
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
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// Update cart count in navbar
function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const countElement = document.getElementById("count");
  if (countElement) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    countElement.textContent = totalItems;
  }
}

// Search functionality
function searchProducts() {
  const searchInput = document.getElementById("search");
  if (!searchInput) return;
  
  searchInput.addEventListener("input", function() {
    const searchTerm = this.value.toLowerCase();
    const filteredProducts = products.filter(product => 
      product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm) ||
      product.brand.toLowerCase().includes(searchTerm)
    );
    
    displayProducts(filteredProducts);
  });
}

// Product modal functionality
function openProductModal(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  
  const modal = document.getElementById('product-modal');
  if (!modal) return;
  
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  
  // Get actual review statistics and rating display
  const reviewDisplay = getProductRatingDisplay(product.id);
  
  modal.innerHTML = `
    <div class="modal-content">
      <span class="close" onclick="closeProductModal()">&times;</span>
      <div class="modal-product">
        <img src="${product.image}" alt="${product.name}">
        <div class="modal-info">
          <h2>${product.name}</h2>
          <p class="modal-brand">Brand: ${product.brand}</p>
          <div class="rating">
            ${reviewDisplay.stars}
          </div>
          <div class="modal-price">
            <span class="price">₹${product.price.toLocaleString()}</span>
            ${product.originalPrice > product.price ? `<span class="original-price">₹${product.originalPrice.toLocaleString()}</span>` : ''}
            ${discount > 0 ? `<span class="discount">${discount}% OFF</span>` : ''}
          </div>
          <p class="modal-description">${product.description}</p>
          <div class="modal-actions">
            <button onclick="addToCart(${product.id}); closeProductModal();" ${!product.inStock ? 'disabled' : ''}>
              ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button class="wishlist-btn" onclick="toggleWishlist(${product.id})">
              Add to Wishlist
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  
  modal.style.display = 'block';
}

function closeProductModal() {
  const modal = document.getElementById('product-modal');
  if (modal) {
    modal.style.display = 'none';
  }
}

// Close modal when clicking outside
window.onclick = function(event) {
  const modal = document.getElementById('product-modal');
  if (event.target === modal) {
    modal.style.display = 'none';
  }
}

// Initialize when page loads
document.addEventListener("DOMContentLoaded", function() {
  console.log("DOMContentLoaded - initializing products");
  displayProducts();
  updateCartCount();
  searchProducts();
  setupFilters();
  updateWishlistButtons();
  
  // Update product ratings after all components load
  setTimeout(() => {
    if (typeof starRating !== 'undefined' && typeof reviewsManager !== 'undefined') {
      starRating.updateAllProductRatings();
    }
  }, 100);
});

// Backup initialization
window.addEventListener('load', function() {
  console.log("Window load - initializing products");
  displayProducts();
  updateCartCount();
  setupFilters();
  updateWishlistButtons();
  
  // Update product ratings after all components load
  setTimeout(() => {
    if (typeof starRating !== 'undefined' && typeof reviewsManager !== 'undefined') {
      starRating.updateAllProductRatings();
    }
  }, 200);
});

console.log("Products.js loaded, products array has", products.length, "items");