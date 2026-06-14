
const BRAND_COLORS = {
  'mikako': { bg: '#e91e8c', star: '#ffc0e0', text: 'MIKAKO' },
  'tsutomu': { bg: '#1b5e20', star: '#a5d6a7', text: 'TSUTOMU' },
  'risa': { bg: '#81161f', star: '#ffcdd2', text: 'RISA' },
  'mai': { bg: '#8c3dbd', star: '#ed87ff', text: 'P-CHAN' },
  'jiro': { bg: '#0d2a5e', star: '#90caf9', text: 'JIRO' },
  'yuusuke': { bg: '#424242', star: '#e0e0e0', text: 'YUUSUKE' },
};

function getPageBrand() {
  const file = location.pathname.split('/').pop().replace('.html', '');
  return BRAND_COLORS[file] || null;
}

window.addEventListener('load', () => {
  const brand = getPageBrand();
  const loader = document.getElementById('page-loader');
  if (loader && brand) {
    loader.style.background = brand.bg;
    const star = loader.querySelector('.loader-star');
    const text = loader.querySelector('.loader-text');
    if (star) star.style.color = brand.star;
    if (text) text.textContent = brand.text;
  }

  setTimeout(() => {
    if (loader) {
      loader.style.transition = 'opacity 0.4s';
      loader.style.opacity = '0';
      setTimeout(() => loader.style.display = 'none', 400);
    }
  }, 1300);
});

document.addEventListener('DOMContentLoaded', () => {
  const skipLink = document.createElement('a');
  skipLink.href = '#main-content';
  skipLink.className = 'skip-link';
  skipLink.textContent = 'Ir para o conteúdo';
  document.body.prepend(skipLink);

  const pt = document.createElement('div');
  pt.className = 'page-transition';
  pt.id = 'page-transition';
  document.body.appendChild(pt);

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.id = 'toast';
  document.body.appendChild(toast);

  initHeader();
  initUser();
  initParallax();
  initCarousel();
  initPageTransitions();
  initStars();
  initA11y();
  initVitrine();
  initConnectionStatus();
});

function initHeader() {
  const header = document.getElementById('main-header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  });
}

function initUser() {
  const name = localStorage.getItem('akindo_user');
  const greet = document.getElementById('greeting-text');
  const loginBtn = document.getElementById('login-btn');
  const logoutBtn = document.getElementById('logout-btn');

  if (name && greet) {
    greet.textContent = `Olá, ${name}!`;
    if (loginBtn) loginBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'inline-block';
  } else {
    if (greet) greet.textContent = '';
    if (loginBtn) loginBtn.style.display = 'inline-block';
    if (logoutBtn) logoutBtn.style.display = 'none';
  }

  initCart();
}

function logout() {
  localStorage.removeItem('akindo_user');
  location.reload();
}

function getCart() {
  return JSON.parse(localStorage.getItem('akindo_cart') || '[]');
}

function saveCart(cart) {

  localStorage.setItem(
    'akindo_cart',
    JSON.stringify(cart)
  );

  if (
    navigator.serviceWorker &&
    navigator.serviceWorker.controller
  ) {

    navigator.serviceWorker.controller.postMessage({
      type: 'CART_UPDATED',
      cart
    });

  }

}

function initCart() {
  renderCart();
}

function addToCart(name, brand, price, emoji) {
  const cart = getCart();
  const existing = cart.find(i => i.name === name && i.brand === brand);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({ name, brand, price, emoji, qty: 1 });
  }
  saveCart(cart);
  renderCart();
  showToast(`${emoji} ${name} adicionado ao carrinho!`);
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
}

function changeQty(index, delta) {
  const cart = getCart();
  cart[index].qty = (cart[index].qty || 1) + delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart(cart);
  renderCart();
}

