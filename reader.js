// ===== PROQRAM =====
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const low=s=>String(s).toLocaleLowerCase('az');
const AZ='0123456789aäbcçdeəfgğhxıijkqlmnoöprsştuüvyz';
const azCmp=(a,b)=>{a=low(a);b=low(b);for(let i=0;i<Math.min(a.length,b.length);i++){if(a[i]!==b[i]){const x=AZ.indexOf(a[i]),y=AZ.indexOf(b[i]);return(x<0?1000+a.charCodeAt(i):x)-(y<0?1000+b.charCodeAt(i):y)}}return a.length-b.length};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let K=null,KID=null,N=0,S={done:[],best:null};
const save=()=>{try{localStorage.setItem('kp_'+KID,JSON.stringify(S))}catch(e){};window.onKProgress?.(KID,S)};
const isDone=n=>S.done.includes(n);
const markDone=n=>{if(!isDone(n)){S.done.push(n);save()}};
// məzmunun bölmələri birləşəndə köhnə irəliləyiş yeni nömrələrə keçir. mig: "1|2|6,7,8" — yeni bölmə = köhnə bölmələr
window.kpMig=(p,m)=>{if(!p||!m?.mig||(p.v||1)>=(m.v||1))return p;const o=p.done||[];return {...p,v:m.v,done:String(m.mig).split('|').map((x,i)=>x.split(',').every(k=>o.includes(+k))?i+1:0).filter(Boolean)}};
const partOf=n=>K.parts.filter(p=>p.from<=n).pop();

