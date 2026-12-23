// Soft color separation preserves highlights across the three firing colors.
function developColor(data,mask){
 const ramp=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
 for(let j=0;j<data.length;j+=4){
   if(data[j+3]===0)continue
   const r=data[j],g=data[j+1],b=data[j+2]
   const amber=ramp(((r-g)/(r+24)-.062)*4.5)*ramp(((r-b)/(r+20)-.17)*3.5)
   const jade=(1-amber)*ramp(((g-r)/(g+25)+.106)*6.8)*ramp(((g-b)/(g+20)-.052)*4.6)
   const color=(mask&1?amber:0)+(mask&2?jade:0)+(mask&4?1-amber-jade:0)
   const base=((r*.3+g*.55+b*.15)*.65+21)*(1-color)
   data[j]=base*1.1+r*color;data[j+1]=base+g*color;data[j+2]=base*.86+b*color
 }
}
// A shared, stationary glaze boundary for the phone and the large display.
// Work in vessel coordinates so only painted pottery receives the luminous rim.
function paintVessel(ctx,plates,i,p){
 const w=ctx.canvas.width,h=ctx.canvas.height,prev=(1<<i)-1,next=(2<<i)-1
 ctx.clearRect(0,0,w,h)
 ctx.drawImage(plates[p>=1?next:prev],0,0,w,h)
 if(p<=0||p>=1)return
 ctx.save()
 ctx.scale(w/960,h/800)
 const rim=new Path2D(),cut=new Path2D()
 const left=i===1
 const edge=left?82+840*p:922-840*p
 const border=left?-10:970
 cut.moveTo(border,-10)
 for(let y=-10;y<=810;y+=4){
   const x=edge+16*Math.sin(.018*y+9*p+i)+6*Math.sin(.045*y-5*p)+3*Math.cos(.091*y+4*p)
   if(y===-10)rim.moveTo(x,y)
   else rim.lineTo(x,y)
   cut.lineTo(x,y)
 }
 cut.lineTo(border,810);cut.closePath()
 ctx.save();ctx.clip(cut)
 ctx.clearRect(0,0,960,800);ctx.drawImage(plates[next],0,0,960,800);ctx.restore()
 ctx.globalCompositeOperation='source-atop'
 const tint=['#ffc353','#6fe9ad','#fff8d8'][i]
 ctx.strokeStyle=tint
 for(const [width,a] of [[56,.12],[25,.22],[8,.36],[2.4,.95]]){
   ctx.lineWidth=width;ctx.globalAlpha=a;ctx.stroke(rim)
 }
 ctx.restore()
}
