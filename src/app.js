/* ===================== platform ===================== */
const STR=[{id:'read',name:'القراءة',c:'#2f6fed'},{id:'write',name:'الكتابة',c:'#12a37f'},{id:'lang',name:'اللغة',c:'#f2a516'},{id:'speak',name:'التحدث',c:'#d6457a'},{id:'listen',name:'الاستماع',c:'#7b61ff'}];
const store=(()=>{let ls=null;try{ls=window.localStorage;ls.setItem('_m','1');ls.removeItem('_m')}catch(e){ls=null}const mem={};
 return{get(k){try{const v=ls?ls.getItem(k):mem[k];return v?JSON.parse(v):null}catch(e){return null}},set(k,v){const s=JSON.stringify(v);if(ls){try{ls.setItem(k,s);return}catch(e){}}mem[k]=s},del(k){if(ls)try{ls.removeItem(k)}catch(e){}delete mem[k]}}})();
const GRADE=G.n,KEY='masar.ar.v2.g'+GRADE,SUBK='masar.ar.v2.subs',ASGK='masar.ar.v2.assign';
const S=STR.map(s=>({...s}));
/* listening is paused until the voice key is added: set LISTEN_ON=true to restore it */
const LISTEN_ON=true,SKV=SK.filter(k=>LISTEN_ON||k.s!=='listen'),SKIDS=new Set(SKV.map(k=>k.id));
const T=SKV.map(k=>({...k,pre:k.pre.filter(p=>SKIDS.has(p)),s:S.find(s=>s.id===k.s),st:'r',pts:0}));
const byId=Object.fromEntries(T.map(t=>[t.id,t]));
const kids={};T.forEach(t=>t.pre.forEach(p=>(kids[p]=kids[p]||[]).push(t.id)));
const anc=id=>{const o=new Set,st=[...byId[id].pre];while(st.length){const x=st.pop();if(!o.has(x)){o.add(x);st.push(...byId[x].pre)}}return o};
const desc=id=>{const o=new Set,st=[...(kids[id]||[])];while(st.length){const x=st.pop();if(!o.has(x)){o.add(x);st.push(...(kids[x]||[]))}}return o};
let U={placed:false,since:0,log:[]},cur='moe',role='s',term='all',sel=null,selSub=null,pct=false,tTab='ov';
const M0=G.M0,L0=G.L0;
function load(){const sv=store.get(KEY);T.forEach(t=>{t.st='r';t.pts=0});U={placed:false,since:0,log:[]};
 if(sv){U={placed:!!sv.placed,since:sv.since||0,log:sv.log||[],lx:sv.lx||{base:{},les:{}},tkc:sv.tkc||{}};T.forEach(t=>{if(sv.st&&sv.st[t.id])t.st=sv.st[t.id];if(sv.pts&&sv.pts[t.id])t.pts=sv.pts[t.id]})}}
function save(){store.set(KEY,{tkc:U.tkc||{},placed:U.placed,since:U.since,log:U.log.slice(-400),st:Object.fromEntries(T.map(t=>[t.id,t.st])),pts:Object.fromEntries(T.filter(t=>t.pts).map(t=>[t.id,t.pts])),lx:U.lx})}
const logEv=(k,id,ok)=>{U.log.push({t:Date.now(),k,id,ok});save()};
let subs=()=>store.get(SUBK)||[],setSubs=v=>store.set(SUBK,v);
let assigned=()=>store.get(ASGK)||[],setAsg=v=>store.set(ASGK,v);
const ready=t=>t.st==='r'&&t.pre.every(p=>byId[p].st!=='r');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>esc(s).replace(/\[\[(.+?)\]\]/g,'<mark>$1</mark>');
const VT=()=>T.filter(t=>term==='all'||t.t===term);
const vis=()=>S.filter(s=>VT().some(t=>t.s===s));
function stats(s,sub){const ts=VT().filter(t=>(!s||t.s===s)&&(!sub||t.sub===sub));return{m:ts.filter(t=>t.st==='m').length,l:ts.filter(t=>t.st==='l').length,n:ts.length}}
const TN=k=>({T1:['الفصل الأول','Autumn'],T2:['الفصل الثاني','Spring'],T3:['الفصل الثالث','Summer']}[k][cur==='uk'?1:0]);
const GRADES=[6,7,8,9,10,11,12];
const glabel=g=>cur==='moe'?['الصف '+g,'السنة '+(g+1)+' بريطاني']:['السنة '+(g+1)+' بريطاني','الصف '+g];
const kcDue=()=>U.since>=8;
const isTF=it=>it.o&&it.o.length===2&&/^(صح|خطأ)$/.test(it.o[0]);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const $=id=>document.getElementById(id);
const VIEWS=['home','intro','learn','test','teach'];
function show(v){VIEWS.forEach(x=>$(x).hidden=x!==v);window.scrollTo({top:0});stopSay()}

/* ---------- wheel (counter-clockwise from the top, for right-to-left reading) ---------- */
const C=210,R=190,R0=62;
const pt=(a,r)=>[C-r*Math.sin(a),C-r*Math.cos(a)];
const arc=(a0,a1,r0,r1)=>{const[x0,y0]=pt(a0,r1),[x1,y1]=pt(a1,r1),[x2,y2]=pt(a1,r0),[x3,y3]=pt(a0,r0),L=a1-a0>Math.PI?1:0;return`M${x0} ${y0}A${r1} ${r1} 0 ${L} 0 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${L} 1 ${x3} ${y3}Z`};
const rad=f=>Math.sqrt(R0*R0+f*(R*R-R0*R0));
const short=t=>{let x=t.les.replace(/^[^:]*:\s*/,'').replace(/\s*\(.*?\)\s*/g,' ').replace(/\s+-\s+.*$/,'').trim();return x.length>20?x.slice(0,19)+'…':x};
const radText=(a,r0,r1,txt,fs,extra)=>{const rm=(r0+r1)/2,[x,y]=pt(a,rm);let deg=Math.atan2(-Math.cos(a),-Math.sin(a))*180/Math.PI;if(deg>90)deg-=180;else if(deg<-90)deg+=180;
 return`<text x="${x}" y="${y}" transform="rotate(${deg.toFixed(1)} ${x} ${y})" text-anchor="middle" dominant-baseline="central" font-size="${fs}" pointer-events="none" ${extra||''}>${esc(txt)}</text>`};
