/* app.js · Mariano Campuzano v2
   Reglas de origen anotadas en DESIGN.md. Todo lo "vivo" es mejora progresiva:
   sin JS el contenido esta completo y la pagina se lee entera. */
(function(){
'use strict';
var D=document,root=D.documentElement,FX=window.__fx||{rm:false};
var RM=FX.rm,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
var $=function(s,c){return (c||D).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||D).querySelectorAll(s))};
var G=window.gsap,ST=window.ScrollTrigger;
var CFG={};try{CFG=JSON.parse($('#config').textContent)}catch(e){}
var PH=/^\d{8,15}$/.test(CFG.whatsapp)?CFG.whatsapp:'5493764148342';
/* abre WhatsApp dentro del gesto del usuario (Safari bloquea ventanas abiertas despues de un setTimeout) */
function openWA(t){var a=D.createElement('a');a.href=wa(t);a.target='_blank';a.rel='noopener noreferrer';D.body.appendChild(a);a.click();a.remove()}
/* evita abrir varias pestanas con clics repetidos */
function gate(ms){var t=0;return function(){var n=Date.now();if(n-t<ms)return false;t=n;return true}}
function wa(t){return 'https://wa.me/'+PH+(t?'?text='+encodeURIComponent(t):'')}

/* ---------- enlaces de WhatsApp ---------- */
$$('[data-wa]').forEach(function(a){a.href=wa(a.getAttribute('data-text')||'Hola Mariano, vi tu sitio y quiero consultar por un proyecto.');a.target='_blank';a.rel='noopener noreferrer'});

/* ---------- smooth scroll (solo puntero fino y sin reduced motion) ---------- */
var lenis=null;
if(window.Lenis&&G&&ST&&!RM&&FINE){
  lenis=new Lenis({duration:1.05,easing:function(t){return 1-Math.pow(1-t,4)},smoothWheel:true});
  lenis.on('scroll',ST.update);G.ticker.add(function(t){lenis.raf(t*1000)});G.ticker.lagSmoothing(0);
}
if(G&&ST)G.registerPlugin(ST);
$$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
  var id=a.getAttribute('href');if(id.length<2)return;var t=$(id);if(!t)return;
  e.preventDefault();closeMenu();
  if(window.__revealCase)window.__revealCase(t);
  if(lenis)lenis.scrollTo(t,{offset:-64,duration:1.4});else t.scrollIntoView({behavior:RM?'auto':'smooth'});
  history.replaceState(null,'',id);
})});

/* ---------- menu movil ---------- */
var burger=$('.burger'),menu=$('#menu');
var behind=[$('#main'),$('.foot'),$('.fab')];
function inert(on){behind.forEach(function(el){if(el){if(on)el.setAttribute('inert','');else el.removeAttribute('inert')}})}
function i18t(s){return window.__i18n&&window.__i18n.t?window.__i18n.t(s):s}
function closeMenu(focusBurger){if(!menu||!menu.classList.contains('open'))return;menu.classList.remove('open');menu.hidden=true;burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label',i18t('Abrir menú'));if(lenis)lenis.start();root.style.overflow='';inert(false);if(focusBurger===true)burger.focus()}
if(burger)burger.addEventListener('click',function(){
  var o=!menu.classList.contains('open');
  if(!o){closeMenu();return}
  menu.hidden=false;menu.classList.add('open');burger.setAttribute('aria-expanded','true');burger.setAttribute('aria-label',i18t('Cerrar menú'));if(lenis)lenis.stop();root.style.overflow='hidden';inert(true);
  var first=$('a',menu);if(first)first.focus({preventScroll:true});
});
D.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu(true)});
matchMedia('(min-width:1081px)').addEventListener('change',function(m){if(m.matches)closeMenu()});

/* ---------- header, progreso, nav activa, fab ---------- */
var hdr=$('.hdr'),prog=$('.prog'),fab=$('.fab'),contact=$('#contacto');
var docH=0;function measureDoc(){docH=root.scrollHeight-innerHeight}measureDoc();
addEventListener('resize',measureDoc,{passive:true});if('ResizeObserver' in window)new ResizeObserver(measureDoc).observe(D.body);
function onScroll(){
  var y=window.scrollY,h=docH;
  hdr.classList.toggle('sc',y>24);
  prog.style.transform='scaleX('+(h>0?y/h:0)+')';
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
if('IntersectionObserver' in window){
  var links=$$('.nav a.l');
  var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var id='#'+e.target.id;links.forEach(function(l){l.setAttribute('aria-current',l.getAttribute('href')===id?'true':'false')})}})},{rootMargin:'-45% 0px -50% 0px'});
  ['perfil','codigo','trabajos','portfolio','sitios','servicios','diagnostico','propuestas','faq','reclutadores'].forEach(function(id){var s=D.getElementById(id);if(s)so.observe(s)});
  /* el fab se oculta en el hero (tapa la demo y ya hay boton de WhatsApp) y en contacto */
  var heroEl=$('.hero'),inHero=false,inContact=false;
  function fabSync(){fab.classList.toggle('hide',inHero||inContact)}
  if(contact&&fab)new IntersectionObserver(function(e){inContact=e[0].isIntersecting;fabSync()},{threshold:.25}).observe(contact);
  if(heroEl&&fab)new IntersectionObserver(function(e){inHero=e[0].intersectionRatio>.35;fabSync()},{threshold:[0,.35,.6]}).observe(heroEl);
}

