# Trading Pro Hub

A mobile-first membership web platform for Forex trading signals and automated Forex Expert Advisors (MT4/MT5 Bots), powered by a PHP and MySQL backend with Paystack subscription billing.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend:** PHP 8+ (Sessions, PDO, REST/JSON endpoints)
- **Database:** MySQL / MariaDB
- **Payments:** Paystack Checkout & Webhooks
- **Local Server Environment:** XAMPP / WAMP / Laragon

## Project File Structure

```text
trading-pro-hub/
â”œâ”€â”€ index.html                  # Landing page (frontend)
â”œâ”€â”€ login.html                  # Login page (frontend)
â”œâ”€â”€ register.html               # Registration page (frontend)
â”œâ”€â”€ dashboard.html              # Member dashboard (frontend)
â”œâ”€â”€ terms.html                  # Terms / risk / refund policy
â”œâ”€â”€ privacy.html                # Privacy policy
â”œâ”€â”€ style.css                   # Main frontend styles
â”œâ”€â”€ css/
â”‚   â””â”€â”€ style.css               # Additional/legacy stylesheet
â”œâ”€â”€ js/
â”‚   â”œâ”€â”€ config.js               # Frontend config (domain, links, plans)
â”‚   â”œâ”€â”€ main.js                 # Shared UI behavior (nav, footer, links)
â”‚   â”œâ”€â”€ auth.js                 # Frontend auth form validation
â”‚   â”œâ”€â”€ dashboard.js            # Dashboard frontend UI behavior
â”‚   â”œâ”€â”€ deriv-feed.js           # Live Deriv synthetic prices (WebSocket)
â”‚   â”œâ”€â”€ forex-feed.js           # Forex ticker/feed (frontend placeholder)
â”‚   â””â”€â”€ checkout.js             # Paystack checkout frontend hook
â”œâ”€â”€ config/
â”‚   â”œâ”€â”€ db.example.php          # DB config template (copy to db.php locally)
â”‚   â”œâ”€â”€ paystack.example.php    # Paystack config template (copy to paystack.php locally)
â”‚   â””â”€â”€ twelvedata.example.php  # Twelve Data API key template (copy to twelvedata.php locally)
â”œâ”€â”€ backend/                    # Backend : PHP endpoints (placeholders)
â”‚   â”œâ”€â”€ auth/
â”‚   â”‚   â”œâ”€â”€ login.php
â”‚   â”‚   â”œâ”€â”€ register.php
â”‚   â”‚   â”œâ”€â”€ logout.php
â”‚   â”‚   â””â”€â”€ session_check.php
â”‚   â”œâ”€â”€ signals/
â”‚   â”‚   â””â”€â”€ get_signals.php
â”‚   â”œâ”€â”€ bots/
â”‚   â”‚   â”œâ”€â”€ get_bots.php
â”‚   â”‚   â””â”€â”€ download_bot.php
â”‚   â”œâ”€â”€ payments/
â”‚   â”‚   â”œâ”€â”€ verify_paystack.php
â”‚   â”‚   â””â”€â”€ webhook.php
â”‚   â”œâ”€â”€ admin/
â”‚   │   â”œâ”€â”€ add_signal.php
â”‚   │   â”œâ”€â”€ upload_bot.php
â”‚   │   â””â”€â”€ manage_users.php
â”‚   â””â”€â”€ market/
â”‚       â””â”€â”€ forex_quotes.php     # Twelve Data live Forex quotes proxy (cached)
â”œâ”€â”€ database/
â”‚   â”œâ”€â”€ schema.sql              # MySQL schema (backend)
â”‚   â””â”€â”€ seed.sql                # Optional seed/test data
â”œâ”€â”€ private_bots/
â”‚   â””â”€â”€ .htaccess               # Blocks direct URL access to bot files
â””â”€â”€ .gitignore
```

## Key Features & Architecture

1. **Live Market Feeds:** Twelve Data live Forex/gold quotes via a cached server-side proxy (`backend/market/forex_quotes.php` + `js/forex-feed.js`), with automatic no-key fallback sources when no API key is configured.
2. **Deriv & Forex Signals:** Structured trade setups stored in MySQL (`signals` table) with Entry, Stop Loss (SL), and Take Profit (TP) levels.
3. **Protected Forex Bot Vault:** MT4/MT5 Expert Advisors (`.ex4`, `.ex5`) and `.set` preset files are stored inside `private_bots/` (blocked from direct URL access via `.htaccess`) and streamed only through `backend/bots/download_bot.php` after verifying an active `forex_bot` or `pro_bundle` subscription.
4. **Paystack Subscription Billing:** Supports automated subscription activation (`signals_only`, `forex_bot`, or `pro_bundle`) via `js/checkout.js` and `backend/payments/verify_paystack.php`.

## Local Setup Instructions (For Collaborators)

### 1. Clone the Repository

Clone into your local PHP server directory (`C:\xampp\htdocs` for XAMPP or `C:\wamp64\www` for WAMP):

```bash
cd C:\xampp\htdocs
git clone https://github.com/Mrwilly87/Trading-pro-hub.git
cd Trading-pro-hub
```

### 2. Configure Database & API Keys

1. Start Apache and MySQL in your XAMPP/WAMP control panel.
2. Open `http://localhost/phpmyadmin` and create a database named `trading_pro_hub`.
3. Import `database/schema.sql` (and optionally `database/seed.sql` for test data).
4. Copy `config/db.example.php` to `config/db.php` and update your local MySQL credentials.
5. Copy `config/paystack.example.php` to `config/paystack.php` and add your Paystack test keys.
6. Copy `config/twelvedata.example.php` to `config/twelvedata.php` and add your free Twelve Data API key (https://twelvedata.com/). The proxy caches quotes for 15s and the page refreshes every 60s to stay within the free 8 requests/minute limit. Without a key, the ticker falls back to delayed free sources.
7. Update `js/config.js` with your local/live domain, support contacts, broker affiliate links, and plan prices.

### 3. Run the Application

Open your browser and visit:

```text
http://localhost/trading-pro-hub/index.html
```

## Team Workflow Rules

- Never push directly to `main`.
- Create a dedicated feature branch for every task (`git checkout -b feature/your-task-name`).
- Never commit `config/db.php`, `config/paystack.php`, or `config/twelvedata.php`.
- If you modify any MySQL table structure, export the updated schema into `database/schema.sql` before opening a Pull Request.

## Frontend/Backend Handoff Notes

- Frontend is included and ready for backend integration.
- Backend PHP/SQL files are currently placeholders for the backend to be implement.
- Login form posts to `login.php` (frontend) / backend auth endpoint integration as agreed by the team.
- Register form posts to `register.php` (frontend) / backend auth endpoint integration as agreed by the team.
- Keep bot files private and serve downloads only after server-side subscription checks.

