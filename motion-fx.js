/**
 * Motion.dev (motiondivision/motion v15.0.4) Interactive Gesture & Animation Layer
 * - Rebuilt touch/tap spring feedback (no stuck-scale on pointer leave/cancel)
 * - Horizontal carousel drag-to-scroll with 6px deadzone & momentum glide
 * - Live Lightbox swipe/drag tracking + spring snap-back
 * - Mobile modal header pull-down gesture to dismiss
 * - GPU-composited scroll progress ribbon & staggered card/section reveals
 * - Full prefers-reduced-motion compliance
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

  // 1. Topbar Scroll Progress Ribbon (Motion.scroll)
  function initScrollProgressRibbon() {
    const topbar = document.querySelector('.topbar');
    if (!topbar || isReducedMotion()) return;
    let bar = document.getElementById('scrollProgressBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'scrollProgressBar';
      bar.className = 'scroll-progress-bar';
      bar.setAttribute('aria-hidden', 'true');
      topbar.appendChild(bar);
    }
    if (typeof M.scroll === 'function') {
      try {
        M.scroll(M.animate(bar, { scaleX: [0, 1] }, { ease: 'linear' }));
      } catch {}
    }
  }

  // 2. Modal & Overlay Entrance Springs + Mobile Pull-Down Drag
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
        { opacity: [0, 1], scale: [0.955, 1], y: [16, 0] },
        { type: 'spring', stiffness: 420, damping: 30, mass: 0.76 },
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

  function bindModalPullDismiss() {
    const sheets = [
      { backdropSel: '#detailModalBackdrop', panelSel: '.detail-modal', handleSel: '.detail-hero', closeBtnSel: '#closeDetailModalBtn' },
      { backdropSel: '#randomGameModalBackdrop', panelSel: '.random-game-modal', handleSel: '.modal-header', closeBtnSel: '#closeRandomGameModalBtn' },
    ];
    sheets.forEach(({ backdropSel, panelSel, handleSel, closeBtnSel }) => {
      const backdrop = document.querySelector(backdropSel);
      if (!backdrop) return;
      const panel = backdrop.querySelector(panelSel);
      const handle = backdrop.querySelector(handleSel);
      if (!panel || !handle) return;

      let drag = null;
      handle.addEventListener(
        'touchstart',
        (e) => {
          if (isReducedMotion() || backdrop.hidden) return;
          if (e.target && e.target.closest('button, a, input, select')) return;
          if (panel.scrollTop > 2) return;
          const t = e.touches && e.touches[0];
          if (!t) return;
          drag = { startY: t.clientY, startX: t.clientX, dy: 0, locked: false };
          stopActive(panel);
        },
        { passive: true }
      );

      handle.addEventListener(
        'touchmove',
        (e) => {
          if (!drag) return;
          const t = e.touches && e.touches[0];
          if (!t) return;
          const dy = t.clientY - drag.startY;
          const dx = t.clientX - drag.startX;
          if (!drag.locked) {
            if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
              drag = null;
              return;
            }
            if (dy > 8) drag.locked = true;
            else return;
          }
          if (dy <= 0) {
            drag.dy = 0;
            panel.style.transform = '';
            return;
          }
          drag.dy = Math.min(180, dy * 0.82);
          panel.style.transform = `translate3d(0, ${drag.dy.toFixed(1)}px, 0)`;
          panel.style.opacity = String(Math.max(0.55, 1 - drag.dy / 360));
        },
        { passive: true }
      );

      const finishPull = () => {
        if (!drag) return;
        const dy = drag.dy;
        drag = null;
        if (dy > 90) {
          const closeBtn = backdrop.querySelector(closeBtnSel);
          panel.style.transform = '';
          panel.style.opacity = '';
          if (closeBtn) closeBtn.click();
          return;
        }
        if (dy > 0) {
          runAnim(
            panel,
            { y: 0, opacity: 1 },
            { type: 'spring', stiffness: 460, damping: 28, mass: 0.7 },
            ['transform', 'opacity']
          );
        }
      };

      handle.addEventListener('touchend', finishPull, { passive: true });
      handle.addEventListener('touchcancel', finishPull, { passive: true });
    });
  }

  // 3. Dropdown & Context Menu Pop Springs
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

  // 4. Horizontal Carousel Drag-to-Scroll with 6px Threshold & Inertia Glide
  function bindCarouselDragScroll() {
    const tracksSelector = '.carousel-genre-track, .games-grid.carousel-view';
    let dragState = null;
    let suppressClickUntil = 0;

    document.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || (e.button !== undefined && e.button !== 0)) return;
      if (e.target && e.target.closest('button, a, input, select, textarea')) return;
      const track = e.target && e.target.closest ? e.target.closest(tracksSelector) : null;
      if (!track || track.scrollWidth <= track.clientWidth + 4) return;
      if (dragState && dragState.momentumRaf) cancelAnimationFrame(dragState.momentumRaf);
      dragState = {
        track,
        pointerId: e.pointerId,
        startX: e.clientX,
        startScrollLeft: track.scrollLeft,
        lastX: e.clientX,
        lastTs: performance.now(),
        velocity: 0,
        active: false,
        momentumRaf: 0,
      };
    });

    document.addEventListener('pointermove', (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const dx = e.clientX - dragState.startX;
      if (!dragState.active) {
        if (Math.abs(dx) < 6) return;
        dragState.active = true;
        dragState.track.classList.add('is-dragging');
        try {
          dragState.track.setPointerCapture(e.pointerId);
        } catch {}
      }
      const now = performance.now();
      const dt = Math.max(8, now - dragState.lastTs);
      const stepDx = e.clientX - dragState.lastX;
      dragState.velocity = (stepDx / dt) * 16;
      dragState.lastX = e.clientX;
      dragState.lastTs = now;
      dragState.track.scrollLeft = dragState.startScrollLeft - dx;
    });

    const stopCarouselDrag = (e) => {
      if (!dragState || (e.pointerId !== undefined && e.pointerId !== dragState.pointerId)) return;
      const st = dragState;
      dragState = null;
      if (!st.active) return;

      suppressClickUntil = performance.now() + 180;
      try {
        st.track.releasePointerCapture(st.pointerId);
      } catch {}

      let vel = Math.max(-36, Math.min(36, st.velocity));
      if (isReducedMotion() || Math.abs(vel) < 0.7) {
        st.track.classList.remove('is-dragging');
        return;
      }

      const glide = () => {
        if (!document.body.contains(st.track) || Math.abs(vel) < 0.45) {
          st.track.classList.remove('is-dragging');
          return;
        }
        st.track.scrollLeft -= vel;
        vel *= 0.91;
        requestAnimationFrame(glide);
      };
      requestAnimationFrame(glide);
    };

    document.addEventListener('pointerup', stopCarouselDrag);
    document.addEventListener('pointercancel', stopCarouselDrag);

    // Prevent card click from firing when the user actually dragged horizontally
    document.addEventListener(
      'click',
      (e) => {
        if (performance.now() < suppressClickUntil) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );
  }

  // 5. Lightbox Live Swipe / Mouse-Drag Visual Feedback
  function bindLightboxSwipeFeedback() {
    const backdrop = document.getElementById('lightboxBackdrop');
    if (!backdrop) return;
    const getMediaEl = () => {
      const img = document.getElementById('lightboxImg');
      if (img && !img.hidden) return img;
      const vid = document.getElementById('lightboxVideo');
      if (vid && !vid.hidden) return vid;
      return null;
    };
    const isSingleMulti = () => {
      const allGrid = document.getElementById('lightboxAllGrid');
      const prevBtn = document.getElementById('lightboxPrevBtn');
      return (!allGrid || allGrid.hidden) && prevBtn && !prevBtn.hidden;
    };

    let swipe = null;

    // Touch live tracking (navigation still handled cleanly by app.js >= 45px)
    backdrop.addEventListener(
      'touchstart',
      (e) => {
        if (isReducedMotion() || backdrop.hidden || !isSingleMulti()) return;
        const t = e.touches && e.touches[0];
        const media = getMediaEl();
        if (!t || !media) return;
        stopActive(media);
        swipe = { x: t.clientX, y: t.clientY, dx: 0, locked: false, media };
      },
      { passive: true }
    );

    backdrop.addEventListener(
      'touchmove',
      (e) => {
        if (!swipe) return;
        const t = e.touches && e.touches[0];
        if (!t) return;
        const dx = t.clientX - swipe.x;
        const dy = t.clientY - swipe.y;
        if (!swipe.locked) {
          if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
            swipe = null;
            return;
          }
          if (Math.abs(dx) > 8) swipe.locked = true;
          else return;
        }
        swipe.dx = dx;
        swipe.media.style.transform = `translate3d(${(dx * 0.68).toFixed(1)}px, 0, 0)`;
        swipe.media.style.opacity = String(Math.max(0.5, 1 - Math.abs(dx) / 480));
      },
      { passive: true }
    );

    const endTouchSwipe = () => {
      if (!swipe) return;
      const { media, dx } = swipe;
      swipe = null;
      if (Math.abs(dx) >= 45) {
        const dir = dx < 0 ? 1 : -1;
        runAnim(
          media,
          { x: [dir * 38, 0], opacity: [0.45, 1] },
          { type: 'spring', stiffness: 430, damping: 28, mass: 0.7 },
          ['transform', 'opacity']
        );
      } else if (dx !== 0) {
        runAnim(
          media,
          { x: 0, opacity: 1 },
          { type: 'spring', stiffness: 480, damping: 28, mass: 0.65 },
          ['transform', 'opacity']
        );
      }
    };
    backdrop.addEventListener('touchend', endTouchSwipe, { passive: true });
    backdrop.addEventListener('touchcancel', endTouchSwipe, { passive: true });

    // Desktop mouse drag on Lightbox image/video to flip slides
    let mouseDrag = null;
    backdrop.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.button !== 0 || backdrop.hidden || !isSingleMulti()) return;
      if (e.target && e.target.closest('button, a, .lightbox-meta-bar')) return;
      const media = getMediaEl();
      if (!media || (e.target !== media && e.target !== backdrop)) return;
      stopActive(media);
      mouseDrag = { id: e.pointerId, startX: e.clientX, dx: 0, active: false, media };
    });

    backdrop.addEventListener('pointermove', (e) => {
      if (!mouseDrag || e.pointerId !== mouseDrag.id) return;
      const dx = e.clientX - mouseDrag.startX;
      if (!mouseDrag.active) {
        if (Math.abs(dx) < 8) return;
        mouseDrag.active = true;
        try {
          backdrop.setPointerCapture(e.pointerId);
        } catch {}
      }
      mouseDrag.dx = dx;
      mouseDrag.media.style.transform = `translate3d(${(dx * 0.65).toFixed(1)}px, 0, 0)`;
      mouseDrag.media.style.opacity = String(Math.max(0.55, 1 - Math.abs(dx) / 500));
    });

    const endMouseDrag = (e) => {
      if (!mouseDrag || (e.pointerId !== undefined && e.pointerId !== mouseDrag.id)) return;
      const md = mouseDrag;
      mouseDrag = null;
      if (!md.active) return;
      try {
        backdrop.releasePointerCapture(md.id);
      } catch {}
      if (Math.abs(md.dx) >= 56) {
        const dir = md.dx < 0 ? 1 : -1;
        const targetBtn = document.getElementById(dir > 0 ? 'lightboxNextBtn' : 'lightboxPrevBtn');
        md.media.style.transform = '';
        md.media.style.opacity = '';
        if (targetBtn) targetBtn.click();
        const nextMedia = getMediaEl();
        if (nextMedia) {
          runAnim(
            nextMedia,
            { x: [dir * 42, 0], opacity: [0.45, 1] },
            { type: 'spring', stiffness: 430, damping: 28, mass: 0.7 },
            ['transform', 'opacity']
          );
        }
      } else {
        runAnim(
          md.media,
          { x: 0, opacity: 1 },
          { type: 'spring', stiffness: 480, damping: 28, mass: 0.65 },
          ['transform', 'opacity']
        );
      }
    };
    backdrop.addEventListener('pointerup', endMouseDrag);
    backdrop.addEventListener('pointercancel', endMouseDrag);
  }

  // 6. Game & Gallery Card Stagger + Carousel Section inView Reveal (capped for 0 lag)
  let cardRenderRaf = 0;

  function animateRenderedCards(container) {
    if (!container || isReducedMotion()) return;
    if (cardRenderRaf) cancelAnimationFrame(cardRenderRaf);
    cardRenderRaf = requestAnimationFrame(() => {
      cardRenderRaf = 0;
      const cards = Array.from(container.querySelectorAll('.game-card, .photo-card')).slice(0, 16);
      if (cards.length > 0) {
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
          } catch {}
        } else {
          cards.forEach((card, i) => {
            runAnim(
              card,
              { opacity: [0, 1], y: [14, 0] },
              { delay: i * 0.022, duration: 0.26, ease: 'easeOut' },
              ['transform', 'opacity']
            );
          });
        }
      }

      // Observe grouped genre sections beyond initial fold using Motion.inView
      if (typeof M.inView === 'function') {
        const sections = Array.from(container.querySelectorAll('.carousel-genre-section')).slice(1, 10);
        sections.forEach((sec) => {
          M.inView(
            sec,
            () => {
              runAnim(
                sec,
                { opacity: [0, 1], y: [16, 0] },
                { type: 'spring', stiffness: 360, damping: 30, mass: 0.75 },
                ['transform', 'opacity']
              );
            },
            { amount: 0.08 }
          );
        });
      }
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

  // 7. CS2 Random Case Winner Celebration Pop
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

  // 8. Toast Notifications Spring Slide-In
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

  // 9. Rebuilt Tactile Press Physics (buttons, tabs, chips + clean card tap, zero stuck scale)
  const controlPressSelector =
    '.btn:not(:disabled), .pill-tab, .main-nav-tab, .view-btn, .pagination-btn:not(:disabled), .random-scope-btn:not(:disabled), .topbar-fav-btn, .tag-chip';

  function bindInteractivePress() {
    let activePress = null;

    const releasePress = () => {
      if (!activePress) return;
      const { el, scale } = activePress;
      activePress = null;
      if (scale === 1) return;
      runAnim(
        el,
        { scale: 1 },
        { type: 'spring', stiffness: 540, damping: 25, mass: 0.55 },
        ['transform']
      );
    };

    document.addEventListener(
      'pointerdown',
      (e) => {
        if (isReducedMotion() || (e.button !== undefined && e.button !== 0)) return;
        const btn = e.target && e.target.closest ? e.target.closest(controlPressSelector) : null;
        if (btn) {
          releasePress();
          const targetScale = 0.96;
          activePress = { el: btn, scale: targetScale, startX: e.clientX, startY: e.clientY };
          stopActive(btn);
          try {
            const ctrl = M.animate(btn, { scale: targetScale }, { duration: 0.08, ease: 'easeOut' });
            activeControls.set(btn, ctrl);
          } catch {}
          btn.addEventListener('pointerleave', releasePress, { once: true, passive: true });
          return;
        }

        // Subtle tactile press for cards only if not pressing inner action buttons
        if (e.target && e.target.closest('button, a')) return;
        const card = e.target && e.target.closest ? e.target.closest('.game-card, .photo-card') : null;
        if (card) {
          releasePress();
          const targetScale = 0.985;
          activePress = { el: card, scale: targetScale, startX: e.clientX, startY: e.clientY, isCard: true };
          stopActive(card);
          try {
            const ctrl = M.animate(card, { scale: targetScale }, { duration: 0.09, ease: 'easeOut' });
            activeControls.set(card, ctrl);
          } catch {}
          card.addEventListener('pointerleave', releasePress, { once: true, passive: true });
        }
      },
      { passive: true }
    );

    document.addEventListener(
      'pointermove',
      (e) => {
        if (!activePress || !activePress.isCard) return;
        if (Math.hypot(e.clientX - activePress.startX, e.clientY - activePress.startY) > 8) {
          releasePress();
        }
      },
      { passive: true }
    );

    document.addEventListener('pointerup', releasePress, { passive: true });
    document.addEventListener('pointercancel', releasePress, { passive: true });
    window.addEventListener('blur', releasePress, { passive: true });
  }

  function initMotionFx() {
    initScrollProgressRibbon();
    observeModalBackdrops();
    bindModalPullDismiss();
    observeMenus();
    bindCarouselDragScroll();
    bindLightboxSwipeFeedback();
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
