const $=id=>document.getElementById(id);let source=null,url=null,model=null,values=null;const status=s=>$('status').textContent=s;const c=$('canvas'),v=$('video');function reset(){clearAssessment();if(url)URL.revokeObjectURL(url);v.pause();v.removeAttribute('src');v.hidden=true;c.hidden=true;source=null;values=null;$('angles').textContent='분석 전';$('summary').textContent=''}
function selectPhoto(event){const f=event.target.files[0];if(!f)return;reset();event.target.value='';url=URL.createObjectURL(f);const im=new Image();im.onload=()=>{source=im;c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);c.hidden=false;status('사진 준비 완료')};im.onerror=()=>status('사진을 열 수 없습니다.');im.src=url} $('camera').onchange=selectPhoto;$('photo').onchange=selectPhoto;$('movie').onchange=()=>{reset();const f=$('movie').files[0];if(!f)return;url=URL.createObjectURL(f);v.src=url;v.hidden=false;source=v;status('영상에서 평가할 장면을 선택하세요.')};
function angle(a,b,d){const u=[a.x-b.x,a.y-b.y,a.z-b.z],w=[d.x-b.x,d.y-b.y,d.z-b.z];const den=Math.hypot(...u)*Math.hypot(...w);return den?Math.round(Math.acos(Math.max(-1,Math.min(1,u.reduce((s,x,i)=>s+x*w[i],0)/den)))*180/Math.PI):null}
$('analyze').onclick=async()=>{if(!$('consent').checked||!source){status('촬영 권한 확인 및 파일 선택이 필요합니다.');return} $('analyze').disabled=true;values=null;try{status('AI 모델 준비 중…');if(!model){const m=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/+esm');const fs=await m.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm');model=await m.PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},runningMode:'IMAGE',numPoses:1})}if(source===v)v.pause();const w=source.videoWidth||source.naturalWidth,h=source.videoHeight||source.naturalHeight;if(!w||!h)throw Error('영상 준비 중');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.drawImage(source,0,0);const r=model.detect(c);const p=r.worldLandmarks[0],q=r.landmarks[0];if(!p||!q)throw Error('관절을 찾지 못했습니다');const pairs=[[11,13,15],[12,14,16],[23,25,27],[24,26,28],[11,23,25],[12,24,26]];values=pairs.map(ids=>ids.every(i=>(q[i].visibility??0)>=.7)?angle(...ids.map(i=>p[i])):null);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#145b47';ctx.lineWidth=Math.max(2,w/200);for(const [a,b] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]]){if([a,b].some(i=>(q[i].visibility??0)<.7))continue;ctx.beginPath();ctx.moveTo(q[a].x*w,q[a].y*h);ctx.lineTo(q[b].x*w,q[b].y*h);ctx.stroke()}c.hidden=false;$('angles').textContent=['왼쪽 팔꿈치','오른쪽 팔꿈치','왼쪽 무릎','오른쪽 무릎','왼쪽 엉덩관절','오른쪽 엉덩관절'].map((s,i)=>s+': '+(values[i]===null?'측정 불가':values[i]+'° (내각 추정)')).join('\n');suggestElbow();status('분석 완료. 아래에서 관찰할 쪽을 선택하고 자세를 확인하세요.')}catch(e){c.width=1;c.height=1;c.hidden=true;$('angles').textContent='분석 실패';status('분석 실패: '+e.message)}finally{$('analyze').disabled=false}};
function score(id,max){const n=Number($(id).value);return Number.isInteger(n)&&n>=1&&n<=max?n:'미평가'}function report(){ $('summary').textContent=`사업장: ${$('company').value}\n작업: ${$('task').value}\nRULA: ${score('rula',7)} / REBA: ${score('reba',15)}\n개선 권고: ${$('advice').value}\n시험용 추정치이며 공식 위험성평가를 대체하지 않습니다.`;$('summary').style.whiteSpace='pre-wrap'}$('report').onclick=()=>{report();window.print()};const key='posture-v1';function records(){return JSON.parse(localStorage.getItem(key)||'[]')}$('save').onclick=()=>{if(!values)return alert('먼저 분석하세요.');try{localStorage.setItem(key,JSON.stringify([...records(),[...values,score('rula',7),score('reba',15)]]));alert('각도 및 점수 저장 완료')}catch(e){alert('저장 실패')}};$('csv').onclick=()=>{const blob=new Blob(['\ufeffleft_elbow,right_elbow,left_knee,right_knee,left_hip,right_hip,rula,reba\n'+records().map(r=>r.join(',')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='posture_research.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};$('clear').onclick=()=>{if(confirm('모든 분석기록을 삭제할까요?'))localStorage.removeItem(key)};if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
const tables = {"ra":[[1,2,2,2,2,3,3,3],[2,2,2,2,3,3,3,3],[2,3,3,3,3,3,4,4],[2,3,3,3,3,4,4,4],[3,3,3,3,3,4,4,4],[3,4,4,4,4,4,5,5],[3,3,4,4,4,4,5,5],[3,4,4,4,4,4,5,5],[4,4,4,4,4,5,5,5],[4,4,4,4,4,5,5,5],[4,4,4,4,4,5,5,5],[4,4,4,5,5,5,6,6],[5,5,5,5,5,6,6,7],[5,6,6,6,6,7,7,7],[6,6,6,7,7,7,7,8],[7,7,7,7,7,8,8,9],[8,8,8,8,8,9,9,9],[9,9,9,9,9,9,9,9]],"rb":[[1,3,2,3,3,4,5,5,6,6,7,7],[2,3,2,3,4,5,5,5,6,7,7,7],[3,3,3,4,4,5,5,6,6,7,7,7],[5,5,5,6,6,7,7,7,7,7,8,8],[7,7,7,7,7,8,8,8,8,8,8,8],[8,8,8,8,8,8,8,9,9,9,9,9]],"rc":[[1,2,3,3,4,5,5],[2,2,3,4,4,5,5],[3,3,3,4,4,5,6],[3,3,3,4,5,6,6],[4,4,4,5,6,7,7],[4,4,5,6,6,7,7],[5,5,6,6,7,7,7],[5,5,6,7,7,7,7]],"ea":[[1,2,3,4,1,2,3,4,3,3,5,6],[2,3,4,5,3,4,5,6,4,5,6,7],[2,4,5,6,4,5,6,7,5,6,7,8],[3,5,6,7,5,6,7,8,6,7,8,9],[4,6,7,8,6,7,8,9,7,8,9,9]],"eb":[[1,2,2,1,2,3],[1,2,3,2,3,4],[3,4,5,4,5,5],[4,5,5,5,6,7],[6,7,8,7,8,8],[7,8,8,8,9,9]],"ec":[[1,1,1,2,3,3,4,5,6,7,7,7],[1,2,2,3,4,4,5,6,6,7,7,8],[2,3,3,3,4,5,6,7,7,8,8,8],[3,4,4,4,5,6,7,8,8,9,9,9],[4,4,4,5,6,7,8,8,9,9,9,9],[6,6,6,7,8,8,9,9,10,10,10,10],[7,7,7,8,9,9,9,10,10,11,11,11],[8,8,8,9,10,10,10,10,10,11,11,11],[9,9,9,10,10,10,11,11,11,12,12,12],[10,10,10,11,11,11,11,12,12,12,12,12],[11,11,11,11,12,12,12,12,12,12,12,12],[12,12,12,12,12,12,12,12,12,12,12,12]]};
const panel=document.createElement('fieldset');
const oldLabel=$('rula').closest('label');
oldLabel.before(panel);
for(const id of ['rula','reba']){const input=$(id);input.closest('label').hidden=true;input.closest('label').style.display='none';input.readOnly=true}
$('reba').closest('label').nextElementSibling.hidden=true;
panel.innerHTML='<legend>작업자세 관찰 평가</legend><p>한 장면에서 평가할 쪽을 정하고 보이는 자세와 실제 작업 조건을 선택하세요. 관절 인식에 실패해도 직접 관찰하여 평가할 수 있습니다. 확인할 수 없는 항목은 비워 두세요.</p>';
const fields={};
function question(id,title,labels){
 const label=document.createElement('label'), select=document.createElement('select');
 label.textContent=title;select.add(new Option('선택 필요',''));
 labels.split('|').forEach((item,i)=>select.add(new Option(item,String(i))));
 label.append(select);panel.append(label);fields[id]=select;
}
question('side','관찰한 쪽','왼쪽|오른쪽');
question('arm','위팔 자세','뒤 20°~앞 20°|뒤 20° 초과 또는 앞 20° 초과~45°|앞 45° 초과~90°|앞 90° 초과');
question('raised','어깨를 들어 올림','아니요|예');
question('out','위팔을 옆으로 벌림','아니요|예');
question('rot','위팔 회전','아니요|예');
question('support','팔을 받치거나 기대어 지지함','아니요|예');
question('elbow','팔꿈치 굽힘 (편 상태가 0°)','60~100°|60° 미만 또는 100° 초과');
question('cross','아래팔이 몸 중앙을 넘거나 몸 옆에서 작업','아니요|예');
question('wrist','손목 굽힘·젖힘','중립|0° 초과~15°|15° 초과');
question('bend','손목이 엄지·새끼손가락 쪽으로 꺾임','아니요|예');
question('tw','아래팔·손목 회전','중간 범위|끝 범위에 가까움');
question('neck','목 자세','앞으로 0~10°|앞으로 10° 초과~20°|앞으로 20° 초과|뒤로 젖힘');
question('nt','목 비틀림','아니요|예');question('ns','목 옆굽힘','아니요|예');
question('trunk','몸통 자세','바로 세움|앞으로 0° 초과~20°|앞으로 20° 초과~60°|앞으로 60° 초과|뒤로 20° 이하|뒤로 20° 초과');
question('tt','몸통 비틀림','아니요|예');question('ts','몸통 옆굽힘','아니요|예');
question('legs','발과 다리의 지지','양측 지지·균형 또는 안정적으로 앉음|한 발 지지 또는 불안정');
question('knee','무릎 굽힘','30° 미만 또는 앉은 자세|30~60°|60° 초과');
question('force','하중과 힘의 사용','2kg 미만, 간헐적 또는 무부하|2~10kg, 간헐적|2~10kg, 유지·반복|10kg 초과, 간헐적|10kg 초과, 유지·반복|충격 또는 급격한 힘');
question('mass','실제 취급 중량','5kg 미만|5~10kg|10kg 초과');
question('grip','손잡이·잡기','손에 맞고 단단히 잡힘|잡을 수 있으나 이상적이지 않음|잡기 어려움|안전하게 잡을 수 없음');
question('armUse','팔·손목 자세를 1분 초과 유지하거나 분당 4회 초과 반복','아니요|예');
question('bodyUse','목·몸통·다리 자세를 1분 초과 유지하거나 분당 4회 초과 반복','아니요|예');
question('static','한 부위 이상에서 1분 초과 자세 유지','아니요|예');
question('repeat','걷기 외 작은 동작을 분당 4회 초과 반복','아니요|예');
question('rapid','자세가 급격히 크게 변하거나 지지면이 불안정','아니요|예');
const result=document.createElement('p');result.setAttribute('role','status');panel.append(result);
panel.insertAdjacentHTML('beforeend','<small>평가 기준 · <a href="https://ergo.human.cornell.edu/ahRULA.html" target="_blank" rel="noreferrer">RULA 평가표</a> · <a href="https://ergo.human.cornell.edu/ahREBA.html" target="_blank" rel="noreferrer">REBA 평가표</a></small>');
function evaluateObservation(p){
 const arm=Math.max(1,p.arm+1+p.raised+p.out-p.support);
 const elbow=p.elbow+1, wrist=p.wrist+1+p.bend;
 const load=[0,1,2,2,3,3][p.force];
 const a=tables.ra[(arm-1)*3+p.elbow+p.cross][(wrist-1)*2+p.tw]+load+p.armUse;
 const rulaPossible=p.trunk<4;
 let r=null;
 if(rulaPossible){
 const b=tables.rb[p.neck+p.nt+p.ns][(p.trunk+p.tt+p.ts)*2+p.legs]+load+p.bodyUse;
 r=tables.rc[Math.min(8,a)-1][Math.min(7,b)-1];
 }
 const trunk=[1,2,3,4,2,3][p.trunk]+Math.max(p.tt,p.ts);
 const neck=Number(p.neck>=2)+Math.max(p.nt,p.ns);
 const ea=tables.ea[trunk-1][neck*4+p.legs+p.knee]+p.mass+Number(p.force===5);
 const upper=Math.max(1,p.arm+1+p.raised+Math.max(p.out,p.rot)-p.support);
 const eb=tables.eb[upper-1][(elbow-1)*3+Number(p.wrist===2)+Math.max(p.bend,p.tw)]+p.grip;
 const e=tables.ec[ea-1][eb-1]+p.static+p.repeat+p.rapid;
 return [r,e];
}
function updateAssessment(){
 $('rula').value='';$('reba').value='';$('summary').textContent='';
 const missing=Object.values(fields).filter(f=>f.value==='').length;
 if(missing){result.textContent='평가 대기 · 확인할 항목 '+missing+'개';return}
 const p=Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,Number(f.value)]));
 const [r,e]=evaluateObservation(p);$('rula').value=r??'';$('reba').value=e;
 result.textContent=(p.side?'오른쪽':'왼쪽')+' 관찰 결과 · '+(r?'RULA '+r+'점 ('+(r<=2?'장시간 유지·반복하지 않는 경우 수용 가능':r<=4?'추가 조사':r<=6?'조사 및 빠른 개선':'즉시 조사·개선')+')':'RULA 산정 보류 (몸통 뒤젖힘)')+' · REBA '+e+'점 ('+(e===1?'위험 무시 가능':e<=3?'낮음 · 개선 필요성 검토':e<=7?'중간 · 개선 필요':e<=10?'높음 · 빠른 개선':'매우 높음 · 즉시 개선')+')';
}
function clearAssessment(){Object.values(fields).forEach(f=>f.value='');updateAssessment()}
function suggestElbow(){
 if(fields.side.value==='')return;
 const angle=values?.[Number(fields.side.value)];
 if(angle==null)return;
 const flexion=180-angle;
 fields.elbow.value=String(Number(flexion<60||flexion>100));
 updateAssessment();
}
panel.onchange=event=>{if(event.target===fields.side){fields.elbow.value='';suggestElbow()}updateAssessment()};updateAssessment();
