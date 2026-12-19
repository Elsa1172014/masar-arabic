/* ===================== teacher ===================== */
const NAMES=Array.from({length:24},(_,i)=>'طالب تجريبي '+String(i+1).padStart(2,'0'));
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const CLASS=(()=>{const r=mulberry(2026);return NAMES.map((n,i)=>{const a=.25+r()*.7,st={},stuck={};
 T.forEach(t=>{if(t.pre.some(p=>st[p]==='r')){st[t.id]='r';return}const p=a*{T1:1.15,T2:.75,T3:.35}[t.t],x=r();st[t.id]=x<p*.65?'m':x<p?'l':'r'});
 T.forEach(t=>{if(st[t.id]==='r'&&t.pre.every(p=>st[p]!=='r')&&r()<.14)stuck[t.id]=1+Math.floor(r()*3)});
 const last=i===6||i===17?9+Math.floor(r()*5):Math.floor(r()*6),hrs=+(1+r()*6).toFixed(1),prev=r();return{n,st,stuck,last,hrs,trend:prev<.15?-1:1}})})();
function meRow(){const st=Object.fromEntries(T.map(t=>[t.id,t.st])),stuck={};U.log.filter(e=>e.k==='stuck').forEach(e=>stuck[e.id]=(stuck[e.id]||0)+1);
 const lt=U.log.length?U.log[U.log.length-1].t:0;return{n:'أنت (هذا الجهاز)',me:1,st,stuck,last:lt?Math.floor((Date.now()-lt)/864e5):99,hrs:+(U.log.length*.6/60).toFixed(1),trend:1}}
