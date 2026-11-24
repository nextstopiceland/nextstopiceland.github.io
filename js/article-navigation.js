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
    navContainer.className = 'fixed bottom-6 left-6 z-40 flex items-center gap-2 transition-all duration-300';
    navContainer.innerHTML = `
      <button onclick="smartGoBack()" 
              class="px-4 py-2.5 bg-[#06101c]/95 hover:bg-[#0c1f36] border border-cyan-400/50 text-cyan-300 hover:text-white backdrop-blur-md shadow-2xl text-xs font-mono tracking-wider flex items-center gap-2 transition-all group">
        <i data-lucide="arrow-left" class="w-4 h-4 text-cyan-400 group-hover:-translate-x-1 transition-transform"></i>
        <span>返回文章列表 Back</span>
      </button>
      <button onclick="window.scrollTo({top: 0, behavior: 'smooth'})"
              class="p-2.5 bg-[#06101c]/95 hover:bg-[#0c1f36] border border-white/20 text-slate-300 hover:text-white backdrop-blur-md shadow-2xl text-xs transition-all">
        <i data-lucide="chevron-up" class="w-4 h-4"></i>
      </button>
    `;
    document.body.appendChild(navContainer);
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

    // 找到當前文章索引
    const currentIndex = articles.findIndex(a => {
      const u = a.url || a.readMoreUrl || '';
      return u.includes(currentFilename);
    });

    const prevArticle = currentIndex > 0 ? articles[currentIndex - 1] : articles[articles.length - 1];
    const nextArticle = currentIndex < articles.length - 1 ? articles[currentIndex + 1] : articles[0];

    // 隨機選出 2 篇同系列或精選延伸推薦
    const currentMeta = currentIndex >= 0 ? articles[currentIndex] : articles[0];
    const otherArticles = articles.filter(a => a.id !== currentMeta.id);
    const related1 = otherArticles[(currentIndex + 3) % otherArticles.length];
    const related2 = otherArticles[(currentIndex + 7) % otherArticles.length];

    root.innerHTML = `
      <section class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-white/10 space-y-10" id="related-reading-section">
        <!-- 頂部上一篇 / 下一篇快速切換 -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- 上一篇 -->
          <a href="${prevArticle.url || '#'}" 
             class="group p-5 bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 hover:border-cyan-400/40 transition-all flex items-center justify-between">
            <div class="space-y-1">
              <span class="text-[10px] font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-1">
                <i data-lucide="arrow-left" class="w-3 h-3"></i> PREVIOUS ISSUE
              </span>
              <h4 class="text-sm font-editorial text-white group-hover:text-cyan-200 transition-colors line-clamp-1">
                ${prevArticle.volNumber || prevArticle.volume} · ${prevArticle.titleZh || prevArticle.titleEn}
              </h4>
            </div>
            <i data-lucide="chevron-left" class="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:-translate-x-1 transition-all"></i>
          </a>

          <!-- 下一篇 -->
          <a href="${nextArticle.url || '#'}" 
             class="group p-5 bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 hover:border-cyan-400/40 transition-all flex items-center justify-between text-right">
            <i data-lucide="chevron-right" class="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all"></i>
            <div class="space-y-1">
              <span class="text-[10px] font-mono text-cyan-400 uppercase tracking-widest flex items-center justify-end gap-1">
                NEXT ISSUE <i data-lucide="arrow-right" class="w-3 h-3"></i>
              </span>
              <h4 class="text-sm font-editorial text-white group-hover:text-cyan-200 transition-colors line-clamp-1">
                ${nextArticle.volNumber || nextArticle.volume} · ${nextArticle.titleZh || nextArticle.titleEn}
              </h4>
            </div>
          </a>
        </div>

        <!-- 延伸閱讀深度專題 (2 篇圖文大卡) -->
        <div class="space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-white/10">
            <div>
              <span class="text-xs font-mono uppercase tracking-widest text-cyan-400 block">CONTINUE EXPEDITION</span>
              <h3 class="font-editorial text-2xl text-white">延伸深度閱讀推薦 (Recommended Dispatches)</h3>
            </div>
            <a href="articles.html" class="text-xs font-mono text-cyan-300 hover:text-white underline underline-offset-4">
              瀏覽全部 50 篇專刊
            </a>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- 推薦 1 -->
            <a href="${related1.url || '#'}" class="group border border-white/15 bg-white/[0.03] hover:border-cyan-400/50 transition-all overflow-hidden flex flex-col justify-between">
              <div class="aspect-[16/9] overflow-hidden bg-slate-900">
                <img src="${related1.coverImage}" alt="${related1.titleZh}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700">
              </div>
              <div class="p-5 space-y-2">
                <span class="text-[10px] font-mono text-cyan-400 uppercase">${related1.volNumber || related1.volume} · ${related1.categoryZh || '極地專刊'}</span>
                <h4 class="font-editorial text-lg text-white group-hover:text-cyan-200 transition-colors line-clamp-1">${related1.titleZh}</h4>
                <p class="text-xs text-slate-400 font-light line-clamp-2">${related1.summaryZh}</p>
              </div>
            </a>

            <!-- 推薦 2 -->
            <a href="${related2.url || '#'}" class="group border border-white/15 bg-white/[0.03] hover:border-cyan-400/50 transition-all overflow-hidden flex flex-col justify-between">
              <div class="aspect-[16/9] overflow-hidden bg-slate-900">
                <img src="${related2.coverImage}" alt="${related2.titleZh}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700">
              </div>
              <div class="p-5 space-y-2">
                <span class="text-[10px] font-mono text-cyan-400 uppercase">${related2.volNumber || related2.volume} · ${related2.categoryZh || '極地專刊'}</span>
                <h4 class="font-editorial text-lg text-white group-hover:text-cyan-200 transition-colors line-clamp-1">${related2.titleZh}</h4>
                <p class="text-xs text-slate-400 font-light line-clamp-2">${related2.summaryZh}</p>
              </div>
            </a>
          </div>
        </div>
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
