/**
 * MODULO TEMPLATE DI ESEMPIO
 * ---------------------------------------------------------
 * Per aggiungere una nuova funzione (es. un calcolatore clinico,
 * uno score, un convertitore o uno strumento di studio):
 * 1. Duplica questo file nella cartella js/modules/tools/
 * 2. Modifica id, title, category, description e render(container, ctx)
 * 3. Importa e aggiungi l'oggetto in js/modules/tools/registry.js
 */
export const templateTool = {
  id: 'template-modulo',
  title: 'Template Modulo / Calcolatore',
  category: 'Architettura Plugin',
  description: 'Esempio pratico della struttura modulare: duplica questo file per aggiungere nuovi calcolatori o strumenti senza toccare il resto dell\'app.',
  render(container, ctx) {
    container.innerHTML = `
      <div class="card form-stack">
        <h3>Template Modulo Personalizzato</h3>
        <p class="section-meta">
          Ogni strumento riceve <code>container</code> (dove disegnare la propria interfaccia) e <code>ctx</code> (per leggere i documenti offline o mostrare notifiche).
        </p>
        <div class="field">
          <label for="tpl-a">Valore numerico A (esempio)</label>
          <input id="tpl-a" type="number" step="any" placeholder="Es. 10" />
        </div>
        <div class="field">
          <label for="tpl-b">Valore numerico B (esempio)</label>
          <input id="tpl-b" type="number" step="any" placeholder="Es. 2" />
        </div>
        <button id="tpl-calc" class="btn btn-primary">Esegui calcolo di prova (A / B)</button>
        <div id="tpl-result" class="notice-banner hidden"></div>
      </div>
    `;

    container.querySelector('#tpl-calc').addEventListener('click', () => {
      const a = parseFloat(container.querySelector('#tpl-a').value);
      const b = parseFloat(container.querySelector('#tpl-b').value);
      const out = container.querySelector('#tpl-result');

      if (Number.isNaN(a) || Number.isNaN(b) || b === 0) {
        ctx.toast('Inserisci due numeri validi (B diverso da zero).');
        return;
      }

      const ratio = (a / b).toFixed(2);
      out.textContent = `Risultato di esempio: ${ratio}`;
      out.classList.remove('hidden');
    });
  }
};
