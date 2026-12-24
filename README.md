# SwiftSales – Full-Stack E-Commerce Application

SwiftSales is a full-stack e-commerce web application designed to provide customers with a seamless online shopping experience. It combines a responsive storefront with a robust REST API backend to support product discovery, customer authentication, shopping cart management, order processing and online payments.

Built with HTML, CSS, vanilla JavaScript, Node.js, Express and MongoDB, SwiftSales demonstrates the integration of frontend and backend technologies in a complete e-commerce application.

## Features

### Customer Features
- **User Authentication:** Account registration, email verification, login, token refresh and logout.
- **Product Browsing:** Explore available products and view detailed product information.
- **Shopping Cart:** Add products, update quantities and remove items.
- **Checkout:** Complete orders and initiate online payments.
- **Payment Processing:** Paystack payment initialization and verification.
- **Order Management:** View order history, order details and order status.

### Administrative Features
- **Admin Dashboard:** Dedicated interface for administrative operations.
- **Product Management:** Create and manage store products.
- **Order Management:** Monitor customer orders and manage order statuses.
- **Role-Based Access Control:** Restrict administrative operations to authorized users.

### Backend and Security
- RESTful API architecture.
- JWT-based authentication and session management.
- Request validation using Zod.
- Authentication and authorization middleware.
- Rate limiting and centralized error handling.
- Structured application logging.
- Secure HTTP headers and CORS configuration.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES Modules) |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Validation | Zod |
| Payments | Paystack |
| Image Storage | Cloudinary |
| Email Services | Nodemailer |
| Security | Helmet, CORS, Rate Limiting |
| Logging | Pino |

## Project Structure

```text
SwiftSales/
│
├── Frontend/
│   ├── css/
│   ├── images/
│   ├── js/
│   ├── index.html
│   ├── product.html
│   ├── cart.html
│   ├── checkout.html
│   ├── account.html
│   ├── login.html
│   ├── register.html
│   ├── orders.html
│   ├── order-success.html
│   └── admin.html
│
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   └── server.js
│
├── .gitignore
├── LICENSE
└── README.md
```

## Getting Started

To run SwiftSales locally, you need:

- Node.js 18 or newer.
- npm.
- A MongoDB database.
- A Paystack account.
- A Cloudinary account.
- An email account with SMTP access.

### 1. Clone the Repository

```bash
git clone https://github.com/Shinayo20/SwiftSales.git
cd SwiftSales
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd Backend
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Configure the required environment variables in `.env`, including:

- MongoDB connection string.
- JWT access and refresh secrets.
- Frontend application URL.
- Email credentials.
- Cloudinary credentials.
- Paystack secret key.
- Server port.

Refer to `Backend/README.md` for the complete environment configuration.

### 3. Start the Backend Server

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

The backend runs on port `3500` by default.

Health check:

```text
http://localhost:3500/health
```

### 4. Set Up the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd Frontend
```

Open:

```text
js/config.js
```

Configure the backend API URL:

```javascript
export const API_URL = "http://localhost:3500/api";
```

Start the frontend using a local development server such as VS Code Live Server.

Open the local URL provided by Live Server in your browser.

The frontend uses JavaScript ES Modules and should be served over HTTP rather than opened directly through a `file://` URL.

## API Overview

The backend exposes RESTful endpoints under the `/api` prefix.

| Module | Base Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Products | `/api/products` |
| Shopping Cart | `/api/carts` |
| Orders | `/api/orders` |
| Payments | `/api/payments` |

Payment webhook endpoint:

```text
POST /api/payments/webhook
```

Protected endpoints require authentication, while administrative operations require appropriate authorization.

## External Services

SwiftSales integrates with the following services:

- **MongoDB:** Stores application data, including users, products, carts and orders.
- **Cloudinary:** Handles product image uploads and storage.
- **Paystack:** Processes online payments and payment verification.
- **Nodemailer:** Supports email communication and account-related notifications.

## Testing

The backend includes automated tests for validating application functionality and API behavior.

Run the available test command defined in the backend's `package.json` to execute the test suite.

## Deployment

The frontend and backend can be deployed separately while communicating through the REST API.

Before deploying:

1. Deploy the backend and configure production environment variables.
2. Connect the backend to a production MongoDB database.
3. Configure Cloudinary and Paystack production credentials.
4. Update the frontend API URL to point to the deployed backend.
5. Configure CORS to allow requests from the deployed frontend domain.
6. Ensure HTTPS is enabled.
7. Test authentication, product browsing, cart operations, checkout and payment verification.

## Documentation

For more detailed setup and implementation instructions, see:

- [Frontend Documentation](./Frontend/README.md)
- [Backend Documentation](./Backend/README.md)

## License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.