function renderCart() {
  const cart = getCart();
  const container = document.getElementById('cart-items');
  const countEl = document.getElementById('cart-count');
  const totalEl = document.getElementById('cart-total');

  if (countEl) {
    const total = cart.reduce((s, i) => s + (i.qty || 1), 0);
    countEl.textContent = total;
  }

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '<div class="cart-empty">Seu carrinho está vazio~</div>';
  } else {
    container.innerHTML = cart.map((item, i) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-brand">${item.brand}</div>
          <div class="cart-item-price">R$ ${(item.price * (item.qty || 1)).toFixed(2)}</div>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="changeQty(${i}, -1)" aria-label="Diminuir">−</button>
          <span class="qty-num">${item.qty || 1}</span>
          <button class="qty-btn" onclick="changeQty(${i}, 1)" aria-label="Aumentar">+</button>
          <button class="cart-item-remove" onclick="removeFromCart(${i})" aria-label="Remover item">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  if (totalEl) {
    const sum = cart.reduce((s, i) => s + i.price * (i.qty || 1), 0);
    totalEl.textContent = `R$ ${sum.toFixed(2)}`;
  }
}

function toggleCart() {
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('cart-overlay');
  if (!sidebar) return;
  sidebar.classList.toggle('open');
  overlay.classList.toggle('open');
}

function initParallax() {
}

function initStars() {
  const container = document.getElementById('parallax-stars');
  if (!container) return;
  const symbols = ['★', '✦', '✧', '✩', '·'];
  for (let i = 0; i < 50; i++) {
    const star = document.createElement('span');
    star.className = 'parallax-star-item';
    star.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    star.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      --dur: ${2 + Math.random() * 4}s;
      --delay: ${Math.random() * 4}s;
      font-size: ${0.5 + Math.random()}rem;
      opacity: ${0.1 + Math.random() * 0.5};
    `;
    container.appendChild(star);
  }
}

let currentSlide = 0;
let totalSlides = 0;
let slidesVisible = 3;

function initCarousel() {
  const track = document.getElementById('carousel-track');
  if (!track) return;

  const slides = track.querySelectorAll('.carousel-slide');
  totalSlides = slides.length;

  updateSlidesVisible();
  buildDots();
  updateCarousel();

  window.addEventListener('resize', () => {
    updateSlidesVisible();
    currentSlide = Math.min(currentSlide, totalSlides - slidesVisible);
    updateCarousel();
  });

  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (dx < -50) moveCarousel(1);
    if (dx > 50) moveCarousel(-1);
  });
  setInterval(() => moveCarousel(1), 4000);
}

function updateSlidesVisible() {
  slidesVisible = 1;
}

function moveCarousel(dir) {
  const max = totalSlides - slidesVisible;
  currentSlide = (currentSlide + dir + max + 1) % (max + 1);
  updateCarousel();
}

function goToSlide(index) {
  currentSlide = index;
  updateCarousel();
}

function updateCarousel() {
  const track = document.getElementById('carousel-track');
  if (!track) return;
  const slideWidth = track.querySelector('.carousel-slide')?.offsetWidth || 0;
  const gap = 16;
  track.style.transform = `translateX(-${currentSlide * (slideWidth + gap)}px)`;
  updateDots();
}

function buildDots() {
  const dotsEl = document.getElementById('carousel-dots');
  if (!dotsEl) return;
  const count = totalSlides - slidesVisible + 1;
  dotsEl.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.onclick = () => goToSlide(i);
    dotsEl.appendChild(dot);
  }
}

function updateDots() {
  const dots = document.querySelectorAll('.dot');
  dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
}

function initPageTransitions() {
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('tel')) return;
    if (href.startsWith('http') && !href.startsWith(location.origin)) return;

    link.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const dest = link.href;
      const pt = document.getElementById('page-transition');
      if (pt) {
        pt.style.display = 'block';
        pt.getBoundingClientRect();
        pt.style.opacity = '1';
        setTimeout(() => { window.location.href = dest; }, 350);
      } else {
        window.location.href = dest;
      }
    });
  });
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

function initA11y() {
  const saved = JSON.parse(localStorage.getItem('akindo_a11y') || '{}');
  if (saved.dark) document.body.classList.add('dark-mode');
  if (saved.contrast) document.body.classList.add('high-contrast');
  if (saved.font) document.documentElement.className = saved.font;

  const bar = document.createElement('div');
  bar.className = 'a11y-bar';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Acessibilidade');
  bar.innerHTML = `
    <div class="a11y-panel" id="a11y-panel" role="group">
      <div class="a11y-label">Tema</div>
      <div class="a11y-btn-row">
        <button class="a11y-btn ${saved.dark ? 'active' : ''}" id="btn-dark" onclick="toggleDark()" title="Modo escuro">🌙 Escuro</button>
        <button class="a11y-btn ${saved.contrast ? 'active' : ''}" id="btn-contrast" onclick="toggleContrast()" title="Alto contraste">◑ Contraste</button>
      </div>
      <div class="a11y-label" style="margin-top:0.4rem">Tamanho da letra</div>
      <div class="a11y-btn-row">
        <button class="a11y-btn ${saved.font === '' || !saved.font ? 'active' : ''}" onclick="setFont('')" title="Padrão">A</button>
        <button class="a11y-btn ${saved.font === 'font-md' ? 'active' : ''}" onclick="setFont('font-md')" title="Médio">A+</button>
        <button class="a11y-btn ${saved.font === 'font-lg' ? 'active' : ''}" onclick="setFont('font-lg')" title="Grande">A++</button>
        <button class="a11y-btn ${saved.font === 'font-xl' ? 'active' : ''}" onclick="setFont('font-xl')" title="Extra grande">A+++</button>
      </div>
    </div>
    <button class="a11y-toggle" onclick="toggleA11yPanel()" aria-expanded="false" aria-controls="a11y-panel" title="Acessibilidade">♿</button>
  `;
  document.body.appendChild(bar);
}

function toggleA11yPanel() {
  const panel = document.getElementById('a11y-panel');
  const btn = document.querySelector('.a11y-toggle');
  if (!panel) return;
  const open = panel.classList.toggle('open');
  if (btn) btn.setAttribute('aria-expanded', open);
}

function saveA11y() {
  localStorage.setItem('akindo_a11y', JSON.stringify({
    dark: document.body.classList.contains('dark-mode'),
    contrast: document.body.classList.contains('high-contrast'),
    font: document.documentElement.className,
  }));
}

function toggleDark() {
  document.body.classList.remove('high-contrast');
  document.body.classList.toggle('dark-mode');
  document.getElementById('btn-dark')?.classList.toggle('active', document.body.classList.contains('dark-mode'));
  document.getElementById('btn-contrast')?.classList.remove('active');
  saveA11y();
}

function toggleContrast() {
  document.body.classList.remove('dark-mode');
  document.body.classList.toggle('high-contrast');
  document.getElementById('btn-contrast')?.classList.toggle('active', document.body.classList.contains('high-contrast'));
  document.getElementById('btn-dark')?.classList.remove('active');
  saveA11y();
}

function setFont(cls) {
  document.documentElement.className = cls;
  document.querySelectorAll('.a11y-btn').forEach(b => {
    if (['A', 'A+', 'A++', 'A+++'].includes(b.textContent.trim())) b.classList.remove('active');
  });
  const map = { '': 'A', 'font-md': 'A+', 'font-lg': 'A++', 'font-xl': 'A+++' };
  document.querySelectorAll('.a11y-btn').forEach(b => {
    if (b.textContent.trim() === map[cls]) b.classList.add('active');
  });
  saveA11y();
}

const VITRINE_ITEMS = [
  { name: 'Cropped Happy Berry', brand: 'MIKAKO', price: 60, img: 'MIKAKO_ITENS/CROPPEDHB.png', badge: 'Exclusivo' },
  { name: 'Bota Couro Rosa', brand: 'MIKAKO', price: 180, img: 'MIKAKO_ITENS/botarosahb.png', badge: '' },
  { name: 'Projetor Astronauta', brand: 'TSUTOMU', price: 118, img: 'TSUTOMU_ITENS/LuminariaAstro.png', badge: 'Novo' },
  { name: 'Robô Piloto - Cosmo Capsule', brand: 'TSUTOMU', price: 298, img: 'TSUTOMU_ITENS/astronautaComEt.png', badge: '' },
  { name: 'All Star', brand: 'RISA', price: 156, img: 'RISA_ITENS/allStar.png', badge: 'Novo' },
  { name: 'Corrente de Cruz', brand: 'RISA', price: 64, img: 'RISA_ITENS/colar.png', badge: 'Destaque' },
  { name: 'Urso de Peluche Classic Cream', brand: 'P-CHAN', price: 95, img: 'P-CHAN_ITENS/ursoBranco.png', badge: '' },
  { name: 'Boneca de Pano "Manu"', brand: 'P-CHAN', price: 72, img: 'P-CHAN_ITENS/bonecaAzul.png', badge: 'Oferta' },
  { name: 'Starbound Quest', brand: 'JIRO', price: 145, img: 'JIRO_ITENS/jogoStarBound.png', badge: 'Novo' },
  { name: 'The Forgotten Crown', brand: 'JIRO', price: 220, img: 'JIRO_ITENS/jogoCrown.png', badge: 'Destaque' },
  { name: 'Tinta Ink Profissional Preta', brand: 'YUUSUKE', price: 55, img: 'YUUSUKE_ITENS/tintaINK.png', badge: 'Novo' },
  { name: 'Tela Pintada à Mão "Jardim de Primavera"', brand: 'YUUSUKE', price: 275, img: 'YUUSUKE_ITENS/telaPraia.png', badge: 'Exclusivo' },
];

let vitrineFilter = 'Todos';

function initVitrine() {
  const section = document.getElementById('vitrine-section');
  if (!section) return;
  renderVitrine();
}

function renderVitrine() {
  const grid = document.getElementById('vitrine-grid');
  if (!grid) return;
  const items = vitrineFilter === 'Todos'
    ? VITRINE_ITEMS
    : VITRINE_ITEMS.filter(i => i.brand === vitrineFilter);

  grid.innerHTML = items.map(item => `
    <article class="vitrine-card" role="article" aria-label="${item.name} — ${item.brand}">
      <div class="vitrine-img">
        ${item.badge ? `<span class="vitrine-badge">${item.badge}</span>` : ''}
        <img src="${item.img}" alt="${item.name}">
        <div class="vitrine-overlay">
          <button class="vitrine-quick-btn" onclick="addToCart('${item.name}','${item.brand}',${item.price},'🛍️')">
            + Carrinho
          </button>
        </div>
      </div>
      <div class="vitrine-info">
        <span class="vitrine-brand">${item.brand}</span>
        <div class="vitrine-name">${item.name}</div>
        <div>
          <span class="vitrine-price">R$ ${item.price.toFixed(2)}</span>
          ${item.oldPrice ? `<span class="vitrine-old-price">R$ ${item.oldPrice.toFixed(2)}</span>` : ''}
        </div>
      </div>
    </article>
  `).join('');
}

function setVitrineFilter(brand) {
  vitrineFilter = brand;
  document.querySelectorAll('.vitrine-filter-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.brand === brand);
  });
  renderVitrine();
}

window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.toggleCart = toggleCart;
window.logout = logout;
window.toggleA11yPanel = toggleA11yPanel;
window.toggleDark = toggleDark;
window.toggleContrast = toggleContrast;
window.setFont = setFont;
window.setVitrineFilter = setVitrineFilter;

function initConnectionStatus() {

  const indicator = document.createElement('div');

  indicator.id = 'connection-status';

  indicator.style.cssText = `
    position:fixed;
    bottom:20px;
    left:20px;
    z-index:9999;
    padding:10px 16px;
    border-radius:30px;
    font-size:.85rem;
    font-weight:600;
    backdrop-filter:blur(10px);
    transition:.3s;
  `;

  document.body.appendChild(indicator);

  function update() {

    if (navigator.onLine) {

      indicator.textContent = '🟢 Online';

      indicator.style.background = '#4caf50';

      indicator.style.color = '#fff';

    } else {

      indicator.textContent = '🔴 Offline';

      indicator.style.background = '#f44336';

      indicator.style.color = '#fff';

    }

  }

  window.addEventListener('online', update);
  window.addEventListener('offline', update);

  update();
}