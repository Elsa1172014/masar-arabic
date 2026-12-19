
/* ===================== accounts & cloud (Supabase) ===================== */
const SB_URL='https://tuwcoaavakxcwamuekhn.supabase.co',SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR1d2NvYWF2YWt4Y3dhbXVla2huIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcyNTI2MDcsImV4cCI6MjEwMjgyODYwN30.RMWLZKCL5WJRbG4zpZ9B9HOecfQCgGVfVsLDsUvLPyU';
const SDOM='students.masar-arabic.app',CK='masar.ar.v2.cls';
let sb=null,ME=null,CLS=[],curCls=null,RO=[],RSUBS=[],ASG=[],guest=false,authV='login',joinC=null,joinInfo=null,aErr='',aBusy=false,syncT=0,newCls=false;
try{if(window.supabase&&window.supabase.createClient)sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,storageKey:'masar.auth'}})}catch(e){sb=null}
VIEWS.push('auth','classes');
const cloudT=()=>!!(ME&&ME.role==='teacher'),cloudS=()=>!!(ME&&ME.role==='student');
const ERR={username:'اسم المستخدم من 3 إلى 20 حرفًا إنجليزيًّا أو رقمًا (ويُسمح بالنقطة والشرطة السفلية).',username_taken:'اسم المستخدم مستخدَم، اختر اسمًا آخر.',email:'البريد الإلكتروني غير صحيح.',email_taken:'هذا البريد مسجّل في مسار من قبل؛ سجّل الدخول.',email_exists_password:'هذا البريد له حساب سابق على خادمنا. اكتب كلمة مرور ذلك الحساب نفسها لربطه بمسار، أو استخدم بريدًا آخر.',password:'كلمة المرور 6 أحرف على الأقل.',name:'اكتب الاسم الكامل.',class_code:'رمز الصف غير صحيح.',create_failed:'تعذّر إنشاء الحساب، حاول مرّة أخرى.',profile_failed:'تعذّر إنشاء الحساب، حاول مرّة أخرى.',net:'تعذّر الاتصال بالخادم. تحقّق من الإنترنت.'};
const val=id=>(($(id)||{}).value||'').trim();
const fld=(id,l,t='text',x='')=>`<label class="fld"><span>${l}</span><input id="${id}" type="${t}" ${x}></label>`;

