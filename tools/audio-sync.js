// Generates /tmp/au.sql (upsert of all listening scripts into masar_audio). Run from repo root: node tools/audio-sync.js, then execute the SQL in Supabase.
const fs=require('fs'),vm=require('vm');let out=[];
for(const g of [6,7,8,9,10,11,12]){
 const d='src/g'+g+'/';const files=['src/core0.js',...['meta','c1','c2','c3','c4'].map(x=>d+x+'.js'),...fs.readdirSync(d).filter(f=>/^t.*\.js$/.test(f)).sort().map(f=>d+f)].filter(f=>fs.existsSync(f));
 let code=files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;globalThis.__AU=AU;';
 const ctx={console,document:{getElementById:()=>null,querySelector:()=>null,addEventListener(){}},window:{},localStorage:{getItem(){},setItem(){}}};ctx.window=ctx;vm.createContext(ctx);
 try{vm.runInContext(code,ctx)}catch(e){console.error(g,e.message)}
 const AU=ctx.__AU||{};let i=0;for(const k in AU){out.push([`g${g}-${k}`,AU[k].x,(i++%2)?'ar-SA-ZariyahNeural':'ar-SA-HamedNeural'])}
}
const q=s=>"'"+s.replace(/'/g,"''")+"'";
fs.writeFileSync('/tmp/au.sql','insert into masar_audio(key,text,voice,updated_at) values\n'+out.map(r=>`(${q(r[0])},${q(r[1])},${q(r[2])},now())`).join(',\n')+'\non conflict (key) do update set text=excluded.text, path=case when masar_audio.text=excluded.text then masar_audio.path else null end, updated_at=now();');
console.log(out.map(r=>r[0]).join(' '),fs.statSync('/tmp/au.sql').size);
