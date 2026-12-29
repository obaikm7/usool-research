const API_BASE = '/api';

// sane() and SANITY_BOUNDS are provided by sanity.js (loaded before this script)

// Column definitions with filter config
const COLUMN_DEFS = {
    ticker: { label: 'Ticker', i18nKey: 'ticker', format: v => v, className: 'ticker-cell', filterable: false },
    name: { label: 'Company', i18nKey: 'company', format: v => v, filterable: false },
    sector: { label: 'Sector', i18nKey: 'sector', format: v => getIndustryName(v), filterable: false },

    // Valuation Group
    pe_ratio: {
        label: 'P/E',
        i18nKey: 'pe_ratio',
        format: v => v ? v.toFixed(1) + 'x' : '-',
        filterable: true,
        filterKey: 'pe_ratio',
        isPercent: false
    },
    pb_ratio: {
        label: 'P/B',
        i18nKey: 'pb_ratio',
        format: v => v ? v.toFixed(2) + 'x' : '-',
        filterable: true,
        filterKey: 'pb_ratio',
        isPercent: false
    },
    ev_ebitda: {
        label: 'EV/EBITDA',
        i18nKey: 'ev_ebitda',
        format: v => v ? v.toFixed(1) + 'x' : '-',
        filterable: true,
        filterKey: 'ev_ebitda',
        isPercent: false
    },
    ev_sales: {
        label: 'EV/Sales',
        i18nKey: 'ev_sales',
        format: v => v ? v.toFixed(2) + 'x' : '-',
        filterable: true,
        filterKey: 'ev_sales',
        isPercent: false
    },
    // fair_value + upside columns removed (CMA compliance: no per-share price target)

    // Risk & Cost Group
    beta: {
        label: 'Beta',
        i18nKey: 'beta',
        format: v => v ? v.toFixed(2) : '-',
        filterable: true,
        filterKey: 'beta',
        isPercent: false
    },
    cost_of_equity: {
        label: 'Ke',
        i18nKey: 'cost_of_equity',
        format: v => v ? (v * 100).toFixed(1) + '%' : '-',
        filterable: true,
        filterKey: 'cost_of_equity',
        isPercent: true
    },
    de_ratio: {
        label: 'D/E',
        i18nKey: 'de_ratio',
        format: v => v ? v.toFixed(2) + 'x' : '-',
        filterable: true,
        filterKey: 'de_ratio',
        isPercent: false
    },

    // Profitability Group
    div_yield: {
        label: 'Div Yield',
        i18nKey: 'div_yield',
        format: v => v ? (v * 100).toFixed(1) + '%' : '-',
        colorize: true,
        filterable: true,
        filterKey: 'div_yield',
        isPercent: true
    },
    fundamental_growth: {
        label: 'Sustainable Growth Rate',
        i18nKey: 'fundamental_growth',
        format: v => v ? (v * 100).toFixed(1) + '%' : '-',
        colorize: true,
        filterable: true,
        filterKey: 'fundamental_growth',
        isPercent: true
    },
    payout_ratio: {
        label: 'Payout',
        i18nKey: 'payout_ratio',
        format: v => v ? (v * 100).toFixed(1) + '%' : '-',
        filterable: true,
        filterKey: 'payout_ratio',
        isPercent: true
    },
    profit_margin: {
        label: 'Margin',
        i18nKey: 'margin',
        format: v => v ? (v * 100).toFixed(1) + '%' : '-',
        colorize: true,
        filterable: true,
        filterKey: 'profit_margin',
        isPercent: true
    },
    roic: {
        label: 'ROIC',
        i18nKey: 'roic',
        format: v => v ? (v * 100).toFixed(1) + '%' : '-',
        colorize: true,
        filterable: true,
        filterKey: 'roic',
        isPercent: true
    },
    // Feature F: Health & Quality (standard companies; null => '—', which the sort pushes last)
    piotroski_f: {
        label: 'Financial Health',
        i18nKey: 'piotroski_f',
        format: v => (v === null || v === undefined) ? '—' : String(v),
        filterable: true,
        filterKey: 'piotroski_f',
        isPercent: false
    },
    altman_zone: {
        label: 'Resilience',
        i18nKey: 'altman_zone',
        format: v => v || '—',
        filterable: false
    },
    altman_z: {
        label: 'Resilience Score',
        i18nKey: 'altman_z',
        format: v => (v === null || v === undefined) ? '—' : v.toFixed(2),
        filterable: true,
        filterKey: 'altman_z',
        isPercent: false
    },
    radar_health: {
        label: 'Health Score',
        i18nKey: 'radar_health',
        format: v => (v === null || v === undefined) ? '—' : String(v),
        filterable: true,
        filterKey: 'radar_health',
        isPercent: false
    },
    radar_value: {
        label: 'Value Score',
        i18nKey: 'radar_value',
        format: v => (v === null || v === undefined) ? '—' : String(v),
        filterable: true,
        filterKey: 'radar_value',
        isPercent: false
    }
};

// Mandatory columns (always shown first)
const MANDATORY_COLS = ['ticker', 'name', 'sector'];

