/**
 * portfolio.js — Portfolio Lab (Pro) for Usool Research
 * Descriptive historical RISK analytics on a user-defined basket.
 * Backend: POST /api/portfolio/analyze (Pro-gated, bearer token).
 * NO advice language anywhere. Past behaviour is descriptive, not a prediction.
 */

const API_BASE = '/api';

// ─── XSS hardening (same helper used across the app) ───
function escapeHtml(value) {
    if (value == null) return '';
    return String(value).replace(/[&<>"']/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
}

function L(key, fallback) {
    if (typeof getLabel === 'function') {
        const v = getLabel(key);
        return (v && v !== key) ? v : (fallback != null ? fallback : key);
    }
    return fallback != null ? fallback : key;
}

// sane(): wide display-only bounds, mirrors app.js
function sane(val, min, max) {
    if (val === null || val === undefined || Number.isNaN(val)) return null;
    return (val >= min && val <= max) ? val : null;
}

// ─── State ───
let allCompanies = [];          // {ticker,name,sector,market_cap,...}
const companyByTicker = {};     // ticker -> company
let basket = [];                // array of tickers (order preserved)
let selectedWeighting = 'equal';
let selectedWindow = 'max';
let currentView = 'planner';
let charts = {};                // Chart.js instances, destroyed before re-render

// ─── Init ───
document.addEventListener('DOMContentLoaded', () => {
    setupTheme();
    loadCompanies();
    bindControls();
});

function setupTheme() {
    const saved = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
}

// ─── Sidebar universe + company cache (shared pattern from watchlist.js) ───
async function loadCompanies() {
    try {
        const res = await fetch(`${API_BASE}/companies`);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        allCompanies = await res.json();
        allCompanies.forEach(c => { companyByTicker[c.ticker] = c; });
        renderSidebar(allCompanies);
        setupSidebarSearch(allCompanies);
        populateSectorStarter(allCompanies);
    } catch (e) {
        const list = document.getElementById('company-list');
        if (list) list.innerHTML =
            '<div style="padding:12px;color:var(--text-muted);font-size:12px;">Failed to load</div>';
    }
}

function renderSidebar(companies) {
    const list = document.getElementById('company-list');
    if (!list) return;
    list.innerHTML = '';

    const sectors = {};
    companies.forEach(c => {
        const s = c.sector || 'Other';
        if (s === 'Index') return;
        if (!sectors[s]) sectors[s] = [];
        sectors[s].push(c);
    });

    Object.keys(sectors).sort((a, b) => getIndustryName(a).localeCompare(getIndustryName(b))).forEach(s => {
        const sectorCompanies = sectors[s];
        const displayName = getIndustryName(s);

        const groupDiv = document.createElement('div');
        groupDiv.className = 'industry-group collapsed';

        const headerDiv = document.createElement('a');
        headerDiv.className = 'industry-header';
        headerDiv.href = `industry.html?sector=${encodeURIComponent(s)}`;
        headerDiv.innerHTML = `<span class="arrow">▼</span> ${escapeHtml(displayName)} <span class="count">(${sectorCompanies.length})</span>`;
        headerDiv.addEventListener('click', (e) => {
            if (e.target.classList.contains('arrow')) {
                e.preventDefault();
                groupDiv.classList.toggle('collapsed');
            }
        });

        const companiesDiv = document.createElement('div');
        companiesDiv.className = 'industry-companies';
        sectorCompanies.forEach(company => {
            const div = document.createElement('div');
            div.className = 'nav-item indented';
            div.textContent = `${company.ticker} - ${company.name}`;
            div.onclick = () => window.location.href = `index.html?ticker=${company.ticker}`;
            companiesDiv.appendChild(div);
        });

        groupDiv.appendChild(headerDiv);
        groupDiv.appendChild(companiesDiv);
        list.appendChild(groupDiv);
    });
}

function setupSidebarSearch(companies) {
    const input = document.querySelector('.sidebar-search');
    if (!input) return;
    input.addEventListener('input', (e) => {
        const q = e.target.value.toLowerCase().trim();
        if (!q) { renderSidebar(companies); return; }
        renderSidebar(companies.filter(c =>
            (c.ticker || '').toLowerCase().includes(q) || (c.name || '').toLowerCase().includes(q)
        ));
    });
}

function populateSectorStarter(companies) {
    const sel = document.getElementById('pl-sector-starter');
    if (!sel) return;
    const sectors = [...new Set(companies.map(c => c.sector).filter(s => s && s !== 'Index'))];
    sectors.sort((a, b) => getIndustryName(a).localeCompare(getIndustryName(b)));
    sectors.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = getIndustryName(s);
        sel.appendChild(opt);
    });
}

