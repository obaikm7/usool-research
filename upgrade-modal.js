/**
 * upgrade-modal.js — Pro upgrade modal for Usool Research
 * Shows when free users try to access Pro features.
 * Depends on auth.js (startCheckout function) and i18n.js (getLabel).
 */

function showUpgradeModal() {
    // Don't show multiple modals
    if (document.getElementById('upgrade-modal-overlay')) return;

    // Detect language for direction
    const lang = (typeof getCurrentLanguage === 'function') ? getCurrentLanguage() : 'en';
    const isRTL = lang === 'ar';
    const dir = isRTL ? 'rtl' : 'ltr';
    const fontFamily = isRTL
        ? "var(--font-arabic, 'Noto Kufi Arabic', sans-serif)"
        : "'Inter', sans-serif";

    const overlay = document.createElement('div');
    overlay.id = 'upgrade-modal-overlay';
    overlay.style.cssText = `
        position: fixed; top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(4px);
        display: flex; align-items: center; justify-content: center;
        z-index: 10000; animation: fadeIn 0.2s ease;
    `;

    const modal = document.createElement('div');
    modal.style.cssText = `
        background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-color, #E6E5E3);
        border-radius: 16px; padding: 40px; max-width: 420px; width: 90%;
        text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        animation: slideUp 0.3s ease; direction: ${dir}; font-family: ${fontFamily};
    `;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'upgrade-modal-title');

    // Use i18n labels with fallback
    const label = (typeof getLabel === 'function') ? getLabel : (k) => k;

    modal.innerHTML = `
        <img src="assets/logo-icon.svg" alt="Usool Research" style="height: 48px; margin-bottom: 16px;">
        <h2 id="upgrade-modal-title" style="color: var(--text-primary, #fff); font-size: 22px; margin: 0 0 8px;">
            ${label('upgrade_title')}
        </h2>
        <p style="color: var(--text-secondary, #888); font-size: 14px; margin: 0 0 24px; line-height: 1.6;">
            ${label('upgrade_desc')}
        </p>
        
        <div style="background: var(--border-subtle, #F5F4F0); border-radius: 12px; padding: 16px; margin-bottom: 24px;">
            <div style="color: var(--text-primary, #F9FAFB); font-size: 28px; font-weight: 700;">
                ${label('upgrade_price')} <span style="font-size: 14px; font-weight: 400; color: var(--text-secondary, #9CA3AF);">${label('upgrade_currency')}</span>
            </div>
            <div style="color: var(--text-secondary, #888); font-size: 13px; margin-top: 4px;">
                ${label('upgrade_trial')}
            </div>
        </div>
        
        <button id="upgrade-btn-start" style="
            width: 100%; padding: 14px; border: none; border-radius: 10px;
            background: var(--accent, #006C35); color: #fff; font-size: 15px;
            font-weight: 600; cursor: pointer; margin-bottom: 12px;
            transition: opacity 0.2s; font-family: inherit;
        " onmouseover="this.style.opacity='0.85'" onmouseout="this.style.opacity='1'">
            ${label('upgrade_start')}
        </button>
        
        <button id="upgrade-btn-later" style="
            width: 100%; padding: 10px; border: none; border-radius: 8px;
            background: transparent; color: var(--text-secondary, #888);
            font-size: 13px; cursor: pointer; font-family: inherit;
        ">
            ${label('upgrade_later')}
        </button>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Add animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    `;
    document.head.appendChild(style);

    // ---- Accessibility: focus management, focus trap, and Escape close ----
    const previouslyFocused = document.activeElement;
    const startBtn = document.getElementById('upgrade-btn-start');
    const laterBtn = document.getElementById('upgrade-btn-later');

    function closeModal() {
        document.removeEventListener('keydown', onKeydown, true);
        overlay.remove();
        if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
            previouslyFocused.focus();
        }
    }

    function onKeydown(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            closeModal();
            return;
        }
        if (e.key === 'Tab') {
            // Trap focus between the dialog's interactive elements
            const focusables = [startBtn, laterBtn].filter(Boolean);
            if (!focusables.length) return;
            const first = focusables[0], last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault(); last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault(); first.focus();
            }
        }
    }
    document.addEventListener('keydown', onKeydown, true);

    // Event listeners
    if (startBtn) startBtn.addEventListener('click', () => { startCheckout(); });
    if (laterBtn) laterBtn.addEventListener('click', closeModal);

    // Close on overlay (backdrop) click
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });

    // Move keyboard focus into the dialog
    if (startBtn) startBtn.focus();
}

