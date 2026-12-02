/* Al Bahy Store — 3D experience: logo intro, showroom kitchen, 360° viewer */
(function(){
'use strict';
var T=null, waiters=[];
function hasGL(){try{var c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}
var weak=(navigator.deviceMemory&&navigator.deviceMemory<3)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<3)||!hasGL();
function three(cb){ if(T) return cb(T); waiters.push(cb); if(waiters.length>1) return;
  var s=document.createElement('script'); s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload=function(){T=window.THREE; waiters.splice(0).forEach(function(f){f(T)})}; document.head.appendChild(s)}

/* ---------- shared appliance makers ---------- */
function kit(T){
  var M=function(c,r,m,e){return new T.MeshStandardMaterial({color:c,roughness:r==null?.45:r,metalness:m==null?.2:m,emissive:e||0})};
  var mat={steel:M(0xc9cdd2,.28,.85),dark:M(0x16171a,.35,.6),black:M(0x0c0c0e,.2,.4),gold:M(0xe8c468,.3,.9),white:M(0xf2f2f0,.3,.1),
    glass:new T.MeshStandardMaterial({color:0x101418,roughness:.05,metalness:.6,transparent:true,opacity:.85})};
  function add(g,geo,m,x,y,z){var o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
  var B=function(w,h,d){return new T.BoxGeometry(w,h,d)};
  var mk={
    'ثلاجات':function(g){add(g,B(1.05,2.3,.95),mat.steel,0,1.15,0);add(g,B(1.03,.02,.02),mat.dark,0,1.45,.48);
      add(g,B(.04,.7,.06),mat.gold,.38,1.95,.5);add(g,B(.04,.6,.06),mat.gold,.38,.95,.5);add(g,B(.25,.35,.01),mat.black,-.25,1.9,.48)},
    'ديب فريزر':function(g){add(g,B(1.4,.9,.75),mat.white,0,.45,0);add(g,B(1.42,.08,.77),mat.steel,0,.94,0);add(g,B(.5,.04,.06),mat.gold,0,.8,.4)},
    'غسالات أطباق':function(g){add(g,B(.85,.85,.6),mat.steel,0,.43,0);add(g,B(.6,.04,.05),mat.gold,0,.76,.31);add(g,B(.3,.05,.01),mat.black,.2,.82,.305)},
    'بوتاجازات':function(g){add(g,B(1,.92,.9),mat.steel,0,.46,0);add(g,B(.8,.45,.02),mat.glass,0,.42,.46);add(g,B(.7,.035,.05),mat.gold,0,.72,.48);
      add(g,B(1,.03,.9),mat.black,0,.935,0);[[-.25,-.2],[.25,-.2],[-.25,.2],[.25,.2]].forEach(function(p){
      add(g,new T.CylinderGeometry(.12,.12,.03,24),mat.dark,p[0],.96,p[1]);var r=add(g,new T.TorusGeometry(.1,.012,8,32),mat.gold,p[0],.975,p[1]);r.rotation.x=Math.PI/2});
      for(var i=0;i<5;i++)add(g,new T.CylinderGeometry(.035,.035,.04,16),mat.gold,-.32+i*.16,.84,.47).rotation.x=Math.PI/2;
      var f=new T.PointLight(0x3aa0ff,0,1.2);f.position.set(0,1.05,0);g.add(f);g.userData.flame=f},
    'أفران وبلت إن':function(g){add(g,B(.9,.75,.6),mat.black,0,.38,0);add(g,B(.7,.45,.01),mat.glass,0,.36,.305);add(g,B(.6,.03,.05),mat.gold,0,.65,.32)},
    'شفاطات':function(g){add(g,B(1,.12,.6),mat.steel,0,.06,.15);add(g,B(.35,.9,.3),mat.steel,0,.56,0);add(g,B(.9,.02,.02),mat.gold,0,0,.45)},
    'ميكروويف':function(g){add(g,B(.65,.38,.42),mat.black,0,.19,0);add(g,B(.42,.28,.01),mat.glass,-.07,.19,.215);add(g,B(.12,.3,.01),mat.dark,.22,.19,.215);add(g,B(.02,.22,.03),mat.gold,.16,.19,.23)},
    'غسالات ملابس':function(g){add(g,B(.85,1,.8),mat.white,0,.5,0);add(g,B(.85,.16,.02),mat.dark,0,.92,.41);
      g.userData.spin=add(g,new T.TorusGeometry(.27,.045,16,48),mat.steel,0,.48,.42);add(g,new T.CircleGeometry(.24,40),mat.glass,0,.48,.425);
      add(g,new T.CylinderGeometry(.04,.04,.03,16),mat.gold,.3,.92,.42).rotation.x=Math.PI/2},
    'شاشات':function(g){add(g,B(1.9,1.08,.05),mat.black,0,.54,0);var sm=new T.MeshStandardMaterial({color:0x111111,emissive:0x2a1d05,roughness:.2});
      add(g,B(1.82,1,.01),sm,0,.54,.03);g.userData.screen=sm;add(g,B(1.9,.02,.02),mat.gold,0,0,.03)},
    'تكييفات':function(g){add(g,B(1.2,.32,.22),mat.white,0,.16,.05);add(g,B(1.1,.03,.02),mat.gold,0,.03,.17);add(g,B(.06,.03,.01),M(0x00ff88,.4,0,0x00ff88),.45,.24,.165)},
    'سخانات كهرباء':function(g){var c=add(g,new T.CylinderGeometry(.3,.3,1.1,40),mat.white,0,.55,0);add(g,new T.TorusGeometry(.3,.015,8,40),mat.gold,0,.9,0).rotation.x=Math.PI/2;add(g,B(.18,.1,.04),mat.dark,0,.55,.3)},
    'سخانات غاز':function(g){add(g,B(.45,.7,.25),mat.white,0,.35,0);add(g,B(.2,.12,.01),mat.glass,0,.4,.13);add(g,B(.3,.02,.02),mat.gold,0,.2,.13)}
  };
  return {mat:mat,mk:mk,add:add,B:B};
}

/* ---------- 1) 3D logo intro ---------- */
function intro(){
  var seen=false; try{seen=sessionStorage.getItem('ab_intro')==='1';sessionStorage.setItem('ab_intro','1')}catch(e){}
  if(seen||weak) return;
  var ov=document.createElement('div'); ov.className='ab-intro'; ov.innerHTML='<div class="ab-intro-t">الباهي ستور<small>للأجهزة الكهربائية المنزلية</small></div>';
  document.body.appendChild(ov);
  var done=function(){ov.classList.add('out');setTimeout(function(){ov.remove()},700)};
  ov.addEventListener('click',done); setTimeout(done,3600);
  three(function(T){
    var r=new T.WebGLRenderer({antialias:true,alpha:true}); r.setPixelRatio(Math.min(devicePixelRatio,2)); r.setSize(innerWidth,innerHeight);
    r.outputEncoding=T.sRGBEncoding; ov.prepend(r.domElement);
    var sc=new T.Scene(), cam=new T.PerspectiveCamera(35,innerWidth/innerHeight,.1,50); cam.position.set(0,0,6.2);
    sc.add(new T.AmbientLight(0xffffff,.35)); var k=new T.DirectionalLight(0xfff0c8,1.4); k.position.set(2,3,4); sc.add(k);
    var p=new T.PointLight(0xffd27a,2,10); p.position.set(-3,-1,3); sc.add(p);
    var tex=new T.TextureLoader().load('logo.png'); tex.encoding=T.sRGBEncoding;
    var gold=new T.MeshStandardMaterial({color:0xd9a945,metalness:1,roughness:.22});
    var face=new T.MeshStandardMaterial({map:tex,metalness:.45,roughness:.32});
    var coin=new T.Group(); sc.add(coin);
    var body=new T.Mesh(new T.CylinderGeometry(1.25,1.25,.18,96,1),gold); body.rotation.x=Math.PI/2; coin.add(body);
    var f1=new T.Mesh(new T.CircleGeometry(1.2,96),face); f1.position.z=.091; coin.add(f1);
    var f2=new T.Mesh(new T.CircleGeometry(1.2,96),face); f2.position.z=-.091; f2.rotation.y=Math.PI; coin.add(f2);
    var rim=new T.Mesh(new T.TorusGeometry(1.25,.06,24,120),gold); coin.add(rim);
    var sparks=new T.Group(); for(var i=0;i<60;i++){var s=new T.Mesh(new T.SphereGeometry(.015,6,6),new T.MeshBasicMaterial({color:0xffe08a}));
      var a=Math.random()*6.28,d=1.6+Math.random()*1.6;s.position.set(Math.cos(a)*d,Math.sin(a)*d,(Math.random()-.5)*2);sparks.add(s)} sc.add(sparks);
    var t0=performance.now();
    (function loop(){ if(!ov.isConnected) return; requestAnimationFrame(loop);
      var t=(performance.now()-t0)/1000, e=Math.min(t/1.6,1), ease=1-Math.pow(1-e,3);
      var spin=(1-ease)*Math.PI*6 + Math.sin(t*1.2)*.25;
      coin.rotation.y=spin; var sca=.3+.7*ease; coin.scale.setScalar(sca);
      p.position.x=-3+Math.sin(t*2)*4; sparks.rotation.z=t*.4; r.render(sc,cam)})();
  });
}

/* ---------- 2) real-photo 3D showroom (CSS 3D, real product images) ---------- */
function showroom(){
  var box=document.getElementById('k3d'); if(!box) return;
  function build(){
    var P=window.AB_P||[]; if(!P.length) return setTimeout(build,250);
    var want=['شاشات','ثلاجات','غسالات ملابس','بوتاجازات','تكييفات','ديب فريزر','غسالات أطباق','ميكروويف','أفران وبلت إن','سخانات كهرباء','مكانس كهربائية','قلايات هوائية'];
    var items=[]; want.forEach(function(c){var arr=P.filter(function(p){return p.c===c&&p.img&&p.p>0});if(!arr.length)return;
      arr.sort(function(a,b){return (b.q||0)-(a.q||0)}); var min=Math.min.apply(null,arr.map(function(p){return p.p}));items.push({c:c,img:arr[0].img,min:min,n:arr.length})});
    if(items.length<5) return;
    var N=items.length, ang=360/N, R=Math.round(Math.max(260,170/Math.tan(Math.PI/N)));
    var fm=function(n){return Number(n).toLocaleString('en-US')};
    var stage=document.createElement('div'); stage.className='sr-stage';
    stage.innerHTML='<div class="sr-glow"></div><div class="sr-floor"></div><div class="sr-ring"></div><div class="sr-spot"></div><div class="k3d-hint">اسحب للتدوير — اضغط على أي قسم لعرض منتجاته</div>';
    var ring=stage.querySelector('.sr-ring');
    items.forEach(function(it,i){var d=document.createElement('button'); d.className='sr-card'; d.dataset.c=it.c;
      d.style.transform='rotateY('+(i*ang)+'deg) translateZ('+R+'px)';
      d.innerHTML='<div class="sr-ph"><img decoding="async" src="'+it.img+'" alt=""></div><div class="sr-tx"><b>'+it.c+'</b><small>'+it.n+' منتج · تبدأ من '+fm(it.min)+' ج.م</small></div>';
      ring.appendChild(d)});
    box.appendChild(stage); box.classList.add('live');
    var rot=0, vel=-.12, drag=false, lx=0, moved=0, hov=false, tiltX=-6, ty=0;
    stage.addEventListener('pointerdown',function(e){drag=true;moved=0;lx=e.clientX;stage.setPointerCapture(e.pointerId)});
    stage.addEventListener('pointermove',function(e){var r=stage.getBoundingClientRect();ty=((e.clientY-r.top)/r.height-.5);
      if(!drag)return;var dx=e.clientX-lx;moved+=Math.abs(dx);vel=dx*.25;rot+=vel;lx=e.clientX});
    stage.addEventListener('pointerup',function(e){drag=false;if(moved<6){var c=document.elementFromPoint(e.clientX,e.clientY);c=c&&c.closest('.sr-card');
      if(c){var b=document.querySelector('.chip[data-c="'+c.dataset.c+'"]');if(b)b.click();var sh=document.getElementById('shop');if(sh)sh.scrollIntoView({behavior:'smooth'})}}});
    ring.addEventListener('pointerover',function(e){hov=!!e.target.closest('.sr-card')}); ring.addEventListener('pointerout',function(){hov=false});
    var vis=true; new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(box);
    (function loop(){requestAnimationFrame(loop); if(!vis||document.hidden) return;
      if(!drag){var target=hov?0:-.12; vel+=(target-vel)*.05; rot+=vel}
      tiltX+=((-6-ty*8)-tiltX)*.08;
      ring.style.transform='translateZ(-'+R+'px) rotateX('+tiltX.toFixed(2)+'deg) rotateY('+rot.toFixed(2)+'deg)';
      var cards=ring.children; for(var i=0;i<cards.length;i++){var a=((i*ang+rot)%360+360)%360; var f=Math.cos(a*Math.PI/180); cards[i].style.opacity=(.35+.65*Math.max(0,f)).toFixed(2); cards[i].classList.toggle('front',f>.93)}
    })();
  }
  build();
}

/* ---------- 3) 360° viewer ---------- */
var BIG=['ثلاجات','ديب فريزر','غسالات ملابس','غسالات أطباق','بوتاجازات','أفران وبلت إن','شفاطات','ميكروويف','شاشات','تكييفات','سخانات كهرباء','سخانات غاز'];
window.AB360={has:function(c){return false},open:function(cat,title){
  var ov=document.createElement('div'); ov.className='v360';
  ov.innerHTML='<div class="v360-box"><button class="v360-x" aria-label="إغلاق">✕</button><div class="v360-t"></div><div class="v360-c"></div><div class="v360-n">اسحب لتدوير الجهاز 360° — الشكل توضيحي للفئة، والمواصفات الفعلية حسب الموديل</div></div>';
  ov.querySelector('.v360-t').textContent=title||cat; document.body.appendChild(ov);
  var alive=true; function close(){alive=false;ov.remove()}
  ov.querySelector('.v360-x').onclick=close; ov.addEventListener('click',function(e){if(e.target===ov)close()});
  three(function(T){
    var host=ov.querySelector('.v360-c'), w=host.clientWidth, h=host.clientHeight;
    var r=new T.WebGLRenderer({antialias:true,alpha:true}); r.setPixelRatio(Math.min(devicePixelRatio,2)); r.setSize(w,h); r.outputEncoding=T.sRGBEncoding;
    r.shadowMap.enabled=true; host.appendChild(r.domElement);
    var sc=new T.Scene(), cam=new T.PerspectiveCamera(35,w/h,.1,50);
    sc.add(new T.HemisphereLight(0xfff4dc,0x1a1206,.7)); var k=new T.DirectionalLight(0xfff0c8,1.2); k.position.set(3,5,4); k.castShadow=true; sc.add(k);
    var p=new T.PointLight(0xe8c468,1.2,10); p.position.set(-3,2,2); sc.add(p);
    var K=kit(T), g=new T.Group(); K.mk[cat](g); sc.add(g);
    var bb=new T.Box3().setFromObject(g), sz=bb.getSize(new T.Vector3()), ctr=bb.getCenter(new T.Vector3());
    g.position.sub(ctr); g.position.y+=sz.y/2; var maxd=Math.max(sz.x,sz.y,sz.z);
    var disc=new T.Mesh(new T.CylinderGeometry(maxd*.8,maxd*.85,.04,64),new T.MeshStandardMaterial({color:0x1a1408,metalness:.6,roughness:.3})); disc.receiveShadow=true; disc.position.y=-.02; sc.add(disc);
    var ring=new T.Mesh(new T.TorusGeometry(maxd*.85,.012,8,96),K.mat.gold); ring.rotation.x=Math.PI/2; sc.add(ring);
    cam.position.set(0,sz.y*.65,maxd*2.4); cam.lookAt(0,sz.y*.45,0);
    var rot=.5, vel=.006, drag=false, lx=0;
    host.addEventListener('pointerdown',function(e){drag=true;lx=e.clientX;host.setPointerCapture(e.pointerId)});
    host.addEventListener('pointermove',function(e){if(!drag)return;vel=(e.clientX-lx)*.01;rot+=vel;lx=e.clientX});
    host.addEventListener('pointerup',function(){drag=false});
    var t0=performance.now();
    (function loop(){if(!alive)return;requestAnimationFrame(loop);var t=(performance.now()-t0)/1000;
      if(!drag){vel+=(.006-vel)*.03;rot+=vel} g.rotation.y=rot; if(g.userData.spin)g.userData.spin.rotation.z=t;
      if(g.userData.screen)g.userData.screen.emissive.setHSL(.11,.8,.1+.05*Math.sin(t*1.3)); r.render(sc,cam)})();
  });
}};

/* ---------- 4) card tilt ---------- */
if(matchMedia('(hover:hover)').matches){
  document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.card');
    document.querySelectorAll('.card.tilt').forEach(function(x){if(x!==c){x.classList.remove('tilt');x.style.transform=''}});
    if(!c)return; var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    c.classList.add('tilt'); c.style.transform='perspective(800px) rotateY('+(x*8)+'deg) rotateX('+(-y*8)+'deg) translateY(-4px)';
    c.style.setProperty('--gx',(x+.5)*100+'%'); c.style.setProperty('--gy',(y+.5)*100+'%')});
}

/* ---------- 5) ambient music (synthesized, no external files) ---------- */
(function(){
  var btn=document.createElement('button'); btn.className='ab-music'; btn.title='موسيقى'; btn.innerHTML='🎵'; document.body.appendChild(btn);
  var ctx=null, master=null, on=false, timer=null;
  var chords=[[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]];
  var hz=function(n){return 440*Math.pow(2,(n-69)/12)};
  function pad(n,t,d){var o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o2.type='triangle';
    o.frequency.value=hz(n);o2.frequency.value=hz(n)*1.003;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+1.2);g.gain.linearRampToValueAtTime(0,t+d);
    o.connect(g);o2.connect(g);g.connect(master);o.start(t);o2.start(t);o.stop(t+d+.1);o2.stop(t+d+.1)}
  function pluck(n,t){var o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=hz(n+12);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+1.6);o.connect(g);g.connect(master);o.start(t);o.stop(t+1.7)}
  var bar=0;
  function sched(){var t=ctx.currentTime+.05,c=chords[bar%4];c.forEach(function(n){pad(n,t,4.2)});
    [0,2,1,3,2,1,0,3].forEach(function(ix,i){pluck(c[ix],t+i*.5)}); bar++}
  function start(){ if(!ctx){var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return; ctx=new AC();
      master=ctx.createGain(); master.gain.value=0; var lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1800;
      var dl=ctx.createDelay(); dl.delayTime.value=.38; var fb=ctx.createGain(); fb.gain.value=.3; master.connect(lp); lp.connect(ctx.destination); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(ctx.destination)}
    ctx.resume(); master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(.55,ctx.currentTime+1.5);
    sched(); timer=setInterval(sched,4000); on=true; btn.classList.add('on'); btn.innerHTML='🔊'}
  function stop(){ if(!ctx)return; master.gain.linearRampToValueAtTime(0,ctx.currentTime+.8); clearInterval(timer); on=false; btn.classList.remove('on'); btn.innerHTML='🎵'}
  btn.onclick=function(){ on?stop():start(); try{localStorage.setItem('ab_music',on?'1':'0')}catch(e){} };
  var pref=null; try{pref=localStorage.getItem('ab_music')}catch(e){}
  if(pref!=='0'){ btn.classList.add('pulse'); var first=function(e){ if(e.target===btn) return; document.removeEventListener('pointerdown',first); if(!on) start(); btn.classList.remove('pulse')};
    document.addEventListener('pointerdown',first) }
})();

function boot(){intro(); showroom()}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();