/* ---------- reloj y año ---------- */
(function(){
  var c=$('#clock');if(c){var f,o={hour:'2-digit',minute:'2-digit',hour12:false,timeZone:CFG.tz||'America/Argentina/Cordoba'};try{f=new Intl.DateTimeFormat('es-AR',o)}catch(e){o.timeZone='America/Argentina/Cordoba';f=new Intl.DateTimeFormat('es-AR',o)}var u=function(){c.textContent=f.format(new Date())};u();setInterval(u,20000)}
  var y=$('#yr');if(y)y.textContent=new Date().getFullYear();
})();

/* ---------- texto: separar en letras / palabras ---------- */
function srText(el,t){var s=D.createElement('span');s.className='sr';s.textContent=t;el.appendChild(s)}
function dotted(s,w){if(/\.$/.test(w)){s.textContent=w.slice(0,-1);var d=D.createElement('span');d.className='dot';d.textContent='.';s.appendChild(d)}else s.textContent=w}
function words(el){
  var full=el.textContent.trim(),txt=full.split(/\s+/),i=0;el.textContent='';el.setAttribute('aria-label',full);srText(el,full);
  txt.forEach(function(w,k){var o=D.createElement('span');o.className='w';o.setAttribute('aria-hidden','true');var s=D.createElement('span');dotted(s,w);o.appendChild(s);o.style.setProperty('--i',i++);el.appendChild(o);if(k<txt.length-1)el.appendChild(D.createTextNode(' '))});
}
function chars(el,start){
  var out=[],i=start||0;
  var targets=$$('.ln',el);if(!targets.length)targets=[el];
  var full=targets.map(function(t){return t.textContent.trim()}).join(' ');
  el.setAttribute('aria-label',full);
  if(targets[0]!==el)srText(el,full);
  targets.forEach(function(t){
    var parts=t.textContent.split(' ');t.setAttribute('aria-hidden','true');t.textContent='';
    parts.forEach(function(w,k){var wd=D.createElement('span');wd.className='wd';
      w.split('').forEach(function(c){var s=D.createElement('span');s.className='ch'+(c==='.'?' dot':'');s.textContent=c;s.style.setProperty('--i',i++);wd.appendChild(s);out.push(s)});
      t.appendChild(wd);if(k<parts.length-1)t.appendChild(D.createTextNode(' '))});
  });
  return out;
}
$$('[data-fx="rise"],[data-fx="weight"]').forEach(words);

/* ---------- tipografia cinetica: el peso responde al puntero y a una ola idle ---------- */
function kinetic(el,chs,o){
  var base=o.base,peak=o.peak,sig=o.sigma||150,cur=chs.map(function(){return base}),cx=[],cy=[],px=-9999,py=-9999,run=false,virt=null,vis=false,stamp=0;
  function measure(){cx=[];cy=[];chs.forEach(function(c){var b=c.getBoundingClientRect();cx.push(b.left+b.width/2);cy.push(b.top+b.height/2)})}
  function step(now){
    var x=virt?virt.x:px,y=virt?virt.y:py,moving=false;
    for(var i=0;i<chs.length;i++){
      var dx=cx[i]-x,dy=cy[i]-y,tg=base+(peak-base)*Math.exp(-(dx*dx+dy*dy)/(2*sig*sig));
      var n=cur[i]+(tg-cur[i])*.16;if(Math.abs(n-cur[i])>.4){moving=true}cur[i]=n;
      chs[i].style.setProperty('--w',n.toFixed(0));
      if(o.color)chs[i].style.setProperty('--k',Math.max(0,(n-base)/(peak-base)).toFixed(2));
    }
    if(moving||virt){requestAnimationFrame(step)}else run=false;
  }
  function kick(){if(!run){run=true;measure();requestAnimationFrame(step)}}
  var host=o.host||el;
  if(FINE){host.addEventListener('pointermove',function(e){px=e.clientX;py=e.clientY;if(!run||performance.now()-stamp>600){measure();stamp=performance.now()}kick()},{passive:true});
    host.addEventListener('pointerleave',function(){px=py=-9999;kick()},{passive:true})}
  new IntersectionObserver(function(e){vis=e[0].isIntersecting},{threshold:.1}).observe(el);
  return {sweep:function(ms){
    if(RM||!vis||virt)return;measure();var r=el.getBoundingClientRect(),t0=performance.now();
    virt={x:r.left-80,y:r.top+r.height/2};kick();
    (function mv(n){var k=Math.min(1,(n-t0)/ms);virt.x=r.left-80+(r.width+160)*(1-Math.pow(1-k,2));if(k<1)requestAnimationFrame(mv);else{virt=null;kick()}})(t0);
  }};
}

