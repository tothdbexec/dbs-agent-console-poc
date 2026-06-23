# NOD — DBS Operator Console

NOD est la console interne DBS / socle produit client devant un moteur Hermes OpenAI-compatible. L’utilisateur final voit NOD/DBS, jamais Hermes.

## Périmètre livré

- Interface NOD : rôles `Employé` / `Superviseur`.
- Sidebar : Conversation, Documents, Stocks, Validations superviseur, Activité, Paramètres.
- Chat agent en streaming SSE au format OpenAI-compatible.
- Proxy serveur Express : clés uniquement côté serveur via `.env`.
- Mock API intégré tant que Hermes n’est pas branché.
- Human-in-the-loop : toute action engageante passe par `Validations`.
- Données factices/anonymisées uniquement.

Hors périmètre actuel : moteur Hermes réel, connecteurs Ixarys, données réelles Massa, multi-tenant, facturation, droits fins.

## Stack

- React + Vite + TypeScript
- Zustand pour l’état local rôle/chat/validations
- Express pour API/proxy + service statique `dist/`
- Playwright pour smoke tests et captures
- Design high-tech/minimal dark-first

## Sécurité

- Aucune clé dans le front.
- `.env` ignoré par Git.
- `.env.example` sans secret réel.
- Pour Pantheon : bind sur IP LAN interne uniquement, jamais `0.0.0.0` sans validation.
- Ne pas connecter de données réelles sans arbitrage souverain.

## Installation Ubuntu / Pantheon

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs git
git clone https://github.com/tothdbexec/dbs-agent-console-poc.git
cd dbs-agent-console-poc
git checkout nod-hightech-pantheon
npm install
cp .env.example .env
```

## Configuration `.env`

Local uniquement :

```env
HOST=127.0.0.1
PORT=8787
USE_MOCK_HERMES=true
```

Réseau interne DBS sur Pantheon : remplacer `HOST` par l’IP LAN de Pantheon, par exemple :

```env
HOST=192.168.10.103
PORT=8787
USE_MOCK_HERMES=true
```

Pour brancher Hermes plus tard :

```env
USE_MOCK_HERMES=false
HERMES_BASE_URL=http://localhost:8000
HERMES_API_KEY=...
HERMES_MODEL=nom-du-modele
```

Le proxy appelle :

```text
POST {HERMES_BASE_URL}/v1/chat/completions
```

avec `stream: true`.

## Lancement dev / itération

```bash
npm run dev:all
```

Front Vite :

```text
http://127.0.0.1:5173
```

API mock :

```text
http://127.0.0.1:8787/api/health
```

## Lancement stable interne

```bash
npm run build
npm run start
```

Si `.env` contient `HOST=192.168.10.103`, accès DBS interne :

```text
http://192.168.10.103:8787
```

## Service systemd proposé

Fichier fourni :

```text
ops/nod.service.example
```

Installation manuelle après validation service permanent :

```bash
sudo cp ops/nod.service.example /etc/systemd/system/nod.service
sudo systemctl daemon-reload
sudo systemctl enable --now nod
sudo systemctl status nod
```

Note : le service permanent est un point majeur à valider avant usage production.

## Vérification

```bash
npm run build
npm run lint
# avec NOD lancé sur 127.0.0.1:8787 :
npm run smoke
```

Contrôles manuels :

1. Envoyer un message dans le chat : réponse streaming.
2. Basculer `Employé` / `Superviseur` : métriques et `Validations` seulement en superviseur.
3. Tester mobile : sidebar en tiroir, chat sous la vue métier.
4. Vérifier `.env` non commité.

## Captures de revue

- `review-employee.png`
- `review-supervisor.png`
- `review-mobile.png`
- `review-chat-action.png`

Régénération :

```bash
node capture-review.mjs
```

## Décisions design V2 NOD

- Dark-first par défaut, clair optionnel.
- Palette charbon/ardoise + accent cyan électrique.
- UI géométrique, bordures 1px, coins courts, sans ombres lourdes.
- Monospace pour données, métriques, badges et IDs.
- Ambiance cockpit / salle de contrôle.

## Points fragiles / à arbitrer

- Auth/rôles fictifs POC.
- Chat mock tant que Hermes n’est pas branché.
- Service permanent Pantheon à valider avant production.
- Accès réseau : LAN DBS uniquement, pas d’exposition publique.
