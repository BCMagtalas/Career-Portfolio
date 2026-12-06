/* Energy-mix valley: the hero scene. Pointer X shifts the valley's power from coal to clean; idle, it plays by itself.
   Illustrative only. three.js r181 (MIT) is vendored next to this file. */
import * as THREE from './three.module.min.js';
const panel=document.getElementById('vy'),cv=document.getElementById('vyc'),ROOT=document.documentElement;
const COARSE=matchMedia('(pointer:coarse)').matches;
let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){ROOT.classList.add('vy-off');throw e}
R.setPixelRatio(Math.min(devicePixelRatio,COARSE?1.5:2));R.setClearColor(0x000000,0);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.06;
const S=new THREE.Scene();
const bgCol=()=>getComputedStyle(ROOT).getPropertyValue('--bg').trim()||'#f8f6f2';
const PAPER=new THREE.Color(bgCol());
const FOG_NEAR=27,FOG_FAR=50;S.fog=new THREE.Fog(PAPER,FOG_NEAR,FOG_FAR);
const cam=new THREE.PerspectiveCamera(20,1,1,140);
// Framing: fit the valley's key sites into the space right of the lede (--vyl, a fraction of the width).
const FITP=[],TGT=new THREE.Vector3(.7,.9,-4.4),fv=new THREE.Vector3();let L0=0,BF=0,HUDL=1e9,HUDB=0;
function pose(az,el,rad=25.8){cam.position.set(TGT.x+Math.sin(az)*rad*Math.cos(el),TGT.y+rad*Math.sin(el),TGT.z+Math.cos(az)*rad*Math.cos(el));cam.lookAt(TGT)}
function size(){const w=panel.clientWidth,h=panel.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;
 // L0: share of the width taken by the lede and chips when they sit beside the scene (0 when stacked above it)
 {const pb=panel.getBoundingClientRect();let r=0;for(const el of document.querySelectorAll('.vyh>.lede,.vy-chips,.vy-hint')){const b=el.getBoundingClientRect();
  if(b.width&&b.bottom>pb.top+4&&b.top<pb.bottom-4)r=Math.max(r,b.right-pb.left+12)}L0=Math.min(.62,r/w);
  const col=panel.parentElement.getBoundingClientRect();BF=Math.min(.2,Math.max(0,(pb.right-col.right)/w))}
 panel.style.setProperty('--vyl',L0.toFixed(3));
 cam.clearViewOffset();cam.fov=20;cam.updateProjectionMatrix();
 if(FITP.length){pose(-.9,.3);cam.updateMatrixWorld();
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of FITP){fv.copy(p).project(cam);x0=Math.min(x0,fv.x);x1=Math.max(x1,fv.x);y0=Math.min(y0,fv.y);y1=Math.max(y1,fv.y)}
  const span=L0>0?1-L0-BF*.45-.02:.84,wide=L0>0?1.14:1,k=Math.min(wide*span*w/((x1-x0)/2*w),.86*h/((y1-y0)/2*h),1.6);
  cam.fov=2*Math.atan(Math.tan(10*Math.PI/180)/k)*180/Math.PI;cam.updateProjectionMatrix();
  const cx=(x0+x1)/2*k,cy=(y0+y1)/2*k,wx=L0>0?(L0+.02+span/2)*2-1:0,wy=L0>0?-.08:-.06;
  cam.setViewOffset(w,h,-(wx-cx)/2*w,(wy-cy)/2*h,w,h)}
 cam.updateProjectionMatrix();
}
size();new ResizeObserver(size).observe(panel);
// follow the site's light/dark theme
function syncPaper(){PAPER.set(bgCol());S.fog.color.copy(PAPER)}
new MutationObserver(syncPaper).observe(ROOT,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',syncPaper);

// ---------- helpers
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const ss=(a,b,x)=>ease((x-a)/(b-a));
const back=x=>{x=clamp(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const C=c=>new THREE.Color(c);
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o});
function mesh(g,m,cast=true,rec=true){const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=rec;return o}
function hash(x,y){const h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)}
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y){let s=0,a=.5,f=1;for(let i=0;i<4;i++){s+=a*vn(x*f,y*f);f*=2.03;a*=.5}return s}
function radTex(stops){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
 const g=x.createRadialGradient(32,32,0,32,32,32);for(const[k,a]of stops)g.addColorStop(k,`rgba(255,255,255,${a})`);
 x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const glowTex=radTex([[0,1],[.18,.85],[.45,.28],[1,0]]);
const puffTex=radTex([[0,1],[.5,.5],[1,0]]);
// gable roof / prism: width w (x), ridge height h, length l (z)
function gable(w,h,l){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false});g.translate(0,0,-l/2);return g}
const O=new THREE.Object3D();

// ---------- valley terrain: one power system from reservoir to coast
const xc=z=>.3+.45*Math.sin(z*.2+.4);              // valley centre line
const DAMZ=-12.2,RES=1.42;                          // dam line, reservoir level
const halfW=z=>2.9-1.45*Math.exp(-((z-DAMZ)**2)/2.4)+ss(DAMZ+.15,DAMZ-.8,z)*1.1;
const rivX=z=>xc(z)+3.1*ss(-3,1.6,z);               // river bends to the bay
const shoreX=z=>xc(z)+3.3+.3*Math.sin(z*1.3+1);
const floorH=z=>{const up=clamp((-z-1)/11),b=ss(DAMZ+.15,DAMZ-.8,z);const h=.07+up*.42;return h+(1.05-h)*b};
function H0(x,z){
 const d=x-xc(z),ad=Math.abs(d),gorge=Math.exp(-((z-DAMZ)**2)/2.4),behind=ss(DAMZ+.15,DAMZ-.8,z),half=halfW(z),up=clamp((-z-1)/11);
 let h=floorH(z);
 const rH=(.75+.35*up)*ss(-1.2,-4.6,z)+behind+gorge,lH=.4+.95*up+behind*.8+gorge;
 h+=(d>0?rH:lH)*ss(half,half+2.3,ad);
 h+=(fbm(x*.55+3,z*.55)-.45)*.55*ss(half-.4,half+1.6,ad)+(fbm(x*1.6+7,z*1.6)-.45)*.07;
 const sea=ss(-.25,.7,x-shoreX(z))*ss(-6.5,-3.6,z);h+=(-.42-h)*sea;
 return h}
const pads=[];
function pad(x,z,r,col,k=.8){const p={x,z,r,h:H0(x,z),col:C(col),k};pads.push(p);return p}
function riverK(x,z){if(z<DAMZ+.3)return 0;const dr=x-rivX(z);return Math.exp(-dr*dr/.05)*ss(DAMZ+.3,DAMZ+1.2,z)}
function H(x,z){let h=H0(x,z)-.1*riverK(x,z);
 for(const p of pads){const k=ss(p.r+.45,p.r,Math.hypot(x-p.x,z-p.z));if(k>0)h+=(p.h-h)*k}
 return h}
const RIM={x:.8,z:-4.5,rx:8.6,rz:12.4};
const rimA=(x,z)=>1-ss(.64,1,Math.hypot((x-RIM.x)/RIM.rx,(z-RIM.z)/RIM.rz)+(vn(x*.7+5,z*.7)-.5)*.14);

// key sites
const P_COAL=pad(2.75,-1.7,.75,'#b8b0a2'),P_SUB=pad(1.45,.75,.48,'#cdc6b9'),P_BATT=pad(.35,.55,.5,'#cdc6b9');
const P_SOLAR=pad(-1.7,-4.8,1.1,'#b4b08c',.55),P_GEO=pad(-3.6,-8.3,.7,'#c3b7a1'),P_TOWN=pad(1.2,3.3,1.55,'#cbbf9f',.42);
const P_PH=pad(xc(DAMZ)+.95,DAMZ+1.15,.34,'#c7c0b2'),P_WC=pad(3.3,-7.0,.26,'#c7c0b2');
const VIL=[[-2.3,2.5],[-2.5,-1.6],[2.6,-5.9],[-2.5,-10],[2.2,-9.7]].map(([x,z])=>pad(x,z,.42,'#c2b998',.5));

