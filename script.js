
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = arr => arr[rand(0, arr.length - 1)];
const NS = 'http://www.w3.org/2000/svg';
const COLORS = { critico: 'var(--red)', aviso: 'var(--yellow)', bloqueado: 'var(--green)' };
const root = document.documentElement;
let fontPct = 100;
const setFont = v => { fontPct = Math.min(150, Math.max(80, v)); root.style.fontSize = fontPct + '%'; };
$('#btn-font-up').onclick = () => setFont(fontPct + 10);
$('#btn-font-down').onclick = () => setFont(fontPct - 10);
$('#btn-font-reset').onclick = () => setFont(100);
$('#btn-contrast').onclick = e => {
  const on = root.classList.toggle('inverted');
  e.currentTarget.setAttribute('aria-pressed', on);
};


let demoAccount = null;
let currentAnalyst = 'Administrador';
function showScreen(name) {
  $('#welcome-screen').hidden = name !== 'welcome';
  $('#login-screen').hidden = name !== 'login';
  $('#signup-screen').hidden = name !== 'signup';
  $('#app').hidden = name !== 'app';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
$('#btn-open-login').onclick = () => showScreen('login');
$('#btn-open-login-bottom').onclick = () => showScreen('login');
$('#btn-back-welcome').onclick = e => { e.preventDefault(); showScreen('welcome'); };
$('#btn-open-signup').onclick = () => { $('#signup-msg').textContent = ''; showScreen('signup'); };
$('#btn-back-login').onclick = e => { e.preventDefault(); showScreen('login'); };

$('#signup-form').onsubmit = e => {
  e.preventDefault();
  const name = $('#signup-name').value.trim();
  const email = $('#signup-email').value.trim().toLowerCase();
  const password = $('#signup-pass').value;
  const msg = $('#signup-msg');
  if (!name || !email || password.length < 6) {
    msg.textContent = 'Confira os dados. A senha precisa ter pelo menos 6 caracteres.';
    return;
  }
  if (demoAccount && demoAccount.email === email) {
    msg.textContent = 'Já existe uma conta com este e-mail nesta sessão.';
    return;
  }
  demoAccount = { name, email, password };
  $('#user').value = email;
  $('#pass').value = '';
  $('#login-msg').textContent = 'Conta criada nesta sessão. Agora entre com seus dados.';
  showScreen('login');
};

let monitoringStarted = false;
$('#login-form').onsubmit = e => {
  e.preventDefault();
  const user = $('#user').value.trim();
  const pass = $('#pass').value;
  const demoLogin = user.toLowerCase() === 'admin' && pass === 'soc@2026';
  const createdLogin = demoAccount && user.toLowerCase() === demoAccount.email && pass === demoAccount.password;
  if (!demoLogin && !createdLogin) {
    $('#login-msg').textContent = 'Credenciais inválidas. Confira os dados ou crie uma conta.';
    return;
  }
  currentAnalyst = demoLogin ? 'Administrador' : demoAccount.name;
  $('#analyst-greeting').textContent = 'Analista: ' + currentAnalyst;
  $('#login-msg').textContent = '';
  showScreen('app');
  if (!monitoringStarted) {
    monitoringStarted = true;
    startMonitoring();
    buildMap();
    buildCams();
  }
};
$('#btn-logout').onclick = () => {
  endGame(true);
  showScreen('welcome');
};


let slideIndex = 0;
const slides = $$('.slide');
const dots = $$('.carousel-dot');
function showSlide(index) {
  if (!slides.length) return;
  slideIndex = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('is-active', i === slideIndex));
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === slideIndex);
    dot.setAttribute('aria-pressed', String(i === slideIndex));
  });
}
$('#carousel-prev').onclick = () => showSlide(slideIndex - 1);
$('#carousel-next').onclick = () => showSlide(slideIndex + 1);
dots.forEach(dot => dot.onclick = () => showSlide(Number(dot.dataset.slide)));
let carouselTimer = setInterval(() => {
  if (!$('#welcome-screen').hidden) showSlide(slideIndex + 1);
}, 5000);
$('#welcome-screen').addEventListener('mouseenter', () => clearInterval(carouselTimer));
$('#welcome-screen').addEventListener('mouseleave', () => {
  clearInterval(carouselTimer);
  carouselTimer = setInterval(() => {
    if (!$('#welcome-screen').hidden) showSlide(slideIndex + 1);
  }, 5000);
});


