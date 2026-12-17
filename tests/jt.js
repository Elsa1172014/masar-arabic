const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');const errs=[];
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.onerror=(m)=>errs.push(m)}});
const w=dom.window,d=w.document;w.addEventListener('error',e=>errs.push(e.message));
const click=s=>{const el=typeof s==='string'?d.querySelector(s):s;if(!el)throw new Error('missing '+s);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
const vis=id=>!d.getElementById(id).hidden;
console.log('slices',d.querySelectorAll('#wheel .sl').length,'center',d.querySelector('#ctr text').textContent);
// placement
click('#place');let n=0;while(vis('test')&&d.querySelector('#tchk')){click(d.querySelectorAll('.opt')[n%3?0:1]);click('#tchk');n++;if(n>40)break}
console.log('placement q',n,d.querySelector('#test h1').textContent);
click('[data-back]');console.log('center after',d.querySelector('#ctr text').textContent,'ready',d.querySelectorAll('#side [data-go]').length);
// learn the first ready skill, answering correctly by reading the answer from state via text match
const first=d.querySelector('#side [data-go]:not([data-go="r13"])').dataset.go;click(`[data-go="${first}"]`);click('#startL');
let steps=0;while(vis('learn')&&steps<60){steps++;
 if(d.querySelector('#ans')){const a=d.querySelector('#ans');a.value='هذه إجابة تجريبية طويلة بما يكفي لاختبار التسليم في المنصة وهي تحتوي على أكثر من خمس عشرة كلمة كاملة هنا الآن';a.dispatchEvent(new w.Event('input',{bubbles:true}));click('#sub');d.querySelectorAll('[data-rub]').forEach(x=>x.checked=true);click('#rate');if(d.querySelector('#learn .done'))break;click('#chk');continue}
 if(d.querySelector('#learn .done'))break;
 // try options until one is right: pick each opt, use internal knowledge: correct option is the one marked .right after check
 click(d.querySelectorAll('.opt')[0]);click('#chk');if(d.querySelector('#learn .done'))break;click('#chk');}
console.log('learn steps',steps,'done?',!!d.querySelector('#learn .done'),d.querySelector('#learn').textContent.slice(0,80).replace(/\s+/g,' '));
click('[data-back]');
// demo data then KC
click('#reset');click('#demo');console.log('demo center',d.querySelector('#ctr text').textContent);
// force kc
click('#kc');let k=0;while(vis('test')&&d.querySelector('#tchk')){click(d.querySelectorAll('.opt')[0]);click('#tchk');k++;if(k>20)break}
console.log('kc q',k,d.querySelectorAll('.res div').length);click('[data-back]');
// language slice
click('#legend [data-id="lang"]');console.log('lang subgroups',[...d.querySelectorAll('#side .sub2')].map(x=>x.textContent));
// listening skill intro
click('#all');
// teacher
click('[data-role="t"]');console.log('teach kpis',[...d.querySelectorAll('.kpi strong')].map(x=>x.textContent),'rows',d.querySelectorAll('tr.row').length);
click('#teach .sl[data-id="read"]');console.log('teach sel bars',d.querySelectorAll('#teach .sbar').length);
click('[data-row="3"]');click('[data-sort="name"]');
click('[data-ttab="heat"]');console.log('heat cells',d.querySelectorAll('td.c').length);
click('[data-ttab="asg"]');click('[data-asg="n3"]');
click('[data-ttab="grade"]');console.log('essays',d.querySelectorAll('.essay').length);click('[data-grade="ret"]');
click('[data-role="s"]');console.log('assigned shown',d.querySelector('#side').textContent.includes('مهامّ من معلّمك'),'feedback',d.querySelector('#side').textContent.includes('ملاحظات معلّمك'));
click('[data-cur="uk"]');console.log('uk',d.querySelector('#grades .on').textContent,d.querySelector('#terms').textContent);
console.log('errors',errs);
