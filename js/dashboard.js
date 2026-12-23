/**
 * Dashboard frontend UI (demo/preview behavior).
 * Backend teammate: replace demo data with PHP/MySQL session + data output.
 */
(function () {
  const cfg = window.PROTRADE_CONFIG || {};

  function $(id) { return document.getElementById(id); }
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showDashMessage(text, type) {
    const el = $("dash-message");
    if (!el) return;
    el.textContent = text;
    el.className = "form-message show " + (type || "info");
  }

  const demoSignals = [
    { symbol: "Volatility 75", direction: "BUY",  entry: "98,420",  sl: "97,900", tp: "99,460",  status: "ACTIVE",  time: "Today 09:20" },
    { symbol: "Boom 1000",     direction: "SELL", entry: "12,840",  sl: "13,020", tp: "12,520",  status: "PENDING", time: "Today 09:05" },
    { symbol: "Crash 500",     direction: "BUY",  entry: "6,210",   sl: "6,090",  tp: "6,430",   status: "HIT TP",  time: "Yesterday" },
    { symbol: "Step Index",    direction: "SELL", entry: "8,560",   sl: "8,610",  tp: "8,470",   status: "ACTIVE",  time: "Yesterday" }
  ];

  const demoBots = [
    { name: "V75 Scalper Bot", description: "Volatility 75 trend scalper (XML)", version: "v1.2" },
    { name: "Boom & Crash Guard", description: "Spike capture bot for Boom/Crash", version: "v1.0" }
  ];

  function renderSignals() {
    const tbody = $("signals-body");
    if (!tbody) return;
    tbody.innerHTML = demoSignals.map((s) => {
      const dirClass = s.direction === "BUY" ? "dir-buy" : "dir-sell";
      const status = (s.status || "").toLowerCase().replace(/\s+/g, "_");
      const badgeClass = status.includes("hit_tp") || status.includes("win") ? "badge-win"
        : status.includes("hit_sl") || status.includes("loss") ? "badge-loss"
        : status.includes("active") ? "badge-active" : "badge-pending";
      return `<tr>
        <td>${esc(s.symbol)}</td>
        <td class="${dirClass}">${esc(s.direction)}</td>
        <td>${esc(s.entry)}</td>
        <td>${esc(s.sl)}</td>
        <td>${esc(s.tp)}</td>
        <td><span class="badge ${badgeClass}">${esc(s.status)}</span></td>
        <td>${esc(s.time)}</td>
      </tr>`;
    }).join("");
  }

  function renderBots() {
    const list = $("bots-list");
    if (!list) return;
    list.innerHTML = demoBots.map((bot) => `
      <div class="bot-item">
        <div class="bot-info">
          <h3>${esc(bot.name)}</h3>
          <p>${esc(bot.description)}</p>
        </div>
        <div class="bot-meta">
          <span class="file-tag">${esc(bot.version)}</span>
          <button class="btn btn-primary btn-sm" type="button" data-demo-download="${esc(bot.name)}">Download .xml</button>
        </div>
      </div>
    `).join("");

    list.querySelectorAll("[data-demo-download]").forEach((btn) => {
      btn.addEventListener("click", function () {
        showDashMessage("Frontend demo: file download will be connected by the PHP backend.", "info");
      });
    });
  }

  function setLocked(locked) {
    const banner = $("status-banner");
    const icon = $("status-icon");
    const plan = $("status-plan");
    const detail = $("status-detail");
    const renewLabel = $("renew-btn-label");

    if (banner) banner.className = "status-banner " + (locked ? "free" : "pro");
    if (icon) icon.textContent = locked ? "!" : "✓";
    if (plan) plan.textContent = locked ? "No active subscription" : "Pro Signals + DBots (Active)";
    if (detail) detail.textContent = locked
      ? "You are on the free tier. Subscribe to unlock live VIP signals and DBot downloads."
      : "Your VIP access is active. Demo preview mode is showing unlocked content.";
    if (renewLabel) renewLabel.textContent = locked ? "Renew Now" : "Extend / Upgrade";

    ["signals", "bots", "community"].forEach((name) => {
      const lockedEl = $(name + "-locked");
      const contentEl = $(name + "-content");
      if (lockedEl) lockedEl.style.display = locked ? "block" : "none";
      if (contentEl) contentEl.style.display = locked ? "none" : "block";
    });

    if (!locked) {
      renderSignals();
      renderBots();
    }
  }

  function initPlanSelect() {
    const sel = $("renew-plan");
    if (!sel) return;
    const plans = cfg.plans || {};
    const keys = Object.keys(plans);
    if (keys.length) {
      sel.innerHTML = keys.map((k) => {
        const p = plans[k];
        return `<option value="${esc(k)}">${esc(p.name)} — KES ${Number(p.priceKes).toLocaleString("en-KE")}/${esc(p.interval || "month")}</option>`;
      }).join("");
    }
    const urlPlan = new URLSearchParams(window.location.search).get("plan");
    if (urlPlan && sel.querySelector(`option[value="${urlPlan}"]`)) sel.value = urlPlan;
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page !== "dashboard") return;

    initPlanSelect();

    const params = new URLSearchParams(window.location.search);
    const previewActive = params.get("preview") === "active";
    setLocked(!previewActive);

    const renewBtn = $("renew-btn");
    if (renewBtn) {
      renewBtn.addEventListener("click", function () {
        showDashMessage("Frontend demo: payment/renewal will be connected to PHP + MySQL/Paystack by the backend.", "info");
      });
    }

    const refreshBtn = $("refresh-dashboard-btn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        refreshBtn.disabled = true;
        refreshBtn.textContent = "Refreshing...";
        setTimeout(function () {
          setLocked(!previewActive);
          refreshBtn.disabled = false;
          refreshBtn.textContent = "Refresh";
          showDashMessage("Dashboard refreshed (frontend preview).", "success");
        }, 300);
      });
    }

    // Show support links from config
    const mail = (cfg.supportEmail || "support@yourdomain.co.ke");
    document.querySelectorAll("[data-support-mailto]").forEach((a) => { a.href = "mailto:" + mail; });
    document.querySelectorAll("[data-support-email]").forEach((a) => { a.textContent = mail; a.href = "mailto:" + mail; });
    document.querySelectorAll("[data-whatsapp-link]").forEach((a) => { a.href = cfg.whatsappLink || "#"; });
    document.querySelectorAll("[data-telegram-link]").forEach((a) => { a.href = cfg.telegramLink || "#"; });
  });
})();
