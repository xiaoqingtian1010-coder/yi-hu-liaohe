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
    const map=v=>limit(Math.sign(v)*Math.max(0,Math.abs(v)-1.25)*1/13)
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
    if(gap>850&&ready)onMove(0,0,false)
    if(gap>1300)tryNative()
    if(gap>2600){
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
    if(!window.isSecureContext)return state('error','请在浏览器中用 HTTPS 打开本页')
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

