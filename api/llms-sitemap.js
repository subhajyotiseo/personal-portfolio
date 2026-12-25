const https = require('node:https');
const dns = require('node:dns').promises;
const {website} = require('../assets/js/llms-core');
// Resolve and pin a public IPv4 address for each request; never follow redirects.
function publicIp(ip) { const [a,b,c]=ip.split('.').map(Number); return a>0&&a<224&&a!==10&&a!==127&&a!==169&&!(a===172&&b>=16&&b<=31)&&!(a===192&&(b===168||b===0||b===88))&&!(a===100&&b>=64&&b<=127)&&!(a===198&&(b===18||b===19||b===51&&c===100))&&!(a===203&&b===0&&c===113); }
async function read(url) {
  if(url.protocol!=='https:'||url.port||url.username||url.password) throw Error('HTTPS only');
  const addresses=await dns.resolve4(url.hostname); if(!addresses.length||addresses.some(ip=>!publicIp(ip)))throw Error('Blocked address');
  return new Promise((resolve,reject)=>{
    const req=https.get(url,{lookup:(_host,opts,cb)=>opts.all?cb(null,[{address:addresses[0],family:4}]):cb(null,addresses[0],4),headers:{'User-Agent':'Subhajyoti-Llms-Generator/1.0','Accept':'application/xml,text/xml,text/html','Accept-Encoding':'identity'}},res=>{
      if(res.statusCode!==200){res.resume();reject(Error('Page not accessible'));return;} let size=0;const chunks=[];res.on('data',c=>{size+=c.length;if(size>1000000){req.destroy(Error('Too large'));return;}chunks.push(c);});res.on('end',()=>resolve(Buffer.concat(chunks).toString('utf8')));res.on('error',reject);
    });const timer=setTimeout(()=>req.destroy(Error('Timeout')),5000);req.on('close',()=>clearTimeout(timer));req.on('error',reject);
  });
}
const decode=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'");
function locations(xml){return [...xml.matchAll(/<loc\b[^>]*>\s*([^<]+)\s*<\/loc>/gi)].map(m=>decode(m[1].trim()));}
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store'); if(req.method!=='POST')return res.status(405).json({ok:false});
  if(!['https://www.subhajyoti.com','https://subhajyoti.com'].includes(req.headers.origin))return res.status(403).json({ok:false});
  try{const data=typeof req.body==='string'?JSON.parse(req.body):req.body;const base=website(String(data?.website||'').slice(0,500));const sitemap=new URL('/sitemap.xml',base.origin);const xml=await read(sitemap); if(!/<(?:urlset|sitemapindex)\b/i.test(xml))throw Error('Not sitemap');let urls=locations(xml);if(/<sitemapindex\b/i.test(xml)){const children=urls.map(x=>new URL(x)).filter(x=>x.origin===base.origin).slice(0,3);const results=await Promise.allSettled(children.map(read));urls=results.flatMap(r=>r.status==='fulfilled'?locations(r.value):[]);} const pages=[...new Set(urls.filter(x=>{try{return new URL(x).origin===base.origin;}catch{return false;}}))].slice(0,60);if(!pages.length)throw Error('No pages');let title='',description='';try{const html=await read(new URL('/',base.origin));title=decode(html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]||'').trim().slice(0,140);description=decode(html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)/i)?.[1]||'').trim().slice(0,600);}catch{}return res.status(200).json({ok:true,pages,title,description});}catch{return res.status(422).json({ok:false});}
};
