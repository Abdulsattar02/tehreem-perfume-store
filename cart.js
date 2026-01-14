// Cart page functionality
const API_BASE_URL = "http://localhost:5000/api"
const cartManager = {
  getCart: () => {
    // Implementation for getting cart items
    return []
  },
  updateQuantity: (id, quantity) => {
    // Implementation for updating item quantity
  },
  removeFromCart: (id) => {
    // Implementation for removing item from cart
  },
  getTotal: () => {
    // Implementation for calculating total price
    return 0
  },
  updateCartUI: () => {
    // Implementation for updating cart UI
  },
}

function renderCart() {
  const cartContainer = document.getElementById("cart-items")
  const cart = cartManager.getCart()

  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="text-center py-5">
        <p class="text-muted mb-4">Your cart is empty</p>
        <a href="products.html" class="btn btn-primary">Continue Shopping</a>
      </div>
    `
    updateCartTotals()
    return
  }

  cartContainer.innerHTML = cart
    .map(
      (item) => `
    <div class="row mb-4 pb-4 border-bottom">
      <div class="col-md-3">
        <img src="${item.image}" alt="${item.name}" class="w-100 rounded" style="object-fit: cover; height: 150px;">
      </div>
      <div class="col-md-6">
        <h6 class="fw-bold">${item.name}</h6>
        <p class="text-muted small mb-2">${item.category}</p>
        <p class="mb-2">₹${item.price.toLocaleString()}</p>
        <div class="d-flex align-items-center gap-2">
          <button class="btn btn-sm btn-outline-secondary" onclick="cartManager.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
          <input type="number" class="form-control form-control-sm" style="width: 60px;" value="${item.quantity}" min="1" onchange="cartManager.updateQuantity(${item.id}, this.value)">
          <button class="btn btn-sm btn-outline-secondary" onclick="cartManager.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
        </div>
      </div>
      <div class="col-md-3 text-end">
        <p class="fw-bold">₹${(item.price * item.quantity).toLocaleString()}</p>
        <button class="btn btn-sm btn-danger" onclick="cartManager.removeFromCart(${item.id})">Remove</button>
      </div>
    </div>
  `,
    )
    .join("")

  updateCartTotals()
}

function updateCartTotals() {
  const cart = cartManager.getCart()
  const subtotal = cartManager.getTotal()
  const shipping = 200
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + shipping + tax

  document.getElementById("subtotal").textContent = `₹${subtotal.toLocaleString()}`
  document.getElementById("shipping").textContent = `₹${shipping}`
  document.getElementById("tax").textContent = `₹${tax}`
  document.getElementById("total").textContent = `₹${total.toLocaleString()}`
}

document.addEventListener("DOMContentLoaded", () => {
  renderCart()
  cartManager.updateCartUI()
})
