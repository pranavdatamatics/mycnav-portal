// ==========================================================================
// MYCNAV CUSTOMER & KAM PORTAL — ARCHITECTURAL LOGIC & BDD SIMULATION ENGINE
// ==========================================================================

// Centralized In-Memory Database for Telematics, Receivers, and PeopleSoft Line Items
const state = {
  currentUser: {
    name: "Capt. Marcus Vance",
    email: "mvance@starlightmarine.com",
    role: "Customer User",
    orgId: "ORG-PACIFIC-01",
    orgName: "Starlight Marine Ltd"
  },
  blacklistRegistry: [
    "300999000111222",
    "300888777666555",
    "300111222333444"
  ],
  erpStatus: "ONLINE", // 'ONLINE', 'ERP_503_CACHE_3D', 'ERP_503_CACHE_15D'
  receivers: [
    {
      imei: "300234063912340",
      model: "C-NAV X3 High-Gain",
      vessel: "MV Pacific Quest",
      imo: "IMO 9823410",
      tier: "Dual Frequency",
      dailyRate: 85,
      status: "Active",
      startDate: "2025-01-01",
      expiryDate: "2025-06-30",
      isTrial: false,
      activeInterval: true
    },
    {
      imei: "300123987456123",
      model: "C-NAV X3 High-Gain",
      vessel: "Ocean Voyager",
      imo: "IMO 9456781",
      tier: "Apex 5 Triple Frequency",
      dailyRate: 120,
      status: "Expiring",
      startDate: "2024-11-01",
      expiryDate: "2025-05-18", // T-7 days trigger
      isTrial: false,
      activeInterval: true
    },
    {
      imei: "300456012987110",
      model: "C-NAV X1 Mobile",
      vessel: "Highland Pioneer",
      imo: "IMO 9321456",
      tier: "Dual Frequency",
      dailyRate: 0,
      status: "FOC Trial",
      startDate: "2025-05-11 12:00 UTC",
      expiryDate: "2025-05-12 12:00 UTC",
      isTrial: true,
      trialSecondsRemaining: 86400,
      activeInterval: true
    },
    {
      imei: "300789456123987",
      model: "C-NAV X1 Mobile",
      vessel: "Deepwater Navigator",
      imo: "IMO 9642398",
      tier: "Dual Frequency",
      dailyRate: 85,
      status: "Active",
      startDate: "2025-02-15",
      expiryDate: "2025-08-15",
      isTrial: false,
      activeInterval: true
    },
    {
      imei: "300987654321012",
      model: "C-NAV X3 High-Gain",
      vessel: "Seismic Explorer II",
      imo: "IMO 9781200",
      tier: "Apex 5 Triple Frequency",
      dailyRate: 120,
      status: "Active",
      startDate: "2025-03-01",
      expiryDate: "2025-09-01",
      isTrial: false,
      activeInterval: true
    },
    {
      imei: "300654987321654",
      model: "C-NAV X1 Mobile",
      vessel: "Atlantic Pioneer",
      imo: "IMO 9123890",
      tier: "Dual Frequency",
      dailyRate: 85,
      status: "Active",
      startDate: "2025-04-01",
      expiryDate: "2025-10-01",
      isTrial: false,
      activeInterval: true
    }
  ],
  billingLineItems: [
    {
      id: "TX-88201",
      timestamp: "2025-05-11 00:00 UTC",
      imei: "300234063912340",
      vessel: "MV Pacific Quest",
      dailyRate: 85.00,
      peoplesoftStatus: "Dispatched",
      invoice: "INV-2025-0511-A"
    },
    {
      id: "TX-88200",
      timestamp: "2025-05-11 00:00 UTC",
      imei: "300123987456123",
      vessel: "Ocean Voyager",
      dailyRate: 120.00,
      peoplesoftStatus: "Dispatched",
      invoice: "INV-2025-0511-B"
    },
    {
      id: "TX-88195",
      timestamp: "2025-05-10 00:00 UTC",
      imei: "300789456123987",
      vessel: "Deepwater Navigator",
      dailyRate: 85.00,
      peoplesoftStatus: "Sync Failed",
      invoice: "Pending Queue"
    },
    {
      id: "TX-88190",
      timestamp: "2025-05-10 00:00 UTC",
      imei: "300987654321012",
      vessel: "Seismic Explorer II",
      dailyRate: 120.00,
      peoplesoftStatus: "Dispatched",
      invoice: "INV-2025-0510-C"
    }
  ],
  users: [
    {
      name: "Capt. Marcus Vance",
      email: "mvance@starlightmarine.com",
      role: "Customer User",
      mfa: "Enforced (TOTP)",
      status: "Active",
      lastLogin: "Today at 08:14 UTC"
    },
    {
      name: "Elena Rostova",
      email: "erostova@starlightmarine.com",
      role: "Customer Finance",
      mfa: "Enforced (FIDO2)",
      status: "Active",
      lastLogin: "Yesterday at 16:30 UTC"
    },
    {
      name: "David Sterling",
      email: "dsterling@cnav-telematics.com",
      role: "Key Account Manager",
      mfa: "Enforced (Hardware Key)",
      status: "Active",
      lastLogin: "Today at 09:05 UTC"
    }
  ],
  selectedReceiverForDetail: null,
  activeFilter: "ALL",
  searchQuery: ""
};

