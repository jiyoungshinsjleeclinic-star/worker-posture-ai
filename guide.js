const scales = [
  {id:'rula', name:'RULA · 상지 중심 평가', bands:[
    [2,'1–2점','같은 자세를 오래 유지하거나 반복하지 않는 조건에서 수용 가능합니다.'],
    [4,'3–4점','작업을 더 자세히 조사하고 자세 변경이 필요한지 확인하세요.'],
    [6,'5–6점','작업을 조사하고 빠른 시일 안에 개선하세요.'],
    [7,'7점','즉시 작업을 조사하고 개선하세요.']]},
  {id:'reba', name:'REBA · 전신 평가', bands:[
    [1,'1점','위험이 매우 낮아 이 평가상 별도 조치가 필요하지 않습니다.'],
    [3,'2–3점','위험이 낮습니다. 작업 조건에 따라 개선이 필요한지 검토하세요.'],
    [7,'4–7점','위험이 중간 수준입니다. 작업을 더 평가하고 개선하세요.'],
    [10,'8–10점','위험이 높습니다. 빠른 시일 안에 개선하세요.'],
    [15,'11–15점','위험이 매우 높습니다. 즉시 개선하세요.']]}
];
const bands=document.getElementById('bands');
for(const scale of scales){
 const heading=document.createElement('h3');heading.textContent=scale.name;bands.append(heading);
 for(const [,range,message] of scale.bands){
  const line=document.createElement('p');line.textContent=range+' · '+message;bands.append(line);
 }
}
function updateGuide(){
 const lines=scales.map(scale=>{
  const score=Number(document.getElementById(scale.id).value);
  const band=score>0 && scale.bands.find(([limit])=>score<=limit);
  return band ? scale.name+' '+score+'점 — '+band[2] : null;
 });
 document.getElementById('guidance').textContent=lines.some(Boolean)
  ? lines.map((line,i)=>line||scales[i].name+' · 산정 보류').join('\n')
  : '관찰 평가를 완료하면 이곳에 내 점수와 권장 조치가 표시됩니다.';
}
const status=document.querySelector('fieldset [role="status"]');
if(status)new MutationObserver(updateGuide).observe(status,{childList:true,characterData:true,subtree:true});
updateGuide();

document.getElementById('send-email').addEventListener('click',()=>{
 const interpretation=document.getElementById('guidance').textContent;
 const scored=scales.some(scale=>Number(document.getElementById(scale.id).value)>0);
 const body=scored ? '작업자세 관찰 평가 결과를 공유합니다.\n\n'+interpretation :
   '작업자세 관찰 평가 안내입니다.\n아직 산출된 평가 점수가 없습니다.';
 const subject=encodeURIComponent('작업자세 관찰 평가 결과');
 window.location.href='mailto:?subject='+subject+'&body='+encodeURIComponent(body);
});
