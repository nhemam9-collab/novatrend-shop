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
// Ajouter un produit au panier
function addToCart(id) {
  // Ajoute l'objet au tableau local
  cart.push({
    id: id,
    name: products[id].name,
    price: products[id].price
  });

  // Sauvegarde dans le navigateur et met à jour le badge (0)
  saveCart();
  updateCartCount();

  // Affiche le message stylisé (défini plus bas)
  showNotification("Produit ajouté au panier !");
}

function showNotification(message) {
  const toast = document.createElement("div");
  toast.className = "toast-notification";
  toast.innerText = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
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

  // On envoie seulement les IDs, pas les prix !
  const items = cart.map(item => ({
    id: item.id,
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
    alert("Erreur lors de la création de la session de paiement.");
  }
}

// Si on est sur la page panier, on l'affiche au chargement
if (document.getElementById("cart-items")) {
    displayCart();
}

// Fonction pour créer et afficher la bulle de notification
function showNotification(message) {
  // Crée l'élément div dans le code
  const toast = document.createElement("div");
  toast.className = "toast-notification";
  toast.innerText = message;
  
  // L'ajoute à la page
  document.body.appendChild(toast);

  // Le supprime automatiquement après 3 secondes
  setTimeout(() => {
    toast.remove();
  }, 3000);
}