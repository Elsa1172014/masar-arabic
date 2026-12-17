/* ===================== lesson skills wheel + adaptive engine =====================
   A lesson with data in window.LX[id] opens a second wheel (its skills) beside the curriculum wheel.
   - Knowledge check: once per branch per grade, adaptive (starts mid, up/down), "لا أعرف", no feedback. Saved as a separate baseline.
   - Practice: 5 points per skill. Independent correct +1, wrong −1 (min 0). After a miss, a point is earned back only by
     2 correct answers in a row without help. Hinted answers earn nothing. Mastery = 5/5 + subskill coverage + target level + variety.
   - Wrong answer: error type, why, hint, mini-lesson + solved example (opens by itself when the same subskill is missed twice).
   - Spaced review after mastery: 1, 3, 7, 14, 30 days. A slip sends the skill back to practice; the baseline never changes.
   State lives in U.lx (saved with progress and synced to the cloud with it). */
(function(){
const LX=window.LX=window.LX||{},KC=LX.KC||{};
const X_=()=>U.lx||(U.lx={base:{},les:{}});
const SKC={lang:'#f2a516',read:'#2f6fed',listen:'#7b61ff',analyze:'#0f9d8a',evaluate:'#c2410c',speak:'#d6457a'};
const SKN={lang:'اللغة',read:'القراءة',listen:'الاستماع',analyze:'التحليل',evaluate:'التقييم',speak:'التحدّث'};
const SKD={lang:'المفردات · العلاقات بين المفردات · البلاغة',read:'فهم واستنتاج متدرّج بحسب DOK وبلوم',listen:'مقاطع مسموعة من النصّ',analyze:'الأساليب والبناء والصورة والإيقاع',evaluate:'الحكم النقديّ وتقويم الحجج',speak:'3 مواقف مصوّرة، تختار واحدًا وتسجّل'};
const BRN={rl:'القراءة والاستماع',lang:'اللغة: المفردات والبلاغة',speak:'التحدّث',nahw:'النحو والصرف',write:'الكتابة'};
const LVN=['','التذكّر والتعرّف','الفهم والتطبيق المباشر','الاستنتاج والتحليل','النقد والتقييم والاستدلال','الإنتاج والتوظيف المركّب'];
const TYN={mc:'اختيار من متعدّد',ms:'اختيار متعدّد للإجابات',tf:'صواب وخطأ مع التعليل',ord:'ترتيب الأفكار',match:'مطابقة',ev:'تحديد الشاهد من النصّ'};
const REV=[1,3,7,14,30],DAY=864e5,mx=s=>s.max||5;
const xsave=()=>{try{save()}catch(e){}};
const les=id=>X_().les[id]||(X_().les[id]={});
const sk=(id,k)=>{const L=les(id);return L[k]||(L[k]={pts:0,rec:null,streak:0,n:0,ok:0,lvl:0,done:false,ever:false,seen:[],tags:{},miss:{},hi:0,types:[],rv:null})};
const preOf=(id,k)=>(LX[id].pre||{})[k]||[];
const unlocked=(id,k)=>preOf(id,k).every(p=>sk(id,p).ever);
const acc=s=>s.n?Math.round(100*s.ok/s.n):0;
const skObj=(id,k)=>LX[id].sk.find(s=>s.id===k);
const tagsOf=s=>[...new Set((s.items||[]).map(i=>i.g))];
const reviewDue=st=>st.done&&st.rv&&st.rv.due<=Date.now();
const lvCls=l=>l>=5?'متقنة':l>=4?'متقنة جزئيًّا':l>=3?'تحتاج إلى تطوير':'تحتاج إلى تأسيس';
const speakSub=st=>st.sub?subs().find(x=>x.id===st.sub):null;
function mastery(id,k){const st=sk(id,k);if(k==='speak'){const s=speakSub(st);if(!s)return null;return s.status==='ok'?100:s.status==='ret'?40:null}
 if(st.done)return 100;if(!st.n)return null;return Math.min(90,Math.round(st.pts/mx(skObj(id,k))*100))}
function cls(id,k){const st=sk(id,k),m=mastery(id,k);if(k==='speak'){const s=speakSub(st);return !s?'لم تُقَس بعد':s.status==='pending'?'بانتظار تقييم المعلّم':s.status==='ok'?'متقنة':'تحتاج إلى تطوير'}
 if(m===null)return'لم تُقَس بعد';if(st.done)return'متقنة';if(st.pts/mx(skObj(id,k))>=.6)return'متقنة جزئيًّا';if(st.n>=3&&st.pts===0)return'تحتاج إلى تأسيس';return'تحتاج إلى تطوير'}
function lesMastery(id){const L=LX[id],w=L.w||{};let sw=0,sm=0;L.sk.forEach(s=>{const wt=w[s.id]||1,m=mastery(id,s.id);sw+=wt;sm+=wt*(m||0)});return Math.round(sm/sw)}
const coverage=(id,k)=>{const s=skObj(id,k),t=tagsOf(s),st=sk(id,k);return t.length?[t.filter(g=>st.tags[g]).length,t.length]:[0,0]};

/* view + styles */
const sec=document.createElement('section');sec.id='lesson';sec.className='card';sec.hidden=true;document.querySelector('main').appendChild(sec);VIEWS.push('lesson');
const css=document.createElement('style');css.textContent=`
#lesson .lxgrid{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:18px;align-items:start}
@media(max-width:820px){#lesson .lxgrid{grid-template-columns:1fr}}
#lesson .lxw svg{width:100%;height:auto;display:block}
#lesson .lxs{cursor:pointer}#lesson .lxs.lock{cursor:not-allowed}
#lesson .lxs:focus{outline:none}#lesson .lxs:focus path.base,#lesson .lxs:hover path.base{fill-opacity:.34}
#lesson .kc [data-show]{display:none}
.lxcards{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0}
@media(max-width:700px){.lxcards{grid-template-columns:1fr}}
.lxcard{border:2px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel);cursor:pointer;text-align:start;padding:0;font:inherit;color:inherit}
.lxcard.on{border-color:#d6457a;box-shadow:0 0 0 3px #d6457a33}.lxcard svg{display:block;width:100%;height:auto}.lxcard div{padding:10px 12px;font-size:15px;line-height:1.6}
.lxtbl{width:100%;border-collapse:collapse;font-size:14px}.lxtbl th{font-size:12.5px;color:var(--mute);font-weight:600;text-align:start;padding:6px 4px;border-bottom:1px solid var(--line)}.lxtbl td{padding:7px 4px;border-bottom:1px solid var(--line);vertical-align:top}
.lxkpi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}.lxkpi div{border:1px solid var(--line);border-radius:12px;padding:8px 10px}.lxkpi b{display:block;font-size:20px}.lxkpi span{font-size:12.5px;color:var(--mute)}
@media(max-width:700px){.lxkpi{grid-template-columns:repeat(2,1fr)}}
.qmeta{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.qmeta span{font-size:12px;border:1px solid var(--line);border-radius:999px;padding:1px 9px;color:var(--mute)}.qmeta span.tg{background:#f2a51622;color:#8a5a00;border-color:transparent}
.pts5{display:flex;gap:5px;margin:4px 0 10px;align-items:center}.pts5 i{width:28px;height:10px;border-radius:5px;background:var(--line)}.pts5 i.on{background:var(--ok)}.pts5 i.rc{background:repeating-linear-gradient(45deg,var(--warn),var(--warn) 4px,var(--line) 4px,var(--line) 8px)}.pts5 small{color:var(--mute);margin-inline-start:6px}
.lxpoem div{padding:3px 8px;border-radius:8px;display:flex;gap:18px;justify-content:center;flex-wrap:wrap}.lxpoem div.hl{background:#fff3c4}
.lxpoem.pick div{cursor:pointer;border:1px dashed transparent}.lxpoem.pick div:hover{border-color:var(--line)}.lxpoem div.sel{background:#dbe7ff;border-color:#2f6fed}.lxpoem div.right{background:#d9f5e7}.lxpoem div.wrong{background:#fde2e2}
.lxpoem b{color:var(--mute);font-weight:500;font-size:12px;min-width:16px}
.ordl{display:flex;flex-direction:column;gap:6px}.ordl button{text-align:start}.ordl button b{display:inline-block;min-width:22px;color:#2f6fed}
.mrow{display:grid;grid-template-columns:1fr 1.3fr;gap:8px;align-items:center;margin:6px 0}.mrow select{font:inherit;padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:inherit}
.tfrow{display:flex;gap:8px;margin:6px 0 10px}.fbx{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-top:10px;font-size:14.5px;line-height:1.7}.fbx h4{margin:0 0 4px;font-size:14px}.fbx ol{margin:4px 0;padding-inline-start:20px}
.recs li{margin:4px 0}.recs small{color:var(--mute)}
.thinkc{font-size:28px;font-weight:700;color:#d6457a}
.rubw{display:grid;grid-template-columns:1fr 60px 130px;gap:6px;align-items:center;font-size:14px}.rubw select{font:inherit;padding:4px;border-radius:8px}
`;document.head.appendChild(css);

/* inner wheel */
function lxWheel(id){const L=LX[id],n=L.sk.length,gap=.02,span=2*Math.PI/n;let h='';
 L.sk.forEach((s,i)=>{const a0=i*span+gap,a1=(i+1)*span-gap,st=sk(id,s.id),c=SKC[s.id],un=unlocked(id,s.id),m=mastery(id,s.id),f=s.id==='speak'?(m!==null?m/100:st.ever?.3:0):st.done?1:st.pts/mx(s)*.92,mid=(a0+a1)/2;
  const[x,y]=pt(mid,(R0+R)/2+4),lbl=SKN[s.id],cnt=s.id==='speak'?'3 مواقف':s.items.length+' سؤالًا',due=reviewDue(st);
  const sub=s.id==='speak'?(st.ever?cls(id,'speak'):cnt):st.done?(due?'↻ مراجعة مستحقّة':'✓ متقنة'):st.n?st.pts+'/'+mx(s)+' نقاط':cnt;
  h+=`<g class="lxs ${un?'':'lock'}" tabindex="0" role="button" data-lxs="${s.id}" aria-label="${lbl}${un?'':' (مقفلة)'}"><title>${esc(lbl+': '+SKD[s.id])}</title><path class="base" d="${arc(a0,a1,R0,R)}" fill="${c}" fill-opacity="${un?.16:.05}"/>`+
  (f>0?`<path d="${arc(a0,a1,R0,rad(f))}" fill="${c}" fill-opacity="${st.done||m===100?1:.55}" pointer-events="none"/>`:'')+
  `<g pointer-events="none"><rect x="${x-lbl.length*5.6-14}" y="${y-22}" width="${lbl.length*11.2+28}" height="30" rx="15" fill="var(--panel)" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y-6}" text-anchor="middle" dominant-baseline="central" font-size="16" font-weight="700" fill="var(--ink)">${un?'':'🔒 '}${esc(lbl)}</text><text x="${x}" y="${y+21}" text-anchor="middle" font-size="12" fill="${due?'#c2410c':'var(--mute)'}" font-weight="${due?700:400}">${esc(sub)}</text></g></g>`});
 const done=L.sk.filter(s=>sk(id,s.id).ever).length,tt=L.short||short(byId[id]);
 return h+`<circle cx="${C}" cy="${C}" r="${R0-6}" fill="var(--panel)" stroke="var(--line)"/><text x="${C}" y="${C-10}" text-anchor="middle" font-size="${tt.length>12?13:16}" font-weight="700" fill="var(--ink)">${esc(tt)}</text><text x="${C}" y="${C+12}" text-anchor="middle" font-size="12.5" fill="var(--mute)">${done}/${L.sk.length} مهارات</text><text x="${C}" y="${C+30}" text-anchor="middle" font-size="12.5" fill="var(--mute)">إتقان ${lesMastery(id)}%</text>`}

let curL=null,Q=null;
function openLesson(id){hidePop();curL=id;const t=byId[id];cur_t=t;sel=t.s;selSub=t.sub||null;show('lesson');drawLesson()}
window.openLesson=openLesson;
function drawLesson(msg){const id=curL,t=byId[id],L=LX[id],I=t.intro,rows=vis().map(s=>({s,...stats(s)})),ss=stats(sel);Q=null;
 const bank=L.sk.reduce((a,s)=>a+(s.items?s.items.length:0),0);
 $('lesson').innerHTML=`<div class="lhead"><button class="ghost" data-lxback="1">→ عجلتي</button><span class="chip" style="background:${t.s.c}">${esc(t.s.name)}</span><strong>${esc(t.les)}</strong></div>
 <p class="sub" style="color:var(--ink)">${esc(I.g)}</p><div class="imeta">${L.pg||I.pg?`<span>كتاب الطالب ص ${L.pg||I.pg}</span>`:''}${I.o?`<span>ناتج التعلّم: ${esc(I.o)}</span>`:''}<span>بنك الدرس ${bank} سؤالًا و3 مهامّ تحدّث؛ يعرض المحرّك منها ما يناسب مستواك</span></div>
 ${msg?`<div class="banner blue"><p>${msg}</p></div>`:''}
 <div class="lxgrid"><div class="lxw"><div class="sec" style="margin-top:0">عجلة المنهج · ${esc(t.s.name)}</div><svg id="lxouter" viewBox="0 0 420 420" role="img" aria-label="عجلة المنهج">${wheelSVG(rows,[(ss.m+ss.l)+'/'+ss.n,t.s.name],sel.id)}</svg></div>
 <div class="lxw"><div class="sec" style="margin-top:0">عجلة الدرس: اضغط مهارة مفتوحة</div><svg viewBox="0 0 420 420" role="img" aria-label="عجلة مهارات الدرس">${lxWheel(id)}</svg></div></div>
 <div class="sec">توصيات لك الآن</div>${recsHTML(id)}
 <div class="sec">لوحة التقدّم في الدرس</div>${report(id)}
 <div class="sec">نصّ الدرس</div>${poemHTML(L.p,[])}`}

/* recommendations, ordered as the spec asks: fix current skill → prerequisite → weak subskill → higher level → review → next lesson */
function weakTag(st){let w=null,wm=0;Object.entries(st.miss||{}).forEach(([g,n])=>{if(n>wm){wm=n;w=g}});return w}
function strongTag(st){const e=Object.entries(st.tags||{}).filter(([g,v])=>v[0]>0).sort((a,b)=>b[1][0]-a[1][0]);return e.length?e[0][0]:null}
function recs(id){const L=LX[id],out=[];
 L.sk.forEach(s=>{if(s.id==='speak')return;const st=sk(id,s.id);if(st.n&&!st.done){const w=weakTag(st),g=strongTag(st);out.push([1,s.id,`أكمل «${SKN[s.id]}» (${st.pts}/${mx(s)})`,w?`تحتاج إلى تطوير «${w}»؛ ${g&&g!==w?'لأنّك تمكّنت من «'+g+'» ':''}ولم تتمكّن بعد من «${w}».`:'لم تبلغ درجة الإتقان بعد.'])}});
 L.sk.forEach(s=>{if(!unlocked(id,s.id)){const p=preOf(id,s.id).filter(x=>!sk(id,x).ever);if(p.length&&!out.some(o=>o[1]===p[0]))out.push([2,p[0],`ابدأ «${SKN[p[0]]}»`,`لأنّها متطلّب سابق يفتح «${SKN[s.id]}».`])}});
 L.sk.forEach(s=>{const st=sk(id,s.id);if(st.done&&st.lvl<5&&s.id!=='speak'&&!out.length)out.push([4,s.id,`ارتقِ في «${SKN[s.id]}»`,`أتقنتها عند المستوى ${st.lvl}؛ جرّب أسئلة ${LVN[Math.min(5,st.lvl+1)]}.`])});
 L.sk.forEach(s=>{const st=sk(id,s.id);if(reviewDue(st))out.push([5,s.id,`راجع «${SKN[s.id]}»`,'حان موعد المراجعة المتباعدة؛ للحفاظ على الإتقان بسؤالين جديدين.'])});
 if(!out.length){const nx=L.sk.find(s=>unlocked(id,s.id)&&!sk(id,s.id).ever);if(nx)out.push([3,nx.id,`ابدأ «${SKN[nx.id]}»`,'مهارة مفتوحة لم تبدأها بعد في هذا الدرس.'])}
 if(!out.length&&L.sk.every(s=>sk(id,s.id).ever))out.push([6,null,'انتقل إلى درس آخر','لأنّك أكملت مهارات هذا الدرس كلّها؛ تقييم التحدّث يصلك من المعلّم.']);
 return out.sort((a,b)=>a[0]-b[0]).slice(0,3)}
function recsHTML(id){const r=recs(id);return`<ul class="recs">${r.map(([p,k,a,b])=>`<li>${k?`<button class="go sm" data-lxs="${k}">${esc(a)}</button>`:`<button class="go sm" data-lxback="1">${esc(a)}</button>`} <small>${esc(b)}</small></li>`).join('')}</ul>`}

function report(id){const L=LX[id],X=X_(),brs=[...new Set(L.sk.map(s=>s.br))];
 const meas=L.sk.filter(s=>mastery(id,s.id)!==null).length,cov=L.sk.reduce((a,s)=>{const[c,n]=coverage(id,s.id);return[a[0]+c,a[1]+n]},[0,0]),prog=Math.round(100*L.sk.reduce((a,s)=>a+(s.id==='speak'?(sk(id,s.id).ever?1:0):sk(id,s.id).pts/mx(s)),0)/L.sk.length);
 const cur=T.filter(t=>t.st==='m').length;
 return`<div class="lxkpi"><div><b>${lesMastery(id)}%</b><span>إتقان الدرس (متوسّط مرجّح)</span></div><div><b>${prog}%</b><span>نسبة التقدّم</span></div><div><b>${cov[1]?Math.round(100*cov[0]/cov[1]):0}%</b><span>تغطية المهارات الدقيقة (${cov[0]}/${cov[1]})</span></div><div><b>${Math.round(100*cur/T.length)}%</b><span>إتقان المنهج (دروس متقنة في العجلة)</span></div></div>
 <table class="lxtbl"><tr><th>المهارة</th><th>خطّ الأساس (الفحص المعرفيّ)</th><th>النقاط</th><th>الإتقان الحاليّ</th><th>المستوى</th><th>التصنيف</th></tr>`+
 L.sk.map(s=>{const st=sk(id,s.id),b=X.base[s.br],m=mastery(id,s.id),d=b&&st.lvl?st.lvl-b.lvl:null;return`<tr><td><b style="color:${SKC[s.id]}">${SKN[s.id]}</b><br><small style="color:var(--mute)">وزن ${(L.w||{})[s.id]||1}%</small></td><td>${s.id==='speak'?(b?'أوّل تسجيل (ذاتيّ '+b.pct+'%)':'لم يُسجَّل بعد'):b?b.pct+'% · '+lvCls(b.lvl):'لم يُجرَ بعد'}</td><td>${s.id==='speak'?'—':st.pts+'/'+mx(s)}</td><td>${m===null?'لم تُقَس':m+'%'}</td><td>${st.lvl?st.lvl+' '+(d===null?'':d>0?'▲ +'+d:d<0?'▼ '+d:'='):'—'}</td><td>${cls(id,s.id)}</td></tr>`}).join('')+`</table>
 <p style="font-size:13px;color:var(--mute);margin:6px 0 0">${meas}/${L.sk.length} مهارات مقيسة. المهارة غير المقيسة لا تُحسب متقنة، وإكمال النشاط لا يعني إتقانه. الفروع: ${brs.map(b=>BRN[b]+(X.base[b]?' (خطّ أساس '+X.base[b].pct+'%)':' (لم يُفحص)')).join('، ')}.</p>`}

/* poem renderer with highlight + line picking */
function poemHTML(p,hl,pick){const x=P[p];if(!x)return'';if(!x.poem)return`<div class="psg"><h3>${esc(x.t)}</h3><div class="ptxt">${fmt(x.x)}</div></div>`;
 return`<div class="psg"><h3>${esc(x.t)}</h3><div class="poem lxpoem ${pick?'pick':''}">${x.x.split('\n').map((l,i)=>`<div class="${hl.includes(i)?'hl':''}" ${pick?`data-ln="${i}" role="button" tabindex="0"`:''}><b>${i+1}</b>${l.split(' ... ').map(h=>`<span>${esc(h)}</span>`).join('')}</div>`).join('')}</div></div>`}

/* ------- opening a skill ------- */
function openSkill(k){const id=curL,s=skObj(id,k);if(!s)return;
 if(!unlocked(id,k)){const p=preOf(id,k).filter(x=>!sk(id,x).ever).map(x=>'«'+SKN[x]+'»').join(' و');drawLesson(`مهارة «${SKN[k]}» مقفلة؛ متطلّبها السابق ${p}.`);return}
 if(k==='speak')return speakView(s);
 if(!X_().base[s.br]&&KC[s.br])return kcIntro(s);
 const st=sk(id,k);if(reviewDue(st))return startReview(s);
 startPractice(s)}

/* ------- knowledge check (once per branch, adaptive) ------- */
function kcIntro(s){const K=KC[s.br];
 $('lesson').innerHTML=`<div class="done"><span class="chip" style="background:${SKC[s.id]}">الفحص المعرفيّ · ${esc(K.name)}</span><h1 style="margin-top:14px">قبل أن تبدأ: فحص معرفيّ واحد لهذا الفرع</h1>
 <p class="sub">يُجرى مرّة واحدة فقط في الصفّ، ولا يتكرّر مع الدروس القادمة. يبدأ بأسئلة متوسّطة، ويرتفع المستوى مع الإجابة الصحيحة وينخفض مع الخطأ. لا تلميحات ولا تصحيح أثناءه، وإن لم تعرف فاختر «لا أعرف». نتيجته خطّ الأساس الذي نقيس منه تقدّمك.</p>
 <p>عدد الأسئلة: حتّى ${K.n} سؤالًا.</p><button class="go" data-kcgo="${s.id}">ابدأ الفحص</button> <button class="ghost" data-lxhome="1">عجلة الدرس</button></div>`}
function startKC(s){const K=KC[s.br];Q={mode:'kc',s,br:s.br,K,lvl:3,used:[],hist:[],ok:0,n:0,tags:{},plays:{}};askQ()}
function kcPick(){const pool=Q.K.items.filter(i=>!Q.used.includes(i.id));if(!pool.length)return null;
 for(const d of [0,1,-1,2,-2,3,-3,4,-4]){const p=pool.filter(i=>i.lv===Q.lvl+d);if(p.length)return shuffle(p)[0]}return pool[0]}
function kcDone(){const h=Q.hist.slice(-4),lvl=Math.max(1,Math.min(5,Math.round(h.reduce((a,b)=>a+b,0)/h.length))),pct=Math.round(100*Q.ok/Q.n);
 X_().base[Q.br]={lvl,pct,n:Q.n,ok:Q.ok,tags:Q.tags,t:Date.now(),les:curL};xsave();logEv('kc:'+Q.br,curL,pct>=50);const s=Q.s,K=Q.K;
 const tg=Object.entries(Q.tags).map(([g,[o,n]])=>`<tr><td>${esc(g)}</td><td>${o}/${n}</td><td>${o===n?'متقنة':o?'متقنة جزئيًّا':'تحتاج إلى تطوير'}</td></tr>`).join('');
 $('lesson').innerHTML=`<div class="done"><span class="chip" style="background:${SKC[s.id]}">${esc(K.name)}</span><h1 style="margin-top:14px">سُجّل خطّ الأساس</h1>
 <p class="sub">أجبت عن ${Q.ok} من ${Q.n}. مستواك الابتدائيّ في هذا الفرع: <b>${lvl} · ${LVN[lvl]}</b> (${lvCls(lvl)}). ستبدأ تدريباتك من هذا المستوى، ونقيس تقدّمك منه في كلّ درس.</p>
 <table class="lxtbl" style="max-width:520px;margin:8px auto"><tr><th>المهارة الدقيقة</th><th>الصحيح</th><th>التصنيف</th></tr>${tg}</table>
 <p style="font-size:13px;color:var(--mute)">المهارات الدقيقة التي لم يشملها الفحص تبقى «لم تُقَس بعد» ولا تُحسب متقنة.</p>
 <button class="go" data-lxs="${s.id}">ابدأ «${SKN[s.id]}»</button></div>`}

/* ------- practice ------- */
function startPractice(s){const st=sk(curL,s.id);if(!st.lvl)st.lvl=Math.max(1,Math.min(5,(X_().base[s.br]||{}).lvl||2));Q={mode:'learn',s,remTag:null,verify:null,plays:{}};xsave();askQ()}
function startReview(s){const st=sk(curL,s.id),pool=shuffle(s.items.filter(i=>i.lv>=Math.max(1,(s.tgt||3)-1))),pick=pool.filter(i=>!(st.rvSeen||[]).includes(i.id)).slice(0,2);
 Q={mode:'rev',s,list:pick.length===2?pick:pool.slice(0,2),i:0,ok:0,plays:{}};askQ()}
function verifyNeed(s,st){const t=tagsOf(s),needT=Math.min(3,t.length),cov=t.filter(g=>(st.tags[g]||[0])[0]>0).length,ty=[...new Set(s.items.map(i=>i.t))].length,needTy=Math.min(2,ty);
 const miss=[];if(cov<needT)miss.push('tag');if(st.hi<(s.tgt||3))miss.push('lvl');if(st.types.length<needTy)miss.push('type');return miss}
function pickItem(){const s=Q.s,st=sk(curL,s.id);let pool=s.items.filter(i=>!st.seen.includes(i.id));
 if(!pool.length)return null;
 if(Q.remTag){const p=pool.filter(i=>i.g===Q.remTag).sort((a,b)=>a.lv-b.lv);Q.remTag=null;if(p.length)return p[0]}
 if(st.pts>=mx(s)){const need=verifyNeed(s,st);let p=pool;
  if(need.includes('lvl'))p=p.filter(i=>i.lv>=(s.tgt||3));else if(need.includes('tag'))p=p.filter(i=>!(st.tags[i.g]||[0])[0]);else if(need.includes('type'))p=p.filter(i=>!st.types.includes(i.t));
  if(p.length){Q.verify=need;return shuffle(p)[0]}}
 const fresh=i=>!(st.tags[i.g]);
 for(const d of [0,1,-1,2,-2,3,-3,4,-4]){const p=pool.filter(i=>i.lv===st.lvl+d);if(p.length){const f=p.filter(fresh);return shuffle(f.length?f:p)[0]}}return pool[0]}
function askQ(){let it;
 if(Q.mode==='kc'){if(Q.n>=Q.K.n||!(it=kcPick()))return kcDone();Q.used.push(it.id)}
 else if(Q.mode==='rev'){it=Q.list[Q.i];if(!it)return reviewDone()}
 else{it=pickItem();if(!it)return endPool()}
 Q.it=it;Q.state='ask';Q.hint=false;Q.ans=null;Q.ordSeq=[];Q.ms=new Set;
 if(it.t==='mc'||it.t==='ms')Q.opts=shuffle(it.o.map((t,i)=>({t,i})));
 if(it.t==='tf')Q.reasons=shuffle(it.r.map((t,i)=>({t,i})));
 if(it.t==='ord')Q.ordOpts=shuffle(it.o.map((t,i)=>({t,i})));
 if(it.t==='match')Q.right=shuffle(it.m.map(x=>x[1]));
 const s=Q.s,st=Q.mode==='kc'?null:sk(curL,s.id),L=LX[curL],kc=Q.mode==='kc';
 const side=it.au?block('@'+it.au):it.t==='ev'?poemHTML(L.p,[],true):kc?(it.au?'':poemHTML(Q.K.p,[])):poemHTML(L.p,it.ln||[]);
 const head=kc?`الفحص المعرفيّ · ${esc(Q.K.name)} · ${Q.n+1}/${Q.K.n}`:Q.mode==='rev'?`مراجعة متباعدة · ${Q.i+1}/2`:esc(SKN[s.id]+' · '+(L.short||''));
 $('lesson').innerHTML=`<div class="${kc?'kc':''}"><div class="lhead"><button class="ghost" data-lxhome="1">→ عجلة الدرس</button><span class="chip" style="background:${SKC[s.id]}">${SKN[s.id]}</span><strong>${head}</strong></div>
 <div class="qmeta"><span>المستوى ${it.lv}: ${LVN[it.lv]}</span><span>DOK ${it.dok}</span><span>بلوم: ${esc(it.bl)}</span><span>${TYN[it.t]}</span><span class="tg">${esc(it.g)}</span></div>
 ${st?`<div class="pts5" title="نقاط الإتقان">${Array.from({length:mx(s)},(_,i)=>`<i class="${i<st.pts?'on':i===st.pts&&st.rec!==null?'rc':''}"></i>`).join('')}<small>${st.pts}/${mx(s)}${st.rec!==null?' · استرداد: '+st.rec+'/2 إجابة متتالية':''}${Q.verify?' · سؤال تحقّق':''}</small></div>`:''}
 ${Q.verify?`<div class="banner blue"><p>بلغت الرصيد الكامل. هذا سؤال تحقّق قبل إعلان الإتقان: ${Q.verify.includes('lvl')?'مستوى أعمق':Q.verify.includes('tag')?'مهارة دقيقة لم تُقَس بعد':'نوع سؤال مختلف'}.</p></div>`:''}
 <div class="qgrid ${side?'two':''}">${side?`<div>${side}</div>`:''}<div>
 ${it.s?`<div class="q">${fmt(it.s)}</div>`:''}<p class="ask">${esc(it.q)}</p><div id="xans">${ansHTML(it)}</div>
 <div class="acts"><button class="go" id="xchk" disabled>${kc?'التالي':'تحقّق'}</button>${kc?'<button class="ghost" id="xidk">لا أعرف</button>':`${it.h?'<button class="ghost" id="xhint">تلميح (لا تُحتسب نقطة)</button>':''}`}</div>
 <div id="xhintb" class="fbx" hidden><h4>تلميح</h4>${esc(it.h||'')}</div><div id="xfb" role="status"></div></div></div></div>`;
 if(it.t==='ord')drawOrd()}
function ansHTML(it){
 if(it.t==='mc')return`<div class="opts" role="radiogroup">${Q.opts.map((o,i)=>`<button class="opt" role="radio" aria-checked="false" data-xo="${i}"><b>${'أبجدهو'[i]}</b><span>${esc(o.t)}</span></button>`).join('')}</div>`;
 if(it.t==='ms')return`<p style="font-size:13px;color:var(--mute);margin:0 0 6px">اختر كلّ الإجابات الصحيحة (أكثر من إجابة).</p><div class="opts">${Q.opts.map((o,i)=>`<button class="opt" role="checkbox" aria-checked="false" data-xm="${i}"><b>☐</b><span>${esc(o.t)}</span></button>`).join('')}</div>`;
 if(it.t==='tf')return`<div class="tfrow"><button class="opt" data-tf="1"><span>صواب</span></button><button class="opt" data-tf="0"><span>خطأ</span></button></div><p style="font-size:13.5px;margin:4px 0">ثمّ اختر التعليل:</p><div class="opts">${Q.reasons.map((o,i)=>`<button class="opt" data-tr="${i}"><b>${'أبجد'[i]}</b><span>${esc(o.t)}</span></button>`).join('')}</div>`;
 if(it.t==='ord')return`<p style="font-size:13px;color:var(--mute);margin:0 0 6px">اضغط الأفكار بالترتيب الصحيح، من الأولى إلى الأخيرة.</p><div class="ordl" id="ordl"></div><div class="acts"><button class="ghost sm" id="ordr">إعادة الترتيب</button></div>`;
 if(it.t==='match')return it.m.map((p,i)=>`<div class="mrow"><b>${esc(p[0])}</b><select data-mt="${i}" aria-label="${esc(p[0])}"><option value="">اختر المعنى</option>${Q.right.map(r=>`<option>${esc(r)}</option>`).join('')}</select></div>`).join('');
 if(it.t==='ev')return`<p style="font-size:13px;color:var(--mute);margin:0">اضغط البيت في النصّ المجاور.</p><p id="evp" style="font-weight:600"></p>`;return''}
function drawOrd(){const b=$('ordl');if(!b)return;b.innerHTML=Q.ordOpts.map((o,i)=>{const p=Q.ordSeq.indexOf(i);return`<button class="opt ${p>=0?'sel':''}" data-od="${i}" ${Q.state!=='ask'?'disabled':''}><b>${p>=0?p+1:'·'}</b><span>${esc(o.t)}</span></button>`}).join('');$('xchk').disabled=Q.ordSeq.length!==Q.ordOpts.length}
function ready_(){const it=Q.it;let r=false;
 if(it.t==='mc')r=Q.ans!=null;else if(it.t==='ms')r=Q.ms.size>0;else if(it.t==='tf')r=Q.tf!=null&&Q.tr!=null;else if(it.t==='ord')r=Q.ordSeq.length===Q.ordOpts.length;
 else if(it.t==='match')r=[...document.querySelectorAll('[data-mt]')].every(x=>x.value);else if(it.t==='ev')r=Q.ans!=null;$('xchk').disabled=!r}
function grade_(){const it=Q.it;
 if(it.t==='mc')return Q.opts[Q.ans].i===0;
 if(it.t==='ms'){const a=new Set(it.a),p=[...Q.ms].map(i=>Q.opts[i].i);return p.length===a.size&&p.every(x=>a.has(x))}
 if(it.t==='tf')return(Q.tf===(it.a?1:0))&&Q.reasons[Q.tr].i===0;
 if(it.t==='ord')return Q.ordSeq.every((x,k)=>Q.ordOpts[x].i===k);
 if(it.t==='match')return[...document.querySelectorAll('[data-mt]')].every(x=>x.value===it.m[+x.dataset.mt][1]);
 if(it.t==='ev')return Q.ans===it.a;return false}
function markAns(){const it=Q.it,bs=[...document.querySelectorAll('#xans .opt')];bs.forEach(b=>b.disabled=true);
 if(it.t==='mc')bs.forEach((b,k)=>{if(Q.opts[k].i===0)b.classList.add('right');else if(k===Q.ans)b.classList.add('wrong')});
 if(it.t==='ms')bs.forEach((b,k)=>{const c=it.a.includes(Q.opts[k].i);if(c)b.classList.add('right');else if(Q.ms.has(k))b.classList.add('wrong')});
 if(it.t==='tf'){bs.forEach(b=>{if(b.dataset.tf!=null){if(+b.dataset.tf===(it.a?1:0))b.classList.add('right');else if(+b.dataset.tf===Q.tf)b.classList.add('wrong')}if(b.dataset.tr!=null){const k=+b.dataset.tr;if(Q.reasons[k].i===0)b.classList.add('right');else if(k===Q.tr)b.classList.add('wrong')}})}
 if(it.t==='ord'){drawOrd();$('xans').insertAdjacentHTML('beforeend',`<p style="font-size:13.5px;margin:6px 0 0"><b>الترتيب الصحيح:</b> ${it.o.map((x,i)=>(i+1)+'. '+esc(x)).join(' ← ')}</p>`)}
 if(it.t==='match')document.querySelectorAll('[data-mt]').forEach(x=>{x.disabled=true;const ok=x.value===it.m[+x.dataset.mt][1];x.style.borderColor=ok?'var(--ok)':'var(--bad)';if(!ok)x.insertAdjacentHTML('afterend',`<small style="grid-column:2;color:var(--ok)">الصحيح: ${esc(it.m[+x.dataset.mt][1])}</small>`)});
 if(it.t==='ev')document.querySelectorAll('[data-ln]').forEach(d=>{const k=+d.dataset.ln;if(k===it.a)d.classList.add('right');else if(k===Q.ans)d.classList.add('wrong')})}
function picked(){const it=Q.it;if(it.t==='mc')return Q.opts[Q.ans].t;if(it.t==='tf')return(Q.tf?'صواب':'خطأ')+'، '+Q.reasons[Q.tr].t;if(it.t==='ev')return'البيت '+(Q.ans+1);if(it.t==='ms')return[...Q.ms].map(i=>Q.opts[i].t).join('، ');return'ترتيبك أو مطابقتك'}

function xcheck(idk){const it=Q.it;
 if(Q.mode==='kc'){const ok=!idk&&grade_();Q.n++;if(ok)Q.ok++;const tg=Q.tags[it.g]||(Q.tags[it.g]=[0,0]);tg[1]++;if(ok)tg[0]++;Q.lvl=ok?Math.min(5,Q.lvl+1):Math.max(1,Q.lvl-1);Q.hist.push(Q.lvl);logEv('kcq:'+Q.br,it.id,ok);askQ();return}
 if(Q.state==='next'){askQ();return}if(Q.state==='skill'){return skillDone()}
 const ok=grade_(),s=Q.s,st=sk(curL,s.id),fb=$('xfb');markAns();Q.state='next';
 if(Q.mode==='rev'){st.rvSeen=[...(st.rvSeen||[]),it.id];if(ok)Q.ok++;logEv('rev:'+s.id,curL,ok);xsave();fb.innerHTML=feedback(ok,it,s,false);Q.i++;$('xchk').textContent='التالي';return}
 st.n++;st.seen.push(it.id);const tg=st.tags[it.g]||(st.tags[it.g]=[0,0]);tg[1]++;
 const indep=ok&&!Q.hint;let note='';
 if(ok){st.ok++;tg[0]++;if(indep){if(!st.types.includes(it.t))st.types.push(it.t);st.hi=Math.max(st.hi,it.lv);
   if(st.rec!==null){st.rec++;if(st.rec>=2){st.pts=Math.min(mx(s),st.pts+1);st.rec=null;note='استرددت النقطة: +1.'}else note='إجابة صحيحة أولى في الاسترداد؛ تحتاج إلى أخرى متتالية دون مساعدة.'}
   else{const was=st.pts;st.pts=Math.min(mx(s),st.pts+1);note=st.pts>was?'إجابة مستقلّة صحيحة: +1 نقطة.':'إجابة صحيحة.'}
   st.streak++;if(st.streak>=2&&st.lvl<5){st.lvl++;st.streak=0;note+=' ارتفع مستوى الأسئلة إلى '+st.lvl+'.'}}
  else{st.streak=0;if(st.rec!==null)st.rec=0;note='صحيحة، لكنّها بمساعدة التلميح؛ لا تُحتسب نقطة إتقان.'}}
 else{st.pts=Math.max(0,st.pts-1);st.rec=0;st.streak=0;if(st.lvl>1)st.lvl--;st.miss[it.g]=(st.miss[it.g]||0)+1}
 logEv('lx:'+s.id,curL,ok);
 const rep=!ok&&st.miss[it.g]>=2;if(rep){Q.remTag=it.g;st.miss[it.g]=0}
 fb.innerHTML=feedback(ok,it,s,rep,note);Q.verify=null;
 if(st.pts>=mx(s)&&!verifyNeed(s,st).length){st.done=true;st.ever=true;st.rv={i:0,due:Date.now()+REV[0]*DAY};Q.state='skill';$('xchk').textContent='أتقنت المهارة: تابع'}else $('xchk').textContent='السؤال التالي';
 st.ever=st.ever||st.done;xsave();$('xchk').focus()}
function feedback(ok,it,s,rep,note){if(ok)return`<div class="fbx" style="border-color:var(--ok)"><h4 style="color:var(--ok)">✓ ${esc(note||'إجابة صحيحة.')}</h4>${esc(it.e||'')}</div>`;
 const R=(s.rem||{})[it.g];
 return`<div class="fbx" style="border-color:var(--bad)"><h4 style="color:var(--bad)">ليست هذه الإجابة.${Q.mode==='rev'?'':' (−1 نقطة، وتبدأ الاسترداد: إجابتان صحيحتان متتاليتان دون مساعدة)'}</h4><ol>
 <li><b>تحديد الخطأ:</b> اخترتَ «${esc(picked())}». نوع الخطأ: ${esc(it.k||'فهم')}.</li><li><b>سبب الخطأ والصواب:</b> ${esc(it.e||'')}</li>${it.h?`<li><b>تلميح للمرّة القادمة:</b> ${esc(it.h)}</li>`:''}</ol>
 ${R?`<details ${rep?'open':''}><summary><b>${rep?'تكرّر الخطأ في «'+esc(it.g)+'»: شرح مصغّر ومثال محلول':'شرح مصغّر ومثال محلول'}</b></summary><p style="margin:6px 0">${esc(R.r)}</p><p style="margin:0"><b>مثال:</b> ${esc(R.ex[0])}<br><b>الحلّ:</b> ${esc(R.ex[1])}</p></details>`:''}
 ${it.au?`<p style="margin:6px 0 0"><button class="ghost sm" data-show="${it.au}">دعم: إظهار نصّ المقطع</button></p>`:''}
 <p style="margin:6px 0 0;font-size:13px;color:var(--mute)">${rep?'السؤال التالي من المهارة الدقيقة نفسها وبمستوى أسهل.':'السؤال التالي جديد ويقيس المهارة نفسها.'}</p></div>`}
function endPool(){const s=Q.s,st=sk(curL,s.id);
 if(st.pts>=mx(s)-1&&acc(st)>=70&&!verifyNeed(s,st).length){st.done=true;st.ever=true;st.rv={i:0,due:Date.now()+DAY};xsave();return skillDone()}
 st.seen=[];xsave();
 $('lesson').innerHTML=`<div class="done"><span class="chip" style="background:${SKC[s.id]}">${SKN[s.id]}</span><h1 style="margin-top:14px">انتهت جولة أسئلة المهارة</h1><p class="sub">رصيدك ${st.pts}/5 بدقّة ${acc(st)}%، ولم يكتمل الإتقان بعد. راجع الشرح المصغّر في التوصيات، ثمّ ابدأ جولة جديدة: تعود الأسئلة بخيارات مرتّبة ترتيبًا مختلفًا، ويبقى رصيدك كما هو.</p><button class="go" data-lxs="${s.id}">جولة جديدة</button> <button class="ghost" data-lxhome="1">عجلة الدرس</button></div>`}
function skillDone(){const id=curL,L=LX[id],k=Q.s.id,st=sk(id,k),b=X_().base[Q.s.br];lessonCheck();
 const opened=L.sk.filter(s=>preOf(id,s.id).includes(k)&&unlocked(id,s.id)&&!sk(id,s.id).ever);
 $('lesson').innerHTML=`<div class="done"><span class="chip" style="background:${SKC[k]}">${SKN[k]}</span><h1 style="margin-top:14px">أتقنتَ «${SKN[k]}»</h1><p class="sub">${st.pts}/${mx(Q.s)} نقاط بدقّة ${acc(st)}% في ${st.n} سؤالًا، وبلغت المستوى ${st.lvl} (${LVN[st.lvl]})${b?'، وخطّ الأساس كان '+b.lvl:''}. غطّيت ${coverage(id,k).join(' من ')} مهارات دقيقة. موعد أوّل مراجعة: بعد يوم.</p>${opened.length?`<p><strong>فُتحت لك:</strong> ${opened.map(s=>SKN[s.id]).join('، ')}</p>`:''}${opened.map(s=>`<button class="go" data-lxs="${s.id}">ابدأ ${SKN[s.id]}</button> `).join('')}<button class="ghost" data-lxhome="1">عجلة الدرس</button></div>`}
function reviewDone(){const s=Q.s,st=sk(curL,s.id);let msg;
 if(Q.ok===Q.list.length){st.rv.i=Math.min(REV.length-1,st.rv.i+1);st.rv.due=Date.now()+REV[st.rv.i]*DAY;msg=`ثبت إتقانك. المراجعة القادمة بعد ${REV[st.rv.i]} يومًا.`}
 else{st.done=false;st.pts=Math.max(1,mx(s)-2);st.rec=null;st.seen=[];msg='ظهر تراجع، فعادت المهارة إلى التدريب برصيد أقلّ من الكامل. خطّ الأساس لم يتغيّر.'}
 xsave();drawLesson(`مراجعة «${SKN[s.id]}»: ${msg}`)}
function lessonCheck(){const t=byId[curL],L=LX[curL];if(L.sk.every(s=>sk(curL,s.id).ever)&&t.st==='r'){t.st='l';t.pts=0;U.since++;save();logEv('learned',t.id,true)}}

/* ------- speaking: three picture tasks, think time, record, weighted self-assessment, teacher scoring ------- */
let XMR=null,XREC=null,XT=null,XS_=0,spPick=-1,TH=null;
function speakView(s){spPick=-1;XREC=null;clearInterval(TH);const st=sk(curL,'speak'),sb=speakSub(st);
 $('lesson').innerHTML=`<div class="lhead"><button class="ghost" data-lxhome="1">→ عجلة الدرس</button><span class="chip" style="background:${SKC.speak}">التحدّث</span><strong>اختر موقفًا واحدًا وسجّل حديثك</strong></div>
 ${sb?`<div class="banner blue"><p>سلّمت تسجيلًا سابقًا: <b>${esc(cls(curL,'speak'))}</b>${sb.fb?' · ملاحظة المعلّم: '+esc(sb.fb):''}. يمكنك إعادة المحاولة بموقف آخر أو بالموقف نفسه.</p></div>`:''}
 <p class="sub">ثلاثة مواقف مرتبطة بالدرس. اختر واحدًا، وخذ ${s.think} ثانية للتفكير، ثمّ تحدّث ${esc(s.dur)} بالفصحى. ${X_().base.speak?'':'<b>أوّل تسجيل لك في الصفّ هو خطّ الأساس لمهارة التحدّث.</b>'}</p>
 <div class="lxcards">${s.prompts.map((p,i)=>`<button class="lxcard" data-sp="${i}"><span aria-hidden="true">${p.img}</span><div><b>${esc(p.t)}</b><br>${esc(p.q)}</div></button>`).join('')}</div><div id="spbox"></div>`}
function spChoose(i){spPick=i;const s=skObj(curL,'speak'),p=s.prompts[i];document.querySelectorAll('.lxcard').forEach((c,k)=>c.classList.toggle('on',k===i));
 $('spbox').innerHTML=`<div class="sec">السؤال المحوريّ</div><p style="font-weight:600">${esc(p.q)}</p><div class="sec">خطّط لحديثك</div><ul>${p.plan.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
 <div class="rec"><div class="acts" style="margin:0;align-items:center"><span class="thinkc" id="thk">${s.think}</span><span>ثانية للتفكير</span><button class="ghost sm" id="thkskip">أنا جاهز</button><button class="go sm" id="xrec" disabled>● ابدأ التسجيل</button><span class="wc" id="xrect"></span></div><audio id="xrecp" controls hidden></audio></div>
 <div id="spself" hidden><div class="sec">قيّم حديثك بالمعايير الموزونة (يعتمد المعلّم الدرجة النهائية)</div><div class="rubw">${s.rub.map(([c,w],k)=>`<span>${esc(c)}</span><small>${w}%</small><select data-xrub="${k}" aria-label="${esc(c)}"><option value="">اختر</option><option value="4">ممتاز</option><option value="3">جيّد</option><option value="2">مقبول</option><option value="1">يحتاج إلى تطوير</option></select>`).join('')}</div>
 <p style="font-size:13px;color:var(--mute)">تحليل التسجيل بالذكاء الاصطناعي (الطلاقة والنطق) يُفعَّل بعد ربط مفتاح خدمة الصوت؛ حتى ذلك الحين يستمع المعلّم إلى تسجيلك ويقيّمه. لا تُمنح درجة للطلاقة من نصّ مكتوب.</p>
 <div class="acts"><button class="go" id="xsub" disabled>تسليم التسجيل</button></div></div><div class="fb" id="xfb2" role="status"></div>`;
 let n=s.think;clearInterval(TH);TH=setInterval(()=>{n--;if($('thk'))$('thk').textContent=n;if(n<=0)thinkEnd()},1000)}
function thinkEnd(){clearInterval(TH);if($('thk'))$('thk').textContent='✓';if($('xrec'))$('xrec').disabled=false}
async function xToggleRec(){const b=$('xrec');if(XMR&&XMR.state==='recording'){XMR.stop();return}
 if(!navigator.mediaDevices||!window.MediaRecorder){$('xrect').textContent='المتصفّح لا يدعم التسجيل. استخدم Chrome أو Edge.';return}
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){$('xrect').textContent='لم يُسمح باستخدام الميكروفون. اسمح به من إعدادات المتصفّح.';return}
 const ch=[];XMR=new MediaRecorder(stream);XMR.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
 XMR.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearInterval(XT);XREC=new Blob(ch,{type:XMR.mimeType||'audio/webm'});const p=$('xrecp');if(p){p.src=URL.createObjectURL(XREC);p.hidden=false}if($('xrec'))$('xrec').textContent='↺ أعد التسجيل';if($('spself'))$('spself').hidden=false;spReady();if($('xrect'))$('xrect').textContent='تمّ التسجيل ('+XS_+' ث).'};
 XMR.start();XS_=0;b.textContent='■ إيقاف التسجيل';XT=setInterval(()=>{XS_++;if($('xrect'))$('xrect').textContent='جارٍ التسجيل… '+XS_+' ث';if(XS_>=180)XMR.stop()},1000)}
