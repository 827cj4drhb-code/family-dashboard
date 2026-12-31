// Puzzle Peak: screens, dragging, hints, levels, the grown-ups page and the optional email after a climb.
{
const $=s=>document.querySelector(s),KEY='puzzle-peak-v1',T=Object.keys(TY),esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const fresh=()=>({v:2,lv:Object.fromEntries(T.map(t=>[t,2])),st:Object.fromEntries(T.map(t=>[t,[0,0,0]])),log:[],climbs:0,last:{},voice:true,ses:null,mail:'',out:[],extra:0});
let S=fresh();try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.lv){S=Object.assign(S,d);
 // Version 2 added two easier levels at the bottom. Start everyone there and renumber old results to match.
 if(!d.v){S.v=2;S.lv=fresh().lv;S.ses=null;S.log.forEach(x=>x.L+=2)}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

/* ---------- voice ---------- */
let vs=[];const lv=()=>{try{vs=speechSynthesis.getVoices()}catch(e){}};lv();try{speechSynthesis.onvoiceschanged=lv}catch(e){}
const spoken=t=>t.replace(/−/g,' take away ').replace(/×/g,' times ').replace(/\+/g,' plus ').replace(/=/g,' equals ').replace(/\$(\d+)/g,'$1 dollars');
function say(t,force){if(!t||!(S.voice||force))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(spoken(t)),v=vs.find(v=>/en[-_]AU/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang));if(v)u.voice=v;u.lang='en-AU';u.rate=.9;speechSynthesis.speak(u)}catch(e){}}
const hush=()=>{try{speechSynthesis.cancel()}catch(e){}};

/* ---------- drawings ---------- */
const drag=(happy)=>`<ellipse cx="60" cy="112" rx="34" ry="5" fill="#0d303833"/>
<path d="M30 70C8 60 4 40 10 30c6 8 14 8 18 6 2 8 8 12 16 14ZM90 70c22-10 26-30 20-40-6 8-14 8-18 6-2 8-8 12-16 14Z" fill="#cf3327"/>
<path d="M34 84c0-22 12-32 26-32s26 10 26 32c0 16-10 26-26 26S34 100 34 84Z" fill="#1f9a8a"/><path d="M44 88c0-14 7-20 16-20s16 6 16 20c0 11-6 17-16 17s-16-6-16-17Z" fill="#ffe3a0"/>
<path d="M47 82h26M46 90h28M49 98h22" stroke="#e9b95a" stroke-width="2.5"/>
<path d="M38 20C34 10 28 8 24 8c2 8 4 14 12 20ZM82 20c4-10 10-12 14-12-2 8-4 14-12 20Z" fill="#ffc94d"/><path d="M54 12l6-10 6 10Z" fill="#cf3327"/>
<path d="M30 38c0-18 13-28 30-28s30 10 30 28c0 15-12 24-30 24S30 53 30 38Z" fill="#26ad9b"/><path d="M42 48c0-7 8-10 18-10s18 3 18 10-8 12-18 12-18-5-18-12Z" fill="#7ad7c6"/>
<circle cx="54" cy="45" r="1.8" fill="#0d3038"/><circle cx="66" cy="45" r="1.8" fill="#0d3038"/>
<circle cx="46" cy="32" r="7" fill="#fff"/><circle cx="74" cy="32" r="7" fill="#fff"/><circle cx="47.500" cy="33" r="4" fill="#0d3038"/><circle cx="72.500" cy="33" r="4" fill="#0d3038"/><circle cx="49" cy="31" r="1.4" fill="#fff"/><circle cx="74" cy="31" r="1.4" fill="#fff"/>
<path d="${happy?'M50 51q10 9 20 0Z':'M53 53q7 3 14 0'}" fill="${happy?'#8d1f16':'none'}" stroke="#0d3038" stroke-width="2" stroke-linecap="round"/><ellipse cx="46" cy="109" rx="9" ry="5" fill="#178374"/><ellipse cx="74" cy="109" rx="9" ry="5" fill="#178374"/>`;
$('#guide').innerHTML=drag();$('#cheer').innerHTML=drag(1);
const CAMPS=[[470,560],[640,500],[540,425],[665,350],[575,270],[612,178]],
 SKY=[['#ffb35c','#ffe9b3','#fff6d6'],['#4db7e0','#d5f1f4','#ffe27a'],['#ef7a5e','#ffd2a1','#fff0c0'],['#3f8fb0','#ffcfae','#fff']];
