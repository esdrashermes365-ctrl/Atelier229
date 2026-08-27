// ============================================================
// Atelier 229 — boutique en ligne (frontend uniquement)
// Panier, favoris et filtres persistés/gérés en mémoire + localStorage.
// Aucun backend.
// ============================================================

const WHATSAPP_NUMBER = '22900000000'; // numéro fictif de démonstration — à remplacer
const MAX_PRICE = 40000;

const PRODUCTS = [
  { id: 'p1', name: 'Chemise Popeline Blanche', category: 'hauts', price: 25000, color: '#F2EFE7', colorName: 'Blanc cassé', textureOn: 'dark', image: 'https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=900&q=85', sizes: ['S','M','L','XL'] },
  { id: 'p2', name: 'T-shirt Oversize Argile', category: 'hauts', price: 12000, color: '#C1552E', colorName: 'Argile', textureOn: 'light', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85', sizes: ['XS','S','M','L','XL'] },
  { id: 'p3', name: 'Pull Col Rond Sable', category: 'hauts', price: 22000, color: '#D9CBB0', colorName: 'Sable', textureOn: 'dark', image: 'https://tse3.mm.bing.net/th/id/OIP.luvX5W23u-f7sc0_wUpdKgHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3', sizes: ['S','M','L'] },
  { id: 'p4', name: 'Chemise Rayée Indigo', category: 'hauts', price: 27000, color: '#2E3B55', colorName: 'Indigo', textureOn: 'light', image: 'https://tse1.mm.bing.net/th/id/OIP.myCOoETGLTIKHefkjsLNTwHaJ4?r=0&rs=1&pid=ImgDetMain&o=7&rm=3', sizes: ['S','M','L','XL'] },
  { id: 'p5', name: 'Pantalon Tailleur Noir', category: 'bas', price: 30000, color: '#16171A', colorName: 'Noir', textureOn: 'light', image: 'https://images.unsplash.com/photo-1506629905607-d9a8a2d45f12?auto=format&fit=crop&w=900&q=85', sizes: ['XS','S','M','L','XL'] },
  { id: 'p6', name: 'Jean Droit Brut', category: 'bas', price: 28000, color: '#3B4A63', colorName: 'Denim brut', textureOn: 'light', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=85', sizes: ['S','M','L'] },
  { id: 'p7', name: 'Short Utilitaire Kaki', category: 'bas', price: 18000, color: '#6B6B4E', colorName: 'Kaki', textureOn: 'light', image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=900&q=85', sizes: ['S','M','L','XL'] },
  { id: 'p8', name: 'Sac Bandoulière Cuir', category: 'accessoires', price: 35000, color: '#5A3A2A', colorName: 'Brun', textureOn: 'light', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85', sizes: ['Taille unique'] },
  { id: 'p9', name: 'Casquette Structurée', category: 'accessoires', price: 9000, color: '#16171A', colorName: 'Noir', textureOn: 'light', image: 'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=900&q=85', sizes: ['Taille unique'] },
  { id: 'p10', name: 'Ceinture Tressée', category: 'accessoires', price: 8000, color: '#7A5C3E', colorName: 'Tressé marron', textureOn: 'light', image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=85', sizes: ['Taille unique'] }
];

const STORAGE_CART = 'atelier229_cart';
const STORAGE_WISHLIST = 'atelier229_wishlist';

// ---------- State ----------
// `filters` is the APPLIED state that drives the grid.
// `draftFilters` is edited live inside the filter panel and only copied
// into `filters` when the user taps "Appliquer" (or "Réinitialiser").
let filters = { category: 'tous', search: '', sort: 'default', priceMin: 0, priceMax: MAX_PRICE, sizes: [], colors: [] };
let draftFilters = { ...filters, sizes: [], colors: [] };

let cart = [];       // { productId, size, qty }
let wishlist = [];   // productId[]
let wishlistView = false;

let modalProduct = null;
let modalSize = null;
let modalQty = 1;

// ---------- Persistence ----------
function loadState() {
  try { cart = JSON.parse(localStorage.getItem(STORAGE_CART)) || []; } catch (e) { cart = []; }
  try { wishlist = JSON.parse(localStorage.getItem(STORAGE_WISHLIST)) || []; } catch (e) { wishlist = []; }
}
function saveCart() { localStorage.setItem(STORAGE_CART, JSON.stringify(cart)); }
function saveWishlist() { localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(wishlist)); }

// ---------- Helpers ----------
const el = (id) => document.getElementById(id);
function formatFCFA(n) { return Math.round(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ') + ' FCFA'; }
function findProduct(id) { return PRODUCTS.find(p => p.id === id); }
function swatchStyle(product) { return `background:${product.color};`; }
function textureClass(product) { return product.textureOn === 'light' ? 'hero-texture' : 'hero-texture dark-texture'; }
function isLightColor(hex) {
  const c = hex.replace('#', '');
  const r = parseInt(c.substr(0, 2), 16), g = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 190;
}

function uniqueColors() {
  const seen = new Map();
  PRODUCTS.forEach(p => { if (!seen.has(p.colorName)) seen.set(p.colorName, p.color); });
  return [...seen.entries()].map(([name, hex]) => ({ name, hex }));
}

// ---------- Filtering pipeline ----------
function getFilteredProducts() {
  if (wishlistView) return PRODUCTS.filter(p => wishlist.includes(p.id));

  let list = PRODUCTS.filter(p => filters.category === 'tous' || p.category === filters.category);

  if (filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q));
  }

  list = list.filter(p => p.price >= filters.priceMin && p.price <= filters.priceMax);

  if (filters.sizes.length) {
    list = list.filter(p => p.sizes.some(s => filters.sizes.includes(s)));
  }

  if (filters.colors.length) {
    list = list.filter(p => filters.colors.includes(p.colorName));
  }

  if (filters.sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
  if (filters.sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);

  return list;
}

function countActiveFilters() {
  let n = 0;
  if (filters.priceMin > 0 || filters.priceMax < MAX_PRICE) n++;
  if (filters.sizes.length) n++;
  if (filters.colors.length) n++;
  if (filters.sort !== 'default') n++;
  return n;
}

// ---------- Rendering: product grid ----------
function renderGrid() {
  const grid = el('productGrid');
  const list = getFilteredProducts();

  const noResultsMsg = wishlistView ? "Aucun favori pour l'instant." : "Aucun article ne correspond à ces critères.";
  el('emptyState').textContent = noResultsMsg;
  el('emptyState').classList.toggle('hidden', list.length > 0);
  el('resultCount').textContent = `${list.length} article${list.length > 1 ? 's' : ''}`;

  grid.innerHTML = list.map(p => `
    <article class="product-card" data-id="${p.id}">
      <div class="swatch" style="${swatchStyle(p)}">
        <img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.hidden=true">
        <div class="${textureClass(p)}"></div>
        <button class="swatch-fav ${wishlist.includes(p.id) ? 'active' : ''}" data-id="${p.id}" aria-label="Favoris">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="${wishlist.includes(p.id) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.6Z"/></svg>
        </button>
      </div>
      <p class="product-name">${p.name}</p>
      <p class="product-price">${formatFCFA(p.price)}</p>
    </article>
  `).join('');

  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.swatch-fav')) return;
      openModal(card.dataset.id);
    });
  });
  grid.querySelectorAll('.swatch-fav').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleWishlist(btn.dataset.id);
      renderGrid();
    });
  });
}