const cSeabed=C('#9a9a7c'),cBeach=C('#dccb9e'),cFloor=C('#a6ba6c'),cFloor2=C('#8eae5d'),cForest=C('#5e8b49'),cForest2=C('#4b7a3e'),cRock=C('#a29a83'),cRiver=C('#77acb4'),cBasin=C('#8f9c80');
function tint(x,z,h){
 const f=floorH(z),hill=clamp((h-f)/.7);let c;
 c=cFloor.clone().lerp(cFloor2,clamp((fbm(x*1.3+2,z*1.3)-.3)*1.6));
 c.lerp(fbm(x*2.1,z*2.1)>.5?cForest:cForest2,ss(0,.6,hill)).lerp(cRock,ss(1.5,2.4,h-f));
 if(z<DAMZ&&h<RES+.06)c.lerp(cBasin,.8);
 const shore=x-shoreX(z);if(z>-6.5&&shore>-.6&&h<.2)c.lerp(cBeach,ss(-.6,-.15,shore)*ss(.2,.05,h));
 if(h<0)c.lerp(cSeabed,clamp(-h/.3));
 const rk=riverK(x,z);if(rk>.25)c.lerp(cRiver,ss(.25,.7,rk));
 for(const p of pads){const k=ss(p.r+.2,p.r-.1,Math.hypot(x-p.x,z-p.z));if(k>0)c.lerp(p.col,k*p.k)}
 return c}
const X0=-8.2,X1=9.8,Z0=-17.5,Z1=8.5;
const tg=new THREE.PlaneGeometry(X1-X0,Z1-Z0,180,260);tg.rotateX(-Math.PI/2);tg.translate((X0+X1)/2,0,(Z0+Z1)/2);
{const p=tg.attributes.position,col=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=H(x,z);p.setY(i,h);const c=tint(x,z,h);col.push(c.r,c.g,c.b,rimA(x,z))}
 tg.setAttribute('color',new THREE.Float32BufferAttribute(col,4));tg.computeVertexNormals()}
const land=mesh(tg,std('#ffffff',{vertexColors:true,roughness:.95,transparent:true}));land.renderOrder=-1;S.add(land);

// water: bay + reservoir, both fade at the diorama rim
function waterPlane(x0,x1,z0,z1,sx,sz,y,col,op){const g=new THREE.PlaneGeometry(x1-x0,z1-z0,sx,sz);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);
 const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++)c.push(1,1,1,rimA(p.getX(i),p.getZ(i))*op);
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));
 const m=mesh(g,std(col,{vertexColors:true,transparent:true,roughness:.14,metalness:.08,depthWrite:false}),false,true);m.renderOrder=1;S.add(m);return m}
const sea=waterPlane(1.8,X1,-7,Z1,48,90,0,'#5fa6ad',.86);const seaP=sea.geometry.attributes.position,sea0=Float32Array.from(seaP.array);
const resv=waterPlane(-5,6,Z0,DAMZ,40,30,RES,'#4f9bab',.9);

// ---------- light
const hemi=new THREE.HemisphereLight('#fff4e4','#76694f',1.1);S.add(hemi);
const sun=new THREE.DirectionalLight('#ffe3bd',2.7);
sun.position.copy(TGT).add(new THREE.Vector3(-.62,.66,.3).normalize().multiplyScalar(26));sun.target.position.set(TGT.x,0,TGT.z);
sun.castShadow=true;sun.shadow.mapSize.set(COARSE?1024:2048,COARSE?1024:2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:2,far:60});
sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;S.add(sun,sun.target);

// ---------- hydro dam + spillway
const damX=xc(DAMZ),damY=.32,damH=RES+.16-damY;
{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.82,0);s.lineTo(.24,damH);s.lineTo(0,damH);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:6.2,bevelEnabled:false});g.rotateY(-Math.PI/2);g.translate(3.1,0,0);
 const dam=mesh(g,std('#d9d3c8',{roughness:.9}));dam.position.set(damX,damY,DAMZ);S.add(dam);
 const crest=mesh(new THREE.BoxGeometry(6.2,.04,.3),std('#bdb5a8'));crest.position.set(damX,damY+damH+.02,DAMZ+.12);S.add(crest)}
const spillTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');
 for(let i=0;i<70;i++){x.fillStyle=`rgba(255,255,255,${.25+Math.random()*.6})`;const w=1+Math.random()*3;x.fillRect(Math.random()*64,Math.random()*256,w,20+Math.random()*90)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,1);t.colorSpace=THREE.SRGBColorSpace;return t})();
const spillMat=new THREE.MeshBasicMaterial({map:spillTex,color:'#eef8fb',transparent:true,opacity:0,depthWrite:false});
{const L=Math.hypot(.58,damH),a=Math.atan2(.58,damH);const g=new THREE.PlaneGeometry(1.0,L);g.rotateX(-a);
 const m=new THREE.Mesh(g,spillMat);m.position.set(damX-.2,damY+damH/2+.02,DAMZ+.53+.02);m.renderOrder=2;S.add(m)}
const powerhouse=new THREE.Group();{const b=mesh(new THREE.BoxGeometry(.42,.2,.3),std('#e3ddd2'));b.position.y=.1;powerhouse.add(b);
 const r=mesh(new THREE.BoxGeometry(.46,.03,.34),std('#6f7b80'));r.position.y=.215;powerhouse.add(r)}
powerhouse.position.set(P_PH.x,P_PH.h,P_PH.z);powerhouse.rotation.y=.2;S.add(powerhouse);

// ---------- geothermal plant (legacy unit + a second unit that rises)
const geo=new THREE.Group();const geoTowers=[];
{const wall=std('#e7e0d4'),roof=std('#77868c'),pipe=std('#cfd3d5',{metalness:.45,roughness:.4});
 const ph=mesh(new THREE.BoxGeometry(.46,.24,.3),wall);ph.position.set(-.05,.12,0);geo.add(ph);
 const rf=mesh(gable(.34,.08,.48),roof);rf.rotation.y=Math.PI/2;rf.position.set(-.05,.24,0);geo.add(rf);
 const lg=new THREE.LatheGeometry([[.17,0],[.145,.14],[.118,.3],[.128,.42]].map(([r,y])=>new THREE.Vector2(r,y)),24);
 for(const z of[-.14,.27]){const t=mesh(lg,std('#dcd6cc',{side:THREE.DoubleSide}));t.position.set(.38,0,z);geo.add(t);geoTowers.push(t)}
 for(const[a,b]of[[[-.3,.05,-.05],[-.62,.05,-.32]],[[-.3,.05,.08],[-.6,.05,.36]],[[-.25,.07,-.1],[-.25,.07,-.52]]]){
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),L=A.distanceTo(B);
  const p=mesh(new THREE.CylinderGeometry(.014,.014,L,8),pipe);p.position.copy(A).add(B).multiplyScalar(.5);
  p.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());geo.add(p);
  const w=mesh(new THREE.BoxGeometry(.05,.07,.05),std('#9c958a'));w.position.set(b[0],.035,b[2]);geo.add(w)}}
geo.position.set(P_GEO.x,P_GEO.h,P_GEO.z);geo.rotation.y=.4;S.add(geo);

