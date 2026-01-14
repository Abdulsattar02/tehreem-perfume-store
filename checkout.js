// Checkout functionality
const API_BASE_URL = "http://localhost:5000/api"
const cartManager = {
  getCart: () => [
    { name: "Item 1", price: 100, quantity: 2 },
    { name: "Item 2", price: 200, quantity: 1 },
  ],
  getTotal: () => 400,
  checkout: async (customerInfo) => {
    return { orderId: "12345" }
  },
  updateCartUI: () => {},
}

function renderOrderSummary() {
  const cart = cartManager.getCart()
  const itemsContainer = document.getElementById("order-items")

  itemsContainer.innerHTML = cart
    .map(
      (item) => `
    <div class="d-flex justify-content-between mb-3">
      <div>
        <p class="mb-0 small">${item.name}</p>
        <p class="text-muted small">x${item.quantity}</p>
      </div>
      <span>₹${(item.price * item.quantity).toLocaleString()}</span>
    </div>
  `,
    )
    .join("")

  updateOrderTotals()
}

function updateOrderTotals() {
  const subtotal = cartManager.getTotal()
  const shipping = 200
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + shipping + tax

  document.getElementById("sub-total").textContent = `₹${subtotal.toLocaleString()}`
  document.getElementById("order-tax").textContent = `₹${tax}`
  document.getElementById("order-total").textContent = `₹${total.toLocaleString()}`
}

document.getElementById("checkoutForm").addEventListener("submit", async (e) => {
  e.preventDefault()

  const customerInfo = {
    firstName: document.getElementById("firstName").value,
    lastName: document.getElementById("lastName").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    address: document.getElementById("address").value,
    city: document.getElementById("city").value,
    state: document.getElementById("state").value,
    postal: document.getElementById("postal").value,
    country: document.getElementById("country").value,
  }

  try {
    const result = await cartManager.checkout(customerInfo)
    alert(`Order placed successfully! Order ID: ${result.orderId}`)
    window.location.href = "index.html"
  } catch (err) {
    alert("Checkout failed. Please try again.")
  }
})

document.addEventListener("DOMContentLoaded", () => {
  renderOrderSummary()
  cartManager.updateCartUI()
})
