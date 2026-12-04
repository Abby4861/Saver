const fs = require('fs');
const path = require('path');

const model = 'gpt-5.6-luna';

async function getKey() {
  const url = process.env.KEYGEN_URL;
  const token = process.env.KEYGEN_TOKEN;
  if (!url || !token) throw new Error('Missing KEYGEN_URL or KEYGEN_TOKEN');
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`Key service returned ${response.status}`);
  const data = await response.json();
  const key = data.key || data.apiKey || data.OPENAI_API_KEY || data.value;
  if (!key) throw new Error('Key service did not return a key');
  return key;
}

function getInstructions() {
  const brief = fs.readFileSync(path.join(process.cwd(), 'BRIEF.md'), 'utf8');
  return `${brief}\n\nSafety rule: give simple, calm, non-diagnostic guidance. Never claim to measure a real heartbeat. Do not tell the user they are safe. For serious symptoms, say to call 911 immediately. Use heartbeat, movement, response, location, device status, and medical information only as context, and clearly state uncertainty.`;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const input = req.body || {};
    const key = await getKey();
    const response = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify({ model, instructions: getInstructions(), input: `User question: ${input.question}\nHeartbeat: ${input.heartbeat}\nMovement: ${input.movement}\nResponse: ${input.response}\nLocation: ${input.location}\nDevice status: ${input.deviceStatus}` }) });
    if (!response.ok) throw new Error(`OpenAI returned ${response.status}`);
    const data = await response.json();
    const answer = data.output?.flatMap((item) => item.content || []).find((item) => item.type === 'output_text')?.text || 'I could not answer safely. Please contact a trusted person or emergency services.';
    return res.status(200).json({ answer });
  } catch (error) {
    return res.status(502).json({ error: 'The online AI helper is unavailable. Check the Vercel key service settings.' });
  }
};
