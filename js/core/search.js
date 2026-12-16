/**
 * Motore di ricerca full-text e filtro locale sui documenti salvati offline.
 */
function blockMatches(block, q, riskFilter) {
  const texts = [];
  if (block.type === 'paragraph' || block.type === 'list_item') {
    texts.push(block.text || '');
  } else if (block.type === 'table') {
    for (const row of block.rows || []) {
      texts.push(row.join(' '));
    }
  }
  const combined = texts.join(' ').toLowerCase();
  const matchesQuery = !q || combined.includes(q);
  const matchesRisk = !riskFilter || texts.some((t) => t.includes(riskFilter));
  return matchesQuery && matchesRisk;
}

function filterBlocks(blocks = [], q, riskFilter) {
  return blocks
    .map((block) => {
      if (block.type === 'table' && (q || riskFilter)) {
        const rows = block.rows || [];
        if (rows.length <= 1) return blockMatches(block, q, riskFilter) ? block : null;
        const [header, ...bodyRows] = rows;
        const matchedRows = bodyRows.filter((row) => {
          const joined = row.join(' ');
          const okQ = !q || joined.toLowerCase().includes(q);
          const okR = !riskFilter || joined.includes(riskFilter);
          return okQ && okR;
        });
        if (matchedRows.length === 0) return null;
        return { ...block, rows: [header, ...matchedRows] };
      }
      return blockMatches(block, q, riskFilter) ? block : null;
    })
    .filter(Boolean);
}

export function filterDocumentSections(doc, { query = '', areaId = 'all', riskFilter = '' } = {}) {
  if (!doc || !Array.isArray(doc.sections)) return [];
  const q = query.trim().toLowerCase();

  return doc.sections
    .filter((area) => areaId === 'all' || area.id === areaId)
    .map((area) => {
      const areaTitleMatch = !q || area.title.toLowerCase().includes(q);
      const filteredAreaBlocks = filterBlocks(area.blocks, areaTitleMatch ? '' : q, riskFilter);

      const filteredChildren = (area.children || [])
        .map((topic) => {
          const topicTitleMatch = !q || topic.title.toLowerCase().includes(q);
          const effectiveQ = topicTitleMatch ? '' : q;
          const filteredTopicBlocks = filterBlocks(topic.blocks, effectiveQ, riskFilter);

          const filteredSubs = (topic.children || [])
            .map((sub) => {
              const subTitleMatch = !q || sub.title.toLowerCase().includes(q);
              const subBlocks = filterBlocks(sub.blocks, subTitleMatch ? '' : effectiveQ, riskFilter);
              if (subBlocks.length === 0 && (!subTitleMatch || riskFilter)) return null;
              return { ...sub, blocks: subBlocks };
            })
            .filter(Boolean);

          if (
            filteredTopicBlocks.length === 0 &&
            filteredSubs.length === 0 &&
            (!topicTitleMatch || riskFilter)
          ) {
            return null;
          }
          return { ...topic, blocks: filteredTopicBlocks, children: filteredSubs };
        })
        .filter(Boolean);

      if (
        filteredAreaBlocks.length === 0 &&
        filteredChildren.length === 0 &&
        (!areaTitleMatch || riskFilter)
      ) {
        return null;
      }

      return {
        ...area,
        blocks: filteredAreaBlocks,
        children: filteredChildren
      };
    })
    .filter(Boolean);
}

export function collectHeadings(doc) {
  const headings = [];
  if (!doc || !Array.isArray(doc.sections)) return headings;
  for (const area of doc.sections) {
    headings.push({ title: area.title, level: 1 });
    for (const topic of area.children || []) {
      headings.push({ title: topic.title, level: topic.level || 2 });
      for (const sub of topic.children || []) {
        headings.push({ title: sub.title, level: sub.level || 3 });
      }
    }
  }
  return headings;
}
