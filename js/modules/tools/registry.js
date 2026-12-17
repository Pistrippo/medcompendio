/**
 * REGISTRO CENTRALE DEI MODULI / STRUMENTI
 * Per attivare un nuovo calcolatore clinico o una nuova funzione:
 * 1. Importa il modulo qui sotto
 * 2. Aggiungilo all'array TOOLS_REGISTRY
 */
import { templateTool } from './template_tool.js';

export const TOOLS_REGISTRY = [
  templateTool
  import { templateTool } from './template_tool.js';
import { ecgSimulatorTool } from './ecg_simulator.js';

export const TOOLS_REGISTRY = [
  ecgSimulatorTool,
  templateTool
];
];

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
      <span>Sezione predisposta a plugin: aggiungi nuovi file in <code>www/js/modules/tools/</code> e registrali in <code>registry.js</code>.</span>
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
