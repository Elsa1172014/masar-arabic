/* ---- exam-pattern additions (from MoE Grade 11/12 exam structures): true/false, word meaning, opposites ---- */
/* TF moved to core0.js */
const more={
l4:[TF(1,'«يُنصح بتجنّب القهوة بعد العصر.»',true,'وردت نصيحة صريحة بذلك.','@a4')]};
SK.forEach(s=>{if(more[s.id])s.items.push(...more[s.id])});
