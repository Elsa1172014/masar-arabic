const fs=require('fs'),vm=require('vm');for(const GD of fs.readdirSync(__dirname+'/../src').filter(d=>/^g\d+$/.test(d))){console.log('== '+GD);const src=['core0.js',GD+'/c1.js',GD+'/c2.js',GD+'/c3.js',GD+'/c4.js',...fs.readdirSync(__dirname+'/../src/'+GD).filter(f=>/^t.*\.js$/.test(f)).sort().map(f=>GD+'/'+f)].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n')+';this.SK=SK;this.P=P;this.AU=AU;';
const ctx={};vm.runInNewContext(src,ctx);const SK=ctx.SK;console.log('skills',SK.length);
const ids=new Set(SK.map(s=>s.id));let bad=0;
for(const s of SK){for(const p of s.pre)if(!ids.has(p)){console.log('bad pre',s.id,p);bad++}
 const ob=s.items.filter(i=>!i.k),es=s.items.filter(i=>i.k);
 if(es.length!==1)console.log('essay count',s.id,es.length);
 for(const d of[1,2,3])if(!ob.some(i=>i.d===d))console.log('missing d',d,s.id);
 for(const i of s.items){const ps=[].concat(i.p||[]);for(const p of ps){if(p.startsWith('@')){if(!ctx.AU[p.slice(1)])console.log('bad au',s.id,p)}else if(!ctx.P[p])console.log('bad p',s.id,p)}
  if(!i.k&&(i.o.length!==4||new Set(i.o).size!==4))console.log('opts',s.id,i.a)}}
const c={};SK.forEach(s=>c[s.s]=(c[s.s]||0)+1);console.log(c,SK.reduce((a,s)=>a+s.items.length,0),'items');

// quality bar: in tagged (new-standard) items the correct option must not be the single longest
{let bad=[];SK.forEach(k=>k.items.forEach(i=>{if(!i.src||i.k||i.o.length<3)return;const L=i.o.map(x=>x.length);if(L[0]===Math.max(...L)&&L.filter(x=>x===L[0]).length===1)bad.push(k.id+': '+i.a)}));if(bad.length){console.error('correct option is longest:',bad);process.exit(1)}console.log('quality: distractor-length check ok')}
}
