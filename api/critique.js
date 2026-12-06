import { validate, critique } from '../lib/critic.js';

const hits = new Map(); // light per-instance rate limit
function limited(ip) {
  const now = Date.now(), win = 60_000, max = 20;
  const arr = (hits.get(ip) || []).filter(t => now - t < win);
  arr.push(now); hits.set(ip, arr);
  return arr.length > max;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'local';
  if (limited(ip)) return res.status(429).json({ error: 'Too many requests, slow down.' });
  let body = req.body;
  if (typeof body === 'string' && body.length > 50_000) return res.status(413).json({ error: 'Too big' });
  try { if (typeof body === 'string') body = JSON.parse(body || '{}'); } catch { return res.status(400).json({ error: 'Bad JSON' }); }
  const input = validate(body || {});
  if (input.error) return res.status(400).json({ error: input.error });
  try {
    const result = await critique(input);
    if (!result) return res.status(200).json({ offline: true });
    return res.status(200).json({ offline: false, ...result });
  } catch (e) {
    console.error(e);
    return res.status(200).json({ offline: true, note: 'critic unavailable' });
  }
}
