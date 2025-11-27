const products = [
  { id: "p1", title: "NovaWatch™ Mini", price: 34.90, img: "banner.png", desc: "Montre connectée compacte — suivi sommeil et fréquence cardiaque." },
  { id: "p2", title: "LumiClip™ LED", price: 19.90, img: "banner.png", desc: "Lampe LED rechargeable clipable — 3 intensités." },
  { id: "p3", title: "SafeBag™ Anti-vol", price: 39.90, img: "banner.png", desc: "Sac antivol avec poches secrètes et port USB." },
  { id: "p4", title: "FlexBottle™", price: 17.90, img: "banner.png", desc: "Gourde pliable en silicone — ultra-compacte." },
  { id: "p5", title: "GlowMirror™", price: 29.90, img: "banner.png", desc: "Miroir LED tactile — 3 teintes de lumière." },
  { id: "p6", title: "ChillPad™", price: 24.90, img: "banner.png", desc: "Coussin mémoire rafraîchissant — confort optimal." }
];

const productsEl = document.getElementById('products');
const cartCount = document.getElementById('cart-count');
const cartToggle = document.getElementById('cart-toggle');
const orderSection = document.getElementById('order-section');
const cartItemsEl = document.getElementById('cart-items');
const checkoutForm = document.getElementById('checkout-form');
const orderMsg = document.getElementById('order-msg');

let cart = JSON.parse(localStorage.getItem('cart') || '[]');

function renderProducts(){
  productsEl.innerHTML = '';
  products.forEach(p=>{
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <h4>${p.title}</h4>
      <p class="desc">${p.desc}</p>
      <p class="price">${p.price.toFixed(2)} €</p>
      <p><button data-id="${p.id}" class="add-btn">Ajouter au panier</button></p>
    `;
    productsEl.appendChild(card);
  });
}

function updateCartCount(){
  const qty = cart.reduce((s,i)=>s+i.qty,0);
  cartCount.textContent = qty;
  localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(id){
  const prod = products.find(p=>p.id===id);
  const existing = cart.find(c=>c.id===id);
  if(existing){ existing.qty += 1 } else { cart.push({id:prod.id,title:prod.title,price:prod.price,qty:1}) }
  updateCartCount();
  alert('Produit ajouté au panier');
}

function renderCart(){
  if(cart.length===0){ cartItemsEl.innerHTML = '<p>Panier vide</p>'; return }
  cartItemsEl.innerHTML = '';
  cart.forEach(item=>{
    const div = document.createElement('div');
    div.innerHTML = `<strong>${item.title}</strong> — ${item.qty} × ${item.price.toFixed(2)} € = ${(item.qty*item.price).toFixed(2)} € <button class="remove" data-id="${item.id}">✖</button>`;
    cartItemsEl.appendChild(div);
  });
  const total = cart.reduce((s,i)=>s+i.qty*i.price,0).toFixed(2);
  const totDiv = document.createElement('div');
  totDiv.innerHTML = `<hr><strong>Total: ${total} €</strong>`;
  cartItemsEl.appendChild(totDiv);
}

document.addEventListener('click', e=>{
  if(e.target.matches('.add-btn')) addToCart(e.target.dataset.id);
  if(e.target.matches('.remove')) {
    cart = cart.filter(c=>c.id!==e.target.dataset.id);
    updateCartCount(); renderCart();
  }
});

cartToggle.addEventListener('click', ()=>{
  orderSection.classList.toggle('hidden');
  renderCart();
});

checkoutForm.addEventListener('submit', async (ev)=>{
  ev.preventDefault();
  if(cart.length===0){ alert('Le panier est vide'); return }
  const form = new FormData(checkoutForm);
  const payload = {
    items: cart,
    customer: { name: form.get('name'), email: form.get('email'), address: form.get('address') }
  };

  try {
    const res = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.sessionUrl) {
      // redirection vers Stripe Checkout si vous avez construit session.url côté serveur
      window.location = data.sessionUrl;
    } else if (data.sessionId) {
      const stripe = Stripe('pk_test_XXXXXXXXXXXXXXXXXXXXXXXX'); // remplacez par votre clé publique
      await stripe.redirectToCheckout({ sessionId: data.sessionId });
    } else {
      orderMsg.textContent = 'Erreur lors de la création de la session de paiement.';
      console.error(data);
    }
  } catch (err) {
    console.error(err);
    alert('Erreur réseau lors du paiement.');
  }
});

window.addEventListener('load', ()=>{
  renderProducts();
  updateCartCount();
  document.getElementById('year').textContent = new Date().getFullYear();
});
