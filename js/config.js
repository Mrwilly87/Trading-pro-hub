/**
 * PROTRADE frontend configuration
 * Backend: PHP + MySQL (handled separately)
 * Update these values for your live domain.
 */
window.PROTRADE_CONFIG = {
  // --- Branding / domain ---
  siteName: "Trading Pro Hub",
  domain: "https://yourdomain.co.ke",
  supportEmail: "support@yourdomain.co.ke",
  whatsappNumber: "254700000000",
  whatsappLink: "https://wa.me/254700000000?text=Hi%20Trading%20Pro%20Hub%20Support%2C%20I%20need%20help%20with...",
  telegramLink: "https://t.me/your_vip_group",

  // --- Deriv / Forex affiliate links ---
  derivAffiliateLink: "https://track.deriv.com/_YOUR_AFFILIATE_TOKEN_/1/",
  derivAppId: "1089",
  forexBrokerLink: "https://your-forex-broker-affiliate-link.com",

  // --- Pricing plans (KES) ---
  plans: {
    signals_only: {
      id: "signals_only",
      name: "Signals Only",
      priceKes: 1300,
      priceUsd: 10,
      interval: "monthly",
      features: [
        "Deriv & Forex trading signals",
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
        "Guided trading mentorship",
        "Live Q&A and strategy sessions",
        "Private Telegram mentorship channel access after payment",
        "Deriv & Forex learning support",
        "Community support"
      ]
    }
  }
};
