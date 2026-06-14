let deferredPrompt;
let newWorker;

// Criar botão de instalação
const installBtn = document.createElement("button");
installBtn.id = "installPWA";
installBtn.innerText = "📲 Instalar App";
installBtn.style.cssText = `
  position: fixed;
  bottom: 90px;
  right: 20px;
  background: #f87ca5;
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 50px;
  font-weight: 700;
  box-shadow: 0 10px 25px rgba(248,124,165,0.3);
  cursor: pointer;
  z-index: 9999;
  animation: pulseInstall 2s infinite;
  display: none;
`;

// Adicionar estilo da animação se não existir
if (!document.querySelector('#pwa-animation-style')) {
  const style = document.createElement('style');
  style.id = 'pwa-animation-style';
  style.textContent = `
    @keyframes pulseInstall {
      50% { transform: scale(1.08); }
    }
  `;
  document.head.appendChild(style);
}

document.body.appendChild(installBtn);

// Registrar Service Worker
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("/sw.js")
    .then(registration => {
      console.log("✅ SW registrado com sucesso");
      
      // Verificar atualizações
      registration.addEventListener("updatefound", () => {
        newWorker = registration.installing;
        newWorker.addEventListener("statechange", () => {
          if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
            showUpdateNotification();
          }
        });
      });
    })
    .catch(err => console.log("❌ Erro ao registrar SW:", err));
  
  // Controlar quando o SW toma controle
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    console.log("🔄 Service Worker atualizado");
    window.location.reload();
  });
}

// Evento de instalação do PWA
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.style.display = "block";
  console.log("📱 PWA pode ser instalado");
});

// Clique no botão de instalação
installBtn.addEventListener("click", async () => {
  if (!deferredPrompt) {
    console.log("⚠️ Nenhum prompt de instalação disponível");
    return;
  }
  
  installBtn.style.display = "none";
  deferredPrompt.prompt();
  
  const { outcome } = await deferredPrompt.userChoice;
  console.log(`📱 Usuário ${outcome === "accepted" ? "instalou" : "recusou"} o PWA`);
  deferredPrompt = null;
});

// Notificar sobre atualização disponível
function showUpdateNotification() {
  const toast = document.createElement("div");
  toast.innerHTML = `
    <div style="
      position: fixed;
      bottom: 100px;
      left: 20px;
      right: 20px;
      max-width: 350px;
      background: var(--ink, #051b3d);
      color: white;
      padding: 12px 20px;
      border-radius: 12px;
      font-size: 0.9rem;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    ">
      <span>🔄 Nova versão disponível!</span>
      <button onclick="location.reload()" style="
        background: #f87ca5;
        border: none;
        padding: 6px 16px;
        border-radius: 50px;
        color: white;
        font-weight: bold;
        cursor: pointer;
      ">Atualizar</button>
    </div>
  `;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 8000);
}

// Gerenciar status online/offline
window.addEventListener("online", () => {
  console.log("🟢 Conexão restaurada");
  document.body.classList.remove("offline");
  showToastStatus("🟢 Conectado", "#4caf50");
  syncPendingData();
});

window.addEventListener("offline", () => {
  console.log("🔴 Conexão perdida");
  document.body.classList.add("offline");
  showToastStatus("🔴 Offline - Algumas funções podem não estar disponíveis", "#f44336");
});

function showToastStatus(message, color) {
  const toast = document.createElement("div");
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: ${color};
    color: white;
    padding: 10px 20px;
    border-radius: 50px;
    font-size: 0.85rem;
    z-index: 10001;
    animation: fadeOut 3s forwards;
  `;
  
  if (!document.querySelector('#fade-animation')) {
    const style = document.createElement('style');
    style.id = 'fade-animation';
    style.textContent = `
      @keyframes fadeOut {
        0% { opacity: 1; }
        70% { opacity: 1; }
        100% { opacity: 0; visibility: hidden; }
      }
    `;
    document.head.appendChild(style);
  }
  
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// Sincronizar dados pendentes quando voltar online
async function syncPendingData() {
  // Sincronizar carrinho se necessário
  const cart = JSON.parse(localStorage.getItem('akindo_cart') || '[]');
  if (cart.length > 0 && navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'CART_UPDATED',
      cart: cart
    });
    console.log("🔄 Carrinho sincronizado com Service Worker");
  }
}

// Verificar se já está instalado como PWA
if (window.matchMedia('(display-mode: standalone)').matches) {
  console.log("📱 App rodando como PWA instalado");
  document.body.classList.add('pwa-mode');
}

// Cache de imagens para uso offline
async function cacheImagesForOffline() {
  const images = document.querySelectorAll('img');
  const imageUrls = Array.from(images).map(img => img.src).filter(src => src.startsWith(location.origin));
  
  if (imageUrls.length > 0 && navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'CACHE_IMAGES',
      images: imageUrls
    });
  }
}

// Aguardar o carregamento da página para cachear imagens
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', cacheImagesForOffline);
} else {
  cacheImagesForOffline();
}