// =========================================================================
// MUTATIONS: STATUS, NOTES, CHECKLIST, CRUD
// =========================================================================
function setNodeStatus(roadmapId, nodeId, newStatus) {
  if (!STATUS_VALUES.includes(newStatus)) return;
  const prog = getRoadmapProgress(roadmapId);
  prog.statuses[nodeId] = newStatus;
  prog.updatedAt = new Date().toISOString();
  persistLocalProgress();
  scheduleCloudSyncProgress(roadmapId);

  if (state.view === "workspace" && getActiveRoadmap()?.id === roadmapId) {
    renderWorkspaceHeader();
    if (state.activeTab === "flowchart") renderFlowchart();
  } else if (state.view === "home") {
    renderHome();
  }
  if (state.studyDrawerNode?.nodeId === nodeId) {
    renderStudyDrawer();
  }
  if (state.libraryOpen) renderLibraryDrawer();
}

let notesSaveTimer = null;
function scheduleNotesSave(immediate = false) {
  if (!state.studyDrawerNode) return;
  const rm = getActiveRoadmap();
  if (!rm) return;
  const nodeId = state.studyDrawerNode.nodeId;
  const text = el("sdNotesInput").value;
  el("sdNotesStatus").textContent = "Saving...";

  const commit = () => {
    const prog = getRoadmapProgress(rm.id);
    prog.notes[nodeId] = text;
    prog.updatedAt = new Date().toISOString();
    persistLocalProgress();
    scheduleCloudSyncProgress(rm.id);
    el("sdNotesStatus").textContent = state.user ? "Synced to cloud" : "Saved locally";
    if (state.view === "workspace" && state.activeTab === "flowchart") renderFlowchart();
  };

  window.clearTimeout(notesSaveTimer);
  if (immediate) commit();
  else notesSaveTimer = window.setTimeout(commit, 350);
}

function flushNotesSave() {
  if (notesSaveTimer) {
    window.clearTimeout(notesSaveTimer);
    notesSaveTimer = null;
    scheduleNotesSave(true);
  }
}

async function handleRoadmapAction(action, rmId) {
  const idx = state.roadmaps.findIndex((r) => r.id === rmId);
  if (idx === -1) return;
  const rm = state.roadmaps[idx];

  if (action === "open") {
    openRoadmapInWorkspace(rm.id);
    return;
  }

  if (action === "duplicate") {
    const copy = cloneDeep(rm);
    copy.id = slugId("rm");
    copy.title = `${rm.title} (Copy)`;
    copy.badge = "Duplicated";
    copy.source = rm.source === "curated" ? "imported" : rm.source;
    copy.createdAt = new Date().toISOString();
    copy.updatedAt = copy.createdAt;
    state.roadmaps.unshift(copy);
    persistLocalRoadmaps();
    syncRoadmapToCloud(copy);
    showToast(`Duplicated "${rm.title}"`, "success");
    if (state.view === "home") renderHome();
    if (state.libraryOpen) renderLibraryDrawer();
    el("libraryCountBadge").textContent = String(state.roadmaps.length);
    return;
  }

  if (action === "export") {
    const payload = JSON.stringify(rm, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${rm.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "roadmap"}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Exported roadmap JSON!", "success");
    return;
  }

  if (action === "delete") {
    const confirmed = await showConfirmDialog({
      title: "Delete Roadmap",
      message: `Are you sure you want to delete "${rm.title}" and its progress notes?`,
      confirmLabel: "Delete",
      danger: true
    });
    if (!confirmed) return;

    state.roadmaps.splice(idx, 1);
    delete state.progressByRoadmap[rmId];
    persistLocalRoadmaps();
    persistLocalProgress();
    deleteRoadmapFromCloud(rmId);

    showToast(`Deleted "${rm.title}"`, "default");
    if (state.settings.activeRoadmapId === rmId) {
      state.settings.activeRoadmapId = state.roadmaps[0]?.id || "";
      persistLocalSettings();
    }
    if (state.view === "workspace" && !getActiveRoadmap()) {
      setView("home");
    } else {
      if (state.view === "home") renderHome();
      else renderWorkspace();
      if (state.libraryOpen) renderLibraryDrawer();
    }
    el("libraryCountBadge").textContent = String(state.roadmaps.length);
  }
}

// =========================================================================
// GEMINI AI ROADMAP GENERATOR (Interactions API + Retry + 3-Step Overlay)
// =========================================================================
const ROADMAP_JSON_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string", description: "Clear roadmap title" },
    subtitle: { type: "string", description: "1-2 sentence curriculum summary citing authoritative textbooks/frameworks" },
    tags: { type: "array", items: { type: "string" } },
    phases: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          number: { type: "integer" },
          title: { type: "string" },
          description: { type: "string" },
          priority: { type: "string", enum: ["core", "recommended", "specialization"] },
          parallelGroup: { type: ["integer", "null"], description: "Use matching integer e.g. 1 or 2 for two consecutive phases meant to be studied in parallel, otherwise null" },
          nodes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                title: { type: "string" },
                priority: { type: "string", enum: ["core", "recommended", "specialization"] },
                overview: { type: "string" },
                keyPoints: { type: "array", items: { type: "string" } },
                formulas: { type: "array", items: { type: "string" } },
                resources: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      label: { type: "string" },
                      url: { type: "string" }
                    },
                    required: ["label", "url"]
                  }
                }
              },
              required: ["id", "title", "priority", "overview", "keyPoints", "formulas", "resources"]
            }
          }
        },
        required: ["id", "number", "title", "description", "priority", "parallelGroup", "nodes"]
      }
    },
    careerTracks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          badge: { type: "string" },
          description: { type: "string" },
          focusAreas: { type: "string" },
          tools: { type: "string" },
          roles: { type: "string" },
          phaseIds: { type: "array", items: { type: "string" } }
        },
        required: ["id", "title", "badge", "description", "focusAreas", "tools", "roles", "phaseIds"]
      }
    },
    studyStages: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          timeframe: { type: "string" },
          description: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                text: { type: "string" }
              },
              required: ["id", "text"]
            }
          }
        },
        required: ["id", "title", "timeframe", "description", "items"]
      }
    },
    cheatSheet: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          category: { type: "string" },
          title: { type: "string" },
          formula: { type: "string" },
          notes: { type: "string" },
          phaseId: { type: "string" }
        },
        required: ["id", "category", "title", "formula", "notes", "phaseId"]
      }
    }
  },
  required: ["title", "subtitle", "tags", "phases", "careerTracks", "studyStages", "cheatSheet"]
};

