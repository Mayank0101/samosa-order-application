/* Buy Your Own Samosa — frontend logic */
(() => {
  "use strict";

  const PRODUCTS = [
    {
      id: "duo",
      name: "Samosa Duo",
      pieces: 2,
      price: 30,
      badge: "Snack",
      desc: "Two golden, flaky samosas — perfect for a quick bite.",
      image: "images/samosa-duo.png",
    },
    {
      id: "quad",
      name: "Samosa Quad",
      pieces: 4,
      price: 60,
      badge: "Popular",
      desc: "Four crispy samosas — ideal for sharing with a friend.",
      image: "images/samosa-quad.png",
    },
    {
      id: "bucket",
      name: "Samosa Bucket",
      pieces: 10,
      price: 150,
      badge: "Party pack",
      desc: "A bucket of ten hot samosas — best for groups and parties.",
      image: "images/samosa-bucket.png",
    },
  ];

  const MERCHANT_UPI = "mks01011986@okhdfcbank";
  const MERCHANT_NAME = "Mayank Shrivastava";

  const state = {
    cart: {}, // { productId: qty }
    customer: null,
    orderId: null,
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  /* ---------- Menu ---------- */
  function samosaSvg() {
    return `
      <svg class="samosa-svg" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="samosaG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fbbf24"/>
            <stop offset="60%" stop-color="#d97706"/>
            <stop offset="100%" stop-color="#92400e"/>
          </linearGradient>
        </defs>
        <polygon points="60,14 104,98 16,98"
          fill="url(#samosaG)" stroke="#6b3708" stroke-width="2.5"
          stroke-linejoin="round"/>
        <path d="M60 14 L60 98" stroke="#6b3708" stroke-width="2"
          stroke-dasharray="4 5" opacity="0.55"/>
        <path d="M30 70 Q45 62 60 70 T90 70" stroke="#6b3708"
          stroke-width="1.6" fill="none" opacity="0.4"/>
        <circle cx="44" cy="84" r="2" fill="#6b3708" opacity="0.4"/>
        <circle cx="74" cy="82" r="2" fill="#6b3708" opacity="0.4"/>
      </svg>`;
  }

  function renderMenu() {
    const grid = $("#menu-grid");
    grid.innerHTML = PRODUCTS.map(
      (p) => `
      <article class="product-card" data-id="${p.id}">
        <div class="product-illustration">
          <span class="product-badge">${p.badge}</span>
          <img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy" />
        </div>
        <h3>${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <div class="product-footer">
          <span class="price">&#8377;${p.price}</span>
          <button class="btn-primary add-btn" data-id="${p.id}">Add to cart</button>
        </div>
      </article>`
    ).join("");

    grid.querySelectorAll(".add-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.dataset.id;
        addToCart(id);
        openCart();
      });
    });
  }

  /* ---------- Cart ---------- */
  function addToCart(id) {
    state.cart[id] = (state.cart[id] || 0) + 1;
    renderCart();
  }
  function updateQty(id, delta) {
    const next = (state.cart[id] || 0) + delta;
    if (next <= 0) delete state.cart[id];
    else state.cart[id] = next;
    renderCart();
  }

  function cartLines() {
    return Object.entries(state.cart)
      .map(([id, qty]) => {
        const p = PRODUCTS.find((x) => x.id === id);
        return { ...p, qty, lineTotal: p.price * qty };
      });
  }
  function cartTotal() {
    return cartLines().reduce((s, l) => s + l.lineTotal, 0);
  }
  function cartCount() {
    return Object.values(state.cart).reduce((s, q) => s + q, 0);
  }

  function renderCart() {
    const items = $("#cart-items");
    const lines = cartLines();

    items.innerHTML = lines
      .map(
        (l) => `
        <div class="cart-row" data-id="${l.id}">
          <div>
            <h4>${l.name}</h4>
            <div class="sub">${l.pieces} pcs &middot; &#8377;${l.price} each</div>
            <div class="qty-ctrl" style="margin-top:8px">
              <button data-act="dec" data-id="${l.id}" aria-label="Decrease">&minus;</button>
              <span>${l.qty}</span>
              <button data-act="inc" data-id="${l.id}" aria-label="Increase">+</button>
            </div>
          </div>
          <div class="row-right">
            <div class="row-price">&#8377;${l.lineTotal}</div>
          </div>
        </div>`
      )
      .join("");

    items.querySelectorAll("button[data-act]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const { act, id } = e.currentTarget.dataset;
        updateQty(id, act === "inc" ? 1 : -1);
      });
    });

    $("#cart-total").textContent = `₹${cartTotal()}`;
    $("#cart-count").textContent = cartCount();
    $("#checkout-btn").disabled = lines.length === 0;
  }

  function openCart() {
    $("#cart-drawer").classList.add("open");
    $("#cart-backdrop").classList.add("show");
    $("#cart-drawer").setAttribute("aria-hidden", "false");
  }
  function closeCart() {
    $("#cart-drawer").classList.remove("open");
    $("#cart-backdrop").classList.remove("show");
    $("#cart-drawer").setAttribute("aria-hidden", "true");
  }

  /* ---------- View navigation ---------- */
  function showView(name) {
    $$(".view").forEach((v) => v.classList.remove("active"));
    $(`#view-${name}`).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- Checkout ---------- */
  function renderSummary() {
    const list = $("#summary-list");
    list.innerHTML = cartLines()
      .map(
        (l) => `
        <li>
          <span>${l.name} &times; ${l.qty}</span>
          <span>&#8377;${l.lineTotal}</span>
        </li>`
      )
      .join("");
    $("#summary-total").textContent = `₹${cartTotal()}`;
  }

  /* ---------- Payment ---------- */
  function generateOrderId() {
    const t = Date.now().toString(36).toUpperCase();
    const r = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `SAM-${t}-${r}`;
  }

  function buildUpiUri(amount, orderId) {
    const params = new URLSearchParams({
      pa: MERCHANT_UPI,
      pn: MERCHANT_NAME,
      am: amount.toFixed(2),
      cu: "INR",
      tn: `Order ${orderId}`,
    });
    return `upi://pay?${params.toString()}`;
  }

  function renderPayment() {
    const amount = cartTotal();
    const orderId = generateOrderId();
    state.orderId = orderId;

    $("#pay-amount").textContent = `₹${amount}`;
    $("#upi-id").textContent = MERCHANT_UPI;
    $("#order-id").textContent = orderId;

    const uri = buildUpiUri(amount, orderId);
    const canvas = $("#qr-canvas");
    QRCode.toCanvas(
      canvas,
      uri,
      { width: 240, margin: 1, color: { dark: "#2b1a0b", light: "#ffffff" } },
      (err) => {
        if (err) console.error("QR error:", err);
      }
    );
  }

  /* ---------- Success ---------- */
  function renderReceipt() {
    const rows = cartLines()
      .map(
        (l) => `
        <div class="r-row">
          <span>${l.name} &times; ${l.qty}</span>
          <span>&#8377;${l.lineTotal}</span>
        </div>`
      )
      .join("");

    const c = state.customer || {};
    $("#receipt").innerHTML = `
      <div class="r-row"><span>Order ID</span><strong>${state.orderId || "—"}</strong></div>
      <div class="r-row"><span>Name</span><span>${c.name || ""}</span></div>
      <div class="r-row"><span>Phone</span><span>${c.phone || ""}</span></div>
      <div class="r-row"><span>Address</span><span style="max-width:60%;text-align:right">${c.address || ""}</span></div>
      <hr style="border:none;border-top:1px dashed #d8b98b;margin:10px 0"/>
      ${rows}
      <div class="r-row r-total"><span>Total paid</span><span>&#8377;${cartTotal()}</span></div>
    `;
  }

  function resetApp() {
    state.cart = {};
    state.customer = null;
    state.orderId = null;
    renderCart();
    $("#checkout-form").reset();
    showView("menu");
  }

  /* ---------- Wire up events ---------- */
  function bindEvents() {
    $("#cart-toggle").addEventListener("click", openCart);
    $("#cart-close").addEventListener("click", closeCart);
    $("#cart-backdrop").addEventListener("click", closeCart);

    $("#checkout-btn").addEventListener("click", () => {
      closeCart();
      renderSummary();
      showView("checkout");
    });

    $$(".back-btn").forEach((b) =>
      b.addEventListener("click", (e) => showView(e.currentTarget.dataset.back))
    );

    $("#checkout-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const data = new FormData(form);
      state.customer = {
        name: data.get("name").toString().trim(),
        phone: data.get("phone").toString().trim(),
        address: data.get("address").toString().trim(),
      };
      showView("payment");
      renderPayment();
    });

    $("#paid-btn").addEventListener("click", () => {
      renderReceipt();
      state.cart = {};
      renderCart();
      showView("success");
    });

    const goHome = () => {
      closeCart();
      showView("menu");
    };
    $("#home-link").addEventListener("click", goHome);
    $("#home-link").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        goHome();
      }
    });

    $("#new-order-btn").addEventListener("click", resetApp);
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    renderMenu();
    renderCart();
    bindEvents();
  });
})();
