(() => {
  'use strict';

  const DB_NAME = 'GameVaultDB';
  const DB_VERSION = 4;
  const STORE_NAME = 'games';
  const GALLERY_STORE_NAME = 'galleryImages';
  const OWNED_STORE_NAME = 'ownedGames';
  const SETTINGS_STORE_NAME = 'settings';
  const FALLBACK_KEY = 'gamevault_games_fallback_v1';
  const FALLBACK_GALLERY_KEY = 'gamevault_gallery_fallback_v1';
  const FALLBACK_OWNED_KEY = 'gamevault_owned_fallback_v1';
  const FALLBACK_SETTINGS_KEY = 'gamevault_settings_fallback_v1';
  const PREFS_KEY = 'gamevault_prefs_v1';
  const APP_MODE = document.body?.dataset?.appMode === 'admin' ? 'admin' : 'viewer';
  const isAdminMode = () => APP_MODE === 'admin';
  const isModalOpen = (id) => Boolean(typeof document !== 'undefined' && document.getElementById(id) && !document.getElementById(id).hidden);

  const STATUS_LABELS = {
    wishlist: 'Muốn chơi',
    playing: 'Đang chơi',
    developing: 'Đang phát triển',
    ended: 'Đã End',
    completed: 'Hoàn thành',
    archived: 'Lưu trữ',
  };

  const TITLE_FONTS = {
    // 1. Cơ bản & Hệ thống
    default: { label: 'Mặc định', group: 'Cơ bản & Hệ thống', family: '' },
    bevietnam: { label: 'Be Vietnam Pro', group: 'Cơ bản & Hệ thống', family: '"Be Vietnam Pro", "Segoe UI", sans-serif' },
    lexend: { label: 'Lexend', group: 'Cơ bản & Hệ thống', family: '"Lexend", "Segoe UI", sans-serif' },
    poppins: { label: 'Poppins', group: 'Cơ bản & Hệ thống', family: '"Poppins", "Segoe UI", sans-serif' },
    nunito: { label: 'Nunito', group: 'Cơ bản & Hệ thống', family: '"Nunito", "Trebuchet MS", sans-serif' },
    quicksand: { label: 'Quicksand', group: 'Cơ bản & Hệ thống', family: '"Quicksand", "Trebuchet MS", sans-serif' },
    comfortaa: { label: 'Comfortaa', group: 'Cơ bản & Hệ thống', family: '"Comfortaa", "Nunito", sans-serif' },
    rounded: { label: 'Mềm mại', group: 'Cơ bản & Hệ thống', family: '"Trebuchet MS", "Comic Sans MS", sans-serif' },

    // 2. Hiện đại & Poster
    montserrat: { label: 'Montserrat', group: 'Hiện đại & Poster', family: '"Montserrat", "Segoe UI", sans-serif' },
    barlow: { label: 'Barlow Condensed', group: 'Hiện đại & Poster', family: '"Barlow Condensed", Bahnschrift, sans-serif' },
    oswald: { label: 'Oswald', group: 'Hiện đại & Poster', family: '"Oswald", "Arial Narrow", sans-serif' },
    anton: { label: 'Anton', group: 'Hiện đại & Poster', family: '"Anton", Impact, sans-serif' },
    archivo: { label: 'Archivo Black', group: 'Hiện đại & Poster', family: '"Archivo Black", "Arial Black", sans-serif' },
    impact: { label: 'Mạnh mẽ (Impact)', group: 'Hiện đại & Poster', family: 'Impact, "Arial Black", "Segoe UI Black", sans-serif' },
    condensed: { label: 'Sắc nét (Bahnschrift)', group: 'Hiện đại & Poster', family: 'Bahnschrift, "Arial Narrow", "Segoe UI", sans-serif' },

    // 3. Cổ điển & Tiểu thuyết
    serif: { label: 'Cổ điển (Georgia)', group: 'Cổ điển & Tiểu thuyết', family: 'Georgia, "Times New Roman", serif' },
    playfair: { label: 'Playfair Display', group: 'Cổ điển & Tiểu thuyết', family: '"Playfair Display", Georgia, serif' },
    merriweather: { label: 'Merriweather', group: 'Cổ điển & Tiểu thuyết', family: '"Merriweather", Georgia, serif' },
    lora: { label: 'Lora', group: 'Cổ điển & Tiểu thuyết', family: '"Lora", Georgia, serif' },
    cormorant: { label: 'Cormorant Garamond', group: 'Cổ điển & Tiểu thuyết', family: '"Cormorant Garamond", "Palatino Linotype", serif' },
    ebgaramond: { label: 'EB Garamond', group: 'Cổ điển & Tiểu thuyết', family: '"EB Garamond", Georgia, serif' },
    crimson: { label: 'Crimson Pro', group: 'Cổ điển & Tiểu thuyết', family: '"Crimson Pro", Georgia, serif' },
    spectral: { label: 'Spectral', group: 'Cổ điển & Tiểu thuyết', family: '"Spectral", Georgia, serif' },
    vollkorn: { label: 'Vollkorn', group: 'Cổ điển & Tiểu thuyết', family: '"Vollkorn", Georgia, serif' },
    alegreya: { label: 'Alegreya', group: 'Cổ điển & Tiểu thuyết', family: '"Alegreya", "Palatino Linotype", serif' },
    prata: { label: 'Prata', group: 'Cổ điển & Tiểu thuyết', family: '"Prata", Georgia, serif' },
    yeseva: { label: 'Yeseva One', group: 'Cổ điển & Tiểu thuyết', family: '"Yeseva One", "Playfair Display", serif' },
    chonburi: { label: 'Chonburi', group: 'Cổ điển & Tiểu thuyết', family: '"Chonburi", Impact, serif' },
    fantasy: { label: 'Sử thi (Palatino)', group: 'Cổ điển & Tiểu thuyết', family: '"Palatino Linotype", "Book Antiqua", Georgia, serif' },

    // 4. Giả tưởng, Sci-Fi & Pixel
    philosopher: { label: 'Philosopher', group: 'Giả tưởng, Sci-Fi & Pixel', family: '"Philosopher", "Palatino Linotype", serif' },
    chakrapetch: { label: 'Chakra Petch', group: 'Giả tưởng, Sci-Fi & Pixel', family: '"Chakra Petch", Bahnschrift, sans-serif' },
    tektur: { label: 'Tektur', group: 'Giả tưởng, Sci-Fi & Pixel', family: '"Tektur", "Chakra Petch", monospace' },
    exo2: { label: 'Exo 2', group: 'Giả tưởng, Sci-Fi & Pixel', family: '"Exo 2", "Segoe UI", sans-serif' },
    spacegrotesk: { label: 'Space Grotesk', group: 'Giả tưởng, Sci-Fi & Pixel', family: '"Space Grotesk", sans-serif' },
    jura: { label: 'Jura', group: 'Giả tưởng, Sci-Fi & Pixel', family: '"Jura", sans-serif' },
    vt323: { label: 'VT323 (Pixel Retro)', group: 'Giả tưởng, Sci-Fi & Pixel', family: '"VT323", "Courier New", monospace' },
    jetbrains: { label: 'JetBrains Mono', group: 'Giả tưởng, Sci-Fi & Pixel', family: '"JetBrains Mono", Consolas, monospace' },
    spacemono: { label: 'Space Mono', group: 'Giả tưởng, Sci-Fi & Pixel', family: '"Space Mono", Consolas, monospace' },
    mono: { label: 'Code (Cascadia)', group: 'Giả tưởng, Sci-Fi & Pixel', family: '"Cascadia Code", Consolas, "Courier New", monospace' },

    // 5. Truyện tranh & Nổi bật
    bangers: { label: 'Bangers (Comic)', group: 'Truyện tranh & Nổi bật', family: '"Bangers", Impact, cursive' },
    bungee: { label: 'Bungee (Arcade)', group: 'Truyện tranh & Nổi bật', family: '"Bungee", Impact, sans-serif' },
    alfaslab: { label: 'Alfa Slab One', group: 'Truyện tranh & Nổi bật', family: '"Alfa Slab One", Georgia, serif' },
    paytone: { label: 'Paytone One', group: 'Truyện tranh & Nổi bật', family: '"Paytone One", sans-serif' },
    coiny: { label: 'Coiny (Bong bóng)', group: 'Truyện tranh & Nổi bật', family: '"Coiny", "Comic Sans MS", cursive' },
    pattaya: { label: 'Pattaya (Retro)', group: 'Truyện tranh & Nổi bật', family: '"Pattaya", cursive' },

    // 6. Viết tay & Lãng mạn
    dancing: { label: 'Dancing Script', group: 'Viết tay & Lãng mạn', family: '"Dancing Script", "Segoe Script", cursive' },
    pacifico: { label: 'Pacifico', group: 'Viết tay & Lãng mạn', family: '"Pacifico", cursive' },
    greatvibes: { label: 'Great Vibes', group: 'Viết tay & Lãng mạn', family: '"Great Vibes", cursive' },
    charm: { label: 'Charm (Thư pháp)', group: 'Viết tay & Lãng mạn', family: '"Charm", cursive' },
    sriracha: { label: 'Sriracha (Bút lông)', group: 'Viết tay & Lãng mạn', family: '"Sriracha", cursive' },
    mali: { label: 'Mali (Dễ thương)', group: 'Viết tay & Lãng mạn', family: '"Mali", cursive' },
    itim: { label: 'Itim (Vui nhộn)', group: 'Viết tay & Lãng mạn', family: '"Itim", cursive' },
    patrick: { label: 'Patrick Hand', group: 'Viết tay & Lãng mạn', family: '"Patrick Hand", cursive' },
    amatic: { label: 'Amatic SC (Indie)', group: 'Viết tay & Lãng mạn', family: '"Amatic SC", Impact, sans-serif' },
    script: { label: 'Viết tay (Segoe Script)', group: 'Viết tay & Lãng mạn', family: '"Segoe Script", "Lucida Handwriting", cursive' },
  };

  function getTitleFontFamily(fontKey) {
    return (TITLE_FONTS[fontKey] && TITLE_FONTS[fontKey].family) || '';
  }

  const GOOGLE_FONT_QUERY_NAMES = {
    bevietnam: 'Be+Vietnam+Pro:wght@600;700',
    lexend: 'Lexend:wght@600;700',
    poppins: 'Poppins:wght@600;700',
    nunito: 'Nunito:wght@700;800',
    quicksand: 'Quicksand:wght@600;700',
    comfortaa: 'Comfortaa:wght@600;700',
    montserrat: 'Montserrat:wght@600;700;800',
    barlow: 'Barlow+Condensed:wght@600;700',
    oswald: 'Oswald:wght@600;700',
    anton: 'Anton',
    archivo: 'Archivo+Black',
    playfair: 'Playfair+Display:wght@600;700;800',
    merriweather: 'Merriweather:wght@700',
    lora: 'Lora:wght@600;700',
    cormorant: 'Cormorant+Garamond:wght@600;700',
    ebgaramond: 'EB+Garamond:wght@600;700',
    crimson: 'Crimson+Pro:wght@600;700',
    spectral: 'Spectral:wght@600;700',
    vollkorn: 'Vollkorn:wght@700',
    alegreya: 'Alegreya:wght@700',
    prata: 'Prata',
    yeseva: 'Yeseva+One',
    chonburi: 'Chonburi',
    philosopher: 'Philosopher:wght@700',
    chakrapetch: 'Chakra+Petch:wght@600;700',
    tektur: 'Tektur:wght@600;700',
    exo2: 'Exo+2:wght@600;700',
    spacegrotesk: 'Space+Grotesk:wght@600;700',
    jura: 'Jura:wght@600;700',
    vt323: 'VT323',
    jetbrains: 'JetBrains+Mono:wght@600;700',
    spacemono: 'Space+Mono:wght@700',
    bangers: 'Bangers',
    bungee: 'Bungee',
    alfaslab: 'Alfa+Slab+One',
    paytone: 'Paytone+One',
    coiny: 'Coiny',
    pattaya: 'Pattaya',
    dancing: 'Dancing+Script:wght@700',
    pacifico: 'Pacifico',
    greatvibes: 'Great+Vibes',
    charm: 'Charm:wght@700',
    sriracha: 'Sriracha',
    mali: 'Mali:wght@600;700',
    itim: 'Itim',
    patrick: 'Patrick+Hand',
    amatic: 'Amatic+SC:wght@700',
  };

  const loadedFontKeys = new Set();
  let allFontsLoaded = false;

  function loadGoogleFontsForKeys(keys) {
    if (allFontsLoaded || typeof document === 'undefined' || !document.head) return;
    const needed = [];
    for (const k of keys) {
      if (k && GOOGLE_FONT_QUERY_NAMES[k] && !loadedFontKeys.has(k)) {
        loadedFontKeys.add(k);
        needed.push(GOOGLE_FONT_QUERY_NAMES[k]);
      }
    }
    if (needed.length === 0) return;
    for (let i = 0; i < needed.length; i += 24) {
      const chunk = needed.slice(i, i + 24);
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${chunk.join('&family=')}&display=swap`;
      document.head.appendChild(link);
    }
  }

  function loadAllTitleFonts() {
    if (allFontsLoaded) return;
    loadGoogleFontsForKeys(Object.keys(GOOGLE_FONT_QUERY_NAMES));
    allFontsLoaded = true;
  }

  function scheduleUsedTitleFontsLoad(games) {
    if (allFontsLoaded || !Array.isArray(games) || games.length === 0) return;
    const keys = [];
    for (let i = 0; i < games.length; i++) {
      const fk = games[i]?.titleFont;
      if (fk && GOOGLE_FONT_QUERY_NAMES[fk] && !loadedFontKeys.has(fk)) {
        keys.push(fk);
      }
    }
    if (keys.length === 0) return;
    const run = () => loadGoogleFontsForKeys(keys);
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(run, { timeout: 900 });
    } else {
      setTimeout(run, 120);
    }
  }

  const DEFAULT_COVER_TRANSFORM = { x: 50, y: 50, zoom: 1 };

  function clampNumber(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function normalizeCoverTransform(raw) {
    if (!raw || typeof raw !== 'object') return { ...DEFAULT_COVER_TRANSFORM };
    return {
      x: Math.round(clampNumber(raw.x, 0, 100, 50) * 10) / 10,
      y: Math.round(clampNumber(raw.y, 0, 100, 50) * 10) / 10,
      zoom: Math.round(clampNumber(raw.zoom, 1, 2.5, 1) * 100) / 100,
    };
  }

  function coverTransformStyleVars(rawTransform) {
    const t = normalizeCoverTransform(rawTransform);
    return `--cover-x: ${t.x}%; --cover-y: ${t.y}%; --cover-zoom: ${t.zoom};`;
  }

  function applyCoverTransformToEl(imgEl, rawTransform) {
    if (!imgEl) return;
    const t = normalizeCoverTransform(rawTransform);
    imgEl.style.setProperty('--cover-x', `${t.x}%`);
    imgEl.style.setProperty('--cover-y', `${t.y}%`);
    imgEl.style.setProperty('--cover-zoom', String(t.zoom));
  }

  // ---------- Seamless Ping-Pong (Forward <-> Reverse) Video & GIF Engine ----------
  function stopPingPongVideo(videoEl) {
    const st = videoEl && videoEl._ppVideo;
    if (!st) return;
    st.active = false;
    st.paused = true;
    st.seeking = false;
    st.dir = 1;
    if (st.rafId) {
      cancelAnimationFrame(st.rafId);
      st.rafId = null;
    }
  }

  function startReverseVideoLoop(videoEl) {
    const st = videoEl && videoEl._ppVideo;
    if (!st || st.rafId) return;
    st.lastTs = performance.now();
    const step = (now) => {
      if (
        !st.active ||
        st.paused ||
        st.dir !== -1 ||
        !videoEl.isConnected ||
        videoEl.hidden ||
        !videoEl.currentSrc
      ) {
        st.rafId = null;
        return;
      }
      if (!st.seeking && now - st.lastTs >= 32) {
        const dt = Math.min(0.065, Math.max(0.028, (now - st.lastTs) / 1000));
        const cur = Number(videoEl.currentTime || 0);
        const nextT = cur - dt;
        if (nextT <= 0.04) {
          st.dir = 1;
          st.rafId = null;
          try {
            videoEl.currentTime = 0;
            videoEl.play?.().catch(() => {});
          } catch {}
          return;
        }
        st.lastTs = now;
        st.seeking = true;
        try {
          videoEl.currentTime = nextT;
        } catch {
          st.seeking = false;
        }
      }
      st.rafId = requestAnimationFrame(step);
    };
    st.rafId = requestAnimationFrame(step);
  }

  function enforceSilentGifVideo(videoEl, enabled = true) {
    if (!videoEl) return;
    videoEl._silentGifLock = Boolean(enabled);
    if (!videoEl.dataset.silentLockBound) {
      videoEl.dataset.silentLockBound = '1';
      videoEl.addEventListener('volumechange', () => {
        if (!videoEl._silentGifLock) return;
        if (!videoEl.muted || videoEl.volume !== 0) {
          videoEl.muted = true;
          videoEl.defaultMuted = true;
          try {
            videoEl.volume = 0;
          } catch {}
        }
      });
    }
    if (enabled) {
      videoEl.muted = true;
      videoEl.defaultMuted = true;
      try {
        videoEl.volume = 0;
      } catch {}
      videoEl.controls = false;
      videoEl.disablePictureInPicture = true;
      videoEl.setAttribute('muted', '');
      videoEl.removeAttribute('controls');
    } else {
      videoEl.controls = true;
      videoEl.muted = false;
      videoEl.defaultMuted = false;
      try {
        videoEl.volume = 1;
      } catch {}
      videoEl.removeAttribute('muted');
      videoEl.setAttribute('controls', '');
    }
  }

  function bindPingPongVideo(videoEl) {
    if (!videoEl) return;
    videoEl.loop = false;
    enforceSilentGifVideo(videoEl, true);
    if (!videoEl._ppVideo) {
      videoEl._ppVideo = { dir: 1, rafId: null, lastTs: 0, seeking: false, active: true, paused: false };
    }
    const st = videoEl._ppVideo;
    st.dir = 1;
    st.seeking = false;
    st.active = true;
    st.paused = false;

    if (!videoEl.dataset.ppBound) {
      videoEl.dataset.ppBound = '1';
      videoEl.addEventListener('seeked', () => {
        if (videoEl._ppVideo) videoEl._ppVideo.seeking = false;
      });
      const triggerReverse = () => {
        const s = videoEl._ppVideo;
        if (!s || !s.active || s.paused || s.dir !== 1) return;
        const dur = Number(videoEl.duration);
        if (!Number.isFinite(dur) || dur <= 0.15) return;
        if (videoEl.currentTime >= dur - 0.045 || videoEl.ended) {
          s.dir = -1;
          s.seeking = false;
          try {
            videoEl.pause();
          } catch {}
          startReverseVideoLoop(videoEl);
        }
      };
      videoEl.addEventListener('timeupdate', triggerReverse);
      videoEl.addEventListener('ended', triggerReverse);
    }
  }

  function pausePingPongVideo(videoEl) {
    if (!videoEl) return;
    const st = videoEl._ppVideo;
    if (st) {
      st.paused = true;
      st.seeking = false;
      if (st.rafId) {
        cancelAnimationFrame(st.rafId);
        st.rafId = null;
      }
    }
    try {
      videoEl.pause();
    } catch {}
  }

  function resumePingPongVideo(videoEl) {
    if (!videoEl || videoEl.hidden || !videoEl.src) return;
    const st = videoEl._ppVideo;
    if (!st) {
      bindPingPongVideo(videoEl);
      videoEl.play?.().catch(() => {});
      return;
    }
    st.active = true;
    st.paused = false;
    const dur = Number(videoEl.duration);
    if (
      st.dir === 1 &&
      (videoEl.ended || (Number.isFinite(dur) && dur > 0.15 && videoEl.currentTime >= dur - 0.05))
    ) {
      st.dir = -1;
      st.seeking = false;
      try {
        videoEl.pause();
      } catch {}
      startReverseVideoLoop(videoEl);
      return;
    }
    if (st.dir === -1) {
      startReverseVideoLoop(videoEl);
    } else {
      videoEl.play?.().catch(() => {});
    }
  }

  function unmountPingPongGif(canvasEl) {
    if (!canvasEl) return;
    const st = canvasEl._ppGif;
    if (st) {
      st.destroyed = true;
      st.paused = true;
      if (st.rafId) {
        cancelAnimationFrame(st.rafId);
        st.rafId = null;
      }
      try {
        st.ctrl?.abort();
      } catch {}
      try {
        st.decoder?.close();
      } catch {}
      if (Array.isArray(st.frames)) {
        for (let i = 0; i < st.frames.length; i++) {
          try {
            st.frames[i]?.close?.();
          } catch {}
        }
        st.frames = [];
      }
      if (st.imgEl && st.imgEl.isConnected) {
        st.imgEl.hidden = false;
      }
      canvasEl._ppGif = null;
    }
    canvasEl.hidden = true;
  }

  function pausePingPongGif(canvasEl) {
    const st = canvasEl && canvasEl._ppGif;
    if (!st) return;
    st.paused = true;
    if (st.rafId) {
      cancelAnimationFrame(st.rafId);
      st.rafId = null;
    }
  }

  function resumePingPongGif(canvasEl) {
    const st = canvasEl && canvasEl._ppGif;
    if (!st || st.destroyed || st.frames.length === 0) return;
    if (!st.paused && st.rafId) return;
    st.paused = false;
    st.lastFrameAt = performance.now();
    if (!st.rafId && st.startAnimLoop) st.startAnimLoop();
  }

  function mountPingPongGif(imgEl, canvasEl, src, opts = {}) {
    if (!imgEl || !canvasEl || !src || typeof ImageDecoder !== 'function' || !isGifImageSrc(src)) {
      if (canvasEl) unmountPingPongGif(canvasEl);
      return;
    }
    if (canvasEl._ppGif && canvasEl._ppGif.src === src && !canvasEl._ppGif.destroyed) {
      resumePingPongGif(canvasEl);
      return;
    }
    unmountPingPongGif(canvasEl);

    const st = {
      src,
      imgEl,
      canvasEl,
      ctrl: typeof AbortController !== 'undefined' ? new AbortController() : null,
      decoder: null,
      frames: [],
      durations: [],
      total: 0,
      idx: 0,
      dir: 1,
      rafId: null,
      lastFrameAt: 0,
      paused: false,
      destroyed: false,
      cw: 0,
      ch: 0,
      maxDim: opts.maxDim || 560,
      maxFrames: opts.maxFrames || 100,
      maxMemBytes: opts.maxMemBytes || 36 * 1024 * 1024,
      startAnimLoop: null,
    };
    canvasEl._ppGif = st;

    const ctx = canvasEl.getContext('2d', { alpha: true });
    if (!ctx) {
      unmountPingPongGif(canvasEl);
      return;
    }

    const startAnimLoop = () => {
      if (st.rafId || st.destroyed || st.paused) return;
      st.lastFrameAt = performance.now();
      const tick = (now) => {
        if (st.destroyed || st.paused || !canvasEl.isConnected) {
          st.rafId = null;
          return;
        }
        const dur = st.durations[st.idx] || 80;
        if (now - st.lastFrameAt >= dur) {
          st.lastFrameAt = now;
          let nextIdx = st.idx + st.dir;
          if (st.dir === 1) {
            if (nextIdx >= st.total) {
              st.dir = -1;
              nextIdx = Math.max(0, st.total - 2);
            }
          } else if (nextIdx < 0) {
            st.dir = 1;
            nextIdx = Math.min(st.total - 1, 1);
          }
          if (st.frames[nextIdx]) {
            st.idx = nextIdx;
            try {
              ctx.clearRect(0, 0, st.cw, st.ch);
              ctx.drawImage(st.frames[st.idx], 0, 0, st.cw, st.ch);
            } catch {}
          }
        }
        st.rafId = requestAnimationFrame(tick);
      };
      st.rafId = requestAnimationFrame(tick);
    };
    st.startAnimLoop = startAnimLoop;

    (async () => {
      try {
        const resp = await fetch(src, st.ctrl ? { signal: st.ctrl.signal } : undefined);
        if (!resp.ok || st.destroyed) return;
        const buf = await resp.arrayBuffer();
        if (st.destroyed) return;
        const dec = new ImageDecoder({ data: buf, type: 'image/gif' });
        st.decoder = dec;
        await dec.tracks.ready;
        if (st.destroyed) return;
        const total = Number(dec.tracks.selectedTrack?.frameCount || 0);
        if (total <= 2 || total > st.maxFrames) {
          dec.close();
          st.decoder = null;
          if (canvasEl._ppGif === st) unmountPingPongGif(canvasEl);
          return;
        }
        st.total = total;

        const r0 = await dec.decode({ frameIndex: 0 });
        if (st.destroyed) {
          r0.image.close();
          return;
        }
        const dw = r0.image.displayWidth || r0.image.codedWidth || 1;
        const dh = r0.image.displayHeight || r0.image.codedHeight || 1;
        const scale = Math.min(1, st.maxDim / Math.max(dw, dh));
        const cw = Math.max(1, Math.round(dw * scale));
        const ch = Math.max(1, Math.round(dh * scale));
        if (cw * ch * 4 * total > st.maxMemBytes) {
          r0.image.close();
          dec.close();
          st.decoder = null;
          if (canvasEl._ppGif === st) unmountPingPongGif(canvasEl);
          return;
        }
        st.cw = cw;
        st.ch = ch;
        const bmp0 = await createImageBitmap(r0.image, {
          resizeWidth: cw,
          resizeHeight: ch,
          resizeQuality: 'medium',
        });
        const dur0 = Math.max(30, Math.min(500, Math.round((r0.image.duration || 80000) / 1000)));
        r0.image.close();
        if (st.destroyed) {
          bmp0.close();
          return;
        }
        st.frames[0] = bmp0;
        st.durations[0] = dur0;
        canvasEl.width = cw;
        canvasEl.height = ch;
        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(bmp0, 0, 0, cw, ch);
        canvasEl.hidden = false;
        imgEl.hidden = true;
        if (!st.paused) startAnimLoop();

        for (let i = 1; i < total; i++) {
          if (st.destroyed) break;
          const ri = await dec.decode({ frameIndex: i });
          if (st.destroyed) {
            ri.image.close();
            break;
          }
          const durI = Math.max(30, Math.min(500, Math.round((ri.image.duration || 80000) / 1000)));
          const bmpI = await createImageBitmap(ri.image, {
            resizeWidth: cw,
            resizeHeight: ch,
            resizeQuality: 'medium',
          });
          ri.image.close();
          if (st.destroyed) {
            bmpI.close();
            break;
          }
          st.frames[i] = bmpI;
          st.durations[i] = durI;
          if (i % 4 === 0) {
            await new Promise((r) => setTimeout(r, 0));
          }
        }
        try {
          dec.close();
        } catch {}
        st.decoder = null;
      } catch {
        if (canvasEl._ppGif === st) unmountPingPongGif(canvasEl);
      }
    })();
  }

  function destroyPingPongMediaIn(container) {
    if (!container) return;
    container.querySelectorAll('.card-cover-gif-canvas').forEach((cv) => unmountPingPongGif(cv));
    container.querySelectorAll('.card-cover-video').forEach((vid) => stopPingPongVideo(vid));
  }

  const TAG_CATALOG = [
    {
      id: 'gameplay',
      label: '1. Lối chơi',
      fullLabel: '1. Thể loại lối chơi chính (Core Gameplay Genres)',
      items: [
        { en: 'Visual Novel', vi: 'Tiểu thuyết tương tác' },
        { en: 'Kinetic Novel', vi: 'Tiểu thuyết tuyến tính (không lựa chọn)' },
        { en: 'Dating Sim', vi: 'Mô phỏng hẹn hò' },
        { en: 'RPG', vi: 'Nhập vai' },
        { en: 'JRPG', vi: 'Nhập vai phong cách Nhật Bản' },
        { en: 'Action RPG', vi: 'Nhập vai hành động' },
        { en: 'Tactical RPG', vi: 'Nhập vai chiến thuật' },
        { en: 'Turn-based RPG', vi: 'Nhập vai theo lượt' },
        { en: 'Roguelike', vi: 'Phiêu lưu hầm ngục (chết mất hết)' },
        { en: 'Roguelite', vi: 'Phiêu lưu hầm ngục (giữ nâng cấp)' },
        { en: 'SLG (Simulation)', vi: 'Mô phỏng chiến thuật / đời sống' },
        { en: 'Life Sim', vi: 'Mô phỏng cuộc sống' },
        { en: 'Management Sim', vi: 'Mô phỏng quản lý' },
        { en: 'Sandbox', vi: 'Thế giới tự do / Hộp cát' },
        { en: 'Open World', vi: 'Thế giới mở' },
        { en: 'Adventure', vi: 'Phiêu lưu' },
        { en: 'Action', vi: 'Hành động' },
        { en: 'Strategy', vi: 'Chiến thuật' },
        { en: 'Tactical', vi: 'Chiến thuật chuyên sâu' },
        { en: 'Simulation', vi: 'Mô phỏng' },
        { en: 'Building', vi: 'Xây dựng' },
        { en: 'Point-and-Click', vi: 'Trỏ và nhấp' },
        { en: 'Text Adventure', vi: 'Phiêu lưu văn bản' },
        { en: 'Interactive Fiction', vi: 'Truyện tương tác chữ' },
        { en: 'Choose Your Own Adventure', vi: 'Lựa chọn diễn biến' },
        { en: 'Platformer', vi: 'Đi cảnh nhảy bục' },
        { en: 'Metroidvania', vi: 'Đi cảnh khám phá bản đồ mở' },
        { en: "Beat 'em up", vi: 'Đánh đấm đi cảnh' },
        { en: 'Hack and Slash', vi: 'Chặt chém' },
        { en: 'Side-scroller', vi: 'Đi cảnh màn hình ngang' },
        { en: 'Bullet Hell', vi: 'Bắn súng né đạn dày đặc' },
        { en: "Shoot 'em up", vi: 'Bắn máy bay / Bắn súng cổ điển' },
        { en: 'Tower Defense', vi: 'Thủ thành' },
        { en: 'Card Game', vi: 'Đánh bài' },
        { en: 'Deckbuilder', vi: 'Xây dựng bộ bài' },
        { en: 'Board Game', vi: 'Trò chơi bàn cờ' },
        { en: 'Puzzle', vi: 'Giải đố' },
        { en: 'Match-3', vi: 'Xếp hình nối 3' },
        { en: 'Hidden Object', vi: 'Tìm đồ vật' },
        { en: 'Rhythm Game', vi: 'Âm nhạc / Nhịp điệu' },
        { en: 'Stealth', vi: 'Hành động lén lút' },
        { en: 'Survival', vi: 'Sinh tồn' },
        { en: 'Survival Horror', vi: 'Kinh dị sinh tồn' },
        { en: 'Escape Room', vi: 'Thoát khỏi căn phòng' },
        { en: 'Detective', vi: 'Trinh thám' },
        { en: 'Clicker / Idle', vi: 'Nhấp chuột / Treo máy tự động' },
        { en: 'Incremental', vi: 'Phát triển tăng dần' },
        { en: 'Fighting Game', vi: 'Đối kháng' },
        { en: 'Racing', vi: 'Đua xe' },
        { en: 'Sports', vi: 'Thể thao' },
        { en: 'Dungeon Crawler', vi: 'Khám phá hầm ngục' },
        { en: 'Shooter (FPS / TPS)', vi: 'Bắn súng góc nhìn thứ nhất / thứ ba' },
        { en: 'Strategy (RTS / TBS)', vi: 'Chiến thuật thời gian thực / theo lượt' },
        { en: 'Raising Sim (Ikusei)', vi: 'Mô phỏng nuôi dưỡng / Đào tạo' },
        { en: 'City / Colony Builder', vi: 'Xây dựng thành phố / Thuộc địa' },
        { en: 'Tycoon / Business Sim', vi: 'Mô phỏng kinh doanh / Ông trùm' },
        { en: 'Board Game / Tabletop', vi: 'Cờ bàn / Đổ xúc xắc' },
        { en: 'Quiz / Trivia', vi: 'Đố vui / Hỏi đáp' },
        { en: 'Souls-like', vi: 'Hành động độ khó cao kiểu Souls' },
        { en: 'Horror RPG', vi: 'Nhập vai kinh dị' },
        { en: 'Interactive Animation', vi: 'Hoạt ảnh tương tác trực tiếp' },
        { en: 'Physics Sandbox', vi: 'Mô phỏng vật lý tự do' },
        { en: 'Eroge', vi: 'Game 18+ phong cách Nhật Bản' },
        { en: 'AVN (Adult Visual Novel)', vi: 'Tiểu thuyết tương tác 18+ phương Tây' },
        { en: 'Nukige', vi: 'Game thuần cảnh 18+ (ít cốt truyện)' },
        { en: 'Otome', vi: 'Game hướng tới người chơi nữ' },
        { en: 'Bishoujo', vi: 'Game tập trung vào dàn mỹ nữ' },
        { en: 'Shopkeeper Sim', vi: 'Mô phỏng bán hàng / Chủ tiệm' },
        { en: 'Dungeon Defense', vi: 'Phòng thủ hầm ngục' },
        { en: 'Arcade', vi: 'Trò chơi điện tử thùng cổ điển' },
        { en: 'Top-Down Shooter', vi: 'Bắn súng góc nhìn từ trên xuống' },
        { en: 'Twin-Stick Shooter', vi: 'Bắn súng hai cần điều khiển' },
        { en: 'Base Defense', vi: 'Phòng thủ căn cứ' },
        { en: 'Boss Rush', vi: 'Đấu trùm liên hoàn' },
        { en: 'Auto-Battler', vi: 'Cờ nhân phẩm / Tự động dàn trận' },
      ],
    },
    {
      id: 'mechanics',
      label: '2. Cơ chế',
      fullLabel: '2. Cơ chế & Tính năng lối chơi (Gameplay Mechanics & Systems)',
      items: [
        { en: 'Choices Matter', vi: 'Lựa chọn ảnh hưởng cốt truyện' },
        { en: 'Multiple Endings', vi: 'Nhiều kết thúc' },
        { en: 'Branching Storyline', vi: 'Cốt truyện phân nhánh' },
        { en: 'Linear Story', vi: 'Cốt truyện tuyến tính' },
        { en: 'Nonlinear Story', vi: 'Cốt truyện phi tuyến tính' },
        { en: 'Character Driven', vi: 'Tập trung nhân vật' },
        { en: 'Plot Driven', vi: 'Tập trung cốt truyện' },
        { en: 'Episodic', vi: 'Theo từng tập' },
        { en: 'Free Roam', vi: 'Di chuyển tự do' },
        { en: 'Character Customization', vi: 'Tùy chỉnh nhân vật' },
        { en: 'Character Creation', vi: 'Tạo nhân vật' },
        { en: 'Stat Raising', vi: 'Cày chỉ số' },
        { en: 'Time Management', vi: 'Quản lý thời gian' },
        { en: 'Day/Night Cycle', vi: 'Chu kỳ ngày và đêm' },
        { en: 'Turn-based Combat', vi: 'Chiến đấu theo lượt' },
        { en: 'Real-time Combat', vi: 'Chiến đấu thời gian thực' },
        { en: 'Auto-Battle', vi: 'Tự động chiến đấu' },
        { en: 'Grinding', vi: 'Cày cuốc tài nguyên / cấp độ' },
        { en: 'Crafting', vi: 'Chế tạo vật phẩm' },
        { en: 'Farming', vi: 'Làm nông / Trồng trọt' },
        { en: 'Cooking', vi: 'Nấu ăn' },
        { en: 'Fishing', vi: 'Câu cá' },
        { en: 'Trading / Economy', vi: 'Giao thương / Kinh tế' },
        { en: 'Inventory Management', vi: 'Quản lý túi đồ' },
        { en: 'Skill Tree', vi: 'Cây kỹ năng' },
        { en: 'Leveling System', vi: 'Hệ thống lên cấp' },
        { en: 'Gacha', vi: 'Quay thưởng ngẫu nhiên' },
        { en: 'Equipment System', vi: 'Hệ thống trang bị' },
        { en: 'Dress-up', vi: 'Thay đổi trang phục' },
        { en: 'Gallery Mode', vi: 'Phòng trưng bày ảnh / CG' },
        { en: 'Scene Replay', vi: 'Xem lại cảnh đã mở khóa' },
        { en: 'Cheat Mode', vi: 'Chế độ gian lận / Hỗ trợ' },
        { en: 'Built-in Walkthrough', vi: 'Tích hợp hướng dẫn trong game' },
        { en: 'Minigames', vi: 'Trò chơi nhỏ tích hợp' },
        { en: 'QTE (Quick Time Events)', vi: 'Phản xạ bấm nút nhanh' },
        { en: 'Exploration', vi: 'Khám phá bản đồ' },
        { en: 'Loot System', vi: 'Nhặt chiến lợi phẩm' },
        { en: 'Base Building', vi: 'Xây dựng căn cứ' },
        { en: 'Guild Management', vi: 'Quản lý hội nhóm / Bang hội' },
        { en: 'Party System', vi: 'Hệ thống đội hình' },
        { en: 'Companion System', vi: 'Hệ thống đồng hành' },
        { en: 'Relationship System', vi: 'Hệ thống quan hệ' },
        { en: 'Reputation System', vi: 'Hệ thống danh tiếng' },
        { en: 'Quest System', vi: 'Hệ thống nhiệm vụ' },
        { en: 'Faction System', vi: 'Hệ thống phe phái' },
        { en: 'Pet System', vi: 'Hệ thống thú cưng' },
        { en: 'Mount System', vi: 'Hệ thống thú cưỡi' },
        { en: 'Affection System', vi: 'Hệ thống điểm thiện cảm' },
        { en: 'Corruption System', vi: 'Hệ thống sa đọa / Tha hóa' },
        { en: 'Obedience System', vi: 'Hệ thống phục tùng' },
        { en: 'Sanity System', vi: 'Hệ thống tỉnh táo / Tâm lý' },
        { en: 'Investigation', vi: 'Điều tra hiện trường' },
        { en: 'Interrogation', vi: 'Thẩm vấn' },
        { en: 'Map Navigation', vi: 'Di chuyển qua bản đồ' },
        { en: 'Fast Travel', vi: 'Dịch chuyển nhanh' },
        { en: 'New Game+', vi: 'Chơi lại giữ dữ liệu' },
        { en: 'Permadeath', vi: 'Chết vĩnh viễn' },
        { en: 'Resource Management', vi: 'Quản lý tài nguyên' },
        { en: 'Brothel / Business Management', vi: 'Quản lý kỹ viện / Cơ sở dịch vụ' },
        { en: 'Slave Training', vi: 'Huấn luyện nô lệ' },
        { en: 'Debt Repayment', vi: 'Cày tiền trả nợ' },
        { en: 'Part-time Jobs', vi: 'Làm thêm kiếm tiền' },
        { en: 'Procedural / Random Events', vi: 'Sự kiện ngẫu nhiên' },
        { en: 'Multiple Heroine Routes', vi: 'Nhiều tuyến nhân vật nữ riêng biệt' },
        { en: 'Multiplayer / Co-op', vi: 'Chơi mạng nhiều người / Phối hợp' },
        { en: 'Gallery Unlocker', vi: 'Mở khóa toàn bộ phòng trưng bày' },
        { en: 'Hidden Camera / Spying', vi: 'Đặt camera ẩn / Theo dõi' },
        { en: 'Blackmail Mechanics', vi: 'Cơ chế thu thập bằng chứng uy hiếp' },
        { en: 'Phone / Messaging System', vi: 'Hệ thống điện thoại / Nhắn tin trong game' },
        { en: 'Photo Mode', vi: 'Chế độ chụp ảnh tự do' },
        { en: 'Body Modification', vi: 'Tùy chỉnh hình thể nhân vật' },
        { en: 'Rhythm / Timing Minigame', vi: 'Minigame canh nhịp' },
        { en: 'Sandbox Events', vi: 'Sự kiện mở theo địa điểm và thời gian' },
        { en: 'Boss Fights', vi: 'Đánh trùm' },
        { en: 'Monster Taming / Capture', vi: 'Thu phục / Bắt giữ quái vật' },
        { en: 'Multiple POV', vi: 'Nhiều góc nhìn nhân vật' },
        { en: 'Custom Name', vi: 'Tự đặt tên nhân vật chính' },
        { en: 'Story Flowchart', vi: 'Sơ đồ phân nhánh cốt truyện' },
        { en: 'Corruption / Purity Choice', vi: 'Lựa chọn hướng Thuần khiết hoặc Sa đọa' },
        { en: 'Puzzle Combat', vi: 'Chiến đấu kết hợp giải đố' },
        { en: 'Corruption Progression', vi: 'Tiến trình tha hóa theo từng cấp độ' },
        { en: 'Trap / Ambush System', vi: 'Hệ thống đặt bẫy / Phục kích' },
        { en: 'Interactive H-Scenes', vi: 'Cảnh 18+ điều khiển nhịp độ trực tiếp' },
        { en: 'Pregnancy / Breeding System', vi: 'Cơ chế mang thai / Sinh sản trong gameplay' },
        { en: 'Weekly / Seasonal Schedule', vi: 'Lập lịch trình theo tuần / mùa' },
        { en: 'Home / Room Decoration', vi: 'Trang trí nhà cửa / Phòng ốc' },
        { en: 'Turn-Based', vi: 'Chiến đấu / Chơi theo lượt' },
        { en: 'Action Combat', vi: 'Chiến đấu hành động trực tiếp' },
      ],
    },
    {
      id: 'art',
      label: '3. Đồ họa',
      fullLabel: '3. Phong cách đồ họa & Nghệ thuật (Art Style & Visuals)',
      items: [
        { en: '2D', vi: 'Đồ họa 2D' },
        { en: '3D', vi: 'Đồ họa 3D' },
        { en: '2.5D', vi: 'Đồ họa 2.5D' },
        { en: 'Anime Style', vi: 'Phong cách Anime' },
        { en: 'Manga Style', vi: 'Phong cách truyện tranh Nhật' },
        { en: 'Pixel Art', vi: 'Đồ họa điểm ảnh' },
        { en: 'Hand-drawn', vi: 'Vẽ tay' },
        { en: 'Watercolor', vi: 'Phong cách màu nước' },
        { en: 'Oil Painting', vi: 'Phong cách sơn dầu' },
        { en: 'Cel-shaded', vi: 'Đồ họa 3D giả 2D' },
        { en: 'Western Art', vi: 'Phong cách vẽ phương Tây' },
        { en: 'Semi-realistic', vi: 'Bán tả thực' },
        { en: 'Photorealistic', vi: 'Tả thực như ảnh chụp' },
        { en: 'CGI / 3D Render', vi: 'Đồ họa dựng 3D tĩnh' },
        { en: 'DAZ 3D', vi: 'Dựng hình bằng DAZ 3D' },
        { en: 'Koikatsu', vi: 'Dựng hình bằng Koikatsu' },
        { en: 'Honey Select', vi: 'Dựng hình bằng Honey Select' },
        { en: 'Live2D', vi: 'Hoạt ảnh 2D chuyển động mượt' },
        { en: 'Spine Animation', vi: 'Hoạt ảnh xương 2D Spine' },
        { en: 'Animated CG', vi: 'Cảnh minh họa có chuyển động' },
        { en: 'Static CG', vi: 'Cảnh minh họa ảnh tĩnh' },
        { en: 'Sprite-based', vi: 'Nhân vật dạng hình tách nền' },
        { en: 'Chibi', vi: 'Tạo hình nhỏ nhắn dễ thương' },
        { en: 'Isometric', vi: 'Góc nhìn giả 3D chéo' },
        { en: 'Top-down', vi: 'Góc nhìn từ trên xuống' },
        { en: 'First-person View', vi: 'Góc nhìn thứ nhất' },
        { en: 'Third-person View', vi: 'Góc nhìn thứ ba' },
        { en: 'Side-view', vi: 'Góc nhìn ngang' },
        { en: 'Monochrome', vi: 'Đơn sắc' },
        { en: 'Black and White', vi: 'Đen trắng' },
        { en: 'Pastel Colors', vi: 'Tông màu phấn nhẹ' },
        { en: 'Neon Aesthetic', vi: 'Tông màu đèn neon rực rỡ' },
        { en: 'Dark Aesthetic', vi: 'Tông màu u tối' },
        { en: 'Minimalist UI', vi: 'Giao diện tối giản' },
        { en: 'Motion Capture', vi: 'Diễn hoạt bắt chuyển động thật' },
        { en: 'AI-Generated Art', vi: 'Hình ảnh tạo bằng AI' },
        { en: 'Blender 3D', vi: 'Dựng hình bằng Blender 3D' },
        { en: 'Custom Order Maid 3D2 (COM3D2)', vi: 'Dựng hình bằng COM3D2' },
        { en: 'Full Motion Video (FMV)', vi: 'Video người thật đóng' },
        { en: 'Voxel Art', vi: 'Đồ họa khối vuông 3D' },
        { en: 'Vector Art', vi: 'Đồ họa nét vector mượt' },
        { en: 'Comic Book Style', vi: 'Phong cách truyện tranh phương Tây' },
        { en: 'Unreal Engine 5', vi: 'Đồ họa Unreal Engine 5 siêu thực' },
        { en: '2D Animation', vi: 'Hoạt họa 2D khung hình' },
        { en: '3D Animation', vi: 'Hoạt họa 3D chuyển động' },
        { en: 'Looping Animation', vi: 'Cảnh động lặp vô tận' },
        { en: 'Cut-in / X-Ray View', vi: 'Khung hình cắt lớp cận cảnh' },
        { en: 'Retro / 90s Anime Style', vi: 'Phong cách Anime cổ điển thập niên 90' },
        { en: '2D / 3D Hybrid', vi: 'Kết hợp đồ họa 2D và 3D' },
        { en: 'Anime 3D', vi: 'Đồ họa 3D phong cách Anime' },
        { en: 'E-mote Animation', vi: 'Hoạt ảnh E-mote chuyển động mượt' },
        { en: 'Pantomime / No Dialogue', vi: 'Diễn xuất hình ảnh không lời thoại' },
        { en: 'Multi-Angle / Split-Screen', vi: 'Đa góc quay / Chia khung hình' },
        { en: 'Animated / Animation', vi: 'Có hoạt ảnh chuyển động' },
      ],
    },
    {
      id: 'setting',
      label: '4. Bối cảnh',
      fullLabel: '4. Bối cảnh & Thế giới (Settings & Worlds)',
      items: [
        { en: 'Fantasy', vi: 'Giả tưởng phép thuật' },
        { en: 'High Fantasy', vi: 'Giả tưởng sử thi' },
        { en: 'Dark Fantasy', vi: 'Giả tưởng u tối' },
        { en: 'Urban Fantasy', vi: 'Giả tưởng đô thị hiện đại' },
        { en: 'Sci-Fi', vi: 'Khoa học viễn tưởng' },
        { en: 'Cyberpunk', vi: 'Tương lai công nghệ cao sa đọa' },
        { en: 'Steampunk', vi: 'Công nghệ hơi nước cổ điển' },
        { en: 'Dieselpunk', vi: 'Công nghệ động cơ dầu cổ điển' },
        { en: 'Post-Apocalyptic', vi: 'Hậu tận thế' },
        { en: 'Dystopian', vi: 'Xã hội phản địa đàng' },
        { en: 'Utopian', vi: 'Xã hội không tưởng lý tưởng hóa' },
        { en: 'Futuristic', vi: 'Tương lai' },
        { en: 'Modern Day', vi: 'Thời hiện đại' },
        { en: 'Historical', vi: 'Lịch sử' },
        { en: 'Medieval', vi: 'Thời Trung cổ' },
        { en: 'Victorian', vi: 'Thời đại Victoria' },
        { en: 'Feudal Japan', vi: 'Nhật Bản phong kiến' },
        { en: 'Ancient China', vi: 'Trung Hoa cổ đại' },
        { en: 'Ancient Egypt', vi: 'Ai Cập cổ đại' },
        { en: 'Ancient Rome', vi: 'La Mã cổ đại' },
        { en: 'Space Opera', vi: 'Sử thi không gian' },
        { en: 'Alien World', vi: 'Hành tinh ngoài Trái Đất' },
        { en: 'Isekai', vi: 'Xuyên không sang thế giới khác' },
        { en: 'Parallel Universe', vi: 'Vũ trụ song song' },
        { en: 'Alternate Reality', vi: 'Thực tại thay thế' },
        { en: 'Virtual Reality', vi: 'Thực tế ảo' },
        { en: 'School', vi: 'Học đường' },
        { en: 'University / College', vi: 'Trường đại học' },
        { en: 'Magic Academy', vi: 'Học viện phép thuật' },
        { en: 'Corporate / Office', vi: 'Công sở / Văn phòng' },
        { en: 'Hospital / Clinic', vi: 'Bệnh viện / Phòng khám' },
        { en: 'Hotel / Resort', vi: 'Khách sạn / Khu nghỉ dưỡng' },
        { en: 'Cruise Ship', vi: 'Du thuyền' },
        { en: 'Tropical Island', vi: 'Đảo nhiệt đới' },
        { en: 'Deserted Island', vi: 'Đảo hoang' },
        { en: 'Underwater', vi: 'Dưới nước' },
        { en: 'Small Town', vi: 'Thị trấn nhỏ' },
        { en: 'Big City', vi: 'Thành phố lớn' },
        { en: 'Countryside', vi: 'Vùng quê / Nông thôn' },
        { en: 'Mansion / Estate', vi: 'Biệt thự / Dinh thự' },
        { en: 'Castle', vi: 'Lâu đài' },
        { en: 'Dungeon', vi: 'Hầm ngục' },
        { en: 'Underground', vi: 'Thế giới ngầm / Lòng đất' },
        { en: 'Prison / Asylum', vi: 'Nhà tù / Trại giam' },
        { en: 'Haunted House', vi: 'Ngôi nhà ma ám' },
        { en: 'Temple / Shrine', vi: 'Đền thờ / Miếu cổ' },
        { en: 'Red-light District', vi: 'Khu phố đèn đỏ' },
        { en: 'Military Base', vi: 'Căn cứ quân sự' },
        { en: 'Boarding House', vi: 'Nhà trọ chung' },
        { en: 'School / Academy', vi: 'Trường học / Học viện' },
        { en: 'Hot Spring / Onsen', vi: 'Suối nước nóng / Nhà tắm công cộng' },
        { en: 'Gym / Fitness Club', vi: 'Phòng tập gym / Câu lạc bộ thể hình' },
        { en: 'Massage Parlor / Spa', vi: 'Tiệm massage / Spa thư giãn' },
        { en: 'Brothel / Strip Club', vi: 'Kỹ viện / Câu lạc bộ thoát y' },
        { en: 'Guild / Tavern', vi: 'Hội mạo hiểm giả / Quán rượu' },
        { en: 'Beach / Seaside', vi: 'Bãi biển / Vùng ven biển' },
        { en: 'Laboratory / Research Facility', vi: 'Phòng thí nghiệm / Cơ sở nghiên cứu' },
        { en: 'Church / Cathedral', vi: 'Nhà thờ / Thánh đường' },
        { en: 'Train / Public Transit', vi: 'Tàu điện / Phương tiện công cộng' },
        { en: 'Convenience Store', vi: 'Cửa hàng tiện lợi' },
        { en: 'Cafe / Maid Cafe', vi: 'Quán cà phê / Cà phê hầu gái' },
        { en: 'Swimming Pool', vi: 'Hồ bơi / Công viên nước' },
        { en: 'Classroom', vi: 'Lớp học' },
        { en: 'Dormitory', vi: 'Ký túc xá' },
        { en: 'Fantasy Kingdom', vi: 'Vương quốc phép thuật' },
        { en: 'Post-War / Ruins', vi: 'Thế giới đổ nát hậu chiến' },
        { en: 'Love Hotel', vi: 'Khách sạn tình yêu' },
        { en: 'Summer Festival / Matsuri', vi: 'Lễ hội mùa hè' },
        { en: 'Suburbs / Residential Area', vi: 'Khu dân cư / Ngoại ô' },
        { en: 'Shopping Mall', vi: 'Trung tâm thương mại' },
        { en: 'Nightclub / Bar', vi: 'Hộp đêm / Quán bar' },
        { en: 'Sports Club / Dojo', vi: 'Câu lạc bộ thể thao / Võ đường' },
        { en: 'Cinema / Theater', vi: 'Rạp chiếu phim' },
        { en: 'Bathhouse / Sento', vi: 'Nhà tắm công cộng Nhật Bản' },
        { en: 'Demon Realm / Underworld', vi: 'Ma giới / Địa ngục' },
        { en: 'Elven Forest / Village', vi: 'Rừng tiên / Làng Elf' },
        { en: 'Slums / Poor District', vi: 'Khu ổ chuột / Xóm nghèo' },
        { en: 'Space Station / Spaceship', vi: 'Trạm vũ trụ / Phi thuyền không gian' },
        { en: 'Snowy / Winter Setting', vi: 'Vùng tuyết phủ / Mùa đông' },
        { en: 'Island', vi: 'Đảo' },
      ],
    },
    {
      id: 'tone',
      label: '5. Cốt truyện',
      fullLabel: '5. Chủ đề & Tông giọng cốt truyện (Story Themes & Tone)',
      items: [
        { en: 'Romance', vi: 'Lãng mạn / Tình cảm' },
        { en: 'Comedy', vi: 'Hài hước' },
        { en: 'Drama', vi: 'Kịch tính / Tâm lý xã hội' },
        { en: 'Tragedy', vi: 'Bi kịch' },
        { en: 'Slice of Life', vi: 'Đời thường nhẹ nhàng' },
        { en: 'Mystery', vi: 'Bí ẩn' },
        { en: 'Thriller', vi: 'Giật gân / Căng thẳng' },
        { en: 'Horror', vi: 'Kinh dị' },
        { en: 'Psychological', vi: 'Tâm lý sâu sắc / Ám ảnh' },
        { en: 'Melodrama', vi: 'Chính kịch giàu cảm xúc' },
        { en: 'Parody', vi: 'Nhại lại tác phẩm khác' },
        { en: 'Satire', vi: 'Châm biếm' },
        { en: 'Dark Humor', vi: 'Hài hước đen tối' },
        { en: 'Wholesome', vi: 'Ấm áp / Lành mạnh' },
        { en: 'Heartwarming', vi: 'Chữa lành / Sưởi ấm tâm hồn' },
        { en: 'Emotional', vi: 'Giàu cảm xúc / Cảm động' },
        { en: 'Melancholic', vi: 'U sầu / Man mác buồn' },
        { en: 'Gritty', vi: 'Gai góc / Thực tế trần trụi' },
        { en: 'Suspense', vi: 'Hồi hộp' },
        { en: 'Conspiracy', vi: 'Âm mưu' },
        { en: 'Political Intrigue', vi: 'Đấu đá chính trị' },
        { en: 'War / Military', vi: 'Chiến tranh / Quân sự' },
        { en: 'Espionage / Spy', vi: 'Điệp viên / Gián điệp' },
        { en: 'Crime / Noir', vi: 'Tội phạm / Trinh thám đen' },
        { en: 'Mafia / Yakuza', vi: 'Thế giới ngầm / Xã hội đen' },
        { en: 'Revenge', vi: 'Báo thù' },
        { en: 'Redemption', vi: 'Chuộc lỗi / Hoàn lương' },
        { en: 'Survival Drama', vi: 'Kịch tính sinh tồn' },
        { en: 'Supernatural', vi: 'Siêu nhiên' },
        { en: 'Occult', vi: 'Huyền học / Tà thuật' },
        { en: 'Paranormal', vi: 'Hiện tượng dị thường' },
        { en: 'Mythology', vi: 'Thần thoại' },
        { en: 'Religion', vi: 'Tôn giáo' },
        { en: 'Folklore', vi: 'Văn hóa dân gian' },
        { en: 'Superhero', vi: 'Siêu anh hùng' },
        { en: 'Family', vi: 'Gia đình' },
        { en: 'Friendship', vi: 'Tình bạn' },
        { en: 'Coming of Age', vi: 'Trưởng thành' },
        { en: 'Music', vi: 'Âm nhạc' },
        { en: 'Time Travel', vi: 'Du hành thời gian' },
        { en: 'Time Loop', vi: 'Vòng lặp thời gian' },
        { en: 'Amnesia', vi: 'Mất trí nhớ' },
        { en: 'Body Swap', vi: 'Hoán đổi thân xác' },
        { en: 'Gender Bender', vi: 'Chuyển đổi giới tính' },
        { en: 'Philosophical', vi: 'Triết lý sâu sắc' },
        { en: 'Workplace Drama', vi: 'Kịch tính nơi công sở' },
        { en: 'Blackmail / Extortion', vi: 'Uy hiếp / Tống tiền' },
        { en: 'Summer Vacation', vi: 'Kỳ nghỉ hè' },
        { en: 'Second Chance', vi: 'Cơ hội làm lại cuộc đời' },
        { en: 'Corruption (Theme)', vi: 'Chủ đề tha hóa / Sa đọa' },
        { en: 'Erotic Horror', vi: 'Kinh dị gợi cảm' },
        { en: 'Cult / Secret Society', vi: 'Giáo phái / Hội kín' },
        { en: 'Rags to Riches', vi: 'Từ nghèo khó vươn lên giàu sang' },
        { en: 'Taboo Romance', vi: 'Tình cảm cấm kỵ' },
        { en: 'NTR Avoidance', vi: 'Có lựa chọn né NTR' },
        { en: 'No NTR', vi: 'Không NTR / Cam kết không cắm sừng' },
        { en: 'Dark / Twisted', vi: 'Tâm lý đen tối / Vặn vẹo' },
        { en: 'Betrayal', vi: 'Phản bội' },
        { en: 'Obsession', vi: 'Ám ảnh chiếm hữu' },
        { en: 'Superpowers / Heroes', vi: 'Siêu năng lực / Siêu anh hùng' },
        { en: 'Age Gap', vi: 'Chênh lệch tuổi tác' },
        { en: 'Incest', vi: 'Loạn luân' },
        { en: 'Pseudo-Incest', vi: 'Cận huyết / Không cùng huyết thống' },
        { en: 'First Love', vi: 'Mối tình đầu' },
        { en: 'Secret Identity', vi: 'Thân phận bí mật' },
        { en: 'Slavery / Captivity', vi: 'Nô lệ / Giam cầm' },
        { en: 'Defeat / Bad End H-Scenes', vi: 'Cảnh 18+ khi thua trận / Kết thúc xấu' },
        { en: 'Adventurer / Guild Life', vi: 'Cuộc sống mạo hiểm giả / Làm nhiệm vụ hội' },
        { en: 'School Cultural Festival', vi: 'Lễ hội văn hóa trường học' },
        { en: 'Temptation / Secret Desire', vi: 'Cám dỗ / Dục vọng thầm kín' },
      ],
    },
    {
      id: 'protagonist',
      label: '6. Nhân vật chính',
      fullLabel: '6. Đặc điểm nhân vật chính (Protagonist Traits)',
      items: [
        { en: 'Male Protagonist', vi: 'Nhân vật chính là nam' },
        { en: 'Female Protagonist', vi: 'Nhân vật chính là nữ' },
        { en: 'Non-binary Protagonist', vi: 'Nhân vật chính phi nhị nguyên giới' },
        { en: 'Customizable Protagonist', vi: 'Nhân vật chính tùy biến được' },
        { en: 'Silent Protagonist', vi: 'Nhân vật chính không thoại' },
        { en: 'Voiced Protagonist', vi: 'Nhân vật chính có lồng tiếng' },
        { en: 'Self-insert', vi: 'Nhân vật nhập vai bản thân' },
        { en: 'Named Protagonist', vi: 'Nhân vật chính có tên cố định' },
        { en: 'Anti-hero', vi: 'Phản anh hùng' },
        { en: 'Villain Protagonist', vi: 'Nhân vật chính phản diện' },
        { en: 'Ordinary Guy', vi: 'Người bình thường' },
        { en: 'Chosen One', vi: 'Người được chọn' },
        { en: 'Adventurer', vi: 'Nhà thám hiểm' },
        { en: 'Mercenary', vi: 'Lính đánh thuê' },
        { en: 'Detective Protagonist', vi: 'Nhân vật chính là thám tử' },
        { en: 'Doctor Protagonist', vi: 'Nhân vật chính là bác sĩ' },
        { en: 'Professor / Lecturer', vi: 'Giảng viên / Giáo sư' },
        { en: 'CEO / Boss', vi: 'Giám đốc / Ông chủ' },
        { en: 'Butler / Servant', vi: 'Quản gia / Người hầu' },
        { en: 'Royalty / Noble', vi: 'Hoàng gia / Quý tộc' },
        { en: 'Demon Lord', vi: 'Ma vương' },
        { en: 'Vampire Protagonist', vi: 'Nhân vật chính là ma cà rồng' },
        { en: 'Summoner', vi: 'Triệu hồi sư' },
        { en: 'Alchemist', vi: 'Nhà giả kim' },
        { en: 'Hacker', vi: 'Tin tặc' },
        { en: 'Ex-convict', vi: 'Cựu tù nhân' },
        { en: 'Amnesiac Protagonist', vi: 'Nhân vật chính mất trí nhớ' },
        { en: 'Weak-to-Strong', vi: 'Yếu dần trở nên mạnh mẽ' },
        { en: 'Overpowered Protagonist', vi: 'Nhân vật chính quá mạnh' },
        { en: 'Multiple Protagonists', vi: 'Nhiều nhân vật chính' },
        { en: 'Futanari Protagonist', vi: 'Nhân vật chính lưỡng tính (Futanari)' },
        { en: 'Monster Protagonist', vi: 'Nhân vật chính là quái vật' },
        { en: 'Student Protagonist', vi: 'Nhân vật chính là sinh viên / học sinh' },
        { en: 'Personal Trainer / Masseur', vi: 'Huấn luyện viên cá nhân / Nhân viên massage' },
        { en: 'Photographer / Cameraman', vi: 'Nhiếp ảnh gia / Quay phim' },
        { en: 'Otaku / NEET', vi: 'Thanh niên ở ẩn / Mọt game' },
        { en: 'Delinquent Protagonist', vi: 'Nhân vật chính bất hảo / Đầu gấu' },
        { en: 'Rich Protagonist', vi: 'Nhân vật chính giàu có / Thiếu gia' },
        { en: 'Poor / Debt-Ridden Protagonist', vi: 'Nhân vật chính nghèo khó / Mắc nợ' },
        { en: 'Teacher Protagonist', vi: 'Nhân vật chính là giáo viên' },
        { en: 'Store Manager', vi: 'Quản lý cửa hàng' },
        { en: 'Knight / Hero', vi: 'Hiệp sĩ / Anh hùng' },
        { en: 'Older Male Protagonist', vi: 'Nhân vật chính nam trung niên' },
        { en: 'Single Dad Protagonist', vi: 'Nhân vật chính là bố đơn thân' },
        { en: 'Bodyguard Protagonist', vi: 'Nhân vật chính là vệ sĩ' },
        { en: 'Invisible Man', vi: 'Người vô hình' },
        { en: 'Faceless / Blank Slate Protagonist', vi: 'Nhân vật chính giấu mặt / Vô diện' },
        { en: 'Goblin / Orc Protagonist', vi: 'Nhân vật chính là quái vật Goblin / Orc' },
        { en: 'Priest / Exorcist Protagonist', vi: 'Tu sĩ / Pháp sư trừ tà' },
        { en: 'King / Lord Protagonist', vi: 'Quốc vương / Lãnh chúa' },
        { en: 'Delivery Man / Handyman', vi: 'Nhân viên giao hàng / Thợ sửa chữa' },
      ],
    },
    {
      id: 'female',
      label: '7. Nhân vật nữ',
      fullLabel: '7. Hình mẫu nhân vật nữ (Female Character Archetypes)',
      items: [
        { en: 'Tsundere', vi: 'Ngoài lạnh trong nóng / Hay xấu hổ' },
        { en: 'Yandere', vi: 'Yêu cuồng nhiệt đến ám ảnh' },
        { en: 'Kuudere', vi: 'Lạnh lùng ít nói nhưng chân thành' },
        { en: 'Dandere', vi: 'Nhút nhát, ít nói nơi đông người' },
        { en: 'Deredere', vi: 'Luôn vui vẻ, ngọt ngào' },
        { en: 'Genki', vi: 'Năng động, tràn đầy năng lượng' },
        { en: 'Himedere', vi: 'Kiêu kỳ, thích được chiều như công chúa' },
        { en: 'Kamidere', vi: 'Tự tin thái quá, thích làm chủ' },
        { en: 'Bokukko', vi: 'Cô gái dùng ngôn từ nam tính' },
        { en: 'Onee-san', vi: 'Mẫu chị gái dịu dàng, chín chắn' },
        { en: 'MILF', vi: 'Phụ nữ trưởng thành quyến rũ' },
        { en: 'Mature Woman', vi: 'Phụ nữ chững chạc' },
        { en: 'Office Lady (OL)', vi: 'Nữ nhân viên văn phòng' },
        { en: 'Boss Lady', vi: 'Nữ sếp quyền lực' },
        { en: 'Housewife', vi: 'Bà nội trợ' },
        { en: 'Widow', vi: 'Góa phụ' },
        { en: 'Maid', vi: 'Hầu gái' },
        { en: 'Nurse', vi: 'Nữ y tá' },
        { en: 'Female Doctor', vi: 'Nữ bác sĩ' },
        { en: 'Female Knight', vi: 'Nữ hiệp sĩ' },
        { en: 'Princess', vi: 'Công chúa' },
        { en: 'Queen', vi: 'Nữ hoàng' },
        { en: 'Sorceress / Witch', vi: 'Nữ phù thủy' },
        { en: 'Shrine Maiden (Miko)', vi: 'Vu nữ đền thờ Nhật' },
        { en: 'Nun', vi: 'Nữ tu sĩ' },
        { en: 'Idol', vi: 'Thần tượng âm nhạc' },
        { en: 'Actress', vi: 'Nữ diễn viên' },
        { en: 'Model', vi: 'Người mẫu' },
        { en: 'Athlete', vi: 'Nữ vận động viên' },
        { en: 'Tomboy', vi: 'Cô gái cá tính mạnh mẽ' },
        { en: 'Gyaru', vi: 'Cô gái sành điệu phóng khoáng' },
        { en: 'Goth Girl', vi: 'Cô gái phong cách Gothic' },
        { en: 'Emo Girl', vi: 'Cô gái phong cách Emo' },
        { en: 'Shy Girl', vi: 'Cô gái rụt rè' },
        { en: 'Nerd / Geek', vi: 'Cô gái mọt sách / Mê công nghệ' },
        { en: 'Senpai / Senior', vi: 'Đàn chị' },
        { en: 'Streamer / VTuber', vi: 'Nữ phát sóng trực tuyến' },
        { en: 'Coworker', vi: 'Nữ đồng nghiệp' },
        { en: 'Landlady', vi: 'Bà chủ nhà trọ' },
        { en: 'Bartender', vi: 'Nữ pha chế' },
        { en: 'Virgin', vi: 'Trinh nữ' },
        { en: 'Single Mother', vi: 'Mẹ đơn thân' },
        { en: 'Female Teacher', vi: 'Nữ giáo viên' },
        { en: 'Secretary', vi: 'Nữ thư ký' },
        { en: 'Ninja / Kunoichi', vi: 'Nữ nhẫn giả (Kunoichi)' },
        { en: 'Policewoman', vi: 'Nữ cảnh sát' },
        { en: 'Soldier / Mercenary', vi: 'Nữ quân nhân / Lính đánh thuê' },
        { en: 'Ojou-sama (Rich Lady)', vi: 'Tiểu thư nhà giàu' },
        { en: 'Sukeban / Delinquent Girl', vi: 'Nữ quái / Cô gái bất hảo' },
        { en: 'Fitness / Yoga Instructor', vi: 'Huấn luyện viên thể hình / Yoga' },
        { en: 'Cheerleader', vi: 'Nữ cổ động viên' },
        { en: 'Adventurer / Mage', vi: 'Nữ mạo hiểm giả / Pháp sư' },
        { en: 'Imouto (Little Sister)', vi: 'Em gái nhỏ nhắn dễ thương' },
        { en: 'Gal / Kogal', vi: 'Nữ sinh sành điệu năng động' },
        { en: 'Class Representative', vi: 'Lớp trưởng gương mẫu' },
        { en: 'Student Council President', vi: 'Hội trưởng hội học sinh' },
        { en: 'Childhood Friend (Female)', vi: 'Bạn thanh mai trúc mã nữ' },
        { en: 'Married Woman (Hitozuma)', vi: 'Phụ nữ đã có chồng' },
        { en: 'Divorced Woman', vi: 'Phụ nữ đã ly hôn' },
        { en: 'Part-timer / Clerk', vi: 'Nhân viên bán thời gian' },
        { en: 'Magical Girl', vi: 'Thiếu nữ phép thuật' },
        { en: 'Valkyrie / Goddess Warrior', vi: 'Nữ chiến thần' },
        { en: 'Twin Sisters', vi: 'Chị em sinh đôi' },
        { en: 'Cousin', vi: 'Chị / Em họ' },
        { en: 'Best Friend\'s Mother', vi: 'Mẹ của bạn thân' },
        { en: 'Best Friend\'s Sister', vi: 'Chị / Em gái của bạn thân' },
        { en: 'Childhood Friend\'s Mother', vi: 'Mẹ của bạn thanh mai trúc mã' },
        { en: 'Cleric / Healer', vi: 'Nữ tu sĩ trị thương / Pháp sư hồi máu' },
        { en: 'Celebrity / Pop Star', vi: 'Người nổi tiếng / Ngôi sao' },
        { en: 'Saintess', vi: 'Thánh nữ' },
        { en: 'Demon Queen', vi: 'Ma nữ vương' },
        { en: 'Female Pirate / Bandit', vi: 'Nữ hải tặc / Sơn tặc' },
        { en: 'Female Assassin / Spy', vi: 'Nữ sát thủ / Điệp viên' },
        { en: 'Guild Receptionist', vi: 'Nữ tiếp tân hội mạo hiểm giả' },
        { en: 'Noblewoman / Madam', vi: 'Quý bà thượng lưu' },
      ],
    },
    {
      id: 'species',
      label: '8. Chủng tộc',
      fullLabel: '8. Chủng tộc & Sinh vật kỳ ảo (Races & Fantasy Species)',
      items: [
        { en: 'Human', vi: 'Con người' },
        { en: 'Elf', vi: 'Tiên tộc' },
        { en: 'Dark Elf', vi: 'Tiên tộc bóng tối' },
        { en: 'High Elf', vi: 'Tiên tộc thượng đẳng' },
        { en: 'Demon', vi: 'Ác quỷ / Ma tộc' },
        { en: 'Succubus', vi: 'Mị ma nữ' },
        { en: 'Incubus', vi: 'Mị ma nam' },
        { en: 'Angel', vi: 'Thiên thần' },
        { en: 'Fallen Angel', vi: 'Thiên thần sa ngã' },
        { en: 'Vampire', vi: 'Ma cà rồng' },
        { en: 'Werewolf', vi: 'Người sói' },
        { en: 'Kemonomimi', vi: 'Người có tai và đuôi thú' },
        { en: 'Catgirl (Nekomimi)', vi: 'Miêu nữ / Tai mèo' },
        { en: 'Foxgirl (Kitsune)', vi: 'Hồ ly / Tai cáo' },
        { en: 'Wolfgirl', vi: 'Lang nữ / Tai sói' },
        { en: 'Bunnygirl', vi: 'Thỏ nữ' },
        { en: 'Cowgirl (Ushimusume)', vi: 'Ngưu nữ / Tai bò' },
        { en: 'Dragonkin', vi: 'Long nhân / Tộc rồng' },
        { en: 'Lamia', vi: 'Mỹ nhân đuôi rắn' },
        { en: 'Arachne', vi: 'Mỹ nhân thân nhện' },
        { en: 'Harpy', vi: 'Điểu nhân / Nửa người nửa chim' },
        { en: 'Mermaid / Siren', vi: 'Nàng tiên cá' },
        { en: 'Slime Girl', vi: 'Cô gái chất nhờn Slime' },
        { en: 'Centaur', vi: 'Nhân mã' },
        { en: 'Minotaur', vi: 'Đầu trâu mình người' },
        { en: 'Orc', vi: 'Chằn tinh Orc' },
        { en: 'Goblin', vi: 'Yêu tinh Goblin' },
        { en: 'Oni', vi: 'Quỷ sừng Nhật Bản' },
        { en: 'Ghost / Spirit', vi: 'Hồn ma / Linh hồn' },
        { en: 'Zombie', vi: 'Xác sống' },
        { en: 'Fairy', vi: 'Yêu tinh nhỏ có cánh' },
        { en: 'Dwarf', vi: 'Người lùn' },
        { en: 'Cyborg', vi: 'Người cơ khí nửa máy' },
        { en: 'Android / Robot', vi: 'Người máy nhân tạo' },
        { en: 'Alien', vi: 'Người ngoài hành tinh' },
        { en: 'Monster Girl', vi: 'Cô gái quái vật (tổng hợp)' },
        { en: 'Furry / Anthro', vi: 'Nhân thú lông xù (Furry)' },
        { en: 'Half-Elf', vi: 'Bán tiên tộc' },
        { en: 'Goddess / Deity', vi: 'Nữ thần / Thần linh' },
        { en: 'Undead / Lich', vi: 'Xác sống bất tử / Pháp sư xương' },
        { en: 'Alraune (Plant Girl)', vi: 'Mỹ nhân thực vật' },
        { en: 'Gorgon / Medusa', vi: 'Mỹ nhân tóc rắn' },
        { en: 'Dullahan', vi: 'Hiệp sĩ không đầu' },
        { en: 'Dog Girl (Inumimi)', vi: 'Khuyển nữ / Tai cún' },
        { en: 'Sheep Girl', vi: 'Cừu nữ' },
        { en: 'Tentacle Monster', vi: 'Quái vật xúc tu' },
        { en: 'Golem / Construct', vi: 'Người đá / Sinh vật nhân tạo' },
        { en: 'Spirit / Yokai', vi: 'Yêu quái dân gian Nhật Bản' },
        { en: 'Demi-human', vi: 'Bán nhân' },
        { en: 'Shark Girl / Fishgirl', vi: 'Mỹ nhân cá mập' },
        { en: 'Insect Girl', vi: 'Mỹ nhân côn trùng' },
        { en: 'Raccoon Girl (Tanuki)', vi: 'Nữ chồn Tanuki' },
        { en: 'Horse Girl (Umamusume)', vi: 'Mã nữ / Tai ngựa' },
        { en: 'Dryad / Forest Spirit', vi: 'Tinh linh rừng xanh' },
        { en: 'Homunculus / Artificial Human', vi: 'Người nhân tạo Homunculus' },
      ],
    },
    {
      id: 'appearance',
      label: '9. Ngoại hình',
      fullLabel: '9. Ngoại hình & Đặc trưng cơ thể (Physical Traits & Appearance)',
      items: [
        { en: 'Big Breasts', vi: 'Vòng một lớn' },
        { en: 'Huge Breasts', vi: 'Vòng một ngoại cỡ' },
        { en: 'Medium Breasts', vi: 'Vòng một vừa phải' },
        { en: 'Small Breasts', vi: 'Vòng một nhỏ' },
        { en: 'Flat Chest', vi: 'Ngực phẳng' },
        { en: 'Curvy / Voluptuous', vi: 'Thân hình đồng hồ cát / Đầy đặn' },
        { en: 'Slim / Petite', vi: 'Thân hình mảnh mai / Nhỏ nhắn' },
        { en: 'Athletic / Fit', vi: 'Thân hình săn chắc thể thao' },
        { en: 'Muscular Woman', vi: 'Phụ nữ cơ bắp' },
        { en: 'Chubby / BBW', vi: 'Thân hình mũm mĩm' },
        { en: 'Tall Woman', vi: 'Phụ nữ cao ráo' },
        { en: 'Short Woman', vi: 'Phụ nữ dáng thấp' },
        { en: 'Long Hair', vi: 'Tóc dài' },
        { en: 'Short Hair', vi: 'Tóc ngắn' },
        { en: 'Twintails', vi: 'Tóc buộc hai chùm' },
        { en: 'Ponytail', vi: 'Tóc đuôi ngựa' },
        { en: 'Blonde Hair', vi: 'Tóc vàng' },
        { en: 'Black Hair', vi: 'Tóc đen' },
        { en: 'Redhead', vi: 'Tóc đỏ' },
        { en: 'Silver / White Hair', vi: 'Tóc bạc / Trắng' },
        { en: 'Pink Hair', vi: 'Tóc hồng' },
        { en: 'Blue Hair', vi: 'Tóc xanh dương' },
        { en: 'Heterochromia', vi: 'Mắt hai màu' },
        { en: 'Glasses (Megane)', vi: 'Đeo kính' },
        { en: 'Tanned Skin', vi: 'Da rám nắng' },
        { en: 'Dark Skin', vi: 'Da ngăm / Da màu' },
        { en: 'Pale Skin', vi: 'Da trắng sứ' },
        { en: 'Freckles', vi: 'Tàn nhang' },
        { en: 'Tattoos', vi: 'Hình xăm' },
        { en: 'Piercings', vi: 'Khuyên cơ thể' },
        { en: 'Beauty Mark', vi: 'Nốt ruồi duyên' },
        { en: 'Fangs', vi: 'Răng nanh' },
        { en: 'Pointed Ears', vi: 'Tai nhọn' },
        { en: 'Horns', vi: 'Có sừng' },
        { en: 'Wings', vi: 'Có cánh' },
        { en: 'Big Ass', vi: 'Vòng ba lớn' },
        { en: 'Thick Thighs', vi: 'Đùi mật ong đầy đặn' },
        { en: 'Shortstack', vi: 'Dáng thấp nhưng đường cong nảy nở' },
        { en: 'Abs / Six-Pack', vi: 'Cơ bụng săn chắc' },
        { en: 'Brunette / Brown Hair', vi: 'Tóc nâu' },
        { en: 'Green Hair', vi: 'Tóc xanh lá' },
        { en: 'Purple Hair', vi: 'Tóc tím' },
        { en: 'Wet / Oiled Skin', vi: 'Da ướt nước / Bóng dầu' },
        { en: 'Nipple Piercing', vi: 'Khuyên nhũ hoa' },
        { en: 'Pubic Hair', vi: 'Lông tự nhiên' },
        { en: 'Shaved / Smooth', vi: 'Nhẵn mịn' },
        { en: 'Wide Hips', vi: 'Hông nở quyến rũ' },
        { en: 'Long Tongue', vi: 'Lưỡi dài' },
        { en: 'Blush / Flushed Face', vi: 'Đỏ mặt ngượng ngùng' },
        { en: 'Heart Eyes', vi: 'Mắt hình trái tim khi kích thích' },
        { en: 'Drooling', vi: 'Chảy nước miếng gợi cảm' },
        { en: 'Tanlines', vi: 'Vết rám nắng / Vệt đồ bơi' },
        { en: 'Ahoge', vi: 'Chỏm tóc ngố đáng yêu' },
        { en: 'Hairy Armpits', vi: 'Lông vùng dưới cánh tay' },
        { en: 'Pregnant Belly', vi: 'Bụng bầu' },
      ],
    },
    {
      id: 'outfits',
      label: '10. Trang phục',
      fullLabel: '10. Trang phục & Phụ kiện (Outfits, Clothing & Accessories)',
      items: [
        { en: 'Lingerie', vi: 'Nội y ren gợi cảm' },
        { en: 'Swimsuit', vi: 'Đồ bơi' },
        { en: 'Bikini', vi: 'Đồ bơi hai mảnh' },
        { en: 'Microbikini', vi: 'Bikini siêu nhỏ' },
        { en: 'One-piece Swimsuit', vi: 'Đồ bơi liền thân' },
        { en: 'Maid Outfit', vi: 'Trang phục hầu gái' },
        { en: 'Nurse Uniform', vi: 'Đồng phục y tá' },
        { en: 'Office Suit', vi: 'Đồ vest công sở' },
        { en: 'Kimono', vi: 'Kimono truyền thống' },
        { en: 'Yukata', vi: 'Yukata mùa hè' },
        { en: 'Cheongsam / Qipao', vi: 'Sườn xám' },
        { en: 'Wedding Dress', vi: 'Váy cưới' },
        { en: 'Evening Gown', vi: 'Đầm dạ hội' },
        { en: 'Casual Wear', vi: 'Trang phục thường ngày' },
        { en: 'Sportswear', vi: 'Đồ thể thao' },
        { en: 'Gym Clothes', vi: 'Đồ tập gym' },
        { en: 'Yoga Pants', vi: 'Quần tập yoga bó sát' },
        { en: 'Bunny Suit', vi: 'Đồ thỏ phục vụ' },
        { en: 'Bodysuit', vi: 'Trang phục bó sát toàn thân' },
        { en: 'Catsuit', vi: 'Đồ bó da / Cao su toàn thân' },
        { en: 'Latex / Leather', vi: 'Trang phục chất liệu cao su / da' },
        { en: 'Armor', vi: 'Áo giáp chiến đấu' },
        { en: 'Bikini Armor', vi: 'Áo giáp gợi cảm' },
        { en: 'Witch Hat', vi: 'Mũ phù thủy' },
        { en: 'Stockings', vi: 'Tất dài' },
        { en: 'Thigh-highs', vi: 'Tất cao quá gối' },
        { en: 'Pantyhose', vi: 'Quần tất mỏng' },
        { en: 'Fishnets', vi: 'Tất lưới' },
        { en: 'Garter Belt', vi: 'Dây nịt tất' },
        { en: 'High Heels', vi: 'Giày cao gót' },
        { en: 'Boots', vi: 'Giày bốt' },
        { en: 'Choker', vi: 'Vòng cổ ôm sát' },
        { en: 'Collar', vi: 'Vòng cổ khóa' },
        { en: 'Gloves', vi: 'Găng tay' },
        { en: 'Apron', vi: 'Tạp dề' },
        { en: 'School Uniform', vi: 'Đồng phục học sinh' },
        { en: 'Cheerleader Outfit', vi: 'Trang phục cổ động viên' },
        { en: 'Tracksuit / Bloomers', vi: 'Đồ thể dục học đường / Quần bloomer' },
        { en: 'Naked Apron', vi: 'Tạp dề khỏa thân' },
        { en: 'Oversized Shirt', vi: 'Áo sơ mi rộng giấu quần' },
        { en: 'Virgin Killer Sweater', vi: 'Áo len hở lưng gợi cảm' },
        { en: 'Miniskirt', vi: 'Chân váy siêu ngắn' },
        { en: 'Ripped Clothes', vi: 'Quần áo rách tả tơi' },
        { en: 'Pasties', vi: 'Miếng dán che nhũ hoa' },
        { en: 'Sailor Uniform', vi: 'Đồng phục thủy thủ' },
        { en: 'Blazer Uniform', vi: 'Đồng phục áo vest học đường' },
        { en: 'Open Shirt', vi: 'Áo sơ mi mở cúc' },
        { en: 'No Bra', vi: 'Không mặc áo ngực' },
        { en: 'No Panties', vi: 'Không mặc nội y dưới' },
        { en: 'Crotchless Panties', vi: 'Nội y xẻ đáy' },
        { en: 'Sunglasses / Visor', vi: 'Kính râm / Phụ kiện mắt' },
        { en: 'Ribbon / Hairpin', vi: 'Nơ cài tóc' },
        { en: 'Oversized Hoodie', vi: 'Áo hoodie rộng giấu quần' },
        { en: 'Leotard', vi: 'Trang phục liền thân khoét cao' },
        { en: 'Sukumizu (School Swimsuit)', vi: 'Đồ bơi học đường Nhật Bản' },
        { en: 'Miko Outfit', vi: 'Trang phục vu nữ đền thờ' },
        { en: 'Nun Habit', vi: 'Trang phục nữ tu sĩ' },
        { en: 'Knit Sweater Dress', vi: 'Váy len ôm sát cơ thể' },
        { en: 'Torn Stockings', vi: 'Tất rách gợi cảm' },
      ],
    },
    {
      id: 'relationships',
      label: '11. Tình cảm',
      fullLabel: '11. Mối quan hệ & Động lực tình cảm (Relationships & Dynamics)',
      items: [
        { en: 'Vanilla', vi: 'Tình cảm thuần khiết, nhẹ nhàng' },
        { en: 'Pure Love', vi: 'Tình yêu trong sáng' },
        { en: 'True Love', vi: 'Tình yêu đích thực' },
        { en: 'Slow Burn', vi: 'Phát triển tình cảm chậm rãi' },
        { en: 'Friends to Lovers', vi: 'Từ bạn thân thành người yêu' },
        { en: 'Enemies to Lovers', vi: 'Từ kẻ thù thành người yêu' },
        { en: 'Rivals to Lovers', vi: 'Từ đối thủ thành người yêu' },
        { en: 'Forbidden Love', vi: 'Tình yêu bị ngăn cấm' },
        { en: 'Secret Relationship', vi: 'Mối quan hệ bí mật' },
        { en: 'Arranged Marriage', vi: 'Hôn nhân sắp đặt' },
        { en: 'Fake Dating', vi: 'Hẹn hò giả' },
        { en: 'Love Triangle', vi: 'Tình tay ba' },
        { en: 'Harem', vi: 'Một nam nhiều nữ' },
        { en: 'Reverse Harem', vi: 'Một nữ nhiều nam' },
        { en: 'Polyamory', vi: 'Tình yêu đa ái đồng thuận' },
        { en: 'Open Relationship', vi: 'Mối quan hệ mở' },
        { en: 'Monogamy', vi: 'Chung thủy một vợ một chồng' },
        { en: "Yuri / Girls' Love", vi: 'Tình yêu đồng tính nữ' },
        { en: "Yaoi / Boys' Love", vi: 'Tình yêu đồng tính nam' },
        { en: 'Bisexual', vi: 'Song tính' },
        { en: 'Futanari', vi: 'Nhân vật lưỡng tính (Futanari)' },
        { en: 'Master / Servant', vi: 'Chủ nhân và người hầu' },
        { en: 'Boss / Subordinate', vi: 'Sếp và cấp dưới' },
        { en: 'Professor / College Student', vi: 'Giảng viên và sinh viên đại học' },
        { en: 'Landlord / Tenant', vi: 'Chủ nhà và người thuê trọ' },
        { en: 'Neighbors', vi: 'Hàng xóm láng giềng' },
        { en: 'Roommates', vi: 'Bạn cùng phòng' },
        { en: 'Childhood Friends', vi: 'Thanh mai trúc mã' },
        { en: 'Ex-lovers', vi: 'Người yêu cũ' },
        { en: 'Married Couple', vi: 'Vợ chồng đã kết hôn' },
        { en: 'NTR (Netorare)', vi: 'Cắm sừng / Bị cướp người yêu' },
        { en: 'Netori', vi: 'Đi cướp người yêu của người khác' },
        { en: 'Netorase', vi: 'Chia sẻ bạn đời có đồng thuận' },
        { en: 'Cheating / Infidelity', vi: 'Ngoại tình' },
        { en: 'Mind Break', vi: 'Sụp đổ tâm lý' },
        { en: 'Step-Mother', vi: 'Mẹ kế' },
        { en: 'Step-Sister', vi: 'Chị / Em gái kế' },
        { en: 'Step-Daughter', vi: 'Con gái riêng của vợ / chồng' },
        { en: 'Aunt / Nephew', vi: 'Dì / Cô và cháu trai' },
        { en: 'Doctor / Patient', vi: 'Bác sĩ và bệnh nhân' },
        { en: 'Stranger / One-Night Stand', vi: 'Người lạ / Tình một đêm' },
        { en: 'Sugar Daddy / Sugar Baby', vi: 'Bao nuôi / Quan hệ đổi chác' },
        { en: 'Cuckold / Cuckquean', vi: 'Chứng kiến bạn đời thân mật với người khác' },
        { en: 'Sibling Rivalry', vi: 'Cạnh tranh giữa các chị em' },
        { en: 'Guardian / Ward', vi: 'Người giám hộ và người được nuôi dưỡng' },
        { en: 'Trainer / Trainee', vi: 'Người hướng dẫn và thực tập sinh' },
        { en: 'Blackmailer / Victim', vi: 'Kẻ uy hiếp và nạn nhân' },
        { en: 'Frenemies', vi: 'Vừa là bạn vừa là đối thủ' },
        { en: 'Unrequited Love', vi: 'Tình đơn phương' },
        { en: 'Mother / Son', vi: 'Mẹ và con trai' },
        { en: 'Brother / Sister', vi: 'Anh trai và em gái' },
        { en: 'Older Sister / Younger Brother', vi: 'Chị gái và em trai' },
        { en: 'Step-Father', vi: 'Bố dượng' },
      ],
    },
    {
      id: 'nsfw',
      label: '12. Nội dung 18+',
      fullLabel: '12. Nội dung 18+ & Hành động phổ biến (Adult / NSFW Content & Acts)',
      items: [
        { en: 'Softcore', vi: '18+ mức độ nhẹ / Gợi cảm' },
        { en: 'Hardcore', vi: '18+ mức độ nặng / Trực diện' },
        { en: 'Ecchi', vi: 'Hài hước gợi cảm nhẹ' },
        { en: 'Fanservice', vi: 'Cảnh chiều lòng người chơi' },
        { en: 'Nudity', vi: 'Khỏa thân' },
        { en: 'Teasing', vi: 'Trêu chọc kích thích' },
        { en: 'Foreplay', vi: 'Màn dạo đầu' },
        { en: 'Kissing', vi: 'Hôn sâu' },
        { en: 'Fondling', vi: 'Vuốt ve đụng chạm' },
        { en: 'Handjob', vi: 'Kích thích bằng tay' },
        { en: 'Footjob', vi: 'Kích thích bằng chân' },
        { en: 'Paizuri (Titjob)', vi: 'Kích thích bằng ngực' },
        { en: 'Oral Sex', vi: 'Quan hệ bằng miệng' },
        { en: 'Blowjob', vi: 'Khẩu giao cho nam' },
        { en: 'Cunnilingus', vi: 'Khẩu giao cho nữ' },
        { en: '69 Position', vi: 'Tư thế 69' },
        { en: 'Vaginal Sex', vi: 'Quan hệ truyền thống' },
        { en: 'Anal Sex', vi: 'Quan hệ cửa sau' },
        { en: 'Intercrural (Thighjob)', vi: 'Kích thích bằng đùi' },
        { en: 'Fingering', vi: 'Kích thích bằng ngón tay' },
        { en: 'Masturbation', vi: 'Tự sướng' },
        { en: 'Mutual Masturbation', vi: 'Tự sướng cùng nhau' },
        { en: 'Creampie', vi: 'Xuất tinh bên trong' },
        { en: 'Facial', vi: 'Xuất tinh lên mặt' },
        { en: 'Bukkake', vi: 'Xuất tinh tập thể' },
        { en: 'Swallowing', vi: 'Nuốt tinh dịch' },
        { en: 'Threesome (FFM)', vi: 'Quan hệ ba người (2 nữ 1 nam)' },
        { en: 'Threesome (MMF)', vi: 'Quan hệ ba người (2 nam 1 nữ)' },
        { en: 'Foursome', vi: 'Quan hệ bốn người' },
        { en: 'Orgy / Group Sex', vi: 'Quan hệ tập thể' },
        { en: 'Gangbang', vi: 'Nhiều người cùng một mục tiêu' },
        { en: 'Missionary', vi: 'Tư thế truyền giáo' },
        { en: 'Doggy Style', vi: 'Tư thế từ phía sau' },
        { en: 'Cowgirl Position', vi: 'Tư thế nữ ở trên' },
        { en: 'Reverse Cowgirl', vi: 'Tư thế nữ ở trên quay lưng' },
        { en: 'Mating Press', vi: 'Tư thế ép sát mạnh' },
        { en: 'Standing Sex', vi: 'Quan hệ tư thế đứng' },
        { en: 'Exhibitionism', vi: 'Thích phô bày cơ thể' },
        { en: 'Voyeurism', vi: 'Nhìn trộm' },
        { en: 'Public Sex', vi: 'Quan hệ nơi công cộng' },
        { en: 'Groping', vi: 'Sờ soạng / Bóp ngực mông' },
        { en: 'Prostitution / Escort', vi: 'Mại dâm / Dịch vụ tiếp khách' },
        { en: 'Deepthroat', vi: 'Khẩu giao sâu cổ họng' },
        { en: 'Rimjob (Analingus)', vi: 'Khẩu giao cửa sau' },
        { en: 'Double Penetration (DP)', vi: 'Quan hệ hai đường cùng lúc' },
        { en: 'Facesitting', vi: 'Ngồi lên mặt' },
        { en: 'Tribadism / Scissoring', vi: 'Cọ xát đồng tính nữ' },
        { en: 'Striptease', vi: 'Múa thoát y' },
        { en: 'Gloryhole', vi: 'Quan hệ qua lỗ tường' },
        { en: 'Somnophilia (Sleeping)', vi: 'Lén thân mật khi đang ngủ' },
        { en: 'Intoxicated / Drunk', vi: 'Thân mật khi say rượu' },
        { en: 'Breast Sucking / Nipple Play', vi: 'Kích thích vòng một' },
        { en: 'Dry Humping / Grinding', vi: 'Cọ xát bên ngoài trang phục' },
        { en: 'Outercourse', vi: 'Thân mật bên ngoài không xâm nhập' },
        { en: 'Clothed Sex', vi: 'Thân mật khi vẫn mặc quần áo' },
        { en: 'Shower / Bath Sex', vi: 'Thân mật trong phòng tắm / bồn tắm' },
        { en: 'Poolside Sex', vi: 'Thân mật bên hồ bơi' },
        { en: 'Office Sex', vi: 'Thân mật tại văn phòng' },
        { en: 'Morning Sex', vi: 'Thân mật buổi sáng khi thức dậy' },
        { en: 'Massage / Oil Play', vi: 'Massage / Dầu bôi trơn' },
        { en: 'Cum on Body', vi: 'Xuất tinh lên cơ thể' },
        { en: 'Cum in Mouth', vi: 'Xuất tinh trong miệng' },
        { en: 'Anal Creampie', vi: 'Xuất tinh cửa sau' },
        { en: 'Chikan / Public Groping', vi: 'Sàm sỡ nơi công cộng / Tàu điện' },
        { en: 'Squirting / Female Ejaculation', vi: 'Phun trào cực khoái' },
        { en: 'Breastfeeding / Lactation Play', vi: 'Bú sữa / Chơi với sữa mẹ' },
        { en: 'Car Sex', vi: 'Thân mật trong ô tô' },
        { en: 'Outdoor / Forest Sex', vi: 'Thân mật ngoài trời / Trong rừng' },
        { en: 'POV Sex', vi: 'Cảnh 18+ góc nhìn trực diện' },
        { en: 'POV', vi: 'Góc nhìn trực diện nhân vật chính' },
        { en: 'Internal View', vi: 'Góc nhìn xuyên thấu bên trong khi thân mật' },
        { en: 'Group', vi: 'Quan hệ nhóm / Đông người' },
      ],
    },
    {
      id: 'fetish',
      label: '13. Fetish',
      fullLabel: '13. Sở thích đặc thù & Fetish (Fetishes & Kinks)',
      items: [
        { en: 'BDSM', vi: 'Bạo dâm / Khổ dâm' },
        { en: 'Bondage', vi: 'Trói buộc' },
        { en: 'Shibari', vi: 'Nghệ thuật trói dây Nhật Bản' },
        { en: 'Femdom', vi: 'Nữ giới thống trị' },
        { en: 'Maledom', vi: 'Nam giới thống trị' },
        { en: 'Submission', vi: 'Phục tùng hoàn toàn' },
        { en: 'Spanking', vi: 'Đánh mông' },
        { en: 'Blindfold', vi: 'Bịt mắt' },
        { en: 'Gag', vi: 'Bịt miệng' },
        { en: 'Handcuffs', vi: 'Còng tay' },
        { en: 'Leash / Petplay', vi: 'Xích cổ / Đóng vai thú cưng' },
        { en: 'Humiliation', vi: 'Sỉ nhục kích thích' },
        { en: 'Praise Kink', vi: 'Thích được khen ngợi khi thân mật' },
        { en: 'Dirty Talk', vi: 'Nói lời táo bạo kích thích' },
        { en: 'Roleplay', vi: 'Nhập vai tình huống' },
        { en: 'Cosplay', vi: 'Hóa trang nhân vật' },
        { en: 'Uniform Fetish', vi: 'Đam mê đồng phục' },
        { en: 'Foot Fetish', vi: 'Đam mê bàn chân' },
        { en: 'Leg Fetish', vi: 'Đam mê đôi chân' },
        { en: 'Stockings Fetish', vi: 'Đam mê tất chân' },
        { en: 'Lactation', vi: 'Tiết sữa' },
        { en: 'Pregnancy', vi: 'Mang thai' },
        { en: 'Breeding', vi: 'Thích cảm giác thụ thai' },
        { en: 'Aphrodisiac', vi: 'Thuốc kích dục' },
        { en: 'Hypnosis', vi: 'Thôi miên' },
        { en: 'Mind Control', vi: 'Điều khiển tâm trí' },
        { en: 'Time Stop', vi: 'Ngưng đọng thời gian' },
        { en: 'Transformation', vi: 'Biến hình / Biến đổi cơ thể' },
        { en: 'Size Difference', vi: 'Chênh lệch kích thước cơ thể' },
        { en: 'Monster Sex', vi: 'Quan hệ với quái vật' },
        { en: 'Tentacles', vi: 'Xúc tu' },
        { en: 'Sex Toys', vi: 'Đồ chơi người lớn' },
        { en: 'Vibrator', vi: 'Máy rung' },
        { en: 'Ahegao', vi: 'Biểu cảm cực khoái trợn mắt' },
        { en: 'Sweat / Perspiration', vi: 'Mồ hôi gợi cảm' },
        { en: 'Possession / Body Jacking', vi: 'Chiếm hữu thân xác' },
        { en: 'X-Ray / Cross-Section', vi: 'Góc nhìn xuyên thấu bên trong' },
        { en: 'Body Writing', vi: 'Viết chữ / Đánh dấu lên cơ thể' },
        { en: 'Brainwashing', vi: 'Tẩy não thay đổi nhận thức' },
        { en: 'Rough Sex', vi: 'Quan hệ thô bạo / Mạnh bạo' },
        { en: 'Nymphomania', vi: 'Cuồng dâm / Ham muốn vô độ' },
        { en: 'Armpit Fetish', vi: 'Đam mê vùng dưới cánh tay' },
        { en: 'Giantess / Shrinking', vi: 'Người khổng lồ / Thu nhỏ cơ thể' },
        { en: 'Stomach Bulge', vi: 'Biến dạng bụng khi thân mật' },
        { en: 'Eavesdropping / Peeping', vi: 'Nghe lén / Nhìn trộm qua khe cửa' },
        { en: 'Exhibitionist / Public Risk', vi: 'Nguy cơ bị phát hiện nơi đông người' },
        { en: 'Hypnosis App', vi: 'Ứng dụng thôi miên' },
        { en: 'Oviposition / Egg Laying', vi: 'Đẻ trứng (Quái vật / Xúc tu)' },
        { en: 'Parasite', vi: 'Ký sinh trùng' },
        { en: 'Common Sense Alteration', vi: 'Thay đổi lẽ thường / Bẻ cong nhận thức' },
        { en: 'Chastity Device / Belt', vi: 'Đai trinh tiết / Khóa kiểm soát' },
        { en: 'Moral Degeneration', vi: 'Suy đồi đạo đức / Mất liêm sỉ' },
        { en: 'Scat', vi: 'Chất thải (Scat)' },
        { en: 'Watersports / Pissing', vi: 'Tắm vàng / Nước tiểu (Watersports)' },
      ],
    },
    {
      id: 'technical',
      label: '14. Nền tảng & Kỹ thuật',
      fullLabel: '14. Trạng thái, Nền tảng & Kỹ thuật (Status, Platforms, Engines & Technical)',
      items: [
        { en: 'Completed', vi: 'Đã hoàn thành' },
        { en: 'Ongoing / In Development', vi: 'Đang phát triển' },
        { en: 'Work in Progress (WIP)', vi: 'Đang thực hiện dở dang' },
        { en: 'Early Access', vi: 'Phát hành sớm' },
        { en: 'Full Release', vi: 'Phát hành đầy đủ' },
        { en: 'Abandoned', vi: 'Đã ngừng phát triển' },
        { en: 'On Hold', vi: 'Tạm hoãn' },
        { en: 'Demo / Prototype', vi: 'Bản chơi thử' },
        { en: 'Remake / Remaster', vi: 'Bản làm lại / Nâng cấp đồ họa' },
        { en: 'Sequel', vi: 'Phần tiếp theo' },
        { en: 'Prequel', vi: 'Phần tiền truyện' },
        { en: 'Spin-off', vi: 'Ngoại truyện' },
        { en: 'DLC / Expansion', vi: 'Bản mở rộng' },
        { en: 'Windows', vi: 'Hệ điều hành Windows' },
        { en: 'MacOS', vi: 'Hệ điều hành macOS' },
        { en: 'Linux', vi: 'Hệ điều hành Linux' },
        { en: 'Android', vi: 'Nền tảng Android' },
        { en: 'iOS', vi: 'Nền tảng iOS' },
        { en: 'Web / Browser', vi: 'Chơi trên trình duyệt' },
        { en: 'Offline', vi: 'Chơi ngoại tuyến' },
        { en: 'Online', vi: 'Chơi trực tuyến' },
        { en: 'Singleplayer', vi: 'Chơi đơn' },
        { en: 'Multiplayer', vi: 'Nhiều người chơi' },
        { en: 'Co-op', vi: 'Chơi phối hợp' },
        { en: 'MMO', vi: 'Trực tuyến nhiều người' },
        { en: 'Controller Support', vi: 'Hỗ trợ tay cầm' },
        { en: "Ren'Py", vi: "Động cơ Ren'Py" },
        { en: 'RPG Maker', vi: 'Động cơ RPG Maker' },
        { en: 'Unity', vi: 'Động cơ Unity' },
        { en: 'Unreal Engine', vi: 'Động cơ Unreal Engine' },
        { en: 'HTML5', vi: 'Nền tảng HTML5' },
        { en: 'QSP', vi: 'Động cơ Quest Soft Player' },
        { en: 'Wolf RPG Editor', vi: 'Động cơ Wolf RPG' },
        { en: 'Kirikiri', vi: 'Động cơ Kirikiri' },
        { en: 'Flash', vi: 'Nền tảng Flash cổ điển' },
        { en: 'Voiced (Full)', vi: 'Lồng tiếng toàn bộ' },
        { en: 'Voiced (Partial)', vi: 'Lồng tiếng một phần' },
        { en: 'Unvoiced', vi: 'Không có lồng tiếng' },
        { en: 'Japanese Audio', vi: 'Âm thanh tiếng Nhật' },
        { en: 'English Audio', vi: 'Âm thanh tiếng Anh' },
        { en: 'Uncensored', vi: 'Không che' },
        { en: 'Mosaic Censorship', vi: 'Che mờ dạng ô vuông' },
        { en: 'Decensor Patch', vi: 'Có bản vá gỡ che' },
        { en: 'Mod Support', vi: 'Hỗ trợ bản chỉnh sửa (Mod)' },
        { en: 'Cloud Save', vi: 'Lưu dữ liệu đám mây' },
        { en: 'Godot', vi: 'Động cơ Godot' },
        { en: 'TyranoBuilder', vi: 'Động cơ TyranoBuilder' },
        { en: 'NScripter / ONScripter', vi: 'Động cơ NScripter' },
        { en: 'VR Support', vi: 'Hỗ trợ kính thực tế ảo VR' },
        { en: 'Chinese Audio', vi: 'Âm thanh tiếng Trung' },
        { en: 'Korean Audio', vi: 'Âm thanh tiếng Hàn' },
        { en: 'Vietnamese Localized', vi: 'Bản Việt hóa' },
        { en: 'Machine Translated (MTL)', vi: 'Bản dịch máy tự động' },
        { en: 'JoiPlay Compatible', vi: 'Chơi được trên Android qua JoiPlay' },
        { en: 'Compressed / Repack', vi: 'Bản nén nhẹ dung lượng' },
        { en: 'English Translated', vi: 'Bản dịch tiếng Anh' },
        { en: 'ASMR / Binaural Audio', vi: 'Âm thanh ASMR / 3D cận tai' },
        { en: 'Free-to-Play', vi: 'Miễn phí hoàn toàn' },
        { en: 'All-Ages Version Available', vi: 'Có bản không 18+ (All-Ages)' },
        { en: 'Uncensored Patch Included', vi: 'Đã tích hợp sẵn bản gỡ che' },
        { en: 'Cheat Mod Included', vi: 'Tích hợp sẵn bảng Cheat / Mod' },
        { en: 'Walkthrough Included', vi: 'Kèm sẵn file hướng dẫn chơi' },
        { en: 'Save File Included', vi: 'Kèm file save mở khóa 100%' },
        { en: 'Steam / DLsite Official Release', vi: 'Bản phát hành chính thức Steam / DLsite' },
        { en: 'Censored', vi: 'Có che mờ' },
        { en: 'Japanese Game', vi: 'Game xuất xứ Nhật Bản' },
        { en: 'Western Game / AVN', vi: 'Game phương Tây' },
        { en: 'English Patch', vi: 'Có bản dịch tiếng Anh' },
        { en: 'DLsite', vi: 'Phát hành trên DLsite' },
        { en: 'Steam', vi: 'Phát hành trên Steam' },
        { en: 'Patreon', vi: 'Phát hành / Cập nhật qua Patreon' },
        { en: 'Android Port', vi: 'Bản chuyển thể cho Android' },
        { en: 'EroVNS', vi: 'Nhóm / Nguồn Việt hóa EroVNS' },
        { en: 'Cheat', vi: 'Có sẵn Cheat / Hỗ trợ chơi nhanh' },
        { en: 'GVNVH18', vi: 'Nhóm / Nguồn Việt hóa GVNVH18' },
        { en: 'AGVN', vi: 'Nhóm / Nguồn Việt hóa AGVN' },
        { en: 'GIN17+1', vi: 'Nhóm / Nguồn Việt hóa GIN17+1' },
      ],
    },
  ];

  // Fast O(1) lookup map (by normalized English or Vietnamese tag name) for hover meanings
  const TAG_MEANING_MAP = (() => {
    const map = new Map();
    const normKey = (s) => String(s || '').trim().toLowerCase();
    TAG_CATALOG.forEach((cat) => {
      cat.items.forEach((it) => {
        const entry = { en: it.en, vi: it.vi, catLabel: cat.label, fullLabel: cat.fullLabel };
        const enKey = normKey(it.en);
        if (!map.has(enKey)) map.set(enKey, entry);
        if (it.vi) {
          const viKey = normKey(it.vi);
          if (!map.has(viKey)) map.set(viKey, entry);
        }
      });
    });
    // Helpful aliases for earlier shorthand tags
    const aliases = [
      ['arpg', 'action rpg'],
      ['browser game', 'web / browser'],
      ['in development', 'ongoing / in development'],
      ['first person', 'first-person view'],
      ['third person', 'third-person view'],
      ['top down', 'top-down'],
      ['side scroller', 'side-scroller'],
      ['point & click', 'point-and-click'],
      ['point and click', 'point-and-click'],
      ['viet sub', 'vietnamese localized'],
      ['vietsub', 'vietnamese localized'],
      ['h-scene gallery', 'gallery mode'],
      ['cg gallery', 'gallery mode'],
      ['hand drawn', 'hand-drawn'],
      ['sci-fi', 'sci-fi'],
      ['hành động', 'action'],
      ['nhập vai', 'rpg'],
      ['phiêu lưu', 'adventure'],
      ['giải đố', 'puzzle'],
      ['kinh dị', 'horror'],
      ['nông trại', 'farming'],
      ['thư giãn', 'wholesome'],
      ['web game', 'web / browser'],
    ];
    aliases.forEach(([alias, target]) => {
      if (!map.has(alias) && map.has(target)) {
        map.set(alias, map.get(target));
      }
    });
    return map;
  })();

  const TAG_MEANING_NORM_MAP = (() => {
    const map = new Map();
    for (const entry of TAG_MEANING_MAP.values()) {
      const enN = normalizeSearchText(entry.en);
      if (enN && !map.has(enN)) map.set(enN, entry);
      if (entry.vi) {
        const viN = normalizeSearchText(entry.vi);
        if (viN && !map.has(viN)) map.set(viN, entry);
      }
    }
    return map;
  })();

  function getTagMeaning(tagText) {
    if (!tagText) return null;
    const key = String(tagText).trim().toLowerCase();
    if (TAG_MEANING_MAP.has(key)) return TAG_MEANING_MAP.get(key);
    const norm = normalizeSearchText(tagText);
    return TAG_MEANING_NORM_MAP.get(norm) || null;
  }

  function normalizeSearchText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function normalizeBatchKey(str) {
    return normalizeSearchText(str)
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '');
  }

  // Comprehensive lookup map for filtering pasted batches against the website's tag catalog (lazy-built)
  let _tagBatchLookupCache = null;

  function getTagBatchLookup() {
    if (_tagBatchLookupCache) return _tagBatchLookupCache;
    const map = new Map();
    const register = (keyStr, canonicalEn) => {
      const k = normalizeBatchKey(keyStr);
      if (k && !map.has(k)) map.set(k, canonicalEn);
    };

    TAG_CATALOG.forEach((cat) => {
      cat.items.forEach((it) => {
        register(it.en, it.en);
        if (it.vi) {
          register(it.vi, it.en);
          if (it.vi.includes('/')) {
            it.vi.split('/').forEach((part) => register(part, it.en));
          }
          const viParen = it.vi.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
          if (viParen) {
            register(viParen[1], it.en);
          }
        }

        // Register slash-separated parts: e.g. "Clicker / Idle" -> "clicker", "idle"
        if (it.en.includes('/')) {
          it.en.split('/').forEach((part) => register(part, it.en));
        }
        // Register base without parenthetical AND parenthetical inner alias: e.g. "Paizuri (Titjob)"
        const parenMatch = it.en.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
        if (parenMatch) {
          register(parenMatch[1], it.en);
          register(parenMatch[2], it.en);
        }
      });
    });

    // Common external site synonyms (F95 / Steam / itch.io / VNDB / DLsite)
    const externalAliases = [
      ['3dcg', 'CGI / 3D Render'],
      ['3d cg', 'CGI / 3D Render'],
      ['2dcg', 'Static CG'],
      ['2d cg', 'Static CG'],
      ['animated', 'Animated CG'],
      ['animation', 'Animated CG'],
      ['big tits', 'Big Breasts'],
      ['large breasts', 'Big Breasts'],
      ['big boobs', 'Big Breasts'],
      ['huge tits', 'Huge Breasts'],
      ['huge boobs', 'Huge Breasts'],
      ['small tits', 'Small Breasts'],
      ['small boobs', 'Small Breasts'],
      ['male mc', 'Male Protagonist'],
      ['female mc', 'Female Protagonist'],
      ['futa', 'Futanari'],
      ['corruption', 'Corruption System'],
      ['obedience', 'Obedience System'],
      ['affection', 'Affection System'],
      ['sanity', 'Sanity System'],
      ['vn', 'Visual Novel'],
      ['slg', 'SLG (Simulation)'],
      ['arpg', 'Action RPG'],
      ['jrpg', 'JRPG'],
      ['titfuck', 'Paizuri (Titjob)'],
      ['thighfuck', 'Intercrural (Thighjob)'],
      ['pov', 'First-person View'],
      ['first person', 'First-person View'],
      ['third person', 'Third-person View'],
      ['censored', 'Mosaic Censorship'],
      ['uncensored', 'Uncensored'],
      ['browser game', 'Web / Browser'],
      ['web game', 'Web / Browser'],
      ['rpgm', 'RPG Maker'],
      ['renpy', "Ren'Py"],
      ['hj', 'Handjob'],
      ['bj', 'Blowjob'],
      ['fj', 'Footjob'],
      ['group', 'Orgy / Group Sex'],
      ['threesome', 'Threesome (FFM)'],
      ['ffm', 'Threesome (FFM)'],
      ['mmf', 'Threesome (MMF)'],
      ['in development', 'Ongoing / In Development'],
      ['wip', 'Work in Progress (WIP)'],
      ['voiced', 'Voiced (Full)'],
      ['partial voice', 'Voiced (Partial)'],
      ['ntr', 'NTR (Netorare)'],
      ['netorare', 'NTR (Netorare)'],
      ['netori (寝取り)', 'Netori'],
      ['寝取り', 'Netori'],
      ['golden shower', 'Watersports / Pissing'],
      ['urophilia', 'Watersports / Pissing'],
      ['coprophagia', 'Scat'],
      ['gl', "Yuri / Girls' Love"],
      ['yuri', "Yuri / Girls' Love"],
      ['bl', "Yaoi / Boys' Love"],
      ['yaoi', "Yaoi / Boys' Love"],
      ['viet sub', 'Vietnamese Localized'],
      ['vietsub', 'Vietnamese Localized'],
      ['viet hoa', 'Vietnamese Localized'],
      ['h-scene gallery', 'Gallery Mode'],
      ['h scene gallery', 'Gallery Mode'],
      ['cg gallery', 'Gallery Mode'],
    ];
    externalAliases.forEach(([alias, canonical]) => register(alias, canonical));
    _tagBatchLookupCache = map;
    return map;
  }

  function parseAndFilterBatchTags(rawText) {
    const tokens = String(rawText || '')
      .split(/[\n,;|•\t]+/)
      .map((t) =>
        t
          .replace(/^[\s#*•\-–—]+/, '')
          .replace(/^\d+[.)]\s+/, '')
          .replace(/\s+/g, ' ')
          .trim()
      )
      .filter(Boolean);

    const matched = [];
    const matchedSeen = new Set();
    const skipped = [];
    const skippedSeen = new Set();

    // Also allow matching custom tags already saved on existing games
    const savedCustomMap = new Map();
    state.games.forEach((g) => {
      (g.tags || []).forEach((t) => {
        const k = normalizeBatchKey(t);
        if (k && !savedCustomMap.has(k)) savedCustomMap.set(k, t);
      });
    });

    const batchLookup = getTagBatchLookup();
    tokens.forEach((token) => {
      const k = normalizeBatchKey(token);
      if (!k) return;
      let found = batchLookup.get(k) || savedCustomMap.get(k);
      if (!found && token.includes('/')) {
        const subParts = token.split('/').map((s) => normalizeBatchKey(s)).filter(Boolean);
        for (const sp of subParts) {
          found = batchLookup.get(sp) || savedCustomMap.get(sp);
          if (found) break;
        }
      }
      if (!found && /\([^)]*\)/.test(token)) {
        const noParen = normalizeBatchKey(token.replace(/\([^)]*\)/g, ''));
        if (noParen) found = batchLookup.get(noParen) || savedCustomMap.get(noParen);
      }
      if (found) {
        const fk = found.toLowerCase();
        if (!matchedSeen.has(fk)) {
          matchedSeen.add(fk);
          matched.push(found);
        }
      } else {
        const sk = token.toLowerCase();
        if (!skippedSeen.has(sk)) {
          skippedSeen.add(sk);
          skipped.push(token);
        }
      }
    });

    return { matched, skipped };
  }

  // ---------- Utilities ----------
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isSafeRelativeMediaPath(value) {
    return typeof value === 'string' && /^media\/[A-Za-z0-9._-]+$/i.test(value.trim());
  }

  function sanitizeUrl(url, allowDataImage = false) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (allowDataImage && isSafeRelativeMediaPath(trimmed)) {
      return trimmed;
    }
    if (allowDataImage && /^data:image\/(png|jpeg|jpg|webp|gif|bmp|avif|svg\+xml);base64,/i.test(trimmed)) {
      return trimmed;
    }
    if (allowDataImage && /^data:image\/svg\+xml;utf8,/i.test(trimmed)) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
    } catch {
      return '';
    }
    return '';
  }

  function isGifImageSrc(src) {
    if (!src || typeof src !== 'string') return false;
    const s = src.trim();
    if (!s) return false;
    if (/^data:image\/gif\b/i.test(s)) return true;
    return /\.gif(?:[?#].*)?$/i.test(s);
  }

  function isVideoFile(file) {
    return Boolean(file && (file.type?.startsWith('video/') || /\.(mp4|webm|ogg|mov|m4v)$/i.test(file.name || '')));
  }

  function isVideoCoverSrc(src) {
    if (!src || typeof src !== 'string') return false;
    const s = src.trim();
    if (!s) return false;
    if (/^data:video\/(mp4|webm|ogg|quicktime|x-m4v);base64,/i.test(s)) return true;
    try {
      const parsed = new URL(s);
      return (
        (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
        /\.(mp4|webm|ogg|mov|m4v)$/i.test(parsed.pathname)
      );
    } catch {
      return /\.(mp4|webm|ogg|mov|m4v)(?:[?#].*)?$/i.test(s);
    }
  }

  function sanitizeCoverMediaUrl(url) {
    const safeImg = sanitizeUrl(url, true);
    if (safeImg) return safeImg;
    return sanitizeVideoUrl(url);
  }

  function resolveRenderableImageSrc(rawSrc) {
    return sanitizeCoverMediaUrl(rawSrc);
  }

  function fileToCoverMediaDataUrl(file) {
    if (isVideoFile(file)) {
      return file.size <= MAX_HIGH_RES_IMAGE_BYTES
        ? uploadMediaFileToVault(file).then((p) => p || fileToVideoDataUrl(file))
        : fileToVideoDataUrl(file);
    }
    return fileToGameMediaSrc(file);
  }

  function sanitizeVideoUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (isSafeRelativeMediaPath(trimmed) && /\.(mp4|webm|ogg|ogv|mov|m4v)$/i.test(trimmed)) {
      return trimmed;
    }
    if (/^data:video\/(mp4|webm|ogg|quicktime|x-m4v);base64,/i.test(trimmed)) {
      return trimmed;
    }
    return sanitizeUrl(trimmed, false);
  }

  function parseVideoSource(rawUrl) {
    const safe = sanitizeVideoUrl(rawUrl);
    if (!safe) return null;
    if (safe.startsWith('data:video/')) {
      return { kind: 'file', badge: 'Tệp máy', src: safe };
    }
    if (isSafeRelativeMediaPath(safe)) {
      return { kind: 'direct', badge: 'Video cục bộ', src: safe };
    }
    try {
      const parsed = new URL(safe, window.location.href);
      const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

      // YouTube
      let ytId = '';
      if (host === 'youtu.be') {
        ytId = parsed.pathname.slice(1).split('/')[0];
      } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        if (parsed.pathname === '/watch') {
          ytId = parsed.searchParams.get('v') || '';
        } else if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/embed/') || parsed.pathname.startsWith('/live/')) {
          ytId = parsed.pathname.split('/')[2] || '';
        }
      }
      if (/^[A-Za-z0-9_-]{11}$/.test(ytId)) {
        return {
          kind: 'youtube',
          badge: 'YouTube',
          videoId: ytId,
          embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}`,
          thumbUrl: `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`,
          src: safe,
        };
      }

      // Vimeo
      if (host === 'vimeo.com' || host === 'player.vimeo.com') {
        const seg = parsed.pathname.split('/').filter(Boolean).pop() || '';
        if (/^\d+$/.test(seg)) {
          return {
            kind: 'vimeo',
            badge: 'Vimeo',
            videoId: seg,
            embedUrl: `https://player.vimeo.com/video/${seg}`,
            src: safe,
          };
        }
      }

      // Direct video file URL
      if (/\.(mp4|webm|ogg|m4v|mov)(\?.*)?$/i.test(parsed.pathname)) {
        return { kind: 'direct', badge: 'Video MP4', src: safe };
      }

      return { kind: 'external', badge: getDomain(safe), src: safe };
    } catch {
      return null;
    }
  }

  function fileToVideoDataUrl(file) {
    const MAX_VIDEO_BYTES = 250 * 1024 * 1024;
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('video/')) {
        reject(new Error('Tệp không phải định dạng video hợp lệ.'));
        return;
      }
      if (file.size > MAX_VIDEO_BYTES) {
        reject(new Error('Video vượt quá 250MB. Vui lòng dùng link YouTube/MP4 hoặc clip ngắn hơn.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không thể đọc tệp video.'));
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  function getDomain(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }

  function generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return 'g_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function formatDate(ts) {
    if (!ts) return '—';
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  }

  function hashGradient(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }
    const palettes = [
      ['#312e81', '#0ea5e9'],
      ['#581c87', '#ec4899'],
      ['#064e3b', '#10b981'],
      ['#7c2d12', '#f59e0b'],
      ['#1e293b', '#6366f1'],
      ['#701a75', '#22d3ee'],
    ];
    const [c1, c2] = palettes[Math.abs(hash) % palettes.length];
    return `linear-gradient(135deg, ${c1}, ${c2})`;
  }

  function getInitials(title) {
    const words = String(title || 'GV').trim().split(/\s+/);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  function showToast(message, type = 'info') {
    const container = $('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = '0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  // ---------- Image Upload & Optimization ----------
  const MAX_HIGH_RES_IMAGE_BYTES = 250 * 1024 * 1024;

  async function uploadMediaFileToVault(fileOrBlob, fallbackName = 'image') {
    if (!isAdminMode() || !fileOrBlob || fileOrBlob.size > MAX_HIGH_RES_IMAGE_BYTES) return '';
    const fileName = fileOrBlob.name || fallbackName || 'image';
    const fileMime = fileOrBlob.type || '';
    try {
      const resp = await fetch('/api/vault/upload-media', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': fileMime || 'application/octet-stream',
          'X-Media-Mime': fileMime,
          'X-Media-Filename': encodeURIComponent(fileName),
        },
        body: fileOrBlob,
      });
      if (resp.status === 413) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData?.error || 'Ảnh vượt quá giới hạn 250 MB.');
      }
      if (resp.status === 401 || resp.status === 403) {
        const errData = await resp.json().catch(() => ({}));
        if (!adminAuthPromptVisible && typeof window._onAdminSessionLost === 'function') {
          window._onAdminSessionLost(errData?.error || 'Phiên Admin đã hết hạn hoặc bị khóa.');
        }
        throw new Error(errData?.error || 'Chưa đăng nhập Admin Local.');
      }
      if (!resp.ok) return '';
      const data = await resp.json().catch(() => null);
      if (data?.ok && isSafeRelativeMediaPath(data.path)) {
        return data.path;
      }
    } catch (err) {
      if (err?.message && (err.message.includes('250') || err.message.includes('Admin'))) throw err;
    }
    return '';
  }

  async function uploadDataUrlViaMediaEndpoint(dataUrl, baseName = 'media') {
    if (!isAdminMode() || !dataUrl || typeof dataUrl !== 'string' || !/^data:(?:image|video)\//i.test(dataUrl)) {
      return dataUrl;
    }
    if (/^data:image\/svg\+xml;utf8,/i.test(dataUrl)) return dataUrl;
    try {
      let blobOrFile = dataUrlToFile(dataUrl, baseName);
      if (!blobOrFile) {
        const r = await fetch(dataUrl);
        blobOrFile = await r.blob();
      }
      if (blobOrFile && blobOrFile.size > 0) {
        const uploaded = await uploadMediaFileToVault(blobOrFile, blobOrFile.name || baseName);
        if (uploaded) return uploaded;
      }
    } catch {
      // keep dataUrl fallback
    }
    return dataUrl;
  }

  async function externalizePendingMediaInGameObj(gameObj) {
    if (!isAdminMode() || !gameObj || typeof gameObj !== 'object') return;
    if (typeof gameObj.coverImage === 'string' && /^data:(?:image|video)\//i.test(gameObj.coverImage)) {
      const nextCover = await uploadDataUrlViaMediaEndpoint(gameObj.coverImage, 'cover');
      if (nextCover && nextCover !== gameObj.coverImage) {
        gameObj.coverImage = nextCover;
        if ($('gameIdInput')?.value === gameObj.id) {
          state.formCoverImage = nextCover;
        }
      }
    }
    if (Array.isArray(gameObj.gallery) && gameObj.gallery.length > 0) {
      let galleryUpdated = false;
      for (let i = 0; i < gameObj.gallery.length; i++) {
        const item = gameObj.gallery[i];
        if (typeof item === 'string' && /^data:image\//i.test(item)) {
          const nextItem = await uploadDataUrlViaMediaEndpoint(item, `gallery-${i + 1}`);
          if (nextItem && nextItem !== item) {
            gameObj.gallery[i] = nextItem;
            galleryUpdated = true;
          }
        }
      }
      if (galleryUpdated && $('gameIdInput')?.value === gameObj.id) {
        state.formGallery = [...gameObj.gallery];
      }
    }
    if (Array.isArray(gameObj.gameplayVideos) && gameObj.gameplayVideos.length > 0) {
      let videoUpdated = false;
      for (let i = 0; i < gameObj.gameplayVideos.length; i++) {
        const vid = gameObj.gameplayVideos[i];
        if (vid && typeof vid.url === 'string' && /^data:video\//i.test(vid.url)) {
          const nextUrl = await uploadDataUrlViaMediaEndpoint(vid.url, `video-${i + 1}`);
          if (nextUrl && nextUrl !== vid.url) {
            vid.url = nextUrl;
            videoUpdated = true;
          }
        }
      }
      if (videoUpdated && $('gameIdInput')?.value === gameObj.id) {
        state.formVideos = gameObj.gameplayVideos.map((v) => ({ ...v }));
      }
    }
  }

  async function fileToGameMediaSrc(file, options = {}) {
    const isGifFile = Boolean(file && (file.type === 'image/gif' || /\.gif$/i.test(file.name || '')));
    if (!file || (!file.type.startsWith('image/') && !isDroppedImageFile(file) && !isGifFile)) {
      throw new Error('Tệp không phải hình ảnh hợp lệ.');
    }
    if (file.size > MAX_HIGH_RES_IMAGE_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(1);
      throw new Error(`Ảnh quá lớn (${mb} MB). Giới hạn tối đa là 250 MB/ảnh.`);
    }
    const uploadedPath = await uploadMediaFileToVault(file);
    if (uploadedPath) return uploadedPath;
    return fileToOptimizedDataUrl(file, options.maxWidth || 1440, options.quality || 0.86, { preserveOriginal: true });
  }

  function fileToOptimizedDataUrl(file, maxWidth = 1440, quality = 0.86, options = {}) {
    return new Promise((resolve, reject) => {
      const preserveOriginal = Boolean(options && options.preserveOriginal);
      const isGifFile = Boolean(
        file && (file.type === 'image/gif' || /\.gif$/i.test(file.name || ''))
      );
      if (!file || (!file.type.startsWith('image/') && !isDroppedImageFile(file) && !isGifFile)) {
        reject(new Error('Tệp không phải hình ảnh hợp lệ.'));
        return;
      }
      if (file.size > MAX_HIGH_RES_IMAGE_BYTES) {
        const mb = (file.size / (1024 * 1024)).toFixed(1);
        reject(new Error(`Ảnh quá lớn (${mb} MB). Giới hạn tối đa là 250 MB/ảnh.`));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
      reader.onload = () => {
        const rawDataUrl = reader.result;
        if (preserveOriginal || isGifFile || file.type === 'image/svg+xml' || file.size < 250 * 1024) {
          resolve(rawDataUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(rawDataUrl);
        img.onload = () => {
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const outputType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
          const compressed = canvas.toDataURL(outputType, quality);
          resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
        };
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------- Unified Web Image & File Drag-Drop Helpers ----------
  function isDroppedImageFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith('image/')) return true;
    return /\.(png|jpe?g|webp|gif|bmp|avif|svg)$/i.test(file.name || '');
  }

  function unwrapExternalImageRedirectUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return '';
    const trimmed = rawUrl.trim();
    if (!trimmed) return '';
    if (/^data:image\//i.test(trimmed)) return trimmed;
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.toLowerCase();
      if (host.includes('google.') && parsed.pathname.includes('imgres')) {
        const inner = parsed.searchParams.get('imgurl');
        if (inner && /^https?:/i.test(inner)) return inner;
      }
      if (host.includes('bing.com')) {
        const inner = parsed.searchParams.get('mediaurl');
        if (inner && /^https?:/i.test(inner)) return inner;
      }
      if (host.includes('duckduckgo.com')) {
        const inner = parsed.searchParams.get('iu');
        if (inner && /^https?:/i.test(inner)) return inner;
      }
      if (parsed.pathname.includes('_next/image')) {
        const inner = parsed.searchParams.get('url');
        if (inner && /^https?:/i.test(inner)) return inner;
      }
      return parsed.href;
    } catch {
      return trimmed;
    }
  }

  function pickBestUrlFromSrcset(srcsetStr, baseUrl = '') {
    if (!srcsetStr || typeof srcsetStr !== 'string') return '';
    let bestUrl = '';
    let bestWeight = -1;
    const parts = srcsetStr.split(',');
    for (const part of parts) {
      const tokens = part.trim().split(/\s+/).filter(Boolean);
      if (tokens.length === 0) continue;
      let candidate = tokens[0];
      if (baseUrl && !/^(https?:|data:|blob:)/i.test(candidate)) {
        try {
          candidate = new URL(candidate, baseUrl).href;
        } catch {
          // keep as-is
        }
      }
      let weight = 1;
      const desc = tokens[1] || '';
      const wMatch = desc.match(/^(\d+(?:\.\d+)?)w$/i);
      const xMatch = desc.match(/^(\d+(?:\.\d+)?)x$/i);
      if (wMatch) weight = Number(wMatch[1]);
      else if (xMatch) weight = Number(xMatch[1]) * 1000;
      if (weight > bestWeight) {
        bestWeight = weight;
        bestUrl = candidate;
      }
    }
    return bestUrl;
  }

  function isLikelyImageExtensionUrl(url) {
    if (!url || typeof url !== 'string') return false;
    if (/^data:image\//i.test(url)) return true;
    try {
      const u = new URL(url);
      if (/\.(png|jpe?g|webp|gif|bmp|avif|svg)$/i.test(u.pathname)) return true;
      const fmt = (u.searchParams.get('format') || u.searchParams.get('ext') || '').toLowerCase();
      return /^(png|jpe?g|webp|gif|bmp|avif)$/.test(fmt);
    } catch {
      return false;
    }
  }

  function inferImageFilename(url, mimeType = '', fallbackName = 'web-image') {
    const cleanFallback = String(fallbackName || 'web-image')
      .replace(/[\\/:*?"<>|]+/g, ' ')
      .trim()
      .slice(0, 80) || 'web-image';
    let ext = 'png';
    if (/gif/i.test(mimeType)) ext = 'gif';
    else if (/webp/i.test(mimeType)) ext = 'webp';
    else if (/jpe?g/i.test(mimeType)) ext = 'jpg';
    else if (/svg/i.test(mimeType)) ext = 'svg';
    else if (/avif/i.test(mimeType)) ext = 'avif';

    if (url && !/^data:/i.test(url)) {
      try {
        const seg = decodeURIComponent(new URL(url).pathname.split('/').pop() || '');
        if (seg && /\.(png|jpe?g|webp|gif|bmp|avif|svg)$/i.test(seg)) {
          return seg;
        }
        if (seg && seg.length >= 2 && seg.length <= 80 && !/[\\/:*?"<>|]/.test(seg)) {
          return `${seg}.${ext}`;
        }
      } catch {
        // ignore URL parse error
      }
    }
    return `${cleanFallback}.${ext}`;
  }

  function dataUrlToFile(dataUrl, fallbackName = 'pasted-image') {
    const match = String(dataUrl || '').match(/^data:([^;,]+);base64,(.+)$/i);
    if (!match) return null;
    const mime = match[1].toLowerCase();
    const binStr = atob(match[2]);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mime });
    return new File([blob], inferImageFilename('', mime, fallbackName), { type: mime });
  }

  function extractMediaFromDataTransfer(dataTransfer, options = {}) {
    const allowVideo = Boolean(options.allowVideo);
    const files = [];
    const seenFileSig = new Set();

    const addFile = (f) => {
      if (!f) return;
      const valid = isDroppedImageFile(f) || (allowVideo && isVideoFile(f));
      if (!valid) return;
      const sig = `${f.name || ''}|${f.size || 0}|${f.type || ''}`;
      if (seenFileSig.has(sig)) return;
      seenFileSig.add(sig);
      files.push(f);
    };

    if (dataTransfer?.files?.length) {
      for (const f of dataTransfer.files) addFile(f);
    } else if (dataTransfer?.items?.length) {
      for (const item of dataTransfer.items) {
        if (item.kind === 'file') addFile(item.getAsFile());
      }
    }

    const urlGroups = [];
    const seenUrls = new Set();
    const normalizeRawCandidate = (raw, baseUrl = '') => {
      if (!raw || typeof raw !== 'string') return '';
      let val = raw.trim();
      if (!val || /^javascript:/i.test(val)) return '';
      if (val.startsWith('//')) val = `https:${val}`;
      if (baseUrl && !/^(https?:|data:|blob:)/i.test(val)) {
        try {
          val = new URL(val, baseUrl).href;
        } catch {
          return '';
        }
      }
      val = unwrapExternalImageRedirectUrl(val);
      if (/^data:image\//i.test(val)) return val;
      if (allowVideo && /^data:video\//i.test(val)) return val;
      return sanitizeUrl(val, true) || (allowVideo ? sanitizeVideoUrl(val) : '');
    };

    const pushStandaloneCandidate = (url, altName = '', referer = '') => {
      const clean = normalizeRawCandidate(url);
      if (!clean || seenUrls.has(clean)) return;
      seenUrls.add(clean);
      urlGroups.push([{ url: clean, name: altName, referer }]);
    };

    let rawHtml = '';
    let rawUriList = '';
    let rawPlain = '';
    try { rawHtml = dataTransfer?.getData('text/html') || ''; } catch {}
    try { rawUriList = dataTransfer?.getData('text/uri-list') || ''; } catch {}
    try { rawPlain = dataTransfer?.getData('text/plain') || ''; } catch {}

    let defaultReferer = '';
    if (rawUriList) {
      const uriFirst = rawUriList
        .split(/\r?\n/)
        .map((l) => l.trim())
        .find((l) => l && !l.startsWith('#') && /^https?:/i.test(l));
      if (uriFirst) defaultReferer = uriFirst;
    }

    if (rawHtml) {
      try {
        const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
        const baseHref = doc.querySelector('base')?.getAttribute('href') || defaultReferer || '';
        const allImgs = Array.from(doc.querySelectorAll('img'));
        const nonNoscriptImgs = allImgs.filter((im) => !im.closest('noscript'));
        let imgs = nonNoscriptImgs.length > 0 ? nonNoscriptImgs : allImgs;

        const isHiddenImgEl = (im) => {
          if (im.hasAttribute('hidden') || im.getAttribute('aria-hidden') === 'true') return true;
          const st = (im.getAttribute('style') || '').toLowerCase();
          return /display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:\s*;|$)/i.test(st);
        };
        const visibleImgs = imgs.filter((im) => !isHiddenImgEl(im));
        if (visibleImgs.length > 0) imgs = visibleImgs;

        const hasNonGoogleThumb = imgs.some((im) => {
          const s = im.getAttribute('src') || im.getAttribute('data-src') || '';
          return s && !/encrypted-tbn\d*\.gstatic\.com/i.test(s);
        });

        const anchorGroupMap = new Map();
        for (const img of imgs) {
          const wAttr = Number(img.getAttribute('width') || 0);
          const hAttr = Number(img.getAttribute('height') || 0);
          if (((wAttr > 0 && wAttr <= 64) || (hAttr > 0 && hAttr <= 64)) && imgs.length > 1) continue;

          const quickSrc = img.getAttribute('src') || img.getAttribute('data-src') || '';
          const quickCls = (img.getAttribute('class') || '') + ' ' + quickSrc;
          if (imgs.length > 1) {
            if (hasNonGoogleThumb && /encrypted-tbn\d*\.gstatic\.com/i.test(quickSrc)) continue;
            if (/^data:image\/(?:gif|svg\+xml);base64,/i.test(quickSrc) && quickSrc.length < 300 && !img.getAttribute('data-src') && !img.getAttribute('data-original')) continue;
            if (/(?:favicon|emoji|smiley|badge|spinner|loader|1x1|spacer|pixel)/i.test(quickCls)) continue;
          }

          const altName = (img.getAttribute('alt') || img.getAttribute('title') || '').trim();
          const anchor = img.closest('a[href]');
          const anchorHref = anchor ? normalizeRawCandidate(anchor.getAttribute('href') || '', baseHref) : '';
          const referer = anchorHref || baseHref || '';

          let group = anchor && anchorGroupMap.has(anchor) ? anchorGroupMap.get(anchor) : null;
          const isNewGroup = !group;
          if (!group) group = [];

          const pushToGroup = (cand) => {
            const clean = normalizeRawCandidate(cand, baseHref);
            if (!clean || seenUrls.has(clean)) return;
            seenUrls.add(clean);
            group.push({ url: clean, name: altName, referer });
          };

          if (anchorHref && isLikelyImageExtensionUrl(anchorHref)) {
            pushToGroup(anchorHref);
          }

          const picture = img.closest('picture');
          if (picture) {
            for (const sourceEl of picture.querySelectorAll('source')) {
              const bestSrcset = pickBestUrlFromSrcset(sourceEl.getAttribute('srcset') || sourceEl.getAttribute('data-srcset') || '', baseHref);
              if (bestSrcset) pushToGroup(bestSrcset);
            }
          }

          const attrNames = ['data-original', 'data-full-src', 'data-full', 'data-zoom-image', 'data-large_image', 'data-hi-res-src'];
          for (const attr of attrNames) {
            const val = img.getAttribute(attr);
            if (val) pushToGroup(val);
          }

          const bestImgSrcset = pickBestUrlFromSrcset(img.getAttribute('data-srcset') || img.getAttribute('srcset') || '', baseHref);
          if (bestImgSrcset) pushToGroup(bestImgSrcset);

          for (const attr of ['data-lazy-src', 'data-src', 'data-url', 'src']) {
            const val = img.getAttribute(attr);
            if (val) pushToGroup(val);
          }

          if (group.length > 0 && isNewGroup) {
            if (anchor) anchorGroupMap.set(anchor, group);
            urlGroups.push(group);
          }
        }

        if (allowVideo) {
          for (const videoEl of doc.querySelectorAll('video')) {
            const vGroup = [];
            const candidates = [
              videoEl.getAttribute('src'),
              ...Array.from(videoEl.querySelectorAll('source')).map((s) => s.getAttribute('src')),
            ].filter(Boolean);
            for (const c of candidates) {
              const clean = normalizeRawCandidate(c, baseHref);
              if (clean && !seenUrls.has(clean)) {
                seenUrls.add(clean);
                vGroup.push({ url: clean, name: '', referer: baseHref });
              }
            }
            if (vGroup.length > 0) urlGroups.push(vGroup);
          }
        }

        if (urlGroups.length === 0) {
          for (const el of doc.querySelectorAll('[style*="background-image"]')) {
            const m = (el.getAttribute('style') || '').match(/url\((['"]?)(.*?)\1\)/i);
            if (m && m[2]) pushStandaloneCandidate(m[2], '', baseHref);
          }
        }
      } catch {
        // ignore HTML parse errors
      }
    }

    // Only fall back to text/uri-list or text/plain when HTML did not already extract media
    if (urlGroups.length === 0) {
      const textSources = [rawUriList, rawPlain].filter(Boolean);
      for (const block of textSources) {
        const lines = block
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l && !l.startsWith('#'));
        for (const line of lines) {
          if (/^data:image\//i.test(line)) {
            pushStandaloneCandidate(line);
            continue;
          }
          const urlMatches = line.match(/https?:\/\/[^\s"'<>]+/gi) || [];
          for (const u of urlMatches) {
            const clean = normalizeRawCandidate(u);
            if (clean) pushStandaloneCandidate(clean);
          }
        }
      }
    }

    return { files, urlGroups };
  }

  async function fetchExternalImageAsFile(url, referer = '', fallbackName = 'web-image') {
    if (!url || !/^https?:/i.test(url)) return null;

    try {
      const resp = await fetch('/api/fetch-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, referer }),
      });
      if (resp.ok) {
        const blob = await resp.blob();
        if (blob && blob.size > 0 && (blob.type.startsWith('image/') || isLikelyImageExtensionUrl(url))) {
          const mime = blob.type.startsWith('image/') ? blob.type : 'image/png';
          return new File([blob], inferImageFilename(url, mime, fallbackName), { type: mime });
        }
      }
    } catch {
      // ignore local proxy errors and try direct CORS fetch
    }

    try {
      const resp = await fetch(url, { mode: 'cors', credentials: 'omit' });
      if (resp.ok) {
        const blob = await resp.blob();
        if (blob && blob.size > 0 && blob.type.startsWith('image/')) {
          return new File([blob], inferImageFilename(url, blob.type, fallbackName), { type: blob.type });
        }
      }
    } catch {
      // CORS blocked
    }

    return null;
  }

  function probeImageLoadsInBrowser(url, timeoutMs = 4500) {
    return new Promise((resolve) => {
      if (!url) {
        resolve(false);
        return;
      }
      const img = new Image();
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        img.onload = null;
        img.onerror = null;
        resolve(ok);
      };
      const timer = setTimeout(() => done(false), timeoutMs);
      img.onload = () => done(img.naturalWidth > 0 || img.width > 0);
      img.onerror = () => done(false);
      img.src = url;
    });
  }

  async function resolveSingleUrlCandidateGroup(group, options = {}) {
    const { maxWidth = 1440, quality = 0.86, allowVideo = false, preserveOriginal = false } = options;
    for (const cand of group) {
      const rawUrl = cand.url || '';
      if (!rawUrl) continue;

      if (/^data:image\//i.test(rawUrl)) {
        const f = dataUrlToFile(rawUrl, cand.name || 'web-image');
        if (f) {
          const src = preserveOriginal
            ? await fileToGameMediaSrc(f, { maxWidth, quality })
            : await fileToOptimizedDataUrl(f, maxWidth, quality);
          return { src, isVideo: false, name: cand.name || '', fetchedLocally: true };
        }
        return { src: rawUrl, isVideo: false, name: cand.name || '', fetchedLocally: true };
      }

      if (allowVideo) {
        const parsedVid = parseVideoSource(rawUrl);
        if (parsedVid && (parsedVid.kind === 'direct' || parsedVid.kind === 'file')) {
          return { src: parsedVid.src, isVideo: true, name: cand.name || '', fetchedLocally: false };
        }
        if (parsedVid && (parsedVid.kind === 'youtube' || parsedVid.kind === 'vimeo')) {
          return { unsupportedVideo: true, kind: parsedVid.kind };
        }
      }

      const downloadedFile = await fetchExternalImageAsFile(rawUrl, cand.referer || '', cand.name || 'web-image');
      if (downloadedFile) {
        const src = preserveOriginal
          ? await fileToGameMediaSrc(downloadedFile, { maxWidth, quality })
          : await fileToOptimizedDataUrl(downloadedFile, maxWidth, quality);
        return {
          src,
          isVideo: false,
          name: cand.name || downloadedFile.name.replace(/\.[^.]+$/, ''),
          fetchedLocally: true,
        };
      }
    }

    // Fallback: keep sanitized URL directly if browser can render it
    for (const cand of group) {
      const safe = sanitizeUrl(cand.url, true);
      if (!safe) continue;
      if (isLikelyImageExtensionUrl(safe) || (await probeImageLoadsInBrowser(safe))) {
        const guessedName = cand.name || inferImageFilename(safe).replace(/\.[^.]+$/, '');
        return { src: safe, isVideo: false, name: guessedName, fetchedLocally: false };
      }
    }

    return null;
  }

  function measureImageDimensions(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve({ width: 0, height: 0 });
        return;
      }
      const img = new Image();
      let settled = false;
      const done = (dims) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        img.onload = null;
        img.onerror = null;
        resolve(dims);
      };
      const timer = setTimeout(() => done({ width: 0, height: 0 }), 2500);
      img.onload = () => done({ width: img.naturalWidth || img.width || 0, height: img.naturalHeight || img.height || 0 });
      img.onerror = () => done({ width: 0, height: 0 });
      img.src = src;
    });
  }

  async function resolveExtractedMediaItems(extracted, options = {}) {
    const { maxWidth = 1440, quality = 0.86, allowVideo = false, multiple = false, preserveOriginal = false } = options;
    const resolved = [];
    const seenSrcs = new Set();
    let failedCount = 0;
    let sawUnsupportedVideo = false;

    const pushUniqueResolved = (item) => {
      if (!item?.src || seenSrcs.has(item.src)) return false;
      seenSrcs.add(item.src);
      resolved.push(item);
      return true;
    };

    const filesToUse = multiple ? extracted.files : extracted.files.slice(0, 1);
    for (const file of filesToUse) {
      try {
        const isVid = allowVideo && isVideoFile(file);
        const src = isVid
          ? file.size <= MAX_HIGH_RES_IMAGE_BYTES
            ? (await uploadMediaFileToVault(file)) || (await fileToVideoDataUrl(file))
            : await fileToVideoDataUrl(file)
          : preserveOriginal
            ? await fileToGameMediaSrc(file, { maxWidth, quality })
            : await fileToOptimizedDataUrl(file, maxWidth, quality);
        pushUniqueResolved({
          src,
          isVideo: isVid,
          name: (file.name || '').replace(/\.[^.]+$/, ''),
          fetchedLocally: true,
        });
      } catch (err) {
        failedCount++;
        if (!multiple && err?.message) showToast(err.message, 'error');
      }
    }

    // Never resolve urlGroups on top of already-resolved DataTransfer.files
    // (Chrome/CocCoc populates BOTH files and text/html for a single dragged web image)
    if (resolved.length > 0) {
      return { items: resolved, failedCount, sawUnsupportedVideo };
    }

    for (const group of extracted.urlGroups) {
      try {
        const item = await resolveSingleUrlCandidateGroup(group, { maxWidth, quality, allowVideo, preserveOriginal });
        if (item?.unsupportedVideo) {
          sawUnsupportedVideo = true;
          continue;
        }
        if (item) {
          pushUniqueResolved(item);
          if (!multiple) break;
        } else {
          failedCount++;
        }
      } catch (err) {
        failedCount++;
        if (!multiple && err?.message) showToast(err.message, 'error');
      }
    }

    // When a single web drag yielded 2+ <img> tags (e.g. stacked thumb + full image or icon badge),
    // filter tiny icons and collapse low-res + high-res variants of the same image.
    if (multiple && resolved.length > 1) {
      const dimsList = await Promise.all(resolved.map((r) => (r.isVideo ? { width: 0, height: 0 } : measureImageDimensions(r.src))));
      const hasLarge = dimsList.some((d) => d.width >= 160 && d.height >= 160);
      let filtered = resolved.filter((r, i) => {
        if (!hasLarge || r.isVideo) return true;
        const d = dimsList[i];
        if (d.width === 0 || d.height === 0) return true;
        return d.width > 96 && d.height > 96;
      });
      if (filtered.length === 2) {
        const d0 = await measureImageDimensions(filtered[0].src);
        const d1 = await measureImageDimensions(filtered[1].src);
        if (d0.width > 0 && d1.width > 0 && d0.height > 0 && d1.height > 0) {
          const area0 = d0.width * d0.height;
          const area1 = d1.width * d1.height;
          const ratio0 = d0.width / d0.height;
          const ratio1 = d1.width / d1.height;
          const sameAspect = Math.abs(ratio0 - ratio1) < 0.08;
          const bigArea = Math.max(area0, area1);
          const smallArea = Math.min(area0, area1);
          if (sameAspect && bigArea >= smallArea * 2.2) {
            filtered = [area1 > area0 ? filtered[1] : filtered[0]];
          }
        }
      }
      if (filtered.length > 0) {
        return { items: filtered, failedCount, sawUnsupportedVideo };
      }
    }

    return { items: resolved, failedCount, sawUnsupportedVideo };
  }

  function bindMediaDropzone(el, options = {}, onResolved) {
    if (!el) return;
    el.addEventListener('dragenter', (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      el.classList.add('drag-over');
    });
    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      el.classList.add('drag-over');
    });
    el.addEventListener('dragleave', (e) => {
      if (e.relatedTarget && el.contains(e.relatedTarget)) return;
      el.classList.remove('drag-over');
    });
    el.addEventListener('drop', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.remove('drag-over');
      if (el._handlingDrop) return;

      // IMPORTANT: Read DataTransfer synchronously before any await
      const extracted = extractMediaFromDataTransfer(e.dataTransfer, options);
      if (extracted.files.length === 0 && extracted.urlGroups.length === 0) {
        showToast('Không tìm thấy tệp hoặc liên kết ảnh hợp lệ khi kéo thả.', 'error');
        return;
      }

      el._handlingDrop = true;
      const needsRemoteFetch = extracted.files.length === 0 && extracted.urlGroups.length > 0;
      if (needsRemoteFetch) el.classList.add('is-fetching-drop');
      try {
        const result = await resolveExtractedMediaItems(extracted, options);
        await onResolved(result, extracted, e);
      } finally {
        el._handlingDrop = false;
        el.classList.remove('is-fetching-drop');
      }
    });
  }

  // ---------- Storage Layer (Backend Vault API + Legacy IDB Migration Reader) ----------
  let adminAuthPromptVisible = false;

  async function apiJsonPost(endpoint, payload = {}) {
    if (!isAdminMode()) {
      throw new Error('Chế độ Xem (Chỉ đọc) không thể thay đổi dữ liệu.');
    }
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    });
    let data = null;
    try {
      data = await resp.json();
    } catch {
      data = null;
    }
    if (resp.status === 401 || resp.status === 403) {
      if (!adminAuthPromptVisible && typeof window._onAdminSessionLost === 'function') {
        window._onAdminSessionLost(data?.error || 'Phiên Admin đã hết hạn hoặc bị khóa.');
      }
      throw new Error(data?.error || 'Chưa đăng nhập Admin Local.');
    }
    if (!resp.ok || (data && data.ok === false)) {
      throw new Error(data?.error || `Lỗi máy chủ (${resp.status}).`);
    }
    return data || { ok: true };
  }

  async function readLegacyIndexedDbSnapshot() {
    if (!('indexedDB' in window)) return { games: [], gallery: [], owned: [], appearance: null };
    try {
      const db = await new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      const readStore = (storeName) =>
        new Promise((resolve) => {
          if (!db.objectStoreNames.contains(storeName)) {
            resolve([]);
            return;
          }
          try {
            const tx = db.transaction(storeName, 'readonly');
            const req = tx.objectStore(storeName).getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => resolve([]);
          } catch {
            resolve([]);
          }
        });
      const [games, gallery, owned, settingsRows] = await Promise.all([
        readStore(STORE_NAME),
        readStore(GALLERY_STORE_NAME),
        readStore(OWNED_STORE_NAME),
        readStore(SETTINGS_STORE_NAME),
      ]);
      db.close();
      const appearanceRow = (settingsRows || []).find((r) => r && r.key === 'appearance');
      return {
        games: Array.isArray(games) ? games : [],
        gallery: Array.isArray(gallery) ? gallery : [],
        owned: Array.isArray(owned) ? owned : [],
        appearance: appearanceRow?.value || null,
      };
    } catch {
      return { games: [], gallery: [], owned: [], appearance: null };
    }
  }

  const storage = {
    _vaultCache: null,
    _inflightVault: null,

    async init() {
      this._vaultCache = null;
    },

    async fetchVault(force = false) {
      if (!force && this._vaultCache) return this._vaultCache;
      if (!force && this._inflightVault) return this._inflightVault;
      const promise = (async () => {
        try {
          let data = null;
          try {
            const resp = await fetch('/api/vault', {
              method: 'GET',
              credentials: 'same-origin',
              cache: 'no-store',
            });
            if (resp.ok) {
              data = await resp.json();
            }
          } catch {
            // Static host fallback below
          }

          if (!data && !isAdminMode()) {
            const staticResp = await fetch(`./data/database.json?t=${Date.now()}`, {
              cache: 'no-store',
            });
            if (!staticResp.ok) throw new Error(`HTTP ${staticResp.status}`);
            data = await staticResp.json();
          }
          if (!data) throw new Error('Không thể tải dữ liệu database.json');

          const settingsMap = {};
          for (const entry of data?.settingsEntries || []) {
            if (entry && entry.key) settingsMap[entry.key] = entry.value ?? null;
          }
          this._vaultCache = {
            isLocal: Boolean(data?.isLocal),
            isAdmin: Boolean(data?.isAdmin),
            games: Array.isArray(data?.games) ? data.games : [],
            gallery: Array.isArray(data?.gallery) ? data.gallery : [],
            settingsMap,
          };
          return this._vaultCache;
        } finally {
          this._inflightVault = null;
        }
      })();
      this._inflightVault = promise;
      return promise;
    },

    async getAll(force = false) {
      const v = await this.fetchVault(force);
      return v.games.slice();
    },

    async put(game) {
      await apiJsonPost('/api/vault/games', game);
      if (this._vaultCache) {
        const idx = this._vaultCache.games.findIndex((g) => g.id === game.id);
        if (idx >= 0) this._vaultCache.games[idx] = game;
        else this._vaultCache.games.unshift(game);
      }
    },

    async remove(id) {
      await apiJsonPost('/api/vault/games/delete', { id });
      if (this._vaultCache) {
        this._vaultCache.games = this._vaultCache.games.filter((g) => g.id !== id);
      }
    },

    async clearAll() {
      await apiJsonPost('/api/vault/clear', {});
      if (this._vaultCache) {
        this._vaultCache.games = [];
        this._vaultCache.gallery = [];
      }
    },

    async getAllGallery(force = false) {
      const v = await this.fetchVault(force);
      return v.gallery.slice();
    },

    async putGallery(photo) {
      await apiJsonPost('/api/vault/gallery', photo);
      if (this._vaultCache) {
        const idx = this._vaultCache.gallery.findIndex((p) => p.id === photo.id);
        if (idx >= 0) this._vaultCache.gallery[idx] = photo;
        else this._vaultCache.gallery.unshift(photo);
      }
    },

    async removeGallery(id) {
      await apiJsonPost('/api/vault/gallery/delete', { id });
      if (this._vaultCache) {
        this._vaultCache.gallery = this._vaultCache.gallery.filter((p) => p.id !== id);
      }
    },

    async getAllOwned() {
      return [];
    },

    async putOwned() {},

    async removeOwned() {},

    async getSetting(key) {
      const v = await this.fetchVault(false);
      return v.settingsMap[key] ?? null;
    },

    async putSetting(key, value) {
      await apiJsonPost('/api/vault/settings', { key, value });
      if (this._vaultCache) {
        this._vaultCache.settingsMap[key] = value;
      }
    },
  };

  // ---------- Sample Data (Offline SVG Covers) ----------
  function makeSvgCover(title, subtitle, c1, c2) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#bg)"/>
      <circle cx="680" cy="90" r="140" fill="rgba(255,255,255,0.08)"/>
      <circle cx="110" cy="390" r="180" fill="rgba(0,0,0,0.2)"/>
      <text x="54" y="215" fill="#ffffff" font-family="Segoe UI, sans-serif" font-size="48" font-weight="800">${escapeHtml(title)}</text>
      <text x="54" y="262" fill="rgba(255,255,255,0.8)" font-family="Segoe UI, sans-serif" font-size="22" font-weight="600">${escapeHtml(subtitle)}</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function createSampleGames() {
    const now = Date.now();
    return [
      {
        id: generateId(),
        title: 'Hollow Knight',
        url: 'https://store.steampowered.com/app/367520/Hollow_Knight/',
        platform: 'Steam',
        status: 'completed',
        rating: 5,
        tags: ['Metroidvania', 'Indie', 'Hành động'],
        notes: 'Game indie xuất sắc, bản đồ rộng và nhạc nền cực hay. Nhớ tải thêm DLC Godmaster.',
        coverImage: makeSvgCover('HOLLOW KNIGHT', 'Indie • Metroidvania • Steam', '#1e1b4b', '#3b82f6'),
        gallery: [
          makeSvgCover('Greenpath', 'Screenshot khu vực rừng rậm', '#064e3b', '#10b981'),
          makeSvgCover('City of Tears', 'Screenshot thành phố mưa rơi', '#172554', '#38bdf8'),
        ],
        extraLinks: [
          { label: 'Wiki hướng dẫn', url: 'https://hollowknight.wiki/' },
        ],
        isFavorite: true,
        createdAt: now - 3600 * 1000 * 72,
        updatedAt: now - 3600 * 1000 * 24,
        lastOpenedAt: now - 3600 * 1000 * 12,
      },
      {
        id: generateId(),
        title: 'Stardew Valley',
        url: 'https://www.stardewvalley.net/',
        platform: 'PC',
        status: 'playing',
        rating: 5,
        tags: ['Nông trại', 'Thư giãn', 'Co-op'],
        notes: 'Chơi co-op cuối tuần. Link mod SMAPI lưu ở mục link phụ.',
        coverImage: makeSvgCover('STARDEW VALLEY', 'Nông trại • Thư giãn • Co-op', '#14532d', '#f59e0b'),
        gallery: [],
        extraLinks: [
          { label: 'Stardew Wiki', url: 'https://stardewvalleywiki.com/' },
        ],
        isFavorite: true,
        createdAt: now - 3600 * 1000 * 48,
        updatedAt: now - 3600 * 1000 * 10,
        lastOpenedAt: now - 3600 * 1000 * 3,
      },
      {
        id: generateId(),
        title: '2048 & Web Arcade',
        url: 'https://play2048.co/',
        platform: 'Web',
        status: 'playing',
        rating: 4,
        tags: ['Giải đố', 'Web Game', 'Nhanh'],
        notes: 'Chơi trực tiếp trên trình duyệt lúc nghỉ trưa, không cần cài đặt.',
        coverImage: makeSvgCover('2048 WEB', 'Giải đố trên trình duyệt', '#7c2d12', '#fbbf24'),
        gallery: [],
        extraLinks: [],
        isFavorite: false,
        createdAt: now - 3600 * 1000 * 24,
        updatedAt: now - 3600 * 1000 * 24,
        lastOpenedAt: null,
      },
      {
        id: generateId(),
        title: 'Celeste',
        url: 'https://mattmakesgames.itch.io/celeste',
        platform: 'PC',
        status: 'wishlist',
        rating: 0,
        tags: ['Platformer', 'Indie'],
        notes: 'Để dành kỳ nghỉ sắp tới sẽ cày full dâu tây.',
        coverImage: makeSvgCover('CELESTE', 'Platformer • Itch.io', '#581c87', '#ec4899'),
        gallery: [],
        extraLinks: [],
        isFavorite: false,
        createdAt: now - 3600 * 1000 * 5,
        updatedAt: now - 3600 * 1000 * 5,
        lastOpenedAt: null,
      },
    ];
  }

  // ---------- App State ----------
  const state = {
    activeSection: 'games', // 'games' | 'gallery'
    games: [],
    galleryImages: [],
    filters: {
      search: '',
      status: 'all',
      source: 'all',
      platform: 'all',
      tag: 'all',
      langFilter: 'all', // 'all' | 'vi:all' | 'vi:18' | 'vi:pc' | 'vi:android' | 'en:all' | 'en:18' | 'en:pc' | 'en:android' | 'android:all'
      sort: 'newest',
    },
    galleryFilters: {
      source: 'all', // 'all' | 'standalone' | 'game' | 'favorite'
      gameId: 'all',
      tag: 'all',
      sort: 'newest',
      size: 'normal', // 'compact' | 'normal' | 'large'
    },
    view: 'grid',
    carouselGroupMode: 'none', // 'none' | 'all' | 'custom'
    carouselGroupTags: [],
    pagination: {
      page: 1,
      pageSize: 12,
    },
    theme: 'light',
    appearance: {
      bgImage: '',
      bgOpacity: 55,
      bgBlur: 2,
      bgPosY: 50,
      bgGlass: true,
      sakuraEnabled: true,
      ayakaCursor: true,
    },
    // Modal form state
    formCoverImage: '',
    formCoverTransform: { x: 50, y: 50, zoom: 1 },
    formSource: '',
    formGallery: [],
    formVideos: [],
    formRating: 0,
    formDownloadGroups: [],
    formExtraLinks: [],
    formTags: [],
    formTitleFont: 'default',
    tagCatalogFilter: '',
    // Photo modal state
    photoModalSrc: '',
    // Active detail & lightbox
    activeDetailId: null,
    lightboxItems: [],
    lightboxIndex: 0,
    lightboxMode: 'single', // 'single' | 'all'
  };

  function loadPrefs() {
    try {
      const prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      if (prefs.themeVersion === 2 && (prefs.theme === 'light' || prefs.theme === 'dark')) {
        state.theme = prefs.theme;
      } else {
        state.theme = 'light';
      }
      if (['grid', 'portrait', 'list', 'carousel', 'compact'].includes(prefs.view)) {
        state.view = prefs.view;
      }
      if (['none', 'all', 'custom'].includes(prefs.carouselGroupMode)) {
        state.carouselGroupMode = prefs.carouselGroupMode;
      }
      if (Array.isArray(prefs.carouselGroupTags)) {
        state.carouselGroupTags = prefs.carouselGroupTags.map((t) => String(t).trim()).filter(Boolean);
      }
      if (['compact', 'normal', 'large'].includes(prefs.gallerySize)) {
        state.galleryFilters.size = prefs.gallerySize;
      }
      if ([12, 24, 48, 0].includes(Number(prefs.pageSize))) {
        state.pagination.pageSize = Number(prefs.pageSize);
      }
      if (typeof prefs.sakuraEnabled === 'boolean') {
        state.appearance.sakuraEnabled = prefs.sakuraEnabled;
      }
      if (typeof prefs.bgGlass === 'boolean') {
        state.appearance.bgGlass = prefs.bgGlass;
      }
      if (typeof prefs.ayakaCursor === 'boolean') {
        state.appearance.ayakaCursor = prefs.ayakaCursor;
      }
    } catch {
      // Ignore
    }
    document.documentElement.setAttribute('data-theme', state.theme);
    syncAyakaCursorPack();
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          theme: state.theme,
          themeVersion: 2,
          view: state.view,
          carouselGroupMode: state.carouselGroupMode,
          carouselGroupTags: state.carouselGroupTags,
          gallerySize: state.galleryFilters.size,
          pageSize: state.pagination.pageSize,
          sakuraEnabled: state.appearance.sakuraEnabled,
          bgGlass: state.appearance.bgGlass,
          ayakaCursor: state.appearance.ayakaCursor,
        })
      );
    } catch {
      // Ignore
    }
  }

  let bgSaveDebounceTimer = null;

  function scheduleSaveAppAppearance(delay = 240) {
    clearTimeout(bgSaveDebounceTimer);
    bgSaveDebounceTimer = setTimeout(() => {
      bgSaveDebounceTimer = null;
      saveAppAppearance();
    }, delay);
  }

  let bgTooHeavyWarned = false;
  let safeBootRecoveryMode = false;
  let galleryImagesLoaded = false;

  async function ensureGalleryImagesLoaded() {
    if (galleryImagesLoaded) return state.galleryImages;
    try {
      state.galleryImages = await storage.getAllGallery();
    } catch {
      state.galleryImages = [];
    }
    galleryImagesLoaded = true;
    return state.galleryImages;
  }

  function applyAppAppearance() {
    const ap = state.appearance;
    const layer = $('appBgLayer');
    const bgImg = $('appBgImage');
    const bgCanvas = $('appBgCanvas');
    const bgVideo = $('appBgVideo');
    let safeBg = sanitizeCoverMediaUrl(ap.bgImage);
    const isOversizedGifBg = Boolean(
      safeBg && /^data:image\/gif\b/i.test(safeBg) && safeBg.length > 33000000
    );
    if (safeBootRecoveryMode && safeBg) {
      safeBg = '';
    } else if (isOversizedGifBg) {
      safeBg = '';
      if (!bgTooHeavyWarned) {
        bgTooHeavyWarned = true;
        setTimeout(() => {
          showToast('Hình nền GIF đã lưu quá nặng (>24MB) — tạm tắt để tránh lỗi tràn RAM trình duyệt!', 'info');
        }, 400);
      }
    }
    const isVideoBg = isVideoCoverSrc(safeBg);
    const isGifBg = !isVideoBg && isGifImageSrc(safeBg);
    const isAnimatedBg = isVideoBg || isGifBg;
    const blurPx = clampNumber(ap.bgBlur, 0, 18, 2);

    if (layer && bgImg) {
      if (safeBg) {
        layer.style.setProperty('--app-bg-opacity', String(clampNumber(ap.bgOpacity, 15, 100, 55) / 100));
        layer.style.setProperty('--app-bg-blur', `${blurPx}px`);
        layer.style.setProperty('--app-bg-y', `${clampNumber(ap.bgPosY, 0, 100, 50)}%`);
        layer.hidden = false;
        document.body.classList.add('has-custom-bg');
        document.body.classList.toggle('bg-glass-enabled', Boolean(ap.bgGlass));
        document.body.classList.toggle('has-gif-bg', isAnimatedBg);

        if (isVideoBg && bgVideo) {
          if (bgCanvas) unmountPingPongGif(bgCanvas);
          bgImg.removeAttribute('src');
          delete bgImg.dataset.rawBgKey;
          bgImg.classList.remove('no-blur', 'is-gif-bg-img');
          bgImg.hidden = true;
          if (bgVideo.dataset.rawBgKey !== safeBg) {
            bgVideo.src = safeBg;
            bgVideo.dataset.rawBgKey = safeBg;
          }
          bgVideo.classList.toggle('no-blur', blurPx === 0);
          bgVideo.hidden = false;
          bindPingPongVideo(bgVideo);
          bgVideo.play?.().catch(() => {});
        } else {
          if (bgVideo) {
            clearVideoEl(bgVideo);
            delete bgVideo.dataset.rawBgKey;
          }
          if (bgImg.dataset.rawBgKey !== safeBg) {
            bgImg.src = safeBg;
            bgImg.dataset.rawBgKey = safeBg;
          }
          bgImg.classList.toggle('no-blur', blurPx === 0);
          bgImg.classList.toggle('is-gif-bg-img', isGifBg);
          bgImg.hidden = false;
          if (bgCanvas) {
            bgCanvas.classList.toggle('no-blur', blurPx === 0);
            if (isGifBg) {
              mountPingPongGif(bgImg, bgCanvas, safeBg, {
                maxDim: 1280,
                maxFrames: 140,
                maxMemBytes: 90 * 1024 * 1024,
              });
            } else {
              unmountPingPongGif(bgCanvas);
            }
          }
        }
      } else {
        if (bgCanvas) unmountPingPongGif(bgCanvas);
        if (bgVideo) {
          clearVideoEl(bgVideo);
          delete bgVideo.dataset.rawBgKey;
        }
        bgImg.removeAttribute('src');
        delete bgImg.dataset.rawBgKey;
        bgImg.classList.remove('no-blur', 'is-gif-bg-img');
        bgImg.hidden = false;
        layer.hidden = true;
        document.body.classList.remove('has-custom-bg', 'bg-glass-enabled', 'has-gif-bg');
      }
    }

    const previewImg = $('bgPreviewImg');
    const previewVideo = $('bgPreviewVideo');
    const ph = $('bgDropzonePlaceholder');
    const actions = $('bgOverlayActions');
    const bgModalOpen = Boolean($('bgSettingsModalBackdrop') && !$('bgSettingsModalBackdrop').hidden);
    const hasSavedBg = Boolean(sanitizeCoverMediaUrl(ap.bgImage));
    if (previewImg && ph && actions) {
      if (safeBg && bgModalOpen) {
        if (isVideoBg && previewVideo) {
          previewImg.removeAttribute('src');
          delete previewImg.dataset.rawBgKey;
          previewImg.hidden = true;
          if (previewVideo.dataset.rawBgKey !== safeBg) {
            previewVideo.src = safeBg;
            previewVideo.dataset.rawBgKey = safeBg;
          }
          previewVideo.hidden = false;
          bindPingPongVideo(previewVideo);
          previewVideo.play?.().catch(() => {});
        } else {
          if (previewVideo) {
            clearVideoEl(previewVideo);
            delete previewVideo.dataset.rawBgKey;
          }
          if (previewImg.dataset.rawBgKey !== safeBg) {
            previewImg.src = safeBg;
            previewImg.dataset.rawBgKey = safeBg;
          }
          previewImg.hidden = false;
        }
        ph.hidden = true;
        actions.hidden = false;
      } else {
        if (previewVideo) {
          clearVideoEl(previewVideo);
          delete previewVideo.dataset.rawBgKey;
        }
        previewImg.removeAttribute('src');
        delete previewImg.dataset.rawBgKey;
        previewImg.hidden = true;
        ph.hidden = false;
        actions.hidden = !hasSavedBg;
      }
    }

    if ($('bgOpacitySlider')) $('bgOpacitySlider').value = String(ap.bgOpacity);
    if ($('bgOpacityVal')) $('bgOpacityVal').textContent = `${ap.bgOpacity}%`;
    if ($('bgBlurSlider')) $('bgBlurSlider').value = String(ap.bgBlur);
    if ($('bgBlurVal')) $('bgBlurVal').textContent = `${ap.bgBlur}px`;
    if ($('bgPosYSlider')) $('bgPosYSlider').value = String(ap.bgPosY);
    if ($('bgPosYVal')) $('bgPosYVal').textContent = `${ap.bgPosY}%`;
    if ($('bgGlassToggle')) $('bgGlassToggle').checked = Boolean(ap.bgGlass);
    if ($('sakuraFxToggle')) $('sakuraFxToggle').checked = Boolean(ap.sakuraEnabled);
    if ($('ayakaCursorToggle')) $('ayakaCursorToggle').checked = Boolean(ap.ayakaCursor);
    syncAyakaCursorPack();
  }

  const AYAKA_CURSOR_ROLES = [
    ['pointer', '--ayaka-cur-pointer', 'auto'],
    ['link', '--ayaka-cur-link', 'pointer'],
    ['text', '--ayaka-cur-text', 'text'],
    ['alt', '--ayaka-cur-alt', 'zoom-in'],
    ['unavailable', '--ayaka-cur-unavailable', 'not-allowed'],
    ['busy', '--ayaka-cur-busy', 'wait'],
    ['work', '--ayaka-cur-work', 'progress'],
    ['move', '--ayaka-cur-move', 'move'],
    ['cross', '--ayaka-cur-cross', 'crosshair'],
    ['help', '--ayaka-cur-help', 'help'],
    ['horz', '--ayaka-cur-horz', 'ew-resize'],
    ['vert', '--ayaka-cur-vert', 'ns-resize'],
    ['dgn1', '--ayaka-cur-dgn1', 'nwse-resize'],
    ['dgn2', '--ayaka-cur-dgn2', 'nesw-resize'],
    ['hand', '--ayaka-cur-hand', 'copy'],
  ];
  let ayakaCursorTimer = null;
  let ayakaCursorPreloaded = false;
  let ayakaCursorStep = 0;
  const ayakaCursorLastIdx = {};

  function applyAyakaCursorFrame(step) {
    const pack = window.AYAKA_CURSORS;
    if (!pack) return;
    const rootStyle = document.documentElement.style;
    for (let i = 0; i < AYAKA_CURSOR_ROLES.length; i++) {
      const [key, cssVar, fallback] = AYAKA_CURSOR_ROLES[i];
      const entry = pack[key];
      if (!entry || !Array.isArray(entry.frames) || entry.frames.length === 0) continue;
      const seq = Array.isArray(entry.seq) && entry.seq.length > 0 ? entry.seq : [0];
      const idx = seq[step % seq.length] || 0;
      if (ayakaCursorLastIdx[key] === idx) continue;
      ayakaCursorLastIdx[key] = idx;
      const src = entry.frames[idx] || entry.frames[0];
      const hx = entry.hot ? entry.hot[0] : 1;
      const hy = entry.hot ? entry.hot[1] : 1;
      rootStyle.setProperty(cssVar, `url("${src}") ${hx} ${hy}, ${fallback}`);
    }
  }

  function syncAyakaCursorPack() {
    const wantCursor = Boolean(state.appearance.ayakaCursor);
    document.body.classList.toggle('ayaka-cursor-enabled', wantCursor);
    const active = wantCursor && !isTouchCoarseDevice() && Boolean(window.AYAKA_CURSORS);
    if (!active || document.hidden) {
      if (ayakaCursorTimer) {
        clearInterval(ayakaCursorTimer);
        ayakaCursorTimer = null;
      }
      if (!wantCursor) {
        const rootStyle = document.documentElement.style;
        for (let i = 0; i < AYAKA_CURSOR_ROLES.length; i++) {
          rootStyle.removeProperty(AYAKA_CURSOR_ROLES[i][1]);
          delete ayakaCursorLastIdx[AYAKA_CURSOR_ROLES[i][0]];
        }
      }
      return;
    }
    if (!ayakaCursorPreloaded) {
      ayakaCursorPreloaded = true;
      const pack = window.AYAKA_CURSORS;
      Object.keys(pack).forEach((k) => {
        (pack[k]?.frames || []).forEach((src) => {
          const im = new Image();
          im.src = src;
        });
      });
    }
    applyAyakaCursorFrame(ayakaCursorStep);
    if (!ayakaCursorTimer) {
      const intervalMs = Math.max(60, Number(window.AYAKA_CURSORS?.pointer?.ms) || 100);
      ayakaCursorTimer = setInterval(() => {
        if (document.hidden || !state.appearance.ayakaCursor || isTouchCoarseDevice()) return;
        ayakaCursorStep = (ayakaCursorStep + 1) % 16;
        applyAyakaCursorFrame(ayakaCursorStep);
      }, intervalMs);
    }
  }

  async function saveAppAppearance() {
    savePrefs();
    if (!isAdminMode()) return;
    await storage.putSetting('appearance', {
      bgImage: sanitizeCoverMediaUrl(state.appearance.bgImage),
      bgOpacity: state.appearance.bgOpacity,
      bgBlur: state.appearance.bgBlur,
      bgPosY: state.appearance.bgPosY,
      bgGlass: Boolean(state.appearance.bgGlass),
      sakuraEnabled: Boolean(state.appearance.sakuraEnabled),
      ayakaCursor: Boolean(state.appearance.ayakaCursor),
    });
  }

  async function loadAppAppearance() {
    try {
      const saved = await storage.getSetting('appearance');
      if (saved && typeof saved === 'object') {
        state.appearance = {
          bgImage: sanitizeCoverMediaUrl(saved.bgImage || ''),
          bgOpacity: clampNumber(saved.bgOpacity, 15, 100, 55),
          bgBlur: clampNumber(saved.bgBlur, 0, 18, 2),
          bgPosY: clampNumber(saved.bgPosY, 0, 100, 50),
          bgGlass: typeof saved.bgGlass === 'boolean' ? saved.bgGlass : true,
          sakuraEnabled: typeof saved.sakuraEnabled === 'boolean' ? saved.sakuraEnabled : true,
          ayakaCursor: typeof saved.ayakaCursor === 'boolean' ? saved.ayakaCursor : true,
        };
      }
    } catch {}
    applyAppAppearance();
  }

  // ---------- Language / Age / Platform Classification Helpers ----------
  const LANG_FILTER_LABELS = {
    'vi:all': 'Game Việt Hóa',
    'vi:18': 'Game 18+ Việt Hóa',
    'vi:pc': 'Game PC Việt Hóa',
    'vi:android': 'Game Android Việt Hóa',
    'en:all': 'Game Tiếng Anh (EN)',
    'en:18': 'Game 18+ Tiếng Anh (EN)',
    'en:pc': 'Game PC Tiếng Anh (EN)',
    'en:android': 'Game Android Tiếng Anh (EN)',
    'android:all': 'Game Android',
  };

  const ADULT_TAG_SET = (() => {
    const set = new Set(['18+', 'nsfw', 'hentai', 'eroge', 'avn', 'futanari', 'harem', 'ntr (netorare)', 'netori', 'netorase']);
    TAG_CATALOG.forEach((cat) => {
      if (cat.id === 'nsfw' || cat.id === 'fetish') {
        cat.items.forEach((item) => set.add(item.en.toLowerCase()));
      }
    });
    return set;
  })();

  function isGameVi(game) {
    if (!game) return false;
    if (game.language === 'vi' || game.language === 'both') return true;
    if (game.language === 'en') return false;
    const text = [game.title, game.notes, ...(game.tags || [])].join(' ').toLowerCase();
    return /(việt hóa|viet hoa|tiếng việt|vietnamese|\[vh\]|\(vh\)|vh\])/i.test(text);
  }

  function isGameEn(game) {
    if (!game) return false;
    if (game.language === 'en' || game.language === 'both') return true;
    if (game.language === 'vi') return false;
    const tagsLower = (game.tags || []).map((t) => String(t).toLowerCase());
    if (tagsLower.some((t) => t === 'english audio' || t === 'english' || t === 'en' || t === 'tiếng anh')) {
      return true;
    }
    const text = `${game.title || ''} ${game.notes || ''}`.toLowerCase();
    return /(\[en\]|\(en\)|tiếng anh|english\s*(ver|version|edition|sub|audio)?\b)/i.test(text);
  }

  function isGame18(game) {
    if (!game) return false;
    if (game.isAdult18) return true;
    const tagsLower = (game.tags || []).map((t) => String(t).toLowerCase());
    if (tagsLower.some((t) => ADULT_TAG_SET.has(t))) return true;
    const text = `${game.title || ''} ${game.notes || ''}`.toLowerCase();
    return /(18\+|hentai|eroge|nsfw|\bavn\b)/i.test(text);
  }

  function isGamePc(game) {
    if (!game) return false;
    if (['PC', 'Steam', 'Epic', 'Web'].includes(game.platform)) return true;
    const tagsLower = (game.tags || []).map((t) => String(t).toLowerCase());
    return tagsLower.some((t) => ['windows', 'pc', 'macos', 'linux', 'web / browser', 'browser game', 'html5'].includes(t));
  }

  function isGameAndroid(game) {
    if (!game) return false;
    if (['Android', 'Mobile'].includes(game.platform)) return true;
    const tagsLower = (game.tags || []).map((t) => String(t).toLowerCase());
    if (tagsLower.some((t) => t === 'android' || t === 'mobile' || t === 'apk')) return true;
    const text = `${game.title || ''} ${game.notes || ''}`.toLowerCase();
    return /\b(android|apk)\b/i.test(text);
  }

  function matchesLangFilter(game, langFilter) {
    if (!langFilter || langFilter === 'all') return true;
    switch (langFilter) {
      case 'vi:all':
        return isGameVi(game);
      case 'vi:18':
        return isGameVi(game) && isGame18(game);
      case 'vi:pc':
        return isGameVi(game) && isGamePc(game);
      case 'vi:android':
        return isGameVi(game) && isGameAndroid(game);
      case 'en:all':
        return isGameEn(game);
      case 'en:18':
        return isGameEn(game) && isGame18(game);
      case 'en:pc':
        return isGameEn(game) && isGamePc(game);
      case 'en:android':
        return isGameEn(game) && isGameAndroid(game);
      case 'android:all':
        return isGameAndroid(game);
      default:
        return true;
    }
  }

  // ---------- Filtering & Rendering ----------
  function cleanSearchTokensText(str) {
    return normalizeSearchText(str)
      .replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9faf\uac00-\ud7af]+/g, ' ')
      .trim();
  }

  const SEARCH_STOP_WORDS = new Set(['the', 'of', 'and', 'a', 'an', 'in', 'on', 'to', 'for', 'by', 'va', 'cua']);

  function extractSignificantSearchTokens(cleanText) {
    const rawTokens = cleanText ? cleanText.split(/\s+/).filter(Boolean) : [];
    const filtered = rawTokens.filter((w) => w.length >= 2 && !SEARCH_STOP_WORDS.has(w));
    return filtered.length > 0 ? filtered : rawTokens;
  }

  function prepareSearchQueryContext(rawQuery) {
    const qRaw = String(rawQuery || '').trim().toLowerCase();
    const qClean = cleanSearchTokensText(qRaw);
    const qCompact = qClean.replace(/\s+/g, '');
    const qAllTokens = qClean ? qClean.split(/\s+/).filter(Boolean) : [];
    const qSigTokens = extractSignificantSearchTokens(qClean);
    return {
      raw: rawQuery,
      qRaw,
      qClean,
      qCompact,
      qAllTokens,
      qSigTokens,
    };
  }

  function computeTitleMatchScore(gameTitle, ctx) {
    const titleStr = String(gameTitle || '').trim();
    if (!titleStr || !ctx.qRaw) return 0;

    const tRaw = titleStr.toLowerCase();
    const tClean = cleanSearchTokensText(titleStr);
    const tCompact = tClean.replace(/\s+/g, '');

    if (tRaw === ctx.qRaw || (ctx.qClean && tClean === ctx.qClean)) return 1.0;
    if (tRaw.startsWith(ctx.qRaw) || (ctx.qClean && tClean.startsWith(ctx.qClean)) || (ctx.qCompact && tCompact.startsWith(ctx.qCompact))) {
      return 0.95;
    }
    if (
      tRaw.includes(ctx.qRaw) ||
      (ctx.qClean && tClean.includes(ctx.qClean)) ||
      (ctx.qCompact.length >= 2 && tCompact.includes(ctx.qCompact))
    ) {
      return 0.9;
    }

    if (ctx.qCompact.length < 3) return 0;

    let bestScore = 0;
    if (doesRemoteNameMatchTitle(titleStr, ctx.raw, 0.5)) {
      bestScore = Math.max(bestScore, 0.68);
    }

    const tSigTokens = extractSignificantSearchTokens(tClean);
    if (ctx.qSigTokens.length > 0 && tSigTokens.length > 0) {
      const tokenMatches = (a, b) => {
        if (a === b) return true;
        if (Math.min(a.length, b.length) >= 2 && (a.includes(b) || b.includes(a))) return true;
        if (Math.min(a.length, b.length) >= 3 && bigramDiceSimilarity(a, b) >= 0.5) return true;
        return false;
      };

      let qHits = 0;
      for (const qt of ctx.qSigTokens) {
        if (tSigTokens.some((tt) => tokenMatches(qt, tt))) qHits++;
      }
      let tHits = 0;
      for (const tt of tSigTokens) {
        if (ctx.qSigTokens.some((qt) => tokenMatches(qt, tt))) tHits++;
      }

      const tokenRatio = Math.max(qHits / ctx.qSigTokens.length, tHits / tSigTokens.length);
      if (tokenRatio >= 0.5) {
        bestScore = Math.max(bestScore, 0.5 + tokenRatio * 0.35);
      }
    }

    if (tCompact.length >= 3) {
      const charDice = bigramDiceSimilarity(ctx.qCompact, tCompact);
      if (charDice >= 0.5) {
        bestScore = Math.max(bestScore, 0.5 + charDice * 0.35);
      }
    }

    return bestScore;
  }

  function scoreSingleTitlePair(aStr, bStr) {
    const qStr = String(aStr || '').trim();
    const tStr = String(bStr || '').trim();
    if (qStr.length < 3 || !tStr) return 0;

    const qRaw = qStr.toLowerCase();
    const tRaw = tStr.toLowerCase();
    const qClean = cleanSearchTokensText(qStr);
    const tClean = cleanSearchTokensText(tStr);
    const qCompact = qClean.replace(/\s+/g, '');
    const tCompact = tClean.replace(/\s+/g, '');
    if (qCompact.length < 3 || tCompact.length < 3) return 0;

    if (qRaw === tRaw || qClean === tClean || qCompact === tCompact) {
      return 100;
    }

    let bestRatio = bigramDiceSimilarity(qCompact, tCompact);

    if (tCompact.includes(qCompact) || qCompact.includes(tCompact)) {
      const minLen = Math.min(qCompact.length, tCompact.length);
      const lenRatio = minLen / Math.max(qCompact.length, tCompact.length);
      bestRatio = Math.max(bestRatio, minLen >= 5 ? Math.max(lenRatio, 0.58) : lenRatio);
    }

    const qTokens = extractSignificantSearchTokens(qClean);
    const tTokens = extractSignificantSearchTokens(tClean);
    if (qTokens.length > 0 && tTokens.length > 0) {
      const tokenMatches = (a, b) => {
        if (a === b) return true;
        if (Math.min(a.length, b.length) >= 3 && (a.includes(b) || b.includes(a))) return true;
        return Math.min(a.length, b.length) >= 3 && bigramDiceSimilarity(a, b) >= 0.5;
      };
      let qHits = 0;
      for (const qt of qTokens) {
        if (tTokens.some((tt) => tokenMatches(qt, tt))) qHits++;
      }
      let tHits = 0;
      for (const tt of tTokens) {
        if (qTokens.some((qt) => tokenMatches(qt, tt))) tHits++;
      }
      const symTokenRatio = (qHits + tHits) / (qTokens.length + tTokens.length);
      bestRatio = Math.max(bestRatio, symTokenRatio);

      const qCov = qHits / qTokens.length;
      const tCov = tHits / tTokens.length;
      if (qTokens.length >= 2 && qCov >= 0.5) {
        bestRatio = Math.max(bestRatio, 0.48 + qCov * 0.34);
      }
      if (tTokens.length >= 2 && tCov >= 0.5) {
        bestRatio = Math.max(bestRatio, 0.48 + tCov * 0.34);
      }
      if (
        (qTokens.length === 1 && qCompact.length >= 4 && tTokens.includes(qTokens[0])) ||
        (tTokens.length === 1 && tCompact.length >= 4 && qTokens.includes(tTokens[0]))
      ) {
        bestRatio = Math.max(bestRatio, 0.56);
      }
    }

    return Math.min(100, Math.round(bestRatio * 100));
  }

  const TITLE_DUP_BOILERPLATE_RE = /^(?:18\+?|18\+(?:en|vh|jp|cn|kr|vi)|nsfw|adult|r18\+?|vh|en|eng|jp|cn|kr|vi|vietsub|viet\s*hoa|việt\s*hóa|english|japanese|chinese|korean|raw|mtl|pc|windows|win|mac|macos|linux|android|apk|ios|web|full|final|complete|completed|demo|beta|alpha|uncensored|censored|decensored|mod|cheat|se|ren3d|erovns|agvn|gvnvh18|gin17(?:\+1)?|ntrman|v\d+(?:[.\-_]\d+)*[a-z]?|ch\.?\s*\d+(?:[.\-_]\d+)*|up\.?\s*\d+(?:[.\-_]\d+)*|ep\.?\s*\d+(?:[.\-_]\d+)*(?:-\d+)?|\d{2}[\/\-]\d{2}(?:[\/\-]\d{2,4})?)$/i;

  function isTitleBoilerplateChunk(text) {
    const clean = String(text || '').trim().replace(/\s+/g, ' ');
    if (!clean) return true;
    const words = clean.split(/[\s/|,&_.\-]+/).filter(Boolean);
    return words.length > 0 && words.every((w) => TITLE_DUP_BOILERPLATE_RE.test(w));
  }

  function stripDuplicateTitleBoilerplate(titleStr) {
    let s = String(titleStr || '').trim();
    if (!s) return '';
    // Remove bracketed metadata tags anywhere if the whole bracket is boilerplate, e.g. [18+ EN], [18+ VH], (APK), (MOD), [v1.0]
    s = s.replace(/[\[\(【]\s*([^\]\)】]{1,40})\s*[\]\)】]/g, (full, inner) =>
      isTitleBoilerplateChunk(inner) ? ' ' : full
    );
    // Also ignore an incomplete trailing/leading opening bracket while user is still typing "[18+ EN"
    s = s.replace(/^\s*[\[\(【]\s*([^\]\)】]{1,25})$/, (full, inner) =>
      isTitleBoilerplateChunk(inner) ? '' : full
    );
    s = s.replace(/^\s*(?:18\+?|r18|nsfw)\s*(?:[-–—:|\/]\s*)?(?:en|vh|jp|cn|kr|việt\s*hóa|viet\s*hoa)?\b[\s\-–—:|]*/i, (full) =>
      isTitleBoilerplateChunk(full.replace(/[\-–—:|]+/g, ' ')) ? '' : full
    );
    return s.replace(/\s+/g, ' ').trim();
  }

  function extractTitleSegmentsForDup(titleStr) {
    const raw = stripDuplicateTitleBoilerplate(titleStr);
    if (!raw) return [];
    const parts = raw
      .split(/[-–—:|()\[\]\/]+/)
      .map((s) => s.trim())
      .filter((s) => !isTitleBoilerplateChunk(s) && cleanSearchTokensText(s).replace(/\s+/g, '').length >= 4);
    return parts.length > 1 ? parts : [];
  }

  function computeDuplicateTitlePercent(rawInputTitle, rawExistingTitle) {
    const qBase = stripDuplicateTitleBoilerplate(rawInputTitle);
    const tBase = stripDuplicateTitleBoilerplate(rawExistingTitle);
    if (!qBase || !tBase) return 0;

    let best = scoreSingleTitlePair(qBase, tBase);
    if (best >= 95) return best;

    const qSegments = [qBase, ...extractTitleSegmentsForDup(qBase)];
    const tSegments = [tBase, ...extractTitleSegmentsForDup(tBase)];
    if (qSegments.length > 1 || tSegments.length > 1) {
      for (const qs of qSegments) {
        for (const ts of tSegments) {
          const segPct = scoreSingleTitlePair(qs, ts);
          if (segPct > best) best = segPct;
          if (best >= 100) return 100;
        }
      }
    }
    return best;
  }

  let lastTitleDupToastKey = '';

  function renderTitleDuplicateNotice(options = {}) {
    const allowToast = Boolean(options && options.allowToast);
    const box = $('titleDuplicateNotice');
    const titleInput = $('gameTitleInput');
    if (!box || !titleInput) return null;

    const rawTitle = String(
      options && typeof options.overrideTitle === 'string' ? options.overrideTitle : titleInput.value
    ).trim();
    const coreInputTitle = stripDuplicateTitleBoilerplate(rawTitle);
    const searchCtx = coreInputTitle.length >= 2 ? prepareSearchQueryContext(coreInputTitle) : null;
    if (!searchCtx || (!searchCtx.qRaw && searchCtx.qCompact.length < 2) || state.games.length === 0) {
      box.hidden = true;
      box.classList.remove('is-exact');
      box.innerHTML = '';
      lastTitleDupToastKey = '';
      return null;
    }

    const currentId = $('gameIdInput')?.value || '';
    const matches = [];
    for (let i = 0; i < state.games.length; i++) {
      const g = state.games[i];
      if (!g || g.id === currentId) continue;
      const coreExistingTitle = stripDuplicateTitleBoilerplate(g.title);
      if (!coreExistingTitle) continue;
      const dupPct = coreInputTitle.length >= 3 ? computeDuplicateTitlePercent(coreInputTitle, coreExistingTitle) : 0;
      const extTitlePct = Math.round(computeTitleMatchScore(coreExistingTitle, searchCtx) * 100);
      const titlePct = Math.max(dupPct, extTitlePct);
      const extFullScore = computeGameSearchScore({ ...g, title: coreExistingTitle }, searchCtx);
      if (titlePct >= 45 || extFullScore > 0) {
        const matchedByTitle = titlePct >= 45;
        const pct = matchedByTitle ? titlePct : Math.max(30, Math.round(extFullScore * 100));
        matches.push({
          game: g,
          pct,
          matchedByTitle,
          sortScore: matchedByTitle ? 1000 + pct : pct,
        });
      }
    }

    if (matches.length === 0) {
      box.hidden = true;
      box.classList.remove('is-exact');
      box.innerHTML = '';
      lastTitleDupToastKey = '';
      return null;
    }

    matches.sort((a, b) => b.sortScore - a.sortScore || (b.game.updatedAt || 0) - (a.game.updatedAt || 0));
    const topMatches = matches.slice(0, 5);
    const best = topMatches[0];
    const isExact = best.matchedByTitle && best.pct >= 95;
    box.classList.toggle('is-exact', isExact);

    const rowsHtml = topMatches
      .map(({ game, pct, matchedByTitle }) => {
        const statusText = STATUS_LABELS[game.status] || 'Lưu trữ';
        const matchLabel = matchedByTitle ? `Giống ${pct}%` : 'Khớp từ khóa kho';
        return `
          <div class="title-dup-item">
            <div class="title-dup-item-info">
              <span class="title-dup-name" title="${escapeHtml(game.title)}">${escapeHtml(game.title)}</span>
              <span class="title-dup-pct">${matchLabel} • ${escapeHtml(statusText)}</span>
            </div>
            <div class="title-dup-actions">
              <button type="button" class="title-dup-view-btn" data-open-dup-game="${escapeHtml(game.id)}">👁 Xem</button>
              <button type="button" class="title-dup-view-btn" data-edit-dup-game="${escapeHtml(game.id)}">✎ Sửa</button>
            </div>
          </div>
        `;
      })
      .join('');

    box.innerHTML = `
      <div class="title-dup-header">
        ${
          best.matchedByTitle
            ? `⚠ Đã tồn tại game <u>${escapeHtml(best.game.title)}</u> trong thư viện (giống ${best.pct}%)`
            : `🔍 Tìm thấy game liên quan <u>${escapeHtml(best.game.title)}</u> trong kho`
        }${matches.length > 1 ? ` · Tổng ${matches.length} game tìm thấy` : ''}
      </div>
      <div class="title-dup-list">${rowsHtml}</div>
    `;
    box.hidden = false;

    if (allowToast && !currentId && best.matchedByTitle) {
      const toastKey = `${best.game.id}:${best.pct >= 95 ? 'exact' : 'sim'}`;
      if (lastTitleDupToastKey !== toastKey) {
        lastTitleDupToastKey = toastKey;
        showToast(`⚠ Tên gần giống game "${best.game.title}" (${best.pct}%) đã có trong kho!`, 'info');
      }
    }
    return { best, matches };
  }

  function computeGameSearchScore(game, ctx) {
    if (!ctx.qRaw) return 1;

    const titleScore = computeTitleMatchScore(game.title, ctx);
    if (titleScore >= 0.9) return titleScore;

    const secondaryParts = [
      game.source,
      game.url,
      game.author,
      game.version,
      game.platform,
      game.notes,
      game.exePath,
      ...(game.tags || []),
      ...(game.extraLinks || []).map((l) => `${l.label || ''} ${l.url || ''}`),
      ...(game.downloadGroups || []).flatMap((grp) => [
        grp?.title || '',
        ...(grp?.links || []).map((l) => `${l?.label || ''} ${l?.url || ''}`),
      ]),
    ]
      .filter(Boolean)
      .join(' ');

    const hayRaw = secondaryParts.toLowerCase();
    const hayClean = cleanSearchTokensText(secondaryParts);
    const hayCompact = hayClean.replace(/\s+/g, '');

    let secondaryScore = 0;
    if (hayRaw.includes(ctx.qRaw) || (ctx.qClean && hayClean.includes(ctx.qClean))) {
      secondaryScore = 0.42;
    } else if (ctx.qCompact.length >= 2 && hayCompact.includes(ctx.qCompact)) {
      secondaryScore = 0.38;
    } else if (ctx.qAllTokens.length >= 2 && ctx.qAllTokens.every((tok) => hayClean.includes(tok))) {
      secondaryScore = 0.35;
    }

    return Math.max(titleScore, secondaryScore);
  }

  function getFilteredGames() {
    const { search, status, source, platform, tag, langFilter, sort } = state.filters;
    const q = search.trim().toLowerCase();
    const searchCtx = q ? prepareSearchQueryContext(search) : null;
    const scoreMap = searchCtx ? new Map() : null;

    const filtered = state.games.filter((g) => {
      if (status === 'favorite' && !g.isFavorite) return false;
      if (status !== 'all' && status !== 'favorite' && g.status !== status) return false;
      if (source && source !== 'all') {
        const eff = getEffectiveGameSource(g);
        if (source === 'GVNVH18' && !hasGvnvh18Tag(g) && eff !== 'GVNVH18') return false;
        else if (source === 'EroVNS' && !hasEroVnsTag(g) && eff !== 'EroVNS') return false;
        else if (source === 'AGVN' && !hasAgvnTag(g) && eff !== 'AGVN') return false;
        else if (source === 'GIN17+1' && !hasGin17Tag(g) && eff !== 'GIN17+1') return false;
        else if (!['GVNVH18', 'EroVNS', 'AGVN', 'GIN17+1'].includes(source) && eff.toLowerCase() !== source.toLowerCase()) {
          return false;
        }
      }
      if (platform !== 'all' && g.platform !== platform) return false;
      if (tag !== 'all' && !(g.tags || []).includes(tag)) return false;
      if (!matchesLangFilter(g, langFilter)) return false;

      if (searchCtx) {
        const score = computeGameSearchScore(g, searchCtx);
        if (score <= 0) return false;
        scoreMap.set(g.id, score);
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (scoreMap) {
        const sa = scoreMap.get(a.id) || 0;
        const sb = scoreMap.get(b.id) || 0;
        if (Math.abs(sb - sa) > 0.04) return sb - sa;
      }
      const favDiff = (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0);
      if (favDiff !== 0) return favDiff;
      switch (sort) {
        case 'oldest':
          return (a.createdAt || 0) - (b.createdAt || 0);
        case 'title':
          return (a.title || '').localeCompare(b.title || '', 'vi');
        case 'rating':
          return (b.rating || 0) - (a.rating || 0) || (b.createdAt || 0) - (a.createdAt || 0);
        case 'recent_open':
          return (b.lastOpenedAt || 0) - (a.lastOpenedAt || 0) || (b.createdAt || 0) - (a.createdAt || 0);
        case 'newest':
        default:
          return (b.createdAt || 0) - (a.createdAt || 0);
      }
    });

    return filtered;
  }

  function updateStats() {
    updateNavCounts();
  }

  function updateNavCounts() {
    const games = state.games;
    if ($('navGamesCount')) $('navGamesCount').textContent = games.length;
    if ($('navFavCount')) $('navFavCount').textContent = games.filter((g) => g.isFavorite).length;
    if ($('navViCount')) $('navViCount').textContent = games.filter((g) => isGameVi(g)).length;

    document.querySelectorAll('[data-lang-count]').forEach((el) => {
      const key = el.dataset.langCount;
      el.textContent = games.filter((g) => matchesLangFilter(g, key)).length;
    });
  }

  function syncPrimaryNavTabs() {
    const isFav = state.filters.status === 'favorite';
    const lf = state.filters.langFilter || 'all';
    const isVi = lf.startsWith('vi:');

    if ($('navFavoritesTab')) $('navFavoritesTab').classList.toggle('active', isFav);
    if ($('navGamesTab')) $('navGamesTab').classList.toggle('active', lf === 'all' && !isFav);
    if ($('navViTab')) $('navViTab').classList.toggle('active', isVi);

    if ($('navViLabel')) {
      $('navViLabel').textContent = isVi && lf !== 'vi:all' ? LANG_FILTER_LABELS[lf] : 'Game Việt Hóa';
    }

    document.querySelectorAll('.nav-dropdown-menu [data-lang-filter]').forEach((item) => {
      item.classList.toggle('active', item.dataset.langFilter === lf);
    });
  }

  function closeNavDropdownMenus() {
    const viMenu = $('navViMenu');
    if (viMenu) viMenu.hidden = true;
    $('navViTab')?.setAttribute('aria-expanded', 'false');
  }

  function normalizeExePath(raw) {
    return String(raw || '').trim().replace(/^["']+|["']+$/g, '').trim();
  }

  function getExeFilename(exePath) {
    const clean = normalizeExePath(exePath);
    if (!clean) return '';
    return clean.split(/[\\/]/).pop() || clean;
  }

  async function launchGameExe(id) {
    const game = state.games.find((g) => g.id === id);
    if (!game) return;
    const exePath = isAdminMode() ? normalizeExePath(game.exePath) : '';
    if (!exePath) {
      showToast('Game này chưa có đường dẫn file .exe.', 'error');
      return;
    }

    try {
      const resp = await fetch('/api/launch-exe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: exePath }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        showToast(data.error || 'Không thể khởi động file .exe.', 'error');
        return;
      }
      game.lastOpenedAt = Date.now();
      await storage.put(game);
      showToast(`🚀 Đang khởi động "${game.title}"!`, 'success');
    } catch {
      showToast('Hãy mở web qua KhoNhaYashiro.exe hoặc start-server.ps1 để chạy trực tiếp file .exe.', 'error');
    }
  }

  function switchSection(section, langFilter = 'all') {
    stopHoverCoverVideo();
    hideGameHoverPopover();
    closeNavDropdownMenus();

    state.activeSection = 'games';
    if ($('gamesSection')) $('gamesSection').hidden = false;
    if ($('gallerySection')) $('gallerySection').hidden = true;
    const gg = $('galleryGrid');
    if (gg) {
      gg.innerHTML = '';
      gg._lightboxQueue = null;
    }

    state.filters.tag = state.filters.tag;
    if (section === 'favorites') {
      const nextFav = state.filters.status === 'favorite' ? 'all' : 'favorite';
      state.filters.status = nextFav;
      if (nextFav === 'favorite') {
        state.filters.langFilter = 'all';
      }
    } else if (section === 'lang') {
      state.filters.langFilter = langFilter || 'all';
      if (state.filters.status === 'favorite') {
        state.filters.status = 'all';
      }
    } else {
      state.filters.langFilter = 'all';
      state.filters.status = 'all';
    }
    state.pagination.page = 1;

    document.querySelectorAll('#statusFilterTabs .pill-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.status === state.filters.status);
    });
    syncPrimaryNavTabs();
    renderGames();
  }

  let lastTagFilterSignature = '';

  function updateTagFilterOptions() {
    const select = $('tagFilter');
    if (!select) return;
    const prev = state.filters.tag;
    const tagCounts = new Map();
    state.games.forEach((g) => {
      (g.tags || []).forEach((t) => {
        tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
      });
    });

    const sortedTags = Array.from(tagCounts.keys()).sort((a, b) => a.localeCompare(b, 'vi'));
    const nextSignature = sortedTags.map((t) => `${t}\u0001${tagCounts.get(t)}`).join('\u0002');

    if (nextSignature !== lastTagFilterSignature) {
      lastTagFilterSignature = nextSignature;
      const fragment = document.createDocumentFragment();
      const allOpt = document.createElement('option');
      allOpt.value = 'all';
      allOpt.textContent = 'Mọi thể loại';
      fragment.appendChild(allOpt);

      sortedTags.forEach((tag) => {
        const opt = document.createElement('option');
        opt.value = tag;
        const info = getTagMeaning(tag);
        const viNote = info?.vi ? ` — ${info.vi}` : '';
        opt.textContent = `${tag}${viNote} (${tagCounts.get(tag)})`;
        if (info?.vi) opt.title = `${tag}: ${info.vi}`;
        fragment.appendChild(opt);
      });
      select.innerHTML = '';
      select.appendChild(fragment);
    }

    if (prev !== 'all' && tagCounts.has(prev)) {
      select.value = prev;
      const activeInfo = getTagMeaning(prev);
      select.title = activeInfo?.vi ? `${prev} — ${activeInfo.vi}` : prev;
    } else {
      state.filters.tag = 'all';
      select.value = 'all';
      select.title = 'Lọc theo thể loại';
    }
  }

  function updateActiveFiltersBar(resultCount) {
    const { search, status, source, platform, tag, langFilter } = state.filters;
    const hasFilters = Boolean(
      search.trim() || status !== 'all' || (source && source !== 'all') || platform !== 'all' || tag !== 'all' || (langFilter && langFilter !== 'all')
    );
    const bar = $('activeFiltersBar');
    if (!hasFilters) {
      bar.hidden = true;
      return;
    }
    const parts = [];
    if (langFilter && langFilter !== 'all') parts.push(`Phân loại: ${LANG_FILTER_LABELS[langFilter] || langFilter}`);
    if (status !== 'all') parts.push(`Trạng thái: ${status === 'favorite' ? 'Yêu thích' : STATUS_LABELS[status] || status}`);
    if (source && source !== 'all') parts.push(`Bên nguồn: ${source === 'EroVNS' ? 'EROVNS' : source}`);
    if (platform !== 'all') parts.push(`Nền tảng: ${platform}`);
    if (tag !== 'all') {
      const tagInfo = getTagMeaning(tag);
      parts.push(`Thể loại: ${tag}${tagInfo?.vi ? ` (${tagInfo.vi})` : ''}`);
    }
    if (search.trim()) parts.push(`Từ khóa: "${search.trim()}"`);

    $('activeFiltersText').textContent = `Hiển thị ${resultCount} kết quả — ${parts.join(' • ')}`;
    bar.hidden = false;
  }

  function updateCarouselGroupControls(filteredList, options = {}) {
    const forceRebuildList = options === true || Boolean(options && options.forceRebuildList);
    const skipListRebuild = Boolean(options && options.skipListRebuild);
    const wrap = $('carouselGroupWrap');
    if (!wrap) return;
    wrap.hidden = false;

    if (state.carouselGroupMode === 'custom' && state.carouselGroupTags.length === 0) {
      state.carouselGroupMode = 'none';
    }

    const labelEl = $('carouselGroupBtnLabel');
    const btnEl = $('carouselGroupBtn');
    const isGrouped = state.carouselGroupMode !== 'none';
    if (btnEl) btnEl.classList.toggle('is-active', isGrouped);
    if (labelEl) {
      if (state.carouselGroupMode === 'all') {
        labelEl.textContent = 'Nhóm thể loại: Tất cả';
      } else if (state.carouselGroupMode === 'custom') {
        labelEl.textContent = `Nhóm thể loại: Đã chọn ${state.carouselGroupTags.length}`;
      } else {
        labelEl.textContent = 'Nhóm thể loại: Không';
      }
    }

    document.querySelectorAll('#carouselGroupMenu [data-group-mode]').forEach((item) => {
      item.classList.toggle('active', item.dataset.groupMode === state.carouselGroupMode);
    });

    const menuEl = $('carouselGroupMenu');
    if (skipListRebuild || (!forceRebuildList && (!menuEl || menuEl.hidden))) {
      return;
    }

    const listEl = $('carouselGroupTagList');
    if (!listEl) return;

    const baseList = Array.isArray(filteredList) ? filteredList : getFilteredGames();
    const counts = new Map();
    const sourceGames = baseList.length > 0 ? baseList : state.games;
    sourceGames.forEach((g) => {
      (g.tags || []).forEach((t) => {
        counts.set(t, (counts.get(t) || 0) + 1);
      });
    });
    state.carouselGroupTags.forEach((t) => {
      if (!counts.has(t)) counts.set(t, 0);
    });

    const q = ($('carouselGroupSearchInput')?.value || '').trim().toLowerCase();
    const qNorm = normalizeSearchText(q);
    const sorted = Array.from(counts.entries())
      .filter(([tag]) => {
        if (!qNorm) return true;
        const vi = getTagMeaning(tag)?.vi || '';
        return normalizeSearchText(tag).includes(qNorm) || normalizeSearchText(vi).includes(qNorm);
      })
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'vi'));

    if (sorted.length === 0) {
      listEl.innerHTML = '<div style="padding: 10px; font-size: 0.82rem; color: var(--text-dim); text-align: center;">Không có thể loại phù hợp</div>';
      return;
    }

    const prevScroll = listEl.scrollTop;
    const fragment = document.createDocumentFragment();
    sorted.forEach(([tag, count]) => {
      const row = document.createElement('label');
      const checked = state.carouselGroupMode === 'custom' && state.carouselGroupTags.includes(tag);
      row.className = 'carousel-group-tag-row' + (checked ? ' is-checked' : '');
      const viText = getTagMeaning(tag)?.vi || '';
      row.innerHTML = `
        <span class="carousel-group-tag-left">
          <input type="checkbox" value="${escapeHtml(tag)}" ${checked ? 'checked' : ''} />
          <span class="carousel-group-tag-name" title="${escapeHtml(viText ? `${tag} — ${viText}` : tag)}">${escapeHtml(tag)}${
            viText ? `<span class="carousel-group-tag-vi"> · ${escapeHtml(viText)}</span>` : ''
          }</span>
        </span>
        <span class="carousel-group-tag-count">${count}</span>
      `;
      fragment.appendChild(row);
    });
    listEl.replaceChildren(fragment);
    listEl.scrollTop = prevScroll;
  }

  function isScatTagText(tagText) {
    const k = String(tagText || '').trim().toLowerCase();
    return k === 'scat' || k === 'coprophagia';
  }

  function isWatersportsTagText(tagText) {
    const k = String(tagText || '').trim().toLowerCase();
    return (
      k === 'watersports / pissing' ||
      k === 'watersports' ||
      k === 'pissing' ||
      k === 'golden shower' ||
      k === 'urophilia'
    );
  }

  const GAME_SOURCE_TEAM_TAG_MAP = {
    GVNVH18: 'GVNVH18',
    EroVNS: 'EroVNS',
    AGVN: 'AGVN',
    'GIN17+1': 'GIN17+1',
  };

  const PRESET_GAME_SOURCES = ['GVNVH18', 'EroVNS', 'AGVN', 'GIN17+1'];

  function normalizeGameSource(raw) {
    const clean = String(raw || '').trim().slice(0, 40);
    if (!clean) return '';
    const k = clean.toLowerCase();
    if (k === 'gvnvh18') return 'GVNVH18';
    if (k === 'erovns') return 'EroVNS';
    if (k === 'agvn') return 'AGVN';
    if (k === 'gin17+1' || k === 'gin17') return 'GIN17+1';
    return clean;
  }

  function isPresetGameSource(sourceVal) {
    const s = normalizeGameSource(sourceVal);
    return PRESET_GAME_SOURCES.includes(s);
  }

  function isPresetSourceKey(raw) {
    const k = String(raw || '').trim().toLowerCase();
    return k === 'gvnvh18' || k === 'erovns' || k === 'agvn' || k === 'gin17+1' || k === 'gin17';
  }

  function isEroVnsTagText(tagText) {
    return String(tagText || '').trim().toLowerCase() === 'erovns';
  }

  function isCheatTagText(tagText) {
    const k = String(tagText || '').trim().toLowerCase();
    return k === 'cheat' || k === 'cheat mode' || k === 'cheat mod included';
  }

  function isGvnvh18TagText(tagText) {
    return String(tagText || '').trim().toLowerCase() === 'gvnvh18';
  }

  function isAgvnTagText(tagText) {
    return String(tagText || '').trim().toLowerCase() === 'agvn';
  }

  function isGin17TagText(tagText) {
    const k = String(tagText || '').trim().toLowerCase();
    return k === 'gin17+1' || k === 'gin17';
  }

  function isAnySourceTeamTagText(tagText) {
    return isPresetSourceKey(tagText);
  }

  function getEffectiveGameSource(game) {
    const explicit = normalizeGameSource(game?.source);
    if (explicit) return explicit;
    if (hasGvnvh18InTagsOnly(game) || gameHasGvnvh18InLinks(game)) return 'GVNVH18';
    if ((game?.tags || []).some(isEroVnsTagText)) return 'EroVNS';
    if ((game?.tags || []).some(isAgvnTagText)) return 'AGVN';
    if ((game?.tags || []).some(isGin17TagText)) return 'GIN17+1';
    return '';
  }

  function startsWithEroVnsPrefix(text) {
    return /^\s*[\[\(【]?\s*erovns/i.test(String(text || ''));
  }

  function hasAgvnSuffix(text) {
    const s = String(text || '').trim().split(/[?#]/)[0].trim();
    if (!s) return false;
    return /(?:^|[\s_\-\[\](【./])agvn[\]\)\s】]*(?:\.(?:zip|rar|7z|tar|gz|xz|exe|apk|iso)(?:\.\d+)?)?$/i.test(s);
  }

  function hasGvnvh18Suffix(text) {
    let s = String(text || '').trim();
    if (!s) return false;
    try {
      s = decodeURIComponent(s);
    } catch {}
    return /gvnvh18/i.test(s);
  }

  function collectAllGameUrls(game) {
    const urls = [];
    if (game?.url) urls.push(game.url);
    if (Array.isArray(game?.downloadGroups)) {
      game.downloadGroups.forEach((grp) => {
        if (grp && Array.isArray(grp.links)) {
          grp.links.forEach((lnk) => {
            if (lnk?.url) urls.push(lnk.url);
          });
        }
      });
    }
    if (Array.isArray(game?.extraLinks)) {
      game.extraLinks.forEach((lnk) => {
        if (lnk?.url) urls.push(lnk.url);
      });
    }
    return urls;
  }

  function gameHasGvnvh18InLinks(game) {
    return collectAllGameUrls(game).some((u) => hasGvnvh18Suffix(u));
  }

  function hasGvnvh18InTagsOnly(game) {
    return (game?.tags || []).some(isGvnvh18TagText);
  }

  function applyLinkDerivedTagsToRecord(game) {
    if (!game || typeof game !== 'object') return false;
    const urls = collectAllGameUrls(game);
    let changed = false;
    const tags = Array.isArray(game.tags) ? [...game.tags] : [];

    if (urls.some((u) => hasGvnvh18Suffix(u))) {
      if (!tags.some(isGvnvh18TagText)) {
        tags.unshift('GVNVH18');
        changed = true;
      }
      if (!game.hasAgvnLink) {
        game.hasAgvnLink = true;
        changed = true;
      }
    }

    if (
      urls.some((u) => {
        const fb = extractFilenameFallbackFromUrl(u);
        return fb && startsWithEroVnsPrefix(fb);
      })
    ) {
      if (!tags.some(isEroVnsTagText)) {
        tags.unshift('EroVNS');
        changed = true;
      }
    }

    if (urls.some((u) => hasAgvnSuffix(u))) {
      if (!tags.some(isCheatTagText)) {
        tags.unshift('Cheat');
        changed = true;
      }
      if (!game.hasAgvnLink) {
        game.hasAgvnLink = true;
        changed = true;
      }
    }

    if (changed) {
      game.tags = tags;
    }
    return changed;
  }

  function getTagToneClass(tagText) {
    if (isScatTagText(tagText)) return ' tag-tone-brown';
    if (isWatersportsTagText(tagText)) return ' tag-tone-yellow';
    if (isEroVnsTagText(tagText)) return ' tag-tone-erovns';
    if (isCheatTagText(tagText)) return ' tag-tone-cheat';
    if (isGvnvh18TagText(tagText)) return ' tag-tone-gvnvh18';
    if (isAgvnTagText(tagText)) return ' tag-tone-agvn';
    if (isGin17TagText(tagText)) return ' tag-tone-gin17';
    return '';
  }

  function hasScatTag(game) {
    return (game?.tags || []).some(isScatTagText);
  }

  function hasWatersportsTag(game) {
    return (game?.tags || []).some(isWatersportsTagText);
  }

  function hasEroVnsTag(game) {
    return normalizeGameSource(game?.source) === 'EroVNS' || (game?.tags || []).some(isEroVnsTagText);
  }

  function hasCheatTag(game) {
    return (game?.tags || []).some(isCheatTagText);
  }

  function hasGvnvh18Tag(game) {
    return normalizeGameSource(game?.source) === 'GVNVH18' || hasGvnvh18InTagsOnly(game) || gameHasGvnvh18InLinks(game);
  }

  function hasAgvnTag(game) {
    return normalizeGameSource(game?.source) === 'AGVN' || (game?.tags || []).some(isAgvnTagText);
  }

  function hasGin17Tag(game) {
    return normalizeGameSource(game?.source) === 'GIN17+1' || (game?.tags || []).some(isGin17TagText);
  }

  function hasNtrTag(game) {
    return (game?.tags || []).some((t) => {
      const k = String(t || '').trim().toLowerCase();
      return k === 'ntr (netorare)' || k === 'ntr' || k === 'netorare' || k === 'netorare / ntr';
    });
  }

  function hasCheatingTag(game) {
    return (game?.tags || []).some((t) => {
      const k = String(t || '').trim().toLowerCase();
      return k === 'cheating / infidelity' || k === 'cheating' || k === 'infidelity' || k === 'ngoại tình';
    });
  }

  function hasNetoriTag(game) {
    return (game?.tags || []).some((t) => {
      const k = String(t || '').trim().toLowerCase();
      return (
        k === 'netori' ||
        k === 'netori (寝取り)' ||
        k === '寝取り' ||
        k === 'ntr (netori)' ||
        /^netori\s*\(/i.test(k)
      );
    });
  }

  function createGameCardElement(game) {
    const card = document.createElement('article');
    card.className = 'game-card';
    card.dataset.id = game.id;

    const safeCover = sanitizeCoverMediaUrl(game.coverImage);
    const isVideoCover = isVideoCoverSrc(safeCover);
    const isGifCover = !isVideoCover && isGifImageSrc(safeCover);
    const skipHeavyMediaInSafeMode =
      safeBootRecoveryMode &&
      ((isGifCover && safeCover.length > 3000000) || (isVideoCover && safeCover.length > 20000000));
    const renderCoverSrc = safeCover && !skipHeavyMediaInSafeMode ? resolveRenderableImageSrc(safeCover) : '';
    const firstDlLink = normalizeDownloadGroups(game.downloadGroups)
      .flatMap((g) => g.links || [])
      .find((l) => l && l.url)?.url;
    const primaryUrl = sanitizeUrl(game.url, false) || firstDlLink || '';
    const exePath = isAdminMode() ? normalizeExePath(game.exePath) : '';
    const exeFileName = getExeFilename(exePath);
    const safeLink = primaryUrl || '#';
    const domain = primaryUrl ? getDomain(primaryUrl) : '';
    const statusLabel = STATUS_LABELS[game.status] || 'Lưu trữ';
    const stars = game.rating ? '★'.repeat(game.rating) + '☆'.repeat(5 - game.rating) : '';

    const coverStyle = coverTransformStyleVars(game.coverTransform);
    const coverHtml = renderCoverSrc
      ? isVideoCover
        ? `<video class="card-cover-video" autoplay muted playsinline preload="metadata" style="${coverStyle}"></video>`
        : isGifCover
          ? `<img class="card-cover-img is-gif-cover" alt="${escapeHtml(game.title)}" loading="lazy" decoding="async" style="${coverStyle}" /><canvas class="card-cover-gif-canvas" style="${coverStyle}" hidden></canvas>`
          : `<img class="card-cover-img" alt="${escapeHtml(game.title)}" loading="lazy" decoding="async" style="${coverStyle}" />`
      : `<div class="card-cover-placeholder" style="background: ${hashGradient(game.title)}">
           <span class="placeholder-initials">${escapeHtml(getInitials(game.title))}</span>
           <span>${escapeHtml(game.platform || 'Game')}</span>
         </div>`;

    const tagsHtml = (game.tags || [])
      .slice(0, 4)
      .map((t) => `<button type="button" class="tag-chip${getTagToneClass(t)}" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`)
      .join('');

    const titleFontFamily = getTitleFontFamily(game.titleFont);
    const titleStyleAttr = titleFontFamily ? ` style="font-family: ${escapeHtml(titleFontFamily)}"` : '';

    const langBadgeHtml =
      game.language === 'vi'
        ? '<span class="badge">VH</span>'
        : game.language === 'en'
          ? '<span class="badge">EN</span>'
          : game.language === 'both'
            ? '<span class="badge">VH/EN</span>'
            : '';

    const metaParts = [
      game.version,
      game.playtime ? `⏱ ${game.playtime}` : '',
      game.fileSize,
      game.author,
      game.updateDate,
    ].filter(Boolean);
    const isNtrGame = hasNtrTag(game);
    const isCheatingGame = hasCheatingTag(game);
    const isNetoriGame = hasNetoriTag(game);
    const isScatGame = hasScatTag(game);
    const isWatersportsGame = hasWatersportsTag(game);
    const isEroVnsGame = hasEroVnsTag(game);
    const isCheatGame = hasCheatTag(game);
    const isGvnvh18Game = hasGvnvh18Tag(game);
    const isAgvnGame = hasAgvnTag(game);
    const isGin17Game = hasGin17Tag(game);
    const effectiveSource = getEffectiveGameSource(game);
    const isCustomSourceGame = Boolean(effectiveSource && !isPresetGameSource(effectiveSource));
    const ntrFlagsHtml = [
      isNtrGame
        ? '<span class="card-ntr-flag" title="Game có tag NTR (Netorare)">NTR</span>'
        : isCheatingGame
          ? '<span class="card-cheating-flag" title="Game có tag Cheating / Infidelity (Ngoại tình)">NTR</span>'
          : '',
      isNetoriGame ? '<span class="card-netori-flag" title="Game có tag Netori (寝取り)">NTR</span>' : '',
      isScatGame ? '<span class="card-scat-flag" title="Game có tag Scat">Scat</span>' : '',
      isWatersportsGame
        ? '<span class="card-watersports-flag" title="Game có tag Watersports / Pissing">Watersports</span>'
        : '',
      isEroVnsGame ? '<span class="card-erovns-flag" title="Nguồn / Bên EroVNS">EroVNS</span>' : '',
      isCheatGame ? '<span class="card-cheat-flag" title="Game có tag Cheat">Cheat</span>' : '',
      isGvnvh18Game ? '<span class="card-gvnvh18-flag" title="Nguồn / Bên GVNVH18">GVNVH18</span>' : '',
      isAgvnGame ? '<span class="card-agvn-flag" title="Nguồn / Bên AGVN">AGVN</span>' : '',
      isGin17Game ? '<span class="card-gin17-flag" title="Nguồn / Bên GIN17+1">GIN17+1</span>' : '',
      isCustomSourceGame
        ? `<span class="card-custom-source-flag" title="Nguồn / Bên ${escapeHtml(effectiveSource)}">${escapeHtml(effectiveSource)}</span>`
        : '',
    ]
      .filter(Boolean)
      .join('');
    const metaSubHtml =
      metaParts.length > 0
        ? `<div class="card-meta-sub">${metaParts.map((m) => `<span>${escapeHtml(m)}</span>`).join('<span>•</span>')}</div>`
        : '';

    card.innerHTML = `
      <div class="card-cover-wrap" data-action="card-open" title="Nhấn 1 lần để xem kho ảnh • Nhấp đúp để mở chi tiết game">
        ${coverHtml}
        <div class="card-top-badges">
          <div class="badge-group">
            <span class="badge">${escapeHtml(game.platform || 'PC')}</span>
            <span class="badge badge-status-${escapeHtml(game.status || 'wishlist')}">${escapeHtml(statusLabel)}</span>
            ${langBadgeHtml}
          </div>
          ${
            isAdminMode()
              ? `<button type="button" class="fav-float-btn ${game.isFavorite ? 'active' : ''}" data-action="fav" title="Yêu thích">
            ${game.isFavorite ? '♥' : '♡'}
          </button>`
              : game.isFavorite
                ? '<span class="fav-float-btn active" title="Game yêu thích" style="cursor:default;">♥</span>'
                : ''
          }
        </div>
        ${ntrFlagsHtml ? `<div class="card-ntr-stack">${ntrFlagsHtml}</div>` : ''}
      </div>

      <div class="card-body">
        <div class="card-main-info">
          <div class="card-title-row">
            <h3 class="card-title" data-action="card-open" title="Nhấn 1 lần để xem kho ảnh • Nhấp đúp để mở chi tiết game"${titleStyleAttr}>${escapeHtml(game.title)}</h3>
            ${stars ? `<span class="card-rating" title="${game.rating}/5 sao">${stars}</span>` : ''}
          </div>
          ${
            exePath
              ? `<div class="card-domain" title="${escapeHtml(exePath)}">💻 ${escapeHtml(exeFileName)}</div>`
              : domain
                ? `<div class="card-domain" title="${escapeHtml(primaryUrl)}">🔗 ${escapeHtml(domain)}</div>`
                : ''
          }
          ${metaSubHtml}
          ${game.notes ? `<p class="card-notes">${escapeHtml(game.notes)}</p>` : ''}
          ${tagsHtml ? `<div class="card-tags">${tagsHtml}</div>` : ''}
        </div>

        <div class="card-actions">
          ${
            exePath
              ? `<button type="button" class="btn btn-primary btn-sm card-open-btn card-play-exe-btn" data-action="play-exe" title="Khởi động ${escapeHtml(exePath)}">
                   ▶ Chơi Game
                 </button>
                 <button type="button" class="btn btn-secondary btn-sm card-detail-btn" data-action="detail" title="Xem mô tả, link tải &amp; mật khẩu">
                   Chi tiết
                 </button>`
              : primaryUrl
                ? `<a class="btn btn-primary btn-sm card-open-btn" href="${escapeHtml(safeLink)}" target="_blank" rel="noopener noreferrer" data-action="open">
                     Chơi Ngay ↗
                   </a>
                   <button type="button" class="btn btn-secondary btn-sm card-detail-btn" data-action="detail" title="Xem mô tả, link tải &amp; mật khẩu">
                     Chi tiết
                   </button>`
                : `<button type="button" class="btn btn-primary btn-sm card-open-btn" data-action="detail">
                     Xem chi tiết
                   </button>`
          }
        </div>
      </div>
    `;

    if (renderCoverSrc) {
      const coverMediaEl = card.querySelector(isVideoCover ? '.card-cover-video' : '.card-cover-img');
      if (coverMediaEl) coverMediaEl.src = renderCoverSrc;
    }

    return card;
  }

  function isTouchCoarseDevice() {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: none) and (pointer: coarse)').matches
      : false;
  }

  let cardVideoObserver = null;
  let cardGifObserver = null;

  function observeCardVideos(container) {
    if (cardVideoObserver) {
      cardVideoObserver.disconnect();
    }
    if (cardGifObserver) {
      cardGifObserver.disconnect();
    }
    const videos = container ? Array.from(container.querySelectorAll('.card-cover-video')) : [];
    const gifImgs = container ? Array.from(container.querySelectorAll('.card-cover-img.is-gif-cover')) : [];

    if (videos.length > 0) {
      if (typeof IntersectionObserver === 'undefined') {
        videos.forEach((v) => {
          bindPingPongVideo(v);
          v.play?.().catch(() => {});
        });
      } else {
        cardVideoObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const vid = entry.target;
              vid.dataset.ppOffscreen = entry.isIntersecting ? '0' : '1';
              if (entry.isIntersecting) {
                resumePingPongVideo(vid);
              } else {
                pausePingPongVideo(vid);
              }
            });
          },
          { threshold: 0.1 }
        );
        videos.forEach((v) => {
          bindPingPongVideo(v);
          cardVideoObserver.observe(v);
        });
      }
    }

    if (gifImgs.length > 0 && typeof ImageDecoder === 'function') {
      const triggerGifForWrap = (imgEl) => {
        const wrap = imgEl.closest('.card-cover-wrap');
        const canvas = wrap?.querySelector('.card-cover-gif-canvas');
        const rawSrc = imgEl.getAttribute('src') || '';
        if (!canvas || !rawSrc) return;
        mountPingPongGif(imgEl, canvas, rawSrc, {
          maxDim: 520,
          maxFrames: 100,
          maxMemBytes: 32 * 1024 * 1024,
        });
      };

      if (typeof IntersectionObserver === 'undefined') {
        gifImgs.forEach(triggerGifForWrap);
      } else {
        cardGifObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const wrap = entry.target;
              const imgEl = wrap.querySelector('.card-cover-img.is-gif-cover');
              const canvas = wrap.querySelector('.card-cover-gif-canvas');
              if (!imgEl || !canvas) return;
              canvas.dataset.ppOffscreen = entry.isIntersecting ? '0' : '1';
              if (entry.isIntersecting) {
                triggerGifForWrap(imgEl);
              } else {
                pausePingPongGif(canvas);
              }
            });
          },
          { threshold: 0.05 }
        );
        gifImgs.forEach((imgEl) => {
          const wrap = imgEl.closest('.card-cover-wrap');
          if (wrap) cardGifObserver.observe(wrap);
        });
      }
    }
  }

  let lastFilteredGamesList = null;
  let gamesDataDirty = true;
  let lastStatsGamesRef = null;

  function markGamesDataDirty() {
    gamesDataDirty = true;
  }

  function renderGames(options = {}) {
    const pageOnly = Boolean(options && options.pageOnly && Array.isArray(lastFilteredGamesList));
    const skipGroupListRebuild = Boolean(options && options.skipGroupListRebuild);
    stopHoverCoverVideo();

    const container = $('gamesContainer');
    const emptyState = $('emptyState');

    let list;
    if (pageOnly) {
      list = lastFilteredGamesList;
    } else {
      if (gamesDataDirty || lastStatsGamesRef !== state.games) {
        updateStats();
        updateTagFilterOptions();
        updateSourceFilterOptions();
        gamesDataDirty = false;
        lastStatsGamesRef = state.games;
      }
      list = getFilteredGames();
      lastFilteredGamesList = list;
      updateActiveFiltersBar(list.length);
      updateCarouselGroupControls(list, { skipListRebuild: skipGroupListRebuild });
    }

    const isGrouped =
      state.carouselGroupMode === 'all' ||
      (state.carouselGroupMode === 'custom' && state.carouselGroupTags.length > 0);

    const viewClassMap = {
      grid: 'games-grid',
      portrait: 'games-grid portrait-view',
      list: 'games-grid list-view',
      carousel: 'games-grid carousel-view',
      compact: 'games-grid compact-view',
    };
    const activeViewClass = viewClassMap[state.view] || 'games-grid';
    container.className = isGrouped ? 'games-grouped-stack' : activeViewClass;
    document.querySelectorAll('#viewToggle .view-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === state.view);
    });

    if (list.length === 0) {
      destroyPingPongMediaIn(container);
      container.innerHTML = '';
      if ($('gamesPaginationTop')) $('gamesPaginationTop').hidden = true;
      if ($('gamesPagination')) $('gamesPagination').hidden = true;
      lastRenderedTotalPages = 1;
      updateSidePaginationZones();
      emptyState.hidden = false;
      if (state.games.length === 0) {
        if (isAdminMode()) {
          $('emptyTitle').textContent = 'Thư viện game của bạn đang trống';
          $('emptyDescription').textContent =
            'Hãy lưu đường link game yêu thích kèm ảnh bìa, ảnh chụp màn hình và tóm tắt cốt truyện tại đây.';
          if ($('emptyAddBtn')) $('emptyAddBtn').hidden = false;
          if ($('emptySampleBtn')) $('emptySampleBtn').hidden = false;
        } else {
          $('emptyTitle').textContent = 'Thư viện game hiện đang trống';
          $('emptyDescription').textContent = 'Chưa có game nào được lưu trong kho (chế độ xem chỉ đọc).';
          if ($('emptyAddBtn')) $('emptyAddBtn').hidden = true;
          if ($('emptySampleBtn')) $('emptySampleBtn').hidden = true;
        }
      } else {
        $('emptyTitle').textContent = 'Không tìm thấy game phù hợp';
        $('emptyDescription').textContent = 'Thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc hiện tại.';
        if ($('emptyAddBtn')) $('emptyAddBtn').hidden = true;
        if ($('emptySampleBtn')) $('emptySampleBtn').hidden = true;
      }
      return;
    }

    emptyState.hidden = true;
    const fragment = document.createDocumentFragment();

    if (isGrouped) {
      const rows = [];
      if (state.carouselGroupMode === 'all') {
        const tagMap = new Map();
        const untagged = [];
        list.forEach((game) => {
          const tags = Array.isArray(game.tags) ? game.tags : [];
          if (tags.length === 0) {
            untagged.push(game);
            return;
          }
          tags.forEach((tag) => {
            if (!tagMap.has(tag)) tagMap.set(tag, []);
            tagMap.get(tag).push(game);
          });
        });
        Array.from(tagMap.entries())
          .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'vi'))
          .forEach(([tag, games]) => {
            rows.push({ tag, label: tag, games });
          });
        if (untagged.length > 0) {
          rows.push({ tag: '', label: 'Chưa gắn thể loại', games: untagged });
        }
      } else {
        state.carouselGroupTags.forEach((tag) => {
          const matched = list.filter((g) => (g.tags || []).includes(tag));
          if (matched.length > 0) {
            rows.push({ tag, label: tag, games: matched });
          }
        });
      }

        if (rows.length === 0) {
          const notice = document.createElement('div');
          notice.className = 'carousel-group-empty';
          notice.innerHTML = `
            <p style="margin: 0 0 10px;">Không có game nào trong bộ lọc hiện tại thuộc các thể loại đã chọn.</p>
            <button type="button" class="btn btn-secondary btn-sm" id="fallbackSingleRowBtn">Bỏ chia nhóm thể loại</button>
          `;
          fragment.appendChild(notice);
          renderGamesPagination(0, 1, 1, 'nhóm');
        } else {
          const pageSize = state.pagination.pageSize || 0;
          const totalRows = rows.length;
          const totalPages = pageSize > 0 ? Math.max(1, Math.ceil(totalRows / pageSize)) : 1;
          state.pagination.page = clampNumber(state.pagination.page, 1, totalPages, 1);
          const startIdx = pageSize > 0 ? (state.pagination.page - 1) * pageSize : 0;
          const pageRows = pageSize > 0 ? rows.slice(startIdx, startIdx + pageSize) : rows;

          const isCarousel = state.view === 'carousel';
          pageRows.forEach((row) => {
            const sec = document.createElement('section');
            sec.className = 'carousel-genre-section';
            const catalogEntry = row.tag ? getTagMeaning(row.tag) : null;
            const viSub = catalogEntry?.vi || '';

            const header = document.createElement('div');
            header.className = 'carousel-genre-header';
            header.innerHTML = `
              <div class="carousel-genre-title-wrap">
                <h3 class="carousel-genre-title">🏷 ${escapeHtml(row.label)}</h3>
                ${viSub ? `<span class="carousel-genre-vi">${escapeHtml(viSub)}</span>` : ''}
                <span class="carousel-genre-count">${row.games.length} game</span>
              </div>
              ${
                isCarousel
                  ? `<div class="carousel-genre-arrows">
                       <button type="button" class="btn btn-secondary btn-sm carousel-scroll-btn" data-scroll-dir="-1" title="Cuộn sang trái">‹</button>
                       <button type="button" class="btn btn-secondary btn-sm carousel-scroll-btn" data-scroll-dir="1" title="Cuộn sang phải">›</button>
                     </div>`
                  : ''
              }
            `;

            const track = document.createElement('div');
            track.className = isCarousel ? 'carousel-genre-track' : activeViewClass;
            row.games.forEach((game) => {
              track.appendChild(createGameCardElement(game));
            });

            sec.appendChild(header);
            sec.appendChild(track);
            fragment.appendChild(sec);
          });
          renderGamesPagination(totalRows, state.pagination.page, totalPages, 'nhóm');
        }
    } else {
      const pageSize = state.pagination.pageSize || 0;
      const totalItems = list.length;
      const totalPages = pageSize > 0 ? Math.max(1, Math.ceil(totalItems / pageSize)) : 1;
      state.pagination.page = clampNumber(state.pagination.page, 1, totalPages, 1);
      const startIdx = pageSize > 0 ? (state.pagination.page - 1) * pageSize : 0;
      const pageGames = pageSize > 0 ? list.slice(startIdx, startIdx + pageSize) : list;

      pageGames.forEach((game) => {
        fragment.appendChild(createGameCardElement(game));
      });
      renderGamesPagination(totalItems, state.pagination.page, totalPages, 'game');
    }

    destroyPingPongMediaIn(container);
    container.innerHTML = '';
    container.appendChild(fragment);
    observeCardVideos(container);
  }

  let lastRenderedTotalPages = 1;

  function updateSidePaginationZones() {
    const prevZone = $('sidePagePrevZone');
    const nextZone = $('sidePageNextZone');
    if (!prevZone || !nextZone) return;

    const gamesVisible =
      state.activeSection !== 'gallery' &&
      $('gamesContainer') &&
      !$('gamesPagination')?.hidden &&
      lastRenderedTotalPages > 1;

    if (!gamesVisible) {
      prevZone.hidden = true;
      nextZone.hidden = true;
      return;
    }

    const containerRect = $('gamesContainer').getBoundingClientRect();
    const topbarBottom = Math.max(0, Math.round(document.querySelector('.topbar')?.getBoundingClientRect().bottom || 72));
    const leftGap = Math.max(0, Math.floor(containerRect.left - 6));
    const rightGap = Math.max(0, Math.floor(window.innerWidth - containerRect.right - 6));

    const showPrev = state.pagination.page > 1 && leftGap >= 16;
    const showNext = state.pagination.page < lastRenderedTotalPages && rightGap >= 16;

    prevZone.hidden = !showPrev;
    if (showPrev) {
      prevZone.style.left = '0px';
      prevZone.style.top = `${topbarBottom}px`;
      prevZone.style.bottom = '0px';
      prevZone.style.width = `${leftGap}px`;
      prevZone.classList.toggle('is-narrow', leftGap < 56);
    }

    nextZone.hidden = !showNext;
    if (showNext) {
      nextZone.style.right = '0px';
      nextZone.style.top = `${topbarBottom}px`;
      nextZone.style.bottom = '0px';
      nextZone.style.width = `${rightGap}px`;
      nextZone.classList.toggle('is-narrow', rightGap < 56);
    }
  }

  function renderGamesPagination(totalItems, currentPage, totalPages, unitLabel = 'game') {
    lastRenderedTotalPages = totalItems > 0 ? Math.max(1, totalPages) : 1;
    const navs = [$('gamesPaginationTop'), $('gamesPagination')].filter(Boolean);
    if (navs.length === 0) return;
    if (totalItems <= 0) {
      navs.forEach((nav) => {
        nav.hidden = true;
        nav.innerHTML = '';
      });
      updateSidePaginationZones();
      return;
    }
    const pageSize = state.pagination.pageSize || 0;
    const startItem = pageSize > 0 ? (currentPage - 1) * pageSize + 1 : 1;
    const endItem = pageSize > 0 ? Math.min(totalItems, currentPage * pageSize) : totalItems;

    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      const left = Math.max(2, currentPage - 1);
      const right = Math.min(totalPages - 1, currentPage + 1);
      if (left > 2) pages.push('...');
      for (let i = left; i <= right; i++) pages.push(i);
      if (right < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }

    const pageBtnsHtml = pages
      .map((p) =>
        p === '...'
          ? '<span class="page-ellipsis">…</span>'
          : `<button type="button" class="page-btn${p === currentPage ? ' active' : ''}" data-page="${p}">${p}</button>`
      )
      .join('');

    const html = `
      <div class="pagination-info">
        Hiển thị <strong>${startItem}–${endItem}</strong> / <strong>${totalItems}</strong> ${escapeHtml(unitLabel)}
        ${totalPages > 1 ? ` · Trang <strong>${currentPage}/${totalPages}</strong>` : ''}
      </div>
      <div class="pagination-controls">
        <button type="button" class="page-btn" data-page="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''} title="Trang trước">‹ Trước</button>
        ${pageBtnsHtml}
        <button type="button" class="page-btn" data-page="${currentPage + 1}" ${currentPage >= totalPages ? 'disabled' : ''} title="Trang sau">Sau ›</button>
        <select class="select-control pagination-size-select" aria-label="Số mục mỗi trang">
          <option value="12" ${pageSize === 12 ? 'selected' : ''}>12 / trang</option>
          <option value="24" ${pageSize === 24 ? 'selected' : ''}>24 / trang</option>
          <option value="48" ${pageSize === 48 ? 'selected' : ''}>48 / trang</option>
          <option value="0" ${pageSize === 0 ? 'selected' : ''}>Tất cả</option>
        </select>
      </div>
    `;

    navs.forEach((nav) => {
      nav.hidden = false;
      nav.innerHTML = html;
    });
    requestAnimationFrame(updateSidePaginationZones);
  }

  // ---------- Add / Edit Modal ----------
  function renderStarInput() {
    const buttons = $('starRatingInput').querySelectorAll('button[data-star]');
    buttons.forEach((btn) => {
      const val = Number(btn.dataset.star);
      btn.classList.toggle('active', val <= state.formRating);
    });
  }

  function clearVideoEl(videoEl) {
    if (!videoEl) return;
    stopPingPongVideo(videoEl);
    try {
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.load();
    } catch {}
    delete videoEl.dataset.rawCoverKey;
    videoEl.hidden = true;
  }

  function renderCoverPreview() {
    stopHoverCoverVideo();
    const dropzone = $('coverDropzone');
    const img = $('coverPreviewImg');
    const video = $('coverPreviewVideo');
    const dragHint = $('coverDragHint');
    const placeholder = $('coverPlaceholder');
    const overlay = $('coverOverlayActions');
    const safe = sanitizeCoverMediaUrl(state.formCoverImage);
    const isVideo = isVideoCoverSrc(safe);

    if (safe && isVideo && video) {
      img.removeAttribute('src');
      delete img.dataset.rawCoverKey;
      img.classList.remove('is-gif-cover');
      applyCoverTransformToEl(img, DEFAULT_COVER_TRANSFORM);
      img.hidden = true;

      if (video.dataset.rawCoverKey !== safe) {
        video.src = resolveRenderableImageSrc(safe);
        video.dataset.rawCoverKey = safe;
      }
      bindPingPongVideo(video);
      video.play?.().catch(() => {});
      applyCoverTransformToEl(video, state.formCoverTransform);
      video.hidden = false;
      if (dragHint) dragHint.hidden = false;
      if (dropzone) dropzone.classList.add('has-image');
      placeholder.hidden = true;
      overlay.hidden = false;
    } else if (safe) {
      clearVideoEl(video);
      applyCoverTransformToEl(video, DEFAULT_COVER_TRANSFORM);
      if (img.dataset.rawCoverKey !== safe) {
        img.src = resolveRenderableImageSrc(safe);
        img.dataset.rawCoverKey = safe;
      }
      img.classList.toggle('is-gif-cover', isGifImageSrc(safe));
      applyCoverTransformToEl(img, state.formCoverTransform);
      img.hidden = false;
      if (dragHint) dragHint.hidden = false;
      if (dropzone) dropzone.classList.add('has-image');
      placeholder.hidden = true;
      overlay.hidden = false;
    } else {
      clearVideoEl(video);
      applyCoverTransformToEl(video, DEFAULT_COVER_TRANSFORM);
      img.removeAttribute('src');
      delete img.dataset.rawCoverKey;
      img.classList.remove('is-gif-cover');
      applyCoverTransformToEl(img, DEFAULT_COVER_TRANSFORM);
      img.hidden = true;
      if (dragHint) dragHint.hidden = true;
      if (dropzone) dropzone.classList.remove('has-image');
      placeholder.hidden = false;
      overlay.hidden = true;
    }
  }

  let activeTagCategory = 'gameplay';
  let acHighlightIndex = -1;
  let acCurrentMatches = [];
  let suppressTagEnterSubmitUntil = 0;

  let _baseCatalogIndexCache = null;

  function getBaseCatalogIndex() {
    if (_baseCatalogIndexCache) return _baseCatalogIndexCache;
    const seen = new Set();
    const list = [];
    TAG_CATALOG.forEach((cat) => {
      cat.items.forEach((it) => {
        const key = it.en.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        const enNorm = normalizeSearchText(it.en).replace(/[-/]+/g, ' ');
        const viNorm = it.vi ? normalizeSearchText(it.vi).replace(/[-/]+/g, ' ') : '';
        const indexed = {
          ...it,
          catLabel: cat.label,
          catId: cat.id,
          enLower: key,
          viLower: it.vi ? it.vi.toLowerCase() : '',
          enNorm,
          viNorm,
          toneClass: getTagToneClass(it.en),
        };
        it._indexed = indexed;
        list.push(indexed);
      });
    });
    _baseCatalogIndexCache = { seen, list };
    return _baseCatalogIndexCache;
  }

  let cachedCatalogGamesRef = null;
  let cachedCatalogGamesCount = -1;
  let cachedAllCatalogItems = null;

  function getAllUniqueCatalogItems() {
    const baseIdx = getBaseCatalogIndex();
    if (!cachedAllCatalogItems) cachedAllCatalogItems = baseIdx.list;
    if (cachedCatalogGamesRef === state.games && cachedCatalogGamesCount === state.games.length) {
      let hasCustom = false;
      for (let i = 0; i < state.games.length; i++) {
        const gTags = state.games[i]?.tags;
        if (!gTags) continue;
        for (let j = 0; j < gTags.length; j++) {
          const clean = String(gTags[j]).trim().toLowerCase();
          if (clean && !baseIdx.seen.has(clean)) {
            hasCustom = true;
            break;
          }
        }
        if (hasCustom) break;
      }
      if (!hasCustom) return baseIdx.list;
    }

    const seen = new Set(baseIdx.seen);
    const list = baseIdx.list.slice();
    state.games.forEach((g) => {
      (g.tags || []).forEach((t) => {
        const clean = String(t).trim();
        if (!clean) return;
        const key = clean.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          list.push({
            en: clean,
            vi: 'Đã lưu trước đó',
            catLabel: 'Tùy chỉnh',
            catId: 'custom',
            enLower: key,
            viLower: 'đã lưu trước đó',
            enNorm: normalizeSearchText(clean).replace(/[-/]+/g, ' '),
            viNorm: 'da luu truoc do',
            toneClass: getTagToneClass(clean),
          });
        }
      });
    });
    cachedCatalogGamesRef = state.games;
    cachedCatalogGamesCount = state.games.length;
    cachedAllCatalogItems = list;
    return list;
  }

  function getCurrentInputTagList() {
    return state.formTags.slice();
  }

  function renderTitleFontPicker() {
    loadAllTitleFonts();
    const sel = $('gameTitleFontInput');
    const titleInput = $('gameTitleInput');
    const chipsWrap = $('titleFontChips');
    const key = TITLE_FONTS[state.formTitleFont] ? state.formTitleFont : 'default';
    state.formTitleFont = key;

    if (sel) {
      if (!sel.dataset.populatedFonts || sel.options.length !== Object.keys(TITLE_FONTS).length) {
        sel.innerHTML = '';
        const grouped = new Map();
        Object.entries(TITLE_FONTS).forEach(([fontKey, meta]) => {
          const grpName = meta.group || 'Khác';
          if (!grouped.has(grpName)) grouped.set(grpName, []);
          grouped.get(grpName).push([fontKey, meta]);
        });
        grouped.forEach((items, grpName) => {
          const og = document.createElement('optgroup');
          og.label = grpName;
          items.forEach(([fontKey, meta]) => {
            const opt = document.createElement('option');
            opt.value = fontKey;
            opt.textContent = meta.label;
            if (meta.family) opt.style.fontFamily = meta.family;
            og.appendChild(opt);
          });
          sel.appendChild(og);
        });
        sel.dataset.populatedFonts = '1';
      }
      sel.value = key;
    }
    if (titleInput) titleInput.style.fontFamily = getTitleFontFamily(key);
    if (!chipsWrap) return;

    chipsWrap.innerHTML = '';
    Object.entries(TITLE_FONTS).forEach(([fontKey, meta]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'title-font-chip' + (fontKey === key ? ' active' : '');
      btn.dataset.titleFont = fontKey;
      btn.title = meta.group ? `${meta.group}: ${meta.label}` : meta.label;
      btn.textContent = meta.label;
      if (meta.family) btn.style.fontFamily = meta.family;
      chipsWrap.appendChild(btn);
    });
  }

  function renderSelectedTagPills() {
    const shell = $('tagEditorShell');
    const input = $('gameTagsInput');
    if (!shell || !input) return;

    shell.querySelectorAll('.selected-tag-pill').forEach((el) => el.remove());

    state.formTags.forEach((tag, idx) => {
      const pill = document.createElement('span');
      pill.className = 'selected-tag-pill' + getTagToneClass(tag);
      pill.dataset.tag = tag;
      pill.innerHTML = `
        <span>${escapeHtml(tag)}</span>
        <button type="button" class="selected-tag-remove" data-remove-selected-tag="${idx}" title="Bỏ tag này">✕</button>
      `;
      shell.insertBefore(pill, input);
    });

    $('selectedTagCount').textContent = state.formTags.length;
    $('clearAllTagsBtn').hidden = state.formTags.length < 2;
    input.placeholder =
      state.formTags.length === 0
        ? 'Gõ tên tag tiếng Anh hoặc tiếng Việt để tìm & nhấn Enter để thêm...'
        : 'Thêm tag khác...';
  }

  function refreshQuickTagActiveStates() {
    const container = $('quickTagChips');
    if (!container) return;
    const currentLower = new Set(state.formTags.map((t) => String(t || '').trim().toLowerCase()));
    const btns = container.querySelectorAll('.quick-tag-btn[data-quick-tag]');
    for (let i = 0; i < btns.length; i++) {
      const btn = btns[i];
      const tagEn = (btn.dataset.quickTag || '').toLowerCase();
      const tagVi = btn.dataset.quickTagVi || '';
      const isSelected = currentLower.has(tagEn) || (tagVi && currentLower.has(tagVi));
      btn.classList.toggle('active', isSelected);
    }
  }

  let customSourceMode = false;

  function updateSourceFilterOptions() {
    const sel = $('sourceFilter');
    if (!sel) return;
    const prev = state.filters.source || 'all';
    const customSources = [];
    const seen = new Set(PRESET_GAME_SOURCES.map((s) => s.toLowerCase()));
    state.games.forEach((g) => {
      const s = normalizeGameSource(g?.source);
      if (s && !seen.has(s.toLowerCase())) {
        seen.add(s.toLowerCase());
        customSources.push(s);
      }
    });
    customSources.sort((a, b) => a.localeCompare(b, 'vi'));

    const dl = $('customSourceSuggestions');
    if (dl) {
      dl.innerHTML = customSources.map((s) => `<option value="${escapeHtml(s)}"></option>`).join('');
    }

    const baseOpts = [
      { v: 'all', label: 'Mọi bên' },
      { v: 'GVNVH18', label: 'GVNVH18' },
      { v: 'EroVNS', label: 'EROVNS' },
      { v: 'AGVN', label: 'AGVN' },
      { v: 'GIN17+1', label: 'GIN17+1' },
      ...customSources.map((s) => ({ v: s, label: s })),
    ];
    sel.innerHTML = baseOpts.map((o) => `<option value="${escapeHtml(o.v)}">${escapeHtml(o.label)}</option>`).join('');
    sel.value = baseOpts.some((o) => o.v === prev) ? prev : 'all';
    state.filters.source = sel.value;
  }

  function renderGameSourcePicker() {
    const val = normalizeGameSource(state.formSource);
    state.formSource = val;
    if ($('gameSourceInput')) $('gameSourceInput').value = val;
    const isCustomVal = Boolean(val && !isPresetGameSource(val));
    if (isCustomVal) customSourceMode = true;
    else if (val) customSourceMode = false;

    const customWrap = $('gameSourceCustomWrap');
    const customInput = $('gameSourceCustomInput');
    if (customWrap) {
      customWrap.hidden = !customSourceMode;
    }
    if (customInput && isCustomVal && customInput.value.trim() !== val) {
      customInput.value = val;
    } else if (customInput && !customSourceMode) {
      customInput.value = '';
    }

    const picker = $('gameSourcePicker');
    if (!picker) return;
    picker.querySelectorAll('.source-team-btn[data-source]').forEach((btn) => {
      const ds = btn.dataset.source || '';
      const active = ds === '__custom__' ? customSourceMode : !customSourceMode && normalizeGameSource(ds) === val;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setFormSource(nextSource, options = {}) {
    const { syncTag = true, triggerAutoSave = false, forceCustomMode = null } = options;
    const prev = normalizeGameSource(state.formSource);
    const next = normalizeGameSource(nextSource);
    if (typeof forceCustomMode === 'boolean') {
      customSourceMode = forceCustomMode;
    } else {
      customSourceMode = Boolean(next && !isPresetGameSource(next));
    }
    state.formSource = next;
    renderGameSourcePicker();

    if (syncTag) {
      let tagsChanged = false;
      if (prev && prev !== next && isPresetGameSource(prev)) {
        const prevTagName = GAME_SOURCE_TEAM_TAG_MAP[prev];
        const beforeLen = state.formTags.length;
        state.formTags = state.formTags.filter((t) => String(t || '').trim().toLowerCase() !== prevTagName.toLowerCase());
        if (state.formTags.length !== beforeLen) tagsChanged = true;
      }
      if (next && isPresetGameSource(next)) {
        const nextTagName = GAME_SOURCE_TEAM_TAG_MAP[next];
        if (!state.formTags.some((t) => String(t || '').trim().toLowerCase() === nextTagName.toLowerCase())) {
          state.formTags.unshift(nextTagName);
          tagsChanged = true;
        }
      }
      if (tagsChanged) {
        renderSelectedTagPills();
        refreshQuickTagActiveStates();
      }
    }

    updateAgvnPasswordVisibility(next === 'AGVN' || next === 'GVNVH18');
    if (triggerAutoSave) scheduleAutoSave(0);
  }

  function addFormTag(tagStr, triggerSave = true) {
    const clean = String(tagStr || '').trim();
    if (!clean) return false;
    if (state.formTags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      return false;
    }
    state.formTags.push(clean);
    if (isPresetSourceKey(clean) && !state.formSource) {
      customSourceMode = false;
      state.formSource = normalizeGameSource(clean);
      renderGameSourcePicker();
    }
    renderSelectedTagPills();
    refreshQuickTagActiveStates();
    if (triggerSave) scheduleAutoSave(300);
    return true;
  }

  function removeFormTag(index, triggerSave = true) {
    if (index < 0 || index >= state.formTags.length) return;
    const removed = state.formTags.splice(index, 1)[0];
    if (isPresetSourceKey(removed) && normalizeGameSource(removed) === state.formSource) {
      customSourceMode = false;
      state.formSource = '';
      customSourceMode = false;
      renderGameSourcePicker();
    }
    renderSelectedTagPills();
    refreshQuickTagActiveStates();
    if (triggerSave) scheduleAutoSave(300);
  }

  let quickTagsShowAll = false;
  let lastTagCatTotalCount = -1;

  function renderTagCategoryTabs() {
    const tabsEl = $('tagCatTabs');
    if (!tabsEl) return;
    const totalUnique = getAllUniqueCatalogItems().length;
    if (tabsEl.childElementCount === TAG_CATALOG.length + 1 && lastTagCatTotalCount === totalUnique) {
      tabsEl.querySelectorAll('.tag-cat-tab').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tagCat === activeTagCategory);
      });
      return;
    }
    lastTagCatTotalCount = totalUnique;
    const fragment = document.createDocumentFragment();

    const allTab = document.createElement('button');
    allTab.type = 'button';
    allTab.className = 'tag-cat-tab' + (activeTagCategory === 'all' ? ' active' : '');
    allTab.textContent = `Tất cả (${totalUnique})`;
    allTab.dataset.tagCat = 'all';
    fragment.appendChild(allTab);

    TAG_CATALOG.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tag-cat-tab' + (activeTagCategory === cat.id ? ' active' : '');
      btn.textContent = cat.label;
      btn.title = cat.fullLabel;
      btn.dataset.tagCat = cat.id;
      fragment.appendChild(btn);
    });
    tabsEl.replaceChildren(fragment);
  }

  function renderQuickTagChips() {
    renderTagCategoryTabs();
    const container = $('quickTagChips');
    if (!container) return;

    const currentTags = getCurrentInputTagList();
    const currentLower = new Set(currentTags.map((t) => t.toLowerCase()));

    let items;
    if (activeTagCategory === 'all') {
      items = getAllUniqueCatalogItems();
    } else {
      const cat = TAG_CATALOG.find((c) => c.id === activeTagCategory) || TAG_CATALOG[0];
      items = cat.items;
    }

    const filterNorm = normalizeSearchText(state.tagCatalogFilter);
    if (filterNorm) {
      const words = filterNorm.split(/\s+/).filter(Boolean);
      const batchMatch = getTagBatchLookup().get(normalizeBatchKey(filterNorm));
      items = getAllUniqueCatalogItems().filter((it) => {
        if (batchMatch && batchMatch === it.en) return true;
        const enN = it.enNorm || normalizeSearchText(it.en).replace(/[-/]+/g, ' ');
        const viN = it.viNorm || normalizeSearchText(it.vi).replace(/[-/]+/g, ' ');
        return words.every((w) => enN.includes(w) || viN.includes(w));
      });
    }

    const QUICK_TAG_LIMIT = 180;
    const isAllTruncated = !quickTagsShowAll && items.length > QUICK_TAG_LIMIT;
    const visibleItems = isAllTruncated ? items.slice(0, QUICK_TAG_LIMIT) : items;

    const fragment = document.createDocumentFragment();
    visibleItems.forEach((rawIt) => {
      const item = rawIt._indexed || rawIt;
      const btn = document.createElement('button');
      btn.type = 'button';
      const enLower = item.enLower || item.en.toLowerCase();
      const viLower = item.viLower || (item.vi ? item.vi.toLowerCase() : '');
      const isSelected = currentLower.has(enLower) || (viLower && currentLower.has(viLower));
      const toneClass = item.toneClass !== undefined ? item.toneClass : getTagToneClass(item.en);
      btn.className = 'quick-tag-btn' + (isSelected ? ' active' : '') + toneClass;
      btn.dataset.quickTag = item.en;
      if (viLower) btn.dataset.quickTagVi = viLower;
      btn.title = item.vi ? `${item.en} – ${item.vi}` : item.en;
      btn.innerHTML = item.vi
        ? `<span>${escapeHtml(item.en)}</span><span class="tag-vi-sub">· ${escapeHtml(item.vi)}</span>`
        : `<span>${escapeHtml(item.en)}</span>`;
      fragment.appendChild(btn);
    });
    if (isAllTruncated) {
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'quick-tag-more-btn';
      moreBtn.dataset.showAllQuickTags = '1';
      moreBtn.textContent = `+ Hiện thêm ${items.length - QUICK_TAG_LIMIT} tag còn lại (tổng ${items.length})`;
      fragment.appendChild(moreBtn);
    }
    container.replaceChildren(fragment);
  }

  function hideTagAutocomplete() {
    const dd = $('tagAutocompleteDropdown');
    if (dd) dd.hidden = true;
    acHighlightIndex = -1;
    acCurrentMatches = [];
  }

  function renderTagAutocomplete() {
    const input = $('gameTagsInput');
    const dd = $('tagAutocompleteDropdown');
    if (!input || !dd) return;

    const rawQuery = input.value.split(',').pop().trim();
    if (!rawQuery) {
      hideTagAutocomplete();
      return;
    }

    const normQ = normalizeSearchText(rawQuery);
    const allItems = getAllUniqueCatalogItems();
    const existingLower = new Set(state.formTags.map((t) => t.toLowerCase()));

    const scored = [];
    const exactBatchMatch = getTagBatchLookup().get(normalizeBatchKey(normQ));
    const words = normQ.split(/\s+/).filter(Boolean);
    allItems.forEach((item) => {
      const enNorm = item.enNorm || normalizeSearchText(item.en).replace(/[-/]+/g, ' ');
      const viNorm = item.viNorm || normalizeSearchText(item.vi).replace(/[-/]+/g, ' ');
      let score = 0;
      if (enNorm.startsWith(normQ) || viNorm.startsWith(normQ)) score = 3;
      else if (exactBatchMatch && exactBatchMatch === item.en) score = 2.5;
      else if (enNorm.includes(normQ) || viNorm.includes(normQ)) score = 2;
      else if (words.length > 0 && words.every((w) => enNorm.includes(w) || viNorm.includes(w))) {
        score = 1;
      }
      if (score > 0) {
        scored.push({ item, score });
      }
    });

    scored.sort((a, b) => b.score - a.score || a.item.en.localeCompare(b.item.en));
    acCurrentMatches = scored.slice(0, 14).map((s) => s.item);

    if (acCurrentMatches.length === 0) {
      hideTagAutocomplete();
      return;
    }

    acHighlightIndex = 0;
    dd.innerHTML = '';
    acCurrentMatches.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isAlreadyAdded = existingLower.has(item.en.toLowerCase());
      btn.className =
        'tag-ac-item' +
        (idx === acHighlightIndex ? ' highlighted' : '') +
        (isAlreadyAdded ? ' selected' : '');
      btn.dataset.acIndex = String(idx);
      btn.innerHTML = `
        <span class="tag-ac-main">
          <strong>${escapeHtml(item.en)}</strong>
          ${item.vi ? `<span class="tag-ac-vi">— ${escapeHtml(item.vi)}</span>` : ''}
        </span>
        <span class="tag-ac-cat">${isAlreadyAdded ? '✓ Đã chọn' : escapeHtml(item.catLabel)}</span>
      `;
      dd.appendChild(btn);
    });
    dd.hidden = false;
  }

  function applyAutocompleteSelection(item) {
    if (!item) return;
    const input = $('gameTagsInput');
    addFormTag(item.en);
    input.value = '';
    hideTagAutocomplete();
    input.focus();
  }

  function updateTestGameUrlBtn() {
    const btn = $('testGameUrlBtn');
    if (!btn) return;
    let raw = $('gameUrlInput').value.trim();
    if (raw && !/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
    const safe = sanitizeUrl(raw, false);
    if (safe) {
      btn.href = safe;
      btn.style.pointerEvents = '';
      btn.style.opacity = '';
    } else {
      btn.href = '#';
      btn.style.pointerEvents = 'none';
      btn.style.opacity = '0.45';
    }
  }

  const URL_VERIFY_DEFAULT_HINT =
    'Không bắt buộc. Khi dán link vào đây hoặc bấm Thử link ↗, web sẽ mở kiểm tra tên file để đối chiếu với Tên game và tự đưa sang mục Download Game Về Máy.';

  let inspectedUrlState = {
    url: '',
    remoteName: '',
    source: '',
    unreadable: false,
    checking: false,
    error: '',
  };
  let urlInspectTimer = null;
  let urlInspectAbort = null;

  function normalizeForFileTitleCompare(str) {
    let s = String(str || '')
      .replace(/^\s*[\[\(【]?\s*erovns(?:\b|[\]\)】_\-\s.])\s*/i, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
    s = s.replace(/\.(zip|rar|7z|exe|apk|iso|tar|gz|xz|msi|dmg)(\.\d+)?$/gi, '');
    s = s.replace(/[\[\(【]\s*(?:agvn|gvnvh18)\s*[\]\)】]/gi, ' ');
    s = s.replace(/(?:[-_\s.])+(?:agvn|gvnvh18)\b/gi, '');
    s = s
      .replace(/[\[\]()【】{}]/g, ' ')
      .replace(/\b(?:v|ver|version|build)?\d+(?:\.\d+)+[a-z]?\b/gi, ' ')
      .replace(
        /\b(?:viethoa|viet\s*hoa|viet\s*sub|vietsub|full|final|repack|compressed|uncensored|decensor|android|pc|win64|win32|linux|macos|apk|patch|mod|mtl|raw|part\d+)\b/gi,
        ' '
      )
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
    return s;
  }

  function bigramDiceSimilarity(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    const mapA = new Map();
    for (let i = 0; i < a.length - 1; i++) {
      const bg = a.slice(i, i + 2);
      mapA.set(bg, (mapA.get(bg) || 0) + 1);
    }
    let overlap = 0;
    for (let i = 0; i < b.length - 1; i++) {
      const bg = b.slice(i, i + 2);
      const cnt = mapA.get(bg) || 0;
      if (cnt > 0) {
        overlap++;
        mapA.set(bg, cnt - 1);
      }
    }
    return (2 * overlap) / (a.length - 1 + (b.length - 1));
  }

  function isGoogleDriveUrl(rawUrl) {
    try {
      const candidate = parseSyncedUrlCandidate(rawUrl) || String(rawUrl || '').trim();
      const u = new URL(candidate);
      const h = u.hostname.toLowerCase();
      return h === 'drive.google.com' || h.endsWith('.drive.google.com') || h === 'docs.google.com';
    } catch {
      return false;
    }
  }

  function getGoogleDriveCacheKey(rawUrl) {
    const str = String(rawUrl || '');
    const fileM = str.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*?id=)([A-Za-z0-9_-]+)/i);
    if (fileM) return `gdrive:file:${fileM[1]}`;
    const folderM = str.match(/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([A-Za-z0-9_-]+)/i);
    if (folderM) return `gdrive:folder:${folderM[1]}`;
    return str;
  }

  function doesRemoteNameMatchTitle(gameTitle, remoteName, minRatio = 0.3) {
    const tNorm = normalizeForFileTitleCompare(gameTitle);
    const rNorm = normalizeForFileTitleCompare(remoteName);
    if (!tNorm || !rNorm) return false;
    if (tNorm === rNorm) return true;

    const tJoined = tNorm.replace(/\s+/g, '');
    const rJoined = rNorm.replace(/\s+/g, '');
    if (tJoined.length >= 3 && rJoined.includes(tJoined)) return true;
    if (rJoined.length >= 3 && tJoined.includes(rJoined)) return true;

    const stop = new Set(['the', 'of', 'and', 'a', 'an', 'in', 'on', 'to', 'for', 'game', 'by']);
    let tTokens = tNorm.split(/\s+/).filter((w) => w.length >= 2 && !stop.has(w));
    let rTokenList = rNorm.split(/\s+/).filter((w) => w.length >= 2 && !stop.has(w));
    if (tTokens.length === 0) tTokens = tNorm.split(/\s+/).filter(Boolean);
    if (rTokenList.length === 0) rTokenList = rNorm.split(/\s+/).filter(Boolean);
    if (tTokens.length === 0 || rTokenList.length === 0) return false;

    const rTokenSet = new Set(rTokenList);
    const tTokenSet = new Set(tTokens);

    function tokensLooselyMatch(tok, otherSet, otherList, otherJoined) {
      if (otherSet.has(tok)) return true;
      if (tok.length >= 3 && otherJoined.includes(tok)) return true;
      if (tok.length >= 4) {
        const pref = tok.slice(0, 4);
        for (const o of otherList) {
          if (o.length >= 4 && (o.startsWith(pref) || o.includes(pref))) return true;
        }
      }
      return false;
    }

    let hitsFromTitle = 0;
    for (const tok of tTokens) {
      if (tokensLooselyMatch(tok, rTokenSet, rTokenList, rJoined)) {
        hitsFromTitle++;
      }
    }

    let hitsFromRemote = 0;
    for (const tok of rTokenList) {
      if (tokensLooselyMatch(tok, tTokenSet, tTokens, tJoined)) {
        hitsFromRemote++;
      }
    }

    const tokenRatio = Math.max(hitsFromTitle / tTokens.length, hitsFromRemote / rTokenList.length);
    if (tokenRatio >= minRatio) return true;

    return Math.min(tJoined.length, rJoined.length) >= 3 && bigramDiceSimilarity(tJoined, rJoined) >= minRatio;
  }

  function extractFilenameFallbackFromUrl(safeUrl) {
    try {
      const u = new URL(safeUrl);
      const host = u.hostname.toLowerCase();
      const segs = u.pathname.split('/').filter(Boolean);
      if (host.includes('mediafire.com')) {
        const fIdx = segs.findIndex((s) => s.toLowerCase() === 'file');
        if (fIdx >= 0 && segs[fIdx + 2] && segs[fIdx + 2].toLowerCase() !== 'file') {
          return decodeURIComponent(segs[fIdx + 2]).replace(/_/g, ' ').trim();
        }
      }
      if (host.includes('steampowered.com') && segs[0] === 'app' && segs[2]) {
        return decodeURIComponent(segs[2]).replace(/_/g, ' ').trim();
      }
      const last = segs[segs.length - 1] ? decodeURIComponent(segs[segs.length - 1]) : '';
      if (/\.(zip|rar|7z|exe|apk|iso|tar|gz|xz|msi|dmg)$/i.test(last)) {
        return last;
      }
    } catch {
      return '';
    }
    return '';
  }

  function resetInspectedUrlState() {
    clearTimeout(urlInspectTimer);
    urlInspectTimer = null;
    if (urlInspectAbort) {
      try {
        urlInspectAbort.abort();
      } catch {}
      urlInspectAbort = null;
    }
    inspectedUrlState = {
      url: '',
      remoteName: '',
      source: '',
      unreadable: false,
      checking: false,
      error: '',
    };
    renderUrlVerifyUi();
  }

  function renderUrlVerifyUi() {
    const badge = $('urlNameVerifyBadge');
    const hint = $('urlNameVerifyHint');
    if (!badge || !hint) return;

    const currentRaw = ($('gameUrlInput')?.value || '').trim();
    const currentSafe = parseSyncedUrlCandidate(currentRaw);
    const gameTitle = ($('gameTitleInput')?.value || '').trim();

    if (!currentSafe) {
      badge.hidden = true;
      badge.className = 'url-verify-badge';
      badge.textContent = '';
      badge.title = '';
      hint.className = 'field-hint';
      hint.textContent = URL_VERIFY_DEFAULT_HINT;
      return;
    }

    if (inspectedUrlState.checking && inspectedUrlState.url === currentSafe) {
      badge.hidden = false;
      badge.className = 'url-verify-badge checking';
      badge.textContent = '⏳';
      badge.title = 'Đang mở kiểm tra tên file trên link...';
      hint.className = 'field-hint';
      hint.textContent = 'Đang mở thử link để kiểm tra tên file/trang...';
      return;
    }

    if (inspectedUrlState.url !== currentSafe) {
      badge.hidden = true;
      badge.className = 'url-verify-badge';
      badge.textContent = '';
      hint.className = 'field-hint';
      hint.textContent = URL_VERIFY_DEFAULT_HINT;
      return;
    }

    if (inspectedUrlState.remoteName) {
      if (!gameTitle) {
        badge.hidden = false;
        badge.className = 'url-verify-badge unreadable';
        badge.textContent = 'i';
        badge.title = `Tên file/trang trên link: ${inspectedUrlState.remoteName}`;
        hint.className = 'field-hint';
        hint.textContent = `Tên đọc được trên link: "${inspectedUrlState.remoteName}". Nhập Tên game để đối chiếu dấu ✓.`;
        return;
      }

      const matched = doesRemoteNameMatchTitle(gameTitle, inspectedUrlState.remoteName);
      if (matched) {
        badge.hidden = false;
        badge.className = 'url-verify-badge matched';
        badge.textContent = '✓';
        badge.title = `Khớp tên với file/trang trên link: ${inspectedUrlState.remoteName}`;
        hint.className = 'field-hint matched';
        hint.textContent = `✓ Tên trên link khớp với Tên game: "${inspectedUrlState.remoteName}"`;
      } else {
        badge.hidden = false;
        badge.className = 'url-verify-badge mismatch';
        badge.textContent = '!';
        badge.title = `Tên trên link ("${inspectedUrlState.remoteName}") chưa khớp Tên game ("${gameTitle}")`;
        hint.className = 'field-hint mismatch';
        hint.textContent = `⚠ Tên trên link là "${inspectedUrlState.remoteName}" (chưa giống Tên game "${gameTitle}").`;
      }
      return;
    }

    badge.hidden = false;
    badge.className = 'url-verify-badge unreadable';
    badge.textContent = '?';
    badge.title = 'Host không trả tên file trực tiếp (SPA/Cloudflare/cần đăng nhập). Bấm Thử link ↗ để kiểm tra trực tiếp.';
    hint.className = 'field-hint';
    hint.textContent =
      'Không đọc được tên file tự động từ host này (SPA/chặn bot/cần đăng nhập). Hãy bấm Thử link ↗ để xem trực tiếp.';
  }

  function updateAgvnPasswordVisibility(forceShow = false) {
    const wrap = $('agvnPasswordWrap');
    if (!wrap) return;
    const srcSelected = normalizeGameSource(state.formSource);
    const hasPwVal = Boolean($('gameExtractPasswordInput')?.value.trim());
    const urlVal = $('gameUrlInput')?.value || '';
    const remoteVal = inspectedUrlState.remoteName || '';
    const urlArchive = hasAgvnSuffix(urlVal) || hasGvnvh18Suffix(urlVal);
    const remoteArchive = hasAgvnSuffix(remoteVal) || hasGvnvh18Suffix(remoteVal);
    const dlArchive = state.formDownloadGroups.some(
      (g) =>
        Boolean(String(g.password || '').trim()) ||
        (g.links || []).some((l) => hasAgvnSuffix(l.url || '') || hasGvnvh18Suffix(l.url || ''))
    );
    wrap.hidden = !(forceShow || srcSelected === 'AGVN' || srcSelected === 'GVNVH18' || hasPwVal || urlArchive || remoteArchive || dlArchive);
  }

  function applyAgvnTraitsInForm(announce = false) {
    updateAgvnPasswordVisibility(true);
    const added = addFormTag('Cheat', true);
    if (announce && added) {
      showToast('Phát hiện link đuôi AGVN — đã hiện ô Mật khẩu giải nén & thêm tag Cheat!', 'info');
    }
  }

  function applyGvnvh18TraitsInForm(announce = false) {
    if (!state.formSource) {
      state.formSource = 'GVNVH18';
      renderGameSourcePicker();
    }
    updateAgvnPasswordVisibility(true);
    const added = addFormTag('GVNVH18', true);
    if (announce && added) {
      showToast('Phát hiện link có GVNVH18 — đã gắn tag GVNVH18 & hiện ô Mật khẩu giải nén!', 'info');
    }
  }

  async function inspectPrimaryGameUrl(force = false) {
    const safeUrl = parseSyncedUrlCandidate($('gameUrlInput')?.value || '');
    if (!safeUrl || !isGoogleDriveUrl(safeUrl)) {
      resetInspectedUrlState();
      return;
    }
    if (!force && inspectedUrlState.url === safeUrl && !inspectedUrlState.checking) {
      renderUrlVerifyUi();
      return;
    }

    clearTimeout(urlInspectTimer);
    urlInspectTimer = null;
    if (urlInspectAbort) {
      try {
        urlInspectAbort.abort();
      } catch {}
    }
    urlInspectAbort = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const signal = urlInspectAbort ? urlInspectAbort.signal : undefined;

    const fallbackName = extractFilenameFallbackFromUrl(safeUrl);
    inspectedUrlState = {
      url: safeUrl,
      remoteName: fallbackName,
      source: fallbackName ? 'url' : '',
      unreadable: false,
      checking: true,
      error: '',
    };
    renderUrlVerifyUi();

    try {
      const resp = await fetch('/api/inspect-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: safeUrl }),
        signal,
      });
      const data = await resp.json().catch(() => ({}));
      if (parseSyncedUrlCandidate($('gameUrlInput')?.value || '') !== safeUrl) return;
      const remoteName = String(data.remoteName || '').trim() || fallbackName;
      if (remoteName && startsWithEroVnsPrefix(remoteName)) {
        addFormTag('EroVNS', true);
      }
      if (remoteName && hasAgvnSuffix(remoteName)) {
        applyAgvnTraitsInForm(true);
      }
      if (remoteName && hasGvnvh18Suffix(remoteName)) {
        applyGvnvh18TraitsInForm(true);
      }
      inspectedUrlState = {
        url: safeUrl,
        remoteName,
        source: data.source || (remoteName ? 'url' : ''),
        unreadable: !remoteName,
        checking: false,
        error: data.error || '',
      };
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (parseSyncedUrlCandidate($('gameUrlInput')?.value || '') !== safeUrl) return;
      inspectedUrlState = {
        url: safeUrl,
        remoteName: fallbackName,
        source: fallbackName ? 'url' : '',
        unreadable: !fallbackName,
        checking: false,
        error: '',
      };
    }
    renderUrlVerifyUi();
  }

  function scheduleInspectPrimaryUrl(delay = 450) {
    clearTimeout(urlInspectTimer);
    const safeUrl = parseSyncedUrlCandidate($('gameUrlInput')?.value || '');
    if (!safeUrl) {
      resetInspectedUrlState();
      return;
    }
    urlInspectTimer = setTimeout(() => {
      urlInspectTimer = null;
      inspectPrimaryGameUrl(false);
    }, delay);
  }

  function renderFormGallery(preserveScroll = true) {
    const grid = $('formGalleryGrid');
    const empty = $('formGalleryEmpty');
    const modalBody = $('gameForm')?.querySelector('.modal-body');
    const prevGridScroll = preserveScroll ? grid.scrollTop : 0;
    const prevModalScroll = preserveScroll && modalBody ? modalBody.scrollTop : 0;

    $('galleryCountLabel').textContent = state.formGallery.length;
    $('clearFormGalleryBtn').hidden = state.formGallery.length < 2;

    if (state.formGallery.length === 0) {
      empty.hidden = false;
      grid.replaceChildren(empty);
      if (preserveScroll && modalBody) modalBody.scrollTop = prevModalScroll;
      return;
    }
    empty.hidden = true;

    const fragment = document.createDocumentFragment();
    state.formGallery.forEach((src, index) => {
      const item = document.createElement('div');
      item.className = 'form-gallery-item';
      item.innerHTML = `
        <div class="form-gallery-thumb" data-zoom-gallery="${index}" title="Nhấp để phóng to">
          <img src="${escapeHtml(src)}" alt="Ảnh đi kèm ${index + 1}" draggable="false" />
        </div>
        <div class="form-gallery-bar">
          <div class="form-gallery-bar-left">
            <button type="button" class="gallery-mini-btn" data-promote-gallery="${index}" title="Đặt ảnh này làm ảnh bìa">★ Làm bìa</button>
          </div>
          <div class="form-gallery-bar-right">
            <button type="button" class="gallery-mini-btn" data-move-gallery="${index}" data-dir="-1" title="Di chuyển lên trước" ${index === 0 ? 'disabled' : ''}>◀</button>
            <button type="button" class="gallery-mini-btn" data-move-gallery="${index}" data-dir="1" title="Di chuyển ra sau" ${index === state.formGallery.length - 1 ? 'disabled' : ''}>▶</button>
            <button type="button" class="gallery-mini-btn danger" data-remove-gallery="${index}" title="Xóa ảnh">✕</button>
          </div>
        </div>
      `;
      fragment.appendChild(item);
    });

    grid.replaceChildren(empty, fragment);

    if (preserveScroll) {
      const maxGridScroll = Math.max(0, grid.scrollHeight - grid.clientHeight);
      grid.scrollTop = Math.min(prevGridScroll, maxGridScroll);
      if (modalBody) modalBody.scrollTop = prevModalScroll;
      requestAnimationFrame(() => {
        const maxAfter = Math.max(0, grid.scrollHeight - grid.clientHeight);
        grid.scrollTop = Math.min(prevGridScroll, maxAfter);
        if (modalBody) modalBody.scrollTop = prevModalScroll;
      });
    } else {
      grid.scrollTop = 0;
    }
  }

  function renderFormVideos() {
    const list = $('formVideosList');
    const empty = $('formVideosEmpty');
    $('videoCountLabel').textContent = state.formVideos.length;

    if (state.formVideos.length === 0) {
      empty.hidden = false;
      list.replaceChildren(empty);
      return;
    }
    empty.hidden = true;

    const fragment = document.createDocumentFragment();
    state.formVideos.forEach((vid, index) => {
      const parsed = parseVideoSource(vid.url);
      if (!parsed) return;

      let previewHtml = `<span style="font-size: 1.5rem;">🎬</span>`;
      if (parsed.kind === 'youtube' && parsed.thumbUrl) {
        previewHtml = `<img src="${escapeHtml(parsed.thumbUrl)}" alt="${escapeHtml(vid.title || 'YouTube')}" />`;
      } else if (parsed.kind === 'file' || parsed.kind === 'direct') {
        previewHtml = `<video src="${escapeHtml(parsed.src)}" muted preload="metadata"></video>`;
      }

      const card = document.createElement('div');
      card.className = 'form-video-card';
      card.innerHTML = `
        <div class="form-video-preview">
          ${previewHtml}
          <span class="form-video-badge">${escapeHtml(parsed.badge)}</span>
        </div>
        <div class="form-video-meta">
          <input type="text" placeholder="Tiêu đề video (VD: Gameplay, Trailer...)" value="${escapeHtml(vid.title || '')}" data-video-title-idx="${index}" />
          <div class="form-video-actions">
            <span class="form-video-url-hint">${parsed.kind === 'file' ? 'Video đã tải lên từ máy' : escapeHtml(parsed.src)}</span>
            ${
              parsed.kind === 'file' || parsed.kind === 'direct'
                ? `<button type="button" class="gallery-mini-btn" data-promote-video="${index}" title="Đặt làm video bìa chính">🎞 Đặt làm bìa</button>`
                : ''
            }
            <button type="button" class="gallery-mini-btn danger" data-remove-video="${index}" title="Xóa video">✕ Xóa</button>
          </div>
        </div>
      `;
      fragment.appendChild(card);
    });

    list.replaceChildren(empty, fragment);
  }

  const DOWNLOAD_HOST_PRESETS = [
    'Gofile',
    'Pixeldrain',
    'GG Drive',
    'Terabox',
    'Mega',
    'MediaFire',
    'Yandex',
    'Vexfile',
    'Fshare',
  ];

  function detectDownloadHostLabel(rawUrl) {
    const domain = getDomain(rawUrl).toLowerCase();
    if (domain.includes('drive.google')) return 'GG Drive';
    if (domain.includes('terabox')) return 'Terabox';
    if (domain.includes('gofile')) return 'Gofile';
    if (domain.includes('pixeldrain')) return 'Pixeldrain';
    if (domain.includes('mega.nz') || domain.includes('mega.co')) return 'Mega';
    if (domain.includes('mediafire')) return 'MediaFire';
    if (domain.includes('yandex')) return 'Yandex';
    if (domain.includes('vexfile')) return 'Vexfile';
    if (domain.includes('fshare')) return 'Fshare';
    if (domain.includes('1fichier')) return '1Fichier';
    if (domain.includes('itch.io')) return 'Itch.io';
    if (domain.includes('steampowered')) return 'Steam';
    return domain || 'Tải xuống';
  }

  function parseBatchDownloadText(rawText) {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const groups = [];
    let currentGroup = null;

    function ensureGroup(titleHint = 'Link game + việt hóa (tải về chơi luôn)') {
      if (!currentGroup) {
        const lower = titleHint.toLowerCase();
        const plats = [];
        if (/\b(android|apk)\b/i.test(lower)) plats.push('Android');
        if (/\bpc\b|windows|\.exe/i.test(lower) || plats.length === 0) plats.push('PC');
        currentGroup = {
          id: generateId(),
          title: titleHint,
          platforms: plats,
          size: '',
          password: '',
          notes: '',
          links: [],
        };
        groups.push(currentGroup);
      }
      return currentGroup;
    }

    lines.forEach((line) => {
      const urlMatch = line.match(/https?:\/\/\S+/i);
      if (!urlMatch) {
        if (line.length <= 90) {
          const cleanTitle = line.replace(/[:：]+$/, '').trim();
          if (cleanTitle) {
            currentGroup = null;
            ensureGroup(cleanTitle);
          }
        }
        return;
      }

      const rawUrl = urlMatch[0].replace(/[),.;]+$/, '');
      const safeUrl = sanitizeUrl(rawUrl, false);
      if (!safeUrl) return;

      const beforeUrl = line
        .slice(0, urlMatch.index)
        .replace(/^link\s+/i, '')
        .replace(/[:：\-\s]+$/g, '')
        .trim();
      const label = beforeUrl || detectDownloadHostLabel(safeUrl);
      const grp = ensureGroup();
      grp.links.push({ label, url: safeUrl });
    });

    return groups.filter((g) => g.links.length > 0);
  }

  function normalizeDownloadGroups(rawGroups) {
    if (!Array.isArray(rawGroups)) return [];
    return rawGroups
      .map((g) => {
        if (!g || typeof g !== 'object') return null;
        const links = Array.isArray(g.links)
          ? g.links
              .map((l) => {
                const rawUrl = String(l?.url || '').trim();
                const normalized = rawUrl && !/^https?:\/\//i.test(rawUrl) ? `https://${rawUrl}` : rawUrl;
                const safeUrl = sanitizeUrl(normalized, false);
                if (!safeUrl) return null;
                return {
                  label: String(l?.label || '').trim() || detectDownloadHostLabel(safeUrl),
                  url: safeUrl,
                };
              })
              .filter(Boolean)
          : [];
        const platforms = Array.isArray(g.platforms)
          ? g.platforms.filter((p) => p === 'Android' || p === 'PC')
          : [];
        const title = String(g.title || '').trim() || 'Bản tải game';
        const isEnded = typeof g.isEnded === 'boolean' ? g.isEnded : /\bđã\s*end\b/i.test(title);
        const trackEndStatus = Boolean(g.trackEndStatus || isEnded || /đang\s*chơi|đã\s*end/i.test(title));
        return {
          id: g.id || generateId(),
          title,
          platforms,
          isEnded,
          trackEndStatus,
          size: String(g.size || '').trim(),
          password: String(g.password || '').trim(),
          notes: String(g.notes || '').trim(),
          links,
        };
      })
      .filter(Boolean);
  }

  function renderFormDownloadGroups() {
    const list = $('downloadGroupsList');
    const empty = $('formDownloadGroupsEmpty');
    if (!list || !empty) return;

    if (state.formDownloadGroups.length === 0) {
      empty.hidden = false;
      list.replaceChildren(empty);
      return;
    }

    empty.hidden = true;
    const fragment = document.createDocumentFragment();
    state.formDownloadGroups.forEach((grp, gIdx) => {
      const card = document.createElement('div');
      card.className = 'form-dl-group';
      card.dataset.dlGroupIdx = String(gIdx);

      const plats = Array.isArray(grp.platforms) ? grp.platforms : [];
      const links = Array.isArray(grp.links) ? grp.links : [];
      const filledLabelsLower = new Set(
        links
          .filter((l) => String(l.url || '').trim())
          .map((l) => String(l.label || detectDownloadHostLabel(l.url)).trim().toLowerCase())
      );

      const linkRowsHtml = links
        .map(
          (l, lIdx) => `
            <div class="form-dl-link-row">
              <input type="text" placeholder="Tên host (VD: Gofile)" value="${escapeHtml(l.label || '')}" data-dl-g="${gIdx}" data-dl-l="${lIdx}" data-dl-link-field="label" />
              <input type="url" placeholder="Dán link ${escapeHtml(l.label || 'tải game')} (https://...)" value="${escapeHtml(l.url || '')}" data-dl-g="${gIdx}" data-dl-l="${lIdx}" data-dl-link-field="url" />
              <button type="button" class="btn btn-danger btn-sm" data-remove-dl-link="${gIdx}:${lIdx}" title="Xóa dòng này">✕</button>
            </div>
          `
        )
        .join('');

      const hostChipsHtml = DOWNLOAD_HOST_PRESETS.map((host) => {
        const has = filledLabelsLower.has(host.toLowerCase());
        return `<button type="button" class="form-dl-host-chip ${has ? 'has-link' : ''}" data-add-dl-host="${gIdx}" data-host-name="${escapeHtml(host)}" title="Thêm ô nhập ${escapeHtml(host)}">${has ? '✓ ' : '+ '}${escapeHtml(host)}</button>`;
      }).join('');

      card.innerHTML = `
        <div class="form-dl-group-head">
          <input type="text" placeholder="Tên mục tải (VD: Link game + việt hóa, Bản English...)" value="${escapeHtml(grp.title || '')}" data-dl-g="${gIdx}" data-dl-field="title" />
          <div class="form-dl-platforms">
            <label class="form-dl-plat-chip">
              <input type="checkbox" value="Android" ${plats.includes('Android') ? 'checked' : ''} data-dl-g="${gIdx}" data-dl-plat="Android" />
              <span>Android</span>
            </label>
            <label class="form-dl-plat-chip">
              <input type="checkbox" value="PC" ${plats.includes('PC') ? 'checked' : ''} data-dl-g="${gIdx}" data-dl-plat="PC" />
              <span>PC</span>
            </label>
            <label class="form-dl-plat-chip form-dl-end-chip ${grp.isEnded ? 'is-ended' : ''}" title="Tích chọn nếu đã End (bỏ tích = Chưa End)">
              <input type="checkbox" ${grp.isEnded ? 'checked' : ''} data-dl-g="${gIdx}" data-dl-ended="1" aria-label="Đã End hay Chưa End" />
              <span>${grp.isEnded ? '✓ Đã End' : 'Chưa End'}</span>
            </label>
          </div>
          <button type="button" class="btn btn-danger btn-sm" data-remove-dl-group="${gIdx}" title="Xóa mục tải này">✕</button>
        </div>
        <div class="form-dl-meta-row">
          <input type="text" placeholder="Dung lượng (VD: 748 MB)" value="${escapeHtml(grp.size || '')}" data-dl-g="${gIdx}" data-dl-field="size" />
          <input type="text" placeholder="Mật khẩu giải nén (tùy chọn)" value="${escapeHtml(grp.password || '')}" data-dl-g="${gIdx}" data-dl-field="password" />
        </div>
        <input type="text" placeholder="Hướng dẫn cài đặt (tùy chọn, VD: PC: Giải nén > chạy .exe)" value="${escapeHtml(grp.notes || '')}" data-dl-g="${gIdx}" data-dl-field="notes" />
        <div class="form-dl-links-list">${linkRowsHtml}</div>
        <div class="form-dl-host-presets">
          ${hostChipsHtml}
          <button type="button" class="form-dl-host-chip" data-add-dl-link="${gIdx}">+ Host khác</button>
        </div>
      `;
      fragment.appendChild(card);
    });

    list.replaceChildren(empty, fragment);
  }

  function renderFormExtraLinks() {
    const list = $('extraLinksList');
    list.innerHTML = '';
    state.formExtraLinks.forEach((link, idx) => {
      const row = document.createElement('div');
      row.className = 'extra-link-row';
      row.innerHTML = `
        <input type="text" placeholder="Nhãn (VD: Wiki)" value="${escapeHtml(link.label || '')}" data-extra-idx="${idx}" data-extra-field="label" />
        <input type="url" placeholder="https://..." value="${escapeHtml(link.url || '')}" data-extra-idx="${idx}" data-extra-field="url" />
        <button type="button" class="btn btn-danger btn-sm" data-remove-extra="${idx}" title="Xóa link">✕</button>
      `;
      list.appendChild(row);
    });
  }

  let autoSaveTimer = null;
  let isAutoSaving = false;
  let lastSyncedPrimaryUrl = '';
  let urlSyncDebounceTimer = null;
  let userEditedStatusInModal = false;
  let userEditedLanguageInModal = false;

  function applyAutoStatusAndLanguageForUrl() {
    const statusEl = $('gameStatusInput');
    if (statusEl && !userEditedStatusInModal && statusEl.value !== 'completed') {
      statusEl.value = 'completed';
    }
    const langEl = $('gameLanguageInput');
    if (langEl && !userEditedLanguageInModal && langEl.value !== 'vi') {
      langEl.value = 'vi';
    }
  }

  function parseSyncedUrlCandidate(raw) {
    let val = String(raw || '').trim();
    if (!val) return '';
    if (!/^https?:\/\//i.test(val)) {
      if (!/^[a-z0-9.-]+\.[a-z]{2,}(\/|$|\?|#)/i.test(val)) return '';
      val = 'https://' + val;
    }
    const safe = sanitizeUrl(val, false);
    if (!safe) return '';
    try {
      const u = new URL(safe);
      const parts = u.hostname.split('.').filter(Boolean);
      const tld = parts[parts.length - 1] || '';
      if (parts.length < 2 || tld.length < 2) return '';
      return safe;
    } catch {
      return '';
    }
  }

  function syncPrimaryUrlToDownloadGroups(options = {}) {
    const { showFeedback = false, skipAutoStatus = false } = options;
    const raw = ($('gameUrlInput')?.value || '').trim();

    if (!raw) {
      if (lastSyncedPrimaryUrl) {
        let changed = false;
        state.formDownloadGroups = state.formDownloadGroups.filter((grp) => {
          if (!Array.isArray(grp.links)) return true;
          const hadAutoOnly =
            grp._fromPrimaryUrl &&
            grp.links.length === 1 &&
            grp.links[0].url === lastSyncedPrimaryUrl &&
            !String(grp.size || '').trim() &&
            !String(grp.password || '').trim() &&
            !String(grp.notes || '').trim();
          if (hadAutoOnly) {
            changed = true;
            return false;
          }
          const idx = grp.links.findIndex((l) => l._fromPrimaryUrl && l.url === lastSyncedPrimaryUrl);
          if (idx >= 0) {
            grp.links.splice(idx, 1);
            changed = true;
          }
          return true;
        });
        lastSyncedPrimaryUrl = '';
        if (changed) renderFormDownloadGroups();
      }
      return false;
    }

    const safeUrl = parseSyncedUrlCandidate(raw);
    if (!safeUrl || safeUrl === lastSyncedPrimaryUrl) return false;

    if (!skipAutoStatus) applyAutoStatusAndLanguageForUrl();

    const urlBaseName = extractFilenameFallbackFromUrl(safeUrl);
    if (urlBaseName && startsWithEroVnsPrefix(urlBaseName)) {
      addFormTag('EroVNS', false);
    }
    if (hasAgvnSuffix(urlBaseName || safeUrl)) {
      applyAgvnTraitsInForm(true);
    }
    if (hasGvnvh18Suffix(urlBaseName || safeUrl)) {
      applyGvnvh18TraitsInForm(true);
    }

    const hostLabel = detectDownloadHostLabel(safeUrl);
    const alreadyPresent = state.formDownloadGroups.some(
      (grp) => Array.isArray(grp.links) && grp.links.some((l) => String(l.url || '').trim() === safeUrl)
    );
    if (alreadyPresent) {
      lastSyncedPrimaryUrl = safeUrl;
      return false;
    }

    if (lastSyncedPrimaryUrl) {
      for (const grp of state.formDownloadGroups) {
        const existingLink = Array.isArray(grp.links)
          ? grp.links.find((l) => l.url === lastSyncedPrimaryUrl && l._fromPrimaryUrl)
          : null;
        if (existingLink) {
          existingLink.url = safeUrl;
          existingLink.label = hostLabel;
          lastSyncedPrimaryUrl = safeUrl;
          renderFormDownloadGroups();
          return true;
        }
      }
    }

    for (const grp of state.formDownloadGroups) {
      if (!Array.isArray(grp.links)) continue;
      const emptyMatchingHost = grp.links.find(
        (l) => !String(l.url || '').trim() && String(l.label || '').trim().toLowerCase() === hostLabel.toLowerCase()
      );
      if (emptyMatchingHost) {
        emptyMatchingHost.url = safeUrl;
        emptyMatchingHost._fromPrimaryUrl = true;
        lastSyncedPrimaryUrl = safeUrl;
        renderFormDownloadGroups();
        if (showFeedback) showToast(`Đã tự đưa link ${hostLabel} sang mục Download Về Máy!`, 'success');
        return true;
      }
    }

    if (state.formDownloadGroups.length > 0) {
      const firstGrp = state.formDownloadGroups[0];
      if (!Array.isArray(firstGrp.links)) firstGrp.links = [];
      const firstEmpty = firstGrp.links.find((l) => !String(l.url || '').trim());
      if (firstEmpty) {
        firstEmpty.label = hostLabel;
        firstEmpty.url = safeUrl;
        firstEmpty._fromPrimaryUrl = true;
      } else {
        firstGrp.links.push({ label: hostLabel, url: safeUrl, _fromPrimaryUrl: true });
      }
    } else {
      const langVal = $('gameLanguageInput')?.value || '';
      const defaultTitle =
        langVal === 'vi' ? 'Bản Việt Hóa' : langVal === 'en' ? 'Bản English' : 'Tải Game';
      const platVal = $('gamePlatformInput')?.value === 'Android' ? 'Android' : 'PC';
      state.formDownloadGroups.push({
        id: generateId(),
        title: defaultTitle,
        platforms: [platVal],
        size: '',
        password: '',
        notes: '',
        _fromPrimaryUrl: true,
        links: [{ label: hostLabel, url: safeUrl, _fromPrimaryUrl: true }],
      });
    }

    lastSyncedPrimaryUrl = safeUrl;
    renderFormDownloadGroups();
    if (showFeedback) showToast(`Đã tự đưa link ${hostLabel} sang mục Download Về Máy!`, 'success');
    return true;
  }

  function setAutoSaveStatus(text, statusClass = '') {
    const el = $('autoSaveStatus');
    if (!el) return;
    el.textContent = text;
    el.className = 'autosave-status' + (statusClass ? ' ' + statusClass : '');
  }

  function buildGameFromForm() {
    const title = $('gameTitleInput').value.trim();
    if (!title) return { error: 'Vui lòng nhập tên game.' };

    let rawUrl = $('gameUrlInput').value.trim();
    if (rawUrl && !/^https?:\/\//i.test(rawUrl)) {
      rawUrl = 'https://' + rawUrl;
    }
    const validUrl = rawUrl ? sanitizeUrl(rawUrl, false) : '';
    if (rawUrl && !validUrl) {
      return { error: 'Link dự phòng không hợp lệ (cần bắt đầu bằng http:// hoặc https://).' };
    }

    const leftoverTags = $('gameTagsInput')
      .value.split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const tags = [...state.formTags];
    leftoverTags.forEach((t) => {
      if (!tags.some((existing) => existing.toLowerCase() === t.toLowerCase())) {
        tags.push(t);
      }
    });

    const extraLinks = state.formExtraLinks
      .map((l) => ({
        label: (l.label || '').trim() || getDomain(l.url),
        url: sanitizeUrl(
          l.url && !/^https?:\/\//i.test(l.url.trim()) ? 'https://' + l.url.trim() : l.url,
          false
        ),
      }))
      .filter((l) => l.url);

    const existingId = $('gameIdInput').value;
    const existing = existingId ? state.games.find((g) => g.id === existingId) : null;
    const now = Date.now();

    const dlGroupsNormalized = normalizeDownloadGroups(state.formDownloadGroups);
    if (inspectedUrlState.url === validUrl && hasGvnvh18Suffix(inspectedUrlState.remoteName)) {
      if (!tags.some(isGvnvh18TagText)) tags.unshift('GVNVH18');
    }
    if (
      [validUrl, ...dlGroupsNormalized.flatMap((g) => g.links.map((l) => l.url)), ...extraLinks.map((l) => l.url)].some(
        (u) => hasGvnvh18Suffix(u)
      )
    ) {
      if (!tags.some(isGvnvh18TagText)) tags.unshift('GVNVH18');
    }
    if (inspectedUrlState.url === validUrl && startsWithEroVnsPrefix(inspectedUrlState.remoteName)) {
      if (!tags.some(isEroVnsTagText)) tags.unshift('EroVNS');
    }

    const selectedSource = normalizeGameSource(
      customSourceMode ? $('gameSourceCustomInput')?.value || state.formSource : state.formSource || $('gameSourceInput')?.value || ''
    );
    if (selectedSource && isPresetGameSource(selectedSource)) {
      const sourceTagName = GAME_SOURCE_TEAM_TAG_MAP[selectedSource];
      if (sourceTagName && !tags.some((t) => String(t || '').trim().toLowerCase() === sourceTagName.toLowerCase())) {
        tags.unshift(sourceTagName);
      }
    }

    const extractPassword = $('gameExtractPasswordInput')?.value.trim() || '';
    if (extractPassword && dlGroupsNormalized.length > 0 && !dlGroupsNormalized[0].password) {
      dlGroupsNormalized[0].password = extractPassword;
    }
    const hasAgvnLink =
      selectedSource === 'AGVN' ||
      selectedSource === 'GVNVH18' ||
      hasAgvnSuffix(validUrl) ||
      hasAgvnSuffix(inspectedUrlState.remoteName) ||
      hasGvnvh18Suffix(validUrl) ||
      hasGvnvh18Suffix(inspectedUrlState.remoteName) ||
      dlGroupsNormalized.some((g) => g.links.some((l) => hasAgvnSuffix(l.url) || hasGvnvh18Suffix(l.url))) ||
      !$('agvnPasswordWrap')?.hidden;

    const gameObj = {
      id: existing ? existing.id : generateId(),
      title,
      titleFont: state.formTitleFont || 'default',
      url: validUrl,
      exePath: normalizeExePath($('gameExePathInput')?.value || ''),
      extractPassword,
      hasAgvnLink: Boolean(hasAgvnLink),
      source: selectedSource,
      platform: $('gamePlatformInput').value,
      status: $('gameStatusInput').value,
      language: $('gameLanguageInput')?.value || '',
      isAdult18: existing ? Boolean(existing.isAdult18) : false,
      playtime: $('gamePlaytimeInput')?.value.trim() || '',
      version: $('gameVersionInput')?.value.trim() || '',
      author: $('gameAuthorInput')?.value.trim() || '',
      updateDate: $('gameUpdateDateInput')?.value.trim() || '',
      fileSize: $('gameFileSizeInput')?.value.trim() || '',
      downloadGroups: dlGroupsNormalized,
      rating: state.formRating,
      tags,
      notes: $('gameNotesInput').value.trim(),
      coverImage: sanitizeCoverMediaUrl(state.formCoverImage),
      coverTransform: normalizeCoverTransform(state.formCoverTransform),
      gallery: state.formGallery.map((img) => sanitizeUrl(img, true)).filter(Boolean),
      gameplayVideos: state.formVideos
        .map((v) => ({
          id: v.id || generateId(),
          title: (v.title || '').trim() || 'Gameplay Video',
          url: sanitizeVideoUrl(v.url),
        }))
        .filter((v) => v.url),
      extraLinks,
      isFavorite: $('gameFavoriteInput').checked,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
      lastOpenedAt: existing ? existing.lastOpenedAt || null : null,
    };

    return { error: null, gameObj, existing };
  }

  async function persistGameRecord(gameObj, existing) {
    await externalizePendingMediaInGameObj(gameObj);
    await storage.put(gameObj);
    if (existing) {
      const idx = state.games.findIndex((g) => g.id === existing.id);
      if (idx >= 0) state.games[idx] = gameObj;
      else state.games.unshift(gameObj);
    } else {
      state.games.unshift(gameObj);
    }
    markGamesDataDirty();
    renderGames();
    if (state.activeSection === 'gallery') renderGallerySection();
    if (state.activeDetailId === gameObj.id && !$('detailModalBackdrop').hidden) {
      openDetailModal(gameObj.id);
    }
  }

  let activeAutoSavePromise = null;

  async function performAutoSave() {
    if ($('gameModalBackdrop').hidden || isAutoSaving) return activeAutoSavePromise;
    const { error, gameObj, existing } = buildGameFromForm();
    if (error) {
      setAutoSaveStatus('⏳ Nhập Tên game để tự động lưu', 'pending');
      return;
    }

    if (!existing) {
      const dupInfo = renderTitleDuplicateNotice();
      if (dupInfo && dupInfo.best && dupInfo.best.matchedByTitle && dupInfo.best.pct >= 45) {
        setAutoSaveStatus('⚠ Phát hiện game tương tự (≥50%) — kiểm tra hoặc bấm Lưu để thêm mới', 'pending');
        return;
      }
    }

    isAutoSaving = true;
    setAutoSaveStatus('● Đang tự động lưu...', 'saving');
    if (!existing) {
      $('gameIdInput').value = gameObj.id;
    }
    const task = (async () => {
      try {
        await persistGameRecord(gameObj, existing);
        if (!existing) {
          $('gameModalTitle').textContent = 'Chỉnh sửa Game';
          $('saveGameBtn').textContent = 'Cập nhật & Đóng';
          $('deleteFromModalBtn').hidden = false;
        }
        const timeStr = new Intl.DateTimeFormat('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }).format(new Date());
        setAutoSaveStatus(`✓ Đã tự động lưu (${timeStr})`, 'saved');
      } catch (err) {
        if (!existing && $('gameIdInput').value === gameObj.id && !state.games.some((g) => g.id === gameObj.id)) {
          $('gameIdInput').value = '';
        }
        console.error(err);
        setAutoSaveStatus(`⚠ Lỗi tự động lưu${err?.message ? `: ${err.message}` : ''}`, 'pending');
      } finally {
        isAutoSaving = false;
        activeAutoSavePromise = null;
      }
    })();
    activeAutoSavePromise = task;
    return task;
  }

  function scheduleAutoSave(delay = 380) {
    if ($('gameModalBackdrop').hidden) return;
    clearTimeout(autoSaveTimer);
    const { error } = buildGameFromForm();
    if (error) {
      setAutoSaveStatus('⏳ Nhập Tên game để tự động lưu', 'pending');
      return;
    }
    setAutoSaveStatus('● Đang chuẩn bị lưu...', 'saving');
    if (delay <= 0) {
      autoSaveTimer = null;
      performAutoSave();
    } else {
      autoSaveTimer = setTimeout(() => {
        autoSaveTimer = null;
        performAutoSave();
      }, delay);
    }
  }

  function openGameModal(game = null) {
    clearTimeout(autoSaveTimer);
    clearTimeout(urlSyncDebounceTimer);
    lastSyncedPrimaryUrl = '';
    resetInspectedUrlState();
    autoSaveTimer = null;
    $('gameForm').reset();
    $('galleryUrlRow').hidden = true;
    $('batchTagPanel').hidden = true;
    $('batchTagTextarea').value = '';
    $('batchTagPreview').hidden = true;
    if ($('batchDlPanel')) $('batchDlPanel').hidden = true;
    if ($('batchDlTextarea')) $('batchDlTextarea').value = '';
    if ($('smartFillTextarea')) $('smartFillTextarea').value = '';
    if ($('smartFillStatusHint')) {
      $('smartFillStatusHint').textContent = 'Dán (Ctrl+V) vào ô trên để tự động tách và điền vào từng mục tương ứng.';
      $('smartFillStatusHint').className = 'field-hint';
    }
    if ($('smartFillPanel') && $('toggleSmartFillBtn')) {
      const collapseByDefault = Boolean(game);
      $('smartFillPanel').hidden = collapseByDefault;
      $('toggleSmartFillBtn').textContent = collapseByDefault ? '📋 Mở ô dán nhanh' : 'Thu gọn ▲';
      $('toggleSmartFillBtn').setAttribute('aria-expanded', String(!collapseByDefault));
    }

    if (game) {
      $('gameModalTitle').textContent = 'Chỉnh sửa Game';
      $('saveGameBtn').textContent = 'Cập nhật & Đóng';
      $('gameIdInput').value = game.id;
      $('gameTitleInput').value = game.title || '';
      $('gameUrlInput').value = game.url || '';
      if ($('gameExePathInput')) $('gameExePathInput').value = game.exePath || '';
      $('gamePlatformInput').value = game.platform || 'PC';
      $('gameStatusInput').value = game.status || 'wishlist';
      if ($('gameLanguageInput')) $('gameLanguageInput').value = game.language || '';
      if ($('gamePlaytimeInput')) $('gamePlaytimeInput').value = game.playtime || '';
      if ($('gameVersionInput')) $('gameVersionInput').value = game.version || '';
      if ($('gameAuthorInput')) $('gameAuthorInput').value = game.author || '';
      if ($('gameUpdateDateInput')) $('gameUpdateDateInput').value = game.updateDate || '';
      if ($('gameFileSizeInput')) $('gameFileSizeInput').value = game.fileSize || '';
      $('gameTagsInput').value = '';
      if ($('tagCatalogFilterInput')) $('tagCatalogFilterInput').value = '';
      $('gameNotesInput').value = game.notes || '';
      $('gameFavoriteInput').checked = Boolean(game.isFavorite);
      $('coverUrlInput').value = /^https?:/i.test(game.coverImage || '') ? game.coverImage : '';

      state.formCoverImage = game.coverImage || '';
      state.formCoverTransform = normalizeCoverTransform(game.coverTransform);
      state.formGallery = [...(game.gallery || [])];
      state.formVideos = Array.isArray(game.gameplayVideos)
        ? game.gameplayVideos.map((v) => ({ ...v }))
        : [];
      state.formRating = game.rating || 0;
      lastSyncedPrimaryUrl = game.url ? sanitizeUrl(game.url, false) : '';
      state.formDownloadGroups = normalizeDownloadGroups(game.downloadGroups).map((g) => ({
        ...g,
        platforms: [...g.platforms],
        links: g.links.map((l) => ({
          ...l,
          _fromPrimaryUrl: Boolean(lastSyncedPrimaryUrl && l.url === lastSyncedPrimaryUrl),
        })),
      }));
      if ($('gameExtractPasswordInput')) {
        const firstGroupPw = state.formDownloadGroups.find((g) => g.password)?.password || '';
        $('gameExtractPasswordInput').value = game.extractPassword || firstGroupPw || '';
      }
      state.formExtraLinks = (game.extraLinks || []).map((l) => ({ ...l }));
      state.formTags = Array.isArray(game.tags) ? [...game.tags] : [];
      if (gameHasGvnvh18InLinks(game) && !state.formTags.some(isGvnvh18TagText)) {
        state.formTags.unshift('GVNVH18');
      }
      state.formSource = getEffectiveGameSource(game);
      customSourceMode = Boolean(state.formSource && !isPresetGameSource(state.formSource));
      state.formTitleFont = game.titleFont && TITLE_FONTS[game.titleFont] ? game.titleFont : 'default';
      state.tagCatalogFilter = '';
      userEditedStatusInModal = Boolean(game.status && game.status !== 'wishlist');
      userEditedLanguageInModal = Boolean(game.language);
      $('deleteFromModalBtn').hidden = false;
      setAutoSaveStatus('✓ Tự động lưu đang bật', 'saved');
    } else {
      $('gameModalTitle').textContent = 'Thêm Game Mới';
      $('saveGameBtn').textContent = 'Lưu & Đóng';
      $('gameIdInput').value = '';
      if ($('gamePlaytimeInput')) $('gamePlaytimeInput').value = '';
      $('coverUrlInput').value = '';
      $('gameTagsInput').value = '';
      if ($('tagCatalogFilterInput')) $('tagCatalogFilterInput').value = '';
      state.formCoverImage = '';
      state.formCoverTransform = { ...DEFAULT_COVER_TRANSFORM };
      state.formGallery = [];
      state.formVideos = [];
      state.formRating = 0;
      state.formDownloadGroups = [];
      if ($('gameExtractPasswordInput')) $('gameExtractPasswordInput').value = '';
      state.formExtraLinks = [];
      state.formTags = [];
      state.formSource = '';
      customSourceMode = false;
      state.formTitleFont = 'default';
      state.tagCatalogFilter = '';
      lastSyncedPrimaryUrl = '';
      userEditedStatusInModal = false;
      userEditedLanguageInModal = false;
      $('deleteFromModalBtn').hidden = true;
      setAutoSaveStatus('⏳ Nhập Tên game để tự động lưu', 'pending');
    }

    renderStarInput();
    renderGameSourcePicker();
    renderCoverPreview();
    renderFormGallery(false);
    renderFormVideos();
    renderFormDownloadGroups();
    renderFormExtraLinks();
    renderTitleFontPicker();
    renderSelectedTagPills();
    hideTagAutocomplete();
    quickTagsShowAll = false;
    if ($('tagCatalogBox') && !$('tagCatalogBox').hidden) {
      renderQuickTagChips();
    } else {
      renderTagCategoryTabs();
    }
    updateTestGameUrlBtn();
    renderUrlVerifyUi();
    lastTitleDupToastKey = '';
    renderTitleDuplicateNotice();
    updateAgvnPasswordVisibility(Boolean(game?.hasAgvnLink));
    if (game && game.url) {
      inspectPrimaryGameUrl(false);
    }

    $('gameModalBackdrop').hidden = false;
    setTimeout(() => $('gameTitleInput').focus(), 40);
  }

  async function closeGameModal() {
    stopHoverCoverVideo();
    clearVideoEl($('coverPreviewVideo'));
    clearTimeout(urlSyncDebounceTimer);
    urlSyncDebounceTimer = null;
    syncPrimaryUrlToDownloadGroups({ showFeedback: false });
    resetInspectedUrlState();
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;
      await performAutoSave();
    }
    lastSyncedPrimaryUrl = '';
    $('gameModalBackdrop').hidden = true;
  }

  async function handleSaveGame(e) {
    e.preventDefault();
    if (Date.now() < suppressTagEnterSubmitUntil) {
      return;
    }
    clearTimeout(autoSaveTimer);
    clearTimeout(urlSyncDebounceTimer);
    urlSyncDebounceTimer = null;
    autoSaveTimer = null;
    if (activeAutoSavePromise) {
      await activeAutoSavePromise.catch(() => {});
    }
    syncPrimaryUrlToDownloadGroups({ showFeedback: false });

    const { error, gameObj, existing } = buildGameFromForm();
    if (error) {
      showToast(error, 'error');
      return;
    }

    try {
      await persistGameRecord(gameObj, existing);
      showToast(
        existing ? `Đã cập nhật "${gameObj.title}"` : `Đã lưu "${gameObj.title}" vào kho!`,
        'success'
      );
      $('gameModalBackdrop').hidden = true;
    } catch (err) {
      console.error(err);
      showToast(err?.message ? `Không thể lưu dữ liệu: ${err.message}` : 'Không thể lưu dữ liệu.', 'error');
    }
  }

  // ---------- Detail Modal & Lightbox ----------
  function openDetailModal(id) {
    stopHoverCoverVideo();
    const game = state.games.find((g) => g.id === id);
    if (!game) return;
    state.activeDetailId = id;

    const safeCover = sanitizeCoverMediaUrl(game.coverImage);
    const isVideoCover = isVideoCoverSrc(safeCover);
    const renderCoverSrc = safeCover ? resolveRenderableImageSrc(safeCover) : '';
    const heroImg = $('detailHeroImg');
    const heroCanvas = $('detailHeroCanvas');
    const heroVideo = $('detailHeroVideo');
    const hero = $('detailHero');
    if (heroCanvas) unmountPingPongGif(heroCanvas);
    const openHeroLightbox = () => {
      const items = [
        {
          src: renderCoverSrc,
          caption: game.title,
          subCaption: isVideoCover ? 'Video bìa chính' : 'Ảnh bìa chính',
          gameId: game.id,
          mediaType: isVideoCover ? 'video' : 'image',
        },
        ...(game.gallery || []).map((gSrc, idx) => ({
          src: gSrc,
          caption: `${game.title} — Screenshot #${idx + 1}`,
          subCaption: 'Ảnh chụp màn hình',
          gameId: game.id,
          mediaType: 'image',
        })),
      ];
      openLightbox(items, 0);
    };
    if (renderCoverSrc && isVideoCover && heroVideo) {
      heroImg.removeAttribute('src');
      heroImg.classList.remove('is-gif-cover');
      heroImg.hidden = true;
      heroImg.onclick = null;
      if (heroCanvas) heroCanvas.onclick = null;
      heroVideo.src = renderCoverSrc;
      applyCoverTransformToEl(heroVideo, game.coverTransform);
      heroVideo.hidden = false;
      bindPingPongVideo(heroVideo);
      heroVideo.play?.().catch(() => {});
      hero.style.background = '';
      heroVideo.style.cursor = '';
      heroVideo.onclick = openHeroLightbox;
    } else if (renderCoverSrc) {
      clearVideoEl(heroVideo);
      heroVideo && (heroVideo.onclick = null);
      const isGifHero = isGifImageSrc(safeCover);
      heroImg.src = renderCoverSrc;
      heroImg.classList.toggle('is-gif-cover', isGifHero);
      applyCoverTransformToEl(heroImg, game.coverTransform);
      heroImg.hidden = false;
      hero.style.background = '';
      heroImg.style.cursor = '';
      heroImg.onclick = openHeroLightbox;
      if (heroCanvas) {
        if (isGifHero) {
          applyCoverTransformToEl(heroCanvas, game.coverTransform);
          heroCanvas.onclick = openHeroLightbox;
          mountPingPongGif(heroImg, heroCanvas, renderCoverSrc, {
            maxDim: 960,
            maxFrames: 140,
            maxMemBytes: 75 * 1024 * 1024,
          });
        } else {
          heroCanvas.onclick = null;
        }
      }
    } else {
      clearVideoEl(heroVideo);
      heroVideo && (heroVideo.onclick = null);
      if (heroCanvas) heroCanvas.onclick = null;
      heroImg.hidden = true;
      hero.style.background = hashGradient(game.title);
      heroImg.onclick = null;
    }

    const badges = [
      `<span class="badge">${escapeHtml(game.platform || 'PC')}</span>`,
      `<span class="badge badge-status-${escapeHtml(game.status || 'wishlist')}">${escapeHtml(
        STATUS_LABELS[game.status] || 'Lưu trữ'
      )}</span>`,
    ];
    if (hasNtrTag(game)) {
      badges.push(`<span class="badge badge-ntr-tag" title="Game có tag NTR (Netorare)">NTR</span>`);
    } else if (hasCheatingTag(game)) {
      badges.push(`<span class="badge badge-cheating-tag" title="Game có tag Cheating / Infidelity (Ngoại tình)">NTR</span>`);
    }
    if (hasNetoriTag(game)) {
      badges.push(`<span class="badge badge-netori-tag" title="Game có tag Netori (寝取り)">NTR</span>`);
    }
    if (hasScatTag(game)) {
      badges.push(`<span class="badge badge-scat-tag" title="Game có tag Scat">Scat</span>`);
    }
    if (hasWatersportsTag(game)) {
      badges.push(`<span class="badge badge-watersports-tag" title="Game có tag Watersports / Pissing">Watersports</span>`);
    }
    if (hasEroVnsTag(game)) {
      badges.push(`<span class="badge badge-erovns-tag" title="Nguồn / Bên EroVNS">EroVNS</span>`);
    }
    if (hasCheatTag(game)) {
      badges.push(`<span class="badge badge-cheat-tag" title="Game có tag Cheat">Cheat</span>`);
    }
    if (hasGvnvh18Tag(game)) {
      badges.push(`<span class="badge badge-gvnvh18-tag" title="Nguồn / Bên GVNVH18">GVNVH18</span>`);
    }
    if (hasAgvnTag(game)) {
      badges.push(`<span class="badge badge-agvn-tag" title="Nguồn / Bên AGVN">AGVN</span>`);
    }
    if (hasGin17Tag(game)) {
      badges.push(`<span class="badge badge-gin17-tag" title="Nguồn / Bên GIN17+1">GIN17+1</span>`);
    }
    const detailEffSource = getEffectiveGameSource(game);
    if (detailEffSource && !isPresetGameSource(detailEffSource)) {
      badges.push(`<span class="badge badge-custom-source-tag" title="Nguồn / Bên ${escapeHtml(detailEffSource)}">${escapeHtml(detailEffSource)}</span>`);
    }
    if (isGifImageSrc(safeCover)) {
      badges.push(`<span class="badge badge-gif" title="Ảnh bìa GIF động">GIF</span>`);
    }
    if (game.rating) {
      badges.push(`<span class="badge">★ ${game.rating}/5</span>`);
    }
    if (game.isFavorite) {
      badges.push(`<span class="badge" style="background: rgba(244,63,94,0.85);">♥ Yêu thích</span>`);
    }
    $('detailBadges').innerHTML = badges.join('');
    $('detailTitle').textContent = game.title;
    $('detailTitle').style.fontFamily = getTitleFontFamily(game.titleFont);
    const playExeBtn = $('detailPlayExeBtn');
    const detailExe = isAdminMode() ? normalizeExePath(game.exePath) : '';
    if (playExeBtn) {
      playExeBtn.hidden = !detailExe;
      playExeBtn.title = detailExe ? `Khởi động ${detailExe}` : '';
    }
    if ($('detailFavBtn')) {
      $('detailFavBtn').textContent = game.isFavorite ? '♥ Đã thích' : '♡ Yêu thích';
    }

    // Info Metadata Cards Grid
    const infoGridSec = $('detailInfoGridSection');
    const infoGrid = $('detailInfoGrid');
    if (infoGridSec && infoGrid) {
      const langDisplay =
        game.language === 'vi'
          ? 'Tiếng Việt (Việt Hóa)'
          : game.language === 'en'
            ? 'English (EN)'
            : game.language === 'both'
              ? 'English & Tiếng Việt'
              : '';
      const infoCards = [];
      if (game.version) infoCards.push({ label: '🕒 Phiên bản', value: game.version, cls: 'is-accent-green' });
      if (langDisplay) infoCards.push({ label: '🌐 Ngôn ngữ', value: langDisplay, cls: '' });
      if (game.playtime) infoCards.push({ label: '⏱ Thời lượng chơi', value: game.playtime, cls: '' });
      if (game.author) infoCards.push({ label: '</> Tác giả', value: game.author, cls: '' });
      if (game.updateDate) infoCards.push({ label: '📅 Ngày cập nhật', value: game.updateDate, cls: 'is-accent-blue' });
      if (game.fileSize) infoCards.push({ label: '💾 Dung lượng', value: game.fileSize, cls: 'is-accent-pink' });
      if (game.extractPassword) infoCards.push({ label: '🔑 MK giải nén', value: game.extractPassword, cls: 'is-accent-green' });

      if (infoCards.length > 0) {
        infoGridSec.hidden = false;
        infoGrid.innerHTML = infoCards
          .map(
            (c) => `
              <div class="detail-info-card">
                <span class="detail-info-label">${escapeHtml(c.label)}</span>
                <span class="detail-info-value ${c.cls}">${escapeHtml(c.value)}</span>
              </div>
            `
          )
          .join('');
      } else {
        infoGridSec.hidden = true;
        infoGrid.innerHTML = '';
      }
    }

    // Download Game Về Máy Packages (only shown when packages have valid links added)
    const dlSec = $('detailDownloadSection');
    const dlGroupsEl = $('detailDownloadGroups');
    if (dlSec && dlGroupsEl) {
      const activePackages = normalizeDownloadGroups(game.downloadGroups).filter((p) => p.links.length > 0);
      dlGroupsEl.innerHTML = '';
      if (activePackages.length > 0) {
        dlSec.hidden = false;
        activePackages.forEach((pkg) => {
          const pkgCard = document.createElement('div');
          pkgCard.className = 'dl-package-card';

          const platHtml = (pkg.platforms || [])
            .map((p) => `<span class="dl-platform-pill">${p === 'Android' ? '📱' : '💻'} ${escapeHtml(p)}</span>`)
            .join('');
          const endPillHtml =
            pkg.trackEndStatus || pkg.isEnded || /đang\s*chơi|đã\s*end/i.test(pkg.title)
              ? `<span class="dl-end-pill ${pkg.isEnded ? 'ended' : 'ongoing'}">${pkg.isEnded ? '✓ Đã End' : '⏳ Chưa End'}</span>`
              : '';

          const buttonsHtml = pkg.links
            .map(
              (l) =>
                `<a class="dl-host-btn" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                  l.label || detectDownloadHostLabel(l.url)
                )} ↗</a>`
            )
            .join('');

          const displaySize = pkg.size || game.fileSize || '';
          const sizePillHtml = displaySize
            ? `<span class="dl-meta-pill">💾 Dung lượng: <strong>${escapeHtml(displaySize)}</strong></span>`
            : '';
          const displayPw = pkg.password || game.extractPassword || '';
          const pwPillHtml = displayPw
            ? `<span class="dl-meta-pill">🔑 Mật khẩu: <span class="dl-pw-value">${escapeHtml(
                displayPw
              )}</span> <button type="button" class="dl-copy-pw-btn" data-copy-pw="${escapeHtml(displayPw)}">Sao chép</button></span>`
            : '';

          const noteLines = (pkg.notes || '')
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter(Boolean);
          const notesHtml = noteLines.length
            ? `<div class="dl-package-notes">${noteLines
                .map((line) => `<div class="dl-note-line">${escapeHtml(line)}</div>`)
                .join('')}</div>`
            : '';

          pkgCard.innerHTML = `
            <div class="dl-package-head">
              <div class="dl-package-title-row">
                <span class="dl-package-title">⬇ Tải • ${escapeHtml(pkg.title)}</span>
                ${platHtml}
                ${endPillHtml}
              </div>
            </div>
            <div class="dl-host-buttons">${buttonsHtml}</div>
            ${sizePillHtml || pwPillHtml ? `<div class="dl-package-meta-pills">${sizePillHtml}${pwPillHtml}</div>` : ''}
            ${notesHtml}
          `;

          pkgCard.querySelectorAll('.dl-host-btn').forEach((a) => {
            a.addEventListener('click', () => markGameOpened(game.id));
          });
          pkgCard.querySelectorAll('.dl-copy-pw-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
              const pw = btn.dataset.copyPw || '';
              if (!pw) return;
              try {
                await navigator.clipboard.writeText(pw);
                showToast(`Đã sao chép mật khẩu: ${pw}`, 'success');
              } catch {
                showToast(`Mật khẩu: ${pw}`, 'info');
              }
            });
          });

          dlGroupsEl.appendChild(pkgCard);
        });
      } else {
        dlSec.hidden = true;
      }
    }

    // Extra links
    const extraSec = $('detailExtraLinksSection');
    const extraList = $('detailExtraLinksList');
    if ((game.extraLinks || []).length > 0) {
      extraSec.hidden = false;
      extraList.innerHTML = game.extraLinks
        .map(
          (l) =>
            `<a class="extra-link-pill" href="${escapeHtml(sanitizeUrl(l.url))}" target="_blank" rel="noopener noreferrer">🔗 ${escapeHtml(
              l.label || getDomain(l.url)
            )} ↗</a>`
        )
        .join('');
    } else {
      extraSec.hidden = true;
    }

    // Notes
    const notesSec = $('detailNotesSection');
    if (game.notes) {
      notesSec.hidden = false;
      $('detailNotesText').textContent = game.notes;
    } else {
      notesSec.hidden = true;
    }

    // Tags
    const tagsSec = $('detailTagsSection');
    const tagsList = $('detailTagsList');
    if ((game.tags || []).length > 0) {
      tagsSec.hidden = false;
      tagsList.innerHTML = game.tags
        .map((t) => `<span class="tag-chip${getTagToneClass(t)}">${escapeHtml(t)}</span>`)
        .join('');
    } else {
      tagsSec.hidden = true;
    }

    // Gallery
    const gallerySec = $('detailGallerySection');
    const galleryGrid = $('detailGalleryGrid');
    const gallery = (game.gallery || []).map((img) => sanitizeUrl(img, true)).filter(Boolean);
    if (gallery.length > 0) {
      gallerySec.hidden = false;
      $('detailGalleryCount').textContent = gallery.length;
      galleryGrid.innerHTML = '';
      const allImages = safeCover
        ? [
            { src: safeCover, caption: game.title, subCaption: 'Ảnh bìa chính', gameId: game.id },
            ...gallery.map((gSrc, idx) => ({
              src: gSrc,
              caption: `${game.title} — Screenshot #${idx + 1}`,
              subCaption: 'Ảnh chụp màn hình',
              gameId: game.id,
            })),
          ]
        : gallery.map((gSrc, idx) => ({
            src: gSrc,
            caption: `${game.title} — Screenshot #${idx + 1}`,
            subCaption: 'Ảnh chụp màn hình',
            gameId: game.id,
          }));
      gallery.forEach((src, i) => {
        const div = document.createElement('div');
        div.className = 'detail-gallery-thumb';
        div.innerHTML = `<img src="${escapeHtml(src)}" alt="Screenshot ${i + 1}" loading="lazy" />`;
        div.onclick = () => openLightbox(allImages, safeCover ? i + 1 : i);
        galleryGrid.appendChild(div);
      });
      const viewAllBtn = $('detailViewAllImagesBtn');
      viewAllBtn.hidden = allImages.length <= 1;
      viewAllBtn.onclick = () => openLightbox(allImages, 0, 'all');
    } else {
      gallerySec.hidden = true;
    }

    // Gameplay Videos
    const videosSec = $('detailVideosSection');
    const videosGrid = $('detailVideosGrid');
    const videos = (game.gameplayVideos || []).filter((v) => sanitizeVideoUrl(v.url));
    videosGrid.innerHTML = '';
    if (videos.length > 0) {
      videosSec.hidden = false;
      $('detailVideoCount').textContent = videos.length;
      videos.forEach((v, idx) => {
        const parsed = parseVideoSource(v.url);
        if (!parsed) return;
        const card = document.createElement('div');
        card.className = 'detail-video-card';
        const title = v.title || `Gameplay Video #${idx + 1}`;

        let playerHtml = '';
        if (parsed.kind === 'youtube' || parsed.kind === 'vimeo') {
          playerHtml = `<iframe src="${escapeHtml(parsed.embedUrl)}" title="${escapeHtml(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>`;
        } else if (parsed.kind === 'direct' || parsed.kind === 'file') {
          playerHtml = `<video src="${escapeHtml(parsed.src)}" controls playsinline preload="metadata"></video>`;
        } else {
          playerHtml = `
            <div class="detail-video-external">
              <span style="font-size: 2rem;">🎬</span>
              <span>Video trên ${escapeHtml(parsed.badge)}</span>
              <a class="btn btn-primary btn-sm" href="${escapeHtml(parsed.src)}" target="_blank" rel="noopener noreferrer">▶ Mở Video ↗</a>
            </div>
          `;
        }

        const openExternHtml =
          parsed.kind !== 'file'
            ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(parsed.src)}" target="_blank" rel="noopener noreferrer">Mở link ↗</a>`
            : `<span class="badge">${escapeHtml(parsed.badge)}</span>`;

        card.innerHTML = `
          <div class="detail-video-player-wrap">${playerHtml}</div>
          <div class="detail-video-footer">
            <span>🎬 ${escapeHtml(title)}</span>
            ${openExternHtml}
          </div>
        `;
        videosGrid.appendChild(card);
      });
    } else {
      videosSec.hidden = true;
    }

    $('detailMetaFooter').innerHTML = `
      <span>Thêm lúc: ${formatDate(game.createdAt)}</span>
      <span>Cập nhật: ${formatDate(game.updatedAt)}</span>
      <span>Mở gần nhất: ${formatDate(game.lastOpenedAt)}</span>
    `;

    $('detailModalBackdrop').hidden = false;
  }

  function closeDetailModal() {
    $('detailModalBackdrop').hidden = true;
    const heroCanvas = $('detailHeroCanvas');
    if (heroCanvas) {
      heroCanvas.onclick = null;
      unmountPingPongGif(heroCanvas);
    }
    const heroImg = $('detailHeroImg');
    if (heroImg) {
      heroImg.removeAttribute('src');
      heroImg.classList.remove('is-gif-cover');
    }
    clearVideoEl($('detailHeroVideo'));
    if ($('detailGalleryGrid')) $('detailGalleryGrid').innerHTML = '';
    $('detailVideosGrid').innerHTML = '';
    state.activeDetailId = null;
  }

  // ---------- Random Game Picker Modal (CS2 Case Opening Roulette) ----------
  const randomPickerState = {
    scope: 'filtered',
    currentGameId: null,
    recentIds: [],
    rollRafId: null,
    soundEnabled: true,
    audioCtx: null,
    isSpinning: false,
    pendingChosen: null,
    winnerTileIdx: 36,
    targetX: 0,
  };

  function playCs2CaseSound(kind = 'tick') {
    if (!randomPickerState.soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!randomPickerState.audioCtx) {
        randomPickerState.audioCtx = new AC();
      }
      const ctx = randomPickerState.audioCtx;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;

      if (kind === 'win') {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.055);
          gain.gain.setValueAtTime(0.001, now + idx * 0.055);
          gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.055 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.055);
          osc.stop(now + idx * 0.055 + 0.3);
        });
        return;
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.025);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } catch {}
  }

  function getCs2GameRarity(game) {
    if (!game) return 'rarity-blue';
    const safeCover = sanitizeCoverMediaUrl(game.coverImage);
    if (game.isFavorite || isVideoCoverSrc(safeCover)) return 'rarity-gold';
    if (game.status === 'completed' || Number(game.rating || 0) >= 4) return 'rarity-red';
    if (game.status === 'playing' || isGifImageSrc(safeCover)) return 'rarity-pink';
    if (game.status === 'developing' || hasNtrTag(game)) return 'rarity-purple';
    return 'rarity-blue';
  }

  function buildCs2CaseStrip(pool, chosen) {
    const track = $('cs2CaseTrack');
    if (!track || !chosen) return;

    const totalTiles = 46;
    const winIdx = 36;
    randomPickerState.winnerTileIdx = winIdx;

    const items = [];
    const nonChosen = pool.filter((g) => g && g.id !== chosen.id);
    const rarePool = nonChosen.filter((g) => ['rarity-gold', 'rarity-red'].includes(getCs2GameRarity(g)));
    const sourcePool = nonChosen.length > 0 ? nonChosen : pool;

    for (let i = 0; i < totalTiles; i++) {
      if (i === winIdx) {
        items.push(chosen);
      } else if ((i === winIdx - 1 || i === winIdx + 1) && rarePool.length > 0 && Math.random() < 0.65) {
        items.push(rarePool[Math.floor(Math.random() * rarePool.length)]);
      } else {
        items.push(sourcePool[Math.floor(Math.random() * sourcePool.length)]);
      }
    }

    track.innerHTML = items
      .map((g, idx) => {
        const rarity = getCs2GameRarity(g);
        const safeCover = sanitizeCoverMediaUrl(g.coverImage);
        const isVid = isVideoCoverSrc(safeCover);
        const renderSrc = safeCover ? resolveRenderableImageSrc(safeCover) : '';
        const mediaHtml =
          renderSrc && !isVid
            ? `<img src="${escapeHtml(renderSrc)}" alt="" loading="eager" decoding="async" />`
            : `<div class="cs2-case-item-ph" style="background:${hashGradient(g.title)}">${escapeHtml(getInitials(g.title))}</div>`;
        return `
          <div class="cs2-case-item ${rarity}" data-cs2-idx="${idx}">
            ${mediaHtml}
            <div class="cs2-case-item-title">${escapeHtml(g.title || 'Game')}</div>
          </div>
        `;
      })
      .join('');
    track.style.transform = 'translate3d(0, 0, 0)';
  }

  function finishCs2Spin() {
    if (randomPickerState.rollRafId) {
      cancelAnimationFrame(randomPickerState.rollRafId);
      randomPickerState.rollRafId = null;
    }
    const chosen = randomPickerState.pendingChosen;
    randomPickerState.isSpinning = false;
    const track = $('cs2CaseTrack');
    if (track) {
      track.style.transform = `translate3d(${randomPickerState.targetX}px, 0, 0)`;
      const winEl = track.querySelector(`[data-cs2-idx="${randomPickerState.winnerTileIdx}"]`);
      if (winEl) winEl.classList.add('is-winner');
    }
    if ($('cs2RollBanner')) $('cs2RollBanner').hidden = true;
    const cardEl = $('randomResultCard');
    if (cardEl) {
      cardEl.classList.remove('is-rolling');
      cardEl.classList.remove('is-cs2-revealed');
      void cardEl.offsetWidth;
      cardEl.classList.add('is-cs2-revealed');
    }
    if (chosen) {
      renderRandomGameResult(chosen);
      playCs2CaseSound('win');
    }
  }

  function getRandomGamePools() {
    const filtered = getFilteredGames();
    const all = Array.isArray(state.games) ? state.games : [];
    return { filtered, all };
  }

  function pickRandomGameFromPool(pool) {
    if (!Array.isArray(pool) || pool.length === 0) return null;
    if (pool.length === 1) return pool[0];
    const maxRecent = Math.min(12, pool.length - 1);
    const recentSet = new Set(randomPickerState.recentIds.slice(-maxRecent));
    if (randomPickerState.currentGameId) recentSet.add(randomPickerState.currentGameId);
    const candidates = pool.filter((g) => g && !recentSet.has(g.id));
    const finalPool = candidates.length > 0 ? candidates : pool.filter((g) => g && g.id !== randomPickerState.currentGameId);
    const chosen = finalPool[Math.floor(Math.random() * finalPool.length)] || pool[0];
    if (chosen) {
      randomPickerState.recentIds.push(chosen.id);
      if (randomPickerState.recentIds.length > 24) {
        randomPickerState.recentIds = randomPickerState.recentIds.slice(-16);
      }
    }
    return chosen;
  }

  function renderRandomGameResult(game) {
    if (!game) return;
    randomPickerState.currentGameId = game.id;

    const imgEl = $('randomCoverImg');
    const canvasEl = $('randomCoverCanvas');
    const videoEl = $('randomCoverVideo');
    const phEl = $('randomCoverPlaceholder');
    if (canvasEl) unmountPingPongGif(canvasEl);

    const safeCover = sanitizeCoverMediaUrl(game.coverImage);
    const isVideoCover = isVideoCoverSrc(safeCover);
    const renderCoverSrc = safeCover ? resolveRenderableImageSrc(safeCover) : '';

    if (renderCoverSrc && isVideoCover && videoEl) {
      if (imgEl) {
        imgEl.removeAttribute('src');
        imgEl.hidden = true;
      }
      if (phEl) phEl.hidden = true;
      videoEl.src = renderCoverSrc;
      applyCoverTransformToEl(videoEl, game.coverTransform);
      videoEl.hidden = false;
      bindPingPongVideo(videoEl);
      videoEl.play?.().catch(() => {});
    } else if (renderCoverSrc && imgEl) {
      clearVideoEl(videoEl);
      if (phEl) phEl.hidden = true;
      const isGif = isGifImageSrc(safeCover);
      imgEl.src = renderCoverSrc;
      imgEl.classList.toggle('is-gif-cover', isGif);
      applyCoverTransformToEl(imgEl, game.coverTransform);
      imgEl.hidden = false;
      if (canvasEl && isGif) {
        applyCoverTransformToEl(canvasEl, game.coverTransform);
        mountPingPongGif(imgEl, canvasEl, renderCoverSrc, {
          maxDim: 680,
          maxFrames: 110,
          maxMemBytes: 42 * 1024 * 1024,
        });
      }
    } else {
      clearVideoEl(videoEl);
      if (imgEl) {
        imgEl.removeAttribute('src');
        imgEl.hidden = true;
      }
      if (phEl) {
        phEl.style.background = hashGradient(game.title);
        phEl.innerHTML = `<span class="placeholder-initials">${escapeHtml(getInitials(game.title))}</span><span>${escapeHtml(game.platform || 'Game')}</span>`;
        phEl.hidden = false;
      }
    }

    const statusLabel = STATUS_LABELS[game.status] || 'Lưu trữ';
    const badges = [
      `<span class="badge">${escapeHtml(game.platform || 'PC')}</span>`,
      `<span class="badge badge-status-${escapeHtml(game.status || 'wishlist')}">${escapeHtml(statusLabel)}</span>`,
    ];
    if (game.language === 'vi') badges.push('<span class="badge">VH</span>');
    else if (game.language === 'en') badges.push('<span class="badge">EN</span>');
    else if (game.language === 'both') badges.push('<span class="badge">VH/EN</span>');

    const effSource = getEffectiveGameSource(game);
    if (effSource) badges.push(`<span class="badge">${escapeHtml(effSource)}</span>`);
    if ($('randomBadges')) $('randomBadges').innerHTML = badges.join('');

    const titleEl = $('randomTitle');
    if (titleEl) {
      titleEl.textContent = game.title || 'Chưa đặt tên';
      const fontFam = getTitleFontFamily(game.titleFont);
      titleEl.style.fontFamily = fontFam || '';
    }

    const metaParts = [
      game.version,
      game.playtime ? `⏱ ${game.playtime}` : '',
      game.fileSize,
      game.author,
      game.updateDate,
    ].filter(Boolean);
    if ($('randomMeta')) {
      $('randomMeta').innerHTML = metaParts.map((m) => `<span>${escapeHtml(m)}</span>`).join('<span>•</span>');
      $('randomMeta').hidden = metaParts.length === 0;
    }

    if ($('randomNotes')) {
      $('randomNotes').textContent = game.notes || '';
      $('randomNotes').hidden = !game.notes;
    }

    if ($('randomTags')) {
      const tags = (game.tags || []).slice(0, 6);
      $('randomTags').innerHTML = tags
        .map((t) => `<span class="tag-chip${getTagToneClass(t)}">${escapeHtml(t)}</span>`)
        .join('');
      $('randomTags').hidden = tags.length === 0;
    }

    const firstDlLink = normalizeDownloadGroups(game.downloadGroups)
      .flatMap((g) => g.links || [])
      .find((l) => l && l.url)?.url;
    const primaryUrl = sanitizeUrl(game.url, false) || firstDlLink || '';
    const exePath = isAdminMode() ? normalizeExePath(game.exePath) : '';

    const linkBtn = $('playRandomGameLink');
    const exeBtn = $('playRandomGameExeBtn');
    if (exeBtn) exeBtn.hidden = !exePath;
    if (linkBtn) {
      if (!exePath && primaryUrl) {
        linkBtn.href = primaryUrl;
        linkBtn.hidden = false;
      } else {
        linkBtn.hidden = true;
      }
    }
  }

  function updateRandomScopeUi() {
    const { filtered, all } = getRandomGamePools();
    if ($('randomFilteredCount')) $('randomFilteredCount').textContent = String(filtered.length);
    if ($('randomAllCount')) $('randomAllCount').textContent = String(all.length);
    if (randomPickerState.scope === 'filtered' && filtered.length === 0 && all.length > 0) {
      randomPickerState.scope = 'all';
    }
    document.querySelectorAll('.random-scope-btn[data-random-scope]').forEach((btn) => {
      const sc = btn.dataset.randomScope;
      btn.classList.toggle('active', sc === randomPickerState.scope);
      if (sc === 'filtered') btn.disabled = filtered.length === 0;
    });
    if ($('randomGameSubtitle')) {
      const poolLen = randomPickerState.scope === 'filtered' ? filtered.length : all.length;
      $('randomGameSubtitle').textContent =
        randomPickerState.scope === 'filtered'
          ? `Đang chọn ngẫu nhiên trong ${poolLen} game theo bộ lọc`
          : `Đang chọn ngẫu nhiên trong toàn bộ ${poolLen} game`;
    }
  }

  function rollRandomGame(animate = true) {
    if (randomPickerState.rollRafId) {
      cancelAnimationFrame(randomPickerState.rollRafId);
      randomPickerState.rollRafId = null;
    }
    randomPickerState.isSpinning = false;
    updateRandomScopeUi();

    const { filtered, all } = getRandomGamePools();
    const pool = randomPickerState.scope === 'filtered' && filtered.length > 0 ? filtered : all;
    if (!pool || pool.length === 0) {
      showToast('Chưa có game nào trong kho để random!', 'info');
      return;
    }

    const chosen = pickRandomGameFromPool(pool);
    randomPickerState.pendingChosen = chosen;
    randomPickerState.currentGameId = chosen.id;

    buildCs2CaseStrip(pool, chosen);

    const stage = $('cs2CaseStage');
    const track = $('cs2CaseTrack');
    const cardEl = $('randomResultCard');
    const banner = $('cs2RollBanner');

    const computeTargetX = () => {
      if (!stage || !track) return 0;
      const winEl = track.querySelector(`[data-cs2-idx="${randomPickerState.winnerTileIdx}"]`);
      if (!winEl) return 0;
      const tileCenter = winEl.offsetLeft + winEl.offsetWidth / 2;
      const stageCenter = stage.clientWidth / 2;
      const microJitter = (Math.random() - 0.5) * Math.min(48, winEl.offsetWidth * 0.36);
      return Math.round(stageCenter - tileCenter + microJitter);
    };

    randomPickerState.targetX = computeTargetX();

    if (!animate || pool.length === 1 || !stage || !track) {
      finishCs2Spin();
      return;
    }

    // Clear heavy GIF/video while spinning, show suspense state
    if ($('randomCoverCanvas')) unmountPingPongGif($('randomCoverCanvas'));
    clearVideoEl($('randomCoverVideo'));
    if (cardEl) {
      cardEl.classList.remove('is-cs2-revealed');
      cardEl.classList.add('is-rolling');
    }
    if ($('randomTitle')) $('randomTitle').textContent = '🎰 Đang quay hòm chọn game...';
    if ($('randomNotes')) $('randomNotes').hidden = true;
    if ($('randomTags')) $('randomTags').hidden = true;
    if ($('randomMeta')) $('randomMeta').hidden = true;
    if (banner) banner.hidden = false;

    randomPickerState.isSpinning = true;
    const durationMs = 3600;
    const startTs = performance.now();
    const startX = 0;
    const deltaX = randomPickerState.targetX - startX;
    let lastPassedTile = -1;
    const firstTile = track.querySelector('.cs2-case-item');
    const stride = firstTile ? firstTile.offsetWidth + 8 : 160;
    const stageHalf = stage.clientWidth / 2;

    const animateSpin = (now) => {
      if (!randomPickerState.isSpinning) return;
      const elapsed = now - startTs;
      const t = Math.min(1, elapsed / durationMs);
      // Authentic CS2 case deceleration curve
      const eased = 1 - Math.pow(1 - t, 4.15);
      const curX = startX + deltaX * eased;
      track.style.transform = `translate3d(${curX.toFixed(1)}px, 0, 0)`;

      const needleWorldX = stageHalf - curX - 12;
      const passedTile = Math.floor(needleWorldX / stride);
      if (passedTile !== lastPassedTile && passedTile >= 0) {
        lastPassedTile = passedTile;
        playCs2CaseSound('tick');
        const activeTile = track.querySelector(`[data-cs2-idx="${passedTile}"]`);
        const activeTitle = activeTile?.querySelector('.cs2-case-item-title')?.textContent;
        if (activeTitle && $('cs2RollStatusText')) {
          $('cs2RollStatusText').textContent = `🎰 Đang lướt qua: ${activeTitle}`;
        }
      }

      if (t < 1) {
        randomPickerState.rollRafId = requestAnimationFrame(animateSpin);
      } else {
        finishCs2Spin();
      }
    };

    randomPickerState.rollRafId = requestAnimationFrame(animateSpin);
  }

  function openRandomGameModal() {
    if (!state.games || state.games.length === 0) {
      showToast('Kho game đang trống — hãy thêm game trước nhé!', 'info');
      return;
    }
    const { filtered } = getRandomGamePools();
    randomPickerState.scope = filtered.length > 0 ? 'filtered' : 'all';
    $('randomGameModalBackdrop').hidden = false;
    requestAnimationFrame(() => rollRandomGame(true));
  }

  function closeRandomGameModal() {
    if (randomPickerState.rollRafId) {
      cancelAnimationFrame(randomPickerState.rollRafId);
      randomPickerState.rollRafId = null;
    }
    randomPickerState.isSpinning = false;
    if ($('cs2RollBanner')) $('cs2RollBanner').hidden = true;
    if ($('randomResultCard')) $('randomResultCard').classList.remove('is-rolling', 'is-cs2-revealed');
    if ($('randomCoverCanvas')) unmountPingPongGif($('randomCoverCanvas'));
    clearVideoEl($('randomCoverVideo'));
    if ($('randomCoverImg')) $('randomCoverImg').removeAttribute('src');
    if ($('randomGameModalBackdrop')) $('randomGameModalBackdrop').hidden = true;
  }

  function openLightbox(items, index = 0, mode = 'single') {
    if (!items || items.length === 0) return;
    state.lightboxItems = items.map((item) =>
      typeof item === 'string' ? { src: item, caption: 'Hình ảnh Kho Nhà Yashiro', subCaption: '', gameId: null } : item
    );
    state.lightboxIndex = Math.max(0, Math.min(index, state.lightboxItems.length - 1));
    state.lightboxMode = mode === 'all' && state.lightboxItems.length > 1 ? 'all' : 'single';
    updateLightbox();
    $('lightboxBackdrop').hidden = false;
  }

  function updateLightbox() {
    const items = state.lightboxItems;
    const isAll = state.lightboxMode === 'all' && items.length > 1;
    const imgEl = $('lightboxImg');
    const videoEl = $('lightboxVideo');
    const allGrid = $('lightboxAllGrid');
    const toggleBtn = $('lightboxModeToggleBtn');

    toggleBtn.hidden = items.length <= 1;
    toggleBtn.textContent = isAll ? '🖼 Xem từng mục' : '☷ Xem tất cả (1 lượt)';

    if (isAll) {
      imgEl.hidden = true;
      clearVideoEl(videoEl);
      allGrid.hidden = false;
      $('lightboxPrevBtn').hidden = true;
      $('lightboxNextBtn').hidden = true;
      $('lightboxDownloadBtn').hidden = true;

      allGrid.innerHTML = '';
      items.forEach((item, i) => {
        const isVid = item.mediaType === 'video' || isVideoCoverSrc(item.src);
        const card = document.createElement('div');
        card.className = 'lightbox-all-item';
        card.title = 'Nhấp để xem phóng to mục này';
        card.innerHTML = `
          ${
            isVid
              ? `<video src="${escapeHtml(item.src)}" muted loop playsinline preload="metadata"></video>`
              : `<img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.caption || 'Ảnh ' + (i + 1))}" loading="lazy" />`
          }
          <div class="lightbox-all-item-cap">
            <span>${escapeHtml(item.caption || 'Ảnh #' + (i + 1))}</span>
            <strong>#${i + 1}</strong>
          </div>
        `;
        card.addEventListener('click', () => {
          state.lightboxIndex = i;
          state.lightboxMode = 'single';
          updateLightbox();
        });
        allGrid.appendChild(card);
      });

      const firstGameId = items.find((it) => it.gameId)?.gameId;
      $('lightboxCaption').textContent = `Tất cả hình ảnh / video (${items.length} mục)`;
      $('lightboxSubCaption').textContent = 'Nhấp vào bất kỳ mục nào để phóng to riêng lẻ';
      $('lightboxCounter').textContent = `${items.length} mục`;

      const gameBtn = $('lightboxOpenGameBtn');
      if (firstGameId && state.games.some((g) => g.id === firstGameId)) {
        gameBtn.hidden = false;
        gameBtn.onclick = () => {
          closeLightbox();
          openDetailModal(firstGameId);
        };
      } else {
        gameBtn.hidden = true;
        gameBtn.onclick = null;
      }
      return;
    }

    allGrid.hidden = true;
    $('lightboxDownloadBtn').hidden = false;

    const idx = state.lightboxIndex;
    const current = items[idx];
    const isCurrentVideo = current.mediaType === 'video' || isVideoCoverSrc(current.src);
    if (isCurrentVideo && videoEl) {
      imgEl.hidden = true;
      imgEl.removeAttribute('src');
      const treatAsGif = Boolean(current.isGifLikeVideo || current.subCaption === 'Video bìa chính');
      videoEl.src = current.src;
      videoEl.hidden = false;
      if (treatAsGif) {
        bindPingPongVideo(videoEl);
      } else {
        stopPingPongVideo(videoEl);
        videoEl.loop = true;
        enforceSilentGifVideo(videoEl, false);
      }
      videoEl.play?.().catch(() => {});
      $('lightboxDownloadBtn').textContent = '⬇ Tải video';
    } else {
      clearVideoEl(videoEl);
      imgEl.hidden = false;
      imgEl.src = current.src;
      $('lightboxDownloadBtn').textContent = '⬇ Tải ảnh';
    }
    $('lightboxCaption').textContent = current.caption || 'Hình ảnh Kho Nhà Yashiro';
    $('lightboxSubCaption').textContent = current.subCaption || '';
    $('lightboxCounter').textContent = `${idx + 1} / ${items.length}`;
    $('lightboxPrevBtn').hidden = items.length <= 1;
    $('lightboxNextBtn').hidden = items.length <= 1;
    const gameBtn = $('lightboxOpenGameBtn');
    if (current.gameId && state.games.some((g) => g.id === current.gameId)) {
      gameBtn.hidden = false;
      gameBtn.onclick = () => {
        closeLightbox();
        openDetailModal(current.gameId);
      };
    } else {
      gameBtn.hidden = true;
      gameBtn.onclick = null;
    }
  }

  function closeLightbox() {
    $('lightboxBackdrop').hidden = true;
    const imgEl = $('lightboxImg');
    if (imgEl) imgEl.removeAttribute('src');
    clearVideoEl($('lightboxVideo'));
    if ($('lightboxAllGrid')) $('lightboxAllGrid').innerHTML = '';
  }

  function downloadImage(src, filename = 'kho-nha-yashiro-image') {
    const cleanName = String(filename || 'kho-nha-yashiro-image')
      .replace(/[^a-zA-Z0-9_\-\u00C0-\u1EF9 ]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 50) || 'kho-nha-yashiro-image';

    if (src.startsWith('data:image/') || src.startsWith('data:video/')) {
      const extMatch = src.match(/^data:(?:image|video)\/([a-zA-Z0-9+-]+);/);
      let ext = extMatch ? extMatch[1].replace('+xml', '') : 'png';
      if (ext === 'jpeg') ext = 'jpg';
      if (ext === 'quicktime') ext = 'mov';
      if (ext === 'x-m4v') ext = 'm4v';
      const a = document.createElement('a');
      a.href = src;
      a.download = `${cleanName}.${ext}`;
      a.click();
      return;
    }

    const a = document.createElement('a');
    a.href = src;
    a.download = cleanName;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  }

  // ---------- Unified Image Gallery Section ----------
  function getUnifiedGalleryItems() {
    const gameMap = new Map(state.games.map((g) => [g.id, g]));
    const items = [];

    // 1. Standalone gallery images
    state.galleryImages.forEach((p) => {
      const safeSrc = sanitizeUrl(p.src, true);
      if (!safeSrc) return;
      const linkedGame = p.gameId ? gameMap.get(p.gameId) : null;
      items.push({
        uid: `standalone:${p.id}`,
        kind: 'standalone',
        photoId: p.id,
        src: safeSrc,
        title: p.title || 'Ảnh thư viện',
        gameId: linkedGame ? linkedGame.id : '',
        gameTitle: linkedGame ? linkedGame.title : '',
        tags: Array.isArray(p.tags) ? p.tags : [],
        isFavorite: Boolean(p.isFavorite),
        createdAt: p.createdAt || 0,
      });
    });

    // 2. Game covers & screenshots
    state.games.forEach((g) => {
      const safeCover = sanitizeCoverMediaUrl(g.coverImage);
      if (safeCover) {
        const isVid = isVideoCoverSrc(safeCover);
        items.push({
          uid: `cover:${g.id}`,
          kind: 'game-cover',
          mediaType: isVid ? 'video' : 'image',
          gameId: g.id,
          src: safeCover,
          title: `${g.title} — ${isVid ? 'Video bìa' : 'Ảnh bìa'}`,
          gameTitle: g.title,
          tags: Array.isArray(g.tags) ? g.tags : [],
          isFavorite: Boolean(g.isFavorite),
          createdAt: g.createdAt || 0,
        });
      }
      (g.gallery || []).forEach((img, idx) => {
        const safeImg = sanitizeUrl(img, true);
        if (!safeImg) return;
        items.push({
          uid: `shot:${g.id}:${idx}`,
          kind: 'game-screenshot',
          gameId: g.id,
          screenshotIndex: idx,
          src: safeImg,
          title: `${g.title} — Screenshot #${idx + 1}`,
          gameTitle: g.title,
          tags: Array.isArray(g.tags) ? g.tags : [],
          isFavorite: false,
          createdAt: g.updatedAt || g.createdAt || 0,
        });
      });
    });

    return items;
  }

  function updateGalleryFilterDropdowns(allItems) {
    const gameSel = $('galleryGameFilter');
    const prevGame = state.galleryFilters.gameId;
    gameSel.innerHTML = '<option value="all">Tất cả nguồn / Game</option><option value="none">Ảnh độc lập (chưa gắn game)</option>';
    state.games
      .slice()
      .sort((a, b) => (a.title || '').localeCompare(b.title || '', 'vi'))
      .forEach((g) => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.title;
        gameSel.appendChild(opt);
      });
    gameSel.value = prevGame === 'none' || state.games.some((g) => g.id === prevGame) ? prevGame : 'all';
    state.galleryFilters.gameId = gameSel.value;

    const tagSel = $('galleryTagFilter');
    const prevTag = state.galleryFilters.tag;
    const tagCounts = new Map();
    allItems.forEach((item) => {
      (item.tags || []).forEach((t) => tagCounts.set(t, (tagCounts.get(t) || 0) + 1));
    });
    tagSel.innerHTML = '<option value="all">Mọi tag ảnh</option>';
    Array.from(tagCounts.keys())
      .sort((a, b) => a.localeCompare(b, 'vi'))
      .forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t;
        const info = getTagMeaning(t);
        opt.textContent = `${t}${info?.vi ? ` — ${info.vi}` : ''} (${tagCounts.get(t)})`;
        tagSel.appendChild(opt);
      });
    tagSel.value = prevTag !== 'all' && tagCounts.has(prevTag) ? prevTag : 'all';
    state.galleryFilters.tag = tagSel.value;
  }

  function getFilteredGalleryItems(allItems) {
    const { source, gameId, tag, sort } = state.galleryFilters;
    const q = state.filters.search.trim().toLowerCase();

    const filtered = allItems.filter((item) => {
      if (source === 'standalone' && item.kind !== 'standalone') return false;
      if (source === 'game' && item.kind === 'standalone') return false;
      if (source === 'favorite' && !item.isFavorite) return false;
      if (gameId === 'none' && item.gameId) return false;
      if (gameId !== 'all' && gameId !== 'none' && item.gameId !== gameId) return false;
      if (tag !== 'all' && !(item.tags || []).includes(tag)) return false;

      if (q) {
        const hay = [item.title, item.gameTitle, ...(item.tags || [])].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sort === 'oldest') return (a.createdAt || 0) - (b.createdAt || 0);
      if (sort === 'title') return (a.title || '').localeCompare(b.title || '', 'vi');
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

    return filtered;
  }

  async function renderGallerySection() {
    if (!galleryImagesLoaded) {
      await ensureGalleryImagesLoaded();
    }
    const allItems = getUnifiedGalleryItems();
    updateNavCounts();
    updateGalleryFilterDropdowns(allItems);

    const items = getFilteredGalleryItems(allItems);
    const grid = $('galleryGrid');
    const empty = $('galleryEmptyState');

    grid.className = `photo-gallery-grid size-${state.galleryFilters.size}`;
    document.querySelectorAll('#gallerySizeToggle .view-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.size === state.galleryFilters.size);
    });

    if (items.length === 0) {
      grid.innerHTML = '';
      empty.hidden = false;
      $('galleryEmptyTitle').textContent =
        allItems.length === 0 ? 'Chưa có hình ảnh nào' : 'Không tìm thấy ảnh phù hợp';
      $('galleryEmptyDesc').textContent =
        allItems.length === 0
          ? 'Tải lên ảnh chụp màn hình, wallpaper, fanart hoặc thêm game có ảnh bìa để hiển thị tại đây.'
          : 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.';
      return;
    }

    empty.hidden = true;
    const lightboxQueue = items.map((it) => ({
      src: it.src,
      mediaType: it.mediaType || (isVideoCoverSrc(it.src) ? 'video' : 'image'),
      caption: it.title,
      subCaption: it.gameTitle
        ? `Thuộc game: ${it.gameTitle}`
        : it.kind === 'standalone'
        ? 'Ảnh tải riêng'
        : '',
      gameId: it.gameId || null,
    }));

    const fragment = document.createDocumentFragment();
    items.forEach((item, idx) => {
      const card = document.createElement('article');
      card.className = 'photo-card';
      card.dataset.uid = item.uid;

      const isVideoItem = item.mediaType === 'video' || isVideoCoverSrc(item.src);
      const sourceLabel =
        item.kind === 'game-cover'
          ? isVideoItem
            ? 'Video bìa'
            : 'Ảnh bìa'
          : item.kind === 'game-screenshot'
          ? 'Screenshot'
          : 'Thư viện';

      const favButtonHtml =
        item.kind === 'standalone'
          ? `<button type="button" class="fav-float-btn ${item.isFavorite ? 'active' : ''}" data-photo-action="fav" title="Yêu thích">${
              item.isFavorite ? '♥' : '♡'
            }</button>`
          : '';

      const actionButtonsHtml =
        item.kind === 'standalone'
          ? `
            <button type="button" class="btn btn-secondary btn-sm" data-photo-action="edit">Sửa</button>
            <button type="button" class="btn btn-secondary btn-sm" data-photo-action="download">⬇ Tải</button>
            <button type="button" class="btn btn-danger btn-sm" data-photo-action="delete">Xóa</button>
          `
          : item.kind === 'game-screenshot'
          ? `
            <button type="button" class="btn btn-secondary btn-sm" data-photo-action="open-game">Xem Game</button>
            <button type="button" class="btn btn-secondary btn-sm" data-photo-action="download">⬇ Tải</button>
            <button type="button" class="btn btn-danger btn-sm" data-photo-action="delete">Xóa</button>
          `
          : `
            <button type="button" class="btn btn-secondary btn-sm" data-photo-action="open-game">Xem Game</button>
            <button type="button" class="btn btn-secondary btn-sm" data-photo-action="download">⬇ Tải</button>
          `;

      const tagsHtml = (item.tags || [])
        .slice(0, 3)
        .map((t) => `<span class="tag-chip${getTagToneClass(t)}">${escapeHtml(t)}</span>`)
        .join('');

      card.innerHTML = `
        <div class="photo-thumb-wrap" data-photo-action="zoom" title="Nhấp để phóng to">
          ${
            isVideoItem
              ? `<video src="${escapeHtml(item.src)}" muted loop playsinline preload="metadata"></video>`
              : `<img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />`
          }
          <div class="photo-top-overlay">
            <span class="badge">${escapeHtml(sourceLabel)}</span>
            ${favButtonHtml}
          </div>
        </div>
        <div class="photo-card-footer">
          <p class="photo-caption" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</p>
          <div class="photo-source-row">
            ${
              item.gameTitle
                ? `<button type="button" class="photo-game-link" data-photo-action="open-game">🎮 ${escapeHtml(item.gameTitle)}</button>`
                : `<span>Ảnh độc lập</span>`
            }
          </div>
          ${tagsHtml ? `<div class="card-tags">${tagsHtml}</div>` : ''}
          <div class="photo-actions-row">${actionButtonsHtml}</div>
        </div>
      `;

      card._lightboxIndex = idx;
      card._item = item;
      fragment.appendChild(card);
    });

    grid._lightboxQueue = lightboxQueue;
    grid.innerHTML = '';
    grid.appendChild(fragment);
  }

  async function saveGalleryEntriesAndNotify(entries) {
    let added = 0;
    for (const entry of entries) {
      if (!entry?.src) continue;
      const photo = {
        id: generateId(),
        title: (entry.name || '').trim() || 'Ảnh mới',
        src: entry.src,
        gameId: state.galleryFilters.gameId !== 'all' && state.galleryFilters.gameId !== 'none'
          ? state.galleryFilters.gameId
          : '',
        tags: [],
        isFavorite: false,
        createdAt: Date.now() + added,
        updatedAt: Date.now() + added,
      };
      await storage.putGallery(photo);
      state.galleryImages.unshift(photo);
      added++;
    }
    if (added > 0) {
      renderGallerySection();
      showToast(`Đã lưu ${added} ảnh vào Thư viện ảnh!`, 'success');
    }
    return added;
  }

  async function batchUploadGalleryFiles(files) {
    const validFiles = Array.from(files || []).filter((f) => isDroppedImageFile(f));
    if (validFiles.length === 0) {
      showToast('Không tìm thấy tệp hình ảnh hợp lệ.', 'error');
      return;
    }
    const entries = [];
    for (const file of validFiles) {
      try {
        const src = await fileToGameMediaSrc(file);
        entries.push({
          src,
          name: file.name ? file.name.replace(/\.[^.]+$/, '') : 'Ảnh mới',
        });
      } catch {
        // skip broken image
      }
    }
    await saveGalleryEntriesAndNotify(entries);
  }

  function openPhotoModal(photo = null) {
    $('photoForm').reset();
    const sel = $('photoGameSelect');
    sel.innerHTML = '<option value="">— Ảnh độc lập —</option>';
    state.games
      .slice()
      .sort((a, b) => (a.title || '').localeCompare(b.title || '', 'vi'))
      .forEach((g) => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.title;
        sel.appendChild(opt);
      });

    if (photo) {
      $('photoModalTitle').textContent = 'Chỉnh sửa thông tin ảnh';
      $('savePhotoBtn').textContent = 'Cập nhật';
      $('photoIdInput').value = photo.id;
      $('photoTitleInput').value = photo.title || '';
      $('photoGameSelect').value = photo.gameId || '';
      $('photoTagsInput').value = (photo.tags || []).join(', ');
      $('photoFavoriteInput').checked = Boolean(photo.isFavorite);
      $('photoUrlInput').value = /^https?:/i.test(photo.src || '') ? photo.src : '';
      state.photoModalSrc = photo.src || '';
    } else {
      $('photoModalTitle').textContent = 'Thêm ảnh vào thư viện';
      $('savePhotoBtn').textContent = 'Lưu ảnh';
      $('photoIdInput').value = '';
      state.photoModalSrc = '';
    }

    updatePhotoModalPreview();
    $('photoModalBackdrop').hidden = false;
  }

  function closePhotoModal() {
    $('photoModalBackdrop').hidden = true;
  }

  function updatePhotoModalPreview() {
    const img = $('photoModalPreviewImg');
    const ph = $('photoModalPlaceholder');
    const safe = sanitizeUrl(state.photoModalSrc, true);
    if (safe) {
      img.src = safe;
      img.hidden = false;
      ph.hidden = true;
    } else {
      img.removeAttribute('src');
      img.hidden = true;
      ph.hidden = false;
    }
  }

  async function handleSavePhotoModal(e) {
    e.preventDefault();
    const urlInputVal = $('photoUrlInput').value.trim();
    if (urlInputVal) {
      const validUrl = sanitizeUrl(urlInputVal, true);
      if (!validUrl) {
        showToast('URL hình ảnh không hợp lệ.', 'error');
        return;
      }
      state.photoModalSrc = validUrl;
    }

    const safeSrc = sanitizeUrl(state.photoModalSrc, true);
    if (!safeSrc) {
      showToast('Vui lòng nhập URL ảnh hoặc chọn tệp ảnh.', 'error');
      return;
    }

    const existingId = $('photoIdInput').value;
    const existing = existingId ? state.galleryImages.find((p) => p.id === existingId) : null;
    const now = Date.now();
    const tags = $('photoTagsInput')
      .value.split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .filter((t, i, arr) => arr.indexOf(t) === i);

    const photoObj = {
      id: existing ? existing.id : generateId(),
      title: $('photoTitleInput').value.trim() || 'Ảnh thư viện',
      src: safeSrc,
      gameId: $('photoGameSelect').value || '',
      tags,
      isFavorite: $('photoFavoriteInput').checked,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    };

    await storage.putGallery(photoObj);
    if (existing) {
      const idx = state.galleryImages.findIndex((p) => p.id === existing.id);
      state.galleryImages[idx] = photoObj;
      showToast('Đã cập nhật thông tin ảnh!', 'success');
    } else {
      state.galleryImages.unshift(photoObj);
      showToast('Đã thêm ảnh vào Thư viện ảnh!', 'success');
    }

    closePhotoModal();
    renderGallerySection();
  }

  // ---------- Actions ----------
  async function toggleFavorite(id) {
    if (!isAdminMode()) return;
    const game = state.games.find((g) => g.id === id);
    if (!game) return;
    game.isFavorite = !game.isFavorite;
    game.updatedAt = Date.now();
    await storage.put(game);
    markGamesDataDirty();
    renderGames();
    if (state.activeDetailId === id && isModalOpen('detailModalBackdrop')) {
      openDetailModal(id);
    }
  }

  async function markGameOpened(id) {
    if (!isAdminMode()) return;
    const game = state.games.find((g) => g.id === id);
    if (!game) return;
    game.lastOpenedAt = Date.now();
    markGamesDataDirty();
    await storage.put(game);
  }

  async function deleteGame(id) {
    if (!isAdminMode()) return;
    const game = state.games.find((g) => g.id === id);
    if (!game) return;
    if (!confirm(`Bạn có chắc muốn xóa "${game.title}" khỏi kho?`)) return;
    await storage.remove(id);
    state.games = state.games.filter((g) => g.id !== id);
    markGamesDataDirty();
    if (state.activeDetailId === id) closeDetailModal();
    renderGames();
    if (state.activeSection === 'gallery') renderGallerySection();
    showToast(`Đã xóa "${game.title}"`, 'info');
  }

  async function loadSampleData() {
    if (!isAdminMode()) return;
    const samples = createSampleGames();
    for (const s of samples) {
      await storage.put(s);
    }
    state.games = await storage.getAll();
    for (const g of state.games) {
      if (applyLinkDerivedTagsToRecord(g)) {
        storage.put(g).catch(() => {});
      }
    }
    markGamesDataDirty();
    renderGames();
    if (state.activeSection === 'gallery') renderGallerySection();
    showToast(`Đã thêm ${samples.length} game mẫu vào thư viện!`, 'success');
  }

  async function exportJson() {
    await ensureGalleryImagesLoaded();
    const payload = {
      app: 'Kho Nhà Yashiro',
      version: 2,
      exportedAt: new Date().toISOString(),
      games: state.games,
      galleryImages: state.galleryImages,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kho-nha-yashiro-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất file sao lưu JSON!', 'success');
  }

  async function importJsonFile(file) {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const list = Array.isArray(data) ? data : data.games;
      const galleryList = Array.isArray(data?.galleryImages) ? data.galleryImages : [];
      const ownedList = Array.isArray(data?.ownedGames) ? data.ownedGames : [];
      if (!Array.isArray(list)) {
        showToast('File JSON không đúng định dạng Kho Nhà Yashiro.', 'error');
        return;
      }
      let addedGames = 0;
      for (const raw of list) {
        if (!raw || !raw.title) continue;
        const game = {
          id: raw.id || generateId(),
          title: String(raw.title).slice(0, 120),
          titleFont: raw.titleFont && TITLE_FONTS[raw.titleFont] ? raw.titleFont : 'default',
          url: raw.url ? sanitizeUrl(raw.url, false) : '',
          exePath: raw.exePath ? normalizeExePath(raw.exePath) : '',
          platform: raw.platform || 'PC',
          status: STATUS_LABELS[raw.status] ? raw.status : 'wishlist',
          language: ['vi', 'en', 'both'].includes(raw.language) ? raw.language : '',
          isAdult18: Boolean(raw.isAdult18),
          playtime: raw.playtime ? String(raw.playtime).slice(0, 50) : '',
          version: raw.version ? String(raw.version).slice(0, 60) : '',
          author: raw.author ? String(raw.author).slice(0, 80) : '',
          updateDate: raw.updateDate ? String(raw.updateDate).slice(0, 40) : '',
          fileSize: raw.fileSize ? String(raw.fileSize).slice(0, 40) : '',
          extractPassword: raw.extractPassword ? String(raw.extractPassword).slice(0, 80) : '',
          hasAgvnLink: Boolean(raw.hasAgvnLink),
          downloadGroups: normalizeDownloadGroups(raw.downloadGroups),
          rating: Number(raw.rating) || 0,
          tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
          notes: raw.notes ? String(raw.notes) : '',
          coverImage: sanitizeCoverMediaUrl(raw.coverImage),
          coverTransform: normalizeCoverTransform(raw.coverTransform),
          gallery: Array.isArray(raw.gallery)
            ? raw.gallery.map((g) => sanitizeUrl(g, true)).filter(Boolean)
            : [],
          gameplayVideos: Array.isArray(raw.gameplayVideos)
            ? raw.gameplayVideos
                .map((v) => ({
                  id: v.id || generateId(),
                  title: String(v.title || 'Gameplay Video').slice(0, 120),
                  url: sanitizeVideoUrl(v.url),
                }))
                .filter((v) => v.url)
            : [],
          extraLinks: Array.isArray(raw.extraLinks)
            ? raw.extraLinks
                .map((l) => ({ label: String(l.label || ''), url: sanitizeUrl(l.url, false) }))
                .filter((l) => l.url)
            : [],
          isFavorite: Boolean(raw.isFavorite),
          createdAt: raw.createdAt || Date.now(),
          updatedAt: raw.updatedAt || Date.now(),
          lastOpenedAt: raw.lastOpenedAt || null,
        };
        applyLinkDerivedTagsToRecord(game);
        await storage.put(game);
        addedGames++;
      }

      for (const rawOwned of ownedList) {
        if (!rawOwned || !rawOwned.title || !rawOwned.exePath) continue;
        const ownedObj = {
          id: rawOwned.id || generateId(),
          title: String(rawOwned.title).slice(0, 120),
          titleFont: 'default',
          url: '',
          exePath: normalizeExePath(rawOwned.exePath),
          platform: 'PC',
          status: 'completed',
          language: '',
          isAdult18: false,
          playtime: '',
          version: '',
          author: '',
          updateDate: '',
          fileSize: '',
          downloadGroups: [],
          rating: 0,
          tags: [],
          notes: rawOwned.notes ? String(rawOwned.notes).slice(0, 180) : '',
          coverImage: sanitizeCoverMediaUrl(rawOwned.coverImage),
          gallery: [],
          gameplayVideos: [],
          extraLinks: [],
          isFavorite: false,
          createdAt: rawOwned.createdAt || Date.now(),
          updatedAt: rawOwned.updatedAt || Date.now(),
          lastOpenedAt: rawOwned.lastPlayedAt || null,
        };
        if (!ownedObj.exePath) continue;
        await storage.put(ownedObj);
        addedGames++;
      }

      let addedPhotos = 0;
      for (const rawPhoto of galleryList) {
        const src = sanitizeUrl(rawPhoto?.src, true);
        if (!src) continue;
        const photo = {
          id: rawPhoto.id || generateId(),
          title: String(rawPhoto.title || 'Ảnh thư viện').slice(0, 140),
          src,
          gameId: rawPhoto.gameId ? String(rawPhoto.gameId) : '',
          tags: Array.isArray(rawPhoto.tags) ? rawPhoto.tags.map(String) : [],
          isFavorite: Boolean(rawPhoto.isFavorite),
          createdAt: rawPhoto.createdAt || Date.now(),
          updatedAt: rawPhoto.updatedAt || Date.now(),
        };
        await storage.putGallery(photo);
        addedPhotos++;
      }

      state.games = await storage.getAll();
      for (const g of state.games) {
        if (applyLinkDerivedTagsToRecord(g)) {
          storage.put(g).catch(() => {});
        }
      }
      state.galleryImages = await storage.getAllGallery();
      markGamesDataDirty();
      renderGames();
      if (state.activeSection === 'gallery') renderGallerySection();
      showToast(`Đã nhập ${addedGames} game và ${addedPhotos} ảnh!`, 'success');
    } catch {
      showToast('Không thể đọc file JSON. Vui lòng kiểm tra lại.', 'error');
    }
  }

  // ---------- Game Hover Preview Popover ----------
  let hoverShowTimer = null;
  let hoverHideTimer = null;
  let activeHoverGameId = null;
  let activeHoverCardEl = null;

  function getGameAssociatedImages(game) {
    if (!game) return [];
    const imgs = [];
    const safeCover = sanitizeCoverMediaUrl(game.coverImage);
    if (safeCover) {
      const isVid = isVideoCoverSrc(safeCover);
      imgs.push({
        src: safeCover,
        caption: game.title,
        subCaption: isVid ? 'Video bìa chính' : 'Ảnh bìa chính',
        gameId: game.id,
        mediaType: isVid ? 'video' : 'image',
      });
    }
    (game.gallery || []).forEach((gSrc, idx) => {
      const safe = sanitizeUrl(gSrc, true);
      if (safe) {
        imgs.push({
          src: safe,
          caption: `${game.title} — Screenshot #${idx + 1}`,
          subCaption: 'Ảnh chụp màn hình',
          gameId: game.id,
        });
      }
    });
    state.galleryImages
      .filter((p) => p.gameId === game.id)
      .forEach((p) => {
        const safe = sanitizeUrl(p.src, true);
        if (safe) {
          imgs.push({
            src: safe,
            caption: p.title || game.title,
            subCaption: 'Từ Thư viện ảnh',
            gameId: game.id,
          });
        }
      });
    return imgs;
  }

  let hoverVideoTimer = null;
  let pendingHoverVideoContainer = null;
  let activeHoverVideoContainer = null;

  function getFirstPlayableVideoSource(videos) {
    if (!Array.isArray(videos)) return null;
    for (const v of videos) {
      const info = parseVideoSource(v?.url || '');
      if (
        info &&
        (info.kind === 'file' || info.kind === 'direct' || info.kind === 'youtube' || info.kind === 'vimeo')
      ) {
        return { item: v, info };
      }
    }
    return null;
  }

  function stopHoverCoverVideo() {
    clearTimeout(hoverVideoTimer);
    hoverVideoTimer = null;
    pendingHoverVideoContainer = null;
    if (activeHoverVideoContainer) {
      const existing = activeHoverVideoContainer.querySelector('.card-hover-video-layer');
      if (existing) {
        const videoEl = existing.querySelector('video');
        if (videoEl) {
          try {
            videoEl.pause();
            videoEl.removeAttribute('src');
            videoEl.load();
          } catch {}
        }
        existing.remove();
      }
      activeHoverVideoContainer = null;
    }
  }

  function playHoverCoverVideo(containerEl, videos) {
    if (!containerEl) return;
    const playable = getFirstPlayableVideoSource(videos);
    if (!playable) return;
    if (activeHoverVideoContainer === containerEl && containerEl.querySelector('.card-hover-video-layer')) {
      return;
    }
    stopHoverCoverVideo();

    const { info } = playable;
    const layer = document.createElement('div');
    layer.className = 'card-hover-video-layer';

    if (info.kind === 'file' || info.kind === 'direct') {
      const video = document.createElement('video');
      video.src = info.src;
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.setAttribute('aria-hidden', 'true');
      video.addEventListener('error', () => {
        if (activeHoverVideoContainer === containerEl) stopHoverCoverVideo();
      });
      layer.appendChild(video);
      video.play?.().catch(() => {});
    } else if (info.kind === 'youtube') {
      const iframe = document.createElement('iframe');
      const params = `autoplay=1&mute=1&playsinline=1&controls=0&loop=1&playlist=${encodeURIComponent(info.videoId)}&rel=0&modestbranding=1`;
      iframe.src = `${info.embedUrl}?${params}`;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.tabIndex = -1;
      iframe.setAttribute('aria-hidden', 'true');
      layer.appendChild(iframe);
    } else if (info.kind === 'vimeo') {
      const iframe = document.createElement('iframe');
      iframe.src = `${info.embedUrl}?autoplay=1&muted=1&background=1&loop=1`;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.tabIndex = -1;
      iframe.setAttribute('aria-hidden', 'true');
      layer.appendChild(iframe);
    } else {
      return;
    }

    const badge = document.createElement('span');
    badge.className = 'card-hover-video-badge';
    badge.textContent = '▶ Đang phát gameplay';
    layer.appendChild(badge);

    containerEl.appendChild(layer);
    activeHoverVideoContainer = containerEl;
  }

  function scheduleHoverCoverVideo(containerEl, getVideosFn, delayMs = 220) {
    if (!containerEl) return;
    if (activeHoverVideoContainer === containerEl || pendingHoverVideoContainer === containerEl) {
      return;
    }
    const playable = getFirstPlayableVideoSource(getVideosFn());
    if (!playable) return;
    stopHoverCoverVideo();
    pendingHoverVideoContainer = containerEl;
    hoverVideoTimer = setTimeout(() => {
      hoverVideoTimer = null;
      pendingHoverVideoContainer = null;
      if (!containerEl.isConnected) return;
      playHoverCoverVideo(containerEl, getVideosFn());
    }, delayMs);
  }

  function hideGameHoverPopover() {
    clearTimeout(hoverShowTimer);
    clearTimeout(hoverHideTimer);
    hoverShowTimer = null;
    hoverHideTimer = null;
    activeHoverGameId = null;
    activeHoverCardEl = null;
    const pop = $('gameHoverPopover');
    if (pop) pop.hidden = true;
    const grid = $('hoverPopoverImagesGrid');
    if (grid) grid.innerHTML = '';
  }

  function scheduleHideGameHoverPopover() {
    clearTimeout(hoverShowTimer);
    clearTimeout(hoverHideTimer);
    hoverHideTimer = setTimeout(() => {
      hideGameHoverPopover();
    }, 150);
  }

  function showGameHoverPopover(gameId, cardEl) {
    if (
      isModalOpen('gameModalBackdrop') ||
      isModalOpen('detailModalBackdrop') ||
      isModalOpen('photoModalBackdrop') ||
      isModalOpen('lightboxBackdrop')
    ) {
      return;
    }

    const game = state.games.find((g) => g.id === gameId);
    if (!game || !cardEl || !document.body.contains(cardEl)) return;

    activeHoverGameId = gameId;
    activeHoverCardEl = cardEl;

    const pop = $('gameHoverPopover');
    const statusLabel = STATUS_LABELS[game.status] || 'Lưu trữ';
    const badges = [
      `<span class="badge">${escapeHtml(game.platform || 'PC')}</span>`,
      `<span class="badge badge-status-${escapeHtml(game.status || 'wishlist')}">${escapeHtml(statusLabel)}</span>`,
    ];
    if (game.isFavorite) {
      badges.push(`<span class="badge" style="background: rgba(244,63,94,0.85);">♥ Yêu thích</span>`);
    }

    $('hoverPopoverBadges').innerHTML = badges.join('');
    $('hoverPopoverTitle').textContent = game.title;
    $('hoverPopoverTitle').style.fontFamily = getTitleFontFamily(game.titleFont);

    const notesEl = $('hoverPopoverNotes');
    if (game.notes) {
      notesEl.textContent = game.notes;
      notesEl.classList.remove('is-empty');
    } else {
      notesEl.textContent = 'Chưa có tóm tắt cốt truyện.';
      notesEl.classList.add('is-empty');
    }

    const tagsEl = $('hoverPopoverTags');
    if ((game.tags || []).length > 0) {
      tagsEl.hidden = false;
      tagsEl.innerHTML = game.tags
        .slice(0, 6)
        .map((t) => `<span class="tag-chip${getTagToneClass(t)}">${escapeHtml(t)}</span>`)
        .join('');
    } else {
      tagsEl.hidden = true;
      tagsEl.innerHTML = '';
    }

    const images = getGameAssociatedImages(game);
    const cols =
      images.length <= 1 ? 1 : images.length <= 4 ? 2 : images.length <= 9 ? 3 : images.length <= 16 ? 4 : 5;
    pop.className = `game-hover-popover cols-${cols}`;

    $('hoverPopoverImagesCount').textContent = `${images.length} ảnh`;
    const grid = $('hoverPopoverImagesGrid');
    grid.innerHTML = '';

    if (images.length === 0) {
      grid.innerHTML = `<div class="hover-popover-no-images">Chưa có hình ảnh đi kèm</div>`;
    } else {
      images.forEach((imgItem, idx) => {
        const isVid = imgItem.mediaType === 'video' || isVideoCoverSrc(imgItem.src);
        const thumb = document.createElement('div');
        thumb.className = 'hover-popover-thumb';
        thumb.title = imgItem.caption;
        thumb.innerHTML = isVid
          ? `<video src="${escapeHtml(imgItem.src)}" muted autoplay playsinline disablePictureInPicture preload="metadata"></video>`
          : `<img src="${escapeHtml(imgItem.src)}" alt="${escapeHtml(imgItem.caption)}" loading="eager" decoding="async" />`;
        const thumbVid = isVid ? thumb.querySelector('video') : null;
        if (thumbVid) bindPingPongVideo(thumbVid);
        thumb.addEventListener('click', (e) => {
          e.stopPropagation();
          hideGameHoverPopover();
          openLightbox(images, idx);
        });
        grid.appendChild(thumb);
      });
    }

    const viewAllBtn = $('hoverPopoverViewAllBtn');
    viewAllBtn.hidden = images.length === 0;
    viewAllBtn.onclick = () => {
      hideGameHoverPopover();
      openLightbox(images, 0, 'all');
    };

    $('hoverPopoverDetailBtn').onclick = () => {
      hideGameHoverPopover();
      openDetailModal(game.id);
    };

    // Position smartly inside viewport
    pop.style.visibility = 'hidden';
    pop.hidden = false;

    const cardRect = cardEl.getBoundingClientRect();
    const popW = pop.offsetWidth || 560;
    const popH = pop.offsetHeight || 320;
    const margin = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left;
    let top;

    if (vw - cardRect.right >= popW + margin * 2) {
      left = cardRect.right + margin;
      top = cardRect.top;
    } else if (cardRect.left >= popW + margin * 2) {
      left = cardRect.left - popW - margin;
      top = cardRect.top;
    } else {
      left = cardRect.left + (cardRect.width - popW) / 2;
      if (vh - cardRect.bottom >= popH + margin * 2) {
        top = cardRect.bottom + 8;
      } else {
        top = cardRect.top - popH - 8;
      }
    }

    left = Math.max(margin, Math.min(left, vw - popW - margin));
    top = Math.max(margin, Math.min(top, vh - popH - margin));

    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
    pop.style.visibility = '';
  }

  // ---------- Event Bindings ----------
  function bindEvents() {
    // Theme toggle
    $('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      savePrefs();
    });

    // Section Navigation Tabs (Kho Game, Game Việt Hóa, Game Yêu Thích)
    $('navGamesTab')?.addEventListener('click', () => switchSection('games'));
    $('navFavoritesTab')?.addEventListener('click', () => switchSection('favorites'));

    function closeAllTopDropdowns(exceptId = '') {
      if (exceptId !== 'navViMenu') {
        closeNavDropdownMenus();
      }
      if (exceptId !== 'carouselGroupMenu' && $('carouselGroupMenu') && !$('carouselGroupMenu').hidden) {
        $('carouselGroupMenu').hidden = true;
        $('carouselGroupBtn')?.setAttribute('aria-expanded', 'false');
      }
      if (exceptId !== 'backupDropdown' && $('backupDropdown') && !$('backupDropdown').hidden) {
        $('backupDropdown').hidden = true;
        $('backupMenuBtn')?.setAttribute('aria-expanded', 'false');
      }
    }

    const navViTab = $('navViTab');
    const navViMenu = $('navViMenu');

    navViTab?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = navViMenu?.hidden;
      closeAllTopDropdowns(willOpen ? 'navViMenu' : '');
      if (navViMenu && willOpen) {
        navViMenu.hidden = false;
        navViTab.setAttribute('aria-expanded', 'true');
      } else {
        closeNavDropdownMenus();
      }
    });

    navViMenu?.addEventListener('click', (e) => {
      const item = e.target.closest('[data-lang-filter]');
      if (!item) return;
      switchSection('lang', item.dataset.langFilter);
    });

    document.addEventListener('click', (e) => {
      if (
        navViMenu &&
        !navViMenu.hidden &&
        !navViMenu.contains(e.target) &&
        !navViTab?.contains(e.target)
      ) {
        navViMenu.hidden = true;
        navViTab?.setAttribute('aria-expanded', 'false');
      }
    });

    // Search (lightweight debounce so fast typing never stutters on large libraries)
    let searchInputDebounceTimer = null;
    $('searchInput').addEventListener('input', (e) => {
      const val = e.target.value;
      clearTimeout(searchInputDebounceTimer);
      if (!val.trim()) {
        state.filters.search = '';
        state.pagination.page = 1;
        renderGames();
        return;
      }
      searchInputDebounceTimer = setTimeout(() => {
        state.filters.search = val;
        state.pagination.page = 1;
        renderGames();
      }, 65);
    });

    // Status tabs
    $('statusFilterTabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.pill-tab');
      if (!tab) return;
      state.filters.status = tab.dataset.status;
      state.pagination.page = 1;
      document.querySelectorAll('#statusFilterTabs .pill-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      syncPrimaryNavTabs();
      renderGames();
    });

    // Dropdown filters & sort
    $('sourceFilter')?.addEventListener('change', (e) => {
      state.filters.source = e.target.value;
      state.pagination.page = 1;
      renderGames();
    });
    $('platformFilter').addEventListener('change', (e) => {
      state.filters.platform = e.target.value;
      state.pagination.page = 1;
      renderGames();
    });
    $('tagFilter')?.addEventListener('change', (e) => {
      state.filters.tag = e.target.value;
      state.pagination.page = 1;
      renderGames();
    });
    $('sortSelect').addEventListener('change', (e) => {
      state.filters.sort = e.target.value;
      state.pagination.page = 1;
      renderGames();
    });

    $('resetFiltersBtn').addEventListener('click', () => {
      state.filters = { search: '', status: 'all', source: 'all', platform: 'all', tag: 'all', langFilter: 'all', sort: state.filters.sort };
      state.pagination.page = 1;
      $('searchInput').value = '';
      if ($('sourceFilter')) $('sourceFilter').value = 'all';
      $('platformFilter').value = 'all';
      if ($('tagFilter')) $('tagFilter').value = 'all';
      document.querySelectorAll('#statusFilterTabs .pill-tab').forEach((t) => {
        t.classList.toggle('active', t.dataset.status === 'all');
      });
      syncPrimaryNavTabs();
      renderGames();
    });

    // View toggle (Grid, Portrait, List, Carousel, Compact)
    $('viewToggle')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.view-btn[data-view]');
      if (!btn || btn.dataset.view === state.view) return;
      state.view = btn.dataset.view;
      state.pagination.page = 1;
      savePrefs();
      renderGames({ pageOnly: true });
    });

    // Pagination controls (top & bottom, 12 items/page by default)
    [$('gamesPaginationTop'), $('gamesPagination')].filter(Boolean).forEach((nav) => {
      nav.addEventListener('click', (e) => {
        const btn = e.target.closest('.page-btn[data-page]');
        if (!btn || btn.disabled) return;
        const nextPage = Number(btn.dataset.page);
        if (!Number.isFinite(nextPage) || nextPage < 1 || nextPage === state.pagination.page) return;
        state.pagination.page = nextPage;
        renderGames({ pageOnly: true });
        if (nav.id === 'gamesPagination') {
          const target = $('gamesPaginationTop') || $('gamesContainer');
          if (target) {
            const top = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - 82));
            window.scrollTo({ top, behavior: 'auto' });
          }
        }
      });

      nav.addEventListener('change', (e) => {
        const select = e.target.closest('.pagination-size-select');
        if (!select) return;
        const nextSize = Number(select.value);
        state.pagination.pageSize = Number.isFinite(nextSize) ? nextSize : 12;
        state.pagination.page = 1;
        savePrefs();
        renderGames({ pageOnly: true });
      });
    });

    // Clickable side margins (Prev / Next page)
    function goSidePage(delta) {
      const navViOpen = $('navViMenu') && !$('navViMenu').hidden;
      const cgOpen = $('carouselGroupMenu') && !$('carouselGroupMenu').hidden;
      const backupOpen = $('backupDropdown') && !$('backupDropdown').hidden;
      if (navViOpen || cgOpen || backupOpen) {
        closeNavDropdownMenus();
        if ($('carouselGroupMenu')) $('carouselGroupMenu').hidden = true;
        if ($('backupDropdown')) $('backupDropdown').hidden = true;
        return;
      }
      const nextPage = clampNumber(state.pagination.page + delta, 1, lastRenderedTotalPages, state.pagination.page);
      if (nextPage === state.pagination.page) return;
      state.pagination.page = nextPage;
      renderGames({ pageOnly: true });
      const target = $('gamesPaginationTop') || $('gamesContainer');
      if (target) {
        const top = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - 82));
        window.scrollTo({ top, behavior: 'auto' });
      }
    }

    $('sidePagePrevZone')?.addEventListener('click', () => goSidePage(-1));
    $('sidePageNextZone')?.addEventListener('click', () => goSidePage(1));
    window.addEventListener('resize', updateSidePaginationZones, { passive: true });

    // Carousel genre-row dropdown controls
    const cgBtn = $('carouselGroupBtn');
    const cgMenu = $('carouselGroupMenu');
    if (cgBtn && cgMenu) {
      cgBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = cgMenu.hidden;
        closeAllTopDropdowns(willOpen ? 'carouselGroupMenu' : '');
        cgMenu.hidden = !willOpen;
        cgBtn.setAttribute('aria-expanded', String(willOpen));
        if (willOpen) {
          updateCarouselGroupControls(lastFilteredGamesList || getFilteredGames(), { forceRebuildList: true });
          setTimeout(() => $('carouselGroupSearchInput')?.focus(), 20);
        }
      });
      cgMenu.addEventListener('click', (e) => {
        const modeBtn = e.target.closest('[data-group-mode]');
        if (modeBtn) {
          state.carouselGroupMode = modeBtn.dataset.groupMode;
          state.pagination.page = 1;
          cgMenu.hidden = true;
          cgBtn.setAttribute('aria-expanded', 'false');
          savePrefs();
          renderGames();
        }
      });
      let cgSearchTimer = null;
      $('carouselGroupSearchInput')?.addEventListener('input', () => {
        clearTimeout(cgSearchTimer);
        cgSearchTimer = setTimeout(() => {
          updateCarouselGroupControls(lastFilteredGamesList || getFilteredGames(), { forceRebuildList: true });
        }, 60);
      });
      $('carouselGroupTagList')?.addEventListener('change', (e) => {
        const cb = e.target.closest('input[type="checkbox"]');
        if (!cb) return;
        const tag = cb.value;
        const rowEl = cb.closest('.carousel-group-tag-row');
        if (rowEl) rowEl.classList.toggle('is-checked', cb.checked);
        if (cb.checked) {
          if (!state.carouselGroupTags.includes(tag)) state.carouselGroupTags.push(tag);
          state.carouselGroupMode = 'custom';
        } else {
          state.carouselGroupTags = state.carouselGroupTags.filter((t) => t !== tag);
          if (state.carouselGroupTags.length === 0) state.carouselGroupMode = 'none';
        }
        state.pagination.page = 1;
        savePrefs();
        renderGames({ skipGroupListRebuild: true });
      });
      $('carouselGroupClearBtn')?.addEventListener('click', () => {
        state.carouselGroupTags = [];
        state.carouselGroupMode = 'none';
        state.pagination.page = 1;
        if ($('carouselGroupSearchInput')) $('carouselGroupSearchInput').value = '';
        cgMenu.hidden = true;
        cgBtn.setAttribute('aria-expanded', 'false');
        savePrefs();
        renderGames();
      });
      document.addEventListener('click', (e) => {
        if (!cgMenu.hidden && !cgMenu.contains(e.target) && !cgBtn.contains(e.target)) {
          cgMenu.hidden = true;
          cgBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Backup menu (Admin only)
    const backupBtn = $('backupMenuBtn');
    const backupMenu = $('backupDropdown');
    if (isAdminMode() && backupBtn && backupMenu) {
      backupBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = backupMenu.hidden;
        closeAllTopDropdowns(willOpen ? 'backupDropdown' : '');
        backupMenu.hidden = !willOpen;
        backupBtn.setAttribute('aria-expanded', String(willOpen));
      });
      document.addEventListener('click', (e) => {
        if (!backupMenu.hidden && !backupMenu.contains(e.target) && e.target !== backupBtn) {
          backupMenu.hidden = true;
          backupBtn.setAttribute('aria-expanded', 'false');
        }
      });

      $('exportTitleListBtn')?.addEventListener('click', () => {
        backupMenu.hidden = true;
        openTitleListModal();
      });
      $('exportJsonBtn')?.addEventListener('click', () => {
        backupMenu.hidden = true;
        exportJson();
      });
      $('importJsonBtn')?.addEventListener('click', () => {
        backupMenu.hidden = true;
        $('importFileInput')?.click();
      });
      $('syncLegacyIdbBtn')?.addEventListener('click', async () => {
        backupMenu.hidden = true;
        const added = await syncMissingFromLegacyIndexedDb();
        if (added.games > 0 || added.photos > 0) {
          await storage.fetchVault(true);
          state.games = await storage.getAll();
          state.galleryImages = await storage.getAllGallery();
          markGamesDataDirty();
          renderGames();
          if (state.activeSection === 'gallery') renderGallerySection();
          showToast(`Đã đồng bộ thêm ${added.games} game & ${added.photos} ảnh từ trình duyệt vào data/database.json!`, 'success');
        } else {
          showToast('Tất cả game trong trình duyệt đã có sẵn trong data/database.json.', 'info');
        }
      });
      $('importFileInput')?.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) await importJsonFile(file);
        e.target.value = '';
      });
      $('loadSampleBtn')?.addEventListener('click', async () => {
        backupMenu.hidden = true;
        await loadSampleData();
      });
      $('clearAllBtn')?.addEventListener('click', async () => {
        backupMenu.hidden = true;
        await ensureGalleryImagesLoaded();
        if (state.games.length === 0 && state.galleryImages.length === 0) return;
        if (!confirm('Xóa TOÀN BỘ game và hình ảnh trong thư viện? (Hệ thống sẽ lưu thêm 1 bản dự phòng tự động vào data/backups/)')) return;
        await storage.clearAll();
        state.games = [];
        state.galleryImages = [];
        markGamesDataDirty();
        linkAuditState.items = [];
        linkAuditState.total = 0;
        linkAuditState.done = 0;
        linkAuditState.skippedNonDrive = 0;
        linkAuditState.draftUrls.clear();
        updateAuditBadgeAndCounts();
        renderGames();
        if (state.activeSection === 'gallery') renderGallerySection();
        showToast('Đã xóa toàn bộ thư viện.', 'info');
      });
    }

    // Add game buttons (Admin only)
    if (isAdminMode()) {
      $('addGameBtn')?.addEventListener('click', () => openGameModal());
      $('emptyAddBtn')?.addEventListener('click', () => openGameModal());
      $('emptySampleBtn')?.addEventListener('click', () => loadSampleData());
    }

    // Cards event delegation
    let cardOpenClickTimer = null;

    $('gamesContainer').addEventListener('click', (e) => {
      const scrollBtn = e.target.closest('.carousel-scroll-btn');
      if (scrollBtn) {
        const sec = scrollBtn.closest('.carousel-genre-section');
        const track = sec?.querySelector('.carousel-genre-track');
        if (track) {
          const dir = Number(scrollBtn.dataset.scrollDir) || 1;
          track.scrollBy({ left: dir * 640, behavior: 'smooth' });
        }
        return;
      }

      if (e.target.closest('#fallbackSingleRowBtn')) {
        state.carouselGroupMode = 'none';
        state.carouselGroupTags = [];
        state.pagination.page = 1;
        savePrefs();
        renderGames();
        return;
      }

      const tagChip = e.target.closest('.tag-chip[data-tag]');
      if (tagChip) {
        clearTimeout(cardOpenClickTimer);
        cardOpenClickTimer = null;
        state.filters.tag = tagChip.dataset.tag;
        state.pagination.page = 1;
        renderGames();
        return;
      }

      const card = e.target.closest('.game-card');
      if (!card) return;
      const id = card.dataset.id;
      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      const action = actionEl.dataset.action;

      if (action === 'fav') {
        toggleFavorite(id);
      } else if (action === 'edit') {
        clearTimeout(cardOpenClickTimer);
        cardOpenClickTimer = null;
        stopHoverCoverVideo();
        hideGameHoverPopover();
        const game = state.games.find((g) => g.id === id);
        if (game) openGameModal(game);
      } else if (action === 'watch-video') {
        clearTimeout(cardOpenClickTimer);
        cardOpenClickTimer = null;
        stopHoverCoverVideo();
        hideGameHoverPopover();
        openDetailModal(id);
        setTimeout(() => {
          $('detailVideosSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else if (action === 'card-open') {
        stopHoverCoverVideo();
        if (isTouchCoarseDevice() || e.detail >= 2) {
          clearTimeout(cardOpenClickTimer);
          cardOpenClickTimer = null;
          hideGameHoverPopover();
          if ($('detailModalBackdrop').hidden || state.activeDetailId !== id) {
            openDetailModal(id);
          }
          return;
        }
        clearTimeout(cardOpenClickTimer);
        cardOpenClickTimer = setTimeout(() => {
          cardOpenClickTimer = null;
          showGameHoverPopover(id, card);
        }, 230);
      } else if (action === 'detail') {
        clearTimeout(cardOpenClickTimer);
        cardOpenClickTimer = null;
        stopHoverCoverVideo();
        hideGameHoverPopover();
        openDetailModal(id);
      } else if (action === 'play-exe') {
        stopHoverCoverVideo();
        launchGameExe(id);
      } else if (action === 'open') {
        stopHoverCoverVideo();
        markGameOpened(id);
      }
    });

    $('gamesContainer').addEventListener('dblclick', (e) => {
      if (e.target.closest('.tag-chip[data-tag]')) return;
      const actionEl = e.target.closest('[data-action="card-open"]');
      if (!actionEl) return;
      const card = e.target.closest('.game-card');
      if (!card) return;
      clearTimeout(cardOpenClickTimer);
      cardOpenClickTimer = null;
      stopHoverCoverVideo();
      hideGameHoverPopover();
      if ($('detailModalBackdrop').hidden || state.activeDetailId !== card.dataset.id) {
        openDetailModal(card.dataset.id);
      }
    });

    // Game Card Right-Click Context Menu -> "Xem ảnh" & Preview Popover
    const gamesContainer = $('gamesContainer');
    const hoverPopover = $('gameHoverPopover');
    const contextMenu = $('gameContextMenu');
    let ctxGameId = null;
    let ctxCardEl = null;

    // Hover over game cover image -> auto-play gameplay video if present (desktop mouse only)
    gamesContainer.addEventListener('mouseover', (e) => {
      if (isTouchCoarseDevice()) return;
      const coverWrap = e.target.closest('.card-cover-wrap');
      if (!coverWrap) return;
      if (
        isModalOpen('gameModalBackdrop') ||
        isModalOpen('detailModalBackdrop') ||
        isModalOpen('randomGameModalBackdrop') ||
        isModalOpen('photoModalBackdrop') ||
        isModalOpen('lightboxBackdrop') ||
        !contextMenu.hidden
      ) {
        return;
      }
      const card = coverWrap.closest('.game-card');
      const gameId = card?.dataset?.id;
      if (!gameId) return;
      scheduleHoverCoverVideo(coverWrap, () => {
        const g = state.games.find((item) => item.id === gameId);
        return g?.gameplayVideos || [];
      });
    });

    gamesContainer.addEventListener('mouseout', (e) => {
      const coverWrap = e.target.closest('.card-cover-wrap');
      if (!coverWrap) return;
      if (e.relatedTarget && coverWrap.contains(e.relatedTarget)) return;
      if (activeHoverVideoContainer === coverWrap || pendingHoverVideoContainer === coverWrap) {
        stopHoverCoverVideo();
      }
    });

    function hideGameContextMenu() {
      if (contextMenu) contextMenu.hidden = true;
      ctxGameId = null;
      ctxCardEl = null;
    }

    gamesContainer.addEventListener('contextmenu', (e) => {
      const card = e.target.closest('.game-card');
      if (!card) return;
      e.preventDefault();
      stopHoverCoverVideo();

      const gameId = card.dataset.id;
      const game = state.games.find((g) => g.id === gameId);
      if (!game) return;

      hideTagTooltip();
      ctxGameId = gameId;
      ctxCardEl = card;
      if ($('ctxFavBtn')) {
        $('ctxFavBtn').textContent = game.isFavorite ? '♥ Bỏ yêu thích' : '♥ Đưa vào yêu thích';
      }
      const hasVideos = Array.isArray(game.gameplayVideos) && game.gameplayVideos.length > 0;
      if ($('ctxWatchVideoBtn')) $('ctxWatchVideoBtn').hidden = !hasVideos;

      contextMenu.style.visibility = 'hidden';
      contextMenu.hidden = false;
      const menuW = contextMenu.offsetWidth || 210;
      const menuH = contextMenu.offsetHeight || 200;
      const left = Math.max(8, Math.min(e.clientX, window.innerWidth - menuW - 8));
      const top = Math.max(8, Math.min(e.clientY, window.innerHeight - menuH - 8));
      contextMenu.style.left = `${Math.round(left)}px`;
      contextMenu.style.top = `${Math.round(top)}px`;
      contextMenu.style.visibility = '';
    });

    contextMenu.addEventListener('click', (e) => {
      const item = e.target.closest('[data-ctx-action]');
      if (!item || !ctxGameId) return;
      const action = item.dataset.ctxAction;
      const gameId = ctxGameId;
      const cardEl = ctxCardEl;
      hideGameContextMenu();

      if (action === 'view-images') {
        showGameHoverPopover(gameId, cardEl);
      } else if (action === 'view-all') {
        const game = state.games.find((g) => g.id === gameId);
        const imgs = getGameAssociatedImages(game);
        if (imgs.length === 0) {
          showToast('Game này chưa có hình ảnh đi kèm.', 'info');
        } else {
          openLightbox(imgs, 0, 'all');
        }
      } else if (action === 'watch-video') {
        hideGameHoverPopover();
        openDetailModal(gameId);
        setTimeout(() => {
          $('detailVideosSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else if (action === 'detail') {
        hideGameHoverPopover();
        openDetailModal(gameId);
      } else if (action === 'edit') {
        if (!isAdminMode()) return;
        hideGameHoverPopover();
        const game = state.games.find((g) => g.id === gameId);
        if (game) openGameModal(game);
      } else if (action === 'fav') {
        if (!isAdminMode()) return;
        toggleFavorite(gameId);
      }
    });

    $('closeHoverPopoverBtn').addEventListener('click', hideGameHoverPopover);

    document.addEventListener('mousedown', (e) => {
      if (!contextMenu.hidden && !contextMenu.contains(e.target)) {
        hideGameContextMenu();
      }
      if (
        !hoverPopover.hidden &&
        !hoverPopover.contains(e.target) &&
        !contextMenu.contains(e.target)
      ) {
        hideGameHoverPopover();
      }
    });

    window.addEventListener('scroll', () => {
      stopHoverCoverVideo();
      hideGameContextMenu();
      hideGameHoverPopover();
    }, { passive: true });
    window.addEventListener('resize', () => {
      stopHoverCoverVideo();
      hideGameContextMenu();
      hideGameHoverPopover();
    }, { passive: true });
    window.addEventListener('blur', () => {
      stopHoverCoverVideo();
    });

    // Game Modal Controls (Admin only)
    if (isAdminMode() && $('gameForm')) {
    $('closeGameModalBtn').addEventListener('click', closeGameModal);
    $('cancelGameModalBtn').addEventListener('click', closeGameModal);
    $('gameForm').addEventListener('submit', handleSaveGame);

    // Smart Structured Info Paste (auto-fill form fields from pasted block)
    function stripInlineBackticks(val) {
      return String(val || '')
        .replace(/`([^`\n]+)`/g, '$1')
        .replace(/\*+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function stripTrailingNotes(raw) {
      const clean = stripInlineBackticks(raw);
      if (!clean) return '';
      return clean.replace(/\s*\([^]*$/, '').trim() || clean;
    }

    function extractPlaytimeOnly(raw) {
      const clean = stripInlineBackticks(raw);
      if (!clean) return '';
      const m = clean.match(
        /(?:~|≈|khoảng\s+|tầm\s+)?\d+(?:[.,]\d+)?(?:\s*[-–~]\s*\d+(?:[.,]\d+)?)?\s*(?:\+)?\s*(?:giờ|tiếng|phút|hours?|hrs?|h\b)/i
      );
      if (m) return m[0].replace(/\s+/g, ' ').trim().slice(0, 50);
      return stripTrailingNotes(clean).slice(0, 50).trim();
    }

    function extractVersionOnly(raw) {
      const beforeParen = stripTrailingNotes(raw);
      if (!beforeParen) return '';
      const m = beforeParen.match(
        /\bv?\d+(?:\.\d+)+(?:[a-z0-9._-]*)(?:\s*\/\s*v?\d+(?:\.\d+)+(?:[a-z0-9._-]*))*/i
      );
      if (m) return m[0].replace(/\s+/g, ' ').trim().slice(0, 60);
      return beforeParen.slice(0, 60).trim();
    }

    function extractDateOnly(raw) {
      const clean = stripInlineBackticks(raw);
      if (!clean) return '';
      const m = clean.match(
        /(?:(?:thứ\s*[2-7]|chủ\s*nhật)[,\s-]*)?(?:\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}|\d{4}[\/.-]\d{1,2}[\/.-]\d{1,2})/i
      );
      if (m) return m[0].replace(/\s+/g, ' ').trim().slice(0, 40);
      return stripTrailingNotes(clean).slice(0, 40).trim();
    }

    function extractSizeOnly(raw) {
      const clean = stripInlineBackticks(raw);
      if (!clean) return '';
      const m = clean.match(
        /(?:~|≈|khoảng\s+|tầm\s+)?\d+(?:[.,]\d+)?(?:\s*[-–~]\s*\d+(?:[.,]\d+)?)?\s*(?:KB|MB|GB|TB)\b/i
      );
      if (m) return m[0].replace(/\s+/g, ' ').trim().slice(0, 40);
      return stripTrailingNotes(clean).slice(0, 40).trim();
    }

    function extractConciseFieldValue(raw, maxLen) {
      return stripTrailingNotes(raw).slice(0, maxLen).trim();
    }

    function detectSmartFieldKey(rawLabel) {
      const norm = String(rawLabel || '')
        .replace(/[*_`]/g, '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

      if (!norm) return '';
      if (/^(ten game full|ten game|ten day du|game title|full title|title)$/.test(norm)) return 'title';
      if (/^(thoi luong choi trung binh|thoi luong choi|thoi luong|playtime|duration)$/.test(norm)) return 'playtime';
      if (/^(ten phien ban|phien ban|version)$/.test(norm)) return 'version';
      if (/^(ten tac gia developer|ten tac gia|tac gia|nha phat trien|developer|author|dev)$/.test(norm)) return 'author';
      if (/^(ngay cap nhat|cap nhat|ngay phat hanh|update date|release date)$/.test(norm)) return 'updateDate';
      if (/^(dung luong|kich thuoc|file size|size)$/.test(norm)) return 'fileSize';
      if (/^(the loai tags|the loai|tags|tag|genres|genre)$/.test(norm)) return 'tags';
      if (/^(tom tat cot truyen|cot truyen|ghi chu ca nhan|ghi chu|mo ta|synopsis|summary|notes)$/.test(norm)) return 'notes';
      if (/^(link trang link du phong|link trang|link du phong|link game|link tai|url)$/.test(norm)) return 'url';
      if (/^(nen tang|platform)$/.test(norm)) return 'platform';
      if (/^(trang thai|status)$/.test(norm)) return 'status';
      if (/^(ngon ngu phien ban|ngon ngu|language)$/.test(norm)) return 'language';
      return '';
    }

    function parseSmartGameSummary(rawText) {
      const lines = String(rawText || '').split(/\r?\n/);
      const buckets = {};
      let currentKey = '';

      lines.forEach((origLine) => {
        const trimmed = origLine.trim();
        if (!trimmed) return;
        // Strip leading markdown/list bullets (`o `, `• `, `- `, `* `, `1. `)
        const noBullet = trimmed
          .replace(/^(?:[•▪▸◦●○□■*]|\d+[.)]|[-–—]+)\s*/u, '')
          .replace(/^o\s+(?=[A-ZĐÀ-Ỹa-zđà-ỹ*])/u, '')
          .trim();

        const colonMatch = noBullet.match(/^([^:\n]{2,50}?)\s*:\s*(.*)$/);
        if (colonMatch) {
          const detected = detectSmartFieldKey(colonMatch[1]);
          if (detected) {
            currentKey = detected;
            if (!buckets[currentKey]) buckets[currentKey] = [];
            const inlineVal = colonMatch[2].trim();
            if (inlineVal) buckets[currentKey].push(inlineVal);
            return;
          }
        }

        if (currentKey) {
          buckets[currentKey].push(noBullet);
        }
      });

      const joined = {};
      Object.keys(buckets).forEach((k) => {
        joined[k] = buckets[k].join(k === 'notes' || k === 'tags' ? '\n' : ' ').trim();
      });
      return joined;
    }

    function applySmartFillSummary(rawText, quietEmpty = false) {
      const parsed = parseSmartGameSummary(rawText);
      const keys = Object.keys(parsed);
      if (keys.length === 0) {
        if (!quietEmpty) {
          showToast('Chưa nhận diện được mục nào (hãy dán đoạn có dạng "Tên game full: ...", "Thời lượng chơi trung bình: ...", "Thể loại / Tags: ...").', 'info');
        }
        return false;
      }

      const filledFields = [];

      let titleDupInfo = null;
      if (parsed.title) {
        const titleVal = stripInlineBackticks(parsed.title).slice(0, 120);
        if (titleVal) {
          $('gameTitleInput').value = titleVal;
          lastTitleDupToastKey = '';
          titleDupInfo = renderTitleDuplicateNotice({ allowToast: false });
          filledFields.push('Tên game');
        }
      }

      if (parsed.playtime && $('gamePlaytimeInput')) {
        const val = extractPlaytimeOnly(parsed.playtime);
        if (val) {
          $('gamePlaytimeInput').value = val;
          filledFields.push('Thời lượng');
        }
      }

      if (parsed.version && $('gameVersionInput')) {
        const val = extractVersionOnly(parsed.version);
        if (val) {
          $('gameVersionInput').value = val;
          filledFields.push('Phiên bản');
        }
      }

      if (parsed.author && $('gameAuthorInput')) {
        const val = extractConciseFieldValue(parsed.author, 80);
        if (val) {
          $('gameAuthorInput').value = val;
          filledFields.push('Tác giả');
        }
      }

      if (parsed.updateDate && $('gameUpdateDateInput')) {
        const val = extractDateOnly(parsed.updateDate);
        if (val) {
          $('gameUpdateDateInput').value = val;
          filledFields.push('Ngày cập nhật');
        }
      }

      if (parsed.fileSize && $('gameFileSizeInput')) {
        const val = extractSizeOnly(parsed.fileSize);
        if (val) {
          $('gameFileSizeInput').value = val;
          filledFields.push('Dung lượng');
        }
      }

      if (parsed.notes && $('gameNotesInput')) {
        const val = stripInlineBackticks(parsed.notes);
        if (val) {
          $('gameNotesInput').value = val;
          filledFields.push('Tóm tắt cốt truyện');
        }
      }

      if (parsed.url && $('gameUrlInput')) {
        const safe = parseSyncedUrlCandidate(parsed.url);
        if (safe) {
          $('gameUrlInput').value = safe;
          updateTestGameUrlBtn();
          syncPrimaryUrlToDownloadGroups({ showFeedback: false, skipAutoStatus: true });
          inspectPrimaryGameUrl(false);
          filledFields.push('Link trang');
        }
      }

      let addedTagsCount = 0;
      if (parsed.tags) {
        const cleanedTagsRaw = stripInlineBackticks(parsed.tags);
        const { matched } = parseAndFilterBatchTags(cleanedTagsRaw);
        matched.forEach((tag) => {
          if (addFormTag(tag, false)) addedTagsCount++;
        });
        if (matched.length > 0) {
          filledFields.push(`${matched.length} tags`);
        }
        if (
          !userEditedLanguageInModal &&
          $('gameLanguageInput') &&
          !$('gameLanguageInput').value &&
          (matched.some((t) => t.toLowerCase() === 'vietnamese localized') || /việt\s*hóa/i.test(parsed.version || ''))
        ) {
          $('gameLanguageInput').value = 'vi';
        }
      }

      if (parsed.platform && $('gamePlatformInput')) {
        const pLower = parsed.platform.toLowerCase();
        const opts = Array.from($('gamePlatformInput').options);
        const foundOpt = opts.find((o) => o.value.toLowerCase() === pLower || pLower.includes(o.value.toLowerCase()));
        if (foundOpt) {
          $('gamePlatformInput').value = foundOpt.value;
          filledFields.push('Nền tảng');
        }
      }

      renderUrlVerifyUi();
      scheduleAutoSave(150);

      if ($('smartFillStatusHint')) {
        if (titleDupInfo?.best) {
          $('smartFillStatusHint').textContent = `✓ Đã tự điền ${filledFields.length} mục — ⚠ Phát hiện game "${titleDupInfo.best.game.title}" (giống ${titleDupInfo.best.pct}%) đã có trong kho!`;
          $('smartFillStatusHint').className = 'field-hint mismatched';
        } else {
          $('smartFillStatusHint').textContent = `✓ Đã tự điền ${filledFields.length} mục: ${filledFields.join(', ')}.`;
          $('smartFillStatusHint').className = 'field-hint matched';
        }
      }
      if (titleDupInfo?.best) {
        lastTitleDupToastKey = `${titleDupInfo.best.game.id}:${titleDupInfo.best.pct >= 95 ? 'exact' : 'sim'}`;
        showToast(
          `⚠ Đã điền thông tin • Tên gần giống game "${titleDupInfo.best.game.title}" (${titleDupInfo.best.pct}%) đã có trong kho!`,
          'info'
        );
      } else {
        showToast(`⚡ Đã tự điền ${filledFields.length} mục (${addedTagsCount > 0 ? `thêm ${addedTagsCount} tag mới` : 'hoàn tất'})!`, 'success');
      }
      return true;
    }

    $('toggleSmartFillBtn')?.addEventListener('click', () => {
      const panel = $('smartFillPanel');
      const btn = $('toggleSmartFillBtn');
      if (!panel || !btn) return;
      const nextHidden = !panel.hidden;
      panel.hidden = nextHidden;
      btn.textContent = nextHidden ? '📋 Mở ô dán nhanh' : 'Thu gọn ▲';
      btn.setAttribute('aria-expanded', String(!nextHidden));
      if (!nextHidden) setTimeout(() => $('smartFillTextarea')?.focus(), 20);
    });

    $('clearSmartFillBtn')?.addEventListener('click', () => {
      if ($('smartFillTextarea')) {
        $('smartFillTextarea').value = '';
        $('smartFillTextarea').focus();
      }
      if ($('smartFillStatusHint')) {
        $('smartFillStatusHint').textContent = 'Dán (Ctrl+V) vào ô trên để tự động tách và điền vào từng mục tương ứng.';
        $('smartFillStatusHint').className = 'field-hint';
      }
    });

    $('applySmartFillBtn')?.addEventListener('click', () => {
      applySmartFillSummary($('smartFillTextarea')?.value || '', false);
    });

    $('smartFillTextarea')?.addEventListener('paste', (e) => {
      const pasted = e.clipboardData?.getData('text') || '';
      if (!pasted.trim()) return;
      setTimeout(() => {
        applySmartFillSummary($('smartFillTextarea')?.value || pasted, true);
      }, 0);
    });

    // Auto-save triggers on form fields & duplicate title check
    let titleDupCheckTimer = null;
    $('gameTitleInput').addEventListener('input', () => {
      renderUrlVerifyUi();
      clearTimeout(titleDupCheckTimer);
      if ($('gameTitleInput').value.trim().length < 2) {
        renderTitleDuplicateNotice({ allowToast: false });
      } else {
        titleDupCheckTimer = setTimeout(() => renderTitleDuplicateNotice({ allowToast: true }), 120);
      }
      scheduleAutoSave(400);
    });
    $('gameTitleInput').addEventListener('paste', (e) => {
      const pastedText = e.clipboardData?.getData('text') || '';
      clearTimeout(titleDupCheckTimer);
      lastTitleDupToastKey = '';
      setTimeout(() => {
        renderUrlVerifyUi();
        const fallbackTitle = !$('gameTitleInput').value.trim() && pastedText.trim() ? pastedText.trim() : undefined;
        renderTitleDuplicateNotice({ allowToast: true, overrideTitle: fallbackTitle });
        scheduleAutoSave(400);
      }, 15);
    });
    $('gameTitleInput').addEventListener('change', () => {
      clearTimeout(titleDupCheckTimer);
      renderTitleDuplicateNotice({ allowToast: true });
    });
    function navigateToDuplicateGame(dupId, isEdit = false) {
      if (!dupId) return;
      const isUnsavedNew = !$('gameIdInput')?.value;
      clearTimeout(urlSyncDebounceTimer);
      if (isUnsavedNew) {
        clearTimeout(autoSaveTimer);
        autoSaveTimer = null;
        stopHoverCoverVideo();
        clearVideoEl($('coverPreviewVideo'));
        $('gameModalBackdrop').hidden = true;
      } else {
        closeGameModal();
      }
      if (isEdit) {
        const dupGame = state.games.find((g) => g.id === dupId);
        if (dupGame) openGameModal(dupGame);
      } else {
        openDetailModal(dupId);
      }
    }

    function handleDuplicateNoticeClick(e) {
      const viewBtn = e.target.closest('[data-open-dup-game]');
      const editBtn = e.target.closest('[data-edit-dup-game]');
      const dupId = viewBtn?.dataset.openDupGame || editBtn?.dataset.editDupGame;
      if (!dupId) return;
      navigateToDuplicateGame(dupId, Boolean(editBtn));
    }

    $('titleDuplicateNotice')?.addEventListener('click', handleDuplicateNoticeClick);
    $('gameExtractPasswordInput')?.addEventListener('input', (e) => {
      const pw = e.target.value;
      if (state.formDownloadGroups.length > 0) {
        state.formDownloadGroups[0].password = pw;
        const dlPwInput = $('downloadGroupsList')?.querySelector('[data-dl-g="0"][data-dl-field="password"]');
        if (dlPwInput) dlPwInput.value = pw;
      }
      scheduleAutoSave(450);
    });
    $('gameExePathInput')?.addEventListener('input', () => scheduleAutoSave(450));
    $('pickGameExeBtn')?.addEventListener('click', async () => {
      try {
        const resp = await fetch('/api/pick-exe');
        const data = await resp.json().catch(() => ({}));
        if (data.ok && data.path) {
          $('gameExePathInput').value = data.path;
          if (!$('gameTitleInput').value.trim()) {
            const base = data.path.split(/[\\/]/).pop()?.replace(/\.exe$/i, '') || '';
            if (base) {
              $('gameTitleInput').value = base;
              renderUrlVerifyUi();
              renderTitleDuplicateNotice();
            }
          }
          scheduleAutoSave(0);
          showToast('Đã chọn file .exe!', 'success');
        } else if (!data.cancelled) {
          showToast('Không thể mở hộp thoại chọn file trên trình duyệt này.', 'info');
        }
      } catch {
        showToast('Hãy mở qua KhoNhaYashiro.exe hoặc start-server.ps1 để dùng nút Chọn file .exe.', 'info');
      }
    });
    $('gameNotesInput').addEventListener('input', () => scheduleAutoSave(450));
    $('gamePlatformInput').addEventListener('change', () => scheduleAutoSave(0));
    $('gameSourcePicker')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.source-team-btn[data-source]');
      if (!btn) return;
      const picked = btn.dataset.source || '';
      if (picked === '__custom__') {
        const nextCustom = !customSourceMode;
        const val = nextCustom ? normalizeGameSource($('gameSourceCustomInput')?.value || '') : '';
        setFormSource(val, { syncTag: true, triggerAutoSave: true, forceCustomMode: nextCustom });
        if (nextCustom) {
          setTimeout(() => $('gameSourceCustomInput')?.focus(), 20);
        }
        return;
      }
      const next = picked && normalizeGameSource(picked) === state.formSource ? '' : picked;
      setFormSource(next, { syncTag: true, triggerAutoSave: true, forceCustomMode: false });
    });
    $('gameSourceCustomInput')?.addEventListener('input', (e) => {
      const next = normalizeGameSource(e.target.value);
      customSourceMode = true;
      state.formSource = next;
      if ($('gameSourceInput')) $('gameSourceInput').value = next;
      scheduleAutoSave(400);
    });
    $('gameStatusInput').addEventListener('change', () => {
      userEditedStatusInModal = true;
      scheduleAutoSave(0);
    });
    $('gameLanguageInput')?.addEventListener('change', () => {
      userEditedLanguageInModal = true;
      scheduleAutoSave(0);
    });
    $('gamePlaytimeInput')?.addEventListener('input', () => scheduleAutoSave(450));
    $('gameVersionInput')?.addEventListener('input', () => scheduleAutoSave(450));
    $('gameAuthorInput')?.addEventListener('input', () => scheduleAutoSave(450));
    $('gameUpdateDateInput')?.addEventListener('input', () => scheduleAutoSave(450));
    $('gameFileSizeInput')?.addEventListener('input', () => scheduleAutoSave(450));
    $('fillTodayUpdateDateBtn')?.addEventListener('click', () => {
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yyyy = now.getFullYear();
      if ($('gameUpdateDateInput')) {
        $('gameUpdateDateInput').value = `${dd}/${mm}/${yyyy}`;
        scheduleAutoSave(0);
      }
    });
    $('gameFavoriteInput').addEventListener('change', () => scheduleAutoSave(260));

    // Star rating
    $('starRatingInput').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-star]');
      if (btn) {
        state.formRating = Number(btn.dataset.star);
        renderStarInput();
        scheduleAutoSave(300);
      } else if (e.target === $('clearRatingBtn')) {
        state.formRating = 0;
        renderStarInput();
        scheduleAutoSave(300);
      }
    });

    // Download Packages Editor
    function addDownloadPackagePreset(title, platforms = ['PC'], opts = {}) {
      const isEnded = Boolean(opts.isEnded);
      const trackEndStatus = Boolean(opts.trackEndStatus || isEnded || /đang\s*chơi|đã\s*end/i.test(String(title || '')));
      state.formDownloadGroups.push({
        id: generateId(),
        title,
        platforms,
        isEnded,
        trackEndStatus,
        size: '',
        password: '',
        notes: '',
        links: [
          { label: 'Gofile', url: '' },
          { label: 'Pixeldrain', url: '' },
          { label: 'GG Drive', url: '' },
          { label: 'Terabox', url: '' },
        ],
      });
      renderFormDownloadGroups();
    }

    $('addDlGroupViBtn')?.addEventListener('click', () => addDownloadPackagePreset('Bản Việt Hóa', ['PC']));
    $('addDlGroupEnBtn')?.addEventListener('click', () => addDownloadPackagePreset('Bản English', ['PC']));
    $('addDlGroupJpBtn')?.addEventListener('click', () => addDownloadPackagePreset('Bản JP', ['PC']));
    $('addDlGroupPlayingBtn')?.addEventListener('click', () =>
      addDownloadPackagePreset('Link game đang chơi', ['PC'], { trackEndStatus: true, isEnded: false })
    );
    $('addDlGroupEndedBtn')?.addEventListener('click', () =>
      addDownloadPackagePreset('Link game đã end', ['PC'], { trackEndStatus: true, isEnded: true })
    );

    $('toggleBatchDlBtn')?.addEventListener('click', () => {
      const panel = $('batchDlPanel');
      if (!panel) return;
      panel.hidden = !panel.hidden;
      if (!panel.hidden) setTimeout(() => $('batchDlTextarea')?.focus(), 20);
    });
    $('closeBatchDlBtn')?.addEventListener('click', () => {
      if ($('batchDlPanel')) $('batchDlPanel').hidden = true;
    });
    $('clearBatchDlBtn')?.addEventListener('click', () => {
      if ($('batchDlTextarea')) {
        $('batchDlTextarea').value = '';
        $('batchDlTextarea').focus();
      }
    });
    $('applyBatchDlBtn')?.addEventListener('click', () => {
      const text = $('batchDlTextarea')?.value || '';
      const parsedGroups = parseBatchDownloadText(text);
      if (parsedGroups.length === 0) {
        showToast('Không tìm thấy link http:// hoặc https:// hợp lệ trong đoạn đã dán.', 'error');
        return;
      }
      state.formDownloadGroups.push(...parsedGroups);
      renderFormDownloadGroups();
      if (parsedGroups.some((g) => g.links.some((l) => hasGvnvh18Suffix(l.url)))) {
        applyGvnvh18TraitsInForm(true);
      }
      if (parsedGroups.some((g) => g.links.some((l) => hasAgvnSuffix(l.url)))) {
        applyAgvnTraitsInForm(true);
      }
      scheduleAutoSave(0);
      if ($('batchDlTextarea')) $('batchDlTextarea').value = '';
      if ($('batchDlPanel')) $('batchDlPanel').hidden = true;
      const totalLinks = parsedGroups.reduce((sum, g) => sum + g.links.length, 0);
      showToast(`Đã thêm ${totalLinks} link vào ${parsedGroups.length} mục tải!`, 'success');
    });

    $('downloadGroupsList')?.addEventListener('input', (e) => {
      const gIdx = e.target.dataset.dlG;
      if (gIdx === undefined) return;
      const grp = state.formDownloadGroups[Number(gIdx)];
      if (!grp) return;

      const field = e.target.dataset.dlField;
      if (field) {
        grp[field] = e.target.value;
        scheduleAutoSave(450);
        return;
      }

      const lIdx = e.target.dataset.dlL;
      const linkField = e.target.dataset.dlLinkField;
      if (lIdx !== undefined && linkField && grp.links?.[Number(lIdx)]) {
        grp.links[Number(lIdx)][linkField] = e.target.value;
        if (linkField === 'url') {
          const val = e.target.value.trim();
          if (!grp.links[Number(lIdx)].label && /^https?:\/\//i.test(val)) {
            const detected = detectDownloadHostLabel(val);
            const rowEl = e.target.closest('.form-dl-link-row');
            const labelInput = rowEl?.querySelector('[data-dl-link-field="label"]');
            if (labelInput && !labelInput.value) {
              labelInput.placeholder = `Tự nhận: ${detected}`;
            }
          }
          if (hasGvnvh18Suffix(val)) applyGvnvh18TraitsInForm(true);
          if (hasAgvnSuffix(val)) applyAgvnTraitsInForm(true);
          updateAgvnPasswordVisibility(false);
        }
        scheduleAutoSave(450);
      }
    });

    $('downloadGroupsList')?.addEventListener('change', (e) => {
      const gIdx = e.target.dataset.dlG;
      if (gIdx === undefined) return;
      const grp = state.formDownloadGroups[Number(gIdx)];
      if (!grp) return;

      if (e.target.dataset.dlEnded !== undefined) {
        grp.isEnded = Boolean(e.target.checked);
        grp.trackEndStatus = true;
        const chip = e.target.closest('.form-dl-end-chip');
        if (chip) {
          chip.classList.toggle('is-ended', grp.isEnded);
          const lbl = chip.querySelector('span');
          if (lbl) lbl.textContent = grp.isEnded ? '✓ Đã End' : 'Chưa End';
        }
        scheduleAutoSave(0);
        return;
      }

      const plat = e.target.dataset.dlPlat;
      if (!plat) return;
      const set = new Set(grp.platforms || []);
      if (e.target.checked) set.add(plat);
      else set.delete(plat);
      grp.platforms = Array.from(set);
      scheduleAutoSave(0);
    });

    $('downloadGroupsList')?.addEventListener('click', (e) => {
      const removeGrpBtn = e.target.closest('[data-remove-dl-group]');
      if (removeGrpBtn) {
        state.formDownloadGroups.splice(Number(removeGrpBtn.dataset.removeDlGroup), 1);
        renderFormDownloadGroups();
        scheduleAutoSave(0);
        return;
      }

      const addHostBtn = e.target.closest('[data-add-dl-host]');
      if (addHostBtn) {
        const grp = state.formDownloadGroups[Number(addHostBtn.dataset.addDlHost)];
        const hostName = addHostBtn.dataset.hostName || '';
        if (grp && hostName) {
          grp.links = grp.links || [];
          const existingEmpty = grp.links.findIndex(
            (l) => String(l.label || '').toLowerCase() === hostName.toLowerCase() && !String(l.url || '').trim()
          );
          if (existingEmpty === -1) {
            grp.links.push({ label: hostName, url: '' });
            renderFormDownloadGroups();
          }
          const cardEl = $('downloadGroupsList')?.querySelector(`[data-dl-group-idx="${addHostBtn.dataset.addDlHost}"]`);
          const targetIdx = existingEmpty !== -1 ? existingEmpty : grp.links.length - 1;
          cardEl?.querySelector(`[data-dl-l="${targetIdx}"][data-dl-link-field="url"]`)?.focus();
        }
        return;
      }

      const addLinkBtn = e.target.closest('[data-add-dl-link]');
      if (addLinkBtn) {
        const grp = state.formDownloadGroups[Number(addLinkBtn.dataset.addDlLink)];
        if (grp) {
          grp.links = grp.links || [];
          grp.links.push({ label: '', url: '' });
          renderFormDownloadGroups();
        }
        return;
      }

      const removeLinkBtn = e.target.closest('[data-remove-dl-link]');
      if (removeLinkBtn) {
        const [gIdxStr, lIdxStr] = removeLinkBtn.dataset.removeDlLink.split(':');
        const grp = state.formDownloadGroups[Number(gIdxStr)];
        if (grp && Array.isArray(grp.links)) {
          grp.links.splice(Number(lIdxStr), 1);
          renderFormDownloadGroups();
          scheduleAutoSave(0);
        }
      }
    });

    // Extra links
    $('addExtraLinkBtn').addEventListener('click', () => {
      state.formExtraLinks.push({ label: '', url: '' });
      renderFormExtraLinks();
    });
    $('extraLinksList').addEventListener('input', (e) => {
      const idx = e.target.dataset.extraIdx;
      const field = e.target.dataset.extraField;
      if (idx !== undefined && field) {
        state.formExtraLinks[Number(idx)][field] = e.target.value;
        scheduleAutoSave(450);
      }
    });
    $('extraLinksList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-extra]');
      if (!btn) return;
      state.formExtraLinks.splice(Number(btn.dataset.removeExtra), 1);
      renderFormExtraLinks();
      scheduleAutoSave(0);
    });

    // Cover image upload / drag & drop / inline pan / URL / paste / crop editor
    const dropzone = $('coverDropzone');
    let inlinePanState = null;

    dropzone.addEventListener('mouseenter', () => {
      if (!sanitizeCoverMediaUrl(state.formCoverImage)) return;
      scheduleHoverCoverVideo(dropzone, () => state.formVideos);
    });
    dropzone.addEventListener('mouseleave', () => {
      if (activeHoverVideoContainer === dropzone || pendingHoverVideoContainer === dropzone) {
        stopHoverCoverVideo();
      }
    });

    dropzone.addEventListener('pointerdown', (e) => {
      if (!sanitizeCoverMediaUrl(state.formCoverImage)) return;
      if (e.button !== 0 || e.target.closest('#coverOverlayActions')) return;
      stopHoverCoverVideo();
      e.preventDefault();
      try { window.getSelection?.()?.removeAllRanges(); } catch {}
      inlinePanState = {
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startX: state.formCoverTransform.x,
        startY: state.formCoverTransform.y,
        moved: false,
      };
      dropzone.classList.add('is-panning');
      try {
        dropzone.setPointerCapture(e.pointerId);
      } catch {}
    });

    dropzone.addEventListener('pointermove', (e) => {
      if (!inlinePanState) return;
      const dx = e.clientX - inlinePanState.startClientX;
      const dy = e.clientY - inlinePanState.startClientY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) inlinePanState.moved = true;
      const rect = dropzone.getBoundingClientRect();
      const sensX = Math.max(80, rect.width * 0.65);
      const sensY = Math.max(60, rect.height * 0.65);
      state.formCoverTransform = normalizeCoverTransform({
        x: inlinePanState.startX - (dx / sensX) * 100,
        y: inlinePanState.startY - (dy / sensY) * 100,
        zoom: state.formCoverTransform.zoom,
      });
      const activeCoverEl = isVideoCoverSrc(state.formCoverImage) ? $('coverPreviewVideo') : $('coverPreviewImg');
      applyCoverTransformToEl(activeCoverEl, state.formCoverTransform);
    });

    const endInlinePan = () => {
      if (!inlinePanState) return;
      const wasMoved = inlinePanState.moved;
      inlinePanState = null;
      dropzone.classList.remove('is-panning');
      if (wasMoved) {
        scheduleAutoSave(120);
      }
    };
    dropzone.addEventListener('pointerup', endInlinePan);
    dropzone.addEventListener('pointercancel', endInlinePan);

    dropzone.addEventListener('click', (e) => {
      stopHoverCoverVideo();
      if (e.target.closest('#coverOverlayActions')) return;
      if (sanitizeCoverMediaUrl(state.formCoverImage)) return;
      $('coverFileInput').click();
    });
    $('editCoverBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      stopHoverCoverVideo();
      openCoverEditorModal('pan');
    });
    $('changeCoverBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      $('coverFileInput').click();
    });
    $('removeCoverBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      state.formCoverImage = '';
      state.formCoverTransform = { ...DEFAULT_COVER_TRANSFORM };
      $('coverUrlInput').value = '';
      renderCoverPreview();
      scheduleAutoSave(0);
    });
    $('coverFileInput').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        state.formCoverImage = await fileToCoverMediaDataUrl(file);
        state.formCoverTransform = { ...DEFAULT_COVER_TRANSFORM };
        $('coverUrlInput').value = '';
        renderCoverPreview();
        scheduleAutoSave(0);
      } catch (err) {
        showToast(err.message, 'error');
      }
      e.target.value = '';
    });

    bindMediaDropzone(dropzone, { allowVideo: true, multiple: false, preserveOriginal: true }, (result, extracted) => {
      if (result.sawUnsupportedVideo && result.items.length === 0) {
        showToast('Link YouTube/Vimeo không làm <video> bìa trực tiếp được. Hãy kéo ảnh hoặc link video (.mp4/.webm).', 'error');
        return;
      }
      const picked = result.items[0];
      if (!picked) {
        showToast('Không thể lấy ảnh từ trang web này. Hãy thử chuột phải "Sao chép hình ảnh" rồi nhấn Ctrl+V.', 'error');
        return;
      }
      state.formCoverImage = picked.src;
      state.formCoverTransform = { ...DEFAULT_COVER_TRANSFORM };
      $('coverUrlInput').value = /^https?:/i.test(picked.src) ? picked.src : '';
      renderCoverPreview();
      scheduleAutoSave(0);
      if (extracted.files.length === 0) {
        showToast(
          picked.fetchedLocally ? 'Đã tải & tối ưu ảnh bìa từ web!' : 'Đã gắn link ảnh bìa từ web!',
          'success'
        );
      }
    });

    $('applyCoverUrlBtn').addEventListener('click', () => {
      const rawInput = $('coverUrlInput').value.trim();
      const parsedVideo = parseVideoSource(rawInput);
      if (parsedVideo && (parsedVideo.kind === 'youtube' || parsedVideo.kind === 'vimeo')) {
        showToast('Link YouTube/Vimeo không làm <video> bìa trực tiếp được. Hãy dùng file video tải lên hoặc link trực tiếp (.mp4/.webm).', 'error');
        return;
      }
      const url = sanitizeCoverMediaUrl(rawInput);
      if (!url) {
        showToast('URL ảnh hoặc video không hợp lệ.', 'error');
        return;
      }
      state.formCoverImage = url;
      state.formCoverTransform = { ...DEFAULT_COVER_TRANSFORM };
      renderCoverPreview();
      scheduleAutoSave(0);
    });

    // ---------- Cover Editor & Cropper Modal ----------
    const coverEditorState = {
      tab: 'pan',
      pan: { ...DEFAULT_COVER_TRANSFORM },
      cropImg: null,
      cropCorsBlocked: false,
      rotate: 0,
      flipX: false,
      aspectRatio: 'free',
      stageW: 0,
      stageH: 0,
      box: { x: 0, y: 0, w: 0, h: 0 },
    };

    function parseAspectRatioValue(ratioStr) {
      if (!ratioStr || ratioStr === 'free') return 0;
      const parts = ratioStr.split('/').map(Number);
      if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) return parts[0] / parts[1];
      return 0;
    }

    function syncPanEditorUi() {
      const p = coverEditorState.pan;
      applyCoverTransformToEl($('coverPanImg'), p);
      applyCoverTransformToEl($('coverPanVideo'), p);
      $('coverPanXSlider').value = String(Math.round(p.x));
      $('coverPanYSlider').value = String(Math.round(p.y));
      $('coverZoomSlider').value = String(Math.round(p.zoom * 100));
      $('coverPanXVal').textContent = `${Math.round(p.x)}%`;
      $('coverPanYVal').textContent = `${Math.round(p.y)}%`;
      $('coverZoomVal').textContent = `${Math.round(p.zoom * 100)}%`;
    }

    function getRotatedDimensions() {
      const img = coverEditorState.cropImg;
      if (!img) return { w: 0, h: 0 };
      const swapped = coverEditorState.rotate % 180 !== 0;
      return {
        w: swapped ? img.naturalHeight : img.naturalWidth,
        h: swapped ? img.naturalWidth : img.naturalHeight,
      };
    }

    function resetCropBoxToRatio(preserveCenter = false) {
      const { stageW, stageH, aspectRatio } = coverEditorState;
      if (!stageW || !stageH) return;
      const ar = parseAspectRatioValue(aspectRatio);
      let w = stageW * 0.86;
      let h = stageH * 0.86;
      if (ar > 0) {
        if (w / h > ar) {
          w = h * ar;
        } else {
          h = w / ar;
        }
      }
      w = Math.max(32, Math.min(stageW, Math.round(w)));
      h = Math.max(32, Math.min(stageH, Math.round(h)));
      let x = Math.round((stageW - w) / 2);
      let y = Math.round((stageH - h) / 2);
      if (preserveCenter && coverEditorState.box.w > 0) {
        const cx = coverEditorState.box.x + coverEditorState.box.w / 2;
        const cy = coverEditorState.box.y + coverEditorState.box.h / 2;
        x = Math.max(0, Math.min(stageW - w, Math.round(cx - w / 2)));
        y = Math.max(0, Math.min(stageH - h, Math.round(cy - h / 2)));
      }
      coverEditorState.box = { x, y, w, h };
      renderCropBoxUi();
    }

    function renderCropBoxUi() {
      const boxEl = $('coverCropBox');
      const { stageW, stageH, box } = coverEditorState;
      if (!stageW || !stageH || !coverEditorState.cropImg) {
        boxEl.hidden = true;
        return;
      }
      boxEl.hidden = false;
      boxEl.style.left = `${box.x}px`;
      boxEl.style.top = `${box.y}px`;
      boxEl.style.width = `${box.w}px`;
      boxEl.style.height = `${box.h}px`;

      const { w: natW, h: natH } = getRotatedDimensions();
      const outW = Math.max(1, Math.round((box.w / stageW) * natW));
      const outH = Math.max(1, Math.round((box.h / stageH) * natH));
      $('cropDimBadge').textContent = `${outW} × ${outH} px`;
    }

    function renderCropStageCanvas() {
      const img = coverEditorState.cropImg;
      const canvas = $('coverCropCanvas');
      if (!img || !img.naturalWidth) return;
      const { w: natW, h: natH } = getRotatedDimensions();
      const maxW = Math.min(720, Math.max(320, (document.querySelector('#coverCropPanel .cover-crop-stage-wrap')?.clientWidth || 720) - 36));
      const maxH = 380;
      const scale = Math.min(maxW / natW, maxH / natH, 1);
      const dispW = Math.max(120, Math.round(natW * scale));
      const dispH = Math.max(90, Math.round(natH * scale));

      canvas.width = dispW;
      canvas.height = dispH;
      canvas.style.width = `${dispW}px`;
      canvas.style.height = `${dispH}px`;

      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, dispW, dispH);
      ctx.save();
      ctx.translate(dispW / 2, dispH / 2);
      ctx.rotate((coverEditorState.rotate * Math.PI) / 180);
      if (coverEditorState.flipX) ctx.scale(-1, 1);
      const drawW = coverEditorState.rotate % 180 !== 0 ? dispH : dispW;
      const drawH = coverEditorState.rotate % 180 !== 0 ? dispW : dispH;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      coverEditorState.stageW = dispW;
      coverEditorState.stageH = dispH;
      resetCropBoxToRatio(false);
    }

    function loadImageForCropStage(src) {
      coverEditorState.cropImg = null;
      coverEditorState.cropCorsBlocked = false;
      $('cropCorsHint').textContent = 'Đang tải ảnh để cắt...';
      const tryLoad = (useCors) => {
        const img = new Image();
        if (useCors) img.crossOrigin = 'anonymous';
        img.onload = () => {
          coverEditorState.cropImg = img;
          coverEditorState.cropCorsBlocked = !useCors && /^https?:/i.test(src);
          if (isGifImageSrc(state.formCoverImage)) {
            $('cropCorsHint').textContent =
              'Ảnh bìa là GIF động: khi không xoay/lật, cắt khung sẽ tự căn vị trí & thu phóng để GIỮ NGUYÊN chuyển động GIF!';
          } else {
            $('cropCorsHint').textContent = coverEditorState.cropCorsBlocked
              ? 'Lưu ý: Ảnh từ URL ngoài này có thể bị server chặn xuất cắt. Bạn vẫn có thể kéo cắt thử hoặc dùng tab Kéo vị trí & Thu phóng!'
              : 'Kéo bên trong khung để di chuyển vùng cắt hoặc kéo 8 chấm góc/cạnh để thay đổi kích thước.';
          }
          renderCropStageCanvas();
        };
        img.onerror = () => {
          if (useCors) {
            tryLoad(false);
          } else {
            $('cropCorsHint').textContent = 'Không thể tải ảnh vào trình cắt. Hãy dùng tab "Kéo vị trí & Thu phóng".';
          }
        };
        img.src = resolveRenderableImageSrc(src);
      };
      tryLoad(/^https?:/i.test(src));
    }

    function switchCoverEditorTab(tabName) {
      const isVidCover = isVideoCoverSrc(state.formCoverImage);
      coverEditorState.tab = !isVidCover && tabName === 'crop' ? 'crop' : 'pan';
      if (isVidCover && tabName === 'crop') {
        showToast('Video bìa chỉ hỗ trợ kéo vị trí & thu phóng (không cắt khung file video).', 'info');
      }
      document.querySelectorAll('.cover-editor-tab').forEach((btn) => {
        const active = btn.dataset.coverTab === coverEditorState.tab;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      $('coverPanPanel').hidden = coverEditorState.tab !== 'pan';
      $('coverCropPanel').hidden = coverEditorState.tab !== 'crop';
      $('applyCoverEditorBtn').textContent =
        coverEditorState.tab === 'crop' ? '✂ Cắt & Lưu ảnh bìa' : '✓ Áp dụng vị trí';
      if (coverEditorState.tab === 'crop') {
        if (!coverEditorState.cropImg && state.formCoverImage) {
          loadImageForCropStage(state.formCoverImage);
        } else if (coverEditorState.cropImg) {
          requestAnimationFrame(() => renderCropStageCanvas());
        }
      }
    }

    function openCoverEditorModal(initialTab = 'pan') {
      const safe = sanitizeCoverMediaUrl(state.formCoverImage);
      if (!safe) {
        showToast('Chưa có ảnh hoặc video bìa để chỉnh sửa.', 'error');
        return;
      }
      coverEditorState.pan = normalizeCoverTransform(state.formCoverTransform);
      coverEditorState.rotate = 0;
      coverEditorState.flipX = false;
      coverEditorState.aspectRatio = 'free';
      coverEditorState.cropImg = null;
      document.querySelectorAll('#cropRatioGroup [data-crop-ratio]').forEach((b) => {
        b.classList.toggle('active', b.dataset.cropRatio === 'free');
      });

      const panImg = $('coverPanImg');
      const panVideo = $('coverPanVideo');
      const isVid = isVideoCoverSrc(safe);
      if (isVid && panVideo) {
        panImg.removeAttribute('src');
        panImg.hidden = true;
        panVideo.src = resolveRenderableImageSrc(safe);
        panVideo.hidden = false;
        bindPingPongVideo(panVideo);
        panVideo.play?.().catch(() => {});
      } else {
        clearVideoEl(panVideo);
        panImg.src = resolveRenderableImageSrc(safe);
        panImg.hidden = false;
      }
      const cropTabBtn = document.querySelector('.cover-editor-tab[data-cover-tab="crop"]');
      if (cropTabBtn) cropTabBtn.hidden = isVid;
      syncPanEditorUi();
      $('coverEditorModalBackdrop').hidden = false;
      switchCoverEditorTab(isVid ? 'pan' : initialTab);
    }

    function closeCoverEditorModal() {
      $('coverEditorModalBackdrop').hidden = true;
      clearVideoEl($('coverPanVideo'));
    }

    $('closeCoverEditorBtn').addEventListener('click', closeCoverEditorModal);
    $('cancelCoverEditorBtn').addEventListener('click', closeCoverEditorModal);
    $('coverEditorModalBackdrop').addEventListener('click', (e) => {
      if (e.target === $('coverEditorModalBackdrop')) closeCoverEditorModal();
    });

    document.querySelectorAll('.cover-editor-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchCoverEditorTab(btn.dataset.coverTab));
    });

    // Pan mode controls
    document.querySelectorAll('[data-pan-ratio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-pan-ratio]').forEach((b) => b.classList.toggle('active', b === btn));
        const ratio = btn.dataset.panRatio;
        const stage = $('coverPanStage');
        stage.style.aspectRatio = ratio.replace('/', ' / ');
        stage.style.maxWidth = ratio === '3/4' ? '300px' : ratio === '1/1' ? '390px' : '560px';
      });
    });

    document.querySelectorAll('[data-pan-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.panPreset;
        if (preset === 'top') { coverEditorState.pan.x = 50; coverEditorState.pan.y = 0; }
        else if (preset === 'bottom') { coverEditorState.pan.x = 50; coverEditorState.pan.y = 100; }
        else { coverEditorState.pan.x = 50; coverEditorState.pan.y = 50; }
        syncPanEditorUi();
      });
    });

    $('resetPanBtn').addEventListener('click', () => {
      coverEditorState.pan = { ...DEFAULT_COVER_TRANSFORM };
      syncPanEditorUi();
    });

    $('coverPanXSlider').addEventListener('input', (e) => {
      coverEditorState.pan.x = clampNumber(e.target.value, 0, 100, 50);
      syncPanEditorUi();
    });
    $('coverPanYSlider').addEventListener('input', (e) => {
      coverEditorState.pan.y = clampNumber(e.target.value, 0, 100, 50);
      syncPanEditorUi();
    });
    $('coverZoomSlider').addEventListener('input', (e) => {
      coverEditorState.pan.zoom = clampNumber(Number(e.target.value) / 100, 1, 2.5, 1);
      syncPanEditorUi();
    });

    // Pointer drag on Pan Stage
    (() => {
      const stage = $('coverPanStage');
      let drag = null;
      stage.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        try { window.getSelection?.()?.removeAllRanges(); } catch {}
        drag = {
          startClientX: e.clientX,
          startClientY: e.clientY,
          startX: coverEditorState.pan.x,
          startY: coverEditorState.pan.y,
        };
        stage.classList.add('is-dragging');
        try { stage.setPointerCapture(e.pointerId); } catch {}
      });
      stage.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const rect = stage.getBoundingClientRect();
        const sensX = Math.max(90, rect.width * 0.7);
        const sensY = Math.max(70, rect.height * 0.7);
        coverEditorState.pan.x = Math.round(clampNumber(drag.startX - ((e.clientX - drag.startClientX) / sensX) * 100, 0, 100, 50));
        coverEditorState.pan.y = Math.round(clampNumber(drag.startY - ((e.clientY - drag.startClientY) / sensY) * 100, 0, 100, 50));
        syncPanEditorUi();
      });
      const stopDrag = () => {
        if (!drag) return;
        drag = null;
        stage.classList.remove('is-dragging');
      };
      stage.addEventListener('pointerup', stopDrag);
      stage.addEventListener('pointercancel', stopDrag);
    })();

    // Crop mode controls (aspect ratios, rotate, flip, reset, box drag & 8 handles)
    document.querySelectorAll('#cropRatioGroup [data-crop-ratio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#cropRatioGroup [data-crop-ratio]').forEach((b) => b.classList.toggle('active', b === btn));
        coverEditorState.aspectRatio = btn.dataset.cropRatio;
        resetCropBoxToRatio(true);
      });
    });

    $('cropRotateLeftBtn').addEventListener('click', () => {
      coverEditorState.rotate = (coverEditorState.rotate + 270) % 360;
      renderCropStageCanvas();
    });
    $('cropRotateRightBtn').addEventListener('click', () => {
      coverEditorState.rotate = (coverEditorState.rotate + 90) % 360;
      renderCropStageCanvas();
    });
    $('cropFlipXBtn').addEventListener('click', () => {
      coverEditorState.flipX = !coverEditorState.flipX;
      renderCropStageCanvas();
    });
    $('cropResetBtn').addEventListener('click', () => {
      coverEditorState.rotate = 0;
      coverEditorState.flipX = false;
      coverEditorState.aspectRatio = 'free';
      document.querySelectorAll('#cropRatioGroup [data-crop-ratio]').forEach((b) => {
        b.classList.toggle('active', b.dataset.cropRatio === 'free');
      });
      renderCropStageCanvas();
    });

    (() => {
      const stage = $('coverCropStage');
      let act = null;
      stage.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || coverEditorState.tab !== 'crop') return;
        const handleEl = e.target.closest('.crop-handle');
        const boxEl = e.target.closest('#coverCropBox');
        if (!handleEl && !boxEl) return;
        e.preventDefault();
        try { window.getSelection?.()?.removeAllRanges(); } catch {}
        act = {
          mode: handleEl ? handleEl.dataset.handle : 'move',
          startClientX: e.clientX,
          startClientY: e.clientY,
          startBox: { ...coverEditorState.box },
        };
        try { stage.setPointerCapture(e.pointerId); } catch {}
      });

      stage.addEventListener('pointermove', (e) => {
        if (!act) return;
        const dx = e.clientX - act.startClientX;
        const dy = e.clientY - act.startClientY;
        const { stageW, stageH, aspectRatio } = coverEditorState;
        const ar = parseAspectRatioValue(aspectRatio);
        const minSize = 28;
        const sb = act.startBox;
        let { x, y, w, h } = sb;

        if (act.mode === 'move') {
          x = clampNumber(sb.x + dx, 0, stageW - sb.w, sb.x);
          y = clampNumber(sb.y + dy, 0, stageH - sb.h, sb.y);
        } else {
          const right = sb.x + sb.w;
          const bottom = sb.y + sb.h;
          const hasW = act.mode.includes('w');
          const hasE = act.mode.includes('e');
          const hasN = act.mode.includes('n');
          const hasS = act.mode.includes('s');

          if (hasW) {
            const newX = clampNumber(sb.x + dx, 0, right - minSize, sb.x);
            w = right - newX;
            x = newX;
          } else if (hasE) {
            w = clampNumber(sb.w + dx, minSize, stageW - sb.x, sb.w);
          }

          if (hasN) {
            const newY = clampNumber(sb.y + dy, 0, bottom - minSize, sb.y);
            h = bottom - newY;
            y = newY;
          } else if (hasS) {
            h = clampNumber(sb.h + dy, minSize, stageH - sb.y, sb.h);
          }

          if (ar > 0) {
            if ((hasW || hasE) && !(hasN || hasS)) {
              h = w / ar;
              y = Math.max(0, Math.min(stageH - h, sb.y + (sb.h - h) / 2));
              if (y + h > stageH) {
                h = stageH - y;
                w = h * ar;
              }
            } else {
              w = h * ar;
              if (hasW) {
                x = right - w;
                if (x < 0) {
                  x = 0;
                  w = right;
                  h = w / ar;
                  if (hasN) y = bottom - h;
                }
              } else if (x + w > stageW) {
                w = stageW - x;
                h = w / ar;
                if (hasN) y = bottom - h;
              }
            }
          }
        }

        coverEditorState.box = {
          x: Math.round(x),
          y: Math.round(y),
          w: Math.max(minSize, Math.round(w)),
          h: Math.max(minSize, Math.round(h)),
        };
        renderCropBoxUi();
      });

      const stopCropAct = () => {
        act = null;
      };
      stage.addEventListener('pointerup', stopCropAct);
      stage.addEventListener('pointercancel', stopCropAct);
    })();

    $('applyCoverEditorBtn').addEventListener('click', () => {
      if (coverEditorState.tab === 'pan') {
        state.formCoverTransform = normalizeCoverTransform(coverEditorState.pan);
        renderCoverPreview();
        scheduleAutoSave(0);
        closeCoverEditorModal();
        showToast('Đã cập nhật vị trí & thu phóng ảnh bìa!', 'success');
        return;
      }

      const img = coverEditorState.cropImg;
      const { stageW, stageH, box } = coverEditorState;
      if (!img || !stageW || !stageH || box.w < 10 || box.h < 10) {
        showToast('Vùng cắt không hợp lệ.', 'error');
        return;
      }

      // Preserve animated GIF when no rotation/flip is applied by converting crop box into pan+zoom
      if (isGifImageSrc(state.formCoverImage) && coverEditorState.rotate === 0 && !coverEditorState.flipX) {
        const cxPct = Math.round(clampNumber(((box.x + box.w / 2) / stageW) * 100, 0, 100, 50));
        const cyPct = Math.round(clampNumber(((box.y + box.h / 2) / stageH) * 100, 0, 100, 50));
        const zoomRatio = clampNumber(Math.min(stageW / box.w, stageH / box.h), 1, 2.5, 1);
        state.formCoverTransform = normalizeCoverTransform({
          x: cxPct,
          y: cyPct,
          zoom: Math.round(zoomRatio * 20) / 20,
        });
        renderCoverPreview();
        scheduleAutoSave(0);
        closeCoverEditorModal();
        showToast('Đã căn khung GIF động (giữ nguyên chuyển động)!', 'success');
        return;
      }

      try {
        const { w: natW, h: natH } = getRotatedDimensions();
        const rotCanvas = document.createElement('canvas');
        rotCanvas.width = natW;
        rotCanvas.height = natH;
        const rCtx = rotCanvas.getContext('2d');
        rCtx.translate(natW / 2, natH / 2);
        rCtx.rotate((coverEditorState.rotate * Math.PI) / 180);
        if (coverEditorState.flipX) rCtx.scale(-1, 1);
        rCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

        const sx = Math.max(0, Math.round((box.x / stageW) * natW));
        const sy = Math.max(0, Math.round((box.y / stageH) * natH));
        const sw = Math.max(1, Math.min(natW - sx, Math.round((box.w / stageW) * natW)));
        const sh = Math.max(1, Math.min(natH - sy, Math.round((box.h / stageH) * natH)));

        const maxOutW = 1440;
        let outW = sw;
        let outH = sh;
        if (outW > maxOutW) {
          outH = Math.round((outH * maxOutW) / outW);
          outW = maxOutW;
        }

        const outCanvas = document.createElement('canvas');
        outCanvas.width = outW;
        outCanvas.height = outH;
        const oCtx = outCanvas.getContext('2d');
        oCtx.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

        let croppedDataUrl = '';
        try {
          croppedDataUrl = outCanvas.toDataURL('image/webp', 0.88);
          if (!croppedDataUrl.startsWith('data:image/webp')) {
            croppedDataUrl = outCanvas.toDataURL('image/jpeg', 0.88);
          }
        } catch {
          croppedDataUrl = outCanvas.toDataURL('image/jpeg', 0.88);
        }

        state.formCoverImage = croppedDataUrl;
        state.formCoverTransform = { ...DEFAULT_COVER_TRANSFORM };
        $('coverUrlInput').value = '';
        renderCoverPreview();
        scheduleAutoSave(0);
        closeCoverEditorModal();
        showToast(`Đã cắt ảnh bìa (${outW}×${outH}px)!`, 'success');
      } catch {
        showToast(
          'Server ảnh URL này chặn cắt trực tiếp (CORS). Hãy dùng tab "Kéo vị trí & Thu phóng" hoặc tải/dán ảnh từ máy!',
          'error'
        );
      }
    });

    // Paste image from clipboard (Admin only: Game Modal, Photo Modal, or active Gallery section)
    document.addEventListener('paste', async (e) => {
      if (!isAdminMode()) return;
      const clipboardFiles = [];
      const items = e.clipboardData?.items;
      if (items) {
        for (const item of items) {
          if (item.type.startsWith('image/')) {
            const f = item.getAsFile();
            if (f) clipboardFiles.push(f);
          }
        }
      }
      if (clipboardFiles.length === 0 && e.clipboardData?.files?.length) {
        for (const f of e.clipboardData.files) {
          if (f && (f.type.startsWith('image/') || /\.gif$/i.test(f.name || '') || isVideoFile(f))) {
            clipboardFiles.push(f);
          }
        }
      }
      for (const file of clipboardFiles) {
        if (!file) break;

        if (isModalOpen('gameModalBackdrop')) {
          e.preventDefault();
          try {
            if (isVideoFile(file)) {
              const videoUrl = (await uploadMediaFileToVault(file)) || (await fileToVideoDataUrl(file));
              state.formCoverImage = videoUrl;
              state.formCoverTransform = { ...DEFAULT_COVER_TRANSFORM };
              $('coverUrlInput').value = '';
              renderCoverPreview();
              scheduleAutoSave(0);
              showToast('Đã dán video bìa từ clipboard!', 'success');
              break;
            }
            const dataUrl = await fileToGameMediaSrc(file);
            if (!state.formCoverImage) {
              state.formCoverImage = dataUrl;
              state.formCoverTransform = { ...DEFAULT_COVER_TRANSFORM };
              renderCoverPreview();
              scheduleAutoSave(0);
              showToast('Đã dán ảnh bìa chất lượng gốc từ clipboard!', 'success');
            } else {
              state.formGallery.push(dataUrl);
              renderFormGallery();
              scheduleAutoSave(0);
              showToast('Đã thêm ảnh chất lượng gốc vào mục ảnh game!', 'success');
            }
          } catch (err) {
            showToast(err.message, 'error');
          }
          break;
        }

        if (isModalOpen('bgSettingsModalBackdrop')) {
          e.preventDefault();
          try {
            const dataUrl = isVideoFile(file)
              ? await fileToCoverMediaDataUrl(file)
              : await fileToOptimizedDataUrl(file, 1920, 0.88);
            state.appearance.bgImage = dataUrl;
            const isAnim = isGifImageSrc(dataUrl) || isVideoCoverSrc(dataUrl);
            const autoNoBlurAnim = isAnim && state.appearance.bgBlur > 0;
            if (autoNoBlurAnim) state.appearance.bgBlur = 0;
            if ($('bgUrlInput')) $('bgUrlInput').value = '';
            applyAppAppearance();
            await saveAppAppearance();
            showToast(
              autoNoBlurAnim
                ? 'Đã dán hình/video nền động (tự tắt blur 0px & phát xuôi-ngược liền mạch)!'
                : 'Đã dán hình nền từ clipboard!',
              'success'
            );
          } catch (err) {
            showToast(err.message, 'error');
          }
          break;
        }

        if (isModalOpen('photoModalBackdrop')) {
          e.preventDefault();
          try {
            state.photoModalSrc = await fileToGameMediaSrc(file);
            $('photoUrlInput').value = '';
            updatePhotoModalPreview();
            showToast('Đã dán ảnh từ clipboard!', 'success');
          } catch (err) {
            showToast(err.message, 'error');
          }
          break;
        }

        if (state.activeSection === 'gallery' && !isModalOpen('detailModalBackdrop')) {
          e.preventDefault();
          await batchUploadGalleryFiles([file]);
          break;
        }
      }
    });

    // Gallery images in form + chip tag editor + title fonts + autocomplete + URL test + modal delete
    $('testGameUrlBtn')?.addEventListener('click', () => {
      inspectPrimaryGameUrl(true);
    });

    $('gameUrlInput').addEventListener('paste', (e) => {
      const clipText = e.clipboardData?.getData('text') || '';
      if (!clipText.trim()) return;
      const parsedGroups = parseBatchDownloadText(clipText);
      const totalLinks = parsedGroups.reduce((sum, g) => sum + g.links.length, 0);
      if (totalLinks > 1) {
        e.preventDefault();
        const firstUrl = parsedGroups[0]?.links[0]?.url || '';
        if (firstUrl) {
          $('gameUrlInput').value = firstUrl;
          lastSyncedPrimaryUrl = firstUrl;
        }
        applyAutoStatusAndLanguageForUrl();
        state.formDownloadGroups.push(...parsedGroups);
        renderFormDownloadGroups();
        updateTestGameUrlBtn();
        inspectPrimaryGameUrl(true);
        scheduleAutoSave(250);
        showToast(`Đã tự lọc & đưa ${totalLinks} link sang mục Download Về Máy!`, 'success');
        return;
      }
      setTimeout(() => {
        clearTimeout(urlSyncDebounceTimer);
        updateTestGameUrlBtn();
        syncPrimaryUrlToDownloadGroups({ showFeedback: true });
        inspectPrimaryGameUrl(true);
        scheduleAutoSave(250);
      }, 0);
    });

    $('gameUrlInput').addEventListener('input', () => {
      updateTestGameUrlBtn();
      updateAgvnPasswordVisibility(false);
      clearTimeout(urlSyncDebounceTimer);
      urlSyncDebounceTimer = setTimeout(() => {
        syncPrimaryUrlToDownloadGroups({ showFeedback: false });
      }, 220);
      scheduleInspectPrimaryUrl(450);
      scheduleAutoSave(400);
    });

    $('gameUrlInput').addEventListener('change', () => {
      clearTimeout(urlSyncDebounceTimer);
      updateTestGameUrlBtn();
      syncPrimaryUrlToDownloadGroups({ showFeedback: false });
      inspectPrimaryGameUrl(false);
    });

    $('gameTitleFontInput').addEventListener('change', (e) => {
      state.formTitleFont = e.target.value;
      renderTitleFontPicker();
      scheduleAutoSave(300);
    });
    $('titleFontChips')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-title-font]');
      if (!btn) return;
      state.formTitleFont = btn.dataset.titleFont;
      renderTitleFontPicker();
      scheduleAutoSave(300);
    });

    const gameTagsInput = $('gameTagsInput');
    const tagDropdown = $('tagAutocompleteDropdown');
    const tagEditorShell = $('tagEditorShell');

    tagEditorShell.addEventListener('click', (e) => {
      const rmBtn = e.target.closest('[data-remove-selected-tag]');
      if (rmBtn) {
        removeFormTag(Number(rmBtn.dataset.removeSelectedTag));
        gameTagsInput.focus();
        return;
      }
      if (e.target === tagEditorShell) {
        gameTagsInput.focus();
      }
    });

    $('clearAllTagsBtn').addEventListener('click', () => {
      state.formTags = [];
      gameTagsInput.value = '';
      hideTagAutocomplete();
      renderSelectedTagPills();
      refreshQuickTagActiveStates();
      scheduleAutoSave(300);
      gameTagsInput.focus();
    });

    let tagCatalogFilterTimer = null;
    $('tagCatalogFilterInput')?.addEventListener('input', (e) => {
      const val = e.target.value;
      clearTimeout(tagCatalogFilterTimer);
      if (!val.trim()) {
        state.tagCatalogFilter = '';
        quickTagsShowAll = false;
        renderQuickTagChips();
        return;
      }
      tagCatalogFilterTimer = setTimeout(() => {
        state.tagCatalogFilter = val;
        quickTagsShowAll = false;
        renderQuickTagChips();
      }, 80);
    });

    // Batch Paste & Auto-Filter Panel
    let currentBatchMatched = [];

    function renderBatchTagPreview() {
      const raw = $('batchTagTextarea').value;
      const preview = $('batchTagPreview');
      const applyBtn = $('applyBatchTagsBtn');
      if (!raw.trim()) {
        preview.hidden = true;
        currentBatchMatched = [];
        applyBtn.disabled = true;
        applyBtn.textContent = '✓ Thêm 0 tag khớp';
        return;
      }

      const { matched, skipped } = parseAndFilterBatchTags(raw);
      currentBatchMatched = matched;
      preview.hidden = false;

      const matchedWrap = $('batchMatchedWrap');
      const matchedList = $('batchMatchedList');
      if (matched.length > 0) {
        matchedWrap.hidden = false;
        $('batchMatchedCount').textContent = matched.length;
        matchedList.innerHTML = matched
          .map((t) => `<span class="batch-pill-matched">✓ ${escapeHtml(t)}</span>`)
          .join('');
      } else {
        matchedWrap.hidden = true;
        matchedList.innerHTML = '';
      }

      const skippedWrap = $('batchSkippedWrap');
      const skippedList = $('batchSkippedList');
      if (skipped.length > 0) {
        skippedWrap.hidden = false;
        $('batchSkippedCount').textContent = skipped.length;
        skippedList.innerHTML = skipped
          .map((t) => `<span class="batch-pill-skipped">${escapeHtml(t)}</span>`)
          .join('');
      } else {
        skippedWrap.hidden = true;
        skippedList.innerHTML = '';
      }

      applyBtn.disabled = matched.length === 0;
      applyBtn.textContent = `✓ Thêm ${matched.length} tag khớp`;
    }

    $('toggleBatchTagBtn').addEventListener('click', () => {
      const panel = $('batchTagPanel');
      panel.hidden = !panel.hidden;
      if (!panel.hidden) {
        renderBatchTagPreview();
        $('batchTagTextarea').focus();
      }
    });
    $('closeBatchTagBtn').addEventListener('click', () => {
      $('batchTagPanel').hidden = true;
    });
    $('clearBatchTagBtn').addEventListener('click', () => {
      $('batchTagTextarea').value = '';
      renderBatchTagPreview();
      $('batchTagTextarea').focus();
    });
    $('batchTagTextarea').addEventListener('input', renderBatchTagPreview);
    $('applyBatchTagsBtn').addEventListener('click', () => {
      if (currentBatchMatched.length === 0) return;
      let addedCount = 0;
      currentBatchMatched.forEach((tag) => {
        if (addFormTag(tag, false)) addedCount++;
      });
      if (addedCount > 0) scheduleAutoSave(0);
      $('batchTagTextarea').value = '';
      renderBatchTagPreview();
      $('batchTagPanel').hidden = true;
      showToast(
        addedCount > 0
          ? `Đã lọc & thêm ${addedCount} tag có sẵn trong web!`
          : 'Các tag khớp đều đã có sẵn trong danh sách.',
        'success'
      );
    });

    // Smart auto-filter when pasting a batch of tags directly into #gameTagsInput
    gameTagsInput.addEventListener('paste', (e) => {
      const pasted = e.clipboardData?.getData('text') || '';
      if (!/[,;\n|•]/.test(pasted)) return;
      e.preventDefault();
      const { matched, skipped } = parseAndFilterBatchTags(pasted);
      let addedCount = 0;
      matched.forEach((tag) => {
        if (addFormTag(tag, false)) addedCount++;
      });
      if (addedCount > 0) scheduleAutoSave(0);
      hideTagAutocomplete();
      if (matched.length === 0) {
        showToast('Không có tag nào trong đoạn vừa dán khớp với bộ tag của web.', 'info');
      } else {
        const skipMsg = skipped.length > 0 ? ` (loại ${skipped.length} mục không có sẵn)` : '';
        showToast(`Đã lọc & thêm ${addedCount} tag có sẵn${skipMsg}!`, 'success');
      }
    });

    gameTagsInput.addEventListener('input', () => {
      const raw = gameTagsInput.value;
      if (raw.includes(',')) {
        const parts = raw.split(',');
        const completed = parts.slice(0, -1);
        completed.forEach((p) => addFormTag(p));
        gameTagsInput.value = parts[parts.length - 1].trimStart();
      }
      renderTagAutocomplete();
    });

    gameTagsInput.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && gameTagsInput.value === '' && state.formTags.length > 0) {
        removeFormTag(state.formTags.length - 1);
        return;
      }

      if (e.key === 'Enter' && !(e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        e.stopPropagation();
        suppressTagEnterSubmitUntil = Date.now() + 300;
        if (!tagDropdown.hidden && acCurrentMatches.length > 0 && acHighlightIndex >= 0 && acCurrentMatches[acHighlightIndex]) {
          applyAutocompleteSelection(acCurrentMatches[acHighlightIndex]);
        } else {
          const val = gameTagsInput.value.trim();
          if (val) {
            val.split(',').forEach((p) => addFormTag(p));
            gameTagsInput.value = '';
          }
          hideTagAutocomplete();
        }
        return;
      }

      if (tagDropdown.hidden || acCurrentMatches.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        acHighlightIndex = (acHighlightIndex + 1) % acCurrentMatches.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        acHighlightIndex = (acHighlightIndex - 1 + acCurrentMatches.length) % acCurrentMatches.length;
      } else if (e.key === 'Tab') {
        if (acHighlightIndex >= 0 && acCurrentMatches[acHighlightIndex]) {
          e.preventDefault();
          applyAutocompleteSelection(acCurrentMatches[acHighlightIndex]);
        }
        return;
      } else {
        return;
      }
      tagDropdown.querySelectorAll('.tag-ac-item').forEach((el, i) => {
        el.classList.toggle('highlighted', i === acHighlightIndex);
        if (i === acHighlightIndex) el.scrollIntoView({ block: 'nearest' });
      });
    });

    tagDropdown.addEventListener('mouseover', (e) => {
      const btn = e.target.closest('.tag-ac-item');
      if (!btn) return;
      const idx = Number(btn.dataset.acIndex);
      if (!Number.isFinite(idx) || idx === acHighlightIndex) return;
      acHighlightIndex = idx;
      tagDropdown.querySelectorAll('.tag-ac-item').forEach((el, i) => {
        el.classList.toggle('highlighted', i === acHighlightIndex);
      });
    });

    tagDropdown.addEventListener('mousedown', (e) => {
      const btn = e.target.closest('.tag-ac-item');
      if (!btn) return;
      e.preventDefault();
      const idx = Number(btn.dataset.acIndex);
      if (acCurrentMatches[idx]) {
        applyAutocompleteSelection(acCurrentMatches[idx]);
      }
    });

    document.addEventListener('click', (e) => {
      if (!tagDropdown.hidden && e.target !== gameTagsInput && !tagDropdown.contains(e.target)) {
        hideTagAutocomplete();
      }
    });

    $('toggleTagCatalogBtn')?.addEventListener('click', () => {
      const box = $('tagCatalogBox');
      if (!box) return;
      const isHidden = !box.hidden;
      box.hidden = isHidden;
      $('toggleTagCatalogBtn').textContent = isHidden ? 'Mở bộ 14 nhóm Tags ▼' : 'Thu gọn bộ tag ▲';
      if (!isHidden) {
        renderQuickTagChips();
      }
    });

    $('tagCatTabs')?.addEventListener('click', (e) => {
      const tab = e.target.closest('button[data-tag-cat]');
      if (!tab) return;
      activeTagCategory = tab.dataset.tagCat;
      quickTagsShowAll = false;
      state.tagCatalogFilter = '';
      if ($('tagCatalogFilterInput')) $('tagCatalogFilterInput').value = '';
      renderQuickTagChips();
    });

    $('quickTagChips')?.addEventListener('click', (e) => {
      const moreBtn = e.target.closest('button[data-show-all-quick-tags]');
      if (moreBtn) {
        quickTagsShowAll = true;
        renderQuickTagChips();
        return;
      }
      const btn = e.target.closest('button[data-quick-tag]');
      if (!btn) return;
      const tag = btn.dataset.quickTag;
      const idx = state.formTags.findIndex((t) => t.toLowerCase() === tag.toLowerCase());
      if (idx >= 0) removeFormTag(idx);
      else addFormTag(tag);
      hideTagAutocomplete();
    });

    $('deleteFromModalBtn').addEventListener('click', async () => {
      const id = $('gameIdInput').value;
      if (!id) return;
      const game = state.games.find((g) => g.id === id);
      if (!game) return;
      if (!confirm(`Bạn có chắc muốn xóa "${game.title}" khỏi kho?`)) return;
      clearTimeout(autoSaveTimer);
      clearTimeout(urlSyncDebounceTimer);
      lastSyncedPrimaryUrl = '';
      autoSaveTimer = null;
      await storage.remove(id);
      state.games = state.games.filter((g) => g.id !== id);
      markGamesDataDirty();
      $('gameModalBackdrop').hidden = true;
      if (state.activeDetailId === id) closeDetailModal();
      renderGames();
      if (state.activeSection === 'gallery') renderGallerySection();
      showToast(`Đã xóa "${game.title}"`, 'info');
    });

    $('addGalleryFilesBtn').addEventListener('click', () => $('galleryFilesInput').click());
    $('clearFormGalleryBtn').addEventListener('click', () => {
      if (state.formGallery.length === 0) return;
      if (!confirm(`Xóa toàn bộ ${state.formGallery.length} ảnh đi kèm của game này?`)) return;
      state.formGallery = [];
      renderFormGallery();
      scheduleAutoSave(0);
    });

    async function addFilesToFormGallery(fileList) {
      const files = Array.from(fileList || []).filter((f) => isDroppedImageFile(f));
      const addedUrls = [];
      let lastErrMsg = '';
      for (const file of files) {
        try {
          const src = await fileToGameMediaSrc(file);
          state.formGallery.push(src);
          addedUrls.push(src);
        } catch (err) {
          if (err?.message) lastErrMsg = err.message;
        }
      }
      if (addedUrls.length > 0) {
        renderFormGallery();
        scheduleAutoSave(0);
        showToast(`Đã thêm ${addedUrls.length} ảnh đi kèm chất lượng gốc!`, 'success');
      } else if (lastErrMsg) {
        showToast(lastErrMsg, 'error');
      }
    }

    $('galleryFilesInput').addEventListener('change', async (e) => {
      await addFilesToFormGallery(e.target.files);
      e.target.value = '';
    });

    const formGalleryEl = $('formGalleryGrid');
    bindMediaDropzone(formGalleryEl, { allowVideo: false, multiple: true, preserveOriginal: true }, (result, extracted) => {
      if (result.items.length === 0) {
        showToast('Không tải được ảnh đi kèm từ nội dung đã kéo.', 'error');
        return;
      }
      const addedUrls = result.items.map((item) => item.src);
      state.formGallery.push(...addedUrls);
      renderFormGallery();
      scheduleAutoSave(0);
      const fromWeb = extracted.files.length === 0;
      showToast(
        fromWeb
          ? `Đã thêm ${addedUrls.length} ảnh đi kèm từ web!`
          : `Đã thêm ${addedUrls.length} ảnh đi kèm!`,
        'success'
      );
    });

    $('addGalleryUrlBtn').addEventListener('click', () => {
      $('galleryUrlRow').hidden = !$('galleryUrlRow').hidden;
      if (!$('galleryUrlRow').hidden) $('galleryUrlInput').focus();
    });
    $('confirmGalleryUrlBtn').addEventListener('click', () => {
      const url = sanitizeUrl($('galleryUrlInput').value, true);
      if (!url) {
        showToast('URL ảnh không hợp lệ.', 'error');
        return;
      }
      state.formGallery.push(url);
      $('galleryUrlInput').value = '';
      $('galleryUrlRow').hidden = true;
      renderFormGallery();
      scheduleAutoSave(0);
    });
    formGalleryEl.addEventListener('click', (e) => {
      const zoomEl = e.target.closest('[data-zoom-gallery]');
      if (zoomEl) {
        const idx = Number(zoomEl.dataset.zoomGallery);
        const items = state.formGallery.map((src, i) => ({
          src,
          caption: `${$('gameTitleInput').value.trim() || 'Game'} — Ảnh đi kèm #${i + 1}`,
          subCaption: 'Xem trước trong trình chỉnh sửa',
          gameId: null,
        }));
        openLightbox(items, idx, 'single');
        return;
      }

      const promoteBtn = e.target.closest('[data-promote-gallery]');
      if (promoteBtn) {
        const idx = Number(promoteBtn.dataset.promoteGallery);
        const chosen = state.formGallery[idx];
        if (!chosen) return;
        const oldCover = state.formCoverImage;
        state.formGallery.splice(idx, 1);
        if (oldCover) {
          if (isVideoCoverSrc(oldCover)) {
            const existsInVideos = state.formVideos.some((v) => v && v.url === oldCover);
            if (!existsInVideos) {
              state.formVideos.unshift({
                id: generateId(),
                title: 'Video bìa cũ',
                url: oldCover,
              });
              renderFormVideos();
            }
          } else {
            state.formGallery.splice(idx, 0, oldCover);
          }
        }
        state.formCoverImage = chosen;
        state.formCoverTransform = { ...DEFAULT_COVER_TRANSFORM };
        $('coverUrlInput').value = /^https?:/i.test(chosen) ? chosen : '';
        renderCoverPreview();
        renderFormGallery();
        scheduleAutoSave(0);
        showToast('Đã đặt làm ảnh bìa đại diện!', 'success');
        return;
      }

      const moveBtn = e.target.closest('[data-move-gallery]');
      if (moveBtn) {
        const idx = Number(moveBtn.dataset.moveGallery);
        const dir = Number(moveBtn.dataset.dir);
        const targetIdx = idx + dir;
        if (targetIdx < 0 || targetIdx >= state.formGallery.length) return;
        const temp = state.formGallery[idx];
        state.formGallery[idx] = state.formGallery[targetIdx];
        state.formGallery[targetIdx] = temp;
        renderFormGallery();
        scheduleAutoSave(0);
        return;
      }

      const removeBtn = e.target.closest('[data-remove-gallery]');
      if (removeBtn) {
        state.formGallery.splice(Number(removeBtn.dataset.removeGallery), 1);
        renderFormGallery();
        scheduleAutoSave(0);
      }
    });

    // Gameplay Videos in Editor
    function addGameplayVideoFromUrlInput() {
      const input = $('gameplayVideoUrlInput');
      let raw = input.value.trim();
      if (!raw) return;
      if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
      const parsed = parseVideoSource(raw);
      if (!parsed) {
        showToast('Link video không hợp lệ (cần http:// hoặc https://).', 'error');
        return;
      }
      state.formVideos.push({
        id: generateId(),
        title: parsed.badge === 'YouTube' ? 'Gameplay YouTube' : 'Gameplay Video',
        url: parsed.src,
      });
      input.value = '';
      renderFormVideos();
      scheduleAutoSave(0);
      showToast('Đã thêm video gameplay!', 'success');
    }

    $('addGameplayVideoUrlBtn').addEventListener('click', addGameplayVideoFromUrlInput);
    $('gameplayVideoUrlInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !(e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        e.stopPropagation();
        suppressTagEnterSubmitUntil = Date.now() + 300;
        addGameplayVideoFromUrlInput();
      }
    });
    $('coverUrlInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !(e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        e.stopPropagation();
        suppressTagEnterSubmitUntil = Date.now() + 300;
        $('applyCoverUrlBtn').click();
      }
    });
    $('galleryUrlInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !(e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        e.stopPropagation();
        suppressTagEnterSubmitUntil = Date.now() + 300;
        $('confirmGalleryUrlBtn').click();
      }
    });
    $('tagCatalogFilterInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !(e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        e.stopPropagation();
        suppressTagEnterSubmitUntil = Date.now() + 300;
      }
    });

    $('addGameplayVideoFileBtn').addEventListener('click', () => $('gameplayVideoFileInput').click());
    $('gameplayVideoFileInput').addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      let added = 0;
      for (const file of files) {
        try {
          if (!file || !file.type.startsWith('video/')) {
            throw new Error('Tệp không phải định dạng video hợp lệ.');
          }
          if (file.size > MAX_HIGH_RES_IMAGE_BYTES) {
            throw new Error('Video vượt quá giới hạn 250MB.');
          }
          const mediaUrl = (await uploadMediaFileToVault(file)) || (await fileToVideoDataUrl(file));
          state.formVideos.push({
            id: generateId(),
            title: file.name.replace(/\.[^.]+$/, '') || 'Gameplay Video',
            url: mediaUrl,
          });
          added++;
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
      if (added > 0) {
        renderFormVideos();
        scheduleAutoSave(0);
        showToast(`Đã tải lên ${added} video gameplay!`, 'success');
      }
      e.target.value = '';
    });

    $('formVideosList').addEventListener('input', (e) => {
      const idx = e.target.dataset.videoTitleIdx;
      if (idx !== undefined) {
        state.formVideos[Number(idx)].title = e.target.value;
        scheduleAutoSave(450);
      }
    });

    $('formVideosList').addEventListener('click', (e) => {
      const promoteBtn = e.target.closest('[data-promote-video]');
      if (promoteBtn) {
        const idx = Number(promoteBtn.dataset.promoteVideo);
        const vid = state.formVideos[idx];
        const parsed = vid ? parseVideoSource(vid.url) : null;
        if (!parsed || (parsed.kind !== 'file' && parsed.kind !== 'direct')) {
          showToast('Chỉ video MP4/WebM/OGG/MOV tải lên hoặc link video trực tiếp mới đặt làm bìa chính được.', 'info');
          return;
        }
        state.formCoverImage = parsed.src;
        state.formCoverTransform = { ...DEFAULT_COVER_TRANSFORM };
        $('coverUrlInput').value = /^https?:/i.test(parsed.src) ? parsed.src : '';
        renderCoverPreview();
        scheduleAutoSave(0);
        showToast('Đã đặt video làm bìa đại diện chính!', 'success');
        return;
      }

      const rmBtn = e.target.closest('[data-remove-video]');
      if (!rmBtn) return;
      state.formVideos.splice(Number(rmBtn.dataset.removeVideo), 1);
      renderFormVideos();
      scheduleAutoSave(0);
    });
    } // End Admin Game Modal Controls

    // Detail Modal Controls
    $('closeDetailModalBtn')?.addEventListener('click', closeDetailModal);
    $('detailModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target === $('detailModalBackdrop')) closeDetailModal();
    });
    if (isAdminMode()) {
      $('detailPlayExeBtn')?.addEventListener('click', () => {
        if (state.activeDetailId) launchGameExe(state.activeDetailId);
      });
      $('detailFavBtn')?.addEventListener('click', () => {
        if (state.activeDetailId) toggleFavorite(state.activeDetailId);
      });
      $('detailEditBtn')?.addEventListener('click', () => {
        const game = state.games.find((g) => g.id === state.activeDetailId);
        if (game) {
          closeDetailModal();
          openGameModal(game);
        }
      });
      $('detailDeleteBtn')?.addEventListener('click', () => {
        if (state.activeDetailId) deleteGame(state.activeDetailId);
      });
    }

    // Random Game Picker Controls
    $('randomGameBtn')?.addEventListener('click', openRandomGameModal);
    $('closeRandomGameModalBtn')?.addEventListener('click', closeRandomGameModal);
    $('randomGameModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target === $('randomGameModalBackdrop')) closeRandomGameModal();
    });
    $('rerollRandomGameBtn')?.addEventListener('click', () => rollRandomGame(true));
    $('skipRandomSpinBtn')?.addEventListener('click', finishCs2Spin);
    $('randomSoundToggleBtn')?.addEventListener('click', () => {
      randomPickerState.soundEnabled = !randomPickerState.soundEnabled;
      const btn = $('randomSoundToggleBtn');
      if (btn) {
        btn.setAttribute('aria-pressed', String(randomPickerState.soundEnabled));
        btn.textContent = randomPickerState.soundEnabled ? '🔊 Âm thanh' : '🔇 Tắt tiếng';
      }
    });
    $('openRandomDetailBtn')?.addEventListener('click', () => {
      if (randomPickerState.isSpinning) finishCs2Spin();
      const id = randomPickerState.currentGameId;
      if (!id) return;
      closeRandomGameModal();
      openDetailModal(id);
    });
    $('randomCoverWrap')?.addEventListener('click', () => {
      const id = randomPickerState.currentGameId;
      if (!id) return;
      closeRandomGameModal();
      openDetailModal(id);
    });
    $('playRandomGameExeBtn')?.addEventListener('click', () => {
      const id = randomPickerState.currentGameId;
      if (id) launchGameExe(id);
    });
    document.querySelectorAll('.random-scope-btn[data-random-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sc = btn.dataset.randomScope;
        if (!sc) return;
        randomPickerState.scope = sc;
        rollRandomGame(true);
      });
    });

    // Lightbox Controls
    $('lightboxCloseBtn')?.addEventListener('click', closeLightbox);
    $('lightboxBackdrop')?.addEventListener('click', (e) => {
      if (e.target === $('lightboxBackdrop')) closeLightbox();
    });
    $('lightboxPrevBtn')?.addEventListener('click', () => {
      state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxItems.length) % state.lightboxItems.length;
      updateLightbox();
    });
    $('lightboxNextBtn')?.addEventListener('click', () => {
      state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxItems.length;
      updateLightbox();
    });
    // Mobile touch swipe navigation inside Lightbox (left/right)
    let lightboxTouchStart = null;
    $('lightboxBackdrop')?.addEventListener(
      'touchstart',
      (e) => {
        if (state.lightboxMode !== 'single' || state.lightboxItems.length <= 1) return;
        const t = e.touches?.[0];
        if (!t) return;
        lightboxTouchStart = { x: t.clientX, y: t.clientY };
      },
      { passive: true }
    );
    $('lightboxBackdrop')?.addEventListener(
      'touchend',
      (e) => {
        if (!lightboxTouchStart || state.lightboxMode !== 'single' || state.lightboxItems.length <= 1) {
          lightboxTouchStart = null;
          return;
        }
        const t = e.changedTouches?.[0];
        const start = lightboxTouchStart;
        lightboxTouchStart = null;
        if (!t) return;
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          if (dx < 0) {
            state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxItems.length;
          } else {
            state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxItems.length) % state.lightboxItems.length;
          }
          updateLightbox();
        }
      },
      { passive: true }
    );
    $('lightboxModeToggleBtn')?.addEventListener('click', () => {
      state.lightboxMode = state.lightboxMode === 'all' ? 'single' : 'all';
      updateLightbox();
    });
    $('lightboxDownloadBtn')?.addEventListener('click', () => {
      const current = state.lightboxItems[state.lightboxIndex];
      if (current) downloadImage(current.src, current.caption);
    });

    // Gallery Section Controls (Admin only)
    if (isAdminMode() && $('gallerySection')) {
    $('galleryUploadBtn')?.addEventListener('click', () => $('galleryBatchFileInput')?.click());
    $('galleryEmptyUploadBtn')?.addEventListener('click', () => $('galleryBatchFileInput')?.click());
    $('galleryAddUrlBtn')?.addEventListener('click', () => openPhotoModal());

    $('galleryBatchFileInput')?.addEventListener('change', async (e) => {
      await batchUploadGalleryFiles(e.target.files);
      e.target.value = '';
    });

    const galleryBanner = $('galleryDropBanner');
    bindMediaDropzone(galleryBanner, { allowVideo: false, multiple: true }, async (result) => {
      if (result.items.length === 0) {
        showToast('Không tìm thấy tệp hoặc liên kết hình ảnh hợp lệ.', 'error');
        return;
      }
      await saveGalleryEntriesAndNotify(result.items);
    });

    $('gallerySourceTabs')?.addEventListener('click', (e) => {
      const tab = e.target.closest('.pill-tab');
      if (!tab) return;
      state.galleryFilters.source = tab.dataset.source;
      document.querySelectorAll('#gallerySourceTabs .pill-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderGallerySection();
    });
    $('galleryGameFilter')?.addEventListener('change', (e) => {
      state.galleryFilters.gameId = e.target.value;
      renderGallerySection();
    });
    $('galleryTagFilter')?.addEventListener('change', (e) => {
      state.galleryFilters.tag = e.target.value;
      renderGallerySection();
    });
    $('gallerySortSelect')?.addEventListener('change', (e) => {
      state.galleryFilters.sort = e.target.value;
      renderGallerySection();
    });
    $('gallerySizeToggle')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-size]');
      if (!btn) return;
      state.galleryFilters.size = btn.dataset.size;
      savePrefs();
      renderGallerySection();
    });

    // Gallery Grid Actions
    $('galleryGrid').addEventListener('click', async (e) => {
      const card = e.target.closest('.photo-card');
      if (!card || !card._item) return;
      const item = card._item;
      const actionEl = e.target.closest('[data-photo-action]');
      if (!actionEl) return;
      const action = actionEl.dataset.photoAction;

      if (action === 'zoom') {
        const queue = $('galleryGrid')._lightboxQueue || [];
        openLightbox(queue, card._lightboxIndex || 0);
      } else if (action === 'download') {
        downloadImage(item.src, item.title);
      } else if (action === 'open-game' && item.gameId) {
        openDetailModal(item.gameId);
      } else if (action === 'fav' && item.kind === 'standalone') {
        const photo = state.galleryImages.find((p) => p.id === item.photoId);
        if (!photo) return;
        photo.isFavorite = !photo.isFavorite;
        photo.updatedAt = Date.now();
        await storage.putGallery(photo);
        renderGallerySection();
      } else if (action === 'edit' && item.kind === 'standalone') {
        const photo = state.galleryImages.find((p) => p.id === item.photoId);
        if (photo) openPhotoModal(photo);
      } else if (action === 'delete') {
        if (item.kind === 'standalone') {
          if (!confirm(`Xóa ảnh "${item.title}" khỏi thư viện?`)) return;
          await storage.removeGallery(item.photoId);
          state.galleryImages = state.galleryImages.filter((p) => p.id !== item.photoId);
          renderGallerySection();
          showToast('Đã xóa ảnh khỏi thư viện.', 'info');
        } else if (item.kind === 'game-screenshot') {
          const game = state.games.find((g) => g.id === item.gameId);
          if (!game) return;
          if (!confirm(`Xóa screenshot này khỏi game "${game.title}"?`)) return;
          game.gallery.splice(item.screenshotIndex, 1);
          game.updatedAt = Date.now();
          applyLinkDerivedTagsToRecord(game);
        await storage.put(game);
          renderGallerySection();
          showToast('Đã xóa screenshot khỏi game.', 'info');
        }
      }
    });
    } // End Admin Gallery Section Controls

    // Photo Modal Controls (Admin only)
    if (isAdminMode() && $('photoForm')) {
    $('closePhotoModalBtn')?.addEventListener('click', closePhotoModal);
    $('cancelPhotoModalBtn')?.addEventListener('click', closePhotoModal);
    $('photoModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target === $('photoModalBackdrop')) closePhotoModal();
    });
    $('photoForm')?.addEventListener('submit', handleSavePhotoModal);
    $('photoPickFileBtn')?.addEventListener('click', () => $('photoSingleFileInput')?.click());
    $('photoSingleFileInput').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        state.photoModalSrc = await fileToOptimizedDataUrl(file);
        $('photoUrlInput').value = '';
        if (!$('photoTitleInput').value.trim()) {
          $('photoTitleInput').value = file.name.replace(/\.[^.]+$/, '');
        }
        updatePhotoModalPreview();
      } catch (err) {
        showToast(err.message, 'error');
      }
      e.target.value = '';
    });
    $('photoUrlInput').addEventListener('input', (e) => {
      const valid = sanitizeUrl(e.target.value, true);
      if (valid) {
        state.photoModalSrc = valid;
        updatePhotoModalPreview();
      }
    });
    bindMediaDropzone($('photoModalPreviewWrap'), { allowVideo: false, multiple: false }, (result, extracted) => {
      const picked = result.items[0];
      if (!picked) {
        showToast('Không tải được ảnh từ liên kết đã kéo.', 'error');
        return;
      }
      state.photoModalSrc = picked.src;
      $('photoUrlInput').value = /^https?:/i.test(picked.src) ? picked.src : '';
      if (!$('photoTitleInput').value.trim() && picked.name) {
        $('photoTitleInput').value = picked.name;
      }
      updatePhotoModalPreview();
      if (extracted.files.length === 0) {
        showToast(
          picked.fetchedLocally ? 'Đã tải & tối ưu ảnh từ web!' : 'Đã gắn link ảnh từ web!',
          'success'
        );
      }
    });
    } // End Admin Photo Modal Controls

    // Tag Meaning Floating Tooltip (hovering over any English tag shows Vietnamese meaning)
    const tagTooltip = $('tagMeaningTooltip');
    let activeTooltipEl = null;

    function hideTagTooltip() {
      activeTooltipEl = null;
      if (tagTooltip) tagTooltip.hidden = true;
    }

    function showTagTooltipForEl(el) {
      if (!tagTooltip || !el) return;
      const rawTag = el.dataset.quickTag || el.dataset.tag || el.textContent.trim();
      const info = getTagMeaning(rawTag);
      if (!info) {
        hideTagTooltip();
        return;
      }
      activeTooltipEl = el;
      $('tagTooltipEn').textContent = info.en;
      $('tagTooltipVi').textContent = info.vi || 'Tag phân loại / Kỹ thuật';
      $('tagTooltipCat').textContent = info.fullLabel;

      tagTooltip.style.visibility = 'hidden';
      tagTooltip.hidden = false;

      const rect = el.getBoundingClientRect();
      const tipW = tagTooltip.offsetWidth || 240;
      const tipH = tagTooltip.offsetHeight || 64;
      const margin = 8;

      let left = rect.left + rect.width / 2 - tipW / 2;
      left = Math.max(margin, Math.min(left, window.innerWidth - tipW - margin));

      let top = rect.top - tipH - 8;
      if (top < margin) {
        top = rect.bottom + 8;
      }
      top = Math.max(margin, Math.min(top, window.innerHeight - tipH - margin));

      tagTooltip.style.left = `${Math.round(left)}px`;
      tagTooltip.style.top = `${Math.round(top)}px`;
      tagTooltip.style.visibility = '';
    }

    document.addEventListener('mouseover', (e) => {
      const chip = e.target.closest('.tag-chip, .selected-tag-pill');
      if (!chip) return;
      if (chip === activeTooltipEl) return;
      showTagTooltipForEl(chip);
    });

    document.addEventListener('mouseout', (e) => {
      if (!activeTooltipEl) return;
      const toEl = e.relatedTarget;
      if (toEl && activeTooltipEl.contains(toEl)) return;
      hideTagTooltip();
    });

    document.addEventListener('mousedown', hideTagTooltip);
    window.addEventListener('scroll', hideTagTooltip, { capture: true, passive: true });

    // Global Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeNavDropdownMenus();
        if ($('carouselGroupMenu') && !$('carouselGroupMenu').hidden) {
          $('carouselGroupMenu').hidden = true;
          $('carouselGroupBtn')?.setAttribute('aria-expanded', 'false');
        }
        if (isModalOpen('tagAutocompleteDropdown')) {
          hideTagAutocomplete();
          return;
        }
        if (isModalOpen('gameContextMenu')) {
          $('gameContextMenu').hidden = true;
          return;
        }
        if (isModalOpen('gameHoverPopover')) {
          hideGameHoverPopover();
          return;
        }
        if (isModalOpen('lightboxBackdrop')) {
          closeLightbox();
          return;
        }
        if (isModalOpen('coverEditorModalBackdrop')) {
          closeCoverEditorModal();
          return;
        }
        if (isModalOpen('bgSettingsModalBackdrop')) {
          closeBgSettingsModal();
          return;
        }
        if (isModalOpen('photoModalBackdrop')) {
          closePhotoModal();
          return;
        }
        if (isModalOpen('gameModalBackdrop')) {
          closeGameModal();
          return;
        }
        if (isModalOpen('titleListModalBackdrop')) {
          closeTitleListModal();
          return;
        }
        if (isModalOpen('linkAuditModalBackdrop')) {
          closeLinkAuditModal();
          return;
        }
        if (isModalOpen('adminPasswordModalBackdrop')) {
          $('adminPasswordModalBackdrop').hidden = true;
          return;
        }
        if (isModalOpen('randomGameModalBackdrop')) {
          closeRandomGameModal();
          return;
        }
        if (isModalOpen('detailModalBackdrop')) {
          closeDetailModal();
          return;
        }
      }

      if (isModalOpen('gameModalBackdrop') && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        $('gameForm')?.requestSubmit();
        return;
      }

      if (isModalOpen('lightboxBackdrop')) {
        if (state.lightboxMode === 'single') {
          if (e.key === 'ArrowLeft') $('lightboxPrevBtn').click();
          if (e.key === 'ArrowRight') $('lightboxNextBtn').click();
        }
        return;
      }

      const tag = document.activeElement?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if ((e.key === '/' && !isTyping) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        $('searchInput').focus();
        $('searchInput').select();
      }
    });

    // ---------- Background Settings Modal & Interactive Sakura Petals ----------
    const bgBackdrop = $('bgSettingsModalBackdrop');
    const bgDropzone = $('bgDropzone');

    function openBgSettingsModal() {
      if (!bgBackdrop) return;
      $('bgUrlInput').value = /^https?:/i.test(state.appearance.bgImage || '') ? state.appearance.bgImage : '';
      bgBackdrop.hidden = false;
      applyAppAppearance();
    }

    function closeBgSettingsModal() {
      if (bgBackdrop) bgBackdrop.hidden = true;
      const previewImg = $('bgPreviewImg');
      if (previewImg) {
        previewImg.removeAttribute('src');
        delete previewImg.dataset.rawBgKey;
        previewImg.hidden = true;
      }
    }

    $('bgSettingsBtn')?.addEventListener('click', openBgSettingsModal);
    $('closeBgSettingsBtn')?.addEventListener('click', closeBgSettingsModal);
    $('closeBgSettingsFooterBtn')?.addEventListener('click', closeBgSettingsModal);
    bgBackdrop?.addEventListener('click', (e) => {
      if (e.target === bgBackdrop) closeBgSettingsModal();
    });

    bgDropzone?.addEventListener('click', (e) => {
      if (e.target.closest('#bgOverlayActions')) return;
      $('bgFileInput')?.click();
    });
    $('changeBgBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      $('bgFileInput')?.click();
    });
    $('clearBgImageBtn')?.addEventListener('click', async (e) => {
      e.stopPropagation();
      state.appearance.bgImage = '';
      if ($('bgUrlInput')) $('bgUrlInput').value = '';
      applyAppAppearance();
      await saveAppAppearance();
      showToast('Đã gỡ hình nền tùy chỉnh.', 'info');
    });

    async function applyNewCustomBgImage(newBgSrc, clearUrlInput = false, sourceLabel = 'hình nền') {
      safeBootRecoveryMode = false;
      state.appearance.bgImage = newBgSrc;
      const isAnim = isGifImageSrc(newBgSrc) || isVideoCoverSrc(newBgSrc);
      const autoNoBlurAnim = isAnim && state.appearance.bgBlur > 0;
      if (autoNoBlurAnim) state.appearance.bgBlur = 0;
      if (clearUrlInput && $('bgUrlInput')) $('bgUrlInput').value = '';
      applyAppAppearance();
      await saveAppAppearance();
      showToast(
        autoNoBlurAnim
          ? `Đã cập nhật ${sourceLabel} động (tắt blur 0px & phát xuôi-ngược liền mạch)!`
          : `Đã cập nhật ${sourceLabel}!`,
        'success'
      );
    }

    $('bgFileInput')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = isVideoFile(file)
          ? await fileToCoverMediaDataUrl(file)
          : await fileToOptimizedDataUrl(file, 1920, 0.88);
        await applyNewCustomBgImage(dataUrl, true, isVideoFile(file) ? 'video nền' : 'hình nền');
      } catch (err) {
        showToast(err.message, 'error');
      }
      e.target.value = '';
    });

    bindMediaDropzone(bgDropzone, { allowVideo: true, multiple: false, maxWidth: 1920, quality: 0.88 }, async (result, extracted) => {
      const picked = result.items[0];
      if (!picked) {
        showToast('Không thể tải hình nền từ liên kết này.', 'error');
        return;
      }
      const isFromWeb = extracted.files.length === 0;
      const label = isFromWeb
        ? (picked.fetchedLocally ? 'hình nền tải từ web' : 'hình nền từ URL web')
        : (picked.mediaType === 'video' ? 'video nền' : 'hình nền');
      await applyNewCustomBgImage(picked.src, picked.fetchedLocally, label);
    });

    $('applyBgUrlBtn')?.addEventListener('click', async () => {
      const url = sanitizeCoverMediaUrl($('bgUrlInput')?.value || '');
      if (!url) {
        showToast('URL hình ảnh / GIF / video nền không hợp lệ.', 'error');
        return;
      }
      await applyNewCustomBgImage(url, false, isVideoCoverSrc(url) ? 'video nền từ URL' : 'hình nền từ URL');
    });

    $('bgOpacitySlider')?.addEventListener('input', (e) => {
      state.appearance.bgOpacity = clampNumber(e.target.value, 15, 100, 55);
      applyAppAppearance();
      scheduleSaveAppAppearance();
    });
    $('bgBlurSlider')?.addEventListener('input', (e) => {
      state.appearance.bgBlur = clampNumber(e.target.value, 0, 18, 2);
      applyAppAppearance();
      scheduleSaveAppAppearance();
    });
    $('bgPosYSlider')?.addEventListener('input', (e) => {
      state.appearance.bgPosY = clampNumber(e.target.value, 0, 100, 50);
      applyAppAppearance();
      scheduleSaveAppAppearance();
    });
    $('bgGlassToggle')?.addEventListener('change', (e) => {
      state.appearance.bgGlass = Boolean(e.target.checked);
      applyAppAppearance();
      saveAppAppearance();
    });
    $('sakuraFxToggle')?.addEventListener('change', (e) => {
      state.appearance.sakuraEnabled = Boolean(e.target.checked);
      saveAppAppearance();
      if (state.appearance.sakuraEnabled) {
        spawnSakuraShower(16);
      }
    });
    $('ayakaCursorToggle')?.addEventListener('change', (e) => {
      state.appearance.ayakaCursor = Boolean(e.target.checked);
      applyAppAppearance();
      saveAppAppearance();
    });

    // Interactive Upper-Half Sakura & Lower-Half Snow / Snowflakes Engine
    const sakuraCanvas = $('sakuraFxCanvas');
    const sakuraCtx = sakuraCanvas ? sakuraCanvas.getContext('2d') : null;
    const sakuraParticles = [];
    const SAKURA_COLORS = ['#ffb7c5', '#ffc6d3', '#f47ba8', '#ffe0e8', '#ff9eb5'];
    const SNOW_COLORS = ['#ffffff', '#eef7ff', '#d8f1ff', '#bae6fd'];
    let sakuraRafId = null;
    let sakuraLastTime = 0;

    let sakuraResizeTimer = null;
    function getParticleMaxCap() {
      return isTouchCoarseDevice() || window.innerWidth <= 768 ? 16 : 45;
    }

    function resizeSakuraCanvas() {
      if (!sakuraCanvas || !sakuraCtx) return;
      const maxDpr = isTouchCoarseDevice() || window.innerWidth <= 768 ? 1 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      sakuraCanvas.width = Math.floor(window.innerWidth * dpr);
      sakuraCanvas.height = Math.floor(window.innerHeight * dpr);
      sakuraCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(resizeSakuraCanvas, { timeout: 1000 });
    } else {
      setTimeout(resizeSakuraCanvas, 200);
    }
    window.addEventListener('resize', () => {
      clearTimeout(sakuraResizeTimer);
      sakuraResizeTimer = setTimeout(resizeSakuraCanvas, 120);
    }, { passive: true });

    function createSakuraPetal(x, y, burst = false) {
      const size = 4.5 + Math.random() * 4;
      return {
        kind: 'sakura',
        x: x + (Math.random() - 0.5) * (burst ? 14 : 10),
        y: y + (Math.random() - 0.5) * (burst ? 10 : 6),
        vx: (Math.random() - 0.5) * (burst ? 1.6 : 0.7) + (Math.random() * 0.35 - 0.1),
        vy: burst ? -0.6 + Math.random() * 1.4 : 0.7 + Math.random() * 1.0,
        gravity: 0.02 + Math.random() * 0.012,
        swayAmp: 0.25 + Math.random() * 0.45,
        swayFreq: 0.025 + Math.random() * 0.025,
        phase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.06,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.04 + Math.random() * 0.04,
        size,
        color: SAKURA_COLORS[Math.floor(Math.random() * SAKURA_COLORS.length)],
        alpha: 0.68 + Math.random() * 0.16,
        life: 0,
        maxLife: 78 + Math.random() * 45,
      };
    }

    function createSnowParticle(x, y, burst = false) {
      const isCrystal = Math.random() < 0.35;
      const size = isCrystal ? 4.5 + Math.random() * 3.2 : 1.4 + Math.random() * 1.6;
      return {
        kind: isCrystal ? 'snowflake' : 'snow-dot',
        x: x + (Math.random() - 0.5) * (burst ? 16 : 10),
        y: y + (Math.random() - 0.5) * (burst ? 12 : 8),
        vx: (Math.random() - 0.5) * (burst ? 1.4 : 0.55),
        vy: burst ? -0.5 + Math.random() * 1.2 : 0.6 + Math.random() * 0.9,
        gravity: 0.013 + Math.random() * 0.01,
        swayAmp: 0.2 + Math.random() * 0.4,
        swayFreq: 0.02 + Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.03,
        flipPhase: 0,
        flipSpeed: 0,
        size,
        color: SNOW_COLORS[Math.floor(Math.random() * SNOW_COLORS.length)],
        alpha: isCrystal ? 0.72 : 0.58 + Math.random() * 0.18,
        life: 0,
        maxLife: 82 + Math.random() * 52,
      };
    }

    function drawSnowflake(ctx, size, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.1, size * 0.14);
      ctx.lineCap = 'round';

      const arm = size * 0.85;
      const tick = size * 0.28;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        ctx.moveTo(0, 0);
        ctx.lineTo(cosA * arm, sinA * arm);

        const bx = cosA * (arm * 0.58);
        const by = sinA * (arm * 0.58);
        const a1 = a + Math.PI / 5;
        const a2 = a - Math.PI / 5;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a1) * tick, by + Math.sin(a1) * tick);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a2) * tick, by + Math.sin(a2) * tick);
      }
      ctx.stroke();
    }

    function ensureSakuraLoop() {
      if (sakuraRafId !== null || !sakuraCtx || document.hidden) return;
      if (sakuraCanvas.width === 0 || sakuraCanvas.height === 0) {
        resizeSakuraCanvas();
      }
      sakuraLastTime = performance.now();
      const tick = (now) => {
        if (document.hidden) {
          sakuraRafId = null;
          return;
        }
        const dt = Math.min(2.2, Math.max(0.5, (now - sakuraLastTime) / 16.667));
        sakuraLastTime = now;
        const halfY = window.innerHeight * 0.5;
        sakuraCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = sakuraParticles.length - 1; i >= 0; i--) {
          const p = sakuraParticles[i];
          p.life += dt;
          p.vy = Math.min(p.kind === 'sakura' ? 2.4 : 2.1, p.vy + p.gravity * dt);
          p.x += (p.vx + Math.sin(p.life * p.swayFreq + p.phase) * p.swayAmp) * dt;
          p.y += p.vy * dt;
          p.angle += p.spin * dt;
          p.flipPhase += p.flipSpeed * dt;

          const fadeProgress = p.life / p.maxLife;
          let curAlpha = fadeProgress > 0.7 ? p.alpha * (1 - (fadeProgress - 0.7) / 0.3) : p.alpha;

          // Keep sakura petals strictly in upper half (fade softly past mid-screen)
          if (p.kind === 'sakura' && p.y > halfY) {
            const over = (p.y - halfY) / 36;
            curAlpha *= Math.max(0, 1 - over);
          }

          if (
            p.life >= p.maxLife ||
            p.y > window.innerHeight + 30 ||
            (p.kind === 'sakura' && p.y > halfY + 38) ||
            curAlpha <= 0.02
          ) {
            sakuraParticles.splice(i, 1);
            continue;
          }

          sakuraCtx.save();
          sakuraCtx.globalAlpha = curAlpha;
          sakuraCtx.translate(p.x, p.y);

          if (p.kind === 'sakura') {
            sakuraCtx.rotate(p.angle);
            sakuraCtx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.flipPhase)));
            const s = p.size;
            sakuraCtx.beginPath();
            sakuraCtx.moveTo(0, s * 0.52);
            sakuraCtx.bezierCurveTo(-s * 0.65, s * 0.15, -s * 0.58, -s * 0.58, -s * 0.14, -s * 0.62);
            sakuraCtx.lineTo(0, -s * 0.42);
            sakuraCtx.lineTo(s * 0.14, -s * 0.62);
            sakuraCtx.bezierCurveTo(s * 0.58, -s * 0.58, s * 0.65, s * 0.15, 0, s * 0.52);
            sakuraCtx.closePath();
            sakuraCtx.fillStyle = p.color;
            sakuraCtx.fill();
          } else if (p.kind === 'snowflake') {
            sakuraCtx.rotate(p.angle);
            drawSnowflake(sakuraCtx, p.size, p.color);
          } else {
            sakuraCtx.beginPath();
            sakuraCtx.arc(0, 0, p.size * 1.45, 0, Math.PI * 2);
            sakuraCtx.fillStyle = 'rgba(186, 230, 253, 0.25)';
            sakuraCtx.fill();
            sakuraCtx.beginPath();
            sakuraCtx.arc(0, 0, p.size, 0, Math.PI * 2);
            sakuraCtx.fillStyle = p.color;
            sakuraCtx.fill();
          }

          sakuraCtx.restore();
        }

        if (sakuraParticles.length > 0) {
          sakuraRafId = requestAnimationFrame(tick);
        } else {
          sakuraRafId = null;
        }
      };
      sakuraRafId = requestAnimationFrame(tick);
    }

    function resumeContinuousMediaOnFocus() {
      const bgCanvas = $('appBgCanvas');
      const bgVideo = $('appBgVideo');
      if (bgCanvas && !bgCanvas.hidden) resumePingPongGif(bgCanvas);
      if (bgVideo && !bgVideo.hidden) resumePingPongVideo(bgVideo);
      if ($('bgPreviewVideo') && !$('bgPreviewVideo').hidden) resumePingPongVideo($('bgPreviewVideo'));
      if ($('coverPreviewVideo') && !$('coverPreviewVideo').hidden) resumePingPongVideo($('coverPreviewVideo'));
      if ($('coverPanVideo') && !$('coverPanVideo').hidden) resumePingPongVideo($('coverPanVideo'));
      if ($('detailHeroCanvas') && !$('detailHeroCanvas').hidden) resumePingPongGif($('detailHeroCanvas'));
      if ($('detailHeroVideo') && !$('detailHeroVideo').hidden) resumePingPongVideo($('detailHeroVideo'));
      if ($('randomCoverCanvas') && !$('randomCoverCanvas').hidden) resumePingPongGif($('randomCoverCanvas'));
      if ($('randomCoverVideo') && !$('randomCoverVideo').hidden) resumePingPongVideo($('randomCoverVideo'));
      if ($('lightboxVideo') && !$('lightboxVideo').hidden && $('lightboxVideo')._ppVideo?.active) {
        resumePingPongVideo($('lightboxVideo'));
      }
      document.querySelectorAll('.card-cover-gif-canvas').forEach((cv) => {
        if (!cv.hidden && cv.dataset.ppOffscreen !== '1') resumePingPongGif(cv);
      });
      document.querySelectorAll('.card-cover-video').forEach((v) => {
        if (!v.hidden && v.dataset.ppOffscreen !== '1') resumePingPongVideo(v);
      });
      if (sakuraParticles.length > 0) ensureSakuraLoop();
    }

    document.addEventListener('visibilitychange', () => {
      syncAyakaCursorPack();
      if (!document.hidden) {
        resumeContinuousMediaOnFocus();
      }
    });
    window.addEventListener('focus', resumeContinuousMediaOnFocus);

    function spawnSakuraBurst(x, y, count = 3) {
      if (!state.appearance.sakuraEnabled || !sakuraCtx) return;
      const cap = getParticleMaxCap();
      const allowed = Math.min(count, Math.max(0, cap - sakuraParticles.length));
      const isUpperHalf = y <= window.innerHeight * 0.5;
      for (let i = 0; i < allowed; i++) {
        sakuraParticles.push(
          isUpperHalf ? createSakuraPetal(x, y, true) : createSnowParticle(x, y, true)
        );
      }
      if (allowed > 0) ensureSakuraLoop();
    }

    function spawnSakuraShower(count = 10) {
      if (!state.appearance.sakuraEnabled || !sakuraCtx) return;
      const cap = getParticleMaxCap();
      const allowed = Math.min(count, Math.max(0, cap - sakuraParticles.length));
      const halfY = window.innerHeight * 0.5;
      const sakuraCount = Math.ceil(allowed / 2);
      const snowCount = allowed - sakuraCount;
      for (let i = 0; i < sakuraCount; i++) {
        const px = Math.random() * window.innerWidth;
        const py = Math.random() * Math.max(40, halfY * 0.45);
        sakuraParticles.push(createSakuraPetal(px, py, false));
      }
      for (let i = 0; i < snowCount; i++) {
        const px = Math.random() * window.innerWidth;
        const py = halfY + 8 + Math.random() * Math.max(40, halfY * 0.45);
        sakuraParticles.push(createSnowParticle(px, py, false));
      }
      if (allowed > 0) ensureSakuraLoop();
    }

    $('testSakuraBurstBtn')?.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      spawnSakuraBurst(rect.left + rect.width / 2, rect.top, 4);
      spawnSakuraShower(10);
    });

    // Trigger subtle upper-half Sakura & lower-half Snow/Snowflakes when clicking
    document.addEventListener(
      'click',
      (e) => {
        if (!state.appearance.sakuraEnabled) return;
        const tag = e.target?.tagName;
        if (tag === 'INPUT' && (e.target.type === 'text' || e.target.type === 'search' || e.target.type === 'url')) {
          return;
        }
        if (tag === 'TEXTAREA') return;
        const cx = Number.isFinite(e.clientX) && e.clientX > 0 ? e.clientX : window.innerWidth / 2;
        const cy = Number.isFinite(e.clientY) && e.clientY > 0 ? e.clientY : window.innerHeight / 3;
        const isBigAction = Boolean(
          e.target.closest('.fav-float-btn, .card-open-btn, #saveGameBtn, #navFavoritesTab')
        );
        spawnSakuraBurst(cx, cy, isBigAction ? 4 : 2);
      },
      true
    );

    let lastTrailTs = 0;
    let lastTrailPos = null;

    function spawnCursorSnowTrail(x, y, dx, dy) {
      if (!sakuraCtx) return;
      const cap = 45;
      if (sakuraParticles.length >= cap) return;

      const dist = Math.hypot(dx, dy) || 1;
      const backX = -dx / dist;
      const backY = -dy / dist;

      const isCrystal = Math.random() < 0.24;
      const size = isCrystal ? 3.5 + Math.random() * 2.2 : 1.3 + Math.random() * 1.1;
      sakuraParticles.push({
        kind: isCrystal ? 'snowflake' : 'snow-dot',
        x: x + 10 + backX * (7 + Math.random() * 6) + (Math.random() - 0.5) * 6,
        y: y + 10 + backY * (7 + Math.random() * 6) + (Math.random() - 0.5) * 6,
        vx: backX * (0.25 + Math.random() * 0.35) + (Math.random() - 0.5) * 0.3,
        vy: 0.28 + Math.random() * 0.55,
        gravity: 0.01 + Math.random() * 0.008,
        swayAmp: 0.15 + Math.random() * 0.25,
        swayFreq: 0.025 + Math.random() * 0.025,
        phase: Math.random() * Math.PI * 2,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04,
        flipPhase: 0,
        flipSpeed: 0,
        size,
        color: SNOW_COLORS[Math.floor(Math.random() * SNOW_COLORS.length)],
        alpha: isCrystal ? 0.68 : 0.52 + Math.random() * 0.16,
        life: 0,
        maxLife: 26 + Math.random() * 18,
      });
      ensureSakuraLoop();
    }

    document.addEventListener(
      'pointermove',
      (e) => {
        if (!state.appearance.ayakaCursor || e.pointerType === 'touch' || isTouchCoarseDevice()) return;
        const now = performance.now();
        if (!lastTrailPos) {
          lastTrailPos = { x: e.clientX, y: e.clientY };
          return;
        }
        const dx = e.clientX - lastTrailPos.x;
        const dy = e.clientY - lastTrailPos.y;
        if (Math.hypot(dx, dy) < 16 || now - lastTrailTs < 95) return;
        lastTrailTs = now;
        lastTrailPos = { x: e.clientX, y: e.clientY };
        spawnCursorSnowTrail(e.clientX, e.clientY, dx, dy);
      },
      { passive: true }
    );
  }

  // ---------- Bulk Link & Name Audit ----------
  const linkAuditState = {
    running: false,
    aborted: false,
    abortCtrl: null,
    activeTab: 'issues',
    total: 0,
    done: 0,
    skippedNonDrive: 0,
    items: [],
    draftUrls: new Map(),
    listRenderTimer: null,
  };

  function collectAuditableLinkItems() {
    const items = [];
    let skippedNonDrive = 0;
    state.games.forEach((game) => {
      if (!game) return;
      const byDriveKey = new Map();

      function registerUrl(rawUrl, slotLabel, refInfo) {
        const safe = parseSyncedUrlCandidate(rawUrl);
        if (!safe) return;
        if (!isGoogleDriveUrl(safe)) {
          skippedNonDrive++;
          return;
        }
        const driveKey = getGoogleDriveCacheKey(safe);
        let entry = byDriveKey.get(driveKey);
        if (!entry) {
          entry = {
            uid: `${game.id}::${items.length}`,
            gameId: game.id,
            gameTitle: game.title || 'Chưa đặt tên',
            coverImage: game.coverImage || '',
            url: safe,
            driveKey,
            slots: [],
            hasPrimary: false,
            dlRefs: [],
            auditStatus: 'pending',
            remoteName: '',
            statusCode: 0,
            note: '',
          };
          byDriveKey.set(driveKey, entry);
          items.push(entry);
        }
        if (slotLabel && !entry.slots.includes(slotLabel)) {
          entry.slots.push(slotLabel);
        }
        if (refInfo.hasPrimary) entry.hasPrimary = true;
        if (refInfo.dlRef) entry.dlRefs.push(refInfo.dlRef);
      }

      if (game.url) {
        registerUrl(game.url, 'Link trang / Dự phòng', { hasPrimary: true });
      }
      if (Array.isArray(game.downloadGroups)) {
        game.downloadGroups.forEach((grp, gIdx) => {
          if (!grp || !Array.isArray(grp.links)) return;
          grp.links.forEach((lnk, lIdx) => {
            if (!lnk || !lnk.url) return;
            const host = lnk.label || detectDownloadHostLabel(lnk.url);
            const grpName = grp.title || 'Download Về Máy';
            registerUrl(lnk.url, `${grpName} • ${host}`, { dlRef: { gIdx, lIdx } });
          });
        });
      }
    });
    return { items, skippedNonDrive };
  }

  function classifyAuditInspection(gameTitle, url, data) {
    const fallbackName = extractFilenameFallbackFromUrl(url);
    const remoteName = String(data?.remoteName || '').trim() || fallbackName;
    const statusCode = Number(data?.statusCode || 0);
    const finalUrl = String(data?.finalUrl || '');

    if (statusCode === 429) {
      return {
        auditStatus: 'unreadable',
        remoteName: '',
        statusCode,
        note: 'Google Drive tạm giới hạn tốc độ (429), hãy bấm Quét lại sau ít giây.',
      };
    }

    if (finalUrl.includes('error.php') || statusCode === 404 || statusCode >= 500 || (statusCode === 0 && !data?.ok && !remoteName)) {
      return {
        auditStatus: 'broken',
        remoteName,
        statusCode,
        note: data?.error || (statusCode ? `Link Drive phản hồi HTTP ${statusCode}` : 'Không kết nối được tới Google Drive'),
      };
    }

    if (statusCode === 403 && !remoteName) {
      return {
        auditStatus: 'unreadable',
        remoteName: '',
        statusCode,
        note: 'Link Drive bị khóa quyền hoặc chặn truy cập tự động (HTTP 403).',
      };
    }

    if (remoteName) {
      const matched = doesRemoteNameMatchTitle(gameTitle, remoteName);
      return {
        auditStatus: matched ? 'matched' : 'mismatch',
        remoteName,
        statusCode,
        note: matched ? '' : `Tên trên Drive ("${remoteName}") chưa khớp (>=30%) với Tên game "${gameTitle}".`,
      };
    }

    return {
      auditStatus: 'unreadable',
      remoteName: '',
      statusCode,
      note: 'Google Drive yêu cầu đăng nhập hoặc không trả tên file trực tiếp.',
    };
  }

  async function inspectAuditUrl(url, outerSignal) {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (outerSignal && outerSignal.aborted) {
        const abortErr = new Error('Aborted');
        abortErr.name = 'AbortError';
        throw abortErr;
      }
      const timeoutCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = timeoutCtrl ? setTimeout(() => timeoutCtrl.abort(), 10000) : null;
      const onOuterAbort = () => {
        if (timeoutCtrl) timeoutCtrl.abort();
      };
      if (outerSignal && timeoutCtrl) outerSignal.addEventListener('abort', onOuterAbort, { once: true });

      try {
        const resp = await fetch('/api/inspect-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url }),
          signal: timeoutCtrl ? timeoutCtrl.signal : outerSignal,
        });
        const data = await resp.json().catch(() => ({ ok: false, statusCode: 0 }));
        if (Number(data?.statusCode) === 429 && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1100));
          continue;
        }
        return data;
      } catch (err) {
        if (outerSignal && outerSignal.aborted) throw err;
        if (err && err.name === 'AbortError') {
          return { ok: false, statusCode: 0, error: 'Quá thời gian phản hồi (timeout 10s)' };
        }
        return { ok: false, statusCode: 0, error: 'Không gọi được máy chủ cục bộ' };
      } finally {
        if (timer) clearTimeout(timer);
        if (outerSignal && timeoutCtrl) outerSignal.removeEventListener('abort', onOuterAbort);
      }
    }
    return { ok: false, statusCode: 429, error: 'Google Drive giới hạn tốc độ (429)' };
  }

  function updateAuditBadgeAndCounts() {
    const issuesCount = linkAuditState.items.filter(
      (it) => it.auditStatus === 'mismatch' || it.auditStatus === 'broken'
    ).length;
    const unreadableCount = linkAuditState.items.filter((it) => it.auditStatus === 'unreadable').length;
    const matchedCount = linkAuditState.items.filter((it) => it.auditStatus === 'matched').length;
    const allCount = linkAuditState.items.length;

    if ($('auditIssuesCount')) $('auditIssuesCount').textContent = String(issuesCount);
    if ($('auditUnreadableCount')) $('auditUnreadableCount').textContent = String(unreadableCount);
    if ($('auditMatchedCount')) $('auditMatchedCount').textContent = String(matchedCount);
    if ($('auditAllCount')) $('auditAllCount').textContent = String(allCount);

    const badge = $('auditBtnBadge');
    if (badge) {
      if (issuesCount > 0) {
        badge.textContent = String(issuesCount);
        badge.hidden = false;
      } else {
        badge.hidden = true;
      }
    }

    const skipSuffix =
      linkAuditState.skippedNonDrive > 0 ? ` (bỏ qua ${linkAuditState.skippedNonDrive} link ngoài Drive)` : '';
    const progressWrap = $('auditProgressWrap');
    if (progressWrap) {
      progressWrap.hidden = linkAuditState.total === 0 && !linkAuditState.running && linkAuditState.skippedNonDrive === 0;
      const pct = linkAuditState.total > 0 ? Math.round((linkAuditState.done / linkAuditState.total) * 100) : 0;
      if ($('auditProgressFill')) $('auditProgressFill').style.width = `${pct}%`;
      if ($('auditProgressPercent')) $('auditProgressPercent').textContent = `${pct}%`;
      if ($('auditProgressText')) {
        if (linkAuditState.running) {
          $('auditProgressText').textContent = `Đang kiểm tra ${linkAuditState.done} / ${linkAuditState.total} link Drive${skipSuffix}...`;
        } else if (linkAuditState.aborted) {
          $('auditProgressText').textContent = `Đã dừng ở ${linkAuditState.done} / ${linkAuditState.total} link Drive — ${issuesCount} link cần sửa.`;
        } else if (linkAuditState.total > 0) {
          $('auditProgressText').textContent = `Hoàn tất ${linkAuditState.total} link Drive${skipSuffix}: ${matchedCount} chuẩn, ${issuesCount} sai/khác tên, ${unreadableCount} không đọc được tên.`;
        } else {
          $('auditProgressText').textContent = `Không có link Google Drive nào${skipSuffix}.`;
        }
      }
    }

    if ($('startAuditBtn')) $('startAuditBtn').disabled = linkAuditState.running;
    if ($('stopAuditBtn')) $('stopAuditBtn').hidden = !linkAuditState.running;
  }

  function scheduleAuditListRender() {
    if (linkAuditState.listRenderTimer) return;
    linkAuditState.listRenderTimer = setTimeout(() => {
      linkAuditState.listRenderTimer = null;
      const container = $('auditResultsList');
      if (container && !container.contains(document.activeElement)) {
        renderAuditResultsList();
      }
    }, 280);
  }

  function renderAuditResultsList() {
    const container = $('auditResultsList');
    if (!container) return;

    document.querySelectorAll('#auditFilterTabs .pill-tab[data-audit-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.auditTab === linkAuditState.activeTab);
    });

    if (state.games.length === 0) {
      container.innerHTML =
        '<div class="audit-empty-card"><strong>Kho game đang trống</strong><span>Hãy thêm game vào kho rồi quay lại kiểm tra.</span></div>';
      return;
    }

    if (linkAuditState.items.length === 0 && !linkAuditState.running) {
      const msg =
        linkAuditState.skippedNonDrive > 0
          ? `<span>Đã bỏ qua ${linkAuditState.skippedNonDrive} link ngoài Google Drive (chế độ này chỉ kiểm tra link Google Drive).</span>`
          : '<span>Các game hiện tại chưa có link Google Drive nào.</span>';
      container.innerHTML = `<div class="audit-empty-card"><strong>Không có link Google Drive để kiểm tra</strong>${msg}</div>`;
      return;
    }

    const filtered = linkAuditState.items.filter((it) => {
      if (linkAuditState.activeTab === 'issues') {
        return it.auditStatus === 'mismatch' || it.auditStatus === 'broken';
      }
      if (linkAuditState.activeTab === 'unreadable') return it.auditStatus === 'unreadable';
      if (linkAuditState.activeTab === 'matched') return it.auditStatus === 'matched';
      return true;
    });

    if (filtered.length === 0) {
      if (linkAuditState.running) {
        container.innerHTML =
          '<div class="audit-empty-card"><span>⏳ Đang quét các link... Các link lỗi hoặc khác tên (nếu có) sẽ hiện ngay tại đây.</span></div>';
        return;
      }
      if (linkAuditState.activeTab === 'issues') {
        container.innerHTML = `<div class="audit-empty-card success"><strong>✓ Không phát hiện link Drive sai hoặc khác tên!</strong><span>Đã kiểm tra ${linkAuditState.total} link Drive — mọi link đọc được tên đều khớp chuẩn (>=30%) với tên game.</span></div>`;
        return;
      }
      container.innerHTML = '<div class="audit-empty-card"><span>Không có mục nào trong nhóm lọc này.</span></div>';
      return;
    }

    container.innerHTML = filtered
      .map((it) => {
        const safeCover = sanitizeCoverMediaUrl(it.coverImage);
        const thumbHtml = safeCover
          ? isVideoCoverSrc(safeCover)
            ? `<video class="audit-item-thumb" src="${escapeHtml(safeCover)}" muted playsinline preload="metadata"></video>`
            : `<img class="audit-item-thumb" src="${escapeHtml(safeCover)}" alt="${escapeHtml(it.gameTitle)}" loading="lazy" />`
          : `<div class="audit-item-thumb audit-item-thumb-placeholder">${escapeHtml(getInitials(it.gameTitle))}</div>`;
        const slotText = it.slots.join(' + ');
        let pillCls = 'unreadable';
        let pillText = '⏳ Đang kiểm tra...';
        let detailText = '';

        if (it.auditStatus === 'matched') {
          pillCls = 'matched';
          pillText = '✓ Khớp chuẩn';
          detailText = `Tên trên link: "${it.remoteName}"`;
        } else if (it.auditStatus === 'mismatch') {
          pillCls = 'mismatch';
          pillText = '⚠ Khác tên';
          detailText = `Tên đọc được trên link: "${it.remoteName}"`;
        } else if (it.auditStatus === 'broken') {
          pillCls = 'broken';
          pillText = it.statusCode ? `✕ Lỗi HTTP ${it.statusCode}` : '✕ Link lỗi';
          detailText = it.note || 'Không mở được link này.';
        } else if (it.auditStatus === 'unreadable') {
          pillCls = 'unreadable';
          pillText = '? Không đọc được tên';
          detailText = it.note || 'Host chặn đọc tự động.';
        }

        const cardCls =
          it.auditStatus === 'mismatch'
            ? 'is-mismatch'
            : it.auditStatus === 'broken'
              ? 'is-broken'
              : it.auditStatus === 'matched'
                ? 'is-matched'
                : '';

        const draftVal = linkAuditState.draftUrls.has(it.uid) ? linkAuditState.draftUrls.get(it.uid) : it.url;
        return `
          <div class="audit-item ${cardCls}" data-audit-uid="${escapeHtml(it.uid)}">
            <div class="audit-item-top">
              ${thumbHtml}
              <div class="audit-item-meta">
                <div class="audit-item-title-row">
                  <span class="audit-item-title">${escapeHtml(it.gameTitle)}</span>
                  <span class="audit-item-slot">${escapeHtml(slotText)}</span>
                </div>
                ${detailText ? `<div class="audit-item-remote">${escapeHtml(detailText)}</div>` : ''}
              </div>
              <span class="audit-status-pill ${pillCls}">${escapeHtml(pillText)}</span>
            </div>
            <div class="audit-item-edit-row">
              <input type="url" class="audit-item-url-input" value="${escapeHtml(draftVal)}" placeholder="Nhập link chuẩn mới (https://...)" aria-label="Sửa link cho ${escapeHtml(it.gameTitle)}" />
              <button type="button" class="btn btn-primary btn-sm" data-audit-save="${escapeHtml(it.uid)}">✓ Lưu &amp; Check lại</button>
              <a class="btn btn-secondary btn-sm" href="${escapeHtml(it.url)}" target="_blank" rel="noopener noreferrer">↗ Mở link</a>
              <button type="button" class="btn btn-secondary btn-sm" data-audit-edit-game="${escapeHtml(it.gameId)}">✎ Sửa game</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderLinkAuditModal() {
    clearTimeout(linkAuditState.listRenderTimer);
    linkAuditState.listRenderTimer = null;
    updateAuditBadgeAndCounts();
    renderAuditResultsList();
  }

  function stopBulkLinkAudit() {
    if (!linkAuditState.running) return;
    linkAuditState.aborted = true;
    linkAuditState.running = false;
    clearTimeout(linkAuditState.listRenderTimer);
    linkAuditState.listRenderTimer = null;
    if (linkAuditState.abortCtrl) {
      try {
        linkAuditState.abortCtrl.abort();
      } catch {}
      linkAuditState.abortCtrl = null;
    }
    renderLinkAuditModal();
  }

  async function runBulkLinkAudit() {
    if (linkAuditState.running) stopBulkLinkAudit();

    const { items, skippedNonDrive } = collectAuditableLinkItems();
    linkAuditState.items = items;
    linkAuditState.skippedNonDrive = skippedNonDrive;
    linkAuditState.draftUrls.clear();
    linkAuditState.total = items.length;
    linkAuditState.done = 0;
    linkAuditState.aborted = false;
    linkAuditState.activeTab = 'issues';

    if (items.length === 0) {
      linkAuditState.running = false;
      renderLinkAuditModal();
      return;
    }

    linkAuditState.running = true;
    linkAuditState.abortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const signal = linkAuditState.abortCtrl ? linkAuditState.abortCtrl.signal : undefined;
    renderLinkAuditModal();

    const inspectCache = new Map();
    let cursor = 0;
    let erovnsTaggedCount = 0;
    let agvnTaggedCount = 0;
    let gvnvh18TaggedCount = 0;
    const workerCount = Math.min(2, items.length);

    async function ensureTagAndMetaOnGame(gameId, tagName, checkHasFn, extraPatch = null) {
      const existing = state.games.find((g) => g.id === gameId);
      if (!existing) return false;
      const needTag = !checkHasFn(existing);
      const needPatch = extraPatch && Object.keys(extraPatch).some((k) => existing[k] !== extraPatch[k]);
      if (!needTag && !needPatch) return false;
      const nextTags = needTag
        ? Array.isArray(existing.tags)
          ? [tagName, ...existing.tags]
          : [tagName]
        : existing.tags;
      const updated = {
        ...existing,
        ...(extraPatch || {}),
        tags: nextTags,
        updatedAt: Date.now(),
      };
      await persistGameRecord(updated, existing);
      return needTag;
    }

    async function runWorker() {
      while (cursor < items.length && !linkAuditState.aborted) {
        const idx = cursor++;
        const item = items[idx];
        const cacheKey = item.driveKey || item.url;
        let dataPromise = inspectCache.get(cacheKey);
        if (!dataPromise) {
          dataPromise = inspectAuditUrl(item.url, signal);
          inspectCache.set(cacheKey, dataPromise);
        }
        let apiData = null;
        try {
          apiData = await dataPromise;
        } catch (err) {
          if (err && err.name === 'AbortError') break;
          apiData = { ok: false, statusCode: 0, error: 'Lỗi khi kiểm tra link.' };
        }
        if (linkAuditState.aborted) break;
        const classified = classifyAuditInspection(item.gameTitle, item.url, apiData);
        if (classified.remoteName && startsWithEroVnsPrefix(classified.remoteName)) {
          try {
            if (await ensureTagAndMetaOnGame(item.gameId, 'EroVNS', hasEroVnsTag)) erovnsTaggedCount++;
          } catch {}
        }
        if (classified.remoteName && hasAgvnSuffix(classified.remoteName)) {
          try {
            if (await ensureTagAndMetaOnGame(item.gameId, 'Cheat', hasCheatTag, { hasAgvnLink: true })) {
              agvnTaggedCount++;
            }
          } catch {}
        }
        if (hasGvnvh18Suffix(classified.remoteName) || hasGvnvh18Suffix(item.url)) {
          try {
            if (await ensureTagAndMetaOnGame(item.gameId, 'GVNVH18', hasGvnvh18InTagsOnly, { hasAgvnLink: true })) {
              gvnvh18TaggedCount++;
            }
          } catch {}
        }
        item.auditStatus = classified.auditStatus;
        item.remoteName = classified.remoteName;
        item.statusCode = classified.statusCode;
        item.note = classified.note;
        linkAuditState.done++;
        updateAuditBadgeAndCounts();
        scheduleAuditListRender();
        if (idx < items.length - 1 && !linkAuditState.aborted) {
          await new Promise((r) => setTimeout(r, 80));
        }
      }
    }

    await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
    linkAuditState.running = false;
    linkAuditState.abortCtrl = null;
    renderLinkAuditModal();

    if (!linkAuditState.aborted) {
      const issuesCount = linkAuditState.items.filter(
        (it) => it.auditStatus === 'mismatch' || it.auditStatus === 'broken'
      ).length;
      const tagNotes = [];
      if (erovnsTaggedCount > 0) tagNotes.push(`gắn EroVNS cho ${erovnsTaggedCount} game`);
      if (agvnTaggedCount > 0) tagNotes.push(`gắn Cheat cho ${agvnTaggedCount} game AGVN`);
      if (gvnvh18TaggedCount > 0) tagNotes.push(`gắn GVNVH18 cho ${gvnvh18TaggedCount} game`);
      const eroNote = tagNotes.length > 0 ? ` (${tagNotes.join(', ')})` : '';
      if (issuesCount > 0) {
        showToast(`Phát hiện ${issuesCount} link sai / khác tên${eroNote}!`, 'info');
      } else {
        showToast(`Đã kiểm tra xong ${linkAuditState.total} link — không có link sai${eroNote}!`, 'success');
      }
    }
  }

  function openLinkAuditModal(autoRun = true) {
    const backdrop = $('linkAuditModalBackdrop');
    if (!backdrop) return;
    backdrop.hidden = false;
    if (autoRun && !linkAuditState.running) {
      runBulkLinkAudit();
    } else {
      renderLinkAuditModal();
    }
  }

  function closeLinkAuditModal() {
    if (linkAuditState.running) stopBulkLinkAudit();
    const backdrop = $('linkAuditModalBackdrop');
    if (backdrop) backdrop.hidden = true;
  }

  async function saveAndRecheckAuditItem(uid, newRawUrl, rowEl) {
    const item = linkAuditState.items.find((it) => it.uid === uid);
    if (!item) return;

    const newSafeUrl = parseSyncedUrlCandidate(newRawUrl);
    if (!newSafeUrl) {
      showToast('Link mới không hợp lệ (cần bắt đầu bằng http:// hoặc https://).', 'error');
      return;
    }

    const existing = state.games.find((g) => g.id === item.gameId);
    if (!existing) {
      showToast('Không tìm thấy game trong kho.', 'error');
      return;
    }

    const oldUrl = item.url;
    const newHostLabel = detectDownloadHostLabel(newSafeUrl);
    const updatedGame = {
      ...existing,
      url:
        item.hasPrimary || parseSyncedUrlCandidate(existing.url || '') === oldUrl
          ? newSafeUrl
          : existing.url,
      downloadGroups: normalizeDownloadGroups(existing.downloadGroups).map((grp) => ({
        ...grp,
        platforms: [...grp.platforms],
        links: grp.links.map((lnk) => {
          if (parseSyncedUrlCandidate(lnk.url) === oldUrl) {
            return { ...lnk, url: newSafeUrl, label: newHostLabel };
          }
          return { ...lnk };
        }),
      })),
      updatedAt: Date.now(),
    };

    try {
      await persistGameRecord(updatedGame, existing);
    } catch (err) {
      console.error(err);
      showToast('Lỗi khi lưu thay đổi link.', 'error');
      return;
    }

    item.url = newSafeUrl;
    item.driveKey = getGoogleDriveCacheKey(newSafeUrl);
    linkAuditState.draftUrls.delete(uid);

    if (!isGoogleDriveUrl(newSafeUrl)) {
      item.auditStatus = 'unreadable';
      item.remoteName = '';
      item.statusCode = 0;
      item.note = 'Đã đổi sang link ngoài Google Drive (bỏ qua kiểm tra tự động).';
      renderLinkAuditModal();
      showToast('Đã lưu link mới (host ngoài Drive)!', 'success');
      return;
    }

    const saveBtn = rowEl?.querySelector(`[data-audit-save="${CSS.escape(uid)}"]`);
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = '⏳ Đang check...';
    }

    const apiData = await inspectAuditUrl(newSafeUrl);
    const classified = classifyAuditInspection(updatedGame.title, newSafeUrl, apiData);
    let patchedGame = updatedGame;
    if (classified.remoteName && startsWithEroVnsPrefix(classified.remoteName) && !hasEroVnsTag(patchedGame)) {
      const withEro = { ...patchedGame, tags: ['EroVNS', ...(patchedGame.tags || [])], updatedAt: Date.now() };
      await persistGameRecord(withEro, patchedGame).catch(() => {});
      patchedGame = withEro;
    }
    if (classified.remoteName && hasAgvnSuffix(classified.remoteName)) {
      const nextTags = !hasCheatTag(patchedGame) ? ['Cheat', ...(patchedGame.tags || [])] : patchedGame.tags;
      const withAgvn = { ...patchedGame, hasAgvnLink: true, tags: nextTags, updatedAt: Date.now() };
      await persistGameRecord(withAgvn, patchedGame).catch(() => {});
      patchedGame = withAgvn;
    }
    if (hasGvnvh18Suffix(classified.remoteName) || hasGvnvh18Suffix(newSafeUrl)) {
      const nextTags = !hasGvnvh18InTagsOnly(patchedGame) ? ['GVNVH18', ...(patchedGame.tags || [])] : patchedGame.tags;
      const withGvn = { ...patchedGame, hasAgvnLink: true, tags: nextTags, updatedAt: Date.now() };
      await persistGameRecord(withGvn, patchedGame).catch(() => {});
    }
    item.auditStatus = classified.auditStatus;
    item.remoteName = classified.remoteName;
    item.statusCode = classified.statusCode;
    item.note = classified.note;

    renderLinkAuditModal();
    if (classified.auditStatus === 'matched') {
      showToast(`✓ Đã lưu & xác nhận khớp tên: ${classified.remoteName}`, 'success');
    } else if (classified.auditStatus === 'mismatch') {
      showToast(`Đã lưu link mới nhưng tên vẫn khác: ${classified.remoteName}`, 'info');
    } else if (classified.auditStatus === 'broken') {
      showToast('Đã lưu link mới nhưng link vẫn báo lỗi.', 'error');
    } else {
      showToast('Đã lưu link mới (host không đọc được tên tự động).', 'info');
    }
  }

  function bindLinkAuditEvents() {
    $('auditLinksBtn')?.addEventListener('click', () => openLinkAuditModal(true));
    $('closeAuditModalBtn')?.addEventListener('click', closeLinkAuditModal);
    $('startAuditBtn')?.addEventListener('click', () => runBulkLinkAudit());
    $('stopAuditBtn')?.addEventListener('click', stopBulkLinkAudit);

    $('linkAuditModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target === $('linkAuditModalBackdrop')) {
        closeLinkAuditModal();
      }
    });

    $('auditFilterTabs')?.addEventListener('click', (e) => {
      const tab = e.target.closest('.pill-tab[data-audit-tab]');
      if (!tab) return;
      linkAuditState.activeTab = tab.dataset.auditTab;
      renderAuditResultsList();
    });

    $('auditResultsList')?.addEventListener('click', async (e) => {
      const saveBtn = e.target.closest('[data-audit-save]');
      if (saveBtn) {
        const uid = saveBtn.dataset.auditSave;
        const row = saveBtn.closest('.audit-item');
        const input = row?.querySelector('.audit-item-url-input');
        await saveAndRecheckAuditItem(uid, input?.value || '', row);
        return;
      }
      const editGameBtn = e.target.closest('[data-audit-edit-game]');
      if (editGameBtn) {
        const game = state.games.find((g) => g.id === editGameBtn.dataset.auditEditGame);
        closeLinkAuditModal();
        if (game) openGameModal(game);
      }
    });

    $('auditResultsList')?.addEventListener('input', (e) => {
      if (!e.target.classList.contains('audit-item-url-input')) return;
      const uid = e.target.closest('.audit-item')?.dataset.auditUid;
      if (uid) linkAuditState.draftUrls.set(uid, e.target.value);
    });

    $('auditResultsList')?.addEventListener('keydown', async (e) => {
      if (e.key === 'Enter' && e.target.classList.contains('audit-item-url-input')) {
        e.preventDefault();
        const row = e.target.closest('.audit-item');
        const saveBtn = row?.querySelector('[data-audit-save]');
        if (saveBtn) {
          await saveAndRecheckAuditItem(saveBtn.dataset.auditSave, e.target.value, row);
        }
      }
    });
  }

  // ---------- Game Titles Summary Modal ----------
  function renderTitleListTextarea() {
    const area = $('titleListTextarea');
    const countEl = $('titleListTotalCount');
    if (!area) return;

    const numbered = $('titleListNumberedChk')?.checked ?? true;
    const sortAz = $('titleListSortAzChk')?.checked ?? false;

    let titles = state.games
      .map((g) => String(g?.title || '').trim())
      .filter(Boolean);

    if (sortAz) {
      titles = [...titles].sort((a, b) => a.localeCompare(b, 'vi', { sensitivity: 'base' }));
    }

    if (countEl) countEl.textContent = String(titles.length);
    area.value = numbered ? titles.map((t, i) => `${i + 1}. ${t}`).join('\n') : titles.join('\n');
  }

  function openTitleListModal() {
    const backdrop = $('titleListModalBackdrop');
    if (!backdrop) return;
    renderTitleListTextarea();
    backdrop.hidden = false;
    setTimeout(() => $('titleListTextarea')?.focus(), 20);
  }

  function closeTitleListModal() {
    const backdrop = $('titleListModalBackdrop');
    if (backdrop) backdrop.hidden = true;
  }

  function bindTitleListEvents() {
    $('closeTitleListModalBtn')?.addEventListener('click', closeTitleListModal);
    $('titleListModalBackdrop')?.addEventListener('click', (e) => {
      if (e.target === $('titleListModalBackdrop')) closeTitleListModal();
    });
    $('titleListNumberedChk')?.addEventListener('change', renderTitleListTextarea);
    $('titleListSortAzChk')?.addEventListener('change', renderTitleListTextarea);

    $('copyTitleListBtn')?.addEventListener('click', async () => {
      const text = $('titleListTextarea')?.value || '';
      if (!text.trim()) {
        showToast('Chưa có tên game nào để sao chép.', 'info');
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Đã sao chép tên ${$('titleListTotalCount')?.textContent || ''} game!`, 'success');
      } catch {
        $('titleListTextarea')?.select();
        document.execCommand('copy');
        showToast('Đã sao chép danh sách tên game!', 'success');
      }
    });

    $('downloadTitleListBtn')?.addEventListener('click', () => {
      const text = $('titleListTextarea')?.value || '';
      if (!text.trim()) {
        showToast('Chưa có tên game nào để tải.', 'info');
        return;
      }
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `danh-sach-ten-game-${new Date().toISOString().slice(0, 10)}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Đã tải xuống danh sách tên game (.txt)!', 'success');
    });
  }

  // ---------- Admin Local Auth & Legacy Migration ----------
  function showAdminAuthOverlay(mode, errorText = '') {
    const overlay = $('adminAuthOverlay');
    const shell = $('appShell');
    const setupForm = $('adminSetupForm');
    const loginForm = $('adminLoginForm');
    const errBox = $('adminAuthError');
    const titleEl = $('adminAuthTitle');
    const subEl = $('adminAuthSubtitle');
    if (!overlay) return;

    adminAuthPromptVisible = true;
    if (shell) shell.hidden = true;
    overlay.hidden = false;

    if (errBox) {
      if (errorText) {
        errBox.textContent = errorText;
        errBox.hidden = false;
      } else {
        errBox.hidden = true;
        errBox.textContent = '';
      }
    }

    if (mode === 'blocked') {
      if (titleEl) titleEl.textContent = '⛔ Chỉ hỗ trợ Admin Local';
      if (subEl) subEl.textContent = 'Trang Admin chỉ được phép truy cập trực tiếp trên máy chủ cục bộ (localhost).';
      if (setupForm) setupForm.hidden = true;
      if (loginForm) loginForm.hidden = true;
    } else if (mode === 'setup') {
      if (titleEl) titleEl.textContent = '🔐 Thiết lập mật khẩu Admin Local';
      if (subEl) subEl.textContent = 'Lần đầu sử dụng: hãy tạo mật khẩu riêng để bảo vệ kho game khỏi bị người ngoài sửa hoặc xóa.';
      if (setupForm) setupForm.hidden = false;
      if (loginForm) loginForm.hidden = true;
      setTimeout(() => $('adminSetupPwInput')?.focus(), 40);
    } else {
      if (titleEl) titleEl.textContent = '🛡️ Đăng nhập Admin Local';
      if (subEl) subEl.textContent = 'Nhập mật khẩu Admin để mở khóa thêm, sửa, xóa và quản lý dữ liệu trên máy.';
      if (setupForm) setupForm.hidden = true;
      if (loginForm) loginForm.hidden = false;
      setTimeout(() => $('adminLoginPwInput')?.focus(), 40);
    }
  }

  function hideAdminAuthOverlay() {
    adminAuthPromptVisible = false;
    if ($('adminAuthOverlay')) $('adminAuthOverlay').hidden = true;
    if ($('appShell')) $('appShell').hidden = false;
  }

  async function ensureAdminLocalAuthenticated() {
    let status = null;
    try {
      const resp = await fetch('/api/auth/status', { credentials: 'same-origin', cache: 'no-store' });
      status = await resp.json();
    } catch {
      showAdminAuthOverlay('blocked', 'Không kết nối được máy chủ Kho Nhà Yashiro cục bộ.');
      return new Promise(() => {});
    }

    if (!status?.isLocal) {
      showAdminAuthOverlay('blocked', 'Truy cập từ bên ngoài không được phép mở trang Admin.');
      return new Promise(() => {});
    }
    if (status.authenticated) {
      hideAdminAuthOverlay();
      return true;
    }

    return new Promise((resolve) => {
      const setupForm = $('adminSetupForm');
      const loginForm = $('adminLoginForm');
      const errBox = $('adminAuthError');
      const setErr = (msg) => {
        if (!errBox) return;
        errBox.textContent = msg;
        errBox.hidden = !msg;
      };

      const onSetup = async (e) => {
        e.preventDefault();
        setErr('');
        const pw = $('adminSetupPwInput')?.value || '';
        const cf = $('adminSetupConfirmInput')?.value || '';
        if (pw.length < 4) {
          setErr('Mật khẩu Admin phải có ít nhất 4 ký tự.');
          return;
        }
        if (pw !== cf) {
          setErr('Mật khẩu nhập lại không khớp.');
          return;
        }
        try {
          const r = await fetch('/api/auth/setup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ password: pw }),
          });
          const d = await r.json();
          if (!r.ok || !d.ok) {
            setErr(d?.error || 'Không thể thiết lập mật khẩu Admin.');
            return;
          }
          if ($('adminSetupPwInput')) $('adminSetupPwInput').value = '';
          if ($('adminSetupConfirmInput')) $('adminSetupConfirmInput').value = '';
          hideAdminAuthOverlay();
          resolve(true);
        } catch {
          setErr('Lỗi kết nối khi lưu mật khẩu Admin.');
        }
      };

      const onLogin = async (e) => {
        e.preventDefault();
        setErr('');
        const pw = $('adminLoginPwInput')?.value || '';
        if (!pw) {
          setErr('Vui lòng nhập mật khẩu Admin.');
          return;
        }
        try {
          const r = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ password: pw }),
          });
          const d = await r.json();
          if (!r.ok || !d.ok) {
            setErr(d?.error || 'Mật khẩu không đúng.');
            return;
          }
          if ($('adminLoginPwInput')) $('adminLoginPwInput').value = '';
          hideAdminAuthOverlay();
          resolve(true);
        } catch {
          setErr('Lỗi kết nối khi đăng nhập Admin.');
        }
      };

      if (setupForm) setupForm.onsubmit = onSetup;
      if (loginForm) loginForm.onsubmit = onLogin;

      showAdminAuthOverlay(status.configured ? 'login' : 'setup');
    });
  }

  function bindAdminAuthControls() {
    window._onAdminSessionLost = (msg) => {
      state.games = [];
      state.galleryImages = [];
      storage._vaultCache = null;
      ensureAdminLocalAuthenticated().then(() => {
        window.location.reload();
      });
      if ($('adminAuthError') && msg) {
        $('adminAuthError').textContent = msg;
        $('adminAuthError').hidden = false;
      }
    };

    $('adminLockBtn')?.addEventListener('click', async () => {
      try {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
      } catch {}
      state.games = [];
      state.galleryImages = [];
      storage._vaultCache = null;
      showToast('Đã khóa phiên Admin Local.', 'info');
      await ensureAdminLocalAuthenticated();
      window.location.reload();
    });

    const gitPushBtn = $('gitPushBtn');
    gitPushBtn?.addEventListener('click', async () => {
      if (gitPushBtn.disabled) return;
      const origHtml = gitPushBtn.innerHTML;
      gitPushBtn.disabled = true;
      gitPushBtn.classList.add('is-pushing');
      gitPushBtn.textContent = '⏳ Đang Push...';
      try {
        const nowStr = new Intl.DateTimeFormat('vi-VN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }).format(new Date());
        const res = await apiJsonPost('/api/git/push', {
          message: `Update Kho Nhà Yashiro data (${nowStr})`,
        });
        if (res.nothingToPush) {
          showToast(res.message || 'Không có thay đổi mới cần Git Push.', 'info');
        } else {
          showToast(`🚀 Đã Git Push thành công lên nhánh ${res.branch || 'main'}!`, 'success');
        }
      } catch (err) {
        showToast(`Lỗi Git Push: ${err?.message || 'Không thể đẩy lên remote.'}`, 'error');
      } finally {
        gitPushBtn.disabled = false;
        gitPushBtn.classList.remove('is-pushing');
        gitPushBtn.innerHTML = origHtml;
      }
    });

    const pwBackdrop = $('adminPasswordModalBackdrop');
    const closePwModal = () => {
      if (pwBackdrop) pwBackdrop.hidden = true;
    };
    $('adminChangePwBtn')?.addEventListener('click', () => {
      $('adminPasswordForm')?.reset();
      if (pwBackdrop) pwBackdrop.hidden = false;
      setTimeout(() => $('curAdminPwInput')?.focus(), 30);
    });
    $('closeAdminPasswordModalBtn')?.addEventListener('click', closePwModal);
    $('cancelAdminPasswordBtn')?.addEventListener('click', closePwModal);
    pwBackdrop?.addEventListener('click', (e) => {
      if (e.target === pwBackdrop) closePwModal();
    });
    $('adminPasswordForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const curPw = $('curAdminPwInput')?.value || '';
      const newPw = $('newAdminPwInput')?.value || '';
      const cfPw = $('confirmNewAdminPwInput')?.value || '';
      if (newPw.length < 4) {
        showToast('Mật khẩu mới phải có ít nhất 4 ký tự.', 'error');
        return;
      }
      if (newPw !== cfPw) {
        showToast('Mật khẩu mới nhập lại không khớp.', 'error');
        return;
      }
      try {
        await apiJsonPost('/api/auth/change-password', {
          currentPassword: curPw,
          newPassword: newPw,
        });
        closePwModal();
        showToast('Đã đổi mật khẩu Admin Local thành công!', 'success');
      } catch (err) {
        showToast(err.message || 'Không thể đổi mật khẩu.', 'error');
      }
    });
  }

  async function syncMissingFromLegacyIndexedDb() {
    if (!isAdminMode()) return { games: 0, photos: 0 };
    const legacy = await readLegacyIndexedDbSnapshot();
    const existingGameIds = new Set((state.games || []).map((g) => g?.id).filter(Boolean));
    const existingPhotoIds = new Set((state.galleryImages || []).map((p) => p?.id).filter(Boolean));
    let games = 0;
    let photos = 0;

    for (const g of legacy.games) {
      if (!g || !g.title) continue;
      const id = g.id || generateId();
      if (existingGameIds.has(id)) continue;
      const obj = { ...g, id };
      applyLinkDerivedTagsToRecord(obj);
      await storage.put(obj);
      existingGameIds.add(id);
      games++;
    }
    for (const item of legacy.owned) {
      if (!item || !item.title || !item.exePath) continue;
      const id = item.id || generateId();
      if (existingGameIds.has(id)) continue;
      await storage.put({
        id,
        title: item.title,
        titleFont: 'default',
        url: '',
        exePath: normalizeExePath(item.exePath),
        platform: 'PC',
        status: 'completed',
        language: '',
        isAdult18: false,
        playtime: '',
        version: '',
        author: '',
        updateDate: '',
        fileSize: '',
        downloadGroups: [],
        rating: 0,
        tags: [],
        notes: item.notes || '',
        coverImage: sanitizeCoverMediaUrl(item.coverImage),
        gallery: [],
        gameplayVideos: [],
        extraLinks: [],
        isFavorite: false,
        createdAt: item.createdAt || Date.now(),
        updatedAt: item.updatedAt || Date.now(),
        lastOpenedAt: item.lastPlayedAt || null,
      });
      existingGameIds.add(id);
      games++;
    }
    for (const p of legacy.gallery) {
      if (!p || !p.src) continue;
      const id = p.id || generateId();
      if (existingPhotoIds.has(id)) continue;
      await storage.putGallery({ ...p, id });
      existingPhotoIds.add(id);
      photos++;
    }
    return { games, photos };
  }

  async function migrateLegacyIndexedDbToBackendIfNeeded() {
    if (!isAdminMode()) return false;
    try {
      if (localStorage.getItem('gv_backend_migrated_v1') === '1') return false;
    } catch {}

    const legacy = await readLegacyIndexedDbSnapshot();
    const hasLegacyData =
      legacy.games.length > 0 ||
      legacy.gallery.length > 0 ||
      legacy.owned.length > 0 ||
      Boolean(legacy.appearance && legacy.appearance.bgImage);

    if (!hasLegacyData) {
      try {
        localStorage.setItem('gv_backend_migrated_v1', '1');
      } catch {}
      return false;
    }

    let migratedGames = 0;
    let migratedPhotos = 0;
    for (const g of legacy.games) {
      if (!g || !g.title) continue;
      const obj = { ...g, id: g.id || generateId() };
      applyLinkDerivedTagsToRecord(obj);
      await storage.put(obj);
      migratedGames++;
    }
    for (const item of legacy.owned) {
      if (!item || !item.title || !item.exePath) continue;
      await storage.put({
        id: item.id || generateId(),
        title: item.title,
        titleFont: 'default',
        url: '',
        exePath: normalizeExePath(item.exePath),
        platform: 'PC',
        status: 'completed',
        language: '',
        isAdult18: false,
        playtime: '',
        version: '',
        author: '',
        updateDate: '',
        fileSize: '',
        downloadGroups: [],
        rating: 0,
        tags: [],
        notes: item.notes || '',
        coverImage: sanitizeCoverMediaUrl(item.coverImage),
        gallery: [],
        gameplayVideos: [],
        extraLinks: [],
        isFavorite: false,
        createdAt: item.createdAt || Date.now(),
        updatedAt: item.updatedAt || Date.now(),
        lastOpenedAt: item.lastPlayedAt || null,
      });
      migratedGames++;
    }
    for (const p of legacy.gallery) {
      if (!p || !p.src) continue;
      await storage.putGallery({ ...p, id: p.id || generateId() });
      migratedPhotos++;
    }
    if (legacy.appearance) {
      await storage.putSetting('appearance', legacy.appearance);
    }
    try {
      localStorage.setItem('gv_backend_migrated_v1', '1');
    } catch {}
    if (migratedGames > 0 || migratedPhotos > 0) {
      showToast(`Đã đồng bộ ${migratedGames} game & ${migratedPhotos} ảnh cũ sang Backend (thư mục data/)!`, 'success');
    }
    return migratedGames > 0 || migratedPhotos > 0 || Boolean(legacy.appearance);
  }

  // ---------- Bootstrap ----------
  async function init() {
    loadPrefs();
    await storage.init();

    if (isAdminMode()) {
      bindAdminAuthControls();
      await ensureAdminLocalAuthenticated();
    }

    let prevBootStage = '';
    try {
      prevBootStage = localStorage.getItem('gv_boot_stage') || '';
      localStorage.setItem('gv_boot_stage', 'booting');
    } catch {}
    const hasSafeQuery = typeof window !== 'undefined' && /[?&]safemode=1(?:&|$)/i.test(window.location.search || '');
    safeBootRecoveryMode = prevBootStage === 'booting' || hasSafeQuery;

    const vaultCheck = await storage.fetchVault(true);
    if (isAdminMode() && vaultCheck.games.length === 0 && vaultCheck.gallery.length === 0) {
      const didMigrate = await migrateLegacyIndexedDbToBackendIfNeeded();
      if (didMigrate) {
        await storage.fetchVault(true);
      }
    }

    const [, gamesLoaded] = await Promise.all([
      loadAppAppearance(),
      storage.getAll(),
    ]);

    state.games = Array.isArray(gamesLoaded) ? gamesLoaded : [];

    const derivedModified = [];
    for (const g of state.games) {
      if (isAdminMode() && applyLinkDerivedTagsToRecord(g)) {
        derivedModified.push(g);
      }
    }

    bindEvents();
    bindLinkAuditEvents();
    bindTitleListEvents();
    renderGames();
    try {
      localStorage.setItem('gv_boot_stage', 'ok');
    } catch {}
    scheduleUsedTitleFontsLoad(state.games);

    const idleWarm = () => {
      getTagBatchLookup();
      getBaseCatalogIndex();
      if (isAdminMode()) {
        for (const g of derivedModified) {
          storage.put(g).catch(() => {});
        }
      }
    };
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(idleWarm, { timeout: 1500 });
    } else {
      setTimeout(idleWarm, 350);
    }

    if (safeBootRecoveryMode) {
      setTimeout(() => {
        showToast(
          'Phát hiện trang vừa bị lỗi tràn RAM (Out of Memory) — đã tự bật Chế độ An Toàn (tạm ẩn hình nền / GIF nặng) để mở lại trang!',
          'info'
        );
      }, 350);
    }
  }

  init();
})();
