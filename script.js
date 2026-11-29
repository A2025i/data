'use strict';
const KEY='gda_dashboard_v1',$=s=>document.querySelector(s),N=v=>+v||0,pc=(a,b)=>b?a/b*100:0,fm=v=>N(v).toLocaleString('en-IN'),esc=v=>String(v??'').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const K=['name','year','total','vacant','allot','yday','today','pms','pend','target','rem'];
const mk=a=>a.map(r=>Object.fromEntries(K.map((k,i)=>[k,r[i]])));
const DEF=()=>({
p1:mk([['Greenwood Residential Scheme',2024,479,235,244,0,0,224,0,'29/07/2026','Completed'],['Raptinagar Vistar Township And Sports City',2025,1500,161,1339,0,0,1339,0,'17/09/2026','Completed'],['Khorabar Township And Medicity',2023,2513,87,2426,40,40,2426,0,'15/10/2026','Completed'],['Kushmi Enclave',2025,286,241,45,0,0,0,45,'—','In Process'],['Patrakar Puram',2020,240,0,240,14,0,240,0,'24/10/2026','In Process']]),
p2:mk([['Pradhan Mantri Awas Yojana',2018,1500,10,1490,30,30,350,1140,'30/11/2026','In Process'],['Lake View Apartment',2017,192,0,192,0,0,0,192,'—','Process'],['Lohia Enclave',2016,384,55,329,0,0,0,329,'—','Process'],['Vasundhara Phase 3',2016,49,1,48,0,0,0,49,'—','Process'],['Lohiya Enclave First Phase',2015,492,8,484,0,0,0,484,'—','Process'],['Vasundhara Phase 1 (MIG 2 BHK)',2015,241,1,240,0,0,0,240,'—','Process'],['Vasundhara Phase 1 (MIG 3 BHK)',2015,241,1,240,0,0,0,240,'—','Process']]),
vac:[{name:'Raptinagar Sports City',n:113},{name:'Greenwood Residential Scheme',n:246},{name:'Khorabar Township',n:50},{name:'Kushmi Enclave',n:240}],
act:[{name:'Kushmi Enclave',act:'Allotment Letter Issuance',date:'01 December 2026',dept:'Property Section',status:'Upcoming'}],
civil:{total:86,mon:56},con:{total:27,done:24},fin:{pay:null,rtgs:null,rec:null,set:null}});
let D=load(),S={v:'ov',edit:false,q:'',f:'All',sort:null,tab:'p1'},charts={};
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.p1)&&Array.isArray(d.p2)&&Array.isArray(d.vac)&&Array.isArray(d.act)&&d.civil&&d.con&&d.fin)return d}catch(e){}return DEF()}
const stamp=()=>localStorage.getItem(KEY+'_t')||'—';
function persist(){try{localStorage.setItem(KEY,JSON.stringify(D));localStorage.setItem(KEY+'_t',new Date().toLocaleString('en-IN'))}catch(e){alert('Could not save: browser storage unavailable.')}}
// ---- calculations (single source of truth)
const sum=(a,k)=>a.reduce((s,r)=>s+N(r[k]),0),all=()=>[...D.p1,...D.p2];
const M=()=>({tot:sum(all(),'total'),alt:sum(all(),'allot'),vac:sum(D.vac,'n'),pms:sum(all(),'pms'),cp:pc(D.civil.mon,D.civil.total),rp:pc(D.con.done,D.con.total),v12:sum(all(),'vacant')});
function st(r){const rem=(r.rem||'').toLowerCase();if(rem.startsWith('completed'))return['Completed','ok'];const m=/(\d+)\/(\d+)\/(\d+)/.exec(r.target||'');if(m&&new Date(m[3],m[2]-1,m[1])<new Date())return['Overdue','bad'];return rem.includes('in process')?['In Process','cu']:['Pending','warn']}
const chk=r=>N(r.total)!==N(r.vacant)+N(r.allot)||N(r.pms)+N(r.pend)!==N(r.allot);
// ---- UI helpers
const fld=(p,v,t='text',w='')=>S.edit?`<input class="fld ${w}" data-p="${p}" type="${t==='num'?'number':'text'}" value="${esc(v)}" aria-label="${p}">`:(t==='num'?fm(v):esc(v));
const ring=(p,l)=>{const c=2*Math.PI*54;return`<svg class="ring" width="150" height="150" viewBox="0 0 130 130" role="img" aria-label="${l} ${p.toFixed(2)}%"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8B7CFF"/><stop offset=".55" stop-color="#F2A586"/><stop offset="1" stop-color="#FFC9A8"/></linearGradient></defs><circle cx="65" cy="65" r="54" fill="none" stroke="var(--in)" stroke-width="10"/><circle cx="65" cy="65" r="54" fill="none" stroke="url(#rg)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c*Math.min(p,100)/100} ${c}" transform="rotate(-90 65 65)"/><text x="65" y="72" text-anchor="middle">${p.toFixed(1)}%</text></svg>`};
const kpi=(ic,l,v,m)=>`<div class="card kpi"><div class="lb">${l}<i data-lucide="${ic}"></i></div><div class="kv">${v}</div><div class="mt">${m}</div></div>`;
const head=(t,s)=>`<h2>${t}</h2><div class="sub">${s}</div>`;
// ---- tables
const COLS=[['#'],['Scheme','name'],['Year','year','n'],['Total','total','n'],['Vacant','vacant','n'],['Allotted','allot','n'],['Yesterday','yday','n'],['Today','today','n'],['PMS Updated','pms','n'],['Pending','pend','n'],['Target Date','target'],['Remarks','rem'],['Status'],['PMS %'],['']];
function table(k){
 let rows=D[k].map((r,i)=>({r,i})).filter(({r})=>r.name.toLowerCase().includes(S.q.toLowerCase())&&(S.f==='All'||st(r)[0]===S.f));
 if(S.sort&&S.sort.k===k){const c=S.sort.c;rows.sort((a,b)=>(N(a.r[c])-N(b.r[c]))*S.sort.d)}
 const th=COLS.map(c=>`<th ${c[2]?`data-sort="${k}:${c[1]}"`:''}>${c[0]}${S.sort&&S.sort.k===k&&S.sort.c===c[1]?(S.sort.d>0?' ▲':' ▼'):''}</th>`).join('');
 const tr=rows.map(({r,i},n)=>{const s=st(r);return`<tr><td>${n+1}</td>${COLS.slice(1,12).map(c=>`<td>${fld(`${k}.${i}.${c[1]}`,r[c[1]],c[2]?'num':'text')}${c[1]==='pend'&&chk(r)?' <span class="warn" title="Source figures do not reconcile (total ≠ vacant+allotted, or PMS+pending ≠ allotted). Original values preserved.">⚠</span>':''}</td>`).join('')}<td><span class="tag ${s[1]}">${s[0]}</span></td><td>${pc(r.pms,r.allot).toFixed(1)}%</td><td>${S.edit?`<button class="btn sm" data-act="del:${k}:${i}" aria-label="Delete scheme">✕</button>`:''}</td></tr>`}).join('');
 const T=['total','vacant','allot','pms','pend'].map(c=>`${c}: <b class="cu">${fm(sum(D[k],c))}</b>`).join(' &nbsp; ');
 return`<div class="card" style="margin-bottom:16px"><div class="tabs"><b>${k==='p1'?'PHASE 1':'PHASE 2'} REGISTER</b><span class="mt mono">${T}</span>${S.edit?`<button class="btn sm cu" data-act="add:${k}">+ Add scheme</button>`:''}</div><div class="tw"><table><thead><tr>${th}</tr></thead><tbody>${tr||'<tr><td colspan="15">No schemes match the filter.</td></tr>'}</tbody></table></div><div class="mt" style="margin-top:6px">⚠ marks rows where supplied figures do not reconcile; originals are preserved.</div></div>`}