function hideUpgradeModal() {
    const overlay = document.getElementById('upgrade-modal-overlay');
    if (overlay) overlay.remove();
}

/**
 * showUpgradeWall(container) — Renders an inline "Upgrade to Pro" page
 * directly into the given container element, replacing its content.
 * Used instead of popups or redirects for pro-gated content.
 */
function showUpgradeWall(container) {
    if (!container) return;

    const lang = (typeof getCurrentLanguage === 'function') ? getCurrentLanguage() : 'en';
    const isRTL = lang === 'ar';
    const dir = isRTL ? 'rtl' : 'ltr';
    const fontFamily = isRTL
        ? "var(--font-arabic, 'Noto Kufi Arabic', sans-serif)"
        : "'Inter', 'Montserrat', sans-serif";

    container.innerHTML = `
        <div style="
            display: flex; align-items: center; justify-content: center;
            min-height: 60vh; padding: 40px 20px;
            direction: ${dir}; font-family: ${fontFamily};
        ">
            <div style="
                text-align: center; max-width: 460px; width: 100%;
            ">
                <img src="assets/logo-icon.svg" alt="Usool Research" style="height: 56px; margin-bottom: 20px; opacity: 0.9;">
                <h2 style="color: var(--text-primary); font-size: 24px; font-weight: 700; margin: 0 0 10px;">
                    ${getLabel('upgrade_title')}
                </h2>
                <p style="color: var(--text-secondary); font-size: 14px; margin: 0 0 28px; line-height: 1.7;">
                    ${getLabel('upgrade_desc')}
                </p>

                <div style="
                    background: var(--bg-secondary); border: 1px solid var(--border-color);
                    border-radius: 12px; padding: 20px; margin-bottom: 28px;
                ">
                    <div style="color: var(--text-primary); font-size: 32px; font-weight: 700;">
                        ${getLabel('upgrade_price')} <span style="font-size: 14px; font-weight: 400; color: var(--text-secondary);">${getLabel('upgrade_currency')}</span>
                    </div>
                    <div style="color: var(--text-secondary); font-size: 13px; margin-top: 6px;">
                        ${getLabel('upgrade_trial')}
                    </div>
                </div>

                <button onclick="startCheckout()" style="
                    width: 100%; max-width: 320px; padding: 14px 24px; border: none; border-radius: 10px;
                    background: var(--accent); color: #fff; font-size: 15px;
                    font-weight: 600; cursor: pointer; font-family: inherit;
                    transition: opacity 0.2s;
                " onmouseover="this.style.opacity='0.85'" onmouseout="this.style.opacity='1'">
                    ${getLabel('upgrade_start')}
                </button>
            </div>
        </div>
    `;
}

/**
 * initUpgradeBanner() — Injects a persistent bottom upgrade banner for free users.
 * Automatically excluded on settings, screener, checkout, login, signup pages.
 * Called from requireAuth() after session is confirmed.
 */
