// Get selected products from browser storage
let cart = JSON.parse(localStorage.getItem("deepBakeryCart") || "[]");

const cartItems = document.getElementById("cartItems");
const grandTotal = document.getElementById("grandTotal");

function displayCart() {
  let total = 0;

  if (cart.length === 0) {
    cartItems.innerHTML =
      "<p>Your cart is empty. Please select products first.</p>";
    grandTotal.textContent = "₹0";
    return;
  }

  cartItems.innerHTML = cart
    .map((item, index) => {
      let amount = item.price * item.qty;
      total += amount;

      return `
        <div class="cart-row">
            <div>
                <h4>${item.name}</h4>
                <p>₹${item.price} × ${item.qty}</p>
            </div>

            <strong>₹${amount}</strong>

            <button onclick="removeItem(${index})">×</button>
        </div>
        `;
    })
    .join("");

  grandTotal.textContent = "₹" + total.toLocaleString("en-IN");
}

function removeItem(index) {
  cart.splice(index, 1);

  localStorage.setItem("deepBakeryCart", JSON.stringify(cart));

  displayCart();
}

document.getElementById("mobile").addEventListener("input", function () {
  this.value = this.value.replace(/\D/g, "").slice(0, 10);
});

document
  .getElementById("checkoutForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const name = document.getElementById("customerName").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const address = document.getElementById("address").value.trim();

    const nameError = document.getElementById("nameError");
    const mobileError = document.getElementById("mobileError");
    const addressError = document.getElementById("addressError");
    const message = document.getElementById("formMessage");

    nameError.textContent = "";
    mobileError.textContent = "";
    addressError.textContent = "";
    message.textContent = "";

    let valid = true;

    if (!/^[a-zA-Z ]{2,}$/.test(name)) {
      nameError.textContent = "Please enter a valid name.";
      valid = false;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      mobileError.textContent = "Enter a valid 10-digit Indian mobile number.";
      valid = false;
    }

    if (address.length < 8) {
      addressError.textContent = "Please enter a complete address.";
      valid = false;
    }

    if (cart.length === 0) {
      message.textContent = "Your cart is empty. Add products first.";
      valid = false;
    }

    if (!valid) return;

    let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    let orderId = "DB" + Date.now().toString().slice(-8);

    document.getElementById("successBox").hidden = false;
    document.querySelector(".container").hidden = true;

    document.getElementById("orderNumber").textContent =
      "Demo Order ID: " +
      orderId +
      " | Total: ₹" +
      total.toLocaleString("en-IN");

    // Clear cart after successful demo checkout
    localStorage.removeItem("deepBakeryCart");
  });

displayCart();
