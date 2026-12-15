module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=5');

  const redisUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  try {
    const r = await fetch(`${redisUrl}/get/last_seen`, {
      headers: { Authorization: `Bearer ${redisToken}` }
    });
    const data = await r.json();
    if (data.error) throw new Error(data.error);

    const lastSeen = Number(data.result || 0);
    const diffSec = (Date.now() - lastSeen) / 1000;

    res.status(200).json({
      online: lastSeen > 0 && diffSec < 90,
      lastSeen: lastSeen ? new Date(lastSeen).toISOString() : null,
      checkedAt: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: `Помилка БД: ${err.message}` });
  }
};
