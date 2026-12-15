export default async function handler(req, res) {
  if (req.query.secret !== process.env.PING_SECRET) {
    return res.status(401).json({ error: 'Invalid secret' });
  }

  const url = `${process.env.UPSTASH_REDIS_REST_URL}/set/last_seen/${Date.now()}`;
  await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}` }
  });

  res.status(200).json({ ok: true });
}
