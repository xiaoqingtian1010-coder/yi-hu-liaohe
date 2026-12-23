// All camera frames and landmarks stay in the browser that opened the camera.
function makeHands(box,onMove,onState){
  const video=box.querySelector('video'),mark=box.querySelector('i')
  let detectorPromise,stream,active=false,token=0,frame,tracked=false,lost=0
  let heldSince=0,fx=0,fy=0,phase='',lastFrame=0,lastVideo=-1
  const state=(s,msg)=>{if(phase!==s){phase=s;onState(s,msg)}}
  function detector(){
    if(!detectorPromise)detectorPromise=(async()=>{
      const vision=await import('./hands/vision_bundle.js')
      const base=new URL('./hands/',location.href).href
      const files=await vision.FilesetResolver.forVisionTasks(base.slice(0,-1))
      return vision.HandLandmarker.createFromOptions(files,{
        baseOptions:{modelAssetPath:base+'hand.task',delegate:'CPU'},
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
      return fail('请在 Safari 或 Chrome 打开本页并允许摄像头')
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
      state('loading','首次加载手势模型，请稍候')
      const model=await detector()
      if(id!==token)return
      state('search','请让一只手完整入镜，掌心朝向镜头')
      function read(now){
        if(id!==token)return
        if(video.readyState>=2&&now-lastFrame>=60&&video.currentTime!==lastVideo){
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
        '手势加载失败，请检查网络并使用新版浏览器重试')
    }
  }
  return {start,stop,get active(){return active},get tracked(){return tracked}}
}