/* ---------- auth screens (sign in / class code / is this your class? / account) ---------- */
function drawAuth(){const e=aErr?`<p class="aerr" role="alert">${esc(aErr)}</p>`:'',busy=aBusy?'disabled':'';let h='';
 if(authV==='login')h=`<h1>تسجيل الدخول</h1><p class="sub">الطالب يدخل باسم المستخدم، والمعلّم بالبريد الإلكتروني.</p><form data-af="login">${fld('a_user','اسم المستخدم أو البريد الإلكتروني','text','autocomplete="username" dir="ltr" required')}${fld('a_pass','كلمة المرور','password','autocomplete="current-password" dir="ltr" required')}${e}<button class="go" ${busy}>دخول</button></form>
  <div class="alinks"><p><strong>طالب جديد؟</strong> <button class="lnk" data-av="code">سجّل برمز الصف من معلّمك</button></p><p><strong>معلّم؟</strong> <button class="lnk" data-av="teacher">أنشئ حساب معلّم</button></p><p><button class="lnk" data-guest="1">جرّب المنصّة بلا حساب</button></p></div><details class="howreg" open><summary>كيف يعمل التسجيل؟</summary><div class="regg"><div><h3>المعلّم</h3>${regSteps(REG_T,'var(--ink)')}</div><div><h3>الطالب</h3>${regSteps(REG_S,'#2f6fed')}</div></div></details>`;
 else if(authV==='code')h=`<h1>تسجيل طالب جديد</h1><p class="sub">الخطوة 1 من 3: اكتب رمز الصف الذي أعطاك إيّاه معلّمك.</p><form data-af="code">${fld('a_code','رمز الصف','text','placeholder="MSR-XXXXX" dir="ltr" autocomplete="off" required style="text-transform:uppercase;letter-spacing:2px"')}${e}<button class="go" ${busy}>متابعة</button></form><p><button class="lnk" data-av="login">لديّ حساب؛ سجّل دخولي</button></p>`;
 else if(authV==='confirm'){const c=joinInfo;h=`<h1>هل هذا صفّك؟</h1><p class="sub">الخطوة 2 من 3: تأكّد أنّ بيانات الصف صحيحة.</p><div class="clscard"><strong>${esc(c.class_name)}</strong><span>المعلّم: ${esc(c.teacher_name)}</span><span>${glabel(c.grade)[0]} · ${glabel(c.grade)[1]} · ${c.curriculum==='uk'?'المنهج البريطاني':'المنهج الوزاري'}</span><span dir="ltr">${esc(joinC)}</span></div><div class="acts"><button class="go" data-av="student">نعم، هذا صفّي</button><button class="ghost" data-av="code">لا، أعد إدخال الرمز</button></div>`}
 else if(authV==='student')h=`<h1>أنشئ حسابك</h1><p class="sub">الخطوة 3 من 3: احفظ اسم المستخدم وكلمة المرور، فستدخل بهما كلّ مرّة.</p><form data-af="student">${fld('a_name','الاسم الكامل (بالعربية)','text','autocomplete="name" required')}${fld('a_un','اسم المستخدم (بالإنجليزية)','text','dir="ltr" autocomplete="username" placeholder="ahmed.ali" required')}${fld('a_pw','كلمة المرور','password','dir="ltr" autocomplete="new-password" required')}${fld('a_pw2','أعد كتابة كلمة المرور','password','dir="ltr" autocomplete="new-password" required')}${e}<button class="go" ${busy}>إنشاء الحساب والدخول</button></form><p><button class="lnk" data-av="confirm">رجوع</button></p>`;
 else if(authV==='teacher')h=`<h1>حساب معلّم</h1><p class="sub">بعد التسجيل تنشئ صفوفك، ويحصل كلّ صفّ على رمز يسجّل به طلابك.</p><form data-af="teacher">${fld('a_name','الاسم الكامل','text','autocomplete="name" required')}${fld('a_school','المدرسة (اختياري)','text','autocomplete="organization"')}${fld('a_em','البريد الإلكتروني','email','dir="ltr" autocomplete="email" required')}${fld('a_pw','كلمة المرور','password','dir="ltr" autocomplete="new-password" required')}${e}<button class="go" ${busy}>إنشاء الحساب</button></form><p><button class="lnk" data-av="login">لديّ حساب؛ سجّل دخولي</button></p>`;
 $('auth').innerHTML=`<div class="card auth"><div class="logo big"><i></i>مسار</div>${h}</div>`;show('auth');hdr()}
async function authSubmit(k){aErr='';const btn=document.querySelector('[data-af="'+k+'"] .go');if(btn)btn.disabled=true;
 try{
  if(k==='login'){let u=val('a_user').toLowerCase();if(!u.includes('@'))u=u+'@'+SDOM;const{error}=await sb.auth.signInWithPassword({email:u,password:$('a_pass').value});if(error)throw new Error('اسم المستخدم أو كلمة المرور غير صحيحة.');aBusy=false;await afterLogin();return}
  if(k==='code'){const c=val('a_code').toUpperCase();const{data,error}=await sb.rpc('masar_lookup_class',{p_code:c});if(error)throw new Error(ERR.net);if(!data||!data.length)throw new Error(ERR.class_code);joinC=c;joinInfo=data[0];authV='confirm';aBusy=false;drawAuth();return}
  if(k==='student'||k==='teacher'){const pw=$('a_pw').value;if(k==='student'&&pw!==$('a_pw2').value)throw new Error('كلمتا المرور غير متطابقتين.');
   const body=k==='student'?{role:'student',full_name:val('a_name'),username:val('a_un').toLowerCase(),password:pw,class_code:joinC}:{role:'teacher',full_name:val('a_name'),school:val('a_school'),email:val('a_em').toLowerCase(),password:pw};
   let r;try{r=await fetch(SB_URL+'/functions/v1/masar-register',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB_KEY,Authorization:'Bearer '+SB_KEY},body:JSON.stringify(body)})}catch(x){throw new Error(ERR.net)}
   const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw new Error(ERR[j.error]||ERR.create_failed);
   const{error}=await sb.auth.signInWithPassword({email:j.email,password:pw});if(error)throw new Error(ERR.create_failed);aBusy=false;await afterLogin(true);return}
 }catch(x){aErr=x.message||ERR.net;aBusy=false;const kv={};document.querySelectorAll('#auth input:not([type=password])').forEach(i=>kv[i.id]=i.value);drawAuth();Object.entries(kv).forEach(([i,v])=>{const el=$(i);if(el)el.value=v})}}

