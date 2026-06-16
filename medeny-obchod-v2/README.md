# ⬡ Medený Obchod – Web v2

**Jaroslav Mihalco – Obchod & Servis | medenyobchod.sk**

---

## Čo je nové vo verzii 2

| Funkcia | Popis |
|---|---|
| 📬 **Auto-reply e-mail** | Zákazník dostane potvrdenie s číslom objednávky okamžite po odoslaní formulára |
| 🔢 **Sekvenčné číslovanie** | Každá správa dostane unikátne číslo `RRRR-XXXX` (napr. `2026-0001`) – rovnaké číslo je v maile zákazníkovi aj majiteľovi |
| 🗺️ **Google Mapa** | Embed mapy priamo na stránke (sekcia Kontakt) |
| 📊 **Progress bar** | Mierka čítania stránky v hornej časti |
| 📱 **Floating tlačidlo** | Pulsujúce tlačidlo pre rýchly hovor – viditeľné vždy |
| ⬆️ **Späť hore** | Tlačidlo sa objaví po odscrollovaní nadol |
| 🍪 **Cookie banner** | GDPR-compliant banner (pamätá si rozhodnutie) |
| 🔒 **Bezpečnostné hlavičky** | X-Frame-Options, CSP, Referrer-Policy cez Netlify |
| ⚡ **Cache** | WebP, JPG, PNG = 1 rok cache → rýchle načítavanie |
| 🔍 **SEO + OG tagy** | JSON-LD štruktúrované dáta, Open Graph pre sociálne siete |

---

## Prvé spustenie – krok za krokom

### 1. Nahranie na GitHub

```bash
git init
git add .
git commit -m "Medeny obchod v2"
git remote add origin https://github.com/TVOJE_MENO/medeny-obchod.git
git push -u origin main
```

### 2. Netlify – napojenie repozitára

1. Choď na [netlify.com](https://netlify.com) → **Add new site → Import from Git**
2. Vyber GitHub repozitár
3. Build command: *(nechaj prázdne)*
4. Publish directory: `.`
5. Klikni **Deploy site**

### 3. Nastavenie e-mailových premenných (povinné!)

V Netlify → **Site settings → Environment variables** pridaj:

| Premenná | Hodnota | Príklad |
|---|---|---|
| `SMTP_HOST` | SMTP server | `smtp.gmail.com` |
| `SMTP_PORT` | Port | `587` |
| `SMTP_SECURE` | SSL? | `false` (pre port 587) |
| `SMTP_USER` | Odosielací e-mail | `medenyobchod@gmail.com` |
| `SMTP_PASS` | App heslo | `xxxx xxxx xxxx xxxx` |
| `OWNER_EMAIL` | Kam chodia správy | `mihalco1@azet.sk` |

#### Ako získať App heslo pre Gmail:
1. Prihlás sa na **myaccount.google.com**
2. **Zabezpečenie → Dvojkrokové overenie** – zapni
3. **Zabezpečenie → Heslá aplikácií**
4. Vytvor heslo pre „Pošta" / „Iné (Medený Obchod)"
5. Skopíruj 16-znakové heslo → vlož ako `SMTP_PASS`

> **Dôležité:** Po zmene premenných klikni **Trigger deploy** v Netlify.

### 4. Netlify Blobs (sekvenčné číslovanie)

Blobs funguje automaticky na Netlify bez ďalšieho nastavenia. Číslovanie sa reštartuje každý rok (napr. 2026-0001 ... 2026-9999, potom 2027-0001).

### 5. Vlastná doména – medenyobchod.sk

#### Kúpa domény na Exohosting:
1. Choď na [exohosting.sk](https://www.exohosting.sk)
2. Vyhľadaj **medenyobchod.sk** a kúp
3. Po kúpe choď do správy domény → **DNS záznamy**

#### Napojenie na Netlify:
1. Netlify → **Domain management → Add custom domain** → napíš `medenyobchod.sk`
2. Netlify ti ukáže DNS záznamy – skopíruj ich
3. V Exohosting nastav:
   - `A` záznam: `@` → `75.2.60.5` (Netlify IP)
   - `CNAME` záznam: `www` → `NAZOV-TVOJHO-SITU.netlify.app`
4. Počkaj 1–24 hodín na propagáciu DNS
5. Netlify automaticky vygeneruje SSL certifikát (HTTPS) zadarmo

### 6. Napojenie na Google Business Profile

1. Choď na [business.google.com](https://business.google.com)
2. Vytvor/over firmu **Medený Obchod – Jaroslav Mihalco**
3. Zadaj URL webu: `https://medenyobchod.sk`
4. Adresa: Centrálna 423, 089 01 Svidník
5. Po verifikácii (pohľadnica/telefón) web automaticky šliacha v Google Maps

---

## Štruktúra projektu

```
medeny-obchod/
├── index.html                ← Hlavná stránka
├── predaj-spotrebicov.html   ← Predaj spotrebičov
├── cennik-drot.html          ← Cenník drôtu
├── gdpr.html                 ← GDPR
├── vop.html                  ← VOP
├── css/style.css             ← Štýly
├── js/main.js                ← JavaScript
├── images/                   ← WebP obrázky
├── data/cennik.json          ← Dáta cenníka
├── netlify/
│   └── functions/
│       └── contact.js        ← Serverless funkcia (e-mail + číslovanie)
├── package.json              ← npm závislosti (nodemailer, @netlify/blobs)
└── netlify.toml              ← Netlify konfigurácia
```

---

## Testovanie lokálne (voliteľné)

```bash
npm install -g netlify-cli
netlify login
netlify dev
```

Otvor `http://localhost:8888` – formulár bude fungovať vrátane funkcie.

---

*Medený Obchod v2 – vyrobené s ♥ pre Jaroslava Mihalca*
