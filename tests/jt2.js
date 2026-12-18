const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');const errs=[];
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.Math.random=()=>0.999;w.addEventListener('error',e=>errs.push(e.message))}});
const w=dom.window,d=w.document;const click=s=>{const el=typeof s==='string'?d.querySelector(s):s;if(!el)throw new Error('missing '+s);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
click('#demo');
for(const id of ['r4','l2']){ // a reading skill with passage, a listening skill
 const b=d.querySelector(`[data-go="${id}"]`);if(!b){console.log("not ready",id);continue}w.openIntro(id);click("#startL");
 const seen=[];let s=0;while(!d.querySelector('#learn .done')&&s<20){s++;
  if(d.querySelector('#ans')){seen.push('E');const a=d.querySelector('#ans');a.value='كلمة '.repeat(20);a.dispatchEvent(new w.Event('input',{bubbles:true}));click('#sub');d.querySelectorAll('[data-rub]').forEach(x=>x.checked=true);click('#rate');if(d.querySelector('#learn .done'))break;click('#chk');continue}
  seen.push(d.querySelector('.lvl').textContent.trim().split(' ')[1]+(d.querySelector('.psg')?'+P':''));click(d.querySelectorAll('.opt')[0]);click('#chk');if(d.querySelector('#learn .done'))break;click('#chk')}
 console.log(id,seen.join(' | '),'->',d.querySelector('#learn h1')&&d.querySelector('#learn h1').textContent);click('[data-back]')}
console.log('subs',JSON.stringify((w.localStorage||{getItem:()=>'x'}).getItem('masar.ar.v2.subs')).length>10);
click('[data-role="t"]');click('[data-ttab="grade"]');console.log('essays',d.querySelectorAll('.essay').length);click('[data-grade="ok"]');
click('[data-role="s"]');console.log('fb shown',d.querySelector('#side').textContent.includes('ملاحظات معلّمك'));
console.log('errors',errs);