// ---------- Category chips ----------
function setCategory(cat) {
  filters.category = cat;
  wishlistView = false;
  document.querySelectorAll('.chip').forEach(b => b.classList.toggle('active', b.dataset.cat === cat));
  el('catalogueTitle').textContent = cat === 'tous' ? 'Tout' : cat.charAt(0).toUpperCase() + cat.slice(1);
  renderGrid();
}

// ---------- Wishlist ----------
function toggleWishlist(id) {
  const idx = wishlist.indexOf(id);
  if (idx >= 0) wishlist.splice(idx, 1);
  else wishlist.push(id);
  saveWishlist();
  updateBadges();
}

function enterWishlistView() {
  wishlistView = true;
  document.querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
  el('catalogueTitle').textContent = 'Mes favoris';
  renderGrid();
  el('catalogue').scrollIntoView({ behavior: 'smooth' });
}

function updateBadges() {
  const cartCount = cart.reduce((sum, it) => sum + it.qty, 0);
  [el('cartBadge'), el('tabCartBadge')].forEach(b => {
    b.textContent = cartCount;
    b.classList.toggle('hidden', cartCount === 0);
    b.dataset.zero = cartCount === 0 ? 'true' : 'false';
  });
  [el('wishlistBadge'), el('tabWishlistBadge')].forEach(b => {
    b.textContent = wishlist.length;
    b.classList.toggle('hidden', wishlist.length === 0);
    b.dataset.zero = wishlist.length === 0 ? 'true' : 'false';
  });
  const activeCount = countActiveFilters();
  const filterBadge = el('filterActiveBadge');
  filterBadge.textContent = activeCount;
  filterBadge.classList.toggle('hidden', activeCount === 0);
}

