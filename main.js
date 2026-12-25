{
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fit=(c)=>{const d=Math.min(2,devicePixelRatio||1);c.width=c.clientWidth*d;c.height=c.clientHeight*d;const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return x};
// Steel blue in the distance, near white up close
const N=24,ramp=Array.from({length:N},(_,i)=>{const t=i/(N-1),m=(a,b)=>Math.round(a+(b-a)*t);return`rgb(${m(24,236)},${m(32,241)},${m(39,244)})`});
const shade=t=>Math.max(0,Math.min(N-1,Math.round(t*(N-1))));

const scenes=[];let last=0;
const eye=new IntersectionObserver(es=>es.forEach(e=>{scenes.find(s=>s.c===e.target).seen=e.isIntersecting}));
const scene=s=>{scenes.push(s);eye.observe(s.c);document.fonts.ready.then(()=>s.draw());new ResizeObserver(()=>{s.x=fit(s.c);s.draw()}).observe(s.c);
  let hold=null;
  s.c.onpointerdown=e=>{hold=[e.clientX,e.clientY];s.held=true;s.c.setPointerCapture(e.pointerId)};
  s.c.onpointermove=e=>{if(!hold)return;s.yaw+=(e.clientX-hold[0])*s.turn;s.pitch=Math.max(s.lo,Math.min(1.45,s.pitch+(e.clientY-hold[1])*.005));hold=[e.clientX,e.clientY];s.draw()};
  s.c.onpointerup=s.c.onpointercancel=()=>{hold=null;s.held=false}};

/* ---------- Background: dotted circuit traces, drawn once, brighter near the cursor ---------- */
{ const A=$('#traces'),B=$('#torch'),DRIFT=calm?0:.12,S=420,bright=document.createElement('canvas');let W=0,H=0,mx=0,my=0,wait=0;
  const build=()=>{const w=innerWidth,h=Math.ceil(innerHeight+DRIFT*Math.max(0,document.documentElement.scrollHeight-innerHeight))+40;if(w===W&&h<=H&&H-h<400)return;W=w;H=h;
    const d=Math.min(1.5,devicePixelRatio||1);for(const c of[A,bright]){c.width=W*d;c.height=H*d}A.style.width=W+'px';A.style.height=H+'px';B.width=B.height=S*d;B.style.width=B.style.height=S+'px';
    let seed=77;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647,dots=[],vias=[],used=new Set(),Q=22,gap=11;
    const dir=n=>[Math.cos(n*Math.PI/4),Math.sin(n*Math.PI/4)];
    // a bus is a few parallel lanes that run straight, turn 45 degrees and end in vias
    for(let tries=0,max=W*H/5200;tries<max;tries++){const lanes=1+Math.floor(rnd()*6);let a=Math.floor(rnd()*4)*2,p=[rnd()*W,rnd()*H];const pts=[p],dirs=[];
      for(let k=0,n=2+Math.floor(rnd()*3);k<n;k++){const v=dir(a),L=(k%2?60:110)+rnd()*(k%2?120:300);p=[p[0]+v[0]*L,p[1]+v[1]*L];pts.push(p);dirs.push(a);a+=rnd()<.5?1:-1}
      const path=[],cells=new Set();let ok=true;
      for(let l=0;l<lanes&&ok;l++){const o=(l-(lanes-1)/2)*gap,line=pts.map((q,i)=>{const m=dirs[Math.max(0,i-1)],n=dirs[Math.min(dirs.length-1,i)],t=dir((m+n)/2+2),f=o/Math.cos((n-m)*Math.PI/8);return[q[0]+t[0]*f,q[1]+t[1]*f]});
        const run=[];for(let i=0;i<line.length-1;i++){const[x0,y0]=line[i],[x1,y1]=line[i+1],L=Math.hypot(x1-x0,y1-y0);for(let q=0;q<L;q+=5.5)run.push([x0+(x1-x0)*q/L,y0+(y1-y0)*q/L])}
        const cut=Math.floor(rnd()*5)*3,trim=run.slice(cut,run.length-Math.floor(rnd()*5)*3);for(const q of trim){const key=Math.round(q[0]/Q)+','+Math.round(q[1]/Q);if(used.has(key)){ok=false;break}cells.add(key)}path.push(trim)}
      if(!ok)continue;for(const k of cells){const[a,b]=k.split(',').map(Number);for(let i=-1;i<2;i++)for(let n=-1;n<2;n++)used.add((a+i)+','+(b+n))}
      for(const t of path)if(t.length>4){dots.push(...t.slice(1,-1));vias.push(t[0],t[t.length-1])}}
    const paint=(c,l,v)=>{const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);x.fillStyle=`rgba(168,196,216,${l})`;for(const q of dots)x.fillRect(q[0]-.75,q[1]-.75,1.5,1.5);x.strokeStyle=`rgba(168,196,216,${v})`;x.lineWidth=1.2;for(const q of vias){x.beginPath();x.arc(q[0],q[1],3.4,0,7);x.stroke()}};
    paint(A,.17,.15);paint(bright,.6,.75);
    // fine grain, so the soft light does not look like flat plastic
    const g=document.createElement('canvas');g.width=g.height=180;const gx=g.getContext('2d'),im=gx.createImageData(180,180);for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=rnd()*11}gx.putImageData(im,0,0);
    const x=A.getContext('2d');x.setTransform(1,0,0,1,0,0);x.fillStyle=x.createPattern(g,'repeat');x.fillRect(0,0,A.width,A.height);place()};
  const place=()=>{wait=0;const y=-scrollY*DRIFT;A.style.transform=`translate3d(0,${y}px,0)`;if(+B.style.opacity!==1)return;
    const d=B.width/S,x=B.getContext('2d'),l=mx-S/2,t=my-S/2;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,B.width,B.height);x.drawImage(bright,-l*d,-(t-y)*d);
    x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(B.width/2,B.height/2,0,B.width/2,B.height/2,B.width/2);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,B.width,B.height);B.style.transform=`translate3d(${l}px,${t}px,0)`};
  const soon=()=>{if(!wait)wait=requestAnimationFrame(place)};
  addEventListener('scroll',soon,{passive:true});
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;B.style.opacity=1;soon()},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{B.style.opacity=0});
  let later;new ResizeObserver(()=>{clearTimeout(later);later=setTimeout(build,150)}).observe(document.body);build();
}

