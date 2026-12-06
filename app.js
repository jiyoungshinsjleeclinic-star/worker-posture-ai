const $=id=>document.getElementById(id);let source=null,url=null,model=null,fallbackModel=null,vision=null,values=null;const status=s=>$('status').textContent=s;const c=$('canvas'),v=$('video');function reset(){if(url)URL.revokeObjectURL(url);v.pause();v.removeAttribute('src');v.hidden=true;c.hidden=true;source=null;values=null;$('angles').textContent='분석 전';$('summary').textContent=''}
function drawFrame(frame){
  const width=frame.videoWidth||frame.naturalWidth;
  const height=frame.videoHeight||frame.naturalHeight;
  if(!width||!height)throw Error('영상 준비 중입니다. 잠시 후 다시 분석해 주세요.');
  const scale=Math.min(1,1280/Math.max(width,height));
  c.width=Math.max(1,Math.round(width*scale));
  c.height=Math.max(1,Math.round(height*scale));
  const ctx=c.getContext('2d');
  ctx.drawImage(frame,0,0,c.width,c.height);
  c.hidden=false;
  return ctx;
}
async function createPoseModel(variant){
  if(!vision){
    const m=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/+esm');
    const files=await m.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm');
    vision={Landmarker:m.PoseLandmarker,files};
  }
  return vision.Landmarker.createFromOptions(vision.files,{
    baseOptions:{modelAssetPath:`https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${variant}/float16/1/pose_landmarker_${variant}.task`},
    runningMode:'IMAGE',
    numPoses:1
  });
}
function selectPhoto(event){const f=event.target.files[0];if(!f)return;reset();event.target.value='';url=URL.createObjectURL(f);const im=new Image();const photoURL=url;im.onload=()=>{if(url!==photoURL)return;source=im;drawFrame(im);status('사진 준비 완료')};im.onerror=()=>{if(url===photoURL)status('이 사진을 열 수 없습니다. 다른 사진을 선택해 주세요.')};im.src=photoURL} $('camera').onchange=selectPhoto;$('photo').onchange=selectPhoto;$('movie').onchange=()=>{reset();const f=$('movie').files[0];if(!f)return;url=URL.createObjectURL(f);v.src=url;v.hidden=false;source=v;status('영상에서 평가할 장면을 선택하세요.')};
function angle(a,b,d){const u=[a.x-b.x,a.y-b.y,a.z-b.z],w=[d.x-b.x,d.y-b.y,d.z-b.z];const den=Math.hypot(...u)*Math.hypot(...w);return den?Math.round(Math.acos(Math.max(-1,Math.min(1,u.reduce((s,x,i)=>s+x*w[i],0)/den)))*180/Math.PI):null}
$('analyze').onclick=async()=>{if(!$('consent').checked||!source){status('촬영 권한 확인 및 파일 선택이 필요합니다.');return} const frame=source, frameURL=url;
  $('analyze').disabled=true;
  values=null;
  $('angles').textContent='분석 중';
  try{
    if(frame===v)v.pause();
    const ctx=drawFrame(frame);
    const w=c.width,h=c.height;
    status('AI 모델 준비 중…');
    model??=await createPoseModel('lite');
    if(source!==frame||url!==frameURL)return;
    let result=model.detect(c);
    if(!result.worldLandmarks[0]?.length||!result.landmarks[0]?.length){
      status('정밀 모델로 다시 분석 중…');
      fallbackModel??=await createPoseModel('full');
      if(source!==frame||url!==frameURL)return;
      result=fallbackModel.detect(c);
    }
    const p=result.worldLandmarks[0],q=result.landmarks[0];
    if(!p?.length||!q?.length){
      $('angles').textContent='측정 불가';
      status('관절을 찾지 못했습니다. 작업자 한 명이 머리부터 발끝까지 화면에 들어오고 팔꿈치와 무릎이 가려지지 않게 촬영해 주세요. 영상이라면 다른 장면에서 다시 분석해 주세요.');
      return;
    }
    const pairs=[[11,13,15],[12,14,16],[23,25,27],[24,26,28],[11,23,25],[12,24,26]];values=pairs.map(ids=>ids.every(i=>(q[i].visibility??0)>=.7)?angle(...ids.map(i=>p[i])):null);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#145b47';ctx.lineWidth=Math.max(2,w/200);for(const [a,b] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]]){if([a,b].some(i=>(q[i].visibility??0)<.7))continue;ctx.beginPath();ctx.moveTo(q[a].x*w,q[a].y*h);ctx.lineTo(q[b].x*w,q[b].y*h);ctx.stroke()}c.hidden=false;$('angles').textContent=['왼쪽 팔꿈치','오른쪽 팔꿈치','왼쪽 무릎','오른쪽 무릎','왼쪽 엉덩관절','오른쪽 엉덩관절'].map((s,i)=>s+': '+(values[i]===null?'측정 불가':values[i]+'° (내각 추정)')).join('\n');if(values.every(value=>value===null)){values=null;status('자세는 인식했지만 각도를 측정할 만큼 선명한 관절이 없습니다. 관절이 잘 보이는 장면을 선택해 주세요.');return}status('분석 완료. 전문가 확인 필요.')}catch(e){if(source!==frame||url!==frameURL)return;$('angles').textContent='분석 실패';status('분석 실패: '+e.message)}finally{$('analyze').disabled=false}};
function score(id,max){const n=Number($(id).value);return Number.isInteger(n)&&n>=1&&n<=max?n:'미평가'}function report(){ $('summary').textContent=`사업장: ${$('company').value}\n작업: ${$('task').value}\nRULA: ${score('rula',7)} / REBA: ${score('reba',15)}\n개선 권고: ${$('advice').value}\n시험용 추정치이며 공식 위험성평가를 대체하지 않습니다.`;$('summary').style.whiteSpace='pre-wrap'}$('report').onclick=()=>{report();window.print()};const key='posture-v1';function records(){return JSON.parse(localStorage.getItem(key)||'[]')}$('save').onclick=()=>{if(!values)return alert('먼저 분석하세요.');try{localStorage.setItem(key,JSON.stringify([...records(),[...values,score('rula',7),score('reba',15)]]));alert('각도 및 점수 저장 완료')}catch(e){alert('저장 실패')}};$('csv').onclick=()=>{const blob=new Blob(['\ufeffleft_elbow,right_elbow,left_knee,right_knee,left_hip,right_hip,rula,reba\n'+records().map(r=>r.join(',')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='posture_research.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};$('clear').onclick=()=>{if(confirm('모든 분석기록을 삭제할까요?'))localStorage.removeItem(key)};if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
