import { DEMO_DATA } from './core/demo-data.js';
import { getKV, getOutboxItems } from './core/storage.js';
import { syncFromDrive } from './core/sync.js';
import { renderReader } from './modules/reader.js';
import { renderEditor } from './modules/editor.js';
import { renderSettings } from './modules/settings.js';
import { renderToolsHub } from './modules/tools/registry.js';

const state = {
  tab: 'compendio',
  previousTab: 'compendio',
  editorDoc: 'compendio',
  docs: {
    compendio: DEMO_DATA.compendio,
    farmaci: DEMO_DATA.farmaci
  }
};

const mainView = document.getElementById('main-view');
const topbarTitle = document.getElementById('topbar-title');
const topbarSubtitle = document.getElementById('topbar-subtitle');
const networkBadge = document.getElementById('network-badge');
const syncBtn = document.getElementById('btn-sync');
const settingsBtn = document.getElementById('btn-settings');
const toastEl = document.getElementById('toast');
const outboxBadge = document.getElementById('outbox-badge');

let toastTimer = null;

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3200);
}

function updateNetworkStatus() {
  const online = navigator.onLine;
  networkBadge.textContent = online ? 'Online' : 'Offline';
  networkBadge.className = `status-pill ${online ? 'online' : 'offline'}`;
}

async function refreshOutboxBadge() {
  const items = await getOutboxItems();
  if (items.length > 0) {
    outboxBadge.textContent = String(items.length);
    outboxBadge.classList.remove('hidden');
  } else {
    outboxBadge.classList.add('hidden');
  }
}

async function reloadLocalDocs() {
  const savedComp = await getKV('doc_compendio');
  const savedFarm = await getKV('doc_farmaci');
  state.docs.compendio = savedComp || DEMO_DATA.compendio;
  state.docs.farmaci = savedFarm || DEMO_DATA.farmaci;
  await updateSubtitle();
  renderCurrentView();
}

async function updateSubtitle() {
  const lastSync = await getKV('last_sync');
  if (lastSync) {
    topbarSubtitle.textContent = `Sync: ${new Date(lastSync).toLocaleString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })}`;
  } else {
    topbarSubtitle.textContent = 'Anteprima locale (offline ready)';
  }
}

async function triggerSync() {
  if (!navigator.onLine) {
    toast('Dispositivo offline: consultazione attiva dalla memoria locale.');
    return;
  }
  syncBtn.classList.add('spinning');
  try {
    await syncFromDrive();
    await reloadLocalDocs();
    toast('Sincronizzazione con Google Drive completata.');
  } catch (err) {
    toast(err.message || 'Errore durante la sincronizzazione.');
  } finally {
    syncBtn.classList.remove('spinning');
  }
}

const ctx = {
  toast,
  triggerSync,
  reloadLocalDocs,
  refreshOutboxBadge,
  switchTab,
  openSettings() {
    state.previousTab = state.tab !== 'settings' ? state.tab : 'compendio';
    switchTab('settings');
  }
};

function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  const titles = {
    compendio: 'Compendio Clinico',
    farmaci: 'Farmaci',
    editor: 'Aggiungi Testo',
    tools: 'Strumenti & Plugin',
    settings: 'Impostazioni'
  };
  topbarTitle.textContent = titles[tab] || 'Compendio';
  renderCurrentView();
}

function renderCurrentView() {
  if (state.tab === 'compendio') {
    renderReader(mainView, 'compendio', state.docs.compendio, ctx);
  } else if (state.tab === 'farmaci') {
    renderReader(mainView, 'farmaci', state.docs.farmaci, ctx);
  } else if (state.tab === 'editor') {
    renderEditor(mainView, state, ctx);
  } else if (state.tab === 'tools') {
    renderToolsHub(mainView, ctx);
  } else if (state.tab === 'settings') {
    renderSettings(mainView, state, ctx);
  }
}

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

syncBtn.addEventListener('click', triggerSync);
settingsBtn.addEventListener('click', () => ctx.openSettings());
window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);

// Registrazione Service Worker per funzionamento offline (PWA)
if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

(async function init() {
  updateNetworkStatus();
  await reloadLocalDocs();
  await refreshOutboxBadge();
})();
