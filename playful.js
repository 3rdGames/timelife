'use strict';
// Apresentação original, com avatares vetoriais de CSS e animações acessíveis.
const looks={
 skin:[['Dourada','#efbb8b'],['Clara','#ffd4ae'],['Morena','#be8055'],['Escura','#8b573d'],['Rosada','#f2a99a']],
 hair:[['Castanho','#533625'],['Preto','#252638'],['Loiro','#d99c36'],['Ruivo','#aa4d35'],['Grisalho','#c5c8cf']],
 shirt:[['Azul','#4899fa'],['Coral','#ff776d'],['Verde','#55c9a0'],['Roxo','#896cf5'],['Amarelo','#ffca4c'],['Rosa','#ec83b8'],['Branco','#f3f2f0'],['Preto','#303241'],['Vermelho','#d64054'],['Turquesa','#26aab1'],['Marrom','#946447'],['Lavanda','#bdadeb']]
};
const lookDefaults={skin:0,hair:0,shirt:0,style:'curto',glasses:false};
let lastStageKey='',lastStageAge=-1,sectionSelections={},listSelections={};
function ensurePlayful(l){
 if(!l)return l;
 if(!['familia','completo'].includes(l.audience))l.audience='familia';
 const initial={...lookDefaults,shirt:(String(l.name||'').length%looks.shirt.length),style:l.gender==='Feminino'?'longo':'curto'};
 const source=l.look&&typeof l.look==='object'?l.look:{};
 l.look={...initial};for(const k of ['skin','hair','shirt'])if(Number.isInteger(source[k])&&looks[k][source[k]])l.look[k]=source[k];
 if(['curto','longo','cacheado','careca'].includes(source.style))l.look.style=source.style;
 l.look.glasses=source.glasses===true;
 return l
}
function isFamily(l=s){return l?.audience!=='completo'}
// Recolor original 3D toy renders at runtime, without sending personal data.
const toyFrames=new Map(), toyColors=new Map();
function hexRGB(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function toyFrame(style){if(!toyFrames.has(style))toyFrames.set(style,new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;let cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0);resolve(cx.getImageData(0,0,cv.width,cv.height))};img.onerror=reject;img.src='./assets/toy-'+style+'.webp?v=4.0'}));return toyFrames.get(style)}
async function paintToy(canvas){
 const d=canvas.dataset,key=[d.style,d.skin,d.hair,d.shirt,d.glasses].join(':');
 try{let result=toyColors.get(key);if(!result){
   const base=await toyFrame(d.style), colors=[hexRGB(d.skin),hexRGB(d.hair),hexRGB(d.shirt)];const cv=document.createElement('canvas');cv.width=base.width;cv.height=base.height;const cx=cv.getContext('2d');const img=cx.createImageData(base.width,base.height);img.data.set(base.data);const out=img.data;
   for(let i=0;i<out.length;i+=4){if(!out[i+3])continue;const r=out[i],g=out[i+1],b=out[i+2],high=Math.max(r,g,b),low=Math.min(r,g,b),second=r+g+b-high-low,idx=high===r?0:high===g?1:2,strength=Math.max(0,Math.min(1,(high-second-8)/28));
     if(high<24||!strength)continue;const shade=high/220,light=Math.max(0,(shade-1)*.52);for(let j=0;j<3;j++){const v=colors[idx][j],target=Math.max(0,Math.min(255,v*Math.min(shade,1.06)+(255-v)*light));out[i+j]=out[i+j]*(1-strength)+target*strength}
   }
   cx.putImageData(img,0,0);
   if(d.glasses==='true'){cx.lineWidth=4.5;cx.strokeStyle='#3d3648';cx.beginPath();cx.ellipse(116,118,19,20,-.11,0,Math.PI*2);cx.ellipse(171,122,20,20,-.07,0,Math.PI*2);cx.stroke();cx.beginPath();cx.moveTo(135,119);cx.quadraticCurveTo(144,114,151,121);cx.stroke()}
   result=cv;if(toyColors.size>64)toyColors.clear();toyColors.set(key,result)
 }canvas.width=result.width;canvas.height=result.height;canvas.getContext('2d').drawImage(result,0,0);canvas.classList.add('ready');canvas.parentElement.classList.add('ready');
 }catch{canvas.parentElement.classList.add('failed')}
}
function hydrateToons(){if(typeof document.querySelectorAll!=='function')return;document.querySelectorAll('canvas[data-style]:not(.ready)').forEach(paintToy)}
function toon(l,extra=''){
 ensurePlayful(l);const a=l.age||0,k=l.look,baby=a<4,kid=a>=4&&a<13,senior=a>=65;
 const hair=senior?'#c5c8cf':looks.hair[k.hair][1],mood=l.happiness<35?'sad':l.happiness>76?'happy':'neutral';
 const ageStage=baby?'Bebê':kid?'Criança':a<18?'Adolescente':senior?'Idoso':'Adulto';
 return '<div class="vinyl-wrap '+(baby?'baby':kid?'kid':a<18?'teen':senior?'senior':'grown')+' '+mood+' '+extra+'" role="img" aria-label="Boneco '+ageStage.toLocaleLowerCase('pt-BR')+', '+a+' anos"><span class="vinyl-loading" aria-hidden="true">✨</span><canvas class="vinyl-toy" width="320" height="320" data-style="'+k.style+'" data-skin="'+looks.skin[k.skin][1]+'" data-hair="'+hair+'" data-shirt="'+looks.shirt[k.shirt][1]+'" data-glasses="'+k.glasses+'"></canvas><span class="age-marker" aria-hidden="true">'+(baby?'🍼':kid?'🎒':a<18?'🎧':senior?'🦯':'✨')+' '+ageStage+'</span><span class="age-face" aria-hidden="true"></span></div>'
}
function stageScene(l){
 const stage=l.age<6?'baby':l.age<18?'school':l.age<60?'adult':'senior';
 const celebrating=lastStageKey===l.id&&l.age>lastStageAge;lastStageKey=l.id;lastStageAge=l.age;
 return '<div class="stage toy-stage '+stage+(celebrating?' celebrating':'')+'"><div class="toy-orb"></div><div class="toy-platform"></div><span class="stage-star star-one">✦</span><span class="stage-star star-two">✧</span><span class="stage-star star-three">✦</span><button class="toy-tap" data-act="'+register(avatarForm)+'" aria-label="Personalizar meu boneco">'+toon(l)+'</button><button class="toy-edit" data-act="'+register(avatarForm)+'" aria-label="Editar boneco">🎨</button>'+(celebrating?'<div class="confetti" aria-hidden="true">'+Array.from({length:28},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>':'')+'</div>'
}
function statusChip(ico,label,val,cls){return '<div class="status-chip '+cls+'"><span class="chip-emoji">'+ico+'</span><div><span>'+E(label)+'</span><strong>'+val+'%</strong></div><div class="chip-fill"><i style="width:'+val+'%"></i></div></div>'}
function statDialog(){openDialog('Como você está?','<div class="all-stats">'+[['💚','Saúde',s.health,'green'],['😊','Alegria',s.happiness,'yellow'],['🧠','Inteligência',s.intelligence,'blue'],['✨','Aparência',s.appearance,'pink'],['💪','Condicionamento',s.fitness,'green'],['🤝','Reputação',s.reputation,'purple'],['🌟','Fama',s.fame,'yellow'],['🎨','Talento',s.art,'pink']].map(x=>statusChip(...x)).join('')+'</div>')}
function momentIcon(type){return ({good:'🌟',bad:'🌧️',family:'💗',money:'🪙',school:'📚',work:'💼',info:'💬'}[type]||'💬')}
function momentRows(events){return events.map(ev=>'<div class="moment"><span class="moment-icon '+E(ev.type)+'">'+momentIcon(ev.type)+'</span><div><small>'+ageText(ev.age)+'</small><p>'+E(ev.text)+'</p></div></div>').join('')}
function bigTile(ico,title,sub,fn,cls='purple'){return '<button class="big-tile '+cls+'" data-act="'+register(fn)+'"><span class="tile-icon">'+ico+'</span><div><b>'+E(title)+'</b><small>'+E(sub)+'</small></div><span class="tile-arrow">›</span></button>'}
function menuTile(ico,label,fn,cls='purple'){return '<button class="menu-tile '+cls+'" data-act="'+register(fn)+'"><span class="menu-icon">'+ico+'</span><b>'+E(label)+'</b><span class="menu-arrow">›</span></button>'}
function playfulLife(){
 const primary=s.dead?btn('🌱 Nova vida',newForm,'birthday-btn'):btn('🎂  +1 ano',annual,'birthday-btn');
 const body='<section class="play-home"><div class="player-top"><div><h1>'+E(s.name)+'</h1><p>'+E(phase(s.age))+'</p></div><div class="age-bubble"><strong>'+s.age+'</strong><small>'+(s.age===1?'ano':'anos')+'</small></div></div>'+stageScene(s)+'<div class="birthday-area">'+primary+'</div>'+(s.dead&&s.relations.some(r=>r.type==='Filho(a)'&&r.alive)?btn('🌱 Continuar o legado',legacy,'secondary'):'')+'</section>';
 const stats='<button class="mini-stats stats-touch" data-act="'+register(statDialog)+'" aria-label="Ver todos os atributos"><div class="status-grid">'+statusChip('💚','Saúde',s.health,'green')+statusChip('😊','Alegria',s.happiness,'yellow')+statusChip('🧠','Inteligência',s.intelligence,'blue')+'</div></button>';
 const latest=[...s.log].reverse().find(e=>e.type!=='money')||s.log.at(-1);
 const recent=latest?'<button class="latest-card" data-act="'+register(()=>navigate('diary'))+'"><span class="latest-icon">'+momentIcon(latest.type)+'</span><span class="latest-text"><small>Minha história</small><b>'+E(latest.text)+'</b></span><span class="menu-arrow">›</span></button>':'';
 return body+stats+recent
}
function playfulDiary(){return title('Meu diário','')+panel('Minha história','<div class="diary-list">'+momentRows([...s.log].reverse())+'</div>',s.log.length+' momentos')}
let actionGroupKey='fun';
const actionGroups={
 fun:{name:'Diversão',ico:'🎮',keys:['play','park','game','art','music','photo','garden','cook','festival'],color:'peach'},
 care:{name:'Cuidados',ico:'💚',keys:['health','meditate','exercise','sport','makeover','fashion'],color:'mint'},
 learn:{name:'Estudo e trabalho',ico:'🎒',keys:['study','course','language','content','volunteer'],color:'blue'},
 explore:{name:'Explorar',ico:'🌎',keys:['travel'],color:'purple'}
};
function actionHub(){return title('O que fazer?','')+'<div class="simple-menu">'+Object.entries(actionGroups).map(([key,v])=>menuTile(v.ico,v.name,()=>{actionGroupKey=key;navigate('actiongroup')},v.color).replace('<button ','<button data-guide-group="'+key+'" ')).join('')+'</div>'}
function actionGroupView(){
 const group=actionGroups[actionGroupKey]||actionGroups.fun;
 let options=group.keys.filter(key=>activityData[key]);const rows=options.map(key=>{const [ico,name,desc,cost,min]=activityData[key];return {eligible:s.age>=min,html:card(ico,name,'',()=>runActivity(key),cost?money(cost):'',s.dead||s.age<min||s.cash<cost),locked:card(ico,name,'',()=>runActivity(key),(min?min+'+ anos':'')+(cost?' · '+money(cost):''),s.dead||s.age<min||s.cash<cost)}});
 const ready=rows.filter(r=>r.eligible),later=rows.filter(r=>!r.eligible);
 let extra=actionGroupKey==='fun'?menuTile('🧩','Jogar minijogos',()=>navigate('minigames'),'purple'):actionGroupKey==='learn'?menuTile('🎓','Escola e profissão',()=>navigate('career'),'blue'):actionGroupKey==='explore'?menuTile('🌍','Mundo e viagens',()=>navigate('world'),'purple')+menuTile('🧳','Outras opções',()=>navigate('allactivities'),'peach'):'';
 return '<div class="back-row">'+btn('‹ Voltar',()=>navigate('activities'),'back-btn')+'</div>'+title(group.name,'')+'<div class="simple-menu">'+extra+'</div>'+(ready.length?'<div class="simple-action-grid">'+ready.map(r=>r.html).join('')+'</div>':extra?'':'<div class="empty">Novas ações aparecem conforme você cresce.</div>')+(later.length?'<details class="future-actions"><summary>Quando eu crescer</summary><div class="simple-action-grid">'+later.map(r=>r.locked).join('')+'</div></details>':'')
}
function moreView(){return title('Mais','')+'<div class="simple-menu">'+[
 ['🪙','Meu dinheiro','wealth','yellow'],['🎮','Minijogos','minigames','blue'],['🏆','Conquistas','achievements','purple'],['📔','Meu diário','diary','peach']
 ].map(([i,n,key,cls])=>menuTile(i,n,()=>navigate(key),cls)).join('')+menuTile('🎨','Meu boneco',avatarForm,'pink')+menuTile('🌱','Minhas vidas',livesForm,'mint')+menuTile('⚙️','Configurações',settings,'blue')+'</div>'}
function avatarForm(){
 if(!s)return;ensurePlayful(s);const original=s.look;
 openDialog('Meu personagem','<div class="avatar-preview" id="avatarPreview">'+toon(s)+'</div><form class="form" id="avatarForm"><div class="forms-grid">'+
 [['skin','Tom de pele'],['hair','Cor do cabelo'],['shirt','Roupa']].map(([k,label])=>'<label>'+label+'<select name="'+k+'">'+looks[k].map(([name],i)=>'<option value="'+i+'" '+(i===original[k]?'selected':'')+'>'+E(name)+'</option>').join('')+'</select></label>').join('')+
 '<label>Cabelo<select name="style">'+[['curto','Curto'],['longo','Longo'],['cacheado','Cacheado'],['careca','Sem cabelo']].map(([k,label])=>'<option value="'+k+'" '+(k===original.style?'selected':'')+'>'+label+'</option>').join('')+'</select></label></div><label class="check-line"><input type="checkbox" name="glasses" '+(original.glasses?'checked':'')+'> Usar óculos</label><button class="primary">Salvar meu visual ✓</button></form>');
 const form=$('#avatarForm'),preview=()=>{const d=new FormData(form);const l={...s,look:{skin:Number(d.get('skin')),hair:Number(d.get('hair')),shirt:Number(d.get('shirt')),style:String(d.get('style')),glasses:d.has('glasses')}};$('#avatarPreview').innerHTML=toon(l);hydrateToons();return l.look};
 form.onchange=preview;form.onsubmit=e=>{e.preventDefault();s.look=preview();close();save();render();toast('Seu novo visual está pronto!')}
}
function selectedAudience(){return (s?.audience||db.prefs?.audience)==='completo'?'completo':'familia'}
function setAudience(id){if(!['familia','completo'].includes(id))return;if(s){s.audience=id;if(current==='world'&&isFamily()&&worldSection==='justice')worldSection='special'}else{db.prefs??={};db.prefs.audience=id}save();render();toast('Tipo de história atualizado.')}
function audienceForm(){if(!s)return;openDialog('Tipo de história','<p class="subtitle">Escolha as experiências que deseja encontrar nesta vida. O modo Livre ou História é uma configuração separada.</p><div class="choice-list">'+[
 ['familia','🌈 Família','Foco em amigos, estudo, profissões e aventuras. Oculta dilemas legais para um público mais jovem.'],
 ['completo','🌎 Completo','Inclui as escolhas e consequências ficcionais avançadas, inclusive justiça.']
 ].map(([id,n,d])=>'<button class="choice audience-choice" data-act="'+register(()=>{close();setAudience(id)})+'"><b>'+n+(s.audience===id?' ✓':'')+'</b><small>'+d+'</small></button>').join('')+'</div>')}

const introPanels=[
 {title:'Uma chegada especial!',caption:'Era uma vez uma cegonha que trazia um pequeno bebê, como nos contos de fada. Uma família o espera com carinho. A sua grande aventura está prestes a começar!',alt:'Cegonha de conto de fadas entregando um bebê envolvido em uma manta.',icon:'🍼',pos:'0% 0%',stork:true},
 {title:'Olá, mundo!',caption:'Crie o seu personagem. Você começa no nascimento, com 0 anos. Toque em “+1 ano” para crescer e descobrir novas possibilidades.',alt:'Bebê recém-nascido envolvido em uma manta, recebido pela família.',icon:'👶',pos:'50% 0%'},
 {title:'Aprender e brincar',caption:'Explore Ações: brinque, estude e cuide da sua saúde. No modo História, você tem 5 ações por ano; no modo Livre, elas são ilimitadas.',alt:'Criança com mochila, livros e brinquedos.',icon:'📚',pos:'100% 0%'},
 {title:'Qual caminho escolher?',caption:'Escolha Família para uma aventura leve, com estudo, amizades e profissões. No tipo Completo, aparecem também dilemas avançados, justiça fictícia e consequências mais complexas. Suas decisões afetam a saúde, a felicidade e os relacionamentos.',alt:'Adolescente diante de caminhos diferentes, com amigos e atividades.',icon:'🧭',pos:'0% 100%'},
 {title:'Construa o seu futuro!',caption:'Quando crescer, escolha uma profissão, ganhe salário, invista, compre carros e imóveis. Alugue propriedades, gerencie empresas e conquiste seus objetivos.',alt:'Adulto ao lado de uma casa, carro, moedas e itens de trabalho.',icon:'🏡',pos:'50% 100%'},
 {title:'Sua vida, sua história!',caption:'Não existe uma única maneira de vencer. Colecione conquistas, viva experiências e, se quiser, continue o legado com a próxima geração. Seu progresso é salvo neste aparelho.',alt:'Pessoa idosa compartilhando um momento feliz com a família e uma criança.',icon:'🏆',pos:'100% 100%'}
];
function showIntro(start=true,index=0,fromHome=false){
 const panel=introPanels[index],last=index===introPanels.length-1,done=()=>start?playfulNewForm():fromHome?close():settings();
 openDialog('O começo de uma vida','<section class="intro-comic" aria-label="História em quadrinhos: como jogar">'+
 '<div class="intro-progress" aria-label="Quadro '+(index+1)+' de '+introPanels.length+'">'+introPanels.map((_,i)=>'<span class="'+(i<=index?'filled':'')+'"></span>').join('')+'<small>'+(index+1)+' / '+introPanels.length+'</small></div>'+
 '<div class="intro-picture'+(panel.stork?' intro-stork':'')+'" role="img" aria-label="'+E(panel.alt)+'" style="--comic-position:'+panel.pos+'"><span class="intro-picture-fallback" aria-hidden="true">'+panel.icon+'</span></div>'+
 '<div class="intro-caption" aria-live="polite"><h3>'+E(panel.title)+'</h3><p>'+E(panel.caption)+'</p></div>'+
 '<div class="intro-controls"><button type="button" id="introPrev" class="secondary" '+(index===0?'disabled':'')+'>← Voltar</button><button type="button" id="introNext" class="primary">'+(last?(start?'Criar personagem ✨':fromHome?'Voltar ao jogo':'Voltar aos ajustes'):'Próximo →')+'</button></div>'+
 '<button type="button" id="introSkip" class="text-button">'+(start?'Pular introdução':'Fechar história')+'</button></section>',!s&&start);
 $('#introPrev').onclick=()=>{if(index>0)showIntro(start,index-1,fromHome)};
 $('#introNext').onclick=()=>{if(last)done();else showIntro(start,index+1,fromHome)};
 $('#introSkip').onclick=done;
}

function playfulNewForm(){const generated=person();const example={name:generated,gender:'Masculino',age:0,happiness:90,look:{skin:0,hair:0,shirt:0,style:'curto',glasses:false}};
 openDialog('Vamos começar!','<div class="new-life-preview">'+toon(example)+'</div><form id="newForm" class="form playful-form"><label>Nome do personagem<div class="name-input"><input name="name" maxlength="60" value="'+E(generated)+'" required><button id="randomName" type="button" class="mini-btn" aria-label="Sortear nome">🎲</button></div></label><label>Tipo de história<select name="audience"><option value="familia" '+(selectedAudience()==='familia'?'selected':'')+'>🌈 Família — divertido para todos</option><option value="completo" '+(selectedAudience()==='completo'?'selected':'')+'>🌎 Completo — experiências avançadas</option></select></label><details class="setup-options"><summary>🎨 Personalizar mais detalhes</summary><div class="forms-grid"><label>Gênero<select name="gender"><option>Masculino</option><option>Feminino</option><option>Não binário</option></select></label><label>Origem familiar<select name="origin"><option value="simples">Humilde</option><option value="media" selected>Classe média</option><option value="rica">Abastada</option></select></label></div><label>Cidade natal<select name="city">'+cities.map(c=>'<option>'+E(c)+'</option>').join('')+'</select></label><label>Modo de jogo<select name="mode"><option value="realista">História — 5 ações por ano</option><option value="livre">Livre — ações ilimitadas</option></select></label></details><button class="primary start-btn">Viver minha história! ✨</button></form>'+(!s?'<div class="restore-row">'+btn('Restaurar uma vida salva',importBackup,'text-button')+'</div>':''),!s);
 $('#randomName').onclick=()=>{const input=$('#newForm').querySelector('input[name="name"]');input.value=person()};
 $('#newForm').onsubmit=e=>{e.preventDefault();let opts=Object.fromEntries(new FormData(e.target));opts.name=opts.name.trim();if(!opts.name)return;close();createLife(opts)}
}
function attachPlayfulUI(){
 if(typeof document.createElement!=='function')return;
 const wallet=$('#topWallet');if(wallet){wallet.hidden=!s||s.age<10;wallet.textContent=s?'🪙 '+money(s.cash):'';wallet.onclick=()=>{if(s)navigate('wealth')}}
 hydrateToons();if(!s)return;
 const main=$('#main');if(!main||['life','more','diary','activities','actiongroup','wealth','investments','homes','vehicles','businessplus','minigames'].includes(current))return;
 const scope=current==='world'?'world:'+worldSection:current;
 const panels=Array.from(main.querySelectorAll(':scope > .panel'));
 if(panels.length>1){
   let selected=sectionSelections[scope]||0;if(selected>=panels.length)selected=0;
   const switcher=document.createElement('div');switcher.className='section-switcher';switcher.setAttribute('aria-label','Escolher categoria');
   const setSection=index=>{sectionSelections[scope]=index;panels.forEach((p,i)=>{p.hidden=i!==index});Array.from(switcher.children).forEach((b,i)=>{b.classList.toggle('selected',i===index);b.setAttribute('aria-pressed',String(i===index))})};
   panels.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.className='section-chip';b.textContent=p.querySelector('h2')?.textContent||('Categoria '+(i+1));b.onclick=()=>setSection(i);switcher.append(b)});
   panels[0].before(switcher);setSection(selected)
 }
 // Listas grandes começam pequenas; pesquisa por nome e expansão sob demanda.
 for(const [n,listEl] of Array.from(main.querySelectorAll('.list,.cards')).entries()){
   const rows=Array.from(listEl.children).filter(e=>e.classList.contains('list-item')||e.classList.contains('action'));if(rows.length<8)continue;
   if(listEl.classList.contains('cards')){rows.sort((a,b)=>Number(a.disabled)-Number(b.disabled));rows.forEach(r=>listEl.append(r))}
   const key=scope+':'+n,prev=listSelections[key]||{query:'',limit:4};
   const filter=document.createElement('div');filter.className='list-search';
   const input=document.createElement('input');input.type='search';input.placeholder='Buscar opção…';input.setAttribute('aria-label','Buscar nesta lista');input.value=prev.query;
   filter.append(input);listEl.before(filter);
   const expand=document.createElement('button');expand.type='button';expand.className='secondary show-more';listEl.after(expand);
   const refresh=()=>{const q=input.value.trim().toLocaleLowerCase('pt-BR');const matches=rows.filter(r=>r.textContent.toLocaleLowerCase('pt-BR').includes(q));rows.forEach(r=>r.hidden=true);matches.slice(0,prev.limit).forEach(r=>r.hidden=false);expand.hidden=matches.length<=prev.limit;expand.textContent='Ver mais '+Math.min(4,Math.max(0,matches.length-prev.limit))+' opções ↓';listSelections[key]={query:input.value,limit:prev.limit}};
   input.addEventListener('input',()=>{prev.limit=4;refresh()});expand.onclick=()=>{prev.limit+=4;refresh()};refresh()
 }
}
