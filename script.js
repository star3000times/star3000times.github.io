/* ==========================================================================
   Xinyu Liu · Page Behaviour
   Theme & Bilingual Toggle, Footnote, Filters, Lazy Video Stream, Lightbox
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  function save(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  /* 1. Theme Toggle (Warm Paper Light <-> Obsidian Studio Dark) */
  var themeBtn = document.getElementById('theme-toggle');
  var themeLabel = document.getElementById('theme-label');
  var iconMoon = document.getElementById('icon-moon');
  var iconSun = document.getElementById('icon-sun');
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function syncThemeUI() {
    var isDark = root.getAttribute('data-theme') === 'dark';
    var isZh = root.getAttribute('lang') !== 'en';
    if (iconMoon) iconMoon.hidden = isDark;
    if (iconSun) iconSun.hidden = !isDark;
    if (themeLabel) {
      themeLabel.textContent = isDark
        ? (isZh ? '浅色' : 'Light')
        : (isZh ? '深色' : 'Dark');
    }
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0a0a0a' : '#ffffff');
    }
  }

  function setTheme(dark) {
    if (dark) {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    save('xl_theme', dark ? 'dark' : 'light');
    syncThemeUI();
    window.dispatchEvent(new CustomEvent('xl:theme', { detail: { dark: dark } }));
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') !== 'dark');
    });
  }

  /* 2. Bilingual Toggle (zh-CN <-> en) */
  var langBtn = document.getElementById('lang-toggle');
  var langLabel = document.getElementById('lang-label');

  function syncLangUI() {
    var lang = root.getAttribute('lang') || 'zh-CN';
    var isEn = lang === 'en';
    if (langLabel) {
      langLabel.textContent = isEn ? '中文' : 'EN';
    }
    if (langBtn) {
      langBtn.setAttribute('aria-label', isEn ? '切换为中文' : 'Switch to English');
    }
    syncThemeUI();
  }

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      var next = root.getAttribute('lang') === 'en' ? 'zh-CN' : 'en';
      root.setAttribute('lang', next);
      save('xl_lang', next);
      syncLangUI();
      window.dispatchEvent(new CustomEvent('xl:lang', { detail: { lang: next } }));
    });
  }

  syncLangUI();

  /* 3. Sticky Header Border on Scroll */
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 4. Editorial Footnote Definition Toggle */
  var fnBtn = document.getElementById('fn-btn');
  var fnDef = document.getElementById('fn-def');
  if (fnBtn && fnDef) {
    fnBtn.addEventListener('click', function () {
      var open = !fnDef.hidden;
      fnDef.hidden = open;
      fnBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  }

  /* 5. Work & Video Stream Topic Filter */
  var filterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  var streamItems = document.querySelectorAll('#stream-list .stream-item');

  function applyFilter(topic) {
    streamItems.forEach(function (item) {
      var tags = ' ' + (item.getAttribute('data-topics') || '') + ' ';
      var match = topic === 'all' || tags.indexOf(' ' + topic + ' ') !== -1;
      item.hidden = !match;
    });
    filterBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-filter') === topic ? 'true' : 'false');
    });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.getAttribute('data-filter'));
    });
  });

  /* 6. Viewport-Aware Lazy Autoplay Video Stream */
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var lazyVideos = document.querySelectorAll('video[data-src]');

  if ('IntersectionObserver' in window && !saveData && !reduceMotion) {
    var vidObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        if (entry.isIntersecting) {
          if (!video.getAttribute('src')) {
            video.src = video.getAttribute('data-src');
            video.load();
          }
          var playPromise = video.play();
          if (playPromise && playPromise.catch) {
            playPromise.catch(function () {});
          }
        } else if (!video.paused) {
          video.pause();
        }
      });
    }, { rootMargin: '180px 0px' });

    lazyVideos.forEach(function (v) { vidObserver.observe(v); });
  }

  /* 7. Full-Resolution Video Lightbox Dialog */
  var dialog = document.getElementById('video-dialog');
  var dialogVideo = document.getElementById('dialog-video');
  var dialogTitle = document.getElementById('dialog-title');
  var dialogClose = document.getElementById('dialog-close');

  function openLightbox(src, title) {
    if (!dialog || !dialogVideo || !src) return;
    if (dialogTitle) dialogTitle.textContent = title || 'Preview';
    dialogVideo.src = src;
    if (dialog.showModal) {
      dialog.showModal();
    } else {
      window.open(src, '_blank');
      return;
    }
    var p = dialogVideo.play();
    if (p && p.catch) p.catch(function () {});
  }

  function closeLightbox() {
    if (!dialog) return;
    if (dialogVideo) {
      dialogVideo.pause();
      dialogVideo.removeAttribute('src');
      dialogVideo.load();
    }
    if (dialog.open && dialog.close) dialog.close();
  }

  document.querySelectorAll('[data-open-video]').forEach(function (trigger) {
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      openLightbox(
        trigger.getAttribute('data-open-video'),
        trigger.getAttribute('data-video-title')
      );
    });
    if (trigger.getAttribute('role') === 'button') {
      trigger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(
            trigger.getAttribute('data-open-video'),
            trigger.getAttribute('data-video-title')
          );
        }
      });
    }
  });

  if (dialogClose) dialogClose.addEventListener('click', closeLightbox);
  if (dialog) {
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeLightbox();
    });
    dialog.addEventListener('close', function () {
      if (dialogVideo) dialogVideo.pause();
    });
  }

  /* 8. GitHub Stars Live Fetcher (cached 24h, stays hidden if offline) */
  function formatStars(n) {
    return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);
  }

  document.querySelectorAll('.stars-badge[data-repo]').forEach(function (badge) {
    var repo = badge.getAttribute('data-repo');
    var cacheKey = 'xl_stars:' + repo;
    var countEl = badge.querySelector('.star-count');
    if (!repo || !countEl) return;

    function renderCount(n) {
      if (n <= 0) return;
      countEl.textContent = formatStars(n);
      badge.hidden = false;
    }

    var raw = read(cacheKey);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (Date.now() - parsed.t < 86400000) {
          renderCount(parsed.n);
          return;
        }
      } catch (e) {}
    }

    fetch('https://api.github.com/repos/' + repo)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && typeof data.stargazers_count === 'number') {
          save(cacheKey, JSON.stringify({ t: Date.now(), n: data.stargazers_count }));
          renderCount(data.stargazers_count);
        }
      })
      .catch(function () {});
  });

  /* 9. Inline BibTeX Toggle & One-Click Copy */
  document.querySelectorAll('[data-bib-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-bib-toggle');
      var box = document.getElementById(targetId);
      if (!box) return;
      var open = !box.hidden;
      box.hidden = open;
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  });

  document.querySelectorAll('[data-bib-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-bib-copy');
      var codeEl = document.getElementById(targetId);
      if (!codeEl || !navigator.clipboard) return;
      navigator.clipboard.writeText(codeEl.textContent.trim()).then(function () {
        var orig = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = orig; }, 1400);
      }).catch(function () {});
    });
  });
})();
