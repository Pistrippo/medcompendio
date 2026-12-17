/**
 * Modulo launcher per ECG Lab Ultra 3.0 (12 derivazioni, Calcolatore QTc, offline).
 */
export const ecgSimulatorTool = {
  id: 'ecg-lab-ultra',
  category: 'Cardiologia',
  title: 'Simulatore ECG (12 Deriv. & QTc)',
  description: '32 tracciati clinici sincronizzati col cuore anatomico, vista 12 derivazioni, calibro e calcolatore QTc offline.',
  render(slot) {
    slot.innerHTML = `
      <article class="card" style="margin-top: 12px;">
        <h3 style="margin: 0 0 6px;">ECG Lab Ultra 3.0</h3>
        <p class="section-meta" style="margin: 0 0 12px;">
          Funziona anche senza connessione. Su smartphone è consigliata l'apertura a schermo intero per la vista a 12 derivazioni.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <a href="./tools/ecg-lab.html?from=app" class="btn btn-primary" style="text-decoration: none; text-align: center;">
            Apri a schermo intero
          </a>
          <button type="button" class="btn btn-secondary" id="ecg-toggle-embed">
            Apri anteprima qui sotto
          </button>
        </div>
        <div id="ecg-embed-box" style="display: none; margin-top: 12px; border-radius: 12px; overflow: hidden; border: 1px solid var(--border);">
          <iframe
            id="ecg-embed-frame"
            title="ECG Lab Ultra 3.0"
            style="width: 100%; height: 74vh; border: 0; display: block; background: #020617;"
          ></iframe>
        </div>
      </article>
    `;

    const toggleBtn = slot.querySelector('#ecg-toggle-embed');
    const embedBox = slot.querySelector('#ecg-embed-box');
    const frame = slot.querySelector('#ecg-embed-frame');

    toggleBtn.addEventListener('click', () => {
      const opening = embedBox.style.display === 'none';
      embedBox.style.display = opening ? 'block' : 'none';
      if (opening && !frame.src) {
        frame.src = './tools/ecg-lab.html';
      }
      toggleBtn.textContent = opening ? 'Nascondi anteprima' : 'Apri anteprima qui sotto';
    });
  }
};
