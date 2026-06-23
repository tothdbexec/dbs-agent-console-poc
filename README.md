# Console Agents DBS — POC client

Interface web POC pour présenter une console agents DBS devant un moteur Hermes OpenAI-compatible. L’utilisateur final voit DBS, jamais Hermes.

## Stack

- React + Vite + TypeScript
- Zustand pour l’état local rôle/chat/validations
- Express proxy côté serveur pour `/api/chat`
- Streaming SSE au format OpenAI-compatible
- Mock local intégré tant que Hermes n’est pas disponible

## Sécurité POC

- Aucune clé dans le front.
- `.env` est ignoré par Git.
- `.env.example` ne contient aucun secret réel.
- Données uniquement factices/anonymisées, orientées domaine viticole.
- Toute action engageante passe par `Validations` avant exécution.

## Installation

```bash
cd dbs-agent-console-poc
npm install
cp .env.example .env
```

## Configuration

Mock local par défaut :

```env
USE_MOCK_HERMES=true
PORT=8787
```

Pour brancher Hermes plus tard :

```env
USE_MOCK_HERMES=false
HERMES_BASE_URL=http://localhost:8000
HERMES_API_KEY=...
HERMES_MODEL=nom-du-modele
```

Le proxy appelle alors :

```text
POST {HERMES_BASE_URL}/v1/chat/completions
```

avec `stream: true`.

## Lancement local

Terminal 1 — API/proxy :

```bash
npm run api
```

Terminal 2 — front :

```bash
npm run dev
```

Ouvrir l’URL Vite affichée, généralement :

```text
http://localhost:5173
```

Option rapide POC :

```bash
npm run dev:all
```

## Vérification

```bash
npm run build
npm run lint
# avec API + preview lancés :
npm run smoke
```

Captures générées :

- `demo-desktop.png`
- `demo-mobile.png`

Contrôles manuels :

1. Envoyer un message dans le chat : la réponse arrive en streaming.
2. Basculer `Employé` / `Superviseur` : les métriques et `Validations` apparaissent seulement en superviseur.
3. Tester mobile via responsive mode navigateur : sidebar en tiroir, chat sous la vue métier.
4. Confirmer que `.env` n’est pas commité.

## Données factices incluses

Stocks : cuvées, millésimes, quantités, emplacements, seuils.

Documents : bons de livraison, inventaire, rapport anomalie — tous fictifs.

Validations : réapprovisionnement, alerte seuil, brouillon inventaire, correction emplacement.

## Décisions techniques V1

- UI : CSS custom premium sobre, lucide-react pour icônes.
- État : Zustand, simple et extensible.
- Métier : vues alimentées par données dédiées mockées, séparées du chat agent.
- Chat : protocole OpenAI-compatible via proxy, moteur remplaçable.

## Hors périmètre

- Déploiement en ligne.
- Connexion à données réelles Massa.
- Multi-tenant, facturation, droits fins.
- Connecteurs Ixarys.