function spReady(){const all=[...document.querySelectorAll('[data-xrub]')].every(x=>x.value);if($('xsub'))$('xsub').disabled=!(XREC&&all)}
function xSubmit(){const s=skObj(curL,'speak'),p=s.prompts[spPick],r=[...document.querySelectorAll('[data-xrub]')].map(x=>+x.value),st=sk(curL,'speak');
 const selfw=Math.round(s.rub.reduce((a,[c,w],k)=>a+w*r[k]/4,0));
 const all=subs(),sub={id:Date.now(),who:'me',name:'أنت (هذا الجهاز)',skill:curL,prompt:'تحدّث: '+p.t+': '+p.q,text:'(تسجيل صوتيّ · تقييم ذاتيّ موزون '+selfw+'%)',self:r.map(v=>v>=3),rub:s.rub.map(([c,w])=>c+' ('+w+'%)'),selfw,t:Date.now(),status:'pending'};
 if(XREC){sub.audio=URL.createObjectURL(XREC);sub.recS=XS_}all.unshift(sub);setSubs(all.slice(0,60));if(XREC&&typeof onRec==='function')onRec(sub,XREC);
 st.sub=sub.id;st.ever=true;st.tries=(st.tries||0)+1;if(!X_().base.speak)X_().base.speak={lvl:0,pct:selfw,t:Date.now(),les:curL,self:true,sub:sub.id};xsave();logEv('lx:speak',curL,true);lessonCheck();
 drawLesson(`سُلّم تسجيلك (التقييم الذاتيّ الموزون ${selfw}%). يقيّمه معلّمك في تبويب «التصحيح»، وتظهر النتيجة في عجلة الدرس. إكمال المهمّة ليس إتقانًا حتى يعتمده المعلّم.`)}