// ---------- Quick view modal ----------
function openModal(productId) {
  const p = findProduct(productId);
  if (!p) return;
  modalProduct = p;
  modalSize = p.sizes[0];
  modalQty = 1;

  el('modalCategory').textContent = p.category.charAt(0).toUpperCase() + p.category.slice(1);
  el('modalName').textContent = p.name;
  el('modalPrice').textContent = formatFCFA(p.price);
  el('modalSwatch').style.background = p.color;
  el('modalSwatch').style.backgroundImage = `url("${p.image}")`;
  el('modalSwatch').querySelector('.hero-texture').className = textureClass(p);
  el('qtyValue').textContent = '1';

  el('modalSizes').innerHTML = p.sizes.map((s, i) => `<button class="size-btn ${i === 0 ? 'active' : ''}" data-size="${s}">${s}</button>`).join('');
  el('modalSizes').querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      modalSize = btn.dataset.size;
      el('modalSizes').querySelectorAll('.size-btn').forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  el('modalWishlistBtn').classList.toggle('active', wishlist.includes(p.id));
  el('modalOverlay').classList.add('open');
}
function closeModal() { el('modalOverlay').classList.remove('open'); modalProduct = null; }

// ---------- Cart ----------
function addToCart(productId, size, qty) {
  const existing = cart.find(it => it.productId === productId && it.size === size);
  if (existing) existing.qty += qty;
  else cart.push({ productId, size, qty });
  saveCart();
  updateBadges();
  renderCart();
}
function updateCartQty(productId, size, delta) {
  const item = cart.find(it => it.productId === productId && it.size === size);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(it => it !== item);
  saveCart();
  updateBadges();
  renderCart();
}
function removeFromCart(productId, size) {
  cart = cart.filter(it => !(it.productId === productId && it.size === size));
  saveCart();
  updateBadges();
  renderCart();
}
function cartTotal() {
  return cart.reduce((sum, it) => { const p = findProduct(it.productId); return sum + (p ? p.price * it.qty : 0); }, 0);
}
function renderCart() {
  const wrap = el('cartItems');
  el('cartEmpty').classList.toggle('hidden', cart.length > 0);
  wrap.innerHTML = cart.map(it => {
    const p = findProduct(it.productId);
    if (!p) return '';
    return `
      <div class="cart-item" data-id="${p.id}" data-size="${it.size}">
        <div class="cart-item-swatch" style="background:${p.color}"><img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.hidden=true"><div class="${textureClass(p)}"></div></div>
        <div class="cart-item-info">
          <p class="cart-item-name">${p.name}</p>
          <p class="cart-item-meta">Taille ${it.size}</p>
          <div class="cart-item-row">
            <div class="cart-qty">
              <button class="cart-qty-minus" aria-label="Diminuer">−</button>
              <span>${it.qty}</span>
              <button class="cart-qty-plus" aria-label="Augmenter">+</button>
            </div>
            <span class="cart-item-price">${formatFCFA(p.price * it.qty)}</span>
          </div>
          <button class="cart-remove">Retirer</button>
        </div>
      </div>
    `;
  }).join('');

  wrap.querySelectorAll('.cart-item').forEach(row => {
    const id = row.dataset.id, size = row.dataset.size;
    row.querySelector('.cart-qty-plus').addEventListener('click', () => updateCartQty(id, size, 1));
    row.querySelector('.cart-qty-minus').addEventListener('click', () => updateCartQty(id, size, -1));
    row.querySelector('.cart-remove').addEventListener('click', () => removeFromCart(id, size));
  });

  el('cartTotal').textContent = formatFCFA(cartTotal());
  updateWhatsappLink();
}
function updateWhatsappLink() {
  if (cart.length === 0) { el('whatsappBtn').href = '#'; return; }
  const lines = cart.map(it => {
    const p = findProduct(it.productId);
    return `- ${p.name} (${it.size}) x${it.qty} — ${formatFCFA(p.price * it.qty)}`;
  });
  const message = ['Bonjour Atelier 229 👋', 'Je souhaite commander :', ...lines, '', `Total : ${formatFCFA(cartTotal())}`, '', 'Merci !'].join('\n');
  el('whatsappBtn').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
function openCart() { el('cartDrawer').classList.add('open'); el('cartOverlay').classList.add('open'); renderCart(); setActiveTab('tabCart'); }
function closeCart() { el('cartDrawer').classList.remove('open'); el('cartOverlay').classList.remove('open'); setActiveTab('tabShop'); }

// ---------- Filter panel ----------
function openFilterPanel() {
  draftFilters = { ...filters, sizes: [...filters.sizes], colors: [...filters.colors] };
  syncFilterPanelUI();
  el('filterOverlay').classList.add('open');
}
function closeFilterPanel() { el('filterOverlay').classList.remove('open'); }

function syncFilterPanelUI() {
  el('sortSelect').value = draftFilters.sort;
  el('priceMin').value = draftFilters.priceMin;
  el('priceMax').value = draftFilters.priceMax;
  updateRangeUI();

  document.querySelectorAll('.pill-select').forEach(btn => {
    btn.classList.toggle('active', draftFilters.sizes.includes(btn.dataset.size));
  });
  document.querySelectorAll('.color-swatch-btn').forEach(btn => {
    btn.classList.toggle('active', draftFilters.colors.includes(btn.dataset.color));
  });
}

function updateRangeUI() {
  const min = Number(el('priceMin').value);
  const max = Number(el('priceMax').value);
  const pctMin = (min / MAX_PRICE) * 100;
  const pctMax = (max / MAX_PRICE) * 100;
  el('rangeFill').style.left = pctMin + '%';
  el('rangeFill').style.width = Math.max(0, pctMax - pctMin) + '%';
  el('priceRangeLabel').textContent = `${formatFCFA(min)} — ${formatFCFA(max)}`;
}

function renderColorGrid() {
  const colors = uniqueColors();
  el('colorGrid').innerHTML = colors.map(c => `
    <button class="color-swatch-btn" data-color="${c.name}" data-light="${isLightColor(c.hex)}" style="background:${c.hex}" title="${c.name}" aria-label="${c.name}"></button>
  `).join('');
  el('colorGrid').querySelectorAll('.color-swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.color;
      const idx = draftFilters.colors.indexOf(name);
      if (idx >= 0) draftFilters.colors.splice(idx, 1);
      else draftFilters.colors.push(name);
      btn.classList.toggle('active', draftFilters.colors.includes(name));
    });
  });
}

