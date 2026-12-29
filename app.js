const API_BASE = '/api';

// Escape untrusted string data before inserting into HTML (XSS hardening).
function escapeHtml(value) {
    if (value == null) return '';
    return String(value).replace(/[&<>"']/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
}

// ELEMENT REFS
const elements = {
    companyList: document.getElementById('company-list'),
    companyName: document.getElementById('company-name'),
    companyFullName: document.getElementById('company-full-name'),
    companyTicker: document.getElementById('company-ticker'),
    companySector: document.getElementById('company-sector'),
    fiscalYearEnd: document.getElementById('fiscal-year-end'),
    companyDescription: document.getElementById('company-description'),
    companyPrice: document.getElementById('company-price'),

    // Stats
    betaValue: document.getElementById('beta-value'),
    waccValue: document.getElementById('wacc-value'),
    keValue: document.getElementById('ke-value'),
    irrValue: document.getElementById('irr-value'),
    roicValue: document.getElementById('roic-value'),
    deRatioValue: document.getElementById('de-ratio-value'),
    fairValue: document.getElementById('fair-value'),
    marketCap: document.getElementById('market-cap'),
    enterpriseValue: document.getElementById('enterprise-value'),
    sharesOut: document.getElementById('shares-outstanding'),
    latestReportLabel: document.getElementById('latest-report-label'),
    upsideValue: document.getElementById('upside-value'),
    ratingValue: document.getElementById('rating-value'),


    // Valuation Ratios
    profitMarginValue: document.getElementById('profit-margin-value'),
    divYield: document.getElementById('div-yield'),
    payoutRatio: document.getElementById('payout-ratio'),
    peRatio: document.getElementById('pe-ratio'),
    evSales: document.getElementById('ev-sales'),
    evEbitda: document.getElementById('ev-ebitda'),
    pbRatio: document.getElementById('pb-ratio'),

    // Bank Health Metrics (Risk Profile)
    ldrValue: document.getElementById('ldr-value'),
    casaValue: document.getElementById('casa-value'),
    eclValue: document.getElementById('ecl-value'),
    carValue: document.getElementById('car-value'),
    nplValue: document.getElementById('npl-value'),

    // Insurance Health Metrics (Risk Profile)
    insCombinedValue: document.getElementById('ins-combined-value'),
    insLossValue: document.getElementById('ins-loss-value'),
    insExpenseValue: document.getElementById('ins-expense-value'),
    insRetentionValue: document.getElementById('ins-retention-value'),

    // Key Value Metrics
    roicWaccGap: document.getElementById('roic-wacc-gap'),
    evFcffValue: document.getElementById('ev-fcff-value'),

    // Market Stats
    advValue: document.getElementById('adv-value'),
    volatilityValue: document.getElementById('volatility-value'),
    ret3m: document.getElementById('ret-3m'),
    ret6m: document.getElementById('ret-6m'),
    ret1y: document.getElementById('ret-1y'),
    ret3y: document.getElementById('ret-3y'),
    ret5y: document.getElementById('ret-5y'),
    relRet3m: document.getElementById('rel-ret-3m'),
    relRet6m: document.getElementById('rel-ret-6m'),
    relRet1y: document.getElementById('rel-ret-1y'),
    relRet3y: document.getElementById('rel-ret-3y'),
    relRet5y: document.getElementById('rel-ret-5y')
};

// Global cache for cross-function data sharing
let cachedCompanyData = null;

// --- SANITY BOUNDS (display-only, wide thresholds to catch obvious data errors) ---
// Values outside these bounds are shown as "--" on the frontend.
// DB values are never modified.
function sane(val, min, max) {
    if (val === null || val === undefined) return null;
    return (val >= min && val <= max) ? val : null;
}

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initSettings();
    initSearch();
    initTabs(); // Logic for Tabs
    fetchCompanies();
});

// --- THEME ENGINE ---
function initTheme() {
    const saved = localStorage.getItem('theme') || 'light';
    setTheme(saved);
}

function setTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
    }
    localStorage.setItem('theme', theme);
}

// --- SEARCH ENGINE ---
let searchDebounceTimer = null;

function initSearch() {
    const searchInput = document.querySelector('.sidebar-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();

        // Debounce: wait 300ms after user stops typing
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
            searchCompanies(query);
        }, 300);
    });
}

async function searchCompanies(query) {
    try {
        const url = query
            ? `${API_BASE}/companies/search?q=${encodeURIComponent(query)}`
            : `${API_BASE}/companies`;
        const res = await apiFetch(url);
        const companies = await res.json();
        renderSidebar(companies);
        // Do NOT auto-select while searching — selecting the first hit on every
        // keystroke hijacks the dashboard. The user clicks a result; the
        // auto-select-first behavior only applies on initial load (fetchCompanies).
    } catch (err) {
        if (err && err.isAuthError) return;
        console.warn('[search] failed:', err);
    }
}

// --- DATA ---
async function fetchCompanies() {
    try {
        const res = await apiFetch(`${API_BASE}/companies`);
        const companies = await res.json();
        renderSidebar(companies);

        // Check URL Param
        const urlParams = new URLSearchParams(window.location.search);
        const urlTicker = urlParams.get('ticker');

        if (urlTicker) {
            selectCompany(urlTicker);
        } else if (companies.length > 0 && document.getElementById('dashboard-view')) {
            // Only auto-select default if we serve the dashboard
            selectCompany(companies[0].ticker);
        }
    } catch (err) {
        if (err && err.isAuthError) return;
        if (typeof renderInlineError === 'function') {
            renderInlineError(elements.companyList, { onRetry: fetchCompanies });
        } else {
            elements.companyList.innerHTML = '<div class="nav-item">Error loading universe</div>';
        }
    }
}

// Industry names are provided by getIndustryName() from i18n.js (EN + AR)

function renderSidebar(companies) {
    elements.companyList.innerHTML = '';

    // Group companies by sector
    const sectors = {};
    companies.forEach(c => {
        const sector = c.sector || 'Other';
        if (!sectors[sector]) sectors[sector] = [];
        sectors[sector].push(c);
    });

    // Sort sectors alphabetically by display name
    const sortedSectors = Object.keys(sectors).sort((a, b) => getIndustryName(a).localeCompare(getIndustryName(b)));

    sortedSectors.forEach(sector => {
        const sectorCompanies = sectors[sector];
        const displayName = getIndustryName(sector);

        const groupDiv = document.createElement('div');
        groupDiv.className = 'industry-group collapsed';
        groupDiv.dataset.sector = sector;

        // Industry header (clickable to industry page)
        const headerDiv = document.createElement('a');
        headerDiv.className = 'industry-header';
        headerDiv.href = `industry.html?sector=${encodeURIComponent(sector)}`;
        headerDiv.innerHTML = `<span class="arrow">▼</span> ${escapeHtml(displayName)} <span class="count">(${sectorCompanies.length})</span>`;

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

        // Get current ticker from URL for highlighting
        const urlParams = new URLSearchParams(window.location.search);
        const currentTicker = urlParams.get('ticker');

        let groupHasActive = false;
        sectorCompanies.forEach(company => {
            const isActive = company.ticker === currentTicker;
            if (isActive) groupHasActive = true;
            const div = document.createElement('div');
            div.className = 'nav-item indented' + (isActive ? ' active' : '');
            div.textContent = `${company.ticker} - ${company.name}`;
            div.dataset.ticker = company.ticker;
            div.onclick = () => selectCompany(company.ticker);
            companiesDiv.appendChild(div);
        });

        // Auto-expand the group if it contains the active company
        if (groupHasActive) groupDiv.classList.remove('collapsed');

        groupDiv.appendChild(headerDiv);
        groupDiv.appendChild(companiesDiv);
        elements.companyList.appendChild(groupDiv);
    });
}

async function selectCompany(ticker) {
    document.getElementById('load-error-toast')?.remove(); // clear any prior load-error toast
    // 0. CHECK CONTEXT: Are we on the Dashboard?
    if (!document.getElementById('dashboard-view')) {
        // We are on Settings or Screener -> Redirect to Index
        window.location.href = `index.html?ticker=${ticker}`;
        return;
    }

    // Update URL so page reload (e.g. language switch) preserves selection
    const url = new URL(window.location);
    url.searchParams.set('ticker', ticker);
    history.replaceState(null, '', url);

    // Active State + Auto-expand industry group
    let selectedSector = null;
    document.querySelectorAll('.nav-item').forEach(el => {
        const isActive = el.dataset.ticker === ticker;
        el.classList.toggle('active', isActive);
        if (isActive) {
            const group = el.closest('.industry-group');
            if (group) selectedSector = group.dataset.sector;
        }
    });

    // Collapse all groups, then expand only the selected company's
    document.querySelectorAll('.industry-group').forEach(g => {
        if (g.dataset.sector === selectedSector) {
            g.classList.remove('collapsed');
        } else {
            g.classList.add('collapsed');
        }
    });

    try {
        const res = await apiFetch(`${API_BASE}/companies/${ticker}`);
        const data = await res.json();

        // Cache data globally for cross-function access
        cachedCompanyData = data;

        // 1. Render Dashboard Elements
        try {
            renderDashboard(data);
        } catch (e) { /* Error handled silently */ }

        // 2. Load Chart (Independent)
        // We move this BEFORE financials to prioritize visual feedback
        try {
            loadChart(ticker, data.sector);
        } catch (e) { /* Error handled silently */ }

        // 3. Load Financials Table (Independent)
        try {
            await fetchFinancials(ticker, data);
        } catch (e) { /* Error handled silently */ }

        // 4. Check Watchlist Status
        try {
            checkWatchlistStatus(ticker);
        } catch (e) { /* Error handled silently */ }

    } catch (err) {
        if (err && err.isAuthError) return;
        console.warn('[selectCompany] failed:', err);
        let _t = document.getElementById('load-error-toast');
        if (!_t) {
            _t = document.createElement('div');
            _t.id = 'load-error-toast';
            _t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:24px;z-index:9999;background:var(--bg-card,#fff);border:1px solid var(--border-color,#e2e8f0);border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,0.12);';
            document.body.appendChild(_t);
        }
        if (typeof renderInlineError === 'function') {
            renderInlineError(_t, { onRetry: () => { _t.remove(); selectCompany(ticker); } });
        }
    }
}

// --- HELPER: Date Formatter ---
function formatDate(dateStr) {
    if (!dateStr) return '--/--';
    const date = new Date(dateStr);
    const locale = (typeof getCurrentLanguage === 'function' && getCurrentLanguage() === 'ar') ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US';
    return date.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });
}

