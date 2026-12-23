import * as T from './vendor/three.js';

const stage = document.querySelector('#stage');
const canvas = document.createElement('canvas');
const context = canvas.getContext('webgl2', {alpha:true, antialias:true});
if (context) buildComputer();

function buildComputer(){
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const scene = new T.Scene(), rig = new T.Group();
  scene.add(rig);
  const camera = new T.OrthographicCamera(-4,4,3.36,-3.36,.1,80);
  camera.position.set(0,8,21);
  camera.lookAt(0,2,0);
  scene.add(new T.HemisphereLight(0xfff9ee,0xc2ac98,1.7));
  const key = new T.DirectionalLight(0xfff9ec,2.05);
  key.position.set(-6,9,5);
  scene.add(key);
  const cream=0xeee3ca, beige=0xc5b89e, dark=0x343633, orange=0xff5416;
  function box(x,y,z,w,h,d,color,r=.03,parent=rig){
    const geometry = r ? new T.RoundedBoxGeometry(w,h,d,2,r) : new T.BoxGeometry(w,h,d);
    const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.68}));
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function panel(x,y,z,w,h,texture,parent=rig){
    const mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function paint(w,h,draw){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    draw(c.getContext('2d'));
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  function shadow(x,z,w,d){
    const tex=paint(256,256,c=>{
      const g=c.createRadialGradient(128,128,0,128,128,128);
      g.addColorStop(0,'#39260bd0');g.addColorStop(.48,'#40240c65');g.addColorStop(1,'#492a0800');
      c.fillStyle=g;c.fillRect(0,0,256,256);
    });
    panel(x,.002,z,w,d,tex).rotation.x=-Math.PI/2;
  }
  shadow(.22,-.56,6.4,4.8);shadow(0,1.7,5.4,2.15);shadow(2.38,1.5,1.28,1.7);
  // Desktop chassis, drive and front indicator
  box(0,.13,-.68,3.86,.22,2.7,dark);
  box(0,.62,-.68,4.36,.93,3.04,cream,.1);
  box(0,.44,-.68,4.37,.045,3.05,beige);
  for(let i=0;i<18;i++) box(-1.92+i*.084,.76,.845,.04,.34,.02,dark,.01);
  box(1.08,.76,.85,1.72,.31,.04,beige);
  box(1.08,.78,.875,1.5,.095,.02,dark);
  box(1.69,.59,.89,.28,.085,.08,orange);
  const led=box(-.08,.78,.86,.14,.08,.06,orange);
  box(0,1.16,-.74,2.95,.19,2.08,beige,.07);
  // CRT shell and inset glass
  box(0,2.70,-.92,3.44,2.84,2.46,beige,.23);
  box(0,2.7,.14,3.62,2.94,.84,cream,.18);
  box(0,2.82,.56,3.18,2.32,.19,beige,.16);
  box(0,2.82,.63,3.01,2.16,.17,0x53564c,.14);
  box(0,2.82,.69,2.91,2.05,.16,0x122d27,.14);
  for(let i=0;i<13;i++)box(0,3.49,-1.88+i*.115,3.45,.69,.051,0x605b4f,.02);
  for(let i=0;i<7;i++)box(.42+i*.092,1.47,.56,.045,.16,.03,dark);
  box(1.39,1.47,.59,.32,.16,.12,orange);
  panel(-1.22,1.46,.568,.65,.22,paint(300,100,c=>{
    c.fillStyle='#242520';c.font='bold 85px monospace';c.fillText('RS–01',8,80);
  }));
  const face=panel(0,2.82,.774,2.74,1.87,paint(640,440,c=>{
    c.fillStyle='#16332b';c.fillRect(0,0,640,440);
    c.shadowColor='#6dffa6';c.shadowBlur=15;c.fillStyle='#abffbe';
    c.font='bold 96px monospace';c.fillText('hello_',140,246);
    c.shadowBlur=0;c.fillStyle='#00291c55';
    for(let i=0;i<440;i+=5)c.fillRect(0,i,640,2);
  }));
  // A separate cursor allows a blink without redrawing the texture.
  const cursor=box(.59,2.64,.781,.3,.19,.002,0x16332b,0);
  cursor.material=new T.MeshBasicMaterial({color:0x16332b});
  const keyboard=new T.Group();rig.add(keyboard);
  keyboard.position.set(-.26,.16,1.78);keyboard.rotation.x=.105;
  box(0,0,0,3.94,.23,1.36,beige,.08,keyboard);
  box(0,.11,0,3.84,.08,1.27,dark,.04,keyboard);
  for(let row=0;row<5;row++)for(let col=0;col<15;col++){
    if(row===4 && col>3 && col<11)continue;
    const space=row===4&&col===3;
    const color=space||(!row&&!col)||(col===14&&row===2)?orange:col<2||col>12||!row||row===4?0x928b7d:cream;
    box((col-7+(space?3.5:0))*.25,.21,(row-2)*.244,space?1.97:.224,.146,.215,color,.035,keyboard);
  }
  box(2.38,.19,1.51,.66,.36,1,cream,.17);
  box(2.38,.347,1.36,.025,.04,.38,dark);
  const cord=new T.CatmullRomCurve3([[2.38,.15,1.1],[2.61,.12,.4],[2.95,.09,-.7],[2.24,.09,-1.3],[1.9,.12,-1]].map(p=>new T.Vector3(...p)));
  rig.add(new T.Mesh(new T.TubeGeometry(cord,40,.032,8,false),new T.MeshStandardMaterial({color:dark})));
  let angle=-.48,target=angle,drag=null,on=true,frame=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function render(){
    frame=0;
    angle+=reduce.matches?target-angle:(target-angle)*.15;
    rig.rotation.y=angle;
    renderer.render(scene,camera);
    if(Math.abs(angle-target)>.001)requestRender();
  }
  function requestRender(){if(!frame)frame=requestAnimationFrame(render)}
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(stage.clientWidth,stage.clientHeight,false);
    render();
  }
  resize();
  stage.append(canvas);
  const poster=stage.querySelector('img');
  poster.hidden=true;
  const controls=document.querySelector('figcaption');
  controls.hidden=false;
  new ResizeObserver(resize).observe(stage);
  canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    if(drag===null)return;
    target+=(e.clientX-drag)*.012;drag=e.clientX;requestRender();
  };
  canvas.onlostpointercapture=()=>drag=null;
  document.querySelector('#prev').onclick=()=>{target-=.52;requestRender()};
  document.querySelector('#next').onclick=()=>{target+=.52;requestRender()};
  document.querySelector('#power').onclick=e=>{
    on=!on;face.visible=on;cursor.visible=false;
    led.material.color.set(on?orange:dark);
    e.currentTarget.setAttribute('aria-label',on?'Switch off monitor':'Switch on monitor');
    requestRender();
  };
  canvas.onwebglcontextlost=()=>{poster.hidden=false;canvas.hidden=true;controls.hidden=true};
  let visible=true;
  new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe(stage);
  cursor.visible=false;
  setInterval(()=>{
    if(!visible||document.hidden||!on||reduce.matches)return;
    cursor.visible=!cursor.visible;requestRender();
  },680);
  if(!reduce.matches){angle=-.8;requestRender()}
}
