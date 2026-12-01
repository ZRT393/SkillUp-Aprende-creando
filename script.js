const challengeData = [
  {id:"link",type:"html",title:"Etiqueta misteriosa",description:"Reconoce una etiqueta esencial de HTML.",question:"¿Qué etiqueta HTML se utiliza para crear un enlace a otra página?",options:["<link>","<a>","<href>","<url>"],answer:1,explanation:"¡Correcto! La etiqueta <a> crea enlaces. El atributo href indica el destino.",xp:40},
  {id:"heading",type:"html",title:"Un título importante",description:"Elige la etiqueta adecuada para el título principal.",question:"¿Cuál es la etiqueta semántica para el título principal de una página?",options:["<title>","<h1>","<head>","<header>"],answer:1,explanation:"¡Eso es! <h1> representa el encabezado principal visible del contenido.",xp:40},
  {id:"style",type:"html",title:"Dale color",description:"Una pregunta rápida sobre estilos web.",question:"¿Qué tecnología se utiliza principalmente para cambiar colores y estilos de una página?",options:["HTML","CSS","SQL","Git"],answer:1,explanation:"¡Bien! CSS controla la presentación visual de los documentos HTML.",xp:40},
  {id:"variable",type:"js",title:"Caja de valores",description:"Practica variables en JavaScript.",question:"¿Qué palabra puedes usar para declarar una variable que puede cambiar?",options:["const","let","fixed","change"],answer:1,explanation:"¡Correcto! let permite declarar variables cuyo valor puede reasignarse.",xp:50},
  {id:"event",type:"js",title:"¡Haz clic!",description:"Aprende cómo responder a una acción.",question:"¿Qué método escucha un evento en un elemento del DOM?",options:["addEventListener()","listenNow()","onAction()","watchClick()"],answer:0,explanation:"¡Excelente! addEventListener() registra una función para responder a un evento.",xp:50},
  {id:"logic",type:"logic",title:"Lógica rápida",description:"Piensa como programador.",question:"Si x = 4 y luego x = x + 3, ¿cuánto vale x?",options:["4","7","12","43"],answer:1,explanation:"¡Así es! El valor inicial era 4; al sumarle 3, queda 7.",xp:40}
];

const defaultState = {xp:120,completed:["heading","style","variable"],projects:[],activity:[]};
let state = loadState();
let activeChallenge = null;
let answered = false;
let toastTimer;

