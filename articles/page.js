/* Usool Research, the articles: language, menu words and header. The words of each article are in its own i18n files. */
(function () {
    const W = {
        en: { nav_companies: 'Companies', nav_funds: 'Funds', nav_articles: 'Articles', nav_tools: 'Tools', back_link: '← All Articles', footer_disclaimer: 'For informational purposes only. Not investment advice.',
              st_roic: 'ROIC', st_roic25: 'ROIC 2025', st_roic25n: 'ROIC 2025 (Normalized)', st_roicn: 'ROIC (Normalized)', st_wacc: 'WACC (Est.)', st_pe: 'P/E Ratio', st_pen: 'P/E Ratio (Normalized)', st_ev: 'EV/EBITDA', st_evn: 'EV/EBITDA (Normalized)', st_dy: 'Dividend Yield', st_neg: 'Negative', st_na: 'N/A' },
        ar: { nav_companies: 'الشركات', nav_funds: 'الصناديق', nav_articles: 'المقالات', nav_tools: 'الأدوات', back_link: '→ جميع المقالات', footer_disclaimer: 'للأغراض المعلوماتية فقط. ليست نصيحة استثمارية.',
              st_roic: 'العائد على رأس المال المستثمر', st_roic25: 'العائد على رأس المال المستثمر 2025', st_roic25n: 'العائد على رأس المال المستثمر 2025 (بعد استبعاد البنود غير المتكررة)', st_roicn: 'العائد على رأس المال المستثمر (بعد استبعاد البنود غير المتكررة)', st_wacc: 'تكلفة رأس المال (تقديرية)', st_pe: 'مكرر الربحية', st_pen: 'مكرر الربحية (بعد استبعاد البنود غير المتكررة)', st_ev: 'قيمة المنشأة / EBITDA', st_evn: 'قيمة المنشأة / EBITDA (بعد استبعاد البنود غير المتكررة)', st_dy: 'عائد التوزيعات', st_neg: 'سالب', st_na: 'لا ينطبق' }
    };
    const root = document.documentElement, english = root.getAttribute('data-only') === 'en';
    const kept = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const keep = l => { try { localStorage.setItem('usool_lang', l); localStorage.setItem('language', l); } catch (e) {} };
    const asked = new URLSearchParams(location.search).get('lang');
    let lang = asked === 'ar' || asked === 'en' ? asked : (kept('usool_lang') || kept('language') || 'en');
    if (asked === 'ar' || asked === 'en') keep(asked);
    const words = typeof content === 'undefined' ? { en: {}, ar: {} } : content;

    function apply(l) {
        root.setAttribute('lang', l); root.setAttribute('data-lang', l); root.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
        const word = k => words[l][k] !== undefined ? words[l][k] : W[l][k];
        document.querySelectorAll('[data-i18n]').forEach(el => { const w = word(el.getAttribute('data-i18n')); if (w !== undefined) { if (w.includes('<')) el.innerHTML = w; else el.textContent = w; } });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { const w = word(el.getAttribute('data-i18n-placeholder')); if (w) el.placeholder = w; });
        if (words[l].page_title) document.title = words[l].page_title;
        const b = document.getElementById('lang-toggle'); if (b) b.textContent = l === 'en' ? 'عربي' : 'English';
        document.dispatchEvent(new CustomEvent('language', { detail: l }));
    }
    window.pageWord = k => words[lang][k];
    window.toggleLanguage = function () {
        lang = lang === 'en' ? 'ar' : 'en'; keep(lang);
        const u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState({}, '', u.toString()); }
        apply(lang);
    };
    if (english) { const n = document.getElementById('english-only'); if (n && lang === 'ar') n.hidden = false; }
    else apply(lang);
    window.addEventListener('scroll', () => document.getElementById('landing-nav').classList.toggle('scrolled', window.scrollY > 50));
})();
