const express = require("express")
const cors = require("cors")
const bodyParser = require("body-parser")
const path = require("path")
const fs = require("fs")

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, "public")))

// Database simulation with JSON files
const DATA_DIR = path.join(__dirname, "data")

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

const productsFile = path.join(DATA_DIR, "products.json")
const usersFile = path.join(DATA_DIR, "users.json")
const ordersFile = path.join(DATA_DIR, "orders.json")

// Initialize product data
const defaultProducts = [
  {
    id: 1,
    name: "Midnight Elegance",
    category: "Oriental",
    price: 12999,
    originalPrice: 15999,
    image: "public/luxury-perfume-bottle-midnight-elegance.jpg",
    rating: 4.8,
    reviews: 156,
    description: "A mysterious and sophisticated blend of oud and vanilla",
    bestSeller: true,
    quantity: 50,
  },
  {
    id: 2,
    name: "Rose Paradise",
    category: "Floral",
    price: 10999,
    originalPrice: 13999,
    image: "public/luxury-rose-perfume-bottle-elegant.jpg",
    rating: 4.7,
    reviews: 142,
    description: "Delicate floral notes of Bulgarian rose and jasmine",
    bestSeller: true,
    quantity: 45,
  },
  {
    id: 3,
    name: "Ocean Fresh",
    category: "Fresh",
    price: 9999,
    originalPrice: 12999,
    image: "public/fresh-ocean-perfume-bottle-blue.jpg",
    rating: 4.6,
    reviews: 128,
    description: "Crisp citrus and aquatic notes for a refreshing experience",
    bestSeller: true,
    quantity: 60,
  },
  {
    id: 4,
    name: "Golden Saffron",
    category: "Oriental",
    price: 13999,
    originalPrice: 16999,
    image: "public/luxury-gold-saffron-perfume.jpg",
    rating: 4.9,
    reviews: 189,
    description: "Luxurious blend of saffron, amber, and sandalwood",
    bestSeller: true,
    quantity: 35,
  },
  {
    id: 5,
    name: "Spring Bloom",
    category: "Floral",
    price: 9499,
    originalPrice: 11999,
    image: "public/spring-floral-perfume-white-bottle.jpg",
    rating: 4.5,
    reviews: 98,
    description: "Fresh and light floral composition perfect for spring",
    bestSeller: false,
    quantity: 40,
  },
  {
    id: 6,
    name: "Dark Mystery",
    category: "Woody",
    price: 11999,
    originalPrice: 14999,
    image: "public/dark-mysterious-perfume-charcoal.jpg",
    rating: 4.7,
    reviews: 167,
    description: "Bold woody notes with a hint of leather and tobacco",
    bestSeller: false,
    quantity: 55,
  },
]

// Helper functions to read/write JSON files
function getProducts() {
  try {
    if (fs.existsSync(productsFile)) {
      return JSON.parse(fs.readFileSync(productsFile, "utf8"))
    }
  } catch (err) {
    console.error("Error reading products:", err)
  }
  return defaultProducts
}

function saveProducts(products) {
  fs.writeFileSync(productsFile, JSON.stringify(products, null, 2))
}

function getUsers() {
  try {
    if (fs.existsSync(usersFile)) {
      return JSON.parse(fs.readFileSync(usersFile, "utf8"))
    }
  } catch (err) {
    console.error("Error reading users:", err)
  }
  return []
}

function saveUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2))
}

function getOrders() {
  try {
    if (fs.existsSync(ordersFile)) {
      return JSON.parse(fs.readFileSync(ordersFile, "utf8"))
    }
  } catch (err) {
    console.error("Error reading orders:", err)
  }
  return []
}

function saveOrders(orders) {
  fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2))
}

// Initialize data files
if (!fs.existsSync(productsFile)) {
  saveProducts(defaultProducts)
}

// ROUTES

// Get all products
app.get("/api/products", (req, res) => {
  try {
    const products = getProducts()
    res.json(products)
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch products" })
  }
})

// Get single product
app.get("/api/products/:id", (req, res) => {
  try {
    const products = getProducts()
    const product = products.find((p) => p.id === Number.parseInt(req.params.id))
    if (!product) {
      return res.status(404).json({ error: "Product not found" })
    }
    res.json(product)
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch product" })
  }
})

// Search products
app.get("/api/products/search/:query", (req, res) => {
  try {
    const products = getProducts()
    const query = req.params.query.toLowerCase()
    const filtered = products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query),
    )
    res.json(filtered)
  } catch (err) {
    res.status(500).json({ error: "Search failed" })
  }
})

// Create order
app.post("/api/orders", (req, res) => {
  try {
    const { cart, customerInfo } = req.body
    const orders = getOrders()

    const newOrder = {
      id: Date.now(),
      date: new Date().toISOString(),
      items: cart,
      total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      status: "pending",
      customerInfo: customerInfo,
    }

    // Update product quantities
    const products = getProducts()
    cart.forEach((cartItem) => {
      const product = products.find((p) => p.id === cartItem.id)
      if (product) {
        product.quantity -= cartItem.quantity
      }
    })
    saveProducts(products)

    orders.push(newOrder)
    saveOrders(orders)

    res.json({ success: true, orderId: newOrder.id, order: newOrder })
  } catch (err) {
    res.status(500).json({ error: "Failed to create order" })
  }
})

// Get all orders
app.get("/api/orders", (req, res) => {
  try {
    const orders = getOrders()
    res.json(orders)
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" })
  }
})

// Get order details
app.get("/api/orders/:id", (req, res) => {
  try {
    const orders = getOrders()
    const order = orders.find((o) => o.id === Number.parseInt(req.params.id))
    if (!order) {
      return res.status(404).json({ error: "Order not found" })
    }
    res.json(order)
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch order" })
  }
})

// User registration
app.post("/api/auth/register", (req, res) => {
  try {
    const { name, email, password } = req.body
    const users = getUsers()

    if (users.find((u) => u.email === email)) {
      return res.status(400).json({ error: "User already exists" })
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      password, // In production, use bcrypt
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)
    saveUsers(users)

    res.json({ success: true, user: { id: newUser.id, name, email } })
  } catch (err) {
    res.status(500).json({ error: "Registration failed" })
  }
})

// User login
app.post("/api/auth/login", (req, res) => {
  try {
    const { email, password } = req.body
    const users = getUsers()
    const user = users.find((u) => u.email === email && u.password === password)

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    res.json({ success: true, user: { id: user.id, name: user.name, email: user.email } })
  } catch (err) {
    res.status(500).json({ error: "Login failed" })
  }
})

// Admin: Get dashboard stats
app.get("/api/admin/stats", (req, res) => {
  try {
    const products = getProducts()
    const orders = getOrders()
    const users = getUsers()

    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)
    const totalOrders = orders.length
    const totalCustomers = users.length
    const totalProducts = products.length

    res.json({
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalProducts,
      recentOrders: orders.slice(-5).reverse(),
    })
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats" })
  }
})

// Serve static files
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"))
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