// ---- views
const V={
ov(){const m=M(),a=D.act[0];return head('Executive Overview','Property · Civil works · Contractors · Governance')+`<div class="grid g3">${kpi('building-2','Total Properties',fm(m.tot),'Phase 1 + Phase 2 registers')}${kpi('key-round','Total Allotted',fm(m.alt),pc(m.alt,m.tot).toFixed(1)+'% of all properties')}${kpi('door-open','Vacant Properties',fm(m.vac),'Latest vacancy update (independent of register columns)')}${kpi('database','PMS File Masters Updated',fm(m.pms),pc(m.pms,m.alt).toFixed(1)+'% of allotted')}${kpi('hard-hat','Civil Work Monitoring',`${D.civil.mon} / ${D.civil.total}`,m.cp.toFixed(2)+'% monitored')}${kpi('user-check','Contractor Registration',`${D.con.done} / ${D.con.total}`,m.rp.toFixed(2)+'% registered')}</div><div class="grid g2" style="margin-top:14px"><div class="card"><div class="lb">Upcoming activity</div>${D.act.length?D.act.map(x=>`<div class="tl"><b>${esc(x.name)}</b><div>${esc(x.act)}</div><div class="mt">${esc(x.date)} · ${esc(x.dept)} · ${esc(x.status)}</div></div>`).join(''):'<div class="mt">No activity scheduled.</div>'}</div><div class="card"><canvas id="c_phase"></canvas></div></div>`},
prop(){return head('Property Management','Phase registers · inline editable')+`<div class="tabs"><input class="fld w" id="q" style="max-width:260px" placeholder="Search scheme name" value="${esc(S.q)}" aria-label="Search scheme"><select class="fld" id="f" aria-label="Status filter">${['All','Completed','In Process','Pending','Overdue'].map(o=>`<option ${o===S.f?'selected':''}>${o}</option>`).join('')}</select></div>`+(S.v!=='p2'?table('p1'):'')+(S.v!=='p1'?table('p2'):'')},
vac(){const t=sum(D.vac,'n'),m=M();return head('Vacant Property Monitoring','Latest updated figures')+`<div class="grid g4">${D.vac.map((x,i)=>`<div class="card kpi"><div class="lb">${S.edit?fld(`vac.${i}.name`,x.name,'text','w'):esc(x.name)}${S.edit?`<button class="btn sm" data-act="del:vac:${i}" aria-label="Remove">✕</button>`:''}</div><div class="kv">${fld(`vac.${i}.n`,x.n,'num')}</div><div class="mt">${pc(x.n,t).toFixed(1)}% of total</div></div>`).join('')}</div><div class="card" style="margin:14px 0"><div class="lb">Total vacant <span>${S.edit?'<button class="btn sm cu" data-act="add:vac">+ Add scheme</button>':''}</span></div><div class="kv big">${fm(t)}</div></div><div class="note">Data reconciliation: this latest update totals ${fm(t)}, while the Phase 1 + Phase 2 register "Vacant" columns total ${fm(m.v12)}. Both are kept as supplied; please confirm the authoritative source.</div><div class="grid g2"><div class="card"><canvas id="c_vh"></canvas></div><div class="card"><canvas id="c_vd"></canvas></div></div>`},
civ(){const c=D.civil;return head('Civil Work Monitoring','Work order monitoring progress')+`<div class="grid g2"><div class="card">${ring(pc(c.mon,c.total),'Civil monitoring')}<div class="kv big" style="text-align:center">${fm(c.mon)} / ${fm(c.total)}</div><div class="mt" style="text-align:center">Remaining: <b class="cu">${fm(Math.max(0,N(c.total)-N(c.mon)))}</b> · Completion ${pc(c.mon,c.total).toFixed(2)}%</div></div><div class="card"><div class="lb">Total work orders</div><div class="kv">${fld('civil.total',c.total,'num')}</div><div class="lb">Work orders monitored</div><div class="kv">${fld('civil.mon',c.mon,'num')}</div><div class="bar"><b style="width:${Math.min(100,pc(c.mon,c.total))}%"></b></div></div></div>`},
acc(){const f=D.fin,it=[['pay','Total Payments Processed','wallet'],['rtgs','RTGS Transactions','landmark'],['rec','Pending Reconciliation','scale'],['set','Total Settlement Amount (₹)','indian-rupee']];return head('Accounts, Payments & RTGS Automation','Accounts Software · Digital payments · Bank settlement')+`<div class="grid g4">${it.map(([k,l,ic])=>`<div class="card kpi"><div class="lb">${l}<i data-lucide="${ic}"></i></div><div class="kv">${S.edit?`<input class="fld" data-p="fin.${k}" type="number" value="${f[k]??''}">`:f[k]==null?'<span class="na">Data Not Entered</span>':fm(f[k])}</div></div>`).join('')}</div><div class="card" style="margin-top:14px"><div class="lb">Operational scope</div><ul class="mt" style="line-height:1.9"><li>Accounts payment processing through Accounts Software</li><li>RTGS processing through Accounts Software</li><li>Digital payment management and reconciliation</li><li>Bank settlement tracking</li><li>Fund and expenditure monitoring</li></ul></div>`},
con(){const c=D.con;return head('Contractor Registration','Application processing status')+`<div class="grid g2"><div class="card">${ring(pc(c.done,c.total),'Registration')}<div class="bar"><b style="width:${Math.min(100,pc(c.done,c.total))}%"></b></div><div class="mt" style="text-align:center;margin-top:8px">Pending: <b class="cu">${fm(Math.max(0,N(c.total)-N(c.done)))}</b> · ${pc(c.done,c.total).toFixed(2)}%</div></div><div class="card"><div class="lb">Total applications</div><div class="kv">${fld('con.total',c.total,'num')}</div><div class="lb">Completed / registered</div><div class="kv">${fld('con.done',c.done,'num')}</div></div></div>`},
rep(){return head('Reports & Analytics','Charts refresh with every data change')+`<div class="grid gc">${['c_phase','c_va','c_pms','c_civ','c_con','c_vd'].map(i=>`<div class="card"><canvas id="${i}"></canvas></div>`).join('')}</div>`+`<div class="card" style="margin-top:14px"><div class="lb">Upcoming activities ${S.edit?'<button class="btn sm cu" data-act="add:act">+ Add activity</button>':''}</div>${D.act.map((x,i)=>`<div class="tl">${['name','act','date','dept','status'].map(k=>fld(`act.${i}.${k}`,x[k],'text','w')).join(' ')}${S.edit?`<button class="btn sm" data-act="del:act:${i}">✕</button>`:''}</div>`).join('')}</div>`},
set(){return head('Settings','Data and appearance')+`<div class="card"><p class="mt">Data is stored in this browser (LocalStorage). Last saved: <b class="mono">${stamp()}</b></p><button class="btn" data-act="theme">Toggle theme</button> <button class="btn" data-act="reset">Reset to default data</button></div>`}};
V.p1=V.p2=V.prop;
// ---- charts
function ch(id,type,labels,sets,o={}){const el=document.getElementById(id);if(!el)return;if(charts[id])charts[id].destroy();const cs=getComputedStyle(document.documentElement);Chart.defaults.color=cs.getPropertyValue('--tx2');const P=['#F2A586','#8B7CFF','#6EE7D8','#6A6D96','#A7A198','#83B69A','#D9AC6D'];
 charts[id]=new Chart(el,{type,data:{labels,datasets:sets.map((s,i)=>({backgroundColor:type==='line'?P[0]:P,borderColor:cs.getPropertyValue('--bd'),...s}))},options:{responsive:true,maintainAspectRatio:true,plugins:{title:{display:!!o.t,text:o.t,color:cs.getPropertyValue('--tx')},legend:{display:type==='doughnut'||!!o.lg}},indexAxis:o.ix,scales:type==='doughnut'?{}:{x:{stacked:!!o.st},y:{stacked:!!o.st,beginAtZero:true}}}})}
