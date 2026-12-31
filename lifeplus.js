'use strict';
// TimeLife 5.0: simulação local, sem dados enviados a serviços externos.
const genderNames={
 'Feminino':['Ana','Camila','Eloá','Gabriela','Isabela','Lara','Nina','Paula','Sofia','Valentina','Mariana','Beatriz','Luiza','Helena','Júlia','Lívia','Alice','Clara'],
 'Masculino':['Bruno','Davi','Felipe','Henrique','João','Mateus','Otávio','Rafael','Thiago','Yuri','Pedro','Cauã','Ícaro','Miguel','Lucas','Gabriel','Daniel','Arthur'],
 'Não binário':['Alex','Noah','Ariel','Dani','Sam','Charlie','Ravi','Sky']
};
const datingOptions=['Feminino','Masculino','Não binário','Qualquer gênero'];
const funds=[
 {id:'reserva',icon:'🏦',name:'Reserva remunerada',risk:'Estável · 5% a 8% ao ano',range:[5,8]},
 {id:'fundos',icon:'📊',name:'Carteira diversificada',risk:'Moderado · −8% a +17% ao ano',range:[-8,17]},
 {id:'acoes',icon:'📈',name:'Ações de empresas',risk:'Alto · −24% a +32% ao ano',range:[-24,32]}
];
const financeDefaults=()=>({income:0,expenses:0,salary:0,rent:0,business:0,returns:0,savings:0});
const safeAmount=(v,max=1e12)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.round(v))):0;
const isHome=a=>a.index>=0&&a.index<6;
const isVehicle=a=>a.index>=6&&a.index<=15;
const roadVehicle=a=>[6,7,8,9,11,12].includes(a.index);
const fairRent=a=>Math.max(200,Math.round(a.value*.005/50)*50);
function upgradePlus(l){
 if(!l)return l;
 if(!l.portfolio||typeof l.portfolio!=='object'||Array.isArray(l.portfolio))l.portfolio={reserva:0,fundos:safeAmount(l.investments),acoes:0};
 for(const f of funds)l.portfolio[f.id]=safeAmount(l.portfolio[f.id]);
 l.investments=funds.reduce((n,f)=>n+l.portfolio[f.id],0);
 if(!l.finance||typeof l.finance!=='object')l.finance=financeDefaults();
 for(const k of Object.keys(financeDefaults()))if(!Number.isFinite(l.finance[k]))l.finance[k]=0;
 if(!datingOptions.includes(l.datingPreference))l.datingPreference='Qualquer gênero';
 for(const r of l.relations||[]){if(!genderNames[r.gender]){const first=String(r.name||'').split(' ')[0];r.gender=r.type==='Mãe'?'Feminino':r.type==='Pai'?'Masculino':Object.keys(genderNames).find(g=>genderNames[g].includes(first))||'Não informado';}}
 for(const a of l.assets||[]){
   a.condition=Number.isFinite(a.condition)?clamp(Math.round(a.condition)):100;
   if(isHome(a)){a.rentEnabled=a.rentEnabled===true;a.rentPrice=safeAmount(a.rentPrice)||fairRent(a);a.tenant=typeof a.tenant==='string'?a.tenant.slice(0,80):'';a.rentMonths=safeAmount(a.rentMonths,12);a.rentTotal=safeAmount(a.rentTotal);a.lastRent=safeAmount(a.lastRent);}
   if(isVehicle(a))a.trips=safeAmount(a.trips,1000000);
 }
 l.rentLifetime=safeAmount(l.rentLifetime);l.gamesWon=safeAmount(l.gamesWon,1000000);l.gamesPlayed=safeAmount(l.gamesPlayed,1000000);l.lastGameAge=Number.isInteger(l.lastGameAge)?l.lastGameAge:-1;
 l.freelanceAge=Number.isInteger(l.freelanceAge)?l.freelanceAge:-1;
 l.lastRaiseAge=Number.isInteger(l.lastRaiseAge)?l.lastRaiseAge:-1;
 l.marketYear=Number.isFinite(l.marketYear)?clamp(l.marketYear,-100,100):0;
 return l;
}
function syncInvestments(l=s){l.investments=funds.reduce((n,f)=>n+l.portfolio[f.id],0)}
function plusInvestmentAnnual(l=s){
 let result=0;
 l.marketYear=rand(-5,5);
 for(const f of funds){
   const balance=l.portfolio[f.id];if(!balance)continue;
   const rate=clamp(rand(...f.range)+(f.id==='reserva'?0:l.marketYear),...f.range);
   const change=Math.round(balance*rate/100);
   l.portfolio[f.id]=Math.max(0,balance+change);result+=change;
   log(f.name+': '+(rate>=0?'+':'')+rate+'% ('+money(change)+').',change>=0?'money':'bad');
 }
 syncInvestments(l);return result;
}
function plusRentalAnnual(l=s){
 let rent=0,expenses=0;
 for(const a of l.assets){if(!isHome(a))continue;
   a.lastRent=0;a.rentMonths=0;
   if(!a.rentEnabled){a.tenant='';continue;}
   const ratio=a.rentPrice/fairRent(a);
   const chance=clamp(98-Math.max(0,ratio-1)*85-(100-a.condition)*.75,5,98);
   if(Math.random()*100<chance){
     if(!a.tenant)a.tenant=person();
     a.rentMonths=rand(Math.max(3,Math.round(9-(Math.max(0,ratio-1)*4))),12);
     a.lastRent=a.rentPrice*a.rentMonths;
     a.rentTotal+=a.lastRent;rent+=a.lastRent;
     expenses+=Math.round(a.lastRent*.08);
     a.condition=clamp(a.condition-rand(3,9));
     log(a.name+': '+a.rentMonths+' meses alugado, receita de '+money(a.lastRent)+'.','money');
   }else{a.tenant='';log(a.name+' ficou desocupado neste ano.','info');}
 }
 l.rentLifetime+=rent;return {rent,expenses};
}
function namedPerson(gender){const g=genderNames[gender]?gender:pick(Object.keys(genderNames));return pick(genderNames[g])+' '+pick(surnames)}
function plusMeet(type){
 const romance=type==='Namoro', min=romance?18:6;
 if(romance&&s.relations.some(r=>r.alive&&['Namoro','Cônjuge'].includes(r.type)))return toast('Você já tem um relacionamento.');
 if(!available(0,min))return;
 if(!romance)return peopleCandidates(type,'Qualquer gênero');
 openDialog('Quem você quer conhecer?','<p class="subtitle">Escolha quem deseja encontrar. Você pode mudar essa preferência a qualquer momento.</p>'+cards(datingOptions.map((g,i)=>card(['👩','👨','🧑','💗'][i],['Mulheres','Homens','Pessoas não binárias','Qualquer pessoa'][i],s.datingPreference===g?'Última preferência':'',()=>{s.datingPreference=g;save();peopleCandidates(type,g)}))));
}
function peopleCandidates(type,preference){
 const romance=type==='Namoro',min=romance?18:6;
 if(!available(0,min))return;
 const hobbies=['Música','Esportes','Viagens','Arte','Tecnologia','Leitura','Culinária','Cinema'];
 const genders=genderNames[preference]?[preference]:Object.keys(genderNames);
 const names=new Set(), candidates=[];
 for(let i=0;i<4;i++){
   const gender=pick(genders),age=Math.max(min,Math.min(114,s.age+rand(-3,3)));
   let name=namedPerson(gender);for(let attempt=0;names.has(name)&&attempt<10;attempt++)name=namedPerson(gender);if(names.has(name))name=genderNames[gender][i]+' '+surnames[i];names.add(name);
   candidates.push({name,gender,age,hobby:pick(hobbies),bond:rand(48,76)});
 }
 openDialog(romance?'Encontre alguém':'Novas amizades','<p class="subtitle">Escolha uma pessoa para conhecer melhor.</p>'+list(candidates.map(c=>row(c.gender==='Feminino'?'👩':c.gender==='Masculino'?'👨':'🧑',c.name,c.gender+' · '+ageText(c.age)+' · '+c.hobby,btn(romance?'Encontro':'Amizade',()=>{
   if(romance&&s.relations.some(r=>r.alive&&['Namoro','Cônjuge'].includes(r.type)))return toast('Você já tem um relacionamento.');
   close();perform({minAge:min,delta:{happiness:romance?7:4},text:'Conheci '+c.name+' e começamos '+(romance?'a namorar.':'uma amizade.'),extra:()=>s.relations.push({...relationship(type,c.name,c.age,c.bond),gender:c.gender,hobby:c.hobby})});
 }))))+btn('Ver outras pessoas',()=>peopleCandidates(type,preference),'secondary')+(romance?btn('Alterar preferência',()=>plusMeet(type),'secondary'):'')); 
}
function moneyFormPlus(kind,id){
 if(!available(0,18,false))return;
 const f=funds.find(x=>x.id===id);
 if(!f)return;
 const deposit=kind==='invest',max=deposit?s.cash:s.portfolio[id],label=deposit?'Aplicar':'Resgatar';
 openDialog(label+' · '+f.name,'<p class="subtitle">Disponível: '+money(max)+'</p><form class="form" id="plusAmount"><label>Valor em reais<input name="amount" type="number" min="1" max="'+Math.max(1,max)+'" value="'+Math.max(1,Math.min(max,1000))+'" required></label><button class="primary" '+(!max?'disabled':'')+'>'+label+'</button></form>');
 $('#plusAmount').onsubmit=e=>{e.preventDefault();let n=Number(new FormData(e.target).get('amount'));if(!Number.isSafeInteger(n)||n<=0||n>max||n>(deposit?s.cash:s.portfolio[id]))return toast('Valor inválido.');if(!available(0,18,false))return;close();s.cash+=deposit?-n:n;s.portfolio[id]+=deposit?n:-n;syncInvestments();finalize(label+' em '+f.name+': '+money(n)+'.','money')};
}
function assetDetail(id){
 const a=s.assets.find(x=>x.id===id);if(!a)return;
 const home=isHome(a),vehicle=isVehicle(a),repair=Math.max(100,Math.round(a.value*.015));
 const control=(label,fn,disabled=false)=>btn(label,fn,'secondary',disabled||s.dead);
 const canManage=s.age>=18&&!s.dead;
 const details=home?worldStats([['Condição',a.condition+'%'],['Aluguel mensal',money(a.rentPrice)],['Inquilino',a.tenant||'Sem inquilino'],['Último ano',money(a.lastRent)],['Total recebido',money(a.rentTotal)],['Meses alugados',a.rentMonths+'/12']])+control(a.rentEnabled?'Retirar do aluguel':'Colocar para alugar',()=>{close();perform({minAge:18,uses:false,text:a.rentEnabled?'Retirei '+a.name+' do aluguel.':'Anunciei '+a.name+' para alugar.',extra:()=>{a.rentEnabled=!a.rentEnabled;if(!a.rentEnabled){a.tenant='';a.rentMonths=0;}}})},!canManage)+control('Definir preço do aluguel',()=>rentPriceForm(id),!canManage)+control('Reformar · '+money(repair),()=>{close();perform({minAge:18,cost:repair,uses:false,text:'Reformei '+a.name+'.',extra:()=>a.condition=clamp(a.condition+30)})},!canManage||a.condition>=100||s.cash<repair):vehicle?worldStats([['Condição',a.condition+'%'],['Passeios',a.trips]])+control('Usar veículo',()=>{if(roadVehicle(a)&&!s.license)return toast('Tire sua habilitação em Ações → Explorar.');if(a.condition<15)return toast('Faça manutenção antes de usar.');close();perform({minAge:18,delta:{happiness:8},text:'Aproveitei um passeio com '+a.name+'.',extra:()=>{a.trips++;a.condition=clamp(a.condition-4)}})},!canManage)+control('Fazer manutenção · '+money(repair),()=>{close();perform({minAge:18,cost:repair,uses:false,text:'Fiz a manutenção de '+a.name+'.',extra:()=>a.condition=clamp(a.condition+35)})},!canManage||a.condition>=100||s.cash<repair):'';
 openDialog(a.name,'<div class="money-total">'+money(a.value)+'</div>'+details+control('Vender por '+money(a.value),()=>{close();confirmAction('Vender '+a.name+'?','Você receberá o valor atual do bem.',()=>{if(!s.assets.includes(a))return;perform({minAge:18,uses:false,text:'Vendi '+a.name+'.',type:'money',extra:()=>{s.cash+=a.value;s.assets=s.assets.filter(x=>x.id!==a.id)}})})},!canManage));
}
function rentPriceForm(id){
 const a=s.assets.find(x=>x.id===id&&isHome(x));if(!a||!available(0,18,false))return;
 const fair=fairRent(a),max=Math.max(200,fair*3);
 openDialog('Definir aluguel','<p class="subtitle">Referência do mercado fictício: '+money(fair)+'/mês. Preços maiores tendem a reduzir a ocupação.</p><form class="form" id="rentForm"><label>Aluguel por mês (R$)<input type="number" name="price" min="100" max="'+max+'" value="'+Math.min(max,a.rentPrice)+'" required></label><button class="primary">Salvar preço</button></form>');
 $('#rentForm').onsubmit=e=>{e.preventDefault();const n=Number(new FormData(e.target).get('price'));if(!Number.isSafeInteger(n)||n<100||n>max||!available(0,18,false))return toast('Valor inválido.');a.rentPrice=n;close();finalize('Ajustei o aluguel de '+a.name+' para '+money(n)+' por mês.','money')};
}
function plusWealth(){
 const locked=s.dead||s.age<18;
 const summary=worldStats([['Saldo',money(s.cash)],['Patrimônio',money(net())],['Investido',money(s.investments)],['Dívidas',money(s.debt)]]);
 const cashflow=worldStats([['Receita anual',money(s.finance.income)],['Despesas anuais',money(s.finance.expenses)],['Aluguéis recebidos',money(s.finance.rent)],['Resultado das aplicações',money(s.finance.returns)],['Lucro da empresa',money(s.finance.business)],['Resultado do ano',money(s.finance.savings)]]);
 const menu='<div class="simple-menu">'+[
 ['💼','Profissão e salário','career','blue'],['📈','Investimentos','investments','mint'],['🏘️','Imóveis e aluguéis','homes','purple'],['🚘','Veículos e garagem','vehicles','peach'],['🏪','Minha empresa','businessplus','pink']
 ].map(([ico,n,k,c])=>menuTile(ico,n,()=>navigate(k),c)).join('')+'</div>';
 return title('Meu dinheiro','')+'<section class="panel"><h2>Minha carteira</h2>'+summary+'</section>'+menu+'<section class="panel"><h2>Último ano</h2>'+cashflow+'</section><section class="panel"><h2>Dívidas e crédito</h2>'+cards([card('🧾','Pagar dívida','',()=>transact('debt'),'18+ anos',locked||!s.debt),card('🏦','Crédito fictício','Empréstimo de R$ 20.000',()=>perform({minAge:18,uses:false,text:'Solicitei crédito de R$ 20.000.',type:'money',extra:()=>{s.cash+=20000;s.debt+=20000}}),'Dívida + R$ 20.000',locked)])+'</section><p class="muted">Economia simulada. Nenhum dinheiro real.</p>';
}
function financePageTitle(name){return '<div class="back-row">'+btn('‹ Meu dinheiro',()=>navigate('wealth'),'back-btn')+'</div>'+title(name,'')}
function investmentsView(){
 let blocked=s.dead||s.age<18;
 return financePageTitle('Investimentos')+'<div class="panel"><div class="money-total">'+money(s.investments)+'</div>'+worldStats([['Saldo',money(s.cash)],['Último rendimento',money(s.finance.returns)]])+'</div>'+funds.map(f=>'<section class="panel"><div class="section-head"><h2>'+f.icon+' '+E(f.name)+'</h2></div><p class="muted">'+E(f.risk)+'</p><div class="money-total">'+money(s.portfolio[f.id])+'</div><div class="inline">'+btn('Aplicar',()=>moneyFormPlus('invest',f.id),'primary',blocked||!s.cash)+btn('Resgatar',()=>moneyFormPlus('withdraw',f.id),'secondary',blocked||!s.portfolio[f.id])+'</div></section>').join('')+'<p class="muted">Rendimentos fictícios compostos a cada ano; carteiras variáveis podem perder valor. As faixas indicam o intervalo total simulado.</p>';
}
function purchaseAsset(i){
 const p=property[i];if(!p)return;
 confirmAction('Comprar '+p[0]+'?','O valor de '+money(p[1])+' será descontado do seu saldo.',()=>buy(i));
}
function assetsView(homes){
 const filter=homes?isHome:a=>!isHome(a);
 const own=s.assets.filter(filter),market=property.map((p,i)=>({p,i})).filter(({i})=>homes?i<6:i>=6);
 return financePageTitle(homes?'Imóveis e aluguéis':'Veículos e lazer')+panel(homes?'Meus imóveis':'Minha garagem e bens',own.length?list(own.map(a=>row(property[a.index][2],a.name,money(a.value)+(isHome(a)?' · '+(a.rentEnabled?'Anunciado: '+money(a.rentPrice)+'/mês':'Não alugado'):' · '+a.condition+'% de condição'),btn('Gerenciar',()=>assetDetail(a.id))))):empty(homes?'Você ainda não comprou imóveis.':'Você ainda não comprou veículos ou bens.'))+panel(homes?'Comprar imóvel':'Comprar veículo ou bem',list(market.map(({p,i})=>row(p[2],p[0],money(p[1]),btn('Comprar',()=>purchaseAsset(i),'mini-btn',s.dead||s.age<18||s.cash<p[1])))))+(homes?'<p class="muted">Aluguéis são recebidos ao avançar o ano, conforme ocupação, preço e conservação.</p>':'');
}
function businessPlusView(){
 return financePageTitle('Minha empresa')+'<section class="panel">'+(s.business?'<h2>'+E(s.business.name)+'</h2>'+worldStats([['Valor',money(s.business.value)],['Último lucro',money(s.business.lastProfit)],['Clientes',s.business.customers],['Equipe',s.business.team]])+btn('Gerenciar negócio',businessForm,'primary',s.dead):'<h2>Abra sua empresa</h2><p class="muted">Escolha um ramo, contrate equipe, melhore produtos e receba os resultados no próximo ano.</p>'+btn('Ver negócios disponíveis',businessForm,'primary',s.dead||s.age<18))+'</section>';
}
function freelance(){
 if(!available(0,14))return;
 if(s.freelanceAge===s.age)return toast('Você já realizou um trabalho extra neste ano.');
 const reward=Math.round((500+s.intelligence*25+s.reputation*15)*(1+rand(0,5)/10));
 perform({minAge:14,delta:{happiness:-2,reputation:2},text:'Fiz um trabalho extra e recebi '+money(reward)+'.',type:'money',extra:()=>{s.cash+=reward;s.freelanceAge=s.age}});
}
function requestRaise(){
 if(!s.job||!available(0,14))return;
 if(s.lastRaiseAge===s.age)return toast('Você já conversou sobre salário neste ano.');
 const approved=s.job.performance>=65&&Math.random()*100<clamp(s.job.performance-10+(s.job.years*3),25,95);
 perform({minAge:14,delta:{happiness:approved?7:-2},text:approved?'Consegui um aumento de 12% no salário!':'Meu pedido de aumento não foi aprovado desta vez.',type:approved?'good':'info',extra:()=>{s.lastRaiseAge=s.age;if(approved){s.job.salary=Math.round(s.job.salary*1.12);s.promotions++}}});
}
// Diretor de narrativa adaptativo: avalia o estado e escolhe eventos elegíveis.
// As escolhas permanecem jogáveis sem rede e seus resultados alteram o estado.
const narrativePlus=[
 {id:'plus_raise',min:14,max:75,title:'Reconhecimento no trabalho',description:'Seu trabalho chamou a atenção da chefia. Como você reage?',when:l=>!!l.job,weight:l=>l.job.performance>70?6:2,choices:[['Assumir mais responsabilidade',{reputation:5,health:-3},'Aceitei novas responsabilidades.',l=>{if(l.job)l.job.performance=clamp(l.job.performance+18)}],['Pedir uma revisão salarial',{happiness:4},'Conversei sobre meu salário.',l=>{if(l.job&&l.job.performance>=55){l.job.salary=Math.round(l.job.salary*1.08);l.promotions++;log('Recebi um aumento de 8%.','work')}else log('O reajuste ficou para outra ocasião.','info')}],['Priorizar o descanso',{health:5,happiness:3},'Priorizei meu bem-estar.']]},
 {id:'plus_tenant',min:18,max:114,title:'Um pedido do inquilino',description:'Um inquilino solicita uma melhoria no imóvel. O que você faz?',when:l=>l.assets.some(a=>isHome(a)&&a.rentEnabled&&a.tenant),weight:()=>6,choices:[['Reformar por R$ 800',{cash:-800,reputation:4},'Atendi ao pedido do inquilino.',l=>{const a=l.assets.find(a=>isHome(a)&&a.tenant);if(a)a.condition=clamp(a.condition+18)}],['Combinar melhorias para depois',{happiness:-2},'Negociei um novo prazo.'],['Não aceitar',{reputation:-5},'O inquilino decidiu sair.',l=>{const a=l.assets.find(a=>isHome(a)&&a.tenant);if(a){a.tenant='';a.rentEnabled=false}}]]},
 {id:'plus_partner',min:18,max:114,title:'Planos a dois',description:'Seu relacionamento precisa de um momento de atenção. O que vocês fazem?',when:l=>l.relations.some(r=>r.alive&&['Namoro','Cônjuge'].includes(r.type)),weight:l=>l.relations.some(r=>r.alive&&['Namoro','Cônjuge'].includes(r.type)&&r.bond<55)?8:3,choices:[['Planejar tempo juntos',{happiness:7},'Reservei tempo para meu relacionamento.',l=>{const r=l.relations.find(r=>r.alive&&['Namoro','Cônjuge'].includes(r.type));if(r)r.bond=clamp(r.bond+15)}],['Focar em outras prioridades',{happiness:-3},'Adiei nossos planos.',l=>{const r=l.relations.find(r=>r.alive&&['Namoro','Cônjuge'].includes(r.type));if(r)r.bond=clamp(r.bond-10)}]]},
 {id:'plus_business',min:18,max:114,title:'Um novo desafio na empresa',description:'Clientes sugeriram mudanças. Sua empresa pode crescer ou perder oportunidades.',when:l=>!!l.business,weight:()=>6,choices:[['Melhorar o produto por R$ 1.200',{cash:-1200},'Investi na qualidade da empresa.',l=>{if(l.business)l.business.quality=clamp(l.business.quality+15)}],['Ouvir clientes e planejar',{intelligence:3},'Estudei os comentários dos clientes.',l=>{if(l.business)l.business.marketing=clamp(l.business.marketing+6)}],['Manter como está',{happiness:1},'Mantive o negócio sem mudanças.',l=>{if(l.business)l.business.customers=Math.max(10,Math.round(l.business.customers*.9))}]]},
 {id:'plus_family',min:18,max:114,title:'Uma tarde em família',description:'Um filho quer passar mais tempo com você, mas sua rotina está cheia.',when:l=>l.relations.some(r=>r.alive&&r.type==='Filho(a)'),weight:()=>5,choices:[['Reservar um dia para a família',{happiness:8},'Passei tempo com meus filhos.',l=>{for(const r of l.relations.filter(r=>r.alive&&r.type==='Filho(a)'))r.bond=clamp(r.bond+10)}],['Organizar a agenda para outro dia',{happiness:1},'Combinei um dia diferente.']]},
 {id:'plus_debt',min:18,max:114,title:'Organizando as contas',description:'As despesas estão pesando. Uma decisão pode melhorar seu próximo ano.',when:l=>l.debt>0,weight:l=>l.cash<2000?8:4,choices:[['Renegociar as contas',{intelligence:3,happiness:4},'Renegociei minhas dívidas fictícias.',l=>{l.debt=Math.round(l.debt*.96)}],['Rever os gastos',{happiness:-2},'Escolhi um padrão de vida econômico.',l=>{l.homeStyle='econômico'}]]},
 {id:'plus_study',min:6,max:17,title:'Uma chance na escola',description:'A escola abriu vagas para um projeto especial.',when:()=>true,weight:l=>l.schoolGrade<60?6:3,choices:[['Dedicar tempo ao projeto',{intelligence:7},'Melhorei minhas notas com o projeto.',l=>{l.schoolGrade=clamp(l.schoolGrade+10)}],['Escolher uma atividade criativa',{art:9,happiness:4},'Explorei a criatividade.']]},
 {id:'plus_transport',min:18,max:114,title:'Revisão do veículo',description:'Seu veículo precisa de atenção. A manutenção pode evitar problemas futuros.',when:l=>l.assets.some(a=>isVehicle(a)&&a.condition<80),weight:()=>5,choices:[['Fazer revisão por R$ 500',{cash:-500},'Cuidei do meu veículo.',l=>{const a=l.assets.find(a=>isVehicle(a)&&a.condition<80);if(a)a.condition=clamp(a.condition+20)}],['Adiar manutenção',{happiness:-3},'Adiei a manutenção.',l=>{const a=l.assets.find(a=>isVehicle(a)&&a.condition<80);if(a)a.condition=clamp(a.condition-10)}]]}
];
function chooseNarrative(l,all){
 if(l.justice.sentence)return null;
 const eligible=all.filter(e=>l.age>=e.min&&l.age<=e.max&&!l.choiceHistory.slice(-5).includes(e.id)&&(!e.when||e.when(l)));
 if(!eligible.length||Math.random()>.65)return null;
 const weights=eligible.map(e=>e.weight?e.weight(l):1),total=weights.reduce((a,b)=>a+b,0);
 let draw=Math.random()*total;for(let i=0;i<eligible.length;i++){draw-=weights[i];if(draw<0)return eligible[i].id;}return eligible.at(-1).id;
}
function eventCostOk(delta,l=s){return !(delta.cash<0&&l.cash<-delta.cash)}
const plusChallenges=[
 ['firstcar','Chave na mão','Compre seu primeiro veículo terrestre.','🚘',l=>l.assets.some(roadVehicle)],
 ['landlord','Primeiro aluguel','Receba algum aluguel.','🏘️',l=>l.rentLifetime>0],
 ['rental100k','Renda de imóveis','Receba R$ 100 mil em aluguéis.','🔑',l=>l.rentLifetime>=100000],
 ['portfolio50k','Investidor','Acumule R$ 50 mil em investimentos.','📈',l=>l.investments>=50000],
 ['businessprofit','Negócio lucrativo','Tenha lucro anual acima de R$ 50 mil.','🏪',l=>(l.business?.lastProfit||0)>=50000],
 ['game3','Craque dos desafios','Vença três minijogos.','🎮',l=>l.gamesWon>=3],
 ['diversify','Carteira diversificada','Tenha saldo nos três investimentos.','💼',l=>funds.every(f=>l.portfolio[f.id]>0)],
 ['estate3','Colecionador de imóveis','Possua três imóveis.','🏙️',l=>l.assets.filter(isHome).length>=3]
];
function minigamesView(){
 return title('Minijogos','')+'<section class="panel">'+worldStats([['Partidas',s.gamesPlayed],['Vitórias',s.gamesWon]])+'</section><div class="simple-menu">'+menuTile('🧠','Desafio de matemática',()=>startGame('math'),'blue')+menuTile('🧩','Memória de símbolos',()=>startGame('memory'),'purple')+menuTile('⚽','Desafio esportivo',()=>startGame('sport'),'mint')+'</div><p class="muted">Ganhe atributos e alegria. Uma partida conta como ação no modo História; sem apostas ou dinheiro real.</p>';
}
function startGame(kind){
 if(!available(0,6))return;
 const owner=s.id,age=s.age;
 if(s.lastGameAge===age&&s.mode!=='livre')return toast('Você já jogou neste ano. Avance o tempo para jogar novamente.');
 const state={round:0,score:0,done:false},symbols=['🌞','🍀','⭐','🌙','🍎','🎈','🐱','🌈'];
 function finish(){
   if(state.done||s.id!==owner||s.age!==age)return;state.done=true;close();
   const win=state.score>=2;
   perform({minAge:6,delta:{happiness:win?10:4,[kind==='sport'?'fitness':'intelligence']:win?7:2},text:'Joguei um minijogo: '+state.score+'/3 acertos.',extra:()=>{s.gamesPlayed++;if(win)s.gamesWon++;s.lastGameAge=age}});
   toast(win?'🏆 Vitória! '+state.score+'/3 acertos.':'Você conseguiu '+state.score+'/3 acertos!');
 }
 function round(){
   if(state.done||s.id!==owner||s.age!==age)return;
   if(state.round===3)return finish();
   const token=state.round;
   let prompt,answers,correct;
   if(kind==='math'){
      let a=rand(2,12),b=rand(1,10);correct=a+b;prompt='Quanto é '+a+' + '+b+'?';answers=[correct,correct+2,correct-1,correct+4];
   }else if(kind==='memory'){
      const seq=Array.from({length:4},()=>pick(symbols)),index=rand(1,4);correct=seq[index-1];answers=[correct,...symbols.filter(x=>x!==correct).sort(()=>Math.random()-.5).slice(0,3)];
      const options=[...answers].sort(()=>Math.random()-.5);openDialog('Memória · '+(token+1)+'/3','<p class="subtitle">Memorize a sequência, depois toque em continuar.</p><div class="plus-game-sequence">'+seq.join(' ')+'</div>'+btn('Continuar',()=>{if(state.done||state.round!==token)return;openDialog('Memória · '+(token+1)+'/3','<p class="subtitle">Qual era o símbolo na posição '+index+'?</p>'+cards(options.map(x=>card(x,x,'',()=>answer(x,correct,token)))) )},'primary'));return;
   }else{
      answers=['Esquerda','Centro','Direita'];correct=pick(answers);const blocked=answers.filter(x=>x!==correct);prompt='A defesa bloqueou '+blocked.join(' e ')+'. Qual direção ficou livre?';
   }
   openDialog((kind==='math'?'Matemática':'Esporte')+' · '+(token+1)+'/3','<p class="subtitle">'+E(prompt)+'</p>'+cards([...answers].sort(()=>Math.random()-.5).map(x=>card(kind==='sport'?'⚽':'🔢',String(x),'',()=>answer(x,correct,token)))));
 }
 function answer(answer,correct,token){if(state.done||state.round!==token)return;if(answer===correct)state.score++;state.round++;round()}
 round();
}
function wardrobeShop(){
 if(!available(300,12))return;
 openDialog('Loja de roupas','<p class="subtitle">Escolha uma nova cor de roupa para seu boneco.</p>'+cards(looks.shirt.map(([name,hex],i)=>card('<span class="plus-swatch" style="background:'+hex+'"></span>',name,'',()=>{
   close();perform({cost:300,minAge:12,delta:{appearance:12,happiness:6},text:'Comprei uma roupa '+name.toLowerCase()+'.',extra:()=>{s.look.shirt=i}});
 },money(300)))));
}
function eventDescription(ev,l=s){
 if(ev.id==='plus_raise'&&l.job)return 'Na sua profissão de '+l.job.title+', seu desempenho está em '+l.job.performance+'%. A chefia quer conversar sobre seu futuro.';
 if(ev.id==='plus_tenant'){const a=l.assets.find(a=>isHome(a)&&a.rentEnabled&&a.tenant);if(a)return a.tenant+', inquilino de '+a.name+', pede melhorias. A conservação está em '+a.condition+'%.'}
 if(ev.id==='plus_partner'){const r=l.relations.find(r=>r.alive&&['Namoro','Cônjuge'].includes(r.type));if(r)return r.name+' quer conversar sobre os planos de vocês. O vínculo está em '+r.bond+'%.'}
 if(ev.id==='plus_business'&&l.business)return 'Clientes de '+l.business.name+' pedem melhorias. A qualidade está em '+l.business.quality+'%.';
 if(ev.id==='plus_debt')return 'Sua dívida atual é de '+money(l.debt)+'. Como você quer reorganizar sua vida financeira?';
 if(ev.id==='plus_family'){const r=l.relations.find(r=>r.alive&&r.type==='Filho(a)');if(r)return r.name+' tem '+ageText(r.age)+' e quer passar mais tempo com você.'}
 if(ev.id==='plus_transport'){const a=l.assets.find(a=>isVehicle(a)&&a.condition<80);if(a)return 'Seu bem '+a.name+' está com '+a.condition+'% de conservação; uma revisão pode ajudar.'}
 return ev.description;
}
