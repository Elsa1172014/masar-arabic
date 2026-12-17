// lesson skills wheel: two wheels, knowledge check once per branch, 5-point mastery with recovery, hints, unlocking, review, speaking
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');const errs=[];
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.onerror=(m)=>errs.push(m);w.Element.prototype.scrollIntoView=()=>{}}});
const w=dom.window,d=w.document;w.addEventListener('error',e=>errs.push(e.message));
const $=s=>d.querySelector(s),click=s=>{const el=typeof s==='string'?$(s):s;if(!el)throw new Error('missing '+s);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
const ok=(c,m)=>{if(!c){console.log('errors',errs);throw new Error('FAIL '+m)}console.log('ok',m)};
const L=w.LX.r13,KC=w.LX.KC,ST=()=>w.LXdebug.state();
const find=()=>{const q=$('#lesson .ask').textContent;for(const b of Object.values(KC))for(const i of b.items)if(i.q===q)return i;for(const s of L.sk)for(const i of s.items||[])if(i.q===q)return i;throw new Error('item not found '+q)};
function answer(right){const it=find();const opts=[...d.querySelectorAll('#xans .opt')];
 if(it.t==='mc'){const b=opts.find(o=>(o.querySelector('span').textContent===it.o[0])===right);click(b)}
 else if(it.t==='ms'){const good=it.a.map(i=>it.o[i]);opts.forEach(o=>{const t=o.querySelector('span').textContent;if(right?good.includes(t):!good.includes(t))click(o)})}
 else if(it.t==='tf'){click(`[data-tf="${(it.a?1:0)^(right?0:1)}"]`);click([...d.querySelectorAll('[data-tr]')].find(o=>o.querySelector('span').textContent===it.r[0]))}
 else if(it.t==='ord'){const seq=right?it.o:[...it.o].reverse();seq.forEach(t=>click([...d.querySelectorAll('[data-od]')].find(o=>o.querySelector('span').textContent===t)))}
 else if(it.t==='match'){d.querySelectorAll('[data-mt]').forEach((s,i)=>{s.value=right?it.m[+s.dataset.mt][1]:it.m[(+s.dataset.mt+1)%it.m.length][1];s.dispatchEvent(new w.Event('change',{bubbles:true}))})}
 else if(it.t==='ev'){click(`[data-ln="${right?it.a:(it.a+1)%12}"]`)}
 ok(!$('#xchk').disabled,'answer ready ('+it.t+' '+it.id+')');click('#xchk');return it}
click('#demo');click('#legend [data-id="read"]');click('#wheel .lw[data-start="r13"]');
ok(!$('#lesson').hidden&&$('#lxouter')&&d.querySelectorAll('#lesson .lxs').length===6,'lesson opens beside the curriculum wheel with 6 skill slices');
ok(/12 سؤالًا/.test($('#lesson').textContent)&&/15 سؤالًا/.test($('#lesson').textContent),'slices show question counts');
click('[data-lxs="analyze"]');ok(/مقفلة/.test($('#lesson').textContent),'analysis locked until reading and language are mastered');
click('#lesson .lxs[data-lxs="lang"]');ok(/فحص معرفيّ واحد/.test($('#lesson').textContent),'knowledge check required before the branch');
click('[data-kcgo]');ok(/لا أعرف/.test($('#lesson').textContent)&&!$('#xhint'),'knowledge check: "I don\'t know", no hint');
let n=0;while($('#xidk')&&n<20){const it=find();if(n<2){answer(true)}else click('#xidk');n++}
ok(ST().base.lang&&ST().base.lang.n===KC.lang.n,'baseline saved after '+ST().base.lang.n+' items, level '+ST().base.lang.lvl);
ok(!/الشرح/.test($('#lesson').textContent)||/سُجّل خطّ الأساس/.test($('#lesson').textContent),'no answers revealed in the check');
click('[data-lxs="lang"]');ok($('#lesson .pts5'),'practice shows the 5-point bar');
// scoring rules
let st=()=>ST().les.r13.lang;
answer(true);ok(st().pts===1,'independent correct = +1');click('#xchk');
answer(false);ok(st().pts===0&&st().rec===0,'wrong = -1 (min 0) and recovery starts');click('#xchk');
answer(true);ok(st().pts===0&&st().rec===1,'first correct in recovery earns nothing');click('#xchk');
answer(true);ok(st().pts===1&&st().rec===null,'second consecutive correct recovers the point');click('#xchk');
if($('#xhint')){click('#xhint');const p=st().pts;answer(true);ok(st().pts===p,'hinted answer earns no point');click('#xchk')}
let g=0;while(!st().done&&g<30){if(!$('#xchk')){click('[data-lxs="lang"]');continue}answer(true);click('#xchk');g++}
ok(st().done&&st().pts===5,'lang mastered by score (5/5 + verification) after '+st().n+' answers');
ok(st().rv&&st().rv.due>Date.now(),'spaced review scheduled');
// second skill in the same branch? reading has its own branch → its own check, run once
click('[data-lxhome]');click('#lesson .lxs[data-lxs="read"]');ok(/فحص معرفيّ واحد/.test($('#lesson').textContent),'reading & listening branch has its own check');
click('[data-kcgo]');ok($('#lesson .aud')||$('#lesson .psg'),'check shows its unseen text/audio');n=0;while($('#xidk')&&n<20){answer(n%2===0);n++}
ok(ST().base.rl,'reading baseline saved');click('[data-lxs="read"]');
g=0;while(!ST().les.r13.read.done&&g<40){if(!$('#xchk')){click('[data-lxs="read"]');continue}answer(true);click('#xchk');g++}
ok(ST().les.r13.read.done,'reading mastered');click('[data-lxhome]');
ok(!d.querySelector('#lesson .lxs[data-lxs="analyze"]').classList.contains('lock'),'analysis unlocked after reading + language');
click('#lesson .lxs[data-lxs="listen"]');ok(!/فحص معرفيّ واحد/.test($('#lesson').textContent),'listening does not repeat the branch check');
ok($('#lesson .aud')&&!$('#lesson .aud .ptxt:not([hidden])'),'listening: audio without transcript');
// review: force due, answer wrong → back to practice without changing baseline
const b0=JSON.stringify(ST().base);w.LXdebug.due('r13','lang');click('[data-lxhome]');ok(/مراجعة مستحقّة/.test($('#lesson').textContent),'review due shown on the wheel');
click('#lesson .lxs[data-lxs="lang"]');answer(false);click('#xchk');answer(true);click('#xchk');
ok(!ST().les.r13.lang.done&&JSON.stringify(ST().base)===b0,'slip in review → practice again; baseline unchanged');
// speaking
click('#lesson .lxs[data-lxs="speak"]');ok(d.querySelectorAll('.lxcard svg').length===3,'speaking: 3 picture prompts');click('[data-sp="1"]');ok(/ثانية للتفكير/.test($('#lesson').textContent)&&$('#xrec').disabled,'think time before recording');
click('#thkskip');ok(!$('#xrec').disabled,'record enabled after think time');ok(d.querySelectorAll('[data-xrub]').length===6,'6 weighted speaking criteria');
ok(/لوحة التقدّم/.test((click('[data-lxhome]'),$('#lesson').textContent))&&/خطّ الأساس/.test($('#lesson').textContent),'progress panel with baseline');
ok(/توصيات لك الآن/.test($('#lesson').textContent)&&d.querySelectorAll('.recs li').length>=1,'recommendations with reasons');
click('[data-lxback]');ok(!$('#home').hidden,'back to curriculum wheel');
console.log('errors',errs);if(errs.length)process.exit(1);