// ─── Controls binding ───
function bindControls() {
    // Watchlist starter
    const wlBtn = document.getElementById('pl-starter-watchlist');
    if (wlBtn) wlBtn.addEventListener('click', loadWatchlistIntoBasket);

    // Sector starter (equal-weight a sector)
    const secSel = document.getElementById('pl-sector-starter');
    if (secSel) secSel.addEventListener('change', () => {
        if (secSel.value) loadSectorIntoBasket(secSel.value);
        secSel.value = '';
    });

    // Large-cap sample starter
    const lgBtn = document.getElementById('pl-starter-large');
    if (lgBtn) lgBtn.addEventListener('click', loadLargeCapIntoBasket);

    // Clear basket
    const clearBtn = document.getElementById('pl-clear-basket');
    if (clearBtn) clearBtn.addEventListener('click', () => { basket = []; renderBasket(); });

    // Search autocomplete
    setupAutocomplete();

    // Weighting segmented
    document.querySelectorAll('#pl-weighting .pl-seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#pl-weighting .pl-seg-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedWeighting = btn.dataset.weighting;
        });
    });

    // Window segmented
    document.querySelectorAll('#pl-window .pl-seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#pl-window .pl-seg-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedWindow = btn.dataset.window;
        });
    });

    // Analyze
    const analyzeBtn = document.getElementById('pl-analyze-btn');
    if (analyzeBtn) analyzeBtn.addEventListener('click', runAnalyze);

    // Planner / Analyst toggle
    document.querySelectorAll('#pl-view-toggle .pl-seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#pl-view-toggle .pl-seg-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentView = btn.dataset.view;
            document.getElementById('pl-planner-view').style.display = currentView === 'planner' ? '' : 'none';
            document.getElementById('pl-analyst-view').style.display = currentView === 'analyst' ? '' : 'none';
        });
    });
}

// ─── Basket management ───
function addToBasket(ticker) {
    if (!ticker || basket.includes(ticker)) return false;
    basket.push(ticker);
    renderBasket();
    return true;
}

function removeFromBasket(ticker) {
    basket = basket.filter(t => t !== ticker);
    renderBasket();
}

function renderBasket() {
    const tray = document.getElementById('pl-tray');
    const countEl = document.getElementById('pl-basket-count');
    if (countEl) countEl.textContent = String(basket.length);
    if (!tray) return;

    if (basket.length === 0) {
        tray.innerHTML = `<span class="pl-tray-empty">${escapeHtml(L('pl_basket_empty', 'No names added yet.'))}</span>`;
        return;
    }

    tray.innerHTML = basket.map(t => {
        const c = companyByTicker[t];
        const name = c ? c.name : '';
        return `<span class="pl-tag">
            <span class="tag-ticker">${escapeHtml(t)}</span>
            <span class="tag-name">${escapeHtml(name)}</span>
            <button class="tag-remove" type="button" title="${escapeHtml(L('pl_remove', 'Remove'))}"
                data-ticker="${escapeHtml(t)}">✕</button>
        </span>`;
    }).join('');

    tray.querySelectorAll('.tag-remove').forEach(btn => {
        btn.addEventListener('click', () => removeFromBasket(btn.dataset.ticker));
    });
}

// ─── Starters ───
async function loadWatchlistIntoBasket() {
    const token = (typeof getAccessToken === 'function') ? await getAccessToken() : null;
    if (!token) { window.location.href = 'login.html'; return; }
    try {
        const res = await fetch(`${API_BASE}/watchlist`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const tickers = (data.companies || []).filter(c => c.sector !== 'Index').map(c => c.ticker).filter(Boolean);
        if (tickers.length === 0) {
            setInlineMsg(L('watchlist_empty', "You haven't followed any companies yet."), false);
            return;
        }
        basket = [...new Set([...basket, ...tickers])];
        renderBasket();
        setInlineMsg('', false);
    } catch (e) {
        setInlineMsg(L('pl_error', 'Could not load.'), true);
    }
}

function loadSectorIntoBasket(sector) {
    // Equal-weight a sector: convenience starting point, user-editable.
    const tickers = allCompanies
        .filter(c => c.sector === sector)
        .map(c => c.ticker);
    basket = [...new Set([...basket, ...tickers])];
    renderBasket();
}

function loadLargeCapIntoBasket() {
    // A transparent convenience sample: the largest names by market cap.
    // NOT a recommendation or ranking — just a starting point the user edits.
    const ranked = allCompanies
        .filter(c => c.sector !== 'Index' && c.market_cap)
        .sort((a, b) => (b.market_cap || 0) - (a.market_cap || 0))
        .slice(0, 10)
        .map(c => c.ticker);
    basket = [...new Set([...basket, ...ranked])];
    renderBasket();
}

// ─── Search autocomplete (via /api/companies/search) ───
let acDebounce = null;
let acActiveIndex = -1;
let acResults = [];
let acSeq = 0;            // monotonic guard: discard out-of-order/stale autocomplete responses

function setupAutocomplete() {
    const input = document.getElementById('pl-search');
    const box = document.getElementById('pl-autocomplete');
    if (!input || !box) return;

    input.addEventListener('input', () => {
        const q = input.value.trim();
        clearTimeout(acDebounce);
        if (q.length < 2) { closeAutocomplete(); return; }  // 2-char min: avoids broad 1-char scans
        acDebounce = setTimeout(() => fetchAutocomplete(q), 250);
    });

    input.addEventListener('keydown', (e) => {
        if (!box.classList.contains('open')) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            acActiveIndex = Math.min(acActiveIndex + 1, acResults.length - 1);
            highlightAc();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            acActiveIndex = Math.max(acActiveIndex - 1, 0);
            highlightAc();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (acActiveIndex >= 0 && acResults[acActiveIndex]) {
                pickAc(acResults[acActiveIndex].ticker);
            }
        } else if (e.key === 'Escape') {
            closeAutocomplete();
        }
    });

    document.addEventListener('click', (e) => {
        if (!box.contains(e.target) && e.target !== input) closeAutocomplete();
    });
}

