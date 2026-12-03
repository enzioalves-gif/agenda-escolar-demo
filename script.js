const $ = (s) => document.querySelector(s);
const today = new Date(); today.setHours(0,0,0,0);
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const formatDate = value => new Date(value+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short'});
const dateLong = today.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
$('#todayLabel').textContent = dateLong.toUpperCase();
$('#dateChip').textContent = today.toLocaleDateString('pt-BR',{day:'2-digit',month:'long',year:'numeric'});
const sample = [
 {id:1,title:'Revisar conteúdo de Matemática',category:'Estudo',date:iso(new Date(today.getFullYear(),today.getMonth(),today.getDate()+1)),description:'Revisar os exercícios do capítulo.',done:false},
 {id:2,title:'Entregar atividade de Português',category:'Tarefa',date:iso(new Date(today.getFullYear(),today.getMonth(),today.getDate()+2)),description:'Finalizar as questões do livro.',done:false},
 {id:3,title:'Trabalho de Ciências',category:'Trabalho',date:iso(new Date(today.getFullYear(),today.getMonth(),today.getDate()+4)),description:'Organizar a pesquisa e os slides.',done:false},
 {id:4,title:'Estudar para avaliação de História',category:'Prova',date:iso(new Date(today.getFullYear(),today.getMonth(),today.getDate()-1)),description:'Rever as anotações da aula.',done:true}
];
let tasks = JSON.parse(localStorage.getItem('agendaEscolarTasks') || 'null') || sample;
let currentView = 'inicio';
function save(){localStorage.setItem('agendaEscolarTasks',JSON.stringify(tasks));render();}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function counts(){
 const pending=tasks.filter(t=>!t.done), done=tasks.filter(t=>t.done);
 $('#totalCount').textContent=tasks.length;$('#pendingCount').textContent=pending.length;$('#doneCount').textContent=done.length;
 $('#todayCount').textContent=pending.filter(t=>t.date===iso(today)).length;
 const pct=tasks.length?Math.round(done.length/tasks.length*100):0;
 $('#progressPercent').textContent=pct+'%';$('#progressBar').style.width=pct+'%';
 $('#progressCaption').textContent=tasks.length?`${done.length} de ${tasks.length} atividades concluídas. Continue assim!`:'Adicione sua primeira atividade para acompanhar seu progresso.';
}
function itemMarkup(t){
 const overdue=!t.done && t.date<iso(today);
 return `<div class="activity-item">
  <button class="task-check ${t.done?'done':''}" data-done="${t.id}" title="${t.done?'Marcar como pendente':'Marcar como concluída'}">${t.done?'✓':''}</button>
  <div class="task-info"><strong class="${t.done?'finished':''}">${escapeHtml(t.title)}</strong><small>${escapeHtml(t.description||'Sem observações')}</small><span class="category ${t.category}">${escapeHtml(t.category)}</span></div>
  <div class="task-date"><b>${t.done?'Concluída':overdue?'Atrasada':formatDate(t.date)}</b>${t.done?'':overdue?'Verificar prazo':'Prazo de entrega'}</div>
  <div class="task-actions"><button class="icon-btn" data-delete="${t.id}" title="Excluir atividade">×</button></div>
 </div>`;
}
function render(){
 counts();
 const pending=tasks.filter(t=>!t.done).sort((a,b)=>a.date.localeCompare(b.date));
 $('#upcomingList').innerHTML=pending.length?pending.slice(0,4).map(itemMarkup).join(''):'<div class="empty-state"><b>Tudo em dia!</b>Você não tem atividades pendentes.</div>';
 let list=currentView==='concluidas'?tasks.filter(t=>t.done):tasks.filter(t=>!t.done);
 const query=($('#searchInput')?.value||'').toLowerCase(), cat=$('#categoryFilter')?.value||'';
 if(query)list=list.filter(t=>(t.title+' '+t.description).toLowerCase().includes(query));
 if(cat)list=list.filter(t=>t.category===cat);
 list.sort((a,b)=>a.date.localeCompare(b.date));
 $('#allTasksList').innerHTML=list.length?list.map(itemMarkup).join(''):'<div class="empty-state"><b>Nenhuma atividade encontrada.</b>Experimente mudar os filtros ou cadastrar uma nova atividade.</div>';
}
function showView(view){
 currentView=view;
 const home=view==='inicio';$('#dashboardView').classList.toggle('hidden',!home);$('#tasksView').classList.toggle('hidden',home);
 $('#pageTitle').textContent=home?'Bom dia! 👋':view==='concluidas'?'Suas conquistas ✓':'Todas as atividades';
 $('#pageSubtitle').textContent=home?'Veja o que precisa da sua atenção e organize sua semana.':view==='concluidas'?'Veja tudo o que você já realizou.':'Acompanhe seus compromissos em um só lugar.';
 $('#listTitle').textContent=view==='concluidas'?'Atividades concluídas':'Minhas atividades';
 document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 render();
}
document.querySelectorAll('.nav-link').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
$('#seeAll').addEventListener('click',()=>showView('tarefas'));
function openModal(){$('#modalBackdrop').classList.remove('hidden');$('#taskDate').value=iso(today);$('#taskTitle').focus();}
function closeModal(){$('#modalBackdrop').classList.add('hidden');$('#taskForm').reset();}
$('#openModal').addEventListener('click',openModal);$('#closeModal').addEventListener('click',closeModal);$('#cancelModal').addEventListener('click',closeModal);
$('#modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal();});
$('#taskForm').addEventListener('submit',e=>{
 e.preventDefault();const data=new FormData(e.currentTarget);
 tasks.push({id:Date.now(),title:data.get('title').trim(),category:data.get('category'),date:data.get('date'),description:data.get('description').trim(),done:false});
 save();closeModal();showToast('Atividade adicionada à sua agenda!');
});
document.addEventListener('click',e=>{
 const done=e.target.closest('[data-done]');if(done){const t=tasks.find(x=>x.id==done.dataset.done);t.done=!t.done;save();showToast(t.done?'Atividade concluída!':'Atividade voltou para pendentes.');}
 const del=e.target.closest('[data-delete]');if(del){tasks=tasks.filter(x=>x.id!=del.dataset.delete);save();showToast('Atividade excluída.');}
});
$('#searchInput').addEventListener('input',render);$('#categoryFilter').addEventListener('change',render);
let toastTimer;function showToast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300);}
render();
