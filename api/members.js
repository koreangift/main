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
  for (const [key,max] of Object.entries({full_name:100,phone:40,email:254})) {
    if (typeof body[key] !== 'string') return fail(400,'INVALID_INPUT');
    member[key] = body[key].trim();
    if (!member[key] || member[key].length > max) return fail(400,'INVALID_INPUT');
  }
  member.email = member.email.toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email) || !['customer','maker','b2b_buyer'].includes(body.account_type)) return fail(400,'INVALID_INPUT');
  member.account_type = body.account_type;
  let shipping;
  if (body.customer_details != null || member.account_type !== 'maker') {
    const details = body.customer_details;
    if (!details || typeof details !== 'object' || Array.isArray(details)) return fail(400,'INVALID_INPUT');
    shipping = {};
    const limits = {"recipient_name":100,"country":80,"state_province":60,"city":60,"postal_code":20,"address_detail":255};
    for (const [key, max] of Object.entries(limits)) {
      if (typeof details[key] !== 'string') return fail(400,'INVALID_INPUT');
      const value = details[key].trim();
      const optional = key === 'state_province' || key === 'postal_code';
      if ((!value && !optional) || value.length > max) return fail(400,'INVALID_INPUT');
      shipping[key] = value || null;
    }
    if (details.address_unit != null && (typeof details.address_unit !== 'string' || details.address_unit.trim().length > 60)) return fail(400,'INVALID_INPUT');
    shipping.address_unit = details.address_unit?.trim() || null;
    if (/^(united states(?: of america)?|us|usa|미국)$/i.test(shipping.country)) {
      if (!shipping.state_province || !/^[0-9]{5}(?:-[0-9]{4})?$/.test(shipping.postal_code || '')) return fail(400,'INVALID_INPUT');
      shipping.country = 'United States';
    }
    member.address = [shipping.address_detail, shipping.address_unit, shipping.city, shipping.state_province, shipping.postal_code, shipping.country].filter(Boolean).join(', ');
  } else {
    if (typeof body.address !== 'string') return fail(400,'INVALID_INPUT');
    member.address = body.address.trim();
    if (!member.address || member.address.length > 500) return fail(400,'INVALID_INPUT');
  }
  if (member.address.length > 500) return fail(400,'INVALID_INPUT');
  const secret = process.env.SUPABASE_SECRET_KEY;
  let url;
  try { url = new URL(process.env.SUPABASE_URL); } catch { return fail(503,'NOT_CONFIGURED'); }
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.supabase.co') || url.username || url.password || !secret?.startsWith('sb_secret_')) return fail(503,'NOT_CONFIGURED');
  try {
    const endpoint = shipping ? 'rpc/register_koreangift_member' : 'members';
    const payload = shipping ? {p_member:member,p_shipping:shipping} : member;
    const response = await fetch(`${url.origin}/rest/v1/${endpoint}`, {
      method:'POST', headers:{apikey:secret,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify(payload), signal:AbortSignal.timeout(10000)
    });
    if (!response.ok) {
      const detail = await response.json().catch(()=>({}));
      if (shipping || detail.code !== '23505') return fail(502,'SAVE_FAILED');
    }
    // Do not expose whether a given email already exists.
    return res.status(200).json({ok:true});
  } catch { return fail(502,'SAVE_FAILED'); }
};