// xüsusi vurğulanan qruplar (giriş, sistem, çıxış, məhsuldarlıq): parts[].k
const pic=d=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
// ---- YouTube videosunun bir hissəsi: toxunana qədər yalnız düymə görünür, sonra həmin andan başlayır, hissə bitəndə dayanır
window.kpYT=(id,s,e,t,big)=>{const m=e>s?`${Math.floor((e-s)/60)}:${String((e-s)%60).padStart(2,'0')}`:'',d=`data-yt="${id}" data-s="${s||0}" data-e="${e||0}"`,I='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/></svg>';return big?`<figure class="ytf"><button class="ytb" ${d} aria-label="Videonu başlat: ${t}"><img src="https://i.ytimg.com/vi/${id}/maxresdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><span>${I}</span></button><figcaption>${t}${m?`<b>${m}</b>`:''}</figcaption></figure>`:`<button class="btn g ytm" ${d}>${I}<span>${t}</span>${m?`<b>${m}</b>`:''}</button>`};
document.addEventListener('click',ev=>{const b=ev.target.closest&&ev.target.closest('[data-yt]');if(!b)return;const {yt,s,e}=b.dataset,d=document.createElement('div');d.className='ytw';d.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}?autoplay=1&playsinline=1&rel=0&hl=az&start=${+s}${+e?'&end='+ +e:''}" title="Video izah" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;b.replaceWith(d);});
const PIC={graph:pic('<path d="M8.500 13.500L14 9M18.500 9.500L23 20M20 23.500h-8.500M8 19l1 1.500"/><circle cx="6" cy="16" r="3.500"/><circle cx="16.500" cy="6.500" r="3.500"/><circle cx="24" cy="23.500" r="3.500"/><circle cx="9" cy="24" r="3.500"/>'),tree:pic('<rect x="11.500" y="3.500" width="9" height="7" rx="2"/><rect x="3" y="21" width="9" height="7" rx="2"/><rect x="20" y="21" width="9" height="7" rx="2"/><path d="M16 10.500V16M7.500 21v-5h17v5"/>'),in:pic('<rect x="16" y="5" width="12" height="22" rx="3"/><path d="M3 16h15M13 11l5 5-5 5"/>'),out:pic('<rect x="4" y="5" width="12" height="22" rx="3"/><path d="M13 16h15M23 11l5 5-5 5"/>'),core:pic('<rect x="9" y="9" width="14" height="14" rx="3"/><path d="M13 4v5M19 4v5M13 23v5M19 23v5M4 13h5M4 19h5M23 13h5M23 19h5"/>'),gear:pic('<circle cx="16" cy="16" r="8.500"/><circle cx="16" cy="16" r="3"/><path stroke-width="4.500" stroke-linecap="butt" d="M16 3v4.500M16 24.500V29M3 16h4.500M24.500 16H29M6.800 6.800L10 10M22 22l3.200 3.200M25.200 6.800L22 10M10 22l-3.200 3.200"/>'),table:pic('<rect x="4" y="5" width="24" height="22" rx="3"/><path d="M4 12h24M4 19.500h24M13 12v15"/>'),query:pic('<circle cx="14" cy="14" r="9"/><path d="M21 21l7 7"/>'),form:pic('<rect x="5" y="4" width="22" height="24" rx="3"/><path d="M10 11h12M10 17h12M10 23h5"/>'),print:pic('<path d="M9 12V4h14v8M9 23H4V12h24v11h-5"/><rect x="9" y="19" width="14" height="9"/>'),apps:pic('<rect x="4" y="4" width="10" height="10" rx="2.500"/><rect x="18" y="4" width="10" height="10" rx="2.500"/><rect x="4" y="18" width="10" height="10" rx="2.500"/><circle cx="23" cy="23" r="5"/>'),code:pic('<path d="M10 9l-7 7 7 7M22 9l7 7-7 7M18 5l-4 22"/>'),perf:pic('<path d="M5 23a12 12 0 1 1 22 0"/><path d="M16 20l6-8"/>')};
function partTop(n){const p=partOf(n);if(!p.k||n!==p.from)return '';const i=K.parts.indexOf(p),to=(K.parts[i+1]?.from||N+1)-1;
 return `<div class="ptop k-${p.k}">${PIC[p.ic||p.k]}<div><small>${esc(p.n||'Yeni hissə başlayır')}</small><b>${esc(p.t)}</b><p>${esc(p.l||p.d||'')}</p>${to>n?`<ol>${K.secs.slice(n-1,to).map((s,j)=>`<li>${n+j}. ${esc(s.t)}</li>`).join('')}</ol>`:''}</div></div>`}
// başlığın üstündəki yol: menyu deyil, yalnız "haradasan"
function crumb(n){const p=partOf(n),F=['in','core','out'].map(k=>K.parts.find(q=>q.k===k)).filter(q=>q&&q.s);
 const t=!K.map&&F.length>=2&&F.includes(p)?`<span class="crm">${F.slice().sort((a,b)=>a.from-b.from).map(q=>q===p?`<b>${esc(q.s)}</b>`:`<i>${esc(q.s)}</i>`).join('<em>›</em>')}</span>`:esc(p.t);
 return `<span class="tag">${t} · Bölmə ${n} / ${N}</span>`}
function secBtn(n,cls=''){const s=K.secs[n-1];return `<button class="sec ${isDone(n)?'done':''} ${cls}" data-go="${n}"><span class="num">${isDone(n)?'✓':n}</span><span class="t">${esc(s.t)}</span></button>`}
function secList(cur){let h='';K.parts.forEach((p,i)=>{const to=(K.parts[i+1]?.from||N+1)-1;h+=p.k?`<div class="part partb k-${p.k}">${PIC[p.ic||p.k]||''}<div><b>${esc(p.t)}</b><small>${esc(p.d||'')}</small></div></div>`:`<div class="part">${esc(p.t)}</div>`;for(let n=p.from;n<=to;n++)h+=secBtn(n,n===cur?'cur':'')});return h}
function progress(){const p=Math.round(S.done.length/N*100);$('#pbar').style.width=p+'%';$('#side').innerHTML=secList(cur);return p}

const CYL=`<svg class="cyl" viewBox="0 0 140 150" aria-hidden="true"><g class="disk"><ellipse cx="70" cy="28" rx="52" ry="16" fill="var(--red)"/><ellipse cx="70" cy="28" rx="40" ry="10" fill="#ffffff55"/></g><g class="disk"><path d="M18 52a52 16 0 0 0 104 0v22a52 16 0 0 1-104 0z" fill="var(--red)" opacity=".85"/></g><g class="disk"><path d="M18 90a52 16 0 0 0 104 0v22a52 16 0 0 1-104 0z" fill="var(--red)" opacity=".7"/></g><circle cx="112" cy="122" r="22" fill="var(--gold)"/><path d="M104 111v22l18-11z" fill="#a4373a"/></svg>`;
const PYHERO=`<svg class="cyl pyh" viewBox="0 0 140 150" aria-hidden="true"><rect x="6" y="18" width="128" height="100" rx="14" fill="#15171d"/><rect x="6" y="18" width="128" height="20" rx="14" fill="#2a2e38"/><circle cx="20" cy="28" r="4" fill="#ff6159"/><circle cx="32" cy="28" r="4" fill="#ffbd2e"/><circle cx="44" cy="28" r="4" fill="#28c941"/><text x="16" y="60" font-family="JetBrains Mono,monospace" font-size="13" fill="#7fb0ff">print(<tspan fill="#86e0a0">&quot;Hi&quot;</tspan>)</text><text x="16" y="82" font-family="JetBrains Mono,monospace" font-size="13" fill="#e9e9ea">x = <tspan fill="#ffb46b">7</tspan> // <tspan fill="#ffb46b">2</tspan></text><text x="16" y="104" font-family="JetBrains Mono,monospace" font-size="13" fill="#ffce54">&gt;&gt;&gt; <tspan class="pyk">▌</tspan></text><circle cx="112" cy="124" r="22" fill="var(--gold)"/><path d="M104 113v22l18-11z" fill="#a4373a"/></svg>`;

const PYL={
 'python-2-sert-operatoru':[['k','if '],['w','x > 5:'],['_','  '],['b','print'],['w','("A")'],['_',''],['k','else'],['w',':'],['_','  '],['b','print'],['w','("B")']],
 'python-3-while-dovru':[['k','while '],['w','i <= 5:'],['_','  '],['b','print'],['w','(i)'],['_','  '],['w','i = i + '],['n','1']],
 'python-5a-setirler':[['w','x = '],['n','"Python"'],['_',''],['b','print'],['w','(x['],['n','0'],['w','])'],['_',''],['b','print'],['w','(x['],['n','1:4'],['w','])'],['_',''],['b','print'],['w','(x[::'],['n','-1'],['w','])']],
 'python-5b-setirler':[['w','x = '],['n','"salam"'],['_',''],['w','x.'],['b','upper'],['w','()'],['_',''],['w','x.'],['b','find'],['w','('],['n','"l"'],['w',')'],['_',''],['w','x.'],['b','count'],['w','('],['n','"a"'],['w',')']],
 'python-4-for-dovru':[['k','for '],['w','i '],['k','in '],['b','range'],['w','('],['n','5'],['w','):'],['_','  '],['b','print'],['w','(i)'],['_','  '],['w','s = s + i']]};
function pyHero(L){const C={k:'#d494ff',w:'#e9e9ea',b:'#7fb0ff',n:'#ffb46b'};const lines=[[]];
 for(const [c,t] of L){if(c==='_'){lines.push(t?[['w',t]]:[]);continue}lines[lines.length-1].push([c,t])}
 const out=lines.map((ln,i)=>`<text x="14" y="${(lines.length>3?55:58)+i*(lines.length>3?18:22)}" font-family="JetBrains Mono,Consolas,monospace" font-size="11" xml:space="preserve">${ln.map(([c,t])=>`<tspan fill="${C[c]}">${esc(t)}</tspan>`).join('')}</text>`).join('');
 return `<svg class="cyl pyh" viewBox="0 0 140 150" aria-hidden="true"><rect x="6" y="18" width="128" height="100" rx="14" fill="#15171d"/><rect x="6" y="18" width="128" height="20" rx="14" fill="#2a2e38"/><circle cx="20" cy="28" r="4" fill="#ff6159"/><circle cx="32" cy="28" r="4" fill="#ffbd2e"/><circle cx="44" cy="28" r="4" fill="#28c941"/>${out}<circle cx="112" cy="124" r="22" fill="var(--gold)"/><path d="M104 113v22l18-11z" fill="#a4373a"/></svg>`}
const HEROES={
 hw:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><rect x="10" y="14" width="112" height="76" rx="8" fill="var(--red)"/><rect x="17" y="21" width="98" height="58" rx="4" fill="#15171d"/><g class="chip"><rect x="48" y="32" width="36" height="36" rx="4" fill="#2a2e38" stroke="var(--gold)" stroke-width="2"/><text x="66" y="55" text-anchor="middle" font-size="11" font-weight="800" fill="var(--gold)" font-family="Inter,sans-serif">CPU</text>${[0,1,2,3].map(i=>`<rect x="${52+i*8}" y="27" width="3" height="5" fill="var(--gold)"/><rect x="${52+i*8}" y="68" width="3" height="5" fill="var(--gold)"/><rect x="43" y="${36+i*8}" width="5" height="3" fill="var(--gold)"/><rect x="84" y="${36+i*8}" width="5" height="3" fill="var(--gold)"/>`).join('')}</g><rect x="56" y="90" width="20" height="12" fill="var(--red)" opacity=".8"/><rect x="38" y="102" width="56" height="7" rx="3" fill="var(--red)" opacity=".8"/><rect x="14" y="116" width="70" height="20" rx="4" fill="var(--pan2)" stroke="var(--line)"/>${[0,1,2,3,4,5].map(i=>`<rect x="${19+i*10}" y="121" width="7" height="4" rx="1" fill="var(--mut)" opacity=".6"/><rect x="${19+i*10}" y="128" width="7" height="4" rx="1" fill="var(--mut)" opacity=".6"/>`).join('')}PLAY</svg>`,
 sw:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><g class="w1"><rect x="8" y="12" width="88" height="62" rx="8" fill="var(--blueb)"/><rect x="8" y="12" width="88" height="14" rx="8" fill="#ffffff33"/><circle cx="17" cy="19" r="3" fill="#fff"/><circle cx="26" cy="19" r="3" fill="#fff" opacity=".7"/><rect x="18" y="34" width="50" height="6" rx="3" fill="#fff" opacity=".85"/><rect x="18" y="45" width="66" height="6" rx="3" fill="#fff" opacity=".6"/><rect x="18" y="56" width="40" height="6" rx="3" fill="#fff" opacity=".6"/></g><g class="w2"><rect x="38" y="48" width="92" height="64" rx="8" fill="var(--red)"/><rect x="38" y="48" width="92" height="14" rx="8" fill="#ffffff33"/><circle cx="47" cy="55" r="3" fill="#fff"/><circle cx="56" cy="55" r="3" fill="#fff" opacity=".7"/><rect x="48" y="70" width="18" height="18" rx="4" fill="#fff" opacity=".9"/><rect x="72" y="70" width="18" height="18" rx="4" fill="#fff" opacity=".6"/><rect x="96" y="70" width="18" height="18" rx="4" fill="#fff" opacity=".6"/><rect x="48" y="94" width="66" height="6" rx="3" fill="#fff" opacity=".5"/></g>PLAY</svg>`,
 info:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><circle cx="66" cy="66" r="44" fill="none" stroke="var(--line)" stroke-width="4" stroke-dasharray="6 6" class="orb"/><g class="orbit">${[['👁',66,22],['🧠',110,66],['💾',66,110],['📡',22,66]].map(([e,x,y])=>`<circle cx="${x}" cy="${y}" r="17" fill="var(--bg)" stroke="var(--red)" stroke-width="3"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="17">${e}</text>`).join('')}</g><text x="66" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="var(--red)" font-family="Inter,sans-serif">i</text>PLAY</svg>`,
 sec:`<svg class="cyl hrw hsec" viewBox="0 0 140 150" aria-hidden="true"><g class="shk2"><path d="M66 8 L114 26 V70 C114 102 92 124 66 136 C40 124 18 102 18 70 V26 Z" fill="var(--red)"/><path d="M66 18 L104 32 V70 C104 96 87 114 66 125 C45 114 28 96 28 70 V32 Z" fill="#ffffff22"/></g><path class="shc" d="M52 62 V50 a14 14 0 0 1 28 0 V62" fill="none" stroke="var(--gold)" stroke-width="7" stroke-linecap="round"/><rect x="44" y="60" width="44" height="36" rx="7" fill="var(--gold)"/><circle cx="66" cy="74" r="5" fill="#a4373a"/><rect x="64" y="76" width="4" height="11" rx="2" fill="#a4373a"/><text x="66" y="146" text-anchor="middle" font-size="12" font-weight="800" fill="var(--mut)" font-family="JetBrains Mono,monospace">01001</text>PLAY</svg>`,
 xl:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><rect x="8" y="12" width="124" height="112" rx="12" fill="#fff" stroke="#1c7d4d" stroke-width="4"/><path d="M8 36V24a12 12 0 0 1 12-12h100a12 12 0 0 1 12 12v12z" fill="#1c7d4d"/><path d="M36 36v88M68 36v88M100 36v88M8 58h124M8 80h124M8 102h124" stroke="#c9ded2" stroke-width="2"/><text x="52" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Inter,sans-serif">A</text><text x="84" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Inter,sans-serif">B</text><text x="116" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="Inter,sans-serif">C</text><rect x="44" y="66" width="16" height="14" fill="#ffc531"/><rect x="76" y="50" width="16" height="30" fill="#3b4dff"/><rect x="108" y="42" width="16" height="38" fill="#ff7a59"/><rect x="68" y="80" width="64" height="22" fill="#e7f4ec" stroke="#1c7d4d" stroke-width="3"/><text x="100" y="96" text-anchor="middle" font-size="13" font-weight="700" fill="#14593a" font-family="Consolas,monospace">=SUM</text>PLAY</svg>`,
 wd:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><path d="M20 10h72l28 28v90a10 10 0 0 1-10 10H20a10 10 0 0 1-10-10V20a10 10 0 0 1 10-10z" fill="#fff" stroke="#2b579a" stroke-width="4"/><path d="M92 10v28h28z" fill="#2b579a"/><text x="24" y="52" font-size="26" font-weight="800" fill="#2b579a" font-family="Georgia,serif">Aa</text><rect class="pyk" x="64" y="30" width="4" height="27" fill="#ff7a59"/><g stroke-width="7" stroke-linecap="round"><path d="M26 72h78" stroke="#c3cce4"/><path d="M26 88h52" stroke="#ffc531"/><path d="M26 104h66" stroke="#c3cce4"/><path d="M26 120h40" stroke="#c3cce4"/></g>PLAY</svg>`,
 al1:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><path d="M64 20v104M89 71h24V34H64" fill="none" stroke="var(--mut)" stroke-width="3"/><rect x="38" y="8" width="52" height="17" rx="8.5" fill="var(--ink)"/><path d="M46 33h42l-7 18H39z" fill="#1fc7a3"/><path d="M64 57l25 14-25 14-25-14z" fill="#ffc531"/><rect x="42" y="93" width="44" height="18" rx="3" fill="var(--redb)"/><rect x="38" y="119" width="52" height="17" rx="8.5" fill="var(--ink)"/>PLAY</svg>`,
 al2:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><path d="M64 20v104" fill="none" stroke="var(--mut)" stroke-width="3"/><rect x="38" y="8" width="52" height="17" rx="8.5" fill="var(--ink)"/><path d="M46 35h42l-7 18H39z" fill="#1fc7a3"/><rect x="42" y="63" width="44" height="18" rx="3" fill="var(--redb)"/><rect x="42" y="91" width="44" height="18" rx="3" fill="var(--redb)"/><rect x="38" y="119" width="52" height="17" rx="8.5" fill="var(--ink)"/>PLAY</svg>`,
 al3:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><path d="M64 20v14M39 56H26v26M89 56h20v26M26 92v18h83V92M64 110v12" fill="none" stroke="var(--mut)" stroke-width="3"/><rect x="38" y="6" width="52" height="17" rx="8.5" fill="var(--ink)"/><path d="M64 42l25 14-25 14-25-14z" fill="#ffc531"/><rect x="5" y="82" width="42" height="18" rx="3" fill="var(--redb)"/><rect x="86" y="82" width="42" height="18" rx="3" fill="#ff7a59"/><rect x="38" y="120" width="52" height="17" rx="8.5" fill="var(--ink)"/>PLAY</svg>`,
 al4:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><path d="M64 20v104M64 118H18V32h46M89 56h22v68H64" fill="none" stroke="var(--mut)" stroke-width="3"/><rect x="38" y="4" width="52" height="17" rx="8.5" fill="var(--ink)"/><path d="M64 42l25 14-25 14-25-14z" fill="#ffc531"/><rect x="42" y="78" width="44" height="18" rx="3" fill="var(--redb)"/><rect x="42" y="100" width="44" height="18" rx="3" fill="#1fc7a3"/><rect x="38" y="128" width="52" height="17" rx="8.5" fill="var(--ink)"/>PLAY</svg>`,
 alt:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><rect x="14" y="16" width="96" height="118" rx="12" fill="var(--redb)"/><rect x="40" y="7" width="44" height="19" rx="7" fill="var(--ink)"/><rect x="23" y="34" width="78" height="91" rx="7" fill="#fff"/><path d="M31 51l5 5 9-10M31 74l5 5 9-10" fill="none" stroke="#1fc7a3" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M53 52h40M53 75h32" stroke="#c3cce4" stroke-width="7" stroke-linecap="round"/><path d="M41 89l16 11-16 11-16-11z" fill="#ffc531"/><path d="M57 100h13" stroke="#8f97b8" stroke-width="3"/><rect x="70" y="92" width="25" height="16" rx="3" fill="#ff7a59"/>PLAY</svg>`,
 os:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><rect x="6" y="14" width="116" height="84" rx="9" fill="var(--ink)"/><rect x="13" y="21" width="102" height="62" rx="4" fill="var(--redb)"/><rect x="13" y="83" width="102" height="9" fill="#0b1027"/><rect x="16" y="85" width="6" height="5" rx="1" fill="#ffc531"/><rect x="36" y="29" width="70" height="46" rx="4" fill="#fff"/><path d="M36 33a4 4 0 0 1 4-4h62a4 4 0 0 1 4 4v5H36z" fill="#ff7a59"/><path d="M44 48h9l3 3h12v14H44z" fill="#ffc531"/><path d="M76 48h9l3 3h12v14H76z" fill="#1fc7a3"/><path d="M52 98h24l4 14H48z" fill="var(--ink)"/><rect x="38" y="112" width="52" height="7" rx="3.500" fill="var(--ink)"/>PLAY</svg>`,
 qr:`<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><g stroke="var(--mut)" stroke-width="3.5" stroke-linecap="round"><path d="M22 74L62 26M22 74L58 124M62 26L58 124M58 124L112 104M112 104L118 46"/></g><path d="M22 74L62 26L118 46" fill="none" stroke="#ffc531" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g class="w1"><circle cx="22" cy="74" r="14" fill="var(--redb)"/></g><g class="w2"><circle cx="62" cy="26" r="16" fill="#ff7a59"/></g><g class="w1"><circle cx="118" cy="46" r="14" fill="#1fc7a3"/></g><circle cx="58" cy="124" r="14" fill="var(--redb)"/>PLAY</svg>`,
 db:null
};
function heroSVG(){const h=K.hero||({'verilenler-bazasi':'db','komputerin-aparat-teminati':'hw','proqram-teminati':'sw','informasiya-prosesleri':'info','informasiya-tehlukesizliyi':'sec','elektron-cedveller':'xl','metnlerin-emali':'wd'})[KID]||(K.cat==='py'?'py':'');
 if(h==='py'){const L=PYL[KID];return L?pyHero(L):PYHERO}if(HEROES[h])return HEROES[h].replace('PLAY',`PLAYX`).replace('PLAYX','<circle cx="112" cy="124" r="22" fill="var(--gold)"/><path d="M104 113v22l18-11z" fill="#a4373a"/>');
 if(h==='db')return CYL;
 return `<svg class="cyl hrw" viewBox="0 0 140 150" aria-hidden="true"><rect x="16" y="18" width="92" height="110" rx="8" fill="var(--red)"/><rect x="26" y="18" width="6" height="110" fill="#00000033"/><rect x="42" y="38" width="52" height="7" rx="3" fill="#fff" opacity=".9"/><rect x="42" y="52" width="40" height="7" rx="3" fill="#fff" opacity=".6"/><text x="68" y="100" text-anchor="middle" font-size="30" font-weight="800" fill="#fff" font-family="Inter,sans-serif">${esc((K.title||'?')[0])}</text><circle cx="112" cy="124" r="22" fill="var(--gold)"/><path d="M104 113v22l18-11z" fill="#a4373a"/></svg>`}
let cur=0;
// iki hissəli dərs: hissələr arasında keçid
// bütün dərslər tək yolla irəliləyir: yuxarıda menyu yoxdur
function partBar(){const P=K.part;if(!P)return '';return `<div class="hs2"><p>${K.test?'Test toplusu':'Bu dərs'} <b>${P.of} hissədən</b> ibarətdir</p><div>${P.t.map((t,i)=>{const n=i+1,me=n===P.n,id=me?0:window.KP_SIB?.(n);return `<button class="${me?'on':''}" ${me?'aria-current="true"':id?`data-sib="${esc(id)}"`:'disabled'}><small>${n}-ci hissə${me?'':id?'':' · hələ açılmayıb'}</small><b>${esc(t)}</b></button>`}).join('<em>➜</em>')}</div></div>`}
// yalnız testdən ibarət toplu: oxunan bölmə yox, həll olunan sual sayılır
function testStat(bk){let q=0;try{q=Object.keys(JSON.parse(localStorage.getItem('kpbuild_'+KID+'_ok'))||{}).length}catch(e){}
 return `<div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><b>${bk?bk.n:0}/${K.test}</b><span>sual həll olunub</span></div><div class="stat"><b>${q}/${K.build?.length||0}</b><span>blok-sxem qurulub</span></div></div>`}
function home(){
 cur=0;const p=progress();
 const bs=window.KP_BANK_OK?K.secs.findIndex(s=>s.b.some(b=>b[0]==='w'&&(b[1]==='testBank'||b[1]==='pyBank')))+1:0,bk=bs&&window.KPB?.stat?.(KID,K.bank),run=bk&&bk.n&&bk.n<bk.of; // yarımçıq qalan toplu
 const next=[...Array(N)].map((_,i)=>i+1).find(n=>!isDone(n))||(run?bs:1);
 $('#app').innerHTML=`<section class="hero fade"><div><button class="back" data-lib>◀ Konspektlərim</button><span class="tag">${esc(K.tag||'Konspekt')}</span><h1>${esc(K.title)}</h1><p>${esc(K.sub||'')} · ${K.test?K.test+' sual':N+' bölmə'}</p></div>
 ${heroSVG()}</section>
 ${K.test?testStat(bk):`<div class="stats"><div class="stat"><b>${S.done.length}/${N}</b><span>bölmə oxunub</span></div><div class="stat"><b>${p}%</b><span>irəliləyiş</span></div><div class="stat"><b>${S.best==null?'—':S.best+'/'+(K.quiz?.length||0)}</b><span>ən yaxşı test</span></div></div>`}
 <button class="go" data-go="${next}">${S.done.length?'Davam et':'Başla'} · ${next}. ${esc(K.secs[next-1].t)}</button>
 ${run&&next!==bs?`<button class="nb" data-go="${bs}" style="width:100%;margin-top:10px;min-height:52px;padding:8px 14px;line-height:1.3;font-weight:700">Test bankına davam et · ${bk.n} / ${bk.of}</button>`:''}
 ${K.know0?`<div class="cb know"><div class="ct">💡 BİLİRSƏNMİ?</div>${K.know0}</div>`:''}
 ${partBar()}${secList(-1)}
 <p class="foot">© Rəhman Şərifov · ${K.cat==='py'?'Python':K.cat==='alq'?'Alqoritm':'İnformatika'}</p>`;
 scrollTo(0,0);
}

let PYB=[];
function block(b){
 const [k,v,x]=b,i=k==='code'||k==='sol'?PYB.push(b)-1:0;
 if(k==='sub')return `<div class="sub stp"><div class="stpl" aria-live="polite"><span></span><i>${v.map(()=>'<u></u>').join('')}</i></div>${v.map((p,j)=>`<div class="subp" data-subp="${j}" data-t="${esc(String(p.t).replace(/<[^>]+>/g,''))}" ${j?'hidden':''}><h3>${p.h||p.t}</h3>${p.b.map(q=>block(q)).join('')}</div>`).join('')}</div>`;
 if(k==='tree')return treeHTML(v,x,true);
 if(k==='code')return `<div class="w" data-py="${i}"></div>`;
 if(k==='sol')return `<details class="sol"><summary>${esc((x&&x.label)||'💡 Nümunə həllə bax')}</summary><div class="w" data-py="${i}"></div></details>`;
 if(k==='task')return `<div class="cb task"><div class="ct">✍️ SƏRBƏST İŞ</div>${v.startsWith('<p')?v:'<p>'+v+'</p>'}</div>`;
 if(k==='pre')return `<pre class="pyc">${window.PY?PY.hl(v):esc(v)}</pre>`;
 if(k==='p')return `<p>${v}</p>`;
 if(k==='h')return `<h3>${v}</h3>`;
 if(k==='cap')return `<p class="cap">${v}</p>`;
 if(k==='exam')return '';
 if(k==='quiz')return '<div class="w" data-w="quiz"></div>';
 const cb={rem:['📌 YADDA SAXLA!'],warn:['⚠️ DİQQƏT!'],know:['💡 BİLİRSƏNMİ?']}[k];
 if(cb)return `<div class="cb ${k}"><div class="ct">${cb[0]}</div>${v.startsWith('<p')?v:'<p>'+v+'</p>'}</div>`;
 if(k==='ul')return `<ul class="ar">${v.map(i=>`<li>${i}</li>`).join('')}</ul>`;
 if(k==='ol')return `<ol class="st">${v.map(i=>`<li>${i}</li>`).join('')}</ol>`;
 if(k==='tbl'){const tx=c=>String(c).replace(/<[^>]+>/g,'').trim(),card=v.length>=3&&x.some(r=>r.map(tx).join('').length>60);
  return `<div class="scroll"><table class="t stack${card?' tcard':''}${card&&x.length>1&&x.every(r=>tx(r[0]).length<=25)?' t1':''}"><thead><tr>${v.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${x.map(r=>`<tr>${r.map((c,i)=>`<td data-l="${esc(tx(v[i]||''))}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
 if(k==='chain')return `<div class="chain">${chainHTML(v)}</div>`;
 if(k==='cycle')return cycleHTML(v,x);
 if(k==='xl')return `<div class="xlb n${v.c}">${XL.table(v)}${x?`<p class="cap">${x}</p>`:''}</div>`;
 if(k==='w')return `<div class="w" data-w="${v}"></div>`;
 if(k==='yt')return kpYT(v.id,v.s,v.e,v.t,1);
 if(k==='img')return `<div class="gal${v.length===1?' one':''}">${v.map(([s,c])=>`<figure><img src="${s}" alt="${esc(c)}" loading="lazy" onerror="this.parentNode.remove()"><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>`;
 return '';
}
function treeHTML(r,kids,top,pm){const n=(kids||[]).length;
 const node=(t,c)=>`<div class="tr-n${c?' '+c:''}"><b>${t[0]}</b>${t[1]?`<small>${t[1]}</small>`:''}</div>`;
 const many=n>=(top?4:3)||(pm&&n>=2)||(n>=3&&kids.some(k=>(k[1]||'').length>40));
 const eq=n&&kids.some(k=>(k[1]||'').length>30);
 return `<div class="tree${top?' trtop':''}${many?' many':''}${eq?' eq':''}">${node(r,top?'root':'')}${n?`<div class="tr-ks">${kids.map((k,i)=>`<div class="tr-k" style="animation-delay:${.15+i*.12}s">${treeHTML([k[0],k[1]],k[2],false,many).replace('<div class="tree','<div class="tree sub')}</div>`).join('')}</div>`:''}</div>`}
// dairəvi proses: elementlər çevrə üzrə, oxlar dövr edir
function cycleHTML(v,c){const n=v.length,R=36,P=a=>[50+R*Math.cos(a*Math.PI/180),50+R*Math.sin(a*Math.PI/180)],A=i=>-90+i*360/n,g=n>4?20:24;
 const arcs=v.map((_,i)=>{const a1=A(i)+g,a2=A(i+1)-g,[x1,y1]=P(a1),[x2,y2]=P(a2);return `<path d="M${x1.toFixed(2)} ${y1.toFixed(2)} A${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}" marker-end="url(#cyar)" style="animation-delay:${(i+1)*.25}s"/>`}).join('');
 const nodes=v.map((s,i)=>{const [x,y]=P(A(i)),m=String(s[0]).match(/^(\d+)\s+(.*)$/);return `<div class="cyn" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--d:${i*.25}s;--p:${(i*4/n).toFixed(2)}s">${m?`<i>${m[1]}</i>${m[2]}`:s[0]}${s[1]?`<small>${s[1]}</small>`:''}</div>`}).join('');
 return `<div class="cyc"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><marker id="cyar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--red)"/></marker></defs><circle cx="50" cy="50" r="${R}" class="cyring"/>${arcs}</svg>${c?`<div class="cyc0">${c}</div>`:''}${nodes}<button aria-label="Yenidən göstər" data-replay>↻</button></div>`}
function chainHTML(v){return v.map((s,i)=>(i?`<em style="animation-delay:${i*.22-.1}s">➜</em>`:'')+`<span style="animation-delay:${i*.22}s">${s[0]}${s[1]?`<small>${s[1]}</small>`:''}</span>`).join('')+`<button aria-label="Yenidən göstər" data-replay>↻</button>`}

// ---------- oxu qapısı və səhvin geri qayıtması ----------
const gateBtns=q=>shuffle(q.o.map((t,i)=>i)).map(i=>`<button data-g="${i}">${q.o[i]}</button>`).join('');
const quizSec=()=>{const i=K.secs.findIndex(s=>s.b.some(b=>b[0]==='quiz'||b[0]==='w'&&b[1]==='quiz'));return i<0?N:i+1};
const dueOf=n=>(S.due||[]).filter(d=>n>=d.at&&K.secs[d.n-1]?.gate?.alt)[0];
function dueHTML(n){const d=dueOf(n);if(!d)return '';const q=K.secs[d.n-1].gate.alt;return `<div class="due" data-due="${d.n}"><small>Bunu «${esc(K.secs[d.n-1].t)}» bölməsində səhv etmişdin</small><p class="q">${q.q}</p><div class="gq">${gateBtns(q)}</div><div class="msg" hidden></div></div>`}
function bindGate(root,q,ok,bad){const m=root.querySelector('.msg');root.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=+b.dataset.g===q.a;b.classList.add(g?'ok':'bad');m.hidden=false;m.className='msg '+(g?'ok':'bad');if(g){root.querySelectorAll('[data-g]').forEach(x=>x.disabled=true);m.innerHTML='Düzdür. '+q.e;ok()}else{b.disabled=true;m.innerHTML='Bu deyil. Bir də düşün.';bad()}})}
function openGate(n,q,done){document.querySelector('.gate')?.remove();const g=document.createElement('div');g.className='gate';let miss=false;
 g.innerHTML=`<div class="gbox" role="dialog" aria-modal="true" aria-label="Bölməni bağlamaq üçün sual"><small>Bölməni bağlamaq üçün bir sual</small><p class="q">${q.q}</p><div class="gq">${gateBtns(q)}</div><div class="msg" hidden></div><div class="row gr"><button class="btn g" data-x>Mətnə qayıt</button></div></div>`;
 document.body.append(g);const close=()=>g.remove();g.querySelector('[data-x]').onclick=close;g.onclick=e=>{if(e.target===g)close()};addEventListener('hashchange',close,{once:true});
 bindGate(g,q,()=>{markDone(n);g.querySelector('.gr').innerHTML=`<button class="btn" data-k style="flex:1">${n<N?'Növbəti bölmə':'Bitir'}</button>`;const k=g.querySelector('[data-k]');k.onclick=()=>{close();done()};k.focus()},
  ()=>{if(!miss&&q.alt){miss=true;S.due=(S.due||[]).filter(d=>d.n!==n);S.due.push({n,at:Math.min(n+2,Math.max(quizSec(),n+1))});save()}})}
let STEPEND=false;
function bindDue(){const d=document.querySelector('.due');if(d){const k=+d.dataset.due,q=K.secs[k-1].gate.alt;bindGate(d,q,()=>{S.due=S.due.filter(x=>x.n!==k);save()},()=>{})}}
function bindSec(n,s){
 // bir yol: ‹ bir addım geri, əsas düymə bir addım irəli
 const B=$('#doneBtn'),L=document.querySelector('.stpl'),R=L&&L.parentNode,PP=[...document.querySelectorAll('.stp [data-subp]')],M=Math.max(1,PP.length),bk=document.querySelector('.nav .nb'),nx=()=>n<N?go(n+1):home();let at=0;
 const Pre=R?[...R.parentNode.children].filter(x=>x!==R&&!x.matches('.sh')&&(x.compareDocumentPosition(R)&4)):[];
 if(PP.length){const h=PP[0].querySelector('h3');if(h&&h.textContent.trim()===s.t)h.remove()}
 const show=(j,sc)=>{at=j;Pre.forEach(x=>x.hidden=j>0);PP.forEach((p,k)=>p.hidden=k!==j);if(L){L.querySelector('span').textContent=`${j+1} / ${M}`;L.querySelectorAll('u').forEach((u,k)=>u.className=k<=j?'on':'')}
  const e=j===M-1;B.classList.toggle('done',e&&isDone(n));if(e)B.textContent=(isDone(n)?'✓ Oxunub':'Oxudum ✓')+(n<N?' · növbəti bölmə':'');else B.textContent='Davamı: '+PP[j+1].dataset.t;bk.style.visibility=n===1&&!j?'hidden':'';if(sc)scrollTo({top:0})};
 bk.onclick=()=>{if(at)show(at-1,true);else if(n>1){STEPEND=true;go(n-1)}};
 B.onclick=()=>{if(at<M-1)return show(at+1,true);if(!isDone(n)&&s.gate)return openGate(n,s.gate,nx);markDone(n);nx()};
 show(STEPEND?M-1:0);STEPEND=false;bindDue()
}
function section(n){
 cur=n;const s=K.secs[n-1];
 PYB=[];
 $('#app').innerHTML=`<div class="fade"><div class="sh">${crumb(n)}<h2>${esc(s.t)}</h2></div>${partTop(n)}${dueHTML(n)}${s.b.map(b=>block(b)).join('')}</div>
 <div class="nav"><div><button class="nb" aria-label="Geri"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="go" id="doneBtn"></button></div></div>`;
 progress();
 document.querySelectorAll('[data-py]').forEach(d=>{try{const b=PYB[+d.dataset.py];PY.mount(d,Object.assign({code:b[1]},b[2]||{}))}catch(e){d.innerHTML='<div class="msg bad">Kod hissəsi açılmadı.</div>';console.error(e)}});
 document.querySelectorAll('[data-w="testBank"],[data-w="pyBank"],[data-w="alBoard"]').forEach(d=>{if(!window.KP_BANK_OK){const bd=d.dataset.w==='alBoard';d.removeAttribute('data-w');d.innerHTML=`<div class="msg" style="text-align:center;padding:22px 14px;background:var(--pan)"><div style="font-size:40px">🔒</div><b>${bd?'Bu tapşırıqlar':'Test bankı'} hələ bağlıdır.</b><br>Müəllim bu dərsi keçəndən sonra açacaq.</div>`}});
 document.querySelectorAll('[data-w]').forEach(d=>{try{W[d.dataset.w](d)}catch(e){d.innerHTML='<div class="msg bad">Bu hissə açılmadı.</div>';console.error(e)}});
 bindSec(n,s);
 scrollTo(0,0);
}
function go(n){location.hash='k-'+KID+(n?'-'+n:'')}
window.Reader={open(id,data,prog,n){if(KID!==id){K=data;KID=id;N=K.secs.length;S={done:[],best:null};try{S=Object.assign(S,JSON.parse(localStorage.getItem('kp_'+id)||'{}'))}catch(e){}
 S=window.kpMig(S,K);if(K.v>1)S.v=K.v;prog=window.kpMig(prog,K);
 if(prog){S.done=[...new Set([...(S.done||[]),...(prog.done||[])])];if(prog.best!=null&&(S.best==null||prog.best>S.best))S.best=prog.best}}
 n>=1&&n<=N?section(n):home()},state:()=>S,close(){cur=0;KID=null}};

document.addEventListener('click',e=>{
 const sb=e.target.closest('[data-sib]');if(sb){location.hash='k-'+sb.dataset.sib;return}
 const g=document.body.classList.contains('rd')&&e.target.closest('[data-go]');if(g&&g.dataset.go!==''){go(+g.dataset.go);return}
 const r=e.target.closest('[data-replay]');if(r){const c=r.parentElement;c.innerHTML=c.innerHTML;}
});

// ===== kiçik köməkçilər =====
const head=(t,tag='İNTERAKTİV')=>`<div class="wh"><i>${tag}</i>${t}</div>`;
const seg=(items,on)=>`<div class="seg">${items.map((x,i)=>`<button data-i="${i}" class="${i===on?'on':''}">${x}</button>`).join('')}</div>`;
function bindSeg(root,fn){root.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{root.querySelectorAll('.seg button').forEach(x=>x.classList.toggle('on',x===b));fn(+b.dataset.i)})}
const dtable=(h,rows,opt={})=>`<div class="scroll"><table class="dt">${h?`<tr>${h.map((x,i)=>`<th data-c="${i}" class="${opt.pick?'pick':''}">${x}</th>`).join('')}</tr>`:''}${rows.map((r,ri)=>`<tr data-r="${ri}">${r.map((c,ci)=>`<td data-c="${ci}">${c}</td>`).join('')}</tr>`).join('')}</table></div>`;

// ===== ŞƏRT HESABLAYICI (and / or / not, şablon * ?) =====
function tokenize(s){
 const re=/\s*(?:("[^"]*"|“[^”]*”|'[^']*')|(\d+(?:[.,]\d+)?)|(<>|>=|<=|=|>|<)|([()])|([\p{L}_][\p{L}\p{N}_]*))/uy;
 const out=[];re.lastIndex=0;let m;
 while(re.lastIndex<s.length){if(!s.slice(re.lastIndex).trim())break;m=re.exec(s);if(!m)throw new Error('Tanınmayan simvol: '+s.slice(re.lastIndex).trim()[0]);
  if(m[1])out.push({t:'str',v:m[1].slice(1,-1)});else if(m[2])out.push({t:'num',v:+m[2].replace(',','.')});else if(m[3])out.push({t:'op',v:m[3]});else if(m[4])out.push({t:m[4]});else{const w=low(m[5]);out.push(['and','or','not'].includes(w)?{t:w}:{t:'id',v:m[5]})}}
 return out}
function parse(src){
 const tk=tokenize(src);let i=0;const atoms=[];
 const pk=()=>tk[i],nx=()=>tk[i++];
 function E(){let a=A();while(pk()?.t==='or'){nx();a={t:'or',a,b:A()}}return a}
 function A(){let a=U();while(pk()?.t==='and'){nx();a={t:'and',a,b:U()}}return a}
 function U(){if(pk()?.t==='not'){nx();return{t:'not',a:U()}}return P()}
 function P(){const t=nx();if(!t)throw new Error('Sorğu yarımçıq qaldı');
  if(t.t==='('){const e=E();if(nx()?.t!==')')throw new Error('Mötərizə bağlanmayıb');return e}
  if(t.t!=='id')throw new Error('Sahənin adı gözlənilirdi');
  const op=nx();if(op?.t!=='op')throw new Error(`“${t.v}” sahəsindən sonra müqayisə işarəsi (=, >, <…) olmalıdır`);
  const v=nx();if(!v||!['str','num','id'].includes(v.t))throw new Error('Müqayisə üçün qiymət yazılmayıb');
  const a={t:'cmp',f:t.v,op:op.v,v,src:`${t.v}${op.v}${v.t==='str'?'"'+v.v+'"':v.v}`};atoms.push(a);return a}
 const ast=E();if(i<tk.length)throw new Error('Artıq simvol var: sorğunu yoxlayın');
 return{ast,atoms}}
function fieldVal(row,f){const k=Object.keys(row).find(x=>low(x)===low(f));if(k===undefined)throw new Error(`“${f}” adlı sahə yoxdur`);return row[k]}
function patRe(p){return new RegExp('^'+[...low(p)].map(c=>c==='*'?'.*':c==='?'?'.':c.replace(/[.+^${}()|[\]\\]/g,'\\$&')).join('')+'$','u')}
function cmp(row,a){
 const l=fieldVal(row,a.f);let r=a.v.v;
 if(a.v.t==='id'){try{r=fieldVal(row,a.v.v)}catch(e){r=a.v.v}}
 if(typeof r==='string'&&/[*?]/.test(r)&&(a.op==='='||a.op==='<>')){const m=patRe(r).test(low(l));return a.op==='='?m:!m}
 let x=l,y=r;
 if(!isNaN(+x)&&!isNaN(+y)&&x!==''&&y!==''){x=+x;y=+y}else{x=low(x);y=low(y)}
 const c=typeof x==='number'?x-y:azCmp(x,y);
 return{'=':c===0,'<>':c!==0,'>':c>0,'<':c<0,'>=':c>=0,'<=':c<=0}[a.op]}
function ev(row,n){if(n.t==='cmp')return cmp(row,n);if(n.t==='not')return!ev(row,n.a);if(n.t==='and')return ev(row,n.a)&&ev(row,n.b);return ev(row,n.a)||ev(row,n.b)}
const DY=b=>b?'<span class="D">D</span>':'<span class="Y">Y</span>';

// ===== VİDJETLƏR =====
const W={};

W.dbIntro=el=>{
 const H=['Ad','Soyad','FİN'],R=[['Aysel','Məmmədova','5XK2LP9'],['Kənan','Əliyev','7MN4QR1'],['Leyla','Quliyeva','2AB8CD3']];
 const cells=[...H.map((t,c)=>({t,r:0,c,h:1})),...R.flatMap((r,ri)=>r.map((t,c)=>({t,r:ri+1,c})))];
 el.innerHTML=head('Nizamsız informasiya ➜ verilənlər bazası','ANİMASİYA')+`<div id="dbS" style="position:relative;height:200px;border-radius:12px;background:var(--pan);overflow:hidden"></div><div class="row" style="margin-top:10px"><button class="btn" id="dbB">Nizamla ➜</button><span id="dbM" style="font-size:14px;color:var(--mut)">Kağızlara səpələnmiş məlumatda axtarış çətindir.</span></div>`;
 const st=el.querySelector('#dbS');
 st.innerHTML=cells.map((c,i)=>`<span data-i="${i}" style="position:absolute;padding:4px 8px;border-radius:7px;font-size:13px;font-weight:${c.h?700:500};background:${c.h?'var(--redb)':'var(--bg)'};color:${c.h?'#fff':'var(--ink)'};box-shadow:0 1px 3px #0002;transition:all .8s cubic-bezier(.5,0,.2,1) ${i*.04}s;white-space:nowrap">${c.t}</span>`).join('');
 let ord=false;const sp=[...st.children];
 const mess=()=>sp.forEach(s=>{s.style.left=(5+Math.random()*62)+'%';s.style.top=(6+Math.random()*72)+'%';s.style.transform=`rotate(${(Math.random()*40-20)|0}deg)`});
 const order=()=>sp.forEach((s,i)=>{const c=cells[i];s.style.left=(6+c.c*31)+'%';s.style.top=(12+c.r*44)+'px';s.style.transform='none'});
 mess();
 el.querySelector('#dbB').onclick=e=>{ord=!ord;ord?order():mess();e.target.textContent=ord?'↺ Qarışdır':'Nizamla ➜';el.querySelector('#dbM').textContent=ord?'İndi hər abituriyent bir sətirdə, hər xarakteristika bir sütunda — axtarış asandır.':'Kağızlara səpələnmiş məlumatda axtarış çətindir.'};
};

W.models=el=>{
 const M=[{n:'İyerarxik',N:{A:[180,30],B1:[80,105],B2:[180,105],B3:[280,105],C1:[30,185],C2:[80,185],C3:[130,185],C4:[230,185],C5:[280,185],C6:[330,185]},E:[['A','B1'],['A','B2'],['A','B3'],['B1','C1'],['B1','C2'],['B1','C3'],['B3','C4'],['B3','C5'],['B3','C6']]},
 {n:'Şəbəkə',N:{A1:[125,30],A2:[235,30],B1:[60,105],B2:[180,105],B3:[300,105],C1:[25,185],C2:[95,185],C3:[165,185],C4:[245,185],C5:[330,185]},E:[['A1','B1'],['A1','B2'],['A1','B3'],['A2','B2'],['A2','B3'],['B1','C1'],['B1','C2'],['B1','C3'],['B2','C3'],['B2','C4'],['B2','C5'],['B3','C4'],['B3','C5']]}];
 el.innerHTML=head('İyerarxik və şəbəkə modeli')+seg(M.map(m=>m.n),0)+`<svg viewBox="0 0 360 215" style="width:100%;display:block"></svg><div class="msg">Bir bəndə (dairəyə) toxunun — onun kökə gedən yolları işıqlanacaq.</div>`;
 const svg=el.querySelector('svg'),msg=el.querySelector('.msg');let m=M[0];
 const col=k=>k[0]==='A'?'#c3262d':k[0]==='B'?'#2d55c8':'#178a3e';
 const parents=k=>m.E.filter(e=>e[1]===k).map(e=>e[0]);
 const paths=k=>{const p=parents(k);return p.length?p.flatMap(x=>paths(x).map(q=>[...q,k])):[[k]]};
 function draw(){
  svg.innerHTML=(m.n==='İyerarxik'?['I','II','III'].map((l,i)=>`<text x="2" y="${34+i*77}" font-size="10" fill="var(--mut)">${l}</text>`).join(''):'')+m.E.map((e,i)=>{const a=m.N[e[0]],b=m.N[e[1]];return `<line data-e="${e[0]}-${e[1]}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--mut)" stroke-width="2.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="transition:stroke .3s"><animate attributeName="stroke-dashoffset" from="1" to="0" dur=".5s" begin="${i*.07}s" fill="freeze"/></line>`}).join('')+
  Object.entries(m.N).map(([k,[x,y]])=>`<g data-n="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="19" fill="var(--bg)" stroke="${col(k)}" stroke-width="3"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" font-weight="700" fill="${col(k)}">${k}</text></g>`).join('');
  svg.querySelectorAll('[data-n]').forEach(g=>g.onclick=()=>pick(g.dataset.n));
 }
 function pick(k){
  const ps=paths(k);svg.querySelectorAll('line').forEach(l=>{l.setAttribute('stroke','var(--line)');l.setAttribute('stroke-width','2')});
  ps.forEach(p=>p.forEach((x,i)=>{if(i){const l=svg.querySelector(`[data-e="${p[i-1]}-${x}"]`);l.setAttribute('stroke','#e0a100');l.setAttribute('stroke-width','5')}}));
  svg.querySelectorAll('circle').forEach(c=>c.setAttribute('stroke-width',c.parentNode.dataset.n===k?6:3));
  const par=parents(k);
  msg.innerHTML=!par.length?`<b>${k}</b> — ${m.n==='İyerarxik'?'kök təpəsidir (yalnız bir olur).':'ən yuxarı səviyyədəki element.'}`:
   `<b>${k}</b>: ${par.length} “valideyn” (${par.join(', ')}) · yuxarıya <b>${ps.length}</b> yol. ${ps.length===1?'Hər elementə kökdən yalnız bir yol — <b>iyerarxik</b> quruluş.':'Bir neçə yol var — bu <b>şəbəkə</b> modelidir.'}`;
 }
 bindSeg(el,i=>{m=M[i];draw();msg.textContent='Bir bəndə (dairəyə) toxunun — onun kökə gedən yolları işıqlanacaq.'});draw();
};

W.anatomy=el=>{
 const H=['🔑 ID','Ad','Soyad','İxtisasKodu','Bal'],R=[[1,'Səid','Müslümzadə',1,612],[2,'Əli','İbiyev',1,587],[3,'Qüdrət','Aslanov',3,645],[4,'Nigar','Həsənova',2,598]];
 el.innerHTML=head('Cədvəlin quruluşu')+seg(['Sahə = sütun','Yazı = sətir','Başlıca açar','Xana'],0)+dtable(H,R)+`<div class="msg"></div>`;
 let mode=0;const msg=el.querySelector('.msg');
 function show(r,c){
  el.querySelectorAll('td,th').forEach(x=>x.classList.remove('hl'));el.querySelectorAll('tr').forEach(x=>x.classList.remove('hr'));
  if(mode===0){el.querySelectorAll(`[data-c="${c}"]`).forEach(x=>x.classList.add('hl'));msg.innerHTML=`<b>Sahə (field)</b> “${H[c].replace('🔑 ','')}” — obyektin bir xarakteristikası. Cədvəldə <b>${H.length} sahə</b> var.`}
  if(mode===1){el.querySelector(`tr[data-r="${r}"]`).classList.add('hr');msg.innerHTML=`<b>Yazı (record)</b> №${r+1} — bir abituriyent (${R[r][1]} ${R[r][2]}) haqqında bütün verilənlər. Başlıq sətri yazı deyil: cədvəldə <b>${R.length} yazı</b> var.`}
  if(mode===2){el.querySelectorAll('[data-c="0"]').forEach(x=>x.classList.add('hl'));msg.innerHTML='<b>Başlıca açar</b> — ID. Qiymətləri təkrarlanmır: 1, 2, 3, 4. Hər yazını birmənalı tanıdır.'}
  if(mode===3){const td=el.querySelector(`tr[data-r="${r}"] td[data-c="${c}"]`);td.classList.add('hl');el.querySelector(`tr[data-r="${r}"]`).classList.add('hr');el.querySelectorAll(`td[data-c="${c}"]`).forEach(x=>x.classList.add('hl'));msg.innerHTML=`Sahə ilə yazının kəsişməsi — <b>bir verilən elementi</b> (xana): <b>${R[r][c]}</b>`}
 }
 el.querySelectorAll('td').forEach(td=>td.onclick=()=>show(+td.parentNode.dataset.r,+td.dataset.c));
 bindSeg(el,i=>{mode=i;show(2,2)});show(0,2);
};

W.count=el=>{
 const pool={ID:i=>i+1,Ad:()=>shuffle(['Aysel','Kənan','Leyla','Orxan','Nərgiz','Tural','Səbinə','Murad'])[0],Soyad:()=>shuffle(['Əliyev','Quliyeva','Həsənov','Rzayeva','Babayev'])[0],Sinif:()=>shuffle(['9A','10B','11A','10A','11B'])[0],Bal:()=>300+(Math.random()*400|0),Yaş:()=>15+(Math.random()*3|0),Şəhər:()=>shuffle(['Bakı','Sumqayıt','Gəncə','Şəki'])[0]};
 let c,r,g={s:0,y:0};
 function gen(){c=3+(Math.random()*4|0);r=2+(Math.random()*5|0);const fs=['ID',...shuffle(Object.keys(pool).slice(1))].slice(0,c);g={s:0,y:0};
  el.innerHTML=head('Neçə sahə, neçə yazı?','MƏŞQ')+dtable(fs,[...Array(r)].map((_,i)=>fs.map(f=>pool[f](i))))+
  `<div class="row" style="margin-top:12px;gap:14px">${['s','y'].map(k=>`<div class="row"><b style="width:52px">${k==='s'?'Sahə':'Yazı'}:</b><button class="btn g" data-k="${k}" data-d="-1">−</button><b data-v="${k}" style="min-width:24px;text-align:center;font-size:20px">0</b><button class="btn g" data-k="${k}" data-d="1">+</button></div>`).join('')}</div>
  <div class="row" style="margin-top:10px"><button class="btn" id="cC">Yoxla</button><button class="btn g" id="cN">Yeni cədvəl</button></div><div class="msg" hidden></div>`;
  el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;g[k]=Math.max(0,g[k]+ +b.dataset.d);el.querySelector(`[data-v="${k}"]`).textContent=g[k]});
  el.querySelector('#cN').onclick=gen;
  el.querySelector('#cC').onclick=()=>{const m=el.querySelector('.msg');m.hidden=false;const ok=g.s===c&&g.y===r;m.className='msg '+(ok?'ok':'bad');m.textContent=ok?`Düzdür! ${c} sahə, ${r} yazı.`:`Yenidən sayın. İpucu: sahə = sütun; başlıq sətri yazı sayılmır.${g.y===r+1?' (Başlıq sətrini də saymısınız!)':''}`};
 }
 gen();
};

