// Bordes fluidos: cada sección recorta su borde superior con una curva que cambia con el scroll.
(()=>{
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const blocks=[...document.querySelectorAll('main>section,footer')];
// Alturas (0 arriba, 1 abajo) al inicio (a) y al final (b) de cada tipo de curva
const shapes=[
  {a:{l:.85,c1:.95,c2:.75,m:.55,x:.42,c4:0,r:.25},b:{l:.3,c1:0,c2:.15,m:.55,x:.6,c4:1,r:.7}},
  {a:{l:.2,c1:.05,c2:.2,m:.5,x:.62,c4:.95,r:.8},b:{l:.75,c1:1,c2:.85,m:.45,x:.38,c4:.05,r:.15}},
  {a:{l:.6,c1:.1,c2:0,m:.3,x:.34,c4:.9,r:.45},b:{l:.4,c1:.9,c2:1,m:.7,x:.56,c4:.05,r:.55}}
];
const edges=blocks.slice(1).map((el,i)=>{
  el.classList.add('edge');blocks[i].classList.add('under');
  return {el,s:shapes[i%shapes.length],last:''};
});
function shape({el,s,last},edge){
  const w=el.offsetWidth,h=el.offsetHeight,top=el.getBoundingClientRect().top;
  // 0 cuando el borde asoma por abajo, 1 al llegar bajo la cabecera
  let p=calm?.5:Math.max(0,Math.min(1,(innerHeight-top)/(innerHeight-80)));
  p=p*p*(3-2*p);
  const v=k=>s.a[k]+(s.b[k]-s.a[k])*p, swell=Math.sin(p*Math.PI)*.18;
  const H=edge, Y=n=>(Math.max(0,Math.min(1,n))*H).toFixed(1), X=n=>(n*w).toFixed(1);
  const x=v('x'),m=v('m'),c2=v('c2')-swell,a=x*.45,b=(1-x)*.45;
  const slope=(m-c2)/a; // misma tangente a ambos lados: sin picos
  const d=`path("M0 ${Y(v('l'))}C${X(x*.35)} ${Y(v('c1')+swell)} ${X(x-a)} ${Y(c2)} ${X(x)} ${Y(m)}C${X(x+b)} ${Y(m+slope*b)} ${X(1-(1-x)*.3)} ${Y(v('c4')-swell)} ${w} ${Y(v('r'))}L${w} ${h+2}L0 ${h+2}Z")`;
  return d;
}
let queued=false;
function paint(){
  queued=false;
  const edge=Math.max(56,Math.min(150,innerWidth*.11));
  edges.forEach(e=>{
    const r=e.el.getBoundingClientRect();
    if(r.bottom<-200||r.top>innerHeight+200)return;
    const d=shape(e,edge);
    if(d!==e.last){e.el.style.clipPath=d;e.last=d}
  });
}
const ask=()=>{if(!queued){queued=true;requestAnimationFrame(paint)}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
const ro=new ResizeObserver(ask);blocks.forEach(b=>ro.observe(b));
paint();
})();
