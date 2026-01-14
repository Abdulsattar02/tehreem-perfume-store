// Products filtering and display
const API_BASE_URL = "http://localhost:5000/api"

let allProducts = []
let filteredProducts = []

// Load products
async function loadProductsPage() {
  try {
    const response = await fetch(`${API_BASE_URL}/products`)
    allProducts = await response.json()
    filteredProducts = [...allProducts]
    renderProducts()
  } catch (err) {
    console.error("Error loading products:", err)
  }
}

// Render products grid
function renderProducts() {
  const grid = document.getElementById("products-grid")
  grid.innerHTML = filteredProducts
    .map(
      (product) => `
    <div class="col-md-6 col-lg-4">
      <div class="product-card h-100">
        <div class="position-relative overflow-hidden" style="height: 300px;">
          <img src="${product.image}" alt="${product.name}" class="product-image w-100 h-100 object-fit-cover">
          <div class="position-absolute top-0 end-0 p-3">
            <span class="badge" style="background-color: #DAA520; color: #000;">Sale</span>
          </div>
        </div>
        <div class="product-info p-4">
          <p class="text-muted small mb-1">${product.category}</p>
          <h6 class="product-title mb-2">${product.name}</h6>
          <p class="text-muted small mb-3">${product.description}</p>
          <div class="d-flex align-items-center justify-content-between mb-3">
            <div>
              <span class="product-price fw-bold">₹${product.price.toLocaleString()}</span>
              <span class="text-muted text-decoration-line-through ms-2" style="font-size: 0.85rem;">₹${product.originalPrice.toLocaleString()}</span>
            </div>
          </div>
          <div class="mb-3">
            <span class="product-rating text-warning">★★★★★ (${product.reviews})</span>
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

// Filter products
function filterProducts() {
  const selectedCategories = Array.from(document.querySelectorAll(".filter-checkbox:checked")).map((c) => c.value)
  const maxPrice = Number.parseInt(document.getElementById("priceRange").value)

  filteredProducts = allProducts.filter((product) => {
    const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(product.category)
    const priceMatch = product.price <= maxPrice
    return categoryMatch && priceMatch
  })

  sortProducts()
  renderProducts()
}

// Sort products
function sortProducts() {
  const sortValue = document.getElementById("sortSelect").value

  switch (sortValue) {
    case "price-low":
      filteredProducts.sort((a, b) => a.price - b.price)
      break
    case "price-high":
      filteredProducts.sort((a, b) => b.price - a.price)
      break
    case "rating":
      filteredProducts.sort((a, b) => b.rating - a.rating)
      break
    default:
      filteredProducts.sort((a, b) => b.bestSeller - a.bestSeller)
  }
}

// Event listeners
document.addEventListener("DOMContentLoaded", () => {
  loadProductsPage()
  // Declare cartManager before using it
  const cartManager = {
    addToCart: (product) => {
      // Implementation for adding product to cart
      console.log("Adding to cart:", product)
    },
    updateCartUI: () => {
      // Implementation for updating cart UI
      console.log("Updating cart UI")
    },
  }

  document.querySelectorAll(".filter-checkbox").forEach((checkbox) => {
    checkbox.addEventListener("change", filterProducts)
  })

  document.getElementById("priceRange").addEventListener("input", (e) => {
    document.getElementById("priceValue").textContent = e.target.value
    filterProducts()
  })

  document.getElementById("sortSelect").addEventListener("change", () => {
    sortProducts()
    renderProducts()
  })
})
