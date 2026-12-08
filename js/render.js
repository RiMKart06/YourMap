// =========================================================================
// RENDERERS
// =========================================================================
function renderHome() {
  updateGreeting();
  el("libraryCountBadge").textContent = String(state.roadmaps.length);

  const grid = el("savedRoadmapsGrid");
  if (state.roadmaps.length === 0) {
    grid.innerHTML = `<div class="notice-box" style="grid-column:1/-1;">No saved roadmaps yet. Generate one above, import JSON, or explore the Featured Curriculum below!</div>`;
  } else {
    grid.innerHTML = state.roadmaps
      .map((rm) => {
        const stats = computeStats(rm);
        const isActive = rm.id === state.settings.activeRoadmapId;
        const sourceBadge =
          rm.source === "ai"
            ? `<span class="mini-badge ai">✨ AI Generated</span>`
            : rm.source === "curated"
              ? `<span class="mini-badge curated">⭐ Featured</span>`
              : `<span class="mini-badge">📥 Imported</span>`;
        return `
          <article class="roadmap-card ${isActive ? "active-card" : ""}" data-rm-id="${escapeHTML(rm.id)}">
            <div>
              <div class="card-badges">
                ${sourceBadge}
                <span class="mini-badge">${rm.phases.length} Phases</span>
                <span class="mini-badge">${stats.total} Topics</span>
              </div>
              <h3>${escapeHTML(rm.title)}</h3>
              <p>${escapeHTML(rm.subtitle || "Interactive learning roadmap")}</p>
            </div>
            <div>
              <div class="card-meta-row">
                <span>${stats.done} / ${stats.total} Done</span>
                <span>${stats.pct}%</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${stats.pct}%"></div>
              </div>
              <div class="card-actions" style="margin-top:12px;">
                <button type="button" class="btn btn-sm btn-primary" data-rm-action="open" data-rm-id="${escapeHTML(rm.id)}">Open →</button>
                <button type="button" class="btn btn-sm" data-rm-action="duplicate" data-rm-id="${escapeHTML(rm.id)}">Duplicate</button>
                <button type="button" class="btn btn-sm" data-rm-action="export" data-rm-id="${escapeHTML(rm.id)}">Export JSON</button>
                <button type="button" class="btn btn-sm btn-danger-outline" data-rm-action="delete" data-rm-id="${escapeHTML(rm.id)}">Delete</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  const som = state.roadmaps.find((r) => r.id === FEATURED_CURRICULUM.id);
  if (som) {
    const s = computeStats(som);
    el("featuredProgressLabel").textContent = `${s.done} / ${s.total} topics completed (${s.pct}%)`;
  } else {
    el("featuredProgressLabel").textContent = "50 sub-topics · 5 specialization tracks";
  }
}

function renderWorkspaceHeader() {
  const rm = getActiveRoadmap();
  if (!rm) return;
  const stats = computeStats(rm);

  const tagsHtml = [
    `<span class="mini-badge ${rm.source === "ai" ? "ai" : rm.source === "curated" ? "curated" : ""}">${escapeHTML(rm.badge || "Roadmap")}</span>`,
    ...rm.tags.slice(0, 5).map((t) => `<span class="mini-badge">${escapeHTML(t)}</span>`)
  ].join("");

  el("wsBadges").innerHTML = tagsHtml;
  el("wsTitle").textContent = rm.title;
  el("wsSubtitle").textContent = rm.subtitle;
  el("wsProgressText").textContent = `${stats.done} / ${stats.total} Done`;
  el("wsProgressPct").textContent = `${stats.pct}%`;
  el("wsProgressBar").style.width = `${stats.pct}%`;
  el("wsStatusCounts").textContent = `${stats.inProgress} In Progress · ${stats.skip} Skipped · ${stats.remaining} Remaining`;
}

function renderWorkspace() {
  renderWorkspaceHeader();
  if (state.activeTab === "flowchart") renderFlowchart();
  else if (state.activeTab === "tracks") renderCareerTracks();
  else if (state.activeTab === "study") renderStudyPlanAndCheatSheet();
  el("libraryCountBadge").textContent = String(state.roadmaps.length);
}

function updateFilterPillsUI() {
  for (const btn of el("filterPillsContainer").querySelectorAll(".filter-pill")) {
    btn.classList.toggle("active", btn.dataset.filter === state.activeFilter);
  }
}

function nodeMatchesFilter(phase, node, status, query, filter) {
  if (filter === "core" && node.priority !== "core") return false;
  if (filter === "recommended" && node.priority !== "recommended") return false;
  if (filter === "specialization" && node.priority !== "specialization") return false;
  if (filter === "in_progress" && status !== "in_progress") return false;
  if (filter === "done" && status !== "done") return false;

  if (query) {
    const hay = [
      phase.title,
      node.title,
      node.overview,
      ...(node.keyPoints || []),
      ...(node.formulas || [])
    ]
      .join(" ")
      .toLowerCase();
    if (!hay.includes(query)) return false;
  }
  return true;
}

function renderPhaseCardHTML(phase, rm, prog, activeTrack, query, filter, matchCounter) {
  const pMeta = PRIORITY_META[phase.priority] || PRIORITY_META.core;
  const isHighlighted = activeTrack ? activeTrack.phaseIds.includes(phase.id) : false;
  const isDimmed = activeTrack ? !isHighlighted : false;

  let phaseDone = 0;
  const pillsHtml = phase.nodes
    .map((node) => {
      const st = prog.statuses[node.id] || "not_started";
      if (st === "done") phaseDone += 1;
      const nMeta = PRIORITY_META[node.priority] || PRIORITY_META.core;
      const hasNote = Boolean((prog.notes[node.id] || "").trim());
      const matches = nodeMatchesFilter(phase, node, st, query, filter);
      if (matches) matchCounter.matched += 1;
      matchCounter.total += 1;

      const statusChip =
        st === "done"
          ? `<span class="pill-status-icon done">✓</span>`
          : st === "in_progress"
            ? `<span class="pill-status-icon in_progress">●</span>`
            : st === "skip"
              ? `<span class="pill-status-icon skip">Skip</span>`
              : "";

      return `
        <button type="button"
          class="topic-pill status-${escapeHTML(st)} ${matches ? "" : "filtered-out"}"
          data-phase-id="${escapeHTML(phase.id)}"
          data-node-id="${escapeHTML(node.id)}"
          title="Click to study · Right-click to toggle Done">
          <span class="pill-priority ${escapeHTML(node.priority)}" aria-hidden="true">${nMeta.symbol}</span>
          <span class="pill-title">${escapeHTML(node.title)}</span>
          ${hasNote ? `<span class="pill-note-dot" title="Has study notes" aria-label="Has study notes">📝</span>` : ""}
          ${statusChip}
        </button>
      `;
    })
    .join("");

  return `
    <article id="phase-card-${escapeHTML(phase.id)}"
      class="phase-card priority-${escapeHTML(phase.priority)} ${isHighlighted ? "track-highlighted" : ""} ${isDimmed ? "track-dimmed" : ""}">
      <div class="phase-card-head">
        <span class="phase-num-badge">Phase ${phase.number} · ${phaseDone}/${phase.nodes.length} Done</span>
        <span class="priority-tag ${escapeHTML(phase.priority)}">${pMeta.label}</span>
      </div>
      <h3>${escapeHTML(phase.title)}</h3>
      ${phase.description ? `<p class="phase-desc">${escapeHTML(phase.description)}</p>` : ""}
      <div class="nodes-grid">${pillsHtml}</div>
    </article>
  `;
}

function renderFlowchart() {
  const rm = getActiveRoadmap();
  if (!rm) return;
  const prog = getRoadmapProgress(rm.id);
  const query = state.searchQuery.trim().toLowerCase();
  const filter = state.activeFilter;
  const activeTrack = state.highlightedTrackId
    ? rm.careerTracks.find((t) => t.id === state.highlightedTrackId) || null
    : null;

  const banner = el("trackHighlightBanner");
  if (activeTrack) {
    banner.classList.remove("hidden");
    el("trackHighlightText").innerHTML = `Highlighting <strong>${escapeHTML(activeTrack.title)}</strong> (${activeTrack.phaseIds.length} emphasized phases)`;
  } else {
    banner.classList.add("hidden");
  }

  // Group consecutive phases sharing a non-null parallelGroup
  const rows = [];
  for (const phase of rm.phases) {
    const last = rows[rows.length - 1];
    if (
      phase.parallelGroup !== null &&
      phase.parallelGroup !== undefined &&
      last &&
      last.parallelGroup === phase.parallelGroup
    ) {
      last.phases.push(phase);
    } else {
      rows.push({ parallelGroup: phase.parallelGroup ?? null, phases: [phase] });
    }
  }

  const matchCounter = { matched: 0, total: 0 };
  const container = el("flowchartContainer");
  container.innerHTML = rows
    .map((row) => {
      const isParallel = row.phases.length > 1;
      const cardsHtml = row.phases
        .map((p) => renderPhaseCardHTML(p, rm, prog, activeTrack, query, filter, matchCounter))
        .join("");
      return `
        <div class="phase-row ${isParallel ? "parallel" : ""}">
          ${isParallel ? `<span class="parallel-label">Parallel Branch</span>` : ""}
          ${cardsHtml}
        </div>
      `;
    })
    .join("");

  const hasFilterActive = Boolean(query) || filter !== "all";
  el("filterMatchCount").textContent = hasFilterActive
    ? `Showing ${matchCounter.matched} of ${matchCounter.total} topics`
    : `${matchCounter.total} topics`;
}

function renderCareerTracks() {
  const rm = getActiveRoadmap();
  if (!rm) return;
  const tracks = rm.careerTracks || [];
  const phaseTitleMap = new Map(rm.phases.map((p) => [p.id, `P${p.number}: ${p.title}`]));

  if (tracks.length === 0) {
    el("tracksGrid").innerHTML = `<div class="notice-box" style="grid-column:1/-1;">No application or career tracks defined in this roadmap yet.</div>`;
    el("tracksTableBody").innerHTML = `<tr><td colspan="5" style="color:var(--text-muted);">No track comparison data available.</td></tr>`;
    return;
  }

  el("tracksGrid").innerHTML = tracks
    .map((t) => {
      const phaseChips = (t.phaseIds || [])
        .map((pid) => `<span class="mini-badge">${escapeHTML(phaseTitleMap.get(pid) || pid)}</span>`)
        .join("");
      return `
        <article class="track-card">
          <div>
            <span class="mini-badge ai">${escapeHTML(t.badge)}</span>
            <h3>${escapeHTML(t.title)}</h3>
            <p>${escapeHTML(t.description)}</p>
            <div class="card-badges" style="margin-top:12px;">${phaseChips}</div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:10px; border-top:1px solid var(--border);">
            <span style="font-size:0.78rem; color:var(--text-muted); font-weight:600;">${escapeHTML(t.roles || "")}</span>
            <button type="button" class="btn btn-sm btn-primary" data-highlight-track="${escapeHTML(t.id)}">Highlight on Roadmap →</button>
          </div>
        </article>
      `;
    })
    .join("");

  el("tracksTableBody").innerHTML = tracks
    .map(
      (t) => `
      <tr>
        <td><strong>${escapeHTML(t.title)}</strong><br><span style="font-size:0.78rem; color:var(--text-muted);">${escapeHTML(t.roles)}</span></td>
        <td>${escapeHTML(t.focusAreas)}</td>
        <td>${(t.phaseIds || []).map((pid) => escapeHTML(phaseTitleMap.get(pid) || pid)).join(", ")}</td>
        <td>${escapeHTML(t.tools)}</td>
        <td><button type="button" class="btn btn-sm btn-primary" data-highlight-track="${escapeHTML(t.id)}">Highlight →</button></td>
      </tr>
    `
    )
    .join("");
}

function renderStudyPlanAndCheatSheet() {
  const rm = getActiveRoadmap();
  if (!rm) return;
  const prog = getRoadmapProgress(rm.id);
  const stages = rm.studyStages || [];

  let totalChecks = 0;
  let doneChecks = 0;
  if (stages.length === 0) {
    el("studyStagesGrid").innerHTML = `<div class="notice-box" style="grid-column:1/-1;">No study plan stages included in this roadmap.</div>`;
  } else {
    el("studyStagesGrid").innerHTML = stages
      .map((stage) => {
        const itemsHtml = (stage.items || [])
          .map((item) => {
            totalChecks += 1;
            const checked = Boolean(prog.checklist[item.id]);
            if (checked) doneChecks += 1;
            return `
              <label class="checklist-item ${checked ? "checked" : ""}">
                <input type="checkbox" data-checklist-id="${escapeHTML(item.id)}" ${checked ? "checked" : ""} />
                <span>${escapeHTML(item.text)}</span>
              </label>
            `;
          })
          .join("");
        return `
          <section class="stage-card">
            ${stage.timeframe ? `<span class="mini-badge curated">${escapeHTML(stage.timeframe)}</span>` : ""}
            <h3>${escapeHTML(stage.title)}</h3>
            <p class="stage-desc">${escapeHTML(stage.description)}</p>
            <div class="checklist-list">${itemsHtml}</div>
          </section>
        `;
      })
      .join("");
  }

  el("studyChecklistSummary").textContent =
    totalChecks > 0
      ? `${doneChecks} of ${totalChecks} study milestones checked — persisted locally and synced to cloud.`
      : "Check off milestones as you progress.";

  const sheet = rm.cheatSheet || [];
  if (sheet.length === 0) {
    el("cheatSheetGrid").innerHTML = `<div class="notice-box" style="grid-column:1/-1;">No formula cheat sheet cards included in this roadmap.</div>`;
  } else {
    el("cheatSheetGrid").innerHTML = sheet
      .map(
        (card) => `
        <article class="formula-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span class="mini-badge">${escapeHTML(card.category)}</span>
            ${card.phaseId ? `<button type="button" class="btn btn-sm btn-ghost" data-jump-phase="${escapeHTML(card.phaseId)}">View Phase →</button>` : ""}
          </div>
          <h3 style="margin:2px 0; font-size:0.98rem; font-weight:800;">${escapeHTML(card.title)}</h3>
          <div class="formula-box">${escapeHTML(card.formula)}</div>
          ${card.notes ? `<p style="margin:0; font-size:0.82rem; color:var(--text-secondary);">${escapeHTML(card.notes)}</p>` : ""}
        </article>
      `
      )
      .join("");
  }
}

function renderStudyDrawer() {
  if (!state.studyDrawerNode) return;
  const rm = getActiveRoadmap();
  if (!rm) return;
  const { phaseId, nodeId } = state.studyDrawerNode;
  const flat = getAllNodesFlat(rm);
  const currentIdx = flat.findIndex((item) => item.phase.id === phaseId && item.node.id === nodeId);
  if (currentIdx === -1) {
    closeStudyDrawer();
    return;
  }

  const { phase, node } = flat[currentIdx];
  const prog = getRoadmapProgress(rm.id);
  const status = prog.statuses[node.id] || "not_started";
  const pMeta = PRIORITY_META[node.priority] || PRIORITY_META.core;

  el("sdBadges").innerHTML = `
    <span class="mini-badge">Phase ${phase.number} · ${escapeHTML(phase.title)}</span>
    <span class="priority-tag ${escapeHTML(node.priority)}">${pMeta.label}</span>
  `;
  el("sdTitle").textContent = node.title;
  el("sdOverview").textContent = node.overview;

  for (const btn of el("sdStatusGroup").querySelectorAll(".status-seg-btn")) {
    btn.classList.toggle("active", btn.dataset.status === status);
  }

  const kpWrap = el("sdKeyPointsWrap");
  if (node.keyPoints?.length) {
    kpWrap.classList.remove("hidden");
    el("sdKeyPoints").innerHTML = node.keyPoints.map((kp) => `<li>${escapeHTML(kp)}</li>`).join("");
  } else {
    kpWrap.classList.add("hidden");
  }

  const fWrap = el("sdFormulasWrap");
  if (node.formulas?.length) {
    fWrap.classList.remove("hidden");
    el("sdFormulas").textContent = node.formulas.join("\n");
  } else {
    fWrap.classList.add("hidden");
  }

  const rWrap = el("sdResourcesWrap");
  if (node.resources?.length) {
    rWrap.classList.remove("hidden");
    el("sdResources").innerHTML = node.resources
      .map(
        (r) => `
        <a class="resource-link" href="${escapeHTML(r.url)}" target="_blank" rel="noopener noreferrer">
          <span>${escapeHTML(r.label)}</span>
          <span aria-hidden="true">↗</span>
        </a>
      `
      )
      .join("");
  } else {
    rWrap.classList.add("hidden");
  }

  el("sdNotesInput").value = prog.notes[node.id] || "";
  el("sdNotesStatus").textContent = state.user ? "Synced to cloud" : "Saved locally";

  const prevBtn = el("sdPrevBtn");
  const nextBtn = el("sdNextBtn");
  prevBtn.disabled = currentIdx <= 0;
  nextBtn.disabled = currentIdx >= flat.length - 1;
  prevBtn.dataset.targetPhase = currentIdx > 0 ? flat[currentIdx - 1].phase.id : "";
  prevBtn.dataset.targetNode = currentIdx > 0 ? flat[currentIdx - 1].node.id : "";
  nextBtn.dataset.targetPhase = currentIdx < flat.length - 1 ? flat[currentIdx + 1].phase.id : "";
  nextBtn.dataset.targetNode = currentIdx < flat.length - 1 ? flat[currentIdx + 1].node.id : "";
}

function renderLibraryDrawer() {
  const body = el("libraryListBody");
  if (state.roadmaps.length === 0) {
    body.innerHTML = `<div class="notice-box">No roadmaps saved yet.</div>`;
    return;
  }
  body.innerHTML = state.roadmaps
    .map((rm) => {
      const stats = computeStats(rm);
      const isCurrent = rm.id === state.settings.activeRoadmapId && state.view === "workspace";
      return `
        <div class="roadmap-card ${isCurrent ? "active-card" : ""}" style="padding:14px;">
          <div>
            <div class="card-badges">
              <span class="mini-badge ${rm.source === "ai" ? "ai" : rm.source === "curated" ? "curated" : ""}">${escapeHTML(rm.badge || "Roadmap")}</span>
              <span class="mini-badge">${rm.phases.length} Phases</span>
            </div>
            <h3 style="font-size:0.96rem;">${escapeHTML(rm.title)}</h3>
            <div class="card-meta-row" style="margin-top:8px;">
              <span>${stats.done}/${stats.total} Done</span>
              <span>${stats.pct}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${stats.pct}%"></div></div>
          </div>
          <div class="card-actions" style="padding-top:8px;">
            <button type="button" class="btn btn-sm btn-primary" data-rm-action="open" data-rm-id="${escapeHTML(rm.id)}">Open</button>
            <button type="button" class="btn btn-sm" data-rm-action="duplicate" data-rm-id="${escapeHTML(rm.id)}">Duplicate</button>
            <button type="button" class="btn btn-sm" data-rm-action="export" data-rm-id="${escapeHTML(rm.id)}">Export</button>
            <button type="button" class="btn btn-sm btn-danger-outline" data-rm-action="delete" data-rm-id="${escapeHTML(rm.id)}">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}