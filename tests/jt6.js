// wheel hover popup, language sub-slices, ALEKS-style lesson list, source tags, sample lesson
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');const errs=[];
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.onerror=(m)=>errs.push(m);w.Element.prototype.scrollIntoView=()=>{}}});
const w=dom.window,d=w.document;w.addEventListener('error',e=>errs.push(e.message));
const click=s=>{const el=typeof s==='string'?d.querySelector(s):s;if(!el)throw new Error('missing '+s);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
const ok=(c,m)=>{if(!c)throw new Error('FAIL '+m);console.log('ok',m)};
click('#demo');
const subs=[...d.querySelectorAll('#wheel .sl[data-sub]')].map(x=>x.dataset.sub);ok(subs.length===2,'language split into sub-slices: '+subs.join(' | '));
ok([...d.querySelectorAll('#wheel .sl .slabel text')].some(x=>x.textContent==='القراءة'),'hover label with strand name inside the slice');
click('#legend [data-id="read"]');const ctr=[...d.querySelectorAll('#ctr text')].map(x=>x.textContent);ok(ctr[1]==='القراءة','center shows strand name: '+ctr.join(' '));
const lw=d.querySelectorAll('#wheel .lw');ok(lw.length>=13,'reading slice split into lesson wedges: '+lw.length);
const rows=d.querySelectorAll('#side .les');ok(rows.length===lw.length,'lessons listed in the side panel: '+rows.length);
ok(/بانَ الخَليطُ/.test(d.getElementById('side').textContent),'Jarir lesson listed');
const jw=d.querySelector('#wheel .lw[data-start="r13"]');ok(/بانَ الخَليطُ/.test(jw.querySelector('text').textContent),'lesson name written inside its wedge: '+jw.querySelector('text').textContent);
click(jw);ok(!d.getElementById('learn').hidden&&d.querySelector('#learn .opt'),'clicking a lesson wedge starts the lesson directly');click('[data-back]');click('#legend [data-id="read"]');
click('[data-go="r13"]');ok(/كتاب الطالب ص 44/.test(d.getElementById('intro').textContent)&&/ARB\.2\.2\.01\.043/.test(d.getElementById('intro').textContent),'intro shows book page + outcome');
click('#startL');ok(/نمط (الكتاب|الامتحان)/.test(d.querySelector('#learn .lhead').textContent),'question shows source tag');
ok(/المستوى الأوّل/.test(d.querySelector('#learn .lhead').textContent),'starts at level 1');
console.log('errors',errs);if(errs.length)process.exit(1);
// listening lesson renders a real audio player
click('[data-back]');click('#legend [data-id="listen"]');const lwl=d.querySelector('#wheel .lw');click(lwl);
ok(d.querySelector('#learn .aud audio.aup')&&/استمع إلى المقطع/.test(d.querySelector('#learn .aud').textContent),'listening question has an audio player');