function renderDashboard(data) {
    const companyType = data.company_type || 'standard'; // 'bank', 'insurance', 'standard'
    elements.companyName.textContent = data.name;
    elements.companyTicker.textContent = data.ticker;

    // Full name - only display if present (otherwise same as ticker name)
    if (elements.companyFullName) {
        if (data.full_name) {
            elements.companyFullName.textContent = data.full_name;
            elements.companyFullName.style.display = '';
        } else {
            elements.companyFullName.style.display = 'none';
        }
    }

    const secLabel = (typeof getLabel === 'function') ? getLabel('sector') : 'Sector';
    const _secAr = (typeof getCurrentLanguage === 'function' && getCurrentLanguage() === 'ar');
    const secName = (_secAr && typeof getIndustryName === 'function') ? getIndustryName(data.sector || '') : (data.sector || '').replace(/_/g, ' ');
    elements.companySector.textContent = `${secLabel}: ${secName}`;

    // --- Sector-specific card adaptations ---
    const isNonStandard = companyType === 'bank' || companyType === 'insurance';

    // Repurpose ROIC-WACC gap and EV/FCFF hero cards for banks/insurance
    const roicWaccCard = document.getElementById('roic-wacc-gap')?.closest('.metric-card');
    const evFcffCard = document.getElementById('ev-fcff-value')?.closest('.metric-card');

    if (isNonStandard) {
        // Card 1: ROE vs Ke gap (equity value creation)
        if (roicWaccCard) {
            roicWaccCard.style.display = '';
            const label1 = roicWaccCard.querySelector('.metric-label');
            const sub1 = roicWaccCard.querySelector('.metric-sub');
            if (label1) label1.textContent = typeof getLabel === 'function' ? getLabel('roe_ke_gap_label') : 'EQUITY VALUE CREATION';
            if (sub1) sub1.textContent = typeof getLabel === 'function' ? getLabel('roe_ke_gap_sub') : 'Excess Return on Equity over Cost of Equity';
        }
        // Card 2: P/PPOP (banks) or P/GWP (insurance)
        if (evFcffCard) {
            evFcffCard.style.display = '';
            const label2 = evFcffCard.querySelector('.metric-label');
            const sub2 = evFcffCard.querySelector('.metric-sub');
            if (companyType === 'bank') {
                if (label2) label2.textContent = typeof getLabel === 'function' ? getLabel('price_to_ppop_label') : 'EARNINGS YIELD';
                if (sub2) sub2.textContent = typeof getLabel === 'function' ? getLabel('price_to_ppop_sub') : 'Price relative to Pre-Provision Operating Profit';
            } else {
                if (label2) label2.textContent = typeof getLabel === 'function' ? getLabel('price_to_insurance_revenue_label') : 'INSURANCE REVENUE PRICING';
                if (sub2) sub2.textContent = typeof getLabel === 'function' ? getLabel('price_to_insurance_revenue_sub') : 'Price relative to Insurance Revenue (IFRS 17)';
            }
        }
    } else {
        // Standard: show original labels (restore from i18n or defaults)
        if (roicWaccCard) {
            roicWaccCard.style.display = '';
            const label1 = roicWaccCard.querySelector('.metric-label');
            const sub1 = roicWaccCard.querySelector('.metric-sub');
            if (label1) label1.textContent = typeof getLabel === 'function' ? getLabel('roic_wacc_gap') : 'VALUE CREATION';
            if (sub1) sub1.textContent = typeof getLabel === 'function' ? getLabel('roic_vs_wacc_sub') : 'Excess Return on Capital';
        }
        if (evFcffCard) {
            evFcffCard.style.display = '';
            const label2 = evFcffCard.querySelector('.metric-label');
            const sub2 = evFcffCard.querySelector('.metric-sub');
            if (label2) label2.textContent = typeof getLabel === 'function' ? getLabel('ev_fcff_label') : 'CASH FLOW PAYBACK';
            if (sub2) sub2.textContent = typeof getLabel === 'function' ? getLabel('ev_fcff_sub') : 'Years of cash flows to cover Enterprise Value';
        }
    }

    // Relabel ROIC card for banks/insurance
    const roicLabel = document.querySelector('[data-i18n="roic"]');
    const roicSub = document.querySelector('[data-i18n="roic_sub"]');
    if (companyType === 'bank' || companyType === 'insurance') {
        if (roicLabel) roicLabel.textContent = typeof getLabel === 'function' ? getLabel('roe_label') : 'ROE';
        if (roicSub) roicSub.textContent = typeof getLabel === 'function' ? getLabel('roe_sub') : 'Return on Equity';
    } else {
        if (roicLabel) roicLabel.textContent = typeof getLabel === 'function' ? getLabel('roic') : 'ROIC';
        if (roicSub) roicSub.textContent = typeof getLabel === 'function' ? getLabel('roic_sub') : 'Return on Invested Capital';
    }

    // Swap growth sub-label for banks (not reinvestment-based)
    const growthSub = document.querySelector('[data-i18n="fundamental_growth_sub"]');
    if (growthSub && isNonStandard) {
        growthSub.textContent = typeof getLabel === 'function' ? getLabel('equity_based_growth_sub') : 'Equity-based';
    } else if (growthSub) {
        growthSub.textContent = typeof getLabel === 'function' ? getLabel('fundamental_growth_sub') : 'Reinvestment-based';
    }

    // Hide D/E for banks/insurance, show if standard
    const deCard = document.getElementById('de-ratio-value')?.closest('.mini-card');
    if (deCard) deCard.style.display = isNonStandard ? 'none' : '';

    // Show bank health metric cards only for banks
    const bankHealthIds = ['ldr-card', 'casa-card', 'ecl-card', 'car-card', 'npl-card'];
    bankHealthIds.forEach(id => {
        const card = document.getElementById(id);
        if (card) card.style.display = (companyType === 'bank') ? '' : 'none';
    });

    // Show insurance health metric cards only for insurance
    const insuranceHealthIds = ['ins-combined-card', 'ins-loss-card', 'ins-expense-card', 'ins-retention-card'];
    insuranceHealthIds.forEach(id => {
        const card = document.getElementById(id);
        if (card) card.style.display = (companyType === 'insurance') ? '' : 'none';
    });

    // Adapt Market Pricing row: repurpose EV/EBITDA and EV/Sales for banks/insurance
    const evEbitdaCard = document.getElementById('ev-ebitda')?.closest('.mini-card');
    const evSalesCard = document.getElementById('ev-sales')?.closest('.mini-card');
    if (isNonStandard) {
        // Repurpose EV/EBITDA card → NIM (banks) or Combined Ratio (insurance)
        if (evEbitdaCard) {
            evEbitdaCard.style.display = '';
            const lbl = evEbitdaCard.querySelector('.label');
            if (companyType === 'bank') {
                if (lbl) lbl.textContent = typeof getLabel === 'function' ? getLabel('nim_label') : 'Net Interest Margin';
            } else {
                if (lbl) lbl.textContent = typeof getLabel === 'function' ? getLabel('combined_ratio_label') : 'Combined Ratio';
            }
        }
        // Repurpose EV/Sales card → Cost/Income (banks) or Loss Ratio (insurance)
        if (evSalesCard) {
            evSalesCard.style.display = '';
            const lbl = evSalesCard.querySelector('.label');
            if (companyType === 'bank') {
                if (lbl) lbl.textContent = typeof getLabel === 'function' ? getLabel('cost_income_label') : 'Cost / Income';
            } else {
                if (lbl) lbl.textContent = typeof getLabel === 'function' ? getLabel('loss_ratio_label') : 'Loss Ratio';
            }
        }
    } else {
        if (evEbitdaCard) {
            evEbitdaCard.style.display = '';
            const lbl = evEbitdaCard.querySelector('.label');
            if (lbl) lbl.textContent = typeof getLabel === 'function' ? getLabel('ev_ebitda') : 'EV / EBITDA';
        }
        if (evSalesCard) {
            evSalesCard.style.display = '';
            const lbl = evSalesCard.querySelector('.label');
            if (lbl) lbl.textContent = typeof getLabel === 'function' ? getLabel('ev_sales') : 'EV / SALES';
        }
    }

    // FY End
    // FY End (Now a Metric Card)
    if (elements.fiscalYearEnd) {
        let fy = data.fiscal_year_end || "--";
        // Convert DD-MM to MM-DD if applicable
        if (fy && fy.includes('-') && fy.indexOf('-') === 2) {
            const parts = fy.split('-');
            // parts[0] is Day, parts[1] is Month
            if (parts.length === 2) {
                fy = `${parts[1]}-${parts[0]}`;
            }
        }
        elements.fiscalYearEnd.textContent = fy;
    }

    elements.companyDescription.textContent = getLocalizedText(data.description, data.description_ar) || "No description available.";

    elements.companyPrice.textContent = (data.latest_share_price || 0).toFixed(2);

    // Header Stats
    if (elements.sharesOut) elements.sharesOut.textContent = formatBigNumber(data.shares_outstanding);
    if (elements.marketCap) elements.marketCap.textContent = formatBigNumber(data.market_cap) + " SAR";
    if (elements.enterpriseValue) elements.enterpriseValue.textContent = formatBigNumber(data.enterprise_value) + " SAR";

    if (elements.latestReportLabel) {
        elements.latestReportLabel.textContent = data.latest_report_label || "Unknown";
        // Reset color in case it was stuck from previous session (though strict mode clears it)
        elements.latestReportLabel.style.color = '';
    }

    // Geographic Concentration
    const geoRow = document.getElementById('geo-concentration-row');
    const geoEl = document.getElementById('geo-concentration');
    if (geoRow && geoEl) {
        if (data.geographic_concentration && data.geographic_concentration.length > 0) {
            // Format as "Region 80% | Region 15% | ..."
            const geoStr = data.geographic_concentration
                .filter(g => g.region && g.revenue_percent)
                .sort((a, b) => (b.revenue_percent || 0) - (a.revenue_percent || 0))
                .map(g => `${g.region} ${g.revenue_percent.toFixed(0)}%`)
                .join(' | ');
            if (geoStr) {
                geoEl.textContent = geoStr;
                geoRow.style.display = '';
            } else {
                geoRow.style.display = 'none';
            }
        } else {
            geoRow.style.display = 'none';
        }
    }

    // Customer Concentration
    const custRow = document.getElementById('cust-concentration-row');
    const custEl = document.getElementById('cust-concentration');
    if (custRow && custEl) {
        if (data.customer_concentration && data.customer_concentration.length > 0) {
            const custStr = data.customer_concentration
                .filter(c => c.percent !== null && c.percent !== undefined)
                .sort((a, b) => (b.percent || 0) - (a.percent || 0))
                .map(c => {
                    const name = c.name || 'Top Customer';
                    const pct = c.percent.toFixed(0) + '%';
                    let tag = '';
                    if (c.is_related === true) tag = ' (Related Party)';
                    else if (c.is_related === false) tag = ' (Independent)';
                    return `${name} ${pct}${tag}`;
                })
                .join(' | ');
            if (custStr) {
                custEl.textContent = custStr;
                custRow.style.display = '';
            } else {
                custRow.style.display = 'none';
            }
        } else {
            custRow.style.display = 'none';
        }
    }

    // Price Date
    const priceDateEl = document.getElementById('price-date');
    if (priceDateEl) {
        // Use explicit price_date if available, else fallback to update time
        const pDate = data.price_date || data.latest_share_price_date;
        const asOf = (typeof getLabel === 'function') ? getLabel('as_of') : 'As of';
        priceDateEl.textContent = `${asOf} ${formatDate(pDate)}`;
    }

    // BETA
    if (data.valuation && sane(data.valuation.beta, -2, 10) !== null) {
        elements.betaValue.textContent = data.valuation.beta.toFixed(2);
    } else {
        elements.betaValue.textContent = "N/A";
    }

    // D/E Ratio (standard only; hidden for banks/insurance)
    if (!isNonStandard && sane(data.de_ratio, 0, 50) !== null) {
        elements.deRatioValue.textContent = (data.de_ratio * 100).toFixed(1) + "%";
    } else {
        elements.deRatioValue.textContent = "-";
    }

    // Bank Health Metrics (populated only for banks)
    if (companyType === 'bank' && data.valuation) {
        // LDR (ratio, e.g. 0.85 = 85%)
        if (elements.ldrValue) {
            const ldr = sane(data.valuation.loan_to_deposit, 0, 3);
            if (ldr !== null) {
                elements.ldrValue.textContent = (ldr * 100).toFixed(1) + "%";
                if (ldr < 0.90) elements.ldrValue.style.color = 'var(--success)';
                else if (ldr > 1.0) elements.ldrValue.style.color = 'var(--danger)';
                else elements.ldrValue.style.color = 'var(--text-primary)';
            } else { elements.ldrValue.textContent = "--"; }
        }
        // CASA (ratio, e.g. 0.60 = 60%)
        if (elements.casaValue) {
            const casa = sane(data.valuation.casa_ratio, 0, 1);
            if (casa !== null) {
                elements.casaValue.textContent = (casa * 100).toFixed(1) + "%";
                if (casa > 0.50) elements.casaValue.style.color = 'var(--success)';
                else if (casa < 0.30) elements.casaValue.style.color = 'var(--danger)';
                else elements.casaValue.style.color = 'var(--text-primary)';
            } else { elements.casaValue.textContent = "--"; }
        }
        // ECL Coverage (ratio, e.g. 1.50 = 150%)
        if (elements.eclValue) {
            const ecl = sane(data.valuation.ecl_coverage, 0, 10);
            if (ecl !== null) {
                elements.eclValue.textContent = (ecl * 100).toFixed(1) + "%";
                if (ecl > 1.0) elements.eclValue.style.color = 'var(--success)';
                else if (ecl < 0.50) elements.eclValue.style.color = 'var(--danger)';
                else elements.eclValue.style.color = 'var(--text-primary)';
            } else { elements.eclValue.textContent = "--"; }
        }
        // CAR (already percentage, e.g. 18.5 = 18.5%)
        if (elements.carValue) {
            const car = sane(data.valuation.car_pct, 0, 50);
            if (car !== null) {
                elements.carValue.textContent = car.toFixed(1) + "%";
                if (car > 14) elements.carValue.style.color = 'var(--success)';
                else if (car < 10.5) elements.carValue.style.color = 'var(--danger)';
                else elements.carValue.style.color = 'var(--text-primary)';
            } else { elements.carValue.textContent = "--"; }
        }
        // NPL Ratio (already percentage, e.g. 1.5 = 1.5%)
        if (elements.nplValue) {
            const npl = sane(data.valuation.npl_ratio_pct, 0, 50);
            if (npl !== null) {
                elements.nplValue.textContent = npl.toFixed(2) + "%";
                if (npl < 2) elements.nplValue.style.color = 'var(--success)';
                else if (npl > 5) elements.nplValue.style.color = 'var(--danger)';
                else elements.nplValue.style.color = 'var(--text-primary)';
            } else { elements.nplValue.textContent = "--"; }
        }
    }

    // Insurance Health Metrics (populated only for insurance)
    if (companyType === 'insurance' && data.valuation) {
        // Combined Ratio (ratio, e.g. 0.95 = 95%)
        if (elements.insCombinedValue) {
            const cr = sane(data.valuation.combined_ratio, 0, 3);
            if (cr !== null) {
                elements.insCombinedValue.textContent = (cr * 100).toFixed(1) + "%";
                if (cr < 0.95) elements.insCombinedValue.style.color = 'var(--success)';
                else if (cr > 1.0) elements.insCombinedValue.style.color = 'var(--danger)';
                else elements.insCombinedValue.style.color = 'var(--text-primary)';
            } else { elements.insCombinedValue.textContent = "--"; }
        }
        // Loss Ratio (ratio, e.g. 0.70 = 70%)
        if (elements.insLossValue) {
            const lr = sane(data.valuation.loss_ratio, 0, 3);
            if (lr !== null) {
                elements.insLossValue.textContent = (lr * 100).toFixed(1) + "%";
                if (lr < 0.70) elements.insLossValue.style.color = 'var(--success)';
                else if (lr > 0.85) elements.insLossValue.style.color = 'var(--danger)';
                else elements.insLossValue.style.color = 'var(--text-primary)';
            } else { elements.insLossValue.textContent = "--"; }
        }
        // Expense Ratio (ratio, e.g. 0.25 = 25%)
        if (elements.insExpenseValue) {
            const er = sane(data.valuation.expense_ratio, 0, 2);
            if (er !== null) {
                elements.insExpenseValue.textContent = (er * 100).toFixed(1) + "%";
                if (er < 0.25) elements.insExpenseValue.style.color = 'var(--success)';
                else if (er > 0.35) elements.insExpenseValue.style.color = 'var(--danger)';
                else elements.insExpenseValue.style.color = 'var(--text-primary)';
            } else { elements.insExpenseValue.textContent = "--"; }
        }
        // Retention Ratio (ratio, e.g. 0.60 = 60%)
        if (elements.insRetentionValue) {
            const rr = sane(data.valuation.retention_ratio_pct, 0, 2);
            if (rr !== null) {
                elements.insRetentionValue.textContent = (rr * 100).toFixed(1) + "%";
                if (rr > 0.60) elements.insRetentionValue.style.color = 'var(--success)';
                else if (rr < 0.40) elements.insRetentionValue.style.color = 'var(--danger)';
                else elements.insRetentionValue.style.color = 'var(--text-primary)';
            } else { elements.insRetentionValue.textContent = "--"; }
        }
    }

    // VALUATION METRICS
    if (data.valuation) {
        const wacc = data.valuation.wacc;
        if (elements.waccValue) {
            if (isNonStandard) {
                // Banks/Insurance don't use WACC - hide or show N/A
                elements.waccValue.textContent = "N/A";
            } else {
                elements.waccValue.textContent = (wacc !== null && wacc !== undefined) ? (wacc * 100).toFixed(1) + "%" : "-";
            }
        }

        const fVal = data.valuation.fair_value;
        const price = data.latest_share_price || 0;

        // Calculate upside for speculative check
        let upside = null;
        if (price > 0 && fVal !== null && fVal !== undefined) {
            upside = (fVal - price) / price;
        }

        // Speculative flag: if downside > 90% (upside < -0.9), model output is unreliable
        const isSpeculative = upside !== null && upside < -0.90;

        if (elements.fairValue) {
            if (isSpeculative) {
                const specText = typeof getLabel === 'function' ? getLabel('speculative') : '--';
                elements.fairValue.textContent = specText;
                elements.fairValue.style.color = 'var(--danger)';
            } else if (fVal !== null && fVal !== undefined && fVal > 0.01) {
                elements.fairValue.textContent = fVal.toFixed(2);
            } else {
                elements.fairValue.textContent = "--";
            }
        }

        // ROIC / ROE (Return on Capital / Equity)
        if (isNonStandard) {
            // Banks/Insurance: show ROE from valuation data
            const roe = sane(data.valuation.roe, -1, 5);
            if (roe !== null) {
                elements.roicValue.textContent = (roe * 100).toFixed(1) + "%";
                // Colorize: absolute threshold for bank/insurance ROE
                if (roe > 0.10) elements.roicValue.style.color = 'var(--success)';
                else if (roe < 0.05) elements.roicValue.style.color = 'var(--danger)';
                else elements.roicValue.style.color = 'var(--text-primary)';
            } else {
                if (elements.roicValue) elements.roicValue.textContent = "N/A";
            }
        } else {
            // Standard: ROIC
            const roic = sane(data.valuation.return_on_capital, -1, 5);
            if (roic !== null) {
                elements.roicValue.textContent = (roic * 100).toFixed(1) + "%";
                // Colorize
                elements.roicValue.style.color = roic > wacc ? 'var(--success)' : 'var(--danger)';
            } else {
                if (elements.roicValue) elements.roicValue.textContent = "N/A";
            }
        }

        // ROIC vs WACC Gap / ROE vs Ke Gap (Value Creation Indicator)
        if (elements.roicWaccGap) {
            if (isNonStandard) {
                // Banks/Insurance: ROE vs Cost of Equity gap
                const roe = sane(data.valuation.roe, -1, 5);
                const ke = sane(data.valuation.cost_of_equity, 0, 1);
                if (roe !== null && ke !== null) {
                    const gap = roe - ke;
                    const gapPct = (gap * 100).toFixed(1);
                    const sign = gap > 0 ? "+" : "";
                    elements.roicWaccGap.textContent = sign + gapPct + "%";
                    if (gap > 0.02) {
                        elements.roicWaccGap.style.color = 'var(--success)';
                    } else if (gap < -0.02) {
                        elements.roicWaccGap.style.color = 'var(--danger)';
                    } else {
                        elements.roicWaccGap.style.color = 'var(--text-secondary)';
                    }
                } else {
                    elements.roicWaccGap.textContent = "--";
                }
            } else {
                // Standard: ROIC vs WACC
                const roicVal = sane(data.valuation.return_on_capital, -1, 5);
                if (roicVal !== null && roicVal !== undefined && wacc !== null && wacc !== undefined) {
                    const gap = roicVal - wacc;
                    const gapPct = (gap * 100).toFixed(1);
                    const sign = gap > 0 ? "+" : "";
                    elements.roicWaccGap.textContent = sign + gapPct + "%";
                    if (gap > 0.02) {
                        elements.roicWaccGap.style.color = 'var(--success)';
                    } else if (gap < -0.02) {
                        elements.roicWaccGap.style.color = 'var(--danger)';
                    } else {
                        elements.roicWaccGap.style.color = 'var(--text-secondary)';
                    }
                } else {
                    elements.roicWaccGap.textContent = "--";
                }
            }
        }


        // EV/FCFF (Standard) / P/PPOP (Bank) / P/GWP (Insurance)
        if (elements.evFcffValue) {
            if (isNonStandard) {
                // Banks: P/PPOP, Insurance: P/GWP
                let ratio;
                if (companyType === 'bank') {
                    ratio = sane(data.valuation.price_to_ppop, 0, 200);
                } else {
                    ratio = sane(data.valuation.price_to_insurance_revenue, 0, 200) || sane(data.valuation.price_to_gwp, 0, 200);
                }
                if (ratio !== null) {
                    elements.evFcffValue.textContent = ratio.toFixed(1) + "x";
                    // Color: lower is better
                    if (ratio < 5) {
                        elements.evFcffValue.style.color = 'var(--success)';
                    } else if (ratio > 15) {
                        elements.evFcffValue.style.color = 'var(--danger)';
                    } else {
                        elements.evFcffValue.style.color = 'var(--text-primary)';
                    }
                } else {
                    elements.evFcffValue.textContent = "--";
                }
            } else {
                // Standard: EV/FCFF
                const ev = data.enterprise_value;
                const fcff = data.drivers?.FCFF_TTM || data.valuation?.fcff_ttm;
                if (ev && fcff && fcff > 0) {
                    const payback = ev / fcff;
                    if (payback > 0 && payback < 100) {
                        elements.evFcffValue.textContent = payback.toFixed(1) + "x";
                        if (payback < 10) {
                            elements.evFcffValue.style.color = 'var(--success)';
                        } else if (payback > 20) {
                            elements.evFcffValue.style.color = 'var(--danger)';
                        } else {
                            elements.evFcffValue.style.color = 'var(--text-primary)';
                        }
                    } else {
                        elements.evFcffValue.textContent = "--";
                    }
                } else {
                    elements.evFcffValue.textContent = "--";
                }
            }
        }

        // Fundamental Growth
        const growth = sane(data.valuation.growth_rate, -1, 5);
        if (growth !== null) {
            elements.ratingValue.textContent = (growth * 100).toFixed(1) + "%";
            // Colorize Growth
            if (growth > 0.10) elements.ratingValue.style.color = 'var(--success)';
            else if (growth < 0.02) elements.ratingValue.style.color = 'var(--danger)';
            else elements.ratingValue.style.color = 'var(--text-primary)';
        } else {
            elements.ratingValue.textContent = "N/A";
        }

        // PROFIT MARGIN
        if (elements.profitMarginValue) {
            const pm = sane(data.valuation.profit_margin, -5, 1);

            if (pm !== null) {
                elements.profitMarginValue.textContent = (pm * 100).toFixed(1) + "%";
                if (pm > 0.10) elements.profitMarginValue.style.color = 'var(--success)';
                else if (pm < 0) elements.profitMarginValue.style.color = 'var(--danger)';
                else elements.profitMarginValue.style.color = 'var(--text-primary)';
            } else {
                elements.profitMarginValue.textContent = "N/A";
            }
        }

        // P/E Ratio
        if (elements.peRatio) {
            const val = sane(data.valuation.pe_ratio, 0, 500);
            elements.peRatio.textContent = val !== null ? val.toFixed(1) + "x" : "--";
        }
        // EV / EBITDA (Standard) / NIM (Bank) / Combined Ratio (Insurance)
        if (elements.evEbitda) {
            if (isNonStandard) {
                if (companyType === 'bank') {
                    const nim = sane(data.valuation.nim, -0.1, 0.2);
                    elements.evEbitda.textContent = nim !== null ? (nim * 100).toFixed(2) + "%" : "--";
                } else {
                    const cr = sane(data.valuation.combined_ratio, 0, 3);
                    elements.evEbitda.textContent = cr !== null ? (cr * 100).toFixed(1) + "%" : "--";
                }
            } else {
                const val = sane(data.valuation.ev_ebitda, 0, 200);
                elements.evEbitda.textContent = val !== null ? val.toFixed(1) + "x" : "--";
            }
        }
        // P / B Ratio
        if (elements.pbRatio) {
            const val = sane(data.valuation.pb_ratio, 0, 100);
            elements.pbRatio.textContent = val !== null ? val.toFixed(1) + "x" : "--";
        }
        // EV / Sales (Standard) / Cost/Income (Bank) / Loss Ratio (Insurance)
        if (elements.evSales) {
            if (isNonStandard) {
                if (companyType === 'bank') {
                    const ci = sane(data.valuation.cost_to_income, 0, 2);
                    elements.evSales.textContent = ci !== null ? (ci * 100).toFixed(1) + "%" : "--";
                } else {
                    const lr = sane(data.valuation.loss_ratio, 0, 3);
                    elements.evSales.textContent = lr !== null ? (lr * 100).toFixed(1) + "%" : "--";
                }
            } else {
                const val = sane(data.valuation.ev_sales, 0, 200);
                elements.evSales.textContent = val !== null ? val.toFixed(1) + "x" : "--";
            }
        }
        // Dividend Yield
        if (elements.divYield) {
            const val = sane(data.valuation.div_yield, 0, 0.5);
            elements.divYield.textContent = val !== null ? (val * 100).toFixed(1) + "%" : "--";
        }
        // Payout Ratio
        if (elements.payoutRatio) {
            const val = sane(data.valuation.payout_ratio, 0, 5);
            elements.payoutRatio.textContent = val !== null ? (val * 100).toFixed(1) + "%" : "--";
        }

        if (elements.upsideValue) {
            if (isSpeculative) {
                const specText = typeof getLabel === 'function' ? getLabel('speculative') : '--';
                elements.upsideValue.textContent = specText;
                elements.upsideValue.style.color = 'var(--danger)';
            } else if (price > 0 && fVal > 0.01) {
                const up = (fVal - price) / price;
                const pct = (up * 100).toFixed(1) + "%";
                const sym = up > 0 ? "+" : "";
                elements.upsideValue.textContent = sym + pct;
                elements.upsideValue.style.color = up > 0 ? 'var(--success)' : 'var(--danger)';
            } else {
                elements.upsideValue.textContent = "--";
            }
        }

        if (elements.fairValue && !isSpeculative) {
            const fv = data.valuation.fair_value || 0;
            if (fv > 0.01 && fv > price) {
                elements.fairValue.style.color = 'var(--success)';
            } else if (fv > 0.01 && fv < price) {
                elements.fairValue.style.color = 'var(--danger)';
            } else {
                elements.fairValue.style.color = 'var(--text-primary)';
            }
        }

        // Cost of Equity
        if (sane(data.valuation.cost_of_equity, 0, 1) !== null) {
            elements.keValue.textContent = (data.valuation.cost_of_equity * 100).toFixed(1) + "%";
        }

        // Implied Return (IRR) - show "--" if speculative
        if (isSpeculative) {
            if (elements.irrValue) elements.irrValue.textContent = "--";
        } else if (data.valuation.implied_return) {
            if (elements.irrValue) elements.irrValue.textContent = (data.valuation.implied_return * 100).toFixed(1) + "%";
        } else {
            if (elements.irrValue) elements.irrValue.textContent = "N/A";
        }

    } else {
        elements.waccValue.textContent = "-";
        elements.keValue.textContent = "-";
        if (elements.irrValue) elements.irrValue.textContent = "-";
        if (elements.roicValue) elements.roicValue.textContent = "-";
        if (elements.fairValue) elements.fairValue.textContent = "-";
        elements.ratingValue.textContent = "-";
        if (elements.upsideValue) elements.upsideValue.textContent = "-";
    }

    // --- STORY SECTION ---
    const storySection = document.getElementById('story-section');
    if (data.story && (data.story.metaphor || data.story.one_liner)) {
        const onelinerEl = document.getElementById('story-oneliner');
        const sourceEl = document.getElementById('story-source');

        if (onelinerEl) onelinerEl.textContent = getLocalizedText(data.story.one_liner, data.story.one_liner_ar) || '';
        if (sourceEl) {
            const sourceLabel = (typeof getLabel === 'function') ? getLabel('source') : 'Source';
            sourceEl.textContent = data.story.source_filing_label ? `${sourceLabel}: ${data.story.source_filing_label}` : '';
        }

        storySection.style.display = '';
    } else if (storySection) {
        storySection.style.display = 'none';
    }

    // --- CONTEXT PANELS ---
    const setContext = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text || '--';
    };

    if (data.story) {
        setContext('market-growth-text', getLocalizedText(data.story.market_growth_qualitative, data.story.market_growth_qualitative_ar));
        setContext('profitability-text', getLocalizedText(data.story.profitability_qualitative, data.story.profitability_qualitative_ar));
        setContext('risk-text', getLocalizedText(data.story.risk_qualitative, data.story.risk_qualitative_ar));
        setContext('conclusion-text', getLocalizedText(data.story.analysis_conclusion, data.story.analysis_conclusion_ar));
    }

    // --- COLLAPSIBLE CONTEXT HANDLERS ---
    document.querySelectorAll('.context-box.collapsible').forEach(box => {
        // Remove old listener and add new
        box.onclick = () => box.classList.toggle('expanded');
    });

    // MARKET STATS
    const m_stats = data.market_stats;
    if (m_stats) {
        if (elements.advValue) elements.advValue.textContent = formatBigNumber(m_stats.adv_1y || 0);
        if (elements.volatilityValue) {
            const vol = m_stats.volatility;
            elements.volatilityValue.textContent = vol ? (vol * 100).toFixed(1) + "%" : "-";
        }

        // Returns Helper
        const fmtRet = (val) => {
            if (val === null || val === undefined) return "-";
            const pct = (val * 100).toFixed(1) + "%";
            return val > 0 ? "+" + pct : pct;
        };
        const colorRet = (el, val) => {
            if (!el) return;
            el.textContent = fmtRet(val);
            if (val > 0) el.style.color = 'var(--success)';
            else if (val < 0) el.style.color = 'var(--danger)';
            else el.style.color = 'var(--text-primary)';
        };

        if (m_stats.returns) {
            colorRet(elements.ret3m, m_stats.returns['3m']);
            colorRet(elements.ret6m, m_stats.returns['6m']);
            colorRet(elements.ret1y, m_stats.returns['1y']);
            colorRet(elements.ret3y, m_stats.returns['3y']);
            colorRet(elements.ret5y, m_stats.returns['5y']);
        }

        if (m_stats.relative_returns) {
            colorRet(elements.relRet3m, m_stats.relative_returns['3m']);
            colorRet(elements.relRet6m, m_stats.relative_returns['6m']);
            colorRet(elements.relRet1y, m_stats.relative_returns['1y']);
            colorRet(elements.relRet3y, m_stats.relative_returns['3y']);
            colorRet(elements.relRet5y, m_stats.relative_returns['5y']);
        }
    }

    // --- GOVERNANCE ISSUES ---
    const govContainer = document.getElementById('governance-issues-container');
    const govEmpty = document.getElementById('governance-empty');
    const govHeader = document.querySelector('.governance-header');

    if (govContainer) {
        govContainer.innerHTML = '';

        const issues = data.governance_issues || [];

        if (issues.length === 0) {
            govContainer.style.display = 'none';
            if (govHeader) govHeader.style.display = 'none';
            if (govEmpty) govEmpty.style.display = '';
        } else {
            govContainer.style.display = '';
            if (govHeader) govHeader.style.display = '';
            if (govEmpty) govEmpty.style.display = 'none';

            issues.forEach(issue => {
                const sigClass = `mat-${Math.min(10, Math.max(8, issue.significance_score || 8))}`;

                const card = document.createElement('div');
                card.className = `gov-card ${sigClass}`;

                // Use localized text for governance content
                const title = getLocalizedText(issue.topic_title, issue.topic_title_ar) || getLabel('no_data');
                const desc = getLocalizedText(issue.description, issue.description_ar) || '';
                const mitigation = getLocalizedText(issue.mitigating_factors, issue.mitigating_factors_ar);

                // Government entity badge
                const govEntityBadge = issue.involves_government_entity
                    ? `<span class="gov-entity-badge">${getLabel('government_entity')}</span>`
                    : '';

                let html = `
                    <div class="gov-card-header">
                        <div class="gov-card-title">
                            <h4>${escapeHtml(title)}</h4>
                            <div class="gov-card-meta">
                                <span class="gov-category-tag">${escapeHtml(getLocalizedEnum(issue.category || 'General'))}</span>
                                ${govEntityBadge}
                                ${issue.agency_conflict_type ? `<span class="gov-agency-badge">${escapeHtml(getLocalizedEnum(issue.agency_conflict_type))}</span>` : ''}
                                ${issue.source_filing_label ? `<span class="gov-source-tag">${escapeHtml(issue.source_filing_label)}</span>` : ''}
                            </div>
                        </div>
                    </div>
                    <div class="gov-description">${escapeHtml(desc)}</div>
                `;

                if (mitigation) {
                    html += `
                        <div class="gov-mitigating">
                            <div class="gov-mitigating-label">${getLabel('mitigating_factors')}</div>
                            <div class="gov-mitigating-text">${escapeHtml(mitigation)}</div>
                        </div>
                    `;
                }

                card.innerHTML = html;
                govContainer.appendChild(card);
            });
        }
    }

    // --- QUALITY RADAR TAB (standard companies only) ---
    renderQualityRadar(data);
    // --- WHAT CHANGED card (Feature E) ---
    renderWhatsChanged(data);
}