/* ---------- entradas con variantes (no el mismo fade en todo) ---------- */
var revEls=$$('.rv,.rv-l,.rv-c,.rv-3d,[data-fx]');
var groups=new Map();
revEls.forEach(function(el){var par=el.parentElement;if(!groups.has(par))groups.set(par,[]);groups.get(par).push(el)});
groups.forEach(function(arr){if(arr.length>1)arr.forEach(function(el,i){if(!el.dataset.d)el.style.setProperty('--d',(Math.min(i,6)*70)+'ms')})});
$$('[data-d]').forEach(function(el){el.style.setProperty('--d',(parseInt(el.dataset.d,10)*90)+'ms')});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'100000px 0px -4% 0px',threshold:0}); /* margen superior enorme: lo que quedo arriba (saltos con el menu) tambien se revela */
/* los elementos con clip-path no se pueden observar con IntersectionObserver (el recorte los vuelve invisibles): se revisan por scroll */
var clipEls=[];
revEls.forEach(function(el){if(el.classList.contains('rv-c')||el.getAttribute('data-fx')==='wipe')clipEls.push(el);else io.observe(el)});
function checkClip(){var vh=innerHeight;clipEls=clipEls.filter(function(el){var r=el.getBoundingClientRect();if(r.top<vh*.92){el.classList.add('in');return false}return true});if(!clipEls.length){removeEventListener('scroll',checkClip);removeEventListener('resize',checkClip)}}
addEventListener('scroll',checkClip,{passive:true});addEventListener('resize',checkClip);checkClip();

/* ---------- hero: letras + ola + interfaz viva ---------- */
var h1=$('.hero h1'),kin=null;
if(h1){var hc=chars(h1,0);kin=kinetic(h1,hc,{base:600,peak:800,sigma:140,host:$('.hero')})}
requestAnimationFrame(function(){requestAnimationFrame(function(){root.classList.add('ready');try{sessionStorage.setItem('mc-seen','1')}catch(e){}if(kin&&!RM){setTimeout(function(){kin.sweep(1500)},1500);setInterval(function(){kin.sweep(1500)},9000)}})});

/* topo (WebGL con fallback 2D) */
if(window.Topo){
  var th=$('#topo-hero');if(th)window.Topo(th,{host:th.parentElement});
  var tc=$('#topo-contact');
  if(tc)new IntersectionObserver(function(e,ob){if(e[0].isIntersecting){window.Topo(tc,{host:tc.parentElement});ob.disconnect()}},{rootMargin:'400px'}).observe(tc);
}

/* stage: boceto -> diseño -> codigo -> en linea, con el chat */
(function(){
  var st=$('#stage');if(!st||!G)return;
  var fls=$$('.fl',st),scan=$('.scan',st),live=$('.live',st),bubs=$$('.bub',st),typ=$('.typing',st),steps=$$('#steps-b li');
  function setStep(i){steps.forEach(function(s,k){s.classList.toggle('on',k===i)})}
  if(RM){setStep(3);return}
  var tl=G.timeline({repeat:-1,repeatDelay:2.2,paused:true,defaults:{ease:'power3.out'}});
  tl.set(fls,{scaleX:0,opacity:.4}).set(bubs,{autoAlpha:0,y:10}).set(typ,{display:'none'}).set(live,{autoAlpha:0,scale:.9}).set(scan,{autoAlpha:0,top:0})
    .add(function(){setStep(0)},0)
    .to(fls,{scaleX:1,duration:.7,stagger:.04},.2)
    .add(function(){setStep(1)},1.5)
    .to(fls,{opacity:1,duration:.6,stagger:.03,ease:'power2.out'},1.5)
    .add(function(){setStep(2)},2.7)
    .to(scan,{autoAlpha:1,duration:.15},2.7).to(scan,{top:'100%',duration:1.3,ease:'power1.inOut'},2.7).to(scan,{autoAlpha:0,duration:.2},4)
    .add(function(){setStep(3)},4.1)
    .to(live,{autoAlpha:1,scale:1,duration:.5,ease:'back.out(2)'},4.1)
    .to(bubs[0],{autoAlpha:1,y:0,duration:.45},4.5)
    .to(bubs[1],{autoAlpha:1,y:0,duration:.45},5.4)
    .to(bubs[2],{autoAlpha:1,y:0,duration:.45},6.3)
    .set(typ,{display:'flex'},6.9).set(typ,{display:'none'},7.6)
    .to(bubs[3],{autoAlpha:1,y:0,duration:.45},7.6);
  new IntersectionObserver(function(e){e[0].isIntersecting?tl.play():tl.pause()},{threshold:.15}).observe(st);
  /* tilt 3D + capas con distinta profundidad (Emil: 3D para profundidad, solo transform) */
  if(FINE){
    var inn=$('.st-in',st),br=$('.browser',st),ph=$('.phone',st);
    var rx=G.quickTo(inn,'rotationX',{duration:.8,ease:'power3.out'}),ry=G.quickTo(inn,'rotationY',{duration:.8,ease:'power3.out'});
    var bx=G.quickTo(br,'x',{duration:.9,ease:'power3.out'}),px=G.quickTo(ph,'x',{duration:.9,ease:'power3.out'}),py=G.quickTo(ph,'y',{duration:.9,ease:'power3.out'});
    var hero=$('.hero');
    hero.addEventListener('pointermove',function(e){var b=st.getBoundingClientRect(),nx=(e.clientX-(b.left+b.width/2))/innerWidth,ny=(e.clientY-(b.top+b.height/2))/innerHeight;ry(nx*14);rx(-ny*10);bx(-nx*22);px(nx*34);py(ny*20)},{passive:true});
    hero.addEventListener('pointerleave',function(){ry(0);rx(0);bx(0);px(0);py(0)});
  }
})();

