const items = [
  ["Chocolate Truffle Cake", "Cakes", 550],
  ["Black Forest Cake", "Cakes", 520],
  ["White Forest Cake", "Cakes", 540],
  ["Red Velvet Cake", "Cakes", 620],
  ["Pineapple Cake", "Cakes", 480],
  ["Butterscotch Cake", "Cakes", 520],
  ["Chocolate Pastry", "Pastries", 75],
  ["Red Velvet Pastry", "Pastries", 90],
  ["Pineapple Pastry", "Pastries", 70],
  ["Dutch Chocolate Pastry", "Pastries", 95],
  ["Brownie", "Pastries", 85],
  ["Chocolate Donut", "Pastries", 65],
  ["Cinnamon Roll", "Pastries", 80],
  ["Tea Cake", "Cakes", 160],
  ["Veg Puff", "Snacks", 25],
  ["Paneer Puff", "Snacks", 35],
  ["Cheese Garlic Bread", "Snacks", 90],
  ["Veg Sandwich", "Snacks", 60],
  ["Garlic Breadsticks", "Snacks", 80],
  ["Milk Bread", "Breads", 45],
  ["Whole Wheat Bread", "Breads", 55],
  ["Multigrain Bread", "Breads", 70],
  ["Burger Bun (Pack of 4)", "Breads", 40],
  ["Pav (Pack of 6)", "Breads", 35],
  ["Choco Chip Cookies", "Cookies", 120],
  ["Butter Cookies", "Cookies", 100],
  ["Jeera Cookies", "Cookies", 90],
  ["Oatmeal Cookies", "Cookies", 130],
].map((x, i) => ({ id: i + 1, name: x[0], category: x[1], price: x[2] }));
const cart = {};
const money = (n) => "₹" + n.toLocaleString("en-IN");
const productBox = document.getElementById("products");
function showProducts(cat = "All") {
  productBox.innerHTML = items
    .filter((p) => cat === "All" || p.category === cat)
    .map(
      (p) =>
        `<article class="product"><span class="kind">${p.category}</span><h3>${p.name}</h3><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add" data-add="${p.id}">+ Add</button></div></article>`,
    )
    .join("");
}
function showCart() {
  let rows = Object.entries(cart).filter(([, q]) => q > 0),
    count = rows.reduce((s, [, q]) => s + q, 0),
    sum = rows.reduce((s, [id, q]) => s + items[id - 1].price * q, 0);
  document.getElementById("count").textContent =
    count + " " + (count === 1 ? "item" : "items");
  document.getElementById("total").textContent = money(sum);
  document.getElementById("cart").innerHTML = rows.length
    ? rows
        .map(([id, q]) => {
          let p = items[id - 1];
          return `<div class="cart-row"><div><div class="cart-name">${p.name}</div><div class="cart-unit">${money(p.price)} each</div></div><div class="qty"><button data-step="-1" data-id="${id}">−</button><b>${q}</b><button data-step="1" data-id="${id}">+</button></div><button class="remove" data-remove="${id}">×</button></div>`;
        })
        .join("")
    : '<div class="empty">♡<b>Your order is waiting</b><span>Add something delicious from our products.</span></div>';
}
function toast(t) {
  let el = document.getElementById("toast");
  el.textContent = t;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2000);
}
productBox.addEventListener("click", (e) => {
  let b = e.target.closest("[data-add]");
  if (!b) return;
  let id = +b.dataset.add;
  cart[id] = (cart[id] || 0) + 1;
  showCart();
  toast("Added to your order.");
});
document.getElementById("cart").addEventListener("click", (e) => {
  let b = e.target.closest("[data-id]"),
    r = e.target.closest("[data-remove]");
  if (b) {
    let id = +b.dataset.id;
    cart[id] = Math.max(0, (cart[id] || 0) + +b.dataset.step);
    showCart();
  }
  if (r) {
    delete cart[+r.dataset.remove];
    showCart();
    toast("Item removed.");
  }
});
document.getElementById("categories").addEventListener("click", (e) => {
  let b = e.target.closest("[data-cat]");
  if (!b) return;
  document
    .querySelectorAll("[data-cat]")
    .forEach((x) => x.classList.remove("chosen"));
  b.classList.add("chosen");
  showProducts(b.dataset.cat);
});
const links = document.getElementById("links"),
  toggle = document.getElementById("toggle");
toggle.addEventListener("click", () => links.classList.toggle("open"));
links
  .querySelectorAll("a")
  .forEach((a) =>
    a.addEventListener("click", () => links.classList.remove("open")),
  );
const observer = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting)
        links
          .querySelectorAll('a[href^="#"]')
          .forEach((a) =>
            a.classList.toggle(
              "active",
              a.getAttribute("href") === "#" + e.target.id,
            ),
          );
    }),
  { rootMargin: "-30% 0px -60% 0px" },
);
document
  .querySelectorAll("main section[id]")
  .forEach((s) => observer.observe(s));
document.getElementById("orderForm").addEventListener("submit", (e) => {
  e.preventDefault();
  let name = document.getElementById("name").value.trim(),
    phone = document.getElementById("phone").value.trim(),
    address = document.getElementById("address").value.trim(),
    qty = Object.values(cart).reduce((a, b) => a + b, 0);
  let errors = {
    name: name ? "" : "Please enter your full name.",
    phone: /^\d{10}$/.test(phone)
      ? ""
      : "Enter a valid 10-digit mobile number.",
    address:
      address.length >= 8 ? "" : "Please enter a complete delivery address.",
  };
  document.getElementById("nameErr").textContent = errors.name;
  document.getElementById("phoneErr").textContent = errors.phone;
  document.getElementById("addressErr").textContent = errors.address;
  let m = document.getElementById("message");
  m.className = "message";
  if (!qty) {
    m.textContent = "Please add at least one product to your order.";
    m.classList.add("bad");
    return;
  }
  if (errors.name || errors.phone || errors.address) {
    m.textContent = "Please correct the highlighted details.";
    m.classList.add("bad");
    return;
  }
  let total = Object.entries(cart).reduce(
    (s, [id, q]) => s + items[id - 1].price * q,
    0,
  );
  m.textContent = `Thank you, ${name}! Your demo order total is ${money(total)}.`;
  m.classList.add("good");
  e.target.reset();
  Object.keys(cart).forEach((k) => delete cart[k]);
  showCart();
});
document
  .getElementById("phone")
  .addEventListener(
    "input",
    (e) => (e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10)),
  );
document.getElementById("year").textContent = new Date().getFullYear();
showProducts();
showCart();
