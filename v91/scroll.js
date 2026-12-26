function text(s,a,b,n=22,col='#ffecc9',align='center'){c.font=n+'px STKaiti,KaiTi,"Noto Serif CJK SC",serif';c.fillStyle=col;c.textAlign=align;c.fillText(s,a,b)}
function circle(x,y,r,col,w=0){c.beginPath();c.arc(x,y,r,0,7);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');circle(x,y,r,g)}
function line(points,col,w){c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.lineJoin=c.lineCap='round';c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function bg(name){c.drawImage(im[name],0,0,1280,720)}
function shade(){let g=c.createLinearGradient(0,0,0,720);for(let [i,v] of [[0,.91],[.26,0],[.69,0],[.94,.88],[1,.95]])g.addColorStop(i,'rgba(23,13,7,'+v+')');c.fillStyle=g;c.fillRect(0,0,1280,720)}
function pot(m,x,y,w){
 const src=m!==7||w>480?layers[m]:vesselSizes[w<=120?2:w<=240?1:0]
 c.drawImage(src,x-w*.52,y-w*.415,w,w*.83333)}

;
// Local coordinates in the 1280 x 720 handscroll
const tau=2*Math.PI,ink='#40241b'
function path(d,col,edge,w=1.3){let p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}}
function local(x,y,k,a,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()}
function oval(x,y,w,h,col,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill()}
const riverPts=[[1103,148],[1195,161],[1090,166],[926,170],[854,188],[1009,211],[1119,235],[1100,265],[989,304],[872,332],[661,348],[567,359],[670,396],[734,432],[706,467],[593,493],[477,523],[376,565],[193,592],[56,671],[-100,743]]
function waterAt(v){
 const last=riverPts.length-1,u=Math.min(last-.00001,Math.max(0,v*last)),i=Math.floor(u),p=u-i
 return [0,1].map(j=>{
   const [a,b,d,e]=[-1,0,1,2].map(n=>riverPts[Math.max(0,Math.min(i+n,last))][j])
   return b+.5*p*(d-a+p*(2*a-5*b+4*d-e+p*(3*b-3*d+e-a)))
 })
}
const water=Array.from({length:1201},(_,i)=>waterAt(i/1200))
function flow(){
 for(let i=0;i<134;i++){
 let v=(i*.618033+t*(.046+.009*sin(i)))%1,off=sin(i*134)*v*65,points=[]
 for(let j=0;j<13;j++){let [a,b]=water[Math.min(1200,Math.floor(v*1200)+j*2)];points.push([a+off*.45,b+off+sin(j*.45+t*3+i)*2])}
 line(points,i%4?'#fff0bc77':'#155b4f88',.55+v*1.8)}
 for(let i=0;i<8;i++){
 let v=.48+((i*.071+t*.052)%.50),[a,b]=water[Math.floor(v*1200)],s=sin(t*6+i)
 let n=Math.floor(v*1200),[x0,y0]=water[n-7],[x1,y1]=water[n+7]
 local(a,b+24*sin(i*43),(.65+v*.4)*ease((v-.48)*40)*ease((.98-v)*40),Math.atan2(y0-y1,x0-x1)+.11*s,()=>{oval(0,0,16,5,i%2?'#175743c7':'#f5b550dc');path('M10 0 L27 '+(8*s-7)+' L26 '+(8*s+7)+'Z','#b67236');circle(-10,-1,1,ink)})}
}
function plains(){
 for(let j=0;j<4;j++)horse(970-((t*111+j*168)%1060),253+j*8,.38+j*.033,j*2.1)
 flock(67)
}
function reeds(){
 for(let j=0;j<32;j++){
 let x=j*7-55,h=70+150*(.5+.5*sin(j*81.3)),d=29*sin(t*1.2+j*.12)+42+31*sin(j*19.3)
 path('M'+x+' 724 q5 '+(-h*.72)+' '+d+' '+-h,null,j%2?'#775022':'#a47f36',2.4)
 oval(x+d,724-h,4,21,j%2?'#dec28a':'#f6d793',.38+d*.006)}
}
function firelight(strength){
 fireBed(995,534,104,.57+strength*.43,268)
 glow(999,490,130+strength*170,'#ff962776')
 for(let j=0;j<20;j++){let u=(j/20+t*.087)%1;glow(724-101*u+30*sin(7*u),229-u*260,23+60*u,'rgba(230,197,151,'+(.17*(1-u))+')')}
}

;
const ease=a=>cl(a)**2*(3-2*cl(a)),mix=(a,b,v)=>a+(b-a)*v
const frames=celData.map(src=>{let f=new Image;f.src=src;return f})
// Expose the original drawings on uneven beats: settle, reach, stoke, withdraw.
let kilnClock=0
const pokerTips=[[361,368],[393,355],[418,304],[389,282],[413,251],[414,248],[386,293],[391,342],[380,369]]
function figure(fire){
 const beat=kilnClock%1
 const n=[.12,.216,.31,.39,.54,.65,.736,.85].filter(q=>beat>=q).length
 const f=frames[n],k=1.17,bx=469,by=551
 const [tipX,tipY]=pokerTips[n],a=bx+k*tipX,b=by+k*(tipY-f.height)
 const reach=[.03,.29,.61,.79,.98,1,.71,.38,.09][n]
 const ex=906+reach*74,ey=b+(ex-a)*[.52,.51,.53,.44,.47,.48,.53,.51,.51][n]
 oval(bx+155,by-10,191,21,'#24150ac0')
 line([[a-5,b-2],[ex,ey]],'#331e11',10)
 line([[a-4,b-2],[ex,ey]],'#995832',6)
 line([[a-2,b-4],[ex,ey-2]],'#ffbb6680',1.5)
 c.drawImage(f,bx,by-f.height*k,f.width*k,f.height*k)
 glow(ex,ey,24+reach*17,'#ff78188c')
 if(beat>.34&&beat<.82){
   for(let j=0;j<26;j++){
     const u=cl((beat-.34-j*.004)/.36)
     if(u<=0||u>=1)continue
     const xx=969+sin(29*j)*u*87,yy=526-u*(76+9*(j%13))+60*u*u
     circle(xx,yy,(1-u)*2.6,'#ffde85')
   }
 }
}
function horse(x,y,k,p){
 const phase=(t*1.43+p*.093)%1
 const n=Math.floor(phase*9),f=frames[9+n],w=k*231
 const lift=6*(1+cos(phase*tau)),baseline=y-lift
 c.save();c.globalAlpha*=ease((943-x)/110)
 oval(x,y,w*(.45-lift*.008),3.6,'#311c0f45')
 if(phase>.31&&phase<.85)for(let i=0;i<6;i++){
   const d=(phase-.31)*1.78
   oval(x+w*(.15+.5*d)+i*3,y-13*d*Math.abs(sin(i*41)),1+d*5,1+d*2,'#efd39778')
 }
 c.drawImage(f,x-w/2,baseline-w*f.height/f.width,w,w*f.height/f.width);c.restore()
}
function flock(y){
 for(let j=0;j<6;j++){
   const a=t*(.8+j*.006)+j*.173
   const x=1510-((t*84+330-j*96+1940)%1940),h=y+41+sin(t*.9+j*.4)*16+Math.abs(j-2)*25
   const i=[0,1,2,3,4,5,5,6,7,8,1,0,0,0][Math.floor(a%1*14)]
   const f=frames[18+i],w=120-8*j
   const shoulder=[.598,.553,.356,.14,.112,.11,.113,.16,.342][i]
   const lift=4.1*sin(a*tau+.65)
   c.drawImage(f,x,h-w*shoulder+lift,w,w*f.height/f.width)
 }
}

;
// Motion is measured in screen coordinates relative to the initial grip.
function makeTilt(onMove, onState) {
  const rad = Math.PI/180, limit = n => Math.max(-1,Math.min(1,n))
  const valid = (...v) => v.every(Number.isFinite)
  let enabled=false, epoch=0, native=null, nativeTried=false, started=0, last=0
  let anchor, avg, source, count, baseTime, polarity, ready, angle, filtered, timer, status
  let lastOrient, lastGravity, lastRate, integral, relativeAt, poseKey, poseChanged
  const rotation=()=> (screen.orientation?.angle ?? window.orientation ?? 0)*rad
  function state(s,label) {
    if(status!==s+label){ status=s+label;onState(s,label) }
  }
  function calibrate(){
    angle=rotation(); ready=false; source=''; anchor=null; count=0; last=0
    filtered=[0,0]; lastOrient=lastGravity=lastRate=0; integral=[0,0];relativeAt=0
    started=performance.now();poseKey='';poseChanged=started
    onMove(0,0,false); state('cal','自然握住手机，保持平稳约半秒')
  }
  function rotate(x,y){
    const c=Math.cos(angle),s=Math.sin(angle)
    return [x*c-y*s,x*s+y*c]
  }
  const labels={orientation:'姿态',gravity:'重力',native:'传感器',rate:'角速度'}
  function sample(name,X,Y,Z){
    if(!enabled||document.hidden||!valid(X,Y,Z))return
    if(angle!==rotation()){calibrate();return}
    const now=performance.now(), norm=Math.hypot(X,Y,Z)
    if(norm<.5)return
    if(source && name!==source && now-last<550)return
    if(name!==source){
      const hadSource=!!source
      source=name;anchor=null;ready=false;count=0;filtered=[0,0]
      polarity=1
      const [,up]=rotate(X,Y)
      if(name==='gravity'||name==='native')polarity=(Math.abs(up)>.35*norm?up:Z)<0?-1:1
      if(hadSource){onMove(0,0,false);state('cal','已切换传感器，请握稳手机')}
    }
    let [gx,gy]=rotate(X*polarity/norm,Y*polarity/norm)
    let gz=Z*polarity/norm
    const v=[gx,gy,gz],dt=last?now-last:16
    last=now
    if(!ready){
      if(!anchor || Math.hypot(...v.map((a,i)=>a-anchor[i]))>.10){
        anchor=v;avg=v.slice();baseTime=now;count=1
        if(now-started>2300)state('cal','请先握稳手机，校准后再倾斜')
        return
      }
      count++;avg=avg.map((a,i)=>a+(v[i]-a)/count)
      if(count<3 || now-baseTime<480)return
      anchor=avg;ready=true;state('ready',labels[source])
    }
    // Two axes tangent to the reference gravity vector. No angle wrap at vertical.
    const [a,b,c]=anchor,h=Math.hypot(b,c)||1
    const horizontal=(-h*gx+a*(b*gy+c*gz)/h)/rad
    const vertical=(c*gy-b*gz)/h/rad
    const smooth=1-Math.exp(-Math.max(5,dt)/70)
    filtered=filtered.map((f,i)=>f+smooth*((i?vertical:horizontal)-f))
    const map=v=>limit(Math.sign(v)*Math.max(0,Math.abs(v)-1.25)*1.08/13)
    onMove(map(filtered[0]),map(filtered[1]),gz>.91)
  }
  function pose(e){
    if(!valid(e.beta,e.gamma))return
    const now=performance.now()
    if(e.type==='deviceorientation')relativeAt=now
    else if(relativeAt&&now-relativeAt<550)return
    // A few webviews send identical orientation placeholders while motion is live.
    const key=e.beta+','+e.gamma
    if(key!==poseKey){poseKey=key;poseChanged=now}
    if(now-poseChanged>900&&now-lastGravity<200&&e.beta===0&&e.gamma===0)return
    let b=e.beta*rad,g=e.gamma*rad
    lastOrient=performance.now()
    sample('orientation',-Math.sin(g)*Math.cos(b),Math.sin(b),Math.cos(g)*Math.cos(b))
  }
  function motion(e){
    const g=e.accelerationIncludingGravity, r=e.rotationRate, now=performance.now()
    if(g&&valid(g.x,g.y,g.z)&&Math.hypot(g.x,g.y,g.z)>4){
      lastGravity=now
      if(now-started>120)sample('gravity',g.x,g.y,g.z)
    }
    if(!r || (!Number.isFinite(r.alpha)&&!Number.isFinite(r.beta)&&!Number.isFinite(r.gamma)))return
    const dt=lastRate?Math.min(.1,(now-lastRate)/1000):0; lastRate=now
    if(now-Math.max(started,lastOrient,lastGravity)<850)return
    // Rate-only devices have no absolute level. Ease back to neutral to avoid drift.
    const [pitch,roll]=rotate(r.beta||0,r.gamma||0)
    integral[0]=limit((integral[0]*Math.exp(-dt*1.45)+((r.alpha||0)-roll*.6)*dt)/38)*38
    integral[1]=limit((integral[1]*Math.exp(-dt*1.45)-pitch*dt)/38)*38
    sample('rate',Math.sin(integral[0]*rad),1,Math.sin(integral[1]*rad))
  }
  function tryNative(){
    if(nativeTried)return
    nativeTried=true
    const Sensor=window.GravitySensor||window.Accelerometer
    if(!Sensor)return
    try{
      let sensor=native=new Sensor({frequency:30})
      sensor.onreading=()=>{if(enabled&&native===sensor)sample('native',sensor.x,sensor.y,sensor.z)}
      sensor.onerror=()=>sensor.stop()
      sensor.start()
    }catch{}
  }
  function check(){
    if(document.hidden||!enabled)return
    const gap=performance.now()-(last||started)
    if(gap>850&&ready)ready=false
    if(gap>1300)tryNative()
    if(gap>3800){
      if(last){calibrate();tryNative()}
      state('lost','未收到动作，请轻倾手机。若无反应，请在 Safari 或 Chrome 允许运动权限后重试')
    }
  }
  function stop(){
    enabled=false;epoch++;clearInterval(timer)
    removeEventListener('deviceorientation',pose)
    removeEventListener('deviceorientationabsolute',pose)
    removeEventListener('devicemotion',motion)
    try{native?.stop()}catch{}
    native=null;nativeTried=false;status=''
  }
  async function start(){
    stop()
    const token=epoch
    if(!window.isSecureContext)return state('error','请用系统浏览器打开 HTTPS 网址')
    state('wait','请允许运动与方向访问')
    // Both iOS permission calls must happen during this same button press.
    const jobs=[]
    for(const api of [window.DeviceOrientationEvent,window.DeviceMotionEvent]){
      if(typeof api?.requestPermission==='function'){
        try{jobs.push(api.requestPermission())}catch(e){jobs.push(Promise.reject(e))}
      }
    }
    const results=await Promise.allSettled(jobs)
    if(token!==epoch)return
    if(jobs.length&&!results.some(r=>r.value==='granted'))return state('error','运动权限未开启，请在浏览器中允许后重试')
    enabled=true;calibrate()
    addEventListener('deviceorientation',pose)
    addEventListener('deviceorientationabsolute',pose)
    addEventListener('devicemotion',motion)
    timer=setInterval(check,350)
  }
  return {start,stop,get fresh(){return enabled&&ready&&performance.now()-last<750},reset:()=>{if(enabled)calibrate()}}
}


;
// All camera frames and landmarks stay in the browser that opened the camera.
function makeHands(box,onMove,onState){
  const video=box.querySelector('video'),mark=box.querySelector('i')
  let detectorPromise,stream,active=false,token=0,frame,tracked=false,lost=0
  let heldSince=0,fx=0,fy=0,phase='',lastFrame=0,lastVideo=-1
  const state=(s,msg)=>{if(phase!==s){phase=s;onState(s,msg)}}
  function detector(){
    if(!detectorPromise)detectorPromise=(async()=>{
      const vision=await import(asset('hands/vision_bundle.js'))
      const files=await vision.FilesetResolver.forVisionTasks(new URL('hands',site).href)
      const raw=files.wasmBinaryPath,loader=files.wasmLoaderPath
      files.wasmLoaderPath=asset('hands/'+loader.split('/').pop())
      const [wasm,buffer]=await Promise.all([wasmFile(raw).catch(e=>{if(embedded)throw e;return raw}),
         embedded?unpack(PACKED['hands/hand.task']):fetch(asset('hands/hand.task')).then(r=>{if(!r.ok)throw Error('hand model');return r.arrayBuffer()}).then(a=>new Uint8Array(a))])
      files.wasmBinaryPath=wasm
      return vision.HandLandmarker.createFromOptions(files,{
        baseOptions:{modelAssetBuffer:buffer,delegate:'CPU'},
        runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.52,
        minHandPresenceConfidence:.52,minTrackingConfidence:.5
      })
    })().catch(e=>{detectorPromise=null;throw e})
    return detectorPromise
  }
  function neutral(){
    tracked=false;heldSince=0;lost=0;mark.hidden=true
    onMove(0,0,false,false)
  }
  function stop(){
    token++; active=false;cancelAnimationFrame(frame)
    stream?.getTracks().forEach(t=>t.stop());stream=null
    video.pause();video.srcObject=null;box.hidden=true
    neutral();phase='';lastVideo=-1
  }
  function fail(message){
    stop();state('error',message)
  }
  function processHand(points,now){
    if(!points){
      if(!lost)lost=now
      if(tracked&&now-lost<140)return
      neutral();state('search','请让一只手完整入镜，掌心朝向镜头')
      return
    }
    lost=0
    // Mirror horizontal motion to match the selfie preview. Use the palm, not fingertips.
    const center=k=>(points[0][k]*2+points[5][k]+points[9][k]+points[13][k]+points[17][k])/6
    const x=1-center('x'), y=center('y')
    if(!tracked){heldSince=now;fx=x;fy=y;tracked=true}
    fx+=.55*(x-fx);fy+=.55*(y-fy)
    mark.hidden=false;mark.style.left=fx*100+'%';mark.style.top=fy*100+'%'
    state('track','已识别手掌')
    const map=d=>Math.sign(d)*Math.min(1,Math.max(0,Math.abs(d)-.045)/.215)
    onMove(map(fx-.5),map(fy-.5),true,now-heldSince>650)
  }
  async function start(){
    stop()
    if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)
      return fail('请从 HTTPS 网址打开，并允许浏览器使用摄像头')
    const id=token
    active=true
    state('ask','请允许摄像头访问，画面仅在本机识别')
    try{
      const media=await navigator.mediaDevices.getUserMedia({audio:false,video:{
        facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:24,max:30}
      }})
      if(id!==token){media.getTracks().forEach(t=>t.stop());return}
      stream=media
      media.getVideoTracks()[0].onended=()=>{if(id===token)fail('摄像头已断开，请重新开启')}
      video.muted=true;video.playsInline=true;video.srcObject=media;box.hidden=false
      await video.play()
      if(id!==token)return
      state('loading','正在载入手势识别，可先点按操作')
      const model=await detector()
      if(id!==token)return
      state('search','请让一只手完整入镜，掌心朝向镜头')
      function read(now){
        if(id!==token)return
        if(video.readyState>=2&&now-lastFrame>=(mobile?83:62)&&video.currentTime!==lastVideo){
          lastFrame=now;lastVideo=video.currentTime
          try{
            processHand(model.detectForVideo(video,performance.now()).landmarks[0],now)
          }catch(e){console.warn(e);fail('识别中断，请重新开启摄像头');return}
        }else if(tracked&&now-lastFrame>450){
          neutral();state('search','请让一只手完整入镜，掌心朝向镜头')
        }
        frame=requestAnimationFrame(read)
      }
      frame=requestAnimationFrame(read)
    }catch(e){
      if(id!==token)return
      console.warn(e)
      fail(({NotAllowedError:'请允许摄像头权限后重试',NotFoundError:'没有找到摄像头',
        NotReadableError:'摄像头可能被占用，请关闭其他视频应用后重试'})[e.name]||
        '手势暂未载入，请检查网络或用系统浏览器重试')
    }
  }
  return {start,stop,get active(){return active},get tracked(){return tracked}}
}