// State
let activeColumns = [...MANDATORY_COLS, 'profit_margin', 'beta', 'roic'];
let companiesData = [];
let filterValues = {}; // Stores min/max for each filter
let sortColumn = null;  // Currently sorted column key
let sortDirection = 0;  // 0 = none, 1 = asc, -1 = desc
let screenerPage = 0;
const SCREENER_PAGE_SIZE = 10;

// Elements
const sectorFilter = document.getElementById('sector-filter');
const applyBtn = document.getElementById('apply-filters');
const clearBtn = document.getElementById('clear-filters');
const filtersGrid = document.getElementById('filters-grid');
const resultsHeader = document.getElementById('results-header');
const resultsBody = document.getElementById('results-body');
const resultsCount = document.getElementById('results-count');

// Init
document.addEventListener('DOMContentLoaded', () => {
    setupTheme();
    loadCompanyList();
    // Defensive: if the screener results table is absent (e.g. replaced by the Pro
    // upgrade wall), skip screener-specific init so it never operates on missing elements.
    if (!document.getElementById('results-body')) return;
    loadSectors();
    setupColumnToggles();
    renderFilters();
    applyFilters();
});

// Event Listeners (guarded: the buttons are absent once the Pro wall is shown)
if (applyBtn) applyBtn.addEventListener('click', applyFilters);
if (clearBtn) clearBtn.addEventListener('click', clearFilters);

// Industry names are provided by getIndustryName() from i18n.js (EN + AR)

// Load sidebar company list with industry groups
async function loadCompanyList() {
    try {
        const res = await fetch(`${API_BASE}/companies`);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const companies = await res.json();
        const container = document.getElementById('company-list');
        container.innerHTML = '';

        // Group companies by sector
        const sectors = {};
        companies.forEach(c => {
            const sector = c.sector || 'Other';
            if (!sectors[sector]) sectors[sector] = [];
            sectors[sector].push(c);
        });

        // Sort sectors alphabetically by display name (excluding 'Index')
        const sortedSectors = Object.keys(sectors).filter(s => s !== 'Index').sort((a, b) => getIndustryName(a).localeCompare(getIndustryName(b)));

        sortedSectors.forEach(sector => {
            const sectorCompanies = sectors[sector];
            const displayName = getIndustryName(sector);

            // Create industry group container
            const groupDiv = document.createElement('div');
            groupDiv.className = 'industry-group collapsed'; // Start collapsed

            // Industry header (clickable to industry page)
            const headerDiv = document.createElement('a');
            headerDiv.className = 'industry-header';
            headerDiv.href = `industry.html?sector=${encodeURIComponent(sector)}`;
            headerDiv.innerHTML = `<span class="arrow">▼</span> ${displayName} <span class="count">(${sectorCompanies.length})</span>`;

            // Toggle expand/collapse on arrow click
            headerDiv.addEventListener('click', (e) => {
                if (e.target.classList.contains('arrow')) {
                    e.preventDefault();
                    groupDiv.classList.toggle('collapsed');
                }
            });

            // Companies container
            const companiesDiv = document.createElement('div');
            companiesDiv.className = 'industry-companies';

            sectorCompanies.forEach(company => {
                const div = document.createElement('a');
                div.className = 'nav-item indented';
                div.href = `index.html?ticker=${company.ticker}`;
                div.textContent = `${company.ticker} - ${company.name}`;
                companiesDiv.appendChild(div);
            });

            groupDiv.appendChild(headerDiv);
            groupDiv.appendChild(companiesDiv);
            container.appendChild(groupDiv);
        });
    } catch (err) {
    }
}

// Load sectors for dropdown (using short names)
async function loadSectors() {
    try {
        const res = await fetch(`${API_BASE}/sectors`);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const sectors = await res.json();
        sectors.filter(sector => sector !== 'Index')
            .sort((a, b) => getIndustryName(a).localeCompare(getIndustryName(b)))
            .forEach(sector => {
                const opt = document.createElement('option');
                opt.value = sector;
                opt.textContent = getIndustryName(sector);
                sectorFilter.appendChild(opt);
            });
    } catch (err) {
    }
}

// Setup column toggle handlers
const MAX_OPTIONAL_COLS = 3; // Limit to prevent table from getting too wide

