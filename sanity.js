/**
 * sanity.js — Shared display-only sanity bounds for financial metrics.
 * Values outside these bounds are shown as "-" on the frontend.
 * DB values are never modified.
 */

function sane(val, min, max) {
    if (val === null || val === undefined) return null;
    return (val >= min && val <= max) ? val : null;
}

// Sanity bounds per metric key: [min, max]
const SANITY_BOUNDS = {
    pe_ratio: [0, 500],
    pb_ratio: [0, 100],
    ev_ebitda: [0, 200],
    ev_sales: [0, 200],
    fair_value: [0, 100000],
    upside: [-1, 10],
    beta: [-2, 10],
    cost_of_equity: [0, 1],
    de_ratio: [0, 50],
    div_yield: [0, 0.5],
    fundamental_growth: [-1, 5],
    payout_ratio: [0, 5],
    profit_margin: [-5, 1],
    roic: [-1, 5],
    return_1y: [-1, 10],
    roe: [-2, 2],
    roa: [-0.5, 0.5],
    nim: [0, 0.2],
    cost_to_income: [0, 2],
    combined_ratio: [0, 5],
    loss_ratio: [0, 5],
    price_to_ppop: [0, 200],
    price_to_deposits: [0, 20],
    price_to_gwp: [0, 50],
    price_to_insurance_revenue: [0, 50],
    npl_ratio_pct: [0, 100],
    casa_ratio: [0, 1],
    cet1_pct: [0, 100],
};

// Convenience formatters that apply sanity bounds inline
function saneMultiple(val, max) {
    const v = sane(val, 0, max);
    return v != null ? v.toFixed(1) + 'x' : '-';
}
function saneMultiple2(val, max) {
    const v = sane(val, 0, max);
    return v != null ? v.toFixed(2) + 'x' : '-';
}
function sanePct(val, min, max) {
    const v = sane(val, min, max);
    if (v === null) return '-';
    const pct = (v * 100).toFixed(1);
    return v > 0 ? '+' + pct + '%' : pct + '%';
}
function sanePctRaw(val, min, max) {
    // For values already in percentage form (e.g. npl_ratio_pct, cet1_pct)
    const v = sane(val, min, max);
    return v != null ? v.toFixed(1) + '%' : '-';
}
function saneFixed(val, min, max, decimals) {
    const v = sane(val, min, max);
    return v != null ? v.toFixed(decimals) : '-';
}