function drawCharts(){const m=M(),a=all(),P=['#F2A586','#8B7CFF','#6EE7D8'];
 ch('c_phase','doughnut',['Phase 1','Phase 2'],[{data:[sum(D.p1,'total'),sum(D.p2,'total')]}],{t:'Phase 1 vs Phase 2 properties'});
 ch('c_va','bar',['Phase 1','Phase 2'],[{label:'Vacant',data:[sum(D.p1,'vacant'),sum(D.p2,'vacant')],backgroundColor:'#8B7CFF'},{label:'Allotted',data:[sum(D.p1,'allot'),sum(D.p2,'allot')],backgroundColor:'#F2A586'}],{t:'Vacant vs allotted (register)',st:1,lg:1});
 ch('c_pms','bar',a.map(r=>r.name.slice(0,16)),[{data:a.map(r=>N(r.pms))}],{t:'Scheme-wise PMS updates'});
 ch('c_civ','doughnut',['Monitored','Remaining'],[{data:[N(D.civil.mon),Math.max(0,N(D.civil.total)-N(D.civil.mon))],backgroundColor:['#F2A586','#6A6D96']}],{t:'Civil work monitoring'});
 ch('c_con','doughnut',['Registered','Pending'],[{data:[N(D.con.done),Math.max(0,N(D.con.total)-N(D.con.done))],backgroundColor:['#F2A586','#6A6D96']}],{t:'Contractor registration'});
 ch('c_vd','doughnut',D.vac.map(x=>x.name),[{data:D.vac.map(x=>N(x.n))}],{t:'Vacancy distribution'});
 ch('c_vh','bar',D.vac.map(x=>x.name),[{data:D.vac.map(x=>N(x.n))}],{t:'Scheme-wise vacancy',ix:'y'})}