/* skills missed in the term knowledge check that the student has since progressed in */
const tkMiss=t=>{const k=U.tkc&&U.tkc[t.t];return!!(k&&k.miss.includes(t.id))};
const gained=t=>{if(!tkMiss(t))return false;if(t.st!=='r')return true;const L=U.lx&&U.lx.les&&U.lx.les[t.id];return!!(L&&Object.values(L).some(x=>x&&(x.ever||x.pts>0)))};
function baseHTML(){const ks=(term==='all'?['T1','T2','T3']:[term]).filter(k=>T.some(t=>t.t===k&&LX[t.id]));if(!ks.length)return'';
 return`<div class="sec" style="margin-top:14px">خطّ الأساس من الفحص المعرفيّ</div>`+ks.map(k=>{const R=U.tkc&&U.tkc[k],ts=T.filter(t=>t.t===k),cur=Math.round(100*ts.filter(t=>t.st!=='r').length/Math.max(1,ts.length));
  if(!R)return`<div class="bline"><b>${TN(k)}</b><span class="bt">لم يُجرَ بعد</span>${role==='s'&&typeof TKC!=='undefined'&&TKC[k]?`<button class="ghost sm" data-tkgo="${k}">ابدأ الفحص</button>`:''}</div>`;
  const g=ts.filter(gained).length;
  return`<div class="bline"><b>${TN(k)}</b><div class="bbar" role="img" aria-label="خطّ الأساس ${R.pct}% والتقدّم الآن ${cur}%"><i class="now" style="width:${cur}%"></i><i class="bs" style="inset-inline-start:${R.pct}%"></i></div><span class="bt">الأساس <strong>${R.pct}%</strong> · الآن <strong>${cur}%</strong>${g?` · <span class="gain">↑ ${g} مهارة تقدّمت فيها بعد الفحص</span>`:''}</span></div>`}).join('')+`<p class="bkey"><span class="gain">↑</span> علامة ذهبية على كلّ مهارة فاتتك في الفحص ثمّ تقدّمت فيها.</p>`}
function wheelSVG(rows,center,selId){let a=0;const tot=rows.reduce((x,r)=>x+r.n,0),gap=0.012;let h='';
 const seg=(sv,sub,n,m,l,a0,a1)=>{const mid=(a0+a1)/2,on=selId===sv.id&&(!selSub||!sub||selSub===sub),off=on?10:0,dx=-off*Math.sin(mid),dy=-off*Math.cos(mid),fm=m/n,fl=(m+l)/n,dim=selId&&!on,nm=sv.name+(sub?' · '+sub:'');
  return`<g class="sl" tabindex="0" role="button" aria-label="${esc(nm)}: ${m} متقنة، ${l} متعلَّمة من ${n}" data-id="${sv.id}"${sub?` data-sub="${esc(sub)}"`:''} transform="translate(${dx} ${dy})"><path class="base" d="${arc(a0,a1,R0,R)}" fill="${sv.c}" fill-opacity="${dim?.07:.14}"/>`+
  (fl>fm?`<path d="${arc(a0,a1,rad(fm),rad(fl))}" fill="${sv.c}" fill-opacity="${dim?.2:.45}"/>`:'')+(fm>0?`<path d="${arc(a0,a1,R0,rad(fm))}" fill="${sv.c}" fill-opacity="${dim?.35:1}"/>`:'')+(()=>{const[x,y]=pt(mid,(R0+R)/2+8),nm2=sub||sv.name;return`<g class="slabel" pointer-events="none"><rect x="${x-nm2.length*5.2-10}" y="${y-15}" width="${nm2.length*10.4+20}" height="30" rx="15" fill="var(--panel)" stroke="${sv.c}" stroke-width="2"/><text x="${x}" y="${y+1}" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="700" fill="var(--ink)">${esc(nm2)}</text></g>`})()+`</g>`};
 rows.forEach(r=>{const span=2*Math.PI*r.n/tot,a0=a+gap,a1=a+span-gap,subs=[...new Set(VT().filter(t=>t.s===r.s&&t.sub).map(t=>t.sub))];
  const selHere=selId===r.s.id;
  if(selHere){const ts=VT().filter(t=>t.s===r.s),lw=(a1-a0)/ts.length,mid=(a0+a1)/2,dx=-10*Math.sin(mid),dy=-10*Math.cos(mid);h+=`<g transform="translate(${dx} ${dy})">`;
   ts.forEach((t,k)=>{const b0=a0+k*lw+(k?.004:0),b1=a0+(k+1)*lw-(k<ts.length-1?.004:0),dimL=selSub&&t.sub!==selSub,op=dimL?.35:1,fr=t.st==='m'?1:t.st==='l'?.55:0,[nx,ny]=pt((b0+b1)/2,R-14);
    h+=`<g class="lw" tabindex="0" role="button" data-start="${t.id}" data-n="${k+1}" aria-label="درس ${k+1}: ${esc(t.les)}" opacity="${op}"><path class="base" d="${arc(b0,b1,R0,R)}" fill="${r.s.c}" fill-opacity="${ready(t)||!U.placed?.2:.1}"/>`+(fr?`<path d="${arc(b0,b1,R0,rad(fr))}" fill="${r.s.c}" fill-opacity="${t.st==='m'?1:.5}"/>`:'')+(lw*(R0+R)/2>9?radText((b0+b1)/2,R0+4,R-4,short(t),Math.max(8,Math.min(12,lw*(R0+R)/2*.62)),`font-weight="700" fill="var(--ink)"`):'')+(gained(t)?(()=>{const[gx,gy]=pt((b0+b1)/2,R+12);return`<circle cx="${gx}" cy="${gy}" r="8" fill="#e0a800" stroke="var(--panel)" stroke-width="2"/><text x="${gx}" y="${gy+4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">↑</text>`})():'')+`<title>${esc(t.les)}${gained(t)?' · تقدّمت فيها بعد الفحص المعرفيّ':''}</title></g>`});h+='</g>'}
  else if(subs.length>1){let b=a0;subs.forEach((sb,k)=>{const st=stats(r.s,sb),sp=(a1-a0)*st.n/r.n;h+=seg(r.s,sb,st.n,st.m,st.l,b+(k?gap/3:0),b+sp-(k<subs.length-1?gap/3:0));b+=sp})}
  else h+=seg(r.s,'',r.n,r.m,r.l,a0,a1);a+=span});
 return h+`<g class="ctr" id="ctr" tabindex="0" role="button" aria-label="تبديل بين العدد والنسبة"><circle cx="${C}" cy="${C}" r="${R0-6}" fill="var(--panel)" stroke="var(--line)"/><text x="${C}" y="${C+6}" text-anchor="middle" font-size="24" font-weight="700" fill="var(--ink)" direction="ltr">${center[0]}</text><text x="${C}" y="${C+28}" text-anchor="middle" font-size="${center[1].length>6?13:15}" font-weight="${selId?700:400}" fill="${selId?'var(--ink)':'var(--mute)'}">${esc(center[1])}</text></g>`}

