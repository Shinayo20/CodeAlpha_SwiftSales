# SwiftSales Backend

The backend that powers SwiftSales, an e-commerce application built with Node.js, Express and MongoDB. It handles user accounts, product management, shopping carts, orders and payments, while the frontend communicates with it through a REST API.

## What it handles

- **Accounts and authentication:** Registration, email verification, login, token refresh, logout and account management.
- **Products:** Product browsing, product details, categories and admin product management.
- **Shopping cart:** Add products, update quantities, remove items and clear the cart.
- **Orders:** Checkout, order history, order details and order status management.
- **Payments:** Paystack payment initialization, verification and webhook handling.
- **Product images:** Upload and storage through Cloudinary.

Additional backend features include request validation, authentication middleware, role-based access control, rate limiting, structured logging and centralized error handling.

## Built with

- Node.js
- Express.js
- MongoDB and Mongoose
- JSON Web Tokens (JWT)
- Zod
- Paystack
- Cloudinary
- Nodemailer
- Helmet and CORS
- Pino

## Getting started

### Requirements

- Node.js 18 or newer
- npm
- MongoDB database
- Paystack account
- Cloudinary account
- Email account configured for SMTP access

### Installation

Clone the repository and navigate to the Backend directory.

```bash
cd Backend
npm install
```

### Environment configuration

Create a `.env` file using `.env.example` as a guide.

```bash
cp .env.example .env
```

Configure the required environment variables:

| Variable              | Description                 |
| --------------------- | --------------------------- |
| NODE_ENV              | Application environment     |
| PORT                  | Server port (default: 3500) |
| MONGO_URI             | MongoDB connection string   |
| CLIENT_URL            | Frontend application URL    |
| JWT_ACCESS_SECRET     | Access token secret         |
| JWT_REFRESH_SECRET    | Refresh token secret        |
| EMAIL_USER            | Email account               |
| EMAIL_PASS            | Email app password          |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name       |
| CLOUDINARY_API_KEY    | Cloudinary API key          |
| CLOUDINARY_API_SECRET | Cloudinary API secret       |
| PAYSTACK_SECRET_KEY   | Paystack secret key         |

Keep your `.env` file private. Never upload actual credentials or secret keys to GitHub.

### Running the server

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

The backend runs on port 3500 by default.

Health check:

```text
GET http://localhost:3500/health
```

## API routes

All API endpoints use the `/api` prefix.

| Module         | Base route      |
| -------------- | --------------- |
| Authentication | `/api/auth`     |
| Products       | `/api/products` |
| Shopping Cart  | `/api/carts`    |
| Orders         | `/api/orders`   |
| Payments       | `/api/payments` |

Paystack webhook:

```text
POST /api/payments/webhook
```

Protected routes require authentication. Administrative operations also require appropriate admin privileges.

## Admin account setup

The project includes a script for creating an admin account.

Configure the following variables in your `.env` file:

```text
ADMIN_NAME
ADMIN_EMAIL
ADMIN_PASSWORD
```

Then run:

```bash
npm run seed:admin
```

## Available scripts

| Command              | Description              |
| -------------------- | ------------------------ |
| `npm run dev`        | Start development server |
| `npm start`          | Start application        |
| `npm run seed:admin` | Create admin account     |
| `npm run lint`       | Run ESLint               |

## Project structure

```text
Backend/
├── config/
├── controllers/
├── middlewares/
├── models/
├── routes/
├── scripts/
├── utils/
├── validators/
├── app.js
└── server.js
```

Each directory has a specific responsibility, keeping the application organized and easier to maintain.

## Notes

- MongoDB stores application data, while Cloudinary handles product image storage.
- Paystack is used to process payments.
- Payment amounts are handled in kobo when communicating with Paystack.
- Use test credentials during development.
- Configure production environment variables before deployment.