/* ---------- Landing: point cloud of a chip on its board ---------- */
{ const X=9,Y=6.5,G=innerWidth<760?.1:.066,pts=[];
  // Die floorplan: x, y, width, depth, height, texture
  const die=[[-1.3,-1.3,1.1,1.5,.10,1],[-.1,-1.3,1.4,.62,.16,2],[-.1,-.58,.64,.78,.06,0],[.64,-.58,.66,.78,.13,1],[-1.3,.32,.8,.98,.15,2],[-.4,.32,1.7,.44,.05,0],[-.4,.86,.8,.44,.12,1],[.5,.86,.8,.44,.09,2]];
  const parts=[[-5.6,-3.6,.9,.5,.42],[-5.6,-2.6,.9,.5,.42],[-5.4,2.6,1.5,1.5,.6],[4.6,-4.2,.5,.95,.42],[5.5,-4.2,.5,.95,.42],[6.4,-4.2,.5,.95,.42],[5.2,2.4,2.1,1.3,.34],[-1.6,4.6,.9,.45,.36],[.2,4.6,.9,.45,.36],[-7.6,-.8,1.1,1.7,.3],[-1.4,-5.4,.9,.45,.36],[.6,-5.4,.9,.45,.36],[6.9,-.7,.9,1.5,.5]];
  const P=2.55,pin=v=>Math.abs(((v+20)%.42)-.21)<.1;
  const height=(x,y)=>{const a=Math.abs(x),b=Math.abs(y),m=Math.max(a,b),o=Math.min(a,b);
    if(m<1.45){for(const[p,q,w,d,h,t]of die)if(x>=p&&x<p+w&&y>=q&&y<q+d){const u=t===1?Math.floor((x+9)/.14)%2:t===2?Math.floor((y+9)/.14)%2:0;return[.62+h+u*.05,.72+h*1.6+u*.14]}return[.6,.42]}
    if(m<1.62)return[.5,.12];
    if(m<P)return[.72,.36];
    if(m<P+.62&&o<2.3&&pin(a>b?y:x))return[m<P+.3?.42:.1,.95];
    for(const[p,q,w,d,h]of parts)if(x>=p&&x<p+w&&y>=q&&y<q+d){const e=w>d?Math.min(x-p,p+w-x):Math.min(y-q,q+d-y);return[h,w*d<.6&&e<.17?.95:.5]}
    // traces fan out from the pins
    if(m<P+3.4&&o<2.3+Math.max(0,m-P-1.2)*.55){const s=m>P+1.2?1+(m-P-1.2)*.24:1;if(pin((a>b?y:x)/s))return[.05,.4]}
    return[0,.1]};
  const nx=Math.round(2*X/G),ny=Math.round(2*Y/G);
  for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const x=-X+i*G,y=-Y+j*G,[z,l]=height(x,y);
    if(z===0&&(i+j)%2)continue;pts.push([x,y,z,l]);
    // vertical faces
    for(const[u,v]of[[G,0],[0,G]]){const[k,n]=height(x+u,y+v),lo=Math.min(z,k),hi=Math.max(z,k);for(let q=lo+G*1.4;q<hi-G*.4;q+=G*1.4)pts.push([x+u/2,y+v/2,q,(z>k?l:n)*.6])}}
  const s={c:$('#chip'),yaw:-.62,pitch:.78,turn:.005,lo:.2,t:calm?1:.12,held:false,
    draw(){const{x,c}=s,w=c.clientWidth,h=c.clientHeight,wide=w>=760,k=wide?Math.min(w/11.5,h/6.6):w/7.4,ox=wide?w*.67:w*.56,oy=wide?h*.45:h*.4;
      const o=c.getBoundingClientRect(),box=[...document.querySelectorAll('.hero h1,.hero p')].map(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return[q.left-o.left,q.top-o.top,q.right-o.left,q.bottom-o.top]});
      const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch),edge=-X+2*X*s.t,b=ramp.map(()=>[]);
      for(const p of pts){if(p[0]>edge)continue;const u=p[0]*cy-p[1]*sy,v=p[0]*sy+p[1]*cy,far=v*cp-p[2]*sp,f=16/(16+far),
        px=ox+u*k*f,py=oy-(p[2]*cp+v*sp)*k*f;if(px<0||py<0||px>w||py>h)continue;
        const fade=Math.max(0,1-Math.max(0,Math.hypot(p[0]*.8,p[1])-3.4)/4.2);
        // keep the text side quiet
        let q=Math.min(1,Math.max(0,(py-56)/70))*Math.min(1,(h-py)/110);
        if(wide)q*=Math.min(1,Math.max(0,(px-w*.2)/(w*.3)));
        for(const r of box){const dx=Math.max(r[0]-px,0,px-r[2]),dy=Math.max(r[1]-py,0,py-r[3]);q*=Math.min(1,Math.max(0,Math.hypot(dx,dy)-12)/80)}
        const g=(.12+p[3]*.88)*fade*q;if(g<.05)continue;b[shade(edge-p[0]<.12&&s.t<1?1:g)].push(px,py,f)}
      x.clearRect(0,0,w,h);const z=k*G*.42;
      b.forEach((a,i)=>{x.fillStyle=ramp[i];for(let j=0;j<a.length;j+=3){const e=Math.max(1,z*a[j+2]);x.fillRect(a[j],a[j+1],e,e)}})},
    tick(dt){if(s.t>=1)return;s.t=Math.min(1,s.t+dt/4200);if(!s.held)s.yaw+=dt*.00004;s.draw()}};
  s.x=fit(s.c);scene(s);
}

