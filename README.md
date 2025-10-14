# 📖 Justify API - Documentation

Bienvenue sur la documentation de tictactrip-back, une petite API de justification de texte !

---

## 🚀 Démarrage Rapide

### Installation

```bash
git clone https://github.com/CrazyWolv/tictactrip-back.git
cd justify-api
npm install
npm run build
npm start
```

Le serveur démarre sur `http://localhost:3000`

### Utilisation Simple

**1. Obtenir un token :**
```bash
curl -X POST http://localhost:3000/api/token \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

Réponse : `{"token":"abc123..."}`

**2. Justifier du texte :**
```bash
curl -X POST http://localhost:3000/api/justify \
  -H "Authorization: Bearer VOTRE_TOKEN" \
  -H "Content-Type: text/plain" \
  -d "Votre texte à justifier ici"
```

---

## 📡 Les 2 Endpoints

### POST /api/token
Génère un token d'authentification.

**Envoi :**
```json
{"email": "user@example.com"}
```

**Réponse :**
```json
{"token": "abc123..."}
```

### POST /api/justify
Justifie un texte (80 caractères par ligne).

**Headers :**
- `Authorization: Bearer <token>`
- `Content-Type: text/plain`

**Envoi :** Texte brut

**Réponse :** Texte justifié

**Limite :** 80 000 mots/jour par token  
**Si dépassé :** Erreur 402

---

## 🏗️ Structure du Projet

```
src/
├── server.ts              # Point d'entrée (démarre le serveur)
├── router.ts              # Dirige les requêtes vers les bons endpoints
├── controllers/           # Gèrent les requêtes HTTP
│   ├── tokenController.ts
│   └── justifyTextController.ts
├── services/              # Logique métier
│   ├── authenticationService.ts         # Gestion des tokens
│   ├── justifyTextService.ts      # Algorithme de justification
│   └── rateLimitService.ts    # Compteur de mots
└── middleware/            # Vérifie l'authentification
    └── authenticationMiddleware.ts
```

---

## 🧪 Tests

```bash
# Lancer tous les tests
npm test

# Avec couverture
npm run test:coverage

# En mode watch
npm run test:watch
```

**Objectif de couverture :** 80%+

---

## 🔐 Sécurité & Limites

### Rate Limiting
- **Limite :** 80 000 mots par jour par utilisateur
- **Reset :** Tous les jours à minuit (00:00 UTC)
- **Calcul :** Compte le nombre de mots dans le texte envoyé

### Authentification
- Token unique par requête `/api/token`
- Un email peut avoir plusieurs tokens
- Format : `Authorization: Bearer <token>`

---

## 🧮 Comment Fonctionne la Justification ?

**Algorithme simple :**

1. **Découper le texte en mots**
```
"Hello world" → ["Hello", "world"]
```

2. **Construire des lignes de 80 caractères max**
```
Ajouter les mots un par un jusqu'à atteindre 80 caractères
```

3. **Répartir les espaces équitablement**
```
"Hello world" sur 20 caractères
→ "Hello          world" (13 espaces au milieu)
```

4. **La dernière ligne n'est PAS justifiée**
```
"Hello world" (aligné à gauche)
```

**Exemple :**
```
Entrée : "Hello world this is a test"

Sortie (80 caractères par ligne) :
Hello                  world                  this                  is                  a                  test
```

---

## 🐛 Codes d'Erreur

| Code | Signification | Cause |
|------|--------------|-------|
| 200 | OK | Tout va bien |
| 400 | Bad Request | Email invalide ou texte vide |
| 401 | Unauthorized | Token manquant ou invalide |
| 402 | Payment Required | Limite de 80 000 mots dépassée |
| 404 | Not Found | Endpoint inexistant |

---

## 💡 Exemples de Code

### JavaScript

```javascript
// 1. Obtenir un token
const response = await fetch('http://localhost:3000/api/token', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({email: 'user@example.com'})
});
const {token} = await response.json();

// 2. Justifier du texte
const justified = await fetch('http://localhost:3000/api/justify', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'text/plain'
  },
  body: 'Mon texte à justifier'
});
console.log(await justified.text());
```

### Python

```python
import requests

# 1. Obtenir un token
r = requests.post('http://localhost:3000/api/token',
                  json={'email': 'user@example.com'})
token = r.json()['token']

# 2. Justifier du texte
r = requests.post('http://localhost:3000/api/justify',
                  headers={'Authorization': f'Bearer {token}',
                          'Content-Type': 'text/plain'},
                  data='Mon texte à justifier')
print(r.text)
```

---

## 🚢 Déploiement

### Sur Heroku

```bash
# Créer l'app
heroku create mon-projet-justify-api

# Déployer
git push heroku main

# Voir les logs
heroku logs --tail
```

### Sur Render.com ou Railway.app

1. Connecter le repo GitHub  
2. Sélectionner Node.js  
3. Build command : `npm install && npm run build`  
4. Start command : `npm start`

---

## ❓ FAQ

**Q : Puis-je avoir plusieurs tokens ?**  
R : Oui. Chaque appel à `/api/token` génère un nouveau token par adresse mail (un mail = un token).

**Q : Que se passe-t-il après 80 000 mots ?**  
R : Vous recevez une erreur 402, réessayez le lendemain.

**Q : Pourquoi pas Express ?**  
R : Contrainte du projet : utiliser Node.js pur (module `http` natif).

---

## 🛠️ Technologies

- **Runtime :** Node.js 18+  
- **Langage :** TypeScript  
- **Tests :** Jest  
- **Déploiement :** Heroku/Render/Railway  

**Aucune dépendance runtime** - Tout est natif Node.js ! 🎉

---

## 📞 Support

- 🐛 **Bug ?** Ouvrir une issue sur GitHub  
- 💬 **Question ?** Consulter cette documentation  
- 🚀 **Feature request ?** Proposer une pull request  

---

*Dernière mise à jour : Octobre 2025*