function mount(){const c=S.climbs%6,pk=Math.floor(S.climbs/6),k=SKY[pk%4],[x,y]=CAMPS[c];
 $('#mount').innerHTML=`<defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="${k[0]}"/><stop offset="1" stop-color="${k[1]}"/></linearGradient><clipPath id="pk"><path d="M300 620 500 330 560 260 612 170 690 290 740 340 930 620Z"/></clipPath></defs>
<rect width="1200" height="620" fill="url(#sk)"/><circle cx="860" cy="210" r="74" fill="${k[2]}"/>
<path d="M0 420 130 300 230 380 380 250 520 400 700 300 860 410 1010 280 1200 420V620H0Z" fill="#0f5e6633"/>
<path d="M0 520 160 390 300 500 420 400 600 520 800 420 960 520 1090 400 1200 490V620H0Z" fill="#0f5e6677"/>
<path d="M300 620 500 330 560 260 612 170 690 290 740 340 930 620Z" fill="#17808a"/><g clip-path="url(#pk)"><path d="M612 170 640 300 610 400 680 500 640 620H960V170Z" fill="#0f5e66"/>
<path d="M540 290 580 270 600 300 625 275 650 310 675 285 710 310 612 150Z" fill="#fff"/><path d="M612 150 625 275 650 310 675 285 715 310Z" fill="#cfe6ea"/></g>
<path d="M${CAMPS.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#ffedc2" stroke-width="7" stroke-dasharray="3 15" stroke-linecap="round" stroke-linejoin="round"/>
${CAMPS.map(([a,b],i)=>`<g transform="translate(${a} ${b})"><ellipse cy="4" rx="17" ry="7" fill="${i<=c?'#ffc94d':'#0a464d'}"/>${i<c||i===5?`<path d="M0 3V-34" stroke="#0d3038" stroke-width="4"/><path d="M2-34 30-25 2-15Z" fill="#cf3327"/>`:''}</g>`).join('')}
<path d="M0 575Q150 520 330 580T700 585T1200 555V620H0Z" fill="#0f5e66"/>
<g transform="translate(${x-46} ${y-94}) scale(.8)"><g class="bob">${drag(1)}</g></g>`;
 $('#where').textContent=(pk?`${pk} ${pk===1?'peak':'peaks'} climbed so far. `:'')+(c===5?'One more climb to finish this peak!':`${6-c} climbs to the top of this peak.`)}
const DOOR={scale:'<path d="M50 20v52M30 76h40" stroke="#0a464d" stroke-width="6"/><path d="M14 34 86 20" stroke="#0a464d" stroke-width="6"/><path d="M2 48h26a13 12 0 0 1-26 0ZM72 34h26a13 12 0 0 1-26 0Z" fill="#cf3327"/>',
 build:'<rect x="8" y="42" width="34" height="34" rx="7" fill="#0f5e66"/><rect x="50" y="42" width="34" height="34" rx="7" fill="#cf3327"/><rect x="29" y="4" width="34" height="34" rx="7" fill="#ffc94d"/><path d="M46 12v18M37 21h18M17 59h16M59 59h16" stroke="#fff" stroke-width="5"/>',
 pattern:'<ellipse cx="17" cy="54" rx="14" ry="12" fill="#0f5e66"/><ellipse cx="42" cy="34" rx="14" ry="12" fill="#0f5e66"/><ellipse cx="66" cy="54" rx="14" ry="12" fill="#cf3327"/><ellipse cx="85" cy="26" rx="13" ry="11" fill="#0f5e66"/>',
 share:'<ellipse cx="26" cy="60" rx="23" ry="12" fill="#ff8f6b"/><ellipse cx="74" cy="60" rx="23" ry="12" fill="#ff8f6b"/><g fill="#c72c48"><circle cx="18" cy="51" r="8"/><circle cx="34" cy="51" r="8"/><circle cx="66" cy="51" r="8"/><circle cx="82" cy="51" r="8"/><circle cx="50" cy="20" r="8"/></g>',
 story:'<path d="M50 18C38 8 20 8 8 12v54c12-4 30-4 42 6 12-10 30-10 42-6V12C80 8 62 8 50 18Z" fill="#fff" stroke="#0a464d" stroke-width="5"/><path d="M50 18v52" stroke="#0a464d" stroke-width="4"/><path d="M66 30q8-8 12 0t-8 12v4" fill="none" stroke="#cf3327" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="55" r="3.500" fill="#cf3327"/>'};

