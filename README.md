# ProTrade (Frontend)

Mobile-first frontend for the ProTrade Deriv signals & DBot membership website.

## Stack
- **Frontend:** HTML, CSS, Vanilla JavaScript (this repo/folder)
- **Backend (separate):** PHP + MySQL (to be connected by backend teammate)

## Frontend pages
- `index.html` — Landing page (hero, live Deriv ticker, track record, pricing, Deriv guide)
- `login.html` — Login form UI (posts to `login.php`)
- `register.html` — Registration form UI (posts to `register.php`)
- `dashboard.html` — Member dashboard UI (signals, DBot vault, community/support)
- `terms.html` / `privacy.html` — Legal pages

## Frontend scripts
- `js/config.js` — Site/brand/pricing/links configuration
- `js/main.js` — Nav, footer year, smooth anchors, config link hydration
- `js/auth.js` — Basic form validation (login/register/reset UI)
- `js/dashboard.js` — Dashboard preview/demo UI behavior
- `js/deriv-feed.js` — Live Deriv synthetic price ticker (public websocket)
- `js/checkout.js` — Paystack checkout placeholder (frontend hook)

## Local preview
Open `index.html` with VS Code Live Server (or any static server).

## Backend integration notes (for PHP/MySQL teammate)
- `login.html` form posts to `login.php` (`email`, `password`)
- `register.html` form posts to `register.php` (`full_name`, `email`, `plan`, `password`, `confirm_password`)
- `dashboard.html` is a frontend template; backend should protect access and inject real user/subscription/signal/bot data.
- Use server-side sessions/auth and MySQL for users, subscriptions, signals, and bot metadata.
- Keep DBot files in a private/non-public location and serve downloads only to authorized subscribers.

## Config
Update `js/config.js` with your real domain, support contacts, Deriv affiliate link, and plan values.