W.pkey=el=>{
 const T=[{n:'Şagirdlər',h:['Ad','Soyad','Sinif','FİN','Bal'],r:[['Aysel','Əliyeva','10A','5XK2LP9','612'],['Kənan','Əliyev','10A','7MN4QR1','587'],['Aysel','Quliyeva','11B','2AB8CD3','645'],['Murad','Həsənov','10B','9TT3ZE5','587']]},
 {n:'Kitablar',h:['Kitab_adı','Müəllif','Ştrix_kod','Qiymət','Nəşr_ili'],r:[['Hekayələr','C. Məmmədquluzadə','4760001','5','2019'],['Sərgüzəşt','M.F. Axundzadə','4760002','7','2019'],['Hekayələr','Ə. Haqverdiyev','4760003','5','2021'],['Dədə Qorqud','—','4760004','9','2016']]}];
 let k=0;
 function show(){const t=T[k];el.innerHTML=head(`“${t.n}” cədvəlində açar sahəni tapın`,'MƏŞQ')+`<p style="margin:0 0 8px;font-size:15px">Sütun başlığına toxunun:</p>`+dtable(t.h,t.r,{pick:1})+`<div class="msg">Heç bir qiyməti təkrarlanmayan sahə açar ola bilər.</div>`;
  el.querySelectorAll('th').forEach(th=>th.onclick=()=>{const c=+th.dataset.c,vals=t.r.map(r=>r[c]),dup=vals.filter((v,i)=>vals.indexOf(v)!==i);
   el.querySelectorAll('td').forEach(td=>td.classList.remove('dup','uq'));
   el.querySelectorAll(`td[data-c="${c}"]`).forEach(td=>td.classList.add(dup.includes(td.textContent)?'dup':'uq'));
   const m=el.querySelector('.msg');
   if(dup.length){m.className='msg bad';m.innerHTML=`“${t.h[c]}” açar ola bilməz: <b>${[...new Set(dup)].join(', ')}</b> təkrarlanır.`}
   else{m.className='msg ok';m.innerHTML=`Düzdür! “${t.h[c]}” sahəsində təkrar yoxdur — başlıca açar ola bilər. 🔑 `+(k<T.length-1?'<button class="btn" style="margin-left:6px">Növbəti cədvəl ➜</button>':'');const b=m.querySelector('button');if(b)b.onclick=()=>{k++;show()}}
  })}
 show();
};

