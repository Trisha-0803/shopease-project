// Orders functionality
document.addEventListener("DOMContentLoaded", function() {
    displayOrders();
    updateCartCount();
});

function displayOrders() {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    const container = document.getElementById("orders-container");
    
    if (!container) return;
    
    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-orders">
                <h3>No orders yet</h3>
                <p>You haven't placed any orders yet. Start shopping to see your orders here!</p>
                <a href="products.html" class="continue-shopping">Shop Now</a>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    // Sort orders by date (newest first)
    orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    orders.forEach(order => {
        const orderDate = new Date(order.date).toLocaleDateString();
        const statusClass = order.status.toLowerCase().replace(' ', '-');
        
        container.innerHTML += `
            <div class="order-card">
                <div class="order-header">
                    <div class="order-info">
                        <h3>Order #${order.id}</h3>
                        <p class="order-date">Placed on ${orderDate}</p>
                    </div>
                    <div class="order-status">
                        <span class="status ${statusClass}">${order.status}</span>
                        <p class="order-total">Total: ₹${order.total.toLocaleString()}</p>
                    </div>
                </div>
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-item">
                            <img src="${item.image}" alt="${item.name}">
                            <div class="item-info">
                                <h4>${item.name}</h4>
                                <p>Quantity: ${item.quantity}</p>
                                <p class="item-price">₹${(item.price * item.quantity).toLocaleString()}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="order-actions">
                    <button onclick="viewOrderDetails('${order.id}')">View Details</button>
                    ${order.status === 'Delivered' ? '<button onclick="reorderItems(\'' + order.id + '\')">Reorder</button>' : ''}
                    ${order.status === 'Processing' ? '<button class="cancel-btn" onclick="cancelOrder(\'' + order.id + '\')">Cancel Order</button>' : ''}
                </div>
            </div>
        `;
    });
}

function viewOrderDetails(orderId) {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    const order = orders.find(o => o.id === orderId);
    
    if (!order) return;
    
    alert(`Order Details:\n\nOrder ID: ${order.id}\nDate: ${new Date(order.date).toLocaleDateString()}\nStatus: ${order.status}\nTotal: ₹${order.total.toLocaleString()}\n\nShipping Address:\n${order.shippingAddress}`);
}

function reorderItems(orderId) {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    const order = orders.find(o => o.id === orderId);
    
    if (!order) return;
    
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    
    order.items.forEach(orderItem => {
        const existingCartItem = cart.find(cartItem => cartItem.id === orderItem.id);
        
        if (existingCartItem) {
            existingCartItem.quantity += orderItem.quantity;
        } else {
            cart.push({...orderItem});
        }
    });
    
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    showNotification("Items added to cart!", 'success');
}

function cancelOrder(orderId) {
    if (!confirm("Are you sure you want to cancel this order?")) return;
    
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    const orderIndex = orders.findIndex(o => o.id === orderId);
    
    if (orderIndex === -1) return;
    
    orders[orderIndex].status = 'Cancelled';
    localStorage.setItem("orders", JSON.stringify(orders));
    displayOrders();
    showNotification("Order cancelled successfully", 'info');
}

// Function to add a new order (called from checkout)
function addOrder(orderData) {
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    const newOrder = {
        id: generateOrderId(),
        date: new Date().toISOString(),
        status: 'Processing',
        ...orderData
    };
    
    orders.push(newOrder);
    localStorage.setItem("orders", JSON.stringify(orders));
}

function generateOrderId() {
    return 'ORD' + Date.now().toString().slice(-8);
}