let roster=()=>[meRow(),...CLASS];
const prog=s=>T.filter(t=>s.st[t.id]!=='r').length/T.length;
const alerts=s=>{const a=[];const sk=Object.values(s.stuck).reduce((x,y)=>x+y,0);if(sk>=3)a.push(['تعثّر متكرّر','']);if(s.last>=7&&s.last<99)a.push(['انقطاع '+s.last+' أيام','w']);if(prog(s)<.18)a.push(['تقدّم بطيء','w']);if(s.trend<0)a.push(['تراجع في التعلّم','']);return a};
const SIMSUB=[{id:1,who:'sim',name:'طالب تجريبي 01',skill:'w3',prompt:'اكتب مقالًا إقناعيًّا بعنوان «لماذا يجب أن أكون مبتكرًا؟»',text:'الابتكار ليس رفاهية بل ضرورة. أولًا، العالم يتغيّر بسرعة، والوظائف التي نعرفها اليوم قد تختفي غدًا، فمن لا يبتكر يتأخّر. ثانيًا، الابتكار يحلّ مشكلات مجتمعنا، فمثلًا صمّم طلاب في مدرستنا نظامًا لتوفير المياه في الحديقة. وقد يقول بعضهم إنّ الابتكار للموهوبين فقط، لكنّه مهارة تنمو بالتدريب. لذلك سأبدأ بسؤال واحد كلّ يوم: كيف يمكن أن يكون هذا أفضل؟',self:[1,1,1,0,1],t:Date.now()-36e5*5,status:'pending'},
{id:2,who:'sim',name:'طالب تجريبي 14',skill:'r7',prompt:'اكتب فقرة تحليلية عن الصورة الشعرية في بيت البحتري.',text:'في البيت صورة جميلة للربيع، الشاعر يقول إنّ الربيع يضحك. هذا تشبيه للربيع بالإنسان. الصورة تجعلنا نحبّ الربيع.',self:[1,1,1,1],t:Date.now()-36e5*20,status:'pending'},
{id:3,who:'sim',name:'طالب تجريبي 13',skill:'p4',prompt:'اكتب نصّ حديث بعنوان «بعد عشر سنوات من أنا؟»',text:'أُغمض عينيّ فأرى نفسي بعد عشر سنوات مهندسة طاقة متجدّدة، أقف أمام حقل من الألواح الشمسية في صحرائنا. لن يأتي هذا الحلم وحده؛ لذلك سأبدأ اليوم بثلاث خطوات: أن أتفوّق في الرياضيات والفيزياء، وأن أشارك في نادي الروبوت، وأن أقرأ كلّ شهر كتابًا عن الطاقة. قد أتعثّر، لكنّني تعلّمت أنّ الطريق يصنعه من يمشي فيه.',self:[1,1,1,1,0],t:Date.now()-36e5*30,status:'pending'}];
function allSubs(){const local=subs();const simState=store.get('masar.ar.v2.simsubs')||{};return[...local,...SIMSUB.map(s=>({...s,...(simState[s.id]||{})}))]}
let TSUB=ro=>glabel(GRADE).join(' · ')+' · 2026-27 · '+ro.length+' طالبًا (صفّ تجريبي ببيانات محاكاة، والصفّ الأوّل هو تقدّمك الفعلي على هذا الجهاز)';
let tSort='prog',tOpen=-1,exG=GRADE;
function exsView(){const G=EXS[exG],SRC={'م':['من ملف الوزارة','g'],'ن':['على نمط الصف (لم يصل ملف هذا الفصل)','w'],'ش':['مشتقّ من نمط الصفين 9 و10','w'],'و':['من الإنترنت (مراجعات وفق الهيكل، غير رسمي)','']};
 return`<div class="card"><h2>هياكل الامتحان</h2><p class="sub">نمط موحّد في الصفوف 9–12: جزء ورقي (40 درجة) على نصّ شعري من خارج الكتاب بأسئلة مقالية ومهارات لغوية، ثم كتابة باختيار أحد موضوعين، وجزء إلكتروني (60 درجة) على نصّ سردي ونصّ معلوماتي من خارج الكتاب باختيار من متعدّد وصحّ أو خطأ. هياكل الصفوف 6–8 على النمط نفسه؛ ما وُجد منها على الإنترنت مُعلَّم بمصدره، والباقي مشتقّ إلى أن يصل ملف الوزارة.</p><div class="pills">${[6,7,8,9,10,11,12].map(g=>`<button data-exg="${g}" class="${g===exG?'on':''}">${glabel(g)[0]}</button>`).join('')}</div><div class="tgrid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">`+
 ['T1','T2','T3'].map(k=>{const x=G[k],[sl,sc]=SRC[x.s];return`<div class="kpi"><h3>${TN(k)} <span class="tag2 ${sc}">${sl}${x.y?' · '+x.y:''}</span></h3>`+
 (x.all?'<p style="font-size:14px;margin:0 0 8px"><strong>امتحان موضوعي كامل (100 درجة، ساعتان).</strong></p>':`<div class="sec" style="margin-top:4px">الجزء الورقي · 40</div><p style="font-size:14px;margin:0">نصّ شعري خارجي: ${x.poem} أسئلة مقالية<br>مهارات لغوية: ${x.lang.map(esc).join('، ')}<br>الكتابة: ${x.write.length>1?'يختار الطالب: '+x.write.map(esc).join(' أو '):esc(x.write[0]||'')}</p>`)+
 `<div class="sec">${x.all?'الأقسام':'الجزء الإلكتروني · 60'}</div><p style="font-size:14px;margin:0">${x.elec.map(([a,n])=>esc(a)+': '+n+' أسئلة').join('<br>')}${x.all?'<br>مهارات لغوية ضمن الأسئلة: '+x.lang.map(esc).join('، '):''}</p>${x.n?`<p style="font-size:13px;color:var(--mute);margin:8px 0 0">${esc(x.n)}</p>`:''}${x.u?`<p style="font-size:13px;margin:4px 0 0"><a href="${x.u}" target="_blank" rel="noopener">المصدر</a></p>`:''}</div>`}).join('')+`</div></div>`}