// Feature E: "What changed" card — diffs the two latest monthly runs (data.whats_changed from the API).
function renderWhatsChanged(data) {
    const card = document.getElementById('whats-changed-card');
    if (!card) return;
    const L = (k, fb) => (typeof getLabel === 'function' ? (getLabel(k) || fb) : fb);
    const isAr = (typeof localStorage !== 'undefined' && (localStorage.getItem('language') || 'en') === 'ar');
    const wc = data && data.whats_changed;
    if (!wc || !Array.isArray(wc.changes) || wc.changes.length === 0) {
        // Feature E self-hides until a SECOND monthly snapshot exists to diff against. Until then,
        // show a discoverable, muted placeholder on standard company pages that already carry scored
        // data, so the feature is visible now and simply fills in after the next monthly run.
        const standard = !!(data && data.company_type === 'standard');
        const _radar = data && data.valuation && data.valuation.radar;
        const hasScored = !!(data && data.valuation && (
            (_radar && Object.values(_radar).some(v => v != null)) || data.valuation.piotroski_f != null));
        if (standard && hasScored) {
            const title = L('we_title', isAr ? 'ما الذي تغيّر' : 'What changed');
            const note = isAr
                ? 'سنُبرز هنا أي مستجدات — بيانات مالية جديدة، أو تغيّر في درجات الجودة، أو انتقال في المنطقة المالية — بعد التحديث الشهري القادم.'
                : 'New financials, quality-score moves, and financial-zone shifts will appear here after the next monthly update.';
            card.innerHTML = '<div style="border:1px solid #ececea;border-inline-start:3px solid #c9c9c2;'
                + 'border-radius:10px;padding:12px 18px;margin-bottom:16px;background:#fff;">'
                + '<h3 style="margin:0 0 4px;font-size:.95rem;font-weight:800;color:#8a8a82;">' + title + '</h3>'
                + '<p style="margin:0;font-size:.85rem;color:#9a9a92;line-height:1.5;">' + note + '</p></div>';
            card.style.display = '';
        } else {
            card.style.display = 'none';
            card.innerHTML = '';
        }
        return;
    }
    const arrow = d => d === 'up' ? '▲' : d === 'down' ? '▼' : d === 'new' ? '✦' : '';
    const color = d => d === 'up' ? '#1a9e6f' : d === 'down' ? '#C0392B' : 'var(--ur-teal,#0ABAB5)';
    const rows = wc.changes.map(ch => {
        const label = L(ch.label_key, ch.label_key);
        let val = '';
        if (ch.dir !== 'new' && (ch.from != null || ch.to != null)) {
            const from = ch.from_key ? L(ch.from_key, ch.from) : ch.from;
            const to = ch.to_key ? L(ch.to_key, ch.to) : ch.to;
            val = '<span style="margin-inline-start:auto;white-space:nowrap;">'
                + '<span style="color:var(--ur-text-muted,#8a8a82);">' + from + '</span> → '
                + '<span style="font-weight:700;color:' + color(ch.dir) + ';">' + to + '</span></span>';
        }
        return '<li style="display:flex;align-items:center;gap:8px;padding:4px 0;font-size:.9rem;">'
            + '<span style="color:' + color(ch.dir) + ';font-size:.75em;">' + arrow(ch.dir) + '</span>'
            + '<span style="font-weight:600;">' + label + '</span>' + val + '</li>';
    }).join('');
    const since = wc.since
        ? ' <span style="color:var(--ur-text-muted,#9a9a92);font-weight:400;font-size:.8rem;">('
            + L('we_since', 'Since') + ' ' + wc.since + ')</span>'
        : '';
    card.innerHTML = '<div style="border:1px solid #ececea;border-inline-start:3px solid var(--ur-teal,#0ABAB5);'
        + 'border-radius:10px;padding:14px 18px;margin-bottom:16px;background:#fff;">'
        + '<h3 style="margin:0 0 6px;font-size:1rem;font-weight:800;">' + L('we_title', 'What changed') + since + '</h3>'
        + '<ul style="list-style:none;margin:0;padding:0;">' + rows + '</ul></div>';
    card.style.display = '';
}