// Initialize DOM on Load
document.addEventListener("DOMContentLoaded", () => {
  renderDashboardTable();
  renderBillingTable();
  renderUsersTable();
  updateMetrics();
  setupKeyboardShortcuts();
  
  // Select first receiver for detail view initial load
  selectReceiverForDetail(state.receivers[0].imei);
});

// Tab Switching Logic
function switchTab(screenId) {
  const screens = document.querySelectorAll(".screen-view");
  screens.forEach(screen => {
    if (screen.id === screenId) {
      screen.classList.remove("hidden");
      screen.classList.add("active-view");
    } else {
      screen.classList.add("hidden");
      screen.classList.remove("active-view");
    }
  });

  // Update Nav Tab Active Styling
  const tabMap = {
    "screen-dashboard": "tab-btn-dashboard",
    "screen-activation-wizard": "tab-btn-activation-wizard",
    "screen-device-detail": "tab-btn-device-detail",
    "screen-billing-finance": "tab-btn-billing-finance",
    "screen-user-organization-admin": "tab-btn-user-admin"
  };

  Object.entries(tabMap).forEach(([scrId, btnId]) => {
    const btn = document.getElementById(btnId);
    if (btn) {
      if (scrId === screenId) {
        btn.classList.add("active-tab");
        btn.setAttribute("aria-selected", "true");
      } else {
        btn.classList.remove("active-tab");
        btn.setAttribute("aria-selected", "false");
      }
    }
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Accessible Keyboard Shortcut Support (1-5)
function setupKeyboardShortcuts() {
  window.addEventListener("keydown", (e) => {
    // Ignore when typing inside input / textarea
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
    if (e.key === "1") switchTab("screen-dashboard");
    if (e.key === "2") switchTab("screen-activation-wizard");
    if (e.key === "3") switchTab("screen-device-detail");
    if (e.key === "4") switchTab("screen-billing-finance");
    if (e.key === "5") switchTab("screen-user-organization-admin");
  });
}

// Toast Notification Manager
function showToast(message, type = "success", duration = 4500) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `p-4 rounded-lg shadow-lg border text-sm font-medium flex items-center justify-between pointer-events-auto transform transition-all duration-300 translate-y-2 opacity-0 ${
    type === "success" ? "bg-emerald-900 border-emerald-700 text-white" :
    type === "error" ? "bg-red-900 border-red-700 text-white" :
    type === "warning" ? "bg-amber-900 border-amber-700 text-white" :
    "bg-slate-900 border-slate-700 text-white"
  }`;

  toast.innerHTML = `
    <div class="flex items-center gap-2.5">
      ${type === "success" ? '<svg class="w-5 h-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>' :
        type === "error" ? '<svg class="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>' :
        '<svg class="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>'}
      <span>${message}</span>
    </div>
    <button class="ml-4 text-white/70 hover:text-white p-1 rounded" onclick="this.parentElement.remove()">
      <span class="sr-only">Close</span>&times;
    </button>
  `;

  container.appendChild(toast);
  requestAnimationFrame(() => {
    toast.classList.remove("translate-y-2", "opacity-0");
  });

  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-y-2");
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// Render Dashboard Receivers Table
function renderDashboardTable() {
  const tbody = document.getElementById("receivers-table-body");
  tbody.innerHTML = "";

  const query = state.searchQuery.toLowerCase();
  const filtered = state.receivers.filter(item => {
    const matchFilter =
      state.activeFilter === "ALL" ? true :
      state.activeFilter === "Expiring" ? item.status === "Expiring" :
      item.status === state.activeFilter;

    const matchSearch =
      item.vessel.toLowerCase().includes(query) ||
      item.imo.toLowerCase().includes(query) ||
      item.imei.includes(query) ||
      item.model.toLowerCase().includes(query);

    return matchFilter && matchSearch;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="px-4 py-8 text-center text-slate-500">
          No receivers match the selected filter or query. 
          <button class="text-sky-600 underline font-semibold ml-1" onclick="resetDashboardFilters()">Reset Filters</button>
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach(item => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-slate-50 transition border-b border-slate-100";

    let statusBadge = "";
    if (item.status === "Active") {
      statusBadge = `<span class="badge-active">Active Service</span>`;
    } else if (item.status === "FOC Trial") {
      statusBadge = `<span class="badge-warning font-semibold">24h FOC Trial</span>`;
    } else if (item.status === "Expiring") {
      statusBadge = `<span class="badge-expiring font-semibold">Expiring (&le;7d)</span>`;
    } else if (item.status === "Expired") {
      statusBadge = `<span class="badge-danger font-semibold">Expired</span>`;
    } else {
      statusBadge = `<span class="badge-scheduled font-semibold">${item.status}</span>`;
    }

    tr.innerHTML = `
      <td class="px-4 py-3.5">
        <div class="font-bold text-slate-900">${item.vessel}</div>
        <div class="text-xs text-slate-500 font-mono">${item.imo}</div>
      </td>
      <td class="px-4 py-3.5">
        <div class="text-slate-800 font-medium text-xs">${item.model}</div>
        <span class="text-[11px] text-slate-400">L-Band Capable</span>
      </td>
      <td class="px-4 py-3.5">
        <button type="button" onclick="selectReceiverForDetail('${item.imei}')" class="font-mono font-bold text-sky-600 hover:text-sky-800 hover:underline">
          ${item.imei}
        </button>
      </td>
      <td class="px-4 py-3.5 text-xs text-slate-700 font-medium">
        ${item.tier}
        <span class="block font-mono text-[11px] text-slate-400">$${item.dailyRate}.00/day</span>
      </td>
      <td class="px-4 py-3.5">${statusBadge}</td>
      <td class="px-4 py-3.5 text-xs font-mono text-slate-600">
        ${item.expiryDate}
      </td>
      <td class="px-4 py-3.5 text-right space-x-2">
        <button type="button" onclick="selectReceiverForDetail('${item.imei}')" class="text-xs text-sky-600 hover:text-sky-800 font-semibold p-1.5 rounded hover:bg-sky-50">
          Details &rarr;
        </button>
        <button type="button" onclick="promptDeactivateModal('${item.imei}')" class="text-xs text-red-600 hover:text-red-800 font-semibold p-1.5 rounded hover:bg-red-50" title="Schedule service termination">
          Deactivate
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Filter Actions
function filterDashboardReceivers() {
  state.searchQuery = document.getElementById("dashboard-search-input").value;
  renderDashboardTable();
}

function setDashboardStatusFilter(status, buttonElem) {
  state.activeFilter = status;
  document.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active-pill"));
  buttonElem.classList.add("active-pill");
  renderDashboardTable();
}

function resetDashboardFilters() {
  state.searchQuery = "";
  state.activeFilter = "ALL";
  document.getElementById("dashboard-search-input").value = "";
  document.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active-pill"));
  document.querySelector(".filter-pill").classList.add("active-pill");
  renderDashboardTable();
}

// Update Dashboard Bento Stats
function updateMetrics() {
  const activeCount = state.receivers.filter(r => r.status === "Active").length;
  const expiringCount = state.receivers.filter(r => r.status === "Expiring").length;
  const focCount = state.receivers.filter(r => r.status === "FOC Trial").length;
  const totalCount = state.receivers.length;

  document.getElementById("metric-active-count").textContent = activeCount;
  document.getElementById("metric-expiring-count").textContent = expiringCount;
  document.getElementById("metric-foc-count").textContent = focCount;

  // Filter pill badges
  const pillAll = document.getElementById("pill-count-all");
  const pillAct = document.getElementById("pill-count-active");
  const pillFoc = document.getElementById("pill-count-foc");
  const pillExp = document.getElementById("pill-count-expiring");
  if (pillAll) pillAll.textContent = totalCount;
  if (pillAct) pillAct.textContent = activeCount;
  if (pillFoc) pillFoc.textContent = focCount;
  if (pillExp) pillExp.textContent = expiringCount;
}

// ==========================================================================
// SCREEN 2: ACTIVATION WIZARD, BLACKLIST & AR CACHE VERIFICATION LOGIC
// ==========================================================================

function onImeiKeyInput() {
  const input = document.getElementById("wizard-imei-input");
  const feedback = document.getElementById("imei-feedback-message");
  feedback.className = "mt-3 hidden rounded-md p-3 text-sm font-medium";
  feedback.textContent = "";
  input.classList.remove("border-red-500", "animate-shake");
  recalcSummary();
}

function presetImei(imei) {
  document.getElementById("wizard-imei-input").value = imei;
  runReceiverBlacklistCheck();
}

function runReceiverBlacklistCheck() {
  const imei = document.getElementById("wizard-imei-input").value.trim();
  const feedback = document.getElementById("imei-feedback-message");
  const ctaBtn = document.getElementById("btn-submit-activation");
  const chkBlacklist = document.getElementById("chk-blacklist");
  const chkOverlap = document.getElementById("chk-overlap");
  const input = document.getElementById("wizard-imei-input");

  if (!imei || imei.length < 15) {
    feedback.className = "mt-3 block rounded-md p-3 text-xs font-semibold bg-red-50 text-red-800 border border-red-200";
    feedback.textContent = "Please provide a valid 15-digit C-NAV receiver IMEI.";
    return false;
  }

  // Gherkin SC-02: Hard stop on blacklisted IMEI
  if (state.blacklistRegistry.includes(imei)) {
    input.classList.add("border-red-500", "animate-shake");
    feedback.className = "mt-3 block rounded-md p-3.5 text-xs font-bold bg-red-100 text-red-900 border-2 border-red-500";
    feedback.setAttribute("role", "alert");
    feedback.innerHTML = `
      <div class="flex items-start gap-2.5">
        <svg class="w-5 h-5 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>
        <div>
          <span class="font-extrabold uppercase tracking-wide">Device Blacklisted: Provisioning Prohibited [ERR_DEVICE_BLACKLISTED]</span>
          <p class="font-normal text-red-800 mt-0.5">This hardware IMEI is permanently barred in the centralized BlacklistedDevice registry. No satellite streams or commercial billing artifacts can be generated.</p>
        </div>
      </div>
    `;
    chkBlacklist.innerHTML = `<span class="text-red-600 font-bold">&times; Blacklisted</span>`;
    ctaBtn.disabled = true;
    showToast("Blacklisted Hardware Detected! Provisioning Blocked.", "error");
    return false;
  }

  // Gherkin SC-01: Overlapping interval validation check
  const existingActive = state.receivers.find(r => r.imei === imei && r.status === "Active");
  if (existingActive) {
    chkOverlap.innerHTML = `<span class="text-red-600 font-bold">&times; Active Subscription Exists</span>`;
    feedback.className = "mt-3 block rounded-md p-3.5 text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300";
    feedback.innerHTML = `
      <div class="flex items-start gap-2">
        <svg class="w-5 h-5 text-amber-700 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
        <div>
          <span class="font-bold">Active Subscription Already Exists for this IMEI [ERR_OVERLAPPING_ACTIVE_INTERVAL]</span>
          <p class="font-normal mt-0.5">Active positioning is already live for vessel "${existingActive.vessel}". Extend or de-provision before scheduling a concurrent service interval.</p>
        </div>
      </div>
    `;
    chkBlacklist.innerHTML = `<span class="text-emerald-600 font-bold">&check; Clean</span>`;
    return false;
  }

  // Hardware Model Autodetection
  input.classList.remove("border-red-500");
  chkBlacklist.innerHTML = `<span class="text-emerald-600 font-bold flex items-center gap-1"><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>Clean (Not Blacklisted)</span>`;
  chkOverlap.innerHTML = `<span class="text-emerald-600 font-bold flex items-center gap-1"><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>No Overlap</span>`;
  
  feedback.className = "mt-3 block rounded-md p-3 text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200";
  feedback.textContent = `Hardware verified: Receiver model C-NAV X3 confirmed. Telemetry channel available.`;
  recalcSummary();
  return true;
}

// AR Simulation Controller (Live PeopleSoft vs 3-day Cache vs 15-day Stale Block)
function simulateErpState(mode) {
  state.erpStatus = mode;
  const statusTitle = document.getElementById("ar-status-title");
  const statusDesc = document.getElementById("ar-status-desc");
  const statusPanel = document.getElementById("ar-status-panel");
  const badge = document.getElementById("ar-source-badge");
  const chkAr = document.getElementById("chk-ar");
  const topbarBadge = document.getElementById("erp-topbar-status");

  // Reset Simulator Buttons
  ["btn-erp-online", "btn-erp-3d", "btn-erp-15d"].forEach(bId => {
    const btn = document.getElementById(bId);
    btn.className = "px-2.5 py-1 rounded font-medium bg-slate-200 text-slate-800 hover:bg-slate-300";
  });

  if (mode === "ONLINE") {
    document.getElementById("btn-erp-online").className = "px-2.5 py-1 rounded font-medium bg-emerald-600 text-white";
    badge.textContent = "Live PeopleSoft ERP";
    badge.className = "text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800";
    statusPanel.className = "p-3.5 rounded-md border bg-emerald-50 border-emerald-200 text-xs flex items-start justify-between";
    statusTitle.textContent = "Financial Standing Approved";
    statusDesc.textContent = "Customer Credit Hold: CLEAR • Real-time PeopleSoft Verification";
    chkAr.innerHTML = `<span class="text-emerald-600 font-bold">&check; Approved (Live)</span>`;
    topbarBadge.innerHTML = `<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg> PeopleSoft Online`;
    topbarBadge.className = "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-950 text-emerald-400 border border-emerald-800";
    showToast("PeopleSoft ERP connection active &amp; healthy.", "info");
  } else if (mode === "ERP_503_CACHE_3D") {
    document.getElementById("btn-erp-3d").className = "px-2.5 py-1 rounded font-medium bg-amber-600 text-white";
    badge.textContent = "Cached Snapshot (3 Days Old)";
    badge.className = "text-xs font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800";
    statusPanel.className = "p-3.5 rounded-md border bg-amber-50 border-amber-200 text-xs flex items-start justify-between";
    statusTitle.textContent = "Approved via 14-Day Offline AR Cache";
    statusDesc.textContent = "Processed using cached financial status from 3 days ago (ERP 503 Gateway Unavailable)";
    chkAr.innerHTML = `<span class="text-amber-700 font-bold">&check; Cached (3d ago)</span>`;
    topbarBadge.innerHTML = `<svg class="w-3 h-3 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg> ERP Offline (Cache Active)`;
    topbarBadge.className = "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-950 text-amber-400 border border-amber-800";
    showToast("ERP 503 handled seamlessly via 3-day local AR cache.", "warning");
  } else if (mode === "ERP_503_CACHE_15D") {
    document.getElementById("btn-erp-15d").className = "px-2.5 py-1 rounded font-medium bg-red-600 text-white";
    badge.textContent = "Cache Stale (15 Days Old)";
    badge.className = "text-xs font-semibold px-2 py-0.5 rounded bg-red-100 text-red-800";
    statusPanel.className = "p-3.5 rounded-md border bg-red-50 border-red-200 text-xs flex items-start justify-between";
    statusTitle.textContent = "Credit Verification Blocked [ERR_AR_CACHE_STALE_GATEWAY_DOWN]";
    statusDesc.textContent = "PeopleSoft ERP is offline and local cache is older than 14 days maximum safety threshold. Contact Key Account Manager.";
    chkAr.innerHTML = `<span class="text-red-600 font-bold">&times; Cache Expired (15d)</span>`;
    topbarBadge.innerHTML = `<span class="w-2 h-2 rounded-full bg-red-500 mr-1"></span> ERP Gateway Down`;
    topbarBadge.className = "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-red-950 text-red-400 border border-red-800";
    showToast("AR Cache Stale (&gt;14 days). Service provisioning blocked without S&P code.", "error");
  }
  recalcSummary();
}

// Internal S&P Project Code Bypass Toggle
function toggleSpBypass() {
  const checked = document.getElementById("sp-bypass-checkbox").checked;
  const container = document.getElementById("sp-fields-container");
  const chkAr = document.getElementById("chk-ar");
  if (checked) {
    container.classList.remove("hidden");
    chkAr.innerHTML = `<span class="text-sky-600 font-bold">&check; BYPASSED (S&amp;P Authorized)</span>`;
    showToast("Internal S&P Project authorization bypass enabled.", "info");
  } else {
    container.classList.add("hidden");
    simulateErpState(state.erpStatus);
  }
  recalcSummary();
}

// Service Tier Switching Logic
function onServiceTierChange() {
  const selectedTier = document.querySelector('input[name="service_tier"]:checked').value;
  const summaryBadge = document.getElementById("summary-tier-badge");
  
  if (selectedTier === "DUAL_FREQ") {
    summaryBadge.textContent = "Dual Frequency";
    summaryBadge.className = "text-xs font-semibold px-2 py-0.5 rounded bg-sky-100 text-sky-800";
  } else if (selectedTier === "APEX_TRIPLE") {
    summaryBadge.textContent = "Apex 5 Triple Frequency";
    summaryBadge.className = "text-xs font-semibold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800";
  } else if (selectedTier === "FOC_TRIAL") {
    summaryBadge.textContent = "24h FOC Trial";
    summaryBadge.className = "text-xs font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800";
  }
  recalcSummary();
}

function updateScheduleMode() {
  const mode = document.querySelector('input[name="schedule_mode"]:checked').value;
  const row = document.getElementById("scheduled-date-row");
  if (mode === "SCHEDULED") {
    row.classList.remove("hidden");
    // Preset default dates (Tomorrow -> 30 days later)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const monthLater = new Date();
    monthLater.setDate(monthLater.getDate() + 31);
    document.getElementById("activation-start-date").value = tomorrow.toISOString().split("T")[0];
    document.getElementById("activation-end-date").value = monthLater.toISOString().split("T")[0];
  } else {
    row.classList.add("hidden");
  }
  recalcSummary();
}

// Dynamic Pricing & Summary Recalculation
function recalcSummary() {
  const selectedTier = document.querySelector('input[name="service_tier"]:checked')?.value || "DUAL_FREQ";
  const isSpBypassed = document.getElementById("sp-bypass-checkbox")?.checked;
  let dailyRate = 85;
  let durationDays = 30;

  if (selectedTier === "APEX_TRIPLE") dailyRate = 120;
  if (selectedTier === "FOC_TRIAL") {
    dailyRate = 0;
    durationDays = 1; // Strict 24-hour trial
  }

  const mode = document.querySelector('input[name="schedule_mode"]:checked')?.value || "ASAP";
  if (mode === "SCHEDULED" && selectedTier !== "FOC_TRIAL") {
    const start = new Date(document.getElementById("activation-start-date").value);
    const end = new Date(document.getElementById("activation-end-date").value);
    if (start && end && end > start) {
      const diffTime = Math.abs(end - start);
      durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
  }

  const totalCost = dailyRate * durationDays;
  document.getElementById("sum-daily-rate").textContent = `$${dailyRate}.00 / day`;
  document.getElementById("sum-days-count").textContent = `${durationDays} Day${durationDays > 1 ? "s" : ""}`;
  document.getElementById("sum-total-cost").textContent = `$${totalCost.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

  toggleProvisionCta();
}

function toggleProvisionCta() {
  const termsChecked = document.getElementById("terms-agreement").checked;
  const imei = document.getElementById("wizard-imei-input").value.trim();
  const isBlacklisted = state.blacklistRegistry.includes(imei);
  const isDuplicateActive = state.receivers.some(r => r.imei === imei && r.status === "Active");
  const isArBlocked = (state.erpStatus === "ERP_503_CACHE_15D" && !document.getElementById("sp-bypass-checkbox").checked);
  
  const btn = document.getElementById("btn-submit-activation");
  if (termsChecked && imei.length === 15 && !isBlacklisted && !isDuplicateActive && !isArBlocked) {
    btn.disabled = false;
  } else {
    btn.disabled = true;
  }
}

// Submitting New Activation Order (Gherkin SC-01 / SC-04)
function submitActivationOrder() {
  const imei = document.getElementById("wizard-imei-input").value.trim();
  const selectedTier = document.querySelector('input[name="service_tier"]:checked').value;
  const mode = document.querySelector('input[name="schedule_mode"]:checked').value;
  const isTrial = (selectedTier === "FOC_TRIAL");

  let tierLabel = "High-Precision Dual Frequency";
  let dailyRate = 85;
  let expiry = "2025-06-30";
  let status = "Active";

  if (selectedTier === "APEX_TRIPLE") {
    tierLabel = "Apex 5 High-Integrity Triple Frequency";
    dailyRate = 120;
  } else if (isTrial) {
    tierLabel = "24-Hour FOC Trial";
    dailyRate = 0;
    expiry = "2025-05-13 12:00 UTC";
    status = "FOC Trial";
  }

  if (mode === "SCHEDULED" && !isTrial) {
    expiry = document.getElementById("activation-end-date").value || "2025-07-01";
    status = "Scheduled";
  }

  // Add receiver to in-memory state
  const newUnit = {
    imei: imei,
    model: imei.startsWith("3004") ? "C-NAV X1 Mobile" : "C-NAV X3 High-Gain",
    vessel: "MV Pacific Star",
    imo: "IMO 9912044",
    tier: tierLabel,
    dailyRate: dailyRate,
    status: status,
    startDate: new Date().toISOString().split("T")[0],
    expiryDate: expiry,
    isTrial: isTrial,
    activeInterval: true
  };

  state.receivers.unshift(newUnit);

  // Dispatch PeopleSoft Ledger Item if non-trial
  if (!isTrial) {
    const newTxId = `TX-${Math.floor(88200 + Math.random() * 900)}`;
    state.billingLineItems.unshift({
      id: newTxId,
      timestamp: new Date().toISOString().replace("T", " ").substring(0, 16) + " UTC",
      imei: imei,
      vessel: newUnit.vessel,
      dailyRate: dailyRate,
      peoplesoftStatus: "Dispatched",
      invoice: `INV-2025-${Math.floor(1000 + Math.random() * 9000)}`
    });
    renderBillingTable();
  }

  updateMetrics();
  renderDashboardTable();
  showToast(`Successfully Provisioned: ${newUnit.vessel} (${imei}) is now ${status}!`, "success");
  
  // Select this device for detail drilldown
  selectReceiverForDetail(imei);

  // Redirect to Dashboard as specified in Gherkin scenario
  setTimeout(() => {
    switchTab("screen-dashboard");
  }, 600);
}

function openActivationWithCleanState() {
  document.getElementById("wizard-imei-input").value = "300456012987110";
  simulateErpState("ONLINE");
  onImeiKeyInput();
  switchTab("screen-activation-wizard");
}

// ==========================================================================
// SCREEN 3: RECEIVER DETAIL & AUDIT TIMELINE
// ==========================================================================

function selectReceiverForDetail(imei) {
  const receiver = state.receivers.find(r => r.imei === imei) || state.receivers[0];
  state.selectedReceiverForDetail = receiver;

  document.getElementById("detail-imei-text").textContent = receiver.imei;
  document.getElementById("detail-model-text").textContent = receiver.model;
  document.getElementById("detail-vessel-text").textContent = receiver.vessel;
  document.getElementById("detail-imo-text").textContent = receiver.imo;
  document.getElementById("detail-expiry-text").textContent = `${receiver.expiryDate} UTC`;
  document.getElementById("detail-progress-start").textContent = receiver.startDate;

  const pill = document.getElementById("detail-status-pill");
  if (receiver.status === "Active") {
    pill.className = "badge-active";
    pill.textContent = "Active Service";
  } else if (receiver.status === "FOC Trial") {
    pill.className = "badge-warning";
    pill.textContent = "24h FOC Trial";
  } else if (receiver.status === "Expiring") {
    pill.className = "badge-expiring";
    pill.textContent = "Expiring Soon";
  } else {
    pill.className = "badge-danger";
    pill.textContent = receiver.status;
  }

  // Populate Timeline
  const timeline = document.getElementById("device-audit-timeline");
  timeline.innerHTML = `
    <li class="mb-6 ml-6">
      <span class="absolute flex items-center justify-center w-6 h-6 bg-emerald-100 rounded-full -left-3 ring-8 ring-white text-emerald-800">
        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
      </span>
      <h3 class="flex items-center mb-1 text-xs font-bold text-slate-900">Provisioning Request Dispatched <span class="bg-sky-100 text-sky-800 text-[10px] font-semibold ml-2 px-2 py-0.5 rounded">GATEWAY_200</span></h3>
      <time class="block mb-1 text-[11px] font-mono text-slate-400">${receiver.startDate} 08:30:12 UTC &bull; Actor: Capt. Marcus Vance</time>
      <p class="text-xs text-slate-600">Dual frequency correction stream initiated. Receiver serial hardware verified against centralized blacklist.</p>
    </li>
    <li class="mb-6 ml-6">
      <span class="absolute flex items-center justify-center w-6 h-6 bg-sky-100 rounded-full -left-3 ring-8 ring-white text-sky-800">
        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/></svg>
      </span>
      <h3 class="mb-1 text-xs font-bold text-slate-900">PeopleSoft Daily Line-Item Recorded</h3>
      <time class="block mb-1 text-[11px] font-mono text-slate-400">Daily 00:00:00 UTC &bull; Batch Job #PS-LEDGER-DAILY</time>
      <p class="text-xs text-slate-600">Immutable billing artifact captured daily rate of $${receiver.dailyRate}.00 against client credit account ACCT-PS890.</p>
    </li>
    <li class="ml-6">
      <span class="absolute flex items-center justify-center w-6 h-6 ${receiver.status === 'Expiring' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'} rounded-full -left-3 ring-8 ring-white">
        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/></svg>
      </span>
      <h3 class="mb-1 text-xs font-bold text-slate-900">${receiver.status === 'Expiring' ? 'T-7 Service Expiration Triggered' : 'Scheduled Expiration Guard Active'}</h3>
      <time class="block mb-1 text-[11px] font-mono text-slate-400">Alert Window: ${receiver.expiryDate}</time>
      <p class="text-xs text-slate-600">Proactive email alerts scheduled to designated service operators to ensure uninterrupted positioning.</p>
    </li>
  `;

  switchTab("screen-device-detail");
}

// Deactivation Modal Controls
function promptDeactivateModal(imei) {
  const receiver = state.receivers.find(r => r.imei === imei);
  if (!receiver) return;
  state.selectedReceiverForDetail = receiver;
  document.getElementById("deact-target-imei").textContent = receiver.imei;
  document.getElementById("modal-deactivate").classList.remove("hidden");
}

function closeDeactivateModal() {
  document.getElementById("modal-deactivate").classList.add("hidden");
}

function confirmDeactivationAction() {
  if (!state.selectedReceiverForDetail) return;
  const imei = state.selectedReceiverForDetail.imei;
  
  state.receivers = state.receivers.map(r => {
    if (r.imei === imei) {
      return { ...r, status: "Expired", activeInterval: false };
    }
    return r;
  });

  closeDeactivateModal();
  renderDashboardTable();
  updateMetrics();
  showToast(`Service termination scheduled for IMEI ${imei}. Authorization will conclude at UTC cycle end.`, "warning");
  switchTab("screen-dashboard");
}

function triggerScheduleDeactivation() {
  if (state.selectedReceiverForDetail) {
    promptDeactivateModal(state.selectedReceiverForDetail.imei);
  }
}

function triggerDownloadAuditLog() {
  showToast("Exporting cryptographic audit log (CSV)... Download commenced.", "info");
}

// Simulate 24-Hour FOC Expiry Worker
function simulateSimulatedTrialExpiry() {
  let expiredAny = false;
  state.receivers = state.receivers.map(r => {
    if (r.status === "FOC Trial") {
      expiredAny = true;
      return { ...r, status: "Expired", activeInterval: false };
    }
    return r;
  });

  if (expiredAny) {
    updateMetrics();
    renderDashboardTable();
    showToast("Automated 24-hour expiration worker executed: FOC trial transitioned to Expired ($0.00 ledger balance preserved).", "warning");
  } else {
    showToast("No active FOC trials currently pending worker expiry.", "info");
  }
}

// ==========================================================================
// SCREEN 4: PEOPLESOFT ERP BILLING LEDGER LOGIC
// ==========================================================================

function renderBillingTable() {
  const tbody = document.getElementById("billing-table-body");
  tbody.innerHTML = "";

  state.billingLineItems.forEach(item => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-slate-50 border-b border-slate-100";

    let statusHtml = "";
    let actionHtml = "";

    if (item.peoplesoftStatus === "Dispatched") {
      statusHtml = `<span class="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded text-[11px] border border-emerald-200">
        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
        Dispatched
      </span>`;
      actionHtml = `<span class="text-[11px] text-slate-400 font-mono">${item.invoice}</span>`;
    } else if (item.peoplesoftStatus === "Queued for Sync") {
      statusHtml = `<span class="inline-flex items-center gap-1 font-semibold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded text-[11px] border border-sky-200 animate-pulse">
        <svg class="w-3 h-3 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
        Queued for Sync
      </span>`;
      actionHtml = `<span class="text-[11px] text-sky-600 font-medium">Retrying...</span>`;
    } else {
      statusHtml = `<span class="inline-flex items-center gap-1 font-semibold text-red-700 bg-red-50 px-2.5 py-0.5 rounded text-[11px] border border-red-200">
        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
        Sync Failed
      </span>`;
      actionHtml = `<button type="button" onclick="retryErpSync('${item.id}')" class="btn-secondary text-[11px] py-1 px-2.5 text-sky-700 border-sky-300 hover:bg-sky-50 inline-flex items-center">
        Retry Sync
      </button>`;
    }

    tr.innerHTML = `
      <td class="px-4 py-3 font-mono font-bold text-slate-800">${item.id}</td>
      <td class="px-4 py-3 text-slate-500 font-mono">${item.timestamp}</td>
      <td class="px-4 py-3">
        <div class="font-semibold text-slate-800">${item.vessel}</div>
        <div class="font-mono text-[11px] text-slate-400">${item.imei}</div>
      </td>
      <td class="px-4 py-3 font-mono font-bold text-slate-800">$${item.dailyRate.toFixed(2)}</td>
      <td class="px-4 py-3">${statusHtml}</td>
      <td class="px-4 py-3 text-right">${actionHtml}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Gherkin Scenario: Retry failed PeopleSoft ERP billing synchronization
function retryErpSync(txId) {
  const item = state.billingLineItems.find(t => t.id === txId);
  if (!item) return;

  // Optimistic UI state
  item.peoplesoftStatus = "Queued for Sync";
  renderBillingTable();
  showToast(`PeopleSoft transaction ${txId} re-queued with exponential backoff.`, "info");

  // Simulate ERP acknowledgment after 1.5s
  setTimeout(() => {
    item.peoplesoftStatus = "Dispatched";
    item.invoice = `INV-2025-${Math.floor(1000 + Math.random() * 9000)}`;
    renderBillingTable();
    showToast(`PeopleSoft ERP Synced: Record ${txId} successfully acknowledged.`, "success");
  }, 1500);
}

function retryAllFailedErpSyncs() {
  const failed = state.billingLineItems.filter(i => i.peoplesoftStatus === "Sync Failed");
  if (failed.length === 0) {
    showToast("All billing line items are already synchronized with PeopleSoft.", "info");
    return;
  }
  failed.forEach(f => retryErpSync(f.id));
}

function exportBillingReport() {
  showToast("PeopleSoft Financial Reconciliation CSV generated and downloaded.", "info");
}

// ==========================================================================
// SCREEN 5: USER MANAGEMENT & ORGANIZATION RBAC LOGIC
// ==========================================================================

function renderUsersTable() {
  const tbody = document.getElementById("users-table-body");
  tbody.innerHTML = "";

  state.users.forEach(user => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-slate-50 border-b border-slate-100";
    
    tr.innerHTML = `
      <td class="px-4 py-3.5">
        <div class="font-bold text-slate-900 text-sm">${user.name}</div>
        <div class="text-xs text-slate-500">${user.email}</div>
      </td>
      <td class="px-4 py-3.5">
        <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
          user.role === "Customer Admin" ? "bg-purple-100 text-purple-800" :
          user.role === "Customer Finance" ? "bg-emerald-100 text-emerald-800" :
          user.role === "Key Account Manager" ? "bg-indigo-100 text-indigo-800" :
          "bg-sky-100 text-sky-800"
        }">
          ${user.role}
        </span>
      </td>
      <td class="px-4 py-3.5 text-xs text-slate-600 font-medium">
        <span class="inline-flex items-center gap-1 text-emerald-700">
          <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>
          ${user.mfa}
        </span>
      </td>
      <td class="px-4 py-3.5">
        <button type="button" onclick="toggleUserState('${user.email}')" class="text-xs font-semibold px-2.5 py-0.5 rounded-full ${
          user.status === "Active" ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" : "bg-slate-200 text-slate-700 hover:bg-slate-300"
        }">
          ${user.status} &bull; Toggle
        </button>
      </td>
      <td class="px-4 py-3.5 text-right space-x-2">
        <button type="button" onclick="resetUserPassword('${user.email}')" class="text-xs text-slate-600 hover:text-slate-900 font-semibold p-1 rounded hover:bg-slate-100">
          Reset Password
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Gherkin SC-06: Customer Admin creates a new operational user with Operations role
function openNewUserModal() {
  document.getElementById("modal-add-user").classList.remove("hidden");
  document.getElementById("new-user-name").focus();
}

function closeNewUserModal() {
  document.getElementById("modal-add-user").classList.add("hidden");
}

function handleCreateUserSubmit(e) {
  e.preventDefault();
  const name = document.getElementById("new-user-name").value.trim();
  const email = document.getElementById("new-user-email").value.trim();
  const role = document.getElementById("new-user-role").value;

  if (!name || !email) return;

  const newUser = {
    name: name,
    email: email,
    role: role,
    mfa: "Pending Setup",
    status: "Active",
    lastLogin: "Never (Invitation Sent)"
  };

  state.users.push(newUser);
  renderUsersTable();
  closeNewUserModal();
  
  // Reset form fields
  document.getElementById("new-user-name").value = "";
  document.getElementById("new-user-email").value = "";

  showToast(`User ${name} provisioned for ${state.currentUser.orgId}. Invitation email dispatched!`, "success");
}

function toggleUserState(email) {
  state.users = state.users.map(u => {
    if (u.email === email) {
      const next = u.status === "Active" ? "Suspended" : "Active";
      showToast(`User ${u.name} status updated to: ${next}`, "info");
      return { ...u, status: next };
    }
    return u;
  });
  renderUsersTable();
}

function resetUserPassword(email) {
  showToast(`Password reset link dispatched to ${email}`, "info");
}

function triggerBulkExport() {
  showToast("Receiver Entitlements manifest exported (6 active C-NAV receivers).", "info");
}
