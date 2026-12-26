(function(){
  function build(data){
    const raw=String(data.url||'').trim();
    if(!raw||/^[a-z][a-z\d+.-]*:/i.test(raw)&&!/^https?:\/\//i.test(raw))throw Error('Enter a valid HTTP or HTTPS website URL.');
    const url=new URL(/^https?:\/\//i.test(raw)?raw:`https://${raw}`);
    if(!['http:','https:'].includes(url.protocol)||url.username||url.password||!url.hostname.includes('.'))throw Error('Enter a valid public website URL without credentials.');
    const value=k=>{const v=String(data[k]||'').trim();return data.normalize?v.toLowerCase().replace(/\s+/g,'_'):v;};
    for(const key of ['source','medium','campaign'])if(!value(key))throw Error('Source, medium and campaign name are required.');
    for(const key of ['source','medium','campaign','term','content','id']){const v=value(key);if(v)url.searchParams.set('utm_'+key,v);else url.searchParams.delete('utm_'+key);}
    return url.href;
  }
  if(typeof module!=='undefined'){module.exports={build};return;}
  const form=document.querySelector('#utm-form'),result=document.querySelector('#utm-result'),copy=document.querySelector('#utm-copy'),status=document.querySelector('#utm-status');
  function generate(){try{result.value=build(Object.fromEntries(new FormData(form)));copy.disabled=false;status.textContent='Tracking URL generated.';}catch(e){result.value='';copy.disabled=true;status.textContent=e.message;}}
  form.addEventListener('submit',e=>{e.preventDefault();generate();});
  form.addEventListener('input',()=>{if(result.value){result.value='';copy.disabled=true;status.textContent='Campaign details changed. Generate a new link.';}});
  form.addEventListener('reset',()=>{result.value='';copy.disabled=true;status.textContent='';});
  copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(result.value);status.textContent='Copied to clipboard.';}catch{result.select();status.textContent='Press Ctrl+C to copy.';}});
  document.querySelector('#utm-example').addEventListener('click',()=>{form.reset();Object.assign(form.elements.url,{value:'https://example.com/landing-page?ref=site#details'});for(const [k,v] of Object.entries({source:'newsletter',medium:'email',campaign:'monthly_update'}))form.elements[k].value=v;generate();});
})();