$$('.tab').forEach(tab => tab.onclick = () => {
  $$('.tab').forEach(t => {
    t.classList.toggle('active', t === tab);
    t.setAttribute('aria-selected', t === tab);
  });
  $$('.panel').forEach(p => p.hidden = p.id !== 'tab-' + tab.dataset.tab);
  if (tab.dataset.tab !== 'game') endGame(true);
});


const COUNTRIES = ['Rússia', 'China', 'Nigéria', 'EUA', 'Irã', 'Alemanha', 'Coreia do Sul', 'Austrália'];
const ATTACKS = ['Brute Force', 'SQL Injection', 'DDoS', 'XSS', 'Phishing', 'Port Scan'];
const STATUS = { critico: 'Crítico', aviso: 'Aviso', bloqueado: 'Bloqueado' };
let blocked = 12840, active = 3;
let monitoringTimer = null;
function addLog() {
  const status = pick(['bloqueado', 'bloqueado', 'bloqueado', 'aviso', 'critico']);
  const now = new Date().toLocaleTimeString('pt-BR');
  const ip = [rand(11, 223), rand(0, 255), rand(0, 255), rand(1, 254)].join('.');
  const tr = document.createElement('tr');
  tr.className = 'new-row';
  tr.innerHTML = `<td>${ip}</td><td>${pick(COUNTRIES)}</td><td>${pick(ATTACKS)}</td><td>${now}</td>
    <td><span class="badge ${status}">${STATUS[status]}</span></td>`;
  const body = $('#log-body');
  body.prepend(tr);
  if (body.children.length > 12) body.lastChild.remove();
  if (status === 'bloqueado') blocked += rand(1, 6);
  else active = Math.max(1, active + (Math.random() > .5 ? 1 : -1));
  $('#stat-blocked').textContent = blocked.toLocaleString('pt-BR');
  $('#stat-active').textContent = active;
}
function startMonitoring() {
  for (let i = 0; i < 8; i++) addLog();
  if (!monitoringTimer) monitoringTimer = setInterval(addLog, 2500);
}


