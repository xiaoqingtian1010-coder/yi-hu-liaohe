// The three glaze passes, the guiding light and the vessel all use deliberate strokes.
// The input anchor follows only the part outside a small dead zone, so a stationary
// hand, camera loss and a held phone cannot continue the journey.
const interactive=m=>m==='glaze'||m==='river'||m==='final'
let strokeSource='',anchorX=0,anchorY=0,progressTarget=0,finishedAt=-1,phoneActive=false
let lastStroke=-10,strokeSide=0
const handMode=()=>desk.active||(live&&phoneKind==='hand')
function strokeInput(){
 if(desk.active)return desk.tracked?'desk':''
 if(live)return phoneActive&&performance.now()-stamp<420&&(phoneKind!=='hand'||phoneTracking)?phoneKind:''
 if(down)return 'pointer'
 return ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].some(k=>keys.has(k))?'keys':''
}
function resetStroke(){
 strokeSource='';anchorX=anchorY=progressTarget=gain=0
 finishedAt=-1;lastStroke=-10;strokeSide=0
}
function strokeDistance(){
 const src=strokeInput()
 if(!src||src!==strokeSource){
   strokeSource=src
   anchorX=src==='keys'||src==='touch'?0:x
   anchorY=src==='keys'||src==='touch'?0:y
   if(src!=='keys'&&src!=='touch')return 0
 }
 const a=x-anchorX,b=y-anchorY
 const r=Math.hypot(a,b),dead=src==='desk'||src==='hand'?.135:src==='tilt'?.105:.035
 if(r<=dead)return 0
 const step=(r-dead)/r
 anchorX+=a*step;anchorY+=b*step
 if(r-dead>.006){lastStroke=t;strokeSide=cl(a*3,-1,1)}
 return Math.min(1.85,(r-dead)*.98)
}
function advanceJourney(dt){
 if(finishedAt>=0){
   if(t-finishedAt>(mode==='glaze'?1.45:.78)){
     if(mode==='glaze')go(['river','fire','flat'][selected])
     else if(mode==='river')win(1)
     else go('returning')
   }
   return
 }
 // Do not capture an old gesture during transitions.
 if(age<(mode==='glaze'?.82:1.15)){strokeSource='';return}
 const isGlaze=mode==='glaze',isBoat=mode==='final'
 const before=progressTarget
 const amount=auto?dt/(isGlaze?4.2:isBoat?10:8):strokeDistance()/(isGlaze?5.4:isBoat?13:10)
 progressTarget=cl(progressTarget+amount)
 if(Math.floor(progressTarget*3)>Math.floor(before*3)&&progressTarget<1)tone(isGlaze?526+selected*60:476)
 // Smooth the visible position briefly after each sensor packet, never add distance on a timer.
 gain+=(progressTarget-gain)*(1-Math.exp(-dt*20))
 if(progressTarget-gain<.0015)gain=progressTarget
 if(gain===1){
   finishedAt=t
   if(isGlaze)mask|=1<<selected
   tone(isGlaze?750:620)
 }
}
function instruction(m){
 const verb=handMode()?'左右挥手':live&&phoneKind==='tilt'?'左右轻摆手机':'按住画面来回滑动'
 if(finishedAt>=0)return m==='glaze'?['琥珀黄已入釉','铜釉绿已入釉','月白釉已入釉'][selected]:m==='river'?'河光入湾':'三彩归航'
 return verb+'，'+(m==='glaze'?'为摩羯壶上釉':m==='river'?'引一线河光向下游':'划动壶舟，顺流而下')
}
const brushCanvas=document.createElement('canvas')
brushCanvas.width=960;brushCanvas.height=800
const brushCtx=brushCanvas.getContext('2d')
let brushKey=''
function glazeScene(i,p,complete=false){
 const dye=colors[i],key=i+'/'+p
 if(key!==brushKey){paintVessel(brushCtx,layers,i,p);brushKey=key}
 bg('night')
 const X=790,Y=337,W=780
 glow(X,Y,395,dye+'1d')
 c.drawImage(brushCanvas,X-W*.52,Y-W*.415,W,W*.83333)
 const mx=221,my=259
 text(['壹  ·  琥珀黄','贰  ·  铜釉绿','叁  ·  月白釉'][i],mx,my-35,20,dye)
 text(['土生黄','水染绿','月凝白'][i],mx,my+34,48,dye)
 text(['河岸的土，留在了尾尖。','流水一转，便是一片鳞。','最后一捧月光，落在翼上。'][i],mx,my+88,21,'#ffefd3')
 for(let j=0;j<3;j++){
   const a=mx+68*(j-1),y=my+151
   if(j<2)line([[a+12,y],[a+56,y]],'#e9c47a59',1)
   circle(a,y,10,colors[j]+'aa',1.1)
   if(j<i||j===i&&p===1)circle(a,y,6.7,colors[j])
   else if(j===i){glow(a,y,20,colors[j]+'55');circle(a,y,4,colors[j])}
 }
 if(!complete){
   text(Math.floor(p*100)+'%',mx,my+207,25,dye)
   if(p>0&&p<1){
     const edge=X-W*.52+W*(i===1?82+840*p:922-840*p)/960
     for(let n=0;n<30;n++){
       const s=(n*.618+t*.24)%1,ey=160+364*s
       circle(edge+16*sin(ey*.035+n)+32*sin(n*19+2*t),ey,1.1+n%3*.54,dye+'99')
     }
   }
 }
}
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
function lightJourney(){
 const [a,b]=passage(gain)
 wake(gain,false)
 for(let j=0;j<4;j++){
   const s=(t*.42+j/4)%1,r=10+s*(28+40*gain)
   c.beginPath();c.ellipse(a,b,r,r*.27,0,0,tau)
   c.strokeStyle='rgba(255,249,205,'+(.94*(1-s))+')';c.lineWidth=2.1;c.stroke()
 }
 glow(a,b,65+6*sin(3*t),'#ffbd48bb');glow(a,b,30,'#fff6b9')
 circle(a,b,6,'#fffef0')
 for(let j=0;j<12;j++){
   const f=(j*.71+t*.48)%1
   circle(a+14*sin(j*23+t)*f,b-28*f,2.3*(1-f),'#fff7ce')
 }
}
function boatJourney(v){
 const u=gain,[a,b]=passage(u),[a0,b0]=passage(u-.022),[a1,b1]=passage(u+.022)
 const depth=cl((b-142)/392),w=85+279*Math.pow(depth,1.44)
 const k=1-v,drift=auto?1:ease(1-(t-lastStroke)/.48)
 const ax=mix(a,640,v),ay=mix(b-w*.205,304,v)+(1.4+depth*2.1)*sin(2.4*t)
 const angle=k*(.017*sin(t*2.3)+drift*(.025*strokeSide+.045*(a1-a0)/Math.max(2,Math.hypot(a1-a0,b1-b0))))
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
 local(ax,ay,1,angle,()=>pot(7,0,0,mix(w,710,v)))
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
function journeyGuide(m){
 if(auto||age<.55)return
 const color=m==='glaze'?colors[selected]:'#ffe7ae'
 c.save();c.globalAlpha=ease((age-.55)/.55)
 const y=646
 c.shadowColor='#160d08';c.shadowBlur=7;c.shadowOffsetY=1
 text(instruction(m),640,y,23,'#fff2d1')
 c.shadowBlur=0;c.shadowOffsetY=0
 line([[478,666],[802,666]],'#ffedc847',2.6)
 const marker=478+324*gain
 if(gain>0)line([[478,666],[marker,666]],color,2.6)
 glow(marker,666,14,color+'88');circle(marker,666,4,color)
 if(m!=='glaze')text(Math.floor(gain*100)+'%',841,671,17,color)
 c.restore()
}
