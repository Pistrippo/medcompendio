/**
 * Modulo di lettura ordinata e ricerca per Compendio e Farmaci.
 */
import { filterDocumentSections } from '../core/search.js';

const viewState = {
  compendio: { query: '', areaId: 'all', riskFilter: '', openAreas: {} },
  farmaci: { query: '', areaId: 'all', riskFilter: '', openAreas: {} }
};

function escapeHtml(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatRichText(text, query) {
  let html = escapeHtml(text);
  html = html
    .replace(/🔴/g, '<span class="badge-inline badge-red">🔴</span>')
    .replace(/🟠/g, '<span class="badge-inline badge-orange">🟠</span>');

  if (query && query.trim().length > 1) {
    const safe = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${safe})`, 'gi');
    html = html.replace(regex, '<mark>$1</mark>');
  }
  return html;
}

function renderBlocks(blocks = [], query = '') {
  if (!blocks.length) return '';
  let html = '';
  let inList = false;

  for (const block of blocks) {
    if (block.type === 'list_item') {
      if (!inList) {
        html += '<ul class="doc-list">';
        inList = true;
      }
      html += `<li>${formatRichText(block.text, query)}</li>`;
    } else {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      if (block.type === 'paragraph') {
        html += `<p class="doc-paragraph">${formatRichText(block.text, query)}</p>`;
      } else if (block.type === 'table' && block.rows && block.rows.length > 0) {
        const [head, ...body] = block.rows;
        html += '<div class="table-wrap"><table class="doc-table"><thead><tr>';
        head.forEach((cell) => {
          html += `<th>${formatRichText(cell, query)}</th>`;
        });
        html += '</tr></thead><tbody>';
        body.forEach((row) => {
          html += '<tr>';
          row.forEach((cell) => {
            html += `<td>${formatRichText(cell, query)}</td>`;
          });
          html += '</tr>';
        });
        html += '</tbody></table></div>';
      }
    }
  }
  if (inList) html += '</ul>';
  return html;
}

export function renderReader(container, docKey, doc, ctx) {
  const st = viewState[docKey];
  const areas = doc.sections || [];
  const filtered = filterDocumentSections(doc, st);

  const areaChips = [
    `<button class="chip ${st.areaId === 'all' ? 'active' : ''}" data-area="all">Tutte le aree</button>`,
    ...areas.map(
      (a) =>
        `<button class="chip ${st.areaId === a.id ? 'active' : ''}" data-area="${escapeHtml(a.id)}">${escapeHtml(a.title)}</button>`
    )
  ].join('');

  const riskChips =
    docKey === 'farmaci'
      ? `
      <div class="chips-row">
        <button class="chip ${st.riskFilter === '' ? 'active' : ''}" data-risk="">Tutti i livelli</button>
        <button class="chip ${st.riskFilter === '🔴' ? 'active' : ''}" data-risk="🔴">🔴 Controindicazioni</button>
        <button class="chip ${st.riskFilter === '🟠' ? 'active' : ''}" data-risk="🟠">🟠 Cautele / Non racc.</button>
        <button class="chip ${st.riskFilter === '⚪' ? 'active' : ''}" data-risk="⚪">⚪ Non in par. 4.3</button>
      </div>`
      : '';

  const demoNotice = doc.isDemo
    ? `<div class="notice-banner">
         <span>Stai visualizzando l'estratto di anteprima. Collega Apps Script in Impostazioni per scaricare l'intero file da Drive.</span>
         <button class="btn btn-secondary btn-small" id="open-settings-inline">Configura</button>
       </div>`
    : '';

  const sectionsHtml =
    filtered.length === 0
      ? '<div class="empty-state">Nessun risultato trovato per i filtri selezionati.</div>'
      : filtered
          .map((area, idx) => {
            const isOpen =
              st.openAreas[area.id] !== undefined
                ? st.openAreas[area.id]
                : Boolean(st.query || st.riskFilter || idx === 0);

            const childrenHtml = (area.children || [])
              .map((topic) => {
                const subsHtml = (topic.children || [])
                  .map(
                    (sub) => `
                    <div>
                      <h4 class="sub-title level-${sub.level || 3}">${formatRichText(sub.title, st.query)}</h4>
                      ${renderBlocks(sub.blocks, st.query)}
                    </div>`
                  )
                  .join('');

                return `
                  <article class="topic-box">
                    <h3 class="topic-title">${formatRichText(topic.title, st.query)}</h3>
                    ${renderBlocks(topic.blocks, st.query)}
                    ${subsHtml}
                  </article>`;
              })
              .join('');

            return `
              <section class="section-card">
                <button class="section-header" data-toggle-area="${escapeHtml(area.id)}">
                  <div>
                    <h2>${formatRichText(area.title, st.query)}</h2>
                    <div class="section-meta">${(area.children || []).length} argomenti</div>
                  </div>
                  <span>${isOpen ? '▲' : '▼'}</span>
                </button>
                <div class="section-body ${isOpen ? '' : 'hidden'}">
                  ${renderBlocks(area.blocks, st.query)}
                  ${childrenHtml}
                </div>
              </section>`;
          })
          .join('');

  container.innerHTML = `
    ${demoNotice}
    <div class="search-box">
      <input
        id="reader-search"
        class="search-input"
        type="search"
        placeholder="Cerca in ${docKey === 'compendio' ? 'Compendio (patologie, criteri, tabelle...)' : 'Farmaci (principi attivi, classi, controindicazioni...)'}"
        value="${escapeHtml(st.query)}"
      />
      ${st.query ? '<button class="clear-search" id="clear-search" aria-label="Cancella ricerca">✕</button>' : ''}
    </div>
    <div class="chips-row">${areaChips}</div>
    ${riskChips}
    ${sectionsHtml}
  `;

  const searchInput = container.querySelector('#reader-search');
  searchInput.addEventListener('input', (e) => {
    st.query = e.target.value;
    renderReader(container, docKey, doc, ctx);
    const updated = container.querySelector('#reader-search');
    updated.focus();
    updated.setSelectionRange(updated.value.length, updated.value.length);
  });

  const clearBtn = container.querySelector('#clear-search');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      st.query = '';
      renderReader(container, docKey, doc, ctx);
    });
  }

  container.querySelectorAll('[data-area]').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.areaId = btn.dataset.area;
      renderReader(container, docKey, doc, ctx);
    });
  });

  container.querySelectorAll('[data-risk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      st.riskFilter = btn.dataset.risk;
      renderReader(container, docKey, doc, ctx);
    });
  });

  container.querySelectorAll('[data-toggle-area]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleArea;
      const body = btn.nextElementSibling;
      const nowHidden = body.classList.toggle('hidden');
      st.openAreas[id] = !nowHidden;
      btn.querySelector('span').textContent = nowHidden ? '▼' : '▲';
    });
  });

  const inlineSettingsBtn = container.querySelector('#open-settings-inline');
  if (inlineSettingsBtn) {
    inlineSettingsBtn.addEventListener('click', () => ctx.openSettings());
  }
}
