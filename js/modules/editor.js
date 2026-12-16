/**
 * Modulo rapido per aggiungere nuovo testo o nuove sottosezioni ai Google Docs.
 * Se il dispositivo e offline (o Apps Script non e ancora configurato), salva in coda locale (outbox).
 */
import { collectHeadings } from '../core/search.js';
import { addOutboxItem, getOutboxItems, removeOutboxItem } from '../core/storage.js';
import { pushEntryToDrive, flushOutbox } from '../core/sync.js';

function escapeHtml(str = '') {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function renderEditor(container, state, ctx) {
  const outbox = await getOutboxItems();
  const selectedDoc = state.editorDoc || 'compendio';
  const docObj = state.docs[selectedDoc];
  const headings = collectHeadings(docObj);

  const headingOptions = [
    '<option value="">In coda al documento</option>',
    ...headings.map(
      (h) =>
        `<option value="${escapeHtml(h.title)}">${'— '.repeat(Math.max(0, h.level - 1))}${escapeHtml(h.title)}</option>`
    )
  ].join('');

  const outboxHtml =
    outbox.length === 0
      ? '<p class="section-meta">Nessuna bozza in attesa di invio.</p>'
      : `
        <div class="form-stack">
          ${outbox
            .map(
              (item) => `
              <div class="notice-banner">
                <div>
                  <strong>[${escapeHtml(item.doc)}] ${escapeHtml(item.title || 'Nuovo testo')}</strong>
                  <div class="section-meta">Destinazione: ${escapeHtml(item.targetHeading || 'In coda')}</div>
                </div>
                <button class="btn btn-secondary btn-small" data-del-outbox="${escapeHtml(item.id)}">Rimuovi</button>
              </div>`
            )
            .join('')}
          <button id="btn-flush-outbox" class="btn btn-primary">Invia tutte le bozze a Google Drive (${outbox.length})</button>
        </div>`;

  container.innerHTML = `
    <section class="card form-stack">
      <h2>Inserisci nuovo testo su Drive</h2>
      <p class="section-meta">
        Puoi continuare a scrivere comodamente anche offline: le note salvate in coda verranno inviate ai Google Docs appena premi "Invia".
      </p>

      <div class="field">
        <label for="ed-doc">Documento di destinazione</label>
        <select id="ed-doc">
          <option value="compendio" ${selectedDoc === 'compendio' ? 'selected' : ''}>Compendio di Medicina Clinica</option>
          <option value="farmaci" ${selectedDoc === 'farmaci' ? 'selected' : ''}>Farmaci</option>
        </select>
      </div>

      <div class="field">
        <label for="ed-target">Inserisci dentro la sezione (opzionale)</label>
        <select id="ed-target">${headingOptions}</select>
      </div>

      <div class="field">
        <label for="ed-level">Livello del nuovo titolo (se presente)</label>
        <select id="ed-level">
          <option value="1">Titolo 1 — Nuova Area / Macrocategoria</option>
          <option value="2" selected>Titolo 2 — Patologia o Classe farmacologica</option>
          <option value="3">Titolo 3 — Sottosezione</option>
          <option value="4">Titolo 4 — Dettaglio</option>
        </select>
      </div>

      <div class="field">
        <label for="ed-title">Titolo della nuova voce (opzionale)</label>
        <input id="ed-title" type="text" placeholder="Es. Scompenso Cardiaco Cronico oppure 1.2 Antipertensivi" />
      </div>

      <div class="field">
        <label for="ed-text">Testo (le righe che iniziano con "- " diventano elenchi puntati)</label>
        <textarea id="ed-text" placeholder="Scrivi qui paragrafi o elenchi puntati...&#10;- Punto 1&#10;- Punto 2"></textarea>
      </div>

      <div class="row-actions">
        <button id="btn-send-now" class="btn btn-primary">Salva su Google Drive</button>
        <button id="btn-save-draft" class="btn btn-secondary">Salva in coda offline</button>
      </div>
    </section>

    <section class="card form-stack">
      <h3>Coda bozze offline (${outbox.length})</h3>
      ${outboxHtml}
    </section>
  `;

  container.querySelector('#ed-doc').addEventListener('change', (e) => {
    state.editorDoc = e.target.value;
    renderEditor(container, state, ctx);
  });

  function collectFormEntry() {
    const doc = container.querySelector('#ed-doc').value;
    const targetHeading = container.querySelector('#ed-target').value;
    const headingLevel = Number(container.querySelector('#ed-level').value);
    const title = container.querySelector('#ed-title').value.trim();
    const text = container.querySelector('#ed-text').value.trim();

    if (!title && !text) {
      ctx.toast('Inserisci almeno un titolo o del testo.');
      return null;
    }

    return {
      id: 'draft-' + Date.now(),
      doc,
      targetHeading,
      headingLevel,
      title,
      text,
      createdAt: new Date().toISOString()
    };
  }

  container.querySelector('#btn-save-draft').addEventListener('click', async () => {
    const entry = collectFormEntry();
    if (!entry) return;
    await addOutboxItem(entry);
    ctx.toast('Salvato in coda offline.');
    await ctx.refreshOutboxBadge();
    renderEditor(container, state, ctx);
  });

  container.querySelector('#btn-send-now').addEventListener('click', async () => {
    const entry = collectFormEntry();
    if (!entry) return;

    if (!navigator.onLine) {
      await addOutboxItem(entry);
      ctx.toast('Sei offline: testo salvato in coda locale.');
      await ctx.refreshOutboxBadge();
      renderEditor(container, state, ctx);
      return;
    }

    try {
      await pushEntryToDrive(entry);
      ctx.toast('Testo aggiunto su Google Drive! Avvio sincronizzazione...');
      await ctx.triggerSync();
      renderEditor(container, state, ctx);
    } catch (err) {
      await addOutboxItem(entry);
      ctx.toast(`Invio non riuscito (${err.message}). Salvato in coda offline.`);
      await ctx.refreshOutboxBadge();
      renderEditor(container, state, ctx);
    }
  });

  container.querySelectorAll('[data-del-outbox]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await removeOutboxItem(btn.dataset.delOutbox);
      await ctx.refreshOutboxBadge();
      renderEditor(container, state, ctx);
    });
  });

  const flushBtn = container.querySelector('#btn-flush-outbox');
  if (flushBtn) {
    flushBtn.addEventListener('click', async () => {
      try {
        const count = await flushOutbox();
        ctx.toast(`Inviate ${count} bozze su Google Drive.`);
        await ctx.refreshOutboxBadge();
        await ctx.triggerSync();
        renderEditor(container, state, ctx);
      } catch (err) {
        ctx.toast(`Errore invio coda: ${err.message}`);
      }
    });
  }
}
