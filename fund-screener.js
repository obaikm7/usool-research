const API_BASE = '/api';

// Column definitions with filter config
const COLUMN_DEFS = {
    fund_name: { label: 'Fund', i18nKey: 'fund_name', format: v => v || '-', className: 'fund-name-cell', filterable: false },
    fund_category: {
        label: 'Category',
        i18nKey: 'category',
        format: v => getFundCategoryName(v),
        filterable: false
    },

    // Returns Group
    return_3m: {
        label: '3M Return',
        i18nKey: 'fund_return_3m',
        format: v => {
            if (v === null || v === undefined) return '-';
            const pct = (v * 100).toFixed(1);
            return v > 0 ? '+' + pct + '%' : pct + '%';
        },
        colorize: true,
        filterable: true,
        filterKey: 'return_3m',
        isPercent: true
    },
    return_1y: {
        label: '1Y Return',
        i18nKey: 'fund_return_1y',
        format: v => {
            if (v === null || v === undefined) return '-';
            const pct = (v * 100).toFixed(1);
            return v > 0 ? '+' + pct + '%' : pct + '%';
        },
        colorize: true,
        filterable: true,
        filterKey: 'return_1y',
        isPercent: true
    },
    return_5y: {
        label: '5Y Return',
        i18nKey: 'fund_return_5y',
        format: v => {
            if (v === null || v === undefined) return '-';
            const pct = (v * 100).toFixed(1);
            return v > 0 ? '+' + pct + '%' : pct + '%';
        },
        colorize: true,
        filterable: true,
        filterKey: 'return_5y',
        isPercent: true
    },

    // Risk Group
    volatility_1y: {
        label: 'Volatility',
        i18nKey: 'volatility',
        format: v => v ? (v * 100).toFixed(1) + '%' : '-',
        filterable: true,
        filterKey: 'volatility_1y',
        isPercent: true
    },
    beta: {
        label: 'Beta',
        i18nKey: 'beta',
        format: v => v ? v.toFixed(2) : '-',
        filterable: true,
        filterKey: 'beta',
        isPercent: false
    },
    alpha: {
        label: 'Edge vs Market (Ann.)',
        i18nKey: 'alpha',
        format: v => {
            if (v === null || v === undefined) return '-';
            const pct = (v * 100).toFixed(2);
            return v > 0 ? '+' + pct + '%' : pct + '%';
        },
        colorize: true,
        filterable: true,
        filterKey: 'alpha',
        isPercent: true
    },
    sharpe_ratio: {
        label: 'Reward for Risk',
        i18nKey: 'sharpe_ratio',
        format: v => v ? v.toFixed(2) : '-',
        filterable: true,
        filterKey: 'sharpe_ratio',
        isPercent: false
    },

    // Fees Group
    ter: {
        label: 'TER',
        i18nKey: 'ter',
        format: v => v ? (v * 100).toFixed(2) + '%' : '-',
        filterable: true,
        filterKey: 'ter',
        isPercent: true
    }
};

// Mandatory columns (always shown first)
const MANDATORY_COLS = ['fund_name', 'fund_category'];

// State
let activeColumns = [...MANDATORY_COLS, 'return_3m', 'volatility_1y', 'ter'];
let fundsData = [];
let allFundsData = []; // Unfiltered data from API
let filterValues = {};
let sortColumn = null;
let sortDirection = 0;  // 0 = none, 1 = asc, -1 = desc
let screenerPage = 0;
const SCREENER_PAGE_SIZE = 10;

// Elements
const categoryFilter = document.getElementById('category-filter');
const applyBtn = document.getElementById('apply-filters');
const clearBtn = document.getElementById('clear-filters');
const filtersGrid = document.getElementById('filters-grid');
const resultsHeader = document.getElementById('results-header');
const resultsBody = document.getElementById('results-body');
const resultsCount = document.getElementById('results-count');

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadFundSidebar();
    setupColumnToggles();
    setupTheme();
    renderFilters();
    applyFilters();
});

// Event Listeners (guarded: the buttons are absent once the Pro wall is shown)
if (applyBtn) applyBtn.addEventListener('click', applyFilters);
if (clearBtn) clearBtn.addEventListener('click', clearFilters);

// ═══════════════════════════════════════════
// SIDEBAR
// ═══════════════════════════════════════════

