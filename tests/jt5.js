// cloud flow test with an in-memory Supabase mock
const {JSDOM}=require('jsdom');const fs=require('fs');const errs=[];
const DB={masar_profiles:[],masar_classes:[],masar_enrollments:[],masar_progress:[],masar_submissions:[],masar_assignments:[]};const USERS={};let uid=null,n=0;
const pk={masar_progress:['student_id','grade'],masar_submissions:['student_id','local_id'],masar_assignments:['class_id','skill_id'],masar_enrollments:['class_id','student_id']};
function q(t){let rows=()=>DB[t],filters=[],op='select',payload=null,single=false,sel='*',lim=0;
 const api={select(s){sel=s||'*';return api},eq(c,v){filters.push(r=>String(r[c])===String(v));return api},in(c,v){filters.push(r=>v.map(String).includes(String(r[c])));return api},order(){return api},limit(k){lim=k;return api},maybeSingle(){single=true;return api},
  upsert(p){op='upsert';payload=[].concat(p);return api},insert(p){op='insert';payload=[].concat(p);return api},update(p){op='update';payload=p;return api},delete(){op='delete';return api},
  then(res,rej){try{let out;const F=r=>filters.every(f=>f(r));
   if(op==='select'){out=DB[t].filter(F).map(r=>{const o={...r};if(sel.includes('masar_classes('))o.masar_classes=DB.masar_classes.find(c=>c.id===r.class_id);if(sel.includes('masar_profiles('))o.masar_profiles=DB.masar_profiles.find(p=>p.id===r.student_id);return o});if(lim)out=out.slice(0,lim);if(single)out=out[0]||null}
   else if(op==='upsert'){payload.forEach(p=>{const k=pk[t];const i=DB[t].findIndex(r=>k.every(c=>String(r[c])===String(p[c])));if(i>=0)DB[t][i]={...DB[t][i],...p};else DB[t].push({status:'pending',created_at:new Date().toISOString(),...p})})}
   else if(op==='insert'){payload.forEach(p=>DB[t].push({...p}))}
   else if(op==='update'){DB[t].filter(F).forEach(r=>Object.assign(r,payload))}
   else if(op==='delete'){DB[t]=DB[t].filter(r=>!F(r))}
   res({data:out,error:null})}catch(e){rej(e)}}};return api}
const mock={createClient:()=>({from:q,
 rpc:async(f,a)=>{if(f==='masar_lookup_class'){const c=DB.masar_classes.find(c=>c.code===a.p_code);return{data:c?[{class_name:c.name,grade:c.grade,curriculum:c.curriculum,teacher_name:DB.masar_profiles.find(p=>p.id===c.teacher_id).full_name}]:[],error:null}}
  if(f==='masar_create_class'){const c={id:'c'+(++n),teacher_id:uid,name:a.p_name,grade:a.p_grade,curriculum:a.p_curriculum,code:'MSR-AB'+n+'CD'};DB.masar_classes.push(c);return{data:c,error:null}}
  if(f==='masar_join_class'){const c=DB.masar_classes.find(c=>c.code===a.p_code);if(!c)return{error:{message:'invalid'}};DB.masar_enrollments.push({class_id:c.id,student_id:uid});return{data:c.id,error:null}}},
 auth:{signInWithPassword:async({email,password})=>{const u=USERS[email];if(!u||u.pw!==password)return{error:{message:'bad'}};uid=u.id;return{data:{},error:null}},getUser:async()=>({data:{user:uid?{id:uid}:null}}),getSession:async()=>({data:{session:uid?{}:null}}),signOut:async()=>{uid=null}}})};
async function fakeFetch(url,o){const b=JSON.parse(o.body);const id='u'+(++n);let email=b.email;if(b.role==='student'){const c=DB.masar_classes.find(c=>c.code===b.class_code);if(!c)return{ok:false,json:async()=>({error:'class_code'})};email=b.username+'@students.masar-arabic.app';DB.masar_enrollments.push({class_id:c.id,student_id:id})}
 USERS[email]={id,pw:b.password};DB.masar_profiles.push({id,role:b.role,full_name:b.full_name,username:b.username||null});return{ok:true,json:async()=>({ok:true,email})}}
