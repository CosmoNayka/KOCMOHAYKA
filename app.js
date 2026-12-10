const $ = id => document.getElementById(id);
let currentProblem = "";
function showProblem(){ $("home").classList.add("hidden"); $("problem").classList.remove("hidden"); $("problemText").focus(); }
function showHome(){
  $("problem").classList.add("hidden"); $("home").classList.remove("hidden");
  $("problemText").value=""; $("solutionText").value="";
  $("solve").classList.add("hidden"); $("answerCard").classList.add("hidden");
  $("proposal").classList.add("hidden"); $("message").textContent=""; $("sendMessage").textContent="";
  updateProblemLength(); window.scrollTo({top:0,behavior:"smooth"});
}
function updateProblemLength(){
 const v=$("problemText").value; $("pLength").textContent=`${v.length} / 2500`;
 $("solve").classList.toggle("hidden",v.trim().length<10); $("solve").disabled=v.trim().length<10;
}
function updateSolutionLength(){ $("sLength").textContent=`${$("solutionText").value.length} / 2500`; }
async function getData(response){
 const data=await response.json().catch(()=>({}));
 if(!response.ok) throw new Error(data.error||"Ошибка сервера.");
 return data;
}
$("open").addEventListener("click",showProblem);
$("back").addEventListener("click",showHome);
$("another").addEventListener("click",showHome);
$("problemText").addEventListener("input",updateProblemLength);
$("solutionText").addEventListener("input",updateSolutionLength);
$("suggest").addEventListener("click",()=>{$("proposal").classList.remove("hidden");$("solutionText").focus();});
$("solve").addEventListener("click",async()=>{
 currentProblem=$("problemText").value.trim(); if(currentProblem.length<10)return;
 $("answerCard").classList.remove("hidden"); $("proposal").classList.add("hidden");
 $("answerText").textContent="✦ Анализирую проблему и ищу возможные решения...";
 $("source").textContent="КОСМИЧЕСКАЯ ЛАБОРАТОРИЯ"; $("answerTitle").textContent="Подготавливаем ответ";
 $("solve").disabled=true; $("solve").textContent="Анализируем...";
 $("message").textContent="";
 try{
  const r=await fetch("/api/solve",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({problem:currentProblem})});
  const d=await getData(r); $("answerText").textContent=d.answer;
  if(d.source==="community"){
   $("source").textContent="РЕШЕНИЕ УЧАСТНИКА СООБЩЕСТВА"; $("answerTitle").textContent="Идея другого исследователя";
   $("matched").textContent="Похожая проблема: "+(d.matchedProblem||""); $("matched").classList.remove("hidden");
  }else{$("source").textContent="ОТВЕТ ИСКУССТВЕННОГО ИНТЕЛЛЕКТА";$("answerTitle").textContent="Предложение ИИ";$("matched").classList.add("hidden");}
  $("answerCard").scrollIntoView({behavior:"smooth",block:"start"});
 }catch(e){$("message").textContent=e.message;$("answerCard").classList.add("hidden");}
 finally{$("solve").disabled=false;$("solve").textContent="🚀 Получить ответ";updateProblemLength();}
});
$("send").addEventListener("click",async()=>{
 const solution=$("solutionText").value.trim();
 if(solution.length<10){$("sendMessage").textContent="Напиши решение подробнее (минимум 10 символов).";return;}
 $("send").disabled=true;$("send").textContent="Сохраняем...";
 try{
  const r=await fetch("/api/proposals",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({problem:currentProblem,solution})});
  await getData(r);$("sendMessage").textContent="✓ Идея сохранена. Спасибо за вклад в КосмоНауку!";
  $("solutionText").value="";updateSolutionLength();loadStats();
 }catch(e){$("sendMessage").textContent=e.message;}
 finally{$("send").disabled=false;$("send").textContent="Отправить решение";}
});
async function loadStats(){try{const d=await getData(await fetch("/api/stats"));$("count").textContent=Number(d.ideas||0).toLocaleString("ru-RU");}catch{$("count").textContent="—";}}
const canvas=$("stars"),ctx=canvas.getContext("2d");let stars=[],w=0,h=0,dpr=1;
function resize(){
 dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;
 canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 stars=Array.from({length:Math.min(170,Math.floor(w*h/6500))},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.5+.3,s:Math.random()*.25+.05,p:Math.random()*7}));
}
function animate(t){
 ctx.clearRect(0,0,w,h);
 for(const s of stars){s.y+=s.s;if(s.y>h){s.y=0;s.x=Math.random()*w;}
 ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
 ctx.fillStyle=`rgba(205,218,255,${.35+Math.abs(Math.sin(t*.001+s.p))*.55})`;ctx.fill();}
 requestAnimationFrame(animate);
}
addEventListener("resize",resize);resize();requestAnimationFrame(animate);loadStats();
