// fund-app.js — Powers the fund detail page (fund.html?slug=...)
const API_BASE = '/api';

let fundData = null;
let navChart = null;

// Escape untrusted string data before inserting into HTML (XSS hardening).
function escapeHtml(value) {
    if (value == null) return '';
    return String(value).replace(/[&<>"']/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
}

document.addEventListener('DOMContentLoaded', () => {
    setupTheme();
    setupTabs();
    loadFundSidebar();
    loadFundDetail();
});

function setupTheme() {
    const saved = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
}

// ═══════════════════════════════════════════
// TABS
// ═══════════════════════════════════════════
function setupTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            const pane = document.getElementById(btn.dataset.tab);
            if (pane) pane.classList.add('active');
            // Lazy-load chart when performance tab opens
            if (btn.dataset.tab === 'tab-performance' && !navChart) {
                loadNavChart('3M');
            }
        });
    });
}

// ═══════════════════════════════════════════
// SIDEBAR (reused from funds-category.html)
// ═══════════════════════════════════════════
async function loadFundSidebar() {
    try {
        const res = await fetch(`${API_BASE}/funds`);
        if (!res.ok) throw new Error('Failed');
        const funds = await res.json();
        renderFundSidebar(funds);
    } catch (err) {
        document.getElementById('fund-category-list').innerHTML =
            '<div style="padding:12px;color:var(--text-muted);font-size:12px;">Failed to load</div>';
    }
}

function renderFundSidebar(funds) {
    const container = document.getElementById('fund-category-list');
    container.innerHTML = '';
    const TRUNCATE_AT = 10;
    const currentSlug = new URLSearchParams(window.location.search).get('slug');

    const categories = {};
    funds.forEach(f => {
        const cat = f.fund_category || 'OTHER';
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(f);
    });

    // Determine which category the current fund belongs to
    let activeCat = null;
    if (currentSlug) {
        for (const [cat, catFunds] of Object.entries(categories)) {
            if (catFunds.some(f => f.fund_slug === currentSlug)) { activeCat = cat; break; }
        }
    }

    const allGroups = [];
    Object.keys(categories).sort((a, b) => getFundCategoryName(a).localeCompare(getFundCategoryName(b))).forEach(cat => {
        const catFunds = categories[cat];
        const displayName = getFundCategoryName(cat);
        const isActive = cat === activeCat;

        const groupDiv = document.createElement('div');
        groupDiv.className = `industry-group${isActive ? '' : ' collapsed'}`;

        const headerDiv = document.createElement('a');
        headerDiv.className = 'industry-header';
        headerDiv.href = `funds-category.html?category=${encodeURIComponent(cat)}`;
        headerDiv.innerHTML = `<span class="arrow">▼</span> ${escapeHtml(displayName)} <span class="count">(${catFunds.length})</span>`;
        if (isActive) headerDiv.style.color = 'var(--accent)';

        headerDiv.addEventListener('click', (e) => {
            if (e.target.classList.contains('arrow')) {
                e.preventDefault();
                groupDiv.classList.toggle('collapsed');
            }
        });

        const fundsDiv = document.createElement('div');
        fundsDiv.className = 'industry-companies';
        const fundItems = [];

        catFunds.forEach(fund => {
            const div = document.createElement('a');
            div.className = 'nav-item indented';
            div.textContent = getLocalizedText(fund.fund_name, fund.fund_name_ar);
            div.href = `fund.html?slug=${encodeURIComponent(fund.fund_slug)}`;
            div.style.fontSize = '11px';
            div.style.textDecoration = 'none';
            if (fund.fund_slug === currentSlug) {
                div.style.color = 'var(--accent)';
                div.style.fontWeight = '600';
            }
            fundsDiv.appendChild(div);
            fundItems.push(div);
        });

        let showMoreBtn = null;
        if (catFunds.length > TRUNCATE_AT) {
            const remaining = catFunds.length - TRUNCATE_AT;
            showMoreBtn = document.createElement('div');
            showMoreBtn.className = 'nav-item indented';
            showMoreBtn.style.cssText = 'font-size:11px;color:var(--accent);cursor:pointer;font-weight:600;padding:4px 0 4px 24px;';
            showMoreBtn.textContent = `+ ${remaining} more...`;
            showMoreBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                fundItems.forEach(item => { item.style.display = ''; });
                showMoreBtn.style.display = 'none';
            });
            fundsDiv.appendChild(showMoreBtn);
            fundItems.forEach((item, i) => { if (i >= TRUNCATE_AT) item.style.display = 'none'; });
        }

        groupDiv.appendChild(headerDiv);
        groupDiv.appendChild(fundsDiv);
        container.appendChild(groupDiv);
        allGroups.push({ groupDiv, fundItems, showMoreBtn, isActive });
    });

    // Search
    const searchInput = document.getElementById('fund-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.toLowerCase().trim();
            allGroups.forEach(g => {
                if (query === '') {
                    if (!g.isActive) g.groupDiv.classList.add('collapsed');
                    g.fundItems.forEach((item, i) => { item.style.display = (g.showMoreBtn && i >= TRUNCATE_AT) ? 'none' : ''; });
                    if (g.showMoreBtn) g.showMoreBtn.style.display = '';
                    g.groupDiv.style.display = '';
                } else {
                    let hasMatch = false;
                    g.fundItems.forEach(item => {
                        const match = item.textContent.toLowerCase().includes(query);
                        item.style.display = match ? '' : 'none';
                        if (match) hasMatch = true;
                    });
                    if (g.showMoreBtn) g.showMoreBtn.style.display = 'none';
                    g.groupDiv.style.display = hasMatch ? '' : 'none';
                    if (hasMatch) g.groupDiv.classList.remove('collapsed');
                }
            });
        });
    }
}

