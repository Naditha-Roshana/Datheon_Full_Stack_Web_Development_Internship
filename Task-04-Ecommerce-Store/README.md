# Task 04 | Datheon Market

**Naditha Roshana** · Datheon Full Stack Web Development Internship, Cohort 2026

A demo online store. Products load live from FakeStoreAPI, and the cart works the way a store cart should. The checkout is **simulated**: no payment is taken, nothing is sent anywhere, and no personal details are saved.

**Live:** Not deployed. Run it locally (see below).

## Screenshots

![Product catalog with filters and badges](screenshots/catalog.png)
![Cart drawer with totals](screenshots/cart.png)

## Architecture

The app is plain JavaScript modules with no framework, built with Vite. `main.js` starts everything. `api.js` fetches the products, and `products.js` cleans the data and works out the badges. `filters.js` and `cards.js` draw the catalog. The cart lives in `cart.js`, which holds the state, the saved copy in `localStorage` and the pricing rules. The cart drawer, the checkout window and the money formatting each have their own module and all read from the cart. A Content Security Policy is added to the production build so the browser only loads the allowed sources.

```mermaid
flowchart TB
    Visitor(["Visitor"]) --> Page["index.html<br/>catalog, cart drawer, checkout dialog"]
    Page --> Main["src/main.js<br/>starts everything"]
    Main --> API["src/api.js<br/>fetch, 10 s timeout, typed errors"]
    API --> FSA["FakeStoreAPI<br/>/products"]
    API --> Products["src/products.js<br/>clean data, badges"]
    Products --> Filters["src/filters.js<br/>search, category, sort"]
    Filters --> Cards["src/cards.js<br/>product cards, loading placeholders"]
    Main --> Cart["src/cart.js<br/>state, totals, pricing, saving"]
    Cart <--> LS[("localStorage<br/>datheon-market:cart")]
    Cart --> CartView["src/cart-view.js<br/>drawer lines and totals"]
    Cart --> Checkout["src/checkout.js<br/>simulated order"]
    CartView --> Money["src/money.js<br/>cents and currency"]
    Checkout --> Money
    Products --> Security["src/security.js<br/>safe image URLs"]
    CartView --> Security
```

### Project structure

```text
Task-04-Ecommerce-Store/
├── index.html        Page structure, cart drawer, checkout window
├── vite.config.js    Dev server and the Content Security Policy for builds
└── src/
    ├── main.js       Starts everything: catalog, filters, cart badge, drawer, checkout
    ├── api.js        Fetches products (timeout and error types)
    ├── products.js   Cleans the API data, works out the badges
    ├── filters.js    Search, category filter, sorting
    ├── cards.js      Product cards and loading placeholders
    ├── cart.js       The cart: state, saving, totals, pricing rules
    ├── cart-view.js  Draws the cart lines and totals in the drawer
    ├── checkout.js   The simulated checkout window
    ├── money.js      Money in cents and currency formatting
    ├── security.js   Checks image links before they are used
    ├── loading.js    Loading state for the catalog
    └── style.css     All styling
```

## Features

**Catalog**
- Products fetched from `https://fakestoreapi.com/products`
- Product cards with photo, title, star rating, price and badges
- Badges come only from the real rating data: **Top rated** (rating 4.5 or higher with at least 100 ratings) and **Most reviewed** (the single product with the most ratings)
- Category filters: All, Electronics, Jewelry, Clothing (men's and women's together)
- Live search that matches the start of words in the title and category
- Sorting: featured (API order), price low to high, price high to low, best rated
- Loading placeholders, and clear messages with a "Try again" button when the store can not be reached, is slow, or sends unexpected data

**Cart**
- Slide-out cart drawer with a counter badge on the navbar
- Quantity + and − buttons (1 to 10 per product), remove button and line totals
- Subtotal, shipping, tax and total, calculated in whole cents so there are no rounding errors
- Free-shipping progress hint
- Saved in the browser, kept in step between tabs, and refreshed from the catalog: changed prices are updated, and products no longer sold are removed with a notice
- The functions the brief asked for live in `src/cart.js`: `addToCart()`, `removeFromCart()`, `updateQuantity()` and `calculateTotal()`

**Checkout (simulated)**
- Checkout window with name, email and address checks and an order summary
- A short "placing your order" step, then a confirmation with a generated demo order number
- The cart is cleared after the order. If the cart changes in another tab while an order is being placed, the order is not confirmed.

**Accessibility**
- Keyboard friendly: visible focus, focus moves into the drawer and the checkout window and comes back afterwards, and Esc closes them
- The page behind the drawer and the checkout window can not be reached by keyboard or screen reader while they are open
- Screen readers are told when items are added, changed or removed, and when an order is placed
- Buttons and fields are at least 44 px tall, and `prefers-reduced-motion` is respected
- Text from the API is always inserted as text, never as HTML

## Tech stack

| Layer | Technology |
| --- | --- |
| Language | JavaScript (ES modules), no framework |
| Markup and styling | HTML5, CSS3 with Grid and custom properties, no CSS library |
| Build | Vite 8 (dev server and production build) |
| Data | FakeStoreAPI |
| State | A small cart module with a subscribe/notify pattern; the screen redraws from it |
| Saved cart | `localStorage` |
| Security | Content Security Policy in the production build |

## Run locally

Requires Node.js 22.12 or newer. From this folder:

```bash
npm install
npm run dev
```

Open the address shown in the terminal (usually `http://localhost:5173`).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build |
| `npm run preview` | Preview the production build |

## Task specifics

### Demo pricing rules

FakeStoreAPI has no tax or shipping data, so these rules are made up for the demo (see `PRICING` in `src/cart.js`):

| Rule | Value |
| --- | --- |
| Tax | 8% of the subtotal, rounded to the nearest cent |
| Shipping | $5.99 flat |
| Free shipping | When the subtotal is $100.00 or more |
| Most of one product | 10 |

### Security

- The production build sends a Content Security Policy (set in `vite.config.js`). The page may only run its own script, load styles from our stylesheet and Google Fonts, load images from our site or FakeStoreAPI, and call FakeStoreAPI. Inline scripts and `eval` are blocked.
- The dev server does not get this policy, because live reload needs extra permissions.
- Product text is inserted as text, and image links are checked by `security.js` before they are used.

### Notes and limits

- FakeStoreAPI spells the jewelry category "jewelery"; the page shows it as "Jewelry".
- The API has no stock levels, so the limit of 10 per product is a store rule, not real stock.
- Prices, photos and names in a saved cart are refreshed from the API when the catalog loads. If the API is down, the saved cart still opens from the data stored in the browser.
- Not tested on very old browsers. The checkout window uses the native `<dialog>` element.

## Author

**Naditha Roshana**

- [GitHub](https://github.com/Naditha-Roshana)
- [LinkedIn](https://www.linkedin.com/in/naditha-roshana-465045447/)