/* ---------- banda cinetica: se mueve solo con el scroll ---------- */
if(G&&ST&&!RM){
  $$('[data-band]').forEach(function(r){var d=parseInt(r.dataset.band,10);
    G.fromTo(r,{xPercent:d<0?6:-48},{xPercent:d<0?-48:6,ease:'none',scrollTrigger:{trigger:r.parentElement,start:'top bottom',end:'bottom top',scrub:.7}})});
}

/* ---------- capitulos: viñeta fijada (solo >900px) ---------- */
(function(){
  var pin=$('#pin'),chs=$$('.chap');if(!pin||!chs.length)return;
  var mq=matchMedia('(min-width:901px)'),vs=[];
  chs.forEach(function(c,i){var v=D.createElement('div');v.className='v'+(i===0?' on':'');var cl=$('.vig',c).cloneNode(true);v.appendChild(cl);pin.appendChild(v);vs.push(v)});
  function set(){root.classList.toggle('pinned',mq.matches)}
  set();mq.addEventListener('change',set);
  var cur=0;
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=chs.indexOf(e.target);if(i===cur)return;cur=i;chs.forEach(function(c,k){c.classList.toggle('act',k===i);vs[k].classList.toggle('on',k===i)})}})},{rootMargin:'-45% 0px -45% 0px'});
  chs.forEach(function(c){o.observe(c)});
})();

