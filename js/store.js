// =========================================================================
// FIREBASE CONFIGURATION (Upgrade #2)
// Replace these placeholders with your Firebase Web App config from:
// Firebase Console -> Project Settings -> General -> Your apps (</>)
// =========================================================================
const FIREBASE_CONFIG = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const FIREBASE_SDK_VERSION = "13.4.0";

// =========================================================================
// STORAGE KEYS, CONSTANTS & SAFE HELPERS
// =========================================================================
const STORAGE_KEYS = {
  roadmaps: "yourmap_v1_roadmaps",
  progress: "yourmap_v1_progress",
  settings: "yourmap_v1_settings",
  firebaseConfig: "yourmap_v1_firebase_config"
};

function getEffectiveFirebaseConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.firebaseConfig) || "null");
    if (saved && typeof saved === "object" && saved.apiKey && saved.projectId) {
      return saved;
    }
  } catch { /* ignore */ }
  return FIREBASE_CONFIG;
}

const STATUS_VALUES = ["not_started", "in_progress", "done", "skip"];
const STATUS_LABELS = {
  not_started: "Not Started",
  in_progress: "In Progress",
  done: "Done ✓",
  skip: "Skip"
};
const PRIORITY_META = {
  core: { symbol: "★", label: "★ Core" },
  recommended: { symbol: "●", label: "● Recommended" },
  specialization: { symbol: "○", label: "○ Specialization" }
};

function getDefaultEndpoint() {
  // Upgrade #1: Default to "/api/generate" on hosted domains; empty for file:// usage
  return window.location.protocol !== "file:" ? "/api/generate" : "";
}

function escapeHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(raw) {
  if (!raw || typeof raw !== "string") return "";
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch {
    return "";
  }
  return "";
}

function cloneDeep(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function slugId(prefix = "id") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function normalizePriority(val) {
  const s = String(val || "").toLowerCase();
  if (s.includes("spec") || s.includes("○")) return "specialization";
  if (s.includes("rec") || s.includes("●")) return "recommended";
  return "core";
}

function normalizeRoadmap(raw, sourceOverride) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.phases) || raw.phases.length === 0) {
    throw new Error("Invalid roadmap JSON: expected an object with a non-empty 'phases' array.");
  }

  const now = new Date().toISOString();
  const id = String(raw.id || slugId("rm")).trim();
  const phases = raw.phases.map((p, idx) => {
    const pId = String(p.id || `${id}-p${idx + 1}`).trim();
    const pPriority = normalizePriority(p.priority);
    const pg = p.parallelGroup === undefined || p.parallelGroup === "" || p.parallelGroup === 0 ? null : p.parallelGroup;
    const nodes = Array.isArray(p.nodes)
      ? p.nodes.map((n, nIdx) => {
          const formulas = Array.isArray(n.formulas)
            ? n.formulas.map((f) => String(f)).filter(Boolean)
            : typeof n.formulas === "string" && n.formulas.trim()
              ? [n.formulas.trim()]
              : [];
          const resources = Array.isArray(n.resources)
            ? n.resources
                .map((r) => {
                  const url = safeUrl(r?.url || r?.href);
                  return url ? { label: String(r?.label || r?.title || url), url } : null;
                })
                .filter(Boolean)
            : [];
          return {
            id: String(n.id || `${pId}-n${nIdx + 1}`).trim(),
            title: String(n.title || `Topic ${nIdx + 1}`).trim(),
            priority: normalizePriority(n.priority || pPriority),
            overview: String(n.overview || "Explore core principles, problem-solving techniques, and practical engineering context.").trim(),
            keyPoints: Array.isArray(n.keyPoints) ? n.keyPoints.map((k) => String(k)).filter(Boolean) : [],
            formulas,
            resources
          };
        })
      : [];

    return {
      id: pId,
      number: Number(p.number) || idx + 1,
      title: String(p.title || `Phase ${idx + 1}`).trim(),
      description: String(p.description || "").trim(),
      priority: pPriority,
      parallelGroup: pg,
      nodes
    };
  });

  const careerTracks = Array.isArray(raw.careerTracks)
    ? raw.careerTracks.map((t, idx) => ({
        id: String(t.id || `${id}-track-${idx + 1}`).trim(),
        title: String(t.title || `Track ${idx + 1}`).trim(),
        badge: String(t.badge || "Specialization").trim(),
        description: String(t.description || "").trim(),
        focusAreas: String(t.focusAreas || "").trim(),
        tools: String(t.tools || "").trim(),
        roles: String(t.roles || "").trim(),
        phaseIds: Array.isArray(t.phaseIds) ? t.phaseIds.map((pid) => String(pid)) : []
      }))
    : [];

  const studyStages = Array.isArray(raw.studyStages)
    ? raw.studyStages.map((s, idx) => ({
        id: String(s.id || `${id}-stage-${idx + 1}`).trim(),
        title: String(s.title || `Stage ${idx + 1}`).trim(),
        timeframe: String(s.timeframe || "").trim(),
        description: String(s.description || "").trim(),
        items: Array.isArray(s.items)
          ? s.items.map((it, iIdx) => ({
              id: String(it?.id || `${id}-st${idx + 1}-i${iIdx + 1}`).trim(),
              text: String(typeof it === "string" ? it : it?.text || "").trim()
            })).filter((it) => it.text)
          : []
      }))
    : [];

  const cheatSheet = Array.isArray(raw.cheatSheet)
    ? raw.cheatSheet.map((c, idx) => ({
        id: String(c.id || `${id}-cs-${idx + 1}`).trim(),
        category: String(c.category || "Reference").trim(),
        title: String(c.title || `Formula ${idx + 1}`).trim(),
        formula: String(c.formula || "").trim(),
        notes: String(c.notes || "").trim(),
        phaseId: c.phaseId ? String(c.phaseId) : ""
      }))
    : [];

  return {
    id,
    title: String(raw.title || "Untitled Roadmap").trim(),
    subtitle: String(raw.subtitle || "").trim(),
    badge: String(raw.badge || (sourceOverride === "ai" ? "AI Generated" : "Saved Roadmap")).trim(),
    source: sourceOverride || raw.source || "imported",
    tags: Array.isArray(raw.tags) ? raw.tags.map((t) => String(t)).filter(Boolean) : [],
    createdAt: raw.createdAt || now,
    updatedAt: raw.updatedAt || now,
    phases,
    careerTracks,
    studyStages,
    cheatSheet
  };
}