// ---------- coal plant on the coast (winds down, greys out, stacks come down)
const coal=new THREE.Group();const coalMats=[],coalStacks=[],coalPiles=[];
{const mk=c=>{const m=std(c);m.base=C(c);coalMats.push(m);return m};
 const wall=mk('#8f877c'),dark=mk('#3e3934'),stackM=mk('#bcb5ab'),band=mk('#8a1117'),boilM=mk('#7d766c');
 const hall=mesh(new THREE.BoxGeometry(.9,.34,.46),wall);hall.position.y=.17;coal.add(hall);
 const roof=mesh(gable(.46,.1,.92),dark);roof.rotation.y=Math.PI/2;roof.position.y=.34;coal.add(roof);
 const boil=mesh(new THREE.BoxGeometry(.34,.64,.36),boilM);boil.position.set(-.34,.32,0);coal.add(boil);
 for(const sx of[.08,.32]){const g=new THREE.CylinderGeometry(.048,.075,1.25,16);g.translate(0,.625,0);
  const s=mesh(g,stackM);s.position.set(sx,0,-.2);coal.add(s);
  const b=mesh(new THREE.CylinderGeometry(.051,.053,.08,16),band);b.position.y=1.17;s.add(b);coalStacks.push(s)}
 for(const[x,z,r,h]of[[.58,.36,.24,.16],[.36,.44,.17,.12],[.75,.12,.14,.1]]){const p=mesh(new THREE.ConeGeometry(r,h,14),dark);p.position.set(x,h/2,z);coal.add(p);coalPiles.push(p)}
 const conv=mesh(new THREE.BoxGeometry(.05,.03,.62),mk('#6b645c'));conv.position.set(.15,.25,.28);conv.rotation.set(-.55,1.15,0);coal.add(conv)}
coal.position.set(P_COAL.x,P_COAL.h,P_COAL.z);coal.rotation.y=.35;S.add(coal);
{const j=mesh(new THREE.BoxGeometry(1.3,.03,.08),std('#8c8378'));j.position.set(3.95,.05,-1.4);j.rotation.y=-.1;S.add(j);
 const barge=mesh(new THREE.BoxGeometry(.42,.07,.15),std('#4a443e'));barge.position.set(4.5,.035,-1.2);barge.rotation.y=-.1;S.add(barge)}
const COAL_GREY=C('#cfc9bf');

// ---------- wind turbines on the ridge
const turbines=[];
function turbine(x,z,th){const g=new THREE.Group(),wm=std('#f4f1ec',{roughness:.45});
 const tw=mesh(new THREE.CylinderGeometry(.02,.038,1.05,14),wm);tw.position.y=.525;g.add(tw);
 const nac=mesh(new THREE.BoxGeometry(.07,.07,.17),wm);nac.position.set(0,1.07,-.02);g.add(nac);
 const rotor=new THREE.Group();rotor.position.set(0,1.07,.075);g.add(rotor);
 rotor.add(mesh(new THREE.SphereGeometry(.036,14,10),wm));
 for(let i=0;i<3;i++){const bg=new THREE.BoxGeometry(.04,.52,.01,1,4,1);const p=bg.attributes.position;
  for(let k=0;k<p.count;k++){const y=p.getY(k)+.26;p.setX(k,p.getX(k)*(1-y/.52*.72));p.setY(k,y)}
  bg.computeVertexNormals();const b=mesh(bg,wm);b.rotation.z=i*Math.PI*2/3;rotor.add(b)}
 g.position.set(x,H(x,z)-.02,z);g.rotation.y=-1.25+rnd()*.12;g.scale.setScalar(0);g.visible=false;S.add(g);
 turbines.push({g,rotor,th,ph:rnd()*6,k:0,S:1.3})}
[-5.7,-6.65,-7.6,-8.55,-9.45].forEach((z,i)=>turbine(xc(z)+halfW(z)+1.45+(rnd()-.5)*.2,z,.2+i*.035));

// ---------- solar farm on the flats (rows unfold)
const SOL={x:P_SOLAR.x,z:P_SOLAR.z,cols:8,rows:6};
const solarPanels=new THREE.InstancedMesh(new THREE.BoxGeometry(.25,.012,.17),std('#24406b',{roughness:.24,metalness:.55}),SOL.cols*SOL.rows);
const solarLegs=new THREE.InstancedMesh((()=>{const g=new THREE.BoxGeometry(.018,.09,.018);g.translate(0,.045,0);return g})(),std('#c9c4bb'),SOL.cols*SOL.rows);
solarPanels.castShadow=solarLegs.castShadow=true;solarPanels.receiveShadow=true;S.add(solarPanels,solarLegs);
const sol=[];for(let r=0;r<SOL.rows;r++)for(let c=0;c<SOL.cols;c++){const x=SOL.x+(c-(SOL.cols-1)/2)*.27,z=SOL.z+(r-(SOL.rows-1)/2)*.3;sol.push({x,z,y:H(x,z),r,c,k:0})}
const solInv=mesh(new THREE.BoxGeometry(.14,.1,.1),std('#d8d3ca'));solInv.position.set(-.45,H(-.45,-4.4)+.05,-4.4);S.add(solInv);

// ---------- battery storage yard (containers drop in)
const BAT=[];for(let r=0;r<2;r++)for(let c=0;c<5;c++)BAT.push({x:P_BATT.x+(c-2)*.17,z:P_BATT.z+(r-.5)*.24,i:r*5+c,k:0});
const battMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.12,.2),std('#ffffff',{roughness:.55}),BAT.length);
battMesh.castShadow=battMesh.receiveShadow=true;BAT.forEach((b,i)=>battMesh.setColorAt(i,C(i%3?'#ecebe6':'#dfe9dc')));S.add(battMesh);

// ---------- substation
{const g=new THREE.Group(),steel=std('#9a9a96',{metalness:.4,roughness:.5}),tx=std('#56606a',{roughness:.5});
 const slab=mesh(new THREE.BoxGeometry(.86,.02,.66),std('#cfc9be'),false,true);slab.position.y=.01;g.add(slab);
 for(let i=0;i<3;i++){const t=mesh(new THREE.BoxGeometry(.13,.13,.11),tx);t.position.set(-.25+i*.22,.075,.1);g.add(t);
  const b=mesh(new THREE.CylinderGeometry(.012,.012,.08,8),std('#c6b9a4'));b.position.set(-.25+i*.22,.18,.1);g.add(b)}
 for(const x of[-.36,.36]){for(const z of[-.22,.22]){const p=mesh(new THREE.CylinderGeometry(.012,.014,.5,6),steel);p.position.set(x,.25,z);g.add(p)}
  const beam=mesh(new THREE.BoxGeometry(.03,.03,.5),steel);beam.position.set(x,.5,0);g.add(beam)}
 const house=mesh(new THREE.BoxGeometry(.2,.13,.14),std('#e9e3d8'));house.position.set(.22,.065,-.2);g.add(house);
 g.position.set(P_SUB.x,P_SUB.h,P_SUB.z);g.rotation.y=.15;S.add(g)}

// ---------- town: homes, market, school, lit streets
const houses=[];
const MARKET={x:1.85,z:2.85,w:.5,l:.62},SCHOOL={x:.42,z:3.92,w:.95,l:.62};
const inBox=(x,z,b,m)=>Math.abs(x-b.x)<b.w/2+m&&Math.abs(z-b.z)<b.l/2+m;
for(let gx=-.35;gx<=2.75;gx+=.33)for(let gz=2.2;gz<=4.7;gz+=.36){const x=gx+(rnd()-.5)*.07,z=gz+(rnd()-.5)*.07;
 if(Math.abs(z-3.32)<.18||Math.abs(x-1.2)<.18||inBox(x,z,MARKET,.14)||inBox(x,z,SCHOOL,.14))continue;
 if(Math.hypot(x-P_TOWN.x,(z-P_TOWN.z)*1.12)>1.6||x>rivX(z)-.4||x>shoreX(z)-.35||rnd()<.1)continue;
 houses.push({x,z,r:(Math.abs(z-3.32)<.5?0:(rnd()<.5?0:Math.PI/2))+(rnd()-.5)*.14,v:-1})}
