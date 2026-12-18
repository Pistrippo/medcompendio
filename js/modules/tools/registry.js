/**
 * REGISTRO CENTRALE DEI MODULI / STRUMENTI
 */
import { ecgSimulatorTool } from './ecg_simulator.js';
import { clinicalScoresTool } from './clinical_scores.js';
import { ecografiaTool } from './ecografia.js';

export const TOOLS_REGISTRY = [
  ecografiaTool,
  clinicalScoresTool,
  ecgSimulatorTool
];

/**
 * Renderizza l'hub degli strumenti e collega l'apertura del modulo selezionato.
 */
export function renderToolsHub(container, ctx) {
  const cards = TOOLS_REGISTRY.map(
    (tool) => `
      <article class="card tool-card" data-tool-id="${tool.id}">
        <span class="tool-category">${tool.category}</span>
        <h3>${tool.title}</h3>
        <p class="section-meta" style="margin-top:6px;">${tool.description}</p>
      </article>`
  ).join('');

  container.innerHTML = `
    <div class="notice-banner">
      <span>Sezione predisposta a plugin: aggiungi nuovi file in <code>js/modules/tools/</code> e registrali in <code>registry.js</code>.</span>
    </div>
    <div class="tools-grid">${cards}</div>
    <div id="active-tool-slot"></div>
  `;

  container.querySelectorAll('[data-tool-id]').forEach((card) => {
    card.addEventListener('click', () => {
      const tool = TOOLS_REGISTRY.find((t) => t.id === card.dataset.toolId);
      if (!tool) return;
      const slot = container.querySelector('#active-tool-slot');
      tool.render(slot, ctx);
      slot.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}
