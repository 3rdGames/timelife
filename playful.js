'use strict';
// Apresentação original, com avatares vetoriais de CSS e animações acessíveis.
const looks={
 skin:[['Dourada','#efbb8b'],['Clara','#ffd4ae'],['Morena','#be8055'],['Escura','#8b573d'],['Rosada','#f2a99a']],
 hair:[['Castanho','#533625'],['Preto','#252638'],['Loiro','#d99c36'],['Ruivo','#aa4d35'],['Grisalho','#c5c8cf']],
 shirt:[['Azul','#4899fa'],['Coral','#ff776d'],['Verde','#55c9a0'],['Roxo','#896cf5'],['Amarelo','#ffca4c'],['Rosa','#ec83b8']]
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
function toon(l,extra=''){
 ensurePlayful(l);const a=l.age||0,k=l.look;const baby=a<4,kid=a>=4&&a<13,senior=a>=65;
 let hair=senior?'#bec3cc':looks.hair[k.hair][1];const style=baby?'curto':k.style;
 const mood=l.happiness<35?'sad':l.happiness>76?'happy':'neutral';
 const styles='--skin:'+looks.skin[k.skin][1]+';--hair:'+hair+';--shirt:'+looks.shirt[k.shirt][1];
 return '<div class="toon-wrap '+(baby?'baby':kid?'kid':senior?'senior':'grown')+' '+extra+'" role="img" aria-label="Personagem animado"><div class="toon '+mood+' '+style+'" style="'+styles+'"><div class="toon-shadow"></div><div class="toon-hair-back"></div><div class="toon-arm left"></div><div class="toon-arm right"></div><div class="toon-legs"><i></i><i></i></div><div class="toon-body"><i class="shirt-star">✦</i></div><div class="toon-neck"></div><div class="toon-ear left"></div><div class="toon-ear right"></div><div class="toon-head"><div class="toon-hair"><i></i><i></i><i></i></div><div class="toon-brows"><i></i><i></i></div><div class="toon-eyes"><i></i><i></i></div>'+(k.glasses?'<div class="toon-glasses"><i></i><i></i></div>':'')+'<div class="toon-nose"></div><div class="toon-cheeks"><i></i><i></i></div><div class="toon-mouth"></div></div></div></div>'
}
function stageScene(l){
 const stage=l.age<6?'baby':l.age<18?'school':l.age<60?'adult':'senior';
 const badge=stage==='baby'?'🌱 Descobrindo o mundo':stage==='school'?'🎒 Tempo de aprender':stage==='adult'?'🌎 O mundo é seu':'🌻 Colhendo memórias';
 const place=stage==='school'?'📚':stage==='adult'?'🏡':stage==='senior'?'🌼':'🧸';
 const celebrating=lastStageKey===l.id&&l.age>lastStageAge;
 lastStageKey=l.id;lastStageAge=l.age;
 return '<div class="stage '+stage+(celebrating?' celebrating':'')+'"><div class="stage-sun"></div><div class="cloud cloud-one"></div><div class="cloud cloud-two"></div><div class="stage-hill hill-one"></div><div class="stage-hill hill-two"></div><div class="stage-lawn"></div><span class="stage-prop prop-one">'+place+'</span><span class="stage-prop prop-two">'+(stage==='adult'?'🌳':stage==='school'?'🏫':'🌷')+'</span><span class="stage-badge">'+E(badge)+'</span><div class="stage-character">'+toon(l)+'</div><span class="stage-star star-one">✦</span><span class="stage-star star-two">✧</span><span class="stage-star star-three">✦</span>'+(celebrating?'<div class="confetti" aria-hidden="true">'+Array.from({length:18},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>':'')+'</div>'
}
function statusChip(ico,label,val,cls){return '<div class="status-chip '+cls+'"><span class="chip-emoji">'+ico+'</span><div><span>'+E(label)+'</span><strong>'+val+'%</strong></div><div class="chip-fill"><i style="width:'+val+'%"></i></div></div>'}
function statDialog(){openDialog('Como você está?','<div class="all-stats">'+[['💚','Saúde',s.health,'green'],['😊','Alegria',s.happiness,'yellow'],['🧠','Inteligência',s.intelligence,'blue'],['✨','Aparência',s.appearance,'pink'],['💪','Condicionamento',s.fitness,'green'],['🤝','Reputação',s.reputation,'purple'],['🌟','Fama',s.fame,'yellow'],['🎨','Talento',s.art,'pink']].map(x=>statusChip(...x)).join('')+'</div>')}
function momentIcon(type){return ({good:'🌟',bad:'🌧️',family:'💗',money:'🪙',school:'📚',work:'💼',info:'💬'}[type]||'💬')}
function momentRows(events){return events.map(ev=>'<div class="moment"><span class="moment-icon '+E(ev.type)+'">'+momentIcon(ev.type)+'</span><div><small>'+ageText(ev.age)+'</small><p>'+E(ev.text)+'</p></div></div>').join('')}
function bigTile(ico,title,sub,fn,cls='purple'){return '<button class="big-tile '+cls+'" data-act="'+register(fn)+'"><span class="tile-icon">'+ico+'</span><div><b>'+E(title)+'</b><small>'+E(sub)+'</small></div><span class="tile-arrow">›</span></button>'}
function playfulLife(){
 const age=ageText(s.age),short=s.name.split(' ')[0];
 const primary=s.dead?btn('🌱 Começar outra vida',newForm,'birthday-btn'):btn('🎂 Fazer aniversário  +1 ano',annual,'birthday-btn');
 const body='<section class="play-home"><div class="player-top"><div><span class="hello">Olá, '+E(short)+'!</span><h1>'+E(s.name)+'</h1><p>📍 '+E(s.city)+'</p></div><div class="age-bubble"><strong>'+s.age+'</strong><small>'+(s.age===1?'ano':'anos')+'</small></div></div>'+stageScene(s)+'<div class="birthday-area">'+primary+(s.dead?'<p class="tiny-note">Sua história ficou guardada.</p>':'<p class="tiny-note">'+(s.mode==='livre'?'✨ Modo livre':Math.max(0,5-s.yearActions)+' ações restantes neste ano')+'</p>')+'</div>'+(s.dead&&s.relations.some(r=>r.type==='Filho(a)'&&r.alive)?btn('🌱 Continuar o legado',legacy,'secondary'):'')+'</section>';
 const stats='<section class="mini-stats"><div class="status-grid">'+statusChip('💚','Saúde',s.health,'green')+statusChip('😊','Alegria',s.happiness,'yellow')+statusChip('🧠','Inteligência',s.intelligence,'blue')+'</div>'+btn('Todos os atributos ›',statDialog,'text-button')+'</section>';
 let tiles=s.dead?[bigTile('📔','Diário da vida','Revisite sua história',()=>navigate('diary'),'peach'),bigTile('🏆','Conquistas','Veja suas vitórias',()=>navigate('achievements'),'purple')]:
 [bigTile('🎈','O que fazer?','Escolha uma diversão',()=>navigate('activities'),'peach'),bigTile('💗','Pessoas','Amigos e família',()=>navigate('relationships'),'mint'),bigTile(s.age<18?'🎒':'💼',s.age<18?'Aprender':'Carreira',s.age<18?'Escola e talentos':'Seu futuro profissional',()=>navigate('career'),'blue'),bigTile('🌍','Explorar','Descubra novos caminhos',()=>navigate('world'),'purple')];
 const actions='<section class="home-actions"><h2>'+(s.dead?'Minhas lembranças':'O que vamos fazer?')+'</h2><div class="tile-grid">'+tiles.join('')+'</div></section>';
 const recent='<section class="moments-card"><div class="section-head"><h2>Meus momentos</h2>'+btn('Ver diário ›',()=>navigate('diary'),'text-button')+'</div>'+momentRows([...s.log].reverse().slice(0,3))+'</section>';
 return body+stats+actions+recent
}
function playfulDiary(){return title('Meu diário','Cada momento faz parte de quem você é.')+panel('Minha história','<div class="diary-list">'+momentRows([...s.log].reverse())+'</div>',s.log.length+' momentos')}
function moreView(){return title('Mais diversão','Escolha outra parte da sua história.')+'<div class="tile-grid more-grid">'+[
 ['💼','Carreira','Estudo e profissões','career','blue'],['🪙','Patrimônio','Dinheiro, bens e negócios','wealth','yellow'],['🏆','Conquistas','Colecione seus troféus','achievements','purple'],['📔','Meu diário','Relembre a sua vida','diary','peach']
 ].map(([i,n,d,key,cls])=>bigTile(i,n,d,()=>navigate(key),cls)).join('')+bigTile('🎨','Meu personagem','Mude o visual',avatarForm,'pink')+bigTile('🌱','Minhas vidas','Crie ou continue outra história',livesForm,'mint')+bigTile('⚙️','Configurações','Temas, modos e backup',settings,'blue')+'</div>'}
function avatarForm(){
 if(!s)return;ensurePlayful(s);const original=s.look;
 openDialog('Meu personagem','<div class="avatar-preview" id="avatarPreview">'+toon(s)+'</div><form class="form" id="avatarForm"><div class="forms-grid">'+
 [['skin','Tom de pele'],['hair','Cor do cabelo'],['shirt','Roupa']].map(([k,label])=>'<label>'+label+'<select name="'+k+'">'+looks[k].map(([name],i)=>'<option value="'+i+'" '+(i===original[k]?'selected':'')+'>'+E(name)+'</option>').join('')+'</select></label>').join('')+
 '<label>Cabelo<select name="style">'+[['curto','Curto'],['longo','Longo'],['cacheado','Cacheado'],['careca','Sem cabelo']].map(([k,label])=>'<option value="'+k+'" '+(k===original.style?'selected':'')+'>'+label+'</option>').join('')+'</select></label></div><label class="check-line"><input type="checkbox" name="glasses" '+(original.glasses?'checked':'')+'> Usar óculos</label><button class="primary">Salvar meu visual ✓</button></form>');
 const form=$('#avatarForm'),preview=()=>{const d=new FormData(form);const l={...s,look:{skin:Number(d.get('skin')),hair:Number(d.get('hair')),shirt:Number(d.get('shirt')),style:String(d.get('style')),glasses:d.has('glasses')}};$('#avatarPreview').innerHTML=toon(l);return l.look};
 form.onchange=preview;form.onsubmit=e=>{e.preventDefault();s.look=preview();close();save();render();toast('Seu novo visual está pronto!')}
}
function audienceForm(){if(!s)return;openDialog('Tipo de história','<p class="subtitle">Escolha as experiências que deseja encontrar nesta vida. O modo Livre ou História é uma configuração separada.</p><div class="choice-list">'+[
 ['familia','🌈 Família','Foco em amigos, estudo, profissões e aventuras. Oculta dilemas legais para um público mais jovem.'],
 ['completo','🌎 Completo','Inclui as escolhas e consequências ficcionais avançadas, inclusive justiça.']
 ].map(([id,n,d])=>'<button class="choice audience-choice" data-act="'+register(()=>{s.audience=id;close();save();if(current==='world'&&isFamily()&&worldSection==='justice')worldSection='special';render();toast('Tipo de história atualizado.')})+'"><b>'+n+(s.audience===id?' ✓':'')+'</b><small>'+d+'</small></button>').join('')+'</div>')}
function playfulNewForm(){const generated=person();const example={name:generated,gender:'Masculino',age:0,happiness:90,look:{skin:0,hair:0,shirt:0,style:'curto',glasses:false}};
 openDialog('Vamos começar!','<div class="new-life-preview">'+toon(example)+'</div><form id="newForm" class="form playful-form"><label>Nome do personagem<div class="name-input"><input name="name" maxlength="60" value="'+E(generated)+'" required><button id="randomName" type="button" class="mini-btn" aria-label="Sortear nome">🎲</button></div></label><label>Tipo de história<select name="audience"><option value="familia" selected>🌈 Família — divertido para todos</option><option value="completo">🌎 Completo — experiências avançadas</option></select></label><details class="setup-options"><summary>🎨 Personalizar mais detalhes</summary><div class="forms-grid"><label>Gênero<select name="gender"><option>Masculino</option><option>Feminino</option><option>Não binário</option></select></label><label>Origem familiar<select name="origin"><option value="simples">Humilde</option><option value="media" selected>Classe média</option><option value="rica">Abastada</option></select></label></div><label>Cidade natal<select name="city">'+cities.map(c=>'<option>'+E(c)+'</option>').join('')+'</select></label><label>Modo de jogo<select name="mode"><option value="realista">História — 5 ações por ano</option><option value="livre">Livre — ações ilimitadas</option></select></label></details><button class="primary start-btn">Viver minha história! ✨</button></form>'+(!s?'<div class="restore-row">'+btn('Restaurar uma vida salva',importBackup,'text-button')+'</div>':''),!s);
 $('#randomName').onclick=()=>{const input=$('#newForm').querySelector('input[name="name"]');input.value=person()};
 $('#newForm').onsubmit=e=>{e.preventDefault();let opts=Object.fromEntries(new FormData(e.target));opts.name=opts.name.trim();if(!opts.name)return;close();createLife(opts)}
}
function attachPlayfulUI(){
 if(typeof document.createElement!=='function')return;
 const wallet=$('#topWallet');if(wallet){wallet.hidden=!s;wallet.textContent=s?'🪙 '+money(s.cash):''}
 if(!s)return;
 const main=$('#main');if(!main||current==='life'||current==='more'||current==='diary')return;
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
   const key=scope+':'+n,prev=listSelections[key]||{query:'',limit:6};
   const filter=document.createElement('div');filter.className='list-search';
   const input=document.createElement('input');input.type='search';input.placeholder='Buscar opção…';input.setAttribute('aria-label','Buscar nesta lista');input.value=prev.query;
   filter.append(input);listEl.before(filter);
   const expand=document.createElement('button');expand.type='button';expand.className='secondary show-more';listEl.after(expand);
   const refresh=()=>{const q=input.value.trim().toLocaleLowerCase('pt-BR');const matches=rows.filter(r=>r.textContent.toLocaleLowerCase('pt-BR').includes(q));rows.forEach(r=>r.hidden=true);matches.slice(0,prev.limit).forEach(r=>r.hidden=false);expand.hidden=matches.length<=prev.limit;expand.textContent='Ver mais '+Math.min(6,Math.max(0,matches.length-prev.limit))+' opções ↓';listSelections[key]={query:input.value,limit:prev.limit}};
   input.addEventListener('input',()=>{prev.limit=6;refresh()});expand.onclick=()=>{prev.limit+=6;refresh()};refresh()
 }
}
