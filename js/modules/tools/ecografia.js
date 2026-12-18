/**
 * Modulo launcher per SonoSim Pro — Simulatore di Ecografia (36 quadri, 100% offline).
 */
export const ecografiaTool = {
  id: 'ecografia',
  category: 'Imaging & Diagnostica',
  title: 'Ecografia (SonoSim Pro)',
  description: '36 quadri interattivi (Collo, Torace, Cuore, Addome) con Color Doppler, M-Mode, Calibro e Quiz cieco offline.',
  render(slot) {
    slot.innerHTML = `
      <article class="card" style="margin-top: 12px;">
        <h3 style="margin: 0 0 6px;">SonoSim Pro — Workstation Ecografica</h3>
        <p class="section-meta" style="margin: 0 0 12px;">
          <strong>Collo (7)</strong> • <strong>Torace / LUS (7)</strong> • <strong>Cuore / FOCUS (6)</strong> • <strong>Addome &amp; E-FAST (16)</strong>.<br />
          Include sonda lineare, settoriale e convex, pad Pan/Tilt, compressione, Color Doppler, M-Mode, calibro e Quiz cieco offline.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <a href="./tools/ecografia.html?from=app" class="btn btn-primary" style="text-decoration: none; text-align: center;">
            Apri a schermo intero
          </a>
          <button type="button" class="btn btn-secondary" id="eco-toggle-embed">
            Apri anteprima qui sotto
          </button>
        </div>
        <div id="eco-embed-box" style="display: none; margin-top: 12px; border-radius: 12px; overflow: hidden; border: 1px solid var(--border);">
          <iframe
            id="eco-embed-frame"
            title="SonoSim Pro — Ecografia"
            style="width: 100%; height: 74vh; border: 0; display: block; background: #05080d;"
          ></iframe>
        </div>
      </article>
    `;

    const toggleBtn = slot.querySelector('#eco-toggle-embed');
    const embedBox = slot.querySelector('#eco-embed-box');
    const frame = slot.querySelector('#eco-embed-frame');

    toggleBtn.addEventListener('click', () => {
      const opening = embedBox.style.display === 'none';
      embedBox.style.display = opening ? 'block' : 'none';
      if (opening && !frame.src) {
        frame.src = './tools/ecografia.html';
      }
      toggleBtn.textContent = opening ? 'Nascondi anteprima' : 'Apri anteprima qui sotto';
    });
  }
};

