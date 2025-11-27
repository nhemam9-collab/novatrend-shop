const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).setHeader("Allow", "POST").end("Method Not Allowed");
    return;
  }
  try {
    const { items, customer } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Panier vide" });
    }

    const line_items = items.map(it => ({
      price_data: {
        currency: "eur",
        product_data: { name: it.title, description: it.desc || "" },
        unit_amount: Math.round(it.price * 100)
      },
      quantity: it.qty
    }));

    const domain = process.env.DOMAIN || ("https://" + (req.headers.host || "localhost"));
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: `${domain}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${domain}/cancel.html`
    });

    // Some Stripe versions return session.url, others session.id — we return both if available
    res.status(200).json({ sessionId: session.id, sessionUrl: session.url || null });
  } catch (err) {
    console.error("create-checkout-session error:", err);
    res.status(500).json({ error: "Erreur création session" });
  }
};