;
'use strict'
// All cutting masks share the original illustration's 830-unit drawing grid.
const tones=['#ffcd86','#b4e2c4','#ffdaa0']
const facts=[
 {title:'分体模压',verb:'压制',axis:'y',taps:3,units:['鱼身','鱼尾','莲座'],note:'把泥片分别压入模具，脱模后得到鱼身、鱼尾和莲座。'},
 {title:'涂抹泥浆',verb:'抹浆',axis:'x',taps:4,note:'在部件的接合处抹上泥浆，让两块湿坯贴得更牢。'},
 {title:'镶接组拼',verb:'合拢',axis:'x',taps:3,units:['接龙首','合鱼尾','落莲座'],note:'对准接缝，接好龙首和鱼尾，再把弯起的壶身安在莲座上。'},
 {title:'模印鱼鳞',verb:'印鳞',axis:'y',taps:4,note:'趁泥坯还软，在鱼腹上逐段压印，让鳞片一层叠着一层。'},
 {title:'刻划尾纹',verb:'刻纹',axis:'x',taps:4,note:'顺着鱼尾的弧度刻出纹路，让尾鳍看起来像翻起的浪。'},
 {title:'贴塑附件',verb:'贴合',axis:'y',taps:3,units:['贴翼','压实翼根','嵌宝珠'],note:'把翼片贴在肩侧，压实接缝，再让龙口衔住一颗泥珠。'},
 {title:'晾干素烧',verb:'添柴',axis:'y',taps:4,units:['晾干','第一次入窑','素烧','出窑'],note:'泥坯晾干后第一次入窑。素烧使胎体坚固，出窑后微微泛红。'},
 {title:'打底施釉',verb:'涂施',axis:'x',taps:8,units:['化妆土','黄釉','绿釉','白釉'],note:'先用细白的化妆土打底，再分区涂上黄、绿、白三色釉。'},
 {title:'低温釉烧',verb:'送火',axis:'y',taps:4,units:['再次入窑','低温釉烧','釉色交融','冷却出窑'],note:'第二次入窑，温度比素烧低。釉料熔融交汇，冷却后留下光泽。'}
]
const story=[
 {name:'泥中生形',short:'制坯',lines:['我曾是辽河岸边的一捧泥。','陶工把我分成几片，压进不同的模子。','一抹泥浆，龙首、鱼身与莲座便合在了一起。']},
 {name:'鳞上留波',short:'饰胎',lines:['我想把辽河的波纹也带在身上。','陶工印下层层鱼鳞，顺着鱼尾刻出细浪。','双翼贴上肩头，嘴里又多了一颗宝珠。']},
 {name:'两度入窑',short:'烧成',lines:['泥坯晾干，陶工送我入窑。','第一次素烧后，我的身子结实了，微微泛红。','白泥打底，黄、绿、白三色釉落上身。','再入窑，火候低了些，釉面渐渐亮了。']}
]
const materials={},plates=[],vesselSizes=[],layers=[]
function surface(w=960,h=800){
 const m=document.createElement('canvas');m.width=w;m.height=h;return m
}
function painted(fn){
 const a=surface(),g=a.getContext('2d')
 g.scale(960/830,960/830);fn(g);return a
}
function clay(src,rgb,contrast=.83){
 const a=surface(),g=a.getContext('2d');g.drawImage(src,0,0)
 const pix=g.getImageData(0,0,960,800),d=pix.data
 for(let i=0;i<d.length;i+=4){
  if(!d[i+3])continue
  let v=(.29*d[i]+.59*d[i+1]+.12*d[i+2]-147)*contrast
  for(let j=0;j<3;j++)d[i+j]=rgb[j]+v*(1-.12*j)
 }
 g.putImageData(pix,0,0);return a
}
const cutDefs={
 head:'M0 0H347L343 222L365 232L348 265Q346 290 318 298Q263 349 205 325Q171 310 153 351L0 406Z',
 tail:'M508 0H830V208L699 227Q626 205 586 254L504 229Z',
 foot:'M0 524L275 535Q385 559 491 536L830 514V695H0Z',
 wing:'M321 289 Q350 291 352 272 L393 192 L537 177 L546 281 L482 340 Q429 391 366 377 Q323 386 331 346 L358 322Z',
 pearl:'M91 267 Q102 249 127 260 Q149 279 126 301 Q100 312 91 287Z'
}
const masks={}
function segment(source,part,exclude=false){
 return painted(g=>{
   g.clip(masks[part]);g.drawImage(source,0,0,830,691.67)
 })
}
function withoutParts(source,parts){
 return painted(g=>{g.drawImage(source,0,0,830,691.67);g.globalCompositeOperation='destination-out'
 for(const n of parts){g.fill(masks[n]);g.stroke(masks[n])}})
}
function prepare(){
 const model=painted(g=>g.drawImage(im.model,0,0,830,691.67))
 layers[7]=model
 let m=model
 for(let i=1;i<=3;i++){const cv=surface(960>>i,800>>i);cv.getContext('2d').drawImage(m,0,0,cv.width,cv.height);m=cv;vesselSizes.push(m)}
 for(const [n,d] of Object.entries(cutDefs))masks[n]=new Path2D(d)
 const a=materials
 a.raw=clay(model,[177,103,62],.72)
 a.bisque=clay(model,[211,148,115],.67)
 a.slip=clay(model,[210,187,150],.66)
 a.base=withoutParts(a.raw,['wing','pearl'])
 // Reconstruct the continuous back of the fish under the detached wings.
 const shoulder=new Path2D('M306 299 C355 310 387 352 487 340 C499 368 432 405 367 394 Q323 395 306 356Z')
 a.scaled=painted(g=>{
   g.drawImage(a.base,0,0,830,691.67)
   g.save();g.clip(shoulder)
   g.fillStyle='#8f4727';g.fill(shoulder)
   for(let j=3;j>=0;j--)for(let i=5;i>=0;i--){
     g.save();g.translate(309+i*37+(j%2)*17,298+j*30+i*4)
     g.rotate(-.44);g.beginPath();g.ellipse(0,0,21,23,0,0,Math.PI*2)
     const f=g.createRadialGradient(0,-4,1,-5,-5,30)
     f.addColorStop(0,'#9f552f');f.addColorStop(.62,'#cd8050');f.addColorStop(.73,'#edab74');f.addColorStop(.95,'#814123')
     g.fillStyle=f;g.fill();g.restore()
   }
   g.restore()
 })
 // A smooth, unembossed clay belly. Retain the fine texture of the original rim.
 a.blank=painted(g=>{
   g.drawImage(a.scaled,0,0,830,691.67)
   g.globalCompositeOperation='source-atop'
   const sh=g.createRadialGradient(356,346,10,392,308,283)
   sh.addColorStop(0,'#ebb07a');sh.addColorStop(.45,'#ce8656');sh.addColorStop(.76,'#914b29');sh.addColorStop(.93,'#bd7240');sh.addColorStop(1,'#69331b')
   g.fillStyle=sh
   g.fill(new Path2D('M131 375Q156 313 209 322 Q281 347 315 285 L555 284L583 218 L704 181 L702 538Q523 563 366 547 Q184 542 131 375Z'))
   const tail=g.createLinearGradient(580,94,649,238)
   tail.addColorStop(0,'#b3653b');tail.addColorStop(.48,'#e5a46a');tail.addColorStop(.9,'#95502d')
   g.fillStyle=tail;g.fill(masks.tail)
   g.globalAlpha=.085;g.drawImage(a.scaled,0,0,830,691.67)
 })
 a.body=withoutParts(a.blank,['head','tail','foot'])
 for(const part of ['head','tail','foot'])a[part]=segment(a.blank,part)
 for(const part of ['wing','pearl'])a[part]=segment(a.raw,part)
 a.finned=painted(g=>{g.drawImage(a.scaled,0,0,830,691.67);g.drawImage(a.tail,0,0,830,691.67)})
 plates.push(a.bisque,a.slip)
 for(const bit of [1,3,7]){
   const b=surface(),g=b.getContext('2d');g.drawImage(model,0,0)
   const pix=g.getImageData(0,0,960,800),d=pix.data
   for(let i=0;i<d.length;i+=4){
     if(!d[i+3])continue
     let [r,y,l]=[d[i],d[i+1],d[i+2]],v=.3*r+.6*y+.1*l
     const yellow=cl(((r-y)/(r+24)-.07)*6)*cl(((r-l)/(r+20)-.18)*6)
     const green=(1-yellow)*cl(((y-r)/(y+25)+.106)*7)*cl(((y-l)/(y+20)-.055)*6)
     let alpha=bit===7?1:yellow+(bit===3?green:0)
     for(let j=0;j<3;j++){
       const color=d[i+j]*.81+16
       const porcelain=Math.min(247,[239,227,197][j]+.63*(v-180))
       const finished=bit===7?mix(porcelain,color,cl(yellow+green)):color
       d[i+j]=mix([210,187,150][j]+.66*(v-147),finished,alpha)
     }
   }
   g.putImageData(pix,0,0);plates.push(b)
 }
 a.glazed=plates[4]
}
function sheet(img,x,y,w){c.drawImage(img,x-.52*w,y-.415*w,w,w/1.2)}
function tintMix(a,b,p,x,y,w){
 sheet(a,x,y,w);if(!p)return
 c.save();c.globalAlpha*=cl(p);sheet(b,x,y,w);c.restore()
}
function brush(x,y,angle,col,knife=false){
 local(x,y,1,angle,()=>{
   path('M0 0 L15 -5 L109 -4 Q118 -1 109 4 L15 5Z','#884726','#502815',1)
   line([[19,-2],[108,-2]],'#edb873',2)
   path('M-1 0 Q6 -7 19 -5 L19 5 Q8 7 -1 0',knife?'#e4c58e':col,'#75452b',.8)
   for(let i=20;i<26;i+=2)line([[i,-5],[i,5]],'#f1cf85',1.4)
 })
}
const glazeLayer=surface(576,480)
let savedGlaze=-1
function coated(p){
 if(p!==savedGlaze){
   const g=glazeLayer.getContext('2d'),u=Math.min(3,Math.floor(p*4)),k=p*4-u
   g.clearRect(0,0,576,480);g.drawImage(plates[u],0,0,576,480)
   g.save();g.beginPath();g.moveTo(-5,-5)
   for(let row=-5;row<=486;row+=4)g.lineTo(39+539*k+10*sin(row*.04+k*3),row)
   g.lineTo(-5,486);g.closePath();g.clip();g.drawImage(plates[u+1],0,0,576,480);g.restore()
   savedGlaze=p
 }
 sheet(glazeLayer,0,-3,339)
}
function furnace(p,second){
 const a=materials
 const heat=sin(Math.PI*cl((p-.13)/.87))*(second?.64:1)
 c.drawImage(im.scene2,976,90,650,715,-205,-174,410,350)
 c.fillStyle='#1b0d08a8';c.fillRect(-210,-175,420,350)
 glow(0,61,175,'rgba(247,97,24,'+(.13+.62*heat)+')')
 const w=310-74*heat
 oval(0,103,142,14,'#190e0bbd')
 tintMix(second?a.glazed:a.raw,second?layers[7]:a.bisque,ease((p-.24)/.71),0,97-.325*w,w)
 if(second&&p>.48){
   const sweep=cl((p-.48)*2.1)
   glow(-87+sweep*182,6-27*sin(sweep*3),52,'rgba(255,247,176,'+(.63*sin(Math.PI*sweep))+')')
 }
 if(heat>.01){
   fireBed(0,111,141,heat,130)
   motes(0,104,76*heat,15,'#fcaa49')

 }
}
// Four successive cuts follow the curve of the fin. The blade and the
// boundary between smooth and carved clay use the same spline.
function carveTail(a,p,on){
  const draw=src=>c.drawImage(src,604,37,325,260,-187,-143,371,297)
  draw(a.tail)
  const n=Math.min(3,Math.floor(4*p)),v=4*p-n
  const at=(q,i)=>{
    const j=1-q,s=i/4
    const x=(-103+s*137)*j*j*j+3*(-272+s*297)*q*j*j+
        3*(22+s*175)*q*q*j+(76+s*79)*q*q*q
    return [x,149-280*q]
  }
  const clip=(i,to)=>{
    c.save();c.beginPath();c.moveTo(-205,157)
    for(let j=0;j<=56;j++){
      const q=to*j/56,[x,y]=at(q,i)
      c.lineTo(i===4?205:x,y)
    }
    c.lineTo(-205,149-280*to);c.closePath();c.clip();draw(a.raw);c.restore()
  }
  if(n)clip(n,1)
  clip(n+1,v)
  if(on&&p<1){
    const [x,y]=at(.06+.82*v,n+.49)
    glow(x,y,28,'#fff0bf88')
    brush(x,y,-.54+.14*sin(v*6.28),'#dcbc87',true)
    for(let i=0;i<6;i++){
      const k=(v*4+.17*i)%1
      oval(x-5-16*k,y+6+22*k,3*(1-k),1.4,'#ffcc8f',.7*i+3*k)
    }
  }
}
function panelArt(id,p,active){
 const a=materials,w=336
 const pulse=active?cl(1-(t-hitAt)/.48):0
 const r=pulse*sin(pulse*3.14)
 oval(0,104,130,11,'#09060359')
 switch(id){
 case 0:{
   c.drawImage(im.mould,536,242,763,579,-200,-157+r*10,400,316)
   c.fillStyle='#25100429';c.fillRect(-205,-170,410,340)
   for(let i=0;i<3;i++){
     const x=-100+i*93,y=44-7*cos(i*3)
     const done=p*3>=i+1-.02
     oval(x,y,23,11,done?'#f9c6738f':'#33170560')
     if(active&&p*3>i&&p*3<i+1){
        c.beginPath();c.ellipse(x,y,28-5*r,14+4*r,0,-Math.PI/2,Math.PI*2*(p*3-i)-Math.PI/2)
        c.strokeStyle='#ffdf8f';c.lineWidth=3;c.stroke()
     }
     if(!done&&active&&i===Math.floor(p*3)){
       const s=24+5*cos(t*4)
       glow(x,y,45,'#ffd17f9c');c.beginPath();c.ellipse(x,y,s,s*.48,0,0,7);c.strokeStyle='#ffedb5';c.lineWidth=1.6;c.stroke()
     }
     if(done)line([[x-9,y],[x-3,y+5],[x+9,y-6]],'#fff1c3',2.2)
   }
   for(let i=0;i<3;i++){
     const v=cl(p*3-i)
     if(v>0){
       c.save();c.globalAlpha*=ease(v)
       const x=-102+i*102,y=98+(1-v)*18
       oval(x,y+15,42,6,'#1f0d0685')
       sheet([a.body,a.tail,a.foot][i],x+[4,-66,6][i],y+[-13,53,-74][i],[129,221,245][i]);c.restore()
     }
   }
   break
 }
 case 1:{
   sheet(a.body,5,-9,379)
   const u=p*2,mark=(pts,v)=>{
     const n=pts.length-1,j=Math.min(n-1,Math.floor(v*n)),d=v*n-j
     const x=mix(pts[j][0],pts[j+1][0],d),y=mix(pts[j][1],pts[j+1][1],d)
     line(pts,'#68341f',7)
     if(v>0){
       const edge=pts.slice(0,j+1).concat([[x,y]])
       line(edge,'#bb7349',6);line(edge.map(([x,y])=>[x,y-1.5]),'#f1ba89',2)
     }
     if(active&&v<1&&(v>0||(u<1)===(x<0)))brush(x,y,-1.08,'#ce8a4e')
   }
   mark([[-118,-4],[-106,-15],[-93,-16],[-78,-14],[-62,-18],[-49,-27]],cl(u))
   mark([[78,-48],[86,-54],[98,-59],[111,-61],[121,-60]],cl(u-1))
   break
 }
 case 2:{
   const k=cl(p*3),j=cl(p*3-1),l=cl(p*3-2)
   sheet(a.body,0,0,317)
   sheet(a.head,-46*(1-k),-29*(1-k),317)
   sheet(a.tail,31*(1-j),-23*(1-j),317)
   sheet(a.foot,0,24*(1-l),317)
   if(p===1)sheet(a.blank,0,0,317)
   if(active&&r)glow(p<.5?-69:p<.8?69:-7,p<.5?-16:p<.8?-40:78,77,'rgba(254,204,135,'+r*.86+')')
   break
 }
 case 3:{
   c.drawImage(a.blank,265,330,471,356,-195,-149,390,298)
   const X=-195+390*p
   c.save();c.beginPath();c.moveTo(-200,-155)
   for(let y=-155;y<=155;y+=3)c.lineTo(X+4*sin(y*.13)+7*cos(y*.048),y)
   c.lineTo(-200,155);c.closePath();c.clip()
   c.drawImage(a.scaled,265,330,471,356,-195,-149,390,298);c.restore()
   if(p<1&&active){
      const x=cl(X,-150,145),y=15-48*sin(p*3.14)-r*10
      glow(x,y,50,'#ffdc9680')
      oval(x,y,22,15,'#4f281c55')
      local(x,y,1,-.28,()=>{
        path('M-21 1L-21 -17 Q-17 -23 -7 -22L-7 -51 Q-12 -65 0 -64 Q12 -64 7 -51 L7 -22 Q20 -20 21 -16L21 1Q0 10 -21 1','#985830','#522a17')
        line([[-16,-14],[17,-14]],'#efbd77',2)
      })
   }
   break
 }
 case 4:{
   carveTail(a,p,active)
   break
 }
 case 5:{
   sheet(a.scaled,0,0,w)
   const u=1-ease(p*2.3),v=1-ease(p*3-2)
   const set=sin(Math.PI*cl(p*3-1))
   sheet(a.wing,24*u,-62*u+6*set,w)
   if(set>0)glow(-31,3,49,'rgba(254,214,153,'+set*.76+')')
   sheet(a.pearl,-27*v,42*v,w)
   if(p===1)sheet(a.raw,0,0,w)
   else if(active&&p>.67)glow(-129,-26,27,'#ffe2a452')
   break
 }
 case 6:case 8:furnace(p,id===8);break
 case 7:{
   coated(p)
   const swatches=['#e1bf93','#eaa331','#76ad71','#fff1d3']
   for(let j=0;j<4;j++){
     const x=-55+j*36,y=123
     oval(x,y,14,8,'#532a19')
     oval(x,y-2,13.6,7.5,'#deae75')
     oval(x,y-2,11,5.7,swatches[j])
     if(active&&Math.floor(p*4)===j){
       c.beginPath();c.ellipse(x,y-2,16.5,10,0,0,tau);c.lineWidth=1.5;c.strokeStyle='#fff2ce';c.stroke()
     }
   }
   if(active&&p<1){
     const k=p*4%1,idx=Math.floor(p*4)
     brush(-128+258*k,22+46*sin(k*6.28),-1,['#ead6bb','#ecad46','#90bb6b','#fff4cd'][idx])
   }
   break
 }
 }
 if(active&&r>0)glow(0,24,131,'rgba(255,220,157,'+(.13*r)+')')
}