// ---- render
const NAV=[['ov','Executive Overview','layout-dashboard'],['prop','Property Management','building-2'],['p1','Phase 1','layers'],['p2','Phase 2','layers'],['vac','Vacant Property Monitoring','door-open'],['civ','Civil Work Monitoring','hard-hat'],['acc','Accounts & Payments','landmark'],['con','Contractor Registration','user-check'],['rep','Reports & Analytics','bar-chart-3'],['set','Settings','settings']];
function render(){$('#nav').innerHTML=NAV.map(n=>`<button data-act="nav:${n[0]}" class="${S.v===n[0]?'on':''}"><i data-lucide="${n[2]}"></i>${n[1]}</button>`).join('');
 $('#main').innerHTML=V[S.v]();$('#editflag').hidden=!S.edit;$('#cancelBtn').hidden=!S.edit;$('[data-act=edit]').style.display=S.edit?'none':'';$('#saved').textContent=stamp();
 try{drawCharts()}catch(e){console.warn('Chart error',e)}try{lucide.createIcons()}catch(e){}}
// ---- events
function setPath(p,v){const a=p.split('.');let o=D;for(let i=0;i<a.length-1;i++)o=o[a[i]];o[a.at(-1)]=v}
document.addEventListener('change',e=>{const t=e.target;if(t.id==='f'){S.f=t.value;return render()}if(!t.dataset.p)return;let v=t.value;if(t.type==='number'){if(v===''&&t.dataset.p.startsWith('fin'))v=null;else{v=Number(v);if(!isFinite(v)||v<0){alert('Enter a non-negative number.');return render()}}}setPath(t.dataset.p,v);render()});
document.addEventListener('input',e=>{if(e.target.id==='q'){S.q=e.target.value;render();const q=$('#q');q.focus();q.setSelectionRange(q.value.length,q.value.length)}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-sort]');if(!b)return;
 if(b.dataset.sort){const[k,c]=b.dataset.sort.split(':');S.sort=S.sort&&S.sort.k===k&&S.sort.c===c?{k,c,d:-S.sort.d}:{k,c,d:1};return render()}
 const[a,x,y]=b.dataset.act.split(':');
 if(a==='nav'){S.v=x;document.body.classList.remove('mo');return render()}
 if(a==='menu'){document.body.classList.toggle(innerWidth<=1024?'mo':'nc')}
 if(a==='theme'){const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;localStorage.setItem(KEY+'_theme',t);render()}
 if(a==='edit'){S.edit=true;render()}
 if(a==='save'){persist();S.edit=false;render()}
 if(a==='cancel'){D=load();S.edit=false;render()}
 if(a==='add'){const n={p1:()=>({name:'New scheme',year:new Date().getFullYear(),total:0,vacant:0,allot:0,yday:0,today:0,pms:0,pend:0,target:'—',rem:'Pending'}),vac:()=>({name:'New scheme',n:0}),act:()=>({name:'Scheme',act:'Activity',date:'',dept:'',status:'Upcoming'})};D[x].push((n[x]||n.p1)());render()}
 if(a==='del'&&confirm('Delete this entry?')){D[x].splice(+y,1);render()}
 if(a==='reset'&&confirm('Reset ALL data to the original supplied figures? This cannot be undone.')){D=DEF();persist();S.edit=false;render()}
 if(a==='pres'){document.body.classList.toggle('pres');document.body.classList.contains('pres')?document.documentElement.requestFullscreen?.().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen();render()}
 if(a==='lock'){sessionStorage.removeItem('gda_auth');gate()}
 if(a==='xls')xls();if(a==='pdf')pdf()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('pres'))document.body.classList.remove('pres')});
