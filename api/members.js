module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, error) => res.status(status).json({error});
  if (req.method !== 'POST') { res.setHeader('Allow','POST'); return fail(405,'METHOD_NOT_ALLOWED'); }
  if (!req.headers.host || req.headers.origin !== `https://${req.headers.host}`) return fail(403,'INVALID_ORIGIN');
  if (!(req.headers['content-type'] || '').startsWith('application/json')) return fail(415,'INVALID_INPUT');
  let body;
  try {
    if (Buffer.byteLength(JSON.stringify(req.body) || '') > 8192) return fail(413,'INVALID_INPUT');
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400,'INVALID_INPUT');
  } catch { return fail(400,'INVALID_INPUT'); }
  const member = {};
  for (const [key,max] of Object.entries({full_name:100,address:500,phone:40,email:254})) {
    if (typeof body[key] !== 'string') return fail(400,'INVALID_INPUT');
    member[key] = body[key].trim();
    if (!member[key] || member[key].length > max) return fail(400,'INVALID_INPUT');
  }
  member.email = member.email.toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email) || !['customer','maker'].includes(body.account_type)) return fail(400,'INVALID_INPUT');
  member.account_type = body.account_type;
  const secret = process.env.SUPABASE_SECRET_KEY;
  let url;
  try { url = new URL(process.env.SUPABASE_URL); } catch { return fail(503,'NOT_CONFIGURED'); }
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.supabase.co') || url.username || url.password || !secret?.startsWith('sb_secret_')) return fail(503,'NOT_CONFIGURED');
  try {
    const response = await fetch(`${url.origin}/rest/v1/members`, {
      method:'POST', headers:{apikey:secret,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify(member), signal:AbortSignal.timeout(10000)
    });
    if (!response.ok) {
      const detail = await response.json().catch(()=>({}));
      if (detail.code !== '23505') return fail(502,'SAVE_FAILED');
    }
    // Do not expose whether a given email already exists.
    return res.status(200).json({ok:true});
  } catch { return fail(502,'SAVE_FAILED'); }
};