// =========================================================================
// APPLICATION STATE
// =========================================================================
const state = {
  roadmaps: [],
  progressByRoadmap: {},
  settings: {
    provider: "gemini",
    customEndpoint: getDefaultEndpoint(),
    apiKey: "",
    model: "gemini-4-hydrogen",
    openModel: "llama3.2",
    thinkingLevel: "high",
    theme: "light",
    activeRoadmapId: FEATURED_CURRICULUM.id
  },
  view: "home", // "home" | "workspace"
  activeTab: "flowchart", // "flowchart" | "tracks" | "study"
  searchQuery: "",
  activeFilter: "all",
  highlightedTrackId: null,
  studyDrawerNode: null, // { phaseId, nodeId }
  libraryOpen: false,
  user: null,
  firebase: {
    configured: false,
    ready: false,
    auth: null,
    db: null,
    sdk: null
  },
  aiAbortController: null
};

function loadLocalState() {
  try {
    const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || "null");
    if (savedSettings && typeof savedSettings === "object") {
      state.settings = {
        ...state.settings,
        ...savedSettings,
        customEndpoint:
          savedSettings.customEndpoint !== undefined
            ? savedSettings.customEndpoint
            : getDefaultEndpoint()
      };
    }
  } catch { /* ignore corrupted settings */ }

  try {
    const savedRoadmaps = JSON.parse(localStorage.getItem(STORAGE_KEYS.roadmaps) || "null");
    if (Array.isArray(savedRoadmaps) && savedRoadmaps.length > 0) {
      state.roadmaps = savedRoadmaps.map((r) => normalizeRoadmap(r, r.source));
    }
  } catch { /* ignore corrupted roadmaps */ }

  if (state.roadmaps.length === 0) {
    state.roadmaps = [normalizeRoadmap(cloneDeep(FEATURED_CURRICULUM), "curated")];
  }

  try {
    const savedProgress = JSON.parse(localStorage.getItem(STORAGE_KEYS.progress) || "null");
    if (savedProgress && typeof savedProgress === "object") {
      state.progressByRoadmap = savedProgress;
    }
  } catch { /* ignore */ }

  applyTheme(state.settings.theme || "light");
}

function persistLocalRoadmaps() {
  try {
    localStorage.setItem(STORAGE_KEYS.roadmaps, JSON.stringify(state.roadmaps));
  } catch {
    showToast("Browser storage full — export JSON to back up.", "warning");
  }
}

function persistLocalProgress() {
  try {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(state.progressByRoadmap));
  } catch { /* ignore */ }
}

function persistLocalSettings() {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
  } catch { /* ignore */ }
}

