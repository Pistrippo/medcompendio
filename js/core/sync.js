/**
 * Comunicazione con il backend Google Apps Script (lettura GET e scrittura POST).
 */
import { setKV, getKV, getOutboxItems, removeOutboxItem } from './storage.js';

export async function getSettings() {
  return (await getKV('settings')) || { gasUrl: '', apiToken: '' };
}

export async function saveSettings(settings) {
  await setKV('settings', settings);
}

export async function syncFromDrive() {
  const { gasUrl, apiToken } = await getSettings();
  if (!gasUrl || !apiToken) {
    throw new Error('Configura prima URL Apps Script e Token in Impostazioni.');
  }

  const sep = gasUrl.includes('?') ? '&' : '?';
  const endpoint = `${gasUrl}${sep}token=${encodeURIComponent(apiToken)}&doc=all`;

  const res = await fetch(endpoint, { method: 'GET', redirect: 'follow' });
  if (!res.ok) {
    throw new Error(`Errore HTTP ${res.status} durante la sincronizzazione.`);
  }

  const data = await res.json();
  if (data.error) {
    throw new Error(data.error);
  }

  if (data.compendio) await setKV('doc_compendio', data.compendio);
  if (data.farmaci) await setKV('doc_farmaci', data.farmaci);
  await setKV('last_sync', new Date().toISOString());

  return data;
}

export async function pushEntryToDrive(entry) {
  const { gasUrl, apiToken } = await getSettings();
  if (!gasUrl || !apiToken) {
    throw new Error('Backend Apps Script non configurato.');
  }

  // Content-Type text/plain evita il preflight CORS OPTIONS con Google Apps Script
  const res = await fetch(gasUrl, {
    method: 'POST',
    redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      token: apiToken,
      doc: entry.doc,
      targetHeading: entry.targetHeading || '',
      headingLevel: entry.headingLevel || 2,
      title: entry.title || '',
      text: entry.text || ''
    })
  });

  if (!res.ok) {
    throw new Error(`Errore HTTP ${res.status} durante l'invio.`);
  }

  const data = await res.json();
  if (data.error) {
    throw new Error(data.error);
  }
  return data;
}

export async function flushOutbox() {
  const items = await getOutboxItems();
  let sent = 0;
  for (const item of items) {
    await pushEntryToDrive(item);
    await removeOutboxItem(item.id);
    sent++;
  }
  return sent;
}
