# Meyane QR Code

Application de generation de QR codes avec telechargement en image (PNG) ou PDF.

## Fonctionnalites

- Authentification (utilisateur unique : meyane / intrepide)
- Generation de QR codes pour :
  - Texte
  - Lien
  - Numero de telephone
  - Conversation WhatsApp
  - WhatsApp avec message predefini
- Telechargement en PNG ou PDF
- Historique des QR codes generes
- Interface responsive (optimisee pour mobile)

## Lancer en local

1. Assurez-vous que MySQL est demarre et accessible.
2. Modifiez `.env` si necessaire (identifiants DB).
3. Installez les dependances :
   ```bash
   npm install
   ```
4. Lancez le serveur :
   ```bash
   npm start
   ```
5. Ouvrez http://localhost:3000

> **Note** : Si vous rencontrez une erreur `auth_socket` avec MySQL local, creez un utilisateur dedie ou utilisez Docker.

## Lancer avec Docker (production)

```bash
docker-compose up --build
```

L'application sera accessible sur http://localhost:3000.

## Variables d'environnement (.env)

| Variable | Description | Defaut |
|----------|-------------|--------|
| PORT | Port du serveur | 3000 |
| DB_HOST | Hote MySQL | localhost |
| DB_PORT | Port MySQL | 3306 |
| DB_USER | Utilisateur MySQL | root |
| DB_PASSWORD | Mot de passe MySQL | root |
| DB_NAME | Nom de la base | meyane_qr |
| DEFAULT_USERNAME | Nom d'utilisateur par defaut | meyane |
| DEFAULT_PASSWORD | Mot de passe par defaut | intrepide |
| SESSION_SECRET | Secret pour les sessions | changeme |