/* how a teacher registers classes and students: shown inside the platform */
const REG_T=[['أنشئ حساب معلّم','من شاشة الدخول: «أنشئ حساب معلّم» بالاسم والبريد الإلكتروني وكلمة مرور.'],['أنشئ صفًّا لكلّ شعبة','«+ صفّ جديد»: اسم الصفّ (مثل: العاشر - شعبة أ) والصفّ الدراسيّ والمنهج.'],['وزّع رمز الصفّ','يظهر لكلّ صفّ رمز مثل MSR-AB12C في أعلى اللوحة، انسخه وأرسله لطلاب تلك الشعبة.'],['تابع طلابك','يظهر كلّ طالب هنا فور تسجيله، ويبدأ بالفحص المعرفيّ للفصل.']];
const REG_S=[['«سجّل برمز الصف من معلّمك»','من شاشة الدخول.'],['اكتب رمز الصفّ','ثم «هل هذا صفّك؟»: يتأكّد من اسم الصفّ والمعلّم.'],['أنشئ حسابك','الاسم الكامل، واسم مستخدم بالإنجليزية، وكلمة مرور.'],['ادخل كلّ مرّة','باسم المستخدم وكلمة المرور فقط.']];
const regSteps=(L,c)=>`<ol class="regs">${L.map(([a,b],i)=>`<li><b style="background:${c}">${i+1}</b><div><strong>${a}</strong><small>${b}</small></div></li>`).join('')}</ol>`;
function regView(){const code=typeof curCls!=='undefined'&&curCls&&curCls.code;
 return`<div class="card"><h2>تسجيل الصفوف والطلاب</h2>${code?`<p class="banner blue"><span>رمز صفّك الحاليّ: <strong dir="ltr" style="font-size:20px;letter-spacing:2px">${esc(code)}</strong></span></p>`:''}
 <div class="regg"><div><h3>المعلّم</h3>${regSteps(REG_T,'var(--ink)')}</div><div><h3>الطالب</h3>${regSteps(REG_S,'#2f6fed')}</div></div>
 <p class="sub" style="margin-top:10px">نسي الطالب كلمة المرور؟ أزله من «الطلاب المسجّلون» ودعْه يسجّل باسم مستخدم جديد بالرمز نفسه.</p></div>`}