const RELS=[
 {n:'Birin birə · 1 : 1',L:'Ölkələr',R:'Paytaxtlar',l:['Azərbaycan','Gürcüstan','Türkiyə'],r:['Bakı','Tbilisi','Ankara'],e:[[0,0],[1,1],[2,2]],t:'Hər ölkənin <b>yalnız bir</b> paytaxtı, hər paytaxtın bir ölkəsi var.'},
 {n:'Birin çoxa · 1 : Ç',L:'İxtisaslar',R:'Abituriyentlər',l:['Komp. elmləri','Riyaziyyat'],r:['Aysel','Kənan','Leyla','Orxan'],e:[[0,0],[0,1],[1,2],[1,3]],t:'Bir ixtisası <b>bir neçə</b> abituriyent seçir, hər abituriyent isə bir ixtisas.'},
 {n:'Çoxun birə · Ç : 1',L:'Abituriyentlər',R:'Ali məktəblər',l:['Aysel','Kənan','Leyla','Orxan'],r:['BDU','ADA'],e:[[0,0],[1,0],[2,1],[3,0]],t:'<b>Bir neçə</b> abituriyentə bir ali məktəb uyğundur.'},
 {n:'Çoxun çoxa · Ç : Ç',L:'Müəllimlər',R:'Şagirdlər',l:['Rəhman m.','Nigar m.','Elçin m.'],r:['Aysel','Kənan','Leyla'],e:[[0,0],[0,1],[0,2],[1,0],[1,2],[2,1],[2,2]],t:'Bir müəllim çox şagirdə dərs deyir, bir şagird də çox müəllimdən dərs alır.'}];
