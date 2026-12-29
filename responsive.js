/**
 * Responsive Menu Toggle
 * Handles mobile sidebar visibility
 */
(function() {
    'use strict';

    // Wait for DOM to be ready
    document.addEventListener('DOMContentLoaded', function() {
        // Tune mobile keyboards for the sidebar search inputs (runs on every app page).
        document.querySelectorAll('.sidebar-search').forEach(function (inp) {
            if (!inp.getAttribute('inputmode')) inp.setAttribute('inputmode', 'search');
            inp.setAttribute('enterkeyhint', 'search');
            inp.setAttribute('autocapitalize', 'off');
            inp.setAttribute('autocorrect', 'off');
            inp.setAttribute('spellcheck', 'false');
        });

        const menuToggle = document.querySelector('.menu-toggle');
        const overlay = document.querySelector('.sidebar-overlay');
        const sidebar = document.querySelector('.sidebar');

        if (!menuToggle || !overlay) return;

        // Wire ARIA: the toggle controls the sidebar and reports its expanded state
        if (sidebar && !sidebar.id) sidebar.id = 'app-sidebar';
        if (sidebar) menuToggle.setAttribute('aria-controls', sidebar.id);
        menuToggle.setAttribute('aria-expanded', 'false');

        function setOpen(open) {
            document.body.classList.toggle('sidebar-open', open);
            menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        }

        // Toggle sidebar
        menuToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            setOpen(!document.body.classList.contains('sidebar-open'));
        });

        // Close when clicking overlay
        overlay.addEventListener('click', function() {
            setOpen(false);
        });

        // Close when clicking a nav item (company selected)
        if (sidebar) {
            sidebar.addEventListener('click', function(e) {
                const navItem = e.target.closest('.nav-item');
                if (navItem && window.innerWidth <= 768) {
                    // Small delay to let navigation happen first
                    setTimeout(function() {
                        setOpen(false);
                    }, 100);
                }
            });
        }

        // Close on escape key (and return focus to the toggle)
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
                setOpen(false);
                menuToggle.focus();
            }
        });

        // Close sidebar if window resizes above mobile breakpoint
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768 && document.body.classList.contains('sidebar-open')) {
                setOpen(false);
            }
        });
    });
})();