// ---------- Event wiring: category chips ----------
document.querySelectorAll('.chip').forEach(btn => btn.addEventListener('click', () => setCategory(btn.dataset.cat)));

// ---------- Search ----------
el('searchToggle').addEventListener('click', () => {
  el('searchBar').classList.toggle('open');
  if (el('searchBar').classList.contains('open')) el('searchInput').focus();
});
el('searchClose').addEventListener('click', () => {
  el('searchBar').classList.remove('open');
  el('searchInput').value = '';
  filters.search = '';
  renderGrid();
});
el('searchInput').addEventListener('input', (e) => { filters.search = e.target.value; renderGrid(); });

// ---------- Quick view modal ----------
el('modalClose').addEventListener('click', closeModal);
el('modalOverlay').addEventListener('click', (e) => { if (e.target === el('modalOverlay')) closeModal(); });
el('qtyMinus').addEventListener('click', () => { modalQty = Math.max(1, modalQty - 1); el('qtyValue').textContent = modalQty; });
el('qtyPlus').addEventListener('click', () => { modalQty += 1; el('qtyValue').textContent = modalQty; });
el('addToCartBtn').addEventListener('click', () => {
  if (!modalProduct) return;
  addToCart(modalProduct.id, modalSize, modalQty);
  closeModal();
  openCart();
});
el('modalWishlistBtn').addEventListener('click', () => {
  if (!modalProduct) return;
  toggleWishlist(modalProduct.id);
  el('modalWishlistBtn').classList.toggle('active', wishlist.includes(modalProduct.id));
  renderGrid();
});