/* ---------- screens ---------- */
function show(v){for(const i of['home','play','done','parent'])$('#'+i).hidden=i!==v;hush();scrollTo(0,0);if(v==='home')home();if(v==='parent')parent()}
function home(){mount();$('#start').textContent=S.ses?'Keep climbing':'Start a climb';$('#doors').innerHTML=T.map(t=>`<button class="door" data-door="${t}"><svg viewBox="0 0 100 80" aria-hidden="true">${DOOR[t]}</svg>${TY[t]}</button>`).join('')}

/* ---------- a climb: comfortable, a bit harder, a real stretch ---------- */
let P=null;
const lim=n=>Math.max(1,Math.min(8,n)),seed=()=>Math.floor(Math.random()*2**31);
function climb(one){const ts=one?[one,one,one]:T.map(t=>[S.last[t]||0,Math.random(),t]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,3).map(x=>x[2]);
 S.ses={one:one||'',i:0,res:[],plan:ts.map((t,i)=>({t,off:i-1,seed:seed()}))};next()}
function next(){const s=S.ses;if(s.i>=s.plan.length)return finish();const q=s.plan[s.i];q.L??=lim(Math.floor(S.lv[q.t])+q.off);save();open(q)}
function open(q){P=makePuzzle(q.t,q.L,q.seed);Object.assign(P,{place:P.slots.map(()=>-1),hi:0,help:0,tries:0,fb:'',done:false,t:0});
 if(q.t==='share'){P.loc=Array(P.n).fill(-1);P.cur=0;P.pn=P.plates}if(q.t==='pattern')P.phase=0;if(q.t==='build')P.found=[];
 show('play');$('#pt').textContent=TY[q.t];const i=S.ses.i;$('#steps').innerHTML=[0,1,2].map(j=>`<i class="${j===i?'now':j<i?'past':''}"></i>`).join('');$('#steps').setAttribute('aria-label',`Puzzle ${i+1} of 3`);draw();say(ask())}
const ask=()=>[P.prompt,...(P.type==='story'?[...P.clues,P.q]:[])].join(' ');

