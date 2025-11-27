const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).setHeader("Allow", "POST").end("Method Not Allowed");
    return;
  }
  const sig = req.headers["stripe-signature"];
  let event;
  try {
    const buf = req.body;
    event = stripe.webhooks.constructEvent(buf, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("Webhook signature verification failed.", err && err.message);
    return res.status(400).send(`Webhook Error: ${err && err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    console.log("Paiement réussi (webhook) pour session:", session.id);
    // TODO: Fulfillment (sauvegarder la commande, appeler fournisseur, envoyer mail)
  }

  res.json({ received: true });
};

module.exports.config = {
  api: {
    bodyParser: false
  }
};
