const $=id=>document.getElementById(id),P=n=>'₱'+Number(n).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const mem={};
const DB={get(k,d){try{const v=localStorage.getItem(k);if(v)return JSON.parse(v)}catch(e){}return mem[k]!==undefined?mem[k]:d},set(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const STAT=['Booked','Picked up','At sorting hub','In transit','Out for delivery','Delivered'];
const LOC=['Origin branch','Pickup rider','Sorting hub','Line haul','Destination hub','Recipient'];
const REG=['Metro Manila','Luzon (outside NCR)','Visayas','Mindanao'];
const SVC={Standard:{b:120,k:25,d:'3-5 days'},Express:{b:220,k:45,d:'1-2 days'},'Same-day':{b:380,k:70,d:'Within the day (Metro Manila only)'}};
const BR=[['Quezon City','Main Branch, Quezon City','Metro Manila'],['Manila','Binondo Branch','Metro Manila'],['Makati','Ayala Area Branch','Metro Manila'],['Rodriguez, Rizal','Montalban Branch','Luzon (outside NCR)'],['Antipolo','Antipolo Branch','Luzon (outside NCR)'],['Baguio','Session Road Branch','Luzon (outside NCR)'],['Cebu City','Colon Branch','Visayas'],['Iloilo City','Iloilo Branch','Visayas'],['Davao City','Davao Main Branch','Mindanao'],['Cagayan de Oro','CDO Branch','Mindanao']];

function seed(){let u=DB.get('hx_u',null);if(!u){DB.set('hx_u',[{u:'user',p:'user123',n:'Juan Dela Cruz',r:'customer'},{u:'admin',p:'admin123',n:'Administrator',r:'admin'}])}
if(!DB.get('hx_s',null)){const mk=(id,o,s,r,fr,to,w,sv,fee,st,h)=>{const ev=[];for(let i=0;i<=st;i++)ev.push({s:STAT[i],t:Date.now()-(h-i*h/6)*36e5,l:i<2?fr:i<5?'Sorting hub':to});return{id,o,s,r,fr,to,w,sv,fee,st,ev}};
DB.set('hx_s',[mk('HX1000000001','user','Juan Dela Cruz','Maria Santos',0,2,2,'Express',432,3,40),mk('HX1000000002','user','Juan Dela Cruz','Pedro Reyes',0,0,1,'Same-day',380,5,20),mk('HX1000000003','user','Ana Lim','Juan Dela Cruz',3,0,5,'Standard',703,1,30)])}}
const me=()=>DB.get('hx_sess',null),ships=()=>DB.get('hx_s',[]);

function quote(f,t,w,sv,val,ins){const z=[1,1.3,1.6,1.9][Math.max(f,t)],S=SVC[sv];const base=(S.b+Math.max(0,Math.ceil(w)-1)*S.k)*z;const ins$=ins?val*0.01:0;return{ship:base,ins:ins$,total:base+ins$}}


function nav(){
    const s=me(),r=location.hash.slice(2).split('/')[0]||'home';
    const L=[
        ['home','Home'],
        ['track','Track'],
        ['book','Send a Package'],
        ['rates','Rates'],
        ['boxes','Box Abroad'],
        ['remit','Padala'],
        ['branches','Branches']
    ];

    $('hd').classList.remove('open');

    $('hd').innerHTML=`
        <a href="#/" class="logo" style="display:flex; align-items:center; gap:8px;">
    <img src="LBC-Logo.png" alt="LBC Logo"
    style="height:60px;width:auto;display:block;">
    <span style="font-size:24px;font-weight:900;color:white;"></span>
</a>
        <button class="menu" aria-label="Menu" aria-expanded="false"
        onclick="this.setAttribute('aria-expanded',$('hd').classList.toggle('open'))">☰</button>
        ${L.map(x=>`<a class="l ${r===x[0]?'on':''}" href="#/${x[0]}">${x[1]}</a>`).join('')}
        <span class="sp"></span>
        ${s?`${s.r==='admin'?`<a class="l ${r==='admin'?'on':''}" href="#/admin">Admin</a>`:''}
        <a class="l ${r==='account'?'on':''}" href="#/account">${s.n.split(' ')[0]}</a>
        <button class="pill" onclick="logout()">Log out</button>`
        :`<a class="pill" href="#/login">Log in</a>`}
    `;
}


const V={
home(){const regOpt=REG.map((r,i)=>`<option value="${i}">${r}</option>`).join('');
const steps=[['Book','Fill in the form online or at any branch.'],['Pickup','A rider picks up your package, or drop it off.'],['Track','Follow every update using your tracking number.'],['Delivered','Your receiver gets it at their door.']];
const feats=[['⚡','Fast delivery','Same-day and 1-2 day options.'],['🛡️','Insured shipments','Add 1% insurance for peace of mind.'],['📱','Live tracking','See every status update in real time.'],['💰','Affordable rates','Clear prices with no hidden fees.'],['🏢','Nationwide branches','Drop off or claim padala near you.'],['🤝','Friendly support','Help chat available on every page.']];
const revs=[['Maria S.','Quezon City','Package reached Cebu in two days. Tracking was very clear!'],['Pedro R.','Antipolo','Padala was easy and my family claimed it the same day.'],['Ana L.','Davao','Affordable rates and polite riders. Highly recommended.']];
const faqs=[['How do I track my package?','Enter your tracking number (starts with HX) on the home page or the Track page.'],['How is the shipping fee computed?','Fee = service base rate + extra kilos, multiplied by the zone (Metro Manila, Luzon, Visayas, Mindanao).'],['Is there a limit for padala?','This demo allows any amount. Fees: P30 up to P1,000, P60 up to P5,000, P100 up to P10,000, then 1.2%.'],['Can I send same-day?','Yes, same-day delivery is available within Metro Manila only.']];
return`<section class="hero"><h1>Hatid. Padala. Dating agad.</h1><p>Courier, cargo and money transfer across the Philippines.</p>
<div class="qp"><div class="tabs"><button class="on" onclick="heroTab(0,this)">📦 Track</button><button onclick="heroTab(1,this)">🧮 Quick rate</button><button onclick="heroTab(2,this)">📍 Find branch</button></div>
<div class="tp" id="tp0"><input id="tn" placeholder="Tracking number, e.g. HX1000000001" onkeydown="if(event.key==='Enter')goTrack()"><button class="btn" onclick="goTrack()">Track</button></div>
<div class="tp" id="tp1" hidden><select id="hf">${regOpt}</select><select id="ht">${regOpt}</select><input id="hw" type="number" min="0.1" step="0.1" value="1" style="max-width:90px" placeholder="kg"><button class="btn" onclick="heroRate()">Compute</button><div class="res" id="hr"></div></div>
<div class="tp" id="tp2" hidden><input id="hb" placeholder="Search city, e.g. Cebu" onkeydown="if(event.key==='Enter')heroBranch()"><button class="btn" onclick="heroBranch()">Search</button></div></div>
<a href="#/book" class="btn y" style="display:inline-block">Send a package now →</a></section>
<main><div class="cards up">${[['📦','Send a Package','Door-to-door pickup and delivery.','book'],['💸','Padala Money Transfer','Send cash to any branch.','remit'],['🧮','Rate Calculator','Know your cost before you ship.','rates'],['📍','Find a Branch','Over 10 sample branches nationwide.','branches']].map(c=>`<div class="card ft" onclick="location.hash='#/${c[3]}'"><div class="ico">${c[0]}</div><h3>${c[1]}</h3><p style="color:var(--m);margin:0">${c[2]}</p></div>`).join('')}</div>
<div class="stats"><div><b>${ships().length+1200}+</b>Shipments handled</div><div><b>${BR.length}</b>Branches</div><div><b>3</b>Delivery speeds</div><div><b>24/7</b>Online tracking</div></div>
<div class="sec"><h2>Our services</h2><p class="sub">Pick the speed that fits your budget.</p><div class="cards">${Object.entries(SVC).map(([k,v])=>`<div class="card"><h3>${k}</h3><p style="color:var(--m)">Delivery: ${v.d}</p><b>From ${P(v.b)}</b></div>`).join('')}</div></div>
<div class="sec"><h2>More ways to send</h2><p class="sub">For families, online sellers and businesses.</p><div class="cards">${[['🌏','Box Abroad','Door-to-door boxes to and from overseas.','boxes'],['🛒','Cash on Delivery','For online sellers: we collect payment from your buyer.','book'],['🗓️','Scheduled Pickup','Choose the day our rider collects your package.','book']].map(c=>`<div class="card ft" onclick="location.hash='#/${c[3]}'"><div class="ico">${c[0]}</div><h3>${c[1]}</h3><p style="color:var(--m);margin:0">${c[2]}</p></div>`).join('')}</div></div>
<div class="sec"><h2>How it works</h2><p class="sub">Sending is as easy as 1-2-3-4.</p><div class="steps">${steps.map((s,i)=>`<div class="step"><div class="num">${i+1}</div><h3>${s[0]}</h3><p style="color:var(--m);margin:0">${s[1]}</p></div>`).join('')}</div></div>
<div class="promo"><div><h2>Free pickup on your first booking!</h2><p>Create an account and book your first package today.</p></div><a href="#/register" class="btn n" style="display:inline-block">Sign up free</a></div>
<div class="sec"><h2>Why choose Hatid Express</h2><p class="sub">Built for fast, safe and simple deliveries.</p><div class="feat">${feats.map(f=>`<div class="card"><div class="ico">${f[0]}</div><div><h3>${f[1]}</h3><p style="margin:0;color:var(--m)">${f[2]}</p></div></div>`).join('')}</div></div>
<div class="sec rev"><h2>What our customers say</h2><p class="sub">Real stories (sample reviews).</p><div class="cards">${revs.map(r=>`<div class="card"><div class="stars">★★★★★</div><p>"${r[2]}"</p><b>${r[0]}</b> <small>${r[1]}</small></div>`).join('')}</div></div>
<div class="sec"><h2>Frequently asked questions</h2><p class="sub">Quick answers to common questions.</p>${faqs.map(f=>`<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div>
<div class="app"><h2 style="color:var(--y);margin:0 0 6px">Get the LBC Express app</h2><p style="margin:0 0 12px">Book, track and send padala on your phone (coming soon).</p><button class="btn y">Google Play</button><button class="btn y">App Store</button></div></main>`},
track(id){const q=(id||'').toUpperCase(),s=q&&ships().find(x=>x.id===q);
return`<main><h2>Track your shipment</h2><div class="card"><div class="trackbox" style="box-shadow:none;border:1px solid var(--b);background:var(--c)"><input id="tn" style="color:var(--t)" value="${q}" placeholder="Tracking number" onkeydown="if(event.key==='Enter')goTrack()"><button class="btn" onclick="goTrack()">Track</button></div>
<p style="color:var(--m);font-size:13px">Try: <a href="#/track/HX1000000001"><u>HX1000000001</u></a>, <a href="#/track/HX1000000002"><u>HX1000000002</u></a>, <a href="#/track/HX1000000003"><u>HX1000000003</u></a></p></div>
${q&&!s?`<div class="card err">No shipment found for ${q}.</div>`:''}${s?`<div class="card"><div class="wrap"><b>${s.id}</b> &nbsp; <span class="tag ${s.st===5?'ok':'tr'}">${STAT[s.st]}</span></div><p>${s.s} → ${s.r}<br><small style="color:var(--m)">${REG[s.fr]} to ${REG[s.to]} | ${s.sv} | ${s.w} kg | ${P(s.fee)}${s.pick?' | Pickup '+s.pick:''}${s.cod?' | COD '+P(s.cod):''}</small></p>
<div class="bar"><i style="width:${(s.st+1)/6*100}%"></i></div><div class="tl">${s.ev.slice().reverse().map((e,i)=>`<div class="ev ${i?'':'cur'}"><b>${e.s}</b><br><small>${new Date(e.t).toLocaleString()} | ${e.l}</small></div>`).join('')}</div></div>`:''}</main>`},

book(){const s=me();return`<main><h2>Send a package</h2><div class="card"><div class="f"><div><label>Sender name</label><input id="bs" value="${s?s.n:''}"></div><div><label>Receiver name</label><input id="br"></div><div><label>Receiver phone</label><input id="bp" placeholder="09xx xxx xxxx"></div></div>
<div class="f"><div><label>From</label><select id="bf" onchange="calc()">${REG.map((r,i)=>`<option value="${i}">${r}</option>`).join('')}</select></div><div><label>To</label><select id="bt" onchange="calc()">${REG.map((r,i)=>`<option value="${i}">${r}</option>`).join('')}</select></div><div><label>Weight (kg)</label><input id="bw" type="number" min="0.1" step="0.1" value="1" oninput="calc()"></div><div><label>Service</label><select id="bv" onchange="calc()">${Object.keys(SVC).map(k=>`<option>${k}</option>`).join('')}</select></div></div>
<div class="f"><div><label>Declared value (₱)</label><input id="bd" type="number" value="1000" oninput="calc()"></div><div><label>Insurance (1% of value)</label><select id="bi" onchange="calc()"><option value="0">No</option><option value="1">Yes</option></select></div></div>
<div class="f"><div><label>Pickup date</label><input id="bk" type="date" min="${today()}" value="${today()}"></div><div><label>Cash on Delivery amount (₱, optional)</label><input id="bc" type="number" min="0" value="0"></div></div>
<div class="quote" id="q"></div><br><button class="btn" onclick="book()">Book shipment</button> <span class="err" id="be"></span></div></main>`},

rates(){return`<main><h2>Rate calculator</h2><div class="card"><div class="f"><div><label>From</label><select id="bf" onchange="calc()">${REG.map((r,i)=>`<option value="${i}">${r}</option>`).join('')}</select></div><div><label>To</label><select id="bt" onchange="calc()">${REG.map((r,i)=>`<option value="${i}">${r}</option>`).join('')}</select></div><div><label>Weight (kg)</label><input id="bw" type="number" min="0.1" step="0.1" value="1" oninput="calc()"></div><div><label>Service</label><select id="bv" onchange="calc()">${Object.keys(SVC).map(k=>`<option>${k}</option>`).join('')}</select></div></div><input type="hidden" id="bd" value="0"><input type="hidden" id="bi" value="0"><div class="quote" id="q"></div></div>
<div class="card"><h3>Rate table (1 kg, Metro Manila)</h3><div class="wrap"><table><tr><th>Service</th><th>Base</th><th>Each extra kg</th><th>Delivery time</th></tr>${Object.entries(SVC).map(([k,v])=>`<tr><td>${k}</td><td>${P(v.b)}</td><td>${P(v.k)}</td><td>${v.d}</td></tr>`).join('')}</table></div><p style="color:var(--m);font-size:13px">Zone multipliers: Metro Manila 1.0x, Luzon 1.3x, Visayas 1.6x, Mindanao 1.9x.</p></div></main>`},

boxes(){return`<main><h2>Box Abroad</h2><div class="card"><div class="f"><div><label>Destination</label><select id="xd" onchange="bx()">${Object.keys(DEST).map(k=>`<option>${k}</option>`).join('')}</select></div><div><label>Box size</label><select id="xs" onchange="bx()">${Object.keys(BOX).map(k=>`<option>${k}</option>`).join('')}</select></div><div><label>Number of boxes</label><input id="xn" type="number" min="1" value="1" oninput="bx()"></div></div><div class="quote" id="xq"></div><p style="color:var(--m);font-size:13px">Sample prices for demonstration only.</p></div></main>`},

remit(){return`<main><h2>Padala - money transfer</h2><div class="card"><div class="f"><div><label>Your name</label><input id="rs" value="${me()?me().n:''}"></div><div><label>Receiver name</label><input id="rr"></div><div><label>Pickup branch</label><select id="rb">${BR.map(b=>`<option>${b[0]}</option>`).join('')}</select></div><div><label>Amount (₱)</label><input id="ra" type="number" min="1" value="2000" oninput="rcalc()"></div></div><div class="quote" id="rq"></div><br><button class="btn" onclick="sendMoney()">Send padala</button> <span class="err" id="re"></span><div id="rcpt"></div></div>
<div class="card"><h3>Fee schedule</h3><p style="margin:0;color:var(--m)">Up to ₱1,000: ₱30 | up to ₱5,000: ₱60 | up to ₱10,000: ₱100 | above that: 1.2% of the amount.</p></div></main>`},

branches(){return`<main><h2>Branch locator</h2><div class="card"><div class="f"><div><label>Search city</label><input id="bq" oninput="fb()" placeholder="e.g. Cebu"></div><div><label>Region</label><select id="bg" onchange="fb()"><option value="">All</option>${REG.map(r=>`<option>${r}</option>`).join('')}</select></div></div><div class="wrap"><table id="bt2"></table></div></div></main>`},

login(){return`<main><div class="card box"><h2>Log in</h2><label>Username</label><input id="lu" autocomplete="username"><br><br><label>Password</label><input id="lp" type="password" autocomplete="current-password" onkeydown="if(event.key==='Enter')doLogin()"><div class="err" id="le"></div><button class="btn" style="width:100%" onclick="doLogin()">Log in</button><p style="text-align:center"><a href="#/register"><u>Create an account</u></a></p>
<div class="hint"><b>Test accounts</b><br>Customer: <b>user</b> / <b>user123</b><br>Admin: <b>admin</b> / <b>admin123</b></div></div></main>`},

register(){return`<main><div class="card box"><h2>Create account</h2><label>Full name</label><input id="rn"><br><br><label>Username</label><input id="ru"><br><br><label>Password</label><input id="rp" type="password"><div class="err" id="le"></div><button class="btn" style="width:100%" onclick="doReg()">Sign up</button></div></main>`},

account(){const s=me();if(!s)return V.login();const L=ships().filter(x=>x.o===s.u);return`<main><h2>Welcome, ${s.n}</h2><div class="cards"><div class="card"><b style="font-size:28px">${L.length}</b><br>My shipments</div><div class="card"><b style="font-size:28px">${L.filter(x=>x.st===5).length}</b><br>Delivered</div><div class="card"><b style="font-size:28px">${P(L.reduce((a,x)=>a+x.fee,0))}</b><br>Total spent</div></div>
<div class="card"><h3>My shipments</h3><div class="wrap"><table><tr><th>Tracking</th><th>Receiver</th><th>Route</th><th>Fee</th><th>Status</th></tr>${L.map(x=>`<tr><td><a href="#/track/${x.id}"><u>${x.id}</u></a></td><td>${x.r}</td><td>${REG[x.fr]} → ${REG[x.to]}</td><td>${P(x.fee)}</td><td><span class="tag ${x.st===5?'ok':'tr'}">${STAT[x.st]}</span></td></tr>`).join('')||'<tr><td colspan="5">No shipments yet.</td></tr>'}</table></div></div>
<div class="card"><h3>My padala</h3><div class="wrap"><table><tr><th>Reference</th><th>Receiver</th><th>Branch</th><th>Amount</th></tr>${DB.get('hx_p',[]).filter(x=>x.o===s.u).map(x=>`<tr><td>${x.ref}</td><td>${x.r}</td><td>${x.b}</td><td>${P(x.a)}</td></tr>`).join('')||'<tr><td colspan="4">No transfers yet.</td></tr>'}</table></div></div></main>`},

admin(){const s=me();if(!s||s.r!=='admin')return`<main><div class="card err">Admin access only. Log in as admin.</div></main>`;const L=ships(),pd=DB.get('hx_p',[]);
return`<main><h2>Admin dashboard</h2><div class="cards"><div class="card"><b style="font-size:28px">${L.length}</b><br>Shipments</div><div class="card"><b style="font-size:28px">${L.filter(x=>x.st<5).length}</b><br>In progress</div><div class="card"><b style="font-size:28px">${P(L.reduce((a,x)=>a+x.fee,0)+pd.reduce((a,x)=>a+x.fee,0))}</b><br>Revenue</div><div class="card"><b style="font-size:28px">${pd.length}</b><br>Padala sent</div></div>
<div class="card"><h3>Manage shipments</h3><div class="wrap"><table><tr><th>Tracking</th><th>Sender → Receiver</th><th>Service</th><th>Fee</th><th>Status</th><th></th></tr>${L.map((x,i)=>`<tr><td>${x.id}</td><td>${x.s} → ${x.r}</td><td>${x.sv}</td><td>${P(x.fee)}</td><td><span class="tag ${x.st===5?'ok':'tr'}">${STAT[x.st]}</span></td><td>${x.st<5?`<button class="btn s" onclick="adv(${i})">Next status</button>`:''}</td></tr>`).join('')}</table></div></div></main>`}
};

function route(){seed();const p=location.hash.slice(2).split('/'),k=p[0]||'home';$('app').innerHTML=(V[k]||V.home)(p[1]);nav();window.scrollTo(0,0);if($('q'))calc();if($('rq'))rcalc();if($('bq')&&window.preQ){$('bq').value=window.preQ;window.preQ=''}if($('bt2'))fb();if($('xq'))bx()}function goTrack(){const v=$('tn').value.trim();if(v)location.hash='#/track/'+v}

function calc(){const f=+$('bf').value,t=+$('bt').value,sv=$('bv').value;if(sv==='Same-day'&&(f||t)){$('q').innerHTML='Same-day delivery is only available within Metro Manila.';return}
const w=+$('bw').value||1,r=quote(f,t,w,sv,+$('bd').value||0,$('bi').value==='1');$('q').innerHTML=`Estimated total<br><b>${P(r.total)}</b><br><small>Shipping ${P(r.ship)}${r.ins?' + insurance '+P(r.ins):''} | ${SVC[sv].d}</small>`}
/* box abroad */
const BOX={'Small (40 x 30 x 30 cm)':1800,'Medium (50 x 45 x 45 cm)':2800,'Large (60 x 50 x 50 cm)':3900},DEST={'Asia':1,'Middle East':1.3,'Europe':1.7,'North America':1.8};
function bx(){const n=Math.max(1,Math.floor(+$('xn').value||1));$('xq').innerHTML=`Estimated total<br><b>${P(BOX[$('xs').value]*DEST[$('xd').value]*n)}</b>`}
function today(){const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}

/* hero tabs */
function heroTab(n,btn){document.querySelectorAll('.tabs button').forEach(b=>b.classList.remove('on'));btn.classList.add('on');for(let i=0;i<3;i++)$('tp'+i).hidden=i!==n}
function heroRate(){const f=+$('hf').value,t=+$('ht').value,w=+$('hw').value||1,a=quote(f,t,w,'Standard',0,false),b=quote(f,t,w,'Express',0,false);$('hr').innerHTML=`Standard: <b>${P(a.total)}</b> &nbsp;|&nbsp; Express: <b>${P(b.total)}</b>`}
function heroBranch(){window.preQ=$('hb').value.trim();location.hash='#/branches'}

/* back to top */
window.addEventListener('scroll',()=>{$('totop').style.display=window.scrollY>300?'block':'none'});

/* help chat */
const QA=['Enter your tracking number (starts with HX) in the Track tab on the home page. Try HX1000000001.','Shipping starts at P120 (Standard), P220 (Express) and P380 (Same-day), plus extra per kilo and a zone multiplier. Use the Rates page for exact prices.','Go to Padala, enter the receiver and amount, then send. You get a reference code the receiver shows at the chosen branch.','We have 10 sample branches in Metro Manila, Luzon, Visayas and Mindanao. Open the Branches page to search.'];
function toggleChat(){$('chat').hidden=!$('chat').hidden}
function askChat(i){const q=['How do I track?','How much is shipping?','How does padala work?','Where are your branches?'][i],b=$('cbody');b.innerHTML+=`<div class="me">${q}</div>`;setTimeout(()=>{b.innerHTML+=`<div class="bot">${QA[i]}</div>`;b.scrollTop=b.scrollHeight},350);b.scrollTop=b.scrollHeight}
function book(){const s=me();if(!s){location.hash='#/login';return}const n=$('br').value.trim(),f=+$('bf').value,t=+$('bt').value,sv=$('bv').value;if(!n||!$('bp').value.trim()){$('be').textContent='Please fill in receiver name and phone.';return}
if(sv==='Same-day'&&(f||t)){$('be').textContent='Same-day is Metro Manila only.';return}
const w=+$('bw').value||1,r=quote(f,t,w,sv,+$('bd').value||0,$('bi').value==='1'),id='HX'+(1e9+Math.floor(Math.random()*9e9)),L=ships();
L.push({id,o:s.u,s:$('bs').value||s.n,r:n,fr:f,to:t,w,sv,fee:r.total,st:0,pick:$('bk').value,cod:Math.max(0,+$('bc').value||0),ev:[{s:'Booked',t:Date.now(),l:'Online booking'}]});DB.set('hx_s',L);toast('Booked! Tracking: '+id);location.hash='#/track/'+id}

function rfee(a){return a<=1000?30:a<=5000?60:a<=10000?100:Math.round(a*0.012*100)/100}
function rcalc(){const a=+$('ra').value||0;$('rq').innerHTML=`Fee: <b>${P(rfee(a))}</b><br><small>Total to pay ${P(a+rfee(a))}</small>`}

function sendMoney(){const s=me();if(!s){location.hash='#/login';return}const a=+$('ra').value,r=$('rr').value.trim();if(!r||a<1){$('re').textContent='Enter receiver name and amount.';return}
const ref='PD'+Math.floor(1e7+Math.random()*9e7),L=DB.get('hx_p',[]);L.push({ref,o:s.u,r,b:$('rb').value,a,fee:rfee(a)});DB.set('hx_p',L);$('rcpt').innerHTML=`<div class="card" style="margin-top:12px;border-color:#16a34a"><b>Padala sent!</b><br>Reference code: <b>${ref}</b><br>${r} can claim ${P(a)} at the ${$('rb').value} branch.</div>`}

function fb(){const q=$('bq').value.toLowerCase(),g=$('bg').value;$('bt2').innerHTML='<tr><th>City</th><th>Branch</th><th>Region</th><th>Hours</th></tr>'+(BR.filter(b=>b[0].toLowerCase().includes(q)&&(!g||b[2]===g)).map(b=>`<tr><td>${b[0]}</td><td>${b[1]}</td><td>${b[2]}</td><td>8AM-6PM</td></tr>`).join('')||'<tr><td colspan="4">No branch found.</td></tr>')}

function doLogin(){const u=DB.get('hx_u',[]).find(x=>x.u===$('lu').value.trim().toLowerCase()&&x.p===$('lp').value);if(!u){$('le').textContent='Invalid username or password.';return}DB.set('hx_sess',{u:u.u,n:u.n,r:u.r});location.hash=u.r==='admin'?'#/admin':'#/account'}

function doReg(){const U=DB.get('hx_u',[]),u=$('ru').value.trim().toLowerCase(),n=$('rn').value.trim(),p=$('rp').value;if(!u||!n||p.length<4){$('le').textContent='Fill all fields (password 4+ characters).';return}if(U.find(x=>x.u===u)){$('le').textContent='Username already taken.';return}U.push({u,p,n,r:'customer'});DB.set('hx_u',U);DB.set('hx_sess',{u,n,r:'customer'});location.hash='#/account'}

function logout(){DB.set('hx_sess',null);location.hash='#/'}
function adv(i){const L=ships(),x=L[i];x.st++;x.ev.push({s:STAT[x.st],t:Date.now(),l:LOC[x.st]});DB.set('hx_s',L);route()}

window.addEventListener('hashchange',route);
route();