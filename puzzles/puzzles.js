// Puzzle makers. The app's levels run 1-8. Inside each maker L is that level minus 2, so -1 and 0 are the gentle
// early Year 2 levels and 1-6 are the harder ones. Each takes (L, random source) and returns a plain description that app.js draws and runs.
// tiles: {v,k} where k is n (number), o (sign) or r (rule); inf = can be used more than once. slots: kinds in order.
function rng(seed){let a=seed>>>0;const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const R={i:(a,b)=>a+Math.floor(f()*(b-a+1)),pick:l=>l[Math.floor(f()*l.length)],shuf:l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l}};return R}
const cap=s=>s[0].toUpperCase()+s.slice(1);
const nums=l=>l.map(v=>({v,k:'n'}));
// Answer tiles: the right one, likely slips, then near misses.
function opts(R,x,slips=[],n=6){const s=new Set([x]);for(const m of slips)if(s.size<n-1&&m>0&&Number.isInteger(m))s.add(m);
  for(const d of R.shuf([1,-1,2,-2,3,-3,4,5,10]))if(s.size<n&&x+d>0)s.add(x+d);return nums(R.shuf([...s]))}

const SH={tri:'<path d="M20 3 38 36H2Z" fill="#cf3327"/>',cir:'<circle cx="20" cy="20" r="17" fill="#0f5e66"/>',sq:'<rect x="4" y="4" width="32" height="32" rx="4" fill="#e59a00"/>'};
const shp=s=>`<svg class="shp" viewBox="0 0 40 40" role="img" aria-label="${{tri:'triangle',cir:'circle',sq:'square'}[s]}">${SH[s]}</svg>`;
const IT={berry:'<circle cx="20" cy="23" r="14" fill="#c72c48"/><circle cx="15" cy="18" r="4" fill="#ee7f92"/><path d="M20 11c-6-1-9-4-9-7 5 0 8 2 9 5 1-3 4-5 9-5 0 3-3 6-9 7Z" fill="#2f7d3b"/>',
  shell:'<path d="M20 36 4 18C5 8 12 4 20 4s15 4 16 14Z" fill="#f2a08a"/><path d="M20 35V5M20 35 11 7M20 35 29 7M20 35 5 15M20 35 35 15" stroke="#b9553d" stroke-width="2" fill="none"/>',
  egg:'<ellipse cx="20" cy="22" rx="13" ry="16" fill="#8ed0c6"/><circle cx="15" cy="16" r="3" fill="#0f5e66"/><circle cx="25" cy="21" r="3.5" fill="#0f5e66"/><circle cx="16" cy="29" r="3" fill="#0f5e66"/>'};
const ic=t=>`<svg class="ic" viewBox="0 0 40 40" aria-hidden="true">${IT[t]}</svg>`;
const pl={berry:'berries',shell:'shells',egg:'eggs'};
const grp=(t,n)=>`<span class="grp" role="img" aria-label="${n} ${pl[t]}">${ic(t).repeat(n)}</span>`;
// Bar picture: each row is a list of [size, label, colour class].
function bars(rows){const m=Math.max(...rows.map(r=>r.reduce((a,b)=>a+b[0],0)));return `<div class="bars">${rows.map(r=>`<div>${r.map(([w,l,c])=>`<i class="${c||''}" style="width:${Math.max(9,w/m*100)}%">${l}</i>`).join('')}</div>`).join('')}</div>`}