;
// Arc-length sampling prevents sudden jumps in speed around the tight S bends.
const passage=(()=>{
 const a=[],d=[0]
 for(let j=0;j<=1000;j++){
   const p=waterAt(.001+.809*j/1000)
   if(j)d.push(d[j-1]+Math.hypot(p[0]-a[j-1][0],p[1]-a[j-1][1]))
   a.push(p)
 }
 return u=>{
   const dist=cl(u)*d[1000]
   let l=0,r=1000
   while(r-l>1){let m=(l+r)>>1;if(d[m]<dist)l=m;else r=m}
   const v=(dist-d[l])/(d[r]-d[l]||1)
   return [mix(a[l][0],a[r][0],v),mix(a[l][1],a[r][1],v)]
 }
})()
function wake(u,boat){
 const span=boat?.13:.091
 const trail=[]
 for(let i=0;i<=32;i++){
   const q=u-span*(1-i/32)
   if(q>=0)trail.push(passage(q))
 }
 if(trail.length>1){
   line(trail,'#ffdd7944',boat?8:5)
   line(trail,'#fff4b8c2',boat?1:1.9)
 }
}
function boatJourney(v){
 const u=gain,[a,b]=passage(u),[a0,b0]=passage(u-.022),[a1,b1]=passage(u+.022)
 const depth=cl((b-142)/392),w=85+279*Math.pow(depth,1.44)
 const k=1-v,drift=1
 const ax=mix(a,640,v),ay=mix(b-w*.205,283,v)+(1.4+depth*2.1)*sin(2.4*t)
 const angle=k*(.017*sin(t*2.3)+drift*(.045*(a1-a0)/Math.max(2,Math.hypot(a1-a0,b1-b0))))
 if(k>0){
   c.save();c.globalAlpha=k;wake(u,true)
   glow(a,b-w*.1,w*.72,'#ffce6e59')
   oval(a,b+1,.385*w,.046*w,'#123b2e76')
   for(let j=0;j<5;j++){
     let s=(t*.37+j/5)%1
     c.globalAlpha=k*(1-s)*.82
     c.strokeStyle='#fff5be';c.lineWidth=1.4;c.beginPath()
     c.ellipse(a,b,w*(.23+.34*s),w*(.022+.066*s),0,0,tau);c.stroke()
   }
   c.restore()
 }
 c.save()
 c.beginPath();c.rect(0,0,1280,b+2+v*360);c.clip()
 local(ax,ay,1,angle,()=>pot(7,0,0,mix(w,652,v)))
 c.restore()
 if(k>0){
   c.save();c.globalAlpha=k
   for(let j=0;j<9;j++){
     const r=j/9
     c.globalAlpha=k*(1-r)*.24
     c.drawImage(layers[7],0,576-j*19,960,16,a-w*.52+3*sin(t*3+j),b+2+j*w*.011,w,w*.012)
   }
   c.globalAlpha=k*.88
   for(let j=0;j<3;j++){
     const ripple=[]
     for(let i=-18;i<=18;i++)ripple.push([a+i*w*.019,b+2+j*2.5+1.3*sin(i*.5+t*3+j)])
     line(ripple,'#ffe9adbb',1.25)
   }
   c.restore()
 }
}

