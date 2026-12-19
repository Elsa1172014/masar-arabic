// term knowledge check: one comprehensive check per term, baseline under the wheel, gold mark on skills gained after it
const {JSDOM}=require('jsdom');const fs=require('fs');const errs=[];
const dom=new JSDOM(fs.readFileSync(__dirname+'/../index.html','utf8'),{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message))}});
const w=dom.window,d=w.document,$=s=>d.querySelector(s);const click=s=>{const el=typeof s==='string'?$(s):s;if(!el)throw new Error('missing '+s);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
const ok=(c,m)=>{if(!c)throw new Error('FAIL '+m);console.log('ok',m)};
ok(/فحص واحد شامل/.test($('#side').textContent)&&$('#side [data-tkgo="T1"]'),'home asks for the single T1 check');
ok(/لم يُجرَ بعد/.test($('#base').textContent),'baseline box under the wheel before the check');
// opening a lesson skill before the check routes to the term check
click('#legend [data-id="read"]');click('#wheel .lw[data-start="r13"]');click('#lesson .lxs[data-lxs="lang"]');ok(/فحص معرفيّ واحد شامل/.test($('#lesson').textContent),'lesson skills wait for the term check');
click('[data-tkgo]');const K=w.TKC.T1.items;ok(K.length>=10,'T1 check has '+K.length+' questions (one per lesson)');
ok(new Set(K.map(e=>e.lid)).size===K.length,'one question per lesson, no repeats');
ok(K.every(e=>e.it.lv>=3)||K.filter(e=>e.it.lv>=3).length/K.length>.8,'questions are analytical (level ≥3)');
ok($('#xidk')&&!$('#xhint'),'no hints, «لا أعرف» available');
let n=0;while($('#xidk')&&n<80){click('#xidk');n++}
ok(n===K.length,'single stage: '+n+' questions then done');ok(/سُجّل خطّ الأساس: 0%/.test($('#lesson').textContent),'baseline recorded');
click('[data-lxback]');ok(/الأساس/.test($('#base').textContent)&&$('#base .bbar'),'baseline score shown under the wheel');
ok(!$('#side [data-tkgo="T1"]'),'T1 check not asked again');
// progress in a missed skill → gold mark
const e0=K.find(e=>e.lid==='r13')||K[0],id=e0.lid;w.LXdebug.state().les[id]={[e0.sid]:{ever:true,pts:2}};for(const b of [...d.querySelectorAll("#legend [data-id]"),...d.querySelectorAll("#legend [data-id]")].map(x=>x.dataset.id)){click('#legend [data-id="'+b+'"]');if($('#wheel .lw[data-start="'+id+'"]'))break}console.log('id',id,!!$('#wheel .lw[data-start="'+id+'"]'),($('#wheel .lw[data-start="'+id+'"]')||{}).innerHTML,'base',$('#base').textContent.slice(0,160),'| wedges',d.querySelectorAll('#wheel .lw').length);
ok(/↑/.test($('#base').textContent)&&$('#wheel .lw[data-start="'+id+'"] circle'),'gold ↑ mark on a skill gained after the check');
console.log('errors',errs);if(errs.length)process.exit(1);