/* ---------- Experience: one cloud of points, re-formed for each job ---------- */
{ const sec=$('#experience'),tabs=[...$('#tabs').children],arts=[...sec.querySelectorAll('article')],N=innerWidth<760?6000:11000;
  sec.classList.add('live');$('#tabs').hidden=false;
  // Surfaces are sampled on a regular grid with spacing g, like a scanner would. Point: x, y, z, normal, brightness
  const kit=g=>{const out=[],
    surf=(f,U,V,l)=>{const a=Math.max(1,Math.round(U/g)),b=Math.max(1,Math.round(V/g));for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){const p=f(i/a,j/b);if(p)out.push(p.length>6?p:[...p,l])}},
    box=(x,y,z,w,d,h,l)=>{for(const[q,n]of[[0,-1],[1,1]]){surf((u,v)=>[x+u*w,y+q*d,z+v*h,0,n,0],w,h,l);surf((u,v)=>[x+q*w,y+u*d,z+v*h,n,0,0],d,h,l);surf((u,v)=>[x+u*w,y+v*d,z+q*h,0,0,n],w,d,l)}},
    tube=(a,b,r,l)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);surf((u,v)=>{const t=v*6.283;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+Math.cos(t)*r,a[2]+(b[2]-a[2])*u+Math.sin(t)*r,0,Math.cos(t),Math.sin(t)]},L,r*6.283,l)};
    return{out,surf,box,tube}};
  const card=g=>{const{out,surf,box}=kit(g);
    const F=[-3.2,0,3.2];
    surf((u,v)=>{const x=-5+10*u,z=-1.9+3.8*v;return F.some(c=>Math.hypot(x-c,z)<1.62)?null:[x,-.7,z,0,-1,0,.4]},10,3.8);
    // fans: eleven swept blades, each drawn as its own lines so they stay smooth at any density
    for(const c of F){
      for(const[r,y,l]of[[1.6,-.8,1],[1.5,-.74,.5],[.42,-.66,1],[.3,-.68,.6],[.16,-.7,.6]])surf(u=>{const t=u*6.283;return[c+Math.cos(t)*r,y,Math.sin(t)*r,0,-1,0]},r*9,.001,l);
      for(let n=0;n<11;n++)for(const[o,l]of[[0,1],[.14,.5],[.28,.28]])surf(u=>{const r=.5+.92*u,t=(n+o)/11*6.283+u*u*.95;return[c+Math.cos(t)*r,-.62+o*.6,Math.sin(t)*r,0,-1,0]},1.5,.001,l)}
    surf((u,v)=>[-5+10*u,.7,-1.9+3.8*v,0,1,0],7,2.6,.4);
    for(const q of[-1,1])surf((u,v)=>{const x=-5+10*u;return[x,-.7+1.4*v,q*1.9,0,0,q,((x*5)%1+1)%1<.5?.75:.2]},10,1.4);
    surf((u,v)=>[5,-.7+1.4*u,-1.9+3.8*v,1,0,0],1.4,3.8,.5);
    box(-5.35,-.75,-2.35,.12,1.5,4.5,.85);
    surf((u,v)=>{const x=-3.6+4.6*u;return Math.abs(x+2.4)<.12?null:[x,.45,-2.35+.45*v,0,-1,0,((x*4)%1+1)%1<.6?1:.1]},4.6,.45);
    return out};
  const car=g=>{const{out,surf,box,tube}=kit(g);
    const S=[[-4.3,.3,.5,.95],[-3,.55,.3,1.45],[-1.7,.68,.25,1.85],[-1.2,.72,.25,1.4],[.4,.7,.25,1.32],[1.6,.55,.28,1.15],[3.2,.38,.32,.85],[4.8,.16,.36,.56]];
    const at=x=>{let i=0;while(i<S.length-2&&x>S[i+1][0])i++;const a=S[i],b=S[i+1];let t=(x-a[0])/(b[0]-a[0]);t=t*t*(3-2*t);return a.map((v,k)=>v+(b[k]-v)*t)};
    surf((u,v)=>{const x=-4.3+9.1*u,[,w,lo,hi]=at(x),t=v*6.283,c=Math.cos(t),s=Math.sin(t),P=q=>Math.sign(q)*Math.pow(Math.abs(q),.6),y=P(c)*w,z=(lo+hi)/2+P(s)*(hi-lo)/2;
      if(x>-1.15&&x<.5&&s>.35&&Math.abs(y)<.5)return null;const rim=x>-1.3&&x<.65&&s>.2&&Math.abs(y)<.62;return[x,y,z,0,c,s,rim?1:.62]},9.1,3.4);
    surf((u,v)=>{const a=u*6.283,b=v*3.1416,X=Math.sin(b)*Math.cos(a),Y=Math.sin(b)*Math.sin(a),Z=Math.cos(b);return[-.75+X*.36,Y*.33,1.6+Z*.38,X,Y,Z,X>.3&&Z>-.2&&Z<.45?.15:1]},2.2,1.2);
    for(const q of[-1,1]){
      surf((u,v)=>{const t=v*3.1416,x=-2.4+2.7*u,k=1-.35*(1-u)**2;return[x,q*(.62+Math.sin(t)*.72*k),.68-Math.cos(t)*.42*k,0,q*Math.sin(t),-Math.cos(t)]},2.7,1.9,.55);
      for(const X of[3,-3]){const R=X>0?.66:.7,W=.52,Y=q*1.55;
        surf((u,v)=>{const a=u*6.283;return[X+Math.cos(a)*R,Y+(v-.5)*W,.68+Math.sin(a)*R,Math.cos(a),0,Math.sin(a)]},R*6.283,W,.8);
        for(const e of[-1,1])surf((u,v)=>{const a=u*6.283,r=R*(.12+.88*v),k=((a*6/6.283)%1+1)%1;return[X+Math.cos(a)*r,Y+e*W/2,.68+Math.sin(a)*r,0,e,0,v>.72?.7:v>.62?1:k<.3||v<.15?.9:.05]},R*4.2,R*.88);
        for(const z of[.5,.9])for(const o of[-.45,.45])tube([X+o,q*.45,z],[X,q*1.3,z],.035,.8)}
      box(4.25,q*1.55-.03,.1,1.15,.06,.55,.8);box(-4.95,q*1.08-.03,1.25,1.05,.06,1.15,.8);
      tube([-4.1,q*.25,.9],[-4.4,q*.3,1.9],.04,.8)}
    for(const[o,z,w]of[[4.35,.2,.55],[4.9,.32,.4]])surf((u,v)=>[o+w*u,-1.52+3.04*v,z+u*-.1,0,0,1],w,3.04,.95);
    for(const[o,z,w]of[[-4.9,2.15,.42],[-4.45,1.95,.5]])surf((u,v)=>[o+w*u,-1.05+2.1*v,z-u*.16,0,0,1],w,2.1,.95);
    surf((u,v)=>{const a=u*3.1416,t=v*6.283;return[-1.6+Math.cos(t)*.05,Math.cos(a)*(.5+Math.sin(t)*.05),1.35+Math.sin(a)*(1+Math.sin(t)*.05),Math.cos(t),0,Math.sin(t)]},2.6,.3,1);
    return out.map(p=>(p[0]-=.35,p[2]-=1,p))};
  const racks=g=>{const{out,surf}=kit(g);
    for(const c of[-2.9,0,2.9]){const x0=c-1.15,W=2.3;
      for(const q of[0,1]){surf((u,v)=>[x0+q*W,-1.3+2.6*u,-3+6*v,q*2-1,0,0],1.7,4,.42);surf((u,v)=>[x0+W*u,-1.3+2.6*v,q*6-3,0,0,q*2-1],W,1.8,.5);
        for(const o of[0,.07])surf((u,v)=>[x0+(q?W-o:o),-1.32,-3+6*v,0,-1,0],.001,9,.85)}
      for(let n=0;n<13;n++){const z=-2.9+n*.45,kind=(n*5+Math.round(c+3)*3)%4;
        // each server: a bright lip, a dim face, and either drive bays or a plain panel with status lights
        for(const[o,l]of[[0,.8],[.3,.4]])surf(u=>[x0+.16+(W-.32)*u,-1.3,z+o,0,-1,0],W*1.5,.001,l);
        if(kind<2)for(let d=0;d<9;d++)surf((u,v)=>[x0+.2+d*.17,-1.28,z+.05+.2*v,0,-1,0],.001,.36,kind?.55:.38);
        for(let d=0;d<3;d++)for(const o of[0,.035])out.push([x0+W-.46+d*.12+o,-1.32,z+.15,0,-1,0,(n*3+d*5+Math.round(c))%4?1.6:.3])}}
    return out};
  // Find the spacing that gives N points, so every shape uses the same points
  const make=f=>{let a=.03,b=.3;for(let i=0;i<9;i++){const m=(a+b)/2;f(m).length>N?a=m:b=m}const p=f(a),o=new Float32Array(N*7);
    const pick=Array.from({length:N},(_,i)=>p[Math.floor(i*p.length/N)]).sort((m,n)=>m[0]-n[0]);pick.forEach((q,i)=>o.set(q,i*7));return o};
  const view=[[-.5,.2,10.9,5.6],[-.62,.38,11.2,5.8],[-.5,.16,9.6,7.4]]; // yaw, pitch, width, height
  const shapes=[card,car,racks].map(make),noise=Float32Array.from({length:N*3},(_,i)=>Math.sin(i*127.1)*43758.5%1);
  const cur=shapes[0].slice();let from=cur.slice(),to=0,t=1,v0=view[0],fitW=view[0][2],fitH=view[0][3],clock=0;
  const mid=Math.PI;
  const s={c:$('#morph'),yaw:view[0][0],pitch:view[0][1],turn:.007,lo:-.1,held:false,
    draw(){const{x,c}=s,w=c.clientWidth,h=c.clientHeight;if(!w)return;const k=Math.min(w/fitW,h/fitH),yaw=s.yaw+Math.sin(clock*.00035)*.16,
        cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch),b=ramp.map(()=>[]);
      for(let i=0;i<N*7;i+=7){const X=cur[i],Y=cur[i+1],Z=cur[i+2],u=X*cy-Y*sy,v=X*sy+Y*cy,far=v*cp-Z*sp,f=18/(18+far),
          face=-((cur[i+3]*sy+cur[i+4]*cy)*cp-cur[i+5]*sp),g=cur[i+6]*(face>0?.5+face*.5:.13)*Math.min(1.1,Math.max(.6,1-far*.05));
        if(g>.045)b[shade(g)].push(w/2+u*k*f,h/2-(Z*cp+v*sp)*k*f,f)}
      x.clearRect(0,0,w,h);const z=Math.max(1.3,k*.034);
      b.forEach((a,i)=>{x.fillStyle=ramp[i];for(let j=0;j<a.length;j+=3)x.fillRect(a[j],a[j+1],z*a[j+2],z*a[j+2])})},
    step(){const B=shapes[to],V=view[to],e=t*t*(3-2*t);
      for(let n=0;n<N;n++){const i=n*7,q=Math.min(1,Math.max(0,(t-n/N*.45)/.55)),m=q*q*q*(q*(q*6-15)+10),puff=Math.sin(m*mid)*1.5;
        for(let a=0;a<7;a++)cur[i+a]=from[i+a]+(B[i+a]-from[i+a])*m+(a<3?noise[n*3+a]*puff:0)}
      if(!s.held){s.yaw=v0[0]+(V[0]-v0[0])*e;s.pitch=v0[1]+(V[1]-v0[1])*e}fitW=v0[2]+(V[2]-v0[2])*e;fitH=v0[3]+(V[3]-v0[3])*e},
    tick(dt){clock+=dt;if(t<1){t=Math.min(1,t+dt/1000);s.step()}s.draw()}};
  const go=i=>{if(i===to&&arts[i].classList.contains('on'))return;arts.forEach((a,n)=>a.classList.toggle('on',n===i));tabs.forEach((b,n)=>{b.setAttribute('aria-current',n===i);b.style.setProperty('--p',n===i?1:0)});
    if(i!==to){from=cur.slice();v0=[s.yaw,s.pitch,fitW,fitH];to=i;t=calm?1:0;s.step();s.draw()}};
  // Roomy screens step through by scrolling; small ones and reduced motion use the tabs
  const roomy=matchMedia('(min-width:900px) and (min-height:600px)');let sticky=false;
  const spot=()=>{const r=sec.getBoundingClientRect();return Math.min(.9999,Math.max(0,-r.top/(r.height-innerHeight)))};
  const follow=()=>{if(!sticky)return;const p=spot()*3,i=Math.floor(p);go(i);tabs.forEach((b,n)=>b.style.setProperty('--p',n<i?1:n>i?0:Math.max(.04,p-i)))};
  const mode=()=>{sticky=roomy.matches&&!calm;sec.classList.toggle('sticky',sticky);follow()};
  tabs.forEach((b,i)=>b.onclick=()=>{if(!sticky)return go(i);const r=sec.getBoundingClientRect();scrollTo({top:scrollY+r.top+(i+.3)/3*(r.height-innerHeight),behavior:'smooth'})});
  addEventListener('scroll',follow,{passive:true});roomy.addEventListener('change',mode);
  go(0);mode();s.x=fit(s.c);scene(s);
}

