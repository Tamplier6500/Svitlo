export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=5');

  try {
    const url = `${process.env.UPSTASH_REDIS_REST_URL}/get/last_seen`;
    const r = await fetch(url, {
      headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}` }
    });
    const data = await r.json();
    const lastSeen = Number(data.result || 0);
    const diffSec = (Date.now() - lastSeen) / 1000;

    res.status(200).json({
      online: lastSeen > 0 && diffSec < 90,
      lastSeen: lastSeen ? new Date(lastSeen).toISOString() : null,
      checkedAt: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: 'Помилка бази даних' });
  }
}