/* ---------- session ---------- */
function clearLocal(){[KEY,SUBK,ASGK,CK].forEach(k=>store.del(k))}
async function afterLogin(fresh){const{data:{user}}=await sb.auth.getUser();if(!user){authV='login';drawAuth();return}
 const{data:p}=await sb.from('masar_profiles').select('*').eq('id',user.id).maybeSingle();
 if(!p){await sb.auth.signOut();aErr='هذا البريد غير مسجّل في مسار بعد. اختر «أنشئ حساب معلّم» واكتب البريد وكلمة المرور نفسيهما.';authV='login';drawAuth();return}
 ME=p;guest=false;
 if(p.role==='teacher'){role='t';if(await loadTeacher()==='nav')return;render();return}
 role='s';clearLocal();await loadStudentClasses();
 const want=store.get('masar.ar.v2.enter');store.del('masar.ar.v2.enter');const pick=CLS.find(c=>c.id===want)||(CLS.length===1?CLS[0]:null);if(pick)await enterClass(pick);else{curCls=null;drawClasses()}}
async function signOut(){clearTimeout(syncT);await flush();await sb.auth.signOut();ME=null;CLS=[];curCls=null;RO=[];RSUBS=[];ASG=[];clearLocal();role='s';authV='login';load();drawAuth()}

/* ---------- student: my classes ---------- */
async function loadStudentClasses(){const{data}=await sb.from('masar_enrollments').select('class_id,masar_classes(id,name,grade,curriculum,code,teacher_id)').eq('student_id',ME.id);
 CLS=(data||[]).map(r=>r.masar_classes).filter(Boolean);const tids=[...new Set(CLS.map(c=>c.teacher_id))];
 if(tids.length){const{data:ts}=await sb.from('masar_profiles').select('id,full_name').in('id',tids);const nm=Object.fromEntries((ts||[]).map(t=>[t.id,t.full_name]));CLS.forEach(c=>c.teacher=nm[c.teacher_id]||'')}}
function drawClasses(msg){const e=aErr?`<p class="aerr" role="alert">${esc(aErr)}</p>`:'';
 $('classes').innerHTML=`<h1>صفوفي</h1><p class="sub">مرحبًا ${esc(ME.full_name)}. اختر الصفّ الذي تريد العمل فيه.</p>${msg?`<p class="banner">${esc(msg)}</p>`:''}<div class="clsgrid">${CLS.map((c,i)=>`<button class="clscard" data-enter="${i}"><strong>${esc(c.name)}</strong><span>المعلّم: ${esc(c.teacher||'')}</span><span>${glabel(c.grade)[0]} · ${glabel(c.grade)[1]}</span></button>`).join('')||'<p>لست مسجّلًا في أيّ صفّ.</p>'}</div>
 <form data-af="join" class="joinf"><h2>الانضمام إلى صفّ آخر</h2>${fld('a_jcode','رمز الصف','text','placeholder="MSR-XXXXX" dir="ltr" autocomplete="off" required style="text-transform:uppercase;letter-spacing:2px"')}${e}<button class="go sm">انضمام</button></form>`;show('classes');hdr()}
