/**
 * Dashboard frontend UI (PHP/MySQL backend will provide real data/auth state).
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

  function setLocked(locked) {
    const banner = $("status-banner");
    const icon = $("status-icon");
    const plan = $("status-plan");
    const detail = $("status-detail");
    const renewLabel = $("renew-btn-label");

    if (banner) banner.className = "status-banner " + (locked ? "free" : "pro");
    if (icon) icon.textContent = locked ? "!" : "✓";
    if (plan) plan.textContent = locked ? "No active subscription" : "Subscription active";
    if (detail) detail.textContent = locked
      ? "Subscribe to unlock VIP signals and bot downloads."
      : "Your subscription is active.";
    if (renewLabel) renewLabel.textContent = locked ? "Subscribe Now" : "Manage Plan";

    ["signals", "bots", "community"].forEach((name) => {
      const lockedEl = $(name + "-locked");
      const contentEl = $(name + "-content");
      if (lockedEl) lockedEl.style.display = locked ? "block" : "none";
      if (contentEl) contentEl.style.display = locked ? "none" : "block";
    });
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

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); resolve(); }
      catch (err) { reject(err); }
      ta.remove();
    });
  }

  // One-tap "✓ Copied" tooltip morph for Entry / SL / TP1 buttons
  function copyLevel(btn) {
    var value = btn.getAttribute("data-copy");
    if (!value && btn.hasAttribute("data-copy-field")) {
      var field = btn.getAttribute("data-copy-field");
      var cell = btn.closest("td") || btn.parentElement;
      var el = cell && cell.querySelector('[data-signal="' + field + '"]');
      if (el) value = el.textContent.trim();
    }
    if (!value) return;

    copyText(value).then(function () {
      var icon = btn.querySelector(".copy-icon");
      var label = btn.querySelector(".copy-label");
      if (icon) icon.textContent = "✓";
      if (label) label.textContent = "Copied";
      else btn.textContent = "✓ Copied";
      btn.classList.add("copied");
      btn.setAttribute("aria-label", "Copied " + value);
      window.clearTimeout(btn._copyTimer);
      btn._copyTimer = window.setTimeout(function () {
        btn.classList.remove("copied");
        if (icon) icon.textContent = "\u29C9";
        if (label) label.textContent = "Copy";
        btn.setAttribute("aria-label", "Copy " + (btn.getAttribute("data-copy-field") || "level"));
      }, 1500);
    }).catch(function () {
      showDashMessage("Could not copy to clipboard.", "error");
    });
  }

  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest(".copy-level-btn") : null;
    if (btn) {
      e.preventDefault();
      copyLevel(btn);
    }
  });

  window.ProTradeDashboard = { copyLevel: copyLevel };

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page !== "dashboard") return;

    initPlanSelect();

    // Default UI state (backend should replace with real session/subscription state).
    setLocked(true);

    const renewBtn = $("renew-btn");
    if (renewBtn) {
      renewBtn.addEventListener("click", function () {
        showDashMessage("Subscription checkout will be connected by the backend.", "info");
      });
    }

    const refreshBtn = $("refresh-dashboard-btn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        window.location.reload();
      });
    }

    // Hydrate support/community links from config
    const mail = (cfg.supportEmail || "support@tradingprohub.co.ke");
    document.querySelectorAll("[data-support-mailto]").forEach((a) => { a.href = "mailto:" + mail; });
    document.querySelectorAll("[data-support-email]").forEach((a) => { a.textContent = mail; a.href = "mailto:" + mail; });
    document.querySelectorAll("[data-whatsapp-link]").forEach((a) => { a.href = cfg.whatsappLink || "#"; });
    document.querySelectorAll("[data-telegram-link]").forEach((a) => { a.href = cfg.telegramLink || "#"; });
  });
})();