/* ---------- rubros: tabs accesibles con revelado por clip-path ---------- */
(function(){
  var tabs=$$('.tab'),panels=$$('.panel');if(!tabs.length)return;
  function sel(i,focus){
    tabs.forEach(function(t,k){t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1});
    panels.forEach(function(p,k){var show=k===i;if(show&&p.hidden){p.hidden=false;if(!RM&&p.animate){p.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:420,easing:'cubic-bezier(.32,.72,0,1)'});$$('.pcols>div',p).forEach(function(c,n){c.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:480,delay:120+n*60,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'})})}}else if(!show)p.hidden=true});
    if(focus)tabs[i].focus();
  }
  panels.forEach(function(p,k){if(k)p.hidden=true});
  tabs.forEach(function(t,i){t.addEventListener('click',function(){sel(i)});t.addEventListener('keydown',function(e){
    var n=i;if(e.key==='ArrowDown'||e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;
    e.preventDefault();sel(n,true)})});
})();

/* ---------- antes / despues con resorte (interrumpible) ---------- */
(function(){
  var ba=$('#ba');if(!ba)return;var inp=$('input',ba),cur=50,tg=50,raf=0;
  function loop(){var d=tg-cur;if(Math.abs(d)<.05){cur=tg;ba.style.setProperty('--pos',cur+'%');raf=0;return}cur+=d*.2;ba.style.setProperty('--pos',cur.toFixed(2)+'%');raf=requestAnimationFrame(loop)}
  function go(v){tg=v;if(RM){cur=v;ba.style.setProperty('--pos',v+'%');return}if(!raf)raf=requestAnimationFrame(loop)}
  inp.addEventListener('input',function(){go(+inp.value)});
  ba.addEventListener('pointerdown',function(){ba.classList.add('drag')});
  ['pointerup','pointercancel'].forEach(function(ev){addEventListener(ev,function(){ba.classList.remove('drag')})});
  /* invitacion: un barrido corto la primera vez que entra a pantalla */
  if(!RM)new IntersectionObserver(function(e,ob){if(e[0].isIntersecting){ob.disconnect();setTimeout(function(){go(18);setTimeout(function(){go(82);setTimeout(function(){go(50);inp.value=50},650)},650)},500)}},{threshold:.6}).observe(ba);
})();

/* ---------- parallax + trazo del monograma (scroll scrub) ---------- */
if(G&&ST&&!RM){
  var pth=$('.mono .pth');
  if(pth)G.fromTo(pth,{strokeDashoffset:1},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.mono',start:'top 85%',end:'center 45%',scrub:.5}});
  $$('.sp-in h3').forEach(function(h){G.fromTo(h,{y:30},{y:-30,ease:'none',scrollTrigger:{trigger:h.closest('.stage-p'),start:'top bottom',end:'bottom top',scrub:.5}})});
}

/* ---------- palabra final cinetica ---------- */
(function(){
  var w=$('#word');if(!w)return;var cs=chars(w,0);kinetic(w,cs,{base:500,peak:800,sigma:170,color:true,host:w.parentElement});
})();

/* ---------- armá tu consulta: resumen para el diagnostico (sin precios) ---------- */
(function(){
  var f=$('#rango');if(!f)return;
  var res=$('#result'),txt=$('#rango-text'),cta=$('#rango-cta'),state={rubro:'',need:'',x:[]},busy=0;
  var LAB={web1:'Una web de una página',web2:'Un sitio de varias secciones',tienda:'Una tienda o catálogo',bot:'Un asistente de WhatsApp',voz:'Recepción y turnos 24/7',app:'Automatizar procesos o un panel',nose:'Todavía no sé'};
  var XL={extraBot:'Asistente de WhatsApp',extraCatalogo:'Catálogo con carrito',extraAnim:'Animaciones a medida',mant:'Mantenimiento mensual'};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function rules(){
    var n=state.need;
    $$('input[name="x"]',f).forEach(function(i){var off=false;
      if(i.value==='extraBot'&&n==='bot')off=true;
      if(i.value==='extraCatalogo'&&(n==='tienda'||n==='bot'||n==='voz'||n==='app'))off=true;
      if(i.value==='extraAnim'&&(n==='bot'||n==='voz'||n==='app'))off=true;
      if(i.value==='mant'&&(n==='bot'||n==='voz'||n==='app'))off=true;
      i.disabled=off;if(off&&i.checked){i.checked=false;state.x=state.x.filter(function(v){return v!==i.value})}});
  }
  function render(){
    res.setAttribute('aria-busy','false');
    var parts=['Hola Mariano, quiero el diagnóstico gratis.'];
    if(state.rubro)parts.push('Rubro: '+state.rubro);
    if(state.need)parts.push('Necesito: '+LAB[state.need]);
    if(state.x.length)parts.push('Sumaría: '+state.x.map(function(k){return XL[k]}).join(', '));
    txt.value=parts.join('\n');
    if(!state.need){res.innerHTML='<p class="empty">Elegí qué necesitás y armo el resumen para que me lo envíes.</p>';cta.textContent='Pedir diagnóstico por WhatsApp';return}
    var html='<p class="rl">Tu consulta</p>';
    if(state.need==='nose'){
      html+='<p class="sum">Lo definimos juntos</p><p class="nt">No hace falta tenerlo claro: en el diagnóstico vemos cómo trabajás y qué conviene hacer primero.</p>';
    }else{
      html+='<p class="sum">'+esc(LAB[state.need])+'</p>';
      if(state.x.length)html+='<p class="ex">Sumarías: '+esc(state.x.map(function(k){return XL[k]}).join(', '))+'</p>';
      html+='<p class="nt">Con esto preparo una propuesta a medida, con alcance, plazos e inversión por escrito. Sin compromiso.</p>';
    }
    if(state.rubro)html+='<p class="rb">Rubro: '+esc(state.rubro)+'</p>';
    res.innerHTML=html;
    var sum=$('.sum',res);if(sum&&G&&!RM)G.fromTo(sum,{y:10,opacity:0},{y:0,opacity:1,duration:.5,ease:'expo.out'});
    cta.textContent='Pedir diagnóstico con este resumen';
  }
  f.addEventListener('change',function(e){
    var t=e.target;
    if(t.name==='rubro')state.rubro=t.value;
    if(t.name==='need'){state.need=t.value;rules()}
    if(t.name==='x'){state.x=$$('input[name="x"]:checked',f).map(function(i){return i.value})}
    res.setAttribute('aria-busy','true');clearTimeout(busy);busy=setTimeout(render,RM?0:240);
  });
  var once=gate(1500);
  f.addEventListener('submit',function(e){e.preventDefault();clearTimeout(busy);render();if(once())openWA(txt.value)});
  render();
})();

/* ---------- bento: el borde y el fondo se iluminan donde esta el puntero ---------- */
(function(){
  var cards=$$('.glow');if(!cards.length)return;
  cards.forEach(function(c){
    c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
  });
  var lab=$('.lab');if(!lab||RM)return;
  // el aura sigue al puntero con retardo dentro de la seccion
  var aura=$('.lab-aura',lab),tx=0,ty=0,cx=0,cy=0,raf=0;
  function step(){cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;aura.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0)';raf=Math.abs(tx-cx)+Math.abs(ty-cy)>.5?requestAnimationFrame(step):0}
  lab.addEventListener('pointermove',function(e){var r=lab.getBoundingClientRect();tx=(e.clientX-r.left-r.width/2)*.12;ty=(e.clientY-r.top-r.height/2)*.12;if(!raf)raf=requestAnimationFrame(step)});
})();

/* ---------- formulario de contacto: validacion + 4 estados ---------- */
(function(){
  var f=$('#form');if(!f)return;
  var nom=$('#f-nombre'),tipo=$('#f-tipo'),msg=$('#f-msg'),eN=$('#e-nombre'),eM=$('#e-msg'),ok=$('#f-ok'),bad=$('#f-bad'),prev=$('#f-prev'),link=$('#f-link'),link2=$('#f-link2'),btn=$('#f-btn'),copy=$('#f-copy');
  var once=gate(1500);
  function clear(){[ok,bad].forEach(function(x){x.classList.remove('show')});[nom,msg].forEach(function(i){i.removeAttribute('aria-invalid')});eN.textContent='';eM.textContent=''}
  msg.addEventListener('input',function(){if(msg.getAttribute('aria-invalid')){msg.removeAttribute('aria-invalid');eM.textContent=''}});
  nom.addEventListener('input',function(){nom.removeAttribute('aria-invalid');eN.textContent=''});
  f.addEventListener('submit',function(e){
    e.preventDefault();clear();
    var n=nom.value.trim(),m=msg.value.trim(),bad1=null;
    if(n.length>0&&n.length<2){nom.setAttribute('aria-invalid','true');eN.textContent='Escribí al menos 2 letras o dejalo vacío.';bad1=bad1||nom}
    if(m.length<10){msg.setAttribute('aria-invalid','true');eM.textContent=m.length?'Contame un poco más (mínimo 10 caracteres).':'Escribí tu mensaje para poder enviarlo.';bad1=bad1||msg}
    if(bad1){bad1.focus();return}
    var text=(n?'Hola Mariano, soy '+n+'. ':'Hola Mariano. ')+'Necesito: '+tipo.value+'.\n\n'+m;
    link.href=wa(text);link2.href=wa(text);prev.textContent=text;
    if(navigator.onLine===false){bad.classList.add('show');bad.focus();return}
    if(!once())return;
    openWA(text);
    f.classList.add('sending');btn.textContent='Abriendo WhatsApp…';
    setTimeout(function(){f.classList.remove('sending');btn.textContent='Enviar por WhatsApp';ok.classList.add('show');ok.focus({preventScroll:false})},RM?0:450);
  });
  if(copy)copy.addEventListener('click',function(){
    var t=prev.textContent;var done=function(s){copy.textContent=s?'Copiado':'No se pudo copiar';setTimeout(function(){copy.textContent='Copiar mensaje'},1800)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(false)});else done(false);
  });
})();

/* ---------- cursor + imanes (solo puntero fino) ---------- */
if(FINE&&!RM){
  var cur=$('.cur');
  if(cur){
    root.classList.add('cursor-on');var ci=$('i',cur),x=innerWidth/2,y=innerHeight/2,cx=x,cy=y;
    var on=false;
    function tick(){cx+=(x-cx)*.22;cy+=(y-cy)*.22;cur.style.transform='translate('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px)';if(Math.abs(x-cx)+Math.abs(y-cy)>.2)requestAnimationFrame(tick);else on=false}
    addEventListener('pointermove',function(e){x=e.clientX;y=e.clientY;if(!on){on=true;requestAnimationFrame(tick)}},{passive:true});
    D.addEventListener('pointerover',function(e){
      var d=e.target.closest&&e.target.closest('[data-cursor]');
      if(d){ci.textContent=d.getAttribute('data-cursor');cur.classList.add('big');cur.classList.remove('link');return}
      cur.classList.remove('big');ci.textContent='';
      cur.classList.toggle('link',!!(e.target.closest&&e.target.closest('a,button,summary,label')));
    });
  }
  if(G)$$('[data-mag]').forEach(function(b){
    var qx=G.quickTo(b,'x',{duration:.6,ease:'power3.out'}),qy=G.quickTo(b,'y',{duration:.6,ease:'power3.out'});
    b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();qx((e.clientX-(r.left+r.width/2))*.28);qy((e.clientY-(r.top+r.height/2))*.4)});
    b.addEventListener('pointerleave',function(){qx(0);qy(0)});
  });
}
/* ---------- filtro por rubro, buscador y plegado de casos en #trabajos (sin borrar ninguno) ---------- */
(function(){
  var sec=$('#trabajos');if(!sec)return;
  var cards=$$('article.case',sec);if(cards.length<10)return;
  var tabs=$$('.case-tab',sec),countEl=$('#case-count'),moreWrap=$('#case-more'),moreBtn=$('#case-more-btn');
  var searchEl=$('#case-search'),emptyEl=$('#case-empty'),clearBtn=$('#case-clear');
  var FEATURED={
    'p-clara-recepcion-24-7':1,'p-whatsapp-doctor':1,'p-multisede-inbox-ia':1,
    'p-sofia-legal-intake':1,'p-lexnotaria-iuris':1,'p-mesaviva-multilocal':1,
    'p-m3dina-impresiones-web-con-panel-de-administracion':1,
    'p-zein':1,'p-flowforge':1,'p-atendia':1,'p-bot-amin':1
  };
  var HEALTH={
    'p-clara-recepcion-24-7':1,'p-clinicaflow-os':1,'p-multisede-inbox-ia':1,
    'p-polizaflow':1,'p-agenda-de-pacientes':1,'p-glosario-clinica':1,
    'p-embudo-comentario-cita':1,'p-calculadora-llamadas-perdidas':1
  };
  var LEGAL={
    'p-lexnotaria-iuris':1,'p-sofia-legal-intake':1,'p-officeskill-studio':1,
    'p-zein':1,'p-doculector':1,'p-diagnostico-financiero-pyme':1,
    'p-conciliacion-de-cuentas':1,'p-documentacion-normativa':1,'p-seguimiento-de-operaciones':1
  };
  var SALES={
    'p-whatsapp-doctor':1,'p-matias-media-buyer':1,'p-studiosintetico-ia':1,
    'p-suite-asistentes-b2b':1,'p-bot-amin':1,'p-calificador-de-leads':1,
    'p-sprint-cierre-comercial':1,'p-auditoria-procesos-ia':1,'p-revisor-de-mensajes':1,
    'p-calificacion-de-prospectos':1,'p-atendia':1,'p-calculadora-llamadas-perdidas':1
  };
  var COMMERCE={
    'p-mesaviva-multilocal':1,'p-obercell':1,'p-obermates':1,'p-m3dina-studio-3d':1,
    'p-m3dina-impresiones-web-con-panel-de-administracion':1,'p-llego':1,
    'p-sala-de-prensa-hotelera':1,'p-alertas-inmobiliarias-ia':1,'p-control-de-stock':1,
    'p-gestion-de-importaciones':1,'p-iglesia-el-faro-sitio-web-con-pagina-de-la-fundacion':1
  };
  function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
  var buckets=cards.map(function(el){
    var id=el.id||'',tagEl=$('.case-tag',el),tag=tagEl?tagEl.textContent.trim().toLowerCase():'';
    var hasBa=!!$('#ba',el);
    var isClient=hasBa||/cliente|client/.test(tag);
    var isFlag=/estrella|flagship|punta|infraestructura/.test(tag);
    var isFeat=!!FEATURED[id]||hasBa||el.classList.contains('case--hab')||(!id&&isClient);
    var isCommerce=!!COMMERCE[id]||hasBa||el.classList.contains('case--hab')||(!id&&isClient);
    var hay=norm(el.textContent);
    return {el:el,feat:isFeat,client:isClient,health:!!HEALTH[id],legal:!!LEGAL[id],sales:!!SALES[id],commerce:isCommerce,flag:isFlag,hay:hay};
  });
  var active='feat',query='';
  function lang(){return window.__i18n&&window.__i18n.get?window.__i18n.get():'es'}
  function labelCount(shown,total){
    var lg=lang();
    if(lg==='en')return 'Showing '+shown+' of '+total+' cases';
    if(lg==='it')return 'Mostrati '+shown+' di '+total+' casi';
    return 'Mostrando '+shown+' de '+total+' casos';
  }
  function syncDynamicTotals(){
    var n=cards.length,lg=lang();
    var allTab=tabs.filter(function(t){return t.getAttribute('data-cfilter')==='all'})[0];
    if(allTab)allTab.textContent=(lg==='en'?'Show all (':lg==='it'?'Vedi tutti (':'Ver todos (')+n+')';
    if(moreBtn)moreBtn.textContent=(lg==='en'?'Show all '+n+' case studies':lg==='it'?'Mostra tutti i '+n+' casi completi':'Ver los '+n+' casos completos');
  }
  function apply(mode){
    active=mode;
    var q=norm(query).trim();
    var shown=0;
    buckets.forEach(function(b){
      var catOk=q?true:(mode==='all'||(mode==='feat'&&b.feat)||(mode==='client'&&b.client)||(mode==='health'&&b.health)||(mode==='legal'&&b.legal)||(mode==='sales'&&b.sales)||(mode==='commerce'&&b.commerce)||(mode==='flag'&&b.flag));
      var qOk=!q||b.hay.indexOf(q)!==-1;
      var ok=catOk&&qOk;
      b.el.classList.toggle('case--folded',!ok);
      b.el.classList.remove('case--first');
      if(ok){
        if(shown===0)b.el.classList.add('case--first');
        shown++;
        $$('.rv,.rv-l,.rv-c,.rv-3d',b.el).forEach(function(n){n.classList.add('in')});
      }
    });
    tabs.forEach(function(t){t.setAttribute('aria-pressed',String(!q&&t.getAttribute('data-cfilter')===mode))});
    syncDynamicTotals();
    if(countEl)countEl.textContent=labelCount(shown,cards.length);
    if(emptyEl)emptyEl.hidden=(shown>0);
    if(moreWrap)moreWrap.hidden=(!!q||mode==='all'||shown===cards.length);
    measureDoc();
    if(ST)ST.refresh();
  }
  tabs.forEach(function(t){t.addEventListener('click',function(){if(searchEl){searchEl.value='';query=''}apply(t.getAttribute('data-cfilter')||'feat')})});
  if(searchEl)searchEl.addEventListener('input',function(){query=searchEl.value||'';apply(active)});
  if(clearBtn)clearBtn.addEventListener('click',function(){if(searchEl)searchEl.value='';query='';apply('all')});
  if(moreBtn)moreBtn.addEventListener('click',function(){if(searchEl){searchEl.value='';query=''}apply('all')});
  $$('.lng button').forEach(function(b){b.addEventListener('click',function(){setTimeout(function(){apply(active)},60)})});
  window.__revealCase=function(target){
    var c=target&&target.closest?target.closest('article.case'):null;
    if(c&&c.classList.contains('case--folded')){if(searchEl){searchEl.value='';query=''}apply('all')}
  };
  apply('feat');
  if(location.hash&&location.hash.length>1){
    var hTarget=null;try{hTarget=$(location.hash)}catch(e){}
    if(hTarget)window.__revealCase(hTarget);
  }
})();

if(ST&&D.fonts&&D.fonts.ready)D.fonts.ready.then(function(){ST.refresh()});
window.__appOk=true;
/* seguridad: si algo tarda, el contenido igual aparece */
setTimeout(function(){root.classList.add('ready')},1500);
})();

/* antes / despues: el rediseño se reproduce solo mientras esta en pantalla */
(function(){
  var vs=document.querySelectorAll('#ba-vid,video[data-auto]');if(!vs.length)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  function go(v){v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){})}
  if(!('IntersectionObserver' in window)){Array.prototype.forEach.call(vs,go);return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)go(e.target);else e.target.pause()})},{threshold:.25});
  Array.prototype.forEach.call(vs,function(v){io.observe(v)});
})();

