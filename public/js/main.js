/* ============================================================
   The Cook Book – main.js
   Rubric: JavaScript Validating Forms
   Rubric: Using Appropriate Alert, Prompt, Confirm Messages
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ─── Mobile Navigation Toggle ──────────────────────────────
    const navToggle = document.getElementById('navToggle');
    const navLinks  = document.getElementById('navLinks');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', isOpen);
        });

        // Close nav on outside click
        document.addEventListener('click', (e) => {
            if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
                navLinks.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // ─── Auto-dismiss Flash Messages ───────────────────────────
    const flashBanners = document.querySelectorAll('.flash-banner');
    flashBanners.forEach(banner => {
        setTimeout(() => {
            banner.style.transition = 'opacity 0.5s';
            banner.style.opacity    = '0';
            setTimeout(() => banner.remove(), 500);
        }, 4000);
    });

    // ─── Hero Search: Prompt fallback if empty ──────────────────
    // Rubric: prompt() usage
    const heroSearchForm = document.getElementById('heroSearchForm');
    if (heroSearchForm) {
        heroSearchForm.addEventListener('submit', (e) => {
            const input = document.getElementById('heroSearchInput');
            if (!input.value.trim()) {
                e.preventDefault();
                // Rubric: prompt()
                const term = prompt('What recipe are you looking for?');
                if (term && term.trim()) {
                    input.value = term.trim();
                    heroSearchForm.submit();
                }
            }
        });
    }

    // ─── Recipe Search Form ─────────────────────────────────────
    const recipeSearchForm = document.getElementById('recipeSearchForm');
    if (recipeSearchForm) {
        recipeSearchForm.addEventListener('submit', (e) => {
            const input = document.getElementById('recipeSearchInput');
            if (!input.value.trim()) {
                e.preventDefault();
                alert('⚠️ Please enter a search term to find recipes.');
                input.focus();
            }
        });
    }

    // ─── Active Nav Highlighting ────────────────────────────────
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href && href !== '/' && currentPath.startsWith(href)) {
            link.classList.add('active');
        } else if (href === '/' && currentPath === '/') {
            link.classList.add('active');
        }
    });

    // ─── Smooth Scroll for anchor links ────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ─── Image Lazy Loading Fallback ────────────────────────────
    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
        img.addEventListener('error', () => {
            img.src = 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600&q=80';
        });
    });

    // ─── Admin: Delete button confirmation ─────────────────────
    // Rubric: confirm() messages
    document.querySelectorAll('[data-confirm]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const msg = btn.getAttribute('data-confirm');
            if (!confirm(msg)) e.preventDefault();
        });
    });

    // ─── Form: General real-time validation helper ──────────────
    // Rubric: JavaScript Validating Forms
    document.querySelectorAll('.form-control').forEach(input => {
        input.addEventListener('blur', () => {
            if (input.hasAttribute('required') && !input.value.trim()) {
                input.classList.add('input-error');
            } else {
                input.classList.remove('input-error');
            }
        });
        input.addEventListener('input', () => {
            if (input.value.trim()) input.classList.remove('input-error');
        });
    });

    // ─── Ingredient row: prevent empty first row removal ────────
    const firstRemoveBtn = document.querySelector('#ingredientsList .ingredient-row button');
    if (firstRemoveBtn) {
        firstRemoveBtn.addEventListener('click', () => {
            const rows = document.querySelectorAll('.ingredient-row');
            if (rows.length <= 1) {
                alert('You must have at least one ingredient.');
            }
        });
    }

    // ─── Copy recipe ingredients to clipboard ───────────────────
    const copyBtn = document.getElementById('copyIngredientsBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const items = [...document.querySelectorAll('.ingredients-list li')]
                .map(li => li.textContent.trim())
                .join('\n');
            if (navigator.clipboard) {
                navigator.clipboard.writeText(items).then(() => {
                    alert('✅ Ingredients copied to clipboard!');
                });
            }
        });
    }

    console.log('✅ The Cook Book – main.js loaded');
});
