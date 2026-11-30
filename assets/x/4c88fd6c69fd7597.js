(function(){
if(window.__bkgMotion)return;window.__bkgMotion=1;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var css=
'@keyframes bkgNavIn{from{opacity:0;transform:translateY(-18px) scale(.98)}to{opacity:1;transform:none}}'+
'@keyframes bkgPageIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}'+
'[data-nav-pill]{animation:bkgNavIn 700ms cubic-bezier(.2,.8,.2,1) both}'+
'[data-root]>*:not(header){animation:bkgPageIn 800ms cubic-bezier(.2,.7,.2,1) 120ms both}'+
'[data-nav-pill] nav a{position:relative;transition:color 200ms ease}'+
'[data-nav-pill] nav a::after{content:"";position:absolute;left:0;right:0;bottom:-5px;height:2px;border-radius:2px;background:#6D5BB8;transform:scaleX(0);transform-origin:left;transition:transform 260ms cubic-bezier(.2,.7,.2,1)}'+
'[data-nav-pill] nav a:hover::after{transform:scaleX(1)}'+
'html[data-theme="dark"] [data-nav-pill] nav a::after{background:#3DF58B}'+
'[data-anim] [data-reveal] img{transition:transform 1100ms cubic-bezier(.2,.7,.2,1),filter 900ms ease;transform:scale(1.035);filter:saturate(.85)}'+
'[data-anim] [data-reveal][data-in] img{transform:none;filter:none}'+
'#bkg-progress{position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:left;transform:scaleX(0);background:#6D5BB8;z-index:60;pointer-events:none}'+
'html[data-theme="dark"] #bkg-progress{background:#3DF58B}';
if(reduce)css=css.replace(/animation:[^;}]+/g,'animation:none');
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
if(reduce)return;

document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-back]');if(!a)return;
try{var r=document.referrer?new URL(document.referrer):null;if(r&&r.origin===location.origin&&/(Home|index)/i.test(decodeURIComponent(r.pathname))&&history.length>1){e.preventDefault();history.back();}}catch(_){}});
addEventListener('pageshow',function(ev){if(ev.persisted){document.querySelectorAll('[data-reveal]').forEach(function(el){el.setAttribute('data-in','')});}});

if(!/(Home|index)/i.test(decodeURIComponent(location.pathname))){
var sx=0,sxT=0,sxDone=false,ind=null;
var goHome=function(){try{var r=document.referrer?new URL(document.referrer):null;if(r&&r.origin===location.origin&&/(Home|index)/i.test(decodeURIComponent(r.pathname))&&history.length>1){history.back();return;}}catch(_){}location.href=(/\.dc\.html$/.test(location.pathname)?'Home.dc.html':'index.html')+(/About/i.test(decodeURIComponent(location.pathname))?'':'#case-studies');};
var mkInd=function(){if(ind)return ind;ind=document.createElement('div');ind.style.cssText='position:fixed;left:16px;top:50%;width:44px;height:44px;margin-top:-22px;border-radius:50%;background:#6D5BB8;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font:600 20px Inter,system-ui,sans-serif;z-index:90;pointer-events:none;opacity:0;transform:translateX(-30px) scale(.8);transition:opacity 160ms ease,transform 160ms ease;box-shadow:0 10px 24px -10px rgba(17,17,17,.45)';ind.textContent='←';document.body.appendChild(ind);return ind;};
addEventListener('wheel',function(e){if(sxDone)return;if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.2){return;}
if(e.deltaX<0){sx+=-e.deltaX;}else{sx=Math.max(0,sx-e.deltaX);}
var p=Math.min(1,sx/220);var el=mkInd();el.style.opacity=String(p);el.style.transform='translateX('+(-30+30*p)+'px) scale('+(0.8+0.2*p)+')';
clearTimeout(sxT);sxT=setTimeout(function(){sx=0;if(ind){ind.style.opacity='0';ind.style.transform='translateX(-30px) scale(.8)';}},220);
if(sx>=220){sxDone=true;goHome();}},{passive:true});
addEventListener('pageshow',function(){sxDone=false;sx=0;if(ind){ind.style.opacity='0';}});
}
var isCase=!/Home|About/i.test(decodeURIComponent(location.pathname));
if(isCase){var bar=document.createElement('div');bar.id='bkg-progress';
var add=function(){document.body?document.body.appendChild(bar):setTimeout(add,50)};add();
var upd=function(){var h=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')'};
addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);}

var NUM=/^([+\-]?)(\d+(?:\.\d+)?)(.*)$/;
function count(el){if(el.__c)return;el.__c=1;var m=el.textContent.trim().match(NUM);if(!m)return;
var end=parseFloat(m[2]),dec=(m[2].split('.')[1]||'').length,t0=performance.now(),D=1300;
function f(t){var p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);el.textContent=m[1]+(end*e).toFixed(dec)+m[3];if(p<1)requestAnimationFrame(f);else el.textContent=m[1]+m[2]+m[3];}
requestAnimationFrame(f);}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);io.unobserve(e.target);}})},{threshold:.6});
function scan(){document.querySelectorAll('[data-root] div,[data-root] span').forEach(function(el){if(el.__s||el.children.length)return;var tx=el.textContent.trim();if(tx.length>8||!NUM.test(tx))return;if(parseFloat(getComputedStyle(el).fontSize)<36)return;el.__s=1;io.observe(el);});}
var mo=new MutationObserver(function(){clearTimeout(mo.t);mo.t=setTimeout(function(){scan();bindScroll();},150)});
function bindScroll(){items=[];document.querySelectorAll('[data-scroll]').forEach(function(box){var kids=[].slice.call(box.children);var tops=kids.map(function(k){return k.offsetTop});var rowTops=tops.filter(function(v,i,a){return a.indexOf(v)===i});kids.forEach(function(k,i){var col=tops.filter(function(t,j){return t===tops[i]&&j<i}).length;var cols=tops.filter(function(t){return t===tops[i]}).length;k.style.willChange='transform,opacity';items.push({el:k,mode:box.getAttribute('data-scroll'),col:col,cols:cols,i:i});});});tick();}
var items=[],raf=0;
function tick(){raf=0;var vh=innerHeight;items.forEach(function(it){var r=it.el.getBoundingClientRect();var p=(vh*1.0-r.top)/(vh*0.42)-it.col*0.18;p=Math.max(0,Math.min(1,p));var e=1-Math.pow(1-p,3),q=1-e,c=it.cols>1?(it.col-(it.cols-1)/2):0,tf;
if(it.mode==='fan')tf='translate('+(c*90*q)+'px,'+(70*q)+'px) rotate('+(c*8*q)+'deg) scale('+(0.9+0.1*e)+')';
else if(it.mode==='tilt')tf='translateY('+(90*q)+'px) rotate('+((it.i%2?5:-5)*q)+'deg) scale('+(0.92+0.08*e)+')';
else tf='translateY('+(80*q)+'px) scale('+(0.94+0.06*e)+')';
it.el.style.transform=e>=1?'':tf;it.el.style.opacity=(0.15+0.85*e).toFixed(3);});}
addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(tick)},{passive:true});addEventListener('resize',function(){bindScroll()});
function start(){mo.observe(document.body,{childList:true,subtree:true});scan();bindScroll();}
document.body?start():addEventListener('DOMContentLoaded',start);
})();