function getActiveRoadmap() {
  return (
    state.roadmaps.find((r) => r.id === state.settings.activeRoadmapId) ||
    state.roadmaps[0] ||
    null
  );
}

function getRoadmapProgress(roadmapId) {
  if (!state.progressByRoadmap[roadmapId]) {
    state.progressByRoadmap[roadmapId] = {
      statuses: {},
      notes: {},
      checklist: {},
      updatedAt: new Date().toISOString()
    };
  }
  return state.progressByRoadmap[roadmapId];
}

function computeStats(roadmap) {
  const prog = getRoadmapProgress(roadmap.id);
  let total = 0;
  let done = 0;
  let inProgress = 0;
  let skip = 0;
  for (const phase of roadmap.phases) {
    for (const node of phase.nodes) {
      total += 1;
      const st = prog.statuses[node.id] || "not_started";
      if (st === "done") done += 1;
      else if (st === "in_progress") inProgress += 1;
      else if (st === "skip") skip += 1;
    }
  }
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return { total, done, inProgress, skip, remaining: total - done - inProgress - skip, pct };
}

function getAllNodesFlat(roadmap) {
  const list = [];
  for (const phase of roadmap.phases) {
    for (const node of phase.nodes) {
      list.push({ phase, node });
    }
  }
  return list;
}

// =========================================================================
// THEME, TOASTS & NATIVE <dialog> HELPERS
// =========================================================================
const el = (id) => document.getElementById(id);

function applyTheme(theme) {
  const resolved = theme === "dark" ? "dark" : "light";
  state.settings.theme = resolved;
  document.documentElement.setAttribute("data-theme", resolved);
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  if (metaScheme) metaScheme.content = resolved;
  const btn = el("themeToggleBtn");
  if (btn) {
    btn.textContent = resolved === "dark" ? "☀️" : "🌙";
    btn.title = resolved === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
  }
}

function showToast(message, variant = "default", durationMs = 3600) {
  const region = el("toastRegion");
  if (!region) return;
  const toast = document.createElement("div");
  toast.className = `toast ${variant}`;
  const span = document.createElement("span");
  span.textContent = message;

  const dismiss = () => {
    toast.remove();
    if (region.childElementCount === 0 && typeof region.hidePopover === "function") {
      try { region.hidePopover(); } catch { /* ignore */ }
    }
  };

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "btn btn-sm btn-ghost";
  closeBtn.style.color = "inherit";
  closeBtn.style.padding = "2px 6px";
  closeBtn.textContent = "✕";
  closeBtn.setAttribute("aria-label", "Dismiss notification");
  closeBtn.addEventListener("click", dismiss);
  toast.append(span, closeBtn);
  region.appendChild(toast);

  if (typeof region.showPopover === "function") {
    try {
      if (region.matches(":popover-open")) region.hidePopover();
      region.showPopover();
    } catch { /* fallback to fixed z-index */ }
  }

  if (typeof document.ariaNotify === "function") {
    try { document.ariaNotify(message); } catch { /* ignore */ }
  } else {
    const live = el("toastLiveRegion");
    if (live) live.textContent = message;
  }

  window.setTimeout(dismiss, durationMs);
}

function showConfirmDialog({ title = "Confirm Action", message = "", confirmLabel = "Confirm", danger = false }) {
  const dialog = el("confirmDialog");
  el("confirmTitle").textContent = title;
  el("confirmMessage").textContent = message;
  const okBtn = el("confirmOkBtn");
  const cancelBtn = el("confirmCancelBtn");
  okBtn.textContent = confirmLabel;
  okBtn.className = `btn btn-sm ${danger ? "btn-danger" : "btn-primary"}`;

  return new Promise((resolve) => {
    const cleanup = (result) => {
      okBtn.removeEventListener("click", onOk);
      cancelBtn.removeEventListener("click", onCancel);
      dialog.removeEventListener("cancel", onDialogCancel);
      if (dialog.open) dialog.close();
      resolve(result);
    };
    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);
    const onDialogCancel = (e) => {
      e.preventDefault();
      cleanup(false);
    };
    okBtn.addEventListener("click", onOk);
    cancelBtn.addEventListener("click", onCancel);
    dialog.addEventListener("cancel", onDialogCancel);
    dialog.showModal();
  });
}

function wireDialogBackdropDismiss() {
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dlg of document.querySelectorAll('dialog.ym-dialog[closedby="any"]')) {
      let pressedOutside = false;
      dlg.addEventListener("pointerdown", (e) => { pressedOutside = outside(e, dlg); });
      dlg.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e, dlg)) dlg.close();
        pressedOutside = false;
      });
    }
  }
  for (const btn of document.querySelectorAll("[data-dialog-close]")) {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-dialog-close");
      const target = targetId ? el(targetId) : null;
      if (target?.open) target.close();
    });
  }
}