async function fetchAutocomplete(q) {
    const mySeq = ++acSeq;
    try {
        const res = await fetch(`${API_BASE}/companies/search?q=${encodeURIComponent(q)}&lite=1`);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        let data = await res.json();
        // Discard if a newer query started, or the input no longer matches this query
        const cur = document.getElementById('pl-search');
        if (mySeq !== acSeq || !cur || cur.value.trim() !== q) return;
        data = (data || []).filter(c => c.sector !== 'Index');
        // Cache any new companies for name display
        data.forEach(c => { if (!companyByTicker[c.ticker]) companyByTicker[c.ticker] = c; });
        acResults = data.slice(0, 25);
        acActiveIndex = -1;
        renderAutocomplete();
    } catch (e) {
        if (mySeq !== acSeq) return;
        acResults = [];
        renderAutocomplete();
    }
}

function renderAutocomplete() {
    const box = document.getElementById('pl-autocomplete');
    if (!box) return;
    if (acResults.length === 0) {
        box.innerHTML = `<div class="pl-ac-empty">—</div>`;
        box.classList.add('open');
        return;
    }
    box.innerHTML = acResults.map((c, i) => `
        <div class="pl-ac-item${basket.includes(c.ticker) ? ' active' : ''}" data-ticker="${escapeHtml(c.ticker)}" data-idx="${i}">
            <span class="ac-ticker">${escapeHtml(c.ticker)}</span>
            <span class="ac-name">${escapeHtml(c.name || '')}</span>
        </div>`).join('');
    box.querySelectorAll('.pl-ac-item').forEach(item => {
        item.addEventListener('click', () => pickAc(item.dataset.ticker));
    });
    box.classList.add('open');
}

function highlightAc() {
    const box = document.getElementById('pl-autocomplete');
    if (!box) return;
    box.querySelectorAll('.pl-ac-item').forEach((item, i) => {
        item.classList.toggle('active', i === acActiveIndex);
    });
    const active = box.querySelector('.pl-ac-item.active');
    if (active) active.scrollIntoView({ block: 'nearest' });  // keep keyboard cursor visible
}

function pickAc(ticker) {
    const added = addToBasket(ticker);
    const input = document.getElementById('pl-search');
    if (input) { input.value = ''; input.focus(); }
    closeAutocomplete();
    if (!added) setInlineMsg(L('pl_already_added', 'Already in your basket.'), false);
}

function closeAutocomplete() {
    const box = document.getElementById('pl-autocomplete');
    if (box) { box.classList.remove('open'); box.innerHTML = ''; }
    acActiveIndex = -1;
    acResults = [];
}

function setInlineMsg(msg, isError) {
    const el = document.getElementById('pl-inline-msg');
    if (!el) return;
    el.textContent = msg || '';
    el.style.color = isError ? 'var(--danger)' : 'var(--text-muted)';
}