/* ---------- student home ---------- */
function draw(){
 const rows=vis().map(s=>({s,...stats(s)})),st=stats();
 const ss=sel&&stats(sel,selSub);$('wheel').innerHTML=wheelSVG(rows,sel?[(ss.m+ss.l)+'/'+ss.n,selSub||sel.name]:[pct?Math.round(100*(st.m+st.l)/st.n)+'%':(st.m+st.l)+'/'+st.n,'مهارة'],sel&&sel.id);
 $('wles').innerHTML='';
 $('grades').innerHTML=GRADES.map(g=>{const[a,b]=glabel(g),ok=READY.includes(g);return`<button role="tab" aria-selected="${g===GRADE}" class="${g===GRADE?'on':''}" ${g===GRADE?'':ok?`data-gogr="${g}"`:'disabled title="قيد الإعداد"'}>${a}<small>${b}</small></button>`}).join('');
 $('terms').innerHTML=[['all','العام كاملًا'],['T1',TN('T1')],['T2',TN('T2')],['T3',TN('T3')]].map(([k,l])=>`<button role="tab" aria-selected="${term===k}" data-term="${k}" class="${term===k?'on':''}">${l}</button>`).join('');
 $('legend').innerHTML=rows.map(r=>`<button data-id="${r.s.id}" class="${sel===r.s?'on':''}"><span class="dot" style="background:${r.s.c}"></span>${esc(r.s.name)}<small>${r.m+r.l}/${r.n}</small>${(()=>{const n=VT().filter(t=>t.s===r.s&&gained(t)).length;return n?`<small class="gain">↑${n}</small>`:''})()}</button>`).join('');
 {const bx=$('base');if(bx)bx.innerHTML=baseHTML()}
 drawSide();
 const[a1,b1]=glabel(GRADE);$('who').innerHTML=(role==='s'?'طالب':'المعلّم')+` · ${a1} · ${b1}<br>2026-27`;
 $('note').textContent=G.note;
 if(typeof hdr==='function')hdr();
}
function topicRow(t,asg){const blocked=kcDue();
 return`<div class="topic ${asg?'asg':''}"><span class="dot" style="background:${t.s.c}"></span><div class="t"><div>${esc(t.n)}</div><small>${t.x==='c'||t.x==='f'?`<b class="xb x${t.x}">${{c:'أساسي في الامتحان',f:'متكرر في الامتحان'}[t.x]}</b>`:''}${esc(t.les)} · ${TN(t.t)}${t.pts?' · '+t.pts+'/5':''}</small></div><button class="go sm" data-go="${t.id}" ${blocked?'disabled title="أكمل فحص التقدّم أولًا"':''}>ابدأ</button></div>`}
const cnt=t=>{const ob=t.items.filter(i=>!i.k);return{h:ob.filter(i=>i.src==='h'||isTF(i)).length,k:ob.filter(i=>!(i.src==='h'||isTF(i))).length,e:t.items.length-ob.length}};
const stIcon=t=>(gained(t)?'<b class="lst g" title="تقدّمت فيها بعد الفحص المعرفيّ">↑</b>':'')+(t.st==='m'?'<b class="lst m" title="متقَن">✓</b>':t.st==='l'?'<b class="lst l" title="متعلَّم">●</b>':ready(t)?'<b class="lst r" title="جاهز للتعلّم">○</b>':'<b class="lst k" title="يحتاج تمهيدًا">🔒</b>');
function lessonRow(t,num){const c=cnt(t),blocked=kcDue();
 return`<div class="topic les ${t.st}">${num?`<b class="lnum" style="background:${t.s.c}">${num}</b>`:`<span class="dot" style="background:${t.s.c}"></span>`}${stIcon(t)}<div class="t"><div>${esc(t.les.replace(/^[^:]*:\s*/,''))}</div><small>${esc(t.n)}</small><div class="mix"><span class="mk">نمط الكتاب ${c.k}</span><span class="mh">نمط الامتحان ${c.h}</span><span class="me">مقالي ${c.e}</span><span class="lv" title="ثلاثة مستويات متدرّجة"><i></i><i></i><i></i></span>${!ready(t)&&t.st==='r'?`<span class="pre">يُنصح أوّلًا: ${t.pre.filter(p=>byId[p].st==='r').map(p=>esc(byId[p].n)).join('، ')}</span>`:''}</div></div><button class="${t.st==='r'?'go':'ghost'} sm" data-go="${t.id}" ${blocked?'disabled title="أكمل فحص التقدّم أولًا"':''}>${t.st==='r'?'ابدأ':'راجع'}</button></div>`}
const genre=t=>(t.les.match(/^([^:]+):/)||[,''])[1].replace(/^(قصة قصيرة|قصة)$/,'قصة قصيرة');
function lessonList(list,all){all=all||list;const terms=['T1','T2','T3'].filter(k=>list.some(t=>t.t===k));
 return terms.map(k=>`<div class="sub2">${TN(k)} · ${list.filter(t=>t.t===k).length} دروس</div>`+list.filter(t=>t.t===k).map(t=>lessonRow(t,all.indexOf(t)+1)).join('')).join('')}
let popT=null;
function showPop(g){const id=g.dataset.id,sub=g.dataset.sub||null,sv=S.find(x=>x.id===id),st=stats(sv,sub),ts=VT().filter(t=>t.s===sv&&(!sub||t.sub===sub)),rd=U.placed?ts.filter(ready):ts.filter(t=>t.st==='r');
 const P=$('wpop'),host=$('wwrap').getBoundingClientRect(),b=g.getBoundingClientRect();
 P.innerHTML=`<h4><span class="dot" style="background:${sv.c}"></span>${esc(sv.name)}${sub?` · <span>${esc(sub)}</span>`:''}</h4><p class="pc"><b>${st.m}</b> متقنة · <b>${st.l}</b> متعلَّمة · <b>${st.n-st.m-st.l}</b> متبقية من ${st.n}</p>`+
 (rd.length?`<div class="pt">${U.placed?'جاهزة للتعلّم':'دروس الفرع'}</div><div class="pl">${rd.slice(0,6).map(t=>`<button data-go="${t.id}" ${kcDue()?'disabled':''}><span>${esc(t.les.replace(/^[^:]*:\s*/,''))}</span><small>${esc(t.n)} · ${TN(t.t)}</small></button>`).join('')}</div>`:`<p class="pc">أتقنتَ كلّ ما هو متاح هنا الآن.</p>`)+
 `<button class="linkb" data-popall="${id}" ${sub?`data-sub="${esc(sub)}"`:''}>كلّ دروس ${esc(sub||sv.name)} (${ts.length}) ←</button>`;
 P.hidden=false;const pw=P.offsetWidth,ph=P.offsetHeight,cx=b.left+b.width/2-host.left,cy=b.top+b.height/2-host.top;
 let x=Math.min(Math.max(cx-pw/2,4),host.width-pw-4),y=cy<host.height/2?b.bottom-host.top+4:b.top-host.top-ph-4;y=Math.max(y,-20);P.style.left=x+'px';P.style.top=y+'px'}