// === FEATURE: QUALITY RADAR ===
// Mirrors generate_public_pages.py build_quality_radar_html() / RADAR_AXES.
// Descriptive / peer-relative only. Every value guarded via sane() -> "N/A", never a misleading number.
const QR_RADAR_AXES = [
    ['value', 'qr_axis_value'],
    ['growth', 'qr_axis_growth'],
    ['profitability', 'qr_axis_profitability'],
    ['health', 'qr_axis_health'],
    ['dividend', 'qr_axis_dividend'],
];

function renderQualityRadar(data) {
    const btn = document.querySelector('[data-tab="tab-quality"]');
    const pane = document.getElementById('tab-quality');
    const container = document.getElementById('quality-radar-container');
    const companyType = data.company_type || 'standard';
    const val = data.valuation || {};

    // Guard every value -> null = "N/A"
    const pf = sane(val.piotroski_f, 0, 9);
    const az = sane(val.altman_z, -20, 40);
    const azone = val.altman_zone || null;
    const eqf = val.earnings_quality_flag || null;
    const radarSrc = val.radar || {};
    const radar = {};
    QR_RADAR_AXES.forEach(([k]) => { radar[k] = sane(radarSrc[k], 0, 100); });

    const allNull = pf === null && az === null && !eqf
        && QR_RADAR_AXES.every(([k]) => radar[k] === null);

    // GATING: hide tab + pane for non-standard companies or when nothing to show.
    if (companyType !== 'standard' || allNull) {
        if (btn) btn.style.display = 'none';
        if (pane) {
            pane.style.display = 'none';
            pane.classList.remove('active');
        }
        if (container) container.innerHTML = '';
        return;
    }
    // Otherwise ensure tab + pane are available.
    if (btn) btn.style.display = '';
    if (pane) pane.style.display = '';
    if (!container) return;

    // --- SVG radar (5 axes) ---
    const cx = 132, cy = 128, R = 94;
    const n = QR_RADAR_AXES.length;
    let rings = '';
    [0.25, 0.5, 0.75, 1.0].forEach(f => {
        rings += `<circle cx="${cx}" cy="${cy}" r="${Math.round(R * f)}" fill="none" stroke="#e7e7e3" stroke-width="1"/>`;
    });

    let spokes = '', labels = '';
    const pts = [];
    QR_RADAR_AXES.forEach(([k, lblKey], i) => {
        const ang = -Math.PI / 2 + i * 2 * Math.PI / n;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        spokes += `<line x1="${cx}" y1="${cy}" x2="${(cx + R * ca).toFixed(1)}" y2="${(cy + R * sa).toFixed(1)}" stroke="#e7e7e3" stroke-width="1"/>`;
        const anchor = Math.abs(ca) < 0.31 ? 'middle' : (ca > 0 ? 'start' : 'end');
        const lx = cx + (R + 13) * ca, ly = cy + (R + 13) * sa;
        labels += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="10.5" fill="#8a8a82" data-i18n="${lblKey}">${getLabel(lblKey)}</text>`;
        const v = radar[k];
        if (v === null) {
            labels += `<text x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" text-anchor="${anchor}" font-size="10" font-weight="700" fill="#bdbdb6" data-i18n="qr_na">${getLabel('qr_na')}</text>`;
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
    const svg = `<svg viewBox="-34 0 332 248" width="100%" style="max-width:340px;height:auto;" role="img" aria-label="Quality radar versus sector peers">${rings}${spokes}${poly}${labels}</svg>`;

    // --- score badges ---
    function qrBadge(lblKey, valueHtml, subKey) {
        return '<div style="flex:1 1 150px;max-width:260px;min-width:128px;display:flex;flex-direction:column;gap:3px;padding:10px 12px;'
            + 'border:1px solid #ececea;border-radius:10px;background:#fff;">'
            + `<span style="font-size:.66rem;letter-spacing:.05em;text-transform:uppercase;color:#8a8a82;" data-i18n="${lblKey}">${getLabel(lblKey)}</span>`
            + `<span style="font-size:1.25rem;font-weight:800;line-height:1.1;">${valueHtml}</span>`
            + `<span style="font-size:.66rem;color:#a2a29a;" data-i18n="${subKey}">${getLabel(subKey)}</span>`
            + '</div>';
    }

    let badges = '';
    if (pf !== null) {
        const c = pf >= 7 ? '#1a9e6f' : (pf <= 3 ? '#C0392B' : '#1a1a18');
        badges += qrBadge('qr_piotroski',
            `<span style="color:${c};">${pf}</span><span style="color:#bdbdb6;font-weight:600;font-size:.9rem;"> / 9</span>`,
            'qr_piotroski_sub');
    }
    if (az !== null && azone) {
        const zc = { Safe: '#1a9e6f', Grey: '#C9A227', Distress: '#C0392B' }[azone] || '#1a1a18';
        const zk = { Safe: 'qr_zone_safe', Grey: 'qr_zone_grey', Distress: 'qr_zone_distress' }[azone] || 'qr_na';
        badges += qrBadge('qr_altman',
            `<span style="color:${zc};" data-i18n="${zk}">${getLabel(zk)}</span>`,
            'qr_altman_sub');
    }
    if (eqf) {
        const ec = { Clean: '#1a9e6f', Watch: '#C9A227', Elevated: '#C0392B' }[eqf] || '#1a1a18';
        const ek = { Clean: 'qr_flag_clean', Watch: 'qr_flag_watch', Elevated: 'qr_flag_elevated' }[eqf] || 'qr_na';
        badges += qrBadge('qr_eq',
            `<span style="color:${ec};" data-i18n="${ek}">${getLabel(ek)}</span>`,
            'qr_eq_sub');
    }
    const badgesHtml = badges
        ? `<div style="display:flex;flex-wrap:wrap;gap:10px;flex:1;align-content:flex-start;">${badges}</div>`
        : '';

    container.innerHTML = '<section class="sp-section sp-quality-radar">'
        + `<h2 class="sp-section-title" data-i18n="qr_title">${getLabel('qr_title')}</h2>`
        + `<p class="sp-section-sub" style="color:#8a8a82;font-size:.85rem;margin:-4px 0 14px;" data-i18n="qr_subtitle">${getLabel('qr_subtitle')}</p>`
        + '<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;">'
        + `<div style="flex:0 0 auto;text-align:center;">${svg}</div>`
        + badgesHtml
        + '</div>'
        + `<p style="color:#a2a29a;font-size:.72rem;margin-top:12px;" data-i18n="qr_foot">${getLabel('qr_foot')}</p>`
        + '</section>';
}

async function fetchFinancials(ticker, companyData) {
    const tbody = document.querySelector('#financials-table tbody');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Loading...</td></tr>';

    try {
        const res = await apiFetch(`${API_BASE}/companies/${ticker}/financials`);
        const rows = await res.json();

        tbody.innerHTML = '';

        // Transpose logic: Columns = Periods (TTM, 2025...), Rows = Metrics
        const sorted = rows.sort((a, b) => {
            if (a.period === 'TTM') return -1;
            if (b.period === 'TTM') return 1;
            return b.period.localeCompare(a.period); // Descending
        });

        // Detect company type from first row
        const rowType = (sorted[0] && sorted[0].company_type) || 'standard';

        // FCFF and EBITDA are now server-computed (clean_period_metrics).
        // No client-side computation needed — values come from API.

        // Update EV/FCFF display (TTM FCFF) — only for standard companies
        if (rowType === 'standard') {
            const ttmData = sorted.find(p => p.period === 'TTM');
            if (ttmData && ttmData.fcff && elements.evFcffValue && cachedCompanyData) {
                const ev = cachedCompanyData.enterprise_value;
                const fcff = ttmData.fcff;

                if (ev && fcff > 0) {
                    const payback = ev / fcff;
                    if (payback > 0 && payback < 100) {
                        elements.evFcffValue.textContent = payback.toFixed(1) + "x";
                        // Color: lower is better (faster payback)
                        if (payback < 10) {
                            elements.evFcffValue.style.color = 'var(--success)';
                        } else if (payback > 20) {
                            elements.evFcffValue.style.color = 'var(--danger)';
                        } else {
                            elements.evFcffValue.style.color = 'var(--text-primary)';
                        }
                    } else {
                        elements.evFcffValue.textContent = "--";
                    }
                }
            }
        }

        // Define Metrics based on company type
        let metrics;

        if (rowType === 'bank') {
            // Compute PPOP for each period: Total Operating Income − Total Operating Expenses
            sorted.forEach(p => {
                if (p.total_operating_income != null && p.total_operating_expenses != null) {
                    p.ppop = p.total_operating_income - p.total_operating_expenses;
                } else {
                    p.ppop = null;
                }
            });

            metrics = [
                // Income Statement
                { i18nKey: 'net_special_commission_income', fallback: 'Net Interest Income (NII)', key: 'net_special_commission_income' },
                { i18nKey: 'total_operating_income', fallback: 'Total Operating Income', key: 'total_operating_income' },
                { i18nKey: 'provision_for_credit_losses', fallback: 'Provision for Credit Losses', key: 'provision_for_credit_losses' },
                { i18nKey: 'total_operating_expenses', fallback: 'Total Operating Expenses', key: 'total_operating_expenses' },
                { i18nKey: 'ppop', fallback: 'Pre-Provision Operating Profit (PPOP)', key: 'ppop' },
                { i18nKey: 'net_income', fallback: 'Net Income', key: 'net_income' },
                { i18nKey: 'dividends', fallback: 'Dividends', key: 'dividends' },
                // Balance Sheet
                { i18nKey: 'loans_net', fallback: 'Loans & Advances (Net)', key: 'loans_and_advances_net' },
                { i18nKey: 'customer_deposits', fallback: 'Customer Deposits', key: 'customer_deposits' },
                { i18nKey: 'total_assets', fallback: 'Total Assets', key: 'total_assets' },
                { i18nKey: 'total_equity', fallback: 'Total Equity', key: 'total_equity' },
            ];
        } else if (rowType === 'insurance') {
            metrics = [
                // Underwriting
                { i18nKey: 'insurance_revenue', fallback: 'Insurance Revenue', key: 'net_earned_premiums' },
                { i18nKey: 'net_claims_incurred', fallback: 'Net Claims Incurred', key: 'net_claims_incurred' },
                { i18nKey: 'net_underwriting_income', fallback: 'Net Underwriting Income', key: 'net_underwriting_income' },
                // Other Income
                { i18nKey: 'investment_income', fallback: 'Investment Income', key: 'investment_income' },
                { i18nKey: 'net_income', fallback: 'Net Income', key: 'net_income' },
                { i18nKey: 'dividends', fallback: 'Dividends', key: 'dividends' },
                // Balance Sheet
                { i18nKey: 'total_assets', fallback: 'Total Assets', key: 'total_assets' },
                { i18nKey: 'insurance_liabilities', fallback: 'Insurance Liabilities', key: 'insurance_contract_liabilities' },
                { i18nKey: 'total_equity', fallback: 'Total Equity', key: 'total_equity' },
            ];
        } else {
            metrics = [
                // 1. Performance
                { i18nKey: 'revenue', fallback: 'Revenue', key: 'revenue' },
                { i18nKey: 'ebitda', fallback: 'EBITDA', key: 'ebitda' },
                { i18nKey: 'net_income', fallback: 'Net Income', key: 'net_income' },

                { i18nKey: 'fcff', fallback: 'FCFF', key: 'fcff' },
                { i18nKey: 'nopat', fallback: 'NOPAT', key: 'nopat' },

                // 2. Capital Allocation
                { i18nKey: 'capex', fallback: 'Capex', key: 'capex' },
                { i18nKey: 'dividends', fallback: 'Dividends', key: 'dividends' },

                // 3. Position & Leverage
                { i18nKey: 'total_assets', fallback: 'Total Assets', key: 'assets' },
                { i18nKey: 'total_debt', fallback: 'Total Debt', key: 'debt', detailKey: 'debt_breakdown' },
                { i18nKey: 'cash', fallback: 'Cash', key: 'cash_and_equivalents' },
                { i18nKey: 'total_equity', fallback: 'Total Equity', key: 'equity' },
                { i18nKey: 'invested_capital', fallback: 'Invested Capital', key: 'invested_capital' },
            ];
        }

        // Render Header
        const thead = document.querySelector('#financials-table thead tr');
        thead.innerHTML = '<th data-i18n="metric">' + (typeof getLabel === 'function' ? getLabel('metric') : 'Metric') + '</th>';
        sorted.forEach(p => {
            const th = document.createElement('th');
            th.style.direction = 'ltr'; // Force LTR for numbers
            if (p.period === 'TTM' && companyData.latest_report_label) {
                // Display TTM with source label
                th.innerHTML = `TTM <div style="font-size:0.75em; color:var(--text-secondary); font-weight:400; margin-top:4px;">${escapeHtml(companyData.latest_report_label)}</div>`;
            } else if (p.period === 'TTM') {
                th.textContent = p.period;
            } else {
                // Annual columns: Add "FY " prefix
                th.textContent = "FY " + p.period;
            }
            thead.appendChild(th);
        });

        // --- Helper: build detail rows for a metric ---
        function buildDetailRows(m, sorted, tbody, parentRow) {
            if (!m.detailKey) return false;

            // Determine if any period has breakdown data for this metric
            let hasAnyDetail = sorted.some(p => {
                const bd = p[m.detailKey];
                return bd && Array.isArray(bd) && bd.length > 0;
            });

            if (!hasAnyDetail) return false;

            // Collect all unique item labels across all periods
            const detailRowsData = [];
            const allLabels = new Map(); // preserve order
            sorted.forEach(p => {
                const bd = p[m.detailKey];
                if (bd && Array.isArray(bd)) {
                    bd.forEach(item => {
                        const lbl = item.label || item.description || 'Other';
                        if (!allLabels.has(lbl)) allLabels.set(lbl, true);
                    });
                }
            });

            allLabels.forEach((_, lbl) => {
                detailRowsData.push({
                    label: lbl,
                    values: sorted.map(p => {
                        const bd = p[m.detailKey];
                        if (!bd || !Array.isArray(bd)) return null;
                        const match = bd.find(i => (i.label || i.description || 'Other') === lbl);
                        return match ? (match.value || match.amount || null) : null;
                    })
                });
            });

            // Create the detail <tr> elements
            const detailTrs = [];
            detailRowsData.forEach((d, idx) => {
                const tr = document.createElement('tr');
                tr.className = 'detail-row';

                const tdLabel = document.createElement('td');
                tdLabel.textContent = d.label;
                tr.appendChild(tdLabel);

                d.values.forEach(v => {
                    const td = document.createElement('td');
                    td.style.direction = 'ltr';
                    td.textContent = fmtNumber(v);
                    tr.appendChild(td);
                });

                detailTrs.push(tr);
            });

            return detailTrs;
        }

        // Render Rows
        metrics.forEach(m => {
            // 1. Data Row
            const trData = document.createElement('tr');

            // Check if this row has expandable details
            const detailTrs = buildDetailRows(m, sorted, tbody, trData);
            const hasDetail = detailTrs && detailTrs.length > 0;

            // Label - use i18n if available, convert * to superscript
            const tdLabel = document.createElement('td');
            let labelText = (typeof getLabel === 'function' && m.i18nKey) ? getLabel(m.i18nKey) : m.fallback;
            // Replace * with superscript (with null safety)
            if (labelText && typeof labelText === 'string') {
                labelText = labelText.replace(/\*/g, '<sup>*</sup>');
            }
            // Add toggle chevron if this row has details
            if (hasDetail) {
                trData.className = 'has-detail';
                tdLabel.innerHTML = '<span class="detail-toggle"></span>' + (labelText || m.fallback);
            } else {
                tdLabel.innerHTML = labelText || m.fallback;
            }
            tdLabel.style.fontWeight = '600';
            trData.appendChild(tdLabel);

            // Values
            sorted.forEach(p => {
                const td = document.createElement('td');
                td.style.direction = 'ltr'; // Force LTR for numbers
                const val = p[m.key];
                td.textContent = fmtNumber(val);
                trData.appendChild(td);
            });
            tbody.appendChild(trData);

            // 2. Delta Row (Inter-period change) — always right after data row
            const trDelta = document.createElement('tr');
            trDelta.className = 'delta-row';

            // Empty label cell for delta row
            trDelta.appendChild(document.createElement('td'));

            // Calculate Deltas
            for (let i = 0; i < sorted.length; i++) {
                const td = document.createElement('td');
                td.style.direction = 'ltr'; // Force LTR for delta percentages

                // If there is a next column (older), calculate change FROM older TO newer
                if (i < sorted.length - 1) {
                    const curr = sorted[i][m.key];
                    const prev = sorted[i + 1][m.key];

                    if (prev && prev !== 0 && curr !== null && curr !== undefined && curr !== 0) {
                        const change = (curr - prev) / Math.abs(prev);
                        const pct = (change * 100).toFixed(1) + '%';
                        const symbol = change > 0 ? '▲' : (change < 0 ? '▼' : '-');
                        const cls = change > 0 ? 'delta-positive' : (change < 0 ? 'delta-negative' : 'delta-neutral');

                        // Structure for centered positioning
                        const container = document.createElement('div');
                        container.className = 'delta-container';

                        const valSpan = document.createElement('span');
                        valSpan.className = cls;
                        valSpan.textContent = `${symbol} ${pct}`;

                        container.appendChild(valSpan);
                        td.appendChild(container);
                    } else {
                        // Show placeholder so the row doesn't collapse
                        const container = document.createElement('div');
                        container.className = 'delta-container';
                        const valSpan = document.createElement('span');
                        valSpan.className = 'delta-neutral';
                        valSpan.textContent = '-- %';
                        container.appendChild(valSpan);
                        td.appendChild(container);
                    }
                }
                trDelta.appendChild(td);
            }
            tbody.appendChild(trDelta);

            // 3. Detail Rows (hidden by default, after delta row)
            if (hasDetail) {
                detailTrs.forEach(tr => tbody.appendChild(tr));

                // Toggle handler
                trData.querySelector('td:first-child').addEventListener('click', () => {
                    const isExpanded = trData.classList.toggle('expanded');
                    detailTrs.forEach(tr => tr.classList.toggle('visible', isExpanded));
                });
            }
        });

        // --- Valuation Ratios Calculation (standard companies only) ---
        if (rowType === 'standard') {
            const ttmRow = sorted.find(p => p.period === 'TTM');
            if (ttmRow) {
                const caps = companyData;
                const mktCap = caps.market_cap || 0;
                const ev = caps.enterprise_value || 0;

                const ttmDivs = ttmRow.dividends || 0;
                const ttmInc = ttmRow.net_income || 0;

                // 1. P/E Ratio
                if (ttmInc > 0) {
                    const pe = mktCap / ttmInc;
                    elements.peRatio.textContent = sane(pe, 0, 500) !== null ? pe.toFixed(1) + "x" : "--";
                } else { elements.peRatio.textContent = "-"; }

                // 4. EV / Sales
                const ttmRev = ttmRow.revenue || 0;
                if (ttmRev > 0) {
                    const evs = ev / ttmRev;
                    elements.evSales.textContent = sane(evs, 0, 200) !== null ? evs.toFixed(2) + "x" : "--";
                } else { elements.evSales.textContent = "-"; }

                // 5. EV / EBITDA
                const ttmEbitda = ttmRow.ebitda || 0;
                if (ttmEbitda > 0) {
                    const eveb = ev / ttmEbitda;
                    elements.evEbitda.textContent = sane(eveb, 0, 200) !== null ? eveb.toFixed(1) + "x" : "--";
                } else { elements.evEbitda.textContent = "-"; }

                // 6. P/B Ratio
                const ttmEq = ttmRow.equity || 0;
                if (ttmEq > 0) {
                    const pb = mktCap / ttmEq;
                    elements.pbRatio.textContent = sane(pb, 0, 100) !== null ? pb.toFixed(2) + "x" : "--";
                } else { elements.pbRatio.textContent = "-"; }
            }
        } else {
            // For bank/insurance: P/E and P/B are already set from valuation data in renderDashboard
            // Recalculate P/B from financials for accuracy
            const ttmRow = sorted.find(p => p.period === 'TTM');
            if (ttmRow) {
                const mktCap = companyData.market_cap || 0;
                const ttmEq = ttmRow.total_equity || 0;
                if (ttmEq > 0 && mktCap > 0) {
                    const pb = mktCap / ttmEq;
                    elements.pbRatio.textContent = sane(pb, 0, 100) !== null ? pb.toFixed(2) + "x" : "--";
                }
            }
        }

    } catch (err) {
        if (err && err.isAuthError) return;
        console.warn('[fetchFinancials] failed:', err);
        const _msg = (typeof getLabel === 'function') ? getLabel('load_error') : 'Could not load data.';
        const _rt = (typeof getLabel === 'function') ? getLabel('retry') : 'Retry';
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:16px;color:var(--text-secondary,#6b7280);">' + _msg +
            ' <button type="button" id="fin-retry-btn" style="margin-left:8px;padding:5px 12px;border:1px solid var(--border-color,#e2e8f0);border-radius:8px;background:var(--bg-card,#fff);color:var(--text-primary,#111);font-size:12px;font-weight:600;cursor:pointer;">' + _rt + '</button></td></tr>';
        const _b = document.getElementById('fin-retry-btn');
        if (_b) _b.addEventListener('click', () => fetchFinancials(ticker, companyData));
    }
}

function fmtNumber(val) {
    if (val === null || val === undefined || val === 0) return '--';
    // If Billion
    if (Math.abs(val) > 1e9) return (val / 1e9).toFixed(2) + 'B';
    // If Million
    if (Math.abs(val) > 1e6) return (val / 1e6).toFixed(2) + 'M';
    return val.toLocaleString();
}

function formatBigNumber(num) {
    if (!num) return '--';
    // If Billion
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    // If Million
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    return num.toLocaleString();
}

// --- SETTINGS ENGINE ---
function initSettings() {
    // Compact Mode (Load State)
    if (localStorage.getItem('compact') === 'true') {
        document.body.classList.add('compact');
        const compactToggle = document.getElementById('setting-compact');
        if (compactToggle) compactToggle.checked = true;
    }

    // Bind Controls if on Settings Page
    const compactToggle = document.getElementById('setting-compact');
    if (compactToggle) {
        compactToggle.addEventListener('change', (e) => {
            if (e.target.checked) {
                document.body.classList.add('compact');
                localStorage.setItem('compact', 'true');
            } else {
                document.body.classList.remove('compact');
                localStorage.setItem('compact', 'false');
            }
        });
    }

    // Factory Reset
    const resetBtn = document.getElementById('btn-reset-app');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all settings and cache?')) {
                localStorage.clear();
                window.location.reload();
            }
        });
    }
}