;
function panel(k,on,p,id){

 const W=370,H=298,color=tones[group]
 c.save()
 if(on)glow(0,-2,228,group===1?'#76c59c40':'#efaf502e')
 if(!on)c.globalAlpha=k>step?.6:.90
 c.save();round(-W/2,-H/2,W,H,5,'#341c0e');c.clip()
 const fill=c.createRadialGradient(-14,-33,5,0,0,227)
 fill.addColorStop(0,['#9e623b','#577057','#83412b'][group]);fill.addColorStop(1,['#371d10','#132821','#2a130b'][group])
 c.fillStyle=fill;c.fillRect(-195,-152,390,304)
 panelArt(id,p,on)
 c.restore()
 round(-W/2,-H/2,W,H,5,null,on?color:'#dbb47a91',on?2:1)
 if(on){
   round(-W/2-6,-H/2-6,W+12,H+12,8,null,color+'85')
   for(const sx of [-1,1])for(const sy of [-1,1]){
     const a=W/2*sx,b=H/2*sy
     line([[a-sx*20,b],[a,b],[a,b-20*sy]],color,2.7)
   }
 }
 c.restore()
}
;
function font(str,x,y,size,color='#ffebc3',align='center',script=false){
 c.font=size+'px '+(script?'STXingkai,STKaiti,KaiTi,':'STKaiti,KaiTi,')+'"Songti SC","Noto Serif CJK SC","Noto Serif SC",serif'
 c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y)
}
function round(x,y,w,h,r,fill,stroke,width=1){
 c.beginPath();c.roundRect(x,y,w,h,r)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function night(){
 if(!mobile)bg('night')
 else{
  c.fillStyle='#1e0e07';c.fillRect(0,0,W,H)
  const a=im.night
  c.drawImage(a,0,0,a.width*.52,a.height,0,0,W,830)
  c.drawImage(a,a.width*.48,0,a.width*.52,a.height,0,H-825,W,825)
  const f=c.createLinearGradient(0,H-865,0,H-615)
  f.addColorStop(0,'#200e0600');f.addColorStop(.2,'#200e06');f.addColorStop(.52,'#200e06');f.addColorStop(1,'#200e0600')
  c.fillStyle=f;c.fillRect(0,H-865,W,250)
 }
 for(let i=0;i<50;i++)circle(X+.49*W*sin(17*i+t*.045),Y+.49*H*cos(43*i+t*.056),.6+i%3*.52,'#ffd0856e')
}
function jewel(x,y,r,color){
 c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.closePath();c.fillStyle=color;c.fill()
}
function seal(x,y,k){
 local(x,y,k,0,()=>{
  round(-14,-27,28,54,3,'#9a361d','#db9661',.8)
  round(-11,-24,22,48,1,null,'#f7ce9390',.8)
  font('辽',0,-5,18,'#ffe0ab');font('河',0,16,18,'#ffe0ab')
 })
}
function waterRing(x,y,w,f){
 const v=(t*.20+f)%1
 c.save();c.globalAlpha*=.65*(1-v)
 c.beginPath();c.ellipse(x,y,w*(.23+v*.31),3+v*23,0,0,tau);c.lineWidth=1.3;c.strokeStyle='#dcb472';c.stroke();c.restore()
}
function vessel(x,y,w){
 glow(x,y,w*.56,'#c1793244')
 const base=y+w*.36
 oval(x,base,w*.35,w*.035,'#0e050481')
 for(let j=0;j<6;j++)waterRing(x,base,w,j/6)
 pot(7,x,y+2.4*sin(t*1.1),w)
 glow(x-w*.38,y-w*.076,w*.09,'rgba(255,221,141,'+(.17+.13*sin(2*t))+')')
}
function guide(){
 if(input==='hand')return desk.tracked?'保持手掌入镜，即将开卷':'掌心朝向镜头，稍停片刻'
 if(input==='tilt')return ready?'轻摆手机，即可开卷':'请自然握稳手机'
 return mobile?'轻触画面，走进陶坊':'点击画面，走进陶坊'
}
function startMark(x,y,k){
 local(x,y,k,0,()=>{
   const fill=c.createLinearGradient(0,-26,0,26)
   fill.addColorStop(0,'#58321b');fill.addColorStop(1,'#321c0f')
   round(-98,-26,196,52,26,fill,'#ddb574',1.4)
   for(let d of [-1,1]){
     line([[d*87,0],[d*116,0]],'#c69a58',1.4)
     jewel(120*d,0,4.8,'#e8bc71')
     jewel(75*d,0,3,'#dfb06c')
   }
   font('开　卷',0,8,24,'#ffe5af')
 })
}
function intro(){
 night()
 if(mobile){
   const q=cl(H/1410,.8,1.08),head=H*.19
   local(X,head,q,0,()=>{
    const cuts=[0,96,302,466,730]
    for(let n=0;n<4;n++){
       let h=cuts[n+1]-cuts[n]
       c.drawImage(im.title,0,cuts[n],238,h,-226+n*111,-h*.24,120,h*.5)
    }
    seal(246,18,.93)
   })
   font('三 彩 摩 羯 壶  ·  交 互 绘 卷',X,head+104*q,25,'#e6c288')
   vessel(X,H*.475,Math.min(704,.526*H))
   font('一 壶 盛 山 河　 一 器 藏 千 年',X,H*.705,26,'#f1d2a0')
   startMark(X,H*.783,1.46)
   font(guide(),X,H*.847,25,'#e3c79e')
 }else{
   c.drawImage(im.title,210,82,120,368)
   seal(195,386,1)
   font('三 彩 摩 羯 壶  ·  交 互 绘 卷',266,484,20,'#eec988')
   c.font='13px Georgia, serif';c.fillStyle='#c8ab76';c.textAlign='center';c.fillText('A   R I V E R   W I T H I N',266,516)
   vessel(837,339,733)
   startMark(266,587,1.04)
   font(guide(),266,653,18,'#e9c99b')
   font('一 壶 盛 山 河　 一 器 藏 千 年',823,653,17,'#dac08f')
 }
}
function how(){
 const y=fact().axis==='y'
 if(input==='tilt')return ready?(y?'前后':'左右')+'轻摆手机，放稳即可暂停':'请握稳手机，等待校准'
 if(input==='hand')return !desk.tracked?'请将手掌放入镜头':(y?'上下移动手掌':'左右挥动手掌')+'，停手即停'
 if(mobile)return (y?'上下':'左右')+'滑动或轻触画面'
 return '连续点击亮起的画幅，或'+(y?'上下':'左右')+'拖动'
}
function progressLine(xs,y,r,accent){
 line([[xs[0],y],[xs[2],y]],'#d9be8666',1.6)
 line([[xs[0],y],[xs[step],y]],accent,2)
 xs.forEach((x,n)=>{
   circle(x,y,r*.57,'#2c180c');circle(x,y,r*.54,n<=step?accent:'#ac885d',1.6)
   if(n<step||progress===1&&n===step){
     circle(x,y,r*.58,accent);line([[x-r*.29,y],[x-r*.09,y+r*.24],[x+r*.31,y-r*.21]],'#462e18',2.2)
   }else if(n===step){
     circle(x,y,r*.27,accent)
     circle(x,y,r,accent+'53',2)
     c.beginPath();c.arc(x,y,r,-Math.PI/2,tau*progress-Math.PI/2);c.lineWidth=3.4;c.strokeStyle=accent;c.stroke()
   }
 })
}
function splitPhrase(str){
 let a=[]
 for(let j=5;j<str.length-4;j++)if('，。、'.includes(str[j]))a.push(j+1)
 const i=a.sort((x,y)=>Math.abs(x-str.length/2)-Math.abs(y-str.length/2))[0]||Math.floor(str.length*.5)
 return [str.slice(0,i),str.slice(i)]
}
function workshop(){
 night()
 if(group===1){c.fillStyle='#10332977';c.fillRect(0,0,W,H)}
 const accent=tones[group],i=idx(),complete=finish>=0
 const units=fact().units,detail=units&&progress<1?units[Math.floor(progress*units.length)]:fact().title
 const title=['壹　制坯','贰　饰胎','叁　烧成'][group]
 const tip=complete?fact().title+'完成':how(),pct=Math.floor(progress*100)+'%'
 if(mobile){
   
   font(title,X,H*.105,50,accent,'center',true)
   font('第 '+(step+1)+' 步　'+detail+'　'+pct,X,H*.169,29,'#fff1ce')
   const sc=Math.min(1.65,H*.405/298)
   local(X,H*.409,sc,0,()=>panel(step,true,progress,i))
   const xs=[134,360,586]
   progressLine(xs,H*.642,19,accent)
   xs.forEach((x,k)=>font(facts[3*group+k].title,x,H*.696,30,k===step?accent:k<step?'#dfc8a0':'#ba9a76'))
   const lines=splitPhrase(fact().note)
   lines.forEach((s,n)=>font(s,X,H*.755+n*39,28,'#ffedcd'))
   font(tip,X,H*.854,28,accent)
 }else{
   font(title,X,59,44,accent,'center',true)
   font('第 '+(step+1)+' 步　'+detail+'　'+pct,X,110,22,'#ffebc7')
   for(let k=0;k<3;k++){
     const p=k<step?1:k===step?progress:0
     local(centers[k],299,1,0,()=>panel(k,k===step,p,3*group+k))
     font(facts[3*group+k].title,centers[k],499,28,k===step?accent:'#ecd6b1')
   }
   progressLine(centers,534,16,accent)
   font(fact().note,640,599,23,'#ffefcf')
   font(tip,640,648,20,accent)
   line([[480,666],[800,666]],'#ecd39748',2.2)
   if(progress>0)line([[480,666],[480+320*progress,666]],accent,2.6)
   circle(480+320*progress,666,3.8,accent)
 }
}
;
// Coordinates of the source paintings are expressed on a 1280 x 720 stage.
const ramp=(x,b,e)=>ease((x-b)/(e-b))
function cameraAt(cx,cy,zoom,portraitZoom,draw){
 const z=mobile?portraitZoom*H/720:zoom
 const w=W/z,h=H/z
 cx=cl(cx,w/2,1280-w/2);cy=cl(cy,h/2,720-h/2)
 c.save();c.translate(X,Y);c.scale(z,z);c.translate(-cx,-cy);draw();c.restore()
}
function shadow(amount=.95){
 const grad=c.createLinearGradient(0,0,0,H)
 for(let [k,opacity] of [[0,.67],[.15,.29],[.34,0],[.55,0],[.74,.29],[.86,.81],[1,1]])
   grad.addColorStop(k,'rgba(22,11,5,'+opacity*amount+')')
 c.fillStyle=grad;c.fillRect(0,0,W,H)
}
function fadeShot(strength,fn){
 if(strength<=0)return
 if(strength>=1){fn();return}
 // Composite the shot as one exposure so the fire and painted layers fade together.
 const before=c.globalAlpha
 c.save();c.globalAlpha=before*strength;fn();c.restore()
}
function motes(x,y,travel,n,col){
 for(let j=0;j<n;j++){
   const a=t*.88+j*7.1,k=(j*.618+t*.53)%1
   c.save();c.globalAlpha*=sin(k*Math.PI)*.8
   circle(x+sin(a)*travel*k,y-(1-k)*travel*1.6,1+1.3*(j%3),col)
   c.restore()
 }
}
function waterShot(u,close){
 cameraAt(close?430+240*u:1010-300*u,close?492:278,close?1.48+.33*u:1.1+.18*u,1.03+.16*u,()=>{
   bg('bank');flow();plains();reeds()
   if(close){
    for(let j=0;j<3;j++){
     const q=(u+.28*j)%1
     c.save();c.globalAlpha*=1-q;c.beginPath();c.ellipse(506+102*u,491,38+126*q,7+31*q,-.18,0,tau)
     c.strokeStyle='#ffeba7';c.lineWidth=2;c.stroke();c.restore()
    }
   }else glow(246+99*u,84,348,'#ffe7b04f')
 })
}
// Hand-cut forearm layers travel about the painted elbow while clay spreads under the fingertips.
const pressing=[
 ['M339 193 Q354 158 384 192 L356 229 Q363 235 366 249 L375 264 Q373 271 362 264 L367 283 Q365 290 357 286 Q344 295 334 283 Q316 263 323 246 Z',360,192],
 ['M544 202 Q574 197 590 230 L507 266 Q476 282 451 286 Q436 288 436 278 L456 254 Q444 252 448 245 Q482 235 504 221Z',571,216]
]
function armLayer(pic,d,x,y,a,dx,dy){
 c.save();c.translate(x+dx,y+dy);c.rotate(a);c.translate(-x,-y);c.clip(new Path2D(d));c.drawImage(pic,0,0,730,411);c.restore()
}
function pressShot(u){
 const q=ease(u)
 cameraAt(787-q*91,272+q*160,1.02+q*.52,1+.24*q,()=>{
   bg('mould')
   c.save();c.scale(1280/730,720/411)
   for(let i=0;i<2;i++){
     const [d,x,y]=pressing[i],beat=(u*2.72+i*.47)%1,s=sin(beat*Math.PI)**2,dx=(i?-9:9)*s
     const mx=i?471:347
     const g=c.createRadialGradient(mx,262,6,mx,262,54)
     g.addColorStop(0,'#743519');g.addColorStop(.8,'#bf6635');g.addColorStop(1,'#ae592f00')
     c.save();c.clip(new Path2D(d));c.fillStyle=g;c.fillRect(mx-58,232,116,65);c.restore()
     oval(mx+dx,270+s*3,26+16*s,7+3*s,'#5d271672')
     armLayer(im.mould,d,x,y,(i?.048:-.068)*s,dx*.38,4.3*s)
     for(let j=0;j<12;j++){
      const e=cl((beat-.3-j*.004)/.55)
      if(e>0&&e<1)circle(mx+cos(23*j)*(18+32*e),279+7*e-30*e*(1-e)*(1+j%5),1.9*(1-e),'#f4b570')
     }
   }
   c.restore()
   motes(521,443,125,12,'#ffd98a')
 })
}
function carvingShot(u){
 const s=ease(u)
 cameraAt(816+110*s,279-41*s,1.02+.44*s,1+.12*s,()=>{
   bg('carve')
   // Keep the fingers and carving tool on a single layer hinged at the cuff.
   const p=u*2.12%1,q=sin(p*Math.PI)**2,theta=.069*q
   const grip=new Path2D('M36 47L99 66 Q92 55 114 51 L158 33 Q174 24 185 35 L217 60 Q243 67 240 84 L240 110 L307 135 L303 150 L237 128 L234 178 Q258 214 353 262 Q307 315 288 371 Q250 332 176 226 Q140 218 140 156 Q126 173 117 147 Q101 147 101 116 Q86 112 103 84 L94 81 L90 77 Q60 70 36 47Z')
   c.save();c.scale(1280/1672,720/941);c.translate(1031,196)
   c.save();c.clip(grip)
   c.drawImage(im.carve,1122,379,50,175,68,27,273,358)
   c.drawImage(im.carve,1060,210,50,85,29,26,50,85)
   c.restore()
   const ox=318,oy=309
   c.save();c.translate(ox,oy);c.rotate(theta);c.translate(-ox,-oy);c.clip(grip)
   c.drawImage(im.carve,-1031,-196);c.restore()
   const xx=ox-278*cos(theta)+259*sin(theta),yy=oy-278*sin(theta)-259*cos(theta)
   c.translate(xx,yy);c.scale(2.2,2.2)
   glow(0,0,24,'#ffda8b96')
   for(let n=0;n<10;n++){
     let k=(u*5+n*.154)%1
     oval(-k*(7+n),33*k*k,1.9*(1-k),.8,'#ffe1a7',u*13+n)
   }
   c.restore()
 })
}
function workshopBack(key,u){
 cameraAt(735+92*u,360,1.23+.12*u,1.06+.05*u,()=>bg(key))
 c.fillStyle='rgba(31,13,4,.78)';c.fillRect(0,0,W,H)
 glow(X,Y,Math.min(590,W*.65),'#d8803554')
}
function exhibit(scale,fn){
 const k=mobile?Math.min(.91,H/1350):1
 local(X,H*(mobile?.476:.457),k*scale,0,fn)
}
function assembleShot(u){
 workshopBack('mould',u)
 const a=materials
 exhibit(.843+.09*ease(u),()=>{
  const head=ramp(u,.08,.46),tail=ramp(u,.28,.68),foot=ramp(u,.53,.9)
  oval(0,256,243,24,'#180a0780')
  const w=680
  sheet(a.body,0,0,w)
  const segs=[[a.head,-1,head],[a.tail,1,tail],[a.foot,0,foot]]
  for(let [part,d,k] of segs){
    local((mobile?76:181)*d*(1-k),(d?-68:83)*(1-k),1,d*(1-k)*.16,()=>sheet(part,0,0,w))
    if(k>.15&&k<1){
      const x=d===0?-10:d>0?172:-143,y=d===0?167:d>0?-99:-48
      glow(x,y,112,'rgba(255,187,96,'+sin(k*3.14)*.65+')')
      motes(x,y+24,43,14,'#ffcf87')
    }
  }
  if(foot===1)sheet(a.blank,0,0,w)
 })
}
function patternShot(u,attach){
 workshopBack('carve',u)
 const a=materials
 exhibit(attach?.87+.095*u:.97+.17*u,()=>{
   const w=705
   oval(0,252,243,22,'#0d07058c')
   if(!attach){
    sheet(a.blank,0,0,w)
    const f=ease(u),x=-230+470*f
    c.save();c.beginPath();c.moveTo(-380,-300)
    for(let y=-305;y<=305;y+=5)c.lineTo(-360+720*f+10*sin(y*.085)+6*cos(y*.03),y)
    c.lineTo(-380,305);c.clip();sheet(a.finned,0,0,w);c.restore()
    if(f>.02&&f<.945){
     const y=37-76*f+68*sin(3.15*f)
     local(x,y-21*sin(Math.PI*((u*7)%1)),1.02,.32,()=>{
      oval(0,0,29,12,'#4c19093d')
      path('M-26 0L-26 -17 Q-22 -25 -8 -24L-8 -53 Q-17 -73 0 -71 Q18 -73 9 -53 L9 -24 Q27 -21 26 -16L26 0Q0 11 -26 0','#915329','#efb071')
      line([[-24,-15],[24,-15]],'#f2b17c',2)
     })
     glow(x,y,68,'#ffce7f8a')
    }
   }else{
    const f=ramp(u,.01,.6),z=ramp(u,.33,.84)
    sheet(a.scaled,0,0,w)
    local(54*(1-f),-148*(1-f),1,-.44*(1-f),()=>sheet(a.wing,0,0,w))
    const h=(1-z)*(mobile?67:187)
    sheet(a.pearl,-h,65*(1-z)-100*sin(z*Math.PI),w)
    if(z===1)sheet(a.raw,0,0,w)
    glow(-266,-57,70,'rgba(255,220,130,'+(.65*sin(z*3.14159))+')')
   }
 })
}
function fireBed(cx,base,radius,strength,height){
 if(strength<=.002)return
 c.save()
 c.globalCompositeOperation='lighter'
 const breath=.87+.068*sin(8*t)+.045*cos(14*t)
 glow(cx,base-height*.22,radius*1.08,'rgba(198,50,5,'+(.34*strength)+')')
 for(let n=0;n<40;n++){
  const f=(t*(.88+.12*sin(93*n))+n*.618)%1
  const x=(2*((n*.732)%1)-1),len=height*(.36+.64*(1-x*x))*strength
  const h=len*(.6+.52*cos(n*2.5))*(.99-.73*f)*breath+1
  const a=cx+x*radius,Y=base-11*sin(6*x)-len*.19*f
  const width=radius*(.045+.066*(1-f)),lean=13*sin(t*5+n)+9*sin(t*7+x*4)
  const g=c.createLinearGradient(a,Y+6,a,Y-h)
  g.addColorStop(0,'#f5971800');g.addColorStop(.16,'#ffb31b');g.addColorStop(.46,'#fc6e11');g.addColorStop(1,'#c0340600')
  c.globalAlpha=.57*strength*(1-f)
  c.beginPath();c.moveTo(a-width,Y+5)
  c.bezierCurveTo(a-width*1.18,Y-h*.46,a+lean*1.4-width*.48,Y-h*.48,a+lean,Y-h)
  c.bezierCurveTo(a+lean*1.9,Y-h*.53,a+width*.93,Y-h*.35,a+width,Y)
  c.closePath();c.fillStyle=g;c.fill()
 }
 c.restore()
}
function stokeShot(u){
 cameraAt(781+121*u,325+65*u,1+.22*u,1+.12*u,()=>{
   bg('scene2');figure(true);firelight(.47+.52*ease(u));motes(980,512,134,41,'#ffc771')
 })
}
function fireShot(u,second){
 cameraAt(997,418,1.56+.5*u,1.32,()=>bg('scene2'))
 c.fillStyle='#1d0d07a1';c.fillRect(0,0,W,H)
 exhibit(.94,()=>{
   const a=materials,fire=sin(Math.PI*u)*(second?.72:1),w=675-82*fire
   glow(0,120,490,'rgba(248,87,16,'+(.28+.5*fire)+')')
   tintMix(second?a.glazed:a.raw,second?layers[7]:a.bisque,ease(u),0,199-.33*w,w)
   fireBed(0,210,329,fire,second?166:224)
   motes(0,205,317,48,'#ffde94')
   if(second)glow(-220+440*u,95-207*u,106,'#ffedb695')
 })
}
function glazeShot(u){
 workshopBack('scene2',u)
 exhibit(.91+.08*u,()=>{
  const color=['#f8ddac','#f8ac39','#9cba6d','#fff9df']
  const n=cl(u*4,0,3.99),j=Math.floor(n),q=n-j
  local(0,0,2.02,0,()=>coated(u))
  const x=-235+456*q,y=47+69*sin(q*6.28)-70*q
  local(x,y,1.87,-.93,()=>brush(0,0,0,color[j]))
  glow(x,y,68,color[j]+'7c')
  for(let i=0;i<12;i++){
    const v=(t*2+i*.159)%1
    oval(x-v*(32+2*i),y+92*v*v,2.7*(1-v),8*(1-v),color[j],-.24)
  }
 })
}
const reels=[
 [[0,waterShot],[2.05,pressShot],[4.81,assembleShot]],
 [[0,u=>waterShot(u,true)],[1.74,u=>patternShot(u,false)],[3.83,carvingShot],[6.18,u=>patternShot(u,true)]],
 [[0,stokeShot],[2.28,u=>fireShot(u,false)],[4.45,glazeShot],[6.98,u=>fireShot(u,true)]]
]
function storyFilm(){
 const seq=reels[group]
 let i=0
 while(i<seq.length-1&&age>=seq[i+1][0])i++
 const begin=seq[i][0],end=seq[i+1]?.[0]??durations[group],u=cl((age-begin)/(end-begin))
 const blend=ramp(age,begin,begin+.32)
 if(i&&blend<1)seq[i-1][1](1)
 fadeShot(i?blend:1,()=>seq[i][1](u))
 shadow()
 const lineIndex=group===1?[0,1,1,2][i]:i
 const start=(group===1&&i===2)?seq[1][0]:begin
 const s=story[group].lines[lineIndex],v=ramp(age,start,start+.27)
 c.save();c.globalAlpha*=v
 const baseline=H*(mobile?.824:.895)+8*(1-v)
 const words=mobile&&s.length>16?splitPhrase(s):[s]
 const r=mobile?34:27
 c.shadowColor='#211005';c.shadowBlur=7
 words.forEach((str,n)=>font(str,X,baseline+(n-(words.length-1)/2)*48,r,'#fff0cd'))
 c.restore()
 const title='第'+['一','二','三'][group]+'卷　'+story[group].name
 const yy=mobile?H*.154:69
 c.save();c.globalAlpha=1-ramp(age,1.42,1.95);c.shadowColor='#140a05';c.shadowBlur=8
 font(title,X,yy,mobile?34:28,'#ffe0ac','center',true)
 c.restore()
}
function homecoming(){
 const u=cl(age/3.25)
 gain=.31+.685*ease(u)
 const [x,y]=passage(gain)
 cameraAt(x,y-81,1.14-.14*u,1,()=>{
   bg('bank');flow();plains();reeds();boatJourney(0)
 })
 shadow()
 font('一壶盛山河，一器藏千年',X,H*.88,mobile?38:34,'#fff0cd','center',true)
}
;
'use strict'
const $=id=>document.getElementById(id),frame=$('frame'),stage=$('stage'),c=stage.getContext('2d',{alpha:false})
const mobile=document.documentElement.className==='phone',W=mobile?720:1280
const sin=Math.sin,cos=Math.cos,cl=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),im={}
const site=new URL('../',location.href)
const embedded=typeof PACKED!=='undefined',files=new Map()
function unpack(data){
 const s=atob(data),a=new Uint8Array(s.length)
 for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)
 return a
}
function asset(path){
 if(!embedded)return new URL(path,site).href
 if(!files.has(path)){
  const type={webp:'image/webp',mp3:'audio/mpeg',js:'text/javascript',task:'application/octet-stream',gz:'application/gzip'}[path.split('.').pop()]
  files.set(path,URL.createObjectURL(new Blob([unpack(PACKED[path])],{type})))
 }
 return files.get(path)
}
async function wasmFile(url){
 if(!window.DecompressionStream&&!embedded)return url
 const path='hands/'+url.split('/').pop()+'.gz'
 let b=embedded?unpack(PACKED[path]):new Uint8Array(await (await fetch(asset(path))).arrayBuffer())
 if(b[0]===31&&b[1]===139)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 return URL.createObjectURL(new Blob([b],{type:'application/wasm'}))
}
let H=720,X=W/2,Y=360,ratio=1,last=0,t=0,age=0,mode='intro',group=0,step=0,progress=0,target=0,hitAt=-3,finish=-1,epoch=0
let gain=0,changed=-10,loaded=false,input=mobile?'touch':'click',sample=null,drag=null,ready=false,hold=0,lockUntil=0
let noticeTimer=0,hiddenMusic=false
const manual=mobile?'touch':'click',prev=document.createElement('canvas'),centers=[236,640,1044]
const durations=[8.15,8.4,9.15]
const idx=()=>3*group+step, fact=()=>facts[idx()]
const busy=()=>!loaded||finish>=0||age<.28||mode==='story'||mode==='return'||t<lockUntil
function resize(){
 const r=frame.getBoundingClientRect()
 H=mobile?Math.round(720*r.height/r.width):720
 Y=H/2;ratio=cl(window.devicePixelRatio*r.width/W,mobile?1:1.1,mobile?1.32:1.65)
 const w=Math.round(W*ratio),h=Math.round(H*ratio)
 if(stage.width!==w||stage.height!==h){
  stage.width=w;stage.height=h;prev.width=w;prev.height=h;changed=-5;drag=sample=null
  if(loaded)draw()
 }
}
const music=new Audio()
music.preload='none';music.loop=true;music.volume=.56
function musicUI(){
 const label=music.paused?'开启配乐':'关闭配乐'
 $('sound').title=label;$('sound').setAttribute('aria-label',label);$('sound').setAttribute('aria-pressed',String(!music.paused))
}
async function sound(){
 if(!music.src)music.src=asset('assets/score.mp3')
 if(!music.paused)music.pause()
 else try{await music.play()}catch{notify('请再次点按配乐')}
 musicUI()
}
function notify(msg,seconds=2.1){
 clearTimeout(noticeTimer)
 $('statusNote').hidden=!msg;$('statusNote').textContent=msg
 if(seconds)noticeTimer=setTimeout(()=>$('statusNote').hidden=true,1000*seconds)
}
function resetInput(){drag=sample=null;hold=0}
function enter(m,g=group,k=0){
 prev.getContext('2d').drawImage(stage,0,0)
 changed=t;age=0;mode=m;group=g;step=k;epoch++
 target=progress=0;finish=-1;hitAt=-5;resetInput()
 frame.dataset.scene=m
 if(m==='intro'){gain=0;lockUntil=t+.52}
 if(m==='return'){choose(manual);gain=0}
 const label=m==='intro'?'点按开卷':m==='story'?story[g].name:m==='work'?fact().title+'。'+fact().note:'一壶盛山河，一器藏千年'
 $('announce').textContent=label;stage.setAttribute('aria-label',label)
}
function restart(){
 choose(manual);enter('intro',0)
}
function press(){
 if(busy())return
 if(mode==='intro')enter('story',0)
 else if(mode==='work')advance(1/fact().taps)
}
function advance(delta){
 if(mode!=='work'||finish>=0||target===1||delta<=0)return
 target=cl(target+delta)
 if(target>.99999)target=1
 hitAt=t
}
function motion(kind,x,y){
 if(document.hidden||busy()||mode!=='work')return
 const now=performance.now()
 if(!sample||sample.kind!==kind||now-sample.time>480){
    sample={kind,x,y,time:now};return
 }
 sample.time=now
 const a=x-sample.x,b=y-sample.y,dead=kind==='hand'?.14:kind==='tilt'?.105:.039,dist=Math.hypot(a,b)
 if(dist<=dead)return
 const ratio=(dist-dead)/dist
 sample.x+=a*ratio;sample.y+=b*ratio
 const along=fact().axis==='x'?Math.hypot(a,.68*b):Math.hypot(.68*a,b)
 if(dist-dead>.007)advance(Math.min(1.62,along*ratio)/(1.03*fact().taps))
}
function inputUI(){
 for(const [id,key] of [['cam','hand'],['sense','tilt'],['finger',manual]])$(id).setAttribute('aria-pressed',String(key===input))
 $('calibrate').hidden=input!=='tilt'
}
const desk=makeHands($('preview'),(u,v,tracked,linger)=>{
 if(!tracked){if(sample?.kind==='hand')sample=null;return}
 if(document.hidden||drag||input!=='hand')return
 if(mode==='intro'&&linger&&!busy())press()
 else if(mode==='work')motion('hand',u,v)
},(state,message)=>{
 if(input!=='hand')return
 if(state==='error'){choose(manual);notify(message,4)}
 else if(state==='track')notify('手掌已识别',1.2)
 else if(state==='search')notify(message,2.7)
 else notify(message,9)
})
const tilt=mobile?makeTilt((x,y)=>{
 if(input!=='tilt'||drag||!ready||document.hidden)return
 if(mode==='intro'&&!busy()){
   if(Math.hypot(x,y)>.48){if(!hold)hold=t;else if(t-hold>.09)press()}else hold=0
 }else if(mode==='work')motion('tilt',x,y)
},(state,msg)=>{
 if(input!=='tilt')return
 ready=state==='ready'
 if(!ready)resetInput()
 if(state==='error'){choose(manual);notify(msg+'，可继续触控',4)}
 else if(state==='lost'){choose(manual);notify('未收到感应数据，已切回触控。请检查浏览器运动权限。',4)}
 else notify(ready?'校准完成，轻摆手机':msg,ready?1.25:4)
}):null
function choose(key){
 if(key==='tilt'&&!mobile)return
 input=key;ready=false;desk.stop();tilt?.stop()
 resetInput();inputUI();notify('')
 if(key==='hand')desk.start()
 else if(key==='tilt')tilt.start()
}
$('sense').onclick=()=>choose('tilt')
$('calibrate').onclick=()=>choose('tilt')
$('cam').onclick=()=>choose(input==='hand'?manual:'hand')
$('finger').onclick=()=>choose(manual)
$('home').onclick=restart
$('sound').onclick=sound
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('请从浏览器菜单进入全屏')}
}
document.onfullscreenchange=()=>{$('full').lastElementChild.textContent=document.fullscreenElement?'退出全屏':'全屏';resize()}
function position(e){
 const r=stage.getBoundingClientRect()
 return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]
}
stage.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||busy()||drag)return
 const [x,y]=position(e)
 if(!mobile&&mode==='work'&&y>145&&y<508){
   const k=centers.findIndex(a=>Math.abs(x-a)<191)
   if(k>=0&&k!==step){notify(k<step?'这一项已完成':'请先完成「'+fact().title+'」',1.3);return}
 }
 stage.setPointerCapture(e.pointerId)
 drag={x,y,id:e.pointerId,epoch,moved:false};sample=null;motion(manual,0,0)
}
function pointerMove(e){
 if(!drag||e.pointerId!==drag.id)return
 const [x,y]=position(e),a=x-drag.x,b=y-drag.y
 if(Math.hypot(a,b)>(mobile?16:8))drag.moved=true
 const length=mobile?148:130
 if(drag.moved)motion(manual,a/length,b/length)
}
stage.onpointermove=pointerMove
stage.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 pointerMove(e)
 const click=!drag.moved&&drag.epoch===epoch
 resetInput();if(click)press()
}
stage.onlostpointercapture=stage.onpointercancel=e=>{if(drag?.id===e.pointerId)resetInput()}
window.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.code==='Space'||e.key==='Enter'){
   if(e.target.tagName==='BUTTON'&&e.key==='Enter')return
   e.preventDefault();press()
 }
 if(e.code==='KeyF'&&!mobile)$('full').click()
 if(e.code==='KeyM')sound()
 if(e.code==='KeyR')restart()
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
   if(input==='hand')choose(manual)
   hiddenMusic=!music.paused;music.pause();resetInput()
 }else{
   if(input==='tilt')tilt.reset()
   if(hiddenMusic)music.play().catch(()=>{}).finally(musicUI)
 }
 last=performance.now()
})
window.addEventListener('pagehide',()=>{choose(manual);music.pause()})
window.addEventListener('blur',resetInput)
function tick(dt){
 t+=dt;age+=dt;kilnClock+=dt*.63
 if(mode==='story'){
   if(age>=durations[group])enter('work')
 }else if(mode==='work'){
   progress=mix(progress,target,1-Math.exp(-dt*17))
   if(target-progress<.001)progress=target
   if(progress===1&&finish<0)finish=t
   if(finish>=0&&t-finish>.76){
     if(step<2){
       step++;age=progress=target=0;finish=-1;epoch++;resetInput();hitAt=-10
       $('announce').textContent=fact().title+'。'+fact().note;stage.setAttribute('aria-label',$('announce').textContent)
     }else if(group<2)enter('story',group+1)
     else enter('return')
   }
 }else if(mode==='return'&&age>=3.25)enter('intro',0)
}
function draw(){
 c.setTransform(stage.width/W,0,0,stage.height/H,0,0);c.save()
 if(mode==='intro')intro()
 else if(mode==='story')storyFilm()
 else if(mode==='work')workshop()
 else if(mode==='return')homecoming()
 if(t-changed<.55){
   c.globalAlpha=1-ease((t-changed)/.55);c.drawImage(prev,0,0,W,H);c.globalAlpha=1
 }
 c.restore()
}
function loop(now){
 const dt=cl((now-last)/1000,0,.13);last=now
 if(!document.hidden){tick(dt);draw()}
 requestAnimationFrame(loop)
}
async function setup(){
 resize()
 const sources=['title','night','bank','model','scene2','mould','carve']
 await Promise.all([...sources.map(key=>{const f=im[key]=new Image;f.src=asset('assets/'+key+'.webp');return f.decode()}),...frames.map(f=>f.decode())])
 prepare();loaded=true
 $('load').hidden=true;$('utilities').hidden=false;$('inputBar').hidden=false
 last=performance.now();age=.6;resize();draw()
 new ResizeObserver(resize).observe(frame);requestAnimationFrame(loop)
}
setup().catch(e=>{console.error(e);$("loadNote").textContent="载入中断，轻点重试";$("load").onclick=()=>location.reload()})