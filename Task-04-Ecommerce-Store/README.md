# Datheon Market

A demo online store built for **Task 04: E-Commerce Product Catalog & Interactive Shopping Cart** of the Datheon Full Stack Web Development Internship (Cohort 2026).

Products are loaded live from [FakeStoreAPI](https://fakestoreapi.com/). The cart is real and works the way a store cart should. The checkout is **simulated**: no payment is taken, nothing is sent anywhere, and no personal details are saved.

> There is no live deployment link. Run the project locally (see below).

## Features

**Catalog**
- Products fetched from `https://fakestoreapi.com/products`
- Product cards with photo, title, star rating (rate and number of ratings), price and badges
- Badges come only from the real rating data: **Top rated** (rating 4.5 or higher with at least 100 ratings) and **Most reviewed** (the single product with the most ratings)
- Category filters: All, Electronics, Jewelry, Clothing (men's and women's together)
- Live search that matches the start of words in the title and category
- Sorting: featured (API order), price low to high, price high to low, best rated
- Loading placeholders, plus clear messages and a "Try again" button when the store can not be reached, is slow, or sends unexpected data
- Responsive product grid built with CSS Grid

**Cart**
- Slide-out cart drawer with a counter badge on the navbar
- Quantity + / − buttons (1 to 10 per product), remove button, line totals
- Subtotal, shipping, tax and total, calculated in whole cents (no rounding errors like 19.999999)
- Free-shipping progress hint
- Saved in the browser (`localStorage`), kept in step between tabs, and refreshed from the catalog (changed prices are updated, products that are no longer sold are removed, with a notice)
- The functions required by the brief live in `src/cart.js`: `addToCart()`, `removeFromCart()`, `updateQuantity()`, `calculateTotal()`

**Checkout (simulated)**
- Checkout window with name, email and address checks and an order summary
- Short "placing your order" step, then a confirmation with a generated demo order number
- The cart is cleared after the order. If the cart changes in another tab while an order is being placed, the order is not confirmed.

**Accessibility**
- Keyboard-friendly: visible focus, focus moves into the drawer and the checkout window and comes back afterwards, Esc closes them
- The page behind the drawer and the checkout window can not be reached by keyboard or screen reader while they are open
- Screen readers are told when items are added, changed or removed, and when an order is placed
- Buttons and fields are at least 44 px tall; respects `prefers-reduced-motion`
- Text from the API is always inserted as text, never as HTML

## Demo pricing rules

FakeStoreAPI has no tax or shipping data, so these are simple rules made up for the demo (see `PRICING` in `src/cart.js`):

| Rule | Value |
| --- | --- |
| Tax | 8% of the subtotal, rounded to the nearest cent |
| Shipping | $5.99 flat |
| Free shipping | when the subtotal is $100.00 or more |
| Most of one product | 10 |

## Tech

- JavaScript (ES modules), no framework
- HTML and CSS (Grid and custom properties), no CSS library
- [Vite](https://vitejs.dev/) for the dev server and the build
- FakeStoreAPI for the data
- State: a small cart module with a subscribe/notify pattern (`src/cart.js`); the screen redraws from it

## Run it locally

You need [Node.js](https://nodejs.org/) installed.

```bash
cd Task-04-Ecommerce-Store
npm install
npm run dev
```

Open the address shown in the terminal (usually `http://localhost:5173`).

To check the production build:

```bash
npm run build
npm run preview
```

## Project structure

```text
Task-04-Ecommerce-Store/
├── index.html          page structure, cart drawer, checkout window
└── src/
    ├── main.js         starts everything: catalog, filters, cart badge, drawer, checkout
    ├── api.js          fetches products (timeout and error types)
    ├── products.js     cleans the API data, works out the badges
    ├── filters.js      search, category filter, sorting
    ├── cards.js        builds the product cards and loading placeholders
    ├── cart.js         the cart: state, saving, totals, pricing rules
    ├── cart-view.js    draws the cart lines and totals inside the drawer
    ├── checkout.js     the simulated checkout window
    ├── money.js        money in cents and currency formatting
    └── style.css       all styling
```

## Notes and limits

- FakeStoreAPI spells the jewelry category "jewelery"; the page shows it as "Jewelry".
- The API has no stock levels, so the limit of 10 per product is a store rule, not real stock.
- Prices, photos and names in a saved cart are refreshed from the API when the catalog loads. If the API is down, the saved cart still opens from the data stored in the browser.
- Not tested on very old browsers. The checkout window uses the native `<dialog>` element.