// --- CHART ENGINE ---
let chart = null;
let candleSeries = null;
let currentTicker = null;
let historyData = []; // Store full history


function initChart() {
    const container = document.getElementById('tv-chart-container');
    if (!container) return;




    // Create Chart
    try {
        chart = LightweightCharts.createChart(container, {
            width: container.clientWidth || 800,
            height: 400,
            layout: {
                background: { type: 'solid', color: getComputedStyle(document.body).getPropertyValue('--bg-card').trim() || '#FFFFFF' },
                textColor: getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || '#333',
            },
            grid: {
                vertLines: { color: getComputedStyle(document.body).getPropertyValue('--border-subtle').trim() || '#eee' },
                horzLines: { color: getComputedStyle(document.body).getPropertyValue('--border-subtle').trim() || '#eee' },
            },
            rightPriceScale: {
                borderColor: getComputedStyle(document.body).getPropertyValue('--border-color').trim() || '#ccc',
            },
            timeScale: {
                borderColor: getComputedStyle(document.body).getPropertyValue('--border-color').trim() || '#ccc',
                timeVisible: true,
                secondsVisible: false,
                rightOffset: 12, // Add padding for last label
                fixRightEdge: true, // Prevent scrolling past the data
            },
            crosshair: {
                mode: LightweightCharts.CrosshairMode.Normal,
            },
        });

        // Add Candlestick Series (v5 Syntax)
        candleSeries = chart.addSeries(LightweightCharts.CandlestickSeries, {
            upColor: '#10B981', // Success
            downColor: '#EF4444', // Danger
            borderDownColor: '#EF4444',
            borderUpColor: '#10B981',
            wickDownColor: '#EF4444',
            wickUpColor: '#10B981',
        });

        // Handle Resize
        window.addEventListener('resize', () => {
            if (container) chart.resize(container.clientWidth, 400);
        });

        // Handle Buttons
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.chart-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                setChartRange(e.target.dataset.range);
            });
        });

    } catch (e) {
    }
}