// ─── Analyze ───
async function runAnalyze() {
    if (basket.length < 2) {
        setInlineMsg(L('pl_min_holdings', 'Add at least two names to analyze.'), true);
        return;
    }
    const token = (typeof getAccessToken === 'function') ? await getAccessToken() : null;
    if (!token) { window.location.href = 'login.html'; return; }

    const btn = document.getElementById('pl-analyze-btn');
    const origText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = L('pl_analyzing', 'Analyzing…'); }
    setInlineMsg('', false);

    const scaleEl = document.getElementById('pl-scale-amount');
    const scaleAmount = scaleEl && parseFloat(scaleEl.value) > 0 ? parseFloat(scaleEl.value) : 100000;

    const body = {
        holdings: basket.map(t => ({ ticker: t })),
        window: selectedWindow,
        benchmark: 'INDEX:TR_MARKET',
        weighting: selectedWeighting,
        rebalance: 'BH',
        scale_amount: scaleAmount
    };

    try {
        const res = await fetch(`${API_BASE}/portfolio/analyze`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });
        if (res.status === 403) {
            if (typeof showUpgradeModal === 'function') showUpgradeModal();
            return;
        }
        if (res.status === 401) { window.location.href = 'login.html'; return; }
        if (!res.ok) {
            let detail = '';
            try { detail = (await res.json()).detail || ''; } catch (_) {}
            const known = {
                insufficient_holdings: L('pl_insufficient_holdings', 'Add at least two names that have usable price history.'),
                insufficient_overlap: L('pl_insufficient_overlap', 'These names don’t share enough overlapping history to analyze.'),
                no_price_data: L('pl_no_price_data', 'No price history found for these names.'),
                no_holdings: L('pl_min_holdings', 'Add at least two names to analyze.')
            };
            setInlineMsg(known[detail] || L('pl_error', 'Could not analyze this basket. Please try again.'), true);
            return;
        }
        const data = await res.json();
        renderResults(data);
    } catch (e) {
        console.error('[PortfolioLab] analyze failed:', e);
        setInlineMsg(L('pl_error', 'Could not analyze this basket. Please try again.'), true);
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = origText || L('pl_analyze', 'Analyze basket'); }
    }
}

// ─── Formatting helpers ───
function fmtPct(val, signed) {
    if (val === null || val === undefined || Number.isNaN(val)) return L('pl_na', '—');
    const pct = (val * 100).toFixed(1) + '%', left = '\u200e';      // the sign stays on the left in Arabic
    if (signed && val > 0) return left + '+' + pct;
    return left + pct;
}
function fmtNum(val, digits) {
    if (val === null || val === undefined || Number.isNaN(val)) return L('pl_na', '—');
    return Number(val).toFixed(digits == null ? 2 : digits);
}
function fmtMoney(val) {
    if (val === null || val === undefined || Number.isNaN(val)) return L('pl_na', '—');
    return Math.round(val).toLocaleString('en-US');
}
function colorClass(val) {
    if (val === null || val === undefined || Number.isNaN(val)) return '';
    return val > 0 ? 'positive' : (val < 0 ? 'negative' : '');
}

