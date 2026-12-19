/* ===================== lesson skills wheel + adaptive engine (all grades) =====================
   Every book lesson opens a second, smaller wheel beside the curriculum wheel. Its slices are the lesson's skills,
   chosen by lesson type (reading, grammar, rhetoric, listening, speaking, writing).
   - Hand-built banks (window.LX[id], e.g. G10 r13) are used as they are; other lessons are built from their book items.
   - Knowledge check: once per branch per grade, adaptive (starts mid, up/down), «لا أعرف», no feedback → baseline.
   - Points: correct independent +1, wrong −1 (min 0), recovery after a miss needs 2 correct in a row without help, hint = no point.
   - 70% of a skill's points passes it and opens the next level of skills; full points + verification = mastered.
   - Wrong answer: error type, why, hint, mini-lesson + solved example (opens by itself when the same subskill is missed twice).
   - Spaced review after mastery: 1, 3, 7, 14, 30 days. Speaking and writing: performance tasks scored by the teacher.
   State lives in U.lx (saved with progress and synced to the cloud with it). */
(function(){
const LX=window.LX=window.LX||{};
const X_=()=>U.lx||(U.lx={base:{},les:{}});
const SKDEF={
 lang:['اللغة','#f2a516','المفردات · العلاقات بين المفردات · البلاغة'],read:['القراءة','#2f6fed','فهم واستنتاج متدرّج بحسب عمق المعرفة وبلوم'],listen:['الاستماع','#7b61ff','مقاطع مسموعة من النصّ'],
 analyze:['التحليل','#0f9d8a','الأساليب والبناء والصورة والأثر'],evaluate:['التقييم','#c2410c','الحكم النقديّ وتقويم الحجج'],speak:['التحدّث','#d6457a','3 مواقف مصوّرة، تختار واحدًا وتسجّل'],
 rule:['القاعدة','#f2a516','فهم القاعدة وأمثلتها'],apply:['التطبيق','#2f6fed','تطبيق القاعدة في جمل وشواهد'],parse:['الإعراب والتحليل','#0f9d8a','الإعراب وتحليل التراكيب'],
 concept:['المفهوم','#f2a516','تعرّف الفنّ البلاغيّ وأركانه'],effect:['التحليل والأثر','#0f9d8a','بيان الأثر الفنّيّ في الشواهد'],use:['التوظيف','#12a37f','كتابة بمحاولتين توظّف ما تعلّمته'],
 lcomp:['فهم المسموع','#7b61ff','الفكرة والمعلومات الصريحة'],linf:['الاستنتاج','#2f6fed','المعاني الضمنية وموقف المتحدّث'],leval:['التحليل والتقييم','#c2410c','تحليل المسموع والحكم عليه'],
 skl:['مهارات التحدّث','#2f6fed','آداب العرض والتخطيط له'],perf:['الأداء الشفهيّ','#d6457a','3 مواقف، تختار واحدًا وتسجّل'],
 feat:['خصائص النصّ','#f2a516','عناصر النوع الكتابيّ وبناؤه'],wan:['تحليل النموذج','#0f9d8a','تحليل نماذج الكتاب'],write:['الكتابة','#12a37f','محاولتان: كتابة، تحليل، إعادة كتابة']};
const nm=s=>s.n||(SKDEF[s.id]||[s.id])[0],col=s=>s.c||(SKDEF[s.id]||[0,'#888'])[1],dsc=s=>(SKDEF[s.id]||[0,0,''])[2];
const kind=s=>s.kind||(s.id==='speak'||s.id==='perf'?'speak':s.id==='write'||s.id==='use'?'write':'q');
const BRN={rl:'القراءة والاستماع',lang:'اللغة: المفردات والبلاغة',nahw:'النحو والصرف',speak:'التحدّث',write:'الكتابة'};
const LVN=['','التذكّر والتعرّف','الفهم والتطبيق المباشر','الاستنتاج والتحليل','النقد والتقييم والاستدلال','الإنتاج والتوظيف المركّب'];
const TYN={mc:'اختيار من متعدّد',ms:'اختيار متعدّد للإجابات',tf:'صواب وخطأ مع التعليل',tf2:'صواب وخطأ',ord:'ترتيب الأفكار',match:'مطابقة',ev:'تحديد الشاهد من النصّ'};
const REV=[1,3,7,14,30],DAY=864e5,PASS=.7;
const mx=s=>s.max||5,need=s=>Math.max(1,Math.round(PASS*mx(s)));

/* ---------- generic remediation library (mini-lesson + solved example per subskill) ---------- */
const REM={
 'المفردات في السياق':{r:'معنى الكلمة يُحدَّد من سياقها: اقرأ الجملة كاملة، وابحث عن كلمة قريبة تفسّرها، ثمّ ضع المعنى المقترح مكانها وتأكّد أنّ الجملة تستقيم.',ex:['«ارتحل القوم مع الفجر»: ما معنى «ارتحل»؟','غادر وسافر؛ لأنّ «مع الفجر» تدلّ على وقت الخروج.']},
 'البلاغة':{r:'حدّد الطرفين: إن ذُكر المشبّه والمشبّه به فهو تشبيه، وإن حُذف أحدهما فهو استعارة، وإن أُريد لازم المعنى فهو كناية. ثمّ اسأل عن الأثر: توضيح، أو تجسيم، أو مبالغة.',ex:['«ابتسم الصباح»: ما الصورة؟','استعارة مكنية: شبّه الصباح بإنسان يبتسم، وحذف الإنسان وأبقى الابتسام، وأثرها بثّ الحياة في المشهد.']},
 'النحو والصرف':{r:'ابدأ بنوع الكلمة (اسم، فعل، حرف)، ثمّ موقعها في الجملة، ثمّ علامتها. لا تحكم بالحركة الظاهرة وحدها؛ اسأل عن العامل.',ex:['«كان الجوُّ صافيًا»: ما إعراب «صافيًا»؟','خبر كان منصوب وعلامة نصبه الفتحة؛ لأنّ «كان» ترفع الاسم وتنصب الخبر.']},
 'الفكرة الرئيسة':{r:'الفكرة الرئيسة هي المعنى الذي تخدمه الفقرات كلّها. اختبرها: هل تصلح عنوانًا للنصّ كلّه لا لجزء منه؟',ex:['نصّ يصف فوائد القراءة ثمّ طرق تنميتها: ما فكرته الرئيسة؟','أهمّية القراءة وسبل تنميتها؛ لأنّها تجمع الفقرتين معًا.']},
 'المعلومات الصريحة':{r:'المعلومة الصريحة مكتوبة في النصّ بلفظها أو بما يقاربه. ارجع إلى الجملة نفسها، ولا تعتمد على ذاكرتك أو رأيك.',ex:['«غرس الجدّ النخلة قبل أربعين عامًا»: متى غُرست النخلة؟','قبل أربعين عامًا، كما في الجملة نفسها.']},
 'الاستنتاج':{r:'الاستنتاج معنى غير مكتوب تدلّ عليه قرينة. حدّد القرينة أوّلًا، ثمّ اسأل: ماذا تعني؟ ثمّ استبعد الخيار الذي لا قرينة عليه.',ex:['«أغلق الكتاب وتنهّد طويلًا»: ماذا نستنتج؟','أنّه متعب أو حزين؛ القرينة التنهّد الطويل.']},
 'العاطفة':{r:'العاطفة تُعرف من الألفاظ الموحية (حزن، شوق، فرح) ومن الصور والأساليب. اجمع ثلاثة ألفاظ تدلّ عليها قبل أن تحكم.',ex:['«يا ليت أيّام الصبا رواجع»: ما العاطفة؟','الحنين إلى الماضي؛ يدلّ عليه التمنّي بـ«ليت».']},
 'الشخصيات والأحداث':{r:'لتحليل الشخصية: ما الذي تفعله؟ ماذا تقول؟ كيف يراها الآخرون؟ ولترتيب الأحداث: ابحث عن ألفاظ الزمن (ثمّ، بعد، حين).',ex:['«أعاد سالم المحفظة إلى صاحبها»: ما سمة سالم؟','الأمانة؛ يدلّ عليها فعله.']},
 'الأساليب':{r:'الأسلوب الخبريّ يحتمل الصدق والكذب، والإنشائيّ لا يحتملهما (أمر، نهي، استفهام، نداء، تمنٍّ). المهمّ هو الغرض البلاغيّ: تعجّب، حنين، نصح، تحسّر…',ex:['«أيّ قلب لا يحنّ إلى وطنه؟»: ما غرض الاستفهام؟','النفي والتقرير: كلّ قلب يحنّ إلى وطنه.']},
 'بناء النصّ':{r:'قسّم النصّ إلى مقاطع بحسب الفكرة، ثمّ اسأل: لماذا جاء هذا المقطع بعد ذاك؟ (سبب ونتيجة، إجمال وتفصيل، مشكلة وحلّ).',ex:['مقدّمة تعرض مشكلة ثمّ فقرات تقترح حلولًا: ما البناء؟','بناء المشكلة والحلّ.']},
 'الأثر والوظيفة':{r:'السؤال عن الأثر يعني: ماذا أضافت الأداة للمعنى أو للقارئ؟ أجب بفعل: توضّح، تؤكّد، تجسّم، تشوّق.',ex:['ما أثر التكرار في «بلادي بلادي»؟','يؤكّد التعلّق بالوطن ويقوّي الإيقاع.']},
 'الحكم النقديّ':{r:'الحكم النقديّ رأي مدعوم: ضع حكمك، ثمّ شاهدًا من النصّ، ثمّ تفسيرًا يربط الشاهد بالحكم. استبعد الأحكام العامّة التي تصدق على أيّ نصّ.',ex:['هل نجح الكاتب في الإقناع؟','نعم؛ لأنّه دعم رأيه بإحصاءات (شاهد) تجعل القارئ يثق بكلامه (تفسير).']},
 'القاعدة':{r:'اقرأ القاعدة ثمّ أمثلتها، واستخرج الشرط الذي يميّزها. أغلب الأخطاء تأتي من تجاهل شرط واحد.',ex:['متى يُجرّ الاسم بالإضافة؟','إذا سبقه اسم أُضيف إليه: «كتابُ الطالبِ»، فـ«الطالب» مضاف إليه مجرور.']},
 'التطبيق':{r:'طبّق القاعدة خطوة خطوة: حدّد الكلمة، ثمّ موقعها، ثمّ الحكم. لا تكتفِ بالسمع.',ex:['زِن «استخرج».','استفعل: الجذر خ ر ج، والزوائد ا س ت.']},
 'فهم المسموع':{r:'استمع مرّة للفكرة العامّة، ومرّة ثانية للتفاصيل. دوّن في ذهنك: من؟ ماذا؟ متى؟ لماذا؟',ex:['ما موضوع المقطع؟','الفكرة التي تتكرّر في أوّله وآخره.']},
 'خصائص النصّ':{r:'لكلّ نوع كتابيّ عناصر: السرد (شخصيات، أحداث، زمان، مكان، عقدة)، والإقناع (رأي، حجج، أدلّة، خاتمة)، والوصف (حواسّ، صور). حدّد النوع ثمّ ابحث عن عناصره.',ex:['ما الذي يميّز المقال الإقناعيّ؟','رأي واضح تدعمه حجج وأدلّة.']},
 'مهارات التحدّث':{r:'العرض الناجح: مقدّمة جاذبة، وأفكار مرتّبة، وأدلّة، وخاتمة، مع صوت واضح وتواصل بصريّ واحترام الوقت.',ex:['ما أفضل افتتاح لمداخلة في ندوة؟','سؤال أو معلومة لافتة ترتبط بالموضوع مباشرة.']}};

/* ---------- adapter: build a skills wheel for every book lesson from its items ---------- */
const RX={
 vocab:/معنى|مرادف|ضدّ|ضد |مضادّ|المقصود بكلمة|المقصود بـ|مفرد|جمع كلمة|جذر|دلالة (كلمة|لفظ)|الكلمة التي|معجم/,
 rhet:/صورة|تشبيه|استعار|كناية|محسّن|طباق|جناس|مقابلة|سجع|بلاغ|مجاز|تشخيص/,
 gram:/إعراب|يُعرب|محلّ|نوع الكلمة|الفاعل|المفعول|المبتدأ|الخبر|الحال|التمييز|مشتقّ|اسم فاعل|اسم مفعول|صيغة|وزن|المصدر|النعت|البدل|العطف|ضبط|همزة|الإملاء/,
 style:/أسلوب|غرض|نداء|استفهام|تعجّب|الأمر في|النهي/,
 build:/علاقة|بناء|بنية|ترتيب|تسلسل|مقدّمة|خاتمة|ينتقل|الانتقال/,
 effect:/أثر|وظيفة|دور |لماذا (اختار|استخدم|بدأ|كرّر|ختم)|إيقاع|رويّ|تكرار/,
 eval:/رأي|حكم|تقييم|أقوى|أدقّ|أنسب|توافق|نقد|أفضل|الأجدر|أكثر إقناع|تقوّم|يُضعف|يدعم/,
 main:/الفكرة|عنوان|موضوع|الرسالة/,emo:/عاطفة|شعور|إحساس|نبرة/,char:/شخصي|سمة|الحدث|أحداث|العقدة|البطل|الراوي/,infer:/نستنتج|يدلّ|توحي|يُفهم|نفهم|لماذا|سبب|علّل/};
const tagOf=(it,base)=>{const a=(it.a||'')+' '+(it.i||'');
 if(base==='lang')return RX.rhet.test(a)?'البلاغة':RX.gram.test(a)?'النحو والصرف':'المفردات في السياق';
 if(base==='analyze')return RX.style.test(a)?'الأساليب':RX.build.test(a)?'بناء النصّ':RX.rhet.test(a)?'البلاغة':'الأثر والوظيفة';
 if(base==='evaluate'||base==='leval')return'الحكم النقديّ';
 if(base==='read'||base==='listen'||base==='lcomp'||base==='linf')return RX.main.test(a)?'الفكرة الرئيسة':RX.emo.test(a)?'العاطفة':RX.char.test(a)?'الشخصيات والأحداث':RX.infer.test(a)?'الاستنتاج':it.d===1?'المعلومات الصريحة':'الاستنتاج';
 if(base==='skl')return'مهارات التحدّث';if(base==='feat'||base==='wan')return'خصائص النصّ';
 return it.i&&it.i.length<24?it.i:base==='rule'?'القاعدة':base==='apply'?'التطبيق':base==='concept'?'البلاغة':nm({id:base})};
const isTF2=it=>it.o&&it.o.length===2&&/^(صح|خطأ)$/.test(it.o[0]);
const EK_={lang:'لغويّ',rule:'معرفيّ',concept:'معرفيّ',apply:'لغويّ',parse:'لغويّ',read:'فهم',listen:'فهم',lcomp:'فهم',linf:'استدلال',feat:'معرفيّ',skl:'معرفيّ'};
const BL=(id,lv)=>lv===1?'تذكّر':lv===2?'فهم':lv===3?(/lang|apply|rule|concept|parse/.test(id)?'تطبيق':'تحليل'):lv===4?(/evaluate|leval/.test(id)?'تقويم':'تحليل'):'تقويم';
const DOK={1:1,2:2,3:2,4:3,5:3};
/* depth of learning: Bloom ladder + Webb عمق المعرفة shown on every question and summarised per lesson */
const BLS=['تذكّر','فهم','تطبيق','تحليل','تقويم','إبداع'],BLC=['#9aa5b1','#4f8fd9','#2bb3a3','#f2a516','#e5673a','#9b59b6'];
const BLW={'تذكّر':'يسترجع معلومة صريحة من النصّ أو القاعدة','فهم':'يشرح المعنى بلغته ويتعرّف الفكرة','تطبيق':'يوظّف القاعدة أو المفهوم في موقف جديد','تحليل':'يفكّك النصّ ويربط الأجزاء ويستنتج غير المصرّح به','تقويم':'يحكم ويعلّل بالدليل ويوازن بين بدائل','إبداع':'ينتج نصًّا أو أداءً جديدًا'};
const DOKN=['','استرجاع','مهارة ومفهوم','تفكير استراتيجيّ','تفكير ممتدّ'];
const depthHTML=it=>{const b=Math.max(0,BLS.indexOf(it.bl)),d=it.dok||1;return`<div class="depth" aria-label="عمق السؤال"><div class="dl"><small>سلّم بلوم</small>${BLS.map((x,i)=>`<span class="${i===b?'on':i<b?'pa':''}" style="${i===b?'background:'+BLC[i]+';border-color:'+BLC[i]:''}">${x}</span>`).join('')}</div><div class="dl"><small>عمق المعرفة</small>${[1,2,3,4].map(i=>`<span class="${i===d?'on':i<d?'pa':''}" style="${i===d?'background:#24324a;border-color:#24324a':''}">${i} ${DOKN[i]}</span>`).join('')}</div><p>يقيس هذا السؤال: <b>${esc(BLW[BLS[b]])}</b></p></div>`};
function depthTable(id){const L=LX[id],qs=L.sk.filter(s=>s.items&&s.items.length);if(!qs.length)return'';
 const all=qs.flatMap(s=>s.items),cnt=k=>all.filter(i=>i.bl===k).length,dk=k=>all.filter(i=>(i.dok||1)===k).length,n=all.length;
 const bar=`<div class="dbar">${BLS.map((k,i)=>{const c=cnt(k);return c?`<i style="flex:${c};background:${BLC[i]}" title="${k}: ${c}">${k} ${Math.round(100*c/n)}%</i>`:''}).join('')}</div>`;
 return`${bar}<table class="lxtbl dtbl"><tr><th>المهارة</th>${BLS.slice(0,5).map((k,i)=>`<th style="color:${BLC[i]}">${k}</th>`).join('')}<th>عمق المعرفة 1/2/3</th><th>عمقك الحاليّ</th></tr>${qs.map(s=>{const st=sk(id,s.id),hi=st.hi||0;return`<tr><td>${esc(nm(s))}</td>${BLS.slice(0,5).map(k=>{const c=s.items.filter(i=>i.bl===k).length;return`<td>${c||'·'}</td>`}).join('')}<td>${[1,2,3].map(k=>s.items.filter(i=>(i.dok||1)===k).length).join(' / ')}</td><td>${hi?esc(LVN[hi]):'لم يبدأ'}</td></tr>`}).join('')}</table><p style="font-size:12.5px;color:var(--mute);margin:4px 0 0">${n} سؤالًا تتدرّج من التذكّر إلى التقويم (${dk(3)} سؤالًا في عمق المعرفة 3)، ومهامّ التحدّث والكتابة تقيس الإبداع (عمق المعرفة 4). لا يتكرّر عليك أيّ سؤال أجبت عنه.</p>`}
function conv(t,it,k,sid,n){const ev=/evaluate|leval/.test(sid);let lv=it.d===1?(n%3===2?2:1):it.d===2?(n%2?3:2):(ev||n%2?4:3);if(ev&&it.d===3&&n%3===0)lv=5;
 return{id:t.id+'-'+k,t:isTF2(it)?'tf2':'mc',g:tagOf(it,sid),lv,dok:DOK[lv],bl:BL(sid,lv),s:it.s,q:isTF2(it)?'هل العبارة صحيحة؟':it.a,o:it.o,e:it.e,h:it.i&&it.i.length>14?it.i:'',k:EK_[sid]||'استدلال',p:it.p,src:it.src}}
const SVGI={read:'<path d="M70 50h70v80H70z M150 50h70v80h-70z" fill="#fff" opacity=".9"/><path d="M80 65h50M80 80h50M80 95h40M160 65h50M160 80h50M160 95h40" stroke="CLR" stroke-width="4"/>',
 mic:'<rect x="128" y="35" width="44" height="70" rx="22" fill="#fff"/><path d="M110 85a40 40 0 0 0 80 0M150 125v18M125 145h50" stroke="#fff" stroke-width="6" fill="none"/>',
 idea:'<circle cx="150" cy="75" r="34" fill="#fff"/><rect x="136" y="110" width="28" height="18" rx="4" fill="#fff"/><path d="M150 25v-12M195 75h12M93 75h12M182 43l9-9M118 43l-9-9" stroke="#fff" stroke-width="5"/>'};
const card=(c,ic,lbl)=>`<svg viewBox="0 0 300 170" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="170" fill="${c}"/><circle cx="260" cy="30" r="60" fill="#fff" opacity=".12"/><circle cx="30" cy="160" r="70" fill="#fff" opacity=".1"/>${SVGI[ic].replace(/CLR/g,c)}<text x="150" y="160" text-anchor="middle" font-size="15" fill="#fff" font-weight="700">${esc(lbl)}</text></svg>`;
function speakPrompts(t,ess){const ttl=short(t),c=t.s.c,out=ess.slice(0,3).map((e,i)=>({t:['الموقف الأوّل','الموقف الثاني','الموقف الثالث'][i],q:e.s,plan:['افتتح بجملة تعرض رأيك أو موضوعك بوضوح.','قدّم فكرتين مرتّبتين مع شاهد من نصّ الدرس.','استعمل أدوات الربط: أوّلًا، ثمّ، لذلك، في المقابل.','اختم بخلاصة أو توصية.'],img:card(c,['mic','idea','read'][i],ttl)}));
 const gen=[['لخّص الدرس','لخّص «'+ttl+'» شفهيًّا في دقيقة ونصف، مبرزًا فكرته الرئيسة وفكرتين فرعيّتين.','read'],['رأيك بدليلين','ما رأيك في الفكرة المحورية في «'+ttl+'»؟ دافع عن رأيك بدليلين من النصّ.','idea'],['اربطه بحياتك','اربط ما تعلّمته في «'+ttl+'» بموقف من حياتك أو مجتمعك الإماراتيّ.','mic']];
 for(const[a,q,ic] of gen){if(out.length>=3)break;out.push({t:a,q,plan:['ابدأ بجملة افتتاحية واضحة.','قدّم فكرتين مع مثال أو شاهد.','حافظ على الفصحى وأدوات الربط.','اختم بخلاصة.'],img:card(c,ic,ttl)})}return out}
function writeTask(t,ess){const e=ess[0]||{s:'اكتب فقرة (120–150 كلمة) توظّف فيها ما تعلّمته في درس «'+short(t)+'»، مع ثلاثة أمثلة من إنشائك.',r:RW,m:''};return{q:e.s,r:e.r&&e.r.length?e.r:RW,m:e.m||''}}
function auto(t){const obj=t.items.filter(i=>!i.k),ess=t.items.filter(i=>i.k),typ=t.s.id==='lang'?(/بلاغ|rhetoric/.test(t.sub||'')?'rhet':'gram'):t.s.id;
 const B={},put=(k,it)=>(B[k]=B[k]||[]).push(it),mv=(from,to)=>{B[to]=(B[to]||[]).concat(B[from]||[]);delete B[from]};let sk=[],pre={},w={};
 if(typ==='read'){obj.forEach(it=>{const a=it.a||'';put(RX.eval.test(a)&&it.d>=2?'evaluate':(RX.vocab.test(a)||RX.rhet.test(a)||RX.gram.test(a))&&!isTF2(it)?'lang':(RX.style.test(a)||RX.build.test(a)||RX.effect.test(a))&&it.d>=2?'analyze':'read',it)});
  if((B.evaluate||[]).length<3)mv('evaluate','analyze');if((B.analyze||[]).length<3)mv('analyze','read');if((B.lang||[]).length<3)mv('lang','read');
  const pk=[].concat(t.intro.p||[]).find(k=>P[k]);
  if(pk&&(B.read||[]).length>=7){const cand=B.read.filter(i=>i.d<=2&&i.p===pk&&!isTF2(i)).slice(0,3);if(cand.length>=3){B.listen=cand.map(i=>({...i,_au:'px_'+pk}));B.read=B.read.filter(i=>!cand.includes(i));AU['px_'+pk]={t:'استمع إلى النصّ: '+P[pk].t,x:P[pk].x.replace(/ \.\.\. /g,'، ')}}}
  ['lang','read','listen','analyze','evaluate'].forEach(k=>B[k]&&sk.push({id:k,br:k==='lang'?'lang':'rl'}));sk.push({id:'speak',br:'speak'});
  pre={listen:['read'],analyze:['read','lang'],evaluate:[B.analyze?'analyze':'read'],speak:['read']};w={lang:20,read:25,listen:10,analyze:20,evaluate:15,speak:10}}
 else if(typ==='gram'||typ==='rhet'){const a=typ==='gram'?['rule','apply','parse']:['concept','apply','effect'];obj.forEach(it=>put(it.d===1?a[0]:it.d===2?a[1]:a[2],it));
  if((B[a[2]]||[]).length<3)mv(a[2],a[1]);if((B[a[1]]||[]).length<3)mv(a[1],a[0]);
  a.forEach(k=>B[k]&&sk.push({id:k,br:typ==='gram'?'nahw':'lang'}));sk.push({id:'use',br:'write'})}
 else if(typ==='listen'){obj.forEach(it=>put(it.d===1?'lcomp':it.d===2?'linf':'leval',it));if((B.leval||[]).length<3)mv('leval','linf');if((B.linf||[]).length<3)mv('linf','lcomp');
  ['lcomp','linf','leval'].forEach(k=>B[k]&&sk.push({id:k,br:'rl'}));sk.push({id:'speak',br:'speak'})}
 else if(typ==='speak'){B.skl=obj;if(obj.length)sk.push({id:'skl',br:null});sk.push({id:'perf',br:'speak'})}
 else{obj.forEach(it=>put(it.d<=2?'feat':'wan',it));if((B.wan||[]).length<3)mv('wan','feat');['feat','wan'].forEach(k=>B[k]&&sk.push({id:k,br:null}));sk.push({id:'write',br:'write'})}
 if(typ!=='read'){const ks=sk.map(s=>s.id);ks.forEach((k,i)=>{if(i)pre[k]=[ks[i-1]]});if(typ==='listen')pre.speak=['lcomp']}
 sk.forEach(s=>{if(B[s.id]){s.items=B[s.id].map((it,n)=>{const c=conv(t,it,s.id+n,s.id,n);if(it._au){c.au=it._au;c.p=null}return c});s.max=s.items.length>=8?5:Math.max(2,Math.min(5,s.items.length-2));s.tgt=Math.min(3,Math.max(...s.items.map(i=>i.lv)))}
  if(kind(s)==='speak'){s.think=60;s.dur='1–2 دقيقة';s.rub=[['المحتوى وتطوير الأفكار',25],['الطلاقة',20],['السلامة اللغوية',20],['تنظيم الأفكار والترابط',15],['توظيف المفردات',10],['الاستدلال وتحقيق الغرض',10]];s.prompts=speakPrompts(t,ess.filter(e=>typ==='speak'||typ==='listen'||/تحدّث|سجّل|ألقِ|اعرض|حوار|ناقش|مداخلة|شفه|قدّم/.test(e.s)))}
  if(kind(s)==='write')s.task=writeTask(t,ess.filter(e=>!/سجّل|مداخلت|شفه/.test(e.s)))});
 return{p:[].concat(t.intro.p||[]).find(k=>P[k])||null,auto:true,sk,pre,w}}
T.forEach(t=>{if(!LX[t.id])LX[t.id]=auto(t)});
/* hand-written enrichment (window.LXA[lessonId][skillId] = [items in native format]) merged into auto lessons */
const ORD=['lang','read','listen','analyze','evaluate','rule','concept','apply','parse','effect','use','lcomp','linf','leval','speak','skl','perf','feat','wan','write'];
Object.entries(window.LXA||{}).forEach(([id,ex])=>{const L=LX[id];if(!L||!L.auto)return;
 Object.entries(ex).forEach(([k,arr])=>{let s=L.sk.find(x=>x.id===k);if(!s){s={id:k,br:k==='lang'?'lang':/rule|apply|parse/.test(k)&&L.sk.some(x=>x.br==='nahw')?'nahw':/concept|effect/.test(k)?'lang':'rl'};L.sk.push(s)}
  s.items=(s.items||[]).concat(arr.map((it,n)=>({p:L.p,k:EK_[k]||'استدلال',dok:DOK[it.lv],bl:BL(k,it.lv),h:'',...it,id:id+'-x'+k+n})));
  s.max=s.items.length>=8?5:Math.max(2,Math.min(5,s.items.length-2));s.tgt=Math.min(s.items.length>=8?4:3,Math.max(...s.items.map(i=>i.lv)))});
 L.sk.sort((a,b)=>ORD.indexOf(a.id)-ORD.indexOf(b.id));
 if(L.sk.some(x=>x.id==='read')){L.pre=L.pre||{};L.pre.evaluate=[L.sk.some(x=>x.id==='analyze')?'analyze':'read'];L.pre.analyze=['read'].concat(L.sk.some(x=>x.id==='lang')?['lang']:[])}});

/* ---------- listening: every question gets its own very short clip (1–3 sentences of the script tied to that question) ---------- */
const AN=x=>String(x||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const ASTOP=new Set('في من على الى عن ما ماذا لماذا كيف هل التي الذي الذين هذا هذه ذلك تلك كان كانت ان او ثم قد لا لم لن مع بين كل بعد قبل عند حتي اذا هو هي هم انه يقول قال النص المتحدث المقطع السوال الاجابه'.split(' '));
const atok=x=>AN(x).replace(/\[\[|\]\]|[«»"'()،,.؛:؟?!\-–—…]/g,' ').split(/\s+/).map(w=>w.replace(/^(وال|بال|فال|كال|لل|ال|و|ف|ب)(?=..)/,'')).filter(w=>w.length>2&&!ASTOP.has(w));
const asent=x=>String(x).replace(/\s*\.\.\.\s*/g,'، ').split(/(?<=[.؟!]|﴿[0-9٠-٩]+﴾)\s+|\n+/).map(z=>z.trim()).filter(z=>z.length>3);
function clipFor(full,it){if(it.c)return it.c;const S=asent(full);if(S.length<=2)return S.join(' ');const T=S.map(z=>new Set(atok(z)));
 const sc=parts=>{const q=new Set(parts.flatMap(atok));return T.map(t=>[...t].filter(w=>q.has(w)).length)};
 const best=v=>v.indexOf(Math.max(...v));const pick=new Set();
 const fields=[it.s,it.q,(it.o||[])[0],it.e,it.r&&it.r[0]];
 if(it.t==='ord'||it.t==='ms'){const os=it.t==='ord'?it.o:(it.a||[]).map(k=>it.o[k]);os.forEach(o=>{const v=sc([o]);if(Math.max(...v)>0)pick.add(best(v))})}
 if(it.t==='mc'&&/لم ي|ليس |ليست |عدا|إلّا|لا يُعدّ|لا ينتمي/.test(it.q||''))(it.o||[]).slice(1).forEach(o=>{const v=sc([o]);if(Math.max(...v)>=1)pick.add(best(v))});
 if(it.t==='match')(it.m||[]).forEach(m=>{const v=sc([m[0]]);if(Math.max(...v)>0)pick.add(best(v))});
 const v=sc(fields.filter(Boolean)),hl=(String(it.s||'').match(/\[\[(.+?)\]\]/)||[])[1];if(hl){const h=sc([hl]);if(Math.max(...h)>0)pick.add(best(h))}
 if(!pick.size||Math.max(...v)>=2)pick.add(best(v));
 let ix=[...pick].sort((a,b)=>a-b).slice(0,4);const wc=()=>ix.reduce((n,i)=>n+S[i].split(/\s+/).length,0);
 if(ix.length===1&&wc()<14){const i=ix[0],n=i+1<S.length?i+1:i-1;if(n>=0)ix=[Math.min(i,n),Math.max(i,n)]}
 let out=ix.map(i=>S[i]).join(' ');if(out.split(/\s+/).length<=40)return out;
 const C=out.split(/(?<=[،؛:ۚۖ])\s+/),cw=C.map(z=>z.split(/\s+/).length),cs=(()=>{const q=new Set(fields.filter(Boolean).flatMap(atok));return C.map(z=>atok(z).filter(w=>q.has(w)).length)})();
 let bi=0,bj=0,bv=-1;for(let i=0;i<C.length;i++){let w=0,v=0;for(let j=i;j<C.length;j++){w+=cw[j];v+=cs[j];if(w>35&&j>i)break;if(v>bv||(v===bv&&w<35&&j-i>bj-bi)){bv=v;bi=i;bj=j}}}
 return C.slice(bi,bj+1).join(' ').replace(/[،؛:]$/,'.')}
const aclean=x=>String(x).replace(/﴿[0-9٠-٩]+﴾/g,'').replace(/\[\[|\]\]/g,'').replace(/[«»"]/g,'').replace(/\((?:[^()]*?\d[^()]*?)\)/g,'').replace(/\s*\.\.\.\s*/g,'، ').replace(/\s{2,}/g,' ').trim();
Object.keys(LX).forEach(id=>{const L=LX[id];if(!L||!L.sk)return;L.sk.forEach(s=>(s.items||[]).forEach(it=>{
 let k=it.au||(it.p&&String(it.p)[0]==='@'?String(it.p).slice(1):null);if(!k)return;
 if(!AU[k]&&/^px_/.test(k)&&P[k.slice(3)])AU[k]={t:'استمع إلى النصّ: '+P[k.slice(3)].t,x:P[k.slice(3)].x};if(!AU[k])return;
 const nk=k+'~'+it.id;AU[nk]={t:AU[k].t.replace(/^استمع إلى النصّ: /,'')+' · مقطع السؤال',x:aclean(clipFor(AU[k].x,it)),full:k};it.au=nk;it.p=null}))});
/* ---------- term knowledge check: ONE comprehensive check per term (one analytical question per lesson of the term) ---------- */
const KC={};const TKC={};
(function buildTKC(){const OKT=/^(mc|ms|tf|tf2|ord|match)$/,DEEP=/^(analyze|evaluate|apply|effect|parse|linf|leval|wan|feat|use)$/;
 ['T1','T2','T3'].forEach(k=>{const items=[];
  T.filter(t=>t.t===k&&LX[t.id]&&LX[t.id].sk).forEach(t=>{let best=null,bs=-1;
   LX[t.id].sk.forEach(s=>{if(!s.items||s.items.length<5)return;s.items.forEach(it=>{if(it.au||!OKT.test(it.t))return;
    const sc=(it.lv===3||it.lv===4?10:it.lv>=5?7:it.lv*2)+(DEEP.test(s.id)?4:0)+(it.src==='h'?2:0)+(String(it.id).length%5)/10;if(sc>bs){bs=sc;best={it,s}}})});
   if(best){items.push({it:best.it,sid:best.s.id,lid:t.id})}});
  if(items.length>=4)TKC[k]={items}})})();
window.TKC=TKC;const tkDone=k=>!!(U.tkc&&U.tkc[k]);
function tkIntro(k){const K=TKC[k];show('lesson');Q=null;
 $('lesson').innerHTML=`<div class="done"><span class="chip" style="background:var(--ink)">الفحص المعرفيّ · ${TN(k)}</span><h1 style="margin-top:14px">فحص معرفيّ واحد شامل ${TN(k).replace(/^ال/,"لل")}</h1>
 <p class="sub">مرحلة واحدة تغطّي جميع مهارات ${TN(k)} في المنهج: ${K.items.length} سؤالًا تحليليًّا، سؤال لكلّ مهارة، تقيس ما بنيته في دراستك السابقة. لا تصحيح ولا تلميحات أثناءه، وإن لم تعرف فاختر «لا أعرف». يُجرى مرّة واحدة في الفصل، ونتيجته خطّ الأساس الذي يظهر أسفل عجلتك.</p>
 <button class="go" data-tkgo="${k}">ابدأ الفحص</button> <button class="ghost" data-lxback="1">العودة إلى عجلتي</button></div>`}
function startTK(k){const K=TKC[k];if(!K)return;show('lesson');Q={mode:'kc',tk:k,br:'tk',K:{name:TN(k),n:K.items.length,items:K.items},n:0,ok:0,res:{},tags:{},plays:{},used:[],hist:[],lvl:3};askQ()}
function tkFinish(){const k=Q.tk,K=Q.K,res=Q.res,ok=K.items.filter(e=>res[e.lid]).map(e=>e.lid),miss=K.items.filter(e=>!res[e.lid]).map(e=>e.lid),pct=Math.round(100*ok.length/Math.max(1,K.items.length));
 ok.forEach(id=>{const t=byId[id];if(t&&t.st==='r'){t.st='l';t.pts=0}});
 (U.tkc||(U.tkc={}))[k]={ok,miss,pct,t:Date.now()};U.placed=true;
 const br={};K.items.forEach(e=>{const s=skObj(e.lid,e.sid),b=s&&s.br;if(!b)return;const r=br[b]||(br[b]={n:0,ok:0});r.n++;if(res[e.lid])r.ok++});
 const X=X_();X.baseT=X.baseT||{};X.baseT[k]={};Object.entries(br).forEach(([b,r])=>{const v={pct:Math.round(100*r.ok/r.n),lvl:Math.max(1,Math.min(5,1+Math.round(4*r.ok/r.n))),n:r.n,ok:r.ok,t:Date.now()};X.baseT[k][b]=v;if(!X.base[b])X.base[b]=v});
 xsave();logEv('tkc:'+k,'',pct>=50);Q=null;
 const rows=S.map(sv=>{const es=K.items.filter(e=>byId[e.lid].s===sv);return es.length?`<tr><td><span class="dot" style="background:${sv.c}"></span> ${esc(sv.name)}</td><td>${es.filter(e=>res[e.lid]).length}/${es.length}</td><td style="text-align:start">${es.filter(e=>!res[e.lid]).map(e=>esc(short(byId[e.lid]))).join('، ')||'—'}</td></tr>`:''}).join('');
 $('lesson').innerHTML=`<div class="done"><span class="chip" style="background:var(--ink)">${TN(k)}</span><h1 style="margin-top:14px">سُجّل خطّ الأساس: ${pct}%</h1>
 <p class="sub">أجبت عن ${ok.length} من ${K.items.length} مهارة. المهارات التي فاتتك ستظهر في عجلتك بعلامة ذهبية ↑ كلّما تقدّمت فيها، لترى نموّك عن خطّ الأساس.</p>
 <table class="lxtbl" style="max-width:620px;margin:8px auto"><tr><th>الفرع</th><th>الصحيح</th><th>مهارات تحتاج إلى تطوير</th></tr>${rows}</table>
 <button class="go" data-lxback="1">إلى عجلتي</button></div>`}

const xsave=()=>{try{save()}catch(e){}};
const les=id=>X_().les[id]||(X_().les[id]={});
const sk=(id,k)=>{const L=les(id);return L[k]||(L[k]={pts:0,rec:null,streak:0,n:0,ok:0,lvl:0,done:false,ever:false,seen:[],tags:{},miss:{},hi:0,types:[],rv:null})};
const preOf=(id,k)=>((LX[id].pre||{})[k]||[]).filter(p=>LX[id].sk.some(s=>s.id===p));
const unlocked=(id,k)=>preOf(id,k).every(p=>sk(id,p).ever);
const acc=s=>s.n?Math.round(100*s.ok/s.n):0;
const skObj=(id,k)=>LX[id].sk.find(s=>s.id===k);
const tagsOf=s=>[...new Set((s.items||[]).map(i=>i.g))];
const reviewDue=st=>st.done&&st.rv&&st.rv.due<=Date.now();
const lvCls=l=>l>=5?'متقنة':l>=4?'متقنة جزئيًّا':l>=3?'تحتاج إلى تطوير':'تحتاج إلى تأسيس';
const perfSub=st=>st.sub?subs().find(x=>x.id===st.sub):null;
function mastery(id,k){const s=skObj(id,k),st=sk(id,k);if(kind(s)!=='q'){const b=perfSub(st);if(!b)return null;return b.status==='ok'?100:b.status==='ret'?40:null}
 if(st.done)return 100;if(!st.n)return null;return Math.min(90,Math.round(st.pts/mx(s)*100))}
function cls(id,k){const s=skObj(id,k),st=sk(id,k),m=mastery(id,k);if(kind(s)!=='q'){const b=perfSub(st);return !b?'لم تُقَس بعد':b.status==='pending'?'بانتظار تقييم المعلّم':b.status==='ok'?'متقنة':'تحتاج إلى تطوير'}
 if(m===null)return'لم تُقَس بعد';if(st.done)return'متقنة';if(st.ever)return'مجتازة (70%)';if(st.pts/mx(s)>=.4)return'متقنة جزئيًّا';if(st.n>=3&&st.pts===0)return'تحتاج إلى تأسيس';return'تحتاج إلى تطوير'}
function lesMastery(id){const L=LX[id],w=L.w||{};let sw=0,sm=0;L.sk.forEach(s=>{const wt=w[s.id]||1,m=mastery(id,s.id);sw+=wt;sm+=wt*(m||0)});return Math.round(sm/sw)}
const coverage=(id,k)=>{const s=skObj(id,k),t=tagsOf(s),st=sk(id,k);return t.length?[t.filter(g=>(st.tags[g]||[0])[0]>0).length,t.length]:[0,0]};
const remOf=(s,g)=>((s.rem||{})[g])||REM[g];
const passage=(L,it)=>it.au?block('@'+it.au):(it.p&&String(it.p)[0]==='@')?block(it.p):poemHTML(it.p||L.p,it.ln||[]);

/* view + styles */
const sec=document.createElement('section');sec.id='lesson';sec.className='card';sec.hidden=true;document.querySelector('main').appendChild(sec);VIEWS.push('lesson');
const css=document.createElement('style');css.textContent=`
#lesson .lxgrid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:18px;align-items:center}
@media(max-width:820px){#lesson .lxgrid{grid-template-columns:1fr}}
#lesson .lxw svg{width:100%;height:auto;display:block}#lesson .lxw.inner svg{max-width:360px;margin:0 auto}
#lesson .lxs{cursor:pointer}#lesson .lxs.lock{cursor:not-allowed}
#lesson .lxs:focus{outline:none}#lesson .lxs:focus path.base,#lesson .lxs:hover path.base{fill-opacity:.34}
#lesson .kc [data-show]{display:none}
.lxcards{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0}
@media(max-width:700px){.lxcards{grid-template-columns:1fr}}
.lxcard{border:2px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel);cursor:pointer;text-align:start;padding:0;font:inherit;color:inherit}
.lxcard.on{border-color:#d6457a;box-shadow:0 0 0 3px #d6457a33}.lxcard svg{display:block;width:100%;height:auto}.lxcard div{padding:10px 12px;font-size:15px;line-height:1.6}
.lxtbl{width:100%;border-collapse:collapse;font-size:14px}.lxtbl th{font-size:12.5px;color:var(--mute);font-weight:600;text-align:start;padding:6px 4px;border-bottom:1px solid var(--line)}.lxtbl td{padding:7px 4px;border-bottom:1px solid var(--line);vertical-align:top}
.lxkpi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}.lxkpi div{border:1px solid var(--line);border-radius:12px;padding:8px 10px}.lxkpi b{display:block;font-size:20px}.lxkpi span{font-size:12.5px;color:var(--mute)}
@media(max-width:700px){.lxkpi{grid-template-columns:repeat(2,1fr)}}
.depth{border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:0 0 8px;background:#fafbfd}.depth .dl{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-bottom:4px}.depth small{font-size:11.5px;color:var(--mute);min-width:92px}.depth span{font-size:11.5px;border:1px solid var(--line);border-radius:999px;padding:1px 8px;color:var(--mute);background:#fff}.depth span.pa{color:var(--ink);border-color:#c9d3e0}.depth span.on{color:#fff;font-weight:700}.depth p{margin:2px 0 0;font-size:12.5px}.dbar{display:flex;border-radius:8px;overflow:hidden;height:22px;margin:4px 0 8px}.dbar i{font-style:normal;color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden}.dtbl td,.dtbl th{text-align:center}.qmeta{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}.qmeta span{font-size:12px;border:1px solid var(--line);border-radius:999px;padding:1px 9px;color:var(--mute)}.qmeta span.tg{background:#f2a51622;color:#8a5a00;border-color:transparent}
.pts5{display:flex;gap:5px;margin:4px 0 10px;align-items:center}.pts5 i{width:28px;height:10px;border-radius:5px;background:var(--line)}.pts5 i.on{background:var(--ok)}.pts5 i.rc{background:repeating-linear-gradient(45deg,var(--warn),var(--warn) 4px,var(--line) 4px,var(--line) 8px)}.pts5 i.ps{outline:2px dashed var(--mute);outline-offset:2px}.pts5 small{color:var(--mute);margin-inline-start:6px}
.lxpoem div{padding:3px 8px;border-radius:8px;display:flex;gap:18px;justify-content:center;flex-wrap:wrap}.lxpoem div.hl{background:#fff3c4}
.lxpoem.pick div{cursor:pointer;border:1px dashed transparent}.lxpoem.pick div:hover{border-color:var(--line)}.lxpoem div.sel{background:#dbe7ff;border-color:#2f6fed}.lxpoem div.right{background:#d9f5e7}.lxpoem div.wrong{background:#fde2e2}
.lxpoem b{color:var(--mute);font-weight:500;font-size:12px;min-width:16px}
.ordl{display:flex;flex-direction:column;gap:6px}.ordl button{text-align:start}.ordl button b{display:inline-block;min-width:22px;color:#2f6fed}
.mrow{display:grid;grid-template-columns:1fr 1.3fr;gap:8px;align-items:center;margin:6px 0}.mrow select{font:inherit;padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--panel);color:inherit}
.tfrow{display:flex;gap:8px;margin:6px 0 10px}.fbx{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-top:10px;font-size:14.5px;line-height:1.7}.fbx h4{margin:0 0 4px;font-size:14px}.fbx ol,.fbx ul{margin:4px 0;padding-inline-start:20px}
.recs li{margin:4px 0}.recs small{color:var(--mute)}
.thinkc{font-size:28px;font-weight:700;color:#d6457a}
.rubw{display:grid;grid-template-columns:1fr 60px 130px;gap:6px;align-items:center;font-size:14px}.rubw select{font:inherit;padding:4px;border-radius:8px}
#lesson textarea.wr{width:100%;min-height:190px;font:inherit;font-size:16px;line-height:1.8;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--panel);color:inherit;box-sizing:border-box}
`;document.head.appendChild(css);

/* inner wheel (smaller, beside the curriculum wheel) */
function lxWheel(id){const L=LX[id],n=L.sk.length,gap=.02,span=2*Math.PI/n;let h='';
 L.sk.forEach((s,i)=>{const a0=i*span+gap,a1=(i+1)*span-gap,st=sk(id,s.id),c=col(s),un=unlocked(id,s.id),m=mastery(id,s.id),kd=kind(s),f=kd!=='q'?(m!==null?m/100:st.ever?.3:0):st.done?1:st.pts/mx(s)*.92,mid=(a0+a1)/2;
  const[x,y]=pt(mid,(R0+R)/2+4),lbl=nm(s),cnt=kd==='speak'?'3 مواقف':kd==='write'?'محاولتان':s.items.length+' سؤالًا',due=reviewDue(st),fs=lbl.length>9?17:21;
  const sub=kd!=='q'?(st.ever?cls(id,s.id):cnt):st.done?(due?'↻ مراجعة مستحقّة':'✓ متقنة'):st.n?st.pts+'/'+mx(s)+(st.ever?' · مجتازة':''):cnt;
  h+=`<g class="lxs ${un?'':'lock'}" tabindex="0" role="button" data-lxs="${s.id}" aria-label="${esc(lbl)}${un?'':' (مقفلة)'}"><title>${esc(lbl+': '+dsc(s))}</title><path class="base" d="${arc(a0,a1,R0,R)}" fill="${c}" fill-opacity="${un?.16:.05}"/>`+
  (f>0?`<path d="${arc(a0,a1,R0,rad(f))}" fill="${c}" fill-opacity="${st.done||m===100?1:.55}" pointer-events="none"/>`:'')+
  `<g pointer-events="none"><rect x="${x-lbl.length*fs*.3-12}" y="${y-26}" width="${lbl.length*fs*.6+24}" height="36" rx="18" fill="var(--panel)" stroke="${c}" stroke-width="2"/><text x="${x}" y="${y-4}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="700" fill="var(--ink)">${un?'':'🔒 '}${esc(lbl)}</text><text x="${x}" y="${y+30}" text-anchor="middle" font-size="16" fill="${due?'#c2410c':'var(--mute)'}" font-weight="${due?700:400}">${esc(sub)}</text></g></g>`});
 const done=L.sk.filter(s=>sk(id,s.id).ever).length;let tt=L.short||short(byId[id]);if(tt.length>16)tt=tt.slice(0,15)+'…';
 return h+`<circle cx="${C}" cy="${C}" r="${R0-6}" fill="var(--panel)" stroke="var(--line)"/><text x="${C}" y="${C-10}" text-anchor="middle" font-size="${tt.length>11?13:16}" font-weight="700" fill="var(--ink)">${esc(tt)}</text><text x="${C}" y="${C+12}" text-anchor="middle" font-size="14" fill="var(--mute)">${done}/${L.sk.length} مهارات</text><text x="${C}" y="${C+31}" text-anchor="middle" font-size="14" fill="var(--mute)">إتقان ${lesMastery(id)}%</text>`}

let curL=null,Q=null;
function openLesson(id){hidePop();curL=id;const t=byId[id];cur_t=t;sel=t.s;selSub=t.sub||null;show('lesson');drawLesson()}
window.openLesson=openLesson;
function drawLesson(msg){const id=curL,t=byId[id],L=LX[id],I=t.intro,rows=vis().map(s=>({s,...stats(s)})),ss=stats(sel);Q=null;
 const bank=L.sk.reduce((a,s)=>a+(s.items?s.items.length:0),0),perf=L.sk.filter(s=>kind(s)!=='q').map(s=>kind(s)==='speak'?'3 مهامّ تحدّث':'مهمّة كتابة بمحاولتين').join(' و');
 $('lesson').innerHTML=`<div class="lhead"><button class="ghost" data-lxback="1">→ عجلتي</button><span class="chip" style="background:${t.s.c}">${esc(t.s.name)}${t.sub?' · '+esc(t.sub):''}</span><strong>${esc(t.les)}</strong></div>
 <p class="sub" style="color:var(--ink)">${esc(I.g)}</p><div class="imeta">${I.o?`<span>ناتج التعلّم: ${esc(String(I.o).replace(/\s*ARB(\.\d+)+\s*/g," ").trim())}</span>`:''}<span>بنك الدرس ${bank} سؤالًا${perf?' و'+perf:''}؛ يعرض المحرّك منها ما يناسب مستواك</span></div>
 ${msg?`<div class="banner blue"><p>${msg}</p></div>`:''}
 <div class="lxgrid"><div class="lxw"><div class="sec" style="margin-top:0">عجلة المنهج · ${esc(t.s.name)}</div><svg id="lxouter" viewBox="0 0 420 420" role="img" aria-label="عجلة المنهج">${wheelSVG(rows,[(ss.m+ss.l)+'/'+ss.n,t.s.name],sel.id)}</svg></div>
 <div class="lxw inner"><div class="sec" style="margin-top:0;text-align:center">عجلة الدرس: اضغط مهارة مفتوحة</div><svg viewBox="0 0 420 420" role="img" aria-label="عجلة مهارات الدرس">${lxWheel(id)}</svg><p style="text-align:center;font-size:13px;color:var(--mute);margin:4px 0 0">تجتاز المهارة عند 70% من نقاطها فيُفتح المستوى التالي</p></div></div>
 <div class="sec">توصيات لك الآن</div>${recsHTML(id)}
 <div class="sec">عمق التعلّم في الدرس (بلوم · عمق المعرفة)</div>${depthTable(id)}
 <div class="sec">لوحة التقدّم في الدرس</div>${report(id)}
 ${L.p?`<div class="sec">نصّ الدرس</div>${poemHTML(L.p,[])}`:''}${I.r?`<div class="sec">القاعدة</div><p class="rule">${esc(I.r)}</p>`:''}`}

/* recommendations with reasons: fix current skill → prerequisite → weak subskill → higher level → review → next lesson */
function weakTag(st){let w=null,wm=0;Object.entries(st.miss||{}).forEach(([g,n])=>{if(n>wm){wm=n;w=g}});return w}
function strongTag(st){const e=Object.entries(st.tags||{}).filter(([g,v])=>v[0]>0).sort((a,b)=>b[1][0]-a[1][0]);return e.length?e[0][0]:null}
function recs(id){const L=LX[id],out=[];
 L.sk.forEach(s=>{if(kind(s)!=='q')return;const st=sk(id,s.id);if(st.n&&!st.ever){const w=weakTag(st),g=strongTag(st);out.push([1,s.id,`أكمل «${nm(s)}» (${st.pts}/${mx(s)})`,w?`تحتاج إلى تطوير «${w}»؛ ${g&&g!==w?'لأنّك تمكّنت من «'+g+'» ':''}ولم تتمكّن بعد من «${w}».`:'لم تبلغ 70% من نقاط المهارة بعد.'])}});
 L.sk.forEach(s=>{if(!unlocked(id,s.id)){const p=preOf(id,s.id).filter(x=>!sk(id,x).ever);if(p.length&&!out.some(o=>o[1]===p[0]))out.push([2,p[0],`ابدأ «${nm(skObj(id,p[0]))}»`,`لأنّها متطلّب سابق يفتح «${nm(s)}».`])}});
 L.sk.forEach(s=>{const st=sk(id,s.id);if(kind(s)==='q'&&st.ever&&!st.done&&out.length<2)out.push([3,s.id,`أتقن «${nm(s)}»`,`اجتزت 70%؛ أكمل إلى ${mx(s)}/${mx(s)} مع سؤال تحقّق لتُحسب متقنة.`])});
 L.sk.forEach(s=>{const st=sk(id,s.id);if(reviewDue(st))out.push([5,s.id,`راجع «${nm(s)}»`,'حان موعد المراجعة المتباعدة؛ للحفاظ على الإتقان بسؤالين جديدين.'])});
 if(!out.length){const nx=L.sk.find(s=>unlocked(id,s.id)&&!sk(id,s.id).ever);if(nx)out.push([3,nx.id,`ابدأ «${nm(nx)}»`,'مهارة مفتوحة لم تبدأها بعد في هذا الدرس.'])}
 if(!out.length&&L.sk.every(s=>sk(id,s.id).ever))out.push([6,null,'انتقل إلى درس آخر','لأنّك اجتزت مهارات هذا الدرس كلّها؛ تقييم الأداء يصلك من المعلّم.']);
 return out.sort((a,b)=>a[0]-b[0]).slice(0,3)}
function recsHTML(id){const r=recs(id);return`<ul class="recs">${r.map(([p,k,a,b])=>`<li>${k?`<button class="go sm" data-lxs="${k}">${esc(a)}</button>`:`<button class="go sm" data-lxback="1">${esc(a)}</button>`} <small>${esc(b)}</small></li>`).join('')}</ul>`}

function report(id){const L=LX[id],X=X_(),brs=[...new Set(L.sk.map(s=>s.br).filter(Boolean))];
 const meas=L.sk.filter(s=>mastery(id,s.id)!==null).length,cov=L.sk.reduce((a,s)=>{const[c,n]=coverage(id,s.id);return[a[0]+c,a[1]+n]},[0,0]),prog=Math.round(100*L.sk.reduce((a,s)=>a+(kind(s)!=='q'?(sk(id,s.id).ever?1:0):Math.min(1,sk(id,s.id).pts/mx(s))),0)/L.sk.length);
 const cur=T.filter(t=>t.st==='m').length;
 return`<div class="lxkpi"><div><b>${lesMastery(id)}%</b><span>إتقان الدرس (متوسّط مرجّح)</span></div><div><b>${prog}%</b><span>نسبة التقدّم</span></div><div><b>${cov[1]?Math.round(100*cov[0]/cov[1]):0}%</b><span>تغطية المهارات الدقيقة (${cov[0]}/${cov[1]})</span></div><div><b>${Math.round(100*cur/T.length)}%</b><span>إتقان المنهج (دروس متقنة في العجلة)</span></div></div>
 <table class="lxtbl"><tr><th>المهارة</th><th>خطّ الأساس (الفحص المعرفيّ)</th><th>النقاط</th><th>الإتقان الحاليّ</th><th>المستوى</th><th>التصنيف</th></tr>`+
 L.sk.map(s=>{const st=sk(id,s.id),b=s.br?X.base[s.br]:null,m=mastery(id,s.id),kd=kind(s),d=b&&b.lvl&&st.lvl?st.lvl-b.lvl:null;return`<tr><td><b style="color:${col(s)}">${esc(nm(s))}</b><br><small style="color:var(--mute)">وزن ${(L.w||{})[s.id]||Math.round(100/L.sk.length)}%</small></td><td>${kd!=='q'?(b?'أوّل أداء مسجَّل':'لم يُقَس بعد'):!s.br?'لا يتطلّب فحصًا':b?b.pct+'% · '+lvCls(b.lvl):'لم يُجرَ بعد'}</td><td>${kd!=='q'?'—':st.pts+'/'+mx(s)}</td><td>${m===null?'لم تُقَس':m+'%'}</td><td>${st.lvl?st.lvl+' '+(d===null?'':d>0?'▲ +'+d:d<0?'▼ '+d:'='):'—'}</td><td>${cls(id,s.id)}</td></tr>`}).join('')+`</table>
 <p style="font-size:13px;color:var(--mute);margin:6px 0 0">${meas}/${L.sk.length} مهارات مقيسة. المهارة غير المقيسة لا تُحسب متقنة، والاجتياز (70%) غير الإتقان الكامل. ${brs.length?'الفروع: '+brs.map(b=>BRN[b]+(X.base[b]?(b==='speak'||b==='write'?' (خطّ الأساس: أوّل أداء)':' (خطّ أساس '+X.base[b].pct+'%)'):' (لم يُقَس)')).join('، ')+'.':''}</p>`}

/* poem/prose renderer with highlight + line picking */
function poemHTML(p,hl,pick){const x=P[p];if(!x)return'';if(!x.poem)return`<div class="psg"><h3>${esc(x.t)}</h3><div class="ptxt">${fmt(x.x)}</div></div>`;
 return`<div class="psg"><h3>${esc(x.t)}</h3><div class="poem lxpoem ${pick?'pick':''}">${x.x.split('\n').map((l,i)=>`<div class="${hl.includes(i)?'hl':''}" ${pick?`data-ln="${i}" role="button" tabindex="0"`:''}><b>${i+1}</b>${l.split(' ... ').map(h=>`<span>${esc(h)}</span>`).join('')}</div>`).join('')}</div></div>`}

/* ------- opening a skill ------- */
function openSkill(k){const id=curL,s=skObj(id,k);if(!s)return;const tk=byId[id].t;if(TKC[tk]&&!tkDone(tk))return tkIntro(tk);
 if(!unlocked(id,k)){const p=preOf(id,k).filter(x=>!sk(id,x).ever).map(x=>'«'+nm(skObj(id,x))+'»').join(' و');drawLesson(`مهارة «${esc(nm(s))}» مقفلة؛ تُفتح عند اجتياز ${p} بنسبة 70%.`);return}
 if(kind(s)==='speak')return speakView(s);if(kind(s)==='write')return writeView(s);
 const st=sk(id,k);if(reviewDue(st))return startReview(s);
 startPractice(s)}

/* ------- knowledge check (once per branch per grade, adaptive) ------- */
function kcIntro(s){const K=KC[s.br];
 $('lesson').innerHTML=`<div class="done"><span class="chip" style="background:${col(s)}">الفحص المعرفيّ · ${esc(K.name)}</span><h1 style="margin-top:14px">قبل أن تبدأ: فحص معرفيّ واحد لهذا الفرع</h1>
 <p class="sub">يُجرى مرّة واحدة فقط في الصفّ، ولا يتكرّر مع الدروس القادمة. يبدأ بأسئلة متوسّطة، ويرتفع المستوى مع الإجابة الصحيحة وينخفض مع الخطأ. لا تلميحات ولا تصحيح أثناءه، وإن لم تعرف فاختر «لا أعرف». نتيجته خطّ الأساس الذي نقيس منه تقدّمك.</p>
 <p>عدد الأسئلة: حتّى ${K.n} سؤالًا.</p><button class="go" data-kcgo="${s.id}">ابدأ الفحص</button> <button class="ghost" data-lxhome="1">عجلة الدرس</button></div>`}
function startKC(s){const K=KC[s.br];Q={mode:'kc',s,br:s.br,K,lvl:3,used:[],hist:[],ok:0,n:0,tags:{},plays:{}};askQ()}
function kcPick(){const pool=Q.K.items.filter(i=>!Q.used.includes(i.id));if(!pool.length)return null;
 for(const d of [0,1,-1,2,-2,3,-3,4,-4]){const p=pool.filter(i=>i.lv===Q.lvl+d);if(p.length)return shuffle(p)[0]}return pool[0]}
function kcDone(){const h=Q.hist.slice(-4),lvl=Math.max(1,Math.min(5,Math.round(h.reduce((a,b)=>a+b,0)/Math.max(1,h.length)))),pct=Math.round(100*Q.ok/Math.max(1,Q.n));
 X_().base[Q.br]={lvl,pct,n:Q.n,ok:Q.ok,tags:Q.tags,t:Date.now(),les:curL};xsave();logEv('kc:'+Q.br,curL,pct>=50);const s=Q.s,K=Q.K;
 const tg=Object.entries(Q.tags).map(([g,[o,n]])=>`<tr><td>${esc(g)}</td><td>${o}/${n}</td><td>${o===n?'متقنة':o?'متقنة جزئيًّا':'تحتاج إلى تطوير'}</td></tr>`).join('');
 $('lesson').innerHTML=`<div class="done"><span class="chip" style="background:${col(s)}">${esc(K.name)}</span><h1 style="margin-top:14px">سُجّل خطّ الأساس</h1>
 <p class="sub">أجبت عن ${Q.ok} من ${Q.n}. مستواك الابتدائيّ في هذا الفرع: <b>${lvl} · ${LVN[lvl]}</b> (${lvCls(lvl)}). ستبدأ تدريباتك من هذا المستوى، ونقيس تقدّمك منه في كلّ درس.</p>
 <table class="lxtbl" style="max-width:520px;margin:8px auto"><tr><th>المهارة الدقيقة</th><th>الصحيح</th><th>التصنيف</th></tr>${tg}</table>
 <p style="font-size:13px;color:var(--mute)">المهارات الدقيقة التي لم يشملها الفحص تبقى «لم تُقَس بعد» ولا تُحسب متقنة.</p>
 <button class="go" data-lxs="${s.id}">ابدأ «${esc(nm(s))}»</button></div>`}

/* ------- practice ------- */
function startPractice(s){const st=sk(curL,s.id);if(!st.lvl)st.lvl=Math.max(1,Math.min(5,((X_().baseT||{})[byId[curL].t]||{})[s.br]&&X_().baseT[byId[curL].t][s.br].lvl||(X_().base[s.br]||{}).lvl||2));Q={mode:'learn',s,remTag:null,verify:null,plays:{}};xsave();askQ()}
function startReview(s){const st=sk(curL,s.id),lv=Math.max(1,(s.tgt||3)-1);Q={mode:'rev',s,i:0,ok:0,plays:{}};
 let list=shuffle(s.items.filter(i=>!seenG(i.id)&&i.lv>=lv));if(list.length<2)list=list.concat(borrow(s).filter(i=>i.lv>=lv));if(list.length<2)list=list.concat(borrow(s));
 Q.list=list.slice(0,2);if(!Q.list.length){st.rv.i=Math.min(REV.length-1,st.rv.i+1);st.rv.due=Date.now()+REV[st.rv.i]*DAY;xsave();return drawLesson(`مراجعة «${esc(nm(s))}»: أجبت عن كلّ أسئلة هذه المهارة في الصفّ، فلا تُعاد عليك أسئلة سابقة. ثبت إتقانك.`)}askQ()}
function verifyNeed(s,st){const t=tagsOf(s),needT=Math.min(3,t.length),cov=t.filter(g=>(st.tags[g]||[0])[0]>0).length,ty=[...new Set(s.items.map(i=>i.t))].length,needTy=Math.min(2,ty);
 const miss=[];if(cov<needT)miss.push('tag');if(st.hi<(s.tgt||3))miss.push('lvl');if(st.types.length<needTy)miss.push('type');return miss}
/* no repeats: every item a student has answered anywhere in the grade (practice, review, knowledge check) is never shown again */
const GS=()=>{const x=X_();return x.gs||(x.gs=[])};const seenG=id=>GS().includes(id);const markG=id=>{if(!seenG(id))GS().push(id)};
const RLS=/^(lang|read|listen|analyze|evaluate|lcomp|linf|leval)$/;
function borrow(s){const t0=byId[curL],L0=LX[curL],tags=new Set(s.items.map(i=>i.g)),out=[];
 Object.keys(LX).forEach(id=>{if(id==='KC'||id===curL||!LX[id].sk||!byId[id])return;const o=LX[id].sk.find(x=>x.id===s.id);if(!o||!o.items)return;
  o.items.forEach(i=>{if(seenG(i.id))return;if(!RLS.test(s.id)&&!tags.has(i.g))return;out.push({...i,p:i.au?null:(i.p||LX[id].p),_from:id,_w:(byId[id].t===t0.t?0:1)})})});
 return shuffle(out).sort((a,b)=>a._w-b._w)}
function pickItem(){const s=Q.s,st=sk(curL,s.id);let pool=s.items.filter(i=>!st.seen.includes(i.id)&&!seenG(i.id));
 if(!pool.length){pool=(Q.bor||(Q.bor=borrow(s))).filter(i=>!seenG(i.id)&&!st.seen.includes(i.id))}
 if(!pool.length)return null;
 if(Q.remTag){const p=pool.filter(i=>i.g===Q.remTag).sort((a,b)=>a.lv-b.lv);Q.remTag=null;if(p.length)return p[0]}
 if(st.pts>=mx(s)){const need_=verifyNeed(s,st);let p=pool;
  if(need_.includes('lvl'))p=p.filter(i=>i.lv>=(s.tgt||3));else if(need_.includes('tag'))p=p.filter(i=>!(st.tags[i.g]||[0])[0]);else if(need_.includes('type'))p=p.filter(i=>!st.types.includes(i.t));
  if(p.length){Q.verify=need_;return shuffle(p)[0]}Q.vfail=true;return null}
 const fresh=i=>!(st.tags[i.g]);
 for(const d of [0,1,-1,2,-2,3,-3,4,-4]){const p=pool.filter(i=>i.lv===st.lvl+d);if(p.length){const f=p.filter(fresh);return shuffle(f.length?f:p)[0]}}return pool[0]}
function askQ(){let it;
 if(Q.mode==='kc'&&Q.tk){const e=Q.K.items[Q.n];if(!e)return tkFinish();it=e.it;curL=e.lid;cur_t=byId[e.lid];Q.s=skObj(e.lid,e.sid);Q.cur=e}
 else if(Q.mode==='kc'){if(Q.n>=Q.K.n||!(it=kcPick()))return kcDone();Q.used.push(it.id)}
 else if(Q.mode==='rev'){it=Q.list[Q.i];if(!it)return reviewDone()}
 else{it=pickItem();if(!it)return endPool()}
 Q.it=it;Q.state='ask';Q.hint=false;Q.ans=null;Q.tf=null;Q.tr=null;Q.ordSeq=[];Q.ms=new Set;
 if(it.t==='tf2')Q.opts=[{t:'صح',i:it.o[0]==='صح'?0:1},{t:'خطأ',i:it.o[0]==='خطأ'?0:1}];else if(it.t==='mc'||it.t==='ms')Q.opts=shuffle(it.o.map((t,i)=>({t,i})));
 if(it.t==='tf')Q.reasons=shuffle(it.r.map((t,i)=>({t,i})));
 if(it.t==='ord')Q.ordOpts=shuffle(it.o.map((t,i)=>({t,i})));
 if(it.t==='match')Q.right=shuffle(it.m.map(x=>x[1]));
 const s=Q.s,st=Q.mode==='kc'?null:sk(curL,s.id),L=LX[curL],kc=Q.mode==='kc';
 const side=it.t==='ev'?poemHTML(L.p,[],true):kc&&Q.K.p&&!it.au&&!it.p?poemHTML(Q.K.p,[]):passage(L,it);
 const head=kc?`الفحص المعرفيّ · ${esc(Q.K.name)} · ${Q.n+1}/${Q.K.n}`:Q.mode==='rev'?`مراجعة متباعدة · ${Q.i+1}/${Q.list.length}`:esc(nm(s)+' · '+(L.short||short(byId[curL])));
 $('lesson').innerHTML=`<div class="${kc?'kc':''}"><div class="lhead">${Q.tk?'<button class="ghost" data-lxback="1">→ عجلتي</button>':'<button class="ghost" data-lxhome="1">→ عجلة الدرس</button>'}<span class="chip" style="background:${col(s)}">${esc(nm(s))}</span><strong>${head}</strong></div>
 ${kc?'':depthHTML(it)}<div class="qmeta"><span>المستوى ${it.lv}: ${LVN[it.lv]}</span><span>${TYN[it.t]}</span><span class="tg">${esc(it.g)}</span>${it.src==='h'?'<span>نمط هيكل الامتحان</span>':it.src==='k'?'<span>نمط كتاب الطالب</span>':''}</div>
 ${st?`<div class="pts5" title="نقاط الإتقان">${Array.from({length:mx(s)},(_,i)=>`<i class="${i<st.pts?'on':i===st.pts&&st.rec!==null?'rc':''} ${i===need(s)-1?'ps':''}"></i>`).join('')}<small>${st.pts}/${mx(s)} · الاجتياز ${need(s)}${st.rec!==null?' · استرداد: '+st.rec+'/2 إجابة متتالية':''}${Q.verify?' · سؤال تحقّق':''}</small></div>`:''}
 ${it._from?`<div class="banner"><p>سؤال إضافيّ جديد للمهارة نفسها من درس «${esc((LX[it._from].short)||short(byId[it._from]))}»، حتّى لا يتكرّر عليك سؤال سابق.</p></div>`:''}${Q.verify?`<div class="banner blue"><p>بلغت الرصيد الكامل. هذا سؤال تحقّق قبل إعلان الإتقان: ${Q.verify.includes('lvl')?'مستوى أعمق':Q.verify.includes('tag')?'مهارة دقيقة لم تُقَس بعد':'نوع سؤال مختلف'}.</p></div>`:''}
 <div class="qgrid ${side?'two':''}">${side?`<div>${side}</div>`:''}<div>
 ${it.s?`<div class="q">${fmt(it.s)}</div>`:''}<p class="ask">${esc(it.q)}</p><div id="xans">${ansHTML(it)}</div>
 <div class="acts"><button class="go" id="xchk" disabled>${kc?'التالي':'تحقّق'}</button>${kc?'<button class="ghost" id="xidk">لا أعرف</button>':`${it.h?'<button class="ghost" id="xhint">تلميح (لا تُحتسب نقطة)</button>':''}`}</div>
 <div id="xhintb" class="fbx" hidden><h4>تلميح</h4>${esc(it.h||'')}</div><div id="xfb" role="status"></div></div></div></div>`;
 if(it.t==='ord')drawOrd()}
function ansHTML(it){
 if(it.t==='mc'||it.t==='tf2')return`<div class="opts" role="radiogroup">${Q.opts.map((o,i)=>`<button class="opt" role="radio" aria-checked="false" data-xo="${i}"><b>${'أبجدهو'[i]}</b><span>${esc(o.t)}</span></button>`).join('')}</div>`;
 if(it.t==='ms')return`<p style="font-size:13px;color:var(--mute);margin:0 0 6px">اختر كلّ الإجابات الصحيحة (أكثر من إجابة).</p><div class="opts">${Q.opts.map((o,i)=>`<button class="opt" role="checkbox" aria-checked="false" data-xm="${i}"><b>☐</b><span>${esc(o.t)}</span></button>`).join('')}</div>`;
 if(it.t==='tf')return`<div class="tfrow"><button class="opt" data-tf="1"><span>صواب</span></button><button class="opt" data-tf="0"><span>خطأ</span></button></div><p style="font-size:13.5px;margin:4px 0">ثمّ اختر التعليل:</p><div class="opts">${Q.reasons.map((o,i)=>`<button class="opt" data-tr="${i}"><b>${'أبجد'[i]}</b><span>${esc(o.t)}</span></button>`).join('')}</div>`;
 if(it.t==='ord')return`<p style="font-size:13px;color:var(--mute);margin:0 0 6px">اضغط الأفكار بالترتيب الصحيح، من الأولى إلى الأخيرة.</p><div class="ordl" id="ordl"></div><div class="acts"><button class="ghost sm" id="ordr">إعادة الترتيب</button></div>`;
 if(it.t==='match')return it.m.map((p,i)=>`<div class="mrow"><b>${esc(p[0])}</b><select data-mt="${i}" aria-label="${esc(p[0])}"><option value="">اختر المعنى</option>${Q.right.map(r=>`<option>${esc(r)}</option>`).join('')}</select></div>`).join('');
 if(it.t==='ev')return`<p style="font-size:13px;color:var(--mute);margin:0">اضغط البيت في النصّ المجاور.</p><p id="evp" style="font-weight:600"></p>`;return''}
function drawOrd(){const b=$('ordl');if(!b)return;b.innerHTML=Q.ordOpts.map((o,i)=>{const p=Q.ordSeq.indexOf(i);return`<button class="opt ${p>=0?'sel':''}" data-od="${i}" ${Q.state!=='ask'?'disabled':''}><b>${p>=0?p+1:'·'}</b><span>${esc(o.t)}</span></button>`}).join('');$('xchk').disabled=Q.ordSeq.length!==Q.ordOpts.length}
function ready_(){const it=Q.it;let r=false;
 if(it.t==='mc'||it.t==='tf2')r=Q.ans!=null;else if(it.t==='ms')r=Q.ms.size>0;else if(it.t==='tf')r=Q.tf!=null&&Q.tr!=null;else if(it.t==='ord')r=Q.ordSeq.length===Q.ordOpts.length;
 else if(it.t==='match')r=[...document.querySelectorAll('[data-mt]')].every(x=>x.value);else if(it.t==='ev')r=Q.ans!=null;$('xchk').disabled=!r}
function grade_(){const it=Q.it;
 if(it.t==='mc'||it.t==='tf2')return Q.opts[Q.ans].i===0;
 if(it.t==='ms'){const a=new Set(it.a),p=[...Q.ms].map(i=>Q.opts[i].i);return p.length===a.size&&p.every(x=>a.has(x))}
 if(it.t==='tf')return(Q.tf===(it.a?1:0))&&Q.reasons[Q.tr].i===0;
 if(it.t==='ord')return Q.ordSeq.every((x,k)=>Q.ordOpts[x].i===k);
 if(it.t==='match')return[...document.querySelectorAll('[data-mt]')].every(x=>x.value===it.m[+x.dataset.mt][1]);
 if(it.t==='ev')return Q.ans===it.a;return false}
function markAns(){const it=Q.it,bs=[...document.querySelectorAll('#xans .opt')];bs.forEach(b=>b.disabled=true);
 if(it.t==='mc'||it.t==='tf2')bs.forEach((b,k)=>{if(Q.opts[k].i===0)b.classList.add('right');else if(k===Q.ans)b.classList.add('wrong')});
 if(it.t==='ms')bs.forEach((b,k)=>{const c=it.a.includes(Q.opts[k].i);if(c)b.classList.add('right');else if(Q.ms.has(k))b.classList.add('wrong')});
 if(it.t==='tf'){bs.forEach(b=>{if(b.dataset.tf!=null){if(+b.dataset.tf===(it.a?1:0))b.classList.add('right');else if(+b.dataset.tf===Q.tf)b.classList.add('wrong')}if(b.dataset.tr!=null){const k=+b.dataset.tr;if(Q.reasons[k].i===0)b.classList.add('right');else if(k===Q.tr)b.classList.add('wrong')}})}
 if(it.t==='ord'){drawOrd();$('xans').insertAdjacentHTML('beforeend',`<p style="font-size:13.5px;margin:6px 0 0"><b>الترتيب الصحيح:</b> ${it.o.map((x,i)=>(i+1)+'. '+esc(x)).join(' ← ')}</p>`)}
 if(it.t==='match')document.querySelectorAll('[data-mt]').forEach(x=>{x.disabled=true;const ok=x.value===it.m[+x.dataset.mt][1];x.style.borderColor=ok?'var(--ok)':'var(--bad)';if(!ok)x.insertAdjacentHTML('afterend',`<small style="grid-column:2;color:var(--ok)">الصحيح: ${esc(it.m[+x.dataset.mt][1])}</small>`)});
 if(it.t==='ev')document.querySelectorAll('[data-ln]').forEach(d=>{const k=+d.dataset.ln;if(k===it.a)d.classList.add('right');else if(k===Q.ans)d.classList.add('wrong')})}
function picked(){const it=Q.it;if(it.t==='mc'||it.t==='tf2')return Q.opts[Q.ans].t;if(it.t==='tf')return(Q.tf?'صواب':'خطأ')+'، '+Q.reasons[Q.tr].t;if(it.t==='ev')return'البيت '+(Q.ans+1);if(it.t==='ms')return[...Q.ms].map(i=>Q.opts[i].t).join('، ');return'ترتيبك أو مطابقتك'}

function xcheck(idk){const it=Q.it;if(Q.state==='ask'&&!idk&&$('xchk')&&$('xchk').disabled)return;
 if(Q.mode==='kc'){markG(it.id);const ok=!idk&&grade_();if(Q.tk)Q.res[Q.cur.lid]=ok;Q.n++;if(ok)Q.ok++;const tg=Q.tags[it.g]||(Q.tags[it.g]=[0,0]);tg[1]++;if(ok)tg[0]++;Q.lvl=ok?Math.min(5,Q.lvl+1):Math.max(1,Q.lvl-1);Q.hist.push(Q.lvl);logEv('kcq:'+Q.br,it.id,ok);askQ();return}
 if(Q.state==='next'){askQ();return}if(Q.state==='skill'){return skillDone()}
 const ok=grade_(),s=Q.s,st=sk(curL,s.id),fb=$('xfb');markAns();Q.state='next';
 if(Q.mode==='rev'){markG(it.id);st.rvSeen=[...(st.rvSeen||[]),it.id];if(ok)Q.ok++;logEv('rev:'+s.id,curL,ok);xsave();fb.innerHTML=feedback(ok,it,s,false);Q.i++;$('xchk').textContent='التالي';return}
 st.n++;st.seen.push(it.id);markG(it.id);const tg=st.tags[it.g]||(st.tags[it.g]=[0,0]);tg[1]++;
 const indep=ok&&!Q.hint;let note='';
 if(ok){st.ok++;tg[0]++;if(indep){if(!st.types.includes(it.t))st.types.push(it.t);st.hi=Math.max(st.hi,it.lv);
   if(st.rec!==null){st.rec++;if(st.rec>=2){st.pts=Math.min(mx(s),st.pts+1);st.rec=null;note='استرددت النقطة: +1.'}else note='إجابة صحيحة أولى في الاسترداد؛ تحتاج إلى أخرى متتالية دون مساعدة.'}
   else{const was=st.pts;st.pts=Math.min(mx(s),st.pts+1);note=st.pts>was?'إجابة مستقلّة صحيحة: +1 نقطة.':'إجابة صحيحة.'}
   st.streak++;if(st.streak>=2&&st.lvl<5){st.lvl++;st.streak=0;note+=' ارتفع مستوى الأسئلة إلى '+st.lvl+'.'}}
  else{st.streak=0;if(st.rec!==null)st.rec=0;note='صحيحة، لكنّها بمساعدة التلميح؛ لا تُحتسب نقطة إتقان.'}}
 else{st.pts=Math.max(0,st.pts-1);st.rec=0;st.streak=0;if(st.lvl>1)st.lvl--;st.miss[it.g]=(st.miss[it.g]||0)+1}
 logEv('lx:'+s.id,curL,ok);
 let passMsg='';if(!st.ever&&st.pts>=need(s)){st.ever=true;const op=LX[curL].sk.filter(x=>preOf(curL,x.id).includes(s.id)&&unlocked(curL,x.id));passMsg=`<div class="banner"><p><b>اجتزت «${esc(nm(s))}» بنسبة 70%.</b> ${op.length?'فُتح لك: '+op.map(x=>esc(nm(x))).join('، ')+'. ':''}تابع إلى الرصيد الكامل لتُحسب المهارة متقنة، أو عُد إلى عجلة الدرس.</p></div>`;lessonCheck()}
 const rep=!ok&&st.miss[it.g]>=2;if(rep){Q.remTag=it.g;st.miss[it.g]=0}
 fb.innerHTML=passMsg+feedback(ok,it,s,rep,note);Q.verify=null;
 if(st.pts>=mx(s)&&!verifyNeed(s,st).length){st.done=true;st.ever=true;st.rv={i:0,due:Date.now()+REV[0]*DAY};Q.state='skill';$('xchk').textContent='أتقنت المهارة: تابع'}else $('xchk').textContent='السؤال التالي';
 xsave();$('xchk').focus()}
function feedback(ok,it,s,rep,note){if(ok)return`<div class="fbx" style="border-color:var(--ok)"><h4 style="color:var(--ok)">✓ ${esc(note||'إجابة صحيحة.')}</h4>${esc(it.e||'')}</div>`;
 const R=remOf(s,it.g);
 return`<div class="fbx" style="border-color:var(--bad)"><h4 style="color:var(--bad)">ليست هذه الإجابة.${Q.mode==='rev'?'':' (−1 نقطة، وتبدأ الاسترداد: إجابتان صحيحتان متتاليتان دون مساعدة)'}</h4><ol>
 <li><b>تحديد الخطأ:</b> اخترتَ «${esc(picked())}». نوع الخطأ: ${esc(it.k||'فهم')}.</li><li><b>سبب الخطأ والصواب:</b> ${esc(it.e||'')}</li>${it.h?`<li><b>تلميح للمرّة القادمة:</b> ${esc(it.h)}</li>`:''}</ol>
 ${R?`<details ${rep?'open':''}><summary><b>${rep?'تكرّر الخطأ في «'+esc(it.g)+'»: شرح مصغّر ومثال محلول':'شرح مصغّر ومثال محلول'}</b></summary><p style="margin:6px 0">${esc(R.r)}</p><p style="margin:0"><b>مثال:</b> ${esc(R.ex[0])}<br><b>الحلّ:</b> ${esc(R.ex[1])}</p></details>`:''}
 ${it.au?`<p style="margin:6px 0 0"><button class="ghost sm" data-show="${it.au}">دعم: إظهار نصّ المقطع</button></p>`:''}
 <p style="margin:6px 0 0;font-size:13px;color:var(--mute)">${rep?'السؤال التالي من المهارة الدقيقة نفسها وبمستوى أسهل.':'السؤال التالي جديد ويقيس المهارة نفسها.'}</p></div>`}
function endPool(){const s=Q.s,st=sk(curL,s.id);
 if((st.pts>=mx(s)&&Q.vfail)||(st.pts>=mx(s)-1&&acc(st)>=70&&!verifyNeed(s,st).length)){st.done=true;st.ever=true;st.rv={i:0,due:Date.now()+DAY};xsave();return skillDone()}
 xsave();logEv('bank-out:'+s.id,curL,false);
 $('lesson').innerHTML=`<div class="done"><span class="chip" style="background:${col(s)}">${esc(nm(s))}</span><h1 style="margin-top:14px">أجبتَ عن كلّ أسئلة هذه المهارة</h1><p class="sub">رصيدك ${st.pts}/${mx(s)} بدقّة ${acc(st)}%. ${st.ever?'اجتزت المهارة (70%)، ولم يكتمل الإتقان بعد.':'لم تبلغ 70% بعد.'} لا تُعاد عليك أيّ أسئلة سبق أن أجبت عنها، فأُبلغ المعلّم ليتابعك بمهمّة علاجيّة. راجع الشرح المصغّر في التغذية الراجعة.</p><button class="ghost" data-lxhome="1">عجلة الدرس</button></div>`}
function skillDone(){const id=curL,L=LX[id],s=Q.s,k=s.id,st=sk(id,k),b=X_().base[s.br];lessonCheck();
 const opened=L.sk.filter(x=>preOf(id,x.id).includes(k)&&unlocked(id,x.id)&&!sk(id,x.id).ever);
 $('lesson').innerHTML=`<div class="done"><span class="chip" style="background:${col(s)}">${esc(nm(s))}</span><h1 style="margin-top:14px">أتقنتَ «${esc(nm(s))}»</h1><p class="sub">${st.pts}/${mx(s)} نقاط بدقّة ${acc(st)}% في ${st.n} سؤالًا، وبلغت المستوى ${st.lvl} (${LVN[st.lvl]})${b&&b.lvl?'، وخطّ الأساس كان '+b.lvl:''}. غطّيت ${coverage(id,k).join(' من ')} مهارات دقيقة. موعد أوّل مراجعة: بعد يوم.</p>${opened.length?`<p><strong>مفتوح لك:</strong> ${opened.map(x=>esc(nm(x))).join('، ')}</p>`:''}${opened.map(x=>`<button class="go" data-lxs="${x.id}">ابدأ ${esc(nm(x))}</button> `).join('')}<button class="ghost" data-lxhome="1">عجلة الدرس</button></div>`}
function reviewDone(){const s=Q.s,st=sk(curL,s.id);let msg;
 if(Q.ok===Q.list.length){st.rv.i=Math.min(REV.length-1,st.rv.i+1);st.rv.due=Date.now()+REV[st.rv.i]*DAY;msg=`ثبت إتقانك. المراجعة القادمة بعد ${REV[st.rv.i]} يومًا.`}
 else{st.done=false;st.pts=Math.max(need(s),mx(s)-2);st.rec=null;msg='ظهر تراجع، فعادت المهارة إلى التدريب. خطّ الأساس لم يتغيّر.'}
 xsave();drawLesson(`مراجعة «${esc(nm(s))}»: ${msg}`)}
function lessonCheck(){const t=byId[curL],L=LX[curL];if(L.sk.every(s=>sk(curL,s.id).ever)&&t.st==='r'){t.st='l';t.pts=0;U.since++;save();logEv('learned',t.id,true)}}

/* ------- speaking: three picture tasks, think time, record, weighted self-assessment, teacher scoring ------- */
let XMR=null,XREC=null,XT=null,XS_=0,spPick=-1,TH=null,curS=null;
function speakView(s){curS=s;spPick=-1;XREC=null;clearInterval(TH);const st=sk(curL,s.id),sb=perfSub(st);
 $('lesson').innerHTML=`<div class="lhead"><button class="ghost" data-lxhome="1">→ عجلة الدرس</button><span class="chip" style="background:${col(s)}">${esc(nm(s))}</span><strong>اختر موقفًا واحدًا وسجّل حديثك</strong></div>
 ${sb?`<div class="banner blue"><p>سلّمت تسجيلًا سابقًا: <b>${esc(cls(curL,s.id))}</b>${sb.fb?' · ملاحظة المعلّم: '+esc(sb.fb):''}. يمكنك إعادة المحاولة بموقف آخر أو بالموقف نفسه.</p></div>`:''}
 <p class="sub">ثلاثة مواقف مرتبطة بالدرس. اختر واحدًا، وخذ ${s.think} ثانية للتفكير، ثمّ تحدّث ${esc(s.dur)} بالفصحى. ${X_().base.speak?'':'<b>أوّل تسجيل لك في الصفّ هو خطّ الأساس لمهارة التحدّث.</b>'}</p>
 <div class="lxcards">${s.prompts.map((p,i)=>`<button class="lxcard" data-sp="${i}"><span aria-hidden="true">${p.img}</span><div><b>${esc(p.t)}</b><br>${esc(p.q)}</div></button>`).join('')}</div><div id="spbox"></div>`}
function spChoose(i){spPick=i;const s=curS,p=s.prompts[i];document.querySelectorAll('.lxcard').forEach((c,k)=>c.classList.toggle('on',k===i));
 $('spbox').innerHTML=`<div class="sec">السؤال المحوريّ</div><p style="font-weight:600">${esc(p.q)}</p><div class="sec">خطّط لحديثك</div><ul>${p.plan.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
 <div class="rec"><div class="acts" style="margin:0;align-items:center"><span class="thinkc" id="thk">${s.think}</span><span>ثانية للتفكير</span><button class="ghost sm" id="thkskip">أنا جاهز</button><button class="go sm" id="xrec" disabled>● ابدأ التسجيل</button><span class="wc" id="xrect"></span></div><audio id="xrecp" controls hidden></audio></div>
 <div id="spself" hidden><div class="sec">قيّم حديثك بالمعايير الموزونة (يعتمد المعلّم الدرجة النهائية)</div><div class="rubw">${s.rub.map(([c,w],k)=>`<span>${esc(c)}</span><small>${w}%</small><select data-xrub="${k}" aria-label="${esc(c)}"><option value="">اختر</option><option value="4">ممتاز</option><option value="3">جيّد</option><option value="2">مقبول</option><option value="1">يحتاج إلى تطوير</option></select>`).join('')}</div>
 <p style="font-size:13px;color:var(--mute)">تحليل التسجيل بالذكاء الاصطناعي (الطلاقة والنطق) يُفعَّل بعد ربط مفتاح خدمة الصوت؛ حتى ذلك الحين يستمع المعلّم إلى تسجيلك ويقيّمه. لا تُمنح درجة للطلاقة من نصّ مكتوب.</p>
 <div class="acts"><button class="go" id="xsub" disabled>تسليم التسجيل</button></div></div><div class="fb" id="xfb2" role="status"></div>`;
 let n=s.think;clearInterval(TH);TH=setInterval(()=>{n--;if($('thk'))$('thk').textContent=n;if(n<=0)thinkEnd()},1000)}
function thinkEnd(){clearInterval(TH);if($('thk'))$('thk').textContent='✓';if($('xrec'))$('xrec').disabled=false}
async function xToggleRec(){const b=$('xrec');if(XMR&&XMR.state==='recording'){XMR.stop();return}
 if(!navigator.mediaDevices||!window.MediaRecorder){$('xrect').textContent='المتصفّح لا يدعم التسجيل. استخدم Chrome أو Edge.';return}
 let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){$('xrect').textContent='لم يُسمح باستخدام الميكروفون. اسمح به من إعدادات المتصفّح.';return}
 const ch=[];XMR=new MediaRecorder(stream);XMR.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
 XMR.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearInterval(XT);XREC=new Blob(ch,{type:XMR.mimeType||'audio/webm'});const p=$('xrecp');if(p){p.src=URL.createObjectURL(XREC);p.hidden=false}if($('xrec'))$('xrec').textContent='↺ أعد التسجيل';if($('spself'))$('spself').hidden=false;spReady();if($('xrect'))$('xrect').textContent='تمّ التسجيل ('+XS_+' ث).'};
 XMR.start();XS_=0;b.textContent='■ إيقاف التسجيل';XT=setInterval(()=>{XS_++;if($('xrect'))$('xrect').textContent='جارٍ التسجيل… '+XS_+' ث';if(XS_>=180)XMR.stop()},1000)}
function spReady(){const all=[...document.querySelectorAll('[data-xrub]')].every(x=>x.value);if($('xsub'))$('xsub').disabled=!(XREC&&all)}
function xSubmit(){const s=curS,p=s.prompts[spPick],r=[...document.querySelectorAll('[data-xrub]')].map(x=>+x.value),st=sk(curL,s.id);
 const selfw=Math.round(s.rub.reduce((a,[c,w],k)=>a+w*r[k]/4,0));
 const all=subs(),sub={id:Date.now(),who:'me',name:'أنت (هذا الجهاز)',skill:curL,prompt:'تحدّث: '+p.t+': '+p.q,text:'(تسجيل صوتيّ · تقييم ذاتيّ موزون '+selfw+'%)',self:r.map(v=>v>=3),rub:s.rub.map(([c,w])=>c+' ('+w+'%)'),selfw,t:Date.now(),status:'pending'};
 if(XREC){sub.audio=URL.createObjectURL(XREC);sub.recS=XS_}all.unshift(sub);setSubs(all.slice(0,60));if(XREC&&typeof onRec==='function')onRec(sub,XREC);
 st.sub=sub.id;st.ever=true;st.tries=(st.tries||0)+1;if(!X_().base.speak)X_().base.speak={lvl:0,pct:selfw,t:Date.now(),les:curL,self:true,sub:sub.id};xsave();logEv('lx:speak',curL,true);lessonCheck();
 drawLesson(`سُلّم تسجيلك (التقييم الذاتيّ الموزون ${selfw}%). يقيّمه معلّمك في تبويب «التصحيح»، وتظهر النتيجة في عجلة الدرس. إكمال المهمّة ليس إتقانًا حتى يعتمده المعلّم.`)}

/* ------- writing: attempt 1 → analysis + feedback → rewrite → attempt 2 → improvement → teacher ------- */
const CONN=['ثمّ','ثم','لكنّ','لكن','لذلك','لذا','إضافةً','بالإضافة','كما','إذ','لأنّ','لأن','حيث','أخيرًا','أوّلًا','ثانيًا','فضلًا','علاوة','بينما','بل','أيضًا','مثلًا','نتيجة','هكذا','عندئذ','بعد','قبل'];
const STOP=new Set('في من على إلى عن أن إن ما لا هذا هذه التي الذي ذلك كان قد هو هي مع كل كما ثم أو لم لن بل ولا وفي ومن'.split(' '));
function wstats(x){const t=(x||'').trim(),w=t.match(/[\u0600-\u06FF]+/g)||[],paras=t.split(/\n+/).filter(p=>p.trim()).length,sents=Math.max(1,t.split(/[.!؟?]+/).filter(s=>s.trim()).length),
 conn=w.filter(v=>CONN.includes(v)||CONN.includes(v.replace(/^و/,''))).length+(t.match(/في الختام|من ناحية|على سبيل المثال|في حين|في المقابل/g)||[]).length,punc=(t.match(/[،.؛:!؟«»]/g)||[]).length,
 freq={};w.forEach(v=>{const k=v.replace(/^(وال|ال|و)/,'');if(k.length>2&&!STOP.has(v))freq[k]=(freq[k]||0)+1});
 const rep=Object.entries(freq).filter(([k,n])=>n>=4).sort((a,b)=>b[1]-a[1]).slice(0,3),longS=t.split(/[.!؟?\n]+/).find(s=>(s.match(/\S+/g)||[]).length>35&&!/،/.test(s)),ev=(t.match(/«|قال|يقول|مثل|مثلًا|على سبيل/g)||[]).length,uniq=new Set(w).size;
 return{w:w.length,paras,sents,conn,punc,rep,longS,ev,div:w.length?Math.round(100*uniq/w.length):0}}
function wfeedback(m,tgt){const g=[],b=[];
 (m.w>=tgt?g:b).push(m.w>=tgt?`الطول مناسب (${m.w} كلمة).`:`النصّ قصير (${m.w} كلمة)؛ المطلوب ${tgt} كلمة على الأقلّ. وسّع الفكرة المحورية بمثال أو شاهد.`);
 (m.paras>=3?g:b).push(m.paras>=3?`النصّ منظّم في ${m.paras} فقرات.`:`النصّ في ${m.paras} فقرة؛ قسّمه إلى مقدّمة وعرض وخاتمة.`);
 (m.conn>=Math.max(3,m.sents/3)?g:b).push(m.conn>=Math.max(3,m.sents/3)?`استعملت أدوات ربط كافية (${m.conn}).`:`أدوات الربط قليلة (${m.conn}). جرّب: ثمّ، لذلك، في المقابل، علاوة على ذلك.`);
 (m.punc>=m.sents?g:b).push(m.punc>=m.sents?'علامات الترقيم حاضرة.':'علامات الترقيم قليلة؛ ضع الفاصلة بين الجمل المتعاطفة والنقطة في نهاية الفكرة.');
 if(m.longS)b.push(`جملة طويلة بلا ترقيم تبدأ بـ«${m.longS.trim().split(/\s+/).slice(0,6).join(' ')}…»؛ قسّمها.`);
 if(m.rep.length)b.push(`تكرّرت كلمات: ${m.rep.map(([k,n])=>'«'+k+'» ('+n+')').join('، ')}؛ استعمل مرادفات أو ضمائر.`);
 (m.ev?g:b).push(m.ev?'دعمت كلامك بشاهد أو مثال.':'لا يوجد شاهد أو مثال؛ أضف دليلًا من النصّ أو من الواقع.');
 return{g,b}}
function writeView(s){curS=s;const st=sk(curL,s.id),W=st.w||(st.w={}),T_=s.task,tgt=GRADE<=8?100:GRADE<=10?150:200,sb=perfSub(st);
 const step=W.t2?3:W.t1?2:1;
 const fbHTML=m=>{const f=wfeedback(m,tgt);return`<div class="fbx"><h4>تحليل المحاولة</h4><p style="margin:0 0 4px"><b>نقاط القوّة</b></p><ul>${f.g.map(x=>`<li>${esc(x)}</li>`).join('')||'<li>—</li>'}</ul><p style="margin:6px 0 4px"><b>ما يحتاج إلى تحسين (مع موضعه)</b></p><ul>${f.b.map(x=>`<li>${esc(x)}</li>`).join('')||'<li>لا ملاحظات آليّة؛ راجع معايير التصحيح.</li>'}</ul><p style="font-size:12.5px;color:var(--mute);margin:4px 0 0">تحليل آليّ للبنية والربط والترقيم والتكرار؛ الحكم على الأفكار والسلامة النحوية للمعلّم.</p></div>`};
 let body='';
 if(step===1)body=`<div class="sec">المحاولة الأولى</div><textarea class="wr" id="wtx" placeholder="اكتب هنا…">${esc(W.d1||'')}</textarea><p class="wc" id="wwc"></p><div class="acts"><button class="go" id="wa1">حلّل محاولتي الأولى</button></div>`;
 if(step===2){const m1=wstats(W.t1);body=`<div class="sec">محاولتك الأولى</div><div class="txt" style="white-space:pre-wrap">${esc(W.t1)}</div>${fbHTML(m1)}
  <div class="sec">قيّم نصّك بمعايير التصحيح</div><div class="rub">${T_.r.map((c,k)=>`<label><input type="checkbox" data-wrub="${k}"><span>${esc(c)}</span></label>`).join('')}</div>
  <div class="sec">المحاولة الثانية: أعد الكتابة بنفسك مستفيدًا من الملاحظات</div><textarea class="wr" id="wtx">${esc(W.d2||W.t1)}</textarea><p class="wc" id="wwc"></p><div class="acts"><button class="go" id="wa2">سلّم المحاولة الثانية</button></div>`}
 if(step===3){const m1=wstats(W.t1),m2=wstats(W.t2),row=(l,a,b,up=true)=>`<tr><td>${l}</td><td>${a}</td><td>${b}</td><td>${b===a?'=':(b>a)===up?'▲ تحسّن':'▼'}</td></tr>`;
  body=`<div class="banner"><p><b>سُلّمت المحاولتان إلى معلّمك.</b> ${sb?'الحالة: '+esc(cls(curL,s.id))+(sb.fb?' · ملاحظة المعلّم: '+esc(sb.fb):''):''}</p></div>
  <div class="sec">قياس التحسّن بين المحاولتين</div><table class="lxtbl"><tr><th>المؤشّر</th><th>الأولى</th><th>الثانية</th><th>التغيّر</th></tr>${row('عدد الكلمات',m1.w,m2.w)}${row('الفقرات',m1.paras,m2.paras)}${row('أدوات الربط',m1.conn,m2.conn)}${row('علامات الترقيم',m1.punc,m2.punc)}${row('الشواهد والأمثلة',m1.ev,m2.ev)}${row('تنوّع المفردات %',m1.div,m2.div)}${row('كلمات مكرّرة بكثرة',m1.rep.length,m2.rep.length,false)}</table>
  ${T_.m?`<details><summary><b>نموذج للاسترشاد (يظهر بعد محاولتيك)</b></summary><p style="white-space:pre-wrap">${esc(T_.m)}</p></details>`:''}
  <div class="acts"><button class="ghost" id="wredo">محاولة جديدة</button> <button class="ghost" data-lxhome="1">عجلة الدرس</button></div>`}
 $('lesson').innerHTML=`<div class="lhead"><button class="ghost" data-lxhome="1">→ عجلة الدرس</button><span class="chip" style="background:${col(s)}">${esc(nm(s))}</span><strong>مهمّة كتابة بمحاولتين · ${['','الأولى','الثانية','النتيجة'][step]}</strong></div>
 <div class="q">${esc(T_.q)}</div><p style="font-size:13.5px;color:var(--mute)">الطول المقترح: ${tgt} كلمة على الأقلّ. ${X_().base.write?'':'<b>أوّل محاولة لك في الصفّ هي خطّ الأساس لمهارة الكتابة.</b>'} لا تُعرض إجابة نموذجية قبل أن تكتب محاولتيك.</p>${body}`;
 const ta=$('wtx');if(ta){const up=()=>{$('wwc').textContent=wstats(ta.value).w+' كلمة';W[step===1?'d1':'d2']=ta.value};ta.addEventListener('input',up);up()}}
function wAct(a){const s=curS,st=sk(curL,s.id),W=st.w||(st.w={});const v=($('wtx')||{}).value||'';
 if(a===1){if(wstats(v).w<20){$('wwc').textContent='اكتب 20 كلمة على الأقلّ قبل التحليل.';return}W.t1=v;W.t2=null;if(!X_().base.write)X_().base.write={lvl:0,pct:0,w:wstats(v).w,t:Date.now(),les:curL,self:true};xsave();logEv('lx:write1',curL,true);writeView(s);return}
 if(a===2){if(wstats(v).w<20){$('wwc').textContent='المحاولة الثانية قصيرة جدًّا.';return}W.t2=v;const self=[...document.querySelectorAll('[data-wrub]')].map(x=>x.checked);
  const all=subs(),sub={id:Date.now(),who:'me',name:'أنت (هذا الجهاز)',skill:curL,prompt:'كتابة بمحاولتين: '+s.task.q,text:'المحاولة الثانية:\n'+W.t2+'\n\n— المحاولة الأولى —\n'+W.t1,self,rub:s.task.r,t:Date.now(),status:'pending'};
  all.unshift(sub);setSubs(all.slice(0,60));st.sub=sub.id;st.ever=true;xsave();logEv('lx:write2',curL,true);lessonCheck();writeView(s);return}
 if(a===3){W.t1=null;W.t2=null;W.d1='';W.d2='';xsave();writeView(s)}}

/* ------- events (capture phase: every book lesson opens its skills wheel) ------- */
document.addEventListener('click',e=>{const g=s=>e.target.closest&&e.target.closest(s);let b;
 if((b=g('[data-go]')||g('[data-start]'))&&LX[b.dataset.go||b.dataset.start]&&!g('#lesson')&&!g('#teach')){if(b.dataset.start&&kcDue())return;e.stopImmediatePropagation();e.preventDefault();openLesson(b.dataset.go||b.dataset.start);return}
 if(b=g('[data-tkgo]')){e.stopImmediatePropagation();e.preventDefault();startTK(b.dataset.tkgo);return}
 if($('lesson').hidden)return;
 if(b=g('#lxouter [data-start]')){e.stopImmediatePropagation();const id=b.dataset.start;if(kcDue()){show('home');draw();return}openLesson(id);return}
 if(b=g('#lxouter [data-id]')){e.stopImmediatePropagation();sel=S.find(x=>x.id===b.dataset.id);selSub=b.dataset.sub||null;show('home');draw();return}
 if(g('[data-lxback]')){e.stopImmediatePropagation();show('home');draw();return}
 if(g('[data-lxhome]')){e.stopImmediatePropagation();if(XMR&&XMR.state==='recording')XMR.stop();clearInterval(TH);drawLesson();return}
 if(b=g('[data-kcgo]')){e.stopImmediatePropagation();startKC(skObj(curL,b.dataset.kcgo));return}
 if(b=g('[data-lxs]')){e.stopImmediatePropagation();openSkill(b.dataset.lxs);return}
 if((b=g('[data-say]'))&&Q&&Q.mode==='kc'){const k=b.dataset.say,n=(Q.plays[k]||0)+1;if(n>2){e.stopImmediatePropagation();const st=b.closest('.aud').querySelector('.austat');if(st)st.textContent='استمعت مرّتين؛ هذا هو الحدّ في الفحص.';return}Q.plays[k]=n;return}
 if(Q&&Q.state==='ask'){
  if(b=g('[data-xo]')){e.stopImmediatePropagation();Q.ans=+b.dataset.xo;document.querySelectorAll('[data-xo]').forEach((x,k)=>{x.classList.toggle('sel',k===Q.ans);x.setAttribute('aria-checked',k===Q.ans)});ready_();return}
  if(b=g('[data-xm]')){e.stopImmediatePropagation();const k=+b.dataset.xm;Q.ms.has(k)?Q.ms.delete(k):Q.ms.add(k);b.classList.toggle('sel',Q.ms.has(k));b.setAttribute('aria-checked',Q.ms.has(k));b.querySelector('b').textContent=Q.ms.has(k)?'☑':'☐';ready_();return}
  if(b=g('[data-tf]')){e.stopImmediatePropagation();Q.tf=+b.dataset.tf;document.querySelectorAll('[data-tf]').forEach(x=>x.classList.toggle('sel',x===b));ready_();return}
  if(b=g('[data-tr]')){e.stopImmediatePropagation();Q.tr=+b.dataset.tr;document.querySelectorAll('[data-tr]').forEach(x=>x.classList.toggle('sel',x===b));ready_();return}
  if(b=g('[data-od]')){e.stopImmediatePropagation();const k=+b.dataset.od;if(!Q.ordSeq.includes(k))Q.ordSeq.push(k);drawOrd();return}
  if(g('#ordr')){e.stopImmediatePropagation();Q.ordSeq=[];drawOrd();return}
  if(b=g('[data-ln]')){e.stopImmediatePropagation();Q.ans=+b.dataset.ln;document.querySelectorAll('[data-ln]').forEach(x=>x.classList.toggle('sel',x===b));if($('evp'))$('evp').textContent='اخترت: البيت '+(Q.ans+1);ready_();return}
  if(g('#xhint')){e.stopImmediatePropagation();Q.hint=true;$('xhintb').hidden=false;g('#xhint').disabled=true;return}
 }
 if(g('#xchk')){e.stopImmediatePropagation();xcheck(false);return}
 if(g('#xidk')){e.stopImmediatePropagation();xcheck(true);return}
 if(b=g('[data-sp]')){e.stopImmediatePropagation();spChoose(+b.dataset.sp);return}
 if(g('#thkskip')){e.stopImmediatePropagation();thinkEnd();return}
 if(g('#xrec')){e.stopImmediatePropagation();xToggleRec();return}
 if(g('#xsub')){e.stopImmediatePropagation();xSubmit();return}
 if(g('#wa1')){e.stopImmediatePropagation();wAct(1);return}if(g('#wa2')){e.stopImmediatePropagation();wAct(2);return}if(g('#wredo')){e.stopImmediatePropagation();wAct(3);return}
},true);
document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('#lesson')){if(e.target.dataset.mt!=null&&Q)ready_();if(e.target.dataset.xrub!=null)spReady()}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('#lesson .lxs,#lesson [data-ln]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
window.LXdebug={state:()=>X_(),KC:()=>KC,AU:()=>AU,reset:()=>{U.lx={base:{},les:{}};xsave()},due:(id,k)=>{const st=sk(id,k);if(st.rv)st.rv.due=0;xsave()}};
})();
