/* ============================================================
   大道至簡 — Shared scripts
   - Nav scroll state
   - IntersectionObserver reveal-on-scroll
   - FAQ accordion
   - Mobile nav toggle
   ============================================================ */

(function () {
  'use strict';

  // --- 介面文字的語言對照 ---
  // 簡體版（zh-cn/）與繁體版共用這一支 scripts.js，所以會顯示給使用者看的
  // 幾句話要跟著 <html lang> 走，否則簡體頁面會跳出繁體訊息。
  const LANG = (document.documentElement.lang || '').startsWith('zh-Hans') ? 'cn' : 'tw';
  const T = (key) => ({
    formMissing:  { tw: '請填寫稱呼、電子郵件與信件內容。',
                    cn: '请填写称呼、电子邮件与信件内容。' },
    formNoBackend:{ tw: '線上表單尚未啟用，請改寄 ',  cn: '在线表单尚未启用，请改寄 ' },
    formNoBackend2:{tw: '，我們一樣會回覆您。',      cn: '，我们一样会回复您。' },
    formSending:  { tw: '寄送中…',                 cn: '发送中…' },
    formSent:     { tw: '已寄出 · 謝謝您',          cn: '已发送 · 谢谢您' },
    formOk:       { tw: '收到了。確認信已寄到您的信箱，我們會在三個工作日內回覆。',
                    cn: '收到了。确认信已发到您的邮箱，我们会在三个工作日内回复。' },
    formFail:     { tw: '寄送沒有成功，請改寄 ',      cn: '发送没有成功，请改寄 ' },
    formFail2:    { tw: '，或稍後再試一次。',        cn: '，或稍后再试一次。' },
    countAll:     { tw: ' 篇文章',                 cn: ' 篇文章' },
    countOne:     { tw: ' 篇',                    cn: ' 篇' },
    countNone:    { tw: '：文章整理中，之後陸續放進來。', cn: '：文章整理中，之后陆续放进来。' },
    carouselPause:{ tw: '暫停輪播',                 cn: '暂停轮播' },
    carouselPlay: { tw: '繼續輪播',                 cn: '继续轮播' },
    copied:       { tw: '已複製，到微信搜尋貼上',    cn: '已复制，到微信搜索粘贴' },
    copyFail:     { tw: '請長按名稱自行複製',        cn: '请长按名称自行复制' },
  }[key][LANG]);


  // --- 圖片載不到時的替代標記 ---
  // 帶 data-fallback-mark 的 <img> 若 404，換成圓形字標（與其他卡片同一套樣式），
  // 讓版面在「圖還沒上傳」時看起來仍然是完整的，而不是破圖或「待補」字樣。
  document.querySelectorAll('img[data-fallback-mark]').forEach((img) => {
    const swap = () => {
      if (!img.isConnected) return;
      const mark = document.createElement('div');
      mark.className = 'icon-mark';
      mark.textContent = img.dataset.fallbackMark;
      img.replaceWith(mark);
    };
    // 這支腳本掛在 </body> 前，圖片 404 可能在腳本執行前就發生了，
    // 所以除了監聽 error，也要補檢查「已經載入失敗」的狀態。
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener('error', swap, { once: true });
  });

  // --- 一鍵複製（連繫頁：微信公眾號名稱） ---
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener('click', () => {
      const text = btn.dataset.copy;
      const done = (msg, ok) => {
        btn.textContent = msg;
        btn.classList.toggle('copied', ok);
        setTimeout(() => { btn.textContent = label; btn.classList.remove('copied'); }, 2400);
      };
      const fallback = () => {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { /* 舊瀏覽器 */ }
        ta.remove();
        done(ok ? T('copied') : T('copyFail'), ok);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => done(T('copied'), true), fallback);
      } else fallback();
    });
  });

  // --- 照片輪播（雲南頁開場）：投影片寫在 HTML 裡，沒有 JS 也看得到第一張 ---
  document.querySelectorAll('[data-carousel]').forEach((box) => {
    const track = box.querySelector('[data-carousel-track]');
    const dots = box.querySelector('[data-carousel-dots]');
    const pauseBtn = box.querySelector('[data-carousel-pause]');
    const slides = Array.from(track.children);
    if (slides.length < 2) { dots.hidden = true; pauseBtn.hidden = true; return; }
    const dotBtns = Array.from(dots.children);
    // 系統關掉動態效果的人，預設不自動換張（還是可以點、可以滑）
    let now = 0, timer = null, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const setPauseUI = () => {
      pauseBtn.classList.toggle('paused', paused);
      pauseBtn.setAttribute('aria-label', paused ? T('carouselPlay') : T('carouselPause'));
    };
    // 第一張以外的照片網址放在 data-*（見 yunnan.html），輪到前一張時才換上
    const wake = (el) => {
      if (!el) return;
      el.querySelectorAll('[data-srcset]').forEach((s) => { s.srcset = s.dataset.srcset; delete s.dataset.srcset; });
      el.querySelectorAll('img[data-src]').forEach((m) => { m.src = m.dataset.src; delete m.dataset.src; });
    };
    if (document.readyState === 'complete') wake(slides[1]);
    else window.addEventListener('load', () => wake(slides[1]));
    const show = (i) => {
      now = (i + slides.length) % slides.length;
      wake(slides[now]); wake(slides[(now + 1) % slides.length]);
      slides.forEach((el, k) => {
        el.classList.toggle('on', k === now);
        if (k === now) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', 'true');
      });
      dotBtns.forEach((b, k) => { if (k === now) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    };
    const play = () => {
      clearInterval(timer);
      timer = paused || document.hidden ? null : setInterval(() => show(now + 1), 5500);
    };
    dots.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      show(dotBtns.indexOf(b)); play();
    });
    pauseBtn.addEventListener('click', () => { paused = !paused; setPauseUI(); play(); });
    // 手機左右滑動換張
    let x0 = null;
    track.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { show(now + (dx < 0 ? 1 : -1)); play(); }
    }, { passive: true });
    document.addEventListener('visibilitychange', play);
    setPauseUI();
    play();
  });

  // --- 真實照片載不到時，露出底下的色塊 ---
  // 色塊在 CSS 背景層，照片是上面的 <img>。圖 404 時把 <img> 移掉，
  // 色塊就會露出來，不會變成破圖圖示——跟上面的 icon-mark 是同一個道理。
  document.querySelectorAll('.img-placeholder img').forEach((img) => {
    const drop = () => (img.closest('picture') || img).remove();
    if (img.complete && img.naturalWidth === 0) drop();
    else img.addEventListener('error', drop, { once: true });
  });

  // --- Nav scroll state ---
  const nav = document.querySelector('.nav');
  if (nav) {
    const setNavState = () => {
      if (window.scrollY > 32) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    };
    setNavState();
    window.addEventListener('scroll', setNavState, { passive: true });
  }

  // --- Mobile nav toggle ---
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.nav-menu');
  if (toggle && menu) {
    const closeMenu = () => {
      menu.classList.remove('open');
      if (nav) nav.classList.remove('menu-open');
      toggle.textContent = '≡';
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('open');
      if (nav) nav.classList.toggle('menu-open', isOpen);
      toggle.textContent = isOpen ? '✕' : '≡';
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // 點擊選單以外的地方自動收合
    document.addEventListener('click', (e) => {
      if (menu.classList.contains('open') && !nav.contains(e.target)) {
        closeMenu();
      }
    });

    // 點擊任何導覽項目後自動收合
    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // 視窗拉寬時自動還原狀態
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && menu.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  // --- 首頁證據區塊：數字從 0 跳到最終值（[data-countup]） ---
  // HTML 裡寫的就是最終值（年數由 tools/build_site.sh 組站時填好），這裡只在「確定要播」時才歸零：
  // 沒有 JS、瀏覽器不支援、或開了「減少動態」，就什麼都不做，看到的是完整版。
  // 只播一次；最後一幀換回原文，所以「+」「年」與小數位不會出錯。
  const countup = document.querySelector('[data-countup]');
  if (countup && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const nums = [...countup.querySelectorAll('.proof-num[data-count]')];
    // 每個數字真正會跳的那一段文字：有 data-since 的用那個 span，否則用第一段文字（「200」，不含 <small>+</small>）
    const holders = nums.map((el) => el.querySelector('[data-since]') ||
      [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()));
    const finals = holders.map((h) => h && h.textContent);
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    if (holders.every(Boolean)) {
      countup.classList.add('countup-armed');
      nums.forEach((el, i) => {
        // 跳動中讓螢幕閱讀器只讀到最終值
        const said = document.createElement('span');
        said.textContent = el.textContent;
        said.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;';
        el.after(said);
        el.setAttribute('aria-hidden', 'true');
        holders[i].textContent = '0';
      });

      const run = (el, i) => {
        const target = parseFloat(finals[i]);
        const decimals = Number(el.dataset.decimals || 0);
        const delay = i * 150, duration = 1200;
        let start = null;
        const tick = (now) => {
          if (start === null) start = now;
          const t = Math.min(Math.max((now - start - delay) / duration, 0), 1);
          holders[i].textContent = (target * easeOut(t)).toFixed(decimals);
          if (t < 1) requestAnimationFrame(tick);
          else {
            holders[i].textContent = finals[i];
            el.classList.add('counted');
            el.removeAttribute('aria-hidden');
            el.nextElementSibling.remove();
          }
        };
        requestAnimationFrame(tick);
      };

      const cio = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        cio.disconnect();
        countup.classList.add('countup-played');
        nums.forEach(run);
      }, { threshold: 0.4 });
      cio.observe(countup.querySelector('.proof-grid'));
    }
  }

  // --- Reveal on scroll (IntersectionObserver) ---
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      // 只數「這一批真的進場的」，而且照垂直位置排序。
      // 原本直接用 entries 的索引，但那一批裡混著沒進場的元素，數量又隨捲動
      // 速度而變，所以同一個版面每次捲的節奏都不一樣；單獨進場時 idx 是 0，
      // 根本沒有 stagger。
      const arriving = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

      arriving.forEach((entry, idx) => {
        // 階數設上限：一次進來十個，最後一個不該等 0.7 秒才出現。
        setTimeout(() => entry.target.classList.add('in'), Math.min(idx, 4) * 80);
        io.unobserve(entry.target);
      });
    // threshold 用 0：只要露出一點就算進場。原本是 0.12，但隱私權政策那種整篇包在一個 .reveal 裡的長文，
    // 在手機上高 7000 多 px，可見比例永遠到不了 12%，整篇就一直是透明的（頁面看起來空白）。
    }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    // Fallback: just show everything
    reveals.forEach((el) => el.classList.add('in'));
  }

  // --- FAQ accordion ---
  // aria-expanded 要跟著開合走，否則用螢幕閱讀器的人不知道這一題是開還是關。
  // 在這裡設初始值而不是寫死在 HTML 裡，是因為沒有 JS 時手風琴根本不會收合，
  // 那時候標成 false 反而是錯的。
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-q');
    if (q) {
      q.setAttribute('aria-expanded', item.classList.contains('open') ? 'true' : 'false');
      q.addEventListener('click', () => {
        const open = item.classList.toggle('open');
        q.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
  });

  // --- 幸福誌分類篩選 ---
  // 分類寫在每張卡片的 .meta 裡（例如「產地故事 · 2026.08」），
  // 從那裡取第一段當分類，不需要另外維護一份對照表。
  const filters = document.querySelectorAll('.filter');
  const cards = document.querySelectorAll('.article-list > .article-card');
  if (filters.length && cards.length) {
    const catOf = (card) => {
      const meta = card.querySelector('.meta');
      return meta ? meta.textContent.split('·')[0].trim() : '';
    };
    const status = document.querySelector('.filter-status');

    filters.forEach((f) => {
      f.addEventListener('click', () => {
        filters.forEach((x) => {
          x.classList.remove('active');
          x.setAttribute('aria-pressed', 'false');
        });
        f.classList.add('active');
        f.setAttribute('aria-pressed', 'true');

        const want = f.dataset.cat;
        let shown = 0;
        cards.forEach((c) => {
          const hit = want === '全部' || catOf(c) === want;
          c.hidden = !hit;
          if (hit) shown++;
        });
        if (status) {
          status.textContent = want === '全部'
            ? shown + T('countAll')
            : shown === 0
              ? want + T('countNone')
              : want + '：' + shown + T('countOne');
        }
      });
    });

    // 初始狀態的篇數
    const status0 = document.querySelector('.filter-status');
    if (status0) status0.textContent = cards.length + T('countAll');
    filters.forEach((x) => x.setAttribute('aria-pressed', String(x.classList.contains('active'))));

    // 網址帶分類就直接篩選：journal.html#幸福餐桌
    // （專欄首頁的「文章」入口用這個；沒有 JS 時就是看全部文章）
    const wanted = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (wanted) {
      const target = [...filters].find((x) => x.dataset.cat === wanted);
      if (target) {
        target.click();
        const bar = document.querySelector('.filters');
        if (bar) {
          const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          bar.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
        }
      }
    }
  }

  // --- 商品卡帶著商品名去寫信 ---
  // 卡片在 HTML 裡就是 <a href="connect.html">，沒有 JS 也點得到連繫頁。
  // 這裡只是把商品名接上去；名字讀自卡片自己的 h3，所以改了 h3 連結就跟著變，
  // 不需要在 href 裡再維護一份（兩份遲早會不同步）。
  document.querySelectorAll('a.product').forEach((card) => {
    const h3 = card.querySelector('h3');
    const name = h3 ? h3.textContent.trim() : '';
    if (!name) return;
    const base = card.getAttribute('href').split('?')[0];
    card.setAttribute('href', base + '?item=' + encodeURIComponent(name));
  });

  // 連繫頁：把帶過來的商品名填進「想聊的事情」，省得訪客再打一次
  const itemParam = new URLSearchParams(location.search).get('item');
  if (itemParam) {
    const subject = document.getElementById('subject');
    if (subject) {
      // 只當成文字填進 value，不碰 innerHTML；長度設上限，避免網址被塞奇怪的東西
      subject.value = itemParam.slice(0, 100);
      const msg = document.getElementById('message');
      if (msg) {
        // 捲到表單並把游標放在第一個要填的欄位，讓人看見已經填好一半
        const name = document.getElementById('name');
        (name || subject).focus({ preventScroll: true });
        subject.closest('form').scrollIntoView({ block: 'center' });
      }
    }
  }

  // --- Letter form → Cloudflare Worker（和幸福餐桌課程頁共用；見 executive-table/worker/letters.js）---
  // 來信存進 D1，通知寄到 dadaoissimple@gmail.com，並寄一封收信確認給寫信的人；在 /admin「大道至簡來信」分頁查看。
  // 留空時表單「不會」假裝寄出，而是請訪客改用 Email —— 寧可麻煩，也不要讓來信憑空消失。
  const FORM_ENDPOINT = 'https://executive-table.jianchiachi.workers.dev/api/letter';
  const FALLBACK_EMAIL = 'dadaoissimple@gmail.com';

  const letterForm = document.querySelector('.letter-form');
  if (letterForm) {
    const btn = letterForm.querySelector('button[type=submit]');
    const status = letterForm.querySelector('.form-status');
    const btnLabel = btn ? btn.textContent : '';

    const say = (text, kind) => {
      if (!status) return;
      status.textContent = text || '';
      status.className = 'form-status' + (kind ? ' ' + kind : '');
    };

    letterForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const data = new FormData(letterForm);
      data.append('lang', LANG === 'cn' ? 'zh-Hans' : 'zh-Hant');
      data.append('page', location.pathname + location.search);
      const missing = ['name', 'email', 'message']
        .find((k) => !String(data.get(k) || '').trim());

      if (missing) {
        say(T('formMissing'), 'err');
        const field = letterForm.querySelector('[name="' + missing + '"]');
        if (field) field.focus();
        return;
      }

      if (!FORM_ENDPOINT) {
        say(T('formNoBackend') + FALLBACK_EMAIL + T('formNoBackend2'), 'err');
        return;
      }

      if (btn) { btn.disabled = true; btn.textContent = T('formSending'); }
      say('');

      // 用 FormData 送出（multipart），屬於「簡單請求」，瀏覽器不必先發 CORS 預檢。
      fetch(FORM_ENDPOINT, { method: 'POST', body: data })
        .then((res) => res.json())
        .then((out) => {
          if (!out || !out.ok) throw new Error((out && out.error) || 'failed');
          letterForm.reset();
          if (btn) btn.textContent = T('formSent');
          say(T('formOk'), 'ok');
        })
        .catch(() => {
          if (btn) { btn.disabled = false; btn.textContent = btnLabel; }
          say(T('formFail') + FALLBACK_EMAIL + T('formFail2'), 'err');
        });
    });
  }

  // --- 雲南好物前端即時連動與折疊/篩選（方案 C 雙保險：桌機與手機共用）---
  const syncContainer = document.querySelector('[data-products-sync]');
  if (syncContainer) {
    const isCn = LANG === 'cn';
    const shopRoot = isCn ? '../shop/' : 'shop/';
    const primaryJson = shopRoot + (isCn ? 'products.zh-cn.json' : 'products.json');
    const fallbackJson = shopRoot + 'products.json';
    const toggleBtn = document.querySelector('.btn-products-toggle');
    const filterBtns = document.querySelectorAll('.filters [data-shelf]');
    const LIMIT = 6;

    let currentShelf = 'all';
    let isExpanded = false;

    const updateVisibility = () => {
      const cards = Array.from(syncContainer.querySelectorAll('.product'));
      const matching = cards.filter((c) => {
        const shelf = c.getAttribute('data-shelf') || 'season';
        return currentShelf === 'all' || shelf === currentShelf;
      });

      cards.forEach((c) => {
        const shelf = c.getAttribute('data-shelf') || 'season';
        const match = currentShelf === 'all' || shelf === currentShelf;
        if (!match) {
          c.classList.add('is-hidden');
          c.style.display = 'none';
        }
      });

      matching.forEach((c, idx) => {
        if (!isExpanded && idx >= LIMIT) {
          c.classList.add('is-hidden');
          c.style.display = 'none';
        } else {
          c.classList.remove('is-hidden');
          c.classList.add('in');
          c.style.display = 'flex';
        }
      });

      syncContainer.classList.toggle('is-collapsed', !isExpanded);

      if (toggleBtn) {
        if (matching.length <= LIMIT) {
          toggleBtn.style.display = 'none';
        } else {
          toggleBtn.style.display = 'inline-block';
          toggleBtn.setAttribute('aria-expanded', String(isExpanded));
          const arrow = isExpanded ? '↑' : '↓';
          if (isExpanded) {
            toggleBtn.innerHTML = isCn
              ? `收起部分选物 <span class="arrow">${arrow}</span>`
              : `收起部分選物 <span class="arrow">${arrow}</span>`;
          } else {
            const hiddenCount = matching.length - LIMIT;
            toggleBtn.innerHTML = isCn
              ? `展开全部 ${matching.length} 款选物（还有 ${hiddenCount} 款）<span class="arrow">${arrow}</span>`
              : `展開全部 ${matching.length} 款選物（還有 ${hiddenCount} 款）<span class="arrow">${arrow}</span>`;
          }
        }
      }
    };

    const renderCard = (p) => {
      const variants = (p.variants || []).filter((v) => v.active !== false);
      const prices = variants.map((v) => v.price).filter((pr) => typeof pr === 'number');
      const minPrice = prices.length ? Math.min(...prices) : 0;
      const hasRange = new Set(prices).size > 1;
      const priceText = 'NT$ ' + minPrice.toLocaleString() + (hasRange ? ' 起' : '');
      const askText = isCn ? '到选购页 →' : '到選購頁 →';
      const imgJpg = p.img ? (shopRoot + p.img) : '';
      const imgWebp = imgJpg.endsWith('.jpg') ? imgJpg.replace(/\.jpg$/, '.webp') : imgJpg;
      const alt = p.imgAlt || p.name || '';
      const cat = (p.cat || '').toUpperCase();
      const name = p.name || '';
      const intro = p.intro || p.origin || '';
      const shelf = p.shelf || 'season';

      return (
        `<a class="product reveal in" href="${shopRoot}" data-shelf="${shelf}">` +
          `<div class="img-placeholder tea">` +
            `<picture>` +
              `<source srcset="${imgWebp}" type="image/webp">` +
              `<img src="${imgJpg}" alt="${alt}" width="800" height="1000" loading="lazy" decoding="async">` +
            `</picture>` +
          `</div>` +
          `<div class="cat">${cat}</div>` +
          `<h3>${name}</h3>` +
          `<p class="origin">${intro}</p>` +
          `<p class="price">${priceText}</p>` +
          `<span class="ask">${askText}</span>` +
        `</a>`
      );
    };

    const applyProducts = (products) => {
      const active = products.filter((p) => p && p.active !== false);
      if (!active.length) return;

      const currentNames = Array.from(syncContainer.querySelectorAll('h3'))
        .map((h) => h.textContent.trim())
        .join('|');
      const newNames = active.map((p) => (p.name || '').trim()).join('|');
      const currentPrices = Array.from(syncContainer.querySelectorAll('.price'))
        .map((pr) => pr.textContent.trim())
        .join('|');
      const newPrices = active.map((p) => {
        const variants = (p.variants || []).filter((v) => v.active !== false);
        const prices = variants.map((v) => v.price).filter((pr) => typeof pr === 'number');
        const minPrice = prices.length ? Math.min(...prices) : 0;
        const hasRange = new Set(prices).size > 1;
        return 'NT$ ' + minPrice.toLocaleString() + (hasRange ? ' 起' : '');
      }).join('|');

      // 資料若有變更，才進行 DOM 重新繪製
      if (currentNames !== newNames || currentPrices !== newPrices) {
        syncContainer.innerHTML = active.map(renderCard).join('');
        syncContainer.querySelectorAll('.img-placeholder img').forEach((img) => {
          const drop = () => (img.closest('picture') || img).remove();
          if (img.complete && img.naturalWidth === 0) drop();
          else img.addEventListener('error', drop, { once: true });
        });
        updateVisibility();
      }
    };

    // 註冊分類篩選事件
    if (filterBtns.length) {
      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          filterBtns.forEach((b) => {
            b.classList.remove('active');
            b.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
          currentShelf = btn.getAttribute('data-shelf') || 'all';
          isExpanded = false;
          updateVisibility();
        });
      });
    }

    // 註冊展開/收合事件
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        isExpanded = !isExpanded;
        updateVisibility();
        if (!isExpanded) {
          const header = document.getElementById('tea') || syncContainer;
          header.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    // 初始執行一次能即刻設定可見性
    updateVisibility();

    // 接著非同步抓取 JSON 做雙保險同步
    fetch(primaryJson)
      .then((res) => (res.ok ? res.json() : fetch(fallbackJson).then((r) => r.json())))
      .then((data) => {
        if (data && Array.isArray(data.products)) applyProducts(data.products);
      })
      .catch(() => {});
  }
})();