const hidePop=()=>{const P=$('wpop');if(P)P.hidden=true};
function showLesPop(g){const t=byId[g.dataset.go],c=cnt(t),P=$('wpop'),host=$('wwrap').getBoundingClientRect(),b=g.getBoundingClientRect();
 P.innerHTML=`<h4><b class="lnum" style="background:${t.s.c}">${g.dataset.n}</b>${esc(t.les.replace(/^[^:]*:\s*/,''))}</h4><p class="pc">${esc(t.n)} · ${TN(t.t)}</p><p class="pc">${{m:'متقَن ✓',l:'متعلَّم ●',r:ready(t)?'جاهز للتعلّم ○':'يُنصح بتمهيد قبله'}[t.st]}</p><div class="mix"><span class="mk">نمط الكتاب ${c.k}</span><span class="mh">نمط الامتحان ${c.h}</span><span class="me">مقالي ${c.e}</span></div><div class="acts" style="margin:10px 0 0"><button class="go sm" data-go="${t.id}" ${kcDue()?'disabled':''}>${t.st==='r'?'ابدأ الدرس':'راجع الدرس'}</button></div>`;
 P.hidden=false;const pw=P.offsetWidth,ph=P.offsetHeight,cx=b.left+b.width/2-host.left,cy=b.top+b.height/2-host.top;P.style.left=Math.min(Math.max(cx-pw/2,4),host.width-pw-4)+'px';P.style.top=Math.max(cy<host.height/2?b.bottom-host.top+4:b.top-host.top-ph-4,-20)+'px'}
if(0)document.addEventListener('mouseover',e=>{const lg=e.target.closest&&e.target.closest('#wheel .lw');if(lg){clearTimeout(popT);showLesPop(lg);return}const g=e.target.closest&&e.target.closest('#wheel .sl');if(g){clearTimeout(popT);showPop(g);return}
 if(e.target.closest&&e.target.closest('#wpop')){clearTimeout(popT);return}if($('wpop')&&!$('wpop').hidden){clearTimeout(popT);popT=setTimeout(hidePop,300)}});
if(0)document.addEventListener('focusin',e=>{const g=e.target.closest&&e.target.closest('#wheel .sl');if(g)showPop(g)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePop()});
function drawSide(){
 const st=stats(sel,selSub),list=VT().filter(t=>(!sel||t.s===sel)&&(!selSub||t.sub===selSub));
 const rd=list.filter(ready).sort((a,b)=>({c:0,f:1,'':2}[a.x]-{c:0,f:1,'':2}[b.x])),lk=list.filter(t=>t.st==='r'&&!ready(t));
 const subGroups=arr=>{const g=[...new Set(arr.map(t=>t.sub))];return g.map(sb=>`<div class="sub2">${esc(sb)}</div>`+arr.filter(t=>t.sub===sb).map(t=>topicRow(t)).join('')).join('')};
 let h='';
 {const ks=['T1','T2','T3'].filter(k=>typeof TKC!=='undefined'&&TKC[k]&&!(U.tkc&&U.tkc[k])),k=term!=='all'&&ks.includes(term)?term:ks[0];
 if(role==='s'&&k)h+=`<div class="banner"><p><strong>الفحص المعرفيّ ${TN(k).replace(/^ال/,"لل")}.</strong> فحص واحد شامل في مرحلة واحدة: ${TKC[k].items.length} سؤالًا تحليليًّا، سؤال لكلّ مهارة من مهارات ${TN(k)}، بلا تصحيح فوري. نتيجته خطّ الأساس أسفل عجلتك، وتُفتح بعده دروس الفصل.</p><div class="acts"><button class="go" data-tkgo="${k}">ابدأ الفحص المعرفيّ</button>${U.placed?'':'<button class="ghost" id="demo">استخدم بيانات نموذجية</button>'}</div></div>`;}
 if(U.placed&&kcDue())h+=`<div class="banner"><p><strong>حان فحص التقدّم.</strong> تعلّمتَ ${U.since} مهارات منذ آخر فحص. الفحص يثبّت ما أتقنته، ويعيد إلى التعلّم ما يحتاج إلى مراجعة.</p><div class="acts"><button class="go" id="kc">ابدأ فحص التقدّم</button></div></div>`;
 const asg=assigned().map(id=>byId[id]).filter(t=>t&&t.st!=='m'&&t.st!=='l');
 if(U.placed&&asg.length)h+=`<div class="sec">مهامّ من معلّمك · ${asg.length}</div><div class="list">`+asg.map(t=>ready(t)?topicRow(t,1):`<div class="topic lock"><div class="t"><div>${esc(t.n)}</div><small>مُسندة. تحتاج أولًا: ${t.pre.filter(p=>byId[p].st==='r').map(p=>esc(byId[p].n)).join('، ')}</small></div></div>`).join('')+`</div>`;
 const ret=subs().filter(x=>x.who==='me'&&x.status!=='pending'&&!x.seen);
 if(ret.length)h+=`<div class="banner blue" style="margin-top:14px"><p><strong>ملاحظات معلّمك على كتاباتك:</strong></p>${ret.map(x=>`<p>«${esc(byId[x.skill].n)}»: ${x.status==='ok'?'اعتُمدت':'أُعيدت للتحسين'}${x.fb?' · '+esc(x.fb):''}</p>`).join('')}<button class="linkb" id="seen">تمّت القراءة</button></div>`;
 h+=`<h2 style="margin-top:${h?18:0}px">${sel?esc(sel.name)+(selSub?' · '+esc(selSub):''):term==='all'?'العام كاملًا':TN(term)}</h2><div class="counts"><div><strong>${st.m}</strong>متقنة</div><div><strong>${st.l}</strong>متعلَّمة</div><div><strong>${st.n-st.m-st.l}</strong>متبقية</div></div>`;
 if(U.placed){h+=`<div class="sec">جاهزة للتعلّم · ${rd.length}</div><div class="list">`+(rd.length?(sel&&sel.id==='lang'?subGroups(rd):rd.map(t=>topicRow(t)).join('')):'<div class="topic"><div class="t"><small>لا مهارات جاهزة هنا الآن. أكمل متطلّباتها في فروع أخرى.</small></div></div>')+`</div>`;
  if(sel)h+=`<div class="sec">كلّ دروس الكتاب في ${esc(selSub||sel.name)} · ${list.length}</div><p class="lhint">اختر أيّ درس. كلّ درس يمزج أسئلة بنمط الكتاب وأسئلة بنمط هيكل الامتحان، في ثلاثة مستويات متدرّجة، وينتهي بسؤال مقالي.</p><div class="list">`+(sel.id==='lang'&&!selSub?[...new Set(list.map(t=>t.sub))].map(sb=>`<div class="sub2 big">${esc(sb)}</div>`+lessonList(list.filter(t=>t.sub===sb),VT().filter(t=>t.s===sel))).join(''):lessonList(list,VT().filter(t=>t.s===sel)))+`</div>`;
  if(!sel&&lk.length)h+=`<div class="sec">مقفلة · ${lk.length}</div><div class="list">`+lk.map(t=>`<div class="topic lock"><div class="t"><div>${esc(t.n)}</div><small>تحتاج أولًا: ${t.pre.filter(p=>byId[p].st==='r').map(p=>esc(byId[p].n)).join('، ')}</small></div></div>`).join('')+`</div>`;
  h+=`<div class="banner blue" style="margin-top:16px"><p><strong>محاكاة الامتحان الوزاري.</strong> مطابقة لهيكل الوزارة للصف ${G.name} في كلّ فصل: جزء إلكتروني (نص سردي ونص معلوماتي ومهارة نحوية، 18 سؤالًا) وجزء ورقي (نص شعري بأسئلة مقالية ومهارات الفصل اللغوية، ثم كتابة باختيار أحد موضوعين).</p><div class="acts" style="margin:0">${Object.keys(MOCKS).map(k=>`<button class="go sm" data-mock="${k}">محاكاة ${TN(k)}</button>`).join('')}</div></div>`;h+=`<p style="margin:16px 0 0;font-size:13px;color:var(--mute)">${U.placed&&!kcDue()&&T.some(t=>t.st==='l')?'<button class="linkb" id="kc">فحص تقدّم الآن</button> · ':''}<button class="linkb" id="reset">إعادة المنصة إلى البداية</button></p>`}
 if(!U.placed&&sel)h+=`<div class="sec">دروس ${esc(selSub||sel.name)} في الكتاب · ${list.length}</div><div class="list">${lessonList(list,VT().filter(t=>t.s===sel))}</div>`;
 if(sel)h+=`<p style="margin:14px 0 0"><button class="ghost" id="all">عرض كل الفروع</button></p>`;
 $('side').innerHTML=h}