/* ---------- drawing the puzzle ---------- */
const lab=t=>t.l||t.v;
const tile=(i,g,x='')=>{const t=P.tiles[i];return `<button class="tile ${t.k} ${x}" data-g="${g}">${lab(t)}</button>`};
const slot=i=>{const k=P.slots[i],t=P.place[i];return `<span class="slot ${k} ${t>=0?'full':''}" data-drop="s${i}">${t>=0?tile(t,'p'+i):k==='o'?'±':k==='r'?'rule':'?'}</span>`};
const VIEW={
 scale(){const f=l=>l.map(x=>x==='_'?slot(0):SH[x]?shp(x):typeof x==='number'?`<b>${x}</b>`:`<span>${x}</span>`).join('');
  return (P.clues?`<div class="clues">${P.clues.map(([a,b])=>`<span>${a.map(shp).join('+')} = ${b}</span>`).join('')}</div>`:'')+`<div class="scale" id="scale"><div><div class="post"></div><div class="beam"></div><div class="pan l"><div class="eq">${f(P.left)}</div></div><div class="pan r"><div class="eq">${f(P.right)}</div></div></div></div>`},
 build(){const g=P.slots.map((k,i)=>slot(i));let h=P.frame==='sum'?g.join('<span>+</span>'):P.frame==='mul'?`<span class="brk">${g[0]}<span>×</span>${g[1]}</span>${g[2]}${g[3]}`:g.join('');return `<div class="eq">${h}<span>=</span><span class="tgt">${P.T}</span></div>${P.found.length?`<p style="margin:0">Ways you found: ${P.found.map(f=>`<b>${f.s}</b>`).join(', &nbsp;')}</p>`:''}`},
 pattern(){if(P.phase===0)return `<div class="stones">${P.shown.map((v,i)=>`<button class="stone" data-stone="${i}">${v}</button>`).join('')}</div>`;
  if(P.phase===1)return `<div class="stones">${P.shown.map((v,i)=>i===P.w?slot(0):`<div class="stone">${v}</div>`).join('')}</div>`;
  if(P.phase===2)return `<div class="row" style="font-size:22px">Start at ${slot(0)} and the rule is ${slot(1)}</div>`;
  return `<p style="margin:0;font-size:22px">Your rule: <b>${P.mine.r.t}</b></p><div class="stones"><div class="stone">${P.mine.a}</div>${P.slots.map((_,i)=>slot(i)).join('')}</div>`},
 share(){const o=i=>`<button class="obj" data-g="o${i}" aria-label="${P.it}">${ic(P.it)}</button>`,at=k=>P.loc.map((l,i)=>l===k?o(i):'').join('');
  return `<div class="pile" data-drop="pile">${at(-1)}</div><div class="plates">${Array.from({length:P.pn},(_,k)=>`<div class="plate" data-drop="b${k}"><div>${at(k)}</div><button data-add="${k}">Add one</button></div>`).join('')}</div>
  <div class="row">${P.adj?`<button class="btn sm" data-pl="1">Another ${P.adj}</button><button class="btn sm" data-pl="-1">One less ${P.adj}</button>`:''}${P.slots.length?`<span class="row" style="font-size:22px">My answer ${slot(0)}</span>`:''}</div>`},
 story(){const sp='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.500a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="2" fill="none"/></svg>';
  return `<div class="clue">${[...P.clues,P.q].map(c=>`<button data-say="${esc(c)}">${sp}${c}</button>`).join('')}</div>${P.pic?`<div class="pic">${P.pic}</div>`:''}<div class="work">${P.slots.length>1?`<label>${P.l1} ${slot(0)}</label>`:''}<label>My answer ${slot(P.slots.length-1)}</label></div>`}};
function draw(){$('#prompt').textContent=P.prompt;$('#stage').innerHTML=VIEW[P.type]();
 $('#tray').innerHTML=P.done?'':P.tiles.map((t,i)=>tile(i,'t'+i,!t.inf&&P.place.includes(i)?'used':'')).join('');
 $('#help').hidden=!P.fb;$('#help').innerHTML=P.fb;$('#mid').classList.toggle('two',!!P.fb);
 const chk=!(P.type==='pattern'&&P.phase===0),more=P.type==='build'&&P.done&&P.done!=='s'&&P.found.length<P.ways;
 $('#acts').innerHTML=P.done?(more?'<button class="btn" data-a="more">Find another way</button>':'')+`<button class="btn go" data-a="next">${S.ses.i<3?'Next puzzle':'Finish the climb'}</button>`:
  P.bonus?'<button class="btn go" data-a="check">Check</button><button class="btn" data-a="next">That\'s enough ways</button>':
  (P.hi>=P.hints.length?'<button class="btn" data-a="how">Show me how</button>':'<button class="btn" data-a="hint">Hint</button>')+(chk?`<button class="btn go" data-a="check" ${ready()?'':'disabled'}>${P.phase===2?'Use these':'Check'}</button>`:'');
 if(P.t&&$('#scale')){const e=$('#scale');e.getBoundingClientRect();requestAnimationFrame(()=>requestAnimationFrame(()=>e.style.setProperty('--t',P.t)))}
 if(P.fb&&innerWidth<900)$('#help').scrollIntoView({block:'nearest'})}
const ready=()=>P.place.every(x=>x>=0)&&(P.type!=='share'||P.slots.length>0||P.loc.some(l=>l>=0));
const vals=()=>P.place.map(i=>P.tiles[i].v);

/* ---------- moving things ---------- */
function put(g,d){if(P.done)return;const n=+g.slice(1);P.t=0;
 if(g[0]==='o'){if(d?.[0]==='b')P.loc[n]=P.cur=+d.slice(1);else if(d)P.loc[n]=-1}
 else{const from=g[0]==='p'?n:-1,ti=from>=0?P.place[from]:n,to=d?.[0]==='s'?+d.slice(1):-1;
  if(to>=0){if(P.slots[to]!==P.tiles[ti].k)return draw();const old=P.place[to];if(from>=0)P.place[from]=from===to?-1:old;P.place[to]=ti}else if(from>=0)P.place[from]=-1}
 draw()}
