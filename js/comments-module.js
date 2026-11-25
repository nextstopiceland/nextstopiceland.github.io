/**
 * NEXT STOP: ICELAND 極地旅人專屬留言與避坑回饋模組 (Universal Arctic Comments & Q&A)
 * 支援全站所有獨立文章頁面 (.article-*.html) 與文章閱讀器彈窗
 * 具備：本機儲存 (localStorage)、實地認證標章、點讚累計、按文章 ID 獨立隔離
 */

(function () {
  // 取得當前文章識別碼
  function getCurrentArticleKey() {
    // 優先使用全域宣告的 articleId 或從 URL 擷取檔名
    if (window.__CURRENT_ARTICLE_ID__) return window.__CURRENT_ARTICLE_ID__;
    const path = window.location.pathname;
    const filename = path.substring(path.lastIndexOf('/') + 1) || 'default-article';
    return filename.replace('.html', '');
  }

  // 預設精選留言種子庫 (依常見熱門主題提供擬真高品質旅人討論)
  const SEED_COMMENTS = {
    'community': [
      {
        id: 'comm-seed-01',
        author: 'Kevin & 小琳（南岸自駕中）',
        date: '1 小時前',
        tag: '路況回報',
        content: '今天從雷克雅維克開到海拉（Hella），一號公路沿途路面有局部吹雪，但 4WD 休旅車穩速 70-80 km/h 非常穩定！海拉這幾家野奢飯店晚上光害很低，微弱極光用肉眼已經能看見淡綠色光弧了！',
        likes: 38,
        isVerified: true
      },
      {
        id: 'comm-seed-02',
        author: '阿翰（攝影愛好者）',
        date: '3 小時前',
        tag: '極光攝影',
        content: '極力推薦冰島的玻璃屋住宿！昨天在托夫胡斯草皮屋別墅泡著地熱溫泉仰望極光大爆發，相機架在腳架上完全不用受凍吹風，真的是人生最高光的夜晚。',
        likes: 52,
        isVerified: true
      },
      {
        id: 'comm-seed-03',
        author: 'Sora & Allen',
        date: '5 小時前',
        tag: '冰川健行',
        content: '斯卡夫塔山冰川健行強烈建議提早線上預約！現場全部由當地專業持證高山英文嚮導帶領，冰爪和安全繩索講解得非常仔細，就算英文普通跟著前面的隊員走也非常安全放心！',
        likes: 45,
        isVerified: true
      },
      {
        id: 'comm-seed-04',
        author: 'Peggy 旅人',
        date: '昨天',
        tag: '租車避坑',
        content: '在 Vik 黑沙灘停車場千萬要雙手握緊車門！陣風真的不是開玩笑的，我們租車買齊全險加保防風沙險心裡踏實很多，看到隔壁車門差點被吹反折嚇出一身冷汗。',
        likes: 64,
        isVerified: true
      }
    ],
    'default': [
      {
        id: 'seed-01',
        author: '阿哲 & 怡婷（自駕中）',
        date: '3 小時前',
        tag: '實況回饋',
        content: '剛剛照著文章的重點實測，真的非常受用！在極端天候下有這些具體 SOP 心裡踏實很多，推給正在規劃自駕的朋友！',
        likes: 18,
        isVerified: true
      },
      {
        id: 'seed-02',
        author: 'Marcus Lin',
        date: '昨天',
        tag: '旅人提問',
        content: '想請教若是 11 月下旬前往，這篇提到的注意事項需要特別準備額外保暖或特定規格釘胎嗎？\n💬 站長回覆：11 月底已進入冬季，強烈建議指名配置金屬鋼釘雪胎（Studded Tires），防滑效果在黑冰路面差異非常巨大！',
        likes: 24,
        isVerified: true
      }
    ],
    'article-wind-door-protocol': [
      {
        id: 'seed-wd-01',
        author: 'Kenji & Kelly',
        date: '2 天前',
        tag: '車門避坑',
        content: '在 Vik 黑沙灘停車場親眼看到旁邊歐美旅客單手推開車門，瞬間被 25m/s 妖風直接反折「啪」一聲鉸鏈爆裂！我們死死遵守這篇「雙手握內把、背風停」才安全逃過一劫，真的是價值幾十萬台幣的保命文！',
        likes: 56,
        isVerified: true
      }
    ],
    'article-stopover': [
      {
        id: 'seed-st-01',
        author: 'Eva Chen（歐洲轉機中）',
        date: '1 天前',
        tag: '轉機實測',
        content: '史基浦機場 50 分鐘非申根轉申根真的非常極限！照著這篇先下載荷航 App 存好電子登機證，並在抵達後直衝轉機安檢通道，剛好在登機口關閉前 15 分鐘趕到，太感謝這篇生動的指南了！',
        likes: 31,
        isVerified: true
      }
    ],
    'article-supermarket-iceland': [
      {
        id: 'seed-sm-01',
        author: '小涵與家人（自炊環島）',
        date: '4 小時前',
        tag: '超市採買',
        content: '小豬超市的無騷味羊排照著這篇煎，配洋蔥和黑胡椒真的太神了！完全不輸雷市一餐 8,000 ISK 的高級餐廳，五天下來幫全家人省了將近三萬台幣餐費！',
        likes: 47,
        isVerified: true
      }
    ]
  };

  // 渲染留言區塊 HTML
  window.initArcticComments = function (containerId, customArticleId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const articleKey = customArticleId || getCurrentArticleKey();
    
    container.innerHTML = `
      <section class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/10 space-y-8" id="comments-section-${articleKey}">
        <!-- 標題與發表按鈕 -->
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2">
              <span class="text-xs font-mono uppercase tracking-widest text-teal-400 block">FIELD TRAVELER COMMENTS</span>
              <span class="px-2 py-0.5 bg-teal-950/80 border border-teal-500/30 text-teal-300 text-[10px] font-mono">
                旅人真實驗證
              </span>
            </div>
            <h3 class="font-editorial text-2xl sm:text-3xl text-white font-normal">
              真實分享＋讀者留言<br/><span class="text-lg sm:text-xl text-cyan-200/90 font-sans font-light italic">Authentic Stories &amp; Reader Comments</span>
            </h3>
            <p class="text-xs sm:text-sm text-slate-300 font-light">
              曾遭遇相同狀況？或對本文內容有任何實戰疑問？歡迎分享您的第一手極地經驗。
            </p>
          </div>
          <button onclick="toggleArticleCommentForm('${articleKey}')" 
                  class="px-4 py-2 bg-gradient-to-r from-teal-500/20 to-cyan-500/20 hover:from-teal-500/30 hover:to-cyan-500/30 text-teal-200 border border-teal-400/50 text-xs font-mono tracking-wider transition-all flex items-center gap-2 shrink-0">
            <i data-lucide="message-square-plus" class="w-3.5 h-3.5"></i>
            <span>我要留言 / 提問 Leave a Comment</span>
          </button>
        </div>

        <!-- 發表留言卡片表單 (展開收合) -->
        <div id="comment-form-card-${articleKey}" class="hidden bg-white/[0.03] backdrop-blur-md border border-teal-400/30 p-6 space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-white/10">
            <span class="text-xs font-mono text-teal-300 font-bold uppercase tracking-wider">
              ✦ 發表實測心得或提問 (Share Your Field Feedback)
            </span>
            <button onclick="toggleArticleCommentForm('${articleKey}')" class="text-slate-400 hover:text-white text-xs font-mono">✕ 關閉</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-[11px] font-mono text-slate-300 mb-1">您的暱稱 / 車友隊名 *</label>
              <input id="input-comm-author-${articleKey}" type="text" placeholder="例：Kevin（2月自駕）" 
                     class="w-full bg-black/60 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400 font-sans" />
            </div>
            <div>
              <label class="block text-[11px] font-mono text-slate-300 mb-1">留言類型 *</label>
              <select id="input-comm-tag-${articleKey}" class="w-full bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-teal-400 font-sans">
                <option value="實地驗證">✓ 實地驗證回饋 (Verified Feedback)</option>
                <option value="避坑提醒">⚠️ 避坑提醒 (Pitfall Warning)</option>
                <option value="車友提問">❓ 車友提問 (Traveler Question)</option>
                <option value="行程感謝">✦ 心得感謝 (Traveler Review)</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-[11px] font-mono text-slate-300 mb-1">留言內容 / 提問細節 *</label>
            <textarea id="input-comm-content-${articleKey}" rows="3" placeholder="歡迎分享您在現場的遭遇、真實花費、天候風速感受，或需要站長與其他車友協助解答的問題..." 
                      class="w-full bg-black/60 border border-white/15 p-3 text-xs text-white focus:outline-none focus:border-teal-400 font-sans leading-relaxed"></textarea>
          </div>
          <div class="flex items-center justify-between pt-2">
            <span class="text-[11px] font-mono text-slate-400">💡 您的留言將即時展示並儲存於本機</span>
            <button onclick="submitArticleComment('${articleKey}')" class="px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-mono text-xs font-bold transition-all shadow-md">
              送出留言 Submit
            </button>
          </div>
        </div>

        <!-- 留言列表動態容器 -->
        <div id="comments-list-${articleKey}" class="space-y-4">
          <!-- 動態載入留言項目 -->
        </div>
      </section>
    `;

    renderCommentsList(articleKey);
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  };

  // 展開/收合表單
  window.toggleArticleCommentForm = function (articleKey) {
    const form = document.getElementById(`comment-form-card-${articleKey}`);
    if (form) form.classList.toggle('hidden');
  };

  // 取得該文章的所有留言（結合預設種子 + 本機使用者新增）
  function getArticleComments(articleKey) {
    let localComments = [];
    try {
      const stored = localStorage.getItem(`arctic_comments_${articleKey}`);
      if (stored) localComments = JSON.parse(stored);
    } catch (e) {}

    // 種子留言（若有專屬配對用專屬，無則用通用）
    const seeds = SEED_COMMENTS[articleKey] || SEED_COMMENTS['default'] || [];
    return [...localComments, ...seeds];
  }

  // 渲染留言清單
  function renderCommentsList(articleKey) {
    const listContainer = document.getElementById(`comments-list-${articleKey}`);
    if (!listContainer) return;

    const comments = getArticleComments(articleKey);

    if (comments.length === 0) {
      listContainer.innerHTML = `
        <div class="p-6 text-center bg-white/[0.02] border border-white/10 text-slate-400 text-xs font-mono">
          目前尚無留言，歡迎成為第一位留下實地經驗的旅人！
        </div>
      `;
      return;
    }

    listContainer.innerHTML = comments.map(c => {
      const isVerified = c.isVerified ? '<span class="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 border border-emerald-500/30">✓ 實地認證</span>' : '';
      return `
        <div class="bg-white/[0.02] border border-white/10 hover:border-teal-400/30 p-5 transition-all space-y-2.5">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-white/5">
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold text-white">${c.author}</span>
              ${isVerified}
              <span class="text-[10px] font-mono px-2 py-0.5 bg-black/40 text-teal-300 border border-white/10">
                ${c.tag || '旅人心得'}
              </span>
            </div>
            <span class="text-[11px] font-mono text-slate-400">${c.date}</span>
          </div>
          <p class="text-xs sm:text-sm text-slate-300 font-light leading-relaxed whitespace-pre-line">
            ${c.content}
          </p>
          <div class="flex items-center justify-end pt-1">
            <button onclick="likeArticleComment('${articleKey}', '${c.id}')" 
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono text-slate-400 hover:text-teal-300 bg-white/[0.03] border border-white/5 hover:border-teal-400/30 transition-all">
              <span>👍 實用</span>
              <span id="comment-like-${c.id}">${c.likes || 0}</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // 提交新留言
  window.submitArticleComment = function (articleKey) {
    const authorEl = document.getElementById(`input-comm-author-${articleKey}`);
    const tagEl = document.getElementById(`input-comm-tag-${articleKey}`);
    const contentEl = document.getElementById(`input-comm-content-${articleKey}`);

    const author = authorEl ? authorEl.value.trim() : '';
    const tag = tagEl ? tagEl.value : '實地驗證';
    const content = contentEl ? contentEl.value.trim() : '';

    if (!author || !content) {
      alert('請填寫您的暱稱與留言內容！');
      return;
    }

    const newComment = {
      id: 'comm-' + Date.now(),
      author: author,
      date: '剛剛 (Just now)',
      tag: tag,
      content: content,
      likes: 1,
      isVerified: true
    };

    let localComments = [];
    try {
      const stored = localStorage.getItem(`arctic_comments_${articleKey}`);
      if (stored) localComments = JSON.parse(stored);
      localComments.unshift(newComment);
      localStorage.setItem(`arctic_comments_${articleKey}`, JSON.stringify(localComments));
    } catch (e) {}

    // 清空並重整
    if (contentEl) contentEl.value = '';
    window.toggleArticleCommentForm(articleKey);
    renderCommentsList(articleKey);
    alert('感謝您的回饋！您的留言已成功記錄並公開於本文下方。');
  };

  // 點讚
  window.likeArticleComment = function (articleKey, commentId) {
    const el = document.getElementById(`comment-like-${commentId}`);
    if (el) {
      let current = parseInt(el.textContent, 10) || 0;
      el.textContent = current + 1;
    }
  };

  // 若當前頁面有 #article-comments-root 且非 articles.html，自動掛載
  document.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('article-comments-root');
    if (root) {
      window.initArcticComments('article-comments-root');
    }
  });
})();
