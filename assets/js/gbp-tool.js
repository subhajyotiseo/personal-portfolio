const form = document.querySelector('#gbp-form');
const result = document.querySelector('#result');
const counter = document.querySelector('#counter');
const copy = document.querySelector('#copy');
const status = document.querySelector('#status');
let variant = 0;

function updateCount() {
  counter.textContent = `${result.value.length} / 750 characters`;
  copy.disabled = !result.value.trim();
}

function clean(value) {
  return String(value || '').replace(/https?:\/\/\S+|www\.\S+|<[^>]*>/gi, '').replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const { business, category, location, services, details } = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, clean(value)]));
  if (![business, category, location, services].every(Boolean)) { status.textContent = 'Please enter valid business details.'; return; }
  const openings = {
    professional: [`${business} is a ${category} serving ${location}.`, `${business} provides ${category} services in ${location}.`],
    friendly: [`Welcome to ${business}, a ${category} serving ${location}.`, `At ${business}, we serve customers in ${location} as a ${category}.`],
    concise: [`${business} | ${category} in ${location}.`, `${business} serves ${location} as a ${category}.`]
  };
  const sentences = [openings[data.tone][variant++ % 2], `We offer ${services}.`];
  if (details) sentences.push(`${details.charAt(0).toUpperCase()}${details.slice(1)}.`);
  result.value = '';
  for (const sentence of sentences) {
    const candidate = [result.value, sentence].filter(Boolean).join(' ');
    if (candidate.length <= 750) result.value = candidate;
  }
  const badge = document.querySelector('#generation-mode');
  badge.textContent = 'Quick mode';
  status.textContent = 'Draft generated. Review for accuracy and Google’s guidelines.';
  if (event.submitter?.value === 'ai') {
    const buttons = [...form.querySelectorAll('button[type="submit"]')];
    buttons.forEach(button => button.disabled = true);
    status.textContent = 'Creating your AI description…';
    try {
      const response = await fetch('/api/gbp-generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({business,category,location,services,details,tone:data.tone})});
      const outcome = await response.json();
      if (!response.ok || !outcome.ok || typeof outcome.description !== 'string' || outcome.description.length > 750) throw new Error('AI unavailable');
      result.value = outcome.description;
      badge.textContent = 'Gemini AI';
      status.textContent = 'AI draft generated. Review for accuracy before publishing.';
    } catch { status.textContent = 'AI is temporarily unavailable. A free quick-mode draft is ready instead.'; }
    finally { buttons.forEach(button => button.disabled = false); }
  }
  const leadBusiness = document.querySelector('#gbp-lead-form [name="business"]');
  if (!leadBusiness.value.trim()) leadBusiness.value = business;
  updateCount();
});
result.addEventListener('input', updateCount);
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(result.value); status.textContent = 'Copied to clipboard.'; }
  catch { result.select(); status.textContent = 'Text selected. Press Ctrl+C to copy.'; }
});
updateCount();
const leadForm = document.querySelector('#gbp-lead-form');
leadForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = new FormData(leadForm);
  const message = document.querySelector('#lead-status');
  const button = leadForm.querySelector('button[type="submit"]');
  button.disabled = true;
  message.textContent = 'Submitting your request…';
  try {
    const response = await fetch('/api/gbp-lead', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({...Object.fromEntries(data), consent:data.has('consent')})});
    const outcome = await response.json();
    if (!response.ok || !outcome.ok) throw new Error('Submission failed');
    message.textContent = 'Thank you! Your review request has been received.';
    leadForm.reset();
  } catch { message.textContent = 'Your request could not be confirmed. Please contact hello@subhajyoti.com directly.'; }
  finally { button.disabled = false; }
});