VIL.forEach((p,vi)=>{for(let k=0;k<5;k++){const a=k/5*Math.PI*2+vi,d=.18+(k%2)*.14;houses.push({x:p.x+Math.cos(a)*d,z:p.z+Math.sin(a)*d,r:rnd()*Math.PI,v:vi})}});
const NH=houses.length;
const hWall=new THREE.InstancedMesh(new THREE.BoxGeometry(.2,.13,.17),std('#ffffff',{roughness:.85}),NH);
const hRoof=new THREE.InstancedMesh((()=>{const g=new THREE.ConeGeometry(.165,.1,4);g.rotateY(Math.PI/4);g.scale(1,1,.86);return g})(),std('#ffffff',{roughness:.6}),NH);
const winMat=new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false});
const hWin=new THREE.InstancedMesh(new THREE.BoxGeometry(.075,.045,.012),winMat,NH*2);
hWall.castShadow=hRoof.castShadow=hWall.receiveShadow=hRoof.receiveShadow=true;
const walls=['#efe6d6','#e8d4b8','#f3ede3','#dcc7a8','#e6dccd'].map(C),roofs=['#b0533b','#9b4b3a','#7c7469','#5f7f86','#b86a45'].map(C);
const WIN_ON=C('#ffc464'),WIN_OFF=C('#4f463e');
houses.forEach((h,i)=>{const y=H(h.x,h.z);h.y=y;O.rotation.set(0,h.r,0);O.scale.setScalar(1);O.position.set(h.x,y+.065,h.z);O.updateMatrix();hWall.setMatrixAt(i,O.matrix);
 O.position.y=y+.18;O.updateMatrix();hRoof.setMatrixAt(i,O.matrix);hWall.setColorAt(i,walls[i%5]);hRoof.setColorAt(i,roofs[(i*3)%5]);
 for(const s of[-1,1]){const fx=Math.cos(h.r),fz=-Math.sin(h.r),nx=Math.sin(h.r),nz=Math.cos(h.r);
  O.position.set(h.x+fx*s*.05+nx*.086,y+.075,h.z+fz*s*.05+nz*.086);O.updateMatrix();hWin.setMatrixAt(i*2+(s>0),O.matrix);hWin.setColorAt(i*2+(s>0),h.v<0?WIN_ON:WIN_OFF)}});
S.add(hWall,hRoof,hWin);
// market hall
{const g=new THREE.Group(),col=std('#e9e1d2');
 for(const x of[-.2,.2])for(const z of[-.26,0,.26]){const c=mesh(new THREE.BoxGeometry(.03,.16,.03),col);c.position.set(x,.08,z);g.add(c)}
 const rf=mesh(gable(.54,.15,.7),std('#b5573b',{roughness:.6}));rf.position.y=.16;g.add(rf);
 ['#e7b23c','#5f9a6a','#c8553d','#4f7fa0'].forEach((c,i)=>{const s=mesh(new THREE.BoxGeometry(.11,.05,.11),std(c));s.position.set(i%2?.09:-.09,.025,i<2?-.13:.13);g.add(s)});
 g.position.set(MARKET.x,H(MARKET.x,MARKET.z),MARKET.z);g.rotation.y=.04;S.add(g)}
// school: L-shaped block, yard, flagpole
{const g=new THREE.Group(),wall=std('#efe2c4'),roof=std('#a14a37',{roughness:.6});
 const a=mesh(new THREE.BoxGeometry(.9,.22,.2),wall);a.position.set(0,.11,-.18);g.add(a);
 const ar=mesh(gable(.24,.09,.94),roof);ar.rotation.y=Math.PI/2;ar.position.set(0,.22,-.18);g.add(ar);
 const b=mesh(new THREE.BoxGeometry(.2,.2,.42),wall);b.position.set(-.35,.1,.12);g.add(b);
 const br=mesh(gable(.24,.08,.46),roof);br.position.set(-.35,.2,.12);g.add(br);
 const yard=mesh(new THREE.BoxGeometry(.5,.012,.36),std('#d7cba9'),false,true);yard.position.set(.12,.006,.13);g.add(yard);
 const fp=mesh(new THREE.CylinderGeometry(.006,.006,.42,6),std('#f2f2f0'));fp.position.set(.32,.21,.22);g.add(fp);
 g.position.set(SCHOOL.x,H(SCHOOL.x,SCHOOL.z),SCHOOL.z);g.rotation.y=-.05;S.add(g)}
// streets
{const m=std('#d8ccb4',{roughness:1});const y=P_TOWN.h+.006;
 const a=mesh(new THREE.BoxGeometry(3.1,.012,.13),m,false,true);a.position.set(1.15,y,3.32);S.add(a);
 const b=mesh(new THREE.BoxGeometry(.13,.012,2.6),m,false,true);b.position.set(1.2,y,3.45);S.add(b);
 const c=mesh(new THREE.BoxGeometry(.11,.012,1.6),m,false,true);c.position.set(1.3,y-.002,1.45);c.rotation.y=.05;S.add(c)}
// streetlights
const lamps=[];for(let x=-.2;x<=2.7;x+=.42)lamps.push([x,3.32+(lamps.length%2?.11:-.11)]);
for(let z=2.15;z<=4.65;z+=.42)if(Math.abs(z-3.32)>.2)lamps.push([1.2+(lamps.length%2?.11:-.11),z]);
const lampPole=new THREE.InstancedMesh((()=>{const g=new THREE.CylinderGeometry(.006,.008,.26,5);g.translate(0,.13,0);return g})(),std('#57524c'),lamps.length);
const lampHead=new THREE.InstancedMesh(new THREE.SphereGeometry(.018,8,6),new THREE.MeshBasicMaterial({color:'#ffe2a6',toneMapped:false}),lamps.length);
lamps.forEach(([x,z],i)=>{const y=H(x,z);O.rotation.set(0,0,0);O.position.set(x,y,z);O.updateMatrix();lampPole.setMatrixAt(i,O.matrix);O.position.y=y+.265;O.updateMatrix();lampHead.setMatrixAt(i,O.matrix)});
lampPole.castShadow=true;S.add(lampPole,lampHead);

// ---------- rice paddies (left bank)
{const cells=[];for(let gx=-2.25;gx<=-.3;gx+=.4)for(let gz=-.95;gz<=1.8;gz+=.34){if(Math.hypot(gx-VIL[1].x,gz-VIL[1].z)<.75)continue;cells.push([gx+(rnd()-.5)*.03,gz])}
 const pm=new THREE.InstancedMesh(new THREE.BoxGeometry(.36,.014,.3),std('#ffffff',{roughness:.55}),cells.length);pm.receiveShadow=true;
 const pc=['#b6ca69','#a9c25f','#c3cf7b','#a3c18e','#9cbd73'].map(C);
 cells.forEach(([x,z],i)=>{O.rotation.set(0,.03,0);O.position.set(x,H(x,z)+.006,z);O.updateMatrix();pm.setMatrixAt(i,O.matrix);pm.setColorAt(i,pc[(i*7+(i>>2))%5])});S.add(pm)}

// ---------- transmission: trunk down the valley, spurs from each source
const lift=(x,z,dy)=>new THREE.Vector3(x,H(x,z)+dy,z);
const TOWER_H=1.0,ARM=.82;
const trunkZ=[-10.4,-8.8,-7.2,-5.6,-4.0,-2.5];
const towerPts=trunkZ.map(z=>[xc(z)+1.35,z]);const GS=[-1.9,-7.6];towerPts.push(GS);
const N_T=towerPts.length;
const tBody=new THREE.InstancedMesh(new THREE.CylinderGeometry(.03,.12,TOWER_H,4,5,true).translate(0,TOWER_H/2,0),std('#6c6863',{wireframe:true,roughness:.6}),N_T);
const tArm=new THREE.InstancedMesh(new THREE.BoxGeometry(.6,.022,.022),std('#6c6863',{roughness:.6}),N_T*2);
tBody.castShadow=tArm.castShadow=true;S.add(tBody,tArm);
const towerTop=[];
towerPts.forEach(([x,z],i)=>{const prev=towerPts[Math.max(0,i-1)],next=towerPts[Math.min(trunkZ.length-1,i+1)];
 const dir=i<trunkZ.length?new THREE.Vector2(next[0]-prev[0],next[1]-prev[1]):new THREE.Vector2(1,.1);const th=Math.atan2(dir.x,dir.y);
 const y=H(x,z);O.position.set(x,y,z);O.rotation.set(0,th,0);O.scale.setScalar(1);O.updateMatrix();tBody.setMatrixAt(i,O.matrix);
 O.position.y=y+ARM;O.updateMatrix();tArm.setMatrixAt(i*2,O.matrix);O.position.y=y+TOWER_H-.06;O.scale.set(.7,1,1);O.updateMatrix();tArm.setMatrixAt(i*2+1,O.matrix);
 towerTop.push(new THREE.Vector3(x,y+ARM+.04,z))});