// ---------- Cart drawer ----------
el('cartToggle').addEventListener('click', openCart);
el('cartClose').addEventListener('click', closeCart);
el('cartOverlay').addEventListener('click', closeCart);

// ---------- Wishlist nav icon ----------
el('wishlistToggle').addEventListener('click', enterWishlistView);

// ---------- Filter panel wiring ----------
el('filterOpenBtn').addEventListener('click', openFilterPanel);
el('filterCloseBtn').addEventListener('click', closeFilterPanel);
el('filterOverlay').addEventListener('click', (e) => { if (e.target === el('filterOverlay')) closeFilterPanel(); });

el('priceMin').addEventListener('input', () => {
  if (Number(el('priceMin').value) > Number(el('priceMax').value)) el('priceMin').value = el('priceMax').value;
  updateRangeUI();
});
el('priceMax').addEventListener('input', () => {
  if (Number(el('priceMax').value) < Number(el('priceMin').value)) el('priceMax').value = el('priceMin').value;
  updateRangeUI();
});

document.querySelectorAll('.pill-select').forEach(btn => {
  btn.addEventListener('click', () => {
    const size = btn.dataset.size;
    const idx = draftFilters.sizes.indexOf(size);
    if (idx >= 0) draftFilters.sizes.splice(idx, 1);
    else draftFilters.sizes.push(size);
    btn.classList.toggle('active', draftFilters.sizes.includes(size));
  });
});

el('filterApplyBtn').addEventListener('click', () => {
  draftFilters.sort = el('sortSelect').value;
  draftFilters.priceMin = Number(el('priceMin').value);
  draftFilters.priceMax = Number(el('priceMax').value);
  filters = { ...filters, ...draftFilters };
  wishlistView = false;
  updateBadges();
  renderGrid();
  closeFilterPanel();
});

el('filterClearBtn').addEventListener('click', () => {
  filters = { ...filters, sort: 'default', priceMin: 0, priceMax: MAX_PRICE, sizes: [], colors: [] };
  draftFilters = { ...filters, sizes: [], colors: [] };
  syncFilterPanelUI();
  updateBadges();
  renderGrid();
  closeFilterPanel();
});

// ---------- Bottom tab bar (mobile) ----------
function setActiveTab(id) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.id === id));
}
el('tabShop').addEventListener('click', () => {
  wishlistView = false;
  setCategory('tous');
  setActiveTab('tabShop');
  el('top').scrollIntoView({ behavior: 'smooth' });
});
el('tabSearch').addEventListener('click', () => {
  setActiveTab('tabSearch');
  el('searchBar').classList.add('open');
  el('searchInput').focus();
  el('top').scrollIntoView({ behavior: 'smooth' });
});
el('tabWishlist').addEventListener('click', () => { enterWishlistView(); setActiveTab('tabWishlist'); });
el('tabCart').addEventListener('click', openCart);

// ---------- Init ----------
loadState();
renderColorGrid();
renderGrid();
updateBadges();
renderCart();
