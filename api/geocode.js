const GEBETA_API = 'https://mapapi.gebeta.app/v2/search/geocode';
const ALLOWED_PARAMS = ['query', 'limit', 'proximity', 'country', 'category', 'bbox'];

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Use GET.' } }));
  }

  const apiKey = (process.env.GEBETA_API_KEY || '').trim();
  if (!apiKey || apiKey === 'your_gebeta_api_key_here') {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({
      error: {
        code: 'MISSING_API_KEY',
        message: 'GEBETA_API_KEY is not set. Add it to .env locally or to Vercel Environment Variables.'
      }
    }));
  }

  const queryParams = req.query || Object.fromEntries(new URL(req.url, 'http://localhost').searchParams);
  const search = String(queryParams.query || '').trim();
  if (!search) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: { code: 'MISSING_QUERY', message: 'Query parameter "query" is required.' } }));
  }

  const upstream = new URLSearchParams();
  for (const key of ALLOWED_PARAMS) {
    const val = queryParams[key];
    if (val != null && String(val).trim() !== '') {
      upstream.set(key, String(val).trim());
    }
  }
  upstream.set('apiKey', apiKey);

  try {
    const response = await fetch(`${GEBETA_API}?${upstream.toString()}`);
    const bodyText = await response.text();
    res.statusCode = response.status;
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json');
    return res.end(bodyText);
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({
      error: { code: 'UPSTREAM_ERROR', message: err.message || 'Failed to reach Gebeta API.' }
    }));
  }
};
