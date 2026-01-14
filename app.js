const API_BASE_URL = "http://localhost:5000/api"

// Product Data
let products = []

// Cart Management
class CartManager {
  constructor() {
    this.cart = JSON.parse(localStorage.getItem("cart")) || []
    this.updateCartUI()
  }

  addToCart(product) {
    const existingItem = this.cart.find((item) => item.id === product.id)

    if (existingItem) {
      existingItem.quantity += 1
    } else {
      this.cart.push({
        ...product,
        quantity: 1,
      })
    }

    this.saveCart()
    this.updateCartUI()
    this.showNotification(`${product.name} added to cart!`)
  }

  removeFromCart(productId) {
    this.cart = this.cart.filter((item) => item.id !== productId)
    this.saveCart()
    this.updateCartUI()
  }

  updateQuantity(productId, quantity) {
    const item = this.cart.find((item) => item.id === productId)
    if (item) {
      item.quantity = Math.max(1, Number.parseInt(quantity))
      this.saveCart()
      this.updateCartUI()
    }
  }

  saveCart() {
    localStorage.setItem("cart", JSON.stringify(this.cart))
  }

  updateCartUI() {
    const cartCount = document.getElementById("cart-count")
    const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0)

    if (cartCount) {
      if (totalItems > 0) {
        cartCount.textContent = totalItems
        cartCount.style.display = "inline-block"
      } else {
        cartCount.style.display = "none"
      }
    }
  }

  showNotification(message) {
    const notification = document.createElement("div")
    notification.className = "position-fixed bottom-0 end-0 p-3"
    notification.style.zIndex = "1000"
    notification.innerHTML = `
      <div class="alert alert-success alert-dismissible fade show" role="alert" style="background-color: #6B4C96; color: white; border: none;">
        ${message}
        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="alert"></button>
      </div>
    `
    document.body.appendChild(notification)

    setTimeout(() => {
      notification.remove()
    }, 3000)
  }

  getCart() {
    return this.cart
  }

  getTotal() {
    return this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  clearCart() {
    this.cart = []
    this.saveCart()
    this.updateCartUI()
  }

  async checkout(customerInfo) {
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cart: this.cart,
          customerInfo: customerInfo,
        }),
      })

      if (!response.ok) throw new Error("Checkout failed")

      const data = await response.json()
      this.clearCart()
      return data
    } catch (err) {
      console.error("Checkout error:", err)
      throw err
    }
  }
}

// Initialize Cart Manager
const cartManager = new CartManager()

// Fetch products from backend
async function loadProducts() {
  try {
    const response = await fetch(`${API_BASE_URL}/products`)
    if (!response.ok) throw new Error("Failed to fetch products")
    products = await response.json()
    renderBestSellers()
  } catch (err) {
    console.error("Error loading products:", err)
  }
}

// Render Best Sellers on Homepage
function renderBestSellers() {
  const bestSellersContainer = document.getElementById("best-sellers")
  if (!bestSellersContainer) return

  const bestSellers = products.filter((p) => p.bestSeller)

  bestSellersContainer.innerHTML = bestSellers
    .map(
      (product) => `
    <div class="col-md-6 col-lg-3">
      <div class="product-card">
        <div class="position-relative overflow-hidden" style="height: 300px;">
          <img src="${product.image}" alt="${product.name}" class="product-image">
          <div class="position-absolute top-0 end-0 p-3">
            <span class="badge" style="background-color: #DAA520; color: #000;">Sale</span>
          </div>
        </div>
        <div class="product-info">
          <p class="text-muted small mb-1">${product.category}</p>
          <h6 class="product-title">${product.name}</h6>
          <p class="text-muted small mb-2" style="font-size: 0.85rem;">${product.description}</p>
          <div class="d-flex align-items-center justify-content-between mb-3">
            <div>
              <span class="product-price">₹${product.price.toLocaleString()}</span>
              <span class="text-muted text-decoration-line-through ms-2" style="font-size: 0.9rem;">₹${product.originalPrice.toLocaleString()}</span>
            </div>
          </div>
          <div class="mb-3">
            <span class="product-rating">★★★★★ (${product.reviews})</span>
          </div>
          <button class="btn btn-primary w-100" onclick="cartManager.addToCart(${JSON.stringify(product).replace(/"/g, "&quot;")})">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  `,
    )
    .join("")
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  loadProducts()
  cartManager.updateCartUI()
})