const dom=new JSDOM(fs.readFileSync(__dirname+'/../index.html','utf8'),{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.supabase=mock;w.fetch=fakeFetch;w.addEventListener('error',e=>errs.push(e.message))}});
const w=dom.window,d=w.document;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const click=s=>{const el=typeof s==='string'?d.querySelector(s):s;if(!el)throw new Error('missing '+s);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
const submit=s=>d.querySelector(s).dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));const set=(id,v)=>d.getElementById(id).value=v;
const vis=()=>['home','auth','classes','teach','learn','test','intro'].filter(x=>!d.getElementById(x).hidden);
(async()=>{await sleep(50);console.log('1 boot view',vis(),'| role seg hidden',d.querySelector('.seg[aria-label="الدور"]').hidden);
 // teacher signs up
 click('[data-av="teacher"]');set('a_name','أ. سيد محمود');set('a_em','t@school.ae');set('a_pw','secret1');submit('[data-af="teacher"]');await sleep(50);
 console.log('2 teacher view',vis(),'| form newcls',!!d.querySelector('[data-af="newcls"]'));
 set('a_cn','العاشر أ');submit('[data-af="newcls"]');await sleep(50);const code=d.querySelector('.code strong').textContent;
 console.log('3 class code',code,'| empty-state',d.querySelector('#teach').textContent.includes('لا يوجد طلاب بعد'));
 click('[data-out]');await sleep(50);console.log('4 after logout',vis());
 // student registers with class code (3 steps)
 click('[data-av="code"]');set('a_code','msr-nope');submit('[data-af="code"]');await sleep(30);console.log('5 bad code err',d.querySelector('.aerr')&&d.querySelector('.aerr').textContent);
 set('a_code',code.toLowerCase());submit('[data-af="code"]');await sleep(30);console.log('6dbg',d.getElementById('auth').textContent.slice(0,120));console.log('6 confirm',d.querySelector('.clscard').textContent.slice(0,60));
 click('[data-av="student"]');set('a_name','مريم الكعبي');set('a_un','mariam.k');set('a_pw','pass12');set('a_pw2','pass12');submit('[data-af="student"]');await sleep(80);
 console.log('7 student view',vis(),'| who',d.getElementById('who').textContent.trim().slice(0,40),'| placement banner',d.querySelector('#side').textContent.includes('فحص المعرفة'),'| demo hidden class',d.body.classList.contains('cloud'));
 // do the placement test
 const startB=[...d.querySelectorAll('#side button')].find(b=>/ابدأ/.test(b.textContent));click(startB);let k=0;while(d.querySelector('#test .opt')&&k<30){click(d.querySelectorAll('#test .opt')[0]);const c=d.querySelector('#tchk');if(c)click(c);k++}
 await sleep(1500);const pr=DB.masar_progress.find(p=>p.student_id);console.log('8 placement q',k,'| progress synced',!!pr,'placed',pr&&pr.data.placed,'learned/mastered',pr&&Object.values(pr.data.st).filter(x=>x!=='r').length);
 // submit an essay record directly through the app's setSubs path via mock exam would be long; simulate with UI-independent call
 click('[data-out]');await sleep(80);console.log('9 logout view',vis());
 // teacher logs back in and sees the student
 set('a_user','t@school.ae');set('a_pass','secret1');submit('[data-af="login"]');await sleep(80);
 const T=d.querySelector('#teach').textContent;console.log('10 teacher sees',T.includes('مريم الكعبي'),'| sub',d.querySelector('#teach .sub')&&d.querySelector('#teach .sub').textContent.slice(0,50));
 click('[data-ttab="heat"]');console.log('11 heat rows',d.querySelectorAll('#teach .heat tbody tr').length);
 click('[data-ttab="asg"]');click([...d.querySelectorAll('[data-asg]')].pop());await sleep(20);console.log('12 assignment saved',DB.masar_assignments.length);
 click('[data-ttab="grade"]');console.log('13 grade tab ok',!!d.querySelector('#teach'));
 click('[data-out]');await sleep(50);set('a_user','MARIAM.K');set('a_pass','pass12');submit('[data-af="login"]');await sleep(80);
 console.log('14 student relogin view',vis(),'| progress restored placed',!d.querySelector('#side').textContent.includes('فحص المعرفة'),'| assignment banner',d.querySelector('#side').textContent.includes('معلّم'));

 click('[data-mock="T2"]');let m=0;while(d.querySelector('#tchk')&&m<30){click(d.querySelectorAll('.opt')[0]);click('#tchk');m++}
 d.querySelector('#mp0').value='الفكرة الرئيسة هي صون العرض';click('[data-wch="1"]');d.querySelector('#mpw').value='سيرتي الذاتية...';click('#mdone');await sleep(1500);
 console.log('15 subs synced',DB.masar_submissions.length,DB.masar_submissions.map(s=>s.status).join(','));
 click('[data-out]');await sleep(60);set('a_user','t@school.ae');set('a_pass','secret1');submit('[data-af="login"]');await sleep(80);
 click('[data-ttab="grade"]');const pend=d.querySelectorAll('#teach [data-grade="ret"]').length;const gb=d.querySelector('#teach [data-grade="ret"]');const sid=gb.dataset.sid;d.getElementById('fb'+sid.split(':')[1]).value='وسّع الفكرة بشاهد';click(gb);await sleep(40);
 console.log('16 teacher pending',pend,'| graded',DB.masar_submissions.filter(s=>s.status==='ret').map(s=>s.fb));
 click('[data-out]');await sleep(60);set('a_user','mariam.k');set('a_pass','pass12');submit('[data-af="login"]');await sleep(80);
 console.log('17 student sees feedback',d.querySelector('#side').textContent.includes('وسّع الفكرة'));
 console.log('errors',errs)})().catch(e=>{console.log('FAIL',e.stack);console.log('errors',errs)});