function drawTeach(){const ro=roster();const pend=allSubs().filter(s=>s.status==='pending').length;
 const tabs=[['ov','نظرة عامة'],['heat','تقرير الإتقان'],['asg','المهامّ'],['grade','التصحيح'+(pend?' ('+pend+')':'')],['exs','هيكل الامتحان'],['reg','تسجيل الطلاب']];
 let h=`<h1>لوحة المعلّم</h1><p class="sub">${TSUB(ro)}</p><div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" aria-selected="${tTab===k}" data-ttab="${k}" class="${tTab===k?'on':''}">${l}</button>`).join('')}</div>`;
 if(tTab==='ov'){const avg=ro.reduce((a,s)=>a+prog(s),0)/ro.length,risk=ro.filter(s=>alerts(s).length).length;
  h+=`<div class="kpis"><div class="kpi"><strong>${ro.length}</strong><span>طالبًا في الصفّ</span></div><div class="kpi"><strong>${Math.round(avg*100)}%</strong><span>متوسط التقدّم في الخريطة</span></div><div class="kpi"><strong>${pend}</strong><span>كتابات بانتظار التصحيح</span></div><div class="kpi"><strong>${risk}</strong><span>طلاب يحتاجون متابعة</span></div></div>`;
  const rows=S.map(s=>{const ts=T.filter(t=>t.s===s),n=ts.length;let m=0,l=0;ro.forEach(st=>ts.forEach(t=>{if(st.st[t.id]==='m')m++;else if(st.st[t.id]==='l')l++}));return{s,n,m:m/ro.length,l:l/ro.length}});
  h+=`<div class="tgrid"><div class="card"><h2>عجلة الصفّ</h2><p class="sub">متوسط إتقان الصفّ في كلّ فرع. اختر شريحة لترى مهاراتها.</p><svg class="wheel" viewBox="0 0 420 420" role="img" aria-label="عجلة الصفّ">${wheelSVG(rows,[Math.round(avg*100)+'%','تقدّم الصفّ'],sel&&sel.id)}</svg></div><div class="card"><h2>${sel?esc(sel.name):'الفروع'}</h2>`+
  (sel?T.filter(t=>t.s===sel).map(t=>{const m=ro.filter(s=>s.st[t.id]==='m').length,l=ro.filter(s=>s.st[t.id]==='l').length;return`<div class="sbar"><span style="font-size:13px">${esc(t.n)}</span><div class="pbar"><i style="width:${100*m/ro.length}%;background:${t.s.c}"></i><i style="width:${100*l/ro.length}%;background:${t.s.c};opacity:.45"></i></div><small>${m+l}/${ro.length}</small></div>`}).join('')+`<p><button class="ghost sm" id="all">كلّ الفروع</button></p>`
  :rows.filter(r=>r.n).map(r=>`<div class="sbar"><span><span class="dot" style="background:${r.s.c}"></span> ${esc(r.s.name)}</span><div class="pbar"><i style="width:${100*r.m/r.n}%;background:${r.s.c}"></i><i style="width:${100*r.l/r.n}%;background:${r.s.c};opacity:.45"></i></div><small>${Math.round(100*(r.m+r.l)/r.n)}%</small></div>`).join(''))+`</div></div>`;
  const st={};ro.forEach(s=>Object.entries(s.stuck).forEach(([id,c])=>{st[id]=st[id]||{c:0,s:0};st[id].c+=c;st[id].s++}));
  const top=Object.entries(st).sort((a,b)=>b[1].s-a[1].s).slice(0,5),asg=assigned();
  h+=`<div class="card" style="margin-bottom:18px"><h2>أين يتعثّر الطلاب؟</h2><p class="sub">مهارات توقّف عندها الطلاب بعد خمس محاولات خاطئة. أسندها للصفّ لتظهر في أعلى قوائمهم.</p><table class="tbl"><thead><tr><th>المهارة</th><th>الفرع</th><th>طلاب متعثّرون</th><th></th></tr></thead><tbody>${top.map(([id,v])=>`<tr><td>${esc(byId[id].n)}</td><td><span class="dot" style="background:${byId[id].s.c}"></span> ${esc(byId[id].s.name)}</td><td>${v.s}</td><td>${asg.includes(id)?'<span class="tag2 g">مُسندة</span>':`<button class="ghost sm" data-asg="${id}">إسناد</button>`}</td></tr>`).join('')}</tbody></table></div>`;
  const sorted=[...ro].sort((a,b)=>tSort==='name'?a.n.localeCompare(b.n,'ar'):tSort==='last'?b.last-a.last:prog(b)-prog(a));
  h+=`<div class="card"><h2>الطلاب</h2><div class="scroll"><table class="tbl"><thead><tr><th><button data-sort="name">الطالب</button></th><th><button data-sort="prog">التقدّم</button></th><th>متقنة</th><th>متعلَّمة</th><th>ساعات</th><th><button data-sort="last">آخر دخول</button></th><th>تنبيهات</th></tr></thead><tbody>`+
  sorted.map((s,i)=>{const m=T.filter(t=>s.st[t.id]==='m').length,l=T.filter(t=>s.st[t.id]==='l').length,open=tOpen===i;
   return`<tr class="row" data-row="${i}" tabindex="0" aria-expanded="${open}"><td>${esc(s.n)}</td><td style="min-width:140px"><div class="pbar"><i style="width:${100*m/T.length}%;background:var(--ink)"></i><i style="width:${100*l/T.length}%;background:var(--ink);opacity:.35"></i></div></td><td>${m}</td><td>${l}</td><td>${s.hrs}</td><td>${s.last>=99?'—':s.last===0?'اليوم':s.last+' يوم'}</td><td>${alerts(s).map(([a,c])=>`<span class="tag2 ${c}">${a}</span>`).join('')}</td></tr>`+
   (open?`<tr><td colspan="7" style="background:var(--soft)">${S.map(x=>{const ts=T.filter(t=>t.s===x),mm=ts.filter(t=>s.st[t.id]==='m').length,ll=ts.filter(t=>s.st[t.id]==='l').length;return`<div class="sbar"><span>${esc(x.name)}</span><div class="pbar"><i style="width:${100*mm/ts.length}%;background:${x.c}"></i><i style="width:${100*ll/ts.length}%;background:${x.c};opacity:.45"></i></div><small>${mm+ll}/${ts.length}</small></div>`}).join('')}${Object.keys(s.stuck).length?`<p style="font-size:13px;margin:6px 0 0">متعثّر في: ${Object.keys(s.stuck).map(id=>esc(byId[id].n)).join('، ')}</p>`:''}</td></tr>`:'')}).join('')+`</tbody></table></div></div>`}
 if(tTab==='heat'){h+=`<div class="card"><h2>تقرير الإتقان</h2><p class="sub">كلّ عمود مهارة، مرتّبة بالفروع، وفرع اللغة مقسّم إلى النحو والصرف ثم البلاغة. اللون الكامل متقَن، والفاتح متعلَّم، والباهت متبقٍّ.</p><div class="key" style="justify-content:flex-start;margin:0 0 12px"><span><b></b>متقَن</span><span><b style="opacity:.45"></b>متعلَّم</span><span><b style="opacity:.12"></b>متبقٍّ</span></div><div class="scroll"><table class="heat"><thead><tr><th></th>${S.map(s=>`<th colspan="${T.filter(t=>t.s===s).length}" style="border-bottom:3px solid ${s.c}">${esc(s.name)}</th>`).join('')}</tr><tr><th></th>${S.flatMap(s=>T.filter(t=>t.s===s)).map(t=>`<th class="sk" title="${esc(t.n)}">${esc(t.n)}</th>`).join('')}</tr></thead><tbody>`+
  ro.map(s=>`<tr><td class="nm">${esc(s.n)}</td>${S.flatMap(x=>T.filter(t=>t.s===x)).map(t=>`<td class="c" title="${esc(s.n)}: ${esc(t.n)}" style="background:${t.s.c};opacity:${{m:1,l:.45,r:.12}[s.st[t.id]]}"></td>`).join('')}</tr>`).join('')+`</tbody></table></div></div>`}
 if(tTab==='asg'){const asg=assigned();h+=`<div class="card"><h2>المهامّ</h2><p class="sub">أسند مهارة للصفّ فتظهر في أعلى قائمة «مهامّ من معلّمك» لدى كلّ طالب. النسبة تبيّن من أنهى المهارة.</p>`+
  S.map(s=>`<div class="sec"><span class="dot" style="background:${s.c}"></span> ${esc(s.name)}</div><table class="tbl"><tbody>${T.filter(t=>t.s===s).map(t=>{const done=ro.filter(x=>x.st[t.id]!=='r').length;return`<tr><td>${esc(t.n)}<br><small style="color:var(--mute)">${esc(t.les)} · ${TN(t.t)}</small></td><td style="width:160px"><div class="pbar"><i style="width:${100*done/ro.length}%;background:${s.c}"></i></div><small style="color:var(--mute)">${done}/${ro.length} أنهوها</small></td><td style="width:110px">${asg.includes(t.id)?`<button class="ghost sm" data-unasg="${t.id}">إلغاء الإسناد</button>`:`<button class="go sm" data-asg="${t.id}">إسناد</button>`}</td></tr>`}).join('')}</tbody></table>`).join('')+`</div>`}
 if(tTab==='grade'){const L2=allSubs().sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1)||b.t-a.t);
  h+=`<div class="card"><h2>تصحيح الكتابة والتحدّث</h2><p class="sub">إجابات مقالية سلّمها الطلاب مع تقييمهم الذاتي. ضع علامة على المعايير المتحقّقة، واكتب ملاحظة، ثم اعتمد أو أعد للتحسين. تسجيلات التحدّث الصوتية تظهر هنا لتستمع إليها وتقيّمها ببطاقة التحدّث.</p>`+(L2.length?L2.filter(s=>byId[s.skill]).map(s=>{const t=byId[s.skill],it=s.rub?{r:s.rub}:t.items.find(i=>i.k),selfN=(s.self||[]).filter(Boolean).length,isM=/^محاكاة/.test(s.prompt);
   return`<div class="essay"><div class="lhead" style="margin:0"><strong>${esc(s.name)}</strong><span class="chip" style="background:${t.s.c}">${esc(t.n)}</span><span class="tag2 ${s.status==='ok'?'g':s.status==='ret'?'':'w'}" style="margin-inline-start:auto">${{pending:'بانتظار التصحيح',ok:'معتمدة',ret:'أُعيدت للتحسين'}[s.status]}</span></div><p style="margin:8px 0 0;font-weight:600">${esc(s.prompt)}</p>${s.audio?`<div class="sec" style="margin:8px 0 4px">تسجيل الطالب الصوتي${s.recS?' · '+s.recS+' ث':''}</div><audio controls preload="none" ${/^blob:/.test(s.audio)?`src="${esc(s.audio)}"`:`data-spath="${esc(s.audio)}"`}></audio>`:''}<div class="txt">${esc(s.text||(s.audio?'(تسجيل صوتي بلا نصّ مكتوب)':'(لم يكتب الطالب شيئًا)'))}</div><p style="font-size:13px;color:var(--mute);margin:0">${isM?'من محاكاة الامتحان':'التقييم الذاتي: '+selfN+'/'+it.r.length+' معايير'} · ${words(s.text||'')} كلمة</p>`+
   (s.status==='pending'?`<div class="rub">${it.r.map((c,i)=>`<label><input type="checkbox" data-trub="${s.who}:${s.id}" ${s.self&&s.self[i]?'checked':''}><span>${esc(c)}</span></label>`).join('')}</div><label class="sr" for="fb${s.id}">ملاحظة المعلّم</label><textarea id="fb${s.id}" placeholder="ملاحظة للطالب (اختيارية)"></textarea><div class="acts"><button class="go sm" data-grade="ok" data-sid="${s.who}:${s.id}">اعتماد</button><button class="ghost sm" data-grade="ret" data-sid="${s.who}:${s.id}">إعادة للتحسين</button></div>`:(s.fb?`<p style="font-size:14px;margin:6px 0 0">ملاحظتك: ${esc(s.fb)}</p>`:''))+`</div>`}).join(''):'<p>لا توجد كتابات بعد.</p>')+`</div>`}
 if(tTab==='exs')h+=exsView();
 if(tTab==='reg')h+=regView();
 $('teach').innerHTML=h}
function grade(sid,status){const[who,id]=sid.split(':'),fb=($('fb'+id)||{}).value||'';
 if(who==='me'){const a=subs();const s=a.find(x=>String(x.id)===id);if(s){s.status=status;s.fb=fb;s.seen=false;if(status==='ok'&&byId[s.skill]&&byId[s.skill].st==='l'){}}setSubs(a)}
 else{const ss=store.get('masar.ar.v2.simsubs')||{};ss[id]={status,fb};store.set('masar.ar.v2.simsubs',ss)}drawTeach()}

/* ===================== routing & events ===================== */
function render(){if(role==='t'){show('teach');drawTeach()}else{show('home');draw()}const[a1,b1]=glabel(GRADE);$('who').innerHTML=(role==='s'?'طالب':'المعلّم')+` · ${a1} · ${b1}<br>2026-27`}
document.addEventListener('click',e=>{const g=s=>e.target.closest(s);let b;
 if(b=g('[data-opt]')){choose(+b.dataset.opt);return}
 if(b=g('[data-say]')){playAU(b.dataset.say,b);return}
 if(g('#recb')){toggleRec();return}
 if(g('[data-stop]')){stopSay();return}
 if(b=g('[data-show]')){const n=document.querySelector('[data-tx="'+b.dataset.show+'"]');if(n)n.hidden=!n.hidden;return}
 if(b=g('[data-go]')){openIntro(b.dataset.go);return}
 if(b=g('[data-start]')){if(kcDue())return;openIntro(b.dataset.start);startLearn();return}
 if(g('#startL')){startLearn();return}
 if(g('#chk')){check();return}
 if(g('#ex')){showExp();return}
 if(g('#sub')){submitEssay();return}
 if(g('#rate')){rateEssay();return}
 if(g('#tchk')){if(X.pick>=0)(X.mock?mockAnswer:testAnswer)(X.opts[X.pick].ok);return}
 if(g('#idk')){(X.mock?mockAnswer:testAnswer)(false);return}
 if(b=g('[data-mock]')){startMock(b.dataset.mock);return}
 if(b=g('[data-exg]')){exG=+b.dataset.exg;drawTeach();return}
 if(g('#mdone')){mockDone();return}
 if(b=g('[data-wch]')){MX.w=+b.dataset.wch;document.querySelectorAll('[data-wch]').forEach(x=>x.classList.toggle('on',x===b));return}
 if(g('#place')){startPlace();return}
 if(g('#demo')){useDemo();return}
 if(g('#kc')){startKC();return}
 if(g('[data-back]')){back();return}
 if(g('#seen')){const a=subs();a.forEach(x=>{if(x.who==='me'&&x.status!=='pending')x.seen=true});setSubs(a);draw();return}
 if(g('#reset')){store.del(KEY);store.del(SUBK);store.del(ASGK);store.del('masar.ar.v2.simsubs');load();sel=null;draw();return}
 if(b=g('[data-cur]')){cur=b.dataset.cur;document.querySelectorAll('[data-cur]').forEach(x=>x.classList.toggle('on',x===b));render();return}
 if(b=g('[data-role]')){role=b.dataset.role;sel=null;document.querySelectorAll('[data-role]').forEach(x=>x.classList.toggle('on',x===b));render();return}
 if(b=g('[data-term]')){term=b.dataset.term;sel=null;selSub=null;draw();return}
 if(b=g('[data-ttab]')){tTab=b.dataset.ttab;tOpen=-1;drawTeach();return}
 if(b=g('[data-sort]')){tSort=b.dataset.sort;tOpen=-1;drawTeach();return}
 if(b=g('[data-row]')){tOpen=tOpen===+b.dataset.row?-1:+b.dataset.row;drawTeach();return}
 if(b=g('[data-asg]')){const a=assigned();if(!a.includes(b.dataset.asg))a.push(b.dataset.asg);setAsg(a);drawTeach();return}
 if(b=g('[data-unasg]')){setAsg(assigned().filter(x=>x!==b.dataset.unasg));drawTeach();return}
 if(b=g('[data-grade]')){grade(b.dataset.sid,b.dataset.grade);return}
 if(g('#ctr')){if(role==='s'){pct=!pct;draw()}return}
 if(g('#all')){sel=null;selSub=null;role==='t'?drawTeach():draw();return}
 if(b=g('[data-popall]')){hidePop();sel=S.find(x=>x.id===b.dataset.popall);selSub=b.dataset.sub||null;role==='t'?drawTeach():draw();$('side').scrollIntoView({behavior:'smooth',block:'start'});return}
 if((b=g('.sl,.legend [data-id]'))&&b.dataset.id){const s=S.find(x=>x.id===b.dataset.id),sb=b.dataset.sub||null;if(sel===s&&selSub===sb){sel=null;selSub=null}else{sel=s;selSub=sb}hidePop();role==='t'?drawTeach():draw()}
});
document.addEventListener('input',e=>{if(e.target.id==='ans'){const n=words(e.target.value);$('wc').textContent=n+' كلمة';$('sub').disabled=n<15&&!L.rec}});
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('.sl,#ctr,[data-row]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
 if(e.target.tagName==='TEXTAREA')return;
 const box=!$('learn').hidden?L:!$('test').hidden?X:null;
 if(box&&box.state==='ask'&&box.opts){const k={'1':0,'2':1,'3':2,'4':3}[e.key];if(k!=null){choose(k);e.preventDefault();return}}
 if(e.key==='Enter'&&!e.target.closest('button')){if(!$('learn').hidden&&L.opts&&!L.item.k){e.preventDefault();check()}else if(!$('test').hidden&&X.pick>=0&&X.state==='ask'){e.preventDefault();(X.mock?mockAnswer:testAnswer)(X.opts[X.pick].ok)}}
});

/* ===================== mock exam ===================== */
let MX={};
function startMock(tm){const M=MOCKS[tm],items=[],sec=[['قسم النص السردي',NARR,9],['قسم النص المعلوماتي',INFO,8]];sec.forEach(([nm,ids,n])=>{const pool=shuffle(ids.flatMap(id=>byId[id].items.filter(i=>!i.k).map(i=>({id,i}))));items.push(...pool.slice(0,n).map(x=>({...x,sec:nm})))});
 const g=shuffle(M.lang.flatMap(id=>byId[id].items.filter(i=>!i.k&&i.d>=2).map(i=>({id,i}))))[0];items.push({...g,sec:'مهارة نحوية'});
 MX={k:0,items,ans:[],phase:'elec',tm,M};show('test');mockNext()}
function mockNext(){if(MX.k>=MX.items.length)return mockPaper();const{i:it,sec}=MX.items[MX.k];MX.opts=/^(صح|خطأ)$/.test(it.o[0])&&it.o.length===2?['صح','خطأ'].map(t=>({t,ok:t===it.o[0]})):shuffle(it.o.map((t,j)=>({t,ok:j===0})));X={state:'ask',pick:-1,opts:MX.opts,mock:1};
 const n=MX.items.length;$('test').innerHTML=`<div class="lhead"><strong>محاكاة امتحان ${TN(MX.tm)} · الجزء الإلكتروني (60 درجة)</strong><span class="lvl">${esc(sec)}</span><span class="lvl">السؤال ${MX.k+1} من ${n}</span><div class="pbar" style="flex:1;min-width:120px;max-width:260px;margin-inline-start:auto"><i style="width:${100*MX.k/n}%;background:var(--ink)"></i></div></div>`+
 `<div class="qgrid ${it.p?'two':''}">${it.p?`<div>${block(it.p)}</div>`:''}<div>${it.s?`<div class="q">${fmt(it.s)}</div>`:''}<p class="ask">${esc(it.a)}</p><div class="opts" role="radiogroup">${MX.opts.map((o,j)=>`<button class="opt" role="radio" aria-checked="false" data-opt="${j}"><b>${'أبجد'[j]}</b><span>${esc(o.t)}</span></button>`).join('')}</div><div class="acts"><button class="go" id="tchk" disabled>التالي</button><button class="ghost" id="idk">تخطّي</button></div><p class="note">كما في الامتحان الوزاري: نصوص من خارج الكتاب، وأسئلة اختيار من متعدّد وصحّ أو خطأ، ولا يظهر التصحيح قبل النهاية.</p></div></div>`}
function mockAnswer(ok){MX.ans[MX.k]=ok;logEv('mock',MX.items[MX.k].id,ok);MX.k++;mockNext()}
function mockPaper(){MX.phase='paper';X={};
 $('test').innerHTML=`<div class="lhead"><strong>محاكاة امتحان ${TN(MX.tm)} · الجزء الورقي (40 درجة)</strong><span class="lvl">نص شعري + مهارات لغوية + كتابة</span></div><div class="qgrid two"><div>${block(MX.M.poem)}</div><div>`+
 MX.M.paper.map((q,j)=>`<label for="mp${j}" style="font-weight:600;display:block;margin:12px 0 6px">${j+1}. ${esc(q)}</label><textarea id="mp${j}" style="min-height:90px"></textarea>`).join('')+
 `<div class="sec" style="margin-top:20px">${MX.M.paper.length+1}. الكتابة: اختر أحد الموضوعين</div><div class="pills">${MX.M.write.map(([id,q],j)=>`<button data-wch="${j}" class="${j===0?'on':''}">${esc(q)}</button>`).join('')}</div><textarea id="mpw"></textarea><div class="acts"><button class="go" id="mdone">تسليم الامتحان</button></div></div></div>`;MX.w=0}
function mockDone(){const q=MX.items.length,c=MX.ans.filter(Boolean).length,elec=Math.round(60*c/q);
 const all=subs(),now=Date.now();MX.M.paper.forEach((p,j)=>{const v=$('mp'+j).value.trim();if(v)all.unshift({id:now+j,who:'me',name:'أنت (هذا الجهاز)',skill:'r2',prompt:'محاكاة الامتحان: '+p,text:v,self:[],t:now,status:'pending'})});
 const wv=$('mpw').value.trim(),[wid,wq]=MX.M.write[MX.w];if(wv)all.unshift({id:now+9,who:'me',name:'أنت (هذا الجهاز)',skill:wid,prompt:'محاكاة الامتحان: '+wq,text:wv,self:[],t:now,status:'pending'});setSubs(all.slice(0,60));
 const bySec=[...new Set(MX.items.map(x=>x.sec))].map(sec=>{const ix=MX.items.map((x,j)=>x.sec===sec?j:-1).filter(j=>j>=0);return[sec,ix.filter(j=>MX.ans[j]).length,ix.length]});
 const weak=[...new Set(MX.items.filter((x,j)=>!MX.ans[j]).map(x=>x.id))];
 $('test').innerHTML=`<div class="done" style="text-align:start"><h1>نتيجة محاكاة الامتحان</h1><div class="kpis"><div class="kpi"><strong>${elec}/60</strong><span>الجزء الإلكتروني (${c} من ${q} صحيحة)</span></div><div class="kpi"><strong>—/40</strong><span>الجزء الورقي: أُرسل إلى معلّمك للتصحيح</span></div></div><div class="res">${bySec.map(([s,a,b])=>`<div>${esc(s)}<span class="tag ${a/b>=.7?'up':'down'}">${a}/${b}</span></div>`).join('')}</div>`+
 (weak.length?`<p><strong>راجع هذه المهارات:</strong> ${weak.map(id=>esc(byId[id].n)).join('، ')}</p>`:'')+`<button class="go" data-back="1">إلى عجلتي</button></div>`}