/* ---------- passage / audio blocks ---------- */
let voice=null;
function pickVoice(){try{const vs=speechSynthesis.getVoices();voice=vs.find(v=>/^ar/i.test(v.lang))||null}catch(e){}}
try{speechSynthesis.onvoiceschanged=pickVoice;pickVoice()}catch(e){}
/* browser voice: speak sentence by sentence (long utterances get cut off in Chrome), clean markup, prefer a natural Saudi (فصحى) voice */
const ttsText=x=>String(x).replace(/﴿[0-9٠-٩]+﴾/g,'').replace(/\[\[|\]\]/g,'').replace(/[«»"“”()﴿﴾\[\]]/g,'').replace(/\s*\.\.\.\s*/g,'، ').replace(/[-–—]/g,'، ').replace(/\s{2,}/g,' ').trim();
function say(k){try{speechSynthesis.cancel();const v=arVoice()||voice,parts=ttsText(AU[k].x).split(/(?<=[.؟!؛:])\s+|\n+/).filter(z=>z.trim());
 parts.forEach(z=>{const u=new SpeechSynthesisUtterance(z);u.lang=v?v.lang:'ar-SA';if(v)u.voice=v;u.rate=.85;u.pitch=1;speechSynthesis.speak(u)})}catch(e){const n=document.querySelector('[data-tx="'+k+'"]');if(n)n.hidden=false}}
function stopSay(){try{speechSynthesis.cancel()}catch(e){}document.querySelectorAll('audio').forEach(a=>{try{if(!a.paused)a.pause()}catch(e){}})}
const AUC={};
async function auUrl(k){const key='g'+GRADE+'-'+k;if(AUC[key])return AUC[key];
 const r=await fetch(SB_URL+'/functions/v1/masar-tts',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB_KEY,Authorization:'Bearer '+SB_KEY},body:JSON.stringify({key})});const j=await r.json();if(!j.url)throw new Error(j.error||'tts');AUC[key+':by']=j.by;return AUC[key]=j.url}
const ttsOK=()=>{try{return'speechSynthesis' in window}catch(e){return false}};
const arVoice=()=>{try{const vs=speechSynthesis.getVoices().filter(v=>/^ar/i.test(v.lang)),nat=v=>/natural|online|neural|premium|enhanced/i.test(v.name),sa=v=>/SA/i.test(v.lang)||/Saudi|Hamed|Zariyah/i.test(v.name);return vs.find(v=>nat(v)&&sa(v))||vs.find(nat)||vs.find(sa)||vs.find(v=>/google/i.test(v.name))||vs[0]||null}catch(e){return null}};
function browserSay(k,st){const v=arVoice();if(!v){if(st)st.innerHTML='تعذّر تحميل المقطع، ولا يوجد صوت عربي في هذا المتصفّح. جرّب لاحقًا أو افتح المنصّة في <b>Microsoft Edge</b>.';return}if(st)st.textContent='';voice=v;say(k)}
async function playAU(k,btn){const box=btn.closest('.aud'),au=box&&box.querySelector('audio.aup'),st=box&&box.querySelector('.austat');if(!au){browserSay(k,st);return}
 if(au.getAttribute('src')){au.currentTime=0;au.play().catch(()=>{});return}
 st.textContent='جارٍ تجهيز المقطع الصوتي…';btn.disabled=true;
 try{au.src=await auUrl(k);au.hidden=false;st.textContent=AUC['g'+GRADE+'-'+k+':by']==='elevenlabs'?'الصوت: ElevenLabs':'';await au.play().catch(()=>{})}catch(e){au.removeAttribute('src');browserSay(k,st)}finally{btn.disabled=false}}
function block(p,reveal){return[].concat(p||[]).map(k=>{
 if(k[0]==='@'){const a=AU[k.slice(1)];return`<div class="psg aud"><h3>نصّ الاستماع: ${esc(a.t)}</h3><p style="margin:0 0 8px;font-size:14px">استمع إلى المقطع ثم أجب. يمكنك إعادة الاستماع أكثر من مرّة.</p><div class="acts"><button class="go sm" data-say="${k.slice(1)}">▶ استمع إلى المقطع</button><button class="ghost sm" data-stop="1">إيقاف</button>${reveal||!ttsOK()?`<button class="ghost sm" data-show="${k.slice(1)}">إظهار النص</button>`:''}</div><p class="austat" role="status"></p><audio class="aup" controls preload="none" hidden></audio><div class="ptxt" data-tx="${k.slice(1)}" hidden style="margin-top:10px">${esc(a.x)}</div></div>`}
 const x=P[k];return`<div class="psg"><h3>${esc(x.t)}</h3>`+(x.poem?`<div class="poem">${x.x.split('\n').map(l=>`<div>${l.split(' ... ').map(h=>`<span>${esc(h)}</span>`).join('')}</div>`).join('')}</div>`:`<div class="ptxt">${esc(x.x)}</div>`)+`</div>`}).join('')}
const lvlChip=d=>`<span class="lvl">المستوى ${['','الأوّل: فهم مباشر','الثاني: تطبيق واستنتاج','الثالث: تحليل ونقد'][d]} ${[1,2,3].map(i=>`<b class="${i<=d?'on':''}"></b>`).join('')}</span>`;
const sLabel=t=>esc(t.s.name)+(t.sub?' · '+esc(t.sub):'');