// ─── Results renderer ───
function renderResults(data) {
    const wrap = document.getElementById('pl-results');
    if (!wrap) return;
    wrap.style.display = 'block';

    const m = data.metrics || {};
    const bm = data.benchmark_metrics || {};

    // Meta row: window, surviving count, missing, weighting
    renderMeta(data);

    // Planner + Analyst
    renderPlanner(m, bm);
    renderAnalyst(m, bm, data);

    // Charts
    renderGrowthChart(data.series || {});
    renderDrawdownChart(data.series || {});
    renderCompositionChart(data.holdings || []);
    renderSectorMix(data.holdings || []);
    renderCorrelation(data.correlation || {});
    renderQuality(data.quality_profile || {});

    // Disclaimer (from API; falls back to compliance label)
    const discEl = document.getElementById('pl-disclaimer-text');
    if (discEl) discEl.textContent = data.disclaimer || L('pl_not_advice', '');

    // Scroll results into view
    wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderMeta(data) {
    const row = document.getElementById('pl-meta-row');
    if (!row) return;
    const ew = data.effective_window || {};
    const parts = [];

    if (ew.start && ew.end) {
        const yrs = (ew.years != null) ? ` (${fmtNum(ew.years, 1)}y)` : '';
        parts.push(`<span><span class="meta-k">${escapeHtml(L('pl_window_label', 'Window analyzed'))}:</span>
            <span class="meta-v">${escapeHtml(ew.start)} → ${escapeHtml(ew.end)}${escapeHtml(yrs)}</span></span>`);
    }
    if (data.surviving_count != null) {
        parts.push(`<span><span class="meta-k">${escapeHtml(L('pl_surviving', 'Names included'))}:</span>
            <span class="meta-v">${escapeHtml(String(data.surviving_count))}</span></span>`);
    }
    const wKey = { equal: 'pl_weighting_equal', cap: 'pl_weighting_cap', invvol: 'pl_weighting_invvol' }[data.weighting] || null;
    if (wKey) {
        parts.push(`<span><span class="meta-k">${escapeHtml(L('pl_weighting', 'Weighting'))}:</span>
            <span class="meta-v">${escapeHtml(L(wKey, data.weighting))}</span></span>`);
    }
    if (Array.isArray(data.missing) && data.missing.length > 0) {
        parts.push(`<span><span class="meta-k">${escapeHtml(L('pl_missing', 'Excluded'))}:</span>
            <span class="meta-v">${escapeHtml(data.missing.join(', '))}</span></span>`);
    }
    row.innerHTML = parts.join('');
}

// Planner view: 4 plain-language key cards, each vs benchmark
function renderPlanner(m, bm) {
    const grid = document.getElementById('pl-planner-grid');
    if (!grid) return;

    const benchLine = (label, valHtml) =>
        `<span class="pc-bench"><span class="meta-k">${escapeHtml(label)}: </span>${valHtml}</span>`;

    const cards = [
        {
            label: L('pl_planner_growth', 'How it moved'),
            value: `<span class="${colorClass(m.cagr)}">${fmtPct(m.cagr, true)}</span>`,
            bench: benchLine(L('pl_vs_benchmark', 'vs TASI'), fmtPct(bm.cagr, true)),
            sub: L('pl_planner_growth_sub', '')
        },
        {
            label: L('pl_planner_swings', 'How much it swung'),
            value: fmtPct(m.volatility),
            bench: benchLine(L('pl_vs_benchmark', 'vs TASI'), fmtPct(bm.volatility)),
            sub: L('pl_planner_swings_sub', '')
        },
        {
            label: L('pl_planner_worst', 'Worst stretch'),
            value: `<span class="negative">${fmtPct(m.max_drawdown)}</span>`,
            bench: benchLine(L('pl_vs_benchmark', 'vs TASI'), fmtPct(bm.max_drawdown)),
            sub: L('pl_planner_worst_sub', '')
        },
        {
            label: L('pl_planner_market', 'Move with the market'),
            value: fmtNum(m.beta, 2),
            bench: benchLine(L('pl_sharpe', 'Reward for Risk'), fmtNum(m.sharpe, 2)),
            sub: L('pl_planner_market_sub', '')
        }
    ];

    grid.innerHTML = cards.map(c => `
        <div class="pl-planner-card">
            <div class="pc-label">${escapeHtml(c.label)}</div>
            <div class="pc-value">${c.value}</div>
            ${c.bench}
            <div class="pc-sub">${escapeHtml(c.sub)}</div>
        </div>`).join('');
}

// Analyst view: full metric grid, each vs benchmark where applicable
function renderAnalyst(m, bm, data) {
    const grid = document.getElementById('pl-metric-grid');
    if (!grid) return;

    // [labelKey, value, benchValue|null, formatter, signed]
    const rows = [
        ['pl_cagr', m.cagr, bm.cagr, fmtPct, true],
        ['pl_total_return', m.total_return, bm.total_return, fmtPct, true],
        ['pl_volatility', m.volatility, bm.volatility, fmtPct, false],
        ['pl_max_drawdown', m.max_drawdown, bm.max_drawdown, fmtPct, false],
        ['pl_recovery_days', m.recovery_days, null, 'days', false],
        ['pl_beta', m.beta, null, n => fmtNum(n, 2), false],
        ['pl_alpha', m.alpha, null, fmtPct, true],
        ['pl_sharpe', m.sharpe, null, n => fmtNum(n, 2), false],
        ['pl_sortino', m.sortino, null, n => fmtNum(n, 2), false],
        ['pl_var_95', m.var_95, null, fmtPct, false],
        ['pl_var_99', m.var_99, null, fmtPct, false],
        ['pl_cvar_95', m.cvar_95, null, fmtPct, false],
        ['pl_avg_correlation', m.avg_correlation, null, n => fmtNum(n, 2), false],
        ['pl_hhi', m.hhi, null, n => fmtNum(n, 3), false],
        ['pl_effective_n', m.effective_n, null, n => fmtNum(n, 1), false]
    ];

    grid.innerHTML = rows.map(([key, val, benchVal, fmt, signed]) => {
        let valStr;
        if (fmt === 'days') {
            valStr = (val == null) ? L('pl_na', '—') : `${Math.round(val)} ${L('pl_days', 'days')}`;
        } else if (typeof fmt === 'function' && (fmt === fmtPct)) {
            valStr = fmtPct(val, signed);
        } else if (typeof fmt === 'function') {
            valStr = fmt(val);
        } else {
            valStr = String(val);
        }
        let benchStr = '';
        if (benchVal !== null && benchVal !== undefined) {
            const bStr = (fmt === fmtPct) ? fmtPct(benchVal, signed) : (typeof fmt === 'function' ? fmt(benchVal) : String(benchVal));
            benchStr = `<div class="m-bench">${escapeHtml(L('pl_vs_benchmark', 'vs TASI'))}: ${bStr}</div>`;
        }
        const cc = (fmt === fmtPct && signed) ? colorClass(val) : '';
        return `<div class="pl-metric">
            <div class="m-label">${escapeHtml(L(key, key))}</div>
            <div class="m-value ${cc}">${valStr}</div>
            ${benchStr}
        </div>`;
    }).join('');
}

// ─── Chart.js: calm styling helpers ───
function cssVar(name, fallback) {
    const v = getComputedStyle(document.body).getPropertyValue(name).trim();
    return v || fallback;
}
function destroyChart(key) {
    if (charts[key]) { try { charts[key].destroy(); } catch (e) {} charts[key] = null; }
}
// time-series axes always left=old → right=new even in RTL
function baseLineOptions() {
    const grid = cssVar('--border-subtle', '#ECEAE3');
    const tick = cssVar('--text-muted', '#6E6E66');
    return {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
            legend: { display: true, labels: { color: cssVar('--text-secondary', '#555'), font: { size: 11 }, boxWidth: 12 } },
            tooltip: { rtl: false }
        },
        scales: {
            x: {
                reverse: false, // keep chronological L→R
                grid: { color: grid, drawBorder: false },
                ticks: { color: tick, maxTicksLimit: 6, font: { size: 10 } }
            },
            y: {
                position: 'right',
                grid: { color: grid, drawBorder: false },
                ticks: { color: tick, font: { size: 10 } }
            }
        }
    };
}

