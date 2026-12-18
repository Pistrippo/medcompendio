/**
 * Modulo launcher per Score Clinici (18 score offline: TEV/EP, FA, Sepsi, Epato-Gastro/Chirurgia, Nefrologia).
 */
export const clinicalScoresTool = {
  id: 'score-clinici',
  category: 'Score & Calcolatori',
  title: 'Score Clinici',
  description: 'PESI, sPESI, Wells EP, Geneva, PERC, YEARS, CHA₂DS₂-VA, HAS-BLED, qSOFA, SOFA, GCS, Child-Pugh, MELD-Na, BISAP, TG18, Alvarado ed eGFR.',
  render(slot) {
    slot.innerHTML = `
      <article class="card" style="margin-top: 12px;">
        <h3 style="margin: 0 0 6px;">Score Clinici</h3>
        <p class="section-meta" style="margin: 0 0 12px;">
          <strong>EP / TEV:</strong> PESI, sPESI, Wells EP, Revised Geneva, PERC, YEARS.<br />
          <strong>FA:</strong> CHA₂DS₂-VA, HAS-BLED.<br />
          <strong>Sepsi &amp; Emergenza:</strong> qSOFA, SOFA, GCS.<br />
          <strong>Epato-Gastro &amp; Chirurgia:</strong> Child-Pugh, MELD-Na, BISAP, TG18 Colangite, TG18 Colecistite, Alvarado.<br />
          <strong>Nefrologia:</strong> eGFR (CKD-EPI 2021) + CrCl Cockcroft-Gault.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <a href="./tools/score-clinici.html?from=app" class="btn btn-primary" style="text-decoration: none; text-align: center;">
            Apri a schermo intero
          </a>
          <button type="button" class="btn btn-secondary" id="scores-toggle-embed">
            Apri anteprima qui sotto
          </button>
        </div>
        <div id="scores-embed-box" style="display: none; margin-top: 12px; border-radius: 12px; overflow: hidden; border: 1px solid var(--border);">
          <iframe
            id="scores-embed-frame"
            title="Score Clinici"
            style="width: 100%; height: 74vh; border: 0; display: block;"
          ></iframe>
        </div>
      </article>
    `;

    const toggleBtn = slot.querySelector('#scores-toggle-embed');
    const embedBox = slot.querySelector('#scores-embed-box');
    const frame = slot.querySelector('#scores-embed-frame');

    toggleBtn.addEventListener('click', () => {
      const opening = embedBox.style.display === 'none';
      embedBox.style.display = opening ? 'block' : 'none';
      if (opening && !frame.src) {
        frame.src = './tools/score-clinici.html';
      }
      toggleBtn.textContent = opening ? 'Nascondi anteprima' : 'Apri anteprima qui sotto';
    });
  }
};