/* ---------- LIDAR: simulated room, scanned slice by slice ---------- */
{ const L=9,WY=5,HZ=3,SL=60,AN=110,O=[2.5,1.4];let acc=0,n=0;
  const boxes=[[1.2,.2,0,3,1.5,.85],[5,3.2,0,7.6,4.8,1.1],[5.6,.1,0,6.5,.7,2.4],[2,3.7,0,2.6,4.3,1.7]];
  const ray=(px,a)=>{const dy=Math.cos(a),dz=Math.sin(a);let d=Math.min(dy>0?(WY-O[0])/dy:-O[0]/dy,dz>0?(HZ-O[1])/dz:-O[1]/dz);
    for(const b of boxes){if(px<b[0]||px>b[3])continue;const p=[(b[1]-O[0])/dy,(b[4]-O[0])/dy].sort((m,n)=>m-n),q=[(b[2]-O[1])/dz,(b[5]-O[1])/dz].sort((m,n)=>m-n),i=Math.max(p[0],q[0]),o=Math.min(p[1],q[1]);if(i<o&&i>0)d=Math.min(d,i)}
    return[px,O[0]+dy*d,O[1]+dz*d,shade(1.16-d/3.4)]};
  const all=[];for(let i=0;i<SL;i++)for(let j=0;j<AN;j++)all.push(ray(.05+i/(SL-1)*(L-.1),j/AN*Math.PI*2+.013));
  const s={c:$('#scan'),yaw:-.65,pitch:.42,turn:.007,lo:.05,held:false,
    draw(){const{x,c}=s,w=c.clientWidth,h=c.clientHeight,k=Math.min(w/11.2,h/6.3),cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch);
      const P=(a,b,z)=>{a-=L/2;b-=WY/2;z-=HZ/2;return[w/2+(a*cy-b*sy)*k,h/2-(z*cp+(a*sy+b*cy)*sp)*k]};
      x.clearRect(0,0,w,h);const z=Math.max(1.6,k/28);
      for(let i=0;i<n;i++){const p=all[i],[X,Y]=P(p[0],p[1],p[2]);x.fillStyle=ramp[p[3]];x.fillRect(X,Y,z,z)}
      if(n&&n<all.length){const p=all[n-1],[a,b]=P(p[0],O[0],O[1]),[m,q]=P(p[0],p[1],p[2]);x.strokeStyle=x.fillStyle='#fff';x.lineWidth=1.5;x.beginPath();x.moveTo(a,b);x.lineTo(m,q);x.stroke();x.fillRect(a-4,b-4,8,8)}},
    tick(dt){if(n<all.length){acc+=dt*.5;const m=acc|0;acc-=m;n=Math.min(all.length,n+m)}if(!s.held)s.yaw+=dt*.00008;s.draw()}};
  n=calm?all.length:all.length*.2|0;s.x=fit(s.c);
  $('#rescan').onclick=()=>{n=calm?all.length:0;s.draw()};scene(s);
}
/* ---------- Shared drawing for the project scenes ---------- */
const lens=(s,W,H,cx=0,cz=0,dist=26)=>{const w=s.c.clientWidth,h=s.c.clientHeight,k=Math.min(w/W,h/H),cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch);
  return{w,h,k,at(x,y,z){x-=cx;z-=cz;const u=x*cy-y*sy,v=x*sy+y*cy,f=dist/(dist+v*cp-z*sp);return[w/2+u*k*f,h/2-(z*cp+v*sp)*k*f,f]}}};
