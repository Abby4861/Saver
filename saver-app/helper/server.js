const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const envText = fs.readFileSync(path.join(root, '.env'), 'utf8');
const keyLine = envText.split(/\r?\n/).find((line) => line.startsWith('OPENAI_API_KEY='));
const apiKey = keyLine ? keyLine.slice('OPENAI_API_KEY='.length).trim() : '';
const modelMatch = fs.readFileSync(path.join(root, 'NOTES.md'), 'utf8').match(/`([^`]*luna[^`]*)`/i);
const model = modelMatch ? modelMatch[1] : 'gpt-5.6-luna';
const brief = fs.readFileSync(path.join(root, 'BRIEF.md'), 'utf8');
const instructions = `${brief}\n\nSafety rule: give simple, calm, non-diagnostic guidance. Never claim to measure a real heartbeat. Do not tell the user they are safe. For serious symptoms, say to call 911 immediately. Use heartbeat, movement, response, location, device status, and medical information only as context, and clearly state uncertainty.`;

function localAddress() { for (const addresses of Object.values(os.networkInterfaces())) for (const address of addresses || []) if (address.family === 'IPv4' && !address.internal) return address.address; return 'localhost'; }
const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (req.method !== 'POST' || req.url !== '/ask') { res.writeHead(404); return res.end(); }
  let body = ''; req.on('data', (chunk) => { body += chunk; });
  req.on('end', async () => {
    try {
      const input = JSON.parse(body || '{}');
      if (!apiKey || apiKey === 'paste-your-key-here') throw new Error('missing-key');
      const response = await fetch('https://api.openai.com/v1/responses', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` }, body: JSON.stringify({ model, instructions, input: `User question: ${input.question}\nHeartbeat: ${input.heartbeat}\nMovement: ${input.movement}\nResponse: ${input.response}\nLocation: ${input.location}\nDevice status: ${input.deviceStatus}` }) });
      if (!response.ok) throw new Error(`api-${response.status}`);
      const data = await response.json(); const answer = data.output?.flatMap((item) => item.content || []).find((item) => item.type === 'output_text')?.text || 'I could not answer safely. Please contact a trusted person or emergency services.';
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ answer }));
    } catch { res.writeHead(502, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ error: 'AI helper unavailable' })); }
  });
});
server.listen(8787, '0.0.0.0', () => console.log(`Saver AI helper running at http://${localAddress()}:8787`));