function extractTextFromGeminiResponse(data) {
  // 1. Interactions API response (`steps` array)
  if (Array.isArray(data?.steps)) {
    const chunks = [];
    for (const step of data.steps) {
      if (step?.type === "model_output" && Array.isArray(step.content)) {
        for (const part of step.content) {
          if (part?.type === "text" && typeof part.text === "string") {
            chunks.push(part.text);
          }
        }
      }
    }
    if (chunks.length) return chunks.join("");
  }
  // 2. Legacy generateContent response (`candidates`)
  if (Array.isArray(data?.candidates)) {
    const parts = data.candidates[0]?.content?.parts || [];
    const text = parts.map((p) => p?.text || "").join("");
    if (text) return text;
  }
  if (typeof data?.output_text === "string") return data.output_text;
  return "";
}

function parseJsonSafely(text) {
  const trimmed = String(text || "").trim();
  const unfenced = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(unfenced);
}

function setLoadingStepUI(activeStep, retryNote = "") {
  for (let i = 1; i <= 3; i++) {
    const node = el(`aiStep${i}`);
    node.classList.toggle("done", i < activeStep);
    node.classList.toggle("active", i === activeStep);
  }
  el("aiRetryNote").textContent = retryNote;
}

async function fetchWithBackoff(url, options, signal, onRetry) {
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, { ...options, signal });
      if (res.ok) return res;

      const errBody = await res.json().catch(() => ({}));
      const msg = errBody?.error?.message || errBody?.error || `HTTP ${res.status}`;
      const retryable = res.status === 429 || res.status >= 500;
      if (!retryable || attempt === maxAttempts) {
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      const delayMs = 1200 * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 400);
      onRetry(attempt, maxAttempts, delayMs, msg);
      await new Promise((r) => setTimeout(r, delayMs));
    } catch (err) {
      if (err.name === "AbortError") throw err;
      if (attempt === maxAttempts || (err.status && err.status < 500 && err.status !== 429)) {
        throw err;
      }
      const delayMs = 1200 * Math.pow(2, attempt - 1) + Math.floor(Math.random() * 400);
      onRetry(attempt, maxAttempts, delayMs, err.message);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

async function generateRoadmapWithAI(topic, depth, goal) {
  const apiKey = (state.settings.apiKey || "").trim();
  const endpoint = (state.settings.customEndpoint || "").trim();
  const model = state.settings.model || "gemini-4-hydrogen";
  const thinkingLevel = state.settings.thinkingLevel || "high";

  // Decide direct Google Gemini API vs proxy endpoint (/api/generate)
  const useDirect = Boolean(apiKey) && (window.location.protocol === "file:" || !endpoint || endpoint === "/api/generate");

  if (!useDirect && !endpoint) {
    showToast("Add a Gemini API Key in Settings ⚙️ to generate locally.", "warning", 5000);
    openSettingsModal();
    return;
  }

  const phaseCount = depth.startsWith("6") ? 6 : 10;
  const systemInstruction =
    "You are an expert curriculum architect designing roadmap.sh-style interactive learning roadmaps. Return strictly valid JSON matching the provided schema. Include accurate formulas/code snippets, canonical external https:// official documentation or university course URLs (no fabricated tracking parameters), 2 parallel phase groups (e.g., phases 3 & 4 share parallelGroup=1) where appropriate, 3-5 career tracks referencing real phase IDs, exactly 3 studyStages, and 6-10 cheatSheet entries.";

  const userInput = `Design a ${depth} (${phaseCount} sequential/parallel phases, 3-5 concise sub-topics per phase) interactive learning roadmap for "${topic}".${goal ? ` Target goal/level: "${goal}".` : ""} Make sure phaseIds in careerTracks and phaseId in cheatSheet exactly match the generated phase ids (e.g. p1..p${phaseCount}).`;

  const payload = {
    model,
    input: userInput,
    system_instruction: systemInstruction,
    store: false,
    generation_config: /^gemini-(?:4|3\.[6-9])-/i.test(model)
      ? { thinking_level: thinkingLevel }
      : { temperature: 0.4 },
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: ROADMAP_JSON_SCHEMA
    }
  };

  const targetUrl = useDirect
    ? "https://generativelanguage.googleapis.com/v1/interactions"
    : endpoint;
  const headers = { "Content-Type": "application/json" };
  if (useDirect) headers["x-goog-api-key"] = apiKey;

  state.aiAbortController = new AbortController();
  const overlay = el("aiLoadingOverlay");
  overlay.classList.remove("hidden");
  el("aiOverlayTitle").textContent = `Designing "${topic}"`;
  el("aiOverlaySub").textContent = `${depth} · Model: ${model}`;
  setLoadingStepUI(1, "");

  const stepTimer1 = window.setTimeout(() => setLoadingStepUI(2), 2600);
  const stepTimer2 = window.setTimeout(() => setLoadingStepUI(3), 5800);

  try {
    const res = await fetchWithBackoff(
      targetUrl,
      { method: "POST", headers, body: JSON.stringify(payload) },
      state.aiAbortController.signal,
      (attempt, max, delay) => {
        el("aiRetryNote").textContent = `Retrying (${attempt}/${max}) in ${(delay / 1000).toFixed(1)}s...`;
      }
    );

    const data = await res.json();
    const rawText = extractTextFromGeminiResponse(data);
    if (!rawText) {
      throw new Error("Gemini returned an empty response payload.");
    }

    const parsed = parseJsonSafely(rawText);
    const normalized = normalizeRoadmap({ ...parsed, id: slugId("ai"), badge: "AI Generated" }, "ai");
    state.roadmaps.unshift(normalized);
    persistLocalRoadmaps();
    syncRoadmapToCloud(normalized);

    showToast(`Generated "${normalized.title}"!`, "success");
    openRoadmapInWorkspace(normalized.id);
  } catch (err) {
    if (err.name === "AbortError") {
      showToast("AI roadmap generation cancelled.", "default");
    } else {
      const hint =
        !useDirect && (err.status === 404 || err.status === 405 || /fetch/i.test(err.message))
          ? " (/api/generate requires Vercel or a custom API key in Settings ⚙️)"
          : "";
      showToast(`Generation failed: ${err.message}${hint}`, "error", 6000);
    }
  } finally {
    window.clearTimeout(stepTimer1);
    window.clearTimeout(stepTimer2);
    overlay.classList.add("hidden");
    state.aiAbortController = null;
  }
}