const inkwell=()=>{const b=ramp.map(()=>[]);return{dot(p,l,z){if(l>.04)b[shade(l)].push(p[0],p[1],z*p[2])},
  flush(x){b.forEach((a,i)=>{x.fillStyle=ramp[i];for(let j=0;j<a.length;j+=3)x.fillRect(a[j]-a[j+2]/2,a[j+1]-a[j+2]/2,a[j+2],a[j+2])})}}};
const clamp=v=>v<0?0:v>1?1:v,ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const inView=c=>{const r=c.getBoundingClientRect();return r.top<innerHeight*.6&&r.bottom>innerHeight*.25};

/* ---------- Image decoder: a real, small version of the pipeline ---------- */
{ const W=128,H=96,rgb=[];
  // A dusk landscape to compress
  const ridge=(x,a,b,c)=>a+Math.sin(x*.045+b)*7+Math.sin(x*.11+b*2)*4+Math.abs(Math.sin(x*.07+c))*9+Math.sin(x*.41+c)*1.2;
  for(let r=0;r<H;r++)for(let c=0;c<W;c++){const lake=70,m=r>lake?2*lake-r:r,g=m/lake;let p=[58+96*g*g,78+74*g*g,112+34*g];
    const d=Math.hypot(c-88,m-22);if(d<9.5)p=[236,222,196];else{const q=Math.max(0,1-(d-9.5)/26)**2*.5;p=p.map((v,i)=>v+([236,214,186][i]-v)*q)}
    if(m>66-ridge(c,14,.4,1.1))p=[74,88,112];if(m>70-ridge(c+40,4,2.2,.3))p=[38,48,64];
    if(r>lake){const s=.72+.1*Math.sin(r*1.9+Math.sin(c*.12)*2);p=p.map(v=>v*s)}rgb.push(p)}
  // RGB to one brightness plane and two half-width colour planes
  const yuv=rgb.map(([r,g,b])=>[.299*r+.587*g+.114*b-128,-.169*r-.331*g+.5*b,.5*r-.419*g-.081*b]);
  const half=k=>Array.from({length:H*W/2},(_,i)=>{const r=Math.floor(i/(W/2)),c=i%(W/2)*2;return(yuv[r*W+c][k]+yuv[r*W+c+1][k])/2});
  const dct=(p,w,n,inv)=>{const T=Array.from({length:n},(_,u)=>Array.from({length:n},(_,x)=>Math.sqrt((u?2:1)/n)*Math.cos((2*x+1)*u*Math.PI/2/n))),o=new Float32Array(p.length),t=new Float32Array(p.length);
    for(let r=0;r<H;r++)for(let c=0;c<w;c++){const b=c-c%n,k=c%n;let s=0;for(let x=0;x<n;x++)s+=p[r*w+b+x]*(inv?T[x][k]:T[k][x]);t[r*w+c]=s}
    for(let r=0;r<H;r++)for(let c=0;c<w;c++){const b=r-r%n,k=r%n;let s=0;for(let x=0;x<n;x++)s+=t[(b+x)*w+c]*(inv?T[x][k]:T[k][x]);o[r*w+c]=s}return o};
  const plane=(p,w,n)=>{const f=dct(p,w,n),q=f.map((v,i)=>{const u=Math.floor(i/w)%n+i%w%n,s=2**(3+Math.min(3,Math.floor(u*4/n)));return Math.round(v/s)}),d=q.map((v,i)=>{const u=Math.floor(i/w)%n+i%w%n;return v*2**(3+Math.min(3,Math.floor(u*4/n)))});return{w,n,q,d,out:dct(d,w,n,true)}};
  const P=[plane(yuv.map(v=>v[0]),W,16),plane(half(1),W/2,8),plane(half(2),W/2,8)];
  const px=8/W,final=rgb.map((_,i)=>{const r=Math.floor(i/W),c=i%W,j=r*W/2+(c>>1),y=P[0].out[i]+128,u=P[1].out[j],v=P[2].out[j],f=n=>Math.max(0,Math.min(255,Math.round(n/6)*6));return`rgb(${f(y+1.402*v)},${f(y-.344*u-.714*v)},${f(y+1.772*u)})`});
  const order=final.map((_,i)=>i).sort((a,b)=>final[a]<final[b]?-1:1),tabs=[...$('#stages').children];
  // seconds at which each stage starts
  const at=[0,2,3.2,6.2,7.4,9.6];let T=calm?at[5]:0,free=false,dirty=true;
  const s={c:$('#decode'),yaw:-.5,pitch:.62,turn:.006,lo:.05,held:false,
    draw(){dirty=false;const{x,c}=s,split=1-ease((T-at[4])/1.1),col=ease((T-at[4]-.9)/.9),near=ease((T-at[4]-.3)/1.8),L=lens(s,11.8-2.4*near,10.2-3.6*near,0,.25*split),ink=inkwell(),z=Math.max(1.4,px*L.k*.62);x.clearRect(0,0,L.w,L.h);
      const up=ease((T-at[3])/1.1);
      for(let k=2;k>=0;k--){const{w,n,q,d,out}=P[k],lift=(k===0?1.9:k===1?-.1:-2.1)*split,sx=8/w,blocks=w/n*H/n;if(k&&col>=1)continue;
        for(let i=0;i<out.length;i++){const r=Math.floor(i/w),cc=i%w,b=Math.floor(r/n)*w/n+Math.floor(cc/n),bt=b/blocks,u=(r%n+cc%n)/(2*n),
            a=clamp((T-bt*1.5-u*.35)/.2);if(!a)continue;
          const rq=ease((T-at[1]-bt*.6)/.4),id=ease((T-at[2]-bt*2.2)/.7),amp=Math.min(1.5,Math.log2(1+Math.abs(q[i]))*.09*(1-rq)+Math.log2(1+Math.abs(d[i]))*.17*rq),
            v=k?out[i]/60+.45:(out[i]+128)/255,flash=id>0&&id<1?.35*Math.sin(id*Math.PI):0,
            hz=(amp*(1-id)+(k?out[i]/90:v*.55)*id)*(1-near*.96)+(1-a)*1.6,l=(.09+Math.min(1,amp*1.05))*(1-id)+(.12+v*.8)*id+flash,
            X=-4+(cc+.5)*sx,Y=3-(r+.5)*px;
          if(amp>.3&&id<1&&!near)for(let g=.12;g<amp*(1-id);g+=.12)ink.dot(L.at(k?X-px/2:X,Y,lift+g),l*a*.42*(1-id),z*.9);
          if(k){ink.dot(L.at(X-px/2,Y,lift+hz),l*a*(1-col),z);if(up>0)ink.dot(L.at(X-px/2+px*up,Y,lift+hz),l*a*(1-col),z)}
          else if(col<1)ink.dot(L.at(X,Y,lift+hz),l*a,z)}}
      ink.flush(x);
      if(col>0){x.globalAlpha=col;const e=Math.max(1.6,px*L.k*.92);let last='';for(const i of order){const p=L.at(-4+(i%W+.5)*px,3-(Math.floor(i/W)+.5)*px,0),g=e*p[2];if(final[i]!==last)x.fillStyle=last=final[i];x.fillRect(p[0]-g/2,p[1]-g/2,g,g)}x.globalAlpha=1}},
    mark(){tabs.forEach((b,i)=>{const p=clamp((T-at[i])/(at[i+1]-at[i]));b.style.setProperty('--p',p);b.setAttribute('aria-current',T>=at[i]&&(T<at[i+1]||i===4))})},
    tick(dt){if(s.held)free=true;if(!T&&!inView(s.c))return;const was=T;T=Math.min(at[5],T+dt/1000);
      if(!free){const f=ease((T-at[4]-.3)/1.8);s.yaw=(-.5+T*.022)*(1-f);s.pitch=.62+(1.5-.62)*f}
      if(T!==was||dirty){s.draw();s.mark()}}};
  const go=t=>{T=calm?at[5]:t;free=false;dirty=true;if(calm){s.yaw=0;s.pitch=1.5}s.draw();s.mark()};
  if(calm){s.yaw=0;s.pitch=1.5}
  tabs.forEach((b,i)=>b.onclick=()=>{if(!calm)return go(at[i]+.001);T=[1.99,3.19,6.19,7.39,9.6][i];const f=i===4;s.yaw=f?0:-.45;s.pitch=f?1.5:.62;s.draw();s.mark()});
  $('#again').onclick=()=>go(.001);s.x=fit(s.c);scene(s);s.mark();
}

