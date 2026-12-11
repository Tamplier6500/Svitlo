import crypto from 'crypto';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=10');

  const clientId = process.env.TUYA_CLIENT_ID;
  const secret = process.env.TUYA_CLIENT_SECRET;
  const deviceId = process.env.TUYA_DEVICE_ID;
  const baseUrl = 'https://openapi.tuyaeu.com';

  function signRequest(method, path, accessToken = '') {
    const t = Date.now().toString();
    const contentHash = crypto.createHash('sha256').update('').digest('hex');
    const stringToSign = [method, contentHash, '', path].join('\n');
    const signStr = clientId + accessToken + t + stringToSign;
    const sign = crypto.createHmac('sha256', secret).update(signStr).digest('hex').toUpperCase();
    return { t, sign };
  }

  try {
    const tokenPath = '/v1.0/token?grant_type=1';
    const tokenAuth = signRequest('GET', tokenPath);
    const tokenRes = await fetch(baseUrl + tokenPath, {
      headers: {
        'client_id': clientId,
        'sign': tokenAuth.sign,
        't': tokenAuth.t,
        'sign_method': 'HMAC-SHA256',
      },
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.success) throw new Error(tokenData.msg);

    const accessToken = tokenData.result.access_token;

    const devPath = `/v1.0/devices/${deviceId}`;
    const devAuth = signRequest('GET', devPath, accessToken);
    const devRes = await fetch(baseUrl + devPath, {
      headers: {
        'client_id': clientId,
        'access_token': accessToken,
        'sign': devAuth.sign,
        't': devAuth.t,
        'sign_method': 'HMAC-SHA256',
      },
    });
    const devData = await devRes.json();
    if (!devData.success) throw new Error(devData.msg);

    res.status(200).json({
      online: devData.result.online,
      checkedAt: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка связи с сервером' });
  }
}