// ═══════════════════════════════════════════
// MAIN DATA LOAD
// ═══════════════════════════════════════════
// Toggle the loading skeleton (defensive: body may not exist in odd states).
function setFundLoading(isLoading) {
    if (document.body) document.body.classList.toggle('fund-loading', !!isLoading);
}

async function loadFundDetail() {
    const slug = new URLSearchParams(window.location.search).get('slug');
    if (!slug) {
        setFundLoading(false);
        document.getElementById('fund-name').textContent = 'No fund specified';
        return;
    }

    setFundLoading(true);
    try {
        const res = await fetch(`${API_BASE}/funds/${encodeURIComponent(slug)}/detail`);
        if (!res.ok) throw new Error('Fund not found');
        fundData = await res.json();

        document.title = `${getLocalizedText(fundData.profile.fund_name, fundData.profile.fund_name_ar)} | Usool Research`;
        renderHero();
        checkFundWatchlist();
        renderProfile();
        renderFeesTab();
        renderPerformanceTab();
        renderHoldingsTab();
        renderFinancialsTab();
        renderManagersTab();
    } catch (err) {
        document.getElementById('fund-name').textContent = 'Error loading fund data';
        console.error(err);
    } finally {
        // Always hide skeleton; on error the existing error UI (fund-name text) shows.
        setFundLoading(false);
    }
}

// ═══════════════════════════════════════════
// HERO
// ═══════════════════════════════════════════
function renderHero() {
    const p = fundData.profile;
    const ms = fundData.market_stats;

    document.getElementById('fund-id-tag').textContent = p.fund_id || p.fund_slug;
    document.getElementById('fund-name').textContent = getLocalizedText(p.fund_name, p.fund_name_ar) || 'Unknown Fund';
    document.getElementById('fund-manager').textContent = getLocalizedText(p.fund_manager_company, p.fund_manager_company_ar) || '';

    if (ms) {
        document.getElementById('fund-nav-value').textContent =
            ms.latest_nav_per_unit != null
                ? ms.latest_nav_per_unit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
                : '---';
        // NAV "as of" date + staleness flag (warn if latest NAV is older than ~7 days)
        const navDateEl = document.getElementById('fund-nav-date');
        navDateEl.classList.remove('is-stale');
        if (ms.latest_nav_date) {
            navDateEl.textContent = `${getLabel('as_of') || 'As of'} ${ms.latest_nav_date}`;
            const navTime = Date.parse(ms.latest_nav_date);
            if (!isNaN(navTime)) {
                const ageDays = (Date.now() - navTime) / 86400000;
                if (ageDays > 7) {
                    navDateEl.classList.add('is-stale');
                    const flag = document.createElement('span');
                    flag.className = 'nav-stale-flag';
                    flag.textContent = getLabel('data_may_be_delayed') || 'Data may be delayed';
                    navDateEl.appendChild(document.createElement('br'));
                    navDateEl.appendChild(flag);
                }
            }
        } else {
            navDateEl.textContent = '';
        }

        // Return badges
        const badges = document.getElementById('return-badges');
        const periods = [
            { key: 'return_1m', label: '1M' }, { key: 'return_3m', label: '3M' },
            { key: 'return_1y', label: '1Y' },
        ];
        badges.innerHTML = periods.map(({ key, label }) => {
            const val = ms[key];
            if (val == null) return '';
            const pct = (val * 100).toFixed(2);
            const cls = val >= 0 ? 'positive' : 'negative';
            return `<span class="return-badge ${cls}"><span class="badge-label">${label}</span>${val >= 0 ? '+' : ''}${pct}%</span>`;
        }).join('');
    }

    // PDF Factsheet Link
    const pdfLink = document.getElementById('fund-pdf-link');
    if (pdfLink && p.fund_slug) {
        pdfLink.href = `assets/funds/${p.fund_slug}_factsheet.pdf`;
        pdfLink.style.display = 'inline-flex';
    }
}

