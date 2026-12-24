/**
 * Trading Pro Hub frontend configuration
 * Backend: PHP + MySQL (handled separately)
 * Update these values for your live domain.
 */
window.PROTRADE_CONFIG = {
  // --- Branding / domain ---
  siteName: "Trading Pro Hub",
  businessName: "Trading Pro Hub",
  businessLocation: "Nairobi, Kenya",
  domain: "https://tradingprohub.co.ke",
  supportEmail: "support@tradingprohub.co.ke",
  // Use your active Kenyan WhatsApp number in international format (no +, no spaces)
  whatsappNumber: "254700000000",
  whatsappDisplay: "+254 700 000 000",
  whatsappLink: "https://wa.me/254700000000?text=Hi%20Trading%20Pro%20Hub%20Support%2C%20I%20need%20help%20with...",
  // Private VIP/mentorship community (shared after payment/activation)
  telegramLink: "https://t.me/your_vip_group",
  // Free public channel for previews/weekly recaps (safe to show publicly)
  telegramPublicLink: "https://t.me/tradingprohub",

  // --- Forex broker affiliate link ---
  forexBrokerLink: "https://your-forex-broker-affiliate-link.com",

  // --- Market data (for js/forex-feed.js) ---
  // Recommended: put your Twelve Data API key in config/twelvedata.php (server-side proxy keeps it private).
  // Get a free key at https://twelvedata.com/ (free plan: 8 requests/minute).
  marketData: {
    provider: "twelvedata", // "twelvedata" (Twelve Data + fallback) or "auto" (no-key sources only)
    proxyUrl: "backend/market/forex_quotes.php",
    twelveDataApiKey: "",   // Optional direct key for static hosting without PHP; prefer config/twelvedata.php
    refreshMs: 60000        // 60s respects the Twelve Data free-tier rate limit
  },

  // --- Pricing plans (KES) ---
  plans: {
    signals_only: {
      id: "signals_only",
      name: "Signals Only",
      priceKes: 1300,
      priceUsd: 10,
      interval: "monthly",
      features: [
        "Daily Forex trading signals",
        "Entry, Stop Loss & Take Profit levels",
        "Live dashboard signal feed",
        "WhatsApp/Telegram community access",
        "Email support"
      ]
    },
    forex_bot: {
      id: "forex_bot",
      name: "Forex Bot",
      priceKes: 2500,
      priceUsd: 20,
      interval: "monthly",
      features: [
        "MT4/MT5 Forex Expert Advisor access",
        ".ex4/.ex5 bot + .set preset files",
        "Protected bot vault downloads",
        "Bot setup guidance",
        "Email support"
      ]
    },
    pro_bundle: {
      id: "pro_bundle",
      name: "Pro Bundle",
      priceKes: 3500,
      priceUsd: 28,
      interval: "monthly",
      features: [
        "Everything in Signals Only",
        "Everything in Forex Bot",
        "Priority support",
        "New bot/signal updates included"
      ]
    },
    mentorship: {
      id: "mentorship",
      name: "Mentorship Program",
      priceKes: 5000,
      priceUsd: 40,
      interval: "monthly",
      features: [
        "Guided Forex trading mentorship",
        "Live Q&A and strategy sessions",
        "Private Telegram mentorship channel access after payment",
        "Forex learning support",
        "Community support"
      ]
    }
  }
};