function renderGrowthChart(series) {
    destroyChart('growth');
    const canvas = document.getElementById('pl-growth-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    const dates = series.dates || [];
    const port = series.portfolio || [];
    const bench = series.benchmark || [];

    const accent = cssVar('--accent', '#274A3A');
    const muted = cssVar('--text-muted', '#6E6E66');

    charts.growth = new Chart(canvas.getContext('2d'), {
        type: 'line',
        data: {
            labels: dates,
            datasets: [
                {
                    label: L('pl_portfolio', 'Portfolio'),
                    data: port,
                    borderColor: accent,
                    backgroundColor: 'rgba(39,74,58,0.08)',
                    borderWidth: 2, pointRadius: 0, tension: 0.15, fill: true
                },
                {
                    label: L('pl_benchmark_name', 'TASI'),
                    data: bench,
                    borderColor: muted,
                    borderWidth: 1.5, pointRadius: 0, tension: 0.15, borderDash: [5, 4], fill: false
                }
            ]
        },
        options: (() => {
            const opts = baseLineOptions();
            opts.plugins.tooltip.callbacks = {
                label: (ctx) => `${ctx.dataset.label}: ${fmtMoney(ctx.parsed.y)} SAR`
            };
            opts.scales.y.ticks.callback = (val) => fmtMoney(val);
            return opts;
        })()
    });
}

function renderDrawdownChart(series) {
    destroyChart('drawdown');
    const canvas = document.getElementById('pl-drawdown-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    const dates = series.dates || [];
    const port = series.portfolio || [];

    // Underwater curve: % below running peak
    let peak = -Infinity;
    const dd = port.map(v => {
        if (v == null) return null;
        if (v > peak) peak = v;
        return peak > 0 ? (v - peak) / peak : 0;
    });

    const danger = cssVar('--danger', '#EF4444');
    const opts = baseLineOptions();
    opts.plugins.legend.display = false;
    opts.scales.y.ticks.callback = (val) => '\u200e' + (val * 100).toFixed(0) + '%';

    charts.drawdown = new Chart(canvas.getContext('2d'), {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: L('pl_drawdown_chart_title', 'Drawdown'),
                data: dd,
                borderColor: danger,
                backgroundColor: 'rgba(239,68,68,0.10)',
                borderWidth: 1.5, pointRadius: 0, tension: 0.1, fill: true
            }]
        },
        options: opts
    });
}

function renderCompositionChart(holdings) {
    destroyChart('composition');
    const canvas = document.getElementById('pl-composition-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    const labels = holdings.map(h => h.ticker);
    const weights = holdings.map(h => (h.weight || 0) * 100);

    // Calm forest/teal-leaning palette derived from brand tokens
    const palette = ['#274A3A', '#3C6B53', '#5A8C70', '#7FB096', '#A7CBB8',
        '#1F5E58', '#2E8077', '#4FA39A', '#7CC0B9', '#0ABAB5',
        '#6E6E66', '#9A9A92', '#C0392B', '#C9A227', '#1a9e6f'];

    charts.composition = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: weights,
                backgroundColor: labels.map((_, i) => palette[i % palette.length]),
                borderColor: cssVar('--bg-card', '#fff'),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right', labels: { color: cssVar('--text-secondary', '#555'), font: { size: 10 }, boxWidth: 10 } },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `${ctx.label}: ${ctx.parsed.toFixed(1)}%`
                    }
                }
            }
        }
    });
}