function tap(g){if(P.done)return;const n=+g.slice(1);
 if(g[0]==='t'){const i=P.slots.findIndex((k,i)=>k===P.tiles[n].k&&P.place[i]<0);if(i>=0)put(g,'s'+i)}
 else if(g[0]==='p')put(g,'tray');else put(g,P.loc[n]<0?'b'+Math.min(P.cur,P.pn-1):'pile')}
let D=null,ate=false;
const under=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop]');
addEventListener('pointerdown',e=>{const el=e.target.closest?.('[data-g]');if(D||!el||e.button||P?.done)return;D={el,g:el.dataset.g,x:e.clientX,y:e.clientY,id:e.pointerId}});
addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;
 if(!D.gh){if(Math.hypot(dx,dy)<8)return;const r=D.el.getBoundingClientRect();D.gh=D.el.cloneNode(true);D.gh.classList.add('ghost');D.gh.removeAttribute('data-g');Object.assign(D.gh.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});document.body.append(D.gh);D.el.style.opacity=.25}
 D.gh.style.translate=`${dx}px ${dy}px`;const o=under(e);if(o!==D.o){D.o?.classList.remove('over');o?.classList.add('over');D.o=o}});
function drop(e,no){if(!D||e.pointerId!==D.id)return;const d=D;D=null;if(!d.gh)return;d.gh.remove();d.o?.classList.remove('over');d.el.style.opacity='';ate=true;setTimeout(()=>ate=false,60);if(!no)put(d.g,under(e)?.dataset.drop)}
addEventListener('pointerup',e=>drop(e));addEventListener('pointercancel',e=>drop(e,1));

