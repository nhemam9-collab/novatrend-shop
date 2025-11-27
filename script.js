// -------------------------------
// PRODUITS DU SITE
// -------------------------------
const products = {
    1: { name: "Mini Projecteur 4K Portable", price: 5990 },
    2: { name: "Bouteille Isotherme SmartLED", price: 2990 },
    3: { name: "Lampe Lune 3D Rechargeable", price: 3490 },
    4: { name: "Montre Connectée FitTrack", price: 3990 },
    5: { name: "Diffuseur d’Arôme Ultrasonique", price: 2490 },
    6: { name: "Chargeur Sans Fil 15W", price: 1990 }
};

// ---------------------------------------------------
// PANIER (sauvegarde locale)
// ---------------------------------------------------
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Ajouter au panier
function addToCart(id) {
    cart.push(id);
    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Produit ajouté au panier !");
}

// ---------------------------------------------------
// CHECKOUT STRIPE — Compatible avec votre backend
// ---------------------------------------------------
async function checkout() {
    if (cart.length === 0) {
        alert("Votre panier est vide !");
        return;
    }

    // Format attendu par votre API Node.js
    const formattedItems = cart.map(id => ({
        title: products[id].name,
        desc: "",
        price: products[id].price / 100, // conversion centimes → euros
        qty: 1
    }));

    try {
        const res = await fetch("/api/create-checkout-session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: formattedItems })
        });

        const data = await res.json();

        if (data.sessionUrl) {
            window.location.href = data.sessionUrl;
        } 
        else if (data.sessionId) {
            window.location.href = `https://checkout.stripe.com/pay/${data.sessionId}`;
        } 
        else {
            alert("Erreur lors de la redirection vers Stripe.");
        }

    } catch (error) {
        console.error(error);
        alert("Erreur lors de la connexion au serveur.");
    }
}