/* ---------- intro ---------- */
let cur_t=null;
function openIntro(id){hidePop();cur_t=byId[id];show('intro');const I=cur_t.intro;
 $('intro').innerHTML=`<div class="lhead"><button class="ghost" data-back="1">→ عجلتي</button><span class="chip" style="background:${cur_t.s.c}">${sLabel(cur_t)}</span><strong>${esc(cur_t.n)}</strong></div>
 <p class="sub" style="font-size:16px;color:var(--ink)">${esc(I.g)}</p>`+(()=>{const c=cnt(cur_t);return`<div class="imeta"><span>${esc(cur_t.les)}</span>${I.o?`<span>ناتج التعلّم: ${esc(String(I.o).replace(/\s*ARB(\.\d+)+\s*/g," ").trim())}</span>`:''}</div><div class="ladder"><div><b>1</b>فهم مباشر</div><div><b>2</b>تطبيق واستنتاج</div><div><b>3</b>تحليل ونقد + مقالي</div></div><div class="mix big"><span class="mk">${c.k} أسئلة بنمط الكتاب</span><span class="mh">${c.h} أسئلة بنمط هيكل الامتحان</span><span class="me">${c.e} أسئلة مقالية</span></div>`})()+
 (I.r?`<h2>القاعدة</h2><p class="rule">${esc(I.r)}</p>`:'')+(I.x?`<div class="ex">${I.x.map(([a,b])=>`<div>${esc(a)}<small>${esc(b)}</small></div>`).join('')}</div>`:'')+
 (I.p?`<div class="sec">نصّ الدرس</div>${block(I.p)}`:'')+(I.a?`<div class="sec">نصّ الاستماع</div>${block('@'+I.a)}`:'')+
 `<p class="sub" style="margin-top:16px">اجمع <strong>5 نقاط</strong> لتتعلّم المهارة. تبدأ الأسئلة <strong>أساسية</strong> ثم <strong>متوسطة</strong> ثم <strong>متقدّمة</strong>، وفي المستوى المتقدّم سؤال <strong>مقالي</strong> تقيّمه بنفسك بمعايير التصحيح ثم يراجعه معلّمك. الإجابة الصحيحة نقطة، وإجابتان صحيحتان متتاليتان دون شرح نقطتان، والخطأ ينقص نقطة.</p>
 <button class="go" id="startL">ابدأ التدريب</button>`;$('startL').focus()}

/* ---------- learning mode ---------- */
let L={};
const lvlOf=p=>p<2?1:p<4?2:3;
function nextItem(){const d=lvlOf(cur_t.pts),ess=cur_t.items.filter(i=>i.k),es=ess[Math.floor(Math.random()*ess.length)];
 if(d===3&&es&&!L.essayDone)return es;
 const ob=cur_t.items.filter(i=>!i.k);let pool=ob.filter(i=>i.d===d&&!L.recent.includes(i));
 if(!pool.length)pool=ob.filter(i=>!L.recent.includes(i)).sort((a,b)=>Math.abs(a.d-d)-Math.abs(b.d-d)).filter((x,_,a)=>Math.abs(x.d-d)===Math.abs(a[0].d-d));
 if(!pool.length)pool=ob;const it=pool[Math.floor(Math.random()*pool.length)];L.recent=[it,...L.recent].slice(0,Math.min(3,ob.length-1));return it}
const bars=()=>Array.from({length:5},(_,i)=>`<i style="${i<cur_t.pts?'background:'+(L.miss>=3?'var(--warn)':'var(--ok)'):''}"></i>`).join('');
function startLearn(){L={streak:0,miss:0,recent:[],essayDone:false};show('learn');next()}
function head(){return`<div class="lhead"><button class="ghost" data-back="1">→ عجلتي</button><span class="chip" style="background:${cur_t.s.c}">${sLabel(cur_t)}</span><strong>${esc(cur_t.n)}</strong>${lvlChip(L.item.d)}${L.item.k?'<span class="srcc e">سؤال مقالي</span>':(L.item.src==='h'||isTF(L.item))?'<span class="srcc h">نمط الامتحان</span>':'<span class="srcc k">نمط الكتاب</span>'}<div class="prog" id="prog" role="img" aria-label="${cur_t.pts} من 5 نقاط">${bars()}</div></div>`}
function next(){L.item=nextItem();L.usedExp=false;L.state='ask';L.pick=-1;const it=L.item;
 if(it.k)return essayView();
 L.opts=isTF(it)?['صح','خطأ'].map(t=>({t,ok:t===it.o[0]})):shuffle(it.o.map((t,i)=>({t,ok:i===0})));
 $('learn').innerHTML=head()+`<div class="qgrid ${it.p?'two':''}">${it.p?`<div>${block(it.p)}</div>`:''}<div>`+
 `<div class="idea"><b>تلميح</b>${esc(it.i)}</div>${it.s?`<div class="q">${fmt(it.s)}</div>`:''}<p class="ask">${esc(it.a)}</p>`+
 `<div class="opts" role="radiogroup">${L.opts.map((o,i)=>`<button class="opt" role="radio" aria-checked="false" data-opt="${i}"><b>${'أبجد'[i]}</b><span>${esc(o.t)}</span></button>`).join('')}</div>`+
 `<div class="acts"><button class="go" id="chk" disabled>تحقّق</button><button class="ghost" id="ex">الشرح</button></div><div class="fb" id="fb" role="status"></div><div class="exp" id="exp"><strong>الشرح</strong><p style="margin:6px 0 0">${esc(it.e)}</p></div></div></div>`}
function choose(i){const box=!$('learn').hidden?'learn':'test';const st=box==='learn'?L:X;if(st.state!=='ask')return;st.pick=i;
 $(box).querySelectorAll('.opt').forEach((b,k)=>{b.classList.toggle('sel',k===i);b.setAttribute('aria-checked',k===i)});const c=$(box==='learn'?'chk':'tchk');if(c)c.disabled=false}
function showExp(){$('exp').style.display='block';L.usedExp=true;L.streak=0}
function revealAudio(){document.querySelectorAll('.aud .acts').forEach(a=>{if(!a.querySelector('[data-show]')){const k=a.querySelector('[data-say]').dataset.say;a.insertAdjacentHTML('beforeend',`<button class="ghost sm" data-show="${k}">إظهار النص</button>`)}})}
function check(){const fb=$('fb'),btn=$('chk');
 if(L.state==='quit'){back();return}if(L.state==='done'){next();return}if(L.pick<0)return;
 const ok=L.opts[L.pick].ok,btns=[...$('learn').querySelectorAll('.opt')];btns.forEach((b,k)=>{b.disabled=true;if(L.opts[k].ok)b.classList.add('right')});revealAudio();
 logEv('learn',cur_t.id,ok);
 if(ok){L.streak++;L.miss=0;const gain=(L.streak>=2&&!L.usedExp)?2:1;cur_t.pts=Math.min(L.essayDone||!cur_t.items.some(i=>i.k)?5:4,cur_t.pts+gain);save();
  fb.style.color='var(--ok)';fb.textContent=gain===2?'إجابتان صحيحتان متتاليتان: نقطتان.':'إجابة صحيحة.';$('prog').innerHTML=bars();L.state='done';btn.textContent='التالي';if(cur_t.pts>=5)return finish();
 }else{btns[L.pick].classList.add('wrong');L.streak=0;L.miss++;cur_t.pts=Math.max(0,cur_t.pts-1);save();$('prog').innerHTML=bars();fb.style.color='var(--bad)';showExp();
  if(L.miss>=5){fb.textContent='لنتوقّف هنا. راجع الشرح ونصّ الدرس، ثم جرّب مهارة أخرى وعد لاحقًا.';L.state='quit';btn.textContent='العودة إلى عجلتي';logEv('stuck',cur_t.id,false)}
  else{fb.textContent='ليست هذه الإجابة. الإجابة الصحيحة مظلّلة بالأخضر. اقرأ الشرح ثم انتقل إلى سؤال جديد.';L.state='done';btn.textContent='سؤال جديد'}}
 btn.focus()}
