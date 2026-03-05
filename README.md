# Winga-otp

WhatsApp OTP sender for **Winga**. Inatumia [Baileys](https://github.com/WhiskeySockets/Baileys) (WhatsApp Web API). Backend ya Winga (Java) inaita huduma hii ili kutuma OTP kwenye WhatsApp ya user wakati wa **login** (pamoja na email).

**Faili:** `src/handle.js` — inashughulikia muunganisho wa WhatsApp na kuonyesha QR code. `src/index.js` — server ya HTTP (POST /send-otp).

## Jinsi inavyofanya kazi

- **Registration:** OTP inatumwa **email tu** (user hapo bado hana account).
- **Login:** OTP inatumwa **email** na **WhatsApp** (namba ya simu kwenye profile) — code moja, user anaweza kuchukua kutoka email au WhatsApp.

Backend inaita `POST /send-otp` na body: `{ "phone": "255712345678", "code": "123456", "expiryMinutes": 10, "appName": "Winga" }`.

## Mahali pa kuweka

- Hii repo iko ndani ya `winga-backend/winga-otp` (au weka kwenye repo tofauti ukipenda).
- Backend inaelekeza kwa URL ya Winga-otp kupitia `app.winga-otp.base-url` (au env `WINGA_OTP_BASE_URL`).

## Kuanza

```bash
cd winga-otp
npm install
npm start
```

- Mara ya kwanza utaona **QR code** kwenye terminal. Scan na WhatsApp yako (Linked Devices) ili ku-link namba ya “Winga OTP”.
- Session inahifadhiwa `auth_info/`. Runs zijazo inaungana bila QR. **QR tena:** futa folder `auth_info` kisha `npm start`.

Port default: **3100**. Weka env `PORT` ukipenda.

## API

| Method | Path        | Body | Description        |
|--------|-------------|------|--------------------|
| POST   | `/send-otp` | `{ "phone": "255712345678", "code": "123456", "expiryMinutes": 10, "appName": "Winga" }` | Tuma OTP kwenye WhatsApp |
| GET    | `/health`   | -    | Status (WhatsApp connected/disconnected) |

## Backend (winga-backend)

Weka URL ya Winga-otp:

- **application.yml:**  
  `app.winga-otp.base-url: http://localhost:3100`  
  au
- **Environment:**  
  `WINGA_OTP_BASE_URL=http://localhost:3100`

Kama `base-url` haijawekwa, OTP inatumwa **email tu** (WhatsApp haijazima).

## Local (PC) vs VPS

- **Wote kwenye PC yako (dev):** endesha **backend** na **winga-otp** kwenye laptop/PC yako. Backend inaita `http://localhost:3100` — inafanya kazi kwa sababu winga-otp iko kwenye machine ile ile.
- **Backend kwenye VPS, winga-otp kwenye PC:** **haifanyi kazi**. Backend kwenye VPS inapiga `localhost` — inamaanisha VPS yenyewe, si PC yako. VPS haionyeshi winga-otp iliyo kwenye PC.
- **Production (VPS):** **Pandisha winga-otp kwenye VPS** (server ile ile au server inayopatikana na backend). Kisha weka:
  - Ikiwa backend na winga-otp ziko **server moja:** `WINGA_OTP_BASE_URL=http://localhost:3100`
  - Ikiwa ziko **server tofauti:** `WINGA_OTP_BASE_URL=http://IP-au-hostname-ya-winga-otp:3100`
  - Scan QR mara ya kwanza kwenye VPS (SSH + terminal, au tunnel) ili session iwe saved; baadaye inaungana bila QR.

## Baileys version

Tumia **6.6.0** (imewekwa kwenye package.json). Baileys 6.7.x ina bug ya statusCode 405 (Connection Failure) — QR haitoki. Usi-upgrade bila kujaribu.

## Deploy kwenye VPS (PM2)

1. Upload winga-otp kwenye VPS; `cd winga-otp && npm install`.
2. `npm start` — scan QR, subiri "WhatsApp imeungana", Ctrl+C.
3. `pm2 start ecosystem.config.cjs && pm2 save && pm2 startup`.
4. `curl http://localhost:3100/health` → `{"ok":true,"whatsapp":"connected"}`. Backend: `WINGA_OTP_BASE_URL=http://localhost:3100`. Logs: `pm2 logs winga-otp`.

## Production

- Tumia namba ya simu maalum kwa “Winga OTP” (si personal).
- Session ya Baileys weka kwenye path salama na backup.
- Kwa mzigo mkubwa, fikiria WhatsApp Business API (official) badala ya Baileys.