// =========================================================================
// FIREBASE AUTHENTICATION & CLOUD FIRESTORE SYNC (Section 6 + Upgrades #2/#4)
// =========================================================================
function isFirebaseConfigured() {
  return (
    Boolean(FIREBASE_CONFIG?.apiKey) &&
    Boolean(FIREBASE_CONFIG?.projectId) &&
    !String(FIREBASE_CONFIG.apiKey).startsWith("YOUR_") &&
    !String(FIREBASE_CONFIG.projectId).startsWith("YOUR_")
  );
}

function updateAuthUI() {
  const signedIn = Boolean(state.user);
  el("authSyncDot").classList.toggle("local", !signedIn);
  el("authBtnLabel").textContent = signedIn
    ? state.user.displayName || state.user.email?.split("@")[0] || "Synced"
    : "Sign In / Sync";

  el("authUnconfiguredNotice").classList.toggle("hidden", state.firebase.configured);
  el("authSignedOutPanel").classList.toggle("hidden", signedIn);
  el("authSignedInPanel").classList.toggle("hidden", !signedIn);
  el("privacyDeleteAccountBtn").classList.toggle("hidden", !signedIn);

  if (signedIn) {
    el("authUserDisplay").textContent = state.user.displayName
      ? `${state.user.displayName} (${state.user.email})`
      : state.user.email || state.user.uid;
  }
  if (state.view === "home") updateGreeting();
}

