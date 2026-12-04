const fs = require('fs');
const path = require('path');
const { getKey, clearKey } = require('../server/getKey');

const model = 'gpt-5.6-luna';

function getInstructions() {
  const briefPath = fs.existsSync(path.join(process.cwd(), 'BRIEF.md')) ? path.join(process.cwd(), 'BRIEF.md') : path.join(process.cwd(), '..', 'BRIEF.md');
  const brief = fs.readFileSync(briefPath, 'utf8');
  return `${brief}\n\nSafety rule: give simple, calm, non-diagnostic guidance. Never claim to measure a real heartbeat. Do not tell the user they are safe. For serious symptoms, say to call 911 immediately. Use heartbeat, movement, response, location, device status, and medical information only as context, and clearly state uncertainty.`;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const input = req.body || {};
    const request = async (key) => fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify({ model, instructions: getInstructions(), input: `User question: ${input.question}\nHeartbeat: ${input.heartbeat}\nMovement: ${input.movement}\nResponse: ${input.response}\nLocation: ${input.location}\nDevice status: ${input.deviceStatus}` }) });
    let response = await request(await getKey());
    if (response.status === 401) { clearKey(); response = await request(await getKey(true)); }
    if (!response.ok) throw { message: 'The AI could not answer right now.', fix: `OpenAI returned HTTP ${response.status}.` };
    const data = await response.json();
    const answer = data.output?.flatMap((item) => item.content || []).find((item) => item.type === 'output_text')?.text || 'I could not answer safely. Please contact a trusted person or emergency services.';
    return res.status(200).json({ answer });
  } catch (error) {
    const issue = error && error.message && error.fix ? error : { message: 'The online AI helper is unavailable.', fix: 'Check the MindDo key service settings and server logs.' };
    console.error(issue.fix);
    return res.status(502).json({ error: { message: issue.message, fix: issue.fix } });
  }
};
