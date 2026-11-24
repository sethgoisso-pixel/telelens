# Telelens

> Crée TeleLens HUD, un simulateur d'affichage tête haute pour lunettes connectées Even Realities G2 (résolution 640x200 monochrome vert MicroLED sur fond noir transparent) synchronisé avec Telegram et les marchés financiers en direct.

> 

> L'application doit comporter deux zones principales :

> 1. Le HUD des lunettes (Simulation G2) :

>    - Écran au ratio 640×200 pixels, fond noir profond, typographie monospacée / sans-serif nette en vert néon (`#00FF66`).

>    - Affiche en direct : l'heure, l'état de la batterie des lunettes, le statut de connexion Telegram en temps réel.

>    - Zone de sparkline / mini-courbe en SVG dynamique montrant la tendance de cours en direct (ex: BTC/USDT ou SOL/USDT) avec son prix en temps réel issu d'une API publique gratuite (CoinGecko / Binance public API, sans clé requise).

>    - Zone d'alerte / signal Telegram : extraction concise (Action : BUY/SELL, Prix cible, Stop-Loss) formatée en moins de 3 lignes pour être lisible d'un coup d'œil.

>    - Indicateur d'action tactile (ex: "Double-tap on frame to acknowledge / send order").

> 

> 2. Le panneau de contrôle & Companion App (Mobile / Desktop) :

>    - Champ de saisie sécurisé pour renseigner le Bot Token Telegram afin de tester le polling/webhook des messages en direct.

>    - Sélecteur de paires de marché (BTC, ETH, SOL) avec rafraîchissement automatique des prix réels.

>    - Simulateur d'envoi de messages de signal pour tester instantanément comment le HUD reformate et affiche les alertes reçues.

>    - Bouton pour simuler le "tap" de la branche de lunettes et renvoyer la confirmation au bot Telegram.

> 

> Design technique, épuré, fidèle à l'interface matérielle Even Realities, avec Tailwind et composants modernes.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://telelens.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/04e56825-1a92-4d68-ac77-bc1306cad461).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