/* ---------- checking, hints, solutions ---------- */
const box=(t,p,win)=>`${win?`<p class="win">${win}</p>`:''}<p>${t}</p>${p||''}`;
function hint(pre=''){const h=P.hints[P.hi];if(!h)return;P.hi++;P.help=Math.max(P.help,1);P.fb=box((pre?pre+' ':'')+h.t,h.p);say((pre?pre+' ':'')+h.t)}
function wrong(m){P.tries++;if(P.hi<P.hints.length)hint(m);else{P.fb=box(m+' Have another go, or I can show you how.');say(m+' Have another go, or I can show you how.')}draw()}
function nudge(m){P.fb=box(m);say(m);draw()}
const WIN=['You worked it out!','Good thinking!','You cracked it!','That works!'];
function solved(why,pic){const w=P.help?'You got there!':WIN[P.seed%4];P.done=P.done||true;P.fb=box(why,pic,w);record(P.help?1:0);draw();say(w+' '+why)}
function check(){if(!ready())return;const v=P.slots.length?vals():[];
 if(P.type==='scale'){if(v[0]===P.x)return solved(P.why);
  if(P.clues){P.t=v[0]>P.x?-1:1;return wrong(`The scale tips. ${v[0]} is too ${v[0]>P.x?'heavy':'light'}.`)}
  const ev=l=>{const n=l.map(x=>x==='_'?v[0]:x);return n.length===1?n[0]:n[1]==='+'?n[0]+n[2]:n[1]==='−'?n[0]-n[2]:n[0]*n[2]},a=ev(P.left),b=ev(P.right);P.t=a>b?1:-1;return wrong(a<0?`You can't take ${v[0]} from ${P.left[0]} here.`:`The left side is ${a} and the right side is ${b}, so it tips.`)}
 if(P.type==='build'){const r=P.val(v),k=P.key(v),s=P.str(v);
  if(r!==P.T)return P.bonus?nudge(`${s} makes ${r}. You need ${P.T}.`):wrong(`${s} makes ${r}. You need ${P.T}.`);
  if(P.found.some(f=>f.k===k))return nudge('You already found that way. Is there a different one?');
  P.found.push({k,s});if(P.bonus){S.extra++;P.bonus=false;P.done=true;const m=P.found.length>=P.ways?`${s} = ${P.T}. You found every way!`:`${s} = ${P.T}. That is ${P.found.length} different ways.`;P.fb=box(m,'','Another way!');save();draw();return say(m)}
  return solved(`${s} = ${P.T}.${P.ways>1?' There is more than one way to do this one.':''}`)}
 if(P.type==='share'){if(!P.need){if(v[0]===P.x)return solved(P.why,P.pic);return wrong(`It isn't ${v[0]}.`)}
  const c=Array.from({length:P.pn},(_,k)=>P.loc.filter(l=>l===k).length),left=P.loc.filter(l=>l<0).length,q=P.need;
  if(P.adj){if(c.some(x=>x&&x!==q.each))return wrong(`Every bag needs exactly ${q.each}.`);if(left)return wrong(`There are still ${left} to pack.`);if(c.includes(0))return nudge('One bag is empty. Take it away so you can count the bags.');return solved(P.why)}
  if(new Set(c).size>1)return wrong('The plates are not all the same yet.');if(left!==q.left)return wrong(`${left} are left. You can still share some of those.`);return solved(P.why)}
 if(P.type==='story'){const a=v.at(-1);if(a===P.x&&(v.length<2||v[0]===P.s1))return solved(P.why);
  if(v.length>1&&v[0]!==P.s1)return wrong(a===P.x?'Your answer is right, but check the first box.':`Check the first box. It isn't ${v[0]}.`);return wrong(v.length>1?'Your first box is right. Now look at the answer again.':`It isn't ${a}.`)}
 if(P.phase===1){if(v[0]!==P.seq[P.w])return wrong(`${v[0]} doesn't fit the rule.`);return own()}
 if(P.phase===2){const a=v[0],r=P.own[v[1]],s=P.run(r,a,5);if(s.some(x=>x<0))return nudge('That pattern would go below zero. Try a bigger start.');
  P.mine={a,r,s};P.phase=3;P.prompt='Now fill in your pattern.';const R=rng(P.seed+a),set=new Set(s.slice(1));for(const d of R.shuf([1,-1,2,3]))if(set.size<7&&s[4]+d>0)set.add(s[4]+d);
  // Repeated numbers need a tile each.
  const l=[...set],ex=s.slice(1).filter((x,i,z)=>z.indexOf(x)!==i);P.tiles=nums(R.shuf([...l,...ex]));P.slots=['n','n','n','n'];P.place=[-1,-1,-1,-1];P.fb='';P.hi=0;P.hints=[{t:`Start at ${a}. The rule is: ${r.t.toLowerCase()}. What comes straight after ${a}?`},{t:`Here is how it starts.`,p:P.js(s,3)}];say(`${P.prompt} ${r.t}`);return draw()}
 const s=P.mine.s,i=v.findIndex((x,i)=>x!==s[i+1]);if(i>=0)return wrong(`The jump from ${i?v[i-1]:s[0]} to ${v[i]} doesn't fit your rule.`);
 solved(`You made your own pattern: ${s.join(', ')}.`)}
function own(){P.phase=2;P.prompt='You fixed it! Now make your own pattern. Pick a start and a rule.';P.fb=box(P.why,P.js(P.seq,P.seq.length),'Pattern fixed!');P.tiles=[...P.starts,...P.own.map((r,i)=>({v:i,k:'r',l:r.s}))];P.slots=['n','r'];P.place=[-1,-1];P.hi=0;P.hints=[{t:'Any start and any rule will work. Pick the ones you like.'}];say(`${P.why} Now make your own pattern. Pick a start and a rule.`);draw()}
function how(){P.help=2;let m=P.why,pic='';
 if(P.type==='pattern'){if(P.phase<2){P.phase=1;P.slots=['n'];P.tiles=P.fix;P.place=[P.fix.findIndex(t=>t.v===P.seq[P.w])];pic=P.js(P.seq,P.seq.length)}else if(P.phase===3){const u=[];P.place=P.mine.s.slice(1).map(v=>{const i=P.tiles.findIndex((t,i)=>t.v===v&&!u.includes(i));u.push(i);return i});m=`${P.mine.r.t}: ${P.mine.s.join(', ')}.`}else return}
 else if(P.type==='share'){pic=P.pic;if(P.need){P.pn=P.need.p;P.loc=P.loc.map((_,i)=>i<P.need.p*P.need.each?i%P.need.p:-1);pic=''}else P.place=[P.tiles.findIndex(t=>t.v===P.x)]}
 else{const want=P.type==='build'?P.fv:P.type==='story'&&P.slots.length>1?[P.s1,P.x]:[P.x],u=[];P.place=want.map(v=>{const i=P.tiles.findIndex((t,i)=>t.v===v&&(t.inf||!u.includes(i)));u.push(i);return i});if(P.type==='build')P.found.push({k:P.key(P.fv),s:P.str(P.fv)})}
 P.done='s';P.t=0;P.fb=box(m,pic,'Here is how');record(2);draw();say(m)}