W.rel=el=>{
 el.innerHTML=head('4 əlaqə tipi')+seg(RELS.map(r=>r.n.split(' · ')[1]),1)+`<svg viewBox="0 0 360 230" style="width:100%;display:block"></svg><div class="msg"></div>`;
 const svg=el.querySelector('svg');
 function show(i){const d=RELS[i];const Y=(n,k)=>50+k*(170/n)+(170/n-34)/2;
  const box=(x,list,side)=>list.map((t,k)=>`<g><rect x="${x}" y="${Y(list.length,k)}" width="118" height="34" rx="9" fill="${side?'var(--tealt)':'var(--redt)'}" stroke="${side?'var(--teal)':'var(--red)'}"/><text x="${x+59}" y="${Y(list.length,k)+22}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${t}</text></g>`).join('');
  svg.innerHTML=`<text x="70" y="28" text-anchor="middle" font-weight="800" font-size="14" fill="var(--red)">${d.L}</text><text x="290" y="28" text-anchor="middle" font-weight="800" font-size="14" fill="var(--teal)">${d.R}</text>`+
  d.e.map(([a,b],k)=>`<path d="M129 ${Y(d.l.length,a)+17} C180 ${Y(d.l.length,a)+17},180 ${Y(d.r.length,b)+17},231 ${Y(d.r.length,b)+17}" fill="none" stroke="#e0a100" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" dur=".45s" begin="${k*.18}s" fill="freeze"/></path>`).join('')+box(11,d.l,0)+box(231,d.r,1);
  el.querySelector('.msg').innerHTML=`<b>${d.n}</b> — ${d.t}`}
 bindSeg(el,show);show(1);
};

