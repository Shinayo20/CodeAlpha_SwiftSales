# SwiftSales Frontend

SwiftSales is a responsive e-commerce storefront built with HTML, CSS and vanilla JavaScript. It provides customers with a straightforward shopping experience, from browsing products to completing purchases and managing their accounts.

The frontend communicates with the SwiftSales backend through a REST API.

## Features

- **Home page:** Browse available products and explore the store.
- **Product details:** View individual product information.
- **Customer accounts:** Register, log in and manage account details.
- **Shopping cart:** Add products, update quantities and remove items.
- **Checkout:** Place orders and proceed with payment.
- **Order management:** View order history and order details.
- **Admin dashboard:** Manage products and monitor customer orders.
- **Responsive design:** Layouts designed for different screen sizes.

## Built with

- HTML5
- CSS3
- JavaScript (ES Modules)
- Fetch API

No frontend framework or build tool is required.

## Getting started

### Requirements

- A modern web browser.
- A local development server, such as VS Code Live Server.
- The SwiftSales backend running and accessible.

### Installation

Clone the repository and navigate to the Frontend directory.

```bash
cd Frontend
```

### Configure the backend URL

Open:

```text
js/config.js
```

Make sure the API URL points to your backend:

```javascript
export const API_URL = "http://localhost:3500/api";
```

Update this URL if your backend runs on another port or has been deployed.

### Running locally

1. Open the project in VS Code.
2. Navigate to `Frontend/index.html`.
3. Start the application using Live Server.
4. Open the local address provided by Live Server.

The frontend should be served over HTTP rather than opened directly through a `file://` URL because it uses JavaScript modules.

## Connecting to the backend

The frontend uses a shared API helper located in:

```text
js/api.js
```

This module centralizes communication with the backend, handles API requests, manages authentication-related requests and supports session refresh.

Individual page functionality is organized inside:

```text
js/pages/
```

This keeps the JavaScript for different pages separate and easier to maintain.

## Project structure

```text
Frontend/
├── css/
│   ├── base.css
│   └── components.css
├── images/
├── js/
│   ├── pages/
│   ├── api.js
│   ├── config.js
│   └── ui.js
├── index.html
├── product.html
├── cart.html
├── checkout.html
├── account.html
├── login.html
├── register.html
├── orders.html
├── order-success.html
└── admin.html
```

## Deployment

Before deploying the frontend:

- Update the API URL to your deployed backend.
- Configure the backend to allow requests from the deployed frontend domain.
- Ensure the API is accessible over HTTPS.
- Review the Content Security Policy settings.
- Test authentication, product loading, cart operations, checkout and payment verification.

The frontend and backend are deployed separately but work together as one application.