function record(r){if(P.rec)return;P.rec=1;const t=P.type,L=P.L,c=S.lv[t],d=new Date();
 // Alone moves the level up, being shown an answer at or below his level moves it down, hints leave it where it is.
 S.lv[t]=lim(c+(r===0?(L>=Math.floor(c)?.34:.2):r===2?(L<=Math.floor(c)?-.5:0):0));
 S.st[t][r]++;S.last[t]=Date.now();const q=P.type==='story'?[...P.clues,P.q].join(' '):P.type==='scale'?(P.clues?P.clues.map(([a,b])=>a.map(x=>({tri:'triangle',cir:'circle',sq:'square'})[x]).join(' + ')+' = '+b).join(', '):[...P.left,'=',...P.right].join(' ').replace('_','?')):P.type==='pattern'?`Fix ${P.shown.join(', ')}`:P.prompt;
 const it={d:`${d.getDate()}/${d.getMonth()+1}`,t,L,r,q};S.log.unshift(it);S.log.length=Math.min(S.log.length,60);S.ses.res.push(it);S.ses.i++;save()}

/* ---------- end of a climb ---------- */
const HOW=['Solved alone','Solved with hints','Shown how'],
 TELL={scale:'How do you know when both sides are the same?',build:'How did you choose which number to start with?',pattern:'How did you spot the stone that was wrong?',share:'How do you know the sharing was fair?',story:'What did you have to work out first?'};
function finish(){const s=S.ses;S.climbs++;S.ses=null;P=null;const top=S.climbs%6===0,h=s.res.find(x=>x.r===1)||s.res.at(-1);queue(s.res);save();show('done');again.dataset.one=s.one;
 $('#dT').textContent=top?'You reached the top!':'You made it to the next camp!';$('#dP').textContent=top?'A new peak is waiting for you.':'Three puzzles done.';
 $('#dL').innerHTML=s.res.map(x=>`<li><b>${TY[x.t]}</b><span>${HOW[x.r]}</span></li>`).join('');$('#dQ').textContent=`Tell a grown-up: ${TELL[h.t]}`;say(`${$('#dT').textContent} ${$('#dQ').textContent}`);flush()}

/* ---------- email to a grown-up: posts a short summary to the address saved on this device ---------- */
const okUrl=u=>/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u);
let sending=false,mailNote='';
function queue(res,test){if(!okUrl(S.mail))return;S.out.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),test:!!test,at:Date.now(),climbs:S.climbs,res:res.map(x=>({name:TY[x.t],level:x.L,how:HOW[x.r],q:x.q,ask:TELL[x.t]}))});S.out=S.out.slice(-10)}
async function flush(){if(sending||!okUrl(S.mail)||!S.out.length)return;sending=true;try{while(S.out.length){const r=await fetch(S.mail,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(S.out[0])}),t=await r.text();if(t.trim()!=='ok')throw Error('reply');S.out.shift();save()}mailNote='Sent. Check your inbox.'}catch(e){mailNote='It didn\'t send. Check the link and the internet connection. Unsent emails are kept and tried again later.'}sending=false;if(!$('#parent').hidden)$('#mNote').textContent=mailNote}
addEventListener('online',flush);