/* ---------- Protocol emulator: real programs, real recorded pin signals ---------- */
{ const D=DATA.demo,box=$('#progs');box.innerHTML=D.map(d=>`<button>${d.name}</button>`).join('');const tabs=[...box.children];
  const bits=D.map(d=>Array.from({length:32},(_,r)=>{const v=r<d.code.length?parseInt(d.code[r],16):0;return Array.from({length:16},(_,b)=>v>>(15-b)&1)}));
  let cur=0,old=0,T=calm?9:0,auto=!calm;const HOLD=8;
  const level=(ev,t)=>{let a=0,b=ev.length-1;while(a<b){const m=a+b+1>>1;ev[m][0]<=t?a=m:b=m-1}return ev[a][1]};
  // fixed parts of the chip: package slab, edges and pads
  const base=[];for(let x=-8;x<=1.4;x+=.2)for(let y=-3.6;y<=3.61;y+=.2)base.push([x,y,0,.17]);
  for(let x=-8;x<=1.41;x+=.1)for(const y of[-3.6,3.6])for(const z of[0,.22,.44])base.push([x,y,z-.44,.42]);
  for(let y=-3.6;y<=3.61;y+=.1)for(const x of[-8,1.4])for(const z of[0,.22,.44])base.push([x,y,z-.44,.42]);
  for(let n=0;n<17;n++)for(let i=0;i<4;i++)for(const q of[-1,1])for(const o of[0,.11])base.push([-7.6+n*.55+o,q*(3.72+i*.11),-.3,.8]);
  const engine=[2.2,0,-2.2].map((y,n)=>{const p=[];for(let i=0;i<=16;i++)for(let j=0;j<=10;j++){const e=i===0||j===0||i===16||j===10;p.push([-2.9+i*.16,y-.8+j*.16,.55,e?1:((i>>1)+j)%3===0?.55:.25]);if(e)for(const z of[.15,.35])p.push([-2.9+i*.16,y-.8+j*.16,z,.4])}return p});
  const s={c:$('#poly'),yaw:-.3,pitch:.86,turn:.006,lo:.1,held:false,
    draw(){const{x}=s,small=s.c.clientWidth<640,L=lens(s,small?20.4:20.6,small?10.5:9.8,.5,.2),ink=inkwell(),z=Math.max(1.3,L.k*.075),d=D[cur],n=d.code.length;x.clearRect(0,0,L.w,L.h);
      for(const p of base)ink.dot(L.at(p[0],p[1],p[2]),p[3],z);
      engine.forEach((e,i)=>{const on=i===0?1:.42;for(const p of e)ink.dot(L.at(p[0],p[1],p[2]),p[3]*on,z)});
      // program memory: one row per instruction, one dot per bit
      const load=T/.9*32,pc=T>1?Math.floor(T*7)%n:-1;
      for(let r=0;r<32;r++){const now=r<load,row=bits[now?cur:old][r],hot=Math.max(0,1-Math.abs(load-r)/2.5)*(load<34?1:0);
        for(let b=0;b<16;b++){const v=row[b];ink.dot(L.at(-7.2+b*.22,3-r*.195,.12+v*.32+hot*.5),v?(r===pc?1:.72)+hot:(r===pc?.4:.13)+hot*.6,z*(v?1.7:1.1))}}
      // instructions travelling from memory to the engine
      for(let i=0;i<20;i++)ink.dot(L.at(-3.9+i*.05,2.2,.4),T>1?.3+.7*(((i/20-T*1.6)%1+1)%1>.75):.2,z);
      // the pins: signals leave the engine and run off to the right
      const N=d.wires.length,out=(T-1.1)*3.4,gone=T*3.4,lane=i=>N===1?2.2:2.2-i*2.2;
      if(T>1.1)for(let i=0;i<N;i++){const ev=d.ev[i],Y=lane(i),t0=(T-1.1)*3.4/8.2*d.span;let prev=null;
        for(let X=-.3;X<=9.6;X+=.045){const e=X+.3;if(e>out)break;const lead=clamp((X-1.5)/.5),tm=t0-e/8.2*d.span,lv=level(ev,((tm%d.len)+d.len)%d.len),
            l=(.5+.5*lv)*clamp((9.6-X)/2.6),yy=2.2+(Y-2.2)*ease((X+.3)/1.5),h=.15+lv*.95*lead;
          if(prev!==null&&prev!==lv&&lead>0)for(let q=.1;q<1;q+=.1)ink.dot(L.at(X,yy,.15+q*.95*lead),l*.9,z*1.25);
          ink.dot(L.at(X,yy,h),l,z*1.5);prev=lv}}
      ink.flush(x);
      x.font=`500 ${small?12:14}px "Instrument Sans",sans-serif`;x.fillStyle='#a3abb1';x.textAlign='left';
      const say=(t,X,Y,Z)=>{const p=L.at(X,Y,Z);x.fillText(t,p[0],p[1])};
      if(!small){say('Program memory',-7.3,-5.3,0);say('Engines',-2.7,-5.3,0)}
      x.fillStyle='#e8eaeb';if(T>1.1)d.wires.forEach((w,i)=>say(w,2.3,lane(i),1.75))},
    mark(){tabs.forEach((b,i)=>{b.setAttribute('aria-current',i===cur);b.style.setProperty('--p',i===cur?(auto?clamp(T/HOLD):1):0)})},
    tick(dt){if(s.held)auto=false;if(!T&&!inView(s.c))return;T+=dt/1000;if(auto&&T>HOLD)go((cur+1)%D.length);s.draw();s.mark()}};
  const go=i=>{old=cur;cur=i;T=calm?9:.001};
  tabs.forEach((b,i)=>b.onclick=()=>{auto=false;go(i);s.draw();s.mark()});
  s.x=fit(s.c);scene(s);s.mark();
}