async function initUpgradeBanner() {
    // Exclude specific pages
    const path = window.location.pathname.toLowerCase();
    const excluded = ['settings', 'screener', 'fund-screener', 'industry', 'funds-category', 'checkout', 'login', 'signup', 'reset-password', 'confirm', 'terms', 'landing'];
    if (excluded.some(p => path.includes(p))) return;

    // Don't show duplicate
    if (document.getElementById('upgrade-banner')) return;

    // Wait for profile to be available
    const profile = await getUserProfile();
    if (!profile || isProUser(profile)) return;

    const lang = (typeof getCurrentLanguage === 'function') ? getCurrentLanguage() : 'en';
    const isRTL = lang === 'ar';

    const banner = document.createElement('div');
    banner.id = 'upgrade-banner';
    banner.style.cssText = `
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        z-index: 9000;
        background: linear-gradient(135deg, rgba(39, 74, 58, 0.97), rgba(30, 56, 44, 0.99));
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border-top: 1px solid rgba(255, 255, 255, 0.15);
        padding: 12px 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        font-family: ${isRTL ? "var(--font-arabic, 'Noto Kufi Arabic', sans-serif)" : "'Montserrat', 'Inter', sans-serif"};
        direction: ${isRTL ? 'rtl' : 'ltr'};
        animation: bannerSlideUp 0.4s ease;
        box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
    `;

    const msgText = isRTL
        ? 'تطوير السوق المالي يبدأ من وعي المستثمر. انضم للرؤية — ٢٥ ريال شهرياً فقط'
        : 'A smarter capital market starts with informed investors. Join the Vision — just 25 SAR/month';
    const btnText = isRTL ? 'اشترك الآن' : 'Go Pro';

    banner.innerHTML = `
        <span style="
            color: rgba(255, 255, 255, 0.9);
            font-size: 13px;
            font-weight: 500;
            letter-spacing: 0.2px;
        ">
            <span style="margin-${isRTL ? 'left' : 'right'}: 6px;">✦</span>
            ${msgText}
        </span>
        <button id="upgrade-banner-btn" style="
            padding: 8px 20px;
            border: none;
            border-radius: 8px;
            background: rgba(255, 255, 255, 0.95);
            color: #274A3A;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            white-space: nowrap;
            letter-spacing: 0.3px;
            text-transform: uppercase;
            transition: all 0.2s ease;
            font-family: inherit;
        ">
            ${btnText}
        </button>
        <button id="upgrade-banner-dismiss" style="
            background: none;
            border: none;
            color: rgba(255, 255, 255, 0.5);
            cursor: pointer;
            font-size: 18px;
            padding: 4px 8px;
            line-height: 1;
            transition: color 0.2s;
        " title="Dismiss">×</button>
    `;

    // Inject animation keyframes
    if (!document.getElementById('upgrade-banner-styles')) {
        const style = document.createElement('style');
        style.id = 'upgrade-banner-styles';
        style.textContent = `
            @keyframes bannerSlideUp {
                from { transform: translateY(100%); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }
            #upgrade-banner-btn:hover {
                background: #fff !important;
                transform: scale(1.03);
                box-shadow: 0 2px 8px rgba(0,0,0,0.15);
            }
            #upgrade-banner-dismiss:hover {
                color: rgba(255,255,255,0.9) !important;
            }
            @media (max-width: 600px) {
                #upgrade-banner {
                    flex-wrap: wrap;
                    gap: 8px !important;
                    padding: 10px 16px !important;
                }
                #upgrade-banner span:first-child {
                    font-size: 12px !important;
                    text-align: center;
                    width: 100%;
                }
            }
        `;
        document.head.appendChild(style);
    }

    document.body.appendChild(banner);

    // Add padding to content-scroll so banner doesn't overlap content
    const contentScroll = document.querySelector('.content-scroll');
    if (contentScroll) {
        contentScroll.style.paddingBottom = '56px';
    }

    // Events
    document.getElementById('upgrade-banner-btn').addEventListener('click', () => {
        startCheckout();
    });

    document.getElementById('upgrade-banner-dismiss').addEventListener('click', () => {
        banner.style.animation = 'none';
        banner.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
        banner.style.transform = 'translateY(100%)';
        banner.style.opacity = '0';
        setTimeout(() => {
            banner.remove();
            if (contentScroll) contentScroll.style.paddingBottom = '';
        }, 300);
    });
}

