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
    if (document.getElementById('nav-favorites-link')) return;

    const count = getFavorites().length;

    // 建立小圖示容器 (包含留言板小 ICON + 收藏愛心 ICON)
    const iconGroup = document.createElement('div');
    iconGroup.id = 'nav-quick-icons';
    iconGroup.className = 'flex items-center gap-2 shrink-0';

    // 1. 留言板小 ICON (純圖示)
    const commLink = document.createElement('a');
    commLink.id = 'nav-community-icon';
    commLink.href = 'community.html';
    commLink.title = '冰島旅遊經驗留言板';
    commLink.className = 'w-8 h-8 rounded-full border border-teal-400/40 bg-teal-950/40 hover:bg-teal-900/60 text-teal-300 hover:text-white flex items-center justify-center text-xs transition-colors shrink-0';
    commLink.innerHTML = '<svg class="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';

    // 2. 收藏愛心 ICON (無收藏文字，純愛心 + 數字標籤)
    const favLink = document.createElement('a');
    favLink.id = 'nav-favorites-link';
    favLink.href = 'favorites.html';
    favLink.title = '我的行程收藏';
    favLink.className = 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-rose-400/40 bg-rose-950/30 hover:bg-rose-900/50 text-xs font-mono text-rose-300 hover:text-white transition-colors shrink-0';
    favLink.innerHTML = '<span class="text-sm text-rose-400">♥</span><span class="fav-nav-count px-1 py-0.2 rounded-full bg-rose-500/20 text-[10px]">' + count + '</span>';

    iconGroup.appendChild(commLink);
    iconGroup.appendChild(favLink);

    // 精確尋找導覽列右側容器 (絕不可退回整個 header nav，避免跑到 LOGO 後方)
    const langBtn = document.getElementById('lang-btn') || document.getElementById('lang-toggle-btn');
    if (langBtn && langBtn.parentNode) {
      // 放在翻譯按鈕右邊
      langBtn.parentNode.insertBefore(iconGroup, langBtn.nextSibling);
      return;
    }

    const rightContainer = document.querySelector('header nav > div:last-child');
    if (rightContainer && rightContainer !== document.querySelector('header nav > div:first-child')) {
      rightContainer.appendChild(iconGroup);
      return;
    }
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
      category: '冰島旅行整理',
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
      btn.innerHTML = active ? '<span>♥</span>' : '<span>♡</span>';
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
      '#dining-cards-grid > div',
      '#dishes-grid > div',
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
      btn.className = 'card-fav-btn absolute top-2.5 right-2.5 z-20 w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-md border transition-all cursor-pointer shadow-lg';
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