/* ---------- Analog chip factory: the real 65-task graph, simulated run ---------- */
{ const K=DATA.tasks.map(([name,needs])=>({name,needs,lv:0,left:0,state:0,flash:0,tries:0}));
  const lv=t=>t.lv||(t.lv=1+Math.max(0,...t.needs.map(n=>lv(K[n]))));K.forEach(lv);
  const top=Math.max(...K.map(t=>t.lv)),cols=Array.from({length:top},(_,i)=>K.filter(t=>t.lv===i+1));
  cols.forEach((g,c)=>{if(c)g.sort((a,b)=>{const m=t=>t.needs.reduce((s,n)=>s+K[n].y,0)/t.needs.length;return m(a)-m(b)});g.forEach((t,i)=>{t.x=-8.6+c*1.28;t.y=(i-(g.length-1)/2)*(g.length>9?.82:1.05)})});
  const links=K.flatMap(t=>t.needs.map(n=>{const a=K[n],L=Math.hypot(t.x-a.x,t.y-a.y),m=Math.max(6,Math.round(L/.24)),h=.25+L*.09;return{a,b:t,p:Array.from({length:m-1},(_,i)=>{const u=(i+1)/m,e=ease(u);return[a.x+(t.x-a.x)*u,a.y+(t.y-a.y)*e,.2+Math.sin(u*Math.PI)*h,u]})}}));
  // the finished chip: a floorplan that fills in as tasks complete
  const chip=[];for(let i=0;i<=24;i++)for(let j=0;j<=36;j++){const e=i===0||j===0||i===24||j===36,g=i%8===0||j%9===0;chip.push([8.1+i*.11,-1.98+j*.11,e||!g?.35:.1,e?1:g?.12:((i>>3)+Math.floor(j/9))%2?(i%2?.9:.35):(j%2?.8:.4),i*.8+j*.3+Math.sin(i*9+j*5)*4])}
  chip.sort((a,b)=>a[4]-b[4]);
  let seed=2026,clock=0,done=0,end=0;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
  const reset=()=>{K.forEach(t=>Object.assign(t,{state:0,left:0,flash:0,tries:0}));done=0;end=0;clock=0;seed=2026};
  const step=dt=>{let busy=0;for(const t of K){t.flash=Math.max(0,t.flash-dt*1.6);if(t.state===1){t.left-=dt;if(t.left<=0){if(t.tries<2&&rnd()<.2){t.tries++;t.left=.7+rnd()*.5;t.flash=-1}else{t.state=2;t.flash=1;done++}}}if(t.state===1)busy++}
    for(const t of K){if(busy>=10)break;if(!t.state&&t.needs.every(n=>K[n].state===2)){t.state=1;t.left=t.need=1+rnd()*.9;busy++}}};
  const hud=()=>{const now=K.filter(t=>t.state===1).map(t=>t.name),m=now.slice(0,3).join(', ')+(now.length>3?` and ${now.length-3} more`:'');
    const h=done===65?'<b>65 of 65</b> tasks done. The chip files are ready for the foundry.':`<b>${done} of 65</b> tasks done.${m?` Agents working on: ${m}.`:''}`;if(hud.last!==h)$('#hud').innerHTML=hud.last=h};
  const s={c:$('#factory'),yaw:-.22,pitch:.82,turn:.006,lo:.15,held:false,
    draw(){const{x}=s,L=lens(s,s.c.clientWidth<640?22.6:21.4,11.4,.9,0,32),ink=inkwell(),z=Math.max(1.2,L.k*.07);x.clearRect(0,0,L.w,L.h);
      for(const l of links){const live=l.a.state===2,run=live&&l.b.state===1,fin=l.b.state===2;for(const p of l.p){const w=run?Math.max(0,1-Math.abs(((clock*1.3-p[3])%1+1)%1-.12)*7):0;ink.dot(L.at(p[0],p[1],p[2]),(fin?.3:live?.24:.12)+w*.8,z*(1+w*.5))}}
      for(const t of K){const up=t.state===2?.34:t.state===1?.2:0,sh=t.flash<0?Math.sin(clock*60)*.05:0,f=Math.max(0,t.flash);
        for(let i=0;i<6;i++)for(let j=0;j<6;j++){const e=i===0||j===0||i===5||j===5,l=t.state===2?(e?.95:.7)+f:t.state===1?(e?.75:.3):(e?.32:.12);const X=t.x-.25+i*.1+sh,Y=t.y-.25+j*.1;ink.dot(L.at(X,Y,up+f*.4),l,z*1.15);if(up&&e)ink.dot(L.at(X,Y,up/2),l*.45,z)}
        if(t.state===1)for(let i=0;i<14;i++){const a=i/14*4.4+clock*5;ink.dot(L.at(t.x+Math.cos(a)*.47,t.y+Math.sin(a)*.47,.2),.25+i/14*.75,z*1.2)}}
      const m=done/65*chip.length;chip.forEach((p,i)=>ink.dot(L.at(p[0],p[1],p[2]*(i<m?1:.2)+(done===65?Math.max(0,1-Math.abs(end*4-1-i/chip.length*3))*.5:0)),i<m?p[3]:p[3]*.13,z*1.35));
      ink.flush(x);hud()},
    tick(dt){if(!clock&&!inView(s.c))return;dt/=1000;clock+=dt;if(done<65)step(dt);else end+=dt;if(!s.held&&end<3)s.yaw+=dt*.006;s.draw()}};
  const all=()=>{K.forEach(t=>t.state=2);done=65;end=9};if(calm)all();
  $('#rerun').onclick=()=>{reset();if(calm)all();else clock=.001;s.yaw=-.22;s.draw()};
  s.x=fit(s.c);scene(s);
}

