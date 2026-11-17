/**
 * 全站收藏功能模組 (Favorites & Location-Optimized Affiliate Engine)
 */
(function () {
  const STORAGE_KEY = 'iceland_favorites_v1';

  function getFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveFavorites(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
    updateNavbarBadge();
  }

  function isFavorited(id) {
    return getFavorites().some(item => item.id === id);
  }

  function toggleFavorite(item) {
    let list = getFavorites();
    const idx = list.findIndex(x => x.id === item.id);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift({
        id: item.id,
        title: item.title || '冰島精選行程',
        category: item.category || '冰島旅遊',
        location: item.location || 'Iceland',
        url: item.url || window.location.pathname.split('/').pop() || 'index.html',
        imageUrl: item.imageUrl || 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=900&q=80',
        savedAt: Date.now()
      });
    }
    saveFavorites(list);
    return idx < 0;
  }

  function updateNavbarBadge() {
    const count = getFavorites().length;
    document.querySelectorAll('.fav-nav-count').forEach(el => {
      el.textContent = count;
    });
  }

  function injectNavbarFavoriteLink() {
    const nav = document.querySelector('header nav');
    if (!nav || document.getElementById('nav-favorites-link')) return;
    const count = getFavorites().length;
    const link = document.createElement('a');
    link.id = 'nav-favorites-link';
    link.href = 'favorites.html';
    link.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-cyan-400/40 bg-cyan-950/40 hover:bg-cyan-900/60 text-xs font-mono text-cyan-300 hover:text-white transition-colors shrink-0';
    link.innerHTML = `<span>♥</span><span>收藏</span><span class="fav-nav-count px-1.5 py-0.5 rounded-full bg-cyan-400/20 text-[10px]">${count}</span>`;
    nav.appendChild(link);
  }

  function injectArticleFavoriteButton() {
    const path = window.location.pathname.split('/').pop() || '';
    if (!path.startsWith('article-')) return;
    const nav = document.querySelector('header nav');
    if (!nav || document.getElementById('article-fav-btn')) return;

    const titleEl = document.querySelector('h1');
    const heroImg = document.getElementById('article-hero-img');
    const item = {
      id: 'page:' + path,
      title: titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim() : document.title,
      category: '冰島攻略文章',
      location: 'Iceland',
      url: path,
      imageUrl: heroImg ? heroImg.src : ''
    };

    const btn = document.createElement('button');
    btn.id = 'article-fav-btn';
    btn.type = 'button';
    const renderBtn = () => {
      const active = isFavorited(item.id);
      btn.className = active
        ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-rose-400/60 bg-rose-500/20 text-rose-300 text-xs font-mono transition-colors cursor-pointer'
        : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/25 bg-white/5 hover:border-cyan-400/60 text-slate-200 text-xs font-mono transition-colors cursor-pointer';
      btn.innerHTML = active ? '<span>♥</span><span>已收藏</span>' : '<span>♡</span><span>收藏文章</span>';
    };
    renderBtn();
    btn.addEventListener('click', () => {
      toggleFavorite(item);
      renderBtn();
    });

    const favNav = document.getElementById('nav-favorites-link');
    if (favNav) {
      nav.insertBefore(btn, favNav);
    } else {
      nav.appendChild(btn);
    }
  }

  function injectCardFavoriteButtons() {
    const selectors = [
      '#destinations-grid > div',
      '#glacier-tours-grid > div',
      '#articles-grid > div',
      '.grid > div.group'
    ];
    const cards = document.querySelectorAll(selectors.join(','));
    cards.forEach((card, idx) => {
      if (card.querySelector('.card-fav-btn')) return;
      const titleEl = card.querySelector('h3, h4');
      if (!titleEl) return;
      const title = titleEl.textContent.replace(/\s+/g, ' ').trim();
      const imgEl = card.querySelector('img');
      const linkEl = card.querySelector('a[href]');
      const id = 'card:' + title.slice(0, 60);

      if (getComputedStyle(card).position === 'static') {
        card.style.position = 'relative';
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'card-fav-btn absolute top-3 right-3 z-20 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all cursor-pointer';
      const syncState = () => {
        const active = isFavorited(id);
        btn.style.backgroundColor = active ? 'rgba(244, 63, 94, 0.25)' : 'rgba(6, 16, 28, 0.7)';
        btn.style.borderColor = active ? 'rgba(251, 113, 133, 0.7)' : 'rgba(255, 255, 255, 0.25)';
        btn.style.color = active ? '#fda4af' : '#e2e8f0';
        btn.textContent = active ? '♥' : '♡';
        btn.title = active ? '取消收藏' : '加入收藏';
      };
      syncState();

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite({
          id,
          title,
          category: document.title.split('|')[0].trim(),
          location: title,
          url: linkEl ? linkEl.getAttribute('href') : (window.location.pathname.split('/').pop() || 'index.html'),
          imageUrl: imgEl ? imgEl.src : ''
        });
        syncState();
      });

      card.appendChild(btn);
    });
  }

  function init() {
    injectNavbarFavoriteLink();
    injectArticleFavoriteButton();
    injectCardFavoriteButtons();
    setTimeout(injectCardFavoriteButtons, 900);
    setTimeout(injectCardFavoriteButtons, 2200);
  }

  window.IcelandFavorites = {
    getAll: getFavorites,
    toggle: toggleFavorite,
    isFavorited: isFavorited,
    remove: function (id) {
      saveFavorites(getFavorites().filter(x => x.id !== id));
    },
    refreshCards: injectCardFavoriteButtons
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
