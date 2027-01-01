(() => {
  'use strict';
  const DATA = window.FARMACIA_DATA || { products: [], categories: [], brands: [], fx: 5.8 };
  const PRODUCTS = DATA.products;
  const BY_HANDLE = new Map(PRODUCTS.map(p => [p.handle, p]));
  const FX = DATA.fx || 5.8;

  // ---- Ampola avulsa: variantes por marca, geradas automaticamente das caixas 15mg em estoque ----
  const AMPOLA_BASE_HANDLE = 'ampola-avulsa-15mg';
  const AMPOLA_BOX_RE = /15\s*MG/i;
  function ampolaBrandSlug(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  (function buildAmpolaVariants() {
    const base = BY_HANDLE.get(AMPOLA_BASE_HANDLE);
    if (!base) return;
    const seen = new Set();
    const variants = [];
    for (const p of PRODUCTS) {
      if (!p || p.isAmpolaBase) continue;
      if (p.category !== 'Controle de Peso' || !AMPOLA_BOX_RE.test(p.name || '') || !p.brand || !p.inStock) continue;
      const slug = ampolaBrandSlug(p.brand);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      const v = {
        handle: 'ampola-15mg-' + slug,
        name: 'AMPOLA ' + String(p.brand).toUpperCase() + ' 15MG/0,5ML',
        brand: p.brand,
        category: 'Controle de Peso',
        description: base.description,
        img: base.img,
        pixUSD: base.pixUSD,
        pixBRL: base.pixBRL,
        struckBRL: '', badge: '', discount: 0,
        isNew: false, isKit: false, bestSeller: false, inStock: true,
        kind: 'ampola', ampolaBrand: p.brand, ampolaSourceHandle: p.handle,
        unitUSD: base.unitUSD, tiers: base.tiers
      };
      variants.push(v);
      BY_HANDLE.set(v.handle, v);
    }
    base.ampolaVariants = variants;
    base.inStock = variants.length > 0;
  })();

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = usd => 'R$\u00a0' + Number(usd * FX).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd = v => 'US$ ' + Number(v).toFixed(2);

  const ICON = {
    bag: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide w-3.5 h-3.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    arrow: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide w-4 h-4"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    x: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide w-5 h-5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    search: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide w-5 h-5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    filter: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide w-3.5 h-3.5 accent-ink"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
    trash: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide w-4 h-4"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
    check: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide w-4 h-4"><path d="M20 6 9 17l-5-5"/></svg>',
    pin: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide w-4 h-4"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
    phone: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide w-4 h-4"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  };

  /* ---------------- Toast ---------------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.opacity = '0'; }, 2600);
  }

  /* ---------------- Hero carousel ---------------- */
  (function hero() {
    const track = $('#hero-track');
    if (!track) return;
    const slides = $$(':scope > div', track);
    const dots = $$('.hero-dots button');
    let idx = 0, timer;
    function go(n) {
      idx = (n + slides.length) % slides.length;
      track.style.transform = `translate3d(${-idx * 100}%, 0px, 0px)`;
      slides.forEach((s, i) => s.setAttribute('aria-hidden', String(i !== idx)));
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }
    function auto() { clearInterval(timer); timer = setInterval(() => go(idx + 1), 6000); }
    $('#hero-prev')?.addEventListener('click', () => { go(idx - 1); auto(); });
    $('#hero-next')?.addEventListener('click', () => { go(idx + 1); auto(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { go(i); auto(); }));
    let startX = null;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) go(idx + (dx < 0 ? 1 : -1));
      startX = null;
      auto();
    }, { passive: true });
    auto();
  })();

  /* ---------------- Home catalog tabs ---------------- */
  const TAB_FILTERS = {
    'Tirzepatida': p => /tirze|tirzepatida|lipoless|lipoland|slimex|gluconex|^tg\s/i.test(p.name),
    'Retatrutida': p => /retatrutid[ae]|reta verde/i.test(p.name),
    'Anabolizantes': p => /hormonais e anabolizantes/i.test(p.category),
    'Harmonização': p => /botox|dysport/i.test(p.name),
    'Farmacêutico em geral': () => true,
  };
  function homeCards(filter, limit = 100) {
    let items = PRODUCTS.filter(filter).sort((a, b) => (Number(b.inStock) - Number(a.inStock)) || (b.bestSeller - a.bestSeller) || (b.discount - a.discount));
    return items.slice(0, limit);
  }
  function renderHomeTab(name) {
    const box = $('#home-tab-products');
    if (box) box.innerHTML = homeCards(TAB_FILTERS[name] || (() => true), 100).map(cardHTML).join('');
  }
  function cardHTML(p) {
    const href = '#/produto/' + encodeURIComponent(p.handle);
    return `<div class="theme-card fg-prod-card${p.inStock ? '' : ' is-soldout'} rounded-2xl overflow-hidden flex flex-col group border border-gray-200/90 shadow-[0_3px_12px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.08)] hover:border-gray-300 transition-all duration-300" data-handle="${esc(p.handle)}">
<a class="fg-prod-media relative w-full bg-white overflow-hidden block h-40 sm:h-44" href="${href}"><img alt="${esc(p.name)}" width="320" height="320" loading="lazy" decoding="async" class="w-full h-full object-contain p-2 group-hover:scale-[1.03] transition-transform duration-500 ease-out" src="${esc(p.img)}">${!p.inStock ? `<div class="absolute top-2.5 left-2.5 z-10 soldout-badge text-white text-[10px] font-black tracking-wide px-2.5 py-0.5 rounded-full shadow-sm">ESGOTADO</div>` : (p.badge ? `<div class="absolute top-2.5 left-2.5 z-10 discount-badge text-white text-[10px] font-black tracking-wide px-2.5 py-0.5 rounded-full shadow-sm">${esc(p.badge)}</div>` : '')}</a>
<div class="flex-1 flex flex-col justify-between p-2.5 gap-1.5"><div>${p.brand ? `<div class="flex items-center gap-2 mb-1"><span class="fg-brand bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-[10px] font-semibold px-2 py-0.5 rounded-full">${esc(p.brand)}</span></div>` : ''}<a class="block group-hover:text-[var(--accent)] transition-colors" href="${href}"><h3 class="font-bold text-[var(--text-primary)] line-clamp-2 leading-snug text-xs min-h-[2rem]">${esc(p.name)}</h3></a></div>
<div class="border-t border-[var(--border)] flex flex-col gap-2.5 pt-2"><div class="min-w-0 flex-1"><div class="flex items-center gap-1.5 leading-none mb-1 min-h-[14px]"><span class="fg-price-label text-[9px] sm:text-[10px] text-[var(--text-muted)] font-medium uppercase tracking-wider">A partir de</span>${p.struckBRL ? `<span class="fg-old text-[11px] text-[var(--text-muted)] line-through font-mono">${esc(p.struckBRL)}</span>` : ''}</div><div class="flex items-center gap-1.5 flex-nowrap"><strong class="font-black font-mono whitespace-nowrap block leading-tight pix-price text-[15px] sm:text-base">${esc(p.pixBRL)}</strong><span class="pix-badge text-white text-[8px] font-black px-1.5 py-0.5 rounded shrink-0 tracking-wide">PIX</span></div></div>
<div class="flex items-center gap-1.5">${!p.inStock ? `<button type="button" disabled aria-disabled="true" class="fg-btn-add fg-btn-soldout flex-1 min-w-0 h-9 rounded-xl border font-bold text-xs flex items-center justify-center gap-1 sm:gap-1.5"><span class="whitespace-nowrap">Esgotado</span></button>` : (p.isAmpolaBase ? `<a class="fg-btn-add flex-1 min-w-0 h-9 rounded-xl border font-bold text-xs flex items-center justify-center gap-1 sm:gap-1.5 transition-all duration-200 active:scale-95 border-[var(--accent)] accent-ink bg-[var(--accent)] text-[#1A1608]" href="${href}"><span class="whitespace-nowrap">Escolher marca</span></a>` : `<button type="button" class="add-to-cart fg-btn-add flex-1 min-w-0 h-9 rounded-xl border font-bold text-xs flex items-center justify-center gap-1 sm:gap-1.5 transition-all duration-200 active:scale-95 border-[var(--accent)] accent-ink bg-transparent hover:bg-[var(--accent)] hover:text-[#1A1608]" data-handle="${esc(p.handle)}">${ICON.bag}<span class="whitespace-nowrap">Adicionar</span></button>`)}<a class="fg-btn-view bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[#1A1608] font-bold text-xs h-9 px-3 sm:px-3.5 rounded-xl transition-all flex items-center justify-center gap-1 shrink-0 active:scale-95" href="${href}"><span>Ver</span>${ICON.arrow}</a></div></div></div></div>`;
  }

  $$('[role="tab"][data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.tab;
      $$('[role="tab"][data-tab]').forEach(b => {
        b.setAttribute('aria-selected', String(b === btn));
        b.classList.remove('promo-tab-active', 'tab-highlight');
        b.classList.add('bg-[var(--bg-card)]');
      });
      btn.classList.remove('bg-[var(--bg-card)]');
      btn.classList.add('tab-highlight');
      renderHomeTab(name);
    });
  });
  const firstTab = $('[role="tab"][data-tab]');
  if (firstTab) firstTab.click();

  /* ---------------- Categoria menu (mobile) ---------------- */
  $('#mobile-cats-btn')?.addEventListener('click', () => {
    $('#mobile-cats-menu')?.classList.toggle('hidden');
  });
  (function buildMobileCatsMenu() {
    const menu = $('#mobile-cats-menu');
    const box = menu?.querySelector('.space-y-1');
    if (!menu || !box) return;
    const cls = 'block px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-secondary)] hover:text-[#008F52] hover:bg-[var(--bg-elevated)] flex items-center justify-between gap-2';
    const cnt = 'text-[10px] font-mono text-[var(--text-muted)]';
    const cats = [...new Set([...(DATA.categories || []), ...PRODUCTS.flatMap(p => [p.category, ...(p.categories || [])].filter(Boolean))])];
    const rows = [{ name: 'Todos os produtos', href: '#/produtos', n: PRODUCTS.length }];
    for (const c of cats) {
      const n = PRODUCTS.filter(p => (p.category || '').toLowerCase() === c.toLowerCase() || (p.categories || []).some(x => x.toLowerCase() === c.toLowerCase())).length;
      if (n > 0) rows.push({ name: c, href: '#/produtos?category=' + encodeURIComponent(c), n });
    }
    box.innerHTML = rows.map(x => '<a class="' + cls + '" href="' + x.href + '">' + x.name + '<span class="' + cnt + '">' + x.n + '</span></a>').join('');
    box.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.add('hidden')));
  })();

  /* ---------------- Cart (guardado no navegador por 10 minutos; nenhum dado pessoal) ---------------- */
  const CART_KEY = 'fg_cart';
  const CART_TTL = 10 * 60 * 1000; // 10 minutos
  let cart = [];
  let cartSavedAt = 0;
  let cartWarnedAt = 0;
  (function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY) || 'null');
      if (!raw || !Array.isArray(raw.items) || !raw.t) return;
      if (Date.now() - raw.t > CART_TTL) { localStorage.removeItem(CART_KEY); return; }
      const clean = raw.items.filter(it => it && BY_HANDLE.get(it.handle)?.inStock && it.qty > 0);
      cart = clean;
      if (clean.length !== raw.items.length) {
        try {
          if (clean.length) { cartSavedAt = Date.now(); localStorage.setItem(CART_KEY, JSON.stringify({ t: cartSavedAt, items: clean })); }
          else { cartSavedAt = 0; localStorage.removeItem(CART_KEY); }
        } catch {}
      } else cartSavedAt = raw.t;
    } catch { cart = []; }
  })();
  function saveCart() {
    cartWarnedAt = 0;
    try {
      if (cart.length) {
        cartSavedAt = Date.now();
        localStorage.setItem(CART_KEY, JSON.stringify({ t: cartSavedAt, items: cart }));
      } else {
        cartSavedAt = 0;
        localStorage.removeItem(CART_KEY);
      }
    } catch {}
    renderCart();
  }
  function expireCart() {
    if (!cart.length || !cartSavedAt) return;
    const left = CART_TTL - (Date.now() - cartSavedAt);
    if (left > 0 && left <= 60000 && cartWarnedAt !== cartSavedAt) {
      cartWarnedAt = cartSavedAt;
      toast('Seu carrinho expira em 1 minuto — finalize o pedido logo.');
      return;
    }
    if (left <= 0) {
      cart = []; cartSavedAt = 0; cartWarnedAt = 0;
      try { localStorage.removeItem(CART_KEY); } catch {}
      renderCart();
      toast('Carrinho expirou após 10 minutos — adicione os produtos de novo.');
    }
  }
  setInterval(expireCart, 15000);

  function renderCart() {
    const count = cart.reduce((s, it) => s + it.qty, 0);
    const badge = $('#cart-count');
    if (badge) {
      badge.textContent = count;
      badge.classList.toggle('hidden', count === 0);
      badge.classList.toggle('flex', count > 0);
    }
    const badgeFab = $('#cart-count-fab');
    if (badgeFab) {
      badgeFab.textContent = count;
      badgeFab.classList.toggle('hidden', count === 0);
    }
    const box = $('#cart-items');
    if (!box) return;
    if (!cart.length) {
      box.innerHTML = `<div class="text-center py-16 space-y-3"><div class="w-16 h-16 rounded-2xl bg-[var(--bg-elevated)] flex items-center justify-center mx-auto accent-strong">${ICON.bag}</div><p class="font-bold text-sm">Seu carrinho está vazio</p><p class="text-xs text-[var(--text-secondary)]">Adicione produtos do catálogo para começar.</p></div>`;
    } else {
      box.innerHTML = cart.map(it => {
        const p = BY_HANDLE.get(it.handle);
        if (!p) return '';
        return `<div class="cart-line"><img src="${esc(p.img)}" alt="${esc(p.name)}" class="cart-line-img"><div class="cart-line-body"><div class="cart-line-top"><p class="cart-line-name">${esc(p.name)}</p><button type="button" class="cart-remove" data-handle="${esc(p.handle)}" aria-label="Apagar ${esc(p.name)}">${ICON.trash}<span>Apagar</span></button></div><p class="cart-line-price">${esc(brl(p.pixUSD * it.qty))}</p><div class="cart-line-qty"><div class="cart-stepper"><button type="button" class="cart-dec" data-handle="${esc(p.handle)}" aria-label="Diminuir quantidade de ${esc(p.name)}">−</button><span class="cart-qty-num" aria-live="polite">${it.qty}</span><button type="button" class="cart-inc" data-handle="${esc(p.handle)}" aria-label="Aumentar quantidade de ${esc(p.name)}">+</button></div><span class="cart-unit-note">${it.qty === 1 ? '1 unidade' : it.qty + ' unidades'}</span></div></div></div>`;
      }).join('');
    }
    const total = cart.reduce((s, it) => s + (BY_HANDLE.get(it.handle)?.pixUSD || 0) * it.qty, 0);
    const t = $('#cart-total'); if (t) t.textContent = brl(total);
  }

  function addToCart(handle, qty = 1, silent = false) {
    const p = BY_HANDLE.get(handle);
    if (!p) return;
    if (!p.inStock) { if (!silent) toast('Produto esgotado: ' + p.name.slice(0, 40)); return; }
    const it = cart.find(x => x.handle === handle);
    if (it) it.qty += qty; else cart.push({ handle, qty });
    saveCart();
    if (!silent) toast('Adicionado ao carrinho: ' + p.name.slice(0, 40));
  }

  function openCart() {
    $('#overlay')?.classList.remove('hidden');
    $('#cart-drawer')?.classList.remove('translate-x-full');
    renderCart();
  }
  function closeAll() {
    $('#overlay')?.classList.add('hidden');
    $('#cart-drawer')?.classList.add('translate-x-full');
    ['#product-modal'].forEach(s => {
      const m = $(s); m?.classList.add('hidden'); m?.classList.remove('flex');
    });
  }
  $('#cart-btn')?.addEventListener('click', openCart);
  $('#cart-fab')?.addEventListener('click', openCart);
  $$('[data-close]').forEach(el => el.addEventListener('click', closeAll));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

  document.addEventListener('click', e => {
    const ab = e.target.closest('.ampola-brand');
    if (ab) {
      $$('.ampola-brand').forEach(b => b.classList.toggle('sel', b === ab));
      const hint = $('#ampola-pick-hint');
      if (hint) { hint.textContent = 'Marca escolhida: ' + ab.textContent.trim() + '. Agora toque em Adicionar ao carrinho.'; hint.classList.remove('err'); }
      const addBtn = document.querySelector('.add-to-cart[data-ampola-base]');
      if (addBtn) addBtn.dataset.handle = ab.dataset.handle;
      return;
    }
    const add = e.target.closest('.add-to-cart');
    if (add) {
      e.preventDefault();
      if (add.dataset.ampolaBase && add.dataset.handle === AMPOLA_BASE_HANDLE) {
        const hint = $('#ampola-pick-hint');
        if (hint) { hint.textContent = 'Escolha uma marca acima primeiro.'; hint.classList.add('err'); hint.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
        return;
      }
      addToCart(add.dataset.handle);
      return;
    }
    const inc = e.target.closest('.cart-inc');
    if (inc) { addToCart(inc.dataset.handle, 1, true); return; }
    const dec = e.target.closest('.cart-dec');
    if (dec) {
      const it = cart.find(x => x.handle === dec.dataset.handle);
      if (it) { it.qty--; if (it.qty <= 0) cart = cart.filter(x => x !== it); saveCart(); }
      return;
    }
    const rem = e.target.closest('.cart-remove');
    if (rem) { cart = cart.filter(x => x.handle !== rem.dataset.handle); saveCart(); }
  });

  $('#copy-community')?.addEventListener('click', async () => {
    const link = 'https://chat.whatsapp.com/JriuoCWxXllK5J1DkpB2pF?s=sw&p=a&iam=2';
    try { await navigator.clipboard.writeText(link); } catch {}
    const l = $('#copy-community-label');
    if (l) { l.textContent = 'Link copiado!'; setTimeout(() => l.textContent = 'Copiar link para compartilhar', 2200); }
  });

  /* ---------------- Product modal ---------------- */
  let pmHandle = '', pmQty = 1;
  function openProduct(handle) {
    const p = BY_HANDLE.get(handle);
    if (!p) return;
    pmHandle = handle; pmQty = 1;
    $('#pm-img').src = p.img;
    $('#pm-img').alt = p.name;
    $('#pm-brand').textContent = p.brand || '';
    $('#pm-name').textContent = p.name;
    $('#pm-desc').textContent = p.description || 'Produto original importado.';
    $('#pm-price').textContent = p.pixBRL;
    $('#pm-qty').textContent = '1';
    const tiers = [
      ['1 – 4 un.', p.pixUSD],
      ['5 – 19 un.', p.pixUSD],
      ['20+ un.', p.pixUSD],
    ];
    $('#pm-tiers').innerHTML = '<p class="font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">Preço por quantidade (PIX)</p>' + tiers.map(([k, v]) => `<div class="flex justify-between"><span>${k}</span><strong class="font-mono">${brl(v)}</strong></div>`).join('');
    $('#overlay')?.classList.remove('hidden');
    const m = $('#product-modal'); m?.classList.remove('hidden'); m?.classList.add('flex');
  }
  $('#pm-minus')?.addEventListener('click', () => { pmQty = Math.max(1, pmQty - 1); $('#pm-qty').textContent = pmQty; });
  $('#pm-plus')?.addEventListener('click', () => { pmQty++; $('#pm-qty').textContent = pmQty; });
  $('#pm-add')?.addEventListener('click', () => { addToCart(pmHandle, pmQty); closeAll(); openCart(); });

  /* ---------------- Hash router ---------------- */
  const HOME_VIEW = $('#view-home');
  const DYN_VIEW = $('#view-dynamic');

  function infoPage(title, body) {
    return `<div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"><a href="#/" class="text-xs font-bold accent-strong inline-flex items-center gap-1 mb-6">← Voltar ao início</a><h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight mb-4">${esc(title)}</h1><div class="prose-sm text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed space-y-4">${body}</div></div>`;
  }

  function productsPage(params) {
    const q = (params.get('search') || '').trim().toLowerCase();
    const cat = params.get('category') || '';
    const brand = params.get('brand') || '';
    const group = params.get('group') || '';
    const promo = params.get('promocoes') === 'true';
    const kits = params.get('kits') === 'true';
    const novidades = params.get('novidades') === 'true';
    let items = PRODUCTS.slice();

    if (q) items = items.filter(p => (p.name + ' ' + p.brand + ' ' + p.category).toLowerCase().includes(q));
    if (cat) items = items.filter(p => (p.categories || []).some(c => c.toLowerCase() === cat.toLowerCase()) || p.category.toLowerCase() === cat.toLowerCase());
    if (brand) items = items.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
    if (kits) items = items.filter(p => p.isKit || /kit|combo/i.test(p.name));
    if (promo) items = items.filter(p => p.discount > 0);
    if (novidades) items = items.filter(p => p.isNew);
    const GROUP_RE = {
      tirzepatidas: /tirze|tirzepatida|lipoless|lipoland|slimex|gluconex|\btg\b/i,
      retatrutide: /retatrutide|reta verde/i,
      peptideos: /pept/i,
      anabolizantes: /anabol|hormon|enantato|testenat|primo|masteron|durateston|decaland/i,
      harmonizacao: /harmoniz|filler|momm|lidoca|botox|dysport/i,
      farmaceuticos: /farm|amp|comprimido|caps/i,
      skincare: /skincare|skin|serum|creme/i,
      perfumes: /perfume|fragranc/i,
    };
    if (group && GROUP_RE[group]) items = items.filter(p => GROUP_RE[group].test(p.category + ' ' + p.name));
    items = items.slice().sort((a, b) => Number(b.inStock) - Number(a.inStock));

    const catOptions = [...new Set(PRODUCTS.map(p => p.category).filter(Boolean))].sort();
    const brandOptions = [...new Set(PRODUCTS.map(p => p.brand).filter(Boolean))].sort();
    const filters = `<div class="lg:hidden flex items-center gap-2"><button type="button" id="open-filters" class="relative shrink-0 inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-xs font-bold text-[var(--text-primary)]">${ICON.filter}<span>Filtros</span></button><span class="text-xs text-[var(--text-secondary)] font-semibold">${items.length} produtos</span></div>
<div id="filter-panel" class="hidden lg:block bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-4 space-y-4 lg:sticky lg:top-40">
<p class="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">Filtrar por</p>
<div><label class="block text-xs font-bold mb-1.5">Categoria</label><select id="f-cat" class="w-full theme-input rounded-xl px-3 py-2 text-xs font-semibold"><option value="">Todas as categorias</option>${catOptions.map(c => `<option value="${esc(c)}" ${c === cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
<div><label class="block text-xs font-bold mb-1.5">Marca</label><select id="f-brand" class="w-full theme-input rounded-xl px-3 py-2 text-xs font-semibold"><option value="">Todas as marcas</option>${brandOptions.map(b => `<option value="${esc(b)}" ${b === brand ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></div>
<div><label class="block text-xs font-bold mb-1.5">Ordenar por</label><select id="f-sort" class="w-full theme-input rounded-xl px-3 py-2 text-xs font-semibold"><option value="featured">Destaques</option><option value="price-asc">Menor preço</option><option value="price-desc">Maior preço</option><option value="name">Nome A-Z</option><option value="discount">Maior desconto</option></select></div>
<div class="space-y-2 pt-1"><label class="flex items-center gap-2 text-xs font-semibold cursor-pointer"><input type="checkbox" id="f-promo" class="accent-[#00B168]" ${promo ? 'checked' : ''}> Somente promoções</label><label class="flex items-center gap-2 text-xs font-semibold cursor-pointer"><input type="checkbox" id="f-stock" class="accent-[#00B168]"> Em estoque</label></div>
<button type="button" id="f-clear" class="w-full py-2 rounded-xl bg-[var(--bg-elevated)] text-xs font-bold hover:bg-[#D9F5E8]">Limpar filtros</button></div>`;

    return `<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-8 space-y-4 lg:space-y-6">
<div class="border-b border-[var(--border)] pb-3 lg:pb-4"><h1 class="text-xl lg:text-3xl font-black text-[var(--text-primary)] tracking-tight">Produtos</h1><p class="hidden lg:block text-sm text-[var(--text-secondary)] mt-1 font-medium">Explore nossa linha completa de produtos farmacêuticos</p></div>
<div class="lg:hidden flex items-center gap-2"><button type="button" id="open-filters" class="relative shrink-0 inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] text-xs font-bold text-[var(--text-primary)]">${ICON.filter}<span>Filtros</span></button><span class="text-xs text-[var(--text-secondary)] font-semibold">${items.length} produtos</span></div>
<div class="lg:grid lg:grid-cols-[240px_1fr] lg:gap-6 space-y-4 lg:space-y-0">
${filters.replace(/<div class="lg:hidden flex items-center gap-2">[\s\S]*?<\/div>\n/, '')}
<div><div class="flex flex-wrap items-center justify-between gap-2 mb-3"><p class="text-xs font-semibold text-[var(--text-secondary)]" id="results-count">${items.length} produtos encontrados${q ? ' para “' + esc(q) + '”' : ''}</p></div>
<div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5" id="catalog-grid">${(items.length ? items : []).map(cardHTML).join('')}</div>
${items.length ? '' : `<div class="text-center py-16 space-y-3"><div class="w-16 h-16 rounded-2xl bg-[var(--bg-elevated)] flex items-center justify-center mx-auto accent-strong">${ICON.search}</div><p class="font-bold">Nenhum produto encontrado</p><a href="#/produtos" class="inline-block text-xs font-bold accent-strong underline">Ver todos os produtos</a></div>`}
</div></div></div>`;
  }

  function checkoutPage() {
    const field = (id, label, placeholder, opts = {}) => `<div class="ck-field ${opts.full ? 'full' : ''}"><label for="${id}">${label}${opts.required ? ' <span>*</span>' : ''}</label><input id="${id}" class="ck-input" type="${opts.type || 'text'}" placeholder="${esc(placeholder)}" ${opts.required ? 'required' : ''}/>${opts.hint ? `<span class="ck-hint">${opts.hint}</span>` : ''}</div>`;
    const total = cart.reduce((s, it) => s + (BY_HANDLE.get(it.handle)?.pixUSD || 0) * it.qty, 0);
    const totalBRL = total * FX;
    const totalTxt = totalBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const itemsHTML = cart.length ? cart.map(it => {
      const p = BY_HANDLE.get(it.handle);
      if (!p) return '';
      return `<div class="ck-item" data-handle="${esc(p.handle)}"><img src="${esc(p.img)}" alt="${esc(p.name)}"/><div class="ck-item-name">${esc(p.name)}<div class="ck-item-ctrl"><div class="cart-stepper"><button type="button" class="ck-dec" data-handle="${esc(p.handle)}" aria-label="Diminuir quantidade de ${esc(p.name)}">−</button><span class="cart-qty-num" aria-live="polite">${it.qty}</span><button type="button" class="ck-inc" data-handle="${esc(p.handle)}" aria-label="Aumentar quantidade de ${esc(p.name)}">+</button></div><button type="button" class="ck-remove" data-handle="${esc(p.handle)}" aria-label="Apagar ${esc(p.name)}">${ICON.trash}<span>Apagar</span></button></div></div><span class="ck-item-price">${esc(brl(p.pixUSD * it.qty))}</span></div>`;
    }).join('') : '<p class="text-xs text-[var(--text-secondary)] py-4">Seu carrinho está vazio. <a class="accent-strong font-bold" href="#/produtos">Ver produtos</a></p>';

    return `<div class="ck-wrap">
<a href="#/" class="ck-back">← Voltar ao início</a>
<h1 class="ck-title">Finalizar pedido</h1>
<p class="ck-sub">Preencha seus dados pessoais, escolha a forma de pagamento e finalize o pedido.</p>
<div class="ck-banner">${ICON.check}<div><strong>Pagamento após a entrega.</strong> Você não paga agora: o pagamento é feito somente quando receber o produto. Após preencher os dados, clique no botão do WhatsApp, envie o pedido e depois compartilhe sua <strong>localização em tempo real</strong> para a nossa equipe.</div></div>
<div id="ck-error" class="ck-error"></div>
<div class="ck-grid">
<div>
<form id="checkout-form" novalidate>
<div class="ck-card">
<div class="ck-step"><span class="ck-num">1</span><h2>Dados pessoais</h2></div>
<div class="ck-fields two">
${field('ck-name', 'Nome completo', 'Seu nome e sobrenome', { required: true, full: true })}
${field('ck-phone', 'WhatsApp / Telefone', 'Ex: (71) 99999-9999', { required: true, type: 'tel' })}
</div></div>
<div class="ck-card">
<div class="ck-step"><span class="ck-num">2</span><h2>Forma de pagamento</h2></div>
<div class="ck-pay" id="ck-pay">
<button type="button" class="ck-pay-opt" data-pay="pix">PIX</button>
<button type="button" class="ck-pay-opt" data-pay="cartao">Cartão de crédito</button>
<button type="button" class="ck-pay-opt" data-pay="dinheiro">Dinheiro</button>
<button type="button" class="ck-pay-opt" data-pay="combinado">Combinar pagamento</button>
</div>
<div class="ck-pay-note" role="note">${ICON.check}<div><strong>Pagamento somente no ato da entrega.</strong><span>Após verificar todos os produtos.</span></div></div>
<div class="ck-comb hidden" id="ck-comb">
<div class="ck-fields two">
<div class="ck-field"><label for="ck-comb-pix">PIX (R$)</label><input id="ck-comb-pix" class="ck-input" inputmode="decimal" placeholder="0,00"/></div>
<div class="ck-field"><label for="ck-comb-din">Dinheiro (R$)</label><input id="ck-comb-din" class="ck-input" inputmode="decimal" placeholder="0,00"/></div>
<div class="ck-field"><label for="ck-comb-car">Cartão (crédito/débito) (R$)</label><input id="ck-comb-car" class="ck-input" inputmode="decimal" placeholder="0,00"/></div>
</div>
<p class="ck-comb-hint" id="ck-comb-hint"></p>
<p class="ck-comb-card-info" id="ck-comb-card-info"></p>
<div class="ck-comb-fill hidden" id="ck-comb-fill">
<span>Completar o que falta:</span>
<button type="button" class="ck-fill-btn" data-fill="ck-comb-pix">no PIX</button>
<button type="button" class="ck-fill-btn" data-fill="ck-comb-din">no dinheiro</button>
<button type="button" class="ck-fill-btn" data-fill="ck-comb-car">no cartão</button>
</div>
</div>
<div class="ck-sim hidden" id="ck-sim">
<p class="ck-sim-title">💳 Simulador de cartão de crédito</p>
<div class="ck-sim-row hidden" id="ck-sim-row">
<input id="ck-sim-val" class="ck-input" inputmode="decimal" aria-label="Valor para simular" value="${totalTxt}"/>
<button type="button" class="ck-sim-btn" id="ck-sim-reset">Usar total do pedido</button>
</div>
<div class="ck-sim-table" id="ck-sim-table"></div>
<p class="ck-sim-obs" id="ck-sim-obs">Clique em uma linha para escolher (débito ou parcelas) — o valor a digitar na maquininha vai no texto do WhatsApp. Pode digitar outro valor (parcial) para simular também.</p>
</div>
</div>
</form></div>
<div class="ck-summary">
<div class="ck-step"><span class="ck-num">3</span><h2>Resumo do pedido</h2></div>
${itemsHTML}
<div class="ck-total"><span>Total</span><strong id="ck-total-val">${esc(brl(total))}</strong></div>
<p class="ck-total-sem" id="ck-total-sem"></p>
<p class="ck-total-note" id="ck-total-note"></p>
<div class="ck-pay-after">${ICON.check}<span>Pagamento somente após a entrega</span></div>
<div class="ck-actions">
<button type="button" id="ck-send" class="ck-btn ck-btn-primary">${ICON.phone}<span>Enviar pedido pelo WhatsApp</span></button>
</div>
<p class="ck-combo-warn" id="ck-combo-warn"></p>
<p class="ck-loc-note" id="ck-loc-note">Ao abrir o WhatsApp, toque em <strong>enviar</strong> a mensagem do pedido. Em seguida, toque no clipe 📎 → <strong>Localização</strong> → <strong>Compartilhar localização atual</strong> para que a entrega chegue ao ponto exato.</p>
</div></div></div>`;
  }

  // TAXAS DO CARTÃO (por número de parcelas) — ajuste aqui se mudar a maquininha
  const CARD_FEE = { 1: 0.0375, 2: 0.0498, 3: 0.0574, 4: 0.0650, 5: 0.0726, 6: 0.0802, 7: 0.0893, 8: 0.0968, 9: 0.1044, 10: 0.1120, 11: 0.1196, 12: 0.1272, 13: 0.1348, 14: 0.1423, 15: 0.1499, 16: 0.1575, 17: 0.1651, 18: 0.1727, 19: 0.1803, 20: 0.1878, 21: 0.1954 };
  const DEBIT_FEE = 0.0165; // débito à vista

  const parseBRLNum = (s) => {
    let t = String(s || '').replace(/[^\d.,-]/g, '').trim();
    if (!t) return 0;
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    const n = parseFloat(t);
    return isNaN(n) || n < 0 ? 0 : n;
  };
  const fmtBRL = (n) => 'R$\u00a0' + Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function maskPhoneBR(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
    d = d.slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }

  function bindCheckout() {
    const form = $('#checkout-form');
    if (!form) return;
    const ids = ['ck-name', 'ck-phone'];
    const payState = { method: '' };
    const values = () => Object.fromEntries(ids.map(id => [id, ($('#' + id)?.value || '').trim()]));
    const phoneEl = $('#ck-phone');
    if (phoneEl) {
      phoneEl.addEventListener('input', () => {
        const posFim = phoneEl.selectionStart === phoneEl.value.length;
        phoneEl.value = maskPhoneBR(phoneEl.value);
        if (posFim) { try { phoneEl.setSelectionRange(phoneEl.value.length, phoneEl.value.length); } catch {} }
      });
    }
    let total = cart.reduce((s, it) => s + (BY_HANDLE.get(it.handle)?.pixUSD || 0) * it.qty, 0);
    let totalBRL = Number((total * FX).toFixed(2));

    // ---- forma de pagamento ----
    const comboInputs = ['ck-comb-pix', 'ck-comb-din', 'ck-comb-car'];
    const comboValues = () => comboInputs.map(id => parseBRLNum($('#' + id)?.value));
    function comboSoma() {
      const [pix, din, car] = comboValues();
      const feeC = payState.debito ? DEBIT_FEE : (CARD_FEE[payState.parcelas || 1] || 0);
      const carComTaxa = car * (1 + feeC);
      return { pix, din, car, feeC, carComTaxa, somaSemTaxa: pix + din + car, somaComTaxa: pix + din + carComTaxa, faltaBase: Math.round((totalBRL - (pix + din + car)) * 100) / 100, falta: Math.round((totalBRL - (pix + din + carComTaxa)) * 100) / 100 };
    }
    function updateSendState() {
      const send = $('#ck-send');
      const warn = $('#ck-combo-warn');
      if (!send) return;
      if (payState.method === 'combinado') {
        const { somaSemTaxa, faltaBase } = comboSoma();
        const block = somaSemTaxa <= 0 || Math.abs(faltaBase) > 0.009;
        send.disabled = block;
        if (warn) {
          if (somaSemTaxa <= 0) warn.textContent = '⚠️ Preencha o combinado (PIX, dinheiro e/ou cartão) para liberar o envio.';
          else if (faltaBase > 0.009) warn.textContent = '⚠️ Faltam ' + fmtBRL(faltaBase) + ' para completar o total do pedido.';
          else if (faltaBase < -0.009) warn.textContent = '⚠️ Passou ' + fmtBRL(-faltaBase) + ' do total do pedido. Corrija os valores para continuar.';
          else warn.textContent = '';
        }
      } else {
        send.disabled = false;
        if (warn) warn.textContent = '';
      }
    }
    function updateCombHint() {
      const hint = $('#ck-comb-hint'); if (!hint) return;
      const { pix, din, car, feeC, carComTaxa, somaSemTaxa, somaComTaxa, faltaBase } = comboSoma();
      let st = '';
      if (somaSemTaxa > 0 && faltaBase > 0.009) st = ` Faltam ${fmtBRL(faltaBase)} para completar o total.`;
      else if (somaSemTaxa > 0 && faltaBase < -0.009) st = ` Passou ${fmtBRL(-faltaBase)} do total.`;
      else if (somaSemTaxa > 0) st = ' ✓ Soma confere com o total do pedido.';
      const cardPart = car > 0 ? `cartão ${fmtBRL(car)} (juros ${pct(feeC)} → cobrar ${fmtBRL(carComTaxa)} na maquininha)` : 'cartão R$\u00a00,00';
      hint.innerHTML = `OBS: se for pagar de mais de uma forma, preencha quanto em cada uma — PIX + dinheiro + cartão precisa bater exatamente com o total do pedido (${fmtBRL(totalBRL)}). Os juros do cartão entram à parte.<br><span class="ck-comb-sum">Soma: PIX ${fmtBRL(pix)} + dinheiro ${fmtBRL(din)} + ${cardPart} = <strong>${fmtBRL(somaSemTaxa)}</strong><b>${st}</b></span>`;
      const cardInfo = $('#ck-comb-card-info');
      if (cardInfo) {
        if (car > 0) {
          const totalGeral = pix + din + carComTaxa;
          if (payState.debito) {
            cardInfo.textContent = 'Cartão ' + fmtBRL(car) + ' no débito à vista — cobrar na maquininha ' + fmtBRL(carComTaxa) + ' (taxa ' + pct(DEBIT_FEE) + ') — total com juros: ' + fmtBRL(totalGeral);
          } else {
            const n = payState.parcelas || 1;
            cardInfo.textContent = 'Cartão ' + fmtBRL(car) + ' em ' + n + 'x de ' + fmtBRL(carComTaxa / n) + ' — cobrar na maquininha ' + fmtBRL(carComTaxa) + ' (taxa ' + pct(feeC) + ') — total com juros: ' + fmtBRL(totalGeral);
          }
        } else cardInfo.textContent = '';
      }
      const fillRow = $('#ck-comb-fill');
      if (fillRow) fillRow.classList.toggle('hidden', !(somaSemTaxa > 0 && faltaBase > 0.009));
      updateSendState();
    }
    $$('.ck-pay-opt').forEach(btn => btn.addEventListener('click', () => {
      payState.method = btn.dataset.pay || '';
      $$('.ck-pay-opt').forEach(b => b.classList.toggle('is-active', b === btn));
      const m = payState.method;
      $('#ck-comb')?.classList.toggle('hidden', m !== 'combinado');
      const carVal = parseBRLNum($('#ck-comb-car')?.value);
      const simShow = m === 'cartao' || (m === 'combinado' && carVal > 0);
      $('#ck-sim')?.classList.toggle('hidden', !simShow);
      $('#ck-sim-row')?.classList.add('hidden');
      setSimObs();
      if (m === 'cartao') {
        payState.parcelas = payState.parcelas || 1;
        if (simVal) simVal.value = totalBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }
      renderSim();
      updateSummaryTotal();
      updateCombHint();
      const err = $('#ck-error'); if (err) err.style.display = 'none';
    }));
    comboInputs.forEach(id => $('#' + id)?.addEventListener('input', () => {
      if (payState.method === 'combinado') {
        const carVal = parseBRLNum($('#ck-comb-car')?.value);
        $('#ck-sim')?.classList.toggle('hidden', !(carVal > 0));
        renderSim();
      }
      updateCombHint();
    }));
    $('#ck-comb-fill')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-fill]');
      if (!b) return;
      const target = $('#' + b.dataset.fill);
      if (!target) return;
      const { faltaBase } = comboSoma();
      if (faltaBase <= 0.009) return;
      const cur = parseBRLNum(target.value);
      target.value = (cur + faltaBase).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      target.dispatchEvent(new Event('input', { bubbles: true }));
      toast('Restante de ' + fmtBRL(faltaBase) + ' adicionado.');
    });

    // ---- simulador de cartão ----
    const simVal = $('#ck-sim-val');
    const simTable = $('#ck-sim-table');
    const totalEl = $('#ck-total-val');
    const totalSemEl = $('#ck-total-sem');
    const totalNote = $('#ck-total-note');
    const pct = (fee) => (fee * 100).toFixed(2).replace('.', ',') + '%';
    function simBase() {
      if (payState.method === 'combinado') {
        const [pix, din, car] = comboValues();
        return { v: car, other: pix + din };
      }
      return { v: totalBRL, other: 0 };
    }
    function setSimObs() {
      const obs = $('#ck-sim-obs');
      if (!obs) return;
      obs.textContent = payState.method === 'combinado'
        ? 'Clique em uma linha para escolher (débito ou parcelas) — os juros entram só sobre o valor do cartão e o total soma PIX + dinheiro + cartão com juros. O valor a cobrar na maquininha vai no texto do WhatsApp.'
        : 'Clique em uma linha para escolher (débito ou parcelas) — calculado sobre o total do pedido. O total na maquininha vai no texto do WhatsApp.';
    }
    function updateSummaryTotal() {
      if (!totalEl) return;
      const n = payState.parcelas || 0;
      const semLine = 'sem juros: ' + fmtBRL(totalBRL);
      if (payState.method === 'combinado') {
        const { pix, din, car, feeC, carComTaxa, somaSemTaxa } = comboSoma();
        if (somaSemTaxa > 0) {
          totalEl.textContent = fmtBRL(pix + din + carComTaxa);
          if (totalSemEl) totalSemEl.textContent = car > 0 ? semLine : '';
          if (totalNote) totalNote.textContent = car <= 0 ? '' : (payState.debito
            ? 'combinado — débito à vista, inclui taxa de ' + pct(DEBIT_FEE)
            : 'combinado — ' + (n || 1) + 'x no cartão, inclui taxa de ' + pct(feeC));
        } else {
          totalEl.textContent = fmtBRL(totalBRL);
          if (totalSemEl) totalSemEl.textContent = '';
          if (totalNote) totalNote.textContent = '';
        }
      } else if (payState.method === 'cartao' && payState.debito) {
        totalEl.textContent = fmtBRL(totalBRL * (1 + DEBIT_FEE));
        if (totalSemEl) totalSemEl.textContent = semLine;
        if (totalNote) totalNote.textContent = 'débito à vista — inclui taxa de ' + pct(DEBIT_FEE);
      } else if (payState.method === 'cartao' && n) {
        const fee = CARD_FEE[n] || 0;
        totalEl.textContent = fmtBRL(totalBRL * (1 + fee));
        if (totalSemEl) totalSemEl.textContent = semLine;
        if (totalNote) totalNote.textContent = n + 'x no cartão — inclui taxa de ' + pct(fee);
      } else {
        totalEl.textContent = fmtBRL(totalBRL);
        if (totalSemEl) totalSemEl.textContent = '';
        if (totalNote) totalNote.textContent = '';
      }
    }
    function renderSim() {
      updateSummaryTotal();
      const { v, other } = simBase();
      if (!simTable) return;
      if (!v || v <= 0) {
        const msg = payState.method === 'combinado' ? 'Informe quanto vai pagar no cartão acima para ver as parcelas.' : 'Digite um valor para simular.';
        simTable.innerHTML = '<div style="grid-column:1/-1;color:var(--text-secondary)">' + msg + '</div>';
        return;
      }
      const optStyle = 'grid-column:1/-1;display:grid;grid-template-columns:.7fr 1.15fr 1.35fr;gap:.2rem .6rem;text-align:left;width:100%;border:none;border-bottom:1px solid var(--border);padding:.22rem 0;cursor:pointer;font:inherit;color:inherit';
      const debSel = !!payState.debito;
      const totDeb = other + v * (1 + DEBIT_FEE);
      let rows = '';
      rows += `<button type="button" class="ck-sim-opt${debSel ? ' sel' : ''}" data-deb="1" style="${optStyle};background:${debSel ? 'var(--bg-elevated)' : 'transparent'}"><span>Débito</span><span>à vista</span><span class="tot">${fmtBRL(totDeb)} (${pct(DEBIT_FEE)})</span></button>`;
      for (let n = 1; n <= 21; n++) {
        const fee = CARD_FEE[n] || 0;
        const totCard = v * (1 + fee);
        const tot = other + totCard;
        const parc = totCard / n;
        const sel = !payState.debito && (payState.parcelas || 1) === n;
        rows += `<button type="button" class="ck-sim-opt${sel ? ' sel' : ''}" data-n="${n}" style="${optStyle};background:${sel ? 'var(--bg-elevated)' : 'transparent'}"><span>${n}x</span><span>${fmtBRL(parc)}</span><span class="tot">${fmtBRL(tot)} (${pct(fee)})</span></button>`;
      }
      const prevScroll = $('#ck-sim-rows')?.scrollTop || 0;
      simTable.innerHTML = '<div class="ck-sim-head"><span>Parcelas</span><span>Valor da parcela</span><span>Total com juros</span></div><div class="ck-sim-rows" id="ck-sim-rows">' + rows + '</div>';
      const rowsEl = $('#ck-sim-rows'); if (rowsEl) rowsEl.scrollTop = prevScroll;

      $$('.ck-sim-opt', simTable).forEach(b => b.addEventListener('click', () => {
        if (b.dataset.deb) {
          payState.debito = true;
          renderSim();
          updateCombHint();
          toast('Débito à vista — valor da maquininha vai no WhatsApp');
          return;
        }
        payState.debito = false;
        payState.parcelas = parseInt(b.dataset.n, 10) || 1;
        renderSim();
        updateCombHint();
        toast('Parcelado em ' + payState.parcelas + 'x — valor da maquininha vai no WhatsApp');
      }));
    }
    simVal?.addEventListener('input', renderSim);
    $('#ck-sim-reset')?.addEventListener('click', () => {
      if (simVal) simVal.value = totalBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      renderSim();
    });
    renderSim();
    updateCombHint();

    // ---- alterar quantidade / apagar direto no resumo do pedido ----
    function recalcCheckout() {
      total = cart.reduce((s, it) => s + (BY_HANDLE.get(it.handle)?.pixUSD || 0) * it.qty, 0);
      totalBRL = Number((total * FX).toFixed(2));
      $$('.ck-item').forEach(row => {
        const h = row.dataset.handle;
        const it = cart.find(x => x.handle === h);
        const p = BY_HANDLE.get(h);
        if (!it || !p) { row.remove(); return; }
        const q = row.querySelector('.cart-qty-num'); if (q) q.textContent = it.qty;
        const pr = row.querySelector('.ck-item-price'); if (pr) pr.textContent = brl(p.pixUSD * it.qty);
      });
      if (simVal) simVal.value = totalBRL.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      renderSim();
      updateCombHint();
    }
    $('.ck-wrap')?.addEventListener('click', (e) => {
      const inc = e.target.closest('.ck-inc');
      const dec = e.target.closest('.ck-dec');
      const rem = e.target.closest('.ck-remove');
      const btn = inc || dec || rem;
      if (!btn) return;
      const h = btn.dataset.handle;
      const it = cart.find(x => x.handle === h);
      if (!it) return;
      if (inc) it.qty++;
      else if (dec) { it.qty--; if (it.qty <= 0) cart = cart.filter(x => x !== it); }
      else if (rem) cart = cart.filter(x => x !== it);
      saveCart();
      if (!cart.length) { render(); toast('Carrinho vazio.'); return; }
      recalcCheckout();
    });

    function submit() {
      const v = values();
      const missing = ids.filter(id => $('#' + id)?.required && !v[id]).map(id => $('#' + id)?.previousElementSibling?.textContent.replace('*', '').trim());
      const err = $('#ck-error');
      const soldNow = cart.filter(it => { const pr = BY_HANDLE.get(it.handle); return !pr || !pr.inStock; });
      if (soldNow.length) {
        cart = cart.filter(it => { const pr = BY_HANDLE.get(it.handle); return pr && pr.inStock; });
        saveCart();
        err.textContent = 'Um ou mais produtos do carrinho estão esgotados e foram removidos. Confira o resumo e tente de novo.';
        err.style.display = 'block';
        if (!cart.length) render();
        return;
      }
      if (cart.length === 0) { err.textContent = 'Seu carrinho está vazio. Adicione produtos antes de finalizar.'; err.style.display = 'block'; return; }
      if (missing.length) { err.textContent = 'Preencha os campos obrigatórios: ' + missing.join(', ') + '.'; err.style.display = 'block'; $('#' + ids.find(id => $('#' + id)?.required && !v[id]))?.focus(); return; }
      const nomePartes = (v['ck-name'] || '').trim().split(/\s+/).filter(Boolean);
      if (nomePartes.length < 2) { err.textContent = 'Informe seu nome completo (nome e sobrenome).'; err.style.display = 'block'; $('#ck-name')?.focus(); return; }
      let fone = (v['ck-phone'] || '').replace(/\D/g, '');
      if (fone.length >= 12 && fone.startsWith('55')) fone = fone.slice(2);
      if (!/^[1-9]{2}9?\d{8}$/.test(fone)) { err.textContent = 'Informe um WhatsApp válido com DDD (ex.: 71 99999-9999).'; err.style.display = 'block'; $('#ck-phone')?.focus(); return; }
      if (!payState.method) { err.textContent = 'Escolha uma forma de pagamento.'; err.style.display = 'block'; return; }
      let payLine = '';
      if (payState.method === 'pix') payLine = 'PIX';
      else if (payState.method === 'cartao') {
        const vSim = totalBRL;
        if (payState.debito) {
          const totD = vSim * (1 + DEBIT_FEE);
          payLine = 'Cartão de débito — à vista — na maquininha: ' + fmtBRL(totD) + ' (taxa ' + pct(DEBIT_FEE) + ')';
        } else {
          const n = payState.parcelas || 1;
          const fee = CARD_FEE[n] || 0;
          const tot = vSim * (1 + fee);
          const parc = tot / n;
          payLine = 'Cartão de crédito — ' + n + 'x de ' + fmtBRL(parc) + ' — na maquininha: ' + fmtBRL(tot) + ' (taxa ' + pct(fee) + ')';
        }
      }
      else if (payState.method === 'dinheiro') payLine = 'Dinheiro';
      else {
        const [pix, din, car] = comboValues();
        const soma = pix + din + car;
        if (soma <= 0) { err.textContent = 'Preencha os valores do pagamento combinado (PIX, dinheiro e/ou cartão).'; err.style.display = 'block'; return; }
        const difC = Math.round((soma - totalBRL) * 100) / 100;
        if (difC < -0.009) { err.textContent = 'O combinado está faltando ' + fmtBRL(-difC) + ' para completar o total do pedido (' + fmtBRL(totalBRL) + ').'; err.style.display = 'block'; return; }
        if (difC > 0.009) { err.textContent = 'O combinado passou ' + fmtBRL(difC) + ' do total do pedido (' + fmtBRL(totalBRL) + '). Corrija os valores para enviar.'; err.style.display = 'block'; return; }
        const parts = [];
        if (pix > 0) parts.push('PIX: ' + fmtBRL(pix));
        if (din > 0) parts.push('Dinheiro: ' + fmtBRL(din));
        if (car > 0) {
          if (payState.debito) {
            const totD = car * (1 + DEBIT_FEE);
            parts.push('Cartão de débito (à vista): ' + fmtBRL(car));
            parts.push('Cobrar na maquininha: ' + fmtBRL(totD) + ' (taxa ' + pct(DEBIT_FEE) + ') para receber ' + fmtBRL(car));
          } else {
            const selN = payState.parcelas || 1;
            const fee = CARD_FEE[selN] || 0;
            const totCar = car * (1 + fee);
            parts.push('Cartão de crédito: ' + fmtBRL(car) + ' — ' + selN + 'x de ' + fmtBRL(totCar / selN));
            parts.push('Cobrar na maquininha: ' + fmtBRL(totCar) + ' (taxa ' + pct(fee) + ') para receber ' + fmtBRL(car));
          }
        }
        payLine = 'Combinado\n' + parts.join('\n');
      }
      err.style.display = 'none';
      const totalNow = cart.reduce((s, it) => s + (BY_HANDLE.get(it.handle)?.pixUSD || 0) * it.qty, 0);
      const totalNowBRL = Number((totalNow * FX).toFixed(2));
      let totalMsg = brl(totalNow);
      if (payState.method === 'combinado') {
        const [pixC, dinC, carC] = comboValues();
        const feeT = payState.debito ? DEBIT_FEE : (CARD_FEE[payState.parcelas || 1] || 0);
        totalMsg = fmtBRL(pixC + dinC + carC * (1 + feeT));
      } else if (payState.method === 'cartao') {
        const vT = totalNowBRL;
        if (payState.debito) totalMsg = fmtBRL(vT * (1 + DEBIT_FEE));
        else if (payState.parcelas || 0) totalMsg = fmtBRL(vT * (1 + (CARD_FEE[payState.parcelas] || 0)));
      }
      const lines = [
        'Nome: ' + v['ck-name'],
        'WhatsApp: ' + v['ck-phone'],
        '',
        '↓↓↓↓↓↓PRODUTOS↓↓↓↓↓↓↓',
        ...cart.map(it => {
          const pr = BY_HANDLE.get(it.handle);
          if (!pr) return it.qty + 'x ' + it.handle;
          if (pr.kind === 'ampola') return it.qty + 'x AMPOLA ' + String(pr.ampolaBrand || '').toUpperCase();
          if (pr.category === 'Controle de Peso' && AMPOLA_BOX_RE.test(pr.name || '')) return it.qty + 'x CAIXA ' + pr.name;
          return it.qty + 'x ' + pr.name;
        }),
        '',
        'Total: ' + totalMsg,
        '',
        'Forma de pagamento: ' + payLine,
        '',
        'Para enviarmos seu pedido, pode mandar sua localização atual aqui abaixo?'
      ];
      // 1) esvazia o carrinho e apaga dados do checkout
      cart = [];
      saveCart(); // esvazia o carrinho e apaga o que estava salvo
      // 2) abre o WhatsApp em nova aba/app (o site continua aberto nesta aba)
      const waUrl = 'https://wa.me/595993405789?text=' + encodeURIComponent(lines.join('\n'));
      const a = document.createElement('a');
      a.href = waUrl; a.target = '_blank'; a.rel = 'noopener noreferrer';
      document.body.appendChild(a); a.click(); a.remove();
      // 3) volta o site para a página inicial, já com o carrinho zerado
      if (location.hash && location.hash !== '#/') location.hash = '#/'; else render();
      toast('Pedido aberto no WhatsApp! Carrinho zerado.');
      const note = $('#ck-loc-note');
      if (note) { note.classList.add('ck-loc-note--active'); note.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    }
    $('#ck-send')?.addEventListener('click', () => submit());
  }

  function render() {
    const hash = location.hash || '#/';
    closeAll();
    const [path, query] = hash.slice(1).split('?');
    const params = new URLSearchParams(query || '');
    if (path === '/' || path === '') {
      HOME_VIEW.classList.remove('hidden');
      DYN_VIEW.classList.add('hidden');
    } else {
      HOME_VIEW.classList.add('hidden');
      DYN_VIEW.classList.remove('hidden');
      const searchInput = $('input[name="search"]');
      if (searchInput) searchInput.value = params.get('search') || '';
      if (path === '/produtos') DYN_VIEW.innerHTML = productsPage(params);
      else if (path === '/checkout') DYN_VIEW.innerHTML = checkoutPage();
      else if (path.startsWith('/produto/')) {
        const p = BY_HANDLE.get(decodeURIComponent(path.replace('/produto/', '')));
        DYN_VIEW.innerHTML = p ? `<div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8"><a href="#/produtos" class="text-xs font-bold accent-strong inline-flex items-center gap-1 mb-6">← Voltar aos produtos</a><div class="fg-detail-card grid md:grid-cols-2 gap-8 bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-6 sm:p-8"><div class="fg-detail-media bg-white border border-[var(--border)] rounded-2xl p-6 flex items-center justify-center min-h-[320px]"><img src="${esc(p.img)}" alt="${esc(p.name)}" class="max-h-[380px] w-full object-contain"></div><div class="space-y-4">${!p.inStock ? `<span class="soldout-badge text-white text-[10px] font-black tracking-wide px-2.5 py-1 rounded-full inline-block">ESGOTADO</span>` : ''}${p.brand ? `<span class="fg-brand bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-[10px] font-semibold px-2.5 py-1 rounded-full">${esc(p.brand)}</span>` : ''}<h1 class="text-2xl font-extrabold tracking-tight leading-snug">${esc(p.name)}</h1><p class="text-sm text-[var(--text-secondary)]">${esc(p.description)}</p>${p.isAmpolaBase ? `<div class="ampola-pick"><p class="ampola-pick-title">Escolha a marca</p><div class="ampola-brands" id="ampola-brands">${(p.ampolaVariants || []).map(v => `<button type="button" class="ampola-brand" data-handle="${esc(v.handle)}">${esc(v.ampolaBrand)}</button>`).join('')}</div><p class="ampola-pick-hint" id="ampola-pick-hint">Escolha uma marca acima para adicionar ao carrinho.</p></div>` : ''}<div class="border-t border-[var(--border)] pt-4"><p class="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold">Preço PIX</p><div class="flex items-center gap-2 mt-1"><strong class="text-3xl font-black font-mono pix-price">${esc(p.pixBRL)}</strong><span class="pix-badge text-white text-[9px] font-black px-2 py-0.5 rounded">PIX</span>${p.struckBRL ? `<span class="text-sm text-[var(--text-muted)] line-through font-mono">${esc(p.struckBRL)}</span>` : ''}</div></div><div class="flex items-center gap-3 pt-2">${p.inStock ? `<button type="button" class="add-to-cart fg-btn-buy flex-1 h-12 rounded-xl bg-[#00B168] hover:bg-[#009A5A] text-[#1A1608] font-bold text-sm flex items-center justify-center gap-2" data-handle="${esc(p.handle)}"${p.isAmpolaBase ? ' data-ampola-base="1"' : ''}>${ICON.bag} Adicionar ao carrinho</button>` : `<button type="button" disabled aria-disabled="true" class="fg-btn-buy fg-btn-soldout flex-1 h-12 rounded-xl border border-[var(--border)] font-bold text-sm flex items-center justify-center gap-2">${ICON.bag} Produto esgotado</button>`}<a class="fg-detail-share h-12 px-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] hover:bg-[#D9F5E8] text-[var(--text-primary)] font-bold text-xs inline-flex items-center justify-center gap-2 shrink-0" target="_blank" rel="noopener noreferrer" aria-label="Compartilhar ${esc(p.name)} no WhatsApp" title="Compartilhar no WhatsApp" href="https://wa.me/?text=${encodeURIComponent(p.name + ' — ' + p.pixBRL + ' na Farmácia GO: https://farmaciago.com.br/#/produto/' + encodeURIComponent(p.handle))}">${ICON.phone}<span class="hidden sm:inline">Compartilhar</span></a></div><p class="text-xs text-[var(--text-muted)]">Produto original lacrado. Entrega em Salvador e região com pagamento após a entrega.</p></div></div></div>` : infoPage('Produto não encontrado', '<p>O produto solicitado não está disponível.</p>');
      } else if (path === '/como-comprar') {
        DYN_VIEW.innerHTML = infoPage('Como comprar', '<p>1. Escolha os produtos no catálogo e adicione ao carrinho.</p><p>2. No checkout, preencha seus <strong>dados pessoais</strong> e clique em <strong>Enviar pedido pelo WhatsApp</strong>.</p><p>3. Envie a mensagem do pedido no WhatsApp e depois compartilhe sua <strong>localização em tempo real</strong> com a equipe.</p><p>4. Receba seu pedido original lacrado. <strong>O pagamento é feito somente após a entrega.</strong></p>');
      } else if (path === '/carrinho') {
        HOME_VIEW.classList.add('hidden'); DYN_VIEW.classList.remove('hidden');
        DYN_VIEW.innerHTML = infoPage('Carrinho', '<p>Seu carrinho está no painel lateral. Clique no botão abaixo para abrir.</p><button type="button" id="open-cart-page" class="bg-[#00B168] text-[#1A1608] font-bold text-sm px-6 py-3 rounded-xl">Abrir carrinho</button>');
        $('#open-cart-page')?.addEventListener('click', openCart);
      } else {
        DYN_VIEW.innerHTML = infoPage('Página não encontrada', '<p>Voltar ao <a class="accent-strong font-bold" href="#/">início</a>.</p>');
      }
    }
    bindDynamic();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function bindDynamic() {
    $('#open-filters')?.addEventListener('click', () => $('#filter-panel')?.classList.toggle('hidden'));
    bindCheckout();
    const go = (key, val) => {
      const p = new URLSearchParams(location.hash.split('?')[1] || '');
      if (val) p.set(key, val); else p.delete(key);
      location.hash = '#/produtos?' + p.toString();
    };
    $('#f-cat')?.addEventListener('change', e => go('category', e.target.value));
    $('#f-brand')?.addEventListener('change', e => go('brand', e.target.value));
    $('#f-promo')?.addEventListener('change', e => go('promocoes', e.target.checked ? 'true' : ''));
    $('#f-kits')?.addEventListener('change', e => go('kits', e.target.checked ? 'true' : ''));
    $('#f-clear')?.addEventListener('click', () => { location.hash = '#/produtos'; });
    const sort = $('#f-sort');
    if (sort) sort.addEventListener('change', () => {
      const grid = $('#catalog-grid');
      if (!grid) return;
      const mode = sort.value;
      const list = [...grid.children].sort((a, b) => {
        const pa = BY_HANDLE.get(a.dataset.handle), pb = BY_HANDLE.get(b.dataset.handle);
        if (!pa || !pb) return 0;
        if (mode === 'price-asc') return pa.pixUSD - pb.pixUSD;
        if (mode === 'price-desc') return pb.pixUSD - pa.pixUSD;
        if (mode === 'name') return pa.name.localeCompare(pb.name);
        if (mode === 'discount') return pb.discount - pa.discount;
        return (Number(pb.inStock) - Number(pa.inStock)) || (Number(pb.bestSeller) - Number(pa.bestSeller));
      });
      grid.innerHTML = ''; list.forEach(n => grid.appendChild(n));
    });
    const stock = $('#f-stock');
    if (stock) stock.addEventListener('change', () => {
      $$('#catalog-grid > div').forEach(el => {
        const p = BY_HANDLE.get(el.dataset.handle);
        el.style.display = !stock.checked || p?.inStock ? '' : 'none';
      });
    });
  }

  $('#header-search')?.addEventListener('submit', e => {
    e.preventDefault();
    const q = $('input[name="search"]')?.value.trim() || '';
    location.hash = q ? '#/produtos?search=' + encodeURIComponent(q) : '#/produtos';
  });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
      e.preventDefault(); $('input[name="search"]')?.focus();
    }
  });

  /* ---------------- Marquee animation ---------------- */
  (function marquee() {
    const track = $('.marquee-track');
    if (!track) return;
    let x = 0;
    function tick() {
      const half = track.scrollWidth / 3;
      x -= 0.45;
      if (half > 0 && -x >= half) x = 0;
      track.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  /* ---------------- horário de funcionamento (aberto/fechado) ---------------- */
  function updateOpenBadge() {
    const els = [$('#open-badge'), $('#open-badge-footer')].filter(Boolean);
    if (!els.length) return;
    let parts;
    try {
      parts = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Bahia', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    } catch (e) { return; }
    const get = (t) => (parts.find(p => p.type === t)?.value || '');
    const wd = get('weekday').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('.', '').slice(0, 3);
    const days = { dom: 0, seg: 1, ter: 2, qua: 3, qui: 4, sex: 5, sab: 6 };
    const day = days[wd];
    if (day === undefined) return;
    const hh = parseInt(get('hour'), 10) % 24;
    const mm = parseInt(get('minute'), 10);
    const nowMin = hh * 60 + mm;
    const ABRE = 8 * 60 + 30, FECHA = 17 * 60 + 30;
    const aberto = day >= 1 && day <= 6 && nowMin >= ABRE && nowMin < FECHA;
    let text;
    if (aberto) text = 'Aberto agora';
    else if (day >= 1 && day <= 6 && nowMin < ABRE) text = 'Fechado — abre hoje às 08:30';
    else if (day === 0 || day === 6) text = 'Fechado — abre segunda às 08:30';
    else text = 'Fechado — abre amanhã às 08:30';
    els.forEach(el => {
      el.textContent = text;
      el.classList.toggle('is-open', aberto);
      el.classList.toggle('is-closed', !aberto);
      el.title = 'Horário: Seg – Sáb, 08:30 às 17:30 (horário de Salvador)';
    });
  }
  updateOpenBadge();
  setInterval(updateOpenBadge, 60000);

  const cartFab = $('#cart-fab');
  function updateCartFab() {
    if (!cartFab) return;
    let show = window.scrollY > 180;
    if (show) {
      const send = $('#ck-send');
      if (send) { const r = send.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) show = false; }
    }
    cartFab.classList.toggle('show', show);
  }
  window.addEventListener('scroll', updateCartFab, { passive: true });
  document.addEventListener('scroll', updateCartFab, { passive: true });
  window.addEventListener('resize', updateCartFab);
  window.addEventListener('hashchange', () => setTimeout(updateCartFab, 80));
  setTimeout(updateCartFab, 300);

  window.addEventListener('hashchange', render);
  window.addEventListener('pageshow', e => { if (e.persisted) render(); });
  render();
  renderCart();
})();
