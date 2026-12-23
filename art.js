const c=stage.getContext('2d'),sin=Math.sin,cos=Math.cos,cl=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),im={},layers=[],colors=['#ffc266','#91e7b4','#fff1ce'],names=['琥珀黄','铜釉绿','月白釉'],keys=new Set()
let mode='intro',mask=0,age=0,t=0,x=0,y=0,down=false,pressed=false,flat=false,touch=false,live=false,stamp=0,auto=false,info='',gain=0,charge=0,selected=0,heat=.2,steady=0,found=0,sand=[],last=0,seen=0

function text(s,a,b,n=22,col='#ffecc9',align='center'){c.font=n+'px STKaiti,KaiTi,"Noto Serif CJK SC",serif';c.fillStyle=col;c.textAlign=align;c.fillText(s,a,b)}
function circle(x,y,r,col,w=0){c.beginPath();c.arc(x,y,r,0,7);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');circle(x,y,r,g)}
function line(points,col,w){c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.lineJoin=c.lineCap='round';c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function tone(f=520){if(!audio.started||audio.muted)return;let a=audio.ctx,o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.23;g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.9);o.connect(g).connect(audio.master);o.start();o.stop(a.currentTime+1)}
const vesselSizes=[]
function prepare(){
 for(let m=0;m<8;m++){let l=document.createElement('canvas');l.width=960;l.height=800;let ctx=l.getContext('2d');ctx.drawImage(im.model,0,0,960,800)
 if(m!==7){let a=ctx.getImageData(0,0,960,800),d=a.data
 developColor(d,m)
 ctx.putImageData(a,0,0)}layers.push(l)}
 let src=layers[7]
 for(let i=0;i<3;i++){
  const level=document.createElement('canvas')
  level.width=src.width/2;level.height=src.height/2
  level.getContext('2d').drawImage(src,0,0,level.width,level.height)
  vesselSizes.push(level);src=level
 }
}
let handX=0,handY=0,phoneKind='',phoneTracking=false
const nav=document.querySelector('nav')
function reflectMode(){
 manual.setAttribute('aria-pressed',String(!live&&!desk.active&&!auto))
 cam.setAttribute('aria-pressed',String(desk.active))
 cam.textContent=desk.active?'关闭摄像头':'摄像头手势'
 tiltBtn.setAttribute('aria-pressed',String(live))
 tiltBtn.textContent=live?'重新校准':'陀螺仪'
}
const desk=makeHands(deskPreview,(u,v,found,held)=>{
 handX=u;handY=v
 if(held&&mode==='intro'&&last&&!auto)cmd('start')
},(state,message)=>{
 camStatus.textContent=state==='track'?'手掌已识别 · 镜像跟随':message
 if(state==='error')x=y=0
 reflectMode()
})
const motionInput=makeTilt((u,v,level)=>{
 if(!live)return
 x=u;y=v;flat=level;stamp=performance.now();phoneActive=motionInput.fresh
},(state,msg)=>{
 if(state==='error'){clearInputs();camStatus.textContent=msg;return}
 if(state==='ready'){
   camStatus.textContent='已校准 · 轻摆手机'
   if(mode==='intro')cmd('start')
 }else camStatus.textContent=msg
})
function clearInputs(){
 live=phoneActive=false;phoneKind=''
 motionInput.stop()
 if(desk.active)desk.stop()
 down=touch=flat=false;handX=handY=x=y=0;keys.clear();strokeSource=''
 camStatus.textContent=''
 reflectMode()
}
function selectInput(){
 if(!last)return false
 if(auto||mode==='end')restart()
 clearInputs()
 return true
}
manual.onclick=()=>{if(selectInput())cmd('start')}
cam.onclick=()=>{
 if(desk.active)return clearInputs()
 if(selectInput())desk.start()
}
tiltBtn.onclick=()=>{
 if(live&&motionInput.fresh){motionInput.reset();return}
 if(!selectInput())return
 live=true;phoneKind='tilt';reflectMode()
 motionInput.start()
}
again.onclick=restart
demo.onclick=()=>{if(!last)return;let play=!auto;restart();auto=play;reflectMode()}
full.hidden=!document.fullscreenEnabled
full.onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{camStatus.textContent='此浏览器不支持全屏，可横屏观看'}
}
document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'退出全屏':'全屏'})
function updateHint(txt){
 if(auto)txt='正在演示 · 点击画面可重新开始'
 else if(mode==='memory')txt=['他把拇指轻轻一按，我便有了盛水的地方。','一行白鹤，把河带到了天上。','那一夜，他守着我，等火慢慢睡去。'][selected]
 if(hint.textContent!==txt)hint.textContent=txt
}
let memoryAt=0,remember=-1
function go(m){
 if(m==="memory"){memoryAt=t;remember=selected}
 capture(m)
 if(m==='end'||(m==='intro'&&last))clearInputs()
 mode=m;age=0;down=pressed=false;keys.clear();x=y=0;flat=false
 if(m==='intro'){mask=charge=0;seen=0;phoneTracking=false}
 if(m==='sand'){sand=[0,0,0];gain=0;oldX=0}
 if(interactive(m))resetStroke()
 if(m==='intro'){finishedAt=-1;gain=progressTarget=kilnClock=0;strokeSource=''}
 if(m==='fire'){heat=.18;steady=0}
 if(m==='seal')charge=0
 tone(322+mask*38)
}
function win(n){selected=n;go('memory');tone(780)}
function choose(n){if(mode!=='hub')return;selected=n;go((mask&(1<<n))?'memory':['sand','river','fire'][n])}
function cmd(s){if(mode==='pick'&&s==='pick1'){win(0);return}else if(mode==='pick'&&s.startsWith('pick')){seen=t;tone(155)};if(s==='start'&&mode==='intro')go('loss')
 if(s==='new'&&mode==='end')restart()}