/* ---------- Skills: a wafer whose chips lift off and spell their names ---------- */
{ const names=[...document.querySelectorAll('#groups button')],group=[...$('#groups').children].flatMap((g,i)=>[...g.querySelectorAll('button')].map(()=>i));
  const PX=1.35,PY=1.55,R=5.75,dies=[],spare=[],rim=[];
  // full chips: rows of 3, 7, 7, 7 and 3; everything cut by the edge is scrap
  for(let c=-5;c<=5;c++)for(let r=3;r>=-3;r--)(Math.abs(c)<=(Math.abs(r)===2?1:Math.abs(r)<2?3:-1)?dies:spare).push([c*PX,r*PY]);
  const cell=(x,y,g)=>{const p=[];for(let i=0;i<11;i++)for(let k=0;k<13;k++){const e=i===0||k===0||i===10||k===12,
      l=e?.62:g===0?(k%3===0?.1:i<3+(k*7+g)%7?.5:.16):g===1?((i<5)===(k<7)?(k%2?.5:.2):(i%2?.42:.14)):(i%3===1&&k%3===1?.6:.17);
      p.push([x+(i-5)*.108,y+(k-6)*.108,l,e])}return p};
  const chips=dies.map((d,i)=>cell(d[0],d[1],group[i]));
  const scrap=spare.flatMap(d=>cell(d[0],d[1],2)).filter(p=>Math.hypot(p[0],p[1])<R-.12&&!(p[1]<-R+.5&&Math.abs(p[0])<.9));
  for(let i=0;i<600;i++){const a=i/600*Math.PI*2,x=Math.cos(a)*R,y=Math.sin(a)*R,n=Math.max(0,.3-Math.abs(a-Math.PI*1.5)*5);for(const z of[0,-.13])rim.push([x*(1-n/R),y*(1-n/R),z])}
  // spell a name in dots, in screen space around (0,0)
  const pen=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),store=new Map();
  const spell=(i,w,h)=>{const key=i+'|'+Math.round(w)+'|'+Math.round(h);if(store.has(key))return store.get(key);const t=names[i].textContent,font=q=>`600 ${q}px "Instrument Sans",sans-serif`;
    let lines=[t];if(w<640&&t.length>13){const m=t.split(' '),at=Math.ceil(m.length/2);lines=[m.slice(0,at).join(' '),m.slice(at).join(' ')]}
    pen.font=font(100);const wide=Math.max(...lines.map(l=>pen.measureText(l).width)),size=Math.min(h*.17/(lines.length>1?1.35:1),w*(w<640?.84:.68)/wide*100,96);
    const W=Math.ceil(wide*size/100)+8,H=Math.ceil(size*1.12*lines.length)+8;pen.canvas.width=W;pen.canvas.height=H;pen.font=font(size);pen.textAlign='center';pen.textBaseline='middle';lines.forEach((l,n)=>pen.fillText(l,W/2,size*1.12*(n+.5)+4));
    const px=pen.getImageData(0,0,W,H).data,g=Math.max(2.1,size/23),out=[];for(let y=g/2;y<H;y+=g)for(let x=g/2;x<W;x+=g)if(px[((y|0)*W+(x|0))*4+3]>110)out.push([x-W/2,y-H/2]);
    const r={p:out,g};store.set(key,r);return r};
  document.fonts.ready.then(()=>store.clear());
  let cur=0,old=-1,u=calm?1:0,v=0,rest=0,clock=0,pause=0;
  const s={c:$('#wafer'),yaw:-.35,pitch:.62,turn:.005,lo:.2,held:false,
    draw(){const{x,c}=s,w=c.clientWidth,h=c.clientHeight,small=w<640,L=lens(s,small?12.4:14.5,small?12.4:12,0,small?2.2:2,24),ink=inkwell(),z=Math.max(1.2,L.k*.062);x.clearRect(0,0,w,h);s.L=L;
      for(const p of rim)ink.dot(L.at(p[0],p[1],p[2]),p[2]?.4:.75,z);
      for(const p of scrap)ink.dot(L.at(p[0],p[1],0),p[2]*.32,z);
      const lift=i=>i===cur?ease(u*2.2):i===old?ease(v*1.6):0;
      chips.forEach((q,i)=>{const e=lift(i),Z=e*1.05,near=group[i]===group[cur]?1:.62,wv=calm?0:Math.max(0,1-Math.abs(((clock*2.2+dies[i][0]+dies[i][1])%26)-6)/1.6)*.25;
        for(const p of q){ink.dot(L.at(p[0],p[1],Z),(p[2]*near+wv)*(1-e)+Math.min(1,p[2]*1.7+.15)*e,z*(1+e*.25));if(e>.05&&p[3]){ink.dot(L.at(p[0],p[1],Z-.1),.5*e,z);ink.dot(L.at(p[0],p[1],0),.3*e,z)}}});
      const word=(i,t)=>{if(i<0||t<=0)return;const T=spell(i,w,h),q=chips[i],n=T.p.length,top=h*(small?.13:.14);
        for(let k=0;k<n;k++){const a=T.p[k],m=ease((t-(k*.618%1)*.38)/.62);if(m<=0)continue;const b=q[k*37%q.length],P=L.at(b[0],b[1],1.05),B=Math.sin(m*Math.PI)*(k%2?1:-1)*(8+k%29)*(small?.6:1.3);
          ink.dot([P[0]+(w/2+a[0]-P[0])*m+B,P[1]+(top+a[1]-P[1])*(m*m*(1.6-.6*m)),1],.35+m*.65,Math.max(1.3,T.g*.7))}};
      word(old,v);word(cur,u);ink.flush(x)},
    tick(dt){if(!clock&&!inView(s.c))return;dt/=1000;clock+=dt;u=Math.min(1,u+dt/1.05);v=Math.max(0,v-dt/.55);pause=Math.max(0,pause-dt);if(s.held)pause=6;else s.yaw+=dt*.02;
      if(u>=1&&!pause&&(rest+=dt)>1.5)pick((cur+walk)%names.length);s.draw()}};
  const walk=10; // shares no factor with 27, so the tour visits every skill and hops between groups
  const pick=i=>{rest=0;if(i!==cur){old=cur;v=u;cur=i;u=calm?1:0;if(calm)v=0}names.forEach((b,n)=>b.setAttribute('aria-current',n===i))};
  const choose=i=>{pause=7;pick(i);if(calm)s.draw()};
  names.forEach((b,i)=>{b.onclick=()=>choose(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')choose(i)}});
  s.x=fit(s.c);scene(s);pick(0);
  // a click on the wafer picks the chip under it; a drag still turns it
  let down=null;s.c.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
  s.c.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const b=s.c.getBoundingClientRect();let best=-1,D=s.L.k*.95;
    dies.forEach((d,i)=>{const p=s.L.at(d[0],d[1],i===cur?1.05:0),q=Math.hypot(p[0]-e.clientX+b.left,p[1]-e.clientY+b.top);if(q<D){D=q;best=i}});if(best>=0)choose(best)});
}

/* ---------- Projects: when scrolling rests just short of a project, glide the rest of the way ---------- */
{ const frames=[$('#projects'),...document.querySelectorAll('.project+.project'),$('#skills')],wide=matchMedia('(min-width:900px) and (min-height:600px)');let y=scrollY,way=0,idle;
  // only ever onward in the direction of travel, so it can never hold anyone back
  addEventListener('scroll',()=>{if(scrollY!==y)way=scrollY>y?1:-1;y=scrollY;clearTimeout(idle);if(calm||!wide.matches)return;
    idle=setTimeout(()=>{for(const f of frames){const d=f.getBoundingClientRect().top;if(d*way>2&&Math.abs(d)<innerHeight*.32)return scrollTo({top:scrollY+d,behavior:'smooth'})}},170)},{passive:true});
}
const loop=t=>{const dt=Math.min(50,t-last);last=t;for(const s of scenes)if(s.seen)s.tick(dt);requestAnimationFrame(loop)};
if(!calm)requestAnimationFrame(loop);
}
