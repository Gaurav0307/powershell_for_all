(() => {
  'use strict';

  const STORAGE_KEY = 'psforall_state_v1';
  const CACHE_DATA_KEY = 'psforall_data_v2';

  const defaultUserState = () => ({
    theme: 'dark',
    learned: [],
    bookmarks: [],
    completedChallenges: [],
    completedMissionSteps: [],
    quizBest: { beginner: null, intermediate: null, advanced: null },
    flashcardsReview: [],
    flashcardsKnown: [],
    streakDays: 1,
    lastActiveDate: todayStr(),
    xp: 0
  });

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function loadUserState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultUserState();
      return { ...defaultUserState(), ...JSON.parse(raw) };
    } catch {
      return defaultUserState();
    }
  }

  const state = {
    view: 'learn',
    commands: [],
    concepts: null,
    assetVersion: 'dev',
    filters: { level: 'all', category: 'all', q: '', safety: 'all', platform: 'all' },
    activeCommandId: null,
    guideSub: 'cheatsheet',
    translatorQuery: '',
    quizLevel: 'beginner',
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    flashMode: 'all',
    flashIndex: 0,
    flashFlipped: false,
    flashDeck: [],
    paletteOpen: false,
    paletteItems: [],
    paletteIdx: 0,
    lastFocusedEl: null,
    user: loadUserState(),
    deferredInstallPrompt: null,
    swWaiting: null,
    termHistory: [],
    termHistoryIdx: -1,
    builderState: {}
  };

  let labEngine = null;

  function saveUserState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.user));
    } catch {
      // Ignore quota errors
    }
  }

  function recordDailyActivity(xpGain = 0) {
    const today = todayStr();
    if (state.user.lastActiveDate !== today) {
      const last = new Date(state.user.lastActiveDate + 'T00:00:00Z');
      const now = new Date(today + 'T00:00:00Z');
      const diffDays = Math.round((now - last) / 86400000);
      if (diffDays === 1) state.user.streakDays = (state.user.streakDays || 0) + 1;
      else if (diffDays > 1) state.user.streakDays = 1;
      state.user.lastActiveDate = today;
    }
    if (xpGain > 0) state.user.xp = (state.user.xp || 0) + xpGain;
    saveUserState();
  }

  function computeXP() {
    const learnedXp = state.user.learned.length * 10;
    const challengeXp = state.user.completedChallenges.length * 25;
    const missionStepXp = (state.user.completedMissionSteps || []).length * 20;
    const flashXp = (state.user.flashcardsKnown || []).length * 3;
    const quizXp = ['beginner', 'intermediate', 'advanced'].reduce((sum, l) => sum + ((state.user.quizBest[l] || 0) * 15), 0);
    return learnedXp + challengeXp + missionStepXp + flashXp + quizXp;
  }

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRichText(str) {
    return esc(str)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
  }

  function toast(message) {
    const container = $('#toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      el.style.transition = 'opacity 0.2s, transform 0.2s';
      setTimeout(() => el.remove(), 220);
    }, 2400);
  }

  async function copyText(text, label = 'Copied to clipboard') {
    try {
      await navigator.clipboard.writeText(text);
      toast(label);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      ta.remove();
      toast(label);
    }
  }

  function applyTheme(theme) {
    state.user.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    const meta = $('#metaThemeColor');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#012456' : '#0b3b8c');
    saveUserState();
  }

  function getSafetyLabel(safety) {
    const map = { safe: 'Read-Only', modify: 'Modifies', caution: 'Caution', destructive: 'Destructive' };
    return map[safety] || safety;
  }

  function capitalize(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  }

  function formatVerbNoun(name) {
    const parts = name.split(' ');
    const main = parts[0];
    const dash = main.indexOf('-');
    if (dash === -1) return `<span class="cmd-verb">${esc(name)}</span>`;
    const verb = main.slice(0, dash);
    const rest = main.slice(dash) + (parts.length > 1 ? ' ' + parts.slice(1).join(' ') : '');
    return `<span class="cmd-verb">${esc(verb)}</span><span class="cmd-noun">${esc(rest)}</span>`;
  }

  // ========== FOCUS TRAP ACCESSIBILITY ==========
  function trapFocus(container, event) {
    const focusables = Array.from(
      container.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function rememberFocus() {
    state.lastFocusedEl = document.activeElement;
  }

  function restoreFocus() {
    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function') {
      try { state.lastFocusedEl.focus(); } catch {}
    }
    state.lastFocusedEl = null;
  }

  // ========== PIPELINE VISUALIZER ==========
  function describeStage(stageText, index) {
    const first = stageText.trim().split(/\s+/)[0].toLowerCase();
    const roleMap = {
      'get-childitem': 'Emits FileInfo / Dir objects',
      'get-process': 'Emits Process objects',
      'get-service': 'Emits Service objects',
      'get-content': 'Emits text lines (or raw string)',
      'get-date': 'Emits DateTime object',
      'import-csv': 'Emits row PSCustomObjects',
      'where-object': 'Filters matching objects',
      'sort-object': 'Orders stream by property',
      'select-object': 'Trims columns / limits rows',
      'group-object': 'Buckets & counts by key',
      'measure-object': 'Aggregates stats (Count/Sum)',
      'foreach-object': 'Transforms each item ($_)',
      'format-table': 'Formats display table (end)',
      'format-list': 'Formats vertical list (end)',
      'get-member': 'Inspects type & properties',
      'convertfrom-json': 'Parses JSON -> objects',
      'convertto-json': 'Serializes objects -> JSON',
      'export-csv': 'Writes rows to CSV file',
      'rename-item': 'Renames piped items',
      'select-string': 'Matches regex/text lines'
    };
    return roleMap[first] || (index === 0 ? 'Produces objects' : 'Transforms stream');
  }

  function renderPipelineViz(command) {
    const firstLine = (command || '').split('\n').pop() || '';
    if (!firstLine.includes('|')) return '';
    const rawStages = [];
    let buf = '';
    let quote = null;
    let brace = 0;
    for (let i = 0; i < firstLine.length; i++) {
      const ch = firstLine[i];
      if (quote) { buf += ch; if (ch === quote) quote = null; }
      else if (ch === '"' || ch === "'") { quote = ch; buf += ch; }
      else if (ch === '{') { brace++; buf += ch; }
      else if (ch === '}') { brace = Math.max(0, brace - 1); buf += ch; }
      else if (ch === '|' && brace === 0) { rawStages.push(buf.trim()); buf = ''; }
      else buf += ch;
    }
    if (buf.trim()) rawStages.push(buf.trim());
    if (rawStages.length < 2) return '';

    return `
      <div class="pipeline-viz" aria-label="Pipeline stage breakdown">
        ${rawStages
          .map((st, i) => `
            <div class="pipe-stage">
              <strong>${i + 1}. ${esc(st.split(/\s+/)[0])}</strong>
              <span>${esc(describeStage(st, i))}</span>
            </div>
            ${i < rawStages.length - 1 ? '<span class="pipe-arrow" aria-hidden="true">→</span>' : ''}
          `)
          .join('')}
      </div>
    `;
  }

  // ========== DATA LOADING ==========
  async function loadData() {
    try {
      const [cmdRes, conceptRes] = await Promise.all([
        fetch('/api/commands'),
        fetch('/api/concepts')
      ]);
      if (!cmdRes.ok || !conceptRes.ok) throw new Error('API fetch failed');
      const cmdJson = await cmdRes.json();
      const conceptsJson = await conceptRes.json();
      state.commands = cmdJson.commands || [];
      state.assetVersion = cmdJson.assetVersion || 'live';
      state.concepts = conceptsJson;
      try {
        localStorage.setItem(CACHE_DATA_KEY, JSON.stringify({
          commands: state.commands,
          concepts: state.concepts,
          assetVersion: state.assetVersion
        }));
      } catch {}
    } catch {
      const cached = localStorage.getItem(CACHE_DATA_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        state.commands = parsed.commands || [];
        state.concepts = parsed.concepts || null;
        state.assetVersion = parsed.assetVersion || 'cached';
        toast('Loaded cached offline library');
      }
    }
  }

  // ========== FILTERING ==========
  function getFilteredCommands() {
    const { level, category, q, safety, platform } = state.filters;
    const query = q.trim().toLowerCase();
    return state.commands.filter((cmd) => {
      if (level !== 'all' && cmd.level !== level) return false;
      if (category !== 'all' && cmd.category !== category) return false;
      if (safety !== 'all' && cmd.safety !== safety) return false;
      if (platform !== 'all' && cmd.platform !== platform) return false;
      if (!query) return true;
      const hay = [
        cmd.name, cmd.category, cmd.synopsis, cmd.description, cmd.platform,
        ...cmd.aliases,
        ...cmd.parameters.map((p) => `${p.name} ${p.description}`),
        ...cmd.examples.map((e) => `${e.title} ${e.command}`)
      ].join(' ').toLowerCase();
      return hay.includes(query);
    });
  }

  // ========== NAVIGATION & DEEP LINKING ==========
  function parseHash() {
    const raw = window.location.hash.replace(/^#/, '');
    if (raw.startsWith('commands/')) {
      return { view: 'commands', cmdId: decodeURIComponent(raw.slice('commands/'.length)) };
    }
    const valid = ['learn', 'commands', 'lab', 'guide', 'saved'];
    return { view: valid.includes(raw) ? raw : 'learn', cmdId: null };
  }

  function setView(viewName, { pushHash = true } = {}) {
    const valid = ['learn', 'commands', 'lab', 'guide', 'saved'];
    if (!valid.includes(viewName)) viewName = 'learn';
    state.view = viewName;

    $$('.view').forEach((sec) => sec.classList.toggle('hidden', sec.id !== `view-${viewName}`));
    $$('[data-view]').forEach((btn) => {
      if (btn.classList.contains('nav-link') || btn.classList.contains('bnav-btn')) {
        btn.classList.toggle('active', btn.dataset.view === viewName);
      }
    });

    if (pushHash && !state.activeCommandId && window.location.hash !== `#${viewName}`) {
      history.replaceState(null, '', `#${viewName}`);
    }

    if (viewName === 'learn') renderLearn();
    if (viewName === 'commands') renderCommandsView();
    if (viewName === 'lab') renderLabSidebar();
    if (viewName === 'guide') renderGuide();
    if (viewName === 'saved') renderSaved();

    requestAnimationFrame(() => updateAllScrollControls());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // ========== HERO TYPING ==========
  function startHeroTyping() {
    const phrases = [
      'Get-Help Get-ChildItem -Examples',
      '$p = Get-Process | Sort-Object CPU -Descending',
      'Get-FileHash notes.txt -Algorithm SHA256',
      'Test-NetConnection example.com -Port 443'
    ];
    const target = $('#heroTyping');
    if (!target) return;
    let pIdx = 0; let cIdx = 0; let deleting = false;
    function tick() {
      const word = phrases[pIdx];
      target.textContent = word.slice(0, cIdx);
      if (!deleting && cIdx < word.length) { cIdx++; setTimeout(tick, 40); }
      else if (!deleting && cIdx === word.length) { deleting = true; setTimeout(tick, 1800); }
      else if (deleting && cIdx > 0) { cIdx--; setTimeout(tick, 22); }
      else { deleting = false; pIdx = (pIdx + 1) % phrases.length; setTimeout(tick, 320); }
    }
    tick();
  }

  // ========== VIEW 1: LEARN ==========
  function renderLearn() {
    const total = state.commands.length || 72;
    const learnedCount = state.user.learned.filter((id) => state.commands.some((c) => c.id === id)).length;
    const pct = total ? Math.round((learnedCount / total) * 100) : 0;

    $('#heroStreakLabel').textContent = `Mastery · ${state.user.streakDays || 1}d streak · ${computeXP()} XP`;
    $('#heroProgressText').textContent = `${learnedCount} / ${total} learned (${pct}%)`;
    $('#heroProgressFill').style.width = `${pct}%`;

    const grid = $('#trackGrid');
    if (!state.concepts || !grid) return;

    grid.innerHTML = state.concepts.roadmaps
      .map((track) => {
        const trackCmds = state.commands.filter((c) => c.level === track.level);
        const done = trackCmds.filter((c) => state.user.learned.includes(c.id)).length;
        const tPct = trackCmds.length ? Math.round((done / trackCmds.length) * 100) : 0;
        const badgeCls = track.level === 'beginner' ? 'badge-beginner' : track.level === 'intermediate' ? 'badge-intermediate' : 'badge-advanced';

        return `
          <article class="track-card ${esc(track.color)}">
            <div class="track-top">
              <span class="badge ${badgeCls}">${esc(capitalize(track.level))} · ${trackCmds.length} cmds</span>
              <span class="badge badge-neutral">${esc(track.duration)}</span>
            </div>
            <h3>${esc(track.title)}</h3>
            <p class="track-sub">${esc(track.subtitle)}</p>
            <p class="track-desc">${esc(track.summary)}</p>
            <ul class="track-goals">${track.goals.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>
            <div class="concept-callout">
              <strong>Key Mental Model: ${esc(track.coreConcept.title)}</strong>
              ${esc(track.coreConcept.body)}
            </div>
            <div class="track-footer">
              <div>
                <div class="hero-progress-meta"><span>Progress</span><strong>${done} / ${trackCmds.length} (${tPct}%)</strong></div>
                <div class="progress-track"><div class="progress-fill ${esc(track.color)}" style="width: ${tPct}%"></div></div>
              </div>
              <button class="btn ${track.level === 'beginner' ? 'btn-primary' : 'btn-secondary'}" type="button" data-open-level="${esc(track.level)}">
                Explore ${esc(capitalize(track.level))} →
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // ========== VIEW 2: COMMANDS ==========
  function renderCategoryChips() {
    const levelPool = state.filters.level === 'all'
      ? state.commands
      : state.commands.filter((c) => c.level === state.filters.level);
    const categories = ['All', ...Array.from(new Set(levelPool.map((c) => c.category)))];
    if (state.filters.category !== 'all' && !categories.includes(state.filters.category)) {
      state.filters.category = 'all';
    }
    $('#categoryChips').innerHTML = categories
      .map((cat) => {
        const val = cat === 'All' ? 'all' : cat;
        return `<button class="cat-chip ${state.filters.category === val ? 'active' : ''}" type="button" data-category="${esc(val)}">${esc(cat)}</button>`;
      })
      .join('');
    requestAnimationFrame(() => updateAllScrollControls());
  }

  function renderTranslatorHint(query) {
    const box = $('#searchTranslatorHint');
    if (!query || !state.concepts?.translator) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    const q = query.trim().toLowerCase();
    const qFirst = q.split(/\s+/)[0];
    if (qFirst.length < 2) {
      box.classList.add('hidden');
      return;
    }
    const match = state.concepts.translator.find((t) => {
      const fromLower = t.from.toLowerCase();
      const fromFirst = fromLower.split(/\s+/)[0];
      return fromLower === q || fromFirst === qFirst || (qFirst.length >= 3 && fromLower.startsWith(q));
    });
    if (!match) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    box.innerHTML = `
      <div class="translator-inline-main">
        <span class="badge badge-sky">${esc(match.shell)} → PowerShell</span>
        <code>${esc(match.from)}</code>
        <span class="translator-arrow">→</span>
        <code class="inline-code">${esc(match.ps)}</code>
      </div>
      <div class="card-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-copy="${esc(match.ps)}">Copy</button>
        ${match.cmdId ? `<button class="btn btn-primary btn-sm" type="button" data-open-cmd="${esc(match.cmdId)}">Details</button>` : ''}
      </div>
    `;
  }

  function renderCommandCard(cmd) {
    const isLearned = state.user.learned.includes(cmd.id);
    const isBookmarked = state.user.bookmarks.includes(cmd.id);
    const snippet = cmd.examples[0]?.command || cmd.syntax[0] || cmd.name;
    const platBadge = cmd.platform === 'windows'
      ? '<span class="badge badge-win">Win</span>'
      : '<span class="badge badge-xplat">PS7+</span>';
    const aliasesHtml = cmd.aliases.length
      ? `Alias: ${cmd.aliases.slice(0, 3).map((a) => `<code>${esc(a)}</code>`).join('')}`
      : `<span>${esc(cmd.category)}</span>`;

    return `
      <article class="cmd-card ${isLearned ? 'is-learned' : ''}" data-cmd-id="${esc(cmd.id)}" tabindex="0" role="button" aria-label="Open details for ${esc(cmd.name)}">
        <div class="cmd-card-head">
          <h3 class="cmd-name">${formatVerbNoun(cmd.name)}</h3>
          <div class="cmd-badges">
            <span class="badge badge-${esc(cmd.level)}">${esc(capitalize(cmd.level))}</span>
            <span class="badge badge-${esc(cmd.safety)}">${esc(getSafetyLabel(cmd.safety))}</span>
            ${platBadge}
          </div>
        </div>
        <p class="cmd-synopsis">${esc(cmd.synopsis)}</p>
        <div class="cmd-snippet">${esc(snippet.split('\n')[0])}</div>
        <div class="cmd-card-foot">
          <div class="alias-inline">${aliasesHtml}</div>
          <div class="card-actions">
            <button class="mini-btn" type="button" data-card-copy="${esc(snippet)}" title="Copy example" aria-label="Copy example">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
            </button>
            <button class="mini-btn ${isBookmarked ? 'active-bookmark' : ''}" type="button" data-card-bookmark="${esc(cmd.id)}" title="Bookmark" aria-label="Bookmark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
            </button>
            <button class="mini-btn ${isLearned ? 'active-learned' : ''}" type="button" data-card-learned="${esc(cmd.id)}" title="${isLearned ? 'Learned' : 'Mark learned'}" aria-label="Mark learned">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderCommandsView() {
    $('#countAll').textContent = state.commands.length;
    $('#countBeginner').textContent = state.commands.filter((c) => c.level === 'beginner').length;
    $('#countIntermediate').textContent = state.commands.filter((c) => c.level === 'intermediate').length;
    $('#countAdvanced').textContent = state.commands.filter((c) => c.level === 'advanced').length;

    $$('.level-tab').forEach((btn) => btn.classList.toggle('active', btn.dataset.level === state.filters.level));
    $('#searchInput').value = state.filters.q;
    $('#clearSearchBtn').classList.toggle('hidden', !state.filters.q);
    $('#safetySelect').value = state.filters.safety;
    $('#platformSelect').value = state.filters.platform;

    renderCategoryChips();
    renderTranslatorHint(state.filters.q);

    const filtered = getFilteredCommands();
    $('#resultCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'command' : 'commands'}`;
    const grid = $('#commandGrid');
    const empty = $('#emptyCommands');
    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
    } else {
      empty.classList.add('hidden');
      grid.innerHTML = filtered.map(renderCommandCard).join('');
    }
  }

  // ========== INTERACTIVE COMMAND BUILDER ==========
  function buildCommandString(cmd) {
    const tokens = [cmd.name];
    for (const p of cmd.parameters) {
      const entry = state.builderState[p.name];
      if (!entry || !entry.enabled) continue;
      if (p.type.toLowerCase() === 'switch') {
        tokens.push(p.name);
      } else {
        const val = (entry.value || '').trim();
        if (val) {
          const needsQuotes = /\s/.test(val) && !/^["'].*["']$/.test(val);
          tokens.push(`${p.name} ${needsQuotes ? `"${val}"` : val}`);
        } else {
          tokens.push(`${p.name} <value>`);
        }
      }
    }
    return tokens.join(' ');
  }

  function placeholderForParam(param) {
    const n = param.name.toLowerCase();
    if (n.includes('filter')) return '*.log';
    if (n.includes('path')) return 'notes.txt';
    if (n.includes('destination')) return 'Backup';
    if (n.includes('newname')) return 'renamed.txt';
    if (n.includes('pattern')) return 'ERROR';
    if (n.includes('format')) return 'yyyy-MM-dd';
    if (n.includes('port')) return '443';
    if (n.includes('computer')) return 'example.com';
    if (n.includes('algorithm')) return 'SHA256';
    if (n.includes('first') || n.includes('tail') || n.includes('maxevents')) return '5';
    if (n.includes('noun')) return 'Service';
    if (n.includes('verb')) return 'Get';
    if (n.includes('name')) return 'Spooler';
    if (n.includes('itemtype')) return 'Directory';
    if (n.includes('value')) return 'Hello PowerShell';
    if (n.includes('addressfamily')) return 'IPv4';
    return 'value';
  }

  function renderBuilderSection(cmd) {
    if (!cmd.parameters.length) return '';
    const built = buildCommandString(cmd);
    const tryable = Boolean(cmd.examples.some((e) => e.tryable));
    return `
      <div class="detail-section">
        <h3>Interactive Command Builder</h3>
        <div class="builder-box">
          <div class="builder-params">
            ${cmd.parameters.slice(0, 6).map((p) => {
              const isSwitch = p.type.toLowerCase() === 'switch';
              const st = state.builderState[p.name] || { enabled: false, value: '' };
              return `
                <div class="builder-row">
                  <label class="builder-toggle">
                    <input type="checkbox" data-builder-toggle="${esc(p.name)}" ${st.enabled ? 'checked' : ''} />
                    <span>${esc(p.name)}</span>
                  </label>
                  ${isSwitch
                    ? `<span style="font-size:0.74rem;color:var(--text-dim);">Switch flag</span>`
                    : `<input class="builder-val" type="text" data-builder-val="${esc(p.name)}" placeholder="${esc(placeholderForParam(p))}" value="${esc(st.value)}" />`}
                </div>
              `;
            }).join('')}
          </div>
          <div class="code-block">
            <div class="code-block-head">
              <span>Live Built Command</span>
              <div class="code-actions">
                ${tryable ? `<button class="copy-pill try-pill" type="button" id="builderTryBtn">Try in Lab</button>` : ''}
                <button class="copy-pill" type="button" id="builderCopyBtn">Copy</button>
              </div>
            </div>
            <pre id="builderOutput">${esc(built)}</pre>
          </div>
        </div>
      </div>
    `;
  }

  // ========== COMMAND DETAIL MODAL ==========
  function openCommandDrawer(id, { pushHash = true } = {}) {
    const cmd = state.commands.find((c) => c.id === id);
    if (!cmd) return;
    if (!state.activeCommandId && !state.paletteOpen) rememberFocus();
    state.activeCommandId = id;
    state.builderState = {};
    // Seed sensible defaults for required params
    cmd.parameters.slice(0, 6).forEach((p) => {
      state.builderState[p.name] = {
        enabled: p.required,
        value: p.required ? placeholderForParam(p) : ''
      };
    });

    if (pushHash) {
      history.replaceState(null, '', `#commands/${encodeURIComponent(id)}`);
    }

    const isLearned = state.user.learned.includes(id);
    const isBookmarked = state.user.bookmarks.includes(id);

    $('#drawerTitle').innerHTML = formatVerbNoun(cmd.name);
    $('#drawerBadges').innerHTML = `
      <span class="badge badge-${esc(cmd.level)}">${esc(capitalize(cmd.level))}</span>
      <span class="badge badge-${esc(cmd.safety)}">${esc(getSafetyLabel(cmd.safety))}</span>
      <span class="badge ${cmd.platform === 'windows' ? 'badge-win' : 'badge-xplat'}">${cmd.platform === 'windows' ? 'Windows Only' : 'Cross-Platform'}</span>
      <span class="badge badge-neutral">PS ${esc(cmd.version)}</span>
      ${cmd.requiresAdmin ? '<span class="badge badge-admin">Requires Admin</span>' : ''}
    `;

    $('#drawerBookmarkBtn').classList.toggle('active-bookmark', isBookmarked);
    const learnedBtn = $('#drawerLearnedBtn');
    learnedBtn.classList.toggle('active', isLearned);
    learnedBtn.textContent = isLearned ? '✓ Learned' : 'Mark Learned';

    const safetyHtml = cmd.safetyNote
      ? `<div class="safety-alert"><strong>⚠ Safety Note:</strong> ${formatRichText(cmd.safetyNote)}</div>`
      : '';

    const platformHtml = cmd.platformNote
      ? `<div class="platform-note"><strong>Cross-Platform Note:</strong> ${formatRichText(cmd.platformNote)}</div>`
      : '';

    const aliasesHtml = cmd.aliases.length
      ? `<div class="related-row">${cmd.aliases.map((a) => `<span class="badge badge-neutral" style="font-family:var(--font-mono);font-size:0.8rem;">${esc(a)}</span>`).join('')}</div>`
      : `<p class="detail-desc">No default aliases (always use the full cmdlet name).</p>`;

    const syntaxHtml = cmd.syntax
      .map(
        (syn) => `
          <div class="code-block">
            <div class="code-block-head"><span>Syntax</span><button class="copy-pill" type="button" data-copy="${esc(syn)}">Copy</button></div>
            <pre>${esc(syn)}</pre>
          </div>
        `
      )
      .join('');

    const paramsHtml = cmd.parameters.length
      ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Parameter</th><th>Type</th><th>Req / Pipe</th><th>Description</th></tr></thead>
            <tbody>
              ${cmd.parameters.map((p) => `
                <tr>
                  <td><code>${esc(p.name)}</code></td>
                  <td>${esc(p.type)}</td>
                  <td>${p.required ? '<strong>Required</strong>' : 'Optional'}${p.pipeline ? ' · Pipe' : ''}</td>
                  <td>${formatRichText(p.description)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `
      : `<p class="detail-desc">This cmdlet takes no required or custom parameters.</p>`;

    const examplesHtml = cmd.examples
      .map(
        (ex) => `
          <div class="example-card">
            <h4>${esc(ex.title)}</h4>
            <p>${formatRichText(ex.explanation)}</p>
            <div class="code-block">
              <div class="code-block-head">
                <span>PowerShell</span>
                <div class="code-actions">
                  ${ex.tryable ? `<button class="copy-pill try-pill" type="button" data-try-lab="${esc(ex.command)}">Try in Lab</button>` : ''}
                  <button class="copy-pill" type="button" data-copy="${esc(ex.command)}">Copy</button>
                </div>
              </div>
              <pre>${esc(ex.command)}</pre>
              ${ex.output ? `<div class="output-box"><span class="output-label">Output Preview</span>${esc(ex.output)}</div>` : ''}
            </div>
            ${renderPipelineViz(ex.command)}
          </div>
        `
      )
      .join('');

    const relatedHtml = cmd.related
      .map((relId) => state.commands.find((c) => c.id === relId))
      .filter(Boolean)
      .map((rel) => `<button class="related-chip" type="button" data-open-cmd="${esc(rel.id)}">${esc(rel.name)}</button>`)
      .join('');

    $('#drawerBody').innerHTML = `
      <div class="detail-section">
        <p class="detail-synopsis">${formatRichText(cmd.synopsis)}</p>
        <p class="detail-desc">${formatRichText(cmd.description)}</p>
      </div>
      ${safetyHtml}
      ${platformHtml}
      <div class="detail-section"><h3>Syntax</h3>${syntaxHtml}</div>
      ${renderBuilderSection(cmd)}
      <div class="detail-section"><h3>Aliases</h3>${aliasesHtml}</div>
      <div class="detail-section"><h3>Parameters</h3>${paramsHtml}</div>
      <div class="detail-section"><h3>Real-World Examples</h3>${examplesHtml}</div>
      <div class="detail-section">
        <h3>Pro Tips &amp; Best Practices</h3>
        <ul class="bullet-list tips">${cmd.tips.map((t) => `<li>${formatRichText(t)}</li>`).join('')}</ul>
      </div>
      <div class="detail-section">
        <h3>Common Mistakes</h3>
        <ul class="bullet-list mistakes">${cmd.mistakes.map((m) => `<li>${formatRichText(m)}</li>`).join('')}</ul>
      </div>
      ${relatedHtml ? `<div class="detail-section"><h3>Related Commands</h3><div class="related-row">${relatedHtml}</div></div>` : ''}
    `;

    const idx = state.commands.findIndex((c) => c.id === id);
    $('#drawerPrevBtn').disabled = idx <= 0;
    $('#drawerNextBtn').disabled = idx >= state.commands.length - 1;

    const backdrop = $('#drawerBackdrop');
    backdrop.classList.remove('hidden');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('#drawerBody').scrollTop = 0;
    $('#drawerCloseBtn').focus();
  }

  function closeCommandDrawer() {
    const backdrop = $('#drawerBackdrop');
    backdrop.classList.add('hidden');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    state.activeCommandId = null;
    if (window.location.hash.startsWith('#commands/')) {
      history.replaceState(null, '', `#${state.view}`);
    }
    restoreFocus();
  }

  function toggleBookmark(id) {
    const idx = state.user.bookmarks.indexOf(id);
    if (idx >= 0) {
      state.user.bookmarks.splice(idx, 1);
      toast('Removed from bookmarks');
    } else {
      state.user.bookmarks.push(id);
      toast('Saved to bookmarks');
    }
    saveUserState();
    if (state.view === 'commands') renderCommandsView();
    if (state.view === 'saved') renderSaved();
    if (state.activeCommandId === id) {
      $('#drawerBookmarkBtn').classList.toggle('active-bookmark', state.user.bookmarks.includes(id));
    }
  }

  function toggleLearned(id) {
    const idx = state.user.learned.indexOf(id);
    if (idx >= 0) {
      state.user.learned.splice(idx, 1);
      toast('Marked as unlearned');
    } else {
      state.user.learned.push(id);
      recordDailyActivity(10);
      toast('Marked as learned! (+10 XP)');
    }
    saveUserState();
    if (state.view === 'learn') renderLearn();
    if (state.view === 'commands') renderCommandsView();
    if (state.view === 'saved') renderSaved();
    if (state.activeCommandId === id) {
      const active = state.user.learned.includes(id);
      const btn = $('#drawerLearnedBtn');
      btn.classList.toggle('active', active);
      btn.textContent = active ? '✓ Learned' : 'Mark Learned';
    }
  }

  // ========== VIEW 3: INTERACTIVE LAB ==========
  function appendTermEntry(html, cls = 'term-entry-out') {
    const out = $('#terminalOutput');
    const div = document.createElement('div');
    div.className = `term-entry ${cls}`;
    div.innerHTML = html;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }

  function initLab() {
    if (!window.PSLab) return;
    labEngine = window.PSLab.createLabEngine(() => state.commands);
    $('#terminalPrompt').textContent = labEngine.getPrompt();
    $('#terminalOutput').innerHTML = '';
    appendTermEntry(
      `PowerShell 7 Practice Sandbox (Offline Ready)\nSupports <span style="color:#7dd3fc">$variables</span>, <span style="color:#7dd3fc">Where-Object { $_... }</span>, pipes, and live Error Coach tips.\nType <span style="color:#7dd3fc">help</span> to list all supported commands.`,
      'term-entry-info'
    );
  }

  function runLabCommand(cmdString) {
    if (!labEngine) initLab();
    const cleaned = cmdString.trim();
    if (!cleaned) return;
    state.termHistory.unshift(cleaned);
    state.termHistoryIdx = -1;

    const promptBefore = labEngine.getPrompt();
    const result = labEngine.execute(cleaned);

    if (result.type === 'clear') {
      $('#terminalOutput').innerHTML = '';
    } else {
      const outCls = result.type === 'error' ? 'term-entry-err' : result.type === 'info' ? 'term-entry-info' : 'term-entry-out';
      appendTermEntry(
        `<div class="term-entry-cmd"><span class="t-prompt">${esc(promptBefore)}</span> ${esc(cleaned)}</div>` +
        (result.text ? `<div class="${outCls}">${esc(result.text)}</div>` : ''),
        ''
      );
    }

    $('#terminalPrompt').textContent = labEngine.getPrompt();
    checkChallengesAndMissions(cleaned);
  }

  function checkChallengesAndMissions(cmdString) {
    let updated = false;
    if (state.concepts?.challenges) {
      for (const ch of state.concepts.challenges) {
        if (state.user.completedChallenges.includes(ch.id)) continue;
        if (new RegExp(ch.matchPattern, 'i').test(cmdString)) {
          state.user.completedChallenges.push(ch.id);
          recordDailyActivity(25);
          toast(`Challenge complete: ${ch.title}! (+25 XP)`);
          appendTermEntry(`✓ Challenge Completed: ${esc(ch.title)}`, 'term-entry-ok');
          updated = true;
        }
      }
    }
    if (state.concepts?.missions) {
      if (!Array.isArray(state.user.completedMissionSteps)) state.user.completedMissionSteps = [];
      for (const mis of state.concepts.missions) {
        mis.steps.forEach((step, idx) => {
          const stepKey = `${mis.id}:${idx}`;
          if (state.user.completedMissionSteps.includes(stepKey)) return;
          if (new RegExp(step.matchPattern, 'i').test(cmdString)) {
            state.user.completedMissionSteps.push(stepKey);
            recordDailyActivity(20);
            toast(`Mission step done: ${step.label}! (+20 XP)`);
            appendTermEntry(`✓ Mission Step [${esc(mis.title)}]: ${esc(step.label)}`, 'term-entry-ok');
            updated = true;
          }
        });
      }
    }
    if (updated) {
      saveUserState();
      renderLabSidebar();
    }
  }

  function renderLabSidebar() {
    if (state.concepts?.missions) {
      const doneSteps = state.user.completedMissionSteps || [];
      let completedMissions = 0;
      $('#missionList').innerHTML = state.concepts.missions
        .map((mis) => {
          const stepCount = mis.steps.length;
          const stepDone = mis.steps.filter((_, i) => doneSteps.includes(`${mis.id}:${i}`)).length;
          const allDone = stepDone === stepCount;
          if (allDone) completedMissions++;
          return `
            <div class="challenge-item ${allDone ? 'completed' : ''}">
              <div class="challenge-head">
                <strong>${allDone ? '✓ ' : ''}${esc(mis.title)}</strong>
                <span class="badge badge-${esc(mis.level)}">${stepDone}/${stepCount}</span>
              </div>
              <p>${esc(mis.description)}</p>
              <div class="mission-steps">
                ${mis.steps.map((st, idx) => {
                  const isDone = doneSteps.includes(`${mis.id}:${idx}`);
                  return `
                    <div class="mission-step ${isDone ? 'done' : ''}">
                      <span>${isDone ? '✓' : `${idx + 1}.`} ${esc(st.label)}</span>
                      <button class="cmd-chip" type="button" data-run="${esc(st.sampleCommand)}">Run</button>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        })
        .join('');
      $('#missionProgress').textContent = `${completedMissions} / ${state.concepts.missions.length}`;
    }

    if (state.concepts?.challenges) {
      const done = state.concepts.challenges.filter((c) => state.user.completedChallenges.includes(c.id)).length;
      $('#challengeProgress').textContent = `${done} / ${state.concepts.challenges.length}`;
      $('#challengeList').innerHTML = state.concepts.challenges
        .map((ch) => {
          const completed = state.user.completedChallenges.includes(ch.id);
          return `
            <div class="challenge-item ${completed ? 'completed' : ''}">
              <div class="challenge-head">
                <strong>${completed ? '✓ ' : ''}${esc(ch.title)}</strong>
                <span class="badge badge-${esc(ch.level)}">${esc(capitalize(ch.level))}</span>
              </div>
              <p>${esc(ch.task)}</p>
              <div class="challenge-actions">
                <span class="hint-text">${esc(ch.hint)}</span>
                <button class="cmd-chip" type="button" data-run="${esc(ch.sampleCommand)}">Run</button>
              </div>
            </div>
          `;
        })
        .join('');
    }
  }

  // ========== VIEW 4: GUIDE & PRACTICE ==========
  function renderGuide() {
    $$('[data-guide-sub]').forEach((btn) => btn.classList.toggle('active', btn.dataset.guideSub === state.guideSub));
    ['Cheatsheet', 'Translator', 'Recipes', 'Flashcards', 'Quiz'].forEach((name) => {
      $(`#guide${name}`).classList.toggle('hidden', state.guideSub !== name.toLowerCase());
    });
    if (state.guideSub === 'cheatsheet') renderCheatsheet();
    if (state.guideSub === 'translator') renderTranslator();
    if (state.guideSub === 'recipes') renderRecipes();
    if (state.guideSub === 'flashcards') renderFlashcards();
    if (state.guideSub === 'quiz') renderQuiz();
  }

  function renderCheatsheet() {
    const cs = state.concepts?.cheatSheet;
    if (!cs) return;
    $('#guideCheatsheet').innerHTML = `
      <div class="sheet-grid">
        <div class="panel-card">
          <div class="panel-head"><h3>Approved Verb-Noun Patterns</h3></div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Verb</th><th>Purpose</th><th>Example</th></tr></thead>
          <tbody>${cs.verbs.map((v) => `<tr><td><code>${esc(v.verb)}</code></td><td>${esc(v.purpose)}</td><td><code>${esc(v.example)}</code></td></tr>`).join('')}</tbody></table></div>
        </div>
        <div class="panel-card">
          <div class="panel-head"><h3>Comparison &amp; Logic Operators</h3></div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Operator</th><th>Meaning</th><th>Example</th></tr></thead>
          <tbody>${cs.operators.map((o) => `<tr><td><code>${esc(o.op)}</code></td><td>${esc(o.meaning)}</td><td><code>${esc(o.example)}</code></td></tr>`).join('')}</tbody></table></div>
        </div>
        <div class="panel-card">
          <div class="panel-head"><h3>Essential Automatic Variables</h3></div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Variable</th><th>What it Holds</th></tr></thead>
          <tbody>${cs.variables.map((v) => `<tr><td><code>${esc(v.name)}</code></td><td>${esc(v.desc)}</td></tr>`).join('')}</tbody></table></div>
        </div>
        <div class="panel-card">
          <div class="panel-head"><h3>PowerShell Terminal Shortcuts</h3></div>
          <div class="table-wrap"><table class="data-table"><thead><tr><th>Shortcut</th><th>Action</th></tr></thead>
          <tbody>${cs.shortcuts.map((s) => `<tr><td><code>${esc(s.keys)}</code></td><td>${esc(s.action)}</td></tr>`).join('')}</tbody></table></div>
        </div>
      </div>
    `;
  }

  function renderTranslator() {
    const list = state.concepts?.translator || [];
    const q = state.translatorQuery.trim().toLowerCase();
    const filtered = q ? list.filter((t) => `${t.from} ${t.shell} ${t.ps} ${t.note}`.toLowerCase().includes(q)) : list;
    $('#guideTranslator').innerHTML = `
      <div class="filter-panel">
        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="translatorSearch" type="search" value="${esc(state.translatorQuery)}" placeholder="Filter Bash/CMD commands (e.g. ls, grep, curl, rm, ipconfig)…" autocomplete="off" />
        </div>
      </div>
      <div class="translator-grid">
        ${filtered.map((t) => `
          <article class="trans-card">
            <div class="trans-pair">
              <div class="trans-row src"><span>${esc(t.from)}</span><span class="trans-tag">${esc(t.shell)}</span></div>
              <div class="trans-row"><span>${esc(t.ps)}</span><span class="trans-tag" style="color:#7dd3fc;">PowerShell</span></div>
            </div>
            <p class="detail-desc" style="font-size:0.82rem;">${formatRichText(t.note)}</p>
            <div class="card-actions" style="justify-content:flex-end;margin-top:auto;">
              <button class="btn btn-secondary btn-sm" type="button" data-copy="${esc(t.ps)}">Copy</button>
              ${t.cmdId ? `<button class="btn btn-primary btn-sm" type="button" data-open-cmd="${esc(t.cmdId)}">Cmdlet Details</button>` : ''}
            </div>
          </article>
        `).join('')}
      </div>
    `;
    $('#translatorSearch').addEventListener('input', (e) => {
      state.translatorQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderTranslator();
      const input = $('#translatorSearch');
      input.focus();
      input.setSelectionRange(pos, pos);
    });
  }

  function renderRecipes() {
    const list = state.concepts?.recipes || [];
    $('#guideRecipes').innerHTML = `
      <div class="recipe-grid">
        ${list.map((rec) => `
          <article class="recipe-card">
            <div class="cmd-card-head">
              <h3 style="margin:0;font-size:0.98rem;">${esc(rec.title)}</h3>
              <div class="cmd-badges">
                <span class="badge badge-${esc(rec.level)}">${capitalize(rec.level)}</span>
                <span class="badge ${rec.platform === 'windows' ? 'badge-win' : 'badge-xplat'}">${rec.platform === 'windows' ? 'Win' : 'PS7+'}</span>
              </div>
            </div>
            <p class="detail-desc" style="font-size:0.84rem;">${formatRichText(rec.explanation)}</p>
            <div class="code-block">
              <div class="code-block-head">
                <span>${esc(rec.category)}</span>
                <div class="code-actions">
                  ${rec.tryable ? `<button class="copy-pill try-pill" type="button" data-try-lab="${esc(rec.command)}">Try in Lab</button>` : ''}
                  <button class="copy-pill" type="button" data-copy="${esc(rec.command)}">Copy</button>
                </div>
              </div>
              <pre>${esc(rec.command)}</pre>
            </div>
            ${renderPipelineViz(rec.command)}
            <div class="related-row" style="margin-top:auto;">
              ${rec.cmdIds.map((cid) => {
                const c = state.commands.find((x) => x.id === cid);
                return c ? `<button class="related-chip" type="button" data-open-cmd="${esc(c.id)}">${esc(c.name)}</button>` : '';
              }).join('')}
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  function buildFlashDeck(shuffle = false) {
    const allCards = [
      ...state.commands.map((c) => ({
        id: `cmd:${c.id}`,
        front: c.name,
        tag: `${capitalize(c.level)} · ${c.category}`,
        back: `${c.synopsis}\n\nExample: ${c.examples[0]?.command || c.syntax[0]}`
      })),
      ...(state.concepts?.cheatSheet?.operators || []).map((o) => ({
        id: `op:${o.op}`,
        front: o.op,
        tag: 'Operator',
        back: `${o.meaning}\n\nExample: ${o.example}`
      }))
    ];
    let deck = allCards;
    if (state.flashMode === 'review') {
      deck = allCards.filter((c) => (state.user.flashcardsReview || []).includes(c.id));
    } else {
      // Spaced repetition: float cards marked "Need Review" to the front
      const rev = new Set(state.user.flashcardsReview || []);
      deck = [...allCards.filter((c) => rev.has(c.id)), ...allCards.filter((c) => !rev.has(c.id))];
    }
    if (shuffle) {
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
    }
    state.flashDeck = deck;
    state.flashIndex = 0;
    state.flashFlipped = false;
  }

  function renderFlashcards() {
    if (!state.flashDeck.length && state.flashMode === 'all') buildFlashDeck(false);
    const deck = state.flashDeck;
    const revCount = (state.user.flashcardsReview || []).length;
    const knownCount = (state.user.flashcardsKnown || []).length;

    const header = `
      <div class="flashcard-controls">
        <div class="card-actions">
          <button class="btn btn-sm ${state.flashMode === 'all' ? 'btn-primary' : 'btn-secondary'}" type="button" data-flash-mode="all">All (${state.commands.length + (state.concepts?.cheatSheet?.operators?.length || 0)})</button>
          <button class="btn btn-sm ${state.flashMode === 'review' ? 'btn-primary' : 'btn-secondary'}" type="button" data-flash-mode="review">Review (${revCount})</button>
        </div>
        <div class="card-actions">
          <span class="badge badge-safe">Known: ${knownCount}</span>
          <button class="btn btn-secondary btn-sm" type="button" id="flashShuffleBtn">Shuffle</button>
        </div>
      </div>
    `;

    if (!deck.length) {
      $('#guideFlashcards').innerHTML = `
        <div class="flashcard-wrap">
          ${header}
          <div class="empty-state"><h3>Review queue is clear!</h3><p>You have no cards marked for review right now.</p><button class="btn btn-primary" type="button" data-flash-mode="all">Practice All Cards</button></div>
        </div>
      `;
      return;
    }

    const card = deck[state.flashIndex % deck.length];
    $('#guideFlashcards').innerHTML = `
      <div class="flashcard-wrap">
        ${header}
        <div class="flashcard" id="flashcardSurface" role="button" tabindex="0" aria-label="Flip flashcard">
          <span class="badge badge-sky">${esc(card.tag)} · ${(state.flashIndex % deck.length) + 1}/${deck.length}</span>
          ${state.flashFlipped
            ? `<div class="flashcard-back-text" style="white-space:pre-line;">${esc(card.back)}</div>`
            : `<div class="flashcard-front-term">${esc(card.front)}</div><span class="hint-text">Tap card or press Space to reveal answer</span>`}
        </div>
        <div class="flashcard-actions">
          <button class="btn btn-danger-ghost" type="button" data-flash-rate="review">Need Review</button>
          <button class="btn btn-learned active" type="button" data-flash-rate="known">Got It ✓</button>
        </div>
      </div>
    `;
  }

  function renderQuiz() {
    const quizzes = state.concepts?.quizzes;
    if (!quizzes) return;
    const questions = quizzes[state.quizLevel] || [];
    const best = state.user.quizBest[state.quizLevel];

    const levelBar = `
      <div class="quiz-level-bar">
        ${['beginner', 'intermediate', 'advanced']
          .map((lvl) => {
            const score = state.user.quizBest[lvl];
            return `<button class="btn btn-sm ${state.quizLevel === lvl ? 'btn-primary' : 'btn-secondary'}" type="button" data-quiz-level="${lvl}">
              ${capitalize(lvl)}${score !== null ? ` (${score}/5)` : ''}
            </button>`;
          })
          .join('')}
      </div>
    `;

    if (state.quizIndex >= questions.length) {
      const prevBest = best === null ? 0 : best;
      if (state.quizScore > prevBest) {
        state.user.quizBest[state.quizLevel] = state.quizScore;
        recordDailyActivity(30);
      }
      $('#guideQuiz').innerHTML = `
        ${levelBar}
        <div class="quiz-card quiz-summary">
          <span class="badge badge-${state.quizLevel}">${capitalize(state.quizLevel)} Quiz Complete</span>
          <div class="quiz-score-big">${state.quizScore} / ${questions.length}</div>
          <p class="detail-desc" style="margin-bottom:18px;">
            ${state.quizScore === questions.length ? 'Perfect score! You nailed every concept.' : 'Nice work! Review missed explanations and retake to hit 5/5.'}
          </p>
          <button class="btn btn-primary" type="button" id="quizRetryBtn">Retake Quiz</button>
        </div>
      `;
      return;
    }

    const q = questions[state.quizIndex];
    $('#guideQuiz').innerHTML = `
      ${levelBar}
      <div class="quiz-card">
        <div class="panel-head" style="margin-bottom:4px;">
          <span class="badge badge-${state.quizLevel}">${capitalize(state.quizLevel)} · Question ${state.quizIndex + 1} of ${questions.length}</span>
          <span class="result-pill">Score: ${state.quizScore}</span>
        </div>
        <h3 class="quiz-q">${esc(q.q)}</h3>
        <div class="quiz-options">${q.options.map((opt, idx) => `<button class="quiz-option" type="button" data-quiz-opt="${idx}">${esc(opt)}</button>`).join('')}</div>
        <div id="quizFeedbackWrap"></div>
      </div>
    `;
  }

  // ========== VIEW 5: SAVED / PROGRESS ==========
  function renderSaved() {
    const total = state.commands.length || 72;
    const learned = state.user.learned.filter((id) => state.commands.some((c) => c.id === id)).length;
    const bookmarkedCmds = state.commands.filter((c) => state.user.bookmarks.includes(c.id));
    const challengesDone = state.user.completedChallenges.length;
    const quizBestSum = ['beginner', 'intermediate', 'advanced'].reduce((acc, l) => acc + (state.user.quizBest[l] || 0), 0);
    const xp = computeXP();

    $('#statsGrid').innerHTML = `
      <div class="stat-card"><div class="stat-label">Commands Learned</div><div class="stat-value emerald">${learned}/${total}</div></div>
      <div class="stat-card"><div class="stat-label">Daily Streak</div><div class="stat-value amber">${state.user.streakDays || 1} day${(state.user.streakDays || 1) === 1 ? '' : 's'}</div></div>
      <div class="stat-card"><div class="stat-label">Lab Challenges</div><div class="stat-value sky">${challengesDone}/${state.concepts?.challenges?.length || 9}</div></div>
      <div class="stat-card"><div class="stat-label">Quiz Best Total</div><div class="stat-value violet">${quizBestSum}/15</div></div>
    `;

    $('#xpBadge').textContent = `${xp} XP`;
    const milestones = [
      { icon: '🚀', title: 'First Step', desc: 'Learn 1 command', ok: learned >= 1 },
      { icon: '⚡', title: 'Pipeline Pilot', desc: 'Complete 2 challenges', ok: challengesDone >= 2 },
      { icon: '🎓', title: 'Quiz Ace', desc: 'Score 5/5 on any quiz', ok: Object.values(state.user.quizBest).some((s) => s === 5) },
      { icon: '🏆', title: 'Shell Master', desc: 'Learn 30+ commands', ok: learned >= 30 }
    ];
    $('#milestoneBadges').innerHTML = milestones
      .map((m) => `<div class="milestone-card ${m.ok ? 'unlocked' : ''}"><div class="milestone-icon">${m.icon}</div><strong>${m.title}</strong><span>${m.desc}</span></div>`)
      .join('');

    $('#levelProgressList').innerHTML = ['beginner', 'intermediate', 'advanced']
      .map((lvl) => {
        const list = state.commands.filter((c) => c.level === lvl);
        const done = list.filter((c) => state.user.learned.includes(c.id)).length;
        const pct = list.length ? Math.round((done / list.length) * 100) : 0;
        const color = lvl === 'beginner' ? 'emerald' : lvl === 'intermediate' ? 'sky' : 'violet';
        return `<div class="lvl-prog-row"><div class="lvl-prog-meta"><strong>${capitalize(lvl)} Level</strong><span>${done} / ${list.length} (${pct}%)</span></div><div class="progress-track"><div class="progress-fill ${color}" style="width:${pct}%"></div></div></div>`;
      })
      .join('');

    const hasSw = 'serviceWorker' in navigator && Boolean(navigator.serviceWorker.controller);
    $('#pwaStatusBadge').textContent = navigator.onLine ? (hasSw ? 'Cached & Ready Offline' : 'Online') : 'Offline Active';
    $('#pwaStatusGrid').innerHTML = `
      <div class="pwa-stat"><span>Connection</span><strong>${navigator.onLine ? 'Online' : 'Offline'}</strong></div>
      <div class="pwa-stat"><span>Service Worker</span><strong>${hasSw ? 'Active' : 'Registering'}</strong></div>
      <div class="pwa-stat"><span>Asset Hash</span><strong>${esc(state.assetVersion)}</strong></div>
      <div class="pwa-stat"><span>Cached Cmds</span><strong>${state.commands.length}</strong></div>
    `;

    $('#bookmarkCount').textContent = bookmarkedCmds.length;
    const container = $('#bookmarkedContainer');
    container.innerHTML = bookmarkedCmds.length === 0
      ? `<div class="empty-state"><h3>No bookmarks yet</h3><p>Tap the bookmark icon on any command to keep it handy here—even offline.</p><button class="btn btn-secondary" type="button" data-view="commands">Browse Commands</button></div>`
      : `<div class="command-grid">${bookmarkedCmds.map(renderCommandCard).join('')}</div>`;
  }

  // ========== GLOBAL COMMAND PALETTE (Ctrl+K) ==========
  function openPalette() {
    rememberFocus();
    state.paletteOpen = true;
    state.paletteIdx = 0;
    const modal = $('#paletteModal');
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const input = $('#paletteInput');
    input.value = '';
    renderPaletteResults('');
    setTimeout(() => input.focus(), 10);
  }

  function closePalette() {
    state.paletteOpen = false;
    const modal = $('#paletteModal');
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    if (!state.activeCommandId) {
      document.body.style.overflow = '';
      restoreFocus();
    }
  }

  function renderPaletteResults(query) {
    const q = query.trim().toLowerCase();
    const items = [];

    for (const c of state.commands) {
      if (!q || `${c.name} ${c.aliases.join(' ')} ${c.synopsis} ${c.category}`.toLowerCase().includes(q)) {
        items.push({ type: 'Command', title: c.name, sub: c.synopsis, badge: capitalize(c.level), action: () => openCommandDrawer(c.id) });
      }
    }
    for (const t of state.concepts?.translator || []) {
      if (q && `${t.from} ${t.ps} ${t.shell}`.toLowerCase().includes(q)) {
        items.push({ type: 'Translate', title: `${t.from} → ${t.ps}`, sub: `${t.shell} equivalent`, badge: 'Translator', action: () => { state.guideSub = 'translator'; setView('guide'); } });
      }
    }
    for (const r of state.concepts?.recipes || []) {
      if (!q || `${r.title} ${r.command} ${r.category}`.toLowerCase().includes(q)) {
        items.push({ type: 'Recipe', title: r.title, sub: r.command, badge: 'Recipe', action: () => { state.guideSub = 'recipes'; setView('guide'); } });
      }
    }
    if (!q || 'quiz flashcards translator recipes cheat sheet lab'.includes(q)) {
      items.push(
        { type: 'Jump', title: 'Interactive Practice Lab', sub: 'Run variables, pipelines & guided missions', badge: 'Lab', action: () => setView('lab') },
        { type: 'Jump', title: 'Bash / CMD → PowerShell Translator', sub: 'Look up Linux & CMD equivalents', badge: 'Guide', action: () => { state.guideSub = 'translator'; setView('guide'); } },
        { type: 'Jump', title: 'Spaced-Repetition Flashcards', sub: 'Flip commands & operators', badge: 'Guide', action: () => { state.guideSub = 'flashcards'; setView('guide'); } },
        { type: 'Jump', title: 'Level Knowledge Quizzes', sub: 'Beginner, Intermediate & Advanced', badge: 'Quiz', action: () => { state.guideSub = 'quiz'; setView('guide'); } }
      );
    }

    state.paletteItems = items.slice(0, 14);
    if (state.paletteIdx >= state.paletteItems.length) state.paletteIdx = 0;

    const wrap = $('#paletteResults');
    if (!state.paletteItems.length) {
      wrap.innerHTML = `<div class="palette-empty">No matches for "${esc(query)}"</div>`;
      return;
    }
    wrap.innerHTML = state.paletteItems
      .map((it, i) => `
        <button class="palette-item ${i === state.paletteIdx ? 'selected' : ''}" type="button" data-palette-idx="${i}" role="option">
          <div class="palette-item-main">
            <strong>${esc(it.title)}</strong>
            <span>${esc(it.sub)}</span>
          </div>
          <span class="badge badge-neutral">${esc(it.badge)}</span>
        </button>
      `)
      .join('');
  }

  // ========== PWA ==========
  function initPWA() {
    const updateOnlineUI = () => {
      $('#offlineBadge').classList.toggle('hidden', navigator.onLine);
      if (state.view === 'saved') renderSaved();
    };
    window.addEventListener('online', () => { updateOnlineUI(); toast('Back online'); });
    window.addEventListener('offline', () => { updateOnlineUI(); toast('Offline mode — cached data active'); });
    updateOnlineUI();

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
    });
    window.addEventListener('appinstalled', () => {
      state.deferredInstallPrompt = null;
      toast('PowerShell For All installed!');
    });

    $('#installBtn').addEventListener('click', async () => {
      if (state.deferredInstallPrompt) {
        state.deferredInstallPrompt.prompt();
        const { outcome } = await state.deferredInstallPrompt.userChoice;
        if (outcome === 'accepted') state.deferredInstallPrompt = null;
      } else {
        rememberFocus();
        $('#installModal').classList.remove('hidden');
        $('#installModal').setAttribute('aria-hidden', 'false');
        $('#installModalClose').focus();
      }
    });

    const closeInstallModal = () => {
      $('#installModal').classList.add('hidden');
      $('#installModal').setAttribute('aria-hidden', 'true');
      restoreFocus();
    };
    $('#installModalClose').addEventListener('click', closeInstallModal);
    $('#installModalOk').addEventListener('click', closeInstallModal);
    $('#installModal').addEventListener('click', (e) => { if (e.target.id === 'installModal') closeInstallModal(); });

    if ('serviceWorker' in navigator) {
      const hadControllerOnLoad = Boolean(navigator.serviceWorker.controller);
      window.addEventListener('load', async () => {
        try {
          const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
          if (hadControllerOnLoad && reg.waiting) {
            state.swWaiting = reg.waiting;
            $('#updateBanner').classList.remove('hidden');
          }
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
              if (hadControllerOnLoad && newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                state.swWaiting = newWorker;
                $('#updateBanner').classList.remove('hidden');
              }
            });
          });
        } catch {}
      });
      $('#updateReloadBtn').addEventListener('click', () => {
        if (state.swWaiting) state.swWaiting.postMessage({ type: 'SKIP_WAITING' });
        window.location.reload();
      });
    }
  }

  // ========== EVENT BINDINGS ==========
  function bindEvents() {
    document.addEventListener('click', (e) => {
      const openLevel = e.target.closest('[data-open-level]');
      if (openLevel) {
        state.filters.level = openLevel.dataset.openLevel;
        state.filters.category = 'all';
        setView('commands');
        return;
      }

      const viewBtn = e.target.closest('[data-view]');
      if (viewBtn) {
        if (viewBtn.dataset.guideTab) state.guideSub = viewBtn.dataset.guideTab;
        setView(viewBtn.dataset.view);
        return;
      }

      const viewLink = e.target.closest('[data-view-link]');
      if (viewLink) { e.preventDefault(); setView(viewLink.dataset.viewLink); return; }

      const catChip = e.target.closest('[data-category]');
      if (catChip) { state.filters.category = catChip.dataset.category; renderCommandsView(); return; }

      const levelTab = e.target.closest('.level-tab');
      if (levelTab) { state.filters.level = levelTab.dataset.level; state.filters.category = 'all'; renderCommandsView(); return; }

      const copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) { copyText(copyBtn.dataset.copy); return; }

      if (e.target.id === 'builderCopyBtn') {
        const txt = $('#builderOutput')?.textContent || '';
        copyText(txt, 'Built command copied!');
        return;
      }
      if (e.target.id === 'builderTryBtn') {
        const txt = $('#builderOutput')?.textContent || '';
        closeCommandDrawer();
        setView('lab');
        runLabCommand(txt);
        return;
      }

      const tryLabBtn = e.target.closest('[data-try-lab]');
      if (tryLabBtn) {
        const cmdText = tryLabBtn.dataset.tryLab;
        closeCommandDrawer();
        setView('lab');
        runLabCommand(cmdText);
        return;
      }

      const cardCopy = e.target.closest('[data-card-copy]');
      if (cardCopy) { e.stopPropagation(); copyText(cardCopy.dataset.cardCopy, 'Example copied!'); return; }

      const cardBm = e.target.closest('[data-card-bookmark]');
      if (cardBm) { e.stopPropagation(); toggleBookmark(cardBm.dataset.cardBookmark); return; }

      const cardLearned = e.target.closest('[data-card-learned]');
      if (cardLearned) { e.stopPropagation(); toggleLearned(cardLearned.dataset.cardLearned); return; }

      const cmdCard = e.target.closest('.cmd-card');
      if (cmdCard) { openCommandDrawer(cmdCard.dataset.cmdId); return; }

      const openCmd = e.target.closest('[data-open-cmd]');
      if (openCmd) { openCommandDrawer(openCmd.dataset.openCmd); return; }

      const runBtn = e.target.closest('[data-run]');
      if (runBtn) { runLabCommand(runBtn.dataset.run); return; }

      const guideSub = e.target.closest('[data-guide-sub]');
      if (guideSub) { state.guideSub = guideSub.dataset.guideSub; renderGuide(); return; }

      const flashMode = e.target.closest('[data-flash-mode]');
      if (flashMode) { state.flashMode = flashMode.dataset.flashMode; buildFlashDeck(false); renderFlashcards(); return; }

      if (e.target.id === 'flashShuffleBtn') { buildFlashDeck(true); renderFlashcards(); toast('Deck shuffled'); return; }
      if (e.target.closest('#flashcardSurface')) { state.flashFlipped = !state.flashFlipped; renderFlashcards(); return; }

      const flashRate = e.target.closest('[data-flash-rate]');
      if (flashRate && state.flashDeck.length) {
        const card = state.flashDeck[state.flashIndex % state.flashDeck.length];
        state.user.flashcardsReview = (state.user.flashcardsReview || []).filter((x) => x !== card.id);
        state.user.flashcardsKnown = (state.user.flashcardsKnown || []).filter((x) => x !== card.id);
        if (flashRate.dataset.flashRate === 'review') state.user.flashcardsReview.push(card.id);
        else { state.user.flashcardsKnown.push(card.id); recordDailyActivity(3); }
        saveUserState();
        state.flashIndex++;
        state.flashFlipped = false;
        renderFlashcards();
        return;
      }

      const palItem = e.target.closest('[data-palette-idx]');
      if (palItem) {
        const item = state.paletteItems[Number(palItem.dataset.paletteIdx)];
        if (item) {
          closePalette();
          item.action();
        }
        return;
      }

      const quizLvl = e.target.closest('[data-quiz-level]');
      if (quizLvl) { state.quizLevel = quizLvl.dataset.quizLevel; state.quizIndex = 0; state.quizScore = 0; state.quizAnswered = false; renderQuiz(); return; }

      const quizOpt = e.target.closest('[data-quiz-opt]');
      if (quizOpt && !state.quizAnswered) {
        state.quizAnswered = true;
        const chosen = Number(quizOpt.dataset.quizOpt);
        const q = state.concepts.quizzes[state.quizLevel][state.quizIndex];
        $$('.quiz-option').forEach((btn, idx) => {
          btn.disabled = true;
          if (idx === q.answer) btn.classList.add('correct');
          else if (idx === chosen) btn.classList.add('wrong');
        });
        if (chosen === q.answer) state.quizScore++;
        $('#quizFeedbackWrap').innerHTML = `
          <div class="quiz-feedback">
            <strong style="color:${chosen === q.answer ? 'var(--emerald)' : 'var(--rose)'}">${chosen === q.answer ? 'Correct!' : 'Not quite.'}</strong> ${esc(q.explanation)}
            <div style="margin-top:10px;"><button class="btn btn-primary btn-sm" id="quizNextBtn" type="button">${state.quizIndex + 1 < state.concepts.quizzes[state.quizLevel].length ? 'Next Question →' : 'See Score'}</button></div>
          </div>
        `;
        return;
      }
      if (e.target.id === 'quizNextBtn') { state.quizIndex++; state.quizAnswered = false; renderQuiz(); return; }
      if (e.target.id === 'quizRetryBtn') { state.quizIndex = 0; state.quizScore = 0; state.quizAnswered = false; renderQuiz(); return; }
    });

    // Live Command Builder updates
    document.addEventListener('change', (e) => {
      if (e.target.dataset.builderToggle && state.activeCommandId) {
        const name = e.target.dataset.builderToggle;
        const cmd = state.commands.find((c) => c.id === state.activeCommandId);
        if (!state.builderState[name]) state.builderState[name] = { enabled: false, value: '' };
        state.builderState[name].enabled = e.target.checked;
        if (cmd && $('#builderOutput')) $('#builderOutput').textContent = buildCommandString(cmd);
      }
    });
    document.addEventListener('input', (e) => {
      if (e.target.dataset.builderVal && state.activeCommandId) {
        const name = e.target.dataset.builderVal;
        const cmd = state.commands.find((c) => c.id === state.activeCommandId);
        if (!state.builderState[name]) state.builderState[name] = { enabled: true, value: '' };
        state.builderState[name].value = e.target.value;
        state.builderState[name].enabled = Boolean(e.target.value.trim());
        const cb = document.querySelector(`[data-builder-toggle="${CSS.escape(name)}"]`);
        if (cb) cb.checked = state.builderState[name].enabled;
        if (cmd && $('#builderOutput')) $('#builderOutput').textContent = buildCommandString(cmd);
      }
    });

    // Global Keyboard Shortcuts & Modal Focus Trap
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (state.paletteOpen) closePalette();
        else openPalette();
        return;
      }

      if (e.key === 'Tab') {
        if (state.paletteOpen) { trapFocus($('#paletteModal'), e); return; }
        if (!$('#drawerBackdrop').classList.contains('hidden')) { trapFocus($('#commandDrawer'), e); return; }
        if (!$('#installModal').classList.contains('hidden')) { trapFocus($('#installModal'), e); return; }
      }

      if (e.key === 'Escape') {
        if (state.paletteOpen) { closePalette(); return; }
        if (!$('#drawerBackdrop').classList.contains('hidden')) { closeCommandDrawer(); return; }
        if (!$('#installModal').classList.contains('hidden')) { $('#installModal').classList.add('hidden'); restoreFocus(); return; }
      }

      if (state.paletteOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          state.paletteIdx = (state.paletteIdx + 1) % Math.max(1, state.paletteItems.length);
          renderPaletteResults($('#paletteInput').value);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          state.paletteIdx = (state.paletteIdx - 1 + Math.max(1, state.paletteItems.length)) % Math.max(1, state.paletteItems.length);
          renderPaletteResults($('#paletteInput').value);
        } else if (e.key === 'Enter' && state.paletteItems[state.paletteIdx]) {
          e.preventDefault();
          const chosen = state.paletteItems[state.paletteIdx];
          closePalette();
          chosen.action();
        }
        return;
      }

      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setView('commands');
        $('#searchInput').focus();
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('cmd-card')) {
        e.preventDefault();
        openCommandDrawer(e.target.dataset.cmdId);
      }
      if ((e.key === ' ' || e.key === 'Enter') && e.target.id === 'flashcardSurface') {
        e.preventDefault();
        state.flashFlipped = !state.flashFlipped;
        renderFlashcards();
      }
    });

    // Topbar actions
    $('#themeToggle').addEventListener('click', () => applyTheme(state.user.theme === 'dark' ? 'light' : 'dark'));
    $('#openPaletteBtn').addEventListener('click', openPalette);
    $('#paletteModal').addEventListener('click', (e) => { if (e.target.id === 'paletteModal') closePalette(); });
    $('#paletteInput').addEventListener('input', (e) => { state.paletteIdx = 0; renderPaletteResults(e.target.value); });

    // Filters
    $('#searchInput').addEventListener('input', (e) => { state.filters.q = e.target.value; renderCommandsView(); });
    $('#clearSearchBtn').addEventListener('click', () => { state.filters.q = ''; renderCommandsView(); $('#searchInput').focus(); });
    $('#safetySelect').addEventListener('change', (e) => { state.filters.safety = e.target.value; renderCommandsView(); });
    $('#platformSelect').addEventListener('change', (e) => { state.filters.platform = e.target.value; renderCommandsView(); });
    $('#resetFiltersBtn').addEventListener('click', () => {
      state.filters = { level: 'all', category: 'all', q: '', safety: 'all', platform: 'all' };
      renderCommandsView();
    });

    // Modal controls
    $('#drawerCloseBtn').addEventListener('click', closeCommandDrawer);
    $('#drawerBackdrop').addEventListener('click', (e) => { if (e.target.id === 'drawerBackdrop') closeCommandDrawer(); });
    $('#drawerShareBtn').addEventListener('click', () => {
      if (!state.activeCommandId) return;
      const url = `${window.location.origin}/#commands/${encodeURIComponent(state.activeCommandId)}`;
      copyText(url, 'Direct command link copied!');
    });
    $('#drawerBookmarkBtn').addEventListener('click', () => { if (state.activeCommandId) toggleBookmark(state.activeCommandId); });
    $('#drawerLearnedBtn').addEventListener('click', () => { if (state.activeCommandId) toggleLearned(state.activeCommandId); });
    $('#drawerPrevBtn').addEventListener('click', () => {
      const idx = state.commands.findIndex((c) => c.id === state.activeCommandId);
      if (idx > 0) openCommandDrawer(state.commands[idx - 1].id);
    });
    $('#drawerNextBtn').addEventListener('click', () => {
      const idx = state.commands.findIndex((c) => c.id === state.activeCommandId);
      if (idx >= 0 && idx < state.commands.length - 1) openCommandDrawer(state.commands[idx + 1].id);
    });

    // Terminal controls
    $('#terminalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#terminalInput');
      runLabCommand(input.value);
      input.value = '';
    });
    $('#terminalInput').addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (state.termHistoryIdx + 1 < state.termHistory.length) {
          state.termHistoryIdx++;
          e.target.value = state.termHistory[state.termHistoryIdx];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (state.termHistoryIdx > 0) {
          state.termHistoryIdx--;
          e.target.value = state.termHistory[state.termHistoryIdx];
        } else {
          state.termHistoryIdx = -1;
          e.target.value = '';
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        if (!labEngine) return;
        const suggestions = labEngine.autocomplete(e.target.value);
        if (suggestions.length === 1) e.target.value = suggestions[0];
        else if (suggestions.length > 1) appendTermEntry(`Suggestions: ${suggestions.join('   ')}`, 'term-entry-info');
      }
    });
    $('#clearTermBtn').addEventListener('click', () => { $('#terminalOutput').innerHTML = ''; });
    $('#resetLabBtn').addEventListener('click', () => { initLab(); toast('Sandbox filesystem reset'); });

    // Progress export / import / reset
    $('#exportProgressBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state.user, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'powershell-for-all-progress.json';
      a.click();
      URL.revokeObjectURL(url);
      toast('Progress exported as JSON');
    });
    $('#importProgressBtn').addEventListener('click', () => $('#importProgressInput').click());
    $('#importProgressInput').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid JSON');
        const base = defaultUserState();
        state.user = {
          ...base,
          theme: parsed.theme === 'light' ? 'light' : 'dark',
          learned: Array.isArray(parsed.learned) ? parsed.learned.filter((x) => typeof x === 'string') : [],
          bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.filter((x) => typeof x === 'string') : [],
          completedChallenges: Array.isArray(parsed.completedChallenges) ? parsed.completedChallenges.filter((x) => typeof x === 'string') : [],
          completedMissionSteps: Array.isArray(parsed.completedMissionSteps) ? parsed.completedMissionSteps.filter((x) => typeof x === 'string') : [],
          flashcardsReview: Array.isArray(parsed.flashcardsReview) ? parsed.flashcardsReview.filter((x) => typeof x === 'string') : [],
          flashcardsKnown: Array.isArray(parsed.flashcardsKnown) ? parsed.flashcardsKnown.filter((x) => typeof x === 'string') : [],
          quizBest: {
            beginner: Number.isFinite(parsed.quizBest?.beginner) ? parsed.quizBest.beginner : null,
            intermediate: Number.isFinite(parsed.quizBest?.intermediate) ? parsed.quizBest.intermediate : null,
            advanced: Number.isFinite(parsed.quizBest?.advanced) ? parsed.quizBest.advanced : null
          },
          streakDays: Number.isFinite(parsed.streakDays) && parsed.streakDays > 0 ? Math.floor(parsed.streakDays) : 1,
          lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : todayStr(),
          xp: Number.isFinite(parsed.xp) && parsed.xp >= 0 ? Math.floor(parsed.xp) : 0
        };
        applyTheme(state.user.theme);
        saveUserState();
        renderSaved();
        renderLearn();
        toast('Progress imported successfully!');
      } catch {
        toast('Could not import progress JSON');
      } finally {
        e.target.value = '';
      }
    });
    $('#resetProgressBtn').addEventListener('click', () => {
      if (!confirm('Reset all learned commands, bookmarks, missions, flashcards, streak, and quiz scores?')) return;
      const theme = state.user.theme;
      state.user = { ...defaultUserState(), theme };
      saveUserState();
      renderSaved();
      renderLearn();
      toast('Progress reset');
    });

    window.addEventListener('hashchange', () => {
      const { view, cmdId } = parseHash();
      if (view !== state.view) setView(view, { pushHash: false });
      if (cmdId) openCommandDrawer(cmdId, { pushHash: false });
      else if (state.activeCommandId) closeCommandDrawer();
    });
  }

  // ========== DESKTOP HORIZONTAL SCROLL HELPERS ==========
  const scrollControllers = [];

  function updateAllScrollControls() {
    scrollControllers.forEach((fn) => fn());
  }

  function initHorizontalScrollers() {
    const targets = $$('.chip-scroll, .subtab-scroll');
    targets.forEach((el) => {
      if (el.parentElement?.classList.contains('scroll-wrap')) return;

      const wrap = document.createElement('div');
      wrap.className = 'scroll-wrap' + (el.classList.contains('subtab-scroll') ? ' is-subtab' : '');

      const leftBtn = document.createElement('button');
      leftBtn.type = 'button';
      leftBtn.className = 'scroll-arrow left is-hidden';
      leftBtn.setAttribute('aria-label', 'Scroll left');
      leftBtn.textContent = '‹';

      const rightBtn = document.createElement('button');
      rightBtn.type = 'button';
      rightBtn.className = 'scroll-arrow right is-hidden';
      rightBtn.setAttribute('aria-label', 'Scroll right');
      rightBtn.textContent = '›';

      el.parentNode.insertBefore(wrap, el);
      wrap.appendChild(leftBtn);
      wrap.appendChild(el);
      wrap.appendChild(rightBtn);

      const updateArrows = () => {
        const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
        const hasOverflow = maxScroll > 4;
        wrap.classList.toggle('has-overflow', hasOverflow);
        leftBtn.classList.toggle('is-hidden', !hasOverflow || el.scrollLeft <= 2);
        rightBtn.classList.toggle('is-hidden', !hasOverflow || el.scrollLeft >= maxScroll - 2);
      };

      leftBtn.addEventListener('click', () => {
        el.scrollBy({ left: -Math.max(180, el.clientWidth * 0.65), behavior: 'smooth' });
      });
      rightBtn.addEventListener('click', () => {
        el.scrollBy({ left: Math.max(180, el.clientWidth * 0.65), behavior: 'smooth' });
      });

      el.addEventListener('scroll', updateArrows, { passive: true });

      // Convert vertical mouse-wheel scrolling into horizontal scrolling when overflowing
      el.addEventListener('wheel', (e) => {
        if (el.scrollWidth <= el.clientWidth + 2) return;
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
        const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 1 && e.deltaY > 0;
        if (!atStart && !atEnd) {
          e.preventDefault();
          el.scrollLeft += e.deltaY;
        }
      }, { passive: false });

      // Click-and-drag scrolling for desktop mice
      let isDown = false;
      let startX = 0;
      let startScroll = 0;
      let dragged = false;

      el.addEventListener('mousedown', (e) => {
        if (e.button !== 0 || el.scrollWidth <= el.clientWidth + 2) return;
        isDown = true;
        dragged = false;
        startX = e.pageX;
        startScroll = el.scrollLeft;
        el.classList.add('is-dragging');
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        const dx = e.pageX - startX;
        if (Math.abs(dx) > 5) dragged = true;
        if (dragged) el.scrollLeft = startScroll - dx;
      });

      window.addEventListener('mouseup', () => {
        if (!isDown) return;
        isDown = false;
        el.classList.remove('is-dragging');
      });

      el.addEventListener('click', (e) => {
        if (dragged) {
          e.preventDefault();
          e.stopPropagation();
          dragged = false;
        }
      }, true);

      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(updateArrows);
        ro.observe(el);
      }

      scrollControllers.push(updateArrows);
      updateArrows();
    });

    window.addEventListener('resize', updateAllScrollControls, { passive: true });
  }

  // ========== BOOTSTRAP ==========
  async function init() {
    applyTheme(state.user.theme);
    recordDailyActivity(0);
    bindEvents();
    initHorizontalScrollers();
    initPWA();
    await loadData();
    initLab();
    $('#loadingState').classList.add('hidden');
    startHeroTyping();

    const { view, cmdId } = parseHash();
    setView(view, { pushHash: false });
    if (cmdId) openCommandDrawer(cmdId, { pushHash: false });
    requestAnimationFrame(() => updateAllScrollControls());
  }

  init();
})();
