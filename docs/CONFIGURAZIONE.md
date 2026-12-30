# Configurazione e messa online

Nulla viene acquistato o pubblicato senza approvazione.

## 1. Vercel

1. vercel.com → **Add New… → Project** → importa il repository `SJ2026-web/candele-sabri`
   (se non compare: “Adjust GitHub App Permissions” e aggiungi il repository).
2. Framework: **Astro** (rilevato da solo). Build command e output: lasciare i valori proposti.
3. **Deploy**. Ogni push su `main` pubblica il sito in automatico.

Nota: il piano Hobby di Vercel è per uso non commerciale; per un sito che vende serve il piano Pro.

## 2. Dominio intreccidessenze.com (acquistato su Vercel)

Progetto → **Settings → Domains** → aggiungi `intreccidessenze.com` e `www.intreccidessenze.com`
(Vercel propone di reindirizzare uno sull’altro: scegliere **www** come principale).

Poi **Settings → Environment Variables**: `SITE_URL` = `https://www.intreccidessenze.com` e rifare il deploy.

## 3. Login del pannello `/admin`

**Subito, senza configurazioni:** nella schermata del pannello scegli *Sign in using Access Token* e incolla un *Fine-grained personal access token* GitHub con permesso **Contents: Read and write** limitato al repository `candele-sabri`.

**Login con il pulsante GitHub:**
1. GitHub → Settings → Developer settings → **OAuth Apps → New OAuth App**
   - Homepage URL: `https://www.intreccidessenze.com`
   - Authorization callback URL: `https://www.intreccidessenze.com/api/callback`
2. Vercel → Settings → Environment Variables:
   - `GITHUB_OAUTH_CLIENT_ID`, `GITHUB_OAUTH_CLIENT_SECRET`
   - `CMS_ALLOWED_USERS` = `SJ2026-web,intrecci2`
3. Rifare il deploy.

## 4. Recensioni di Google

1. Google Cloud → nuovo progetto (con fatturazione attiva) → attiva **Places API (New)** → crea una chiave API limitata a questa API e imposta una quota giornaliera.
2. Trova il Place ID del profilo di Intrecci d’Essenze.
3. Vercel → Settings → Environment Variables: `GOOGLE_MAPS_API_KEY`, `GOOGLE_PLACE_ID`, poi rifare il deploy.

Google fornisce al massimo 5 recensioni e non permette di salvarle. Finché le variabili mancano, il riquadro Google non compare.

## Da completare (campi già pronti nel pannello)

| Cosa | Dove nel pannello | Finché manca |
|---|---|---|
| Numeri WhatsApp di Sabrina e Daniela | Impostazioni → Contatti, WhatsApp e Instagram | Pulsanti grigi non attivi |
| Prodotti con foto, profumazione, note, peso, prezzo, codice | Prodotti | Pagine con “arriveranno a breve” |
| Immagine di copertina della homepage | Pagine → Homepage | Homepage con solo logo |
| Foto delle categorie | Impostazioni → Categorie | Icona disegnata |
| Dati legali (nomi, indirizzo, email) | Impostazioni → Dati legali | Sezione non mostrata |
| Condizioni di spedizione (costi, corriere, ritiro, zone) | Pagine → Spedizioni e condizioni | Testo provvisorio |
| Revisione privacy | Pagine → Privacy | Bozza da verificare |
| Avvertenze di sicurezza per prodotto | Prodotti → Avvertenze | Sezione non mostrata |

## Prima di iniziare le vendite

- Dati legali del venditore (in Svizzera un sito commerciale deve indicare nome, indirizzo ed email).
- Condizioni di spedizione e pagamento (TWINT commercianti / Revolut Pro, incassi separati per ciascuna creatrice).
- Verifica delle etichette e delle avvertenze (CLP, allergeni, schede di sicurezza) con la documentazione delle fragranze.