/* ---------- grown-ups ---------- */
function parent(){const n=T.reduce((a,t)=>a+S.st[t].reduce((x,y)=>x+y),0),al=T.reduce((a,t)=>a+S.st[t][0],0);
 $('#pSum').textContent=n?`${S.climbs} ${S.climbs===1?'climb':'climbs'} finished. ${al} of ${n} puzzles solved without any hints.`:'Nothing played yet. Each climb is three puzzles: one comfortable, one a bit harder and one real stretch.';
 $('#pRows').innerHTML=T.map(t=>`<tr><td><b>${TY[t]}</b></td>${S.st[t].map((x,i)=>`<td data-l="${['Solved alone','With hints','Shown how'][i]}">${x}</td>`).join('')}<td data-l="Level now"><span class="lvl"><button class="btn sm" data-lv="${t}" data-d="-1" aria-label="Easier ${TY[t]}">−</button><b>${Math.floor(S.lv[t])}</b><button class="btn sm" data-lv="${t}" data-d="1" aria-label="Harder ${TY[t]}">+</button></span></td></tr>`).join('');
 const hard=S.log.filter(x=>x.r).slice(0,3);$('#pTalk').innerHTML=hard.length?hard.map(x=>`<p><b>${TY[x.t]}:</b> ${esc(x.q)}<br>${HOW[x.r]}. You could ask: ${TELL[x.t]}</p>`).join(''):'<p>When a puzzle needs hints, it will show here with a question you could ask about it.</p>';
 $('#pLog').innerHTML=S.log.slice(0,12).map(x=>`<tr><td data-l="Day">${esc(x.d)}</td><td data-l="Puzzle">${TY[x.t]}, level ${x.L}</td><td data-l="Question">${esc(x.q)}</td><td data-l="How it went">${HOW[x.r]}</td></tr>`).join('')||'<tr><td colspan="4">No puzzles yet.</td></tr>';
 $('#voice').checked=S.voice;$('#mail').value=S.mail;$('#mNote').textContent=S.mail?mailNote:'';$('#reset2').hidden=true}

/* ---------- buttons ---------- */
const again=$('#again');
document.addEventListener('click',e=>{if(ate){ate=false;return}const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.g)return tap(d.g);
 if(d.say)return say(d.say,1);
 if(d.door)return climb(d.door);
 if(d.lv){S.lv[d.lv]=lim(Math.floor(S.lv[d.lv])+ +d.d);save();return parent()}
 if(d.add!==undefined&&!P.done){const i=P.loc.indexOf(-1);if(i>=0)put('o'+i,'b'+d.add);return}
 if(d.pl&&!P.done){P.pn=Math.max(1,Math.min(8,P.pn+ +d.pl));P.loc=P.loc.map(l=>l>=P.pn?-1:l);return draw()}
 if(d.stone!==undefined){const i=+d.stone;if(i===P.w){P.phase=1;P.slots=['n'];P.place=[-1];P.tiles=P.fix;P.prompt='You found it. What number should it be?';P.fb='';say(P.prompt);return draw()}return wrong(`${P.shown[i]} fits the pattern.`)}
 if(d.a==='check')check();if(d.a==='hint'){hint();draw()}if(d.a==='how')how();if(d.a==='next')next();
 if(d.a==='more'){P.done=false;P.bonus=true;P.place=P.place.map(()=>-1);P.fb=box('Can you find a different way?');draw()}
 if(b.id==='start')S.ses?next():climb();if(b.id==='stop'||b.id==='home2'||b.id==='back')show('home');if(b===again)climb(d.one);if(b.id==='toParent')show('parent');if(b.id==='hear')say(ask()+' '+($('#help').hidden?'':$('#help').firstElementChild.textContent),1);
 if(b.id==='reset')$('#reset2').hidden=false;if(b.id==='reset2'){const m=S.mail;S=fresh();S.mail=m;save();parent()}
 if(b.id==='mSave'){const u=$('#mail').value.trim();if(u&&!okUrl(u)){$('#mNote').textContent='That doesn\'t look right. It should start with https://script.google.com/macros/s/ and end with /exec.';return}S.mail=u;if(!u)S.out=[];mailNote=u?'Sending a test email…':'Emails are off.';$('#mNote').textContent=mailNote;if(u){queue([],1);flush()}save()}});
$('#voice').addEventListener('change',e=>{S.voice=e.target.checked;save();if(!S.voice)hush()});
addEventListener('pagehide',hush);
show('home');flush();
}
