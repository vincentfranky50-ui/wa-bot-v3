# Edition FREE — Render + Vercel

Render Free:
- Web Service pour le bot WhatsApp + API
- Build: npm install
- Start: npm start
- Root: bot
- BOT_API_SECRET: secret partagé avec Vercel
- AUTH_DIR: ./auth_info

Vercel Free:
- Root: dashboard
- BOT_API_URL=https://<ton-service-render>.onrender.com
- BOT_API_SECRET=<même secret que Render>

Important: Render Free peut mettre le service en veille après une période d'inactivité. Une connexion WhatsApp permanente peut donc être interrompue. C'est une limite de la plateforme.

Sécurité:
- Ne mets jamais les secrets dans GitHub.
- Ne committe pas auth_info/ ou .env.
