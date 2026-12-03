// ============================================================================
// GURU JI VISION — SUPER ADMIN CONTENT MANAGER PERMISSIONS & AUDIT LOG UI
// ============================================================================
// Renders two Super-Admin-only tabs inside the existing Admin Dashboard:
// 1. "Content Manager & Upload Permissions" (add/edit/disable/revoke Gmail access)
// 2. "Upload Activity / Audit Logs" (immutable audit history of uploads & grants)
// ============================================================================

import { escapeHtml, formatDateShort } from "./calculators.js";
import {
  CONTENT_ACTION_DEFS,
  CONTENT_MANAGER_STATUSES,
  CONTENT_PERMISSION_CATEGORIES,
  CONTENT_ZONE_GROUPS,
  DEFAULT_CONTENT_ACTIONS,
  PERMISSION_PRESETS,
  buildEmptyCategoryMap,
  getEnabledCategoryKeys,
  getStatusBadgeMeta
} from "./content-permissions.js";

export function createInitialContentAdminUiState() {
  return {
    editingEmail: "",
    formEmail: "",
    formDisplayName: "",
    formNotes: "",
    formStatus: CONTENT_MANAGER_STATUSES.ACTIVE,
    formCategories: buildEmptyCategoryMap(),
    formActions: { ...DEFAULT_CONTENT_ACTIONS },
    statusFilter: "ALL",
    searchQuery: "",
    auditSearch: "",
    auditActionFilter: "ALL",
    auditZoneFilter: "ALL"
  };
}

