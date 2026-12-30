/**
 * Motion.dev (motiondivision/motion v15.0.4) UI Enhancement Layer for Kho Nhà Yashiro
 * - Pure GPU-composited (transform + opacity) animations
 * - Zero build step, zero impact on app.js business/storage logic
 * - Respects prefers-reduced-motion & caps batch stagger to stay smooth on 300+ items
 */
(() => {
  'use strict';

  const M = window.Motion;
  if (!M || typeof M.animate !== 'function') return;

  const reducedMotionQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  const isReducedMotion = () => Boolean(reducedMotionQuery && reducedMotionQuery.matches);

  const activeControls = new WeakMap();

  function stopActive(el) {
    const prev = activeControls.get(el);
    if (prev && typeof prev.stop === 'function') {
      try {
        prev.stop();
      } catch {}
    }
    activeControls.delete(el);
  }

  function runAnim(el, keyframes, options, clearProps = ['transform', 'opacity']) {
    if (!el || isReducedMotion()) return null;
    stopActive(el);
    let ctrl = null;
    try {
      ctrl = M.animate(el, keyframes, options);
    } catch {
      return null;
    }
    activeControls.set(el, ctrl);
    const donePromise =
      ctrl && ctrl.finished && typeof ctrl.finished.then === 'function'
        ? ctrl.finished
        : ctrl && typeof ctrl.then === 'function'
          ? ctrl
          : null;

    if (donePromise) {
      donePromise
        .catch(() => {})
        .finally(() => {
          if (activeControls.get(el) === ctrl) {
            activeControls.delete(el);
            for (const prop of clearProps) {
              el.style[prop] = '';
            }
          }
        });
    }
    return ctrl;
  }

  // 1. Modal & Overlay Entrance Springs (observes hidden attribute flips)
  const modalSelectors = [
    '#detailModalBackdrop',
    '#gameModalBackdrop',
    '#randomGameModalBackdrop',
    '#lightboxBackdrop',
    '#photoModalBackdrop',
    '#coverEditorModalBackdrop',
    '#bgSettingsModalBackdrop',
    '#linkAuditModalBackdrop',
    '#titleListModalBackdrop',
    '#adminPasswordModalBackdrop',
  ];

  function animateModalOpen(backdrop) {
    if (!backdrop || backdrop.hidden || isReducedMotion()) return;
    runAnim(backdrop, { opacity: [0, 1] }, { duration: 0.18, ease: 'easeOut' }, ['opacity']);
    const panel = backdrop.querySelector('.modal, .detail-modal, .lightbox-content, .admin-auth-card');
    if (panel) {
      runAnim(
        panel,
        { opacity: [0, 1], scale: [0.95, 1], y: [14, 0] },
        { type: 'spring', stiffness: 420, damping: 30, mass: 0.78 },
        ['transform', 'opacity']
      );
    }
  }

  function observeModalBackdrops() {
    modalSelectors.forEach((sel) => {
      const el = document.querySelector(sel);
      if (!el) return;
      let wasHidden = el.hidden;
      const obs = new MutationObserver(() => {
        const nowHidden = el.hidden;
        if (wasHidden && !nowHidden) {
          animateModalOpen(el);
        }
        wasHidden = nowHidden;
      });
      obs.observe(el, { attributes: true, attributeFilter: ['hidden'] });
    });
  }

  // 2. Dropdown & Context Menu Pop Springs
  const menuSelectors = ['#navViMenu', '#carouselGroupMenu', '#gameContextMenu'];

  function observeMenus() {
    menuSelectors.forEach((sel) => {
      const menu = document.querySelector(sel);
      if (!menu) return;
      let wasHidden = menu.hidden;
      const obs = new MutationObserver(() => {
        const nowHidden = menu.hidden;
        if (wasHidden && !nowHidden) {
          runAnim(
            menu,
            { opacity: [0, 1], scale: [0.95, 1], y: [-6, 0] },
            { type: 'spring', stiffness: 480, damping: 28, mass: 0.65 },
            ['transform', 'opacity']
          );
        }
        wasHidden = nowHidden;
      });
      obs.observe(menu, { attributes: true, attributeFilter: ['hidden'] });
    });
  }

  // 3. Game & Gallery Card Staggered Entrance (capped at 16 visible cards for 0 lag)
  let cardRenderRaf = 0;

  function animateRenderedCards(container) {
    if (!container || isReducedMotion()) return;
    if (cardRenderRaf) cancelAnimationFrame(cardRenderRaf);
    cardRenderRaf = requestAnimationFrame(() => {
      cardRenderRaf = 0;
      const cards = Array.from(container.querySelectorAll('.game-card, .photo-card')).slice(0, 16);
      if (cards.length === 0) return;

      if (typeof M.stagger === 'function') {
        try {
          const ctrl = M.animate(
            cards,
            { opacity: [0, 1], y: [14, 0] },
            {
              delay: M.stagger(0.022),
              type: 'spring',
              stiffness: 370,
              damping: 29,
              mass: 0.72,
            }
          );
          const done = ctrl && (ctrl.finished || ctrl);
          if (done && typeof done.then === 'function') {
            done.catch(() => {}).finally(() => {
              cards.forEach((c) => {
                c.style.transform = '';
                c.style.opacity = '';
              });
            });
          }
          return;
        } catch {}
      }

      cards.forEach((card, i) => {
        runAnim(
          card,
          { opacity: [0, 1], y: [14, 0] },
          { delay: i * 0.022, duration: 0.28, ease: 'easeOut' },
          ['transform', 'opacity']
        );
      });
    });
  }

  function observeGamesContainer() {
    const container = document.getElementById('gamesContainer');
    if (!container) return;
    const obs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.addedNodes && m.addedNodes.length > 0) {
          animateRenderedCards(container);
          break;
        }
      }
    });
    obs.observe(container, { childList: true });
    if (container.querySelector('.game-card, .photo-card')) {
      animateRenderedCards(container);
    }
  }

  // 4. CS2 Random Case Winner Celebration Pop
  function observeCs2Reveal() {
    const card = document.getElementById('randomResultCard');
    if (!card) return;
    let wasRevealed = card.classList.contains('is-cs2-revealed');
    const obs = new MutationObserver(() => {
      const nowRevealed = card.classList.contains('is-cs2-revealed');
      if (!wasRevealed && nowRevealed && !isReducedMotion()) {
        runAnim(
          card,
          { opacity: [0.65, 1], scale: [0.94, 1.015, 1] },
          { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
          ['transform', 'opacity']
        );
        const winTile = document.querySelector('#cs2CaseTrack .cs2-case-item.is-winner');
        if (winTile) {
          runAnim(
            winTile,
            { scale: [1, 1.11, 1.04] },
            { type: 'spring', stiffness: 460, damping: 18, mass: 0.65 },
            ['transform']
          );
        }
      }
      wasRevealed = nowRevealed;
    });
    obs.observe(card, { attributes: true, attributeFilter: ['class'] });
  }

  // 5. Toast Notifications Spring Slide-In
  function observeToasts() {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const obs = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node && node.nodeType === 1 && node.classList.contains('toast')) {
            runAnim(
              node,
              { opacity: [0, 1], y: [-14, 0], scale: [0.96, 1] },
              { type: 'spring', stiffness: 440, damping: 26, mass: 0.7 },
              ['transform', 'opacity']
            );
          }
        });
      }
    });
    obs.observe(container, { childList: true });
  }

  // 6. Tactile Spring Press on Buttons & Filter Tabs
  const pressSelector =
    '.btn:not(:disabled), .pill-tab, .main-nav-tab, .view-btn, .pagination-btn:not(:disabled), .random-scope-btn:not(:disabled), .topbar-fav-btn';

  function bindInteractivePress() {
    let pressedEl = null;

    const release = () => {
      if (!pressedEl) return;
      const target = pressedEl;
      pressedEl = null;
      runAnim(
        target,
        { scale: 1 },
        { type: 'spring', stiffness: 520, damping: 24, mass: 0.55 },
        ['transform']
      );
    };

    document.addEventListener(
      'pointerdown',
      (e) => {
        if (isReducedMotion() || (e.button !== undefined && e.button !== 0)) return;
        const btn = e.target && e.target.closest ? e.target.closest(pressSelector) : null;
        if (!btn) return;
        pressedEl = btn;
        stopActive(btn);
        try {
          const ctrl = M.animate(btn, { scale: 0.965 }, { duration: 0.08, ease: 'easeOut' });
          activeControls.set(btn, ctrl);
        } catch {}
      },
      { passive: true }
    );

    document.addEventListener('pointerup', release, { passive: true });
    document.addEventListener('pointercancel', release, { passive: true });
    window.addEventListener('blur', release, { passive: true });
  }

  function initMotionFx() {
    observeModalBackdrops();
    observeMenus();
    observeGamesContainer();
    observeCs2Reveal();
    observeToasts();
    bindInteractivePress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMotionFx, { once: true });
  } else {
    initMotionFx();
  }
})();
