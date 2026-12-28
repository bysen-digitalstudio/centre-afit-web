const $=s=>document.querySelector(s), texts=[...document.querySelectorAll('[data-es]')].map(el=>[el,el.textContent,el.dataset.es]);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, caTitle=document.title;
const meta=$('meta[name=description]'), caDesc=meta.content;
function setLang(l){
  const es=l==='es';
  texts.forEach(([el,ca,s])=>el.textContent=es?s:ca);
  document.documentElement.lang=l;
  document.title=es?caTitle.replace('Fisioteràpia i benestar a','Fisioterapia y bienestar en').replace('Informació','Información'):caTitle;
  meta.content=es?'Centre AFIT en Viladecans: fisioterapia y bienestar físico.':caDesc;
  $('#lang').textContent=es?'CAT':'ES';
  try{localStorage.setItem('lang',l)}catch(e){}
}
$('#lang').onclick=()=>setLang(document.documentElement.lang==='ca'?'es':'ca');
try{if(localStorage.getItem('lang')==='es')setLang('es')}catch(e){}
const nav=$('header nav'), menu=$('#menu');
const toggle=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
menu.onclick=()=>toggle(!nav.classList.contains('open'));
nav.onclick=()=>toggle(false);
const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
if(!calm&&fine)document.querySelectorAll('.tilt').forEach(c=>{
  c.onpointermove=e=>{const r=c.getBoundingClientRect();c.style.transform=`perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*10}deg)`};
  c.onpointerleave=()=>c.style.transform='';
});
// Sin backend: solo valida. Conectar aquí el envío real.
$('form')?.addEventListener('submit',e=>e.preventDefault());
$('#loadmap')?.addEventListener('click',()=>{$('#map').innerHTML='<iframe title="Mapa" src="https://maps.google.com/maps?q=Carrer+del+Sol+5+bis+Viladecans&output=embed"></iframe>'});
// Anillos que "respiran": geometría 3D proyectada en canvas
const cv=$('#breath');
if(cv){
  const x=cv.getContext('2d');let w,h,mx=0,my=0,seen=true;
  const size=()=>{const d=Math.min(devicePixelRatio,2);w=cv.clientWidth;h=cv.clientHeight;cv.width=w*d;cv.height=h*d;x.setTransform(d,0,0,d,0,0)};
  addEventListener('resize',()=>{size();if(calm)draw(0)});
  if(fine&&!calm)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
  new IntersectionObserver(([e])=>seen=e.isIntersecting).observe(cv);
  function draw(ms){
    const t=ms/1000,wide=w>800,R=Math.min(w,h)*(wide?.3:.34),ax=1+my*.5,ay=t*.12+mx*.8;
    x.clearRect(0,0,w,h);
    for(let i=0;i<22;i++){
      const v=i/22*Math.PI*2;x.beginPath();
      for(let j=0;j<=90;j++){
        const u=j/90*Math.PI*2,r=R*(1+.34*Math.cos(v+u*2+t*.5))*(1+.06*Math.sin(t*.8));
        let X=r*Math.cos(u),Y=r*Math.sin(u),Z=R*.34*Math.sin(v+u*2+t*.5);
        [Y,Z]=[Y*Math.cos(ax)-Z*Math.sin(ax),Y*Math.sin(ax)+Z*Math.cos(ax)];
        X=X*Math.cos(ay*.3)+Z*Math.sin(ay*.3);
        const p=900/(900+Z);
        x.lineTo(w*(wide?.73:.5)+X*p,h*.5+Y*p);
      }
      x.strokeStyle=i%7?'rgba(169,186,160,.45)':'rgba(224,162,126,.9)';x.stroke();
    }
  }
  size();
  let prev=0;const loop=ms=>{requestAnimationFrame(loop);if(seen&&ms-prev>=(fine?15:32)){prev=ms;draw(ms)}};
  calm?draw(0):requestAnimationFrame(loop);
}
