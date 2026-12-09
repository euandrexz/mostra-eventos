const key = 'mcr.portal-tabatinga.v1';
const topics = ['Notícias locais','Eventos','Esportes'];
const seed = {
  stories: [
    {id:'rio', title:'Um sábado às margens do Solimões', category:'Notícias locais', city:'Tabatinga', body:'O movimento das embarcações inspira esta reportagem ilustrativa sobre a vida à beira do rio. Na orla, uma manhã pode reunir quem chega de viagem, quem trabalha no porto e quem passeia em família.\n\nNesta edição demonstrativa, a redação acompanha esses encontros e convida o leitor a explorar a programação cultural da fronteira.'},
    {id:'som', title:'Uma programação para ouvir os sons da fronteira', category:'Eventos', city:'Letícia', body:'Nesta pauta fictícia, uma mostra reúne ritmos e instrumentos de músicos da região. A programação inclui apresentações curtas e uma conversa aberta sobre o repertório de cada grupo.'},
    {id:'quadra', title:'Na quadra, o encontro entre bairros', category:'Esportes', city:'Tabatinga', body:'A reportagem demonstrativa acompanha o treino de equipes de futsal. Entre um jogo e outro, os participantes trocam experiências e organizam a próxima rodada.'}
  ],
  events:[
    {id:'feira', title:'Feira de arte da fronteira', city:'Tabatinga', date:'2026-12-12', time:'09:00', place:'Praça da Orla', body:'Artesanato, música e oficinas na programação fictícia da feira.'},
    {id:'mostra', title:'Mostra de música regional', city:'Letícia', date:'2026-12-13', time:'16:00', place:'Espaço Cultural', body:'Encontro ilustrativo de artistas da região com apresentações acústicas.'}
  ], saved:[], topics:['Notícias locais'], alerts:[{id:'boletim',topic:'Notícias locais',target:'noticia/rio',text:'Leia a edição especial sobre a vida às margens do Solimões.'}], views:0, clicks:0
};
let memory = structuredClone(seed);
function read(){try{return JSON.parse(localStorage.getItem(key)) || memory}catch{return memory}}
function save(s){memory=s;try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
const esc = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const route=()=>location.hash.slice(1)||'noticias';
const main=document.querySelector('main');
let filter='Todas', timer;
function notice(msg){const node=document.querySelector('#notice');node.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>node.textContent='',3200)}
const link=(url,label)=>`<a href="#${esc(url)}">${esc(label)}</a>`;
const dateText=d=>new Intl.DateTimeFormat('pt-BR',{day:'numeric',month:'long',year:'numeric'}).format(new Date(d+'T12:00:00'));
function entry(item,type){return `<article class="entry"><span class="meta">${esc(item.city)} · ${type==='evento'?esc(dateText(item.date)+' às '+item.time):esc(item.category)}</span><h3>${link(type+'/'+item.id,item.title)}</h3>${type==='evento'?'<span>'+esc(item.place)+'</span>':''}</article>`}
function listing(s){
 const [lead,...rest]=s.stories;
 return `<h1>Notícias da fronteira</h1><section class="lead"><div><span class="meta">${esc(lead.category)} · ${esc(lead.city)}</span><h2>${link('noticia/'+lead.id,lead.title)}</h2><a class="button" href="#noticia/${lead.id}">Ler matéria</a></div><img src="rio.webp" alt="Imagem ilustrativa de uma embarcação na paisagem amazônica"></section><div class="grid"><section><h2>Últimas notícias</h2>${rest.map(i=>entry(i,'noticia')).join('')}</section><section><h2>Na agenda</h2>${ordered(s).slice(0,2).map(i=>entry(i,'evento')).join('')}<p>${link('agenda','Ver toda a agenda')}</p></section></div>`;
}
const ordered=s=>[...s.events].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
function agenda(s){
 const cities=['Todas',...new Set(s.events.map(i=>i.city))];
 return `<h1>Agenda da fronteira</h1><p>Programação fictícia para explorar a demonstração.</p><div class="tools">${cities.map(c=>`<button class="secondary" data-city="${esc(c)}" aria-pressed="${filter===c}">${esc(c)}</button>`).join('')}</div>${ordered(s).filter(e=>filter==='Todas'||e.city===filter).map(i=>entry(i,'evento')).join('')}<aside class="box" id="sponsor"><span class="tag">Publicidade demonstrativa</span><h2>Ateliê das Águas</h2><p>Conheça o trabalho de um expositor fictício da feira.</p><a class="button" href="#parceiro">Conhecer expositor</a></aside>`;
}
function alerts(s){const inbox=s.alerts.filter(a=>s.topics.includes(a.topic));return `<h1>Alertas</h1><h2>Assuntos que acompanho</h2><p>Escolha quais avisos aparecem nesta caixa de entrada simulada.</p><div class="tools">${topics.map(t=>`<button class="secondary" data-topic="${t}" aria-pressed="${s.topics.includes(t)}">${t}</button>`).join('')}</div><h2>Avisos da redação</h2>${inbox.map(a=>`<article class="entry"><span class="meta">${esc(a.topic)}</span><h3>${link(a.target,a.text)}</h3></article>`).join('')||'<p>Nenhum aviso para os assuntos selecionados.</p>'}`;}
const field=(label,name,type='text')=>`<label>${label}<input type="${type}" name="${name}" maxlength="120" required></label>`;
const options=arr=>arr.map(v=>`<option>${esc(v)}</option>`).join('');
function panel(s){
 const targets=[...s.stories.map(i=>['noticia/'+i.id,i.title]),...s.events.map(i=>['evento/'+i.id,i.title])];
 return `<h1>Painel do Portal</h1><p>Publique conteúdo e experimente o resultado no ambiente do leitor.</p><div class="grid"><section>
 <form class="box" data-form="story"><h2>Publicar notícia</h2>${field('Título','title')}${field('Cidade','city')}<label>Editoria<select name="category">${options(topics)}</select></label><label>Texto da matéria<textarea name="body" required maxlength="5000"></textarea></label><button>Publicar notícia</button></form>
 <form class="box" data-form="event"><h2>Cadastrar evento</h2>${field('Nome do evento','title')}${field('Cidade','city')}${field('Local','place')}${field('Data','date','date')}${field('Hora local','time','time')}${field('Descrição','body')}<button>Publicar evento</button></form></section><section>
 <form class="box" data-form="alert"><h2>Enviar alerta</h2><label>Assunto<select name="topic">${options(topics)}</select></label><label>Destino<select name="target">${targets.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></label>${field('Mensagem','text')}<button name="intent" value="preview" class="secondary">Prévia</button> <button name="intent" value="send">Enviar alerta</button><p id="preview" role="status"></p></form>
 <section class="box"><h2>Campanha da agenda</h2><p>Ateliê das Águas · Campanha fictícia</p><p><b>${s.views}</b> visualizações do destaque<br><b>${s.clicks}</b> cliques em Conhecer expositor</p><small>Contagem desta simulação no navegador.</small></section></section></div>`;
}
function find(s,path){const [type,id]=path.split('/');return (type==='noticia'?s.stories:type==='evento'?s.events:[]).find(i=>i.id===id)}
function detail(s,path){const i=find(s,path);if(!i)return '<h1>Conteúdo indisponível</h1>'+link('noticias','Voltar às notícias');const event=path.startsWith('evento/');return `<article class="read"><p>${link(event?'agenda':'noticias',event?'← Agenda':'← Notícias')}</p><span class="meta">${esc(i.city)} · ${event?'Agenda':esc(i.category)}</span><h1>${esc(i.title)}</h1><p class="tag">${event?esc(dateText(i.date)+' · '+i.time+' · '+i.place):'Redação demonstrativa · Conteúdo fictício'}</p><p>${esc(i.body)}</p><button data-bookmark aria-pressed="${s.saved.includes(path)}">${s.saved.includes(path)?'Remover dos salvos':'Salvar para depois'}</button></article>`;}
let observer, counted=false;
function render(){
 const s=read(), path=route();observer?.disconnect();
 if(path==='noticias')main.innerHTML=listing(s);
 else if(path==='agenda')main.innerHTML=agenda(s);
 else if(path==='alertas')main.innerHTML=alerts(s);
 else if(path==='painel')main.innerHTML=panel(s);
 else if(path==='parceiro')main.innerHTML='<h1>Ateliê das Águas</h1><p>Expositor fictício de cerâmica e artesanato regional. Este é o destino ilustrativo do anúncio da agenda.</p>'+link('agenda','Voltar à agenda');
 else if(path==='salvos')main.innerHTML='<h1>Salvos</h1>'+(s.saved.map(p=>find(s,p)?entry(find(s,p),p.split('/')[0]):'').join('')||'<p>Abra uma notícia ou um evento e toque em “Salvar para depois”.</p>');
 else main.innerHTML=detail(s,path);
 document.querySelectorAll('nav a,.panel-link').forEach(a=>{if(a.hash==='#'+path)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const ad=document.querySelector('#sponsor');if(ad&&!counted){observer=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!counted){counted=true;const latest=read();latest.views++;save(latest);observer.disconnect()}},{threshold:.5});observer.observe(ad)}
}
main.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;const s=read();
 if(b.matches('#sponsor a')){s.clicks++;save(s);return}
 if(b.dataset.city){filter=b.dataset.city;render();return}
 if(b.dataset.topic){const t=b.dataset.topic;s.topics=s.topics.includes(t)?s.topics.filter(x=>x!==t):[...s.topics,t];save(s);render();notice('Preferências atualizadas.');return}
 if(b.hasAttribute('data-bookmark')){const p=route();s.saved=s.saved.includes(p)?s.saved.filter(x=>x!==p):[...s.saved,p];save(s);render();notice('Lista de salvos atualizada.')}
});
main.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target, data=Object.fromEntries(new FormData(f));for(const k in data)data[k]=data[k].trim();
 if(Object.values(data).some(v=>!v)){notice('Preencha todos os campos.');return}
 if(e.submitter?.value==='preview'){document.querySelector('#preview').textContent=data.topic+' · '+data.text+' → '+f.elements.target.selectedOptions[0].textContent;return}
 const s=read();data.id=crypto.randomUUID();const kind=f.dataset.form;
 if(kind==='story')s.stories.unshift(data);
 if(kind==='event')s.events.push(data);
 if(kind==='alert')s.alerts.unshift(data);
 save(s);render();notice(kind==='alert'?'Alerta enviado aos leitores do assunto.':kind==='event'?'Evento publicado na agenda.':'Notícia publicada no início.');
});
window.addEventListener('hashchange',()=>{counted=false;render();window.scrollTo(0,0);main.focus({preventScroll:true})});
window.addEventListener('storage',e=>{if(e.key===key&&route()!=='painel')render()});
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
