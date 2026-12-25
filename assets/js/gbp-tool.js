const form = document.querySelector('#gbp-form');
const result = document.querySelector('#result');
const counter = document.querySelector('#counter');
const copy = document.querySelector('#copy');
const status = document.querySelector('#status');
let variant = 0;

function updateCount() {
  counter.textContent = `${result.value.length} / 750 characters`;
  copy.disabled = result.value.length < 650 || result.value.length > 750;
}

function clean(value) {
  return String(value || '').replace(/https?:\/\/\S+|www\.\S+|<[^>]*>/gi, '').replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const { business, category, location, services, details = '', audience = '', years = '', keywords = '', facts = '' } = Object.fromEntries(Object.entries(data).map(([key, value]) => [key, clean(value)]));
  if (![business, category, location, services].every(Boolean)) { status.textContent = 'Please enter valid business details.'; return; }
  const cap = text => text.charAt(0).toUpperCase() + text.slice(1);
  const categoryLabel = category.replace(/^(?:a|an|the)\s+/i,'');
  const article = /^[aeiou]/i.test(categoryLabel) ? 'an' : 'a';
  const serviceList = services.replace(/\s*;\s*/g, ', ').replace(/^(?:we (?:offer|provide)|our services include)\s+/i,'');
  const place = location.replace(/^(?:in|serving|based in)\s+/i,'');
  const openings = {
    professional: [`${business} is ${article} ${categoryLabel} serving ${place}. Our services include ${serviceList}.`, `${business}, ${article} ${categoryLabel} serving ${place}, provides ${serviceList}.`],
    friendly: [`At ${business}, we offer ${serviceList} in ${place}.`, `${business} is ${article} ${categoryLabel} serving ${place}, offering ${serviceList}.`],
    concise: [`${business} is ${article} ${categoryLabel} in ${place} offering ${serviceList}.`, `${business} offers ${serviceList} in ${place}.`]
  };
  const sentences = [openings[data.tone][variant++ % 2]];
  if (audience) sentences.push(`We serve ${audience.replace(/^(?:we serve|for)\s+/i,'')}.`);
  if (/^\d{1,3}$/.test(years) && Number(years)>=1 && Number(years)<=200) sentences.push(`We have been in business for ${Number(years)} ${Number(years)===1?'year':'years'}.`);
  if (details) {
    const detail = details.replace(/^(?:we offer|we provide|our services include)\s+/i,'');
    sentences.push(/^(?:we|our|the|each|customers|all|every)\b/i.test(detail) ? `${cap(detail)}.` : `Additional business details include ${detail}.`);
  }
  if (facts) sentences.push(...facts.split(/(?<=[.!?])\s+|\n+/).filter(Boolean).map(s => /[.!?]$/.test(s) ? cap(s) : `${cap(s)}.`));
  const context = `${category} ${services}`.toLowerCase();
  const industry = /travel|tour|cab|taxi|hotel|transport/.test(context) ? [
    'For travellers planning a trip, the choice of transport and accommodation can depend on the destination, travel dates, group size and length of stay.',
    'Visitors can consider the available travel services when putting together an itinerary, arranging local journeys or planning connections between destinations.',
    'Travel requirements vary from individual journeys to group trips, with different considerations for routes, schedules and accommodation.'
  ] : /dent|clinic|health|medical|doctor/.test(context) ? [
    'People seeking care may have questions about the available services, appointment arrangements and what to expect during a visit.',
    'The appropriate service depends on individual circumstances and clinical assessment; patients can discuss their needs before making decisions.',
    'Understanding the types of care available locally can help patients prepare for appointments and discuss their concerns.'
  ] : /restaurant|cafe|bakery|food|coffee/.test(context) ? [
    'Customers exploring food and drink options can consider the available offerings according to their tastes, dietary preferences and the occasion.',
    'Choosing what to order may involve considering individual preferences, the number of people and the type of meal or gathering.',
    'The business provides a local option for customers looking for the products and services described above.'
  ] : /seo|marketing|design|consult|agency|software/.test(context) ? [
    'Business requirements differ according to the project scope, intended audience, existing resources and the objectives of each assignment.',
    'When considering these services, clients can identify the areas they need support with and the outcomes they want their project to address.',
    'The services are relevant to organizations evaluating options for their specific business requirements and planning the next steps of a project.'
  ] : [
    'Customers considering these services can take into account their particular requirements, the type of assistance they need and the options available in the local area.',
    'The appropriate choice depends on the individual situation, preferences and scope of the work or purchase being considered.',
    'For people exploring local businesses, the range of services and the nature of their requirements are useful starting points when comparing options.'
  ];
  // Use factual input first; expand with relevant customer decision context only as needed.
  sentences.push(...industry, `Customers in ${place} looking for ${serviceList} can consider the available options in relation to their own requirements.`, 'The business description sets out the main offerings so customers can identify the services relevant to their needs.', 'The nature and extent of the services required may differ depending on each customer’s individual circumstances and preferences.');
  // Find a complete-sentence combination within the GBP limit, prioritizing the opening.
  const candidates = new Map([[sentences[0].length, sentences[0]]]);
  for (const sentence of sentences.slice(1)) {
    for (const draft of [...candidates.values()]) {
      const next = `${draft} ${sentence}`;
      if (next.length <= 750 && !candidates.has(next.length)) candidates.set(next.length,next);
    }
  }
  const longest = [...candidates.values()].filter(s=>s.length<=750).sort((a,b)=>b.length-a.length)[0] || '';
  const quick = longest.length >= 650 ? longest : '';
  result.value = longest;
  const badge = document.querySelector('#generation-mode');
  badge.textContent = quick ? 'Quick mode' : 'Incomplete draft';
  status.textContent = quick ? 'Draft generated. Review for accuracy and Google’s guidelines.' : 'Draft could not reach the required range. Try generating again.';
  updateCount();
  const initialStatus = status.textContent;
  if (event.submitter?.value === 'ai') {
    const buttons = [...form.querySelectorAll('button[type="submit"]')];
    buttons.forEach(button => button.disabled = true);
    status.textContent = 'Creating your AI description…';
    try {
      const response = await fetch('/api/gbp-generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({business,category,location,services,details,audience,years,keywords,facts,tone:data.tone}),signal:AbortSignal.timeout(30000)});
      const outcome = await response.json();
      if (!response.ok || !outcome.ok || typeof outcome.description !== 'string' || outcome.description.length < 650 || outcome.description.length > 750) throw new Error('AI unavailable');
      result.value = outcome.description;
      badge.textContent = 'Gemini AI';
      status.textContent = 'AI draft generated. Review for accuracy before publishing.';
    } catch { status.textContent = quick ? 'AI could not produce a valid draft. A 650–750 character quick-mode draft is ready instead.' : `AI could not complete a valid description. ${initialStatus}`; }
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