function restart(){auto=false;go('intro')}
const music=new Audio();music.preload='none';music.src='assets/score.mp3';music.loop=true;music.volume=.58;muteBtn.onclick=()=>{audio.toggleMute();if(audio.muted)music.pause();else music.play().catch(()=>{})}
function point(e){let r=stage.getBoundingClientRect();return [(e.clientX-r.left)*1280/r.width,(e.clientY-r.top)*720/r.height]}
stage.onpointerdown=e=>{
 if(!last||!e.isPrimary)return
 if(auto)restart()
 if(live||desk.active)clearInputs()
 stage.setPointerCapture(e.pointerId);let [a,b]=point(e)
 if(mode==='intro')cmd('start')
 else if(mode==='hub'){if(mask===7&&b<460)cmd('seal');else choose(cl(Math.round((a-300)/340),0,2))}
 else if(mode==='pick')cmd('pick'+cl(Math.round((a-225)/415),0,2));else if(mode==='end')restart()
 else if(mode==='memory')return
 else if(mode==='seal'){if(Math.hypot(a-640,b-346)<118)down=true}
 else{down=true;move(e)}
}
function move(e){if(!e.isPrimary||!down||live)return;let [a,b]=point(e)
 if(mode==='sand'){x=cl((a-640)/550,-1,1);gain+=Math.min(.14,Math.abs(e.movementX||0)/180)}
 if(interactive(mode)){x=cl((a-640)/520,-1,1);y=cl((b-350)/280,-1,1)}
 if(mode==='fire')y=cl((b-350)/210,-1,1)}
