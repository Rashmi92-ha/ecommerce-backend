# E-Commerce Backend (REST API)

REST API for a MERN e-commerce app: authentication with roles, product catalog, cart, and orders.

- **Live API:** https://dashboard.render.com/web/srv-dc8i7ivlot8c73asflq0/deploys
- **Live app:** https://sage-sopapillas-800d64.netlify.app/
- **Frontend repo:** https://github.com/Rashmi92-ha/ecommerce-frontend

> The API runs on a free Render instance that sleeps after 15 minutes of inactivity. The first request can take about a minute.

## Features
- JWT authentication with role-based authorization (user, admin)
- Product catalog with search, filters, sorting, and pagination
- Per-user cart with stock validation
- Orders with price snapshots, atomic stock updates, and cancellation with stock restore
- Admin order management with a status state machine
- Centralized error handling, request logging, CORS allow-list, Helmet, and rate limiting

## Tech stack
Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcrypt, express-validator, Winston, Morgan, Helmet

## Architecture
```
src/
├── config/        db connection, env check
├── models/        User, Product, Cart, Order (schemas, indexes)
├── routes/        URL definitions
├── controllers/   request and response handling
├── services/      business logic
├── middleware/    auth, validation, error handler, rate limiter
├── validations/   request rules
└── utils/         logger, AppError, helpers, seed script
```
Request flow: route → middleware (auth, validation) → controller → service → model.

## Getting started
1. Clone the repo and run `npm install`
2. Copy `.env.example` to `.env` and fill in the values
3. `npm run dev` (http://localhost:5000)
4. Optional sample data (development only, deletes existing products): `npm run seed:products`

## Environment variables
| Variable | Description |
|---|---|
| PORT | Server port (default 5000) |
| NODE_ENV | `development` or `production` |
| MONGO_URI | MongoDB Atlas connection string |
| JWT_SECRET | Secret for signing tokens |
| JWT_EXPIRES_IN | Token lifetime, e.g. `7d` |
| CLIENT_URL | Allowed frontend origins, comma-separated, no trailing slash |

## API reference
All responses use `{ success, message?, data? }`. Protected routes need `Authorization: Bearer <token>`.

### Auth
| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | /api/auth/register | Register a user | Public |
| POST | /api/auth/login | Log in, returns a JWT | Public |
| GET | /api/auth/me | Current user | User |

### Products
| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | /api/products | List products (pagination, search, filters, sort) | Public |
| GET | /api/products/categories | List categories | Public |
| GET | /api/products/:id | Get one product | Public |
| POST | /api/products | Create a product | Admin |
| PATCH | /api/products/:id | Update a product | Admin |
| DELETE | /api/products/:id | Delete a product | Admin |

Query parameters for `GET /api/products`: `page`, `limit` (max 50), `search`, `category`, `minPrice`, `maxPrice`, `inStock`, `sort` (`newest`, `oldest`, `price_asc`, `price_desc`, `name_asc`).

### Cart
| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | /api/cart | Get my cart | User |
| POST | /api/cart/items | Add an item | User |
| PATCH | /api/cart/items/:productId | Set item quantity | User |
| DELETE | /api/cart/items/:productId | Remove an item | User |
| DELETE | /api/cart | Clear the cart | User |

### Orders
| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | /api/orders | Place an order from the cart | User |
| GET | /api/orders/my | My orders (pagination, status filter) | User |
| GET | /api/orders/:id | One order (owner or admin) | User |
| PATCH | /api/orders/:id/cancel | Cancel a pending order | Owner |
| GET | /api/orders | All orders | Admin |
| PATCH | /api/orders/:id/status | Update order status | Admin |

Order status flow: `pending → processing → shipped → delivered`. An order can be `cancelled` while pending or processing, which restores stock.

## Design decisions
- Passwords are hashed with bcrypt and never returned by the API
- Cart stores only product ids and quantities, so prices are always current
- Orders copy name and price at purchase time, and totals are computed on the server
- Stock is reduced with an atomic conditional update to prevent overselling
- Filters are built field by field (no raw `req.query` in database queries)
- Users can only access their own cart and orders

## Testing
Import `docs/ecommerce-api.postman_collection.json` into Postman and set `baseUrl`, then log in to fill the token variables. Positive and negative cases are covered for every endpoint.

## Deployment
Hosted on Render (free instance) with MongoDB Atlas. Set the environment variables above, build command `npm install`, start command `npm start`.

## Author
Rashmi KS