/* essay */
const words=s=>(s.trim().match(/\S+/g)||[]).length;
function essayView(){const it=L.item;L.state='write';L.rec=null;
 $('learn').innerHTML=head()+`<div class="qgrid ${it.p?'two':''}">${it.p?`<div>${block(it.p,1)}</div>`:''}<div>
 <div class="idea"><b>سؤال مقالي</b>اكتب إجابتك، ثم قارنها بالإجابة النموذجية وقيّمها بمعايير التصحيح. تُحفظ كتابتك ليراجعها معلّمك.</div>
 <p class="ask" style="font-size:18px">${esc(it.s)}</p>${cur_t.s.id==='speak'?`<div class="rec"><div class="sec" style="margin-top:0">سجّل إجابتك بصوتك</div><p style="margin:0 0 8px;font-size:14px;color:var(--mute)">اضغط «ابدأ التسجيل» وتحدّث بالفصحى، ثم «إيقاف». يمكنك إعادة التسجيل قبل التسليم. يصل تسجيلك إلى معلّمك ليقيّمه ببطاقة التحدث.</p><div class="acts" style="margin:0"><button class="go sm" id="recb">● ابدأ التسجيل</button><span class="wc" id="rect"></span></div><audio id="recp" controls hidden></audio></div><label class="sr" for="ans">ملاحظات أو نصّ العرض (اختياري)</label>`:'<label class="sr" for="ans">إجابتك</label>'}<textarea id="ans" placeholder="${cur_t.s.id==='speak'?'اكتب أفكار عرضك أو نصّه هنا (اختياري)...':'اكتب هنا...'}"></textarea>
 <div class="acts"><button class="go" id="sub" disabled>تسليم الإجابة</button><span class="wc" id="wc">0 كلمة</span></div><div id="eval"></div></div></div>`;if(cur_t.s.id!=='speak')$('ans').focus()}
let MR=null,recT=null;
async function toggleRec(){const b=$('recb');if(MR&&MR.state==='recording'){MR.stop();return}
 if(!navigator.mediaDevices||!window.MediaRecorder){$('rect').textContent='المتصفّح لا يدعم التسجيل. استخدم Chrome أو Edge.';return}
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){$('rect').textContent='لم يُسمح باستخدام الميكروفون. اسمح به من إعدادات المتصفّح ثم أعد المحاولة.';return}
 const ch=[];MR=new MediaRecorder(stream);MR.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
 MR.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearInterval(recT);L.rec=new Blob(ch,{type:MR.mimeType||'audio/webm'});const p=$('recp');if(p){p.src=URL.createObjectURL(L.rec);p.hidden=false}
  if($('recb')){$('recb').textContent='↺ أعد التسجيل';$('recb').classList.remove('on')}if($('sub'))$('sub').disabled=false;if($('rect'))$('rect').textContent='تمّ التسجيل ('+Math.round(L.recS)+' ث). استمع إليه ثم سلّمه.'};
 MR.start();L.recS=0;b.textContent='■ إيقاف التسجيل';b.classList.add('on');recT=setInterval(()=>{L.recS++;$('rect')&&($('rect').textContent='جارٍ التسجيل… '+String(Math.floor(L.recS/60)).padStart(2,'0')+':'+String(L.recS%60).padStart(2,'0'));if(L.recS>=300)MR.stop()},1000)}
function submitEssay(){if(MR&&MR.state==='recording')MR.stop();const it=L.item,txt=$('ans').value;$('ans').readOnly=true;$('sub').disabled=true;L.state='rate';
 $('eval').innerHTML=`<div class="sec">الإجابة النموذجية</div><div class="model">${esc(it.m)}</div><div class="sec">قيّم إجابتك بصدق: ضع علامة على كلّ معيار تحقّق</div><div class="rub">${it.r.map((c,i)=>`<label><input type="checkbox" data-rub="${i}"><span>${esc(c)}</span></label>`).join('')}</div><div class="acts"><button class="go" id="rate">احتساب التقييم</button></div><div class="fb" id="fb" role="status"></div>`;L.txt=txt}
function rateEssay(){if(L.state!=='rate')return;const it=L.item,cb=[...$('eval').querySelectorAll('[data-rub]')].map(x=>x.checked),ok=cb.filter(Boolean).length/cb.length>=.75;
 $('eval').querySelectorAll('input').forEach(x=>x.disabled=true);L.essayDone=true;L.state='done';
 const all=subs();const sub={id:Date.now(),who:'me',name:'أنت (هذا الجهاز)',skill:cur_t.id,prompt:it.s,text:L.txt,self:cb,t:Date.now(),status:'pending'};if(L.rec){sub.audio=URL.createObjectURL(L.rec);sub.recS=L.recS}all.unshift(sub);setSubs(all.slice(0,60));if(L.rec&&typeof onRec==='function')onRec(sub,L.rec);logEv('essay',cur_t.id,ok);
 const fb=$('fb');if(ok){cur_t.pts=Math.min(5,Math.max(cur_t.pts,4)+1);L.streak=0;save();fb.style.color='var(--ok)';fb.textContent='أحسنت: حقّقت معظم المعايير. نقطة، وأُرسلت كتابتك إلى معلّمك.'}
 else{fb.style.color='var(--warn)';fb.textContent='لم تتحقّق المعايير بعد. لا خصم: استفد من النموذج، وستكمل بأسئلة متقدّمة. أُرسلت كتابتك إلى معلّمك.'}
 $('rate').outerHTML=`<button class="go" id="chk">التالي</button>`;$('prog').innerHTML=bars();if(cur_t.pts>=5)return finish();$('chk').focus()}