function loadState(){
  try{
    const saved = JSON.parse(localStorage.getItem("skillupState"));
    return saved ? {...defaultState,...saved} : structuredClone(defaultState);
  }catch{return structuredClone(defaultState);}
}
function saveState(){localStorage.setItem("skillupState",JSON.stringify(state));}
function $(selector){return document.querySelector(selector);}
function showToast(message){
  const toast=$("#toast");toast.textContent=message;toast.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2600);
}
function updateStats(){
  $("#xpTotal").innerHTML=`${state.xp} <small>XP</small>`;
  $("#completedTotal").innerHTML=`${state.completed.length} <small>/ ${challengeData.length}</small>`;
  $("#challengeProgress").style.width=`${Math.min(100,state.completed.length/challengeData.length*100)}%`;
  const level=Math.floor(state.xp/100)+1;
  $("#levelTotal").innerHTML=`${level} <small>${level<3?"Explorador":level<6?"Creador":"Innovador"}</small>`;
}
function renderActivity(){
  const list=$("#activityList");
  const activities=state.activity.slice(0,4);
  if(!activities.length){list.innerHTML='<div class="empty-state">Completa un reto para ver tu actividad.</div>';return;}
  list.innerHTML=activities.map((item,i)=>`<div class="activity-item"><span class="activity-check ${i%2?"check-blue":""}">✓</span><div><strong>${escapeHTML(item.title)}</strong><small>Reto completado</small></div><b>+${item.xp} XP</b></div>`).join("");
}
function renderChallenges(filter="all"){
  const grid=$("#challengeGrid");
  const filtered=challengeData.filter(c=>filter==="all"||c.type===filter);
  grid.innerHTML=filtered.map(c=>{
    const done=state.completed.includes(c.id);
    return `<article class="challenge-card ${done?"done":""}"><span class="challenge-type">${c.type.toUpperCase()} · ${c.xp} XP</span><h3>${escapeHTML(c.title)}</h3><p>${escapeHTML(c.description)}</p><div class="challenge-foot"><span>${done?"✓ Completado":"Reto interactivo"}</span><button data-open-challenge="${c.id}">${done?"Repetir":"Resolver"} →</button></div></article>`;
  }).join("");
}
function renderProjects(){
  const list=$("#projectList");
  if(!state.projects.length){list.innerHTML='<div class="empty-state">Todavía no tienes proyectos. ¡Agrega tu primera idea arriba!</div>';return;}
  list.innerHTML=state.projects.map(p=>`<article class="saved-project"><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description)}</p><button data-delete-project="${p.id}">Eliminar proyecto</button></article>`).join("");
}
function escapeHTML(value){
  return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function openChallenge(id){
  activeChallenge=challengeData.find(c=>c.id===id);if(!activeChallenge)return;
  answered=false;
  $("#modalSymbol").textContent=activeChallenge.type==="js"?"JS":activeChallenge.type==="logic"?"?":"</>";
  $("#modalTitle").textContent=activeChallenge.title;
  $("#modalQuestion").textContent=activeChallenge.question;
  $("#modalFeedback").textContent="";$("#modalFeedback").className="modal-feedback";
  $("#modalNext").hidden=true;
  $("#modalOptions").innerHTML=activeChallenge.options.map((option,i)=>`<button class="answer-option" data-answer="${i}">${escapeHTML(option)}</button>`).join("");
  $("#challengeModal").classList.add("open");$("#challengeModal").setAttribute("aria-hidden","false");
}
function closeChallenge(){
  $("#challengeModal").classList.remove("open");$("#challengeModal").setAttribute("aria-hidden","true");
}
function chooseAnswer(index){
  if(answered)return;answered=true;
  const correct=index===activeChallenge.answer;
  const buttons=[...document.querySelectorAll(".answer-option")];
  buttons.forEach((button,i)=>{button.disabled=true;if(i===activeChallenge.answer)button.classList.add("correct");else if(i===index)button.classList.add("incorrect");});
  const feedback=$("#modalFeedback");
  feedback.textContent=correct?activeChallenge.explanation:"Casi. Revisa la respuesta correcta marcada e inténtalo de nuevo en otro momento.";
  feedback.classList.add(correct?"good":"bad");
  if(correct&&!state.completed.includes(activeChallenge.id)){
    state.completed.push(activeChallenge.id);state.xp+=activeChallenge.xp;
    state.activity.unshift({title:activeChallenge.title,xp:activeChallenge.xp});state.activity=state.activity.slice(0,8);
    saveState();updateStats();renderActivity();renderChallenges(currentFilter);
    showToast(`¡Ganaste ${activeChallenge.xp} XP! ✨`);
  }else if(correct){showToast("¡Reto repetido! Ya habías ganado estos XP.");}
  $("#modalNext").hidden=false;
}
let currentFilter="all";
function switchView(view){
  const names={inicio:"Inicio",rutas:"Rutas de aprendizaje",retos:"Retos",proyectos:"Mis proyectos"};
  document.querySelectorAll(".view").forEach(section=>section.classList.toggle("active",section.id===`view-${view}`));
  document.querySelectorAll(".nav-link").forEach(link=>link.classList.toggle("active",link.dataset.view===view));
  $("#pageTitle").textContent=names[view]||"Inicio";
  $("#sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click",event=>{
  const nav=event.target.closest("[data-view]");
  if(nav){event.preventDefault();switchView(nav.dataset.view);history.replaceState(null,"",`#${nav.dataset.view}`);}
  const course=event.target.closest("[data-course]");
  if(course){switchView("retos");renderChallenges(course.dataset.course==="html"?"html":course.dataset.course==="js"?"js":"logic");}
  const challenge=event.target.closest("[data-open-challenge]");
  if(challenge)openChallenge(challenge.dataset.openChallenge);
  const answer=event.target.closest("[data-answer]");
  if(answer)chooseAnswer(Number(answer.dataset.answer));
  const del=event.target.closest("[data-delete-project]");
  if(del){state.projects=state.projects.filter(p=>p.id!==del.dataset.deleteProject);saveState();renderProjects();showToast("Proyecto eliminado.");}
  const filter=event.target.closest("[data-filter]");
  if(filter){currentFilter=filter.dataset.filter;document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===filter));renderChallenges(currentFilter);}
});
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#modalClose").addEventListener("click",closeChallenge);
$("#challengeModal").addEventListener("click",event=>{if(event.target===$("#challengeModal"))closeChallenge();});
$("#modalNext").addEventListener("click",()=>{closeChallenge();});
$("#projectForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=$("#projectName").value.trim(),description=$("#projectDescription").value.trim();
  if(!name||!description)return;
  state.projects.unshift({id:Date.now().toString(),name,description});
  saveState();renderProjects();event.target.reset();showToast("¡Proyecto guardado! 🚀");
});
window.addEventListener("hashchange",()=>{const view=location.hash.slice(1);if(["inicio","rutas","retos","proyectos"].includes(view))switchView(view);});
updateStats();renderActivity();renderChallenges();renderProjects();
const initial=location.hash.slice(1);if(["inicio","rutas","retos","proyectos"].includes(initial))switchView(initial);