O.scale.setScalar(1);
// network nodes [point, half spacing of conductors]
const N={};
trunkZ.forEach((z,i)=>N['T'+i]=[towerTop[i],.27]);N.GS=[towerTop[trunkZ.length],.27];
N.PH=[lift(P_PH.x,P_PH.z,.3),.1];N.GEO=[lift(P_GEO.x+.1,P_GEO.z+.1,.3),.1];N.WC=[lift(P_WC.x,P_WC.z,.28),.1];
N.SI=[solInv.position.clone().setY(solInv.position.y+.12),.08];N.CS=[lift(2.3,-1.15,.42),.1];N.BT=[lift(P_BATT.x+.35,P_BATT.z,.22),.06];
N.SUB=[lift(P_SUB.x,P_SUB.z,.5),.18];N.P1=[lift(1.33,1.65,.34),.06];N.P2=[lift(1.27,2.35,.34),.06];N.TOWN=[lift(1.2,3.1,.32),.06];
const WC_ON=mesh(new THREE.BoxGeometry(.16,.12,.12),std('#d8d3ca'));WC_ON.position.set(P_WC.x,P_WC.h+.06,P_WC.z);S.add(WC_ON);
for(const[x,z]of[[1.33,1.65],[1.27,2.35]]){const p=mesh(new THREE.CylinderGeometry(.01,.014,.36,6),std('#7a6a58'));p.position.set(x,H(x,z)+.18,z);S.add(p)}
const spans=[['PH','T0'],['T0','T1'],['T1','T2'],['T2','T3'],['T3','T4'],['T4','T5'],['T5','SUB'],['GEO','GS'],['GS','T2'],['WC','T2'],['SI','T4'],['CS','SUB'],['BT','SUB'],['SUB','P1'],['P1','P2'],['P2','TOWN']];
function sagSpan(a,b,sag,out,seg=10){for(let i=0;i<seg;i++){for(const u of[i/seg,(i+1)/seg]){const p=a.clone().lerp(b,u);p.y-=sag*4*u*(1-u);out.push(p.x,p.y,p.z)}}}
const wireMat=new THREE.LineBasicMaterial({color:'#4f4842',transparent:true,opacity:.6});
{const pts=[];for(const[a,b]of spans){const A=N[a],B=N[b];const d=B[0].clone().sub(A[0]);const perp=new THREE.Vector3(d.z,0,-d.x).normalize();
  const len=d.length(),sag=.04+len*.03;
  for(const s of[-1,1])sagSpan(A[0].clone().addScaledVector(perp,s*A[1]),B[0].clone().addScaledVector(perp,s*B[1]),sag,pts)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));S.add(new THREE.LineSegments(g,wireMat))}

// ---------- village connections: poles march out, then the homes light
const poleBody=[],poleSpec=[];const villages=VIL.map((v,vi)=>({v,vi,th:[.16,.3,.46,.62,.78][vi],tap:['P1','BT','T3','GS','T0'][vi],k:0,lit:0}));
villages.forEach(vg=>{const a=N[vg.tap][0],tx=a.x,tz=a.z,dx=vg.v.x-tx,dz=vg.v.z-tz,L=Math.hypot(dx,dz)-.3,n=Math.max(2,Math.round(L/.5));
 vg.poles=[];for(let j=1;j<=n;j++){const u=j/n*(L/(L+.3)),x=tx+dx*u+(j<n?(rnd()-.5)*.06:0),z=tz+dz*u;vg.poles.push({x,z,y:H(x,z),idx:poleSpec.length});poleSpec.push(0)}
 const pts=[];let prev=a.clone();for(const p of vg.poles){const top=new THREE.Vector3(p.x,p.y+.33,p.z);sagSpan(prev,top,.035,pts,6);prev=top}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setDrawRange(0,0);
 vg.line=new THREE.LineSegments(g,wireMat);vg.segPer=12;S.add(vg.line)});
const poleM=new THREE.InstancedMesh((()=>{const g=new THREE.CylinderGeometry(.009,.013,.34,5);g.translate(0,.17,0);return g})(),std('#7a6a58'),poleSpec.length);
const poleX=new THREE.InstancedMesh((()=>{const g=new THREE.BoxGeometry(.09,.012,.012);g.translate(0,.32,0);return g})(),std('#6a5d50'),poleSpec.length);
poleM.castShadow=true;S.add(poleM,poleX);

// ---------- forest on the slopes
const trees=[];
const avoid=[...pads.map(p=>[p.x,p.z,p.r+.25]),...towerPts.map(([x,z])=>[x,z,.3]),...turbines.map(t=>[t.g.position.x,t.g.position.z,.25]),[-1.25,.4,1.35],[damX,DAMZ+.4,3.4]];
for(let i=0;i<4000&&trees.length<560;i++){const x=X0+rnd()*(X1-X0),z=Z0+rnd()*(Z1-Z0),h=H(x,z),f=floorH(z);
 if(rimA(x,z)<.5||h<.08||(z<DAMZ&&h<RES+.08)||riverK(x,z)>.08)continue;
 const hill=h-f>.16;if(!hill&&rnd()>.12)continue;
 if(avoid.some(([ax,az,r])=>Math.hypot(x-ax,z-az)<r))continue;
 if(x>-.6&&x<3&&z>1.6&&z<5)continue;
 trees.push({x,z,y:h,k:.75+rnd()*.6,palm:z>-1&&!hill})}
const trunkG=new THREE.CylinderGeometry(.014,.022,.2,6);trunkG.translate(0,.1,0);
const crownG=new THREE.IcosahedronGeometry(.11,2);
const tTrunk=new THREE.InstancedMesh(trunkG,std('#6b4f36'),trees.length),tCrown=new THREE.InstancedMesh(crownG,std('#ffffff',{roughness:.9}),trees.length);
tTrunk.castShadow=tCrown.castShadow=true;tCrown.receiveShadow=true;
const greens=['#4f7a3c','#5e8a45','#45703a','#6a9450','#3f6936'].map(C);
trees.forEach((t,i)=>{const s=t.k;O.rotation.set(0,rnd()*6,0);O.position.set(t.x,t.y-.02,t.z);O.scale.set(s,s*(t.palm?1.4:1),s);O.updateMatrix();tTrunk.setMatrixAt(i,O.matrix);
 O.position.y=t.y+(t.palm?.28:.21)*s;O.scale.set(s*(t.palm?1.2:1),s*(t.palm?.55:1.12),s*(t.palm?1.2:1));O.updateMatrix();tCrown.setMatrixAt(i,O.matrix);tCrown.setColorAt(i,greens[i%5])});
O.scale.setScalar(1);S.add(tTrunk,tCrown);
// former coal site: young trees take over once the plant is gone
const regrow=[];for(let i=0;i<22;i++){const a=rnd()*6.28,d=.15+rnd()*.62,x=P_COAL.x+Math.cos(a)*d,z=P_COAL.z+Math.sin(a)*d;regrow.push({x,z,y:H(x,z),k:.55+rnd()*.45,th:.88+rnd()*.09})}
const rTrunk=new THREE.InstancedMesh(trunkG,std('#6b4f36'),regrow.length),rCrown=new THREE.InstancedMesh(crownG,std('#ffffff',{roughness:.9}),regrow.length);
rTrunk.castShadow=rCrown.castShadow=true;regrow.forEach((r,i)=>rCrown.setColorAt(i,greens[(i*3)%5].clone().lerp(C('#8fbf5a'),.35)));S.add(rTrunk,rCrown);

// ---------- smoke, steam, spillway mist (sprites dissolve into the paper fog)
const WIND=new THREE.Vector3(-.55,0,-.83);
function sprites(n,col,op){const a=[];for(let i=0;i<n;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:puffTex,color:col,transparent:true,depthWrite:false,opacity:0}));m.renderOrder=3;S.add(m);a.push({m,age:rnd()*4,life:3+rnd()*1.6,dx:rnd()-.5,dz:rnd()-.5,s:i%2})}return a}
const smoke=sprites(56,'#7b746c'),steam=sprites(34,'#ffffff'),mist=sprites(12,'#ffffff');
const tmp=new THREE.Vector3(),tmp2=new THREE.Vector3();

