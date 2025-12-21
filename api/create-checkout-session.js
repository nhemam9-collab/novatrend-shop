const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// BASE DE DONNÉES DES PRIX (Inaccessible au client)
const PRODUCTS_DB = {
  1: { title: "Mini Projecteur 4K Portable", price: 5990 }, // Prix en centimes (59.90€)
  2: { name: "Bouteille Isotherme SmartLED", price: 2990 }  // Prix en centimes (29.90€)
};

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).setHeader("Allow", "POST").end("Method Not Allowed");
    return;
  }

  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Panier vide" });
    }

    // GÉNÉRATION DES ITEMS SÉCURISÉE
    const line_items = items.map(it => {
      const productData = PRODUCTS_DB[it.id];
      
      // Sécurité : Si l'ID envoyé n'existe pas dans notre base serveur
      if (!productData) {
        throw new Error(`Produit avec l'ID ${it.id} non trouvé.`);
      }

      return {
        price_data: {
          currency: "eur",
          product_data: { 
            name: productData.title || productData.name, 
            description: "" 
          },
          unit_amount: productData.price // ON UTILISE LE PRIX DU SERVEUR, PAS CELUI DU CLIENT
        },
        quantity: it.qty
      };
    });

    const domain = process.env.DOMAIN || ("https://" + (req.headers.host || "localhost"));
    
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: `${domain}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${domain}/cancel.html`
    });

    res.status(200).json({ sessionId: session.id, sessionUrl: session.url || null });
  } catch (err) {
    console.error("create-checkout-session error:", err.message);
    res.status(500).json({ error: "Erreur lors de la création de la session de paiement sécurisée" });
  }
};