W.abtSchema=el=>{
 el.innerHTML=head('“Abituriyent” bazasının sxemi','ANİMASİYA')+`<svg viewBox="0 0 360 250" style="width:100%;display:block"><style>.fl{stroke-dasharray:6 6;animation:fw 1s linear infinite}@keyframes fw{to{stroke-dashoffset:-12}}</style>
 <path class="fl" d="M118 52 H150 V190 H128" fill="none" stroke="#c3262d" stroke-width="2.5"/><path class="fl" d="M242 52 H215 V200 H236" fill="none" stroke="#c3262d" stroke-width="2.5"/>
 ${[[4,8,'İxtisaslar','#2d55c8',['🔑 İxtisasKodu','İxtisasın şifri','İxtisasın adı']],[244,8,'Ali məktəblər','#c4570c',['🔑 AliməktəbKodu','Ali məktəbin adı']],[120,120,'Abituriyent','#0b7a68',['🔑 AbituriyentKodu','Ad, Soyad','İxtisasKodu','AliməktəbKodu']]].map(([x,y,n,c,f])=>`<g><rect x="${x}" y="${y}" width="114" height="${26+f.length*21}" rx="8" fill="var(--bg)" stroke="${c}" stroke-width="2"/><rect x="${x}" y="${y}" width="114" height="24" rx="8" fill="${c}"/><text x="${x+57}" y="${y+17}" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">${n}</text>${f.map((t,i)=>`<text x="${x+8}" y="${y+42+i*21}" font-size="11" fill="var(--ink)" font-weight="${i?500:700}">${t}</text>`).join('')}</g>`).join('')}
 <text x="124" y="46" font-size="14" font-weight="800" fill="#c3262d">1</text><text x="104" y="186" font-size="16" font-weight="800" fill="#c3262d">∞</text><text x="226" y="46" font-size="14" font-weight="800" fill="#c3262d">1</text><text x="238" y="196" font-size="16" font-weight="800" fill="#c3262d">∞</text>
 <text x="4" y="232" font-size="11" fill="var(--mut)">“1” tərəfi — aparıcı cədvəl</text><text x="356" y="232" text-anchor="end" font-size="11" fill="var(--mut)">“∞ / çox” tərəfi — asılı cədvəl</text></svg>`;
};

W.relGame=el=>{
 const Q=shuffle([['Ölkələr','Paytaxtlar',0],['Şairlər','Şeirlər',1],['Müəllimlər','Tələbələr',3],['Rayonlar','Kəndlər',1],['Nazirliklər','Şöbələr',1],['Abituriyentlər','Ali məktəb',2],['Vətəndaşlar','Şəxsiyyət vəsiqələri',0],['Aktyorlar','Filmlər',3]]);
 const O=['1 : 1','1 : Ç','Ç : 1','Ç : Ç','1 : 2'];let i=0,sc=0;
 function show(){if(i>=Q.length){el.innerHTML=head('Əlaqənin tipini tap','OYUN')+`<div class="msg ok">Nəticə: ${sc} / ${Q.length}</div><button class="btn" style="margin-top:10px">Yenidən</button>`;el.querySelector('.btn').onclick=()=>{i=0;sc=0;show()};return}
  const q=Q[i];el.innerHTML=head(`Əlaqənin tipini tap · ${i+1}/${Q.length}`,'OYUN')+`<p class="q">${q[0]} — ${q[1]}</p><div class="opt">${O.map((o,k)=>`<button data-k="${k}">${o}</button>`).join('')}</div><div class="msg" hidden></div>`;
  el.querySelectorAll('.opt button').forEach(b=>b.onclick=()=>{if(el.querySelector('.opt .ok'))return;const k=+b.dataset.k,ok=k===q[2];if(ok)sc++;b.classList.add(ok?'ok':'bad');el.querySelector(`[data-k="${q[2]}"]`).classList.add('ok');const m=el.querySelector('.msg');m.hidden=false;m.className='msg '+(ok?'ok':'bad');m.innerHTML=(ok?'Düzdür!':k===4?'“Birin ikiyə” adlı əlaqə tipi yoxdur!':'Səhv.')+` <button class="btn" style="margin-left:6px">Növbəti ➜</button>`;m.querySelector('button').onclick=()=>{i++;show()}})}
 show();
};

W.vbis=el=>{
 const I=shuffle([['Access',1],['MySQL',1],['PostgreSQL',1],['Oracle',1],['Yukon',1],['Open Office Database',1],['Excel',0,'cədvəl prosessoru'],['CorelDraw',0,'qrafik redaktor'],['Pascal',0,'proqramlaşdırma dili'],['Word',0,'mətn redaktoru'],['PowerPoint',0,'təqdimat proqramı']]);
 el.innerHTML=head('Hansılar VBİS-dir? Toxunun','OYUN')+`<div class="chips">${I.map((x,i)=>`<button class="chip" data-i="${i}">${x[0]}</button>`).join('')}</div><div class="msg">Tapılan VBİS: 0 / 6</div>`;
 let f=0;el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const x=I[+b.dataset.i];if(b.dataset.done)return;b.dataset.done=1;
  b.style.background=x[1]?'var(--okb)':'var(--badt)';b.style.color=x[1]?'#fff':'var(--bad)';b.style.borderColor='transparent';
  if(x[1])f++;else b.innerHTML=`${x[0]} ✘ <small>— ${x[2]}</small>`;
  const m=el.querySelector('.msg');m.className='msg'+(f===6?' ok':'');m.textContent=f===6?'Əla! 6 VBİS-in hamısını tapdınız.':`Tapılan VBİS: ${f} / 6`});
};

function flipCards(el,title,cards){
 el.innerHTML=head(title,'KARTLAR')+`<p style="margin:0 0 8px;font-size:14px;color:var(--mut)">Karta toxunun — çevrilsin.</p><div class="cards">${cards.map(c=>`<button class="fc"><span class="in"><span class="f"><b>${c[0]}</b><span>${c[1]}</span></span><span class="bk">${c[2]}${c[3]?`<em>${c[3]}</em>`:''}</span></span></button>`).join('')}</div>`;
 el.querySelectorAll('.fc').forEach(b=>b.onclick=()=>b.classList.toggle('on'));
}
W.objects=el=>flipCards(el,'Access-in 4 əsas obyekti',[['Table','Cədvəl','Verilənləri yazılar və sahələr şəklində saxlayır — bazanın əsası.'],['Query','Sorğu','Bir və ya bir neçə cədvəldən lazımi verilənləri seçir, hesablayır.'],['Form','Forma','Verilənləri daxil etmək, baxmaq, redaktə etmək üçün elektron blank.'],['Report','Hesabat','Verilənləri çap formasında təqdim edir.']]);
const TYPES=[['Text','Mətn','Mətn tipli verilənlər; 1–255 simvol.','Ad, Ünvan, Telefon'],['Number','Ədəd','Tam və həqiqi ədədlər.','Bal, Yaş, Say'],['Date/Time','Tarix/Vaxt','Tarix və vaxtın daxil edilməsi.','03.01.2022'],['AutoNumber','Sayğac','Avtomatik artan tam ədəd; adətən açar sahə üçün.','ID: 1, 2, 3 …'],['Currency','Pul','Pulun məbləği və pul vahidi.','750,00 ₼'],['MEMO','Yaddaş','Böyük mətn; sahədə onun yerinin göstəricisi qalır.','Tərcümeyi-hal'],['Yes/No','Məntiqi','Yalnız iki qiymət: 1/0, Bəli/Xeyr.','Ödənilib?'],['Hyperlink','Hiperistinad','Hiperistinadların saxlanması.','www.dim.gov.az'],['Attachment','Qoşma','Bir xanada bir və ya bir neçə fayl; xanada 📎 və sayı görünür.','Şəkil, sənəd']];
W.types=el=>flipCards(el,'Access-də 9 verilənlər tipi',TYPES);
W.typeQuiz=el=>{
 const Q=shuffle([['Telefon nömrəsi (+994 …)',0],['Abituriyentin balı',1],['Doğum tarixi',2],['Hər yeni yazıda avtomatik 1, 2, 3 … olan ID',3],['Təqaüdün məbləği (₼)',4],['Uzun tərcümeyi-hal mətni',5],['Ödəniş edilib? (Bəli/Xeyr)',6],['Məktəbin saytının ünvanı',7],['Şagirdin şəkli və ərizəsi',8]]);let i=0,sc=0;
 function show(){if(i>=Q.length){el.innerHTML=head('Bu sahə hansı tipdə olmalıdır?','OYUN')+`<div class="msg ok">Nəticə: ${sc} / ${Q.length}</div><button class="btn" style="margin-top:10px">Yenidən</button>`;el.querySelector('.btn').onclick=()=>{i=0;sc=0;show()};return}
  const q=Q[i],opts=shuffle([q[1],...shuffle([...Array(9).keys()].filter(x=>x!==q[1])).slice(0,3)]);
  el.innerHTML=head(`Bu sahə hansı tipdə olmalıdır? · ${i+1}/${Q.length}`,'OYUN')+`<p class="q">${q[0]}</p><div class="opt">${opts.map(k=>`<button data-k="${k}">${TYPES[k][0]}</button>`).join('')}</div><div class="msg" hidden></div>`;
  el.querySelectorAll('.opt button').forEach(b=>b.onclick=()=>{if(el.querySelector('.opt .ok'))return;const ok=+b.dataset.k===q[1];if(ok)sc++;b.classList.add(ok?'ok':'bad');el.querySelector(`[data-k="${q[1]}"]`).classList.add('ok');const m=el.querySelector('.msg');m.hidden=false;m.className='msg '+(ok?'ok':'bad');m.innerHTML=`${ok?'Düzdür!':'Səhv.'} ${TYPES[q[1]][0]} — ${TYPES[q[1]][2]} <button class="btn" style="margin-left:6px">Növbəti ➜</button>`;m.querySelector('button').onclick=()=>{i++;show()}})}
 show();
};

W.views=el=>{
 const F=[['ID','AutoNumber','Long Integer · Indexed: Yes (No Duplicates)'],['Ad','Text','Field Size: 255'],['Soyad','Text','Field Size: 255'],['Doğum_tarixi','Date/Time','Format: Short Date'],['Bal','Number','Field Size: Long Integer']];
 const R=[[1,'Aysel','Məmmədova','12.03.2009',612],[2,'Kənan','Əliyev','05.11.2008',587]];
 let v=0,sel=0;
 el.innerHTML=head('Datasheet View ⇄ Design View')+`<div class="acc"><div class="tb"><button class="vbtn pulse" id="vB">View ▾</button><span id="vN"></span>Table1</div><div class="stage" id="vS"></div></div>`;
 function draw(){const s=el.querySelector('#vS');el.querySelector('#vN').textContent=v?'Design View · ':'Datasheet View · ';
  s.innerHTML=v?`<div>${dtable(['','Field Name','Data Type'],F.map((f,i)=>[i?'':'<span class="key">🔑</span>',f[0],f[1]]))}<div class="msg" style="font-size:14px"><b>Field Properties · ${F[sel][0]}:</b> ${F[sel][2]}</div><p style="font-size:13px;color:var(--mut);margin:6px 0 0">Sətrə toxunun — sahənin xassələri görünsün.</p></div>`
  :`<div>${dtable(F.map(f=>f[0]),[...R,['(New)','','','','']])}<p style="font-size:13px;color:var(--mut);margin:8px 0 0">Burada <b>verilənlər</b> daxil edilir. Strukturu dəyişmək üçün <b>View</b> ➜ Design View.</p></div>`;
  if(v)s.querySelectorAll('tr[data-r]').forEach(tr=>{tr.style.cursor='pointer';if(+tr.dataset.r===sel)tr.classList.add('hr');tr.onclick=()=>{sel=+tr.dataset.r;draw()}});
 }
 el.querySelector('#vB').onclick=e=>{v^=1;e.target.classList.remove('pulse');draw()};draw();
};

W.relBuild=el=>{
 el.innerHTML=head('Əlaqənin qurulması və tamlıq','SİMULYATOR')+`<svg viewBox="0 0 360 120" style="width:100%;display:block">
 <rect x="6" y="6" width="140" height="78" rx="8" fill="var(--bg)" stroke="#2d55c8" stroke-width="2"/><rect x="6" y="6" width="140" height="22" rx="8" fill="#2d55c8"/><text x="76" y="22" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">İxtisaslar</text><text x="14" y="48" font-size="12" font-weight="700" fill="var(--ink)">🔑 İxtisasKodu</text><text x="14" y="70" font-size="12" fill="var(--ink)">İxtisasın_adı</text>
 <rect x="214" y="6" width="140" height="100" rx="8" fill="var(--bg)" stroke="#0b7a68" stroke-width="2"/><rect x="214" y="6" width="140" height="22" rx="8" fill="#0b7a68"/><text x="284" y="22" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">Abituriyent</text><text x="222" y="48" font-size="12" font-weight="700" fill="var(--ink)">🔑 AbituriyentKodu</text><text x="222" y="70" font-size="12" fill="var(--ink)">Ad</text><text x="222" y="92" font-size="12" fill="var(--ink)">İxtisasKodu</text>
 <path id="rl" d="M146 44 H180 V88 H214" fill="none" stroke="#c3262d" stroke-width="2.5" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle id="rd" r="7" cx="100" cy="44" fill="#e0a100" opacity="0"/>
 <text id="r1" x="150" y="38" font-size="13" font-weight="800" fill="#c3262d" opacity="0">1</text><text id="r2" x="196" y="84" font-size="15" font-weight="800" fill="#c3262d" opacity="0">∞</text></svg>
 <button class="btn" id="rP">▶ Drag and Drop</button>
 <div id="rD" hidden style="margin-top:10px;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--pan)"><b style="font-size:14px">Edit Relationships</b> · <span style="font-size:13px;color:var(--mut)">İxtisaslar ➜ Abituriyent · One-To-Many</span>
 ${[['eR','Enforce Referential Integrity'],['cU','Cascade Update Related Fields'],['cD','Cascade Delete Related Records']].map(([i,t])=>`<label style="display:flex;gap:8px;align-items:center;min-height:36px;font-size:14px"><input type="checkbox" id="${i}" style="width:20px;height:20px">${t}</label>`).join('')}
 <div id="rT"></div><div class="row" style="margin-top:8px"><button class="btn" id="bDel">“Riyaziyyat” yazısını sil</button><button class="btn" id="bUpd">Kodu 1 ➜ 7 dəyiş</button><button class="btn g" id="bRes">↺ Bərpa et</button></div><div class="msg" id="rM">Parametrləri seçin və düymələri sınayın.</div></div>`;
 let I,A,bad=[];const $$=s=>el.querySelector(s);
 const reset=()=>{I=[[1,'Kompüter elmləri'],[2,'Riyaziyyat']];A=[[1,'Aysel',1],[2,'Kənan',2],[3,'Leyla',2],[4,'Orxan',1]];bad=[];tbl()};
 function tbl(hl=[]){$$('#rT').innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:8px"><div><b style="font-size:13px">İxtisaslar</b>${dtable(['🔑 Kod','Ad'],I)}</div><div><b style="font-size:13px">Abituriyent</b>${dtable(['🔑','Ad','İxtisasKodu'],A)}</div></div>`;
  $$('#rT').querySelectorAll('div:last-child tr[data-r]').forEach(tr=>{const a=A[+tr.dataset.r];if(!I.some(x=>x[0]===a[2])){tr.querySelectorAll('td').forEach(td=>td.classList.add('dup'))}else if(hl.includes(a[0]))tr.classList.add('hr')})}
 const sync=()=>{const e=$$('#eR').checked;['#cU','#cD'].forEach(s=>{$$(s).disabled=!e;if(!e)$$(s).checked=false})};
 $$('#eR').onchange=sync;sync();
 const msg=(t,c='')=>{const m=$$('#rM');m.className='msg '+c;m.innerHTML=t};
 $$('#bDel').onclick=()=>{if(!I.some(x=>x[0]===2))return msg('Bu yazı artıq silinib. “Bərpa et” basın.');const e=$$('#eR').checked,c=$$('#cD').checked;
  if(e&&!c)return msg('Access silməyə icazə vermir: “Abituriyent” cədvəlində bu ixtisasa bağlı yazılar var.','bad');
  I=I.filter(x=>x[0]!==2);if(e&&c){A=A.filter(a=>a[2]!==2);tbl();msg('Cascade Delete: ixtisas silindi və ona bağlı <b>Kənan</b>, <b>Leyla</b> yazıları da avtomatik silindi.','ok')}
  else{tbl();msg('Tamlıq yoxlanmadı: ixtisas silindi, amma Kənan və Leyla <b>mövcud olmayan</b> ixtisasa (2) bağlı qaldı — qırmızı yazılar.','bad')}};
 $$('#bUpd').onclick=()=>{if(!I.some(x=>x[0]===1))return msg('Kod 1 artıq yoxdur. “Bərpa et” basın.');const e=$$('#eR').checked,c=$$('#cU').checked;
  if(e&&!c)return msg('Access dəyişməyə icazə vermir: əlaqəli yazılar var. Cascade Update lazımdır.','bad');
  I=I.map(x=>x[0]===1?[7,x[1]]:x);if(e&&c){A=A.map(a=>a[2]===1?[a[0],a[1],7]:a);tbl([1,4]);msg('Cascade Update: açar 7 oldu və Aysel, Orxan yazılarında da İxtisasKodu avtomatik <b>7</b> oldu.','ok')}
  else{tbl();msg('Tamlıq yoxlanmadı: açar 7 oldu, amma Aysel və Orxan hələ də “1”-ə bağlıdır — belə ixtisas yoxdur.','bad')}};
 $$('#bRes').onclick=()=>{reset();msg('Verilənlər bərpa olundu.')};
 $$('#rP').onclick=()=>{const d=$$('#rd'),l=$$('#rl');d.setAttribute('opacity',1);let t0=null;
  const step=ts=>{t0??=ts;const p=Math.min(1,(ts-t0)/900),x=100+p*170,y=44+p*44;d.setAttribute('cx',x);d.setAttribute('cy',y);
   if(p<1)requestAnimationFrame(step);else{d.setAttribute('opacity',0);l.style.transition='stroke-dashoffset .6s';l.setAttribute('stroke-dashoffset',0);$$('#r1').setAttribute('opacity',1);$$('#r2').setAttribute('opacity',1);$$('#rD').hidden=false}};
  l.style.transition='none';l.setAttribute('stroke-dashoffset',1);requestAnimationFrame(step)};
 reset();
};