/* titulo del hero: se achica solo si una linea no entra en su columna (pasa en EN e IT,
   que tienen frases mas largas). Deja un margen para cuando las letras engordan con el puntero. */
(function(){
  var h=document.querySelector('.hero h1');if(!h)return;
  function fit(){
    h.style.fontSize='';
    var lns=h.querySelectorAll('.ln');if(!lns.length)return;
    var room=h.clientWidth*0.9,need=0;
    Array.prototype.forEach.call(lns,function(l){
      var w=l.querySelectorAll('.wd');if(!w.length){need=Math.max(need,l.scrollWidth);return}
      var a=w[0],z=w[w.length-1];need=Math.max(need,z.offsetLeft+z.offsetWidth-a.offsetLeft);
    });
    if(need>room){var fs=parseFloat(getComputedStyle(h).fontSize);h.style.fontSize=(fs*room/need).toFixed(1)+'px'}
  }
  fit();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  var t;window.addEventListener('resize',function(){clearTimeout(t);t=setTimeout(fit,120)});
})();

/* ---------- enlaces con version en ingles (portfolio, evidencia) e impresion del CV ---------- */
(function(){
  var D=document;
  if((D.documentElement.lang||'es').slice(0,2)!=='es')[].forEach.call(D.querySelectorAll('[data-en]'),function(a){var it=(D.documentElement.lang||'').slice(0,2)==='it'&&a.getAttribute('data-it');a.setAttribute('href',it||a.getAttribute('data-en'))});
  var b=D.querySelector('[data-print-cv]');if(!b)return;
  b.addEventListener('click',function(){D.body.classList.add('print-cv');window.print()});
  window.addEventListener('afterprint',function(){D.body.classList.remove('print-cv')});
})();