async function initFirebase() {
  state.firebase.configured = isFirebaseConfigured();
  updateAuthUI();
  if (!state.firebase.configured) return;

  try {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`)
    ]);

    const app = appMod.initializeApp(FIREBASE_CONFIG);
    const auth = authMod.getAuth(app);
    const db = fsMod.getFirestore(app);
    state.firebase.auth = auth;
    state.firebase.db = db;
    state.firebase.sdk = { ...authMod, ...fsMod };
    state.firebase.ready = true;

    authMod.onAuthStateChanged(auth, async (user) => {
      state.user = user || null;
      updateAuthUI();
      if (user) {
        await syncAllFromAndToCloud();
      }
    });
  } catch (err) {
    console.error("Firebase init failed:", err?.message || err);
    showToast("Cloud Sync unavailable offline — using local storage.", "warning");
  }
}

async function syncAllFromAndToCloud() {
  if (!state.firebase.ready || !state.user) return;
  const { db, sdk } = state.firebase;
  const uid = state.user.uid;

  try {
    const rmSnap = await sdk.getDocs(sdk.collection(db, "users", uid, "roadmaps"));
    const progSnap = await sdk.getDocs(sdk.collection(db, "users", uid, "progress"));

    const cloudMap = new Map();
    rmSnap.forEach((docSnap) => {
      try {
        cloudMap.set(docSnap.id, normalizeRoadmap(docSnap.data(), docSnap.data()?.source));
      } catch { /* skip malformed doc */ }
    });

    // Merge local roadmaps with cloud roadmaps using updatedAt
    const merged = new Map(cloudMap);
    for (const localRm of state.roadmaps) {
      const cloudRm = merged.get(localRm.id);
      if (!cloudRm || new Date(localRm.updatedAt) > new Date(cloudRm.updatedAt)) {
        merged.set(localRm.id, localRm);
        await sdk.setDoc(sdk.doc(db, "users", uid, "roadmaps", localRm.id), localRm, { merge: true });
      }
    }
    state.roadmaps = Array.from(merged.values());
    persistLocalRoadmaps();

    // Merge progress
    progSnap.forEach((docSnap) => {
      const cloudProg = docSnap.data();
      const localProg = state.progressByRoadmap[docSnap.id];
      if (!localProg || new Date(cloudProg?.updatedAt || 0) > new Date(localProg.updatedAt || 0)) {
        state.progressByRoadmap[docSnap.id] = {
          statuses: cloudProg?.statuses || {},
          notes: cloudProg?.notes || {},
          checklist: cloudProg?.checklist || {},
          updatedAt: cloudProg?.updatedAt || new Date().toISOString()
        };
      }
    });
    for (const [rmId, prog] of Object.entries(state.progressByRoadmap)) {
      await sdk.setDoc(sdk.doc(db, "users", uid, "progress", rmId), prog, { merge: true });
    }
    persistLocalProgress();

    if (state.view === "home") renderHome();
    else renderWorkspace();
    if (state.libraryOpen) renderLibraryDrawer();
    showToast("Cloud Sync complete!", "success", 2400);
  } catch (err) {
    showToast(`Cloud Sync error: ${err.message}`, "error");
  }
}

async function syncRoadmapToCloud(rm) {
  if (!state.firebase.ready || !state.user) return;
  const { db, sdk } = state.firebase;
  try {
    await sdk.setDoc(sdk.doc(db, "users", state.user.uid, "roadmaps", rm.id), rm, { merge: true });
  } catch (err) {
    console.error("Cloud roadmap write failed:", err?.message);
  }
}

async function deleteRoadmapFromCloud(rmId) {
  if (!state.firebase.ready || !state.user) return;
  const { db, sdk } = state.firebase;
  const uid = state.user.uid;
  try {
    await Promise.all([
      sdk.deleteDoc(sdk.doc(db, "users", uid, "roadmaps", rmId)),
      sdk.deleteDoc(sdk.doc(db, "users", uid, "progress", rmId))
    ]);
  } catch (err) {
    console.error("Cloud roadmap delete failed:", err?.message);
  }
}

const progressSyncTimers = new Map();
function scheduleCloudSyncProgress(rmId) {
  if (!state.firebase.ready || !state.user) return;
  window.clearTimeout(progressSyncTimers.get(rmId));
  const timer = window.setTimeout(async () => {
    const { db, sdk } = state.firebase;
    try {
      const prog = getRoadmapProgress(rmId);
      await sdk.setDoc(sdk.doc(db, "users", state.user.uid, "progress", rmId), prog, { merge: true });
    } catch (err) {
      console.error("Cloud progress sync failed:", err?.message);
    }
  }, 600);
  progressSyncTimers.set(rmId, timer);
}

async function handleDeleteAccountAndData() {
  if (!state.firebase.ready || !state.user) return;
  if (el("deleteConfirmWord").value.trim().toUpperCase() !== "DELETE") {
    showToast('Please type "DELETE" to confirm.', "warning");
    return;
  }

  const btn = el("confirmDeleteAccountBtn");
  btn.disabled = true;
  btn.textContent = "Deleting...";

  try {
    const { db, sdk } = state.firebase;
    const user = state.user;
    const uid = user.uid;

    // 1. Delete all user Firestore subcollections
    for (const colName of ["roadmaps", "progress", "meta"]) {
      const snap = await sdk.getDocs(sdk.collection(db, "users", uid, colName));
      await Promise.all(snap.docs.map((d) => sdk.deleteDoc(d.ref)));
    }

    // 2. Delete Firebase Auth account
    await sdk.deleteUser(user);

    // 3. Optionally clear local storage
    if (el("deleteLocalCopyCheckbox").checked) {
      localStorage.removeItem(STORAGE_KEYS.roadmaps);
      localStorage.removeItem(STORAGE_KEYS.progress);
      state.roadmaps = [normalizeRoadmap(cloneDeep(FEATURED_CURRICULUM), "curated")];
      state.progressByRoadmap = {};
      state.settings.activeRoadmapId = state.roadmaps[0].id;
      persistLocalRoadmaps();
      persistLocalProgress();
      persistLocalSettings();
    }

    el("deleteAccountDialog").close();
    if (el("authDialog").open) el("authDialog").close();
    if (el("privacyDialog").open) el("privacyDialog").close();
    showToast("Your account and cloud data have been permanently deleted.", "success", 5000);
    setView("home");
  } catch (err) {
    if (err?.code === "auth/requires-recent-login") {
      showToast("For security, please sign out and sign back in right before deleting your account.", "warning", 6000);
    } else {
      showToast(`Account deletion failed: ${err.message}`, "error", 5000);
    }
  } finally {
    btn.disabled = false;
    btn.textContent = "Permanently Delete";
  }
}

// =========================================================================
// SETTINGS & IMPORT MODALS
// =========================================================================
function openSettingsModal() {
  el("settingEndpoint").value = state.settings.customEndpoint ?? getDefaultEndpoint();
  el("settingApiKey").value = state.settings.apiKey || "";
  el("settingModel").value = state.settings.model || "gemini-4-hydrogen";
  el("settingThinking").value = state.settings.thinkingLevel || "high";
  el("settingsDialog").showModal();
}

function openImportModal() {
  el("importFileInput").value = "";
  el("importJsonTextarea").value = "";
  el("importDialog").showModal();
}

// =========================================================================
// EVENT BINDINGS
// =========================================================================
function bindEvents() {
  wireDialogBackdropDismiss();

  // Top Navigation
  el("brandHomeBtn").addEventListener("click", () => setView("home"));
  el("navBackHomeBtn").addEventListener("click", () => setView("home"));
  el("openLibraryBtn").addEventListener("click", openLibraryDrawer);
  el("homeOpenLibraryBtn").addEventListener("click", openLibraryDrawer);
  el("closeLibraryBtn").addEventListener("click", () => closeLibraryDrawer(true));
  el("closeStudyBtn").addEventListener("click", () => closeStudyDrawer(true));
  el("drawerBackdrop").addEventListener("click", () => {
    closeLibraryDrawer(false);
    closeStudyDrawer(false);
    syncBackdrop();
  });

  el("themeToggleBtn").addEventListener("click", () => {
    applyTheme(state.settings.theme === "dark" ? "light" : "dark");
    persistLocalSettings();
  });

  el("openSettingsBtn").addEventListener("click", openSettingsModal);
  el("footerSettingsBtn").addEventListener("click", openSettingsModal);
  el("footerPrivacyBtn").addEventListener("click", () => el("privacyDialog").showModal());
  el("openAuthBtn").addEventListener("click", () => el("authDialog").showModal());

  // Hero AI Builder
  for (const chip of document.querySelectorAll(".topic-chip")) {
    chip.addEventListener("click", () => {
      el("aiTopicInput").value = chip.dataset.topic || "";
      el("aiTopicInput").focus();
    });
  }

  el("heroBuilderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const topic = el("aiTopicInput").value.trim();
    if (!topic) {
      showToast("Please enter a learning topic.", "warning");
      return;
    }
    const depth = el("aiDepthSelect").value;
    const goal = el("aiGoalInput").value.trim();
    generateRoadmapWithAI(topic, depth, goal);
  });

  el("aiCancelBtn").addEventListener("click", () => {
    if (state.aiAbortController) state.aiAbortController.abort();
  });

  // Home & Library Actions (delegated)
  const handleDelegatedCardClick = (e) => {
    const btn = e.target.closest("[data-rm-action]");
    if (!btn) return;
    handleRoadmapAction(btn.dataset.rmAction, btn.dataset.rmId);
  };
  el("savedRoadmapsGrid").addEventListener("click", handleDelegatedCardClick);
  el("libraryListBody").addEventListener("click", handleDelegatedCardClick);

  el("exploreFeaturedBtn").addEventListener("click", () => {
    openRoadmapInWorkspace(FEATURED_CURRICULUM.id);
  });

  el("homeImportJsonBtn").addEventListener("click", openImportModal);
  el("libImportBtn").addEventListener("click", () => {
    closeLibraryDrawer(true);
    openImportModal();
  });
  el("libNewAiBtn").addEventListener("click", () => {
    setView("home");
    el("aiTopicInput").focus();
  });

  // Workspace Header Actions & Tabs
  el("wsExportBtn").addEventListener("click", () => {
    const rm = getActiveRoadmap();
    if (rm) handleRoadmapAction("export", rm.id);
  });
  el("wsDuplicateBtn").addEventListener("click", () => {
    const rm = getActiveRoadmap();
    if (rm) handleRoadmapAction("duplicate", rm.id);
  });

  for (const tabBtn of document.querySelectorAll(".workspace-tabs .tab-btn")) {
    tabBtn.addEventListener("click", () => setActiveTab(tabBtn.dataset.tab));
  }

  // Search & Filter
  el("topicSearchInput").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderFlowchart();
  });

  el("filterPillsContainer").addEventListener("click", (e) => {
    const pill = e.target.closest(".filter-pill");
    if (!pill) return;
    state.activeFilter = pill.dataset.filter;
    updateFilterPillsUI();
    renderFlowchart();
  });

  el("clearTrackHighlightBtn").addEventListener("click", () => {
    state.highlightedTrackId = null;
    renderFlowchart();
  });

  // Flowchart Topic Pills: Left Click -> Study Drawer, Right Click -> Quick Toggle Done
  el("flowchartContainer").addEventListener("click", (e) => {
    const pill = e.target.closest(".topic-pill");
    if (!pill) return;
    openStudyDrawer(pill.dataset.phaseId, pill.dataset.nodeId);
  });

  el("flowchartContainer").addEventListener("contextmenu", (e) => {
    const pill = e.target.closest(".topic-pill");
    if (!pill) return;
    e.preventDefault();
    const rm = getActiveRoadmap();
    if (!rm) return;
    const prog = getRoadmapProgress(rm.id);
    const cur = prog.statuses[pill.dataset.nodeId] || "not_started";
    const next = cur === "done" ? "not_started" : "done";
    setNodeStatus(rm.id, pill.dataset.nodeId, next);
    showToast(
      next === "done" ? "Marked topic Done ✓" : "Reset topic to Not Started",
      next === "done" ? "success" : "default",
      1800
    );
  });

  // Study Drawer Controls
  el("sdStatusGroup").addEventListener("click", (e) => {
    const btn = e.target.closest(".status-seg-btn");
    if (!btn || !state.studyDrawerNode) return;
    const rm = getActiveRoadmap();
    if (!rm) return;
    setNodeStatus(rm.id, state.studyDrawerNode.nodeId, btn.dataset.status);
  });

  el("sdNotesInput").addEventListener("input", () => scheduleNotesSave(false));
  el("sdNotesInput").addEventListener("blur", flushNotesSave);

  const handleDrawerNav = (btn) => {
    const pId = btn.dataset.targetPhase;
    const nId = btn.dataset.targetNode;
    if (pId && nId) {
      flushNotesSave();
      openStudyDrawer(pId, nId);
    }
  };
  el("sdPrevBtn").addEventListener("click", (e) => handleDrawerNav(e.currentTarget));
  el("sdNextBtn").addEventListener("click", (e) => handleDrawerNav(e.currentTarget));

  // Career Tracks Highlight -> Switch to Flowchart and scroll
  const handleHighlightClick = (e) => {
    const btn = e.target.closest("[data-highlight-track]");
    if (!btn) return;
    const rm = getActiveRoadmap();
    const track = rm?.careerTracks?.find((t) => t.id === btn.dataset.highlightTrack);
    if (!track) return;
    state.highlightedTrackId = track.id;
    setActiveTab("flowchart");
    const firstPhaseId = track.phaseIds?.[0];
    if (firstPhaseId) {
      const targetCard = el(`phase-card-${firstPhaseId}`);
      targetCard?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };
  el("tracksGrid").addEventListener("click", handleHighlightClick);
  el("tracksTableBody").addEventListener("click", handleHighlightClick);

  // Study Plan Checklist & Cheat Sheet Phase Jump
  el("studyStagesGrid").addEventListener("change", (e) => {
    const cb = e.target.closest("[data-checklist-id]");
    if (!cb) return;
    const rm = getActiveRoadmap();
    if (!rm) return;
    const prog = getRoadmapProgress(rm.id);
    prog.checklist[cb.dataset.checklistId] = cb.checked;
    prog.updatedAt = new Date().toISOString();
    persistLocalProgress();
    scheduleCloudSyncProgress(rm.id);
    renderStudyPlanAndCheatSheet();
  });

  el("cheatSheetGrid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-jump-phase]");
    if (!btn) return;
    const phaseId = btn.dataset.jumpPhase;
    setActiveTab("flowchart");
    el(`phase-card-${phaseId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  // Settings Modal
  el("saveSettingsBtn").addEventListener("click", () => {
    const rawEndpoint = el("settingEndpoint").value.trim();
    state.settings.customEndpoint = rawEndpoint || getDefaultEndpoint();
    state.settings.apiKey = el("settingApiKey").value.trim();
    state.settings.model = el("settingModel").value;
    state.settings.thinkingLevel = el("settingThinking").value;
    persistLocalSettings();
    el("settingsDialog").close();
    showToast("Settings saved.", "success");
  });

  el("resetActiveProgressBtn").addEventListener("click", async () => {
    const rm = getActiveRoadmap();
    if (!rm) return;
    const ok = await showConfirmDialog({
      title: "Reset Active Progress",
      message: `Reset all topic statuses, study checklist items, and personal notes for "${rm.title}"?`,
      confirmLabel: "Reset Progress",
      danger: true
    });
    if (!ok) return;
    state.progressByRoadmap[rm.id] = {
      statuses: {},
      notes: {},
      checklist: {},
      updatedAt: new Date().toISOString()
    };
    persistLocalProgress();
    scheduleCloudSyncProgress(rm.id);
    if (state.view === "home") renderHome();
    else renderWorkspace();
    if (state.studyDrawerNode) renderStudyDrawer();
    el("settingsDialog").close();
    showToast("Active roadmap progress reset.", "default");
  });

  // Import JSON Modal
  el("importFileInput").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      el("importJsonTextarea").value = await file.text();
    } catch {
      showToast("Could not read selected file.", "error");
    }
  });

  el("loadSupplyChainTemplateBtn").addEventListener("click", () => {
    const copy = normalizeRoadmap(cloneDeep(SUPPLY_CHAIN_TEMPLATE), "imported");
    copy.id = slugId("sc");
    state.roadmaps.unshift(copy);
    persistLocalRoadmaps();
    syncRoadmapToCloud(copy);
    el("importDialog").close();
    showToast("Loaded Supply Chain & Logistics template!", "success");
    openRoadmapInWorkspace(copy.id);
  });

  el("confirmImportJsonBtn").addEventListener("click", () => {
    const raw = el("importJsonTextarea").value.trim();
    if (!raw) {
      showToast("Paste JSON or choose a .json file first.", "warning");
      return;
    }
    try {
      const parsed = parseJsonSafely(raw);
      const normalized = normalizeRoadmap({ ...parsed, id: slugId("imp") }, "imported");
      state.roadmaps.unshift(normalized);
      persistLocalRoadmaps();
      syncRoadmapToCloud(normalized);
      el("importDialog").close();
      showToast(`Imported "${normalized.title}"!`, "success");
      openRoadmapInWorkspace(normalized.id);
    } catch (err) {
      showToast(`Import failed: ${err.message}`, "error", 5000);
    }
  });

  // Firebase Auth & Privacy Controls
  el("googleSignInBtn").addEventListener("click", async () => {
    if (!state.firebase.ready) {
      showToast("Configure FIREBASE_CONFIG in index.html to enable Google Sign-In.", "warning");
      return;
    }
    try {
      const { auth, sdk } = state.firebase;
      const provider = new sdk.GoogleAuthProvider();
      await sdk.signInWithPopup(auth, provider);
      el("authDialog").close();
      showToast("Signed in with Google!", "success");
    } catch (err) {
      showToast(`Google Sign-In failed: ${err.message}`, "error");
    }
  });

  el("emailAuthForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!state.firebase.ready) {
      showToast("Configure FIREBASE_CONFIG in index.html to enable Sign-In.", "warning");
      return;
    }
    try {
      const { auth, sdk } = state.firebase;
      await sdk.signInWithEmailAndPassword(
        auth,
        el("authEmailInput").value.trim(),
        el("authPasswordInput").value
      );
      el("authDialog").close();
      showToast("Signed in!", "success");
    } catch (err) {
      showToast(`Sign-In failed: ${err.message}`, "error");
    }
  });

  el("emailSignUpBtn").addEventListener("click", async () => {
    if (!state.firebase.ready) {
      showToast("Configure FIREBASE_CONFIG in index.html to enable Sign-Up.", "warning");
      return;
    }
    const email = el("authEmailInput").value.trim();
    const password = el("authPasswordInput").value;
    if (!email || password.length < 6) {
      showToast("Enter a valid email and at least 6 characters for password.", "warning");
      return;
    }
    try {
      const { auth, sdk } = state.firebase;
      await sdk.createUserWithEmailAndPassword(auth, email, password);
      el("authDialog").close();
      showToast("Account created & Cloud Sync enabled!", "success");
    } catch (err) {
      showToast(`Sign-Up failed: ${err.message}`, "error");
    }
  });

  el("forceCloudSyncBtn").addEventListener("click", syncAllFromAndToCloud);
  el("signOutBtn").addEventListener("click", async () => {
    if (!state.firebase.ready) return;
    await state.firebase.sdk.signOut(state.firebase.auth);
    showToast("Signed out — local mode active.", "default");
  });

  const openDeleteAccModal = () => {
    el("deleteConfirmWord").value = "";
    el("deleteAccountDialog").showModal();
  };
  el("openDeleteAccountBtn").addEventListener("click", openDeleteAccModal);
  el("privacyDeleteAccountBtn").addEventListener("click", openDeleteAccModal);
  el("confirmDeleteAccountBtn").addEventListener("click", handleDeleteAccountAndData);

  el("clearAllLocalDataBtn").addEventListener("click", async () => {
    const ok = await showConfirmDialog({
      title: "Clear Local Browser Data",
      message: "Remove all locally stored roadmaps, progress, notes, and API settings from this browser?",
      confirmLabel: "Clear Local Data",
      danger: true
    });
    if (!ok) return;
    localStorage.removeItem(STORAGE_KEYS.roadmaps);
    localStorage.removeItem(STORAGE_KEYS.progress);
    localStorage.removeItem(STORAGE_KEYS.settings);
    state.roadmaps = [normalizeRoadmap(cloneDeep(FEATURED_CURRICULUM), "curated")];
    state.progressByRoadmap = {};
    state.settings = {
      customEndpoint: getDefaultEndpoint(),
      apiKey: "",
      model: "gemini-4-hydrogen",
      thinkingLevel: "high",
      theme: "light",
      activeRoadmapId: state.roadmaps[0].id
    };
    applyTheme("light");
    persistLocalRoadmaps();
    el("privacyDialog").close();
    setView("home");
    showToast("Local browser data cleared.", "default");
  });

  // Global Keyboard Shortcuts: "/" to focus search, "Esc" to close drawers
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.studyDrawerNode) closeStudyDrawer(true);
      else if (state.libraryOpen) closeLibraryDrawer(true);
      return;
    }

    if (
      e.key === "/" &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      state.view === "workspace" &&
      state.activeTab === "flowchart"
    ) {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return;
      if (document.querySelector("dialog[open]")) return;
      e.preventDefault();
      el("topicSearchInput").focus();
    }
  });
}

// =========================================================================
// BOOTSTRAP
// =========================================================================
loadLocalState();
bindEvents();
renderHome();
initFirebase();