stage.onpointermove=move;stage.onpointerup=stage.onpointercancel=e=>{if(e.isPrimary){down=false;if(!live&&!desk.active)x=y=0}}
onkeydown=e=>{if(e.repeat)return;keys.add(e.key);if(e.key==='a')demo.click();if(e.key==='f')full.click();if(e.key==='m')muteBtn.click();if(!live&&mode==='hub'&&+e.key>=1&&+e.key<=3)choose(+e.key-1)}
onkeyup=e=>{keys.delete(e.key);if(!live)x=y=0};onblur=()=>{keys.clear();down=false;if(!live&&!desk.active)x=y=0}
let oldX=0
function update(dt){
 age+=dt;t+=dt
 if(mode==='fire'||(mode==='memory'&&selected===2))kilnClock+=dt*(.45+.23*(mode==='fire'?heat:.58))
 if(live&&performance.now()-stamp>650){x=y=0;pressed=flat=phoneTracking=false}
 if(desk.active){x=handX;y=handY;flat=false;touch=true}
 if(!live&&!desk.active&&keys.size){x=+keys.has('ArrowRight')-keys.has('ArrowLeft');y=+keys.has('ArrowDown')-keys.has('ArrowUp')}
 if(auto&&t-changed>1.55){
 if(mode==='intro'&&age>3)go('loss')
 if(mode==='hub'&&age>2.6){if(mask===7)go('seal');else choose([0,1,2].find(n=>!(mask&(1<<n))))}
 if(mode==='sand'){x=sin(age*5);gain+=dt*.5}
 
 if(mode==='fire')y=cl((.57-heat)*-5,-1,1)
 }
 switch(mode){
 case 'loss':if(age>4)go('sand');break
 case 'sand':
 gain+=dt*.065+Math.abs(x-oldX)*.15;oldX=x
 let ix=sand.findIndex(n=>n<1)
 if(ix>=0){sand[ix]=cl(gain);if(gain>=1){tone(430+ix*120);gain=0;if(ix===2)win(0)}}
 break
 case 'pick':if(auto&&age>2.4)win(0);break
 case 'river':
 case 'glaze':
 case 'final':
   advanceJourney(dt)
   break
  case 'fire':
 heat=cl(heat-dt*y*.44+dt*.025*sin(t*2))
 if(age>1.5)steady+=dt*(heat>.4&&heat<.76?1:.12)
 if(steady>=4.1)win(2)
 break
 case 'memory':
 if(age>6.35)go('glaze')
 break
 case 'flat':if(age>2.8&&(flat||!live||touch||auto)||age>9)go('final');break
 case 'returning':if(age>4.6)go('end');break
 case 'end':if(age>18){restart()}break
 }
 audio.update((mode==='river'||mode==='final')?.18+.65*ease(1-(t-lastStroke)/.85):(mode==='memory'&&selected===1)?.8:.06,mode==='fire'||(mode==='memory'&&selected===2))
}
function bg(name){c.drawImage(im[name],0,0,1280,720)}
function shade(){let g=c.createLinearGradient(0,0,0,720);for(let [i,v] of [[0,.91],[.26,0],[.69,0],[.94,.88],[1,.95]])g.addColorStop(i,'rgba(23,13,7,'+v+')');c.fillStyle=g;c.fillRect(0,0,1280,720)}
function pot(m,x,y,w){
 const src=m!==7||w>480?layers[m]:vesselSizes[w<=120?2:w<=240?1:0]
 c.drawImage(src,x-w*.52,y-w*.415,w,w*.83333)}
