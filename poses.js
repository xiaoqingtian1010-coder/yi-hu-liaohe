const ease=a=>cl(a)**2*(3-2*cl(a)),mix=(a,b,v)=>a+(b-a)*v
const frames=celData.map(src=>{let f=new Image;f.src=src;return f})
// Expose the original drawings on uneven beats: settle, reach, stoke, withdraw.
let kilnClock=0
const pokerTips=[[361,368],[393,355],[418,304],[389,282],[413,251],[414,248],[386,293],[391,342],[380,369]]
function figure(fire){
 if(!fire){
   const a=Math.max(0,t-memoryAt)
   const n=[1.01,1.38,1.72,2.05,2.55,3.14,3.84,4.70].filter(q=>a>=q).length
   const f=frames[n]
   const k=1.31,bx=581,by=659
   oval(bx+224,by-18,252,34,'#25150861')
   c.drawImage(f,bx,by-520,486,520)
   // Fine slips of reflected light rotate on the wet clay and wheel.
   const rim=by-520+315*k
   c.save()
   for(let j=0;j<5;j++){
     const q=a*5.1+j*tau/5
     if(sin(q)>0)oval(bx+117+104*cos(q),rim+3+13*sin(q),9*sin(q),1.35,'#ffe1a085',.12*cos(q))
   }
   const h=[13,23,35,48,62,74,90,113,140][n]
   for(let j=0;j<7;j++){
     const q=a*4.3+j*1.87
     if(sin(q)>0)oval(bx+119+(46-2*j)*cos(q),rim-3-(h*j/7)+4*sin(q),9*sin(q),1.2,'#ffdb904d',-.06*cos(q))
   }
   c.restore()
   return
 }
 const beat=kilnClock%1
 const n=[.12,.216,.31,.39,.54,.65,.736,.85].filter(q=>beat>=q).length
 const f=frames[9+n],k=1.17,bx=469,by=551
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
 const n=Math.floor(phase*9),f=frames[18+n],w=k*231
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
   const f=frames[27+i],w=120-8*j
   const shoulder=[.598,.553,.356,.14,.112,.11,.113,.16,.342][i]
   const lift=4.1*sin(a*tau+.65)
   c.drawImage(f,x,h-w*shoulder+lift,w,w*f.height/f.width)
 }
}
