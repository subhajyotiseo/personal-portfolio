const http=require('node:http'),https=require('node:https'),dns=require('node:dns').promises,net=require('node:net');
const REDIRECTS=new Set([301,302,303,307,308]);
function publicIp(ip){
  if(net.isIP(ip)!==4)return false;
  const [a,b,c]=ip.split('.').map(Number);
  return a>0&&a<224&&a!==10&&a!==127&&a!==169&&!(a===100&&b>=64&&b<=127)&&!(a===172&&b>=16&&b<=31)&&!(a===192&&(b===0||b===168||b===88))&&!(a===198&&(b===18||b===19||b===51&&c===100))&&!(a===203&&b===0&&c===113);
}
function normalize(raw,base){let value=String(raw||'').trim();if(!value||value.length>4000)throw Error('Enter a valid URL.');if(!base&&!/^https?:\/\//i.test(value)){if(/^[a-z][a-z\d+.-]*:/i.test(value))throw Error('Only HTTP and HTTPS are supported.');value='https://'+value;}const u=new URL(value,base);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port)throw Error('Only public HTTP(S) URLs without credentials or custom ports are supported.');u.hash='';return u;}
async function request(url,deadline){
  const remaining=()=>deadline-Date.now();
  if(remaining()<=0)throw Error('Time limit reached.');
  const addresses=net.isIP(url.hostname)===4?[url.hostname]:await bounded(dns.resolve4(url.hostname),Math.min(3000,remaining()));
  if(!addresses.length||addresses.some(ip=>!publicIp(ip)))throw Error('Private or reserved network address blocked.');
  const start=Date.now();
  return new Promise((resolve,reject)=>{
    const transport=url.protocol==='https:'?https:http;
    const req=transport.request(url,{method:'GET',agent:false,family:4,lookup:(_host,opts,cb)=>opts.all?cb(null,[{address:addresses[0],family:4}]):cb(null,addresses[0],4),headers:{'User-Agent':'Subhajyoti-Redirect-Checker/1.0','Accept':'*/*'}},res=>{
      const result={status:res.statusCode,location:res.headers.location||'',ms:Date.now()-start};
      resolve(result);res.destroy();
    });
    const timer=setTimeout(()=>req.destroy(Error('Response timed out.')),Math.max(1,Math.min(5000,remaining())));
    req.on('close',()=>clearTimeout(timer));req.on('error',reject);req.end();
  });
}
function bounded(promise,ms){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('DNS lookup timed out.')),Math.max(1,ms));Promise.resolve(promise).then(v=>{clearTimeout(timer);resolve(v)},e=>{clearTimeout(timer);reject(e)});});}
async function check(raw,fetchStep=request,deadline=Date.now()+20000){
  const result={input:String(raw||'').trim(),steps:[],finalUrl:null,status:null,redirects:0,issue:null,recommendations:[]};const seen=new Set();let next;
  try{next=normalize(raw);for(let i=0;i<=10;i++){
    if(seen.has(next.href)){result.issue='Redirect loop detected';break;}
    if(Date.now()>=deadline){result.issue='Time limit reached';break;}
    seen.add(next.href);const response=await fetchStep(next,deadline);const step={url:next.href,status:response.status,ms:response.ms,location:response.location||''};result.steps.push(step);
    if(!REDIRECTS.has(step.status)){result.finalUrl=step.url;result.status=step.status;break;}
    result.redirects++;
    if(!step.location){result.issue='Redirect has no Location header';break;}
    if(i===10){result.issue='Redirect limit reached';break;}
    next=normalize(step.location,next);
  }}catch(e){result.issue=e.message||'Request failed';}
  if(result.issue)result.recommendations.push(result.issue+'. Inspect the redirect configuration.');
  if(result.redirects>1)result.recommendations.push('Link directly to the final destination to reduce redirect hops.');
  if(result.steps.some(s=>[302,303,307].includes(s.status)))result.recommendations.push('Use a permanent 301 or 308 redirect if the move is permanent.');
  if(result.steps.some((s,i)=>i&&result.steps[i-1].url.startsWith('https:')&&s.url.startsWith('http:')))result.recommendations.push('Avoid redirecting secure HTTPS pages to HTTP.');
  if(result.status>=400)result.recommendations.push('The destination returned an HTTP error. Check the target address or server configuration.');
  if(!result.recommendations.length)result.recommendations.push(result.status>=200&&result.status<300?'The destination returned a successful response.':'Review the final HTTP status.');
  return result;
}
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST')return res.status(405).json({ok:false});
  if(!['https://www.subhajyoti.com','https://subhajyoti.com'].includes(req.headers.origin))return res.status(403).json({ok:false});
  try{const data=typeof req.body==='string'?JSON.parse(req.body):req.body;if(typeof data?.url!=='string'||data.url.length>4000)return res.status(400).json({ok:false,message:'Enter a valid URL.'});return res.status(200).json({ok:true,result:await check(data.url)});}catch{return res.status(400).json({ok:false,message:'Invalid request.'});}
};
module.exports.check=check;module.exports.publicIp=publicIp;module.exports.normalize=normalize;