function finish(){const was=T.filter(ready).map(t=>t.id);cur_t.st='l';cur_t.pts=0;U.since++;save();logEv('learned',cur_t.id,true);const now=T.filter(t=>ready(t)&&!was.includes(t.id));
 $('learn').innerHTML=`<div class="done"><span class="chip" style="background:${cur_t.s.c}">${sLabel(cur_t)}</span><h1 style="margin-top:14px">تعلّمتَ المهارة</h1><p class="sub">«${esc(cur_t.n)}» أصبحت جزءًا من عجلتك، وستظهر في فحص التقدّم القادم لتُثبَّت متقَنة.</p>`+
 (now.length?`<p><strong>فُتحت لك:</strong> ${now.map(t=>esc(t.n)).join('، ')}</p>`:'')+(kcDue()?'<p><strong>تعلّمتَ 8 مهارات: حان فحص التقدّم.</strong></p>':'')+`<button class="go" data-back="1">العودة إلى عجلتي</button></div>`}
function back(){show('home');draw()}

/* ---------- tests: initial knowledge check + progress check ---------- */
let X={};
const pickObj=(t,pref)=>{const ob=t.items.filter(i=>!i.k);const p=ob.filter(i=>pref.includes(i.d));const a=p.length?p:ob;return a[Math.floor(Math.random()*a.length)]};
function startPlace(){const p={};T.forEach(t=>p[t.id]=.5);X={mode:'place',p,asked:new Set,n:0,max:16};show('test');testNext()}
function placeCand(){const c=T.filter(t=>!X.asked.has(t.id)&&X.p[t.id]>.15&&X.p[t.id]<.85);if(!c.length)return null;
 return c.map(t=>{const a=[...anc(t.id)].filter(x=>X.p[x]>.15&&X.p[x]<.85).length,d=[...desc(t.id)].filter(x=>X.p[x]>.15&&X.p[x]<.85).length;return[t,Math.min(a,d)*.35+(a+d)*.08-Math.abs(X.p[t.id]-.5)*3+Math.random()*.6]}).sort((a,b)=>b[1]-a[1])[0][0]}
function startKC(){const ln=T.filter(t=>t.st==='l'),ms=shuffle(T.filter(t=>t.st==='m')).slice(0,2);const lst=[...shuffle(ln).slice(0,8),...ms];if(!lst.length)return;X={mode:'kc',list:shuffle(lst.map(t=>t.id)),i:0,res:{}};show('test');testNext()}
function testNext(){let t;
 if(X.mode==='place'){if(X.n>=X.max||!(t=placeCand()))return placeDone()}else{if(X.i>=X.list.length)return kcDone();t=byId[X.list[X.i]]}
 X.t=t;X.item=pickObj(t,X.mode==='place'?[2]:[2,3]);X.state='ask';X.pick=-1;X.opts=isTF(X.item)?['صح','خطأ'].map(t=>({t,ok:t===X.item.o[0]})):shuffle(X.item.o.map((o,i)=>({t:o,ok:i===0})));const it=X.item;
 const tot=X.mode==='place'?X.max:X.list.length,idx=X.mode==='place'?X.n+1:X.i+1;
 $('test').innerHTML=`<div class="lhead"><strong>${X.mode==='place'?'فحص المعرفة الأولي':'فحص التقدّم'}</strong><span class="chip" style="background:${t.s.c}">${esc(t.s.name)}</span><span class="lvl">السؤال ${idx} من ${X.mode==='place'?'نحو ':''}${tot}</span><div class="pbar" style="flex:1;min-width:120px;max-width:260px;margin-inline-start:auto"><i style="width:${100*(idx-1)/tot}%;background:var(--ink)"></i></div></div>`+
 `<div class="qgrid ${it.p?'two':''}">${it.p?`<div>${block(it.p)}</div>`:''}<div>${it.s?`<div class="q">${fmt(it.s)}</div>`:''}<p class="ask">${esc(it.a)}</p>`+
 `<div class="opts" role="radiogroup">${X.opts.map((o,i)=>`<button class="opt" role="radio" aria-checked="false" data-opt="${i}"><b>${'أبجد'[i]}</b><span>${esc(o.t)}</span></button>`).join('')}</div>`+
 `<div class="acts"><button class="go" id="tchk" disabled>التالي</button><button class="ghost" id="idk">لا أعرف</button></div><p class="note">لا يظهر التصحيح أثناء الفحص. أجب بما تعرفه فعلًا.</p></div></div>`}
function testAnswer(ok){const id=X.t.id;logEv(X.mode,id,ok);
 if(X.mode==='place'){X.asked.add(id);X.n++;if(ok){X.p[id]=.95;anc(id).forEach(a=>X.p[a]=Math.max(X.p[a],.9))}else{X.p[id]=.05;desc(id).forEach(d=>X.p[d]=Math.min(X.p[d],.1))}}
 else{X.res[id]=ok;X.i++}testNext()}
function placeDone(){T.forEach(t=>{t.st=X.p[t.id]>=.6?'m':'r';t.pts=0});U.placed=true;U.since=0;save();
 const rows=S.map(s=>{const ts=T.filter(t=>t.s===s);return[s,ts.filter(t=>t.st==='m').length,ts.length]});
 $('test').innerHTML=`<div class="done" style="text-align:start"><h1>اكتمل الفحص الأولي</h1><p class="sub">حدّد الفحص ${T.filter(t=>t.st==='m').length} مهارة متقنة من ${T.length}. وفي عجلتك الآن المهارات الجاهزة للتعلّم.</p><div class="res">${rows.map(([s,m,n])=>`<div><span class="dot" style="background:${s.c}"></span>${esc(s.name)}<span class="tag up" style="background:none;color:var(--ink)">${m}/${n}</span></div>`).join('')}</div><button class="go" data-back="1">إلى عجلتي</button></div>`}
function kcDone(){const out=[];Object.entries(X.res).forEach(([id,ok])=>{const t=byId[id],was=t.st;if(ok){t.st='m'}else{t.st=was==='m'?'l':'r';t.pts=0}out.push([t,was,t.st])});U.since=0;save();
 const lab={m:'متقنة',l:'متعلَّمة',r:'للمراجعة'};
 $('test').innerHTML=`<div class="done" style="text-align:start"><h1>نتيجة فحص التقدّم</h1><p class="sub">ما أجبتَ عنه صحيحًا صار متقَنًا، وما أخطأت فيه عاد إلى قائمة التعلّم لتراجعه.</p><div class="res">${out.map(([t,w,n])=>`<div><span class="dot" style="background:${t.s.c}"></span>${esc(t.n)}<span class="tag ${n==='m'?'up':'down'}">${lab[w]} ← ${lab[n]}</span></div>`).join('')}</div><button class="go" data-back="1">إلى عجلتي</button></div>`}
function useDemo(){T.forEach(t=>{t.st=M0.includes(t.id)?'m':L0.includes(t.id)?'l':'r';t.pts=0});U.placed=true;U.tkc={};['T1','T2','T3'].forEach(k=>{const ts=T.filter(t=>t.t===k);if(!ts.length)return;const ok=ts.filter(t=>t.st!=='r').map(t=>t.id),miss=ts.filter(t=>t.st==='r').map(t=>t.id);U.tkc[k]={ok,miss,pct:Math.round(100*ok.length/ts.length),t:Date.now(),demo:1}});U.since=L0.length;save();draw()}