function title(a,b){text(a,55,62,34,'#ffe5a8','left');text(b,56,103,21,'#fff8df','left')}
function panel(a,b,s,active=false,col='#ffdf99'){c.beginPath();c.roundRect(a-137,b-35,274,70,35);c.fillStyle=active?'#6a4c25c9':'#251c13e6';c.fill();c.strokeStyle=col;c.lineWidth=1;c.stroke();text(s,a,b+9,24,col)}
function render(){
 let m=mode,z=age,txt='',w=sin(t*2)
 demo.textContent=auto?'停止':'演示'
 c.save();bg('night')
 if(m==='intro'){
 c.drawImage(im.title,258,81,153,471)
 text('寻 找 遗 失 的 三 彩',339,602,24);glow(837,320,400,'#df963837')
 pot(7,856,330,785);glow(557,268,40+w*10,'#fffabeae')
 txt=desk.active?'手掌入镜，停留一瞬即可入境':live?'握稳手机，校准后入境':'轻点画面入境，或选择下方交互方式'
 }else if(m==='loss'||m==='hub'){
 if(m==='hub'&&mask&&remember>=0){livePlate(remember,t-memoryAt);c.fillStyle='#160e09bf';c.fillRect(0,0,1280,720)}
 const a=m==='loss'?cl(z/3):1
 pot(mask,640,282,595)
 if(m==='loss'){
 c.globalAlpha=1-a;pot(7,640,282,595);c.globalAlpha=1
 for(let n=0;n<360;n++){let i=n%3;circle(640+180*sin(n*74)+(i-1)*a*365,274+sin(n*13)*125+284*a,1+n%4,colors[i])}
 txt='风把我的三种颜色，吹散在辽河两岸。'
 }else{
 text('一 壶 辽 河     /     拾 彩',640,52,19)
 for(let i=0;i<3;i++){let has=mask&1<<i;panel(300+i*340,553,(has?'忆 · ':'寻 · ')+names[i],has,colors[i])}
 if(mask===7){glow(412,232,55+w*13,'#ffeeaeaa');txt=live?'三彩已齐 · 请在手机上合珠':'三彩已齐 · 点击器物合珠'}
 else txt='选择一色，替我找回它的记忆'
 }
 }else if(m==='sand'||m==='pick'){
 bg('sand');flock(44)
 if(m==='sand'){
 for(let i=0;i<3;i++){
 let a=cl(1-sand[i]),cx=225+405*i
 c.save();c.globalAlpha=Math.sqrt(a);c.translate(cx+65*(1-a),357)
 let g=c.createRadialGradient(0,0,135,0,0,264);g.addColorStop(0,'#cf944d');g.addColorStop(.48,'#daab64');g.addColorStop(1,'#daa45300');c.fillStyle=g;c.fillRect(-270,-270,540,540)
 for(let n=0;n<850;n++){let b=n*2.399,r=Math.sqrt(n)*7;c.fillStyle=n%2?'#ffda9166':'#9c5e2533';c.fillRect(r*cos(b)+sin(t+n)*6,r*sin(b),3+n%6,1.5)}
 c.restore()}
 for(let n=0;n<260;n++)circle(((n*127+t*80+x*215)%1400+1400)%1400,185+n%32*12+24*sin(n+t),1+n%3,'#fff1b1a6')
 }
 shade();text('风一吹，我看见了他掌心的泥。',640,87,28)
 txt=live?'左右轻摆手机，拂去浮沙':'左右滑动画面，拂去浮沙'
 }else if(m==='river'){
 bg('bank');flow();plains();reeds();shade()
 text('我还记得，水从哪里来。',640,87,28)
 lightJourney()
  }else if(m==='fire'){
 bg('scene2');figure(true);firelight(heat);c.fillStyle='rgba(16,8,7,'+(.60-.56*heat)+')';c.fillRect(0,0,1280,720)
 glow(990,464,100+heat*370+18*w,'#ff9226ba')
 for(let n=0;n<100*heat;n++){let a=(t*.34+n*.67)%1;circle(1040+sin(n*41)*135-a*120,478-a*400,1+n%3,'#ffdd86')}
 shade();text('他把最后一点月色，藏进了火里。',640,87,28)
 txt=heat<.4?(live?'手机向前倾，添一把火':'按住画面上方，添一把火'):heat>.76?(live?'手机向后倾，让火静一静':'按住下方，让火静一静'):'稳住，让火慢慢透进陶土'
 }else if(m==='memory'){
 memoryScene(selected,z)
 }else if(m==='glaze'){
   glazeScene(selected,gain)
 }else if(m==='flat'){
   glazeScene(2,1,true)
   txt=live&&!touch?'把手机放平，让河水归入壶中':'三彩归器'
 }else if(m==='end'){
   pot(7,640,304+3*sin(2.4*t),710)
   text('一 壶 辽 河',640,597,30)
   txt='掌心留不住的水，终于有了归处。'
 }else if(m==='final'||m==='returning'){
   const v=m==='returning'?ease(z/3.85):0
   c.save();c.globalAlpha=1-v;bg('bank');flow();plains();reeds();shade();c.restore()
   if(m==='final')text('一壶三彩，载我回到辽河。',640,87,28)
   if(v>0)for(let n=0;n<280;n++){
     const k=1-v
     circle(640+(n*37%1280-640)*k+sin(n)*180*v,350+(sin(n*31)*300)*k+110*cos(n)*v,(1+n%3)*sin(Math.PI*v),colors[n%3])
   }
   boatJourney(v)
   if(m==='returning')txt=v<.8?'水重新流过了我的鳞片。':'掌心留不住的水，终于有了归处。'
 }
 if(!['fire','river','sand','pick','final'].includes(mode))for(let i=0;i<40;i++)circle(640+610*sin(i*13+t*.022),350+285*cos(i*41+t*.05),1+i%2,'#f3ce7e65')
 if(desk.active||(live&&phoneKind==='hand')){
   if(m==='sand')txt='左右挥手，拂去浮沙'
   if(m==='fire')txt=heat<.4?'抬高手掌，添一把火':heat>.76?'放低手掌，让火静一静':'手掌回到圆心，稳住火候'
 }
 if(interactive(m))txt=instruction(m)
 updateHint(txt);if(!interactive(m)&&((!auto&&(z>1.5||m==='intro'))||["loss","end","returning"].includes(m)))text(txt,640,653,23,'#ffedc8')
 atmosphere();transition()
 if(interactive(m))journeyGuide(m)
 if(!auto&&['sand','fire'].includes(m)&&(desk.active||live||m==='fire')){
   const hand=desk.active||phoneKind==='hand'
   const seenHand=desk.active?desk.tracked:phoneTracking
   if(!hand||seenHand){
     const ax=m==='fire'?1160:640,ay=m==='fire'?355:592
     const hx=ax+(m==='fire'?0:x*155),hy=ay+(m==='fire'?y*124:0)
     glow(hx,hy,27,'#ffd181cf');circle(hx,hy,9,'#fff4bc',1.5);circle(hx,hy,3,'#fff4bc')
   }
   if(m==='fire'){
     line([[1205,479],[1205,231]],'#1d1108a0',9)
     line([[1205,479-.40*248],[1205,479-.76*248]],'#b1deb3',6)
     circle(1205,479-heat*248,7,'#ffdfa1')
   }
 }
 c.restore()
}
function loop(n){let dt=cl((n-last)/1000,0,.07);last=n;update(dt);render();requestAnimationFrame(loop)}

async function setup(){
 try{
  const images=['night','model','title','sand','bank','scene1','scene2'].map(k=>{
   im[k]=new Image;im[k].src='assets/'+k+'.webp'
   return im[k].decode()
  })
  await Promise.all([...images,...frames.map(f=>f.decode())])
  prepare();go('intro');loading.hidden=true;nav.removeAttribute('inert');requestAnimationFrame(loop)
 }catch(e){
  loading.textContent='画卷未能载入，轻点重试'
  loading.onclick=()=>location.reload()
 }
}
setup()
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  if(desk.active)clearInputs()
  down=false;x=y=0;keys.clear()
 }else if(live)motionInput.reset()
})
window.addEventListener('pagehide',clearInputs)

// Handle a tap immediately even when a preceding swipe suppresses the synthetic click.
nav.addEventListener('touchend',e=>{
 const point=e.changedTouches[0],button=e.target.closest('button')
 if(!e.cancelable||e.touches.length||!button||!point)return
 e.preventDefault()
 if(document.elementFromPoint(point.clientX,point.clientY)===button)button.click()
},{passive:false})