// ---------- glows: windows + streetlights (additive, always lit in town)
const glowPts=[];
houses.forEach((h,i)=>glowPts.push({p:new THREE.Vector3(h.x+Math.sin(h.r)*.12,h.y+.1,h.z+Math.cos(h.r)*.12),c:C('#ffae4a'),v:h.v,s:1}));
lamps.forEach(([x,z])=>glowPts.push({p:new THREE.Vector3(x,H(x,z)+.27,z),c:C('#ffd48a'),v:-1,s:1}));
[[MARKET.x,MARKET.z,.12],[SCHOOL.x-.2,SCHOOL.z-.06,.12],[SCHOOL.x+.15,SCHOOL.z-.06,.12]].forEach(([x,z,dy])=>glowPts.push({p:new THREE.Vector3(x,H(x,z)+dy,z),c:C('#ffbe5c'),v:-1,s:1}));
const gGeo=new THREE.BufferGeometry();gGeo.setAttribute('position',new THREE.Float32BufferAttribute(glowPts.flatMap(g=>[g.p.x,g.p.y,g.p.z]),3));
gGeo.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(glowPts.length*3),3));
const glowMat=new THREE.PointsMaterial({size:.95,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
const glows=new THREE.Points(gGeo,glowMat);glows.renderOrder=4;S.add(glows);

// ---------- energy pulses along the lines (colour = source)
function pathOf(names){const c=new THREE.CatmullRomCurve3(names.map(n=>N[n][0].clone()),false,'centripetal');const pts=c.getSpacedPoints(260);return{pts,len:c.getLength()}}
const TAIL=['SUB','P1','P2','TOWN'];
const SRC={
 coal:{col:C('#5b4b40'),path:pathOf(['CS',...TAIL]),rate:0},
 geo:{col:C('#e4572e'),path:pathOf(['GEO','GS','T2','T3','T4','T5',...TAIL]),rate:0},
 hydro:{col:C('#2f8fd8'),path:pathOf(['PH','T0','T1','T2','T3','T4','T5',...TAIL]),rate:0},
 wind:{col:C('#17a58f'),path:pathOf(['WC','T2','T3','T4','T5',...TAIL]),rate:0},
 solar:{col:C('#f0a500'),path:pathOf(['SI','T4','T5',...TAIL]),rate:0},
 batt:{col:C('#4f9a3a'),path:pathOf(['BT',...TAIL]),rate:0}};
for(const s of Object.values(SRC))s.acc=rnd();
const NP=140,TR=4,pul=[];for(let i=0;i<NP;i++)pul.push({on:false,u:0,src:null});
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(NP*TR*3),3));pGeo.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(NP*TR*4),4));
const dotTex=radTex([[0,1],[.35,.95],[.6,.35],[1,0]]);
const pulseMat=new THREE.PointsMaterial({size:2.1,map:dotTex,vertexColors:true,transparent:true,depthWrite:false,depthTest:false,fog:false});
const pulses=new THREE.Points(pGeo,pulseMat);pulses.frustumCulled=false;pulses.renderOrder=5;S.add(pulses);
function samplePath(path,u,out){const f=u*(path.pts.length-1),i=Math.floor(f),k=f-i,a=path.pts[i],b=path.pts[Math.min(i+1,path.pts.length-1)];return out.copy(a).lerp(b,k)}
const fogFade=p=>1-ss(FOG_NEAR-4,FOG_FAR,p.distanceTo(cam.position));

// ---------- light keys: hazy morning -> clear midday -> golden late afternoon
const SUN_A=C('#ffe6c4'),SUN_B=C('#fff4e2'),SUN_C=C('#ffb06a'),HEMI_A=C('#fff4e4'),HEMI_C=C('#ffe0bd');
const SUN_DA=new THREE.Vector3(-.62,.66,.3).normalize(),SUN_DC=new THREE.Vector3(-.82,.3,-.05).normalize(),sunDir=new THREE.Vector3();

// ---------- source tags: appear as each source comes online, and near the pointer
const tagsEl=document.getElementById('vytags');const ST={};
const TAGS=[
 {c:'#2f8fd8',txt:()=> 'Hydro · dam and spillway',p:new THREE.Vector3(damX,RES+.55,DAMZ),on:()=>ST.hydro},
 {c:'#e4572e',txt:()=>ST.geo2>.5?'Geothermal · second unit':'Geothermal',p:new THREE.Vector3(P_GEO.x,P_GEO.h+.95,P_GEO.z),on:()=>1,trig:()=>ST.geo2>.5},
 {c:'#17a58f',txt:()=> 'Wind · ridge turbines',p:turbines[2].g.position.clone().add(new THREE.Vector3(0,1.85,0)),on:()=>ST.wind},
 {c:'#f0a500',txt:()=> 'Solar farm',p:new THREE.Vector3(SOL.x,H(SOL.x,SOL.z)+.45,SOL.z),on:()=>ST.solar},
 {c:'#4f9a3a',txt:()=> 'Battery storage',p:new THREE.Vector3(P_BATT.x,P_BATT.h+.42,P_BATT.z),on:()=>ST.batt},
 {c:'#5b4b40',txt:()=>ST.t<.64?'Coal plant':ST.t<.9?'Coal · winding down':'Former coal site · replanted',p:new THREE.Vector3(P_COAL.x,P_COAL.h+1.55,P_COAL.z),on:()=>1,trig:()=>ST.t>=.64,trig2:()=>ST.t>=.9},
 {c:'#d9a03a',txt:()=> 'Town · steady supply',p:new THREE.Vector3(1.2,P_TOWN.h+.55,3.3),on:()=>1}
];
TAGS.forEach(g=>{g.el=document.createElement('div');g.el.className='vy-tag';g.el.style.setProperty('--c',g.c);tagsEl.appendChild(g.el);g.was=0;g.at=-1e9;g.last='';g.a=0});
const mixEls=[...document.querySelectorAll('#vymix i')];

// ---------- interaction
let tgt=0,T=0,lastMove=-1e9,px=.62,py=.5,cpx=.62,cpy=.5,inside=false;
function fromPointer(e){const r=panel.getBoundingClientRect();px=clamp((e.clientX-r.left)/r.width);py=clamp((e.clientY-r.top)/r.height);tgt=clamp((px-L0-.03)/(1-L0-.09));lastMove=performance.now()}
panel.addEventListener('pointermove',fromPointer);
panel.addEventListener('pointerdown',e=>{inside=true;fromPointer(e)});
panel.addEventListener('pointerenter',()=>inside=true);
panel.addEventListener('pointerleave',()=>{inside=false;lastMove=performance.now()});
panel.addEventListener('pointercancel',()=>{inside=false;lastMove=performance.now()});
let visible=true;new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(panel);

const yr=document.getElementById('vypct'),cap=document.getElementById('vycap'),chips=[...document.querySelectorAll('.vy-chip')];
const caps=[[0,'Coal on the coast carries the valley'],[.08,'The spillway runs; hydro joins geothermal'],[.2,'Turbines rise along the ridge'],[.34,'A second geothermal unit comes online'],
 [.42,'Solar rows unfold across the flats'],[.56,'Batteries settle in by the substation'],[.66,'The coal plant winds down'],[.87,'Coal retired; every village on the line']];
const clock=new THREE.Clock();let autoT=0,capWant='',capTO=0;
const smogEl=document.getElementById('vysmog'),SMOG_P=new THREE.Vector3(P_COAL.x-.6,P_COAL.h+1.1,P_COAL.z-.8);
const RM=matchMedia('(prefers-reduced-motion: reduce)');
S.updateMatrixWorld(true);
const IDENT=new THREE.Matrix4(),HIDE=new THREE.Matrix4().makeScale(0,0,0);