async function joinClass(){aErr='';const c=val('a_jcode').toUpperCase();const{error}=await sb.rpc('masar_join_class',{p_code:c});if(error){aErr=ERR.class_code;drawClasses();return}await loadStudentClasses();drawClasses('انضممت إلى الصف.')}
async function enterClass(c){curCls=c;cur=c.curriculum||'moe';document.querySelectorAll('[data-cur]').forEach(x=>x.classList.toggle('on',x.dataset.cur===cur));
 if(c.grade!==GRADE){if(READY.includes(c.grade)){store.set('masar.ar.v2.enter',c.id);goGrade(c.grade);return}drawClasses(`محتوى ${glabel(c.grade)[0]} قيد الإعداد، وسيظهر هنا فور اكتماله. يمكنك الدخول إلى صفّ آخر.`);curCls=null;return}
 const[{data:pr},{data:sv},{data:as}]=await Promise.all([sb.from('masar_progress').select('data').eq('student_id',ME.id).eq('grade',GRADE).maybeSingle(),sb.from('masar_submissions').select('*').eq('student_id',ME.id).eq('grade',GRADE).order('created_at',{ascending:false}).limit(60),sb.from('masar_assignments').select('skill_id,class_id').eq('class_id',c.id)]);
 if(pr&&pr.data)store.set(KEY,pr.data);else store.del(KEY);
 store.set(SUBK,(sv||[]).map(r=>({...r.data,id:r.local_id,who:'me',status:r.status,fb:r.fb||'',seen:r.seen})));
 ASG=(as||[]).map(a=>a.skill_id);load();sel=null;render()}

/* ---------- student sync ---------- */
let pendingSubs=null;
function queueSync(){clearTimeout(syncT);syncT=setTimeout(flush,1200)}
async function flush(){if(!cloudS()||!sb)return;const data=store.get(KEY);
 try{if(data)await sb.from('masar_progress').upsert({student_id:ME.id,grade:GRADE,data,updated_at:new Date().toISOString()});
  if(pendingSubs){const rows=pendingSubs.map(s=>{const{status,fb,seen,...d}=s;return{student_id:ME.id,local_id:s.id,grade:GRADE,data:d,seen:seen!==false}});pendingSubs=null;
   if(rows.length)await sb.from('masar_submissions').upsert(rows,{onConflict:'student_id,local_id'})}}catch(e){}}
const _save=save;save=function(){_save();if(cloudS())queueSync()};
const _setSubs=setSubs;setSubs=v=>{_setSubs(v);if(cloudS()){pendingSubs=v;queueSync()}};
const _assigned=assigned;assigned=()=>ME?ASG.slice():_assigned();
const _setAsg=setAsg;setAsg=v=>{if(!cloudT()||!curCls){_setAsg(v);return}const add=v.filter(x=>!ASG.includes(x)),rem=ASG.filter(x=>!v.includes(x));ASG=v.slice();
 if(add.length)sb.from('masar_assignments').insert(add.map(s=>({class_id:curCls.id,skill_id:s}))).then(()=>{});
 rem.forEach(s=>sb.from('masar_assignments').delete().eq('class_id',curCls.id).eq('skill_id',s).then(()=>{}))};
window.addEventListener('pagehide',()=>{if(cloudS())flush()});

/* ---------- teacher: real classes ---------- */
async function loadTeacher(){const{data}=await sb.from('masar_classes').select('*').eq('teacher_id',ME.id).order('created_at');CLS=data||[];
 const keep=store.get(CK);curCls=CLS.find(c=>c.id===keep)||CLS[0]||null;if(curCls&&curCls.grade!==GRADE&&READY.includes(curCls.grade)){store.set(CK,curCls.id);goGrade(curCls.grade);return 'nav'}await loadClassData()}
