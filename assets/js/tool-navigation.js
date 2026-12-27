(() => {
  const toggle = document.querySelector('.site-header .menu-toggle');
  const nav = document.querySelector('.site-header .primary-nav');
  const header = document.querySelector('.site-header');
  const dropdown = nav?.querySelector('.free-tools-menu');
  if (!toggle || !nav || !header) return;
  function close() { toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-label','Open navigation menu'); nav.classList.remove('open'); document.body.classList.remove('menu-open'); if(dropdown) dropdown.open=false; }
  toggle.addEventListener('click',()=>{if(toggle.getAttribute('aria-expanded')==='true'){close();return;} toggle.setAttribute('aria-expanded','true'); toggle.setAttribute('aria-label','Close navigation menu');nav.classList.add('open');document.body.classList.add('menu-open');});
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',close));
  document.addEventListener('keydown',event=>{if(event.key==='Escape')close();});
  document.addEventListener('click',event=>{if(dropdown&&!dropdown.contains(event.target))dropdown.open=false;});
  window.addEventListener('resize',()=>{if(window.innerWidth>980)close();});
  window.addEventListener('scroll',()=>header.classList.toggle('scrolled',window.scrollY>12),{passive:true});
})();