// ═══════════════════════════════════════════
// FUND WATCHLIST
// ═══════════════════════════════════════════
let isFollowingFund = false;

async function checkFundWatchlist() {
    const slug = new URLSearchParams(window.location.search).get('slug');
    if (!slug) return;
    try {
        const token = await getAccessToken();
        if (!token) return;
        const res = await fetch(`${API_BASE}/fund-watchlist/check/${encodeURIComponent(slug)}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        isFollowingFund = data.is_following;
        updateFundFollowButton();
        document.getElementById('fund-follow-btn').style.display = '';
    } catch (e) {
        console.error('[FundWatchlist] Check failed:', e);
    }
}

function updateFundFollowButton() {
    const icon = document.getElementById('fund-follow-icon');
    const label = document.getElementById('fund-follow-label');
    const btn = document.getElementById('fund-follow-btn');
    if (isFollowingFund) {
        icon.textContent = '★';
        label.textContent = getLabel('following') || 'Following';
        btn.classList.add('active');
    } else {
        icon.textContent = '☆';
        label.textContent = getLabel('follow') || 'Follow';
        btn.classList.remove('active');
    }
}

async function toggleFundWatchlist() {
    const slug = new URLSearchParams(window.location.search).get('slug');
    if (!slug) return;
    try {
        const token = await getAccessToken();
        if (!token) return;
        const method = isFollowingFund ? 'DELETE' : 'POST';
        const res = await fetch(`${API_BASE}/fund-watchlist/${encodeURIComponent(slug)}`, {
            method,
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 403) {
            // Free tier limit reached -> upgrade modal (Subscribe CTA) instead of alert()
            if (typeof showUpgradeModal === 'function') {
                showUpgradeModal();
            } else {
                const data = await res.json().catch(() => ({}));
                alert(data.detail || 'Upgrade to Pro for unlimited fund watchlist.');
            }
            return;
        }
        if (!res.ok) throw new Error('Failed');
        isFollowingFund = !isFollowingFund;
        updateFundFollowButton();
    } catch (e) {
        console.error('[FundWatchlist] Toggle failed:', e);
    }
}

// ═══════════════════════════════════════════
// PROFILE
// ═══════════════════════════════════════════
function renderProfile() {
    const p = fundData.profile;
    const ms = fundData.market_stats;
    const ar = fundData.annual_report;

    // Objective
    if (p.investment_objective) {
        const el = document.getElementById('fund-objective');
        el.textContent = getLocalizedText(p.investment_objective, p.investment_objective_ar);
        el.style.display = '';
    }

    // Metadata grid
    const grid = document.getElementById('fund-metadata');
    const items = [
        { label: getLabel('fund_manager_label') || 'FUND MANAGER', value: getLocalizedText(p.fund_manager_company, p.fund_manager_company_ar) || '--' },
        { label: getLabel('fund_type_label') || 'TYPE', value: formatEnum(p.fund_type) },
        { label: getLabel('category') || 'CATEGORY', value: getFundCategoryName(p.fund_category) },
        { label: getLabel('inception_date') || 'INCEPTION', value: formatDate(p.inception_date) },
        { label: getLabel('currency') || 'CURRENCY', value: p.fund_currency || '--' },
        { label: getLabel('shariah_compliant') || 'SHARIAH', value: p.shariah_compliant ? (getLabel('yes') || 'Yes') : (p.shariah_compliant === false ? (getLabel('no') || 'No') : '--') },
        { label: getLabel('risk_level_label') || 'RISK LEVEL', value: formatEnum(p.risk_level) },
        { label: getLabel('nav_frequency_label') || 'NAV FREQ.', value: formatEnum(p.nav_frequency) },
        { label: getLabel('min_subscription') || 'MIN. SUBSCRIPTION', value: p.minimum_subscription != null ? fmtNum(p.minimum_subscription) + ' ' + (p.fund_currency || 'SAR') : '--' },
        { label: getLabel('aum') || 'AUM', value: ms && ms.latest_nav_total != null ? fmtNum(ms.latest_nav_total) + ' ' + (p.fund_currency || 'SAR') : '--' },
        { label: getLabel('latest_annual_report') || 'LATEST REPORT', value: ar ? formatDate(ar.reporting_period_end) : '--' },
        { label: getLabel('benchmark_label') || 'BENCHMARK', value: p.benchmark || '--' },
    ];

    grid.innerHTML = items.map(i =>
        `<div class="meta-item"><span class="meta-label">${i.label}</span><span class="meta-value">${escapeHtml(i.value)}</span></div>`
    ).join('');
}

// ═══════════════════════════════════════════
// FEES TAB
// ═══════════════════════════════════════════
function renderFeesTab() {
    const fees = fundData.fees;
    const tc = fundData.tc;

    // Fee schedule from TC
    const grid = document.getElementById('fee-schedule-grid');
    const tcFees = [
        { label: getLabel('management_fee') || 'Management Fee', value: fees?.tc_management_fee_pct ?? tc?.management_fee_pct },
        { label: getLabel('subscription_fee') || 'Subscription Fee', value: fees?.tc_subscription_fee_pct ?? tc?.subscription_fee_pct },
        { label: getLabel('redemption_fee') || 'Redemption Fee', value: fees?.tc_redemption_fee_pct ?? tc?.redemption_fee_pct },
        { label: getLabel('performance_fee') || 'Performance Fee', value: fees?.tc_performance_fee_pct ?? tc?.performance_fee_pct },
    ];
    grid.innerHTML = tcFees.map(f =>
        `<div class="fee-card"><div class="fee-label">${f.label}</div><div class="fee-value">${f.value != null ? f.value.toFixed(2) + '%' : '--'}</div></div>`
    ).join('');

    // TER — card-based like Sharpe
    if (fees && fees.total_expense_ratio != null) {
        const terGrid = document.getElementById('ter-grid');
        terGrid.style.display = '';
        const terNote = document.getElementById('ter-note');
        if (terNote) terNote.style.display = '';
        const pa = fundData.peer_averages;
        const peerTer = pa && pa.total_expense_ratio != null ? (pa.total_expense_ratio * 100).toFixed(2) + '%' : null;
        terGrid.innerHTML =
            `<div class="fee-card"><div class="fee-label">${getLabel('fund_ter') || 'Fund TER'}</div><div class="fee-value">${(fees.total_expense_ratio * 100).toFixed(2)}%</div></div>` +
            (peerTer ? `<div class="fee-card"><div class="fee-label">${getLabel('peer_avg') || 'Peer Avg'}</div><div class="fee-value">${peerTer}</div></div>` : '');
    }

    // Fund-of-Funds warning
    const cat = fundData.profile?.fund_category;
    if (cat && cat.toUpperCase().replace(/[\s_-]/g, '').includes('FUNDOFFUND')) {
        const fofWarning = document.createElement('div');
        fofWarning.style.cssText = 'background:rgba(234,179,8,0.1);border:1px solid rgba(234,179,8,0.3);border-radius:8px;padding:12px 16px;margin:12px 0;font-size:13px;color:var(--text-primary);line-height:1.5;';
        fofWarning.innerHTML = `<strong style="color:rgb(202,138,4);">⚠ ${getLabel('fof_notice_title') || 'Fund of Funds'}</strong><br>${getLabel('fof_notice') || 'This fund invests in other funds. The TER and expenses shown reflect only the direct costs of this fund and do not include fees charged by the underlying funds it holds.'}`;
        document.getElementById('ter-grid').insertAdjacentElement('afterend', fofWarning);
    }

    // Actual expense header — show reporting period end date with year
    const expHeader = document.getElementById('actual-expenses-header');
    if (expHeader && fundData.annual_report && fundData.annual_report.reporting_period_end) {
        const dateStr = formatDate(fundData.annual_report.reporting_period_end);
        const year = fundData.annual_report.reporting_period_end.slice(0, 4);
        const baseLabel = getLabel('actual_expenses_base') || 'Actual Expenses';
        expHeader.textContent = `${baseLabel} — ${year} (${dateStr})`;
    }

    // Actual expense table
    if (fees) {
        const currency = escapeHtml(fees.currency || fundData.profile.fund_currency || 'SAR');
        const aum = fees.average_net_assets || fees.net_asset_value;
        const rows = [
            { label: getLabel('management_fees') || 'Management Fees', value: fees.actual_management_fees },
            { label: getLabel('custody_fee') || 'Custody Fee', value: fees.actual_custody_fee },
            { label: getLabel('audit_fee') || 'Audit Fee', value: fees.actual_audit_fee },
            { label: getLabel('zakat_fee') || 'Zakat Fee', value: fees.actual_zakat_fee },
            { label: getLabel('directors_fee') || "Directors' Fee", value: fees.actual_directors_fee },
            { label: getLabel('cma_fee') || 'CMA Fee', value: fees.actual_cma_fee },
            { label: getLabel('tadawul_fee') || 'Tadawul Fee', value: fees.actual_tadawul_fee },
            { label: getLabel('other_expenses') || 'Other Expenses', value: fees.actual_other_expenses },
        ].filter(r => r.value != null && r.value !== 0);

        let html = rows.map(r => {
            const pctOfAum = (aum && aum > 0) ? ((r.value / aum) * 100).toFixed(2) + '%' : '--';
            return `<tr><td>${r.label}</td><td>${fmtNum(r.value)} ${currency}</td><td>${pctOfAum}</td></tr>`;
        }).join('');

        if (fees.actual_total_expenses != null) {
            const totalPct = fees.total_expense_ratio != null ? (fees.total_expense_ratio * 100).toFixed(2) + '%' : ((aum && aum > 0) ? ((fees.actual_total_expenses / aum) * 100).toFixed(2) + '%' : '--');
            html += `<tr class="total-row"><td>${getLabel('total_expenses') || 'Total Expenses'}</td><td>${fmtNum(fees.actual_total_expenses)} ${currency}</td><td>${totalPct}</td></tr>`;
        }
        document.getElementById('expense-table-body').innerHTML = html || '<tr><td colspan="3" style="text-align:center;">No expense data</td></tr>';
    }

    // Hypothetical 10K
    const hypGrid = document.getElementById('hyp-grid');
    if (fees && (fees.hyp_10k_1yr != null || fees.hyp_10k_5yr != null || fees.hyp_10k_10yr != null)) {
        const currency = escapeHtml(fees.currency || fundData.profile.fund_currency || 'SAR');
        const cards = [
            { period: getLabel('after_1_year') || 'After 1 Year', value: fees.hyp_10k_1yr },
            { period: getLabel('after_5_years') || 'After 5 Years', value: fees.hyp_10k_5yr },
            { period: getLabel('after_10_years') || 'After 10 Years', value: fees.hyp_10k_10yr },
        ];
        hypGrid.innerHTML = cards.map(c => {
            const amt = c.value != null ? fmtNum(Math.round(c.value)) + ' ' + currency : '--';
            const pct = c.value != null ? (c.value / 10000 * 100).toFixed(1) + '%' : '';
            const pctLabel = pct ? `<div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${pct} ${getLabel('of_initial') || 'of initial investment'}</div>` : '';
            return `<div class="hyp-card"><div class="hyp-period">${c.period}</div><div class="hyp-amount">${amt}</div>${pctLabel}<div class="hyp-note">${getLabel('fees_paid') || 'fees paid'}</div></div>`;
        }).join('');
    } else {
        hypGrid.innerHTML = '<div style="color:var(--text-muted);font-size:13px;">No hypothetical cost data available</div>';
    }
}

// ═══════════════════════════════════════════
// PERFORMANCE TAB
// ═══════════════════════════════════════════
function renderPerformanceTab() {
    const ms = fundData.market_stats;
    const ab = fundData.alpha_beta;
    const pa = fundData.peer_averages;

    // Sharpe Ratio — 1Y and 5Y with peer averages
    if (ms && (ms.sharpe_ratio != null || ms.sharpe_ratio_5y != null)) {
        document.getElementById('sharpe-highlight').style.display = '';
        const colorVal = (v) => v >= 0 ? 'var(--positive, #22c55e)' : 'var(--negative, #ef4444)';
        const fmtS = (v) => v != null ? `<span style="color:${colorVal(v)};">${v.toFixed(2)}</span>` : '--';

        let cards = '';
        // 1Y row
        if (ms.sharpe_ratio != null) {
            cards += `<div class="fee-card"><div class="fee-label">${getLabel('sharpe_ratio') || 'Reward for Risk (1Y)'}</div><div class="fee-value">${fmtS(ms.sharpe_ratio)}</div></div>`;
            cards += `<div class="fee-card"><div class="fee-label">${getLabel('peer_avg') || 'Peer Avg'} (1Y)</div><div class="fee-value">${fmtS(pa?.sharpe_ratio)}</div></div>`;
        }
        // 5Y row
        if (ms.sharpe_ratio_5y != null) {
            cards += `<div class="fee-card"><div class="fee-label">${getLabel('sharpe_ratio_5y') || 'Reward for Risk (5Y)'}</div><div class="fee-value">${fmtS(ms.sharpe_ratio_5y)}</div></div>`;
            cards += `<div class="fee-card"><div class="fee-label">${getLabel('peer_avg') || 'Peer Avg'} (5Y)</div><div class="fee-value">${fmtS(pa?.sharpe_ratio_5y)}</div></div>`;
        }
        document.getElementById('sharpe-grid').innerHTML = cards;
    }

    // Returns table — Fund return + Relative (vs Peers)
    const tbody = document.querySelector('#returns-table tbody');
    if (ms) {
        const relLabel = getLabel('relative_vs_peers') || 'Relative (vs Peers)';
        const headerRow = `<tr style="font-weight:600;font-size:12px;color:var(--text-muted);"><td>${getLabel('period') || 'Period'}</td><td>${getLabel('return_label') || 'Return'}</td><td>${relLabel}</td></tr>`;
        const rows = [
            { label: getLabel('period_3m') || '3 Months', value: ms.return_3m, peer: pa?.return_3m },
            { label: getLabel('period_6m') || '6 Months', value: ms.return_6m, peer: pa?.return_6m },
            { label: getLabel('period_1y') || '1 Year', value: ms.return_1y, peer: pa?.return_1y },
            { label: getLabel('period_3y') || '3 Years (Ann.)', value: ms.return_3y, peer: pa?.return_3y },
            { label: getLabel('period_5y') || '5 Years (Ann.)', value: ms.return_5y, peer: pa?.return_5y },
        ];
        tbody.innerHTML = headerRow + rows.map(r => {
            const formatted = r.value != null ? formatReturn(r.value) : '--';
            // Relative = fund return − peer avg return
            let relFmt = '--';
            if (r.value != null && r.peer != null) {
                relFmt = formatReturn(r.value - r.peer);
            }
            return `<tr><td><span dir="ltr">${r.label}</span></td><td>${formatted}</td><td>${relFmt}</td></tr>`;
        }).join('');
    } else {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;">No performance data</td></tr>';
    }

    // Risk metrics (volatility, beta, alpha — no R²)
    const riskGrid = document.getElementById('risk-grid');
    const riskCards = [
        { label: getLabel('volatility') || 'Volatility (1Y)', value: ms?.volatility_1y, fmt: v => (v * 100).toFixed(2) + '%' },
        { label: getLabel('beta') || 'Beta (5Y)', value: ab?.beta, fmt: v => v.toFixed(2) },
        { label: getLabel('alpha_label') || 'Edge vs Market (5Y, Ann.)', value: ab?.alpha, fmt: v => (v * 100).toFixed(2) + '%', colorCode: true },
    ];
    riskGrid.innerHTML = riskCards.map(c => {
        const val = c.value != null ? c.fmt(c.value) : '--';
        let style = '';
        if (c.colorCode && c.value != null) {
            style = `color:${c.value >= 0 ? 'var(--positive, #22c55e)' : 'var(--negative, #ef4444)'}`;
        }
        return `<div class="fee-card"><div class="fee-label">${c.label}</div><div class="fee-value" style="${style}">${val}</div></div>`;
    }).join('');

    // Chart controls
    document.querySelectorAll('#chart-controls .chart-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#chart-controls .chart-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadNavChart(btn.dataset.range);
        });
    });

    // Auto-load chart when performance tab is already active, otherwise defer to tab click
    const perfPane = document.getElementById('tab-performance');
    if (perfPane && perfPane.classList.contains('active')) {
        loadNavChart('3M');
    }
    // Otherwise, the setupTabs handler will load it when the tab is clicked
}

// ═══════════════════════════════════════════
// NAV CHART
// ═══════════════════════════════════════════
async function loadNavChart(period) {
    // Guard against a tab/range click before fund data has loaded (null-deref crash).
    if (!fundData || !fundData.profile) return;
    const slug = fundData.profile.fund_slug;
    const container = document.getElementById('nav-chart-container');

    try {
        const res = await fetch(`${API_BASE}/funds/${encodeURIComponent(slug)}/nav-history?period=${period}`);
        if (!res.ok) throw new Error('Failed');
        const data = await res.json();

        if (navChart) {
            navChart.remove();
            navChart = null;
        }
        container.innerHTML = '';

        if (!data.data || data.data.length === 0) {
            container.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);">No NAV data available</div>';
            return;
        }

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const chart = LightweightCharts.createChart(container, {
            width: container.clientWidth,
            height: 400,
            layout: {
                background: { type: 'solid', color: 'transparent' },
                textColor: isDark ? '#ccc' : '#333',
            },
            grid: {
                vertLines: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
                horzLines: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' },
            },
            timeScale: {
                borderColor: isDark ? '#333' : '#ddd',
                fixLeftEdge: true,
                fixRightEdge: true,
                rightOffset: 2,
            },
            rightPriceScale: { borderColor: isDark ? '#333' : '#ddd' },
            // Crosshair: hovering shows date (time axis) + NAV value (price axis) labels.
            crosshair: {
                mode: (LightweightCharts.CrosshairMode && LightweightCharts.CrosshairMode.Magnet) || 1,
                vertLine: {
                    visible: true,
                    labelVisible: true,
                    color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)',
                    width: 1,
                    style: LightweightCharts.LineStyle ? LightweightCharts.LineStyle.Dashed : 2,
                },
                horzLine: {
                    visible: true,
                    labelVisible: true,
                    color: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)',
                    width: 1,
                    style: LightweightCharts.LineStyle ? LightweightCharts.LineStyle.Dashed : 2,
                },
            },
        });

        const lineSeries = chart.addSeries(LightweightCharts.AreaSeries, {
            lineColor: '#274A3A',
            topColor: 'rgba(39,74,58,0.4)',
            bottomColor: 'rgba(39,74,58,0.05)',
            lineWidth: 2,
        });

        const mapped = data.data.map(d => ({ time: d.date, value: d.nav_per_unit }));
        lineSeries.setData(mapped);
        navChart = chart;

        // Defer fitContent to next frame so container is fully laid out
        requestAnimationFrame(() => {
            chart.timeScale().fitContent();
        });

        // Resize
        const ro = new ResizeObserver(() => {
            chart.applyOptions({ width: container.clientWidth });
        });
        ro.observe(container);
    } catch (err) {
        container.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-muted);">Failed to load chart</div>';
    }
}

// ═══════════════════════════════════════════
// HOLDINGS TAB
// ═══════════════════════════════════════════
function renderHoldingsTab() {
    const ar = fundData.annual_report;
    const container = document.getElementById('holdings-container');

    if (!ar || !ar.holdings_json) return;

    let holdings = ar.holdings_json;
    if (typeof holdings === 'string') { try { holdings = JSON.parse(holdings); } catch (e) { return; } }
    if (!Array.isArray(holdings) || holdings.length === 0) return;

    let html = '';
    holdings.forEach(breakdown => {
        const items = (breakdown.holdings || []).filter(h => h.percentage != null);
        if (items.length === 0) return;

        const title = (breakdown.breakdown_type || 'Holdings').replace(/_/g, ' ');
        html += `<div class="tab-section-header">${escapeHtml(title)}</div>`;
        html += `<div style="background:var(--bg-card);border:1px solid var(--border-color);border-radius:10px;padding:16px;margin-bottom:24px;">`;
        html += `<ul class="holdings-list">`;
        html += items.map(h => {
            const name = h.name || h.security_name || h.holding_name || 'Unknown';
            const pct = h.percentage.toFixed(2) + '%';
            return `<li><span style="color:var(--text-primary);font-weight:500;">${escapeHtml(name)}</span><span style="font-family:'JetBrains Mono',monospace;color:var(--text-muted);">${pct}</span></li>`;
        }).join('');
        html += `</ul></div>`;
    });

    if (html) container.innerHTML = html;
}

// ═══════════════════════════════════════════
// FINANCIALS TAB
// ═══════════════════════════════════════════
function renderFinancialsTab() {
    const ar = fundData.annual_report;

    // Dynamic header with reporting period date and year
    const finHeader = document.getElementById('financials-header');
    if (finHeader && ar && ar.reporting_period_end) {
        const dateStr = formatDate(ar.reporting_period_end);
        const year = ar.reporting_period_end.slice(0, 4);
        const baseLabel = getLabel('fund_financials_base') || 'Fund Financials';
        finHeader.textContent = `${baseLabel} — ${year} (${dateStr})`;
    }

    const tbody = document.querySelector('#financials-table tbody');
    if (ar) {
        const currency = escapeHtml(ar.currency || fundData.profile.fund_currency || 'SAR');
        const rows = [
            { label: getLabel('total_income') || 'Total Income', value: ar.total_income },
            { label: getLabel('total_expenses') || 'Total Expenses', value: ar.total_expenses },
            { label: getLabel('net_income') || 'Net Income', value: ar.net_income },
            { label: getLabel('total_assets') || 'Total Assets', value: ar.total_assets },
            { label: getLabel('total_liabilities') || 'Total Liabilities', value: ar.total_liabilities },
            { label: getLabel('net_asset_value_label') || 'Net Asset Value', value: ar.net_asset_value },
            { label: getLabel('units_in_issue') || 'Units in Issue', value: ar.units_in_issue, isCnt: true },
            { label: getLabel('nav_per_unit') || 'NAV per Unit', value: ar.nav_per_unit, isNav: true },
        ];
        tbody.innerHTML = rows.map(r => {
            if (r.value == null) return '';
            const formatted = r.isCnt ? fmtNum(r.value) : (r.isNav ? r.value.toFixed(4) + ' ' + currency : fmtNum(r.value) + ' ' + currency);
            return `<tr><td>${r.label}</td><td>${formatted}</td></tr>`;
        }).join('') || '<tr><td colspan="2" style="text-align:center;">No financial data</td></tr>';
    } else {
        tbody.innerHTML = '<tr><td colspan="2" style="text-align:center;">No annual report data available</td></tr>';
    }
}

// ═══════════════════════════════════════════
// MANAGERS TAB
// ═══════════════════════════════════════════
function renderManagersTab() {
    const tc = fundData.tc;
    if (!tc || !tc.managers) return;

    let managers = tc.managers;
    if (typeof managers === 'string') { try { managers = JSON.parse(managers); } catch (e) { managers = null; } }
    if (managers && !Array.isArray(managers) && managers.managers) managers = managers.managers;
    if (!Array.isArray(managers) || managers.length === 0) return;

    function renderPersonItem(m) {
        const name = m.name || m.manager_name || 'Unknown';
        const title = m.position_title || m.role || '';
        return `<li style="flex-direction:column;align-items:flex-start;gap:2px;">
            <span style="color:var(--text-primary);font-weight:500;">${escapeHtml(name)}</span>
            <span style="font-size:11px;color:var(--text-muted);">${escapeHtml(title)}</span>
        </li>`;
    }

    // Fund Manager (MANAGEMENT_COMPANY)
    const mgmtCompany = managers.filter(m => m.role === 'MANAGEMENT_COMPANY');
    if (mgmtCompany.length > 0) {
        document.getElementById('mgmt-company-section').style.display = '';
        document.getElementById('mgmt-company-list').innerHTML = mgmtCompany.map(renderPersonItem).join('');
    }

    // Board Members
    const board = managers.filter(m => m.role === 'BOARD_MEMBER');
    if (board.length > 0) {
        document.getElementById('board-members-section').style.display = '';
        document.getElementById('board-members-list').innerHTML = board.map(renderPersonItem).join('');
    }

    // Shariah Advisors
    const shariah = managers.filter(m => m.role === 'SHARIA_ADVISOR');
    if (shariah.length > 0) {
        document.getElementById('shariah-advisors-section').style.display = '';
        document.getElementById('shariah-advisors-list').innerHTML = shariah.map(renderPersonItem).join('');
    }
}

// ═══════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════
// getLabel() is provided globally by i18n.js — do NOT shadow it here

function formatEnum(val) {
    if (!val) return '--';
    return val.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).replace(/\bOf\b/g, 'of');
}

function formatDate(val) {
    if (!val) return '--';
    // Handle YYYYMMDD
    if (/^\d{8}$/.test(val)) {
        const d = new Date(val.slice(0, 4) + '-' + val.slice(4, 6) + '-' + val.slice(6, 8));
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }
    return val;
}

function fmtNum(val) {
    if (val == null) return '--';
    if (Math.abs(val) >= 1e9) return (val / 1e9).toFixed(2) + 'B';
    if (Math.abs(val) >= 1e6) return (val / 1e6).toFixed(2) + 'M';
    if (Math.abs(val) >= 1e3) return val.toLocaleString('en-US', { maximumFractionDigits: 0 });
    return val.toLocaleString('en-US', { maximumFractionDigits: 2 });
}

function formatReturn(val) {
    if (val == null) return '--';
    const pct = (val * 100).toFixed(2);
    const sign = val >= 0 ? '+' : '';
    const cls = val >= 0 ? 'var(--positive, #22c55e)' : 'var(--negative, #ef4444)';
    return `<span style="font-family:'JetBrains Mono',monospace;color:${cls};">${sign}${pct}%</span>`;
}
