// ===============================
// PRODUITS
// ===============================
const products = {
  1: { name: "Mini Projecteur 4K Portable", price: 5990 },
  2: { name: "Bouteille Isotherme SmartLED", price: 2990 }
};

// ===============================
// PANIER (localStorage)
// ===============================
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Ajouter au panier
function addToCart(id) {
  cart.push({
    id,
    name: products[id].name,
    price: products[id].price
  });

  saveCart();
  updateCartCount();
  alert("Produit ajouté au panier !");
}

// Ouvrir la page panier
function openCart() {
  window.location.href = "panier.html";
}

// ===============================
// AFFICHAGE PANIER (panier.html uniquement)
// ===============================
function displayCart() {
  const container = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");

  if (!container || !totalEl) return;

  container.innerHTML = "";
  let total = 0;

  cart.forEach((item, index) => {
    total += item.price;

    container.innerHTML += `
      <div class="cart-item">
        <span>${item.name}</span>
        <span>${(item.price / 100).toFixed(2)} €</span>
        <button onclick="removeFromCart(${index})">❌</button>
      </div>
    `;
  });

  totalEl.textContent = (total / 100).toFixed(2) + " €";
}

// Supprimer un produit
function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  displayCart();
  updateCartCount();
}

// Compteur panier (header)
function updateCartCount() {
  const countEl = document.getElementById("cart-count");
  if (countEl) countEl.textContent = cart.length;
}

// Initialisation compteur
updateCartCount();

// ===============================
// CHECKOUT STRIPE
// ===============================
async function checkout() {
  if (cart.length === 0) {
    alert("Votre panier est vide");
    return;
  }

  const items = cart.map(item => ({
    title: item.name,
    price: item.price / 100,
    qty: 1
  }));

  const res = await fetch("/api/create-checkout-session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items })
  });

  const data = await res.json();

  if (data.sessionUrl) {
    window.location.href = data.sessionUrl;
  } else {
    alert("Erreur Stripe");
  }
}
