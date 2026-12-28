// Capa de movimiento: un solo bucle para líneas, parallax y revelados.
(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,
      fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
const sections=[...document.querySelectorAll('main>section,footer')], live=new Set();
let sc=scrollY,cx=-999,cy=-999,mx=0,my=0,sx=0,sy=0,px=-999,py=-999,last=0;

const items=sections.map((el,n)=>{
  const dark=el.matches('.hero,.wood,footer');
  if(el.tagName!=='FOOTER')[1,2].forEach(k=>{const s=document.createElement('span');s.className='shape s'+k;s.setAttribute('aria-hidden','true');el.prepend(s)});
  const cv=document.createElement('canvas');cv.className='flow';cv.setAttribute('aria-hidden','true');el.prepend(cv);
  return {el,cv,x:cv.getContext('2d'),n,w:0,h:0,
    colors:dark?['169,186,160','224,162,126','196,222,196']:['23,58,46','181,111,75','110,140,100'],alpha:dark?.44:.32};
});

function draw(it,t){
  const {x,w,h,el,n}=it,r=el.getBoundingClientRect(),small=w<700,step=small?18:14;
  // p recorre -1..1 mientras la sección cruza la pantalla, sea cual sea su altura
  const top=r.top+(calm?0:scrollY-sc);
  const p=calm?0:Math.max(-1,Math.min(1,(top+r.height/2-innerHeight/2)/((innerHeight+r.height)/2)));
  el.style.setProperty('--p',p.toFixed(3));
  x.clearRect(0,0,w,h);
  if(!el.matches('.philo,#contacte'))return; // ondas solo en dos zonas, muy suaves
  const q=calm?0:sc*.0012, lx=cx-r.left, ly=cy-r.top;
  const base=h*(n%2?.3:.7), count=small?5:9, travel=h*.06;
  for(let z=0;z<3;z++){
    const d=(z+1)/3, dir=z===1?-1:1;              // el plano medio va al revés
    const amp=Math.min(55,h*.08)*d*(1+.55*Math.sin(q*.8+z*2+n));
    const tilt=Math.sin(q*.45+z*2.1+n)*h*.09*dir;
    x.lineWidth=.7+z*.45;
    for(let i=0;i<count;i+=1+(z<2)){
      x.strokeStyle=`rgba(${it.colors[(i+z)%3]},${it.alpha*(.25+d*.3)})`;
      x.beginPath();
      for(let X=-step;X<=w+step;X+=step){
        const u=X/w*Math.PI*2;
        let Y=base+(z-1)*h*.06+dir*p*travel*d+tilt*(u/Math.PI-1)+sy*30*d
          +Math.sin(u*(.8+z*.25)+t*(.2+z*.08)+q*dir*d+i*.19+n)*amp
          +Math.sin(u*2.1-t*.17+i*.31-q*dir*.7)*amp*.35
          +(i-count/2)*10*d*(1+Math.sin(u+t*.3+q*.6));
        if(fine){const dx=X-lx,dy=Y-ly,f=Math.exp(-(dx*dx+dy*dy)/30000);Y+=Math.tanh(dy/30)*f*85*d}
        x.lineTo(X+sx*22*d,Y);
      }
      x.stroke();
    }
  }
}

function size(it){
  const d=Math.min(devicePixelRatio,1.5);it.w=it.el.clientWidth;it.h=it.el.clientHeight;
  it.cv.width=it.w*d;it.cv.height=it.h*d;it.x.setTransform(d,0,0,d,0,0);
  if(calm)draw(it,4);
}
const ro=new ResizeObserver(es=>es.forEach(e=>size(items.find(i=>i.el===e.target))));
items.forEach(i=>ro.observe(i.el));
if(calm)return;

const vis=new IntersectionObserver(es=>es.forEach(e=>{const it=items.find(i=>i.el===e.target);e.isIntersecting?live.add(it):live.delete(it);e.target.classList.toggle('on',e.isIntersecting)}));
items.forEach(i=>vis.observe(i.el));

document.documentElement.classList.add('motion');
const rev=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rev.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('main h2,.services li,.team article,.gallery div,form').forEach((el,i)=>{el.classList.add('reveal');el.style.setProperty('--delay',(i%3)*90+'ms');rev.observe(el)});

if(fine){
  addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;mx=px/innerWidth-.5;my=py/innerHeight-.5},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{px=py=-999;mx=my=0});
  document.querySelectorAll('.btn').forEach(b=>{
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.left-r.width/2)*.12}px ${(e.clientY-r.top-r.height/2)*.2}px`});
    b.addEventListener('pointerleave',()=>b.style.translate='');
  });
}
// requestAnimationFrame se detiene solo con la pestaña oculta
(function loop(ms=0){
  requestAnimationFrame(loop);
  const dt=ms-last;if(dt<(fine?15:32))return;last=ms;
  sx+=(mx-sx)*.05;sy+=(my-sy)*.05;
  const s=document.documentElement.style;s.setProperty('--mx',sx.toFixed(3));s.setProperty('--my',sy.toFixed(3));
  sc+=(scrollY-sc)*(1-Math.exp(-dt/150));
  if(px<-900||cx<-900){cx=px;cy=py}else{cx+=(px-cx)*.14;cy+=(py-cy)*.14}
  live.forEach(it=>draw(it,ms/1000));
})();
})();