const proj = ([lon, lat]) => [(lon + 180) / 360 * 1000, (90 - lat) / 180 * 500];
const CONTINENTS = [
  [[-168,66],[-140,70],[-95,72],[-60,60],[-55,48],[-80,25],[-97,18],[-85,10],[-105,22],[-125,40]],
  [[-80,10],[-60,10],[-35,-6],[-40,-23],[-58,-38],[-68,-55],[-75,-45],[-72,-18],[-80,-3]],
  [[-10,36],[-10,58],[10,70],[40,68],[60,55],[40,40],[28,36],[10,38]],
  [[-17,21],[-6,36],[32,31],[43,12],[51,11],[40,-15],[32,-30],[20,-35],[12,-18],[8,4],[-17,14]],
  [[60,55],[100,78],[170,68],[140,45],[122,30],[108,10],[100,3],[80,8],[68,24],[50,30],[40,40]],
  [[114,-22],[130,-12],[142,-11],[153,-27],[146,-39],[115,-34]]
];
const MAP_EVENTS = [
  {name:'Moscou, Rússia',coords:[37,55],type:'critico',event:'Tentativa de acesso não autorizado',detail:'Múltiplas tentativas de autenticação sinalizadas pelo monitoramento.'},
  {name:'Pequim, China',coords:[116,40],type:'aviso',event:'Tráfego incomum',detail:'Volume de requisições acima do padrão de referência.'},
  {name:'Lagos, Nigéria',coords:[3,6],type:'critico',event:'Atividade suspeita',detail:'Evento fictício encaminhado para análise da equipe.'},
  {name:'Washington, EUA',coords:[-74,40],type:'aviso',event:'Varredura de serviço',detail:'Atividade de reconhecimento identificada na simulação.'},
  {name:'Teerã, Irã',coords:[51,35],type:'critico',event:'Tentativa de invasão',detail:'Alerta crítico demonstrativo; nenhuma rede real foi acessada.'},
  {name:'Sydney, Austrália',coords:[151,-33],type:'bloqueado',event:'Conexão bloqueada',detail:'A conexão simulada foi marcada como bloqueada.'},
  {name:'Berlim, Alemanha',coords:[13,52],type:'bloqueado',event:'Acesso protegido',detail:'Atividade encerrada pelo firewall demonstrativo.'},
  {name:'Seul, Coreia do Sul',coords:[127,37],type:'aviso',event:'Pico de requisições',detail:'Evento moderado aguardando validação.'}
];
const TARGET = {name:'Brasília · Centro de monitoramento',coords:[-47.9,-15.8]};
function el(tag, attrs, parent) { const n=document.createElementNS(NS,tag); for(const k in attrs)n.setAttribute(k,attrs[k]); parent.appendChild(n); return n; }
let mapTimer=null, mapPaused=false, mapEventCount=8;
function selectMapEvent(ev) {
  $('#map-detail-title').textContent=ev.name;
  $('#map-detail-text').textContent=ev.event+' — '+ev.detail;
  $('#map-event-status').textContent=ev.type==='critico'?'EM ANÁLISE':ev.type==='aviso'?'OBSERVAÇÃO':'PROTEGIDO';
  $('#map-event-status').className=ev.type==='critico'?'red':ev.type==='aviso'?'yellow':'green';
  $('#map-feed').innerHTML=`<li>${ev.event} · ${ev.name}</li><li>Evento classificado: ${ev.type==='critico'?'Crítico':ev.type==='aviso'?'Moderado':'Bloqueado'}</li><li>Registro adicionado à central de monitoramento</li>`;
}
function buildMap() {
  const svg=$('#world-map'); if(svg.dataset.built)return; svg.dataset.built='true';
  const defs=el('defs',{},svg); const grad=el('linearGradient',{id:'ocean-grad',x1:'0',y1:'0',x2:'1',y2:'1'},defs); el('stop',{offset:'0%','stop-color':'#0d2740'},grad);el('stop',{offset:'100%','stop-color':'#081323'},grad);
  el('rect',{x:0,y:0,width:1000,height:500,fill:'url(#ocean-grad)'},svg);
  for(let x=0;x<=1000;x+=50)el('line',{x1:x,y1:0,x2:x,y2:500,class:'grid-line'},svg);
  for(let y=0;y<=500;y+=50)el('line',{x1:0,y1:y,x2:1000,y2:y,class:'grid-line'},svg);
  CONTINENTS.forEach(c=>el('polygon',{points:c.map(p=>proj(p).join(',')).join(' '),class:'continent'},svg));
  const [tx,ty]=proj(TARGET.coords);
  el('circle',{cx:tx,cy:ty,r:16,class:'target-halo'},svg);el('circle',{cx:tx,cy:ty,r:5,class:'target-core'},svg);
  el('text',{x:tx+13,y:ty-12,class:'map-label'},svg).textContent='SOC BRASÍLIA';
  MAP_EVENTS.forEach((ev,i)=>{const [x,y]=proj(ev.coords);const g=el('g',{class:'map-marker '+ev.type,tabindex:0,role:'button','aria-label':ev.name+' — '+ev.event},svg);el('circle',{cx:x,cy:y,r:14,class:'marker-halo'},g);el('circle',{cx:x,cy:y,r:6,class:'marker-core'},g);g.addEventListener('click',()=>selectMapEvent(ev));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectMapEvent(ev);}});if(i===0)selectMapEvent(ev);});
  const fire=()=>{if(mapPaused)return;const ev=pick(MAP_EVENTS);const [sx,sy]=proj(ev.coords);const path=el('path',{d:`M${sx},${sy} Q${(sx+tx)/2},${Math.min(sy,ty)-70} ${tx},${ty}`,class:'map-connection '+ev.type},svg);setTimeout(()=>path.remove(),2400);mapEventCount++;$('#map-event-count').textContent=String(mapEventCount).padStart(2,'0');};
  fire();if(!mapTimer)mapTimer=setInterval(fire,1800);
}
$('#map-pause').onclick=()=>{mapPaused=!mapPaused;$('#map-pause').textContent=mapPaused?'Retomar animação':'Pausar animação';};


