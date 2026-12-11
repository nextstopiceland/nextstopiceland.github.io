/**
 * NEXT STOP: ICELAND 全域文章智慧返回與延伸閱讀推薦模組
 * (Smart Return Navigation & Dynamic Next/Prev Recommendations)
 */

(function () {
  // 1. 智慧返回函式 (優先返回來源上一頁，若為外部直接開啟則優雅導回 articles.html)
  window.smartGoBack = function () {
    if (document.referrer && (document.referrer.includes(window.location.hostname) || document.referrer.includes('articles.html') || document.referrer.includes('index.html'))) {
      window.history.back();
    } else {
      window.location.href = 'articles.html';
    }
  };

  // 2. 自動在 DOM 插入浮動快速返回按鈕
  function injectFloatingReturnButton() {
    if (document.getElementById('floating-quick-nav')) return;

    const navContainer = document.createElement('div');
    navContainer.id = 'floating-quick-nav';
    navContainer.className = 'mx-auto flex max-w-6xl items-center gap-5 px-4 pb-8 lg:fixed lg:bottom-6 lg:left-6 lg:z-40 lg:w-fit lg:border lg:border-white/15 lg:bg-slate-950 lg:py-2';
    navContainer.innerHTML = `
      <a href="articles.html" onclick="smartGoBack(); return false;"
         class="text-cyan-300 hover:text-white text-xs underline underline-offset-4">
        文章列表
      </a>
      <button type="button" onclick="window.scrollTo({top: 0, behavior: 'smooth'})"
              class="text-slate-300 hover:text-white text-xs underline underline-offset-4">
        回頂部
      </button>
    `;
    const footer = document.querySelector("footer");
    if (footer) footer.before(navContainer);
  }

  // 3. 自動渲染延伸閱讀 (Next / Prev Articles & Related Recommendations)
  function injectRelatedArticles() {
    const root = document.getElementById('article-related-root');
    if (!root) return;

    const currentFilename = window.location.pathname.substring(window.location.pathname.lastIndexOf('/') + 1);
    const articles = (window.__EMBEDDED_ARTICLES_DATA__ && window.__EMBEDDED_ARTICLES_DATA__.fieldArticles) 
      ? window.__EMBEDDED_ARTICLES_DATA__.fieldArticles 
      : [];

    if (articles.length === 0) return;

    const currentIndex = articles.findIndex(article => article.url === currentFilename);
    if (currentIndex < 0) return;

    const current = articles[currentIndex];
    const previous = articles[(currentIndex + articles.length - 1) % articles.length];
    const next = articles[(currentIndex + 1) % articles.length];
    const remaining = articles.filter(article => article !== current);
    const sameSeries = remaining.filter(article => article.seriesId === current.seriesId);
    const related = [...new Set([...sameSeries, ...remaining])].slice(0, 2);
    const linkClass = 'text-cyan-300 hover:text-white underline underline-offset-4';

    root.innerHTML = `
      <section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/10 space-y-6"
               id="related-reading-section">
        <h2 class="font-editorial text-2xl text-white" lang="en">Continue Reading</h2>
        <p class="text-sm text-slate-300" lang="zh-Hant">延伸閱讀</p>
        <nav class="grid gap-5 sm:grid-cols-2" aria-label="上一篇與下一篇">
          ${[[previous, '上一篇'], [next, '下一篇']].map(([article, label]) => `
            <div>
              <p class="text-xs text-slate-400">${label}</p>
              <a class="${linkClass} text-sm" href="${article.url}">${article.titleZh}</a>
            </div>
          `).join('')}
        </nav>
        <div class="grid gap-4 sm:grid-cols-2">
          ${related.map(article => `
            <div class="border border-white/15">
              <img src="${article.coverImage}" alt="" loading="lazy" class="w-full aspect-video object-cover">
              <div class="p-4">
                <h3 class="font-editorial text-xl text-white" lang="en">${article.titleEn}</h3>
                <p class="mt-1 text-sm" lang="zh-Hant">
                  <a class="${linkClass}" href="${article.url}">${article.titleZh}</a>
                </p>
              </div>
            </div>
          `).join('')}
        </div>
        <a href="articles.html" class="${linkClass} text-sm">瀏覽全部文章</a>
      </section>
    `;

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // 4. 初始化執行
  document.addEventListener('DOMContentLoaded', () => {
    // 只有在具體文章頁面 (包含 article-*.html) 才啟用浮動返回與延伸閱讀
    if (window.location.pathname.includes('article-')) {
      injectFloatingReturnButton();
      injectRelatedArticles();
    }
  });
})();