// ---- exports
function xls(){try{const wb=XLSX.utils.book_new(),H=r=>({Scheme:r.name,Year:r.year,Total:r.total,Vacant:r.vacant,Allotted:r.allot,Yesterday:r.yday,Today:r.today,'PMS Updated':r.pms,Pending:r.pend,'Target Date':r.target,Remarks:r.rem,Status:st(r)[0]}),m=M(),A=(n,d)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(d),n);
 A('Summary',[{Metric:'Total Properties',Value:m.tot},{Metric:'Allotted',Value:m.alt},{Metric:'Vacant (latest)',Value:m.vac},{Metric:'PMS Updated',Value:m.pms},{Metric:'Civil Monitored',Value:`${D.civil.mon}/${D.civil.total}`},{Metric:'Contractors Registered',Value:`${D.con.done}/${D.con.total}`}]);
 A('Phase 1',D.p1.map(H));A('Phase 2',D.p2.map(H));A('Vacant',D.vac.map(x=>({Scheme:x.name,Vacant:x.n})));
 A('Civil Work',[{Total:D.civil.total,Monitored:D.civil.mon,Remaining:D.civil.total-D.civil.mon,'Completion %':+pc(D.civil.mon,D.civil.total).toFixed(2)}]);
 A('Contractors',[{Total:D.con.total,Registered:D.con.done,Pending:D.con.total-D.con.done,'Completion %':+pc(D.con.done,D.con.total).toFixed(2)}]);
 A('Accounts',Object.entries(D.fin).map(([k,v])=>({Item:k,Value:v??'Data Not Entered'})));A('Activities',D.act);
 XLSX.writeFile(wb,'GDA_Dashboard_Report.xlsx')}catch(e){alert('Excel export failed: '+e.message)}}