/* ------- events (capture phase: lessons with a skills wheel open here instead of the old intro) ------- */
document.addEventListener('click',e=>{const g=s=>e.target.closest&&e.target.closest(s);let b;
 if((b=g('[data-go]')||g('[data-start]'))&&LX[b.dataset.go||b.dataset.start]&&!g('#lesson')){if(b.dataset.start&&kcDue())return;e.stopImmediatePropagation();e.preventDefault();openLesson(b.dataset.go||b.dataset.start);return}
 if($('lesson').hidden)return;
 if(b=g('#lxouter [data-start]')){e.stopImmediatePropagation();const id=b.dataset.start;if(LX[id])openLesson(id);else{show('home');openIntro(id);startLearn()}return}
 if(b=g('#lxouter [data-id]')){e.stopImmediatePropagation();sel=S.find(x=>x.id===b.dataset.id);selSub=b.dataset.sub||null;show('home');draw();return}
 if(g('[data-lxback]')){e.stopImmediatePropagation();show('home');draw();return}
 if(g('[data-lxhome]')){e.stopImmediatePropagation();if(XMR&&XMR.state==='recording')XMR.stop();clearInterval(TH);drawLesson();return}
 if(b=g('[data-kcgo]')){e.stopImmediatePropagation();startKC(skObj(curL,b.dataset.kcgo));return}
 if(b=g('[data-lxs]')){e.stopImmediatePropagation();openSkill(b.dataset.lxs);return}
 if((b=g('[data-say]'))&&Q&&Q.mode==='kc'){const k=b.dataset.say,n=(Q.plays[k]||0)+1;if(n>2){e.stopImmediatePropagation();const st=b.closest('.aud').querySelector('.austat');if(st)st.textContent='استمعت مرّتين؛ هذا هو الحدّ في الفحص.';return}Q.plays[k]=n;return}
 if(!Q||Q.state==='ask'){
  if(b=g('[data-xo]')){e.stopImmediatePropagation();Q.ans=+b.dataset.xo;document.querySelectorAll('[data-xo]').forEach((x,k)=>{x.classList.toggle('sel',k===Q.ans);x.setAttribute('aria-checked',k===Q.ans)});ready_();return}
  if(b=g('[data-xm]')){e.stopImmediatePropagation();const k=+b.dataset.xm;Q.ms.has(k)?Q.ms.delete(k):Q.ms.add(k);b.classList.toggle('sel',Q.ms.has(k));b.setAttribute('aria-checked',Q.ms.has(k));b.querySelector('b').textContent=Q.ms.has(k)?'☑':'☐';ready_();return}
  if(b=g('[data-tf]')){e.stopImmediatePropagation();Q.tf=+b.dataset.tf;document.querySelectorAll('[data-tf]').forEach(x=>x.classList.toggle('sel',x===b));ready_();return}
  if(b=g('[data-tr]')){e.stopImmediatePropagation();Q.tr=+b.dataset.tr;document.querySelectorAll('[data-tr]').forEach(x=>x.classList.toggle('sel',x===b));ready_();return}
  if(b=g('[data-od]')){e.stopImmediatePropagation();const k=+b.dataset.od;if(!Q.ordSeq.includes(k))Q.ordSeq.push(k);drawOrd();return}
  if(g('#ordr')){e.stopImmediatePropagation();Q.ordSeq=[];drawOrd();return}
  if(b=g('[data-ln]')){e.stopImmediatePropagation();Q.ans=+b.dataset.ln;document.querySelectorAll('[data-ln]').forEach(x=>x.classList.toggle('sel',x===b));if($('evp'))$('evp').textContent='اخترت: البيت '+(Q.ans+1);ready_();return}
  if(g('#xhint')){e.stopImmediatePropagation();Q.hint=true;$('xhintb').hidden=false;g('#xhint').disabled=true;return}
 }
 if(g('#xchk')){e.stopImmediatePropagation();xcheck(false);return}
 if(g('#xidk')){e.stopImmediatePropagation();xcheck(true);return}
 if(b=g('[data-sp]')){e.stopImmediatePropagation();spChoose(+b.dataset.sp);return}
 if(g('#thkskip')){e.stopImmediatePropagation();thinkEnd();return}
 if(g('#xrec')){e.stopImmediatePropagation();xToggleRec();return}
 if(g('#xsub')){e.stopImmediatePropagation();xSubmit();return}
},true);
document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('#lesson')){if(e.target.dataset.mt!=null&&Q)ready_();if(e.target.dataset.xrub!=null)spReady()}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('#lesson .lxs,#lesson [data-ln]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
window.LXdebug={state:()=>X_(),reset:()=>{U.lx={base:{},les:{}};xsave()},due:(id,k)=>{const st=sk(id,k);if(st.rv)st.rv.due=0;xsave()}};
})();
