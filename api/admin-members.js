const { createHash, timingSafeEqual } = require('node:crypto');
const fields = 'id,full_name,address,phone,email,account_type';
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const fail = (status, error) => res.status(status).json({ error });
  if (!['GET', 'PATCH'].includes(req.method)) {
    res.setHeader('Allow', 'GET, PATCH'); return fail(405, 'METHOD_NOT_ALLOWED');
  }
  const token = process.env.ADMIN_ACCESS_TOKEN;
  if (!token || token.length < 32) return fail(503, 'ADMIN_NOT_CONFIGURED');
  const auth = req.headers.authorization || '';
  if (auth.length > 1024 || !auth.startsWith('Bearer ')) return fail(401, 'UNAUTHORIZED');
  const hash = value => createHash('sha256').update(value).digest();
  if (!timingSafeEqual(hash(auth.slice(7)), hash(token))) return fail(401, 'UNAUTHORIZED');
  let endpoint;
  const secret = process.env.SUPABASE_SECRET_KEY;
  try {
    endpoint = new URL(process.env.SUPABASE_URL);
    if (endpoint.protocol !== 'https:' || !endpoint.hostname.endsWith('.supabase.co') || endpoint.username || endpoint.password || !secret?.startsWith('sb_secret_')) throw Error();
  } catch { return fail(503, 'DB_NOT_CONFIGURED'); }
  const url = new URL('/rest/v1/members', endpoint.origin);
  url.searchParams.set('select', fields);
  const options = { headers: { apikey: secret }, signal: AbortSignal.timeout(10000) };
  if (req.method === 'GET') {
    const query = req.query || {};
    const page = Number(query.page || 1);
    if (!Number.isSafeInteger(page) || page < 1 || page > 100000) return fail(400, 'INVALID_INPUT');
    const field = query.field || 'full_name';
    if (!['full_name', 'email'].includes(field) || typeof (query.q || '') !== 'string' || (query.q || '').length > 100) return fail(400, 'INVALID_INPUT');
    const q = (query.q || '').trim();
    // Escape LIKE wildcards; each filter stays in its own URL parameter.
    if (q) url.searchParams.set(field, `ilike.*${q.replace(/[\\%_*]/g, '\\$&')}*`);
    if (query.type) {
      if (!['customer', 'maker'].includes(query.type)) return fail(400, 'INVALID_INPUT');
      url.searchParams.set('account_type', `eq.${query.type}`);
    }
    url.searchParams.set('order', 'id.asc');
    url.searchParams.set('limit', '20');
    url.searchParams.set('offset', String((page - 1) * 20));
    options.headers.Prefer = 'count=exact';
  } else {
    if (req.headers.origin !== `https://${req.headers.host}` || !req.headers.host) return fail(403, 'INVALID_ORIGIN');
    if (!(req.headers['content-type'] || '').startsWith('application/json')) return fail(415, 'INVALID_INPUT');
    let body;
    try {
      if (Buffer.byteLength(JSON.stringify(req.body) || '') > 8192) return fail(413, 'INVALID_INPUT');
      body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!body || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)) return fail(400, 'INVALID_INPUT');
    } catch { return fail(400, 'INVALID_INPUT'); }
    const member = {};
    for (const [key, max] of Object.entries({ full_name: 100, address: 500, phone: 40, email: 254 })) {
      if (typeof body[key] !== 'string' || body[key].trim().length > max) return fail(400, 'INVALID_INPUT');
      member[key] = body[key].trim();
    }
    member.email = member.email.toLowerCase();
    if (!member.full_name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email) || !['customer', 'maker'].includes(body.account_type)) return fail(400, 'INVALID_INPUT');
    member.account_type = body.account_type;
    url.searchParams.set('id', `eq.${body.id}`);
    options.method = 'PATCH';
    options.headers['Content-Type'] = 'application/json';
    options.headers.Prefer = 'return=representation';
    options.body = JSON.stringify(member);
  }
  try {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => null);
    if (!response.ok) return fail(response.status === 409 ? 409 : 502, response.status === 409 ? 'DUPLICATE_EMAIL' : 'DB_FAILED');
    if (!Array.isArray(data)) return fail(502, 'DB_FAILED');
    if (req.method === 'PATCH') {
      if (data.length !== 1) return fail(404, 'NOT_FOUND');
      return res.status(200).json({ member: data[0] });
    }
    const count = Number((response.headers.get('content-range') || '').split('/')[1]);
    return res.status(200).json({ members: data, total: Number.isFinite(count) ? count : null });
  } catch { return fail(502, 'DB_FAILED'); }
};