const CAMS = [
  { code:'CAM 01 - Sala de Servidores',scene:'racks',img:'img/cam1.jpg' },
  { code:'CAM 02 - Entrada Principal',scene:'door',img:'img/cam2.jpg' },
  { code:'CAM 03 - Corredor Norte',scene:'hall',img:'img/cam3.jpg' },
  { code:'CAM 04 - Perímetro Externo',scene:'fence',img:'img/cam4.jpg' },
  { code:'CAM 05 - Estacionamento',scene:'parking',img:'img/cam5.jpg' },
  { code:'CAM 06 - Sala de Controle',scene:'control',img:'img/cam6.jpg' }
];
const person = (x,y,s=1,c='#05080f') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-34" r="6" fill="${c}"/><path d="M-8 -26h16l3 22h-5l-2 22h-4l-1-16-1 16h-4l-2-22h-5z" fill="${c}"/></g>`;
const motion = (x,y,w,h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#EF4444" stroke-dasharray="4 2"/><text x="${x}" y="${y-3}" font-size="7" fill="#EF4444" font-family="monospace">MOVIMENTO</text>`;
function sceneSvg(type) {
  const defs = `<defs><linearGradient id="g-${type}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2038"/><stop offset="1" stop-color="#070d18"/></linearGradient><radialGradient id="l-${type}"><stop offset="0" stop-color="#fde68a" stop-opacity=".55"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient></defs>`;
  let s = `<rect width="320" height="180" fill="url(#g-${type})"/>`;
  if (type === 'racks') {
    s += '<rect y="140" width="320" height="40" fill="#0a111d"/>';
    for (let i=0;i<6;i++) { s += `<rect x="${10+i*52}" y="20" width="44" height="130" rx="2" fill="#1b2a41" stroke="#22D3EE" stroke-opacity=".5"/>`; for(let j=0;j<9;j++) s += `<rect x="${14+i*52}" y="${28+j*13}" width="36" height="9" fill="#101b2e"/><circle cx="${46+i*52}" cy="${32.5+j*13}" r="1.8" fill="${(i*j)%7?'#22C55E':'#F59E0B'}"/>`; }
    s += '<path d="M0 12h320" stroke="#22D3EE" stroke-opacity=".4"/>'+person(165,172,1.1)+motion(148,118,36,58);
  }
  if (type === 'door') s += '<rect y="140" width="320" height="40" fill="#0a111d"/><rect x="70" y="30" width="180" height="110" fill="#16263b" stroke="#22D3EE"/><rect x="78" y="38" width="80" height="102" fill="#22D3EE" fill-opacity=".12"/><rect x="162" y="38" width="80" height="102" fill="#22D3EE" fill-opacity=".12"/><rect x="100" y="14" width="120" height="12" fill="#2563EB"/><text x="160" y="23" font-size="8" fill="#F8FAFC" text-anchor="middle">ENTRADA PRINCIPAL</text>'+person(200,150,1.2)+motion(184,112,36,58);
  if (type === 'hall') s += '<polygon points="0,0 125,62 195,62 320,0" fill="#14233a"/><polygon points="0,180 125,118 195,118 320,180" fill="#0a111d"/><polygon points="0,0 125,62 125,118 0,180" fill="#101c30"/><polygon points="320,0 195,62 195,118 320,180" fill="#101c30"/><rect x="125" y="62" width="70" height="56" fill="#22D3EE" fill-opacity=".15" stroke="#22D3EE"/>'+person(160,118,.7);
  if (type === 'fence') { s=`<rect width="320" height="180" fill="#050a14"/><circle cx="260" cy="30" r="12" fill="#e2e8f0" fill-opacity=".8"/><rect y="130" width="320" height="50" fill="#0b1622"/>`; for(let i=0;i<29;i++) s+=`<line x1="${i*11}" y1="70" x2="${i*11}" y2="135" stroke="#22D3EE" stroke-opacity=".45"/>`; s+='<line x1="0" y1="85" x2="320" y2="85" stroke="#22D3EE"/><line x1="0" y1="120" x2="320" y2="120" stroke="#22D3EE"/>'+person(210,168,1,'#02050a')+motion(194,126,34,48); }
  if (type === 'parking') { s+='<rect y="70" width="320" height="110" fill="#0b1520"/>'; for(let i=0;i<5;i++) s+=`<line x1="${20+i*65}" y1="90" x2="${5+i*70}" y2="180" stroke="#F8FAFC" stroke-opacity=".35"/>`; [[28,95,'#2563EB'],[160,100,'#64748B'],[235,95,'#EF4444']].forEach(([x,y,c])=>s+=`<rect x="${x}" y="${y}" width="50" height="26" rx="6" fill="${c}"/><circle cx="${x+10}" cy="${y+26}" r="5" fill="#05080f"/><circle cx="${x+40}" cy="${y+26}" r="5" fill="#05080f"/>`); s+=motion(150,85,66,46); }
  if (type === 'control') { s+='<rect y="140" width="320" height="40" fill="#0a111d"/>'; for(let i=0;i<4;i++)for(let j=0;j<2;j++)s+=`<rect x="${20+i*72}" y="${14+j*50}" width="64" height="42" fill="#07111f" stroke="#22D3EE" stroke-opacity=".6"/><polyline points="${24+i*72},${48+j*50} ${40+i*72},${30+j*50} ${56+i*72},${44+j*50} ${72+i*72},${22+j*50}" fill="none" stroke="#22C55E" stroke-width="1.5"/>`; s+='<rect x="60" y="125" width="200" height="14" rx="3" fill="#1b2a41"/>'+person(160,128,1.2); }
  return `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">${defs}${s}</svg>`;
}
let cameraClock = null;
function buildCams() {
  const grid=$('#cam-grid');if(grid.dataset.built)return;grid.dataset.built='true';
  const alertItems=[];
  CAMS.forEach((c,i)=>{
    const hasAlert=[0,3,4].includes(i);
    const d=document.createElement('article');d.className='cam '+(hasAlert?'cam-alert':'');
    d.innerHTML=sceneSvg(c.scene)+`<div class="cam-shade"></div><span class="cam-ui cam-code">${c.code}</span><span class="cam-ui cam-status">● ONLINE · REC</span><span class="cam-ui cam-time"></span>${hasAlert?'<span class="cam-detection">⚠ MOVIMENTO IDENTIFICADO</span><span class="cam-box"></span>':'<span class="cam-clear">ÁREA MONITORADA</span>'}<div class="cam-bottom"><b>${hasAlert?'ALERTA PARA ANÁLISE':'MONITORAMENTO NORMAL'}</b><small>${hasAlert?'Detecção automática simulada':'Canal estável'}</small></div>`;
    d.tabIndex=0;d.setAttribute('role','button');d.setAttribute('aria-label',c.code+'. Clique para ver detalhes do evento.');
    const show=()=>{const msg=hasAlert?`<b>${c.code}</b><span>Possível tentativa de acesso identificada na simulação.</span><small>Prioridade: ${i===0?'Alta':'Média'} · Ação: encaminhado para análise</small>`:`<b>${c.code}</b><span>Nenhuma ocorrência relevante nesta câmera.</span><small>Status: monitoramento normal</small>`;$('#intrusion-feed').innerHTML=msg;};
    d.addEventListener('click',show);d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show();}});
    grid.appendChild(d);
    if(hasAlert)alertItems.push({cam:c.code,priority:i===0?'Alta':'Média'});
  });
  $('#cam-alert-count').textContent=alertItems.length+' ocorrências em análise';
  $('#intrusion-feed').innerHTML=alertItems.map(a=>`<div class="intrusion-item"><span class="intrusion-indicator"></span><div><b>${a.cam}</b><small>Tentativa de acesso suspeita · prioridade ${a.priority}</small></div><span class="intrusion-status">EM ANÁLISE</span></div>`).join('');
  const tick=()=>$$('.cam-time').forEach(t=>t.textContent=new Date().toLocaleString('pt-BR'));
  tick();if(!cameraClock)cameraClock=setInterval(tick,1000);
}


