/* The past risk of a portfolio that the visitor puts together, worked out in the browser. Prices without dividends, to May 2026. No advice and no ranking. */
window.analyzeBasket = async function (body, read) {
    const YEAR = 252, tickers = [...new Set((body.holdings || []).map(h => String(h.ticker).trim()))].slice(0, 30), warnings = [];
    if (!tickers.length) return { error: 'no_holdings' };
    const market = await read('portfolio/market'), days = market.days, lines = {}, missing = [];
    await Promise.all(tickers.map(async t => { try { lines[t] = await read('portfolio/' + t); } catch (e) { missing.push(t); } }));
    const found = tickers.filter(t => lines[t]); if (found.length < 2) return { error: 'insufficient_holdings' };
    const span = parseInt(body.window), last = new Date(days[days.length - 1] + 'T00:00:00Z'); let start = Math.max(...found.map(t => lines[t].from));
    if (span) { const from = new Date(Date.UTC(last.getUTCFullYear() - span, last.getUTCMonth(), last.getUTCDate())).toISOString().slice(0, 10); start = Math.max(start, days.findIndex(d => d >= from)); }
    const n = days.length - start; if (n < 30) return { error: 'insufficient_overlap' };
    const mean = x => x.reduce((a, b) => a + b, 0) / x.length, cov = (x, y) => { const a = mean(x), b = mean(y); return x.reduce((s, v, i) => s + (v - a) * (y[i] - b), 0) / (x.length - 1); }, sd = x => Math.sqrt(cov(x, x));
    const moves = x => x.slice(1).map((v, i) => v / x[i] - 1), num = x => Number.isFinite(x) ? Math.round(x * 1e6) / 1e6 : null;
    const share = (x, q) => { const s = [...x].sort((a, b) => a - b), k = (s.length - 1) * q, i = Math.floor(k); return s[i] + (k - i) * ((s[i + 1] ?? s[i]) - s[i]); };
    const price = found.map(t => { const v = lines[t].line.slice(start - lines[t].from); return v.map(x => x / v[0]); }), stock = price.map(moves);
    let weights = found.map(() => 1);
    if (body.weighting === 'cap') { const all = await read('companies'), size = Object.fromEntries(all.map(c => [c.ticker, c.market_cap || 0])); weights = found.map(t => size[t] || 0); }
    if (body.weighting === 'invvol') weights = stock.map(r => 1 / sd(r));
    let total = weights.reduce((a, b) => a + b, 0); if (!(total > 0)) { weights = found.map(() => 1); total = found.length; } weights = weights.map(w => w / total);
    const curve = Array.from({ length: n }, (_, d) => price.reduce((s, p, i) => s + weights[i] * p[d], 0)), ret = moves(curve);
    const tasi = market.tasi.slice(start).map((x, _, a) => x / a[0]), bench = moves(tasi);
    const fall = x => { let peak = -1, top = 0, worst = 0, at = 0; x.forEach((v, i) => { if (v > peak) peak = v; if (v / peak - 1 < worst) { worst = v / peak - 1; at = i; top = peak; } }); const back = x.findIndex((v, i) => i > at && v >= top);
        return [worst, back < 0 || !worst ? null : Math.round((new Date(days[start + back]) - new Date(days[start + at])) / 864e5)]; };
    const yearly = x => x[n - 1] ** (YEAR / n) - 1, [worst, recovery] = fall(curve), var95 = share(ret, .05), beta = cov(ret, bench) / cov(bench, bench);
    let sharpe = null, sortino = null, alpha = null;
    if (n >= 3 * YEAR) {
        const rate = market.rate.slice(start + 1).map(x => x / 100 / YEAR), extra = ret.map((x, i) => x - rate[i]), under = Math.sqrt(mean(extra.map(x => Math.min(x, 0) ** 2)));
        sharpe = mean(extra) / sd(extra) * Math.sqrt(YEAR); sortino = mean(extra) / under * Math.sqrt(YEAR); alpha = (mean(extra) - beta * mean(bench.map((x, i) => x - rate[i]))) * YEAR;
    } else warnings.push({ code: 'ratios_suppressed', detail: 'less than three years together' });
    const matrix = stock.map(a => stock.map(b => num(cov(a, b) / sd(a) / sd(b)))), pairs = []; matrix.forEach((r, i) => r.forEach((v, j) => { if (j > i) pairs.push(v); }));
    const hhi = weights.reduce((s, w) => s + w * w, 0), step = Math.max(1, Math.floor(n / 260)), money = body.scale_amount || 100000, pick = Array.from({ length: n }, (_, i) => i).filter(i => i % step === 0 || i === n - 1);
    /* the radar of the companies, weighted */
    const axes = ['value', 'growth', 'profitability', 'health', 'dividend'], sum = {}, weight = {}, zones = {}, flags = {}, points = [];
    await Promise.all(found.map(async (t, i) => { try { const v = (await read('company/' + t)).valuation || {}, q = v.quality || v, radar = v.radar || q.radar || {};
        axes.forEach(a => { if (radar[a] != null) { sum[a] = (sum[a] || 0) + weights[i] * radar[a]; weight[a] = (weight[a] || 0) + weights[i]; } });
        if (v.piotroski_f != null) points.push(v.piotroski_f); if (v.altman_zone) zones[v.altman_zone] = (zones[v.altman_zone] || 0) + 1; if (v.earnings_quality_flag) flags[v.earnings_quality_flag] = (flags[v.earnings_quality_flag] || 0) + 1; } catch (e) {} }));
    return { holdings: found.map((t, i) => ({ ticker: t, weight: Math.round(weights[i] * 1e4) / 1e4 })), missing, weighting: body.weighting, benchmark: 'TASI', surviving_count: found.length,
        effective_window: { start: days[start], end: days[days.length - 1], days: n, years: Math.round(n / YEAR * 100) / 100 },
        metrics: { cagr: num(yearly(curve)), total_return: num(curve[n - 1] - 1), volatility: num(sd(ret) * Math.sqrt(YEAR)), max_drawdown: num(worst), recovery_days: recovery, beta: num(beta), alpha: num(alpha), sharpe: num(sharpe), sortino: num(sortino),
            var_95: num(var95), var_99: num(share(ret, .01)), cvar_95: num(mean(ret.filter(x => x <= var95))), avg_correlation: num(mean(pairs)), hhi: num(hhi), effective_n: num(1 / hhi) },
        benchmark_metrics: { cagr: num(yearly(tasi)), volatility: num(sd(bench) * Math.sqrt(YEAR)), max_drawdown: num(fall(tasi)[0]), total_return: num(tasi[n - 1] - 1) },
        correlation: { tickers: found, matrix }, series: { dates: pick.map(i => days[start + i]), portfolio: pick.map(i => Math.round(curve[i] * money * 100) / 100), benchmark: pick.map(i => Math.round(tasi[i] * money * 100) / 100) },
        quality_profile: Object.keys(sum).length ? { radar: Object.fromEntries(axes.map(a => [a, weight[a] ? num(sum[a] / weight[a]) : null])), avg_piotroski: points.length ? num(mean(points)) : null, scored_count: points.length, altman_zones: zones, earnings_flags: flags } : null, warnings,
        disclaimer: document.documentElement.lang === 'ar' ? 'إحصاءات عن الماضي لمحفظة كوّنتها بنفسك من شركات مدرجة اليوم، من دون التوزيعات. ولا تدل على النتائج المقبلة، وليست نصيحة استثمارية.' : 'Statistics on the past of a portfolio that you put together from companies listed today, without dividends. They do not predict results and are not advice.' };
};
