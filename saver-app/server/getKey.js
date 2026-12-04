const fs = require('fs');
const path = require('path');

let cached = null;

function loadLocalEnv() {
  if (process.env.KEYGEN_URL && process.env.KEYGEN_TOKEN) return;
  const candidates = [path.join(process.cwd(), '.env'), path.join(process.cwd(), '..', '.env'), path.join(process.cwd(), '..', '..', '.env')];
  const file = candidates.find((candidate) => fs.existsSync(candidate));
  if (!file) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([^#=]+)=(.*)\s*$/);
    if (match && !process.env[match[1].trim()]) process.env[match[1].trim()] = match[2].trim();
  }
}

function isValidCache() { return cached && Date.now() < new Date(cached.expiresAt).getTime(); }

async function getKey(force = false) {
  loadLocalEnv();
  if (!force && isValidCache()) return cached.apiKey;
  const url = process.env.KEYGEN_URL;
  const token = process.env.KEYGEN_TOKEN;
  if (!url || !token) throw { message: 'MindDo key settings are missing.', fix: 'Add KEYGEN_URL and KEYGEN_TOKEN to the server environment, then redeploy.' };
  let response;
  try {
    response = await fetch(`${url.replace(/\/$/, '')}/api/lookup-key`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
  } catch { throw { message: 'MindDo key service could not be reached.', fix: 'Check KEYGEN_URL and the server network connection.' }; }
  let data;
  try { data = await response.json(); } catch { throw { message: 'MindDo returned an unreadable response.', fix: 'Check the MindDo key service response.' }; }
  if (!response.ok || data.error) throw data.error || { message: 'MindDo key lookup failed.', fix: 'Check the MindDo key settings.' };
  if (!data.apiKey || !data.expiresAt) throw { message: 'MindDo returned an incomplete key response.', fix: 'The response must include apiKey and expiresAt.' };
  cached = { apiKey: data.apiKey, expiresAt: data.expiresAt };
  return cached.apiKey;
}

function clearKey() { cached = null; }

module.exports = { getKey, clearKey };