let score=0,best=0,integrity=100,spawnTimer=null,running=false;
const area=$('#game-area');
function renderIntegrity() {
  $('#g-bar').style.width=integrity+'%';
  $('#g-bar').style.background=integrity>60?'var(--green)':integrity>30?'var(--yellow)':'var(--red)';
  $('#g-integrity').textContent=integrity+'%';
}
function spawnPacket() {
  if(!running)return;
  const p=document.createElement('button');
  p.className='packet';p.textContent='☠';p.setAttribute('aria-label','Pacote malicioso');
  p.style.left=rand(0,Math.max(0,area.clientWidth-48))+'px';
  p.style.top=rand(0,Math.max(0,area.clientHeight-48))+'px';
  p.onclick=()=>{score+=10;$('#g-score').textContent=score;clearTimeout(p.t);p.remove();};
  p.t=setTimeout(()=>{
    if(!p.isConnected)return;
    p.remove();integrity=Math.max(0,integrity-10);renderIntegrity();
    if(integrity===0)endGame(false);
  },Math.max(600,1400-score*3));
  area.appendChild(p);
  spawnTimer=setTimeout(spawnPacket,Math.max(350,900-score*2));
}
function startGame() {
  endGame(true);score=0;integrity=100;running=true;
  $('#g-score').textContent=0;renderIntegrity();$('#g-msg').hidden=true;$('#g-start').textContent='Reiniciar';spawnPacket();
}
function endGame(silent) {
  running=false;clearTimeout(spawnTimer);
  $$('.packet',area).forEach(p=>{clearTimeout(p.t);p.remove();});
  if(silent)return;
  best=Math.max(best,score);$('#g-best').textContent=best;
  $('#g-msg').hidden=false;
  $('#g-msg').textContent=`Sistema protegido até o fim da rodada! Pontos de defesa: ${score}. Clique em Reiniciar.`;
}
$('#g-start').onclick=startGame;