const TY={scale:'Balance scales',build:'Number builder',pattern:'Pattern breaker',share:'Share and group',story:'Story mysteries'};
const MAKE={

scale(L,R){
  const two=(l,r,x,slips,why,h1,h2,p)=>({prompt:p||'Make both sides weigh the same. Which number goes in the gap?',left:l,right:r,tiles:opts(R,x,slips),slots:['n'],x,why,hints:[h1,h2]});
  if(L<1){const a=L<0?R.i(1,6):R.i(3,8),x=L<0?R.i(1,Math.min(5,10-a)):R.i(2,6),b=a+x,g=L<0?[a,'+','_']:['_','+',a];return two(g,[b],x,[b],`${a} and ${x} make ${b}, so both sides weigh ${b}.`,
    {t:`Start at ${a}. Count on until you get to ${b}. How many did you count?`},{t:'The two bars are the same length. What fits in the gap?',p:bars([[[b,b]],[[a,a],[x,'?','q']]])})}
  if(L===1){const a=R.i(3,9),x=R.i(3,9),b=a+x;return two([a,'+','_'],[b],x,[b,b+a],`${a} + ${x} = ${b}, so both sides weigh ${b}.`,
    {t:`Start at ${a}. How many more steps to get to ${b}?`},{t:`The two bars are the same length. What fits in the gap?`,p:bars([[[b,b]],[[a,a],[x,'?','q']]])})}
  if(L===2){let a,b,c,x;do{b=R.i(3,9);c=R.i(3,9);a=R.i(3,9);x=b+c-a}while(x<2||a===b||a===c||x>12);const s=b+c;return two([a,'+','_'],[b,'+',c],x,[s,s+a,b,c],`${a} + ${x} = ${s} and ${b} + ${c} = ${s}. Both sides match.`,
    {t:`Work out the side with no gap first. ${b} + ${c} = ${s}. The other side has to weigh ${s} too.`},{t:`Both bars are ${s} long. What fits next to ${a}?`,p:bars([[[b,b],[c,c,'w']],[[a,a],[x,'?','q']]])})}
  if(L===3){const d=R.pick([1,2,3,-1,-2]),b=R.i(2,5)*10,a=b-d,c=R.i(12,28),x=c+d,m=Math.abs(d),w=d>0?'more':'less';return two([a,'+','_'],[b,'+',c],x,[c,c-d,b+c],`${b} is ${m} ${w} than ${a}, so the gap is ${m} ${w} than ${c}. That makes ${x}.`,
    {t:`You don't have to add it all up. Look at ${a} and ${b}. How far apart are they?`},{t:`${b} is ${m} ${w} than ${a}. So the gap has to be ${m} ${w} than ${c}.`,p:bars([[[b,b],[c,c,'w']],[[a,a],[x,'?','q']]])})}
  if(L===4){const b=R.i(3,9),c=R.i(4,9),s=b+c,x=R.i(4,12),a=s+x;return two([a,'−','_'],[b,'+',c],x,[s,a+s,a-b,a-c],`${b} + ${c} = ${s} and ${a} − ${x} = ${s}. Both sides match.`,
    {t:`${b} + ${c} = ${s}. So what do you take away from ${a} to leave ${s}?`},{t:`${a} is the whole bar. ${s} has to be left.`,p:bars([[[a,a]],[[s,s],[x,'?','q']]])})}
  if(L===5||R.i(0,1)){const a=R.i(3,9);let b,c;do{b=R.i(2,10)}while(b===a);do{c=R.i(2,10)}while(c===a||c===b);
    const n=L===5?2:3,cl=[[Array(n).fill('tri'),n*a],[['tri','cir'],a+b]],h=[{t:`Start with the scale that has only triangles. ${n} of them weigh ${n*a}. So what does one weigh?`}];
    let q='cir',x=b;if(L===6){cl.push([['cir','sq'],b+c]);q='sq';x=c}
    h.push({t:`One triangle weighs ${a}. Put ${a} in place of the triangle on the next scale.`,p:bars([[[a+b,a+b]],[[a,a],[b,'?','q']]])});
    return{prompt:`These scales all balance. What does one ${q==='cir'?'circle':'square'} weigh?`,clues:cl,left:[q],right:['_'],lv:x,tiles:opts(R,x,[a,a+b,n*a,b,c]),slots:['n'],x,hints:h,
      why:`One triangle is ${a}, so a circle is ${a+b} − ${a} = ${b}.`+(L===6?` Then a square is ${b+c} − ${b} = ${c}.`:'')}}
  let p,q,r;do{p=R.i(2,6);q=R.i(2,6);r=R.i(2,10)}while(p===q||q*r%p||q*r/p<2||q*r/p>12||q*r/p===q);const x=q*r/p,s=q*r;
  return two([p,'×','_'],[q,'×',r],x,[r,s,s-p],`${q} × ${r} = ${s} and ${p} × ${x} = ${s}. Both sides match.`,
    {t:`${q} × ${r} means ${q} groups of ${r}. How much is that?`},{t:`Both sides are ${s}. Now ${s} is split into ${p} equal parts. How big is each part?`,p:bars([Array(q).fill([r,r]),Array(p).fill([x,'?','q'])])})
},

build(L,R){
  let vals,frame,T,signs=[{v:'+',k:'o',inf:1},{v:'−',k:'o',inf:1}],tiles,slots,p,inf=0,pickd;
  const set=(n,a,b)=>{const s=new Set();while(s.size<n)s.add(R.i(a,b));return[...s]};
  if(L<=2){const n=Math.max(2,L+1),[lo,hi,mx]=L<0?[5,10,7]:L<1?[8,14,9]:L===1?[9,20,12]:[16,32,15];do{vals=set(L<1?4:L+4,L<0?1:2,mx);pickd=vals.slice(0,n);T=pickd.reduce((a,b)=>a+b)}while(T<lo||T>hi||vals.includes(T));
    slots=Array(n).fill('n');frame='sum';tiles=nums(R.shuf(vals));p=`Make ${T}. You can use each number once.`}
  else if(L===4){const n=R.i(4,6);do{pickd=Array.from({length:n},()=>R.pick([10,10,5,5,2,1]));T=pickd.reduce((a,b)=>a+b)}while(T<16||T>46||new Set(pickd).size<2);
    slots=Array(n).fill('n');frame='sum';tiles=nums([10,5,2,1]).map(t=>({...t,inf:1}));p=`Make ${T} with exactly ${n} tiles. You can use a number more than once.`}
  else if(L===6){do{vals=set(5,2,9);const[a,b,c]=vals,m=R.pick([1,-1]);T=a*b+m*c;pickd=[a,b,c,m]}while(T<10||T>60);
    slots=['n','n','o','n'];frame='mul';tiles=[...nums(R.shuf(vals)),...signs];p=`Make ${T}. Do the times part first, then add or take away.`}
  else{const lo=L===3?2:8,hi=L===3?15:35;do{vals=set(5,lo,hi);const[a,b,c]=vals,m=R.pick([[1,-1],[-1,1],[-1,-1]]);T=a+m[0]*b+m[1]*c;pickd=[a,b,c,...m];if(a+m[0]*b<0)T=-1}while(T<3||T>(L===3?20:50)||vals.includes(T));
    slots=['n','o','n','o','n'];frame='mix';tiles=[...nums(R.shuf(vals)),...signs];p=`Make ${T}. Pick three numbers, and choose plus or minus.`}
  const val=v=>frame==='sum'?v.reduce((a,b)=>a+b,0):frame==='mul'?v[0]*v[1]+(v[2]==='+'?1:-1)*v[3]:v[0]+(v[1]==='+'?1:-1)*v[2]+(v[3]==='+'?1:-1)*v[4];
  const key=v=>frame==='sum'?[...v].sort((a,b)=>a-b).join():frame==='mul'?[v[0],v[1]].sort((a,b)=>a-b)+v[2]+v[3]:[v[0],(v[1]==='+'?1:-1)*v[2],(v[3]==='+'?1:-1)*v[4]].sort((a,b)=>a-b).join();
  const ways=new Set();(function go(f){if(f.length===slots.length){const v=f.map(i=>tiles[i].v);if(val(v)===T)ways.add(key(v));return}
    tiles.forEach((t,i)=>{if(t.k===slots[f.length]&&(t.inf||!f.includes(i)))go([...f,i])})})([]);
  const sg=m=>m>0?'+':'−';let fv,h;
  if(frame==='sum'){fv=[...pickd].sort((a,b)=>b-a);const f=fv[0],r=T-f;h=[{t:`Try starting with ${f}. How much more do you need to get to ${T}?`,p:bars([[[T,T]],[[f,f],[r,'?','q']]])}];
    const l=fv.at(-1),k=T-l;h.push(fv.length===2?{t:`${T} − ${f} = ${r}. Can you find that tile?`}:{t:`One way uses ${fv.slice(0,-1).join(' and ')}. That makes ${k}. What is missing?`,p:bars([[[T,T]],[...fv.slice(0,-1).map((v,i)=>[v,v,i%2?'w':'']),[l,'?','q']]])})}
  else if(frame==='mul'){const[a,b,c,m]=pickd;fv=[a,b,sg(m),c];h=[{t:`Which two numbers multiply to get close to ${T}? Try ${a} × ${b}.`},{t:`${a} × ${b} = ${a*b}. That is ${a} rows of ${b}. How do you get from ${a*b} to ${T}?`,p:`<div class="bars">${`<div>${`<i style="width:9%;height:22px"></i>`.repeat(b)}</div>`.repeat(a)}</div>`}]}
  else{const[a,b,c,m,n]=pickd,s=a+m*b;fv=[a,sg(m),b,sg(n),c];h=[{t:`A minus can help here. Try starting with ${a}.`},{t:`${a} ${sg(m)} ${b} = ${s}. How can you get from ${s} to ${T}?`}]}
  const str=v=>frame==='sum'?v.join(' + '):frame==='mul'?`${v[0]} × ${v[1]} ${v[2]} ${v[3]}`:v.join(' ');
  return{prompt:p,T,frame,tiles,slots,val,key,str,ways:ways.size,fv,hints:h,why:`${str(fv)} = ${T}.`}
},

pattern(L,R){
  const add=d=>({t:d>0?`Add ${d} each time`:`Take away ${-d} each time`,s:(d>0?'+ ':'− ')+Math.abs(d),f:s=>s.at(-1)+d,d}),
    alt=(a,b)=>({t:`${a>0?'Add':'Take away'} ${Math.abs(a)}, then ${b>0?'add':'take away'} ${Math.abs(b)}, over and over`,s:`${a>0?'+':'−'} ${Math.abs(a)} then ${b>0?'+':'−'} ${Math.abs(b)}`,f:s=>s.at(-1)+(s.length%2?a:b),d:0}),
    dbl={t:'Double each time',s:'double',f:s=>s.at(-1)*2,d:0},dp={t:'Double, then add 1, each time',s:'double, add 1',f:s=>s.at(-1)*2+1,d:0},dm={t:'Double, then take away 1, each time',s:'double, take 1',f:s=>s.at(-1)*2-1,d:0},
    gr=k=>({t:`The jumps grow: add ${k}, then ${2*k}, then ${3*k}`,s:`+ ${k}, + ${2*k}, + ${3*k}`,f:s=>s.at(-1)+k*s.length,d:0});
  const F=[[add(1),add(2)],[add(2),add(5),add(10)],[add(2),add(5),add(10)],[add(3),add(4),add(-2)],[add(-3),add(-4),add(9),add(6)],[dbl,gr(1),add(-5),add(11)],[alt(5,-2),alt(10,-3),alt(4,-1),alt(2,5)],[gr(2),dp,dm,alt(-3,8)]],
    O=[[add(1),add(2),add(10)],[add(1),add(2),add(5),add(10)],[add(2),add(5),add(10),add(1)],[add(3),add(4),add(5),add(-2)],[add(9),add(-3),add(-4),add(6)],[dbl,gr(1),add(7),add(11)],[alt(5,-2),alt(10,-1),alt(3,2),alt(4,-3)],[dp,dm,gr(2),alt(1,10)]];
  const run=(r,a,n)=>{const s=[a];while(s.length<n)s.push(r.f(s));return s},n=L>4?7:L<1?5:6;
  let rule,seq,w,bad,amb;
  do{rule=R.pick(F[L+1]);const dd=[dbl,dp,dm].includes(rule),a=dd?(rule===dm?R.i(2,4):R.i(1,3)):rule.d<0?-rule.d*n+R.i(0,12):L<0?(rule.d===2?2*R.i(1,4):R.i(1,12)):L<1?rule.d*R.i(1,rule.d===2?6:3):R.i(1,L<3?9:16);seq=run(rule,a,n);w=R.i(2,n-2);bad=seq[w]+R.pick([1,-1,2,-2]);
    const sh=seq.map((v,i)=>i===w?bad:v);amb=bad<0||seq.some(v=>v<0)||sh.filter(v=>v===bad).length>1;
    // Never show a row that could be mended a different way.
    if(!amb)for(const r of F.flat())for(let a=0;a<100&&!amb;a++){const s=run(r,a,n),df=s.map((v,i)=>v!==sh[i]?i:-1).filter(i=>i>=0);if(df.length<=1&&df[0]!==w)amb=true}
  }while(amb);
  const jump=(s,i)=>s[i]-s[i-1]>=0?`+${s[i]-s[i-1]}`:`−${s[i-1]-s[i]}`,js=(s,m)=>`<div class="pic" style="font-size:22px">${s.map((v,i)=>i<m?(i?`<small style="color:#b0281d">${jump(s,i)}</small>`:'')+`<span>${v}</span>`:'').join(' ')}</div>`;
  const own=R.shuf(O[L+1]),sm=L>3,starts=[...new Set(Array.from({length:12},()=>sm?R.i(2,9):L<1?R.i(1,10):R.i(3,12)))].slice(0,3);if(L<1)starts.push(20);else if(!sm)starts.push(R.i(20,25),R.i(26,34));
  return{prompt:'One stone broke the pattern. Tap the stone that is wrong.',rule,seq,w,bad,shown:seq.map((v,i)=>i===w?bad:v),tiles:[],slots:[],
    fix:opts(R,seq[w],[bad,2*seq[w-1]-seq[w-2]]),hints:w>2?[{t:`Look at the jumps between the stones. This is how the row starts.`,p:js(seq,3)},{t:`The rule is: ${rule.t.toLowerCase()}. Follow it along the row.`,p:js(seq,w)}]:[{t:`Look at the jumps at the other end of the row, from ${seq[w+1]} to ${seq[w+2]}. Then work back.`},{t:`The rule is: ${rule.t.toLowerCase()}. Follow it from ${seq[0]}.`}],
    why:`${rule.t}. The stone should be ${seq[w]}, not ${bad}.`,own,starts:nums(starts),run,js}
},

share(L,R){
  const it=R.pick(['berry','shell','egg']),s=pl[it];
  const pk=l=>l.map(n=>`<span class="grp" style="min-width:52px;min-height:44px">${n>0?ic(it).repeat(n):n<0?'?':''}</span>`).join('');
  const P=(o)=>({it,tiles:[],slots:[],...o,pic:o.pic&&`<div class="pic">${pk(o.pic)}</div>`,hints:o.hints.map(h=>({t:h.t,p:h.g&&`<div class="pic">${pk(h.g)}</div>`}))});
  if(L<=1){const p=L<0?2:L<1?R.i(3,4):R.i(2,4),e=L<0?R.i(2,5):L<1?R.i(2,3):R.i(3,5),n=p*e;return P({prompt:`Share ${n} ${s} fairly onto ${p} plates. Use them all.`,n,plates:p,need:{each:e,left:0,p},pic:Array(p).fill(e),why:`${n} shared onto ${p} plates is ${e} on each. ${p} groups of ${e} make ${n}.`,
    hints:[{t:'Put one on every plate. Then go around again until they are all gone.'},e>2?{t:`Here is a smaller one. ${p*2} shared onto ${p} plates is 2 on each. Now try ${n}.`,g:Array(p).fill(2)}:{t:`After going around once, every plate has 1. Now go around again.`,g:Array(p).fill(1)}]})}
  if(L===2){let g,k;do{g=R.i(2,6);k=R.i(3,6)}while(g*k>24||g===k);const n=g*k;return P({prompt:`Put ${n} ${s} into bags of ${g}. How many bags will you need?`,n,plates:1,adj:'bag',need:{each:g,left:0,p:k},pic:Array(k).fill(g),why:`${n} makes ${k} bags of ${g}. ${k} × ${g} = ${n}.`,
    hints:[{t:`Fill one bag with ${g}. Then add another bag and fill that one.`},{t:`Count up in ${g}s until you reach ${n}. Each count is one bag.`,g:[g,g]}]})}
  if(L===3){const p=R.i(3,5),e=R.i(2,4),r=R.i(1,p-1),n=p*e+r;return P({prompt:`Share ${n} ${s} fairly onto ${p} plates. Leave behind any that won't share.`,n,plates:p,need:{each:e,left:r,p},pic:[...Array(p).fill(e)],why:`${e} on each plate uses ${p*e}, and ${r} ${r===1?'is':'are'} left over.`,
    hints:[{t:'Every plate must have the same number. Stop when there are not enough for one more each.'},{t:`Here is a smaller one. 7 shared onto 3 plates is 2 on each, with 1 left over.`,g:[2,2,2]}]})}
  const ans=(o,x,sl)=>P({plates:2,adj:'plate',tiles:opts(R,x,sl),slots:['n'],x,...o});
  const fr={2:'half',3:'third',4:'quarter',5:'fifth',8:'eighth'};
  if(L===4){const d=R.pick([2,4,4,3,8]),e=d===8?R.i(2,3):R.i(2,d===2?10:6),n=d*e;return ans({prompt:`What is one ${fr[d]} of ${n}? Use the ${s} and plates to help you.`,n,pic:Array(d).fill(e),why:`${n} in ${d} equal parts is ${e} in each part. One ${fr[d]} of ${n} is ${e}.`,
    hints:[{t:`One ${fr[d]} means ${d} equal parts, and you take one part. How many plates do you need?`},{t:`Use ${d} plates and share fairly. Then count just one plate.`,g:[-1,...Array(d-1).fill(0)]}]},e,[n-d,d,n-e,n/2])}
  if(L===5&&R.i(0,1)){const g=R.i(3,6);let n;do{n=R.i(11,24)}while(n%g===0);const x=Math.ceil(n/g),f=x-1;return ans({prompt:`A box holds ${g} ${s}. How many boxes do you need to pack all ${n}?`,adj:'box',n,pic:[...Array(f).fill(g),n-f*g],why:`${f} full boxes hold ${f*g}. The other ${n-f*g} still need a box, so that makes ${x}.`,
    hints:[{t:`Fill boxes with ${g} in each. What happens to the ones left at the end?`},{t:`${f} boxes hold ${f*g}. Are all ${n} packed yet?`,g:Array(f).fill(g)}]},x,[f,n-g,n%g])}
  if(L===5){const a=R.i(2,4),e=R.i(2,6);let b;do{b=R.i(3,6)}while(b<=a);const n=a*e;return ans({prompt:`${a} bags hold ${n} ${s}, with the same number in each. How many ${s} would ${b} bags hold?`,adj:'bag',n,pic:Array(b).fill(e),why:`One bag holds ${e}. So ${b} bags hold ${b} × ${e} = ${b*e}.`,
    hints:[{t:`First find out how many are in one bag. Share ${n} into ${a} bags.`},{t:`One bag holds ${e}. Now think about ${b} bags the same.`,g:[e,...Array(b-1).fill(-1)]}]},b*e,[n+b,n+b-a,n+e,e])}
  if(R.i(0,1)){const[k,d]=R.pick([[3,4],[2,3],[2,5],[3,5],[3,8]]),e=R.i(2,d===8?3:Math.min(6,Math.floor(24/d))),n=d*e;return ans({prompt:`What is ${k===2?'two':'three'} ${fr[d]}s of ${n}? Use the ${s} and plates to help you.`,n,pic:Array(k).fill(e),why:`One ${fr[d]} of ${n} is ${e}. ${cap(k===2?'two':'three')} of those make ${k*e}.`,
    hints:[{t:`Start with one ${fr[d]}. Share ${n} into ${d} equal parts.`},{t:`One ${fr[d]} is ${e}. You need ${k} of those parts.`,g:[e,...Array(k-1).fill(-1)]}]},k*e,[e,n-k,n/2])}
  const d=R.pick([3,4,5]),e=R.i(2,Math.floor(24/d)),x=d*e;return ans({prompt:`One ${fr[d]} of a pile is ${e} ${s}. How many are in the whole pile? Use these ${s} to help you.`,n:24,pic:Array(d).fill(e),why:`The whole pile is ${d} equal parts of ${e}. ${d} × ${e} = ${x}.`,
    hints:[{t:`One ${fr[d]} is one part out of ${d} equal parts. Put ${e} on a plate to show one part.`},{t:`Every part is the same size. You can see one part here. How big are all ${d}?`,g:[e,...Array(d-1).fill(-1)]}]},x,[e+d,e,x-e,x+e])
},

story(L,R){
  const[A,B]=R.shuf(['Kip','Tansy','Moss','Juno','Wren','Otto']),t=R.pick(['berry','shell']),s=pl[t],v=R.i(0,1),two=L>0&&L<4;
  const S=(clues,q,s1,l1,x,slips,why,h1,h2,p2,pic='')=>({prompt:'Read the clues, then solve the mystery.',clues,q,pic,s1,l1,x,slots:two?['n','n']:['n'],
    tiles:(()=>{const o=opts(R,x,[two?s1:0,...slips,s1],6);if(two&&!o.some(z=>z.v===s1))o.push({v:s1,k:'n'});if(two&&s1===x)o.push({v:x,k:'n'});return o})(),why,hints:[{t:h1},{t:h2,p:p2}]});
  if(L<1){const k=R.i(0,2),lo=L<0,b=lo?R.i(1,4):R.i(3,6),a=lo?R.i(b+1,10-b):R.i(b+2,14),m=a+b,x=a-b;
    if(k===0)return S([`${A} has ${a} ${s}.`,`${A} finds ${b} more.`],`How many ${s} does ${A} have now?`,m,'',m,[a,a-b],`${a} + ${b} = ${m}.`,`Start at ${a} and count on ${b} more.`,'Put the two bars together. How long are they?',bars([[[m,'?','q']],[[a,a],[b,b,'w']]]),grp(t,a)+(lo?'+'+grp(t,b):''));
    if(k===1)return S([`There are ${a} ${s} on a plate.`,`A goat eats ${b} of them.`],`How many ${s} are left?`,x,'',x,[m,a,b],`${a} − ${b} = ${x}.`,`Start at ${a} and count back ${b}.`,`${a} is the whole bar. The goat ate ${b}. What is left?`,bars([[[a,a]],[[x,'?','q'],[b,b,'w']]]),grp(t,a));
    return S([`${A} has ${a} ${s}.`,`${B} has ${b} ${s}.`],`How many more does ${A} have than ${B}?`,x,'',x,[m,a,b],`${a} is ${x} more than ${b}, because ${b} + ${x} = ${a}.`,`Start at ${b}. How many more to get to ${a}?`,'Look at the gap at the end of the shorter bar. How long is it?',bars([[[a,a]],[[b,b,'w'],[x,'?','q']]]),`${A} ${grp(t,a)} ${B} ${grp(t,b)}`)}
  if(L===1&&v){const a=R.i(6,11),b=R.i(3,8),c=R.i(2,7),m=a+b,x=m-c;return S([`${A} picked ${a} ${s}.`,`Then ${A} found ${b} more.`,`A goat ate ${c} of them.`],`How many ${s} are left?`,m,'Before the goat came',x,[a+b+c,a-c],`${a} + ${b} = ${m}, then ${m} − ${c} = ${x}.`,`Take it one clue at a time. How many did ${A} have before the goat came?`,`${A} had ${m}. Then the goat ate ${c}.`,bars([[[m,m]],[[x,'?','q'],[c,c,'w']]]),grp(t,a)+'+'+grp(t,b))}
  if(L===1){const a=R.i(10,16),b=R.i(3,7),c=R.i(2,6),m=a-b,x=m+c;return S([`There were ${a} goats on the hill.`,`${b} of them went home.`,`Then ${c} new goats came.`],'How many goats are on the hill now?',m,'After some went home',x,[a+b+c,a+c],`${a} − ${b} = ${m}, then ${m} + ${c} = ${x}.`,'Take it one clue at a time. How many goats stayed on the hill?',`${m} goats stayed. Then ${c} more came.`,bars([[[m,m],[c,c,'w']],[[x,'?','q']]]))}
  if(L===2){const d=R.i(2,8),a=R.i(9,18),m=v?a+d:a-d,w=v?'more':'fewer',x=a+m;return S([`${A} has ${a} ${s}.`,`${B} has ${d} ${w} than ${A}.`],'How many do they have altogether?',m,`${B} has`,x,[a+d,a-d,x+d,x-d],`${B} has ${m}. Then ${a} + ${m} = ${x}.`,`The clue doesn't tell you how many ${B} has. Work that out first.`,`${B} has ${m}. Now put both bars together.`,bars([[[a,a]],[[m,m,'w']]]),`${A} `+grp(t,a))}
  if(L===3&&v){const g=R.i(3,5),e=R.i(2,5),k=R.i(2,7),m=g*e,x=m+k;return S([`There are ${g} nests.`,`Each nest has ${e} eggs.`,`${k} more eggs are in the grass.`],'How many eggs are there altogether?',m,'In the nests',x,[g+e+k,g+e],`${g} × ${e} = ${m}, then ${m} + ${k} = ${x}.`,`Find how many eggs are in the nests. That is ${g} groups of ${e}.`,`The nests have ${m} eggs. Don't forget the grass.`,bars([[...Array(g).fill([e,e]),[k,k,'w']]]),grp('egg',e).repeat(g))}
  if(L===3){const g=R.i(2,4),e=R.i(3,6),m=g*e,x=(m>=20?30:20)-m,N=m>=20?30:20;return S([`One pie costs $${e}.`,`${A} buys ${g} pies.`,`${A} pays with $${N}.`],`How many dollars does ${A} get back?`,m,'The pies cost',x,[N-e,N-g-e,N-g],`${g} pies cost $${m}. Then ${N} − ${m} = ${x}.`,`How much do all ${g} pies cost?`,`The pies cost $${m} out of $${N}.`,bars([[[N,N]],[[m,m],[x,'?','q']]]))}
  if(L===4&&v){const x=R.i(9,20),c=R.i(3,8),d=R.i(2,9),m=x-c,e=m+d;if(c===d)return MAKE.story(L,R);return S([`${A} had some ${s} in a bag.`,`${A} gave ${c} to ${B}.`,`Then ${A} found ${d} more.`,`Now there are ${e} in the bag.`],`How many ${s} were in the bag at the start?`,m,'',x,[e+c+d,e-c+d,e+d-c,e],`Work backwards. ${e} − ${d} = ${m}, then ${m} + ${c} = ${x}.`,`Start at the end and go backwards. How many were there before ${A} found ${d} more?`,`Before finding ${d}, there were ${m}. That was after giving ${c} away.`,bars([[[x,'?','q']],[[m,m],[c,c,'w']]]))}
  if(L===4){const x=R.i(4,12),d=R.i(2,9),e=2*x+d;return S(['I am thinking of a number.','I double it.',`Then I add ${d}.`,`I get ${e}.`],'What was my number?',2*x,'',x,[e-d,e*2+d,e-2-d],`Work backwards. ${e} − ${d} = ${2*x}, and half of ${2*x} is ${x}.`,`Go backwards from ${e}. What was it before I added ${d}?`,`Before adding ${d} it was ${2*x}. That is two of my number.`,bars([[[e,e]],[[x,'?','q'],[x,'?','q'],[d,d,'w']]]))}
  if(L===5&&v){const x=R.i(4,12),d=R.i(2,8),T=2*x+d;return S([`${A} and ${B} have ${T} ${s} altogether.`,`${A} has ${d} more than ${B}.`],`How many does ${B} have?`,2*x,'',x,[T-d,x+d,Math.floor(T/2),T-2*d],`${T} − ${d} = ${2*x}. Half of that is ${x}. Check it: ${x} + ${x+d} = ${T}.`,`Try a guess for ${B}. Work out ${A}, add them, and see if you get ${T}.`,`Take away the ${d} extra. The other two parts are the same size.`,bars([[[x,'?','q']],[[x,'?','q'],[d,d,'w']]]))}
  if(L===5){const H=R.i(5,9),x=R.i(2,H-2),l=2*H+2*x;return S(['Goats have 4 legs. Birds have 2 legs.',`I can see ${H} heads.`,`I can see ${l} legs.`],'How many goats are there?',2*H,'',x,[H-x,H,l/4],`If all ${H} were birds there would be ${2*H} legs. There are ${l-2*H} extra, and each goat has 2 extra. So ${x} ${x===1?'is a goat':'are goats'}.`,`Pretend all ${H} animals are birds. How many legs would there be?`,`${H} birds have ${2*H} legs. You need ${l-2*H} more. Each time a bird becomes a goat, you get 2 more legs.`,bars([[[l,l+' legs']],[[2*H,2*H],[l-2*H,l-2*H,'w']]]))}
  if(v){let b,e,n;do{b=R.i(2,6);e=R.i(3,8);n=R.i(2,6)}while(b*e%n||n===b||n===e||b*e>36);const m=b*e,x=m/n;return S([`${A} has ${b} boxes.`,`Each box has ${e} eggs.`,`${A} shares all the eggs equally into ${n} nests.`],'How many eggs go in each nest?',m,'',x,[m,m-n,b+e,e],`${b} × ${e} = ${m} eggs. Then ${m} shared into ${n} nests is ${x}.`,`How many eggs are there altogether? That is ${b} groups of ${e}.`,`There are ${m} eggs. Split them into ${n} equal parts.`,bars([[[m,m]],Array(n).fill([x,'?','q'])]))}
  const n=R.i(3,4),e=R.i(4,8),z=R.i(1,Math.min(3,e-2)),k=n*z,m=n*e,x=e-z;return S([`${n} friends each find ${e} ${s}. They put them in one pile.`,`A goat eats ${k} from the pile.`,`The friends share the rest equally.`],'How many does each friend get?',m-k,'',x,[m-k,m,Math.max(1,e-k)],`${n} × ${e} = ${m}. Then ${m} − ${k} = ${m-k}. Shared by ${n}, that is ${x} each.`,`How many were in the pile before the goat came? That is ${n} groups of ${e}.`,`The pile had ${m}. The goat left ${m-k}. Share that by ${n}.`,bars([[[m-k,m-k]],Array(n).fill([x,'?','q'])]))
}};
const makePuzzle=(type,L,seed)=>{const p=MAKE[type](L-2,rng(seed));return Object.assign(p,{type,L,seed})};
if(typeof module!=='undefined')module.exports={makePuzzle,TY};