function frame(){requestAnimationFrame(frame);if(!visible||document.hidden){clock.getDelta();return}
 const dt=Math.min(clock.getDelta(),.05),now=performance.now(),time=now/1000;
 if(!inside&&now-lastMove>2500&&RM.matches){tgt=1}
 else if(!inside&&now-lastMove>2500){autoT+=dt;const ph=(autoT%26)/26;tgt=ph<.46?ease(ph/.46):ph<.62?1:ph<.94?1-ease((ph-.62)/.32):0}
 else autoT=T<.5?T*.46*26:(.62+(1-T)*.32)*26;
 T+=(tgt-T)*Math.min(1,dt*2.4);const t=T;

 // --- camera: slow drift + gentle pointer parallax (depth)
 cpx+=(px-cpx)*dt*2;cpy+=(py-cpy)*dt*2;
 pose(-.9+(cpx-.5)*.1+Math.sin(time*.11)*.025,.3+(cpy-.5)*-.04+Math.sin(time*.07)*.008);

 // --- source states
 const hydroK=ss(.08,.18,t),geo2=back((t-.34)/.1);
 const coalOn=1-ss(.64,.86,t),smokeK=1-ss(.62,.8,t),grey=ss(.7,.88,t),demo=ss(.86,.97,t);
 // geothermal second unit
 geoTowers[1].scale.set(Math.max(geo2,.001),Math.max(geo2,.001),Math.max(geo2,.001));geoTowers[1].visible=geo2>.002;
 // hydro
 spillMat.opacity=.85*hydroK;spillTex.offset.y=(spillTex.offset.y+dt*1.5)%1;
 // wind
 let windSum=0;for(const w of turbines){const k=back((t-w.th)/.1);w.k=clamp(k);windSum+=w.k;w.g.visible=k>.002;w.g.scale.setScalar(Math.max(k,.001)*w.S);
  w.rotor.rotation.z-=dt*(2.4+.6*Math.sin(time*.3+w.ph))*ss(.85,1,k)}
 // solar rows unfold row by row
 let solSum=0;sol.forEach((p,i)=>{const k=back((t-.42-p.r*.024-p.c*.006)/.08);p.k=clamp(k);solSum+=p.k;
  if(k<=.002){solarPanels.setMatrixAt(i,HIDE);solarLegs.setMatrixAt(i,HIDE);return}
  O.rotation.set(0,0,0);O.position.set(p.x,p.y,p.z);O.scale.set(1,Math.max(.001,clamp(k*1.6)),1);O.updateMatrix();solarLegs.setMatrixAt(i,O.matrix);
  O.position.y=p.y+.1;O.rotation.set(0,0,.48*clamp(k));O.scale.set(Math.max(k,.001),1,1);O.updateMatrix();solarPanels.setMatrixAt(i,O.matrix)});
 O.scale.setScalar(1);O.rotation.set(0,0,0);solarPanels.instanceMatrix.needsUpdate=solarLegs.instanceMatrix.needsUpdate=true;
 // batteries drop in
 let batSum=0;BAT.forEach(b=>{const k=clamp((t-.56-b.i*.012)/.08);b.k=k;batSum+=k;
  if(k<=.001){battMesh.setMatrixAt(b.i,HIDE);return}
  const f=clamp(k/.7),bo=clamp((k-.7)/.3);const y=P_BATT.h+.06+2.4*(1-f*f)+.1*Math.sin(bo*Math.PI)*(1-bo);
  O.position.set(b.x,y,b.z);O.rotation.set(0,0,0);O.updateMatrix();battMesh.setMatrixAt(b.i,O.matrix)});
 battMesh.instanceMatrix.needsUpdate=true;
 // coal plant winds down
 for(const m of coalMats)m.color.copy(m.base).lerp(COAL_GREY,grey*.75);
 for(const s of coalStacks)s.scale.y=Math.max(.12,1-.88*demo);
 for(const p of coalPiles)p.scale.setScalar(Math.max(.05,1-grey*.95));

 // --- light through the day
 const noon=ss(0,.5,t),gold=ss(.68,1,t);
 sun.color.copy(SUN_A).lerp(SUN_B,noon).lerp(SUN_C,gold);sun.intensity=2.35+.55*noon-.25*gold;
 hemi.color.copy(HEMI_A).lerp(HEMI_C,gold);hemi.intensity=1.02+.1*noon-.18*gold;
 sunDir.copy(SUN_DA).lerp(SUN_DC,gold).normalize();sun.position.copy(TGT).addScaledVector(sunDir,26);
 R.toneMappingExposure=1.02+.05*noon;
 // --- the old coal site is replanted
 regrow.forEach((r,i)=>{const k=back((t-r.th)/.07);if(k<=.002){rTrunk.setMatrixAt(i,HIDE);rCrown.setMatrixAt(i,HIDE);return}
  const s=r.k*k;O.rotation.set(0,i,0);O.position.set(r.x,r.y-.02,r.z);O.scale.setScalar(s);O.updateMatrix();rTrunk.setMatrixAt(i,O.matrix);
  O.position.y=r.y+.21*s;O.scale.set(s,s*1.12,s);O.updateMatrix();rCrown.setMatrixAt(i,O.matrix)});
 O.scale.setScalar(1);O.rotation.set(0,0,0);rTrunk.instanceMatrix.needsUpdate=rCrown.instanceMatrix.needsUpdate=true;

 // --- smoke from the stacks
 for(const p of smoke){p.age+=dt;if(p.age>p.life){p.age=0;p.dx=rnd()-.5;p.dz=rnd()-.5}
  const k=p.age/p.life;const st=coalStacks[p.s];st.getWorldPosition(tmp);tmp.y+=1.25*st.scale.y;
  p.m.position.set(tmp.x+WIND.x*k*1.9+p.dx*.25*k,tmp.y+k*1.7,tmp.z+WIND.z*k*1.9+p.dz*.25*k);
  p.m.scale.setScalar(.18+k*1.05);p.m.material.opacity=smokeK*.78*(1-k)*Math.min(1,p.age*5);
  p.m.material.color.setRGB(.15+k*.32,.14+k*.32,.13+k*.31)}
 // geothermal steam (legacy unit always; second unit when built)
 for(const p of steam){p.age+=dt*1.1;if(p.age>p.life){p.age=0;p.dx=rnd()-.5;p.dz=rnd()-.5}
  const k=p.age/p.life,tw=geoTowers[p.s];tw.getWorldPosition(tmp);tmp.y+=.42*tw.scale.y;
  const on=p.s?clamp(geo2):1;
  p.m.position.set(tmp.x+WIND.x*k*.8+p.dx*.15*k,tmp.y+k*1.1,tmp.z+WIND.z*k*.8+p.dz*.15*k);
  p.m.scale.setScalar(.14+k*.7);p.m.material.opacity=on*.75*(1-k)*Math.min(1,p.age*4)}
 // spillway mist
 for(const p of mist){p.age+=dt;if(p.age>p.life*.6){p.age=0;p.dx=rnd()-.5;p.dz=rnd()-.5}
  const k=p.age/(p.life*.6);p.m.position.set(damX-.2+p.dx*.8,damY+.08+k*.35,DAMZ+.9+k*.3+p.dz*.2);
  p.m.scale.setScalar(.2+k*.4);p.m.material.opacity=hydroK*.6*(1-k)}

 // --- villages connect one by one
 villages.forEach(vg=>{const vp=clamp((t-vg.th)/.1),n=vg.poles.length,f=vp*(n+1);
  vg.poles.forEach((p,j)=>{const k=back(f-j);poleSpec[p.idx]=k;
   if(k<=.002){poleM.setMatrixAt(p.idx,HIDE);poleX.setMatrixAt(p.idx,HIDE);return}
   O.position.set(p.x,p.y,p.z);O.rotation.set(0,0,0);O.scale.set(1,Math.max(k,.001),1);O.updateMatrix();poleM.setMatrixAt(p.idx,O.matrix);poleX.setMatrixAt(p.idx,O.matrix)});
  let spansOn=0;vg.poles.forEach((p,j)=>{if(clamp(f-j)>.7)spansOn=j+1});vg.line.geometry.setDrawRange(0,spansOn*vg.segPer);
  vg.lit=clamp(f-n)});
 O.scale.setScalar(1);poleM.instanceMatrix.needsUpdate=poleX.instanceMatrix.needsUpdate=true;
 // windows + glows
 houses.forEach((h,i)=>{if(h.v<0)return;const l=villages[h.v].lit;
  const c=WIN_OFF.clone().lerp(WIN_ON,l);hWin.setColorAt(i*2,c);hWin.setColorAt(i*2+1,c)});hWin.instanceColor.needsUpdate=true;
 {const ca=gGeo.attributes.color;glowPts.forEach((g,i)=>{let a=1;if(g.v>=0){const l=villages[g.v].lit;a=l+.9*Math.sin(Math.PI*l)}
   a*=fogFade(g.p)*(.82+.18*Math.sin(time*2.1+i*1.7));ca.setXYZ(i,g.c.r*a*.7,g.c.g*a*.7,g.c.b*a*.7)});ca.needsUpdate=true}

 // --- clean share (illustrative, from the scene's own sources)
 const windAvg=windSum/turbines.length,solAvg=solSum/sol.length,batAvg=batSum/BAT.length;
 const gGeoW=1+.6*clamp(geo2),gHyd=1.2*hydroK,gWind=1.5*windAvg,gSol=1.9*solAvg,gCoal=5*coalOn;
 const clean=gGeoW+gHyd+gWind+gSol,share=clean/(clean+gCoal);
 // --- pulses: spawn per source in proportion to its live output
 SRC.coal.rate=3.2*coalOn;SRC.geo.rate=1.0*gGeoW;SRC.hydro.rate=1.1*hydroK;SRC.wind.rate=1.5*windAvg;SRC.solar.rate=1.8*solAvg;SRC.batt.rate=.9*batAvg;
 for(const s of Object.values(SRC)){s.acc+=s.rate*dt;while(s.acc>=1){s.acc-=1;const f=pul.find(p=>!p.on);if(f){f.on=true;f.u=0;f.src=s}else break}}
 {const pa=pGeo.attributes.position,ca=pGeo.attributes.color;pul.forEach((p,i)=>{
   const off=()=>{for(let k=0;k<TR;k++){pa.setXYZ(i*TR+k,0,-50,0);ca.setXYZW(i*TR+k,0,0,0,0)}};
   if(!p.on){off();return}
   p.u+=dt*2.6/p.src.path.len;if(p.u>=1){p.on=false;off();return}
   for(let k=0;k<TR;k++){const u=Math.max(0,p.u-k*.11/p.src.path.len);samplePath(p.src.path,u,tmp);pa.setXYZ(i*TR+k,tmp.x,tmp.y+.02,tmp.z);
    const a=Math.min(1,p.u*10,(1-p.u)*7)*fogFade(tmp)*(1-k/TR)*(k?.55:1)*(p.src===SRC.coal?.8:.95);
    ca.setXYZW(i*TR+k,p.src.col.r,p.src.col.g,p.src.col.b,a)}});
  pa.needsUpdate=ca.needsUpdate=true}

 // --- mix bar (illustrative, from the scene's own sources)
 {const parts=[gCoal,gGeoW,gHyd,gWind,gSol],tot=parts.reduce((a,b)=>a+b,0);parts.forEach((v,i)=>mixEls[i].style.width=(v/tot*100).toFixed(2)+'%')}
 // --- coastal smog, clears as the coal plant winds down
 {const W=panel.clientWidth,Hh=panel.clientHeight;tmp.copy(SMOG_P).project(cam);
  smogEl.style.setProperty('--sx',((tmp.x+1)/2*W).toFixed(0)+'px');smogEl.style.setProperty('--sy',((1-tmp.y)/2*Hh).toFixed(0)+'px');
  smogEl.style.opacity=(.85*smokeK).toFixed(3)}
 // --- tags
 Object.assign(ST,{t,hydro:hydroK,geo2:clamp(geo2),wind:windAvg,solar:solAvg,batt:batAvg});
 {const W=panel.clientWidth,Hh=panel.clientHeight;
  for(const g of TAGS){const on=g.on(),trig=g.trig?(g.trig()?1:0)+(g.trig2&&g.trig2()?1:0):(on>.5?1:0);
   if(trig>g.was)g.at=now;g.was=trig;
   tmp.copy(g.p).project(cam);const x=(tmp.x+1)/2*W,y=(1-tmp.y)/2*Hh;
   const small=W*(1-L0)<640,near=inside&&!COARSE?ss(90,40,Math.hypot(x-px*W,y-py*Hh)):0,recent=small?1-ss(1900,2500,now-g.at):1-ss(3200,3900,now-g.at);
   let a=Math.max(near,recent)*ss(.3,.6,on);
   if(x<W*(L0+.03)||x>W-24||y<14||y>Hh-10)a=0;
   g.ta=a;g.near=near;g.small=small;g.x=x;g.y=y}
  // on small scenes, at most two labels at once: the newest
  {const live=TAGS.filter(g=>g.ta>.01&&g.near<.01).sort((a,b)=>b.at-a.at);if(TAGS[0].small)live.slice(2).forEach(g=>g.ta=0)}
  for(const g of TAGS){const x=g.x,y=g.y,a=g.ta;
   g.a+=(a-g.a)*Math.min(1,dt*8);
   const tx=g.txt();if(tx!==g.last){g.el.textContent=tx;g.last=tx}
   g.w=g.el.offsetWidth||110;g.sx=clamp(x,g.w/2+6,W*(1-BF)-g.w/2-6);g.sy=y-6+(1-g.a)*6}
  for(const g of TAGS)if(g.sy<HUDB&&g.sx+g.w/2>HUDL){g.sx=HUDL-g.w/2;if(g.sx-g.w/2<W*(L0+.03))g.a=0}
  const vis=TAGS.filter(g=>g.a>.02).sort((a,b)=>b.sy-a.sy);
  for(let i=0;i<vis.length;i++)for(let j=0;j<i;j++){const A=vis[i],B=vis[j];
   if(Math.abs(A.sx-B.sx)<(A.w+B.w)/2+6&&Math.abs(A.sy-B.sy)<24)A.sy=B.sy-26}
  for(const g of TAGS){g.el.style.opacity=g.a.toFixed(3);g.el.style.transform=`translate(${g.sx.toFixed(1)}px,${g.sy.toFixed(1)}px) translate(-50%,-100%)`}}

 // --- sea swell
 for(let i=0;i<seaP.count;i++){const x=sea0[i*3],z=sea0[i*3+2];seaP.setY(i,.012*Math.sin(x*2.3+time*1.3)+.009*Math.sin(z*3.1-time*1.05))}
 seaP.needsUpdate=true;sea.geometry.computeVertexNormals();

 // --- HUD
 yr.textContent=Math.round(share*100)+'%';let cc=caps[0][1];for(const[k,s]of caps)if(t>=k)cc=s;if(cc!==capWant){capWant=cc;cap.classList.add('out');clearTimeout(capTO);capTO=setTimeout(()=>{cap.textContent=capWant;cap.classList.remove('out')},330)}
 for(const ch of chips)ch.classList.toggle('on',t>=+ch.dataset.on);

 R.render(S,cam);if(!shown){shown=true;ROOT.classList.add('vy-live');panel.classList.add('on');size()}}
let shown=false;
FITP.push(new THREE.Vector3(P_GEO.x,P_GEO.h+.6,P_GEO.z),new THREE.Vector3(damX,RES+.3,DAMZ),new THREE.Vector3(P_TOWN.x,P_TOWN.h,P_TOWN.z+1),
 new THREE.Vector3(P_COAL.x,P_COAL.h+1.4,P_COAL.z),new THREE.Vector3(P_SOLAR.x,P_SOLAR.h,P_SOLAR.z),new THREE.Vector3(P_BATT.x,P_BATT.h,P_BATT.z),
 ...VIL.map(v=>new THREE.Vector3(v.x,v.h,v.z)),...turbines.map(w=>w.g.position.clone().add(new THREE.Vector3(0,1.6,0))));
size();frame();