// =========================================================================
// DRAWER MANAGEMENT (Left Library + Right Study)
// =========================================================================
function syncBackdrop() {
  const anyOpen = state.libraryOpen || Boolean(state.studyDrawerNode);
  const backdrop = el("drawerBackdrop");
  backdrop.classList.toggle("hidden", !anyOpen);
  backdrop.setAttribute("aria-hidden", String(!anyOpen));
}

function openLibraryDrawer() {
  closeStudyDrawer(false);
  state.libraryOpen = true;
  renderLibraryDrawer();
  const drawer = el("libraryDrawer");
  drawer.classList.remove("hidden");
  drawer.setAttribute("aria-hidden", "false");
  syncBackdrop();
  el("closeLibraryBtn").focus();
}

function closeLibraryDrawer(sync = true) {
  state.libraryOpen = false;
  const drawer = el("libraryDrawer");
  drawer.classList.add("hidden");
  drawer.setAttribute("aria-hidden", "true");
  if (sync) syncBackdrop();
}

function openStudyDrawer(phaseId, nodeId) {
  closeLibraryDrawer(false);
  state.studyDrawerNode = { phaseId, nodeId };
  renderStudyDrawer();
  const drawer = el("studyDrawer");
  drawer.classList.remove("hidden");
  drawer.setAttribute("aria-hidden", "false");
  syncBackdrop();
  el("closeStudyBtn").focus();
}

function closeStudyDrawer(sync = true) {
  flushNotesSave();
  state.studyDrawerNode = null;
  const drawer = el("studyDrawer");
  drawer.classList.add("hidden");
  drawer.setAttribute("aria-hidden", "true");
  if (sync) syncBackdrop();
}

// =========================================================================
// HOME & WORKSPACE NAVIGATION + GREETING
// =========================================================================
function updateGreeting() {
  const hour = new Date().getHours();
  const timeWord = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const displayName = state.user?.displayName || (state.user?.email ? state.user.email.split("@")[0] : "");
  el("homeGreetingTitle").textContent = displayName
    ? `${timeWord}, ${displayName} — what do you want to master next?`
    : `${timeWord} — what do you want to master next?`;
  el("homeGreetingBadge").textContent = state.user
    ? `Cloud Sync Active · ${displayName || state.user.email}`
    : "Local-First Learning Studio (Offline Ready)";
}

function setView(viewName, roadmapId = null) {
  if (roadmapId) {
    state.settings.activeRoadmapId = roadmapId;
    persistLocalSettings();
  }
  closeLibraryDrawer(false);
  closeStudyDrawer(false);
  syncBackdrop();

  state.view = viewName;
  el("view-home").classList.toggle("hidden", viewName !== "home");
  el("workspaceViews").classList.toggle("hidden", viewName !== "workspace");
  el("navBackHomeBtn").classList.toggle("hidden", viewName !== "workspace");

  if (viewName === "home") {
    renderHome();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    state.highlightedTrackId = null;
    renderWorkspace();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function openRoadmapInWorkspace(roadmapId) {
  const exists = state.roadmaps.some((r) => r.id === roadmapId);
  if (!exists && roadmapId === FEATURED_CURRICULUM.id) {
    state.roadmaps.unshift(normalizeRoadmap(cloneDeep(FEATURED_CURRICULUM), "curated"));
    persistLocalRoadmaps();
  }
  state.searchQuery = "";
  state.activeFilter = "all";
  el("topicSearchInput").value = "";
  updateFilterPillsUI();
  setActiveTab("flowchart", false);
  setView("workspace", roadmapId);
}

function setActiveTab(tabName, reRender = true) {
  state.activeTab = tabName;
  const map = {
    flowchart: ["tabBtnFlowchart", "tabPanelFlowchart"],
    tracks: ["tabBtnTracks", "tabPanelTracks"],
    study: ["tabBtnStudy", "tabPanelStudy"]
  };
  for (const [key, [btnId, panelId]] of Object.entries(map)) {
    const active = key === tabName;
    el(btnId).setAttribute("aria-selected", String(active));
    el(panelId).classList.toggle("hidden", !active);
  }
  if (reRender) {
    if (tabName === "flowchart") renderFlowchart();
    else if (tabName === "tracks") renderCareerTracks();
    else if (tabName === "study") renderStudyPlanAndCheatSheet();
  }
}