const RECEIVER = 'https://script.google.com/macros/s/AKfycby-EoY7ZeDyVwgSvXm6p3QH5nUZZqM9LaB4Z8YLQdKTDI70IRPDc0uzqHHZ3XdKwHTOhQ/exec';
const supportOptions = ['Google Business Profile optimization', 'Local SEO and lead generation', 'Profile verification or reinstatement', 'Other SEO support'];
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ok:false});
  if (!['https://www.subhajyoti.com', 'https://subhajyoti.com'].includes(req.headers.origin)) return res.status(403).json({ok:false});
  const secret = process.env.LEAD_SECRET;
  if (!secret) return res.status(503).json({ok:false});
  try {
    const data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!data || data.trap || data.consent !== true) return res.status(400).json({ok:false});
    const clean = (key, max) => typeof data[key] === 'string' ? data[key].trim().slice(0,max) : '';
    const lead = {name:clean('name',100), business:clean('business',100), email:clean('email',150), phone:clean('phone',35), url:clean('url',500), support:clean('support',100), consent:true};
    if (!lead.name || !lead.business || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) || !supportOptions.includes(lead.support)) return res.status(400).json({ok:false});
    if (lead.url && !/^https?:\/\//i.test(lead.url)) return res.status(400).json({ok:false});
    const source = data.source === 'LLMs.txt Generator' ? 'LLMs.txt Generator' : 'GBP Description Generator';
    if (source === 'LLMs.txt Generator') lead.support = `LLMs.txt Generator — ${lead.support}`;
    const response = await fetch(RECEIVER,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...lead,source,secret}),signal:AbortSignal.timeout(25000)});
    const result = await response.json();
    if (!response.ok || result.ok !== true) return res.status(502).json({ok:false});
    return res.status(200).json({ok:true});
  } catch { return res.status(502).json({ok:false}); }
};
