/**
 * Modulo di lettura ordinata e ricerca per Compendio e Farmaci.
 * Menù a tendina a 3 livelli:
 * 1) Macroaree (Titolo 1) — ordinate A–Z nel Compendio
 * 2) Argomenti / Patologie / Classi (Titolo 2) — ordinate A–Z nel Compendio
 * 3) Capitoli interni (Titolo 3), con eventuali sottocapitoli (Titolo 4) nell'ordine originale
 */
import { filterDocumentSections } from '../core/search.js';

const viewState = {
  compendio: { query: '', areaId: 'all', riskFilter: '', openAreas: {}, openTopics: {}, openSubs: {} },
  farmaci: { query: '', areaId: 'all', riskFilter: '', openAreas: {}, openTopics: {}, openSubs: {} }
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

/**
 * Raggruppa gli elementi di livello 4 (es. 1.1, 1.2) dentro il precedente capitolo di livello 3 (es. 1.).
 */
function groupSubsections(subs = []) {
  const groups = [];
  let current = null;

  for (const sub of subs) {
    const level = sub.level || 3;
    if (level <= 3) {
      current = { ...sub, level4Children: [] };
      groups.push(current);
    } else if (current) {
      current.level4Children.push(sub);
    } else {
      groups.push({ ...sub, level4Children: [] });
    }
  }

  return groups;
}

/**
 * Esclude la sezione automatica "Introduzione" dal Compendio
 * (sia nei chip filtro in alto sia nell'elenco delle macroaree).
 */
function isHiddenIntroSection(docKey, section) {
  if (docKey !== 'compendio') return false;
  const title = (section && section.title ? section.title : '').trim().toLowerCase();
  return title === 'introduzione';
}

/**
 * Confronto alfabetico italiano (case-insensitive, gestisce accenti e numeri).
 */
function compareItalianAlpha(a, b) {
  const titleA = (a && a.title ? a.title : '').trim();
  const titleB = (b && b.title ? b.title : '').trim();
  return titleA.localeCompare(titleB, 'it', { sensitivity: 'base', numeric: true });
}

/**
 * Riordina alfabeticamente macroaree (Titolo 1) e patologie (Titolo 2) del Compendio,
 * lasciando invariato l'ordine dei capitoli interni (Titolo 3 e 4) e di Farmaci.
 */
function sortCompendioHierarchy(docKey, sections) {
  if (docKey !== 'compendio') return sections;
  return sections
    .map((area) => ({
      ...area,
      children: Array.isArray(area.children)
        ? [...area.children].sort(compareItalianAlpha)
        : []
    }))
    .sort(compareItalianAlpha);
}

export function renderReader(container, docKey, doc, ctx) {
  const st = viewState[docKey];
  const rawAreas = (doc && doc.sections) || [];
  const visibleAreas = rawAreas.filter((section) => !isHiddenIntroSection(docKey, section));
  const areas = sortCompendioHierarchy(docKey, visibleAreas);

  if (st.areaId !== 'all' && !areas.some((a) => a.id === st.areaId)) {
    st.areaId = 'all';
  }

  const effectiveDoc = docKey === 'compendio' ? { ...doc, sections: areas } : doc;
  const filtered = filterDocumentSections(effectiveDoc, st);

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

  const hasActiveFilter = Boolean(st.query || st.riskFilter);

  const sectionsHtml =
    filtered.length === 0
      ? '<div class="empty-state">Nessun risultato trovato per i filtri selezionati.</div>'
      : filtered
          .map((area, idx) => {
            const isOpen =
              st.openAreas[area.id] !== undefined
                ? st.openAreas[area.id]
                : Boolean(hasActiveFilter || idx === 0);

            const childrenHtml = (area.children || [])
              .map((topic) => {
                const isTopicOpen =
                  st.openTopics[topic.id] !== undefined
                    ? st.openTopics[topic.id]
                    : hasActiveFilter;

                const groupedSubs = groupSubsections(topic.children || []);
                const subCount = groupedSubs.length;
                const subMeta =
                  subCount > 0
                    ? `<div class="topic-meta">${subCount} ${subCount === 1 ? 'sezione' : 'sezioni'}</div>`
                    : '';

                const subsHtml = groupedSubs
                  .map((sub) => {
                    const isSubOpen =
                      st.openSubs[sub.id] !== undefined
                        ? st.openSubs[sub.id]
                        : hasActiveFilter;

                    const l4Count = sub.level4Children.length;
                    const l4Meta =
                      l4Count > 0
                        ? `<div class="sub-meta">${l4Count} ${l4Count === 1 ? 'sottosezione' : 'sottosezioni'}</div>`
                        : '';

                    const level4Html = sub.level4Children
                      .map(
                        (l4) => `
                        <div class="sub-level4-block">
                          <h5 class="sub-title level-4">${formatRichText(l4.title, st.query)}</h5>
                          ${renderBlocks(l4.blocks, st.query)}
                        </div>`
                      )
                      .join('');

                    return `
                      <div class="sub-card">
                        <button class="sub-header" data-toggle-sub="${escapeHtml(sub.id)}">
                          <div>
                            <h4 class="sub-card-title">${formatRichText(sub.title, st.query)}</h4>
                            ${l4Meta}
                          </div>
                          <span class="toggle-arrow">${isSubOpen ? '▲' : '▼'}</span>
                        </button>
                        <div class="sub-body ${isSubOpen ? '' : 'hidden'}">
                          ${renderBlocks(sub.blocks, st.query)}
                          ${level4Html}
                        </div>
                      </div>`;
                  })
                  .join('');

                return `
                  <article class="topic-card">
                    <button class="topic-header" data-toggle-topic="${escapeHtml(topic.id)}">
                      <div>
                        <h3 class="topic-title">${formatRichText(topic.title, st.query)}</h3>
                        ${subMeta}
                      </div>
                      <span class="toggle-arrow">${isTopicOpen ? '▲' : '▼'}</span>
                    </button>
                    <div class="topic-body ${isTopicOpen ? '' : 'hidden'}">
                      ${renderBlocks(topic.blocks, st.query)}
                      ${subsHtml}
                    </div>
                  </article>`;
              })
              .join('');

            const topicCount = (area.children || []).length;

            return `
              <section class="section-card">
                <button class="section-header" data-toggle-area="${escapeHtml(area.id)}">
                  <div>
                    <h2>${formatRichText(area.title, st.query)}</h2>
                    <div class="section-meta">${topicCount} ${topicCount === 1 ? 'argomento' : 'argomenti'}</div>
                  </div>
                  <span class="toggle-arrow">${isOpen ? '▲' : '▼'}</span>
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
      const arrow = btn.querySelector('.toggle-arrow');
      if (arrow) arrow.textContent = nowHidden ? '▼' : '▲';
    });
  });

  container.querySelectorAll('[data-toggle-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleTopic;
      const body = btn.nextElementSibling;
      const nowHidden = body.classList.toggle('hidden');
      st.openTopics[id] = !nowHidden;
      const arrow = btn.querySelector('.toggle-arrow');
      if (arrow) arrow.textContent = nowHidden ? '▼' : '▲';
    });
  });

  container.querySelectorAll('[data-toggle-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleSub;
      const body = btn.nextElementSibling;
      const nowHidden = body.classList.toggle('hidden');
      st.openSubs[id] = !nowHidden;
      const arrow = btn.querySelector('.toggle-arrow');
      if (arrow) arrow.textContent = nowHidden ? '▼' : '▲';
    });
  });

  const inlineSettingsBtn = container.querySelector('#open-settings-inline');
  if (inlineSettingsBtn) {
    inlineSettingsBtn.addEventListener('click', () => ctx.openSettings());
  }
}