function pdf(){try{const{jsPDF}=window.jspdf,d=new jsPDF(),m=M();let y=18;const L=(t,s=10,b=0)=>{if(y>280){d.addPage();y=18}d.setFontSize(s);d.setFont('helvetica',b?'bold':'normal');d.text(String(t),14,y);y+=s*.6+2};
 L('GORAKHPUR DEVELOPMENT AUTHORITY',15,1);L('DIGITAL TRANSFORMATION & GOVERNANCE REPORT',11,1);L('Generated: '+new Date().toLocaleString('en-IN'),9);y+=4;
 L('Executive Summary',12,1);[`Total properties: ${fm(m.tot)}`,`Allotted: ${fm(m.alt)}`,`Vacant (latest update): ${fm(m.vac)}`,`PMS file masters updated: ${fm(m.pms)}`,`Civil work monitoring: ${D.civil.mon}/${D.civil.total} (${m.cp.toFixed(2)}%)`,`Contractor registration: ${D.con.done}/${D.con.total} (${m.rp.toFixed(2)}%)`].forEach(t=>L(t));y+=4;
 [['Phase 1','p1'],['Phase 2','p2']].forEach(([n,k])=>{L(n+' Property Register',12,1);D[k].forEach(r=>L(`${r.name} (${r.year}) | T ${r.total} V ${r.vacant} A ${r.allot} PMS ${r.pms} Pend ${r.pend} | ${r.target} | ${st(r)[0]}`,8));y+=3});
 L('Vacant Property Report',12,1);D.vac.forEach(x=>L(`${x.name}: ${x.n}`));L(`Total: ${m.vac}`);y+=3;
 L('Accounts',12,1);Object.entries(D.fin).forEach(([k,v])=>L(`${k}: ${v??'Data Not Entered'}`));
 d.save('GDA_Dashboard_Report.pdf')}catch(e){alert('PDF export failed: '+e.message)}}
// ---- init
document.documentElement.dataset.theme=localStorage.getItem(KEY+'_theme')||'dark';
setInterval(()=>$('#clock').textContent=new Date().toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'medium'}),1000);
render();

// 3D tilt + light sheen on glass cards
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){document.addEventListener('mousemove',e=>{const c=e.target.closest('.kpi,.card:has(.ring)');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--ry',((x-.5)*10).toFixed(2)+'deg');c.style.setProperty('--rx',((.5-y)*10).toFixed(2)+'deg');c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%')});document.addEventListener('mouseout',e=>{const c=e.target.closest('.kpi,.card:has(.ring)');if(c){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}})}

// access gate (front-end only; deters casual access, not a substitute for server-side security)
const AUTH=2087564196,H=s=>{let h=5381;for(const c of s)h=((h*33)^c.charCodeAt(0))>>>0;return h};
function gate(){const ok=sessionStorage.getItem('gda_auth')==='1';document.body.classList.toggle('locked',!ok);if(!ok)setTimeout(()=>$('#pw').focus(),50)}
$('#lf').addEventListener('submit',e=>{e.preventDefault();const p=$('#pw');if(H(p.value)===AUTH){sessionStorage.setItem('gda_auth','1');p.value='';$('#lerr').textContent='';gate();render()}else{$('#lerr').textContent='Incorrect password. Try again.';p.value='';const f=$('#lf');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');p.focus()}});
gate();

document.addEventListener('click',e=>{if(document.body.classList.contains('mo')&&!e.target.closest('nav,[data-act=menu]'))document.body.classList.remove('mo')});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{Object.values(charts).forEach(c=>c.resize());if(innerWidth>1024)document.body.classList.remove('mo')},120)});
