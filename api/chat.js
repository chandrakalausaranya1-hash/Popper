import { validate, chat } from '../lib/chat.js';

const hits = new Map();
function limited(ip) {
  if (hits.size > 5000) hits.clear();
  const now = Date.now(); const arr = (hits.get(ip) || []).filter(t => now - t < 60_000);
  arr.push(now); hits.set(ip, arr); return arr.length > 20;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'local';
  if (limited(ip)) return res.status(429).json({ error: 'Too many requests, slow down.' });
  let body = req.body;
  if (typeof body === 'string' && body.length > 200_000) return res.status(413).json({ error: 'Too big' });
  try { if (typeof body === 'string') body = JSON.parse(body || '{}'); } catch { return res.status(400).json({ error: 'Bad JSON' }); }
  const input = validate(body || {});
  if (input.error) return res.status(400).json({ error: input.error });
  try {
    const out = await chat(input);
    if (!out) return res.status(200).json({ offline: true });
    return res.status(200).json({ offline: false, ...out });
  } catch (e) {
    console.error(e);
    return res.status(200).json({ offline: true, note: 'critic unavailable' });
  }
}