W.records=el=>{
 let R=[[1,'Aysel','10A'],[2,'Kənan','10B'],[3,'Leyla','11A'],[4,'Orxan','9A']],sel=new Set(),id=5;const nm=['Nərgiz','Tural','Səbinə','Murad','Elvin'];
 el.innerHTML=head('Yazıları seçin, silin, əlavə edin','MƏŞQ')+`<label style="display:flex;gap:8px;align-items:center;font-size:14px;margin-bottom:8px"><input type="checkbox" id="sh" style="width:20px;height:20px"><span class="kbd">Shift</span> basılı saxla (bir neçə yazı seçmək)</label><div id="rt"></div><div class="row" style="margin-top:10px"><button class="btn" id="dl">Delete Record</button><button class="btn g" id="nw">New Record</button></div><div class="msg">Sətrin solundakı ▸ yazı seçicisinə toxunun.</div>`;
 const m=el.querySelector('.msg');
 function draw(){el.querySelector('#rt').innerHTML=`<div class="scroll"><table class="dt"><tr><th></th><th>ID</th><th>Ad</th><th>Sinif</th></tr>${R.map(r=>`<tr data-id="${r[0]}" class="${sel.has(r[0])?'hr':''}"><td style="cursor:pointer;width:34px;text-align:center;background:var(--pan2)">${sel.has(r[0])?'▶':'▸'}</td><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}<tr><td style="background:var(--pan2)">*</td><td style="color:var(--mut)">(New)</td><td></td><td></td></tr></table></div>`;
  el.querySelectorAll('tr[data-id] td:first-child').forEach(td=>td.onclick=()=>{const i=+td.parentNode.dataset.id;if(!el.querySelector('#sh').checked)sel=new Set(sel.has(i)&&sel.size===1?[]:[i]);else sel.has(i)?sel.delete(i):sel.add(i);m.className='msg';m.textContent=`Seçilmiş yazı: ${sel.size}`;draw()})}
 el.querySelector('#dl').onclick=()=>{if(!sel.size){m.className='msg bad';m.textContent='Əvvəlcə yazını seçin.';return}const k=sel.size;R=R.filter(r=>!sel.has(r[0]));sel.clear();draw();m.className='msg ok';m.textContent=`${k} yazı silindi.`};
 el.querySelector('#nw').onclick=()=>{R.push([id,nm[(id-5)%nm.length],'10A']);id++;draw();m.className='msg ok';m.textContent='Yeni yazı (New) sətrinə əlavə olundu; ID (AutoNumber) avtomatik artdı.'};
 draw();
};

W.pattern=el=>{
 const words=['arıq','ayıq','açıq','sıq','balıq','qoruq','Nərgiz','Nazim','Lalə','Aida','Rəna','bina','kitab','İnformatika','informasiya','Sabir','Elçin','Abbas'];
 const P=['?ıq','a?ıq','a*ıq','*ıq','???a','N*','*b*','*informa?i?a*'];
 el.innerHTML=head('Şablon yoxlayıcı')+`<div class="row" style="flex-wrap:nowrap"><code style="white-space:nowrap">Ad =</code><input class="inp" id="pI" value="a?ıq" aria-label="Şablon" autocomplete="off" autocapitalize="off" spellcheck="false"></div><div class="chips">${P.map(p=>`<button class="chip mono">${p}</button>`).join('')}</div><div id="pW"></div><div class="msg"></div>`;
 const inp=el.querySelector('#pI');
 function run(){let p=inp.value.trim().replace(/^["“']|["”']$/g,'');let re;try{re=patRe(p||'')}catch(e){return}
  let n=0;el.querySelector('#pW').innerHTML=words.map(w=>{const y=p&&re.test(low(w));n+=y;return `<span class="wrd ${y?'y':''}">${w}</span>`}).join('');
  el.querySelector('.msg').innerHTML=p?`<b>"${esc(p)}"</b> şablonuna <b>${n}</b> söz uyğun gəlir. ${/\?/.test(p)?'Hər <b>?</b> düz bir simvol tutur. ':''}${/\*/.test(p)?'<b>*</b> istənilən sayda (0 da ola bilər) simvol tutur.':''}`:'Şablon yazın.'}
 inp.oninput=run;el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{inp.value=b.textContent;run()});run();
};

W.logic=el=>{
 const D=[{n:'Qiymətlər',h:['№','Soyadı','Riyaziyyat','Fizika','İnformatika'],r:[[1,'İbiyev',4,5,5],[2,'Müslümzadə',5,4,5],[3,'Aslanlı',5,4,4],[4,'Babayev',5,5,4],[5,'Əliyev',4,3,5]],p:['(Fizika=5 or İnformatika=5) and Riyaziyyat=5','Fizika=5 and İnformatika=5','not (Riyaziyyat=5)','Fizika=5 or İnformatika=5 and Riyaziyyat=4','Soyadı="*ev"']},
 {n:'Şagirdlər',h:['№','Ad','Cins','Riyaziyyat','Fizika'],r:[[1,'Anar','K',85,70],[2,'Leyla','Q',92,88],[3,'Murad','K',60,95],[4,'Nərgiz','Q',78,64],[5,'Tural','K',90,91]],p:['(Cins="K" and Riyaziyyat>80) or Fizika>90','not (Cins="Q") and Fizika>=91','Riyaziyyat>=85 and not (Fizika<80)','Ad="?????"','Cins<>"K" or Riyaziyyat<70']}];
 let d=0;
 el.innerHTML=head('Məntiqi sorğu simulyatoru','SİMULYATOR')+seg(D.map(x=>x.n),0)+`<div id="lT"></div><input class="inp" id="lI" aria-label="Sorğu" autocomplete="off" autocapitalize="off" spellcheck="false" style="margin-top:10px"><div class="chips" id="lP"></div><div class="row"><button class="btn" id="lS">▶ Addım-addım</button></div><div class="msg"></div>`;
 const inp=el.querySelector('#lI'),msg=el.querySelector('.msg');let timer;
 function run(stepMode){clearTimeout(timer);const ds=D[d],rows=ds.r.map(r=>Object.fromEntries(ds.h.map((h,i)=>[h,r[i]])));
  let P;try{P=parse(inp.value);rows.forEach(r=>ev(r,P.ast))}catch(e){el.querySelector('#lT').innerHTML=dtable(ds.h,ds.r);msg.className='msg bad';msg.textContent='⚠ '+e.message;return}
  const at=P.atoms,res=rows.map(r=>ev(r,P.ast));
  const H=[...ds.h,...at.map(a=>`<span class="mono" style="font-weight:600">${esc(a.src)}</span>`),'Nəticə'];
  const body=rows.map((r,i)=>[...ds.r[i],...at.map(a=>DY(cmp(r,a))),`<b>${DY(res[i])}</b>`]);
  el.querySelector('#lT').innerHTML=dtable(H,body);
  const tb=el.querySelector('#lT table'),nC=ds.h.length,tot=nC+at.length+1;
  const fin=()=>{tb.querySelectorAll('tr[data-r]').forEach(tr=>{if(res[+tr.dataset.r])tr.classList.add('hr')});const ok=res.map((x,i)=>x?ds.r[i][0]:null).filter(x=>x!==null);msg.className='msg ok';msg.innerHTML=ok.length?`Cavab: <b>${ok.join(', ')}</b> nömrəli yazılar (${ok.length} yazı).`:'Heç bir yazı sorğuya cavab vermir (0 yazı).'};
  if(!stepMode){fin();return}
  for(let c=nC;c<tot;c++)tb.querySelectorAll(`[data-c="${c}"]`).forEach(x=>x.style.visibility='hidden');
  msg.className='msg';msg.textContent='Hər şərt üçün hər yazıya D və ya Y qoyuruq…';
  let c=nC;const nxt=()=>{tb.querySelectorAll(`[data-c="${c}"]`).forEach(x=>{x.style.visibility='';x.classList.add('hl')});
   setTimeout(()=>tb.querySelectorAll(`[data-c="${c-1}"]`).forEach(x=>x.classList.remove('hl')),10);
   if(c===tot-1){msg.textContent='Son addım: NOT ➜ AND ➜ OR ardıcıllığı ilə (mötərizələr birinci) nəticəni hesablayırıq.';timer=setTimeout(fin,1300)}
   c++;if(c<tot)timer=setTimeout(nxt,1100)};
  timer=setTimeout(nxt,500)}
 function load(){const ds=D[d];inp.value=ds.p[0];el.querySelector('#lP').innerHTML=ds.p.map(p=>`<button class="chip mono" style="font-size:13px">${esc(p)}</button>`).join('');el.querySelectorAll('#lP .chip').forEach(b=>b.onclick=()=>{inp.value=b.textContent;run()});run()}
 inp.oninput=()=>run();el.querySelector('#lS').onclick=()=>run(true);bindSeg(el,i=>{d=i;load()});load();
 el.insertAdjacentHTML('beforeend','<p style="font-size:13px;color:var(--mut);margin:8px 0 0">Öz sorğunuzu da yaza bilərsiniz: sahə adları cədvəldəki kimi; mətn dırnaqda (“K”); and, or, not, =, &lt;&gt;, &gt;, &lt;, &gt;=, &lt;=, şablonlar * və ?.</p>');
};

W.multi=el=>{
 const B=[[1,'Hacı Murad','Lev Tolstoy'],[2,'Ata və oğullar','İ. Turgenev'],[3,'Dirilik','Lev Tolstoy'],[4,'Ölü canlar','N. Qoqol']],O=[[11,'Aysel'],[12,'Kənan'],[13,'Leyla'],[14,'Orxan']],G=[[1,12],[2,11],[3,14],[4,13],[1,13]];
 el.innerHTML=head('Lev Tolstoyun kitablarını hansı şagirdlər oxuyub?','ADDIM-ADDIM')+`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px"><div><b style="font-size:13px">Kitablar</b>${dtable(['KitabID','Ad','Müəllif'],B)}</div><div><b style="font-size:13px">Götürmə</b>${dtable(['KitabID','ŞagirdID'],G)}</div><div><b style="font-size:13px">Şagirdlər</b>${dtable(['ŞagirdID','Ad'],O)}</div></div><div class="row" style="margin-top:10px"><button class="btn" id="mN">Addım 1 ➜</button><button class="btn g" id="mR">↺</button></div><div class="msg">“Addım” düyməsinə basın.</div>`;
 const tbs=el.querySelectorAll('table'),m=el.querySelector('.msg');let s=0;
 const mark=(t,f)=>tbs[t].querySelectorAll('tr[data-r]').forEach(tr=>{if(f(+tr.dataset.r))tr.classList.add('hr')});
 const ids=B.filter(b=>b[2]==='Lev Tolstoy').map(b=>b[0]),sid=G.filter(g=>ids.includes(g[0])).map(g=>g[1]);
 el.querySelector('#mN').onclick=e=>{s++;
  if(s===1){mark(0,r=>ids.includes(B[r][0]));m.innerHTML=`1) “Kitablar”da müəllifi Lev Tolstoy olanları tapırıq ➜ KitabID: <b>${ids.join(', ')}</b>`}
  if(s===2){mark(1,r=>ids.includes(G[r][0]));m.innerHTML=`2) “Götürmə” cədvəlində KitabID = ${ids.join(' və ya ')} olan sətirlər ➜ ŞagirdID: <b>${[...new Set(sid)].join(', ')}</b>`}
  if(s===3){mark(2,r=>sid.includes(O[r][0]));m.className='msg ok';m.innerHTML=`3) Bu ID-lərə görə “Şagirdlər”dən adları oxuyuruq ➜ <b>${O.filter(o=>sid.includes(o[0])).map(o=>o[1]).join(', ')}</b>`;e.target.disabled=true}
  e.target.textContent=`Addım ${s+1} ➜`};
 el.querySelector('#mR').onclick=()=>W.multi(el);
};