async function loadFundSidebar() {
    try {
        const res = await fetch(`${API_BASE}/funds`);
        if (!res.ok) throw new Error('Failed');
        const funds = await res.json();
        renderFundSidebar(funds);

        // Populate category filter dropdown
        const categories = new Set();
        funds.forEach(f => {
            if (f.fund_category) categories.add(f.fund_category);
        });
        [...categories].sort((a, b) => getFundCategoryName(a).localeCompare(getFundCategoryName(b))).forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat;
            opt.textContent = getFundCategoryName(cat);
            categoryFilter.appendChild(opt);
        });
    } catch (err) {
        document.getElementById('fund-category-list').innerHTML =
            '<div style="padding: 12px; color: var(--text-muted); font-size: 12px;">Failed to load</div>';
    }
}

function renderFundSidebar(funds) {
    const container = document.getElementById('fund-category-list');
    container.innerHTML = '';
    const TRUNCATE_AT = 10;

    const categories = {};
    funds.forEach(f => {
        const cat = f.fund_category || 'OTHER';
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(f);
    });

    const allGroups = [];

    Object.keys(categories).sort((a, b) => getFundCategoryName(a).localeCompare(getFundCategoryName(b))).forEach(cat => {
        const catFunds = categories[cat];
        const displayName = getFundCategoryName(cat);

        const groupDiv = document.createElement('div');
        groupDiv.className = 'industry-group collapsed';

        const headerDiv = document.createElement('a');
        headerDiv.className = 'industry-header';
        headerDiv.href = `funds-category.html?category=${encodeURIComponent(cat)}`;
        headerDiv.innerHTML = `<span class="arrow">▼</span> ${displayName} <span class="count">(${catFunds.length})</span>`;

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
            div.style.cssText = 'font-size:11px;text-decoration:none;';
            fundsDiv.appendChild(div);
            fundItems.push(div);
        });

        // "Show more" expands in place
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

            fundItems.forEach((item, i) => {
                if (i >= TRUNCATE_AT) item.style.display = 'none';
            });
        }

        groupDiv.appendChild(headerDiv);
        groupDiv.appendChild(fundsDiv);
        container.appendChild(groupDiv);

        allGroups.push({ groupDiv, fundItems, showMoreBtn });
    });

    // Wire sidebar search
    const searchInput = document.getElementById('fund-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.toLowerCase().trim();
            allGroups.forEach(g => {
                if (query === '') {
                    g.groupDiv.classList.add('collapsed');
                    g.fundItems.forEach((item, i) => {
                        item.style.display = (g.showMoreBtn && i >= TRUNCATE_AT) ? 'none' : '';
                    });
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
// COLUMN TOGGLES
// ═══════════════════════════════════════════

const MAX_OPTIONAL_COLS = 3;

function setupColumnToggles() {
    const allToggles = document.querySelectorAll('.col-toggle input');

    function updateToggleStates() {
        const selectedCount = activeColumns.filter(c => !MANDATORY_COLS.includes(c)).length;
        const atLimit = selectedCount >= MAX_OPTIONAL_COLS;

        allToggles.forEach(input => {
            const label = input.closest('.col-toggle');
            if (!input.checked && atLimit) {
                input.disabled = true;
                label.classList.add('disabled');
                label.title = `Max ${MAX_OPTIONAL_COLS} columns selected`;
            } else {
                input.disabled = false;
                label.classList.remove('disabled');
                label.title = '';
            }
        });
    }

    allToggles.forEach(input => {
        input.addEventListener('change', () => {
            const col = input.dataset.col;
            const label = input.closest('.col-toggle');

            if (input.checked) {
                label.classList.add('active');
                if (!activeColumns.includes(col)) activeColumns.push(col);
            } else {
                label.classList.remove('active');
                activeColumns = activeColumns.filter(c => c !== col);
            }

            updateToggleStates();
            renderFilters();
            renderTable();
        });
    });

    // Initialize activeColumns from checkboxes
    activeColumns = [...MANDATORY_COLS];
    document.querySelectorAll('.col-toggle input:checked').forEach(input => {
        const col = input.dataset.col;
        if (!activeColumns.includes(col)) activeColumns.push(col);
    });

    updateToggleStates();
}

// ═══════════════════════════════════════════
// FILTERS
// ═══════════════════════════════════════════

function renderFilters() {
    filtersGrid.innerHTML = '';

    const filterableCols = activeColumns.filter(col => COLUMN_DEFS[col]?.filterable);

    if (filterableCols.length === 0) {
        filtersGrid.innerHTML = '<span class="filters-empty">Select columns to enable range filters</span>';
        return;
    }

    filterableCols.forEach(col => {
        const def = COLUMN_DEFS[col];
        const suffix = def.isPercent ? ' %' : '';

        let filterLabel = def.label;
        if (typeof getLabel === 'function' && def.i18nKey) {
            const translated = getLabel(def.i18nKey);
            if (translated && translated !== def.i18nKey) filterLabel = translated;
        }

        const item = document.createElement('div');
        item.className = 'filter-item';
        item.innerHTML = `
            <span class="filter-label">${filterLabel}</span>
            <div class="filter-inputs">
                <input type="number" data-filter="${col}" data-type="min" placeholder="Min${suffix}" step="any">
                <span>–</span>
                <input type="number" data-filter="${col}" data-type="max" placeholder="Max${suffix}" step="any">
            </div>
        `;

        const minInput = item.querySelector('[data-type="min"]');
        const maxInput = item.querySelector('[data-type="max"]');

        if (filterValues[col]) {
            if (filterValues[col].min !== null) minInput.value = filterValues[col].min;
            if (filterValues[col].max !== null) maxInput.value = filterValues[col].max;
        }

        minInput.addEventListener('input', () => {
            if (!filterValues[col]) filterValues[col] = { min: null, max: null };
            filterValues[col].min = minInput.value !== '' ? parseFloat(minInput.value) : null;
        });
        maxInput.addEventListener('input', () => {
            if (!filterValues[col]) filterValues[col] = { min: null, max: null };
            filterValues[col].max = maxInput.value !== '' ? parseFloat(maxInput.value) : null;
        });

        filtersGrid.appendChild(item);
    });
}

// ═══════════════════════════════════════════
// THEME
// ═══════════════════════════════════════════

function setupTheme() {
    const saved = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
}

// ═══════════════════════════════════════════
// APPLY / CLEAR FILTERS
// ═══════════════════════════════════════════

async function applyFilters() {
    const category = categoryFilter.value;

    resultsBody.innerHTML = `<tr><td colspan="${activeColumns.length}" style="text-align:center;">Loading...</td></tr>`;

    try {
        // Fetch once and cache
        if (allFundsData.length === 0) {
            const res = await fetch(`${API_BASE}/funds/screener`);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            allFundsData = await res.json();
        }

        let data = [...allFundsData];

        // Category filter
        if (category) {
            data = data.filter(f => f.fund_category === category);
        }

        // Client-side range filters
        fundsData = data.filter(f => {
            for (const col of activeColumns) {
                const def = COLUMN_DEFS[col];
                if (!def?.filterable) continue;

                const filter = filterValues[col];
                if (!filter) continue;

                let value = f[col];

                // Convert to percentage for comparison if needed
                if (def.isPercent && value !== null && value !== undefined) {
                    value = value * 100;
                }

                if (filter.min !== null) {
                    if (value === null || value === undefined || value < filter.min) return false;
                }
                if (filter.max !== null) {
                    if (value === null || value === undefined || value > filter.max) return false;
                }
            }
            return true;
        });

        screenerPage = 0;
        renderTable();
    } catch (err) {
        resultsBody.innerHTML = `<tr><td colspan="${activeColumns.length}" style="text-align:center; color: var(--danger);">Error loading results</td></tr>`;
    }
}

function clearFilters() {
    categoryFilter.value = '';
    filterValues = {};
    document.querySelectorAll('.filter-inputs input').forEach(input => input.value = '');
    applyFilters();
}

// ═══════════════════════════════════════════
// PAGINATION
// ═══════════════════════════════════════════

function changeScreenerPage(delta) {
    const maxPage = Math.max(0, Math.ceil(fundsData.length / SCREENER_PAGE_SIZE) - 1);
    screenerPage = Math.max(0, Math.min(maxPage, screenerPage + delta));
    renderTable();
}

// ═══════════════════════════════════════════
// TABLE RENDERING
// ═══════════════════════════════════════════

function renderTable() {
    // Sort data if a sort is active
    if (sortColumn && sortDirection !== 0) {
        fundsData.sort((a, b) => {
            const va = a[sortColumn];
            const vb = b[sortColumn];
            if (va === null || va === undefined) return 1;
            if (vb === null || vb === undefined) return -1;
            if (typeof va === 'string') return sortDirection * va.localeCompare(vb);
            return sortDirection * (va - vb);
        });
    }

    // Render header
    const headerRow = resultsHeader.querySelector('tr') || document.createElement('tr');
    headerRow.innerHTML = '';
    activeColumns.forEach(col => {
        const th = document.createElement('th');
        const def = COLUMN_DEFS[col];
        let label = def?.label || col;
        if (typeof getLabel === 'function' && def?.i18nKey) {
            const translated = getLabel(def.i18nKey);
            if (translated && translated !== def.i18nKey) label = translated;
        }

        th.textContent = label;
        th.dataset.col = col;
        th.style.cursor = 'pointer';
        th.style.userSelect = 'none';
        th.style.whiteSpace = 'nowrap';
        th.title = 'Click to sort';

        if (sortColumn === col && sortDirection !== 0) {
            th.classList.add(sortDirection === 1 ? 'sorted-asc' : 'sorted-desc');
        }

        th.addEventListener('click', () => {
            if (sortColumn === col) {
                sortDirection = sortDirection === 1 ? -1 : 0;
                if (sortDirection === 0) sortColumn = null;
            } else {
                sortColumn = col;
                sortDirection = 1;
            }
            screenerPage = 0;
            renderTable();
        });
        headerRow.appendChild(th);
    });
    if (!resultsHeader.contains(headerRow)) {
        resultsHeader.appendChild(headerRow);
    }

    // Update count
    let fundsLabel = 'funds found';
    if (typeof getLabel === 'function') {
        const translated = getLabel('funds_found');
        if (translated && translated !== 'funds_found') fundsLabel = translated;
    }
    resultsCount.textContent = `${fundsData.length} ${fundsLabel}`;

    // Render body
    if (fundsData.length === 0) {
        resultsBody.innerHTML = `<tr><td colspan="${activeColumns.length}" style="text-align:center;">No funds match your filters</td></tr>`;
        document.getElementById('screener-pagination').style.display = 'none';
        return;
    }

    const totalPages = Math.ceil(fundsData.length / SCREENER_PAGE_SIZE);
    const start = screenerPage * SCREENER_PAGE_SIZE;
    const pageData = fundsData.slice(start, start + SCREENER_PAGE_SIZE);

    resultsBody.innerHTML = '';

    pageData.forEach(f => {
        const tr = document.createElement('tr');
        tr.onclick = () => window.location.href = `fund.html?slug=${encodeURIComponent(f.fund_slug)}`;

        activeColumns.forEach(col => {
            const td = document.createElement('td');
            const def = COLUMN_DEFS[col];
            const value = f[col];

            // For fund_name, use Arabic variant if available
            if (col === 'fund_name') {
                td.textContent = getLocalizedText(value, f.fund_name_ar) || '-';
            } else {
                td.textContent = def?.format ? def.format(value) : (value ?? '-');
            }

            if (def?.className) {
                td.className = def.className;
            }

            if (def?.colorize && value !== null && value !== undefined) {
                if (value > 0) td.classList.add('positive');
                else if (value < 0) td.classList.add('negative');
            }

            tr.appendChild(td);
        });

        resultsBody.appendChild(tr);
    });

    // Pagination
    const paginationEl = document.getElementById('screener-pagination');
    paginationEl.style.display = 'flex';
    document.getElementById('screener-page-info').textContent = `${start + 1}\u2013${Math.min(start + SCREENER_PAGE_SIZE, fundsData.length)} of ${fundsData.length}`;
    document.getElementById('screener-prev-btn').disabled = screenerPage === 0;
    document.getElementById('screener-next-btn').disabled = screenerPage >= totalPages - 1;
    document.getElementById('screener-prev-btn').style.opacity = screenerPage === 0 ? '0.4' : '1';
    document.getElementById('screener-next-btn').style.opacity = screenerPage >= totalPages - 1 ? '0.4' : '1';
}
