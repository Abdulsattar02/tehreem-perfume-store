# Tehreem Perfume — Local Backend

Quick notes to run the backend for the Tehreem Perfume site locally.

Prerequisites
- Node.js (v16+ recommended)

Install dependencies

```bash
npm install
```

Run backend server

```bash
npm run start:backend
# or
node server.js
```

The backend exposes these API endpoints on port 5000 by default:

- `GET /api/products` — list products
- `GET /api/products/:id` — product details
- `GET /api/products/search/:query` — search
- `POST /api/orders` — create order (send JSON with `cart` and `customerInfo`)
- `POST /api/auth/register` — register user
- `POST /api/auth/login` — login user

Frontend files (e.g., `products.js`) are configured to call `http://localhost:5000/api`.

If you want, I can:
- update `package.json` to add a combined start script
- wire more frontend pages to the API
- add simple tests for the endpoints