W.qbe=el=>{
 const F=[['Ad','Oxucu'],['Soyad','Oxucu'],['Kitabın_adı','Kitablar'],['Nəşr_ili','Kitablar']];
 const R=[['Aysel','Məmmədova','İnformatika 10',2018],['Kənan','Əliyev','Riyaziyyat 9',2015],['Leyla','Quliyeva','Python əsasları',2021],['Murad','Babayev','Fizika 11',2012],['Nigar','Hüseynova','Verilənlər bazası',2019],['Elçin','Mirzəyev','Alqoritmlər',2016],['Səbinə','Rzayeva','Kimya 10',2017]];
 const PR=[{n:'Şəkil 5',s:['','Ascending','',''],w:[1,1,1,0],c:['','','','>2016'],o:['','','','']},{n:'Soyadı “M” ilə',s:['','','',''],w:[1,1,1,1],c:['','"M*"','',''],o:['','','','']},{n:'2015–2018 arası',s:['','','','Descending'],w:[1,1,0,1],c:['','','','>=2015 and <=2018'],o:['','','','']},{n:'or sətri',s:['','','',''],w:[1,1,1,1],c:['','','','<2014'],o:['','','','>2020']}];
 el.innerHTML=head('Sorğu blankı (Query Design)','SİMULYATOR')+`<div class="chips">${PR.map((p,i)=>`<button class="chip" data-p="${i}">${p.n}</button>`).join('')}</div><div class="scroll"><table class="qbe"><tr><th>Field:</th>${F.map(f=>`<td><b>${f[0]}</b></td>`).join('')}</tr><tr><th>Table:</th>${F.map(f=>`<td>${f[1]}</td>`).join('')}</tr><tr><th>Sort:</th>${F.map((f,i)=>`<td><select id="qs${i}" aria-label="Sort ${f[0]}"><option value=""></option><option>Ascending</option><option>Descending</option></select></td>`).join('')}</tr><tr><th>Show:</th>${F.map((f,i)=>`<td class="c"><input type="checkbox" id="qw${i}" aria-label="Show ${f[0]}"></td>`).join('')}</tr><tr><th>Criteria:</th>${F.map((f,i)=>`<td><input type="text" id="qc${i}" aria-label="Criteria ${f[0]}" autocomplete="off" spellcheck="false"></td>`).join('')}</tr><tr><th>or:</th>${F.map((f,i)=>`<td><input type="text" id="qo${i}" aria-label="or ${f[0]}" autocomplete="off" spellcheck="false"></td>`).join('')}</tr></table></div><div class="row" style="margin:10px 0 4px"><button class="btn" id="qR">! Run</button><span style="font-size:13px;color:var(--mut)">Nəticə hər dəyişiklikdə yenilənir.</span></div><div id="qO"></div><div class="msg" hidden></div>`;
 const g=id=>el.querySelector('#'+id);
 function crit(field,s){s=s.trim();if(!s)return'';return '('+s.split(/\s+(and|or)\s+/i).map(p=>{if(/^(and|or)$/i.test(p))return p;let neg='';if(/^not\s+/i.test(p)){neg='not ';p=p.replace(/^not\s+/i,'')}if(/^(<>|>=|<=|=|>|<)/.test(p))return neg+field+p;if(!/^["“']/.test(p)&&isNaN(+p))p='"'+p+'"';return neg+field+'='+p}).join(' ')+')'}
 function run(){const rows=R.map(r=>Object.fromEntries(F.map((f,i)=>[f[0],r[i]])));const m=el.querySelector('.msg');m.hidden=true;
  const line=k=>F.map((f,i)=>crit(f[0],g(k+i).value)).filter(Boolean).join(' and ');
  const a=line('qc'),b=line('qo'),q=[a,b].filter(Boolean).map(x=>'('+x+')').join(' or ');
  let out=rows;try{if(q){const P=parse(q);out=rows.filter(r=>ev(r,P.ast))}}catch(e){m.hidden=false;m.className='msg bad';m.textContent='⚠ Criteria səhvdir: '+e.message;return}
  F.forEach((f,i)=>{const s=g('qs'+i).value;if(s)out=out.slice().sort((x,y)=>{const u=x[f[0]],v=y[f[0]],c=typeof u==='number'?u-v:azCmp(u,v);return s==='Ascending'?c:-c})});
  const vis=F.filter((f,i)=>g('qw'+i).checked).map(f=>f[0]);
  g('qO').innerHTML=`<b style="font-size:13px">Query1 · nəticə (${out.length} yazı)</b>`+(vis.length?dtable(vis,out.map(r=>vis.map(v=>r[v]))):'<div class="msg">Show-da heç bir sahə işarələnməyib.</div>');
  if(q){m.hidden=false;m.className='msg';m.innerHTML=`Access bunu belə oxuyur: <code>${esc(q)}</code>`}}
 function load(p){F.forEach((f,i)=>{g('qs'+i).value=p.s[i];g('qw'+i).checked=!!p.w[i];g('qc'+i).value=p.c[i];g('qo'+i).value=p.o[i]});run()}
 el.querySelectorAll('select,input').forEach(x=>x.addEventListener(x.type==='text'?'input':'change',run));g('qR').onclick=run;
 el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>load(PR[+b.dataset.p]));load(PR[0]);
};

W.formNav=el=>{
 const R=[['Aysel','Məmmədova','10A',612],['Kənan','Əliyev','10B',587],['Leyla','Quliyeva','11A',645],['Orxan','Həsənov','9A',598],['Səbinə','Rzayeva','11B',633]];let i=1;
 el.innerHTML=head('Forma: bir yazı, naviqasiya düymələri')+`<div id="fC"></div><div class="navbar"><b style="padding:0 4px">Record:</b><button data-a="f" aria-label="Birinci yazı">|◀</button><button data-a="p" aria-label="Əvvəlki yazı">◀</button><span class="ct" id="fN"></span><button data-a="n" aria-label="Sonrakı yazı">▶</button><button data-a="l" aria-label="Sonuncu yazı">▶|</button><button data-a="w" aria-label="Yeni boş yazı">▶*</button></div><div class="msg">Düymələrə basın.</div>`;
 const name={f:'Birinci yazı (First Record)',p:'Öndəki — əvvəlki yazı (Previous Record)',n:'Sonrakı yazı (Next Record)',l:'Sonuncu yazı (Last Record)',w:'Yeni (boş) yazı — New (blank) record'};
 function draw(dir){const r=R[i]||['','','',''];el.querySelector('#fC').innerHTML=`<div class="rec ${dir}">${['Ad','Soyad','Sinif','Bal'].map((l,k)=>`<label>${l}</label><div class="tbx">${r[k]}</div>`).join('')}</div>`;el.querySelector('#fN').textContent=i<R.length?`${i+1} of ${R.length}`:`(New)`}
 el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a,o=i;i=a==='f'?0:a==='p'?Math.max(0,i-1):a==='n'?Math.min(R.length,i+1):a==='l'?R.length-1:R.length;draw(i>o?'sl':i<o?'sr':'');el.querySelector('.msg').innerHTML=`<b>${b.textContent}</b> — ${name[a]}`});
 draw('');
};

W.sort=el=>{
 const R=[['Rəşad',6],['Əli',5],['Səbinə',8],['Kamran',3],['Lalə',7]];let col=1,cur=R.slice();
 el.innerHTML=head('Çeşidləmə (Sort)','SİMULYATOR')+seg(['Sahə: Ad','Sahə: İş_stajı'],1)+`<div class="row" style="margin-bottom:10px"><button class="btn" data-s="a">A↓Z Ascending</button><button class="btn" data-s="d">Z↓A Descending</button><button class="btn g" data-s="r">Remove Sort</button></div><div id="sL" style="position:relative"></div><div class="msg" id="sM">Çeşidləmə növünü seçin.</div>
 <div style="margin-top:12px"><p class="q" style="font-size:15px">Sual: iş stajına görə <b>azalma</b> sırası ilə çeşidlənsə, Əli neçənci sətirdə olar?</p><div class="opt">${[1,2,3,4,5].map(n=>`<button data-n="${n}">${n}</button>`).join('')}</div><div class="msg" id="sA" hidden></div></div>`;
 const L=el.querySelector('#sL');
 function draw(){const first=new Map([...L.children].map(c=>[c.dataset.k,c.getBoundingClientRect().top]));
  L.innerHTML=`<div style="display:grid;grid-template-columns:40px 1fr 1fr;font-weight:700;font-size:13px;background:var(--pan2);border-radius:8px 8px 0 0;padding:6px 8px"><span>#</span><span>Ad</span><span>İş_stajı</span></div>`+cur.map((r,i)=>`<div data-k="${r[0]}" style="display:grid;grid-template-columns:40px 1fr 1fr;padding:8px;border-bottom:1px solid var(--line);background:${r[0]==='Əli'?'var(--ambt)':'var(--bg)'}"><span style="color:var(--mut)">${i+1}</span><span>${r[0]}</span><span><b>${r[1]}</b></span></div>`).join('');
  [...L.children].forEach(c=>{const f=first.get(c.dataset.k);if(f==null)return;const dy=f-c.getBoundingClientRect().top;if(dy){c.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:550,easing:'cubic-bezier(.3,0,.2,1)'})}})}
 el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const s=b.dataset.s;const k=col;cur=s==='r'?R.slice():R.slice().sort((x,y)=>{const c=k?x[k]-y[k]:azCmp(x[k],y[k]);return s==='a'?c:-c});draw();
  el.querySelector('#sM').innerHTML=s==='r'?'Yazılar ilkin ardıcıllığa qayıtdı.':`“${k?'İş_stajı':'Ad'}” sahəsinə görə <b>${s==='a'?'artma':'azalma'}</b> sırası: ${s==='a'?(k?'kiçikdən böyüyə':'A-dan Z-yə'):(k?'böyükdən kiçiyə':'Z-dən A-ya')}. Əvvəlki çeşidləmə ləğv olundu.`});
 bindSeg(el,i=>{col=i});
 el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const ok=b.dataset.n==='4';el.querySelectorAll('[data-n]').forEach(x=>x.classList.remove('ok','bad'));b.classList.add(ok?'ok':'bad');const a=el.querySelector('#sA');a.hidden=false;a.className='msg '+(ok?'ok':'bad');a.innerHTML=ok?'Düzdür! 8, 7, 6, <b>5</b>, 3 — Əli 4-cü sətirdə.':'Yoxlamaq üçün yuxarıda “İş_stajı” ➜ Descending basın.'});
 draw();
};

W.filter=el=>{
 const R=[['Hekayələr',2014],['Python əsasları',2021],['İnformatika 10',2018],['Fizika 11',2012],['Verilənlər bazası',2019],['Alqoritmlər',2016],['Kimya 10',2017]];let on=true,v=2016;
 el.innerHTML=head('Süzgəc (Filter)','SİMULYATOR')+`<label style="display:block;font-size:14px;font-weight:600">Nəşr_ili ➜ Number Filters ➜ Greater Than or Equal To: <b id="fV">2016</b></label><input type="range" id="fR" min="2010" max="2022" value="2016" style="width:100%;height:36px" aria-label="Nəşr ili həddi"><div class="row" style="margin-bottom:8px"><button class="btn" id="fT">Toggle Filter</button></div><div id="fL"></div><div class="msg"></div>`;
 function draw(){el.querySelector('#fV').textContent=v;const vis=R.filter(r=>!on||r[1]>=v);
  el.querySelector('#fL').innerHTML=dtable(['Kitabın_adı','Nəşr_ili'],vis);
  el.querySelector('.msg').innerHTML=on?`Süzgəc aktivdir: <b>${vis.length}</b> / ${R.length} yazı göstərilir, qalanları müvəqqəti gizlədilib.`:`Süzgəc söndürülüb: bütün ${R.length} yazı görünür.`;
  el.querySelector('#fT').classList.toggle('g',!on)}
 el.querySelector('#fR').oninput=e=>{v=+e.target.value;on=true;draw()};el.querySelector('#fT').onclick=()=>{on=!on;draw()};draw();
};

W.report=el=>{
 const B=[['RH','Report Header','#b9302f','hesabatın başlığı — yalnız 1-ci səhifədə, bir dəfə'],['PH','Page Header','#d9661f','səhifənin başlığı — hər səhifədə (sütun adları)'],['GH','Kitabın_adı Header','#d79a00','qrup başlığı — hər qrupun əvvəlində'],['D','Detail','#1f9a52','verilənlər — hər yazı üçün təkrarlanır'],['PF','Page Footer','#2f6fc0','səhifənin sonluğu — tarix =Now(), səhifə nömrəsi'],['RF','Report Footer','#8540a8','hesabatın sonluğu — yekunlar, sonda bir dəfə']];
 const P=[[['RH','Kitab_hesabat'],['PH','Ad · Soyad · Tarix'],['GH','▸ Alqoritmlər'],['D','Aysel Məmmədova'],['D','Kənan Əliyev'],['GH','▸ Fizika 11'],['D','Leyla Quliyeva'],['sp'],['PF','18.12.2026 · Səh. 1']],[['PH','Ad · Soyad · Tarix'],['D','Murad Babayev'],['GH','▸ Kimya 10'],['D','Nigar Hüseynova'],['D','Elçin Mirzəyev'],['RF','Cəmi: 6 oxucu'],['sp'],['PF','18.12.2026 · Səh. 2']]];
 el.innerHTML=head('Hesabatın bölmələri')+`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px"><div>${B.map(b=>`<button class="band" data-b="${b[0]}" style="background:${b[2]}">▼ ${b[1]}</button>`).join('')}</div><div class="pages">${P.map(p=>`<div class="pg">${p.map(([k,t])=>k==='sp'?'<div class="sp"></div>':`<div data-k="${k}">${t}</div>`).join('')}</div>`).join('')}</div></div><div class="msg"></div>`;
 function pick(k){const b=B.find(x=>x[0]===k);el.querySelectorAll('.band').forEach(x=>x.classList.toggle('off',x.dataset.b!==k));el.querySelectorAll('.pg [data-k]').forEach(d=>{const on=d.dataset.k===k;d.classList.toggle('lit',on);d.style.background=on?b[2]:''});el.querySelector('.msg').innerHTML=`<b>${b[1]}</b> — ${b[3]}.`}
 el.querySelectorAll('.band').forEach(x=>x.onclick=()=>pick(x.dataset.b));pick('PH');
};

W.quiz=el=>{
 let i=0,A=Array(K.quiz.length).fill(null);
 function show(){
  if(i>=K.quiz.length){const sc=A.filter((a,k)=>a===K.quiz[k].a).length;if(S.best==null||sc>S.best){S.best=sc;save()}if(cur)markDone(cur);markDone(N);progress();
   const p=sc/K.quiz.length,C=2*Math.PI*52;
   el.innerHTML=head('Nəticə','TEST')+`<div class="row" style="gap:18px"><svg class="ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--pan2)" stroke-width="12"/><circle cx="60" cy="60" r="52" fill="none" stroke="${p>=.7?'var(--ok)':'var(--amb)'}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 60 60)"><animate attributeName="stroke-dashoffset" from="${C}" to="${C*(1-p)}" dur="1s" fill="freeze"/></circle><text x="60" y="68" text-anchor="middle" font-size="26" font-weight="800" fill="var(--ink)">${sc}/${K.quiz.length}</text></svg><div><p class="q">${p===1?'Əla! Hamısı düzdür.':p>=.7?'Yaxşı nəticə!':'Bir az da təkrar edin.'}</p><p style="margin:0;color:var(--mut)">Ən yaxşı nəticə: ${S.best}/${K.quiz.length}</p></div></div>${A.some((a,k)=>a!==K.quiz[k].a)?`<p class="q" style="margin-top:14px">Səhv cavablar:</p><ul class="ar">${K.quiz.map((q,k)=>A[k]!==q.a?`<li>${k+1}. ${q.q} — düzgün: <b>${'ABCDE'[q.a]}) ${q.o[q.a]}</b></li>`:'').join('')}</ul>`:''}<button class="btn" id="qA">Yenidən başla</button>`;
   el.querySelector('#qA').onclick=()=>{i=0;A=A.fill(null);show()};return}
  const q=K.quiz[i],a=A[i];
  el.innerHTML=head(`Sual ${i+1} / ${K.quiz.length}`,'TEST')+`<div style="height:6px;background:var(--pan2);border-radius:9px;overflow:hidden;margin-bottom:10px"><i style="display:block;height:100%;width:${i/K.quiz.length*100}%;background:var(--red)"></i></div><p class="q">${q.q}</p>${q.t?dtable(q.t[0],q.t.slice(1)):''}<div class="qz" style="border:0;padding:0;margin:0"><div class="qo">${q.o.map((o,k)=>`<button data-k="${k}" class="${a==null?'':k===q.a?'ok':k===a?'bad':''}"><b>${'ABCDE'[k]})</b>${o}</button>`).join('')}</div></div><div class="msg ${a==null?'':a===q.a?'ok':'bad'}" ${a==null?'hidden':''}>${a==null?'':(a===q.a?'Düzdür! ':'Səhv. ')+q.e}</div><div class="row" style="margin-top:12px;justify-content:space-between"><button class="btn g" id="qP" ${i?'':'disabled'}>◀ Əvvəlki</button><button class="btn" id="qN" ${a==null?'disabled':''}>${i===K.quiz.length-1?'Nəticəni gör':'Növbəti ▶'}</button></div>`;
  el.querySelectorAll('.qo button').forEach(b=>b.onclick=()=>{if(A[i]!=null)return;A[i]=+b.dataset.k;show()});
  el.querySelector('#qP').onclick=()=>{i--;show()};el.querySelector('#qN').onclick=()=>{i++;show()};
 }
 show();
};

