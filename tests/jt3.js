const {JSDOM}=require('jsdom');const fs=require('fs');const errs=[];
const dom=new JSDOM(fs.readFileSync(__dirname+'/../index.html','utf8'),{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message))}});
const w=dom.window,d=w.document;const click=s=>{const el=typeof s==='string'?d.querySelector(s):s;if(!el)throw new Error('missing '+s);el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}))};
click('#demo');click('[data-mock="T2"]');let n=0,tf=0;while(d.querySelector('#tchk')&&n<30){if(d.querySelector('.ask').textContent.includes('صح أم خطأ'))tf++;click(d.querySelectorAll('.opt')[0]);click('#tchk');n++}
console.log('elec q',n,'tf',tf);d.querySelector('#mp0').value='الفكرة الرئيسة هي صون العرض';click('[data-wch="1"]');d.querySelector('#mpw').value='سيرتي...';click('#mdone');
console.log([...d.querySelectorAll('#test .kpi strong')].map(x=>x.textContent),d.querySelectorAll('#test .res div').length);
click('[data-back]');click('[data-role="t"]');click('[data-ttab="grade"]');console.log('essays',d.querySelectorAll('.essay').length);
click('[data-role="s"]');click('#reset');click('#place');let k=0;while(d.querySelector('#tchk')&&k<30){click(d.querySelectorAll('.opt')[0]);click('#tchk');k++}console.log('place',k);
console.log('errors',errs);
click('[data-role="t"]');click('[data-ttab="exs"]');console.log('exs cards',d.querySelectorAll('#teach .kpi').length);click('[data-exg="9"]');console.log(d.querySelector('#teach .kpi').textContent.slice(0,120));click('[data-exg="6"]');console.log('g6',d.querySelectorAll('#teach .kpi').length,errs);
