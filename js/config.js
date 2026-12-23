/**
 * PROTRADE frontend configuration
 * Backend: PHP + MySQL (handled separately)
 * Update these values for your live domain.
 */
window.PROTRADE_CONFIG = {
  // --- Branding / domain ---
  siteName: "ProTrade",
  domain: "https://yourdomain.co.ke",
  supportEmail: "support@yourdomain.co.ke",
  whatsappNumber: "254700000000",
  whatsappLink: "https://wa.me/254700000000?text=Hi%20ProTrade%20Support%2C%20I%20need%20help%20with...",
  telegramLink: "https://t.me/your_vip_group",

  // --- Deriv affiliate ---
  derivAffiliateLink: "https://track.deriv.com/_YOUR_AFFILIATE_TOKEN_/1/",
  derivAppId: "1089",

  // --- Pricing plans (KES) ---
  plans: {
    basic: {
      id: "basic",
      name: "Basic Signals",
      priceKes: 1300,
      priceUsd: 10,
      interval: "monthly",
      features: [
        "Daily Volatility 75, Boom & Crash signals",
        "Entry, Stop Loss & Take Profit levels",
        "Live dashboard signal feed",
        "WhatsApp/Telegram community access",
        "Email support"
      ]
    },
    pro: {
      id: "pro",
      name: "Pro Signals + DBots",
      priceKes: 2500,
      priceUsd: 20,
      interval: "monthly",
      features: [
        "Everything in Basic Signals",
        "Automated DBot .xml downloads",
        "Boom 1000, Crash 500 & Step Index setups",
        "Priority support",
        "New bot updates included"
      ]
    }
  }
};
