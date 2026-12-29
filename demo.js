/* Usool Research, a copy to look around in. It needs no server and no account: every number comes from a file in data/. Prices end on 28 May 2026. */
(function () {
    const HERE = document.currentScript.src.replace(/demo\.js.*$/, '');
    const LAST = new Date('2026-05-28T00:00:00Z');
    const WORDS = ['yamamah', 'yamama', 'alyamamah', 'اليمامة', 'يمامة'];
    const file = s => s.replace(/[^A-Za-z0-9]+/g, '_');
    const real = window.fetch.bind(window);
    const read = async name => { const r = await real(HERE + 'data/' + name + '.json'); if (!r.ok) throw new Error('missing ' + name); return r.json(); };
    const answer = (body, status) => new Response(JSON.stringify(body), { status: status || 200, headers: { 'Content-Type': 'application/json' } });
    const since = (rows, period) => {
        const days = { '3M': 90, '1Y': 365, '3Y': 1095 }[period]; if (!days) return rows;
        const from = new Date(LAST - days * 864e5).toISOString().slice(0, 10); return rows.filter(r => r.date >= from);
    };
    async function serve(path, q, body) {
        let m;
        if (path === '/companies/search') {
            let rows = await read('search'); const text = (q.get('q') || '').toLowerCase();
            if (q.get('sector')) rows = rows.filter(r => r.sector === q.get('sector'));
            if (text) rows = rows.filter(r => r.ticker.toLowerCase().includes(text) || r.name.toLowerCase().includes(text));
            return q.get('lite') === 'true' ? rows.slice(0, 25) : rows;
        }
        if (/watchlist/.test(path)) return { in_watchlist: false };
        if (path === '/portfolio/analyze') return window.analyzeBasket(body, read);
        if (path === '/homepage/prices') return read('homepage_prices_' + (q.get('period') || '3M'));
        if (path === '/public/valuation-snapshot') return read('snapshot_' + file(q.get('sector') || ''));
        if ((m = path.match(/^\/industry\/([^/]+)\/prices$/))) return read('industry_' + file(decodeURIComponent(m[1])) + '_prices_' + (q.get('period') || '3M'));
        if ((m = path.match(/^\/funds\/([^/]+)\/nav-history$/))) { const d = await read('nav/' + file(decodeURIComponent(m[1]))); return Object.assign(d, { period: q.get('period') || '1Y', data: since(d.data, q.get('period') || '1Y') }); }
        if ((m = path.match(/^\/funds\/([^/]+)\/detail$/))) return read('fund/' + file(decodeURIComponent(m[1])));
        if ((m = path.match(/^\/history\/([^/]+)$/))) return read('history/' + file(m[1]));
        if ((m = path.match(/^\/companies\/([^/]+)\/financials$/))) return read('financials/' + file(m[1]));
        if ((m = path.match(/^\/companies\/([^/]+)$/))) return read('company/' + file(m[1]));
        return read(file(decodeURIComponent(path.slice(1))));
    }
    window.fetch = async function (url, options) {
        const u = new URL(typeof url === 'string' ? url : url.url, location.href), k = u.pathname.indexOf('/api/');
        if (k < 0) return real(url, options);
        try {
            const out = await serve(u.pathname.slice(k + 4), u.searchParams, options && options.body ? JSON.parse(options.body) : null);
            return out && out.error ? answer({ detail: out.error }, 400) : answer(out);
        } catch (e) { return answer({ detail: 'Not in this copy' }, 404); }
    };
    window.apiFetch = (url, options) => window.fetch(url, options);

    /* everyone is a visitor who may see every page */
    const VISITOR = { access_token: 'visitor', user: { id: 'visitor', email: '', user_metadata: { display_name: 'Visitor' } } };
    const PROFILE = { id: 'visitor', email: '', display_name: 'Visitor', tier: 'pro', subscription_status: 'active' };
    window.AUTH_API_BASE = '/api';
    window.getSession = window.requireAuth = async () => VISITOR;
    window.requirePro = async () => true; window.isProUser = () => true;
    window.getUserProfile = async () => PROFILE; window.getAccessToken = async () => VISITOR.access_token;
    window.authSignOut = window.startCheckout = () => {};

    if (/\/index\.html$|\/$/.test(location.pathname) && !/\/(tools|articles)\//.test(location.pathname) && !new URLSearchParams(location.search).get('ticker')) { location.replace(HERE + 'homepage.html'); return; }

    const style = document.createElement('style');
    style.textContent = `html, body { overflow-x: clip; } .skip-link:not(:focus), .skip-to-content:not(:focus) { left: 0 !important; clip-path: inset(50%) !important; }
      .demo-hide, #update-banner, #follow-btn, .follow-btn, #whats-changed, .whats-changed, .whats-changed-card, a[href="watchlist.html"], a[href="settings.html"], a[href*="login.html"], a[href="terms.html"], .pf-contact, .nav-stale-flag, #whats-changed-card, .gov-category-tag, .gov-agency-badge, [data-col="governance_score"], [data-i18n="gov_score"], td.gov-score, td.gov-low, td.gov-medium, td.gov-high { display: none !important; }
      #demo-gate { position: fixed; inset: 0; z-index: 99999; background: #f5f5f0; display: flex; align-items: center; justify-content: center; font-family: Montserrat, 'Noto Kufi Arabic', sans-serif; }
      #demo-gate form { background: #fff; border: 1px solid #e3e3da; border-radius: 14px; padding: 34px 30px; width: min(360px, 86vw); text-align: center; box-shadow: 0 8px 30px rgba(38,70,57,.08); }
      #demo-gate h1 { font-size: 22px; color: #264a3b; margin: 12px 0 6px; } #demo-gate p { font-size: 14px; color: #5b6660; margin: 0 0 18px; line-height: 1.5; }
      #demo-gate input { width: 100%; box-sizing: border-box; font-size: 17px; padding: 12px; border: 1px solid #cfd4cc; border-radius: 9px; text-align: center; }
      #demo-gate button { width: 100%; margin-top: 12px; font-size: 16px; font-weight: 600; padding: 12px; border: 0; border-radius: 9px; background: #264a3b; color: #fff; } #demo-gate small { display: block; min-height: 18px; margin-top: 10px; color: #a33; }`;
    document.documentElement.appendChild(style);
    let open = false; try { open = localStorage.getItem('usool_open') === '1'; } catch (e) {}
    const word = new URLSearchParams(location.search).get('w'); if (word && WORDS.includes(word.toLowerCase())) open = true;
    /* the way to the articles on every page, and the menu button of pages with a menu row */
    function articles() {
        let ar = false; try { ar = (new URLSearchParams(location.search).get('lang') || localStorage.getItem('usool_lang') || localStorage.getItem('language')) === 'ar'; } catch (e) {}
        const link = kind => { const a = document.createElement('a'); a.href = HERE + 'articles/index.html'; a.className = kind; a.textContent = ar ? 'المقالات' : 'Articles'; return a; };
        document.querySelectorAll('.sidebar-header .nav-section').forEach(s => { const a = link('nav-item'); a.style.cssText = 'font-weight: 600; color: var(--accent);'; s.appendChild(a); });
        const row = document.getElementById('nav-primary'), button = document.getElementById('nav-hamburger'); if (!row) return;
        if (!row.querySelector('a[href*="articles"], a[data-i18n="nav_articles"]')) row.insertBefore(link('nav-link'), row.querySelector('a[href*="tools/"]'));
        if (!button) return;
        const open = on => { row.classList.toggle('open', on); button.classList.toggle('open', on); button.setAttribute('aria-expanded', String(on)); };
        button.addEventListener('click', e => { e.stopPropagation(); open(!row.classList.contains('open')); });
        document.addEventListener('click', e => { if (!row.contains(e.target)) open(false); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
    }
    document.addEventListener('DOMContentLoaded', () => {
        document.body.style.visibility = 'visible'; articles();
        if (open) { try { localStorage.setItem('usool_open', '1'); } catch (e) {} return; }
        const gate = document.createElement('div'); gate.id = 'demo-gate';
        gate.innerHTML = `<form><img src="${HERE}assets/logo-icon.svg" alt="" width="44"><h1>Usool Research</h1><p>Saudi companies and funds. Prices to 28 May 2026.<br>أدخل كلمة الدخول</p><input id="demo-word" autocomplete="off" autocapitalize="off" placeholder="Access word" aria-label="Access word"><button>Enter</button><small></small></form>`;
        document.body.appendChild(gate);
        gate.querySelector('form').addEventListener('submit', e => {
            e.preventDefault();
            if (WORDS.includes(gate.querySelector('input').value.trim().toLowerCase().replace(/[\s-]+/g, ''))) { try { localStorage.setItem('usool_open', '1'); } catch (x) {} gate.remove(); }
            else gate.querySelector('small').textContent = 'Please try the word again.';
        });
    });
})();