async function loadClassData(){RO=[];RSUBS=[];ASG=[];if(!curCls)return;store.set(CK,curCls.id);cur=curCls.curriculum||'moe';
 const{data:en}=await sb.from('masar_enrollments').select('student_id,joined_at,masar_profiles(full_name,username)').eq('class_id',curCls.id);
 const ids=(en||[]).map(e=>e.student_id);
 const[{data:pr},{data:sv},{data:as}]=await Promise.all([ids.length?sb.from('masar_progress').select('student_id,data').eq('grade',GRADE).in('student_id',ids):{data:[]},ids.length?sb.from('masar_submissions').select('*').eq('grade',GRADE).in('student_id',ids).order('created_at',{ascending:false}).limit(300):{data:[]},sb.from('masar_assignments').select('skill_id').eq('class_id',curCls.id)]);
 const pm=Object.fromEntries((pr||[]).map(p=>[p.student_id,p.data||{}]));ASG=(as||[]).map(a=>a.skill_id);
 RO=(en||[]).map(e=>{const d=pm[e.student_id]||{},log=d.log||[],st={},stuck={};T.forEach(t=>st[t.id]=(d.st&&d.st[t.id])||'r');log.filter(x=>x.k==='stuck').forEach(x=>stuck[x.id]=(stuck[x.id]||0)+1);
  const lt=log.length?log[log.length-1].t:0,ans=log.filter(x=>x.ok===true||x.ok===false),a=ans.slice(-20),b=ans.slice(-40,-20),r=x=>x.length?x.filter(y=>y.ok).length/x.length:0;
  return{n:(e.masar_profiles&&e.masar_profiles.full_name)||'طالب',un:e.masar_profiles&&e.masar_profiles.username,sid:e.student_id,st,stuck,last:lt?Math.floor((Date.now()-lt)/864e5):99,hrs:+(log.length*.6/60).toFixed(1),trend:b.length>=10&&r(a)<r(b)-.2?-1:1,placed:!!d.placed}});
 const nm=Object.fromEntries(RO.map(s=>[s.sid,s.n]));
 RSUBS=(sv||[]).map(r=>({...r.data,id:r.local_id,who:r.student_id,name:nm[r.student_id]||'',status:r.status,fb:r.fb||'',t:r.data.t||Date.parse(r.created_at)}))}
let DEMO_T=false;const liveT=()=>cloudT()&&!DEMO_T;
const _roster=roster;roster=()=>liveT()?RO.slice():_roster();
const _allSubs=allSubs;allSubs=function(){return liveT()?RSUBS.slice():_allSubs()};
const _grade=grade;grade=async function(sid,status){if(!liveT())return _grade(sid,status);const i=sid.indexOf(':'),who=sid.slice(0,i),id=sid.slice(i+1),fb=($('fb'+id)||{}).value||'';
 const{error}=await sb.from('masar_submissions').update({status,fb,seen:false}).eq('student_id',who).eq('local_id',id);
 if(!error){const s=RSUBS.find(x=>x.who===who&&String(x.id)===id);if(s){s.status=status;s.fb=fb}}drawTeach()};
const _TSUB=TSUB;TSUB=ro=>liveT()&&curCls?`${esc(curCls.name)} · ${glabel(curCls.grade)[0]} · ${glabel(curCls.grade)[1]} · ${ro.length} طالبًا`:_TSUB(ro);
function classBar(){const c=curCls;
 return`<div class="card clsbar"><div class="clshead"><div><span class="sub" style="margin:0">صفوفي</span><div class="pills" style="margin:6px 0 0">${CLS.map(x=>`<button data-cls="${x.id}" class="${c&&x.id===c.id?'on':''}">${esc(x.name)}</button>`).join('')}<button data-newcls="1">+ صفّ جديد</button><button data-demot="1">صفّ تجريبي</button><button data-ttab="reg">طريقة التسجيل</button></div></div>
 ${c?`<div class="code"><span>رمز الصف للطلاب</span><strong dir="ltr">${esc(c.code)}</strong><button class="ghost sm" data-copy="${esc(c.code)}">نسخ</button></div>`:''}</div>
 ${newCls||!c?`<form data-af="newcls" class="row3"><h2>${c?'صفّ جديد':'أنشئ صفّك الأوّل'}</h2>${fld('a_cn','اسم الصف','text','placeholder="العاشر - شعبة أ" required')}<label class="fld"><span>الصف</span><select id="a_cg">${[6,7,8,9,10,11,12].map(g=>`<option value="${g}" ${g===10?'selected':''}>${glabel(g)[0]} · ${glabel(g)[1]}</option>`).join('')}</select></label><label class="fld"><span>المنهج</span><select id="a_cc"><option value="moe">المنهج الوزاري</option><option value="uk">المنهج البريطاني</option></select></label><button class="go sm">إنشاء الصف</button></form>`:''}
 ${c&&RO.length?`<details><summary>الطلاب المسجّلون (${RO.length})</summary><table class="tbl"><tbody>${RO.map(s=>`<tr><td>${esc(s.n)}</td><td dir="ltr" style="color:var(--mute)">${esc(s.un||'')}</td><td>${s.placed?'أنهى تقييم البداية':'لم يبدأ بعد'}</td><td><button class="ghost sm" data-drop="${s.sid}">إزالة من الصف</button></td></tr>`).join('')}</tbody></table></details>`:''}</div>`}
