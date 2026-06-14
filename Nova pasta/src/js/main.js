// =============================================
//   AKINDO — main.js
//   Carousel, Parallax, Cart, Auth, etc.
// =============================================

// ---- PAGE LOADER ----
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('page-loader');
    if (loader) loader.style.display = 'none';
  }, 1500);
});

// ---- SKIP LINK (ACESSIBILIDADE) ----
document.addEventListener('DOMContentLoaded', () => {
  const skipLink = document.createElement('a');
  skipLink.href = '#main-content';
  skipLink.className = 'skip-link';
  skipLink.textContent = 'Ir para o conteúdo';
  document.body.prepend(skipLink);

  // Page transition div
  const pt = document.createElement('div');
  pt.className = 'page-transition';
  pt.id = 'page-transition';
  document.body.appendChild(pt);

  // Toast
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
});

// ---- HEADER SCROLL ----
function initHeader() {
  const header = document.getElementById('main-header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// ---- USER / LOGIN ----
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

// ---- CART ----
function getCart() {
  return JSON.parse(localStorage.getItem('akindo_cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('akindo_cart', JSON.stringify(cart));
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
        <span class="cart-item-emoji">${item.emoji || '🛍️'}</span>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-brand">${item.brand} × ${item.qty || 1}</div>
        </div>
        <div class="cart-item-price">R$ ${(item.price * (item.qty || 1)).toFixed(2)}</div>
        <button class="cart-item-remove" onclick="removeFromCart(${i})" aria-label="Remover item">✕</button>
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

// ---- PARALLAX ----
function initParallax() {
  const bg = document.getElementById('parallax-bg');
  if (!bg) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        bg.style.transform = `translateY(${scrolled * 0.4}px)`;
        ticking = false;
      });
      ticking = true;
    }
  });

  // Mouse parallax
  document.addEventListener('mousemove', (e) => {
    const { innerWidth, innerHeight } = window;
    const dx = (e.clientX / innerWidth - 0.5) * 20;
    const dy = (e.clientY / innerHeight - 0.5) * 20;
    bg.style.transform += ` translate(${dx}px, ${dy}px)`;
  });
}

// ---- STARS ----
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

// ---- CAROUSEL ----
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

  // Touch support
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (dx < -50) moveCarousel(1);
    if (dx > 50) moveCarousel(-1);
  });

  // Auto-advance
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

// ---- PAGE TRANSITIONS ----
function initPageTransitions() {
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    // Skip anchors, mailto, tel, and external links
    if (!href || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('tel')) return;
    if (href.startsWith('http') && !href.startsWith(location.origin)) return;

    link.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const dest = link.href; // resolved absolute URL
      const pt = document.getElementById('page-transition');
      if (pt) {
        // Force reflow so CSS transition fires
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

// ---- TOAST ----
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ---- EXPOSE GLOBALS ----
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.toggleCart = toggleCart;
window.logout = logout;
