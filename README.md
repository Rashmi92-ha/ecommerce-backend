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

## Seed sample data (development only)
```bash
npm run seed:products
```
This deletes all existing products and inserts 12 sample products.

> Full documentation will be added as features are completed.
