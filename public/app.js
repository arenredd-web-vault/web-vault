(() => {
  const data = Array.isArray(window.VAULT_TEMPLATES) ? window.VAULT_TEMPLATES : [];

  const CATEGORIES = [
    'All',
    'Shaders & WebGL',
    'Forms & UI',
    'Landing Pages',
    '3D & Interactive',
    'Portfolios',
    'Cybersecurity',
    'Dashboards',
    'Agency & Studio',
    'Terminal & OS',
    'Minimal',
    'Scroll Animation',
    'Games & Apps',
    'Tutorials & Assets',
  ];

  const state = {
    query: '',
    category: 'All',
    sort: 'featured',
  };

  const gridEl = document.getElementById('cardsGrid');
  const chipsEl = document.getElementById('categoryChips');
  const searchEl = document.getElementById('searchInput');
  const searchKbdEl = document.getElementById('searchKbd');
  const countEl = document.getElementById('resultsCount');
  const clearBtn = document.getElementById('clearFiltersBtn');
  const emptyStateEl = document.getElementById('emptyState');
  const emptyResetBtn = document.getElementById('emptyResetBtn');
  const allCatBtn = document.getElementById('allCatBtn');
  const allCatLabel = document.getElementById('allCatLabel');
  const exploreBtn = document.getElementById('exploreBtn');
  const scrollRightBtn = document.getElementById('scrollChipsRight');
  const segBtns = Array.from(document.querySelectorAll('.seg-btn'));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderChips() {
    chipsEl.innerHTML = CATEGORIES.filter((c) => c !== 'All')
      .map((cat) => {
        const active = state.category === cat ? ' active' : '';
        return `<button class="cat-chip${active}" data-cat="${escapeHtml(cat)}" type="button">${escapeHtml(cat)}</button>`;
      })
      .join('');
    allCatLabel.textContent = state.category === 'All' ? 'All' : state.category;
    allCatBtn.style.background =
      state.category === 'All' ? 'rgba(255,255,255,0.1)' : 'rgba(167,139,250,0.22)';
    allCatBtn.style.borderColor =
      state.category === 'All' ? 'rgba(255,255,255,0.14)' : 'rgba(167,139,250,0.45)';
  }

  function getFiltered() {
    const q = state.query.trim().toLowerCase();
    let list = data.filter((item) => {
      const catMatch =
        state.category === 'All' ||
        item.category === state.category ||
        (Array.isArray(item.tags) && item.tags.includes(state.category));
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.name,
        item.category,
        item.stack,
        item.description,
        ...(item.tags || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (state.sort === 'alpha') {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (state.sort === 'featured') {
      list = [...list].sort((a, b) => {
        if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
        return (a.order ?? 999) - (b.order ?? 999);
      });
    } else {
      list = [...list].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
    }

    return list;
  }

  function renderGrid() {
    const list = getFiltered();
    const total = data.length;
    const isFiltered = state.category !== 'All' || state.query.trim().length > 0;

    countEl.textContent = isFiltered
      ? `Showing ${list.length} of ${total} templates`
      : `${total} live-recorded templates · Click any card to open repo`;
    clearBtn.hidden = !isFiltered;

    if (list.length === 0) {
      gridEl.innerHTML = '';
      emptyStateEl.hidden = false;
      return;
    }

    emptyStateEl.hidden = true;
    gridEl.innerHTML = list
      .map((item) => {
        const badge = item.featured
          ? `<span class="card-badge" title="Featured">★</span>`
          : '';
        const previewSrc = `./previews/${encodeURIComponent(item.name)}.mp4`;
        const posterSrc = `./posters/${encodeURIComponent(item.name)}.jpg`;
        const primaryUrl = item.liveUrl || item.repoUrl;
        const repoBtn = `<button class="card-repo-pill" type="button" data-repo="${escapeHtml(item.repoUrl)}" aria-label="Open GitHub repo for ${escapeHtml(item.title)}">Repo ↗</button>`;
        const liveBtn = item.liveUrl
          ? `<span class="card-live-pill">Live ↗</span>`
          : '';
        return `
          <a
            class="card"
            href="${escapeHtml(primaryUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="${escapeHtml(item.title)} — ${escapeHtml(item.category)} (${item.liveUrl ? 'opens live site' : 'opens GitHub repository'})"
            title="${escapeHtml(item.description || item.title)}"
          >
            <div class="card-media">
              <video
                src="${previewSrc}"
                poster="${posterSrc}"
                loop
                muted
                playsinline
                preload="none"
                aria-label="${escapeHtml(item.title)} live preview"
                onerror="this.parentElement.classList.add('is-fallback'); this.parentElement.innerHTML='<span class=&quot;fallback-title&quot;>${escapeHtml(item.title).replace(/'/g, '&#39;')}</span><span class=&quot;fallback-stack&quot;>${escapeHtml(item.stack || item.category).replace(/'/g, '&#39;')}</span>';"
              ></video>
              ${badge}
              <span class="card-play-dot" aria-hidden="true"></span>
              <span class="card-actions-row">${liveBtn}${repoBtn}</span>
            </div>
            <div class="card-meta">
              <span class="card-title">${escapeHtml(item.title)}</span>
              <span class="card-category">${escapeHtml(item.category)}</span>
            </div>
          </a>
        `;
      })
      .join('');
  }

  function resetFilters() {
    state.query = '';
    state.category = 'All';
    searchEl.value = '';
    searchKbdEl.hidden = false;
    renderChips();
    renderGrid();
  }

  // Events
  chipsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-chip');
    if (!btn) return;
    const cat = btn.getAttribute('data-cat');
    state.category = state.category === cat ? 'All' : cat;
    renderChips();
    renderGrid();
  });

  allCatBtn.addEventListener('click', () => {
    state.category = 'All';
    renderChips();
    renderGrid();
  });

  exploreBtn.addEventListener('click', () => {
    document.getElementById('vault-grid').scrollIntoView({ behavior: 'smooth' });
  });

  segBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      segBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      state.sort = btn.getAttribute('data-sort') || 'featured';
      renderGrid();
    });
  });

  searchEl.addEventListener('input', () => {
    state.query = searchEl.value;
    searchKbdEl.hidden = state.query.length > 0;
    renderGrid();
  });

  clearBtn.addEventListener('click', resetFilters);
  emptyResetBtn.addEventListener('click', resetFilters);

  const signOutBtn = document.getElementById('signOutBtn');
  if (signOutBtn && window.VAULT_AUTH) {
    signOutBtn.addEventListener('click', () => window.VAULT_AUTH.signOut(true));
  }

  scrollRightBtn.addEventListener('click', () => {
    chipsEl.scrollBy({ left: 260, behavior: 'smooth' });
  });

  // Hover / focus-to-play: zero simultaneous autoplay for buttery 60fps scrolling
  let activeVideo = null;
  function stopActiveVideo(except = null) {
    if (activeVideo && activeVideo !== except) {
      activeVideo.pause();
      activeVideo.closest('.card')?.classList.remove('is-playing');
      activeVideo = null;
    }
  }
  function startCardVideo(card) {
    const video = card.querySelector('video');
    if (!video) return;
    stopActiveVideo(video);
    activeVideo = video;
    card.classList.add('is-playing');
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }
  function stopCardVideo(card) {
    const video = card.querySelector('video');
    if (!video) return;
    video.pause();
    card.classList.remove('is-playing');
    if (activeVideo === video) activeVideo = null;
  }

  gridEl.addEventListener('click', (e) => {
    const repoBtn = e.target.closest('.card-repo-pill');
    if (repoBtn) {
      e.preventDefault();
      e.stopPropagation();
      const url = repoBtn.getAttribute('data-repo');
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    }
  });

  gridEl.addEventListener('pointerenter', (e) => {
    const card = e.target.closest('.card');
    if (card) startCardVideo(card);
  }, true);
  gridEl.addEventListener('pointerleave', (e) => {
    const card = e.target.closest('.card');
    if (card && !card.contains(e.relatedTarget)) stopCardVideo(card);
  }, true);
  gridEl.addEventListener('focusin', (e) => {
    const card = e.target.closest('.card');
    if (card) startCardVideo(card);
  });
  gridEl.addEventListener('focusout', (e) => {
    const card = e.target.closest('.card');
    if (card && !card.contains(e.relatedTarget)) stopCardVideo(card);
  });

  // Keyboard shortcut "/" to focus search, Esc to clear
  window.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== searchEl && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      searchEl.focus();
    } else if (e.key === 'Escape' && document.activeElement === searchEl) {
      searchEl.blur();
      if (state.query) {
        state.query = '';
        searchEl.value = '';
        searchKbdEl.hidden = false;
        renderGrid();
      }
    }
  });

  renderChips();
  renderGrid();
})();