const _drawTeach=drawTeach;drawTeach=function(){if(!cloudT()){_drawTeach();return}
 if(DEMO_T){_drawTeach();$('teach').insertAdjacentHTML('afterbegin',`<div class="banner"><p><strong>صفّ تجريبي:</strong> 24 طالبًا وهميًّا ببيانات محاكاة لتجربة اللوحة. لا يُحفظ شيء ولا يمسّ صفوفك الحقيقية.</p><button class="ghost sm" data-demot="0">العودة إلى صفوفي</button></div>`);const h1=$('teach').querySelector('h1');if(h1)$('teach').prepend(h1);return}
 if(!curCls){$('teach').innerHTML=`<h1>لوحة المعلّم</h1>`+classBar()+regView();return}
 if(!RO.length){$('teach').innerHTML=`<h1>لوحة المعلّم</h1>`+classBar()+`<div class="card"><h2>لا يوجد طلاب بعد</h2><p>أعطِ طلابك رمز الصف <strong dir="ltr" style="font-size:20px;letter-spacing:2px">${esc(curCls.code)}</strong>، ثمّ يتّبع كلّ طالب هذه الخطوات:</p>${regSteps(REG_S,'#2f6fed')}<p class="sub">يظهر الطالب هنا فور تسجيله، ويبدأ بالفحص المعرفيّ للفصل.</p>${curCls.grade!==GRADE?`<p class="banner">محتوى ${glabel(curCls.grade)[0]} قيد الإعداد؛ الصفوف الجاهزة الآن: ${READY.map(g=>glabel(g)[0]).join('، ')}.</p>`:''}<p><button class="ghost sm" data-refresh="1">تحديث</button></p></div>`;return}
 _drawTeach();const t=$('teach');t.insertAdjacentHTML('afterbegin',classBar()); const h1=t.querySelector('h1');if(h1)t.prepend(h1)};
async function createClass(){aErr='';const n=val('a_cn');if(n.length<2)return;const{data,error}=await sb.rpc('masar_create_class',{p_name:n,p_grade:+$('a_cg').value,p_curriculum:$('a_cc').value});
 if(error){alertMsg('تعذّر إنشاء الصف.');return}newCls=false;CLS.push(data);curCls=data;if(data.grade!==GRADE&&READY.includes(data.grade)){store.set(CK,data.id);goGrade(data.grade);return}await loadClassData();drawTeach()}
function alertMsg(m){const t=$('teach');if(t)t.insertAdjacentHTML('afterbegin',`<p class="aerr" role="alert">${esc(m)}</p>`)}

/* ---------- header & routing ---------- */
function hdr(){document.body.classList.toggle('cloud',!!ME);const rs=document.querySelector('.seg[aria-label="الدور"]');if(rs)rs.hidden=!!ME||(sb&&!guest);
 const w=$('who');if(!w)return;
 if(ME)w.innerHTML=`<span>${esc(ME.full_name)}${curCls?' · '+esc(curCls.name):''}</span><span class="hbtn">${cloudS()&&curCls?'<button class="lnk" data-myc="1">صفوفي</button>':''}<button class="lnk" data-out="1">خروج</button></span>`;
 else if(guest&&sb)w.insertAdjacentHTML('beforeend','<br><button class="lnk" data-login="1">تسجيل الدخول</button>')}