async function loadChart(ticker, sectorName) {
    if (!chart) {
        const _cc0 = document.getElementById('tv-chart-container');
        if (_cc0) _cc0.innerHTML = ''; // clear any prior inline-error overlay before re-init
        initChart();
    }
    currentTicker = ticker;

    // Reset Overlays


    try {
        const res = await apiFetch(`${API_BASE}/history/${ticker}`);
        const data = await res.json();

        if (data && data.length > 0) {
            historyData = data;
            candleSeries.setData(data);
            setChartRange('3M');
        } else {
            candleSeries.setData([]);
        }
    } catch (err) {
        if (err && err.isAuthError) return;
        console.warn('[loadChart] failed:', err);
        try { if (chart) chart.remove(); } catch (e) {}
        chart = null; candleSeries = null;
        const _cc = document.getElementById('tv-chart-container');
        if (_cc && typeof renderInlineError === 'function') {
            renderInlineError(_cc, { onRetry: () => loadChart(ticker, sectorName) });
        }
    }
}

function setChartRange(range) {
    if (!historyData || historyData.length === 0) return;

    try {
        const lastDate = new Date(historyData[historyData.length - 1].time);
        let startDate = new Date(lastDate);

        if (range === '1M') startDate.setMonth(lastDate.getMonth() - 1);
        if (range === '3M') startDate.setMonth(lastDate.getMonth() - 3);
        if (range === '6M') startDate.setMonth(lastDate.getMonth() - 6);
        if (range === '1Y') startDate.setFullYear(lastDate.getFullYear() - 1);
        if (range === '3Y') startDate.setFullYear(lastDate.getFullYear() - 3);
        if (range === '5Y') startDate.setFullYear(lastDate.getFullYear() - 5);


        const startTimeStr = startDate.toISOString().split('T')[0];
        const endTimeStr = lastDate.toISOString().split('T')[0];

        chart.timeScale().setVisibleRange({
            from: startTimeStr,
            to: endTimeStr,
        });
    } catch (e) {
        chart.timeScale().fitContent();
    }
}