function setupColumnToggles() {
    const allToggles = document.querySelectorAll('.col-toggle input');

    function updateToggleStates() {
        // Count currently selected optional columns (excluding mandatory)
        const selectedCount = activeColumns.filter(c => !MANDATORY_COLS.includes(c)).length;
        const atLimit = selectedCount >= MAX_OPTIONAL_COLS;

        allToggles.forEach(input => {
            const label = input.closest('.col-toggle');
            if (!input.checked && atLimit) {
                // Disable unchecked checkboxes when at limit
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

    // Apply initial toggle states
    updateToggleStates();
}

// Render dynamic filter inputs based on active columns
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

        // Get translated label using i18n
        const filterLabel = typeof getLabel === 'function' && def.i18nKey ? getLabel(def.i18nKey) : def.label;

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

        // Restore values if they exist
        const minInput = item.querySelector('[data-type="min"]');
        const maxInput = item.querySelector('[data-type="max"]');

        if (filterValues[col]) {
            if (filterValues[col].min !== null) minInput.value = filterValues[col].min;
            if (filterValues[col].max !== null) maxInput.value = filterValues[col].max;
        }

        // Save values on change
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

// Load saved theme
function setupTheme() {
    const saved = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
}

// Apply filters
async function applyFilters() {
    const sector = sectorFilter.value;

    resultsBody.innerHTML = `<tr><td colspan="${activeColumns.length}" style="text-align:center;">Loading...</td></tr>`;

    try {
        const params = new URLSearchParams();
        if (sector) params.append('sector', sector);

        const url = `${API_BASE}/companies/search?${params.toString()}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        let data = await res.json();

        // Apply client-side range filters
        companiesData = data.filter(c => {
            for (const col of activeColumns) {
                const def = COLUMN_DEFS[col];
                if (!def?.filterable) continue;

                const filter = filterValues[col];
                if (!filter) continue;

                let value = c[col];

                // Convert to percentage for comparison if needed
                if (def.isPercent && value !== null) {
                    value = value * 100;
                }

                if (filter.min !== null) {
                    if (value === null || value < filter.min) return false;
                }
                if (filter.max !== null) {
                    if (value === null || value > filter.max) return false;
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

// Clear filters
function clearFilters() {
    sectorFilter.value = '';
    filterValues = {};
    document.querySelectorAll('.filter-inputs input').forEach(input => input.value = '');
    applyFilters();
}

// Change screener page
function changeScreenerPage(delta) {
    const maxPage = Math.max(0, Math.ceil(companiesData.length / SCREENER_PAGE_SIZE) - 1);
    screenerPage = Math.max(0, Math.min(maxPage, screenerPage + delta));
    renderTable();
}

// Render table with current columns and data
function renderTable() {
    // Sort data if a sort is active
    if (sortColumn && sortDirection !== 0) {
        companiesData.sort((a, b) => {
            const va = a[sortColumn];
            const vb = b[sortColumn];
            // Nulls always go to bottom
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
        const label = (typeof getLabel === 'function' && def?.i18nKey) ? getLabel(def.i18nKey) : (def?.label || col);

        th.textContent = label;
        th.dataset.col = col;
        th.style.cursor = 'pointer';
        th.style.userSelect = 'none';
        th.style.whiteSpace = 'nowrap';
        th.title = 'Click to sort';

        // Apply sort class for CSS ::after arrow
        if (sortColumn === col && sortDirection !== 0) {
            th.classList.add(sortDirection === 1 ? 'sorted-asc' : 'sorted-desc');
        }

        th.addEventListener('click', () => {
            if (sortColumn === col) {
                // Cycle: asc → desc → none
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
    resultsCount.textContent = `${companiesData.length} companies found`;

    // Render body
    if (companiesData.length === 0) {
        resultsBody.innerHTML = `<tr><td colspan="${activeColumns.length}" style="text-align:center;">No companies match your filters</td></tr>`;
        document.getElementById('screener-pagination').style.display = 'none';
        return;
    }

    const totalPages = Math.ceil(companiesData.length / SCREENER_PAGE_SIZE);
    const start = screenerPage * SCREENER_PAGE_SIZE;
    const pageData = companiesData.slice(start, start + SCREENER_PAGE_SIZE);

    resultsBody.innerHTML = '';

    pageData.forEach(c => {
        const tr = document.createElement('tr');
        tr.onclick = () => window.location.href = `index.html?ticker=${c.ticker}`;

        activeColumns.forEach(col => {
            const td = document.createElement('td');
            const def = COLUMN_DEFS[col];
            // Apply sanity bounds before formatting
            const rawValue = c[col];
            const bounds = SANITY_BOUNDS[col];
            const value = bounds ? sane(rawValue, bounds[0], bounds[1]) : rawValue;

            td.textContent = def?.format ? def.format(value) : (value ?? '-');

            if (def?.className) {
                td.className = def.className;
            }

            if (def?.colorize && value !== null && value !== undefined) {
                if (value > 0) td.classList.add('positive');
                else if (value < 0) td.classList.add('negative');
            }
            // Grey out the cell if value was sanitized away
            if (bounds && rawValue != null && value === null) {
                td.style.color = 'var(--text-muted)';
            }

            tr.appendChild(td);
        });

        resultsBody.appendChild(tr);
    });

    // Pagination
    const paginationEl = document.getElementById('screener-pagination');
    paginationEl.style.display = 'flex';
    document.getElementById('screener-page-info').textContent = `${start + 1}\u2013${Math.min(start + SCREENER_PAGE_SIZE, companiesData.length)} of ${companiesData.length}`;
    document.getElementById('screener-prev-btn').disabled = screenerPage === 0;
    document.getElementById('screener-next-btn').disabled = screenerPage >= totalPages - 1;
    document.getElementById('screener-prev-btn').style.opacity = screenerPage === 0 ? '0.4' : '1';
    document.getElementById('screener-next-btn').style.opacity = screenerPage >= totalPages - 1 ? '0.4' : '1';
}