function renderSectorMix(holdings) {
    const el = document.getElementById('pl-sector-mix');
    if (!el) return;
    // Aggregate weight by sector (if we know it from the company cache)
    const bySector = {};
    let known = 0;
    holdings.forEach(h => {
        const c = companyByTicker[h.ticker];
        if (c && c.sector) {
            const s = c.sector;
            bySector[s] = (bySector[s] || 0) + (h.weight || 0);
            known += (h.weight || 0);
        }
    });
    const entries = Object.entries(bySector).sort((a, b) => b[1] - a[1]);
    if (entries.length === 0 || known <= 0) { el.innerHTML = ''; return; }

    const rows = entries.map(([s, w]) =>
        `<div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-secondary);padding:2px 0;">
            <span>${escapeHtml(getIndustryName(s))}</span>
            <span style="font-family:'JetBrains Mono',monospace;direction:ltr;">${(w * 100).toFixed(1)}%</span>
        </div>`).join('');
    el.innerHTML = `<div style="margin-top:14px;border-top:1px solid var(--border-subtle);padding-top:10px;">
        <div class="pl-control-label" style="margin-bottom:6px;">${escapeHtml(L('pl_sector_mix_title', 'Sector mix'))}</div>
        ${rows}
    </div>`;
}

// Correlation heatmap (forest→neutral→teal diverging scale)
function renderCorrelation(corr) {
    const el = document.getElementById('pl-heatmap');
    if (!el) return;
    const tickers = corr.tickers || [];
    const matrix = corr.matrix || [];
    if (tickers.length === 0 || matrix.length === 0) {
        el.innerHTML = `<div class="pl-ac-empty">${escapeHtml(L('pl_na', '—'))}</div>`;
        return;
    }

    let html = '<table><thead><tr><th class="corner"></th>';
    tickers.forEach(t => { html += `<th>${escapeHtml(t)}</th>`; });
    html += '</tr></thead><tbody>';
    matrix.forEach((rowArr, i) => {
        html += `<tr><th>${escapeHtml(tickers[i])}</th>`;
        rowArr.forEach(v => {
            const val = (v == null) ? null : Number(v);
            const bg = corrColor(val);
            const txt = (val == null) ? '' : val.toFixed(2);
            html += `<td style="background:${bg};">${escapeHtml(txt)}</td>`;
        });
        html += '</tr>';
    });
    html += '</tbody></table>';
    el.innerHTML = html;
}

// Diverging colour: -1 forest, 0 neutral grey, +1 teal-ish red-warm.
// High positive correlation (less diversification) trends warm; low/negative trends cool.
function corrColor(v) {
    if (v == null) return 'var(--bg-secondary)';
    const x = Math.max(-1, Math.min(1, v));
    // 0..1 high-correlation -> warm amber/red; <=0 -> cool green
    if (x >= 0) {
        // green(0.0)->amber(0.6)->red(1.0)
        const r = Math.round(60 + x * 180);
        const g = Math.round(140 - x * 90);
        const b = Math.round(90 - x * 60);
        return `rgb(${r},${g},${b})`;
    } else {
        // light cool for negative correlation
        const t = -x; // 0..1
        const r = Math.round(60 - t * 20);
        const g = Math.round(140 + t * 30);
        const b = Math.round(120 + t * 40);
        return `rgb(${r},${g},${b})`;
    }
}

// Quality fingerprint — reuses the renderQualityRadar approach (5-axis SVG radar).
const PL_RADAR_AXES = [
    ['value', 'qr_axis_value', 'Value'],
    ['growth', 'qr_axis_growth', 'Growth'],
    ['profitability', 'qr_axis_profitability', 'Profitability'],
    ['health', 'qr_axis_health', 'Health'],
    ['dividend', 'qr_axis_dividend', 'Dividend']
];