function formatDateTime(ms) {
  if (!ms) return "—";
  try {
    return new Date(ms).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch (_) {
    return formatDateShort(ms);
  }
}

export function renderAdminContentPermissionsView(state) {
  if (!state.isSuperAdmin) {
    return `
      <div class="gv-card p-6 border border-rose-200 bg-rose-50/60 text-center space-y-2">
        <div class="text-2xl" aria-hidden="true">🔒</div>
        <h3 class="text-base font-extrabold text-rose-900">Super Admin Access Required</h3>
        <p class="text-xs text-rose-800 max-w-md mx-auto">
          Only the primary Super Admin account can authorize Gmail accounts, assign category permissions, or revoke Content Manager access. This restriction is strictly enforced by Firestore Security Rules.
        </p>
      </div>
    `;
  }

  const ui = state.cmAdminUi || createInitialContentAdminUiState();
  const invites = state.contentManagerInvites || [];
  const linkedManagers = state.contentManagers || [];
  const linkedByEmail = new Map(linkedManagers.map((m) => [String(m.email || "").toLowerCase(), m]));

  const activeCount = invites.filter((i) => i.status === "ACTIVE").length;
  const disabledCount = invites.filter((i) => i.status === "DISABLED").length;
  const revokedCount = invites.filter((i) => i.status === "REVOKED").length;
  const linkedCount = invites.filter((i) => linkedByEmail.has(String(i.email || "").toLowerCase())).length;

  const q = String(ui.searchQuery || "").trim().toLowerCase();
  const filteredInvites = invites.filter((inv) => {
    if (ui.statusFilter !== "ALL" && inv.status !== ui.statusFilter) return false;
    if (!q) return true;
    return String(inv.email || "").toLowerCase().includes(q) ||
      String(inv.displayName || "").toLowerCase().includes(q) ||
      String(inv.notes || "").toLowerCase().includes(q);
  });

  const isEditing = Boolean(ui.editingEmail);
  const selectedCatCount = Object.values(ui.formCategories || {}).filter(Boolean).length;

  return `
    <div class="space-y-5" data-admin-section="content-permissions">
      <div class="gv-card p-5 bg-gradient-to-r from-[#0C3B20] via-[#14532D] to-[#166534] text-white space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-extrabold uppercase tracking-wider">
              🛡️ Super Admin Governance • Zero-Trust Firestore Enforcement
            </div>
            <h3 class="font-display text-lg sm:text-xl font-bold mt-1">Content Manager &amp; Upload Permissions</h3>
            <p class="text-xs text-emerald-100/90 mt-0.5">
              Authorize specific Gmail accounts to upload and manage selected content categories. Content Managers can never access Admin Settings, Roles, Owner Telemetry, private Money Manager, or 1-on-1 Consultations.
            </p>
          </div>
          <button
            type="button"
            data-nav="content-studio"
            class="min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0C3B20] text-xs font-extrabold shrink-0"
          >
            Open Upload Studio Preview →
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          <div class="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div class="text-[10px] font-bold text-emerald-200 uppercase">Total Authorized</div>
            <div class="text-xl font-extrabold">${invites.length}</div>
          </div>
          <div class="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div class="text-[10px] font-bold text-emerald-200 uppercase">Active Access</div>
            <div class="text-xl font-extrabold text-emerald-300">${activeCount}</div>
          </div>
          <div class="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div class="text-[10px] font-bold text-amber-200 uppercase">Disabled / Revoked</div>
            <div class="text-xl font-extrabold text-amber-300">${disabledCount + revokedCount}</div>
          </div>
          <div class="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div class="text-[10px] font-bold text-sky-200 uppercase">UID-Verified Logins</div>
            <div class="text-xl font-extrabold text-sky-200">${linkedCount}</div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <!-- LEFT: GRANT / EDIT PERMISSIONS FORM -->
        <form id="cmPermissionForm" class="xl:col-span-6 gv-card p-5 space-y-4 h-fit">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2ECE5] pb-3">
            <div>
              <h4 class="text-base font-extrabold text-[#14532D]">
                ${isEditing ? `Edit Permissions: ${escapeHtml(ui.editingEmail)}` : "Authorize New Gmail Account"}
              </h4>
              <p class="text-[11px] text-[#496052]">
                Selected categories: <strong>${selectedCatCount}</strong> • Changes take effect immediately via Firestore Security Rules.
              </p>
            </div>
            ${isEditing ? `
              <button type="button" data-cm-cancel-edit="1" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold">
                Cancel Edit
              </button>
            ` : ""}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="block sm:col-span-2">
              <span class="text-xs font-bold text-[#14532D]">Authorized Gmail Address *</span>
              <input
                id="cmPermEmail"
                type="email"
                required
                ${isEditing ? "readonly" : ""}
                value="${escapeHtml(ui.formEmail)}"
                placeholder="contributor.name@gmail.com"
                class="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-[#CDE0D3] text-sm ${isEditing ? "bg-slate-100 text-slate-600 cursor-not-allowed" : "bg-white"}"
              />
              <span class="text-[10px] text-[#496052]">User must sign in with Google using this exact verified Gmail account.</span>
            </label>

            <label class="block">
              <span class="text-xs font-bold text-[#14532D]">Contributor Name / Role Label</span>
              <input
                id="cmPermName"
                type="text"
                maxlength="100"
                value="${escapeHtml(ui.formDisplayName)}"
                placeholder="e.g., Dr. R. Sen (Agronomy)"
                class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs"
              />
            </label>

            <label class="block">
              <span class="text-xs font-bold text-[#14532D]">Access Status *</span>
              <select id="cmPermStatus" class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
                <option value="ACTIVE" ${ui.formStatus === "ACTIVE" ? "selected" : ""}>✅ Active (Permitted)</option>
                <option value="DISABLED" ${ui.formStatus === "DISABLED" ? "selected" : ""}>⏸️ Temporarily Disabled</option>
                <option value="REVOKED" ${ui.formStatus === "REVOKED" ? "selected" : ""}>🚫 Revoked</option>
              </select>
            </label>

            <label class="block sm:col-span-2">
              <span class="text-xs font-bold text-[#14532D]">Internal Note (optional)</span>
              <input
                id="cmPermNotes"
                type="text"
                maxlength="300"
                value="${escapeHtml(ui.formNotes)}"
                placeholder="e.g., Semester 3–4 Agronomy notes & PYQ coordinator"
                class="mt-1 w-full px-3 py-2 rounded-xl border border-[#CDE0D3] text-xs"
              />
            </label>
          </div>

          <!-- QUICK ROLE PRESETS -->
          <div class="space-y-1.5">
            <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#496052]">Quick Permission Presets</div>
            <div class="flex flex-wrap gap-1.5">
              ${PERMISSION_PRESETS.map((preset) => `
                <button
                  type="button"
                  data-cm-preset="${escapeHtml(preset.id)}"
                  class="px-2.5 py-1.5 rounded-lg bg-[#EDF4EE] hover:bg-[#DCFCE7] border border-[#CDE0D3] text-[#14532D] text-[11px] font-extrabold"
                >
                  + ${escapeHtml(preset.label)}
                </button>
              `).join("")}
              <button type="button" data-cm-preset="ALL" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold">Select All</button>
              <button type="button" data-cm-preset="NONE" class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold">Clear All</button>
            </div>
          </div>

          <!-- ACTION PERMISSIONS -->
          <div class="rounded-2xl border border-[#CDE0D3] bg-[#F7FBF8] p-3.5 space-y-2">
            <div class="text-xs font-extrabold text-[#14532D]">Action Permissions (Enforced in Firestore &amp; Storage Rules)</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              ${CONTENT_ACTION_DEFS.map((act) => {
                const checked = ui.formActions?.[act.key] === true;
                return `
                  <label class="flex items-start gap-2 rounded-xl border ${checked ? "border-[#15803D] bg-white" : "border-[#D9EAE0] bg-white/60"} p-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      data-cm-action-toggle="${escapeHtml(act.key)}"
                      ${checked ? "checked" : ""}
                      class="mt-0.5 accent-[#14532D] w-4 h-4 shrink-0"
                    />
                    <span class="min-w-0">
                      <span class="block text-xs font-extrabold text-[#132219]">${escapeHtml(act.label)}</span>
                      <span class="block text-[10px] text-[#496052] leading-snug">${escapeHtml(act.desc)}</span>
                    </span>
                  </label>
                `;
              }).join("")}
            </div>
          </div>

          <!-- ZONE-WISE CATEGORY PERMISSIONS -->
          <div class="space-y-3">
            <div class="text-xs font-extrabold text-[#14532D]">Allowed Content Categories by Zone</div>
            ${CONTENT_ZONE_GROUPS.map((group) => {
              const cats = CONTENT_PERMISSION_CATEGORIES.filter((c) => c.zoneId === group.zoneId);
              return `
                <div class="rounded-2xl border border-[#D9EAE0] bg-white p-3 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${group.badgeClass}">
                      <span aria-hidden="true">${group.icon}</span> ${escapeHtml(group.zoneLabel)}
                    </span>
                    <button
                      type="button"
                      data-cm-toggle-zone="${escapeHtml(group.zoneId)}"
                      class="text-[11px] font-extrabold text-[#15803D] hover:underline"
                    >
                      Toggle Zone
                    </button>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    ${cats.map((cat) => {
                      const checked = ui.formCategories?.[cat.key] === true;
                      return `
                        <label class="flex items-start gap-2 rounded-xl border px-2.5 py-2 cursor-pointer transition-colors ${
                          checked ? "border-[#15803D] bg-[#ECFDF5]/60" : "border-[#E5EFE8] bg-[#FAFDFB] hover:bg-[#F1F8F3]"
                        }">
                          <input
                            type="checkbox"
                            data-cm-cat-toggle="${escapeHtml(cat.key)}"
                            ${checked ? "checked" : ""}
                            class="mt-0.5 accent-[#14532D] w-4 h-4 shrink-0"
                          />
                          <span class="min-w-0">
                            <span class="block text-xs font-bold text-[#132219] leading-tight">${escapeHtml(cat.shortLabel)}</span>
                            <span class="block text-[10px] text-[#496052] leading-tight mt-0.5">${escapeHtml(cat.description)}</span>
                          </span>
                        </label>
                      `;
                    }).join("")}
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <button
            type="submit"
            class="w-full min-h-[46px] py-3 rounded-xl bg-[#14532D] hover:bg-[#0C3B20] text-white text-sm font-extrabold shadow-sm transition-colors"
          >
            ${isEditing ? "💾 Update Content Manager Permissions" : "✅ Authorize Gmail Account & Save Permissions"}
          </button>
        </form>

        <!-- RIGHT: AUTHORIZED ACCOUNTS DIRECTORY -->
        <div class="xl:col-span-6 space-y-3">
          <div class="gv-card p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h4 class="text-base font-extrabold text-[#14532D]">Authorized Gmail Accounts (${filteredInvites.length})</h4>
              <div class="flex flex-wrap gap-1">
                ${["ALL", "ACTIVE", "DISABLED", "REVOKED"].map((st) => `
                  <button
                    type="button"
                    data-cm-status-filter="${st}"
                    class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                      ui.statusFilter === st ? "bg-[#14532D] text-white" : "bg-[#EDF4EE] text-[#14532D]"
                    }"
                  >${st}</button>
                `).join("")}
              </div>
            </div>
            <input
              id="cmSearchInput"
              type="search"
              value="${escapeHtml(ui.searchQuery)}"
              placeholder="Search by Gmail, name, or notes..."
              class="w-full px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"
            />
          </div>

          ${filteredInvites.length === 0 ? `
            <div class="gv-card p-8 text-center space-y-2">
              <div class="text-3xl" aria-hidden="true">📬</div>
              <div class="text-sm font-extrabold text-[#14532D]">No Authorized Content Managers Found</div>
              <p class="text-xs text-[#496052]">Use the form on the left to authorize a trusted Gmail account and select their allowed content categories.</p>
            </div>
          ` : `
            <div class="space-y-3">
              ${filteredInvites.map((inv) => {
                const emailLower = String(inv.email || inv.id || "").toLowerCase();
                const linked = linkedByEmail.get(emailLower);
                const statusMeta = getStatusBadgeMeta(inv.status);
                const enabledCats = getEnabledCategoryKeys({ status: "ACTIVE", categories: inv.categories });
                return `
                  <div class="gv-card p-4 space-y-3 border ${inv.status === "ACTIVE" ? "border-[#BBF7D0]" : "border-[#E2E8F0]"}">
                    <div class="flex flex-wrap items-start justify-between gap-2">
                      <div class="min-w-0 space-y-0.5">
                        <div class="flex flex-wrap items-center gap-1.5">
                          <span class="text-sm font-extrabold text-[#14532D] break-all">${escapeHtml(emailLower)}</span>
                          <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${statusMeta.badgeClass}">
                            ${escapeHtml(statusMeta.label)}
                          </span>
                          ${linked ? `
                            <span class="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-900 text-[10px] font-bold">
                              ✓ UID Verified
                            </span>
                          ` : `
                            <span class="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-bold">
                              Awaiting First Sign-In
                            </span>
                          `}
                        </div>
                        ${inv.displayName ? `<div class="text-xs font-bold text-[#132219]">${escapeHtml(inv.displayName)}</div>` : ""}
                        ${inv.notes ? `<div class="text-[11px] text-[#496052]">${escapeHtml(inv.notes)}</div>` : ""}
                        ${linked?.uid ? `<div class="text-[10px] font-mono text-[#64748B]">UID: ${escapeHtml(linked.uid)}</div>` : ""}
                      </div>

                      <div class="flex flex-wrap gap-1.5 shrink-0">
                        <button
                          type="button"
                          data-cm-edit-email="${escapeHtml(emailLower)}"
                          class="px-2.5 py-1.5 rounded-lg bg-[#ECFDF5] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#14532D] text-[11px] font-extrabold"
                        >
                          Edit
                        </button>
                        ${inv.status === "ACTIVE" ? `
                          <button
                            type="button"
                            data-cm-set-status="${escapeHtml(emailLower)}"
                            data-next-status="DISABLED"
                            data-linked-uid="${escapeHtml(linked?.uid || "")}"
                            class="px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-[11px] font-extrabold"
                          >
                            Disable
                          </button>
                          <button
                            type="button"
                            data-cm-set-status="${escapeHtml(emailLower)}"
                            data-next-status="REVOKED"
                            data-linked-uid="${escapeHtml(linked?.uid || "")}"
                            class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-extrabold"
                          >
                            Revoke
                          </button>
                        ` : `
                          <button
                            type="button"
                            data-cm-set-status="${escapeHtml(emailLower)}"
                            data-next-status="ACTIVE"
                            data-linked-uid="${escapeHtml(linked?.uid || "")}"
                            class="px-2.5 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0C3B20] text-white text-[11px] font-extrabold"
                          >
                            Re-Enable
                          </button>
                        `}
                        <button
                          type="button"
                          data-cm-delete-email="${escapeHtml(emailLower)}"
                          data-linked-uid="${escapeHtml(linked?.uid || "")}"
                          class="px-2.5 py-1.5 rounded-lg bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 text-[11px] font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <!-- Action Badges -->
                    <div class="flex flex-wrap gap-1 text-[10px] font-bold">
                      <span class="px-2 py-0.5 rounded-md ${inv.actions?.canCreate ? "bg-emerald-50 text-emerald-900 border border-emerald-200" : "bg-slate-100 text-slate-400 line-through"}">Create</span>
                      <span class="px-2 py-0.5 rounded-md ${inv.actions?.canEditOwn ? "bg-emerald-50 text-emerald-900 border border-emerald-200" : "bg-slate-100 text-slate-400 line-through"}">Edit Own</span>
                      <span class="px-2 py-0.5 rounded-md ${inv.actions?.canDeleteOwn ? "bg-emerald-50 text-emerald-900 border border-emerald-200" : "bg-slate-100 text-slate-400 line-through"}">Delete Own</span>
                      <span class="px-2 py-0.5 rounded-md ${inv.actions?.canUploadFiles ? "bg-emerald-50 text-emerald-900 border border-emerald-200" : "bg-slate-100 text-slate-400 line-through"}">File Upload</span>
                    </div>

                    <!-- Category Chips -->
                    <div class="flex flex-wrap gap-1">
                      ${enabledCats.length === 0
                        ? `<span class="text-[11px] text-rose-700 font-bold">No categories enabled</span>`
                        : enabledCats.map((catKey) => {
                            const meta = CONTENT_PERMISSION_CATEGORIES.find((c) => c.key === catKey);
                            return `<span class="px-2 py-0.5 rounded-full bg-[#F7F9F5] border border-[#CDE0D3] text-[10px] font-bold text-[#14532D]">${escapeHtml(meta ? meta.shortLabel : catKey)}</span>`;
                          }).join("")}
                    </div>

                    <!-- Timestamps -->
                    <div class="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-[#64748B] border-t border-[#EDF4EE] pt-2">
                      <span><strong>Granted:</strong> ${escapeHtml(formatDateTime(inv.grantedAtMs))}</span>
                      <span><strong>Updated:</strong> ${escapeHtml(formatDateTime(inv.updatedAtMs))}</span>
                      ${inv.revokedAtMs ? `<span class="text-rose-700"><strong>Disabled/Revoked:</strong> ${escapeHtml(formatDateTime(inv.revokedAtMs))}</span>` : ""}
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

export function renderAdminUploadAuditLogsView(state) {
  if (!state.isSuperAdmin) {
    return `
      <div class="gv-card p-6 border border-rose-200 bg-rose-50/60 text-center space-y-2">
        <div class="text-2xl" aria-hidden="true">🔒</div>
        <h3 class="text-base font-extrabold text-rose-900">Super Admin Audit Access Required</h3>
        <p class="text-xs text-rose-800 max-w-md mx-auto">
          Upload Activity &amp; Permission Audit Logs are exclusively readable by the primary Super Admin account.
        </p>
      </div>
    `;
  }

  const ui = state.cmAdminUi || createInitialContentAdminUiState();
  const logs = state.contentUploadAuditLogs || [];
  const q = String(ui.auditSearch || "").trim().toLowerCase();
  const zoneNames = Array.from(new Set(logs.map((l) => l.zoneName).filter(Boolean))).sort();

  const filtered = logs.filter((l) => {
    if (ui.auditActionFilter !== "ALL" && l.action !== ui.auditActionFilter) return false;
    if (ui.auditZoneFilter !== "ALL" && l.zoneName !== ui.auditZoneFilter) return false;
    if (!q) return true;
    return String(l.contentTitle || "").toLowerCase().includes(q) ||
      String(l.actorEmail || "").toLowerCase().includes(q) ||
      String(l.actorUid || "").toLowerCase().includes(q) ||
      String(l.categoryLabel || "").toLowerCase().includes(q) ||
      String(l.zoneName || "").toLowerCase().includes(q);
  });

  const actionTone = (action) => {
    if (action === "CREATED" || action === "PERMISSION_GRANTED") return "bg-emerald-100 text-emerald-900 border-emerald-300";
    if (action === "UPDATED" || action === "PERMISSION_UPDATED") return "bg-sky-100 text-sky-900 border-sky-300";
    if (action === "PERMISSION_DISABLED") return "bg-amber-100 text-amber-950 border-amber-300";
    return "bg-rose-100 text-rose-900 border-rose-300";
  };

  return `
    <div class="space-y-4" data-admin-section="upload-audit">
      <div class="gv-card p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-base sm:text-lg font-extrabold text-[#14532D]">Upload Activity &amp; Permission Audit Logs (${filtered.length})</h3>
            <p class="text-xs text-[#496052]">
              Immutable append-only activity log enforced by Firestore Security Rules (no user or admin can modify or delete audit entries).
            </p>
          </div>
          <span class="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#14532D] text-[11px] font-extrabold">
            🔒 Immutable Trail
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            id="cmAuditSearch"
            type="search"
            value="${escapeHtml(ui.auditSearch)}"
            placeholder="Filter by title, Gmail, UID, or category..."
            class="px-3.5 py-2 rounded-xl border border-[#CDE0D3] text-xs"
          />
          <select id="cmAuditActionFilter" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            <option value="ALL" ${ui.auditActionFilter === "ALL" ? "selected" : ""}>All Actions</option>
            <option value="CREATED" ${ui.auditActionFilter === "CREATED" ? "selected" : ""}>Content Created</option>
            <option value="UPDATED" ${ui.auditActionFilter === "UPDATED" ? "selected" : ""}>Content Updated</option>
            <option value="DELETED" ${ui.auditActionFilter === "DELETED" ? "selected" : ""}>Content Deleted</option>
            <option value="PERMISSION_GRANTED" ${ui.auditActionFilter === "PERMISSION_GRANTED" ? "selected" : ""}>Permission Granted</option>
            <option value="PERMISSION_UPDATED" ${ui.auditActionFilter === "PERMISSION_UPDATED" ? "selected" : ""}>Permission Updated</option>
            <option value="PERMISSION_DISABLED" ${ui.auditActionFilter === "PERMISSION_DISABLED" ? "selected" : ""}>Permission Disabled</option>
            <option value="PERMISSION_REVOKED" ${ui.auditActionFilter === "PERMISSION_REVOKED" ? "selected" : ""}>Permission Revoked</option>
          </select>
          <select id="cmAuditZoneFilter" class="px-3 py-2 rounded-xl border border-[#CDE0D3] bg-white text-xs font-bold">
            <option value="ALL" ${ui.auditZoneFilter === "ALL" ? "selected" : ""}>All Zones</option>
            ${zoneNames.map((z) => `<option value="${escapeHtml(z)}" ${ui.auditZoneFilter === z ? "selected" : ""}>${escapeHtml(z)}</option>`).join("")}
          </select>
        </div>
      </div>

      ${filtered.length === 0 ? `
        <div class="gv-card p-8 text-center space-y-1.5">
          <div class="text-2xl" aria-hidden="true">📋</div>
          <div class="text-sm font-extrabold text-[#14532D]">No Audit Events Recorded Yet</div>
          <p class="text-xs text-[#496052]">Whenever you grant/update permissions or an authorized Content Manager creates, edits, or deletes content, the event is logged here automatically.</p>
        </div>
      ` : `
        <div class="space-y-2.5">
          ${filtered.slice(0, 150).map((log) => `
            <div class="gv-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div class="min-w-0 space-y-1">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${actionTone(log.action)}">
                    ${escapeHtml(log.action)}
                  </span>
                  <span class="px-2 py-0.5 rounded-full bg-[#EDF4EE] text-[#14532D] text-[10px] font-bold">
                    ${escapeHtml(log.zoneName || "Zone")}
                  </span>
                  <span class="px-2 py-0.5 rounded-full bg-white border border-[#CDE0D3] text-[#496052] text-[10px] font-bold">
                    ${escapeHtml(log.categoryLabel || log.categoryKey)}
                  </span>
                </div>
                <div class="text-sm font-extrabold text-[#132219] break-words">${escapeHtml(log.contentTitle || "Untitled")}</div>
                <div class="text-[11px] text-[#496052] break-all">
                  <strong>By:</strong> ${escapeHtml(log.actorName || "User")} (${escapeHtml(log.actorEmail || "—")}) • <span class="font-mono">UID: ${escapeHtml(log.actorUid || "—")}</span>
                </div>
                ${log.details ? `<div class="text-[11px] text-[#334155]">${escapeHtml(log.details)}</div>` : ""}
              </div>
              <div class="text-right shrink-0 space-y-0.5">
                <div class="text-[11px] font-bold text-[#14532D]">${escapeHtml(formatDateTime(log.createdAtMs))}</div>
                <div class="text-[10px] font-mono text-[#64748B]">${escapeHtml(log.collectionName || "")}</div>
              </div>
            </div>
          `).join("")}
        </div>
      `}
    </div>
  `;
}
