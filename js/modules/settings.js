/**
 * Schermata impostazioni: connessione Apps Script, stato cache offline, backup JSON locale.
 */
import { getSettings, saveSettings } from '../core/sync.js';
import { getKV, setKV } from '../core/storage.js';

function escapeHtml(str = '') {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function renderSettings(container, state, ctx) {
  const settings = await getSettings();
  const lastSync = await getKV('last_sync');

  container.innerHTML = `
    <section class="card form-stack">
      <h2>Connessione Google Apps Script</h2>
      <p class="section-meta">
        Incolla l'URL della tua Web App Apps Script (termina con <code>/exec</code>) e la chiave segreta impostata in <code>Config.gs</code>.
      </p>

      <div class="field">
        <label for="set-url">URL Web App Google Apps Script</label>
        <input id="set-url" type="url" placeholder="https://script.google.com/macros/s/.../exec" value="${escapeHtml(settings.gasUrl || '')}" />
      </div>

      <div class="field">
        <label for="set-token">API Token personale</label>
        <input id="set-token" type="password" placeholder="La chiave definita in Config.gs" value="${escapeHtml(settings.apiToken || '')}" />
      </div>

      <div class="row-actions">
        <button id="btn-save-settings" class="btn btn-primary">Salva e Sincronizza</button>
        <button id="btn-back" class="btn btn-secondary">Torna all'app</button>
      </div>
    </section>

    <section class="card form-stack">
      <h3>Stato archivio offline</h3>
      <p class="section-meta">
        Ultima sincronizzazione riuscita: <strong>${lastSync ? new Date(lastSync).toLocaleString('it-IT') : 'Mai eseguita (dati di anteprima)'}</strong>
      </p>
      <div class="row-actions">
        <button id="btn-export-json" class="btn btn-secondary">Esporta backup JSON</button>
        <label class="btn btn-secondary" style="cursor:pointer;">
          Importa backup JSON
          <input id="input-import-json" type="file" accept="application/json" class="hidden" />
        </label>
      </div>
    </section>
  `;

  container.querySelector('#btn-save-settings').addEventListener('click', async () => {
    const gasUrl = container.querySelector('#set-url').value.trim();
    const apiToken = container.querySelector('#set-token').value.trim();
    await saveSettings({ gasUrl, apiToken });
    ctx.toast('Impostazioni salvate. Avvio sincronizzazione...');
    await ctx.triggerSync();
  });

  container.querySelector('#btn-back').addEventListener('click', () => {
    ctx.switchTab(state.previousTab || 'compendio');
  });

  container.querySelector('#btn-export-json').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.docs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medcompendio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  container.querySelector('#input-import-json').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed.compendio) await setKV('doc_compendio', parsed.compendio);
      if (parsed.farmaci) await setKV('doc_farmaci', parsed.farmaci);
      await ctx.reloadLocalDocs();
      ctx.toast('Backup importato nella memoria offline.');
    } catch {
      ctx.toast('File JSON non valido.');
    }
  });
}