function renderQuality(qp) {
    const el = document.getElementById('pl-quality');
    if (!el) return;
    const radarSrc = qp.radar || {};
    const radar = {};
    PL_RADAR_AXES.forEach(([k]) => { radar[k] = sane(radarSrc[k], 0, 100); });
    const anyRadar = PL_RADAR_AXES.some(([k]) => radar[k] !== null);

    // SVG radar (mirrors app.js renderQualityRadar geometry)
    const cx = 132, cy = 128, R = 94, n = PL_RADAR_AXES.length;
    let rings = '';
    [0.25, 0.5, 0.75, 1.0].forEach(f => {
        rings += `<circle cx="${cx}" cy="${cy}" r="${Math.round(R * f)}" fill="none" stroke="#e7e7e3" stroke-width="1"/>`;
    });
    let spokes = '', labels = '';
    const pts = [];
    PL_RADAR_AXES.forEach(([k, lblKey, fb], i) => {
        const ang = -Math.PI / 2 + i * 2 * Math.PI / n;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        spokes += `<line x1="${cx}" y1="${cy}" x2="${(cx + R * ca).toFixed(1)}" y2="${(cy + R * sa).toFixed(1)}" stroke="#e7e7e3" stroke-width="1"/>`;
        const anchor = Math.abs(ca) < 0.31 ? 'middle' : (ca > 0 ? 'start' : 'end');
        const lx = cx + (R + 13) * ca, ly = cy + (R + 13) * sa;
        labels += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="10.5" fill="#8a8a82">${escapeHtml(L(lblKey, fb))}</text>`;
        const v = radar[k];
        if (v === null) {
            labels += `<text x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" text-anchor="${anchor}" font-size="10" font-weight="700" fill="#bdbdb6">${escapeHtml(L('pl_na', '—'))}</text>`;
        } else {
            labels += `<text x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" text-anchor="${anchor}" font-size="10.5" font-weight="700" fill="#1a1a18">${Math.round(v)}</text>`;
            const r = R * v / 100.0;
            pts.push([cx + r * ca, cy + r * sa]);
        }
    });
    let poly = '';
    if (pts.length >= 3) {
        const ptstr = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
        poly = `<polygon points="${ptstr}" fill="rgba(10,186,181,0.16)" stroke="#0ABAB5" stroke-width="2"/>`
            + pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#0ABAB5"/>`).join('');
    }
    const svg = anyRadar
        ? `<svg viewBox="-34 0 332 248" width="100%" style="max-width:320px;height:auto;" role="img" aria-label="Quality fingerprint">${rings}${spokes}${poly}${labels}</svg>`
        : '';

    // Rollup badges: avg Piotroski, Altman zones, earnings flags
    const badges = [];
    const pf = sane(qp.avg_piotroski, 0, 9);
    const scored = qp.scored_count;
    if (pf !== null) {
        const c = pf >= 7 ? '#1a9e6f' : (pf <= 3 ? '#C0392B' : '#1a1a18');
        badges.push(qBadge(L('pl_quality_piotroski', 'Avg Financial Health'),
            `<span style="color:${c};">${fmtNum(pf, 1)}</span><span style="color:#bdbdb6;font-weight:600;font-size:.85rem;"> / 9</span>`,
            scored != null ? `${L('pl_quality_scored', 'Names scored')}: ${scored}` : ''));
    }
    const zones = qp.altman_zones || {};
    if (zones && Object.keys(zones).length > 0) {
        const zk = { Safe: 'pl_zone_safe', Grey: 'pl_zone_grey', Distress: 'pl_zone_distress' };
        const zc = { Safe: '#1a9e6f', Grey: '#C9A227', Distress: '#C0392B' };
        const inner = Object.keys(zones).map(z =>
            `<span style="color:${zc[z] || '#1a1a18'};font-weight:700;">${escapeHtml(L(zk[z] || 'pl_na', z))} ${escapeHtml(String(zones[z]))}</span>`
        ).join(' · ');
        badges.push(qBadge(L('pl_quality_altman', 'Resilience zones'), inner, ''));
    }
    const flags = qp.earnings_flags || {};
    if (flags && Object.keys(flags).length > 0) {
        const fk = { Clean: 'pl_flag_clean', Watch: 'pl_flag_watch', Elevated: 'pl_flag_elevated' };
        const fc = { Clean: '#1a9e6f', Watch: '#C9A227', Elevated: '#C0392B' };
        const inner = Object.keys(flags).map(f =>
            `<span style="color:${fc[f] || '#1a1a18'};font-weight:700;">${escapeHtml(L(fk[f] || 'pl_na', f))} ${escapeHtml(String(flags[f]))}</span>`
        ).join(' · ');
        badges.push(qBadge(L('pl_quality_earnings', 'Earnings-quality flags'), inner, ''));
    }

    if (!anyRadar && badges.length === 0) {
        el.innerHTML = `<div class="pl-ac-empty">${escapeHtml(L('pl_na', '—'))}</div>`;
        return;
    }

    const badgesHtml = badges.length
        ? `<div style="display:flex;flex-wrap:wrap;gap:10px;flex:1;align-content:flex-start;">${badges.join('')}</div>`
        : '';
    el.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;">
        ${svg ? `<div style="flex:0 0 auto;text-align:center;">${svg}</div>` : ''}
        ${badgesHtml}
    </div>`;
}

function qBadge(label, valueHtml, sub) {
    return `<div style="flex:1 1 160px;max-width:280px;min-width:140px;display:flex;flex-direction:column;gap:3px;padding:10px 12px;border:1px solid #ececea;border-radius:10px;background:var(--bg-card);">
        <span style="font-size:.66rem;letter-spacing:.05em;text-transform:uppercase;color:#8a8a82;">${escapeHtml(label)}</span>
        <span style="font-size:1.1rem;font-weight:800;line-height:1.2;">${valueHtml}</span>
        ${sub ? `<span style="font-size:.66rem;color:#a2a29a;">${escapeHtml(sub)}</span>` : ''}
    </div>`;
}
