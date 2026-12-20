// ===============================
// 1. Mobile menu (hamburger button)
// ===============================
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

menuToggle.addEventListener("click", function () {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close the menu after tapping a link
nav.addEventListener("click", function (event) {
  if (event.target.tagName === "A") {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

// ===============================
// 2. Order cart (Add to order)
// ===============================
// cart looks like: { "Classic Fudge": { price: 60, qty: 2 } }
const cart = {};

const cartList = document.getElementById("cartList");
const cartTotal = document.getElementById("cartTotal");
const orderCount = document.getElementById("orderCount");

function renderCart() {
  cartList.innerHTML = "";
  let total = 0;
  let count = 0;

  const names = Object.keys(cart);

  if (names.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "Your order is empty. Add brownies from the menu.";
    cartList.appendChild(empty);
  }

  names.forEach(function (name) {
    const item = cart[name];
    total += item.price * item.qty;
    count += item.qty;

    const row = document.createElement("div");
    row.className = "cart-row";

    const label = document.createElement("span");
    label.className = "cart-name";
    label.textContent = name + " × " + item.qty;

    const amount = document.createElement("span");
    amount.textContent = "₹" + item.price * item.qty;

    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.dataset.action = "minus";
    minus.dataset.name = name;
    minus.setAttribute("aria-label", "Remove one " + name);

    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.dataset.action = "plus";
    plus.dataset.name = name;
    plus.setAttribute("aria-label", "Add one " + name);

    row.append(label, amount, minus, plus);
    cartList.appendChild(row);
  });

  cartTotal.textContent = "₹" + total;
  orderCount.textContent = count;
}

// "Add to order" buttons on the menu cards
document.querySelectorAll(".add-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    const card = button.closest(".card");
    const name = card.dataset.name;
    const price = Number(card.dataset.price);

    if (cart[name]) {
      cart[name].qty += 1;
    } else {
      cart[name] = { price: price, qty: 1 };
    }
    renderCart();
  });
});

// + and − buttons inside the order list
cartList.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) return;

  const name = button.dataset.name;
  if (!cart[name]) return;

  if (button.dataset.action === "plus") {
    cart[name].qty += 1;
  } else if (button.dataset.action === "minus") {
    cart[name].qty -= 1;
    if (cart[name].qty <= 0) {
      delete cart[name];
    }
  }
  renderCart();
});

// ===============================
// 3. Order form validation
// ===============================
const orderForm = document.getElementById("orderForm");
const formMessage = document.getElementById("formMessage");

function setError(inputId, errorId, message) {
  document.getElementById(errorId).textContent = message;
  document.getElementById(inputId).classList.toggle("invalid", message !== "");
}

orderForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.replace(/[\s-]/g, "").replace(/^(\+91|91)/, "");
  const address = document.getElementById("custAddress").value.trim();

  let valid = true;

  if (name.length < 2) {
    setError("custName", "nameError", "Enter your name (at least 2 letters).");
    valid = false;
  } else {
    setError("custName", "nameError", "");
  }

  if (!/^[6-9]\d{9}$/.test(phone)) {
    setError("custPhone", "phoneError", "Enter a valid 10-digit mobile number.");
    valid = false;
  } else {
    setError("custPhone", "phoneError", "");
  }

  if (address.length < 8) {
    setError("custAddress", "addressError", "Enter your full delivery address.");
    valid = false;
  } else {
    setError("custAddress", "addressError", "");
  }

  if (Object.keys(cart).length === 0) {
    formMessage.textContent = "Add at least one brownie to your order first.";
    formMessage.className = "error";
    return;
  }

  if (!valid) {
    formMessage.textContent = "Please fix the highlighted fields.";
    formMessage.className = "error";
    return;
  }

  // Order is valid. (No real server yet, so we just show a confirmation.)
  formMessage.textContent = "Thanks, " + name + "! Your order of " + cartTotal.textContent + " is placed.";
  formMessage.className = "success";

  Object.keys(cart).forEach(function (key) { delete cart[key]; });
  orderForm.reset();
  renderCart();
});

// Show the empty order message when the page loads
renderCart();