const _render=render;render=function(){if(sb&&!ME&&!guest){drawAuth();return}if(cloudS()&&!curCls){drawClasses();return}_render();hdr()};
document.addEventListener('submit',e=>{const f=e.target.closest('[data-af]');if(!f)return;e.preventDefault();const k=f.dataset.af;
 if(k==='join')joinClass();else if(k==='newcls')createClass();else authSubmit(k)});
document.addEventListener('click',async e=>{const g=s=>e.target.closest(s);let b;
 if(b=g('[data-av]')){aErr='';authV=b.dataset.av;drawAuth();return}
 if(g('[data-guest]')){guest=true;role='s';clearLocal();load();render();return}
 if(g('[data-login]')){guest=false;clearLocal();load();authV='login';drawAuth();return}
 if(g('[data-out]')){signOut();return}
 if(g('[data-myc]')){await flush();curCls=null;await loadStudentClasses();drawClasses();return}
 if(b=g('[data-enter]')){await enterClass(CLS[+b.dataset.enter]);return}
 if(b=g('[data-cls]')){curCls=CLS.find(c=>c.id===b.dataset.cls);newCls=false;tOpen=-1;if(curCls.grade!==GRADE&&READY.includes(curCls.grade)){store.set(CK,curCls.id);goGrade(curCls.grade);return}await loadClassData();drawTeach();hdr();return}
 if(g('[data-newcls]')){newCls=!newCls;drawTeach();return}
 if(b=g('[data-demot]')){DEMO_T=b.dataset.demot==='1';tOpen=-1;drawTeach();return}
 if(g('[data-refresh]')){await loadClassData();drawTeach();return}
 if(b=g('[data-copy]')){try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='نُسخ'}catch(x){}return}
 if(b=g('[data-drop]')){const s=RO.find(x=>x.sid===b.dataset.drop);if(!s)return;if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='تأكيد الإزالة؟';return}
  await sb.from('masar_enrollments').delete().eq('class_id',curCls.id).eq('student_id',s.sid);await loadClassData();drawTeach();return}
});
function goGrade(g){const u=g===10?'/':'/g'+g;if(location.protocol==='file:'){location.href=g===10?'index.html':'g'+g+'.html'}else location.href=u}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gogr]');if(b){e.preventDefault();if(cloudS()&&curCls)return;goGrade(+b.dataset.gogr)}});
async function boot(){if(!sb){load();render();const n=$('note');if(n)n.insertAdjacentHTML('afterbegin','<strong>وضع التجربة المحلي:</strong> الحفظ على هذا الجهاز فقط. ');return}
 load();try{const{data:{session}}=await sb.auth.getSession();if(session){await afterLogin();return}}catch(e){}drawAuth()}
document.addEventListener('click',e=>{if(ME&&e.target.closest('#demo,#reset')){e.stopImmediatePropagation();e.preventDefault()}},true);
boot();

/* ---- speaking recordings: upload to private bucket, teacher plays via signed URL ---- */
async function onRec(sub,blob){if(!cloudS()||!sb||!ME)return;try{const ext=/ogg/.test(blob.type)?'ogg':/mp4/.test(blob.type)?'mp4':'webm',path=`${ME.id}/${sub.skill}-${sub.id}.${ext}`;
 const{error}=await sb.storage.from('masar-speech').upload(path,blob,{contentType:blob.type.split(';')[0]||'audio/webm',upsert:true});if(error)throw error;
 const all=subs(),x=all.find(y=>y.id===sub.id);if(x){x.audio=path;setSubs(all)}}catch(e){console.warn('rec upload',e)}}
async function signAudio(){if(!sb)return;for(const a of document.querySelectorAll('audio[data-spath]')){const p=a.dataset.spath;a.removeAttribute('data-spath');try{const{data}=await sb.storage.from('masar-speech').createSignedUrl(p,3600);if(data&&data.signedUrl)a.src=data.signedUrl}catch(e){}}}
new MutationObserver(()=>{if(document.querySelector('audio[data-spath]'))signAudio()}).observe(document.body,{childList:true,subtree:true});
}
