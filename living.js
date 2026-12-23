// Local coordinates in the 1280 x 720 handscroll
const tau=2*Math.PI,ink='#40241b'
function path(d,col,edge,w=1.3){let p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}}
function local(x,y,k,a,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()}
function oval(x,y,w,h,col,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill()}
function ribbon(a,b,r,coat,trim){
 local(...a,1,Math.atan2(b[1]-a[1],b[0]-a[0]),()=>{
 let l=Math.hypot(a[0]-b[0],a[1]-b[1])
 path('M0 '+-r+' Q'+l*.45+' '+-r*1.1+' '+l+' '+-r*.67+' v'+r*1.34+' Q'+l*.41+' '+r+' 0 '+r+' Q'+-r*1.6+' 0 0 '+-r,coat,ink,1.6)
 line([[2,-r*.72],[l*.65,-r*.49],[l-3,-r*.54]],trim,2)
 })
}
function face(flip){
 c.scale(flip,1)
 path('M-45 -40 Q-60 -21 -52 3 L-60 17 L-50 18 Q-48 27 -42 39 Q-39 45 -9 39 L2 68 L42 53 L27 1 L34 -32Z','#d58c50',ink,2)
 path('M-49 -25 Q-66 -66 -9 -76 Q52 -81 51 -19 Q46 17 33 23 L13 -6 L-2 6 L-12 -12 Q-43 -28 -40 -45Z','#2a221e',ink)
 oval(16,-83,27,20,'#30211b',-.3)
 for(let i=0;i<6;i++)path('M'+(-38+i*6)+' -46 q35 46 73 35',null,'#755034',1)
 line([[-5,-68],[34,-73]],'#ac582b',8)
 path('M-54 -7 Q-34 -14 -23 -4 Q-35 -8 -54 -4','#40211a')
 line([[-49,2],[-38,5],[-32,4]],ink,2.4);line([[-49,26],[-35,24]],'#7f3323',2)
 oval(4,0,9,13,'#edab6b');oval(5,0,5,8,'#a45231')
}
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
 for(let j=0;j<34;j++){
 let v=(j*.618+t*.82)%1,h=(72+strength*191)*(1-v),a=891+(j*37%194),b=534-34*v,d=sin(j+t*6)*24
 c.save();c.globalAlpha=.78*(1-v)
 path('M'+a+' '+b+' q-35 -17 '+d+' '+-h+' q-8 '+h*.7+' 13 '+h+'Z',j%3?'#ff8a18':'#ffed95')
 c.restore()}
 glow(999,490,130+strength*170,'#ff962776')
 for(let j=0;j<20;j++){let u=(j/20+t*.087)%1;glow(724-101*u+30*sin(7*u),229-u*260,23+60*u,'rgba(230,197,151,'+(.17*(1-u))+')')}
}
// Occluding light, sand and flowing ink travel over the previous rendered frame.
const before=document.createElement('canvas');before.width=1280;before.height=720
let previous='',changed=-5,kind=0
function capture(next){
 if(mode==='memory'&&next==='hub'){changed=-5;return}
 if(!last||next===mode||next==='pick'||next==='end'||next==='flat'||next==='returning')return
 before.getContext('2d').drawImage(stage,0,0);previous=mode;changed=t
 let s=next==='memory'||next==='hub'?mode:next
 kind=next==='glaze'||next==='memory'&&['fire','river'].includes(mode)?4:s==='memory'?selected:s==='river'||s==='final'?1:s==='fire'||s==='seal'?2:s==='sand'||s==='pick'?0:3
}
function transition(){
 let u=cl((t-changed)/1.6)
 if(u>=1)return
 u=u*u*(3-2*u)
 c.save()
 if(kind===4){c.globalAlpha=1-u;c.drawImage(before,0,0);c.restore();return}
 c.globalAlpha=1-u*.54
 if(kind===0){
 let a=1610-1990*u;let edge=y=>a+120*sin(y*.009+4*u)+38*sin(y*.018+9*u)
 c.beginPath();c.moveTo(-500,0);for(let y=0;y<=724;y+=4)c.lineTo(edge(y),y);c.lineTo(-500,724);c.clip();c.drawImage(before,0,0);c.restore()
 for(let i=0;i<670;i++){let y=i*43%720;circle(edge(y)+134*sin(i*154+t*3.2),y,1+i%4,i%3?'#e8ab588c':'#fff1c1ae')}
 }else if(kind===1||kind===3){
 let x=kind===3?556:800,y=kind===3?268:377,r=1120*u
 let maskCtx=veil.getContext('2d')
 maskCtx.globalCompositeOperation='copy';maskCtx.drawImage(before,0,0)
 maskCtx.globalCompositeOperation='destination-out'
 let g=maskCtx.createRadialGradient(x,y,Math.max(0,r-185),x,y,r+1)
 g.addColorStop(0,'#000');g.addColorStop(1,'#0000')
 maskCtx.fillStyle=g;maskCtx.fillRect(0,0,1280,720)
 c.drawImage(veil,0,0);c.restore()
 for(let j=0;j<4;j++){
 c.beginPath()
 for(let i=0;i<=240;i++){
 let q=i*tau/240,d=r*(.96-.025*j+.015*sin(9*q+u*7)+.008*sin(17*q-j*.5))
 c.lineTo(x+d*cos(q),y+d*sin(q))}
 c.strokeStyle='rgba(255,235,172,'+(.38*sin(u*Math.PI))+')';c.lineWidth=1.6;c.stroke()}
 }else{
 let h=1030-u*1380;c.beginPath();c.moveTo(0,-400)
 for(let i=0;i<=1280;i+=5)c.lineTo(i,h+96*sin(i*.011+u*6)+58*sin(i*.025-u*8))
 c.lineTo(1280,-400);c.clip();c.drawImage(before,0,0);c.restore()
 for(let i=0;i<86;i++){let x=i*15;glow(x,h+96*sin(x*.011+u*6)+58*sin(x*.025-u*8),61,'#ffcb6066')}
 }
}
const veil=document.createElement('canvas');veil.width=1280;veil.height=720
function livePlate(i,a){
 let k=ease(a/12)*[.10,.043,.073][i]
 c.save();c.translate(-k*[750,650,875][i],-k*415);c.scale(1+k,1+k)

 bg(['scene1','bank','scene2'][i])
 if(i===0){c.save();c.beginPath();c.rect(64,112,343,285);c.clip();c.translate(58,103);c.scale(.37,.37);flock(180);c.restore();figure(false)}
 if(i===1){flow();plains();reeds()}
 if(i===2){figure(true);firelight(.64)}
 c.restore()
}
function memoryScene(i,a){
 livePlate(i,a);shade()
 c.save();c.globalAlpha=ease((a-1)/1.1)*(1-ease((a-5)/1.2))
 text(['他把拇指轻轻一按，我便有了盛水的地方。','一行白鹤，把河带到了天上。','那一夜，他守着我，等火慢慢睡去。'][i],640,653,25,'#fff3cf')
 c.restore()
}
const grain=document.createElement('canvas');grain.width=640;grain.height=360
const pencil=grain.getContext('2d')
for(let i=0;i<58000;i++){pencil.fillStyle=i%2?'#ffe2ae2b':'#361b1130';pencil.fillRect(Math.random()*640,Math.random()*360,1,1)}
function atmosphere(){
 if(['memory','river','fire','final'].includes(mode)){
 c.save();c.globalAlpha=.55;c.drawImage(grain,0,0,1280,720);c.restore()
 }
 if(mode==='intro'||mode==='hub'){
 c.save();c.translate(mode==='intro'?854:642,mode==='intro'?590:484)
 for(let j=0;j<4;j++){let a=(t*.24+j*.25)%1;c.beginPath();c.ellipse(0,0,75+a*191,5+a*14,0,0,tau);c.strokeStyle='rgba(248,201,124,'+(.55*(1-a))+')';c.lineWidth=1;c.stroke()}
 c.restore()}
}