// --- TABS ENGINE ---
function initTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const panes = document.querySelectorAll('.tab-pane');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // 1. Remove Active from all
            tabs.forEach(t => t.classList.remove('active'));
            panes.forEach(p => p.classList.remove('active'));

            // 2. Add Active to clicked
            tab.classList.add('active');
            const targetId = tab.dataset.tab;
            const targetPane = document.getElementById(targetId);
            if (targetPane) targetPane.classList.add('active');

            // 3. Special Handling for Chart
            if (targetId === 'tab-chart' && chart) {
                // Resize chart to fit container
                setTimeout(() => {
                    const container = document.getElementById('tv-chart-container');
                    if (container) {
                        chart.resize(container.clientWidth, 400);
                    }
                }, 50);
            }
        });
    });
}

// --- WATCHLIST ENGINE ---
let _watchlistTicker = null;

async function checkWatchlistStatus(ticker) {
    _watchlistTicker = ticker;
    const btn = document.getElementById('follow-btn');
    if (!btn) return;

    // Only show button if user is authenticated
    const token = await getAccessToken();
    if (!token) {
        btn.style.display = 'none';
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/watchlist/check/${ticker}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        updateFollowButton(data.is_following);
        btn.style.display = '';
    } catch (e) {
        btn.style.display = 'none';
    }
}

