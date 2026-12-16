// Para gerar ../visualizador.js: npm i three esbuild && npx esbuild src/main.js --bundle --minify --format=iife --charset=utf8 --outfile=visualizador.js
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=s=>document.querySelector(s), META={"min": [2900.0, -2600.0, -720.0], "escala": 0.13122758831158923, "grupos": {"quadro_menor": {"p": 0, "np": 76580, "i": 459480, "ni": 457095}, "quadro_maior": {"p": 2287860, "np": 77979, "i": 2755736, "ni": 465174}, "base": {"p": 4616432, "np": 19010, "i": 4730492, "ni": 110376}, "cabecote": {"p": 5171996, "np": 33693, "i": 5374156, "ni": 211221}, "portico": {"p": 6219040, "np": 34154, "i": 6423964, "ni": 245325}, "guias": {"p": 7405264, "np": 9443, "i": 7461924, "ni": 59874}, "mesa": {"p": 7701420, "np": 8, "i": 7701468, "ni": 36}, "motores": {"p": 7701612, "np": 20504, "i": 7824636, "ni": 189411}, "esteira": {"p": 8582280, "np": 44854, "i": 8851404, "ni": 259506}}};
const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
const COR={base:[0x30363b,.5,.55],mesa:[0xb98d5c,0,.85],portico:[0xf0600f,.15,.5],cabecote:[0x4a5157,.5,.45],guias:[0xc3c9cd,.85,.3],motores:[0x1b1e20,.4,.5],esteira:[0x23272a,0,.75],quadro_menor:[0x8d9599,.2,.6],quadro_maior:[0x8d9599,.2,.6]};
const MOVEL=['portico','cabecote','motores','esteira'], QUADROS=['quadro_menor','quadro_maior'];
async function iniciar(){
  const resp=await fetch('modelo.bin'); if(!resp.ok) throw new Error('modelo.bin: '+resp.status);
  let buf=await resp.arrayBuffer(); const m0=new Uint8Array(buf,0,2);
  // gzip: descompacta aqui, a menos que o servidor ja tenha feito isso
  if(m0[0]===0x1f&&m0[1]===0x8b) buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const palco=$('#palco'), r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});
  r.setPixelRatio(Math.min(devicePixelRatio,2)); r.toneMapping=T.NeutralToneMapping; r.toneMappingExposure=.82;
  r.shadowMap.enabled=true; r.shadowMap.type=T.PCFShadowMap; r.shadowMap.autoUpdate=false;
  palco.prepend(r.domElement);
  const cena=new T.Scene(), pm=new T.PMREMGenerator(r); cena.environment=pm.fromScene(new RoomEnvironment(),.04).texture; cena.environmentIntensity=.75;
  // milimetros -> metros, Z para cima
  T.Object3D.DEFAULT_UP.set(0,0,1);
  const cam=new T.PerspectiveCamera(32,1,.05,60); cam.up.set(0,0,1);
  const sol=new T.DirectionalLight(0xffffff,2.2); sol.castShadow=true; sol.shadow.mapSize.set(2048,2048); sol.shadow.bias=-.0004; sol.shadow.normalBias=.004;
  Object.assign(sol.shadow.camera,{left:-3.4,right:3.4,top:3.4,bottom:-3.4,near:.5,far:14}); cena.add(sol,sol.target);
  const chao=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.24})); chao.receiveShadow=true; cena.add(chao);
  const movel=new T.Group(); cena.add(movel);
  const G={};
  for(const [g,m] of Object.entries(META.grupos)){
    const u=new Uint16Array(buf,m.p,m.np*3), pos=new Float32Array(u.length);
    for(let i=0;i<u.length;i++) pos[i]=(u[i]*META.escala+META.min[i%3])/1000;
    const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setIndex(new T.BufferAttribute(new Uint32Array(buf,m.i,m.ni),1)); geo.computeBoundingBox(); geo.computeBoundingSphere();
    const [c,me,ro]=COR[g], mat=new T.MeshStandardMaterial({color:c,metalness:me,roughness:ro,flatShading:true,side:T.DoubleSide});
    const o=new T.Mesh(geo,mat); o.castShadow=o.receiveShadow=true; (MOVEL.includes(g)?movel:cena).add(o);
    G[g]={o,mat,caixa:geo.boundingBox};
  }
  const uniao=ns=>ns.reduce((b,n)=>{const c=G[n].caixa.clone(); if(MOVEL.includes(n)) c.translate(movel.position); return b.union(c)},new T.Box3());
  const MAQ=Object.keys(G).filter(g=>!QUADROS.includes(g));
  // cotas
  const cotas=new T.Group(); cena.add(cotas); const rot=[];
  const LINHA=new T.LineBasicMaterial({color:0x14181b});
  function cota(a,b,fora,txt){ a=new T.Vector3(...a);b=new T.Vector3(...b);fora=new T.Vector3(...fora);
    const A=a.clone().add(fora),B=b.clone().add(fora),e=fora.clone().multiplyScalar(1.15);
    cotas.add(new T.LineSegments(new T.BufferGeometry().setFromPoints([A,B,a.clone().addScaledVector(fora,.15),a.clone().add(e),b.clone().addScaledVector(fora,.15),b.clone().add(e)]),LINHA));
    const el=document.createElement('span'); el.className='cota'; el.textContent=txt; $('#rotulos').append(el); rot.push({el,p:A.add(B).multiplyScalar(.5)}); }
  const f=G.base.caixa, z0=f.min.z;
  const yA=-2.4668,yB=-.2698;
  cota([f.min.x,yA,z0],[f.max.x,yA,z0],[0,-.42,0],'4.706 mm');
  cota([f.min.x,yA,z0],[f.min.x,yB,z0],[-.42,0,0],'2.197 mm');
  cota([f.max.x,yA,z0],[f.max.x,yA,G.cabecote.caixa.max.z],[.3,-.3,0],'1.142 mm');
  const ctl=new OrbitControls(cam,r.domElement); ctl.enableDamping=!reduz; ctl.dampingFactor=.09; ctl.minDistance=.5; ctl.maxDistance=16; ctl.maxPolarAngle=Math.PI*.54;
  let sujo=true, voo=null, modo='maquina', cotaOn=true, sel=null;
  const pede=()=>{sujo=true}; ctl.addEventListener('change',pede); ctl.addEventListener('start',()=>{voo=null;marcaVista(null)});
  const VISTA={geral:[-1,-1.05,.72],topo:[0,-.0001,1],frente:[-1,0,.04],lado:[0,-1,.04]};
  function enquadra(caixa,dir,folga=1.08,ja=false){
    const c=caixa.getCenter(new T.Vector3()), d=new T.Vector3(...dir).normalize();
    const q=new T.PerspectiveCamera(); q.up.set(0,0,1); q.position.copy(d); q.lookAt(0,0,0); q.updateMatrixWorld();
    const inv=q.quaternion.clone().invert(), tv=Math.tan(cam.fov*Math.PI/360), th=tv*cam.aspect; let D=0;
    for(const x of [caixa.min.x,caixa.max.x])for(const y of [caixa.min.y,caixa.max.y])for(const z of [caixa.min.z,caixa.max.z]){
      const v=new T.Vector3(x,y,z).sub(c).applyQuaternion(inv); D=Math.max(D,v.z+Math.abs(v.x)*folga/th,v.z+Math.abs(v.y)*folga/tv);}
    const p=c.clone().addScaledVector(d,Math.max(D,.7));
    if(ja||reduz){cam.position.copy(p);ctl.target.copy(c);ctl.update();pede();}
    else voo={t:performance.now(),a:cam.position.clone(),b:p,c:ctl.target.clone(),d:c};
  }
  const caixaGeral=()=>modo==='maquina'?uniao(MAQ).expandByVector(new T.Vector3(cotaOn?.36:.05,cotaOn?.36:.05,0)):uniao(QUADROS);
  const marcaVista=v=>document.querySelectorAll('[data-vista]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vista===v));
  function pinta(){
    for(const [g,k] of Object.entries(G)){
      k.o.visible=(modo==='maquina')!==QUADROS.includes(g);
      const some=sel&&!sel.includes(g); k.mat.transparent=!!some; k.mat.opacity=some?.13:1; k.mat.depthWrite=!some; k.mat.needsUpdate=true; k.o.castShadow=!some;
    }
    cotas.visible=cotaOn&&modo==='maquina'&&!sel; $('#rotulos').hidden=!cotas.visible;
    $('#mover').hidden=modo!=='maquina'; $('#b-cotas').hidden=modo!=='maquina'||!!sel;
    const b=uniao(modo==='maquina'?['base']:QUADROS), c=b.getCenter(new T.Vector3());
    chao.position.set(c.x,c.y,b.min.z-.002); sol.target.position.copy(c); sol.position.copy(c).add(new T.Vector3(-2.6,-2.2,5.6));
    r.shadowMap.needsUpdate=true; pede();
  }
  document.querySelectorAll('[data-parte]').forEach(b=>b.addEventListener('click',()=>{
    const abre=b.getAttribute('aria-expanded')!=='true';
    document.querySelectorAll('[data-parte]').forEach(x=>x.setAttribute('aria-expanded',x===b&&abre));
    const gs=b.dataset.parte.split(' '), novo=QUADROS.includes(gs[0])?'quadros':'maquina';
    sel=abre?gs:null; modo=abre?novo:'maquina'; pinta(); marcaVista(abre?null:'geral');
    enquadra(abre?uniao(gs):caixaGeral(),abre&&b.dataset.dir?b.dataset.dir.split(',').map(Number):VISTA.geral,abre?1.25:1.08);
  }));
  document.querySelectorAll('[data-vista]').forEach(b=>b.addEventListener('click',()=>{
    if(b.dataset.vista==='geral'){sel=null;modo='maquina';document.querySelectorAll('[data-parte]').forEach(x=>x.setAttribute('aria-expanded',false));pinta();}
    marcaVista(b.dataset.vista); enquadra(sel?uniao(sel):caixaGeral(),VISTA[b.dataset.vista]);
  }));
  $('#b-cotas').addEventListener('click',e=>{cotaOn=!cotaOn;e.currentTarget.setAttribute('aria-pressed',cotaOn);pinta();});
  const des=$('#desliza'); const move=()=>{movel.position.x=+des.value/1000; r.shadowMap.needsUpdate=true; pede();}; des.addEventListener('input',move);
  let primeira=true;
  new ResizeObserver(()=>{const w=palco.clientWidth,h=palco.clientHeight; if(!w||!h)return; r.setSize(w,h); cam.aspect=w/h; cam.updateProjectionMatrix(); if(primeira){primeira=false;enquadra(caixaGeral(),VISTA.geral,1.08,true)} pede();}).observe(palco);
  pinta(); move();
  const v=new T.Vector3();
  r.setAnimationLoop(t=>{
    if(voo){const k=Math.min(1,Math.max(0,(t-voo.t)/700)),e=1-(1-k)**3; cam.position.lerpVectors(voo.a,voo.b,e);ctl.target.lerpVectors(voo.c,voo.d,e); if(k===1)voo=null; sujo=true;}
    ctl.update(); if(!sujo||primeira)return; sujo=false; r.render(cena,cam);
    if(cotas.visible) for(const {el,p} of rot){v.copy(p).project(cam); el.style.transform=`translate(${(v.x+1)/2*palco.clientWidth}px,${(1-v.y)/2*palco.clientHeight}px) translate(-50%,-50%)`;}
  });
  palco.dataset.pronto='1'; $('#aviso').remove();
}
iniciar().catch(e=>{console.error(e);$('#aviso').textContent='O modelo 3D não abriu. Recarregue a página ou use uma versão recente do Chrome, Edge, Firefox ou Safari, com aceleração gráfica ligada.';});
