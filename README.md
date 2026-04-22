# Buy Your Own Samosa

A beautiful, zero-build web app to order samosas online and pay via a UPI QR code.

## Menu

| Combo          | Pieces | Price   |
| -------------- | ------ | ------- |
| Samosa Duo     | 2      | ₹30     |
| Samosa Quad    | 4      | ₹60     |
| Samosa Bucket  | 10     | ₹150    |

## Features

- Modern, responsive UI with warm samosa-themed styling
- Three fixed combos (Duo / Quad / Bucket)
- Slide-in cart drawer with quantity controls
- Checkout form (name, phone, delivery address)
- UPI payment screen with a scannable QR code (works with GPay, PhonePe, Paytm)
- Order confirmation receipt with a unique order ID

## Project structure

```
.
├── index.html      # App shell & all views (menu, checkout, payment, success)
├── styles.css      # Theme, layout, components, animations
├── app.js          # Cart logic, navigation, UPI QR generation
└── README.md
```

## How to run

This is a static web app — no build step, no server required.

### Option 1 — Open directly

Just double-click `index.html` (or open it in your browser).

### Option 2 — Serve locally (recommended)

From the project folder:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080 in your browser.

Or with Node:

```bash
npx serve .
```

## Configuring the UPI destination

Edit the two constants near the top of `app.js`:

```js
const MERCHANT_UPI = "mks01011986@okhdfcbank"; // Your UPI ID
const MERCHANT_NAME = "Mayank Shrivastava";
```

The QR encodes a standard `upi://pay?...` URI, so any Indian UPI app will pick up the payee, name, amount and a transaction note containing the order ID.

## Dependencies

- [qrcode](https://github.com/soldair/node-qrcode) — loaded from a CDN for generating the payment QR code.

No installation or package manager required.
