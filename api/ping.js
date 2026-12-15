module.exports = async function handler(req, res) {
  if (req.query.secret !== process.env.PING_SECRET) {
    return res.status(401).json({ error: 'Invalid secret' });
  }

  const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  await fetch(`${redisUrl}/set/last_seen/${Date.now()}`, {
    headers: { Authorization: `Bearer ${redisToken}` }
  });

  res.status(200).json({ ok: true });
};