function updateFollowButton(isFollowing) {
    const btn = document.getElementById('follow-btn');
    const icon = document.getElementById('follow-icon');
    const label = document.getElementById('follow-label');
    if (!btn) return;

    const lang = localStorage.getItem('language') || 'en';

    if (isFollowing) {
        btn.classList.add('following');
        icon.textContent = '★';
        label.textContent = lang === 'ar' ? 'مُتابَع' : 'Following';
        btn.title = lang === 'ar' ? 'إلغاء المتابعة' : 'Unfollow';
    } else {
        btn.classList.remove('following');
        icon.textContent = '☆';
        label.textContent = lang === 'ar' ? 'متابعة' : 'Follow';
        btn.title = lang === 'ar' ? 'متابعة' : 'Follow';
    }
}

async function toggleWatchlist() {
    const ticker = _watchlistTicker;
    if (!ticker) return;

    const token = await getAccessToken();
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const btn = document.getElementById('follow-btn');
    const isFollowing = btn && btn.classList.contains('following');

    try {
        const method = isFollowing ? 'DELETE' : 'POST';
        const res = await fetch(`${API_BASE}/watchlist/${ticker}`, {
            method: method,
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.status === 403) {
            // Free tier limit reached -> open the upgrade modal (has a Subscribe CTA)
            // instead of a dead-end alert().
            if (typeof showUpgradeModal === 'function') {
                showUpgradeModal();
            } else {
                const data = await res.json().catch(() => ({}));
                const lang = localStorage.getItem('language') || 'en';
                const msg = lang === 'ar'
                    ? 'الباقة المجانية تسمح بمتابعة ٥ شركات فقط. قم بالترقية للمحترف لمتابعة غير محدودة.'
                    : data.detail || 'Free plan limited to 5 companies. Upgrade to Pro for unlimited.';
                alert(msg);
            }
            return;
        }

        if (res.ok) {
            updateFollowButton(!isFollowing);
        }
    } catch (e) {
        console.error('[Watchlist] Toggle failed:', e);
    }
}
