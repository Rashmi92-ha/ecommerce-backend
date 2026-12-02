# E-Commerce Backend

REST API for an E-Commerce application (product listing, cart, authentication, order management).

## Tech Stack
Node.js, Express, MongoDB Atlas, Mongoose, JWT

## Setup
1. Clone the repo
2. Run `npm install`
3. Copy `.env.example` to `.env` and fill in your values
4. Run `npm run dev`

## API Endpoints
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | /api/auth/register | Register a new user | No |
| GET | /api/products/:id | Get a product | No |
| POST | /api/auth/login | Log in, returns JWT | No |
| GET | /api/auth/me | Current user profile | Yes |
| POST | /api/products | Create a product | Admin |
| PATCH | /api/products/:id | Update a product | Admin |
| DELETE | /api/products/:id | Delete a product | Admin |
| GET | /api/products | List products (pagination, search, filter, sort) | No |
| GET | /api/cart | Get my cart | Yes |
| POST | /api/cart/items | Add item to cart | Yes |
| PATCH | /api/cart/items/:productId | Update item quantity | Yes |
| DELETE | /api/cart/items/:productId | Remove item | Yes |
| DELETE | /api/cart | Clear cart | Yes |
| POST | /api/orders | Place an order from the cart | Yes |
| GET | /api/orders/my | My orders | Yes |
| GET | /api/orders/:id | Get one order (owner or admin) | Yes |
| PATCH | /api/orders/:id/cancel | Cancel a pending order | Yes |
| GET | /api/orders | List all orders | Admin |
| PATCH | /api/orders/:id/status | Update order status | Admin |

## Seed sample data (development only)
```bash
npm run seed:products
```
This deletes all existing products and inserts 12 sample products.

## Environment variables
| Variable | Description |
|---|---|
| PORT | Server port (default 5000) |
| NODE_ENV | `development` or `production` |
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | Secret for signing tokens |
| JWT_EXPIRES_IN | Token lifetime, e.g. `7d` |
| CLIENT_URL | Allowed frontend origins, comma-separated, no trailing slash |