/* ---------- reclutadores: selector de puesto, copiar email y enlaces en ingles ---------- */
(function(){
  var D=document,sec=D.getElementById('perfil');if(!sec)return;
  if((D.documentElement.lang||'es').slice(0,2)!=='es')[].forEach.call(sec.querySelectorAll('[data-en]'),function(a){var it=(D.documentElement.lang||'').slice(0,2)==='it'&&a.getAttribute('data-it');a.setAttribute('href',it||a.getAttribute('data-en'))});
  var tabs=[].slice.call(sec.querySelectorAll('[role="tab"]'));
  function pick(t,focus){
    tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on?'true':'false');x.tabIndex=on?0:-1;
      var p=D.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!on});
    if(focus)t.focus();
    if(window.ScrollTrigger)window.ScrollTrigger.refresh();
  }
  if(tabs.length){
    sec.classList.add('js-tabs');pick(tabs[0]);
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){pick(t)});
      t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();pick(tabs[(i+d+tabs.length)%tabs.length],true)});
    });
  }
  var copy=sec.querySelector('[data-copy]');
  if(copy)copy.addEventListener('click',function(){
    var mail=copy.getAttribute('data-copy'),label=copy.getAttribute('data-label')||copy.textContent;
    copy.setAttribute('data-label',label);
    function done(txt){copy.textContent=txt;setTimeout(function(){copy.textContent=label},2600)}
    if(navigator.clipboard)navigator.clipboard.writeText(mail).then(function(){done('Copiado ✓')},function(){done(mail)});else done(mail);
  });
})();
