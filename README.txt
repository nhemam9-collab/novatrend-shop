NovaTrend - Projet Vercel serverless (frontend + API)

Pour déployer :
1) Installer Node.js et Git.
2) Dans le dossier du projet : 
   npm install -g vercel
   vercel login
   vercel   (suivre les questions pour déployer)
3) Dans Vercel Dashboard ajouter les variables d env : STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, DOMAIN
4) Dans Stripe Dashboard -> Developers -> Webhooks ajouter endpoint : https://<votre-projet>.vercel.app/api/webhook (événement checkout.session.completed)
