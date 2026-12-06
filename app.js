/* StatCrime — instructor-aligned CI and hypothesis-testing investigation */
import { OFFICIAL_GIVENS,OFFICIAL_TITLES,OFFICIAL_GOALS } from '/assignment.js';
import { BEGINNER,BEGINNER_OPENING } from '/beginner.js';
const root=document.getElementById('app');const ORIGIN=location.origin;
let route='home',roomCode='',hostToken='',studentToken='',snapshot=null,channel=null,pollBusy=false,selectedConviction='',clockInterval=null,selectedHint='',serverClockOffsetMs=0,serverClockEpochMs=0,serverClockPerformanceAt=0,hostActionInFlight=false;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const caps=v=>String(v||'').replace(/^./,x=>x.toUpperCase());
const stored=k=>localStorage.getItem(k)||'';
const save=(k,v)=>localStorage.setItem(k,v);
const levelNames=['The Guard’s Clock','The Calibration Bench','The Alarm Records','The Offset Interval','The Final Ledger'];
const caseGoals=['Determine whether the recorded response was statistically unusual.','Evaluate a small sample of previous guard responses.','Investigate the rate and variation of timestamp mismatches.','Estimate the security panel’s true timing offset.','Quantify uncertainty before making a final accusation.'];
const caseName=(s,l=s.level)=>s.mode==='assignment'?OFFICIAL_TITLES[l-1]:levelNames[l-1];
const caseGoal=(s,l=s.level)=>s.mode==='assignment'?OFFICIAL_GOALS[l-1]:caseGoals[l-1];
const suspectData=[['adam','Adam','Security guard','Recorded response: 11 minutes'],['sarah','Sarah','Technician','Serviced the alarm panel'],['daniel','Daniel','Curator','Privileged vault access']];
const GIVENS={
'1A':[['X','11 min','Recorded response'],['μ','7 min','Population mean'],['σ','2 min','Population SD']],
'1B':[['X','11 min','Recorded response'],['μ','7 min','Population mean'],['σ','2 min','Population SD'],['Φ(2.00)','0.9772','Z-table value']],
'1C':[['P(X≥11)','0.0228','Modeled upper tail']],
'1D':[['μ','7 min','Population mean'],['σ²','4 min²','Population variance'],['a','5 min','Lower limit'],['b','9 min','Upper limit']],
'1E':[['μ','7 min','Population mean'],['σ','2 min','Population SD'],['P(X<k)','0.9772','Cumulative probability']],
'1F':[['N','1000','Number of alarms'],['P(X≥11)','0.0228','Upper-tail probability']],
'2A':[['n','16','Sample size'],['x̄','8 min','Sample mean'],['s','2 min','Sample SD'],['μ₀','7 min','Reference mean']],
'2B':[['σ','2 min','Population SD'],['n','16','Sample size']],
'2C':[['n','16','Sample size'],['σ','unknown','Population SD'],['df','n−1','Degrees of freedom']],
'2D':[['k','9','Chi-square df']],
'2E':[['U₁','24','First χ² value'],['d₁','12','First df'],['U₂','10','Second χ² value'],['d₂','10','Second df']],
'2F':[['μ','7 min','Population mean'],['σ','2 min','Population SD'],['n','16','Sample size'],['a','7.5 min','Threshold']],
'3A':[['X','24','Mismatched logs'],['n','100','Sample size']],
'3B':[['p₀','0.10','Historic proportion'],['n','100','Sample size']],
'3C':[['p̂','0.24','Sample proportion'],['p₀','0.10','Historic proportion'],['n','100','Sample size']],
'3D':[['σ²','4','Population variance'],['n','9','Sample size']],
'3E':[['S²','1','Sample variance'],['σ²','1','Population variance'],['n','16','Sample size']],
'3F':[['p₀','0.10','Population proportion'],['n','100','Sample size']],
'4A':[['n','16','Sample size'],['σ','unknown','Population SD'],['s','1 min','Sample SD']],
'4B':[['x̄','−4 min','Mean offset'],['s','1 min','Sample SD'],['n','16','Sample size'],['t*','2.13145','95% critical value']],
'4C':[['x̄','−4 min','Mean offset'],['s','1 min','Sample SD'],['n','16','Sample size'],['t*','2.13145','95% critical value']],
'4D':[['x̄','7 min','Sample mean'],['σ','2 min','Population SD'],['n','25','Sample size'],['z*','1.96','95% critical value']],
'4E':[['σ','2','Population SD'],['E','0.5','Desired margin'],['z*','1.96','95% critical value']],
'4F':[['LCL','−4.5329','Lower bound'],['UCL','−3.4671','Upper bound']],
'5A':[['X','24','Faulty logs'],['n','100','Sample size'],['p̂','0.24','Sample proportion'],['z*','1.96','95% critical value']],
'5B':[['X','24','Faulty logs'],['n','100','Sample size'],['p̂','0.24','Sample proportion'],['z*','1.96','95% critical value']],
'5C':[['n','16','Sample size'],['s²','1 min²','Sample variance'],['χ²₀.₀₂₅','6.262','Lower quantile']],
'5D':[['n','16','Sample size'],['s²','1 min²','Sample variance'],['χ²₀.₉₇₅','27.488','Upper quantile']],
'5E':[['n','16','Sample size']],
'5F':[['1−α','0.95','Confidence level']]
};
function statTableConfig(id){
 if(id==='3W')return {type:'chi-hi',row:15,col:'0.950',label:'Chi-square critical value (upper tail 0.05, df=15)',explain:'The lower-tail 0.950 critical value for 15 df is approximately 24.996.'};
 if(id==='5P')return {type:'z',row:1.6,col:4,label:'Z table · one-sided upper tail 0.05',explain:'Φ(1.64)=0.9495. Interpolating gives Z≈1.645 for upper-tail 0.05.'};
 if(['4D','4E','5A','5B'].includes(id))return {type:'z',row:1.9,col:6,label:'Z table · 95% critical reference',explain:'Φ(1.96) ≈ 0.9750. This is a reference threshold, not the answer to the question.'};
 if(['1B','1E','1F'].includes(id))return {type:'z',row:2.0,col:0,label:'Z table · Φ(2.00)',explain:'Read the intersection of z = 2.0 and column 0.00.'};
 if(['1D','2F'].includes(id))return {type:'z',row:1.0,col:0,label:'Z table · Φ(1.00)',explain:'For negative Z values, Φ(−z) = 1−Φ(z).'};
 if(['2A','2C','4A','4B','4C'].includes(id))return {type:'t',row:15,col:'0.025',label:'Student t table · df = 15',explain:'The highlighted 0.025 upper-tail column gives the 95% two-sided critical value.'};
 if(id==='5C')return {type:'chi',row:15,col:'0.025',label:'2.5th percentile (lower-tail 0.025) · for UPPER CI limit',explain:'df = 15: highlighted χ² = 6.262. Divide (n−1)s² by 6.262 to calculate the UPPER confidence limit.'};
 if(id==='5D')return {type:'chi-hi',row:15,col:'0.975',label:'97.5th percentile (lower-tail 0.975) · for LOWER CI limit',explain:'df = 15: highlighted χ² = 27.488. Divide (n−1)s² by 27.488 to calculate the LOWER confidence limit.'};
 if(id==='2E')return {type:'f',row:12,col:10,label:'F distribution · upper-tail 0.05',explain:'Numerator degrees of freedom are on the rows; denominator degrees of freedom are on the columns.'};
 return null;
}
function normCDF(x){let sign=x>=0?1:-1;x=Math.abs(x)/Math.SQRT2;let t=1/(1+.3275911*x);let y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return .5*(1+sign*y)}
function statTable(q){if(!q)return '';
 const aliases={'1M':'4B','2M':'4B','4P':'5A'};
 if(q[0]==='3V')return '<div class="official-variance-reference"><p class="official-table-note">Both tables use <strong>lower-tail probabilities</strong>. The 2.5th percentile gives the denominator for the <strong>upper</strong> interval limit; the 97.5th percentile gives the denominator for the <strong>lower</strong> limit.</p><div class="official-double-tables">'+statTable(['5C'])+statTable(['5D'])+'</div></div>';
 if(aliases[q[0]])return statTable([aliases[q[0]]]);
 const c=statTableConfig(q[0]);if(!c)return '';let rows,cols,fn,rowWanted=c.row,colWanted=c.col,first='z';
 if(c.type==='z'){rows=Array.from({length:5},(_,i)=>((Math.round(c.row*10)-2+i)/10).toFixed(1));let start=Math.max(0,Math.min(5,c.col-2));cols=Array.from({length:5},(_,i)=>String(start+i).padStart(2,'0'));colWanted=String(c.col).padStart(2,'0');rowWanted=c.row.toFixed(1);fn=(r,k)=>normCDF(Number(r)+Number(k)/100).toFixed(4)}
 else if(c.type==='t'){first='df';rows=[10,12,15,18,20];cols=['0.100','0.050','0.025','0.010','0.005'];let v=[[1.372,1.812,2.228,2.764,3.169],[1.356,1.782,2.179,2.681,3.055],[1.341,1.753,2.131,2.602,2.947],[1.330,1.734,2.101,2.552,2.878],[1.325,1.725,2.086,2.528,2.845]];fn=(r,k)=>v[rows.indexOf(r)][cols.indexOf(k)].toFixed(3)}
 else if(c.type==='chi'||c.type==='chi-hi'){first='df';rows=[10,12,15,18,20];let v;if(c.type==='chi'){cols=['0.005','0.010','0.025','0.050','0.100'];v=[[2.156,2.558,3.247,3.940,4.865],[3.074,3.571,4.404,5.226,6.304],[4.601,5.229,6.262,7.261,8.547],[6.265,7.015,8.231,9.390,10.865],[7.434,8.260,9.591,10.851,12.443]]}else{cols=['0.900','0.950','0.975','0.990','0.995'];v=[[15.987,18.307,20.483,23.209,25.188],[18.549,21.026,23.337,26.217,28.300],[22.307,24.996,27.488,30.578,32.801],[25.989,28.869,31.526,34.805,37.156],[28.412,31.410,34.170,37.566,39.997]]}fn=(r,k)=>v[rows.indexOf(r)][cols.indexOf(k)].toFixed(3)}
 else{first='df₁ / df₂';rows=[8,10,12,14,16];cols=[8,9,10,12,14];let v=[[3.438,3.230,3.072,2.849,2.699],[3.347,3.137,2.978,2.753,2.602],[3.284,3.073,2.913,2.687,2.534],[3.237,3.025,2.865,2.637,2.484],[3.202,2.989,2.828,2.599,2.445]];fn=(r,k)=>v[rows.indexOf(r)][cols.indexOf(k)].toFixed(3)}
 let html='<div class="ref-card"><div class="eyebrow">REFERENCE / '+esc(c.label)+'</div><div class="table-window"><table class="focused-table"><thead><tr><th>'+first+'</th>'+cols.map(col=>'<th class="'+(String(col)===String(colWanted)?'selcol':'')+'">'+(c.type==='z'?'0.':'')+esc(col)+'</th>').join('')+'</tr></thead><tbody>';
 for(let r of rows){html+='<tr><th class="'+(String(r)===String(rowWanted)?'selrow':'')+'">'+esc(r)+'</th>';for(let col of cols){let cls=[String(r)===String(rowWanted)?'selrow':'',String(col)===String(colWanted)?'selcol':'',String(r)===String(rowWanted)&&String(col)===String(colWanted)?'intersection':''].join(' ');html+='<td class="'+cls+'">'+fn(r,col)+'</td>'}html+='</tr>'}html+='</tbody></table></div><p class="reference-caption">'+esc(c.explain)+'</p></div>';return html;
}
function givens(q){let values=OFFICIAL_GIVENS[q[0]]||GIVENS[q[0]]||[];return '<div class="given-panel"><div class="eyebrow">GIVEN / VARIABLES</div><div class="given-grid">'+values.map(v=>'<div class="given-cell"><strong>'+esc(v[0])+'</strong><span>'+esc(v[1])+'</span><small>'+esc(v[2])+'</small></div>').join('')+'</div></div>'}
function rulePanel(q){return '<div class="rule-panel"><div class="eyebrow">STATISTICAL RULE</div><div class="math-rule">'+esc(q[4])+'</div><small>Identify each variable using the given values.</small></div>'}

function archivalCollage(variant='home'){
 const isHome=variant==='home',isJoin=variant==='join';
 return '<div class="archive-collage archive-collage--'+variant+'" aria-label="Museum evidence arranged as an archival collection">'+
 '<div class="archive-fragment archive-fragment--blue" aria-hidden="true"><strong>14 DAY HOLD</strong><span>MUSEUM / EVIDENCE TRANSFER</span><i>CASE 001</i><b>12 : 20 / A.M.</b><small>OBJECT RELEASE — PENDING</small></div>'+
 '<div class="archive-fragment archive-fragment--manila" aria-hidden="true"><small>PORT SAID COLLECTIONS</small><b>OBJECT RECORD</b><p>ACCESS / RESTRICTED</p><span>01 • 05 • 26</span><div class="archive-round-stamp">M<br>01</div></div>'+
 '<div class="archive-fragment archive-fragment--chart" aria-hidden="true"><span>SECURITY TIMELINE</span><svg viewBox="0 0 340 126" preserveAspectRatio="none"><path d="M0 95 L340 95 M0 50 L340 50 M0 18 L340 18" stroke="#b5afa3" stroke-width="1"/><path d="M0 90 L20 87 L44 88 L55 85 L64 42 L74 88 L95 90 L120 85 L139 22 L148 86 L172 87 L194 93 L214 54 L221 90 L240 87 L266 84 L279 31 L287 87 L311 88 L340 87" stroke="#5c676a" stroke-width="2.5" fill="none"/></svg><span>FIG 01 / ALARM RESPONSE</span></div>'+
 '<figure class="archive-object archive-object--photo"><img src="/media/museum-v7.avif" alt="The museum exhibit case with broken glass" loading="eager"/><figcaption>MUSEUM ARCHIVE // EXHIBIT A — 12:20 AM</figcaption></figure>'+
 '<div class="archive-object archive-object--machine" aria-hidden="true"><div class="machine-top"><b>MUSEUM · 01</b><small>SECURITY CONTROL / S-09</small></div><div class="machine-screen"><div class="machine-gauge"><div class="machine-needle"></div></div><div class="machine-display"><span>STATUS</span><b>ACTIVE</b><small>12:20 AM</small></div></div><div class="machine-dash"><div><span class="machine-lamp"></span><small>ON</small></div><div><span class="machine-knob machine-knob--red"></span><small>RESET</small></div><div><span class="machine-knob machine-knob--yellow"></span><small>SYNC</small></div></div><div class="machine-label">AUTOMATED ALARM CONSOLE · 001</div></div>'+
 (isHome?'<aside class="archive-info"><span>COLLECTION / 001</span><strong>The Midnight Heist</strong><p>Five evidence files. Three suspects. One final conviction.</p><a href="#createarea" class="archive-yellow">OPEN THE CASE ↗</a><span class="archive-dot" aria-hidden="true">●</span></aside>':'')+
 (isJoin?'<div class="archive-pin" aria-hidden="true">EVIDENCE<br>SEALED</div>':'')+'</div>';
}
function evidencePicture(i){return '<figure class="evidence-photo evidence-print archive-evidence-print"><div class="evidence-print-image"><img alt="Visual evidence for investigation file '+i+'" loading="'+(i===1?'eager':'lazy')+'" src="/media/evidence-'+i+'.avif"/></div><figcaption><b>EXHIBIT '+String(i).padStart(2,'0')+'</b><span>MUSEUM RECORD / ORIGINAL PRINT</span></figcaption></figure>'}


function suspects(mini=false){return '<div class="suspects '+(mini?'suspects-mini':'archive-suspects')+'">'+suspectData.map((x,i)=>
 '<article class="suspect-item archive-person"><div class="suspect-portrait"><img alt="Case portrait of '+esc(x[1])+', '+esc(x[2])+'" src="/media/'+x[0]+'-v7.avif" loading="lazy"/></div><div class="suspect-meta"><span class="eyebrow">PERSON '+String(i+1).padStart(2,'0')+' / CASE 001</span><strong>'+esc(x[1])+'</strong><small>'+esc(x[2])+'</small>'+(mini?'':'<p>'+esc(x[3])+'</p>')+'</div><span class="archive-person-index">'+String(i+1).padStart(2,'0')+'</span></article>'
 ).join('')+'</div>'}

function heroPicture(){return archivalCollage('home')}

function header(showNav=true){return '<a class="skip-link" href="#main-content">Skip to content</a><header class="masthead museum-masthead"><a class="museum-menu-plus" href="/#investigation-map" aria-label="Explore the five case files">+</a><a href="/" class="brand museum-brand" aria-label="StatCrime homepage">StatCrime</a><nav class="masthead-primary" aria-label="Main navigation"><a href="/#investigation-map">Case files</a><a href="/lab">Study guide</a><a href="/guide">About</a></nav><a class="nav-join" href="/#joinarea">JOIN CASE <span aria-hidden="true">↗</span></a></header>'}
function renderShell(content,cls=''){root.innerHTML='<div class="app-shell '+cls+'">'+header(true)+'<main id="main-content">'+content+'</main><footer class="archive-footer"><span>STATCRIME / HUE — 2026</span><span>A fictional investigation. Statistical evidence is not proof of guilt.</span><span>INDEX 001—005</span></footer></div>';clockTick()}
function path(){const p=location.pathname.split('/').filter(Boolean);return {view:p[0]||'home',code:(p[1]||'').toUpperCase()}}
async function api(action,fields={}){
 for(let attempt=0;attempt<6;attempt++){
  let r,d;
  try{r=await fetch('/api/game',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,...fields})});d=await r.json()}
  catch(e){if(attempt===5)throw Error('Connection unavailable. Check the classroom Wi-Fi.');await new Promise(ok=>setTimeout(ok,700+Math.random()*1200+attempt*850));continue}
  if(r.ok&&d.ok)return d;
  const message=String(d?.error||'Request failed');
  if((r.status===429||message.includes('Rate limit exceeded')||r.status>=500)&&attempt<5){await new Promise(ok=>setTimeout(ok,600+Math.random()*1600+attempt*1100));continue}
  throw Error(message)
 }
 throw Error('Unable to contact the investigation room. Please try again.')
}
function error(e){const div=document.querySelector('#error');if(div)div.innerHTML='<div class="error-msg">'+esc(e.message||e)+'</div>';else alert(e.message||e)}
function connectionStatus(disconnected){let existing=document.getElementById('connection-warning');if(disconnected&&!existing){const banner=document.createElement('div');banner.id='connection-warning';banner.setAttribute('role','status');banner.textContent='Connection interrupted — attempting to reconnect. Your submitted answers remain saved.';root.prepend(banner)}else if(!disconnected&&existing){existing.remove()}}
function modalMessage(s){return '<div class="message-note">'+esc(s)+'</div>'}
function currentQuestion(s){return s.questions.find(q=>q[0]===s.activeQuestionId)||null}
function labelStage(s){return 'FILE '+String(s.level).padStart(2,'0')+' / '+(['evidence','hint'].includes(s.phase)?'EVIDENCE UNLOCKED':'QUESTION '+(s.questionIndex+1)+' OF '+s.questionsInLevel)}
function timer(s){const val=Math.max(0,Math.round(Number(s.timeRemaining||0)));return '<div class="clock-box"><small>'+(s.paused?'TIMER PAUSED':'TIME REMAINING')+'</small><strong class="clock-value" data-deadline="'+esc(s.levelDeadline||'')+'" data-paused="'+String(s.paused)+'" data-remaining="'+val+'">'+String(Math.floor(val/60)).padStart(2,'0')+':'+String(val%60).padStart(2,'0')+'</strong></div>'}
function warning(){return '<div class="minute-warning" data-warning><span class="warning-icon">!</span><div><strong>LAST 1 MINUTE</strong><span>Start typing your final answer.</span></div></div>'}
function clockTick(){document.querySelectorAll('.clock-value').forEach(n=>{const d=n.dataset.deadline,remain=n.dataset.paused==='true'||!d?Number(n.dataset.remaining):Math.max(0,Math.ceil((new Date(d).getTime()-(serverClockEpochMs?serverClockEpochMs+(performance.now()-serverClockPerformanceAt):Date.now()+serverClockOffsetMs))/1000));n.textContent=String(Math.floor(remain/60)).padStart(2,'0')+':'+String(remain%60).padStart(2,'0');n.closest('.clock-box')?.classList.toggle('urgent',remain<=60);document.querySelectorAll('[data-warning]').forEach(x=>x.classList.toggle('show',remain>0&&remain<=60));if(remain===0)document.querySelectorAll('.answer-submit').forEach(b=>b.disabled=true)})}
setInterval(clockTick,1000);
function stageNav(s){return '<div class="stage-nav">'+[1,2,3,4,5].map(i=>'<div class="stage-node '+(i===s.level?'active':i<s.level?'completed':'')+'"><b>'+i+'</b><small>Evidence '+String(i).padStart(2,'0')+'</small></div>').join('')+'<div class="stage-node '+(['voting','closed','results','reveal'].includes(s.phase)?'active':'')+'"><b>◆</b><small>Verdict</small></div></div>'}
function counters(s){const v=Number(s.activeAnswered||0),total=Number(s.joined||0),left=Math.max(0,total-v),pct=total?Math.min(100,100*v/total):0;return '<div class="stats-footer"><div><strong>'+v+'</strong> ANSWERED</div><i></i><div><strong>'+left+'</strong> LEFT</div><div class="progress-line"><span style="width:'+pct.toFixed(1)+'%"></span></div><b>'+Math.round(pct)+'%</b></div>'}
function attendancePanel(s){
 const people=Array.isArray(s.activeParticipants)?s.activeParticipants:[];
 if(!people.length)return '<div class="host-attendance"><span class="eyebrow">INVESTIGATOR STATUS</span><p>No students have joined this room yet.</p></div>';
 const answered=people.filter(p=>p.answered),pending=people.filter(p=>!p.answered);
 return '<details class="host-attendance"><summary>INVESTIGATOR STATUS · '+answered.length+' answered · '+pending.length+' waiting</summary><div class="attendance-groups"><div><h3>Answered ('+answered.length+')</h3>'+ (answered.length?answered.map(p=>'<span class="attendance-name completed">'+esc(p.name)+' <small class="attendance-tag">#'+esc(p.tag||'')+'</small></span>').join(''):'<p>No submissions yet.</p>')+'</div><div><h3>Still to answer ('+pending.length+')</h3>'+(pending.length?pending.map(p=>'<span class="attendance-name pending">'+esc(p.name)+' <small class="attendance-tag">#'+esc(p.tag||'')+'</small></span>').join(''):'<p>Everyone has answered.</p>')+'</div></div></details>';
}


function gildedArtwork(src,alt,kind='rect',extra=''){
 return '<span class="gilt-art gilt-art--'+kind+' '+extra+'"><img class="gilt-subject" src="'+src+'" alt="'+esc(alt)+'" loading="lazy"/><img class="gilt-ornament" src="/ornate-'+(kind==='oval'?'oval':'rect')+'.svg" alt="" aria-hidden="true" loading="lazy"/></span>';
}
function museumPoster(){
 const frame=(src,label,alt,cls)=>'<div class="museum-floating-art '+cls+'">'+gildedArtwork(src,alt)+'<small>'+esc(label)+'</small></div>';
 return '<div class="museum-poster" aria-label="The Midnight Heist museum exhibition">'+
  '<div class="museum-poster-note museum-poster-note--left">A STATISTICS<br/>INVESTIGATION<br/>AT THE MUSEUM</div>'+
  '<div class="museum-poster-note museum-poster-note--right">THE<br/>MIDNIGHT<br/>COLLECTION</div>'+
  '<div class="museum-art-focus">'+gildedArtwork('/media/heist-hero.webp','A broken glass case in the museum containing a stolen diamond','oval')+'</div>'+
  '<h1 class="museum-poster-headline"><span>THE</span><span>MIDNIGHT</span><span>HEIST</span></h1>'+
  frame('/media/evidence-3.avif','THE CLOCK','A framed museum security exhibit','museum-floating-art--upper')+
  frame('/media/sarah-v7.avif','SUSPECT 02','Sarah the museum technician','museum-floating-art--left')+
  frame('/media/daniel-v7.avif','SUSPECT 03','Daniel the curator','museum-floating-art--right')+
  frame('/media/evidence-5.avif','EVIDENCE / 05','A framed crime evidence document','museum-floating-art--lower')+
  '<div class="museum-poster-byline"><span>A LIVE CLASSROOM INVESTIGATION</span><p>A priceless diamond has vanished. Solve the statistics, recover the evidence, and decide who took it.</p></div>'+
  '<div class="museum-poster-ctas"><a class="museum-primary-action" href="#joinarea">JOIN INVESTIGATION <span>↗</span></a><a class="museum-secondary-action" href="#createarea">CREATE SESSION <span>↗</span></a></div>'+
  '<a class="museum-exhibition-banner" href="#investigation-map"><span class="museum-banner-art">'+gildedArtwork('/media/evidence-1.avif','Museum evidence file one')+'</span><span><i>CURRENT EXHIBITION</i><strong>The Evidence Collection</strong><small>Explore five sealed files and six statistical challenges</small></span><b aria-hidden="true">↗</b></a>'+
 '</div>';
}

function intro(){return '<section class="museum-exhibition" id="case-home">'+museumPoster()+'</section>'+
 '<div class="archive-access-grid museum-section"><section id="joinarea" class="archive-access archive-access--student"><span class="eyebrow">INVESTIGATOR ACCESS / 01</span><h3>Enter the investigation.</h3><p>Use the six-character code from your presenter. Every solved question unlocks a new museum record.</p><label for="room-input">YOUR ROOM CODE</label><input id="room-input" maxlength="6" autocomplete="off" placeholder="ABC123"/><button onclick="joinRoomFromHome()" class="archive-action">JOIN THE CASE <span>↗</span></button></section>'+
 '<section id="createarea" class="archive-access archive-access--host"><span class="eyebrow">PRESENTER ACCESS / 02</span><h3>Open the exhibition.</h3><p>Start a live investigation for the class, with timed questions, physical clues, and a final suspect vote.</p><label for="mode-input">SELECT THE GAME MODE</label><select id="mode-input"><option value="assignment">Official project · 6 required tasks</option><option value="presentation">Original practice · 15 questions</option><option value="comprehensive">Full practice bank · 30 questions</option></select><button onclick="createRoom()" class="archive-action archive-action--yellow">CREATE SESSION <span>↗</span></button></section></div>'+
 '<details class="sc-home-case"><summary><span><b>Explore the case</b><small>The three suspects and all five investigation files</small></span></summary><div class="sc-home-case-content">'+
 '<section class="archive-suspects-section museum-section" id="suspects"><div class="archive-section-heading"><div><span class="eyebrow">THE PERSONS OF INTEREST / 01—03</span><h2>The suspects</h2></div><span>THREE STORIES. ONE MISSING DIAMOND.</span></div>'+suspects()+'</section>'+
 '<section class="archive-timeline museum-section" id="investigation-map"><div class="archive-section-heading"><div><span class="eyebrow">THE INVESTIGATION</span><h2>Five sealed files</h2></div><span>UNLOCK CLUES BY SOLVING THE STATISTICS</span></div><div class="case-map-list">'+OFFICIAL_TITLES.map((n,i)=>'<div class="archive-index-row"><b>'+String(i+1).padStart(2,'0')+'</b><span>'+esc(n)+'</span><small>FILE '+String(i+1).padStart(2,'0')+'</small></div>').join('')+'</div></section>'+
 '</div></details><div id="error" role="status"></div>'}

window.joinRoomFromHome=()=>{const c=document.querySelector('#room-input').value.trim().toUpperCase();if(!/^[A-Z0-9]{6}$/.test(c))return error('Enter a six-character room code.');location.href='/join/'+c};
window.createRoom=async()=>{try{const r=await api('create',{mode:document.querySelector('#mode-input').value});save('sc_host_'+r.code,r.hostToken);location.href='/host/'+r.code}catch(e){error(e)}};

function lobby(s,host=false,proj=false){return '<section class="archive-lobby"><div class="archive-breadcrumb">CASE 001 / ARCHIVE INTAKE / LIVE SESSION</div><div class="archive-headrow"><div><span class="eyebrow">WELCOME, INVESTIGATORS</span><h1>The Midnight <em>Heist</em></h1></div><div class="archive-date">LIVE SESSION<br>INVESTIGATORS: '+s.joined+'<br>FILES: 05</div></div><div class="archive-description"><p>A diamond has disappeared from its museum display. Three people were present. The alarm record contains conflicting information.</p><p>Students will receive one file at a time. Solve the mathematics, connect the clues, then name the suspect supported by the evidence.</p></div><div class="archive-lobby-composition">'+archivalCollage('lobby')+'<aside class="archive-lobby-box"><span>ROOM / ENTRY CODE</span><strong>'+esc(roomCode)+'</strong><p>'+s.joined+' investigators connected</p><img src="https://api.qrserver.com/v1/create-qr-code/?size=260x260&data='+encodeURIComponent(ORIGIN+'/join/'+roomCode)+'" alt="QR code to join this case" loading="lazy"/>'+(host?'<button onclick="hostAction(&quot;next&quot;)" class="archive-action archive-action--yellow">BEGIN INVESTIGATION <b>↗</b></button>':'<div class="archive-status-note">AWAITING HOST SIGNAL</div>')+'</aside></div></section>'+(proj?'':'<section class="archive-personnel-strip"><span class="eyebrow">PERSONS OF INTEREST</span>'+suspects(true)+'</section>')}


function voteBars(s){const total=Object.values(s.votes||{}).reduce((sum,v)=>sum+Number(v),0);return '<section class="votes-section archive-results"><div class="archive-breadcrumb">CASE 001 / BALLOTS / CLASSROOM RESULT</div><span class="eyebrow">THE CLASS HAS SPOKEN</span><h1>The accusation ledger</h1><p>These percentages reflect students’ selections. They are not probabilities that a suspect committed the crime.</p><div class="archive-vote-ledger">'+suspectData.map((sus,i)=>{const n=Number(s.votes?.[sus[0]]||0),pc=total?100*n/total:0;return '<div class="vote-bar-row"><div class="archive-vote-title"><span>0'+(i+1)+'</span><strong>'+esc(sus[1])+'</strong><small>'+esc(sus[2])+'</small><b>'+pc.toFixed(1)+'%</b></div><div class="vote-bar"><span style="width:'+pc+'%"></span></div><p>'+n+' of '+total+' recorded convictions</p></div>'}).join('')+'</div><div class="archive-results-foot">BALLOT COUNT: '+total+' <span>THE MAJORITY MAY BE WRONG</span></div></section>'}


function officialIntervalSVG(item){
 const d=item.interval,lo=Number(d.lower),hi=Number(d.upper),estimate=Number(d.estimate),range=hi-lo,pad=Math.max(range*.27,.02),min=lo-pad,max=hi+pad;
 const x=v=>Math.max(30,Math.min(570,30+(Number(v)-min)/(max-min)*540));
 const fmt=n=>Number(n).toFixed(4), xl=x(lo),xh=x(hi),xm=x(estimate);
 const ticks=Array.from({length:5},(_,i)=>min+i*(max-min)/4);
 return '<div class="official-graph"><div class="eyebrow">95% CONFIDENCE INTERVAL / '+esc(item.symbol)+'</div><svg role="img" aria-label="'+esc(item.title)+': lower bound '+fmt(lo)+', estimate '+fmt(estimate)+', upper bound '+fmt(hi)+'" viewBox="0 0 600 145" preserveAspectRatio="xMidYMid meet" width="100%">'+
 '<line x1="30" x2="570" y1="104" y2="104" stroke="#978f80" stroke-width="1"/>'+
 ticks.map(v=>'<line x1="'+x(v)+'" x2="'+x(v)+'" y1="101" y2="111" stroke="#b0a899"/><text x="'+x(v)+'" y="127" fill="#55524b" font-size="11" font-family="monospace" text-anchor="middle">'+(Number(v).toFixed(item.symbol==='p'?2:1))+'</text>').join('')+
 '<line x1="'+xl+'" x2="'+xh+'" y1="63" y2="63" stroke="#934850" stroke-width="8" stroke-linecap="round"/>'+
 '<line x1="'+xl+'" x2="'+xl+'" y1="49" y2="77" stroke="#7c3440" stroke-width="4"/>'+
 '<line x1="'+xh+'" x2="'+xh+'" y1="49" y2="77" stroke="#7c3440" stroke-width="4"/>'+
 '<circle cx="'+xm+'" cy="63" r="8" fill="#b87b57" stroke="#fff" stroke-width="2"/>'+
 '<text x="'+xl+'" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#7c3440">'+fmt(lo)+'</text>'+
 '<text x="'+xh+'" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#7c3440">'+fmt(hi)+'</text>'+
 '<text x="'+xm+'" y="90" text-anchor="middle" font-size="11" fill="#8f493e">estimate '+fmt(estimate)+'</text></svg>'+
 '<div class="official-graph-caption"><span>LOWER LIMIT <b>'+fmt(lo)+'</b></span><span>ESTIMATE <b>'+fmt(estimate)+'</b></span><span>UPPER LIMIT <b>'+fmt(hi)+'</b></span></div></div>';
}
function officialResultsHTML(report,{compact=false}={}){
 if(!Array.isArray(report)||!report.length)return '<p class="message-note">The six official analyses are not available in this room.</p>';
 const sections=report.map((item,i)=>'<article class="official-result-card" id="result-'+esc(item.id)+'">'+
 '<div class="official-result-head"><span class="eyebrow">REQUIRED ANALYSIS '+(i+1)+' OF 6 / FILE '+String(item.level).padStart(2,'0')+'</span><span class="official-type">'+(item.kind==='ci'?'CONFIDENCE INTERVAL':'HYPOTHESIS TEST')+'</span></div>'+
 '<h3>'+esc(item.title)+'</h3>'+
 '<div class="official-result-grid"><div class="official-result-working"><p><strong>FORMULA</strong><span>'+esc(item.formula)+'</span></p><p><strong>WORKED CALCULATION</strong><span>'+esc(item.working)+'</span></p><p><strong>FINAL RESULT</strong><span class="official-final">'+esc(item.answer)+'</span></p>'+
 (item.kind==='test'?'<div class="official-test-decision"><span>α = '+esc(item.test.alpha)+'</span><span>p ≈ '+Number(item.test.pValue).toPrecision(4)+'</span><strong class="'+(item.test.significant?'is-significant':'is-not-significant')+'">'+(item.test.decision==='reject'?'REJECT H₀':'FAIL TO REJECT H₀')+'</strong><small>'+(item.test.significant?'Statistically significant':'Not statistically significant')+'</small></div>':'')+'</div>'+
 (item.kind==='ci'?officialIntervalSVG(item):'<div class="official-hypotheses"><div class="eyebrow">SIGNIFICANCE TEST</div><p><b>Test statistic</b> '+Number(item.test.statistic).toFixed(4)+'</p><p><b>Critical value</b> '+Number(item.test.critical).toFixed(4)+'</p><p><b>p-value</b> '+Number(item.test.pValue).toPrecision(5)+'</p><div class="official-alpha">α = 0.05 · '+(item.test.tail==='two-sided'?'TWO-SIDED':'RIGHT-TAILED')+'</div></div>')+
 '</div><div class="official-conclusion"><strong>CONCLUSION</strong><p>'+esc(item.conclusion)+'</p><small>Assumptions: '+esc(item.assumptions)+'</small></div>'+
 '<p class="official-reference"><b>TABLE:</b> '+esc(item.reference)+'</p></article>').join('');
 return '<section class="official-report-section"><div class="archive-section-heading"><div><span class="eyebrow">ADVANCED STATISTICS & PROBABILITY / OFFICIAL ASSIGNMENT</span><h2>Six analyses. Three interval graphs.</h2></div><span>α=0.05 · 95% CONFIDENCE</span></div><p class="official-report-intro">The instructor requires confidence intervals for μ, σ², and p; hypothesis tests for μ, σ², and p; numerical bounds, graphs and clear test conclusions. The records below satisfy all six tasks using one coherent fictional case.</p>'+sections+'</section>';
}
function officialReveal(s){
 return '<section class="reveal-card archive-reveal"><div class="archive-breadcrumb">CASE 001 / FINAL DISCLOSURE / UNSEALED</div><div><span class="eyebrow">VERIFIED CRIME EVIDENCE</span><h1>The culprit is <em>Daniel.</em></h1><p>'+esc(s.verdict?.details||'')+'</p></div><div class="archive-reveal-portrait"><img src="/media/daniel-v7.avif" alt="The curator Daniel, named in the verified case findings"/></div></section>'+
 officialResultsHTML(s.assignmentReport||[])+
 '<section class="official-interpretation"><h2>How the six results solved the case</h2><p>The guard’s mean-response test did not establish an abnormal historical delay. Two independent statistical checks showed the museum panel was unreliable. Corrected timestamps removed the apparent delay; corroborated access-card records and footage established Daniel’s movements. These statistical findings identify measurement problems, not guilt probabilities.</p><button class="archive-action archive-action--yellow" onclick="window.print()">PRINT OFFICIAL PROJECT REPORT ↗</button></section>';
}
async function instructorReportPage(){
 const token=stored('sc_host_'+roomCode);
 if(!token)return renderShell('<div class="phase-msg"><h2>Host access required.</h2><p>Open this report from the browser where you created the investigation room.</p><a href="/">Return home</a></div>','report-page');
 try{
 const response=await api('assignmentReport',{code:roomCode,token});
 renderShell('<div class="report-topline"><span class="eyebrow">HOST-ONLY INSTRUCTOR RESULTS / ROOM '+esc(roomCode)+'</span><button onclick="window.print()" class="archive-action archive-action--yellow">PRINT RESULTS ↗</button></div><section class="official-report-intro"><h1>Instructor <em>Results.</em></h1><p>Official assignment marking sheet. This page is host-authenticated and can be opened before class. It is not accessible using the student joining code alone.</p><p class="message-note">Do not display this page to students until the final reveal.</p></section>'+officialResultsHTML(response.report)+'<div class="report-foot"><a href="/host/'+esc(roomCode)+'">Return to host control →</a></div>','report-page');
 }catch(e){renderShell('<div class="phase-msg"><h2>Report unavailable.</h2><p>'+esc(e.message||e)+'</p></div>','report-page')}
}

function reveal(s){if(s.mode==='assignment')return officialReveal(s);return '<section class="reveal-card archive-reveal"><div class="archive-breadcrumb">CASE 001 / FINAL DISCLOSURE / UNSEALED</div><div><span class="eyebrow">INDEPENDENT EVIDENCE REVIEW</span><h1>The culprit is <em>Daniel.</em></h1><p>'+esc(s.verdict?.details||'')+'</p></div><div class="archive-reveal-portrait"><img src="/media/daniel-v7.avif" alt="Daniel, the museum curator named in the revealed case findings"/></div></section>'+
 '<section class="solution-list archive-solutions"><div class="archive-section-heading"><div><span class="eyebrow">STATISTICS / FULL METHOD</span><h2>All solutions, filed.</h2></div><button class="archive-action archive-action--yellow" onclick="window.print()">PRINT REPORT ↗</button></div>'+
 [1,2,3,4,5].map(l=>'<section class="archive-solution-file"><h3><span>'+String(l).padStart(2,'0')+'</span>'+esc(levelNames[l-1])+'</h3>'+s.solutions.filter(x=>x.id.startsWith(String(l))).filter(x=>s.mode==='comprehensive'||['A','B','C'].includes(x.id.slice(-1))).map(x=>{const q=s.questions.find(v=>v[0]===x.id);return '<details><summary>'+esc(x.id)+' / '+esc(q?.[2]||'Solution')+'</summary><div><p><b>RULE</b> '+esc(x.formula)+'</p><p><b>CALCULATION</b> '+esc(x.working)+'</p><p><b>ANSWER</b> '+esc(x.answer)+'</p><p>'+esc(x.note)+'</p></div></details>'}).join('')+'</section>').join('')+'</section>'}

function beginnerBrief(q,short=false){
 const b=BEGINNER[q[0]];if(!b)return '';
 if(short)return '<div class="concept-ribbon"><span>THE DETECTIVE QUESTION</span><b>'+esc(b.headline)+'</b><small>'+esc(b.meaning)+'</small></div>';
 return '<section class="detective-brief" aria-label="Simple explanation of this evidence"><div class="detective-brief-head"><span class="eyebrow">CASE BRIEFING / BEFORE YOU CALCULATE</span><strong>'+esc(b.headline)+'</strong></div><p>'+esc(b.meaning)+'</p><p class="detective-analogy">'+esc(b.human)+'</p><details class="detective-steps" open><summary>HOW TO SOLVE IT · THREE SMALL STEPS</summary><ol>'+b.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></details><div class="detective-meaning"><b>WHY THIS MATTERS</b><span>'+esc(b.why)+'</span></div></section>';
}
function evidenceFacsimile(clue){
 const id=clue.id;
 if(id==='1M')return '<div class="evidence-facsimile"><div class="fake-doc-title">SECURITY / RADIO DISPATCH <span>ENTRY 042</span></div><div class="fake-doc-row"><span>12:09 AM</span><b>Panel alarm</b><em>UNVERIFIED</em></div><div class="fake-doc-row confirmed"><span>12:20 AM</span><b>Adam on scene</b><em>RADIO SYNC ✓</em></div><div class="fake-doc-note">Radio receiver clock / independently synchronized</div></div>';
 if(id==='2M')return '<div class="evidence-facsimile"><div class="fake-doc-title">MAINTENANCE REQUEST <span>NO. 0091</span></div><div class="fake-doc-row"><span>10:40 PM</span><b>Panel time drift reported</b><em>OPEN</em></div><div class="fake-doc-tape">CHECK AGAINST SECOND CLOCK</div><div class="fake-doc-note">Repair authorization pending · signature on file</div></div>';
 if(id==='3V')return '<div class="evidence-facsimile"><div class="fake-doc-title">CALIBRATION TRACE <span>SECURITY S-09</span></div><svg class="evidence-trace" viewBox="0 0 340 75" preserveAspectRatio="none" role="img" aria-label="Irregular calibration error signal"><path d="M0 20H340 M0 40H340 M0 60H340" stroke="#aaa695" stroke-width="1" fill="none"/><polyline points="0,40 27,38 55,51 80,12 111,46 130,33 150,66 173,19 194,52 220,17 244,49 265,33 291,62 316,19 340,36" stroke="#315969" stroke-width="3" fill="none"/></svg><div class="fake-doc-stamp">OUT OF TOLERANCE</div></div>';
 if(id==='3W')return '<div class="evidence-facsimile clock-proof"><div class="fake-doc-title">TWO INDEPENDENT TIME SOURCES <span>CASE EVENT 001</span></div><div class="clock-comparison"><div><small>MUSEUM PANEL</small><strong>12:09 AM</strong><span>UNRELIABLE</span></div><div><small>REFERENCE CLOCK</small><strong>12:13 AM</strong><span>VERIFIED</span></div></div><div class="fake-doc-note">Verified alarm → guard arrival at 12:20 AM = 7 minutes</div></div>';
 if(id==='4P')return '<div class="evidence-facsimile"><div class="fake-doc-title">AUDIT EXCEPTION REGISTER <span>100 RECORDS</span></div><div class="audit-records">'+Array.from({length:50},(_,i)=>'<i class="'+(i<12?'fault':'')+'"></i>').join('')+'</div><div class="fake-doc-note">12 shaded blocks represent 24 records flagged for manual verification in a 100-record sample. The specific theft-night record is on the exception list.</div></div>';
 if(id==='5P')return '<div class="evidence-facsimile"><div class="fake-doc-title">RESTRICTED AREA LOG <span>IDENTITY REDACTED</span></div><div class="fake-doc-row confirmed"><span>12:14 AM</span><b>VAULT DOOR</b><em>BADGE C-03</em></div><div class="fake-doc-row"><span>12:16 AM</span><b>LOADING DOCK</b><em>VIDEO RECORD</em></div><div class="fake-doc-tape">BADGE OWNER: █████████</div></div>';
 return '';
}

function evidenceArtifact(clue,mini=false){
 if(!clue)return '';
 const title=clue.simple||clue.title;
 const meaning=clue.meaning||clue.connection;
 return '<article class="evidence-reward sc-clue-card '+(mini?'evidence-reward--mini':'')+'" aria-label="Unlocked evidence '+esc(clue.id)+'">'+
 '<div class="sc-clue-top"><span>CLUE '+esc(clue.id)+' UNLOCKED</span><span class="sc-clue-time">'+esc(clue.stamp)+'</span></div>'+
 '<h3>'+esc(title)+'</h3>'+
 '<p class="sc-clue-meaning"><strong>What it means</strong>'+esc(meaning)+'</p>'+
 '<details class="sc-clue-document"><summary>See the complete evidence record</summary><div class="sc-clue-complete">'+
 '<div class="reward-head"><span>STATCRIME / ARCHIVE ACCESS</span><span class="reward-file-id">FILE '+esc(clue.id)+'</span></div>'+
 '<div class="reward-stamp">'+esc(clue.tag)+'</div>'+
 '<div class="reward-document"><div><span class="eyebrow">RETRIEVED DOCUMENT · '+esc(clue.type)+'</span><h4>'+esc(clue.title)+'</h4></div><div class="reward-time">'+esc(clue.stamp)+'</div></div>'+
 evidenceFacsimile(clue)+
 '<p class="reward-copy">'+esc(clue.body)+'</p><div class="reward-reason"><b>EVIDENCE NOTE</b><p>'+esc(clue.connection)+'</p></div>'+
 '</div></details></article>';
}
function uniqueClues(s){
 const entries=[...(Array.isArray(s.caseBoard)?s.caseBoard:[]),...(Array.isArray(s.me?.unlockedEvidence)?s.me.unlockedEvidence:[])];
 const out=[],ids=new Set();for(const c of entries){if(c&&!ids.has(c.id)){ids.add(c.id);out.push(c)}}return out.sort((a,b)=>['1M','2M','3V','3W','4P','5P'].indexOf(a.id)-['1M','2M','3V','3W','4P','5P'].indexOf(b.id));
}
function evidenceLocker(s){
 if(s.mode!=='assignment')return '';
 const clues=uniqueClues(s),earned=new Set(clues.map(c=>c.id)),all=['1M','2M','3V','3W','4P','5P'];
 return '<details class="evidence-locker sc-casebook" id="caseboard" aria-label="Your recovered evidence">'+
 '<summary class="sc-casebook-summary"><span><b>My evidence</b><small>See everything you have recovered so far</small></span><strong>'+clues.length+' / 6</strong></summary>'+
 '<div class="sc-casebook-content">'+
 (clues.length?'<div class="evidence-reward-grid">'+clues.map(c=>evidenceArtifact(c)).join('')+'</div>':'<p>No clues yet. Solve a statistics question to uncover evidence.</p>')+
 '<details class="sc-clue-progress"><summary>See all six evidence slots</summary><div class="evidence-ledger">'+all.map((id,i)=>'<div class="evidence-ledger-entry '+(earned.has(id)?'is-found':'')+'"><span>'+String(i+1).padStart(2,'0')+'</span><b>'+esc(earned.has(id)?clues.find(x=>x.id===id).title:'SEALED · '+id)+'</b><small>'+(earned.has(id)?'RECOVERED':'LOCKED')+'</small></div>').join('')+'</div></details>'+
 '</div></details>';
}
function currentEvidenceReveal(s){
 const items=Array.isArray(s.currentEvidence)?s.currentEvidence:[];
 if(s.mode!=='assignment'||!items.length)return '';
 return '<section class="new-evidence-stage"><div class="new-evidence-heading"><span class="eyebrow">FILE COMPLETED</span><h2>Here’s what you found</h2><p>Read each new clue. Tap for the complete original evidence only if you want more detail.</p></div><div class="new-evidence-grid">'+items.map(x=>evidenceArtifact(x)).join('')+'</div></section>';
}

function officialAnswerBox(q,s){
 const id=q[0],kind=q[6],done=Object.prototype.hasOwnProperty.call(s.me?.answers||{},id);
 const timedOut=Number(s.timeRemaining)<=0||s.paused;
 let saved={};try{saved=JSON.parse(s.me?.answers?.[id]||'{}')}catch{}
 let html='<div class="answer-area archive-answer-form assignment-answer" data-question="'+esc(id)+'"><span class="eyebrow">OFFICIAL COURSE REQUIREMENT / '+(kind==='official-ci'?'CONFIDENCE INTERVAL':'HYPOTHESIS TEST')+'</span>';
 if(kind==='official-ci'){
  html+='<p>Enter the <b>lower</b> and <b>upper</b> bounds. Use decimals, not percentages.</p><div class="assignment-fields"><label for="ci-lower">LOWER BOUND<input id="ci-lower" inputmode="decimal" autocomplete="off" placeholder="Lower limit" value="'+esc(saved.lower||'')+'" '+(done||timedOut?'disabled':'')+'/></label><label for="ci-upper">UPPER BOUND<input id="ci-upper" inputmode="decimal" autocomplete="off" placeholder="Upper limit" value="'+esc(saved.upper||'')+'" '+(done||timedOut?'disabled':'')+'/></label></div>';
 }else{
  html+='<p>Calculate the test statistic, then select your conclusion at <b>α=0.05</b>.</p><label for="test-stat">TEST STATISTIC<input id="test-stat" inputmode="decimal" autocomplete="off" placeholder="Z, t or χ² result" value="'+esc(saved.statistic||'')+'" '+(done||timedOut?'disabled':'')+'/></label><fieldset class="assignment-decision"><legend>DECISION ABOUT H₀</legend><label><input type="radio" name="assignment-decision" value="reject" '+(saved.decision==='reject'?'checked':'')+' '+(done||timedOut?'disabled':'')+'/> Reject H₀ (significant)</label><label><input type="radio" name="assignment-decision" value="fail" '+(saved.decision==='fail'?'checked':'')+' '+(done||timedOut?'disabled':'')+'/> Fail to reject H₀ (not significant)</label></fieldset>';
 }
 if(done)html+='<div class="success-msg">'+(s.me?.answerStatus?.[id]?'Correct! You recovered a new physical record.':'Attempt recorded. The evidence has been released, and we will explain the math at the end.')+'</div><a href="#caseboard" class="open-caseboard" onclick="document.getElementById(&quot;caseboard&quot;)?.setAttribute(&quot;open&quot;,&quot;&quot;)">See all my evidence ↓</a>';
 else html+='<button class="archive-action archive-action--yellow answer-submit" onclick="submitOfficial(&quot;'+esc(id)+'&quot;,&quot;'+(kind==='official-ci'?'ci':'test')+'&quot;)" '+(timedOut?'disabled':'')+'>Submit answer</button>';
 return html+'<div id="assignment-feedback" role="status" aria-live="polite"></div><small class="quiet">You have up to three tries in six minutes. A correct calculation opens a sealed record. Your final answer is still graded.</small></div>';
}
window.submitOfficial=async(id,kind)=>{
 try{
  let answer;
  if(kind==='ci'){
   const lower=document.querySelector('#ci-lower')?.value.trim(),upper=document.querySelector('#ci-upper')?.value.trim();
   if(!lower||!upper||!Number.isFinite(Number(lower))||!Number.isFinite(Number(upper))||Number(lower)>=Number(upper))throw Error('Enter valid lower and upper limits.');
   answer={lower,upper};
  }else{
   const statistic=document.querySelector('#test-stat')?.value.trim(),decision=document.querySelector('input[name="assignment-decision"]:checked')?.value;
   if(!statistic||!Number.isFinite(Number(statistic))||!decision)throw Error('Enter the test statistic and choose Reject or Fail to Reject.');
   answer={statistic,decision};
  }
  const response=await api('answer',{code:roomCode,token:studentToken,qid:id,value:JSON.stringify(answer)});
  if(!response.submitted){const box=document.querySelector('#assignment-feedback');if(box)box.innerHTML='<div class="guided-feedback"><b>NOT QUITE — TRY AGAIN</b><p>'+esc(response.feedback||'Recheck your equation.')+'</p><small>'+Number(response.triesLeft||0)+' attempt(s) remaining</small></div>';return}
  await sync(true);
  const el=document.querySelector('.sc-unlock-inline');if(el)el.scrollIntoView({behavior:'smooth',block:'center'});
 }catch(e){error(e)}
};


function studentMuseumFile(s,q,photo,ref,answer){
 const l=s.level,file=String(l).padStart(2,'0');
 const record=esc(s.levels?.[l-1]?.[1]||'The museum has opened this sealed evidence file for analysis.');
 const study=s.mode==='assignment'?beginnerBrief(q):'<p>Use the question, given values and formula to solve this task.</p>';
 // The original assessed question and all assumptions remain unchanged inside Help & case details.
 const simple={
  '1M':['Find the guard’s usual response time','Calculate the 95% confidence interval for the average response. Enter its lower and upper limits in minutes.'],
  '2M':['Is the guard’s average different from 7 minutes?','Calculate the t statistic, then decide whether the difference is significant at the 5% level.'],
  '3V':['How much does the clock error vary?','Find the 95% confidence interval for the clock-error variance, in minutes squared.'],
  '3W':['Is the clock less reliable than expected?','Calculate the χ² statistic and test whether its error variance exceeds 0.25 min² at the 5% level.'],
  '4P':['How often are the alarm records wrong?','Find the 95% confidence interval for the proportion of incorrect timestamps. Enter decimal limits.'],
  '5P':['Is the malfunction rate above 10%?','Calculate Z and decide whether the faulty-record rate is significantly above 10% at the 5% level.']
 };
 const taskText=s.mode==='assignment'&&simple[q[0]]?simple[q[0]]:[q[2],q[3]];
 const progress='<div class="sc-file-progress"><span>FILE '+file+' / 05</span><span>QUESTION '+(s.questionIndex+1)+' / '+s.questionsInLevel+'</span></div>';
 const task='<section class="sc-task-card sc-easy-task" aria-label="Solve the current question">'+
 '<div class="sc-task-heading"><span class="eyebrow">YOUR QUESTION</span>'+timer(s)+'</div>'+warning()+
 '<h1>'+esc(taskText[0])+'</h1><p class="sc-task-question">'+esc(taskText[1])+'</p>'+
 '<div class="sc-easy-hints"><p><b>Given</b> '+esc(q[5])+'</p><p><b>Formula</b> '+esc(q[4])+'</p></div>'+
 '<div class="sc-task-answer">'+answer+'</div></section>';
 const details='<details class="sc-all-details"><summary><span><strong>Help & case details</strong><small>Full original question, formulas, exhibit, explanation and tables</small></span></summary>'+
 '<div class="sc-all-content">'+
 '<section><h2>Original statistics question</h2><h3>'+esc(q[2])+'</h3><p>'+esc(q[3])+'</p></section>'+
 '<section><h2>Given values & full formula</h2><div class="sc-help-columns">'+givens(q)+rulePanel(q)+'</div><p class="sc-original-values"><b>Original values:</b> '+esc(q[5])+'</p></section>'+
 '<section><h2>Museum evidence & investigation goal</h2><div class="sc-museum-story"><div class="sc-story-image">'+photo+'</div><div><span class="eyebrow">EXHIBIT '+file+' / '+esc(caseName(s,l))+'</span><p>'+record+'</p><h3>Investigation goal</h3><p>'+esc(caseGoal(s,l))+'</p></div></div></section>'+
 '<section><h2>Step-by-step learning guide</h2>'+study+'</section>'+
 '<section><h2>Statistics reference & table</h2>'+ref+'</section>'+
 '</div></details>';
 const unlocked=s.mode==='assignment'?uniqueClues(s).find(x=>x.id===q[0]):null;
 const evidence=unlocked?'<section class="sc-unlock-inline" role="status" aria-label="Your newly unlocked evidence">'+evidenceArtifact(unlocked,true)+'</section>':'';
 return '<section class="sc-student-flow sc-easy-flow">'+progress+task+evidence+details+'</section>';
}

function activeEvidence(s,mode){
 const q=currentQuestion(s);if(!q)return '<div class="archive-alert">This evidence file is not available yet.</div>';
 const l=s.level,photo=evidencePicture(l),ref=statTable(q)||'<div class="ref-card no-lookup"><span class="eyebrow">REFERENCE SHELF</span><p>This question needs no lookup table. Use the rule and values on your evidence sheet.</p></div>';
 const header='<div class="archive-breadcrumb">CASE 001 / EVIDENCE '+String(l).padStart(2,'0')+' / QUESTION '+q[0]+'</div><div class="file-heading"><div><span class="eyebrow">LIVE INVESTIGATION · '+labelStage(s)+'</span><h1>'+esc(caseName(s,l))+'</h1></div>'+timer(s)+'</div>';
 const story='<div class="story-panel"><div class="archive-story-id">TRANSCRIPTION / '+q[0]+'</div><span class="eyebrow">THE RECORD</span><p>'+esc(s.levels[l-1][1])+'</p><div class="goal-box"><strong>INVESTIGATION GOAL</strong><span>'+esc(caseGoal(s,l))+'</span></div><div class="archive-ink-mark">FILE '+String(l).padStart(2,'0')+'</div></div>';
 const hero='<div class="evidence-hero"><div class="archive-photo-mat">'+photo+'<div class="archive-photo-index">CATALOGUED / 001-'+String(l).padStart(2,'0')+'</div></div>'+story+'</div>';
 const question='<section class="main-question"><div class="archive-question-number">'+q[0]+'</div><div><span class="eyebrow">QUESTION '+q[0]+' / '+esc(q[2])+'</span><h2>'+esc(q[2])+'</h2><p>'+esc(q[3])+'</p></div></section>';
 const worksheet='<div class="education-row"><div class="archive-worksheet-label">ANALYSIS SHEET <span>'+q[0]+' / STATISTICS</span></div>'+givens(q)+rulePanel(q)+ref+'</div>';
 if(mode==='projection'||mode==='host'){
  const overview='<div class="sc-live-key-facts"><p><b>Given:</b> '+esc(q[5])+'</p><p><b>Formula:</b> '+esc(q[4])+'</p></div>';
  const details='<details class="sc-live-full-reference"><summary><span><b>View full case file, formulas & statistics table</b><small>Original museum exhibit, suspects, learning note, given values, full rule and lookup</small></span></summary><div class="sc-live-full-body">'+(s.mode==='assignment'?beginnerBrief(q,true):'')+(l===1&&s.questionIndex===0?'<div class="opening-suspects"><span class="eyebrow">THE THREE PERSONS OF INTEREST</span>'+suspects(true)+'</div>':'')+hero+worksheet+'</div></details>';
  return '<section class="evidence-screen archive-evidence-screen sc-live-file '+(mode==='host'?'host-evidence':'')+'">'+(mode==='projection'?stageNav(s):'')+header+question+overview+'<div class="sc-live-response">'+counters(s)+warning()+'</div>'+details+'</section>';
 }
 const done=Object.prototype.hasOwnProperty.call(s.me?.answers||{},q[0]),timedOut=Number(s.timeRemaining)<=0;
 const answer=s.mode==='assignment'?officialAnswerBox(q,s):'<div class="answer-area archive-answer-form">'+(q[7]?'<fieldset class="choice-fieldset"><legend>YOUR ANSWER / QUESTION '+q[0]+'</legend><div class="option-stack">'+q[7].map((opt,i)=>'<label><input type="radio" name="choice" value="'+i+'" '+(done?'disabled':'')+' '+(String(s.me?.answers?.[q[0]])===String(i)?'checked':'')+'/> '+esc(opt)+'</label>').join('')+'</div></fieldset>':'<label for="answer-field">YOUR ANSWER / QUESTION '+q[0]+'</label><input id="answer-field" inputmode="decimal" autocomplete="off" placeholder="Enter your calculated result" value="'+esc(s.me?.answers?.[q[0]]||'')+'" '+(done||timedOut||s.paused?'disabled':'')+'/>')+(done?'<div class="success-msg">Recorded in the case file. The answer key remains sealed until the reveal.</div>':'<button class="answer-submit archive-action archive-action--yellow" onclick="submitAnswer(&quot;'+q[0]+'&quot;,'+(q[7]?'true':'false')+')" '+(timedOut||s.paused?'disabled':'')+'>Submit answer</button>')+'<span class="quiet">'+(timedOut?'The six-minute window is closed.':s.paused?'The host has paused the timer.':'One submission per question. Your answer is private.')+'</span></div>';
 return studentMuseumFile(s,q,photo,ref,answer);
}

window.submitAnswer=async(qid,isChoice)=>{try{let val=isChoice?document.querySelector('input[name="choice"]:checked')?.value:document.querySelector('#answer-field')?.value;if(val==null||String(val).trim()==='')throw Error('Enter or select an answer before submitting.');await api('answer',{code:roomCode,token:studentToken,qid,value:String(val)});await sync(true)}catch(e){error(e)}};

function unlockedEvidencePanel(s,mode){
 const file=String(s.level).padStart(2,'0');
 const official=s.mode==='assignment';
 const content=official?currentEvidenceReveal(s):
  '<div class="archive-practice-unlock"><div class="archive-practice-unlock-photo">'+evidencePicture(s.level)+'</div><div><span class="eyebrow">REVIEWED FILE / '+file+'</span><h2>'+esc(caseName(s,s.level))+'</h2><p>The questions in this file are complete. Review the case record before continuing.</p></div></div>';
 const waiting=mode==='student'?'<p class="archive-unlock-wait">The recovered evidence is saved in your case record. The presenter will open the next file.</p>':'';
 const intro=official?'':'<div class="archive-unlock-intro"><span class="eyebrow">INVESTIGATION FILE '+file+' COMPLETE</span><h1>Evidence unlocked.</h1><p>Review the case record below.</p></div>';
 return '<section class="archive-unlock-scene"><div class="archive-breadcrumb">CASE 001 / FILE '+file+' / EVIDENCE RECOVERED</div>'+intro+content+waiting+'</section>';
}

function studentJoin(){return '<section class="archive-join"><div><div class="archive-breadcrumb">CASE 001 / INVESTIGATOR ACCESS / '+esc(roomCode)+'</div><span class="eyebrow">CONFIDENTIAL / STUDENT ENTRY</span><h1>Enter the <em>archive.</em></h1><p>Read each evidence file, submit your statistical analysis, and make one final accusation. Your answer is recorded under a private investigator ID.</p><div class="join-form archive-join-form"><div class="archive-form-stamp">INTAKE<br>FORM</div><label for="nickname">YOUR DETECTIVE NAME</label><input id="nickname" maxlength="26" autocomplete="nickname" placeholder="Enter your nickname"/><button class="archive-action archive-action--yellow" onclick="joinStudent()">ENTER INVESTIGATION ↗</button><div id="error" role="status"></div></div></div>'+archivalCollage('join')+'</section>'}

window.joinStudent=async()=>{try{const r=await api('join',{code:roomCode,nickname:document.querySelector('#nickname').value,token:studentToken||undefined});studentToken=r.token;save('sc_student_'+roomCode,r.token);await sync(true)}catch(e){error(e)}};

function conviction(s){const done=!!s.me?.vote;return '<section class="conviction-page archive-conviction"><div class="archive-breadcrumb">CASE 001 / JURY DECISION / FINAL STAGE</div><span class="eyebrow">THE INVESTIGATION IS COMPLETE</span><h1>Who stole the <em>diamond?</em></h1><p>Review every evidence file. The most unusual observation is not necessarily evidence of guilt.</p><details class="sc-suspect-profiles"><summary>Review the three suspect profiles</summary>'+suspects()+'</details>'+(done?'<div class="success-msg">VERDICT FILED — '+esc(caps(s.me.vote.suspect))+'. Wait for the results to be published.</div>':'<div class="conviction-form archive-conviction-form"><fieldset><legend>SELECT ONE PERSON</legend>'+suspectData.map(x=>'<label><input type="radio" name="convict" value="'+x[0]+'"/> <strong>'+esc(x[1])+'</strong><span>'+esc(x[2])+'</span></label>').join('')+'</fieldset><label for="reason">SUPPORTING EVIDENCE / OPTIONAL</label><textarea id="reason" rows="3" placeholder="Explain which records support your judgment"></textarea><button class="archive-action archive-action--yellow" onclick="submitConviction()">FILE FINAL CONVICTION ↗</button></div>')+'</section>'}

window.submitConviction=async()=>{try{const suspect=document.querySelector('input[name="convict"]:checked')?.value;if(!suspect)throw Error('Select a suspect.');await api('vote',{code:roomCode,token:studentToken,suspect,reason:document.querySelector('#reason')?.value||''});await sync(true)}catch(e){error(e)}};

function hostControls(s){
 let opts=[];
 if(s.phase==='lobby')opts=[['next','Start investigation →']];
 if(s.phase==='level')opts=[['next',s.questionIndex+1<s.questionsInLevel?'Next question →':'Show unlocked evidence →'],[s.paused?'resume':'pause',s.paused?'Resume timer':'Pause timer'],['prev','Previous question']];
 if(s.phase==='evidence'||s.phase==='hint')opts=[['next',s.level===5?'Open final voting →':'Open next file →'],['prev','Previous question']];
 if(s.phase==='voting')opts=[['close','Close voting']];if(s.phase==='closed')opts=[['results','Show voting percentages']];if(s.phase==='results')opts=[['reveal','Reveal culprit & solutions']];
 const action=opts.find(x=>['next','close','results','reveal'].includes(x[0]));
 const timerAction=opts.find(x=>['pause','resume'].includes(x[0]));
 const back=opts.find(x=>x[0]==='prev');
 const btn=(o,cl='')=>'<button class="'+cl+'" onclick="hostAction(&quot;'+o[0]+'&quot;)">'+esc(o[1])+'</button>';
 return '<div class="host-controls archive-host-controls sc-host-controls"><div class="sc-host-status"><span class="eyebrow">PRESENTER CONTROL</span><strong>'+s.joined+' investigator'+(s.joined===1?'':'s')+' joined</strong><small>'+(s.phase==='lobby'?'Ready to begin':s.phase==='level'?'File '+s.level+' of 5 · Question '+(s.questionIndex+1)+' of '+s.questionsInLevel:s.phase==='evidence'||s.phase==='hint'?'File '+s.level+' complete · Evidence visible':s.phase==='voting'?'Students are voting':s.phase==='closed'?'Voting closed':s.phase==='results'?'Review class votes':'Investigation complete')+'</small></div><div class="sc-host-primary">'+(action?btn(action,'sc-host-next'):'')+(timerAction?btn(timerAction,'outline sc-host-pause'):'')+'<details class="sc-host-more"><summary>More controls</summary><div class="sc-host-more-items">'+(back?btn(back,'outline'):'')+(s.mode==='assignment'?'<button class="outline" onclick="window.open(&quot;/report/'+roomCode+'&quot;,&quot;_blank&quot;)">Instructor results</button>':'')+'<button class="outline" onclick="window.open(&quot;/present/'+roomCode+'&quot;,&quot;_blank&quot;)">Open projector</button><button class="outline danger" onclick="hostAction(&quot;reset&quot;)">Reset session</button></div></details></div></div>';
}

window.hostAction=async(op)=>{if(hostActionInFlight)return;if(op==='reset'&&!confirm('Reset the room and delete all responses and convictions?'))return;hostActionInFlight=true;document.querySelectorAll('.host-controls button,.lobby-screen button[onclick*="hostAction"]').forEach(button=>button.disabled=true);try{await api('host',{code:roomCode,token:hostToken,op});await sync(true)}catch(e){error(e)}finally{hostActionInFlight=false;document.querySelectorAll('.host-controls button,.lobby-screen button[onclick*="hostAction"]').forEach(button=>button.disabled=false)}};

function hostView(s){let body=hostControls(s)+'<details class="sc-host-progress"><summary>See all five files</summary>'+stageNav(s)+'</details>';
 if(s.phase==='lobby')body+=lobby(s,true,false);
 else if(s.phase==='level')body+=activeEvidence(s,'host')+attendancePanel(s);
 else if(s.phase==='evidence'||s.phase==='hint')body+=unlockedEvidencePanel(s,'host');
 else if(s.phase==='voting')body+='<section class="archive-phase"><div class="archive-breadcrumb">FILE 001 / FINAL JURY / BALLOTS OPEN</div><span class="eyebrow">ACCEPTING CONVICTIONS</span><h1>The verdict is <em>open.</em></h1><p>'+s.ballots+' of '+s.joined+' investigators have submitted their final selection. Counts by suspect remain sealed.</p>'+suspects(true)+'</section>';
 else if(s.phase==='closed')body+='<section class="archive-phase"><span class="eyebrow">BALLOT BOX / SEALED</span><h1>Voting <em>closed.</em></h1><p>Publish the class percentages before revealing the person responsible.</p></section>';
 else if(s.phase==='results')body+=voteBars(s);else if(s.phase==='reveal')body+=voteBars(s)+reveal(s);
 renderShell(body+'<div id="error" role="status"></div>','host-page');
}


function presentView(s){let body='';
 if(s.phase==='lobby')body=lobby(s,false,true);
 else if(s.phase==='level')body=activeEvidence(s,'projection');
 else if(s.phase==='evidence'||s.phase==='hint')body=stageNav(s)+unlockedEvidencePanel(s,'projection');
 else if(s.phase==='voting')body='<section class="archive-phase archive-phase--projection"><div class="archive-breadcrumb">CASE 001 / FINAL VERDICT / CONVICTION</div><span class="eyebrow">THE CLASS JURY</span><h1>Who stole the <em>diamond?</em></h1>'+suspects(true)+'<div class="archive-ballot-count">'+s.ballots+' <span>/ '+s.joined+' VOTES RECORDED</span></div></section>';
 else if(s.phase==='closed')body='<section class="archive-phase"><span class="eyebrow">BALLOTS SEALED</span><h1>All votes are <em>in.</em></h1><p>Waiting for the host to publish the results.</p></section>';
 else if(s.phase==='results')body=voteBars(s);else if(s.phase==='reveal')body=voteBars(s)+reveal(s);
 renderShell(body,'projection');
}


function studentView(s){if(!s.me)return renderShell(studentJoin(),'student-page');
 let body='<div class="student-topline"><span class="eyebrow">INVESTIGATOR '+esc(s.me.nickname)+' <small class="student-tag">#'+esc(s.me.tag||'')+'</small></span><span>ROOM '+esc(roomCode)+'</span></div>';
 if(s.phase==='lobby')body+='<section class="archive-waiting"><div><div class="archive-breadcrumb">CASE 001 / ADMISSION / CONFIRMED</div><h1>Your file is <em>open.</em></h1><p>The host has not yet released the first evidence file. Keep this page open; questions will appear automatically.</p><span class="archive-waiting-status">'+s.joined+' INVESTIGATORS CONNECTED</span></div>'+archivalCollage('join')+'</section>';
 else if(s.phase==='level')body+=activeEvidence(s,'student');
 else if(s.phase==='evidence'||s.phase==='hint')body+=unlockedEvidencePanel(s,'student');
 else if(s.phase==='voting')body+=conviction(s);
 else if(s.phase==='closed')body+='<section class="archive-phase"><span class="eyebrow">VERDICT / FILED</span><h1>Ballots <em>sealed.</em></h1><p>Wait for the host to publish the class percentages.</p></section>';
 else if(s.phase==='results')body+=voteBars(s)+'<p class="message-note">The culprit is still sealed. Wait for the host to unseal the case.</p>';
 else if(s.phase==='reveal')body+=voteBars(s)+reveal(s)+(s.me.grades?'<div class="score-card"><span class="eyebrow">YOUR RESULT</span><h3>STATISTICAL QUESTIONS CORRECT</h3><strong>'+Object.values(s.me.grades).filter(Boolean).length+' / '+Object.keys(s.me.grades).length+'</strong></div>':'');
 if(s.mode==='assignment'&&!['lobby','reveal'].includes(s.phase))body+=evidenceLocker(s);
 renderShell(body+'<div id="error" role="status"></div>','student-page');
}

function guide(){renderShell('<section class="guide-page"><span class="eyebrow">TEACHER GUIDE</span><h1>Run the classroom investigation.</h1><div class="guide-list"><p><b>1. Create a session.</b> Display the join code and QR from your host screen.</p><p><b>2. Start the investigation.</b> Students see one question at a time. Every question has a synchronized six-minute countdown.</p><p><b>3. Show each file.</b> The projector displays the evidence, purpose, rule, givens, focused table and live participation totals.</p><p><b>4. Review unlocked evidence.</b> After the last statistical question in each file, students see the recovered physical clues. No extra question is required.</p><p><b>5. Collect convictions.</b> Each student votes once. Only after voting closes do the results appear.</p><p><b>6. Reveal and review.</b> The culprit and step-by-step solutions remain sealed until you click Reveal.</p></div></section>','guide-page')}
function lab(){
 const lessons=[
 {number:1,title:'Normal Distribution & the Z-Table',context:'Recognize unlikely measurements without confusing statistical rarity with guilt.',topics:[
 ['Normal model and empirical rule','X ~ N(μ,σ²). Mean = median = mode; the curve is symmetric; area under the curve = 1. Approximately 68%, 95%, and 99.7% of observations lie within 1, 2 and 3 population standard deviations.'],
 ['Standardization and CDF','Z = (X − μ) / σ. Φ(z) = P(Z ≤ z); right-tail area is 1 − Φ(z); P(a < X < b) = Φ((b−μ)/σ) − Φ((a−μ)/σ). Symmetry: Φ(−z) = 1 − Φ(z).'],
 ['Inverse normal and expected counts','If P(X ≤ k)=p, find zₚ from the Z-table and use k = μ + zₚσ. Out of N independent events, the expected number meeting an event is N×P(event).']],
 example:'Independent practice: If X ~ N(50,10²) and X = 65, Z = (65−50)/10 = 1.5. The Z-table gives Φ(1.50)=0.9332, so P(X>65)=1−0.9332=0.0668. In 500 observations, the expected count is 500×0.0668=33.4 (about 33).',
 note:'The normal model and the population mean/SD must be justified before interpreting an unusual value.'},
 {number:2,title:'Sampling, t, Chi-Square & F',context:'Choose a distribution that matches the available sample and assumptions.',topics:[
 ['Population, sample, parameter and statistic','A population is the full set of interest; a sample is a subset. Population parameters include μ, σ and p; sample statistics include x̄, s and p̂.'],
 ['Sampling mean and the Central Limit Theorem','E(X̄)=μ, Var(X̄)=σ²/n and SE(X̄)=σ/√n. A normal population produces a normal sample mean; the CLT provides a useful approximation for many sufficiently large independent samples.'],
 ['Student’s t','If population σ is unknown, t = (x̄−μ₀)/(s/√n), with df=n−1, when the normality/independence conditions are appropriate. The t distribution is symmetric with heavier tails than standard normal.'],
 ['Chi-square and F','Chi-square values are nonnegative. If V ~ χ²(k), E(V)=k and Var(V)=2k. If U₁ and U₂ are independent χ² variables, F = (U₁/d₁)/(U₂/d₂); the F distribution depends on numerator and denominator degrees of freedom.']],
 example:'Independent practice: n=25, x̄=54, s=10, reference μ₀=50. SE=s/√n=10/5=2, so t=(54−50)/2=2 with 24 degrees of freedom. For known σ=12 and n=36, SE(X̄)=12/6=2.',
 note:'A test statistic measures standardized evidence; it does not identify which suspect committed a crime.'},
 {number:3,title:'Sampling Proportions & Variance',context:'Use samples to investigate how frequently a problem occurs and how variable the measurements are.',topics:[
 ['Sample proportion','p̂=X/n; E(p̂)=p; Var(p̂)=p(1−p)/n; SE(p̂)=√[p(1−p)/n]. The common normal approximation check is np≥5 and n(1−p)≥5.'],
 ['Standardizing a proportion','For a reference p₀, Z=(p̂−p₀)/√[p₀(1−p₀)/n], when the underlying approximation is appropriate.'],
 ['Sampling variance','For independent normal measurements, (n−1)S²/σ² ~ χ²(n−1). E(S²)=σ²; Var(S²)=2σ⁴/(n−1).']],
 example:'Independent practice: 30 of 100 records fail a sensor check, so p̂=0.30. If the population rate is p=0.30, SE(p̂)=√(0.30×0.70/100)=0.0458. If σ²=9 and n=10 for a normal population, Var(S²)=2×9²/9=18.',
 note:'Explain the sampling process. A sample proportion is an estimate, not an exact population rate.'},
 {number:4,title:'Point Estimates & Confidence Intervals for Means',context:'Estimate the true mean and describe how precise the estimate is.',topics:[
 ['Point estimation and confidence level','The sample mean x̄ is a point estimate for μ. A (1−α) confidence interval reports a method that captures fixed μ in its specified proportion of repeated samples. Interval width equals upper bound minus lower bound.'],
 ['Known population standard deviation','CI: x̄ ± z_(α/2) × σ/√n. For 95% confidence, z_(α/2)=1.96. The quantity z*×SE is the margin of error.'],
 ['Unknown σ in a small normal sample','CI: x̄ ± t_(α/2,n−1) × s/√n, with df=n−1. For n=16, the 95% t critical value is approximately 2.131.'],
 ['Minimum sample size planning','With known/planned σ, target margin E and Z critical value z*: n ≥ (z*σ/E)²; round UP to the next integer.']],
 example:'Independent practice: x̄=40, σ=8 and n=64. The 95% CI is 40 ± 1.96×8/8 = [38.04,41.96]. If σ=8 and target error E=2, minimum n is ceil((1.96×8/2)²)=62.',
 note:'A 95% confidence interval is not a 95% probability that the already fixed population mean lies in a specific interval.'},
 {number:5,title:'Confidence Intervals for Proportions & Variances',context:'Quantify uncertainty in faulty-sensor rates and timing variability before the final verdict.',topics:[
 ['Confidence interval for a proportion','For sufficiently large independent samples: p̂ ± z_(α/2)√[p̂(1−p̂)/n]. Report lower and upper bounds as proportions or percentages.'],
 ['Confidence interval for population variance','For independent normal data, df=n−1 and the (1−α) CI is [(n−1)s²/χ²_(1−α/2,df), (n−1)s²/χ²_(α/2,df)] when χ² subscripts denote LOWER-tail quantiles.'],
 ['Degrees of freedom and interval width','Use df=n−1 and verify table notation (upper vs lower tail). Higher confidence requires wider intervals for the same sample.']],
 example:'Independent practice: 80 failures in 200 records give p̂=0.4. The 95% CI is 0.4 ± 1.96√(0.4×0.6/200) = [0.3321,0.4679]. If n=16 and s²=4, df=15, the variance CI is [15×4/27.488,15×4/6.262] ≈ [2.18,9.58].',
 note:'Variance inference depends on approximate normality of the underlying measurements. Never mix up χ² upper-tail and lower-tail table conventions.'}
 ];
 const intro='<section class="lab-intro"><span class="eyebrow">STATISTICS REFERENCE · FIVE LECTURE AREAS</span><h1>Investigation laboratory.</h1><p>Learn the statistical tools independently of the crime. Each lecture below explains what the rule means, when it applies, and a worked example using separate practice data—so the investigation answers remain sealed.</p></section>';
 const cards=lessons.map(x=>'<details class="lab-lesson" '+(x.number===1?'open':'')+'><summary><span class="lab-index">'+String(x.number).padStart(2,'0')+'</span><span><small>LECTURE '+x.number+'</small><strong>'+esc(x.title)+'</strong><em>'+esc(x.context)+'</em></span><span class="lab-chevron" aria-hidden="true">⌄</span></summary><div class="lab-lesson-body">'+x.topics.map(t=>'<div class="lab-topic"><h3>'+esc(t[0])+'</h3><p>'+esc(t[1])+'</p></div>').join('')+'<div class="lab-example"><strong>WORKED EXAMPLE</strong><p>'+esc(x.example)+'</p></div><p class="lab-assumption"><b>Assumptions & interpretation:</b> '+esc(x.note)+'</p></div></details>').join('');
 const footer='<section class="lab-conventions"><span class="eyebrow">READING THE TABLES</span><h2>Make the notation explicit.</h2><p><b>Z-table:</b> Φ(z)=P(Z≤z); split the z-value into row and hundredths column. <b>Student t:</b> use n−1 degrees of freedom and the stated one- or two-sided tail. <b>Chi-square:</b> verify whether subscripts denote lower-tail quantiles or upper-tail probabilities. <b>F:</b> check numerator and denominator degrees of freedom and the specified tail.</p><a href="/">Return to the investigation →</a></section>';
 renderShell(intro+cards+footer,'lab-page');
}
function draw(){if(!snapshot)return;if(route==='host')hostView(snapshot);if(route==='present')presentView(snapshot);if(route==='student')studentView(snapshot)}
async function sync(force=false){if(!roomCode||pollBusy)return;pollBusy=true;try{const response=await api(route==='host'?'hostState':'state',{code:roomCode,token:route==='host'?hostToken:route==='student'?studentToken:undefined});const next=response.state;serverClockEpochMs=Number(next.serverTime||Date.now());serverClockPerformanceAt=performance.now();serverClockOffsetMs=serverClockEpochMs-Date.now();connectionStatus(false);const key=v=>[v.phase,v.level,v.questionIndex,v.paused,v.activeQuestionId].join('/');const changed=!snapshot||key(next)!==key(snapshot);snapshot=next;if(force||changed||route!=='student')draw();else{const elem=document.querySelector('.student-level-heading .eyebrow');if(elem)elem.textContent='INVESTIGATION · '+labelStage(snapshot)} }catch(e){connectionStatus(true);if(force)error(e)}finally{pollBusy=false}}
function attachLive(){if(!roomCode)return;try{if(!channel&&window.hatchable?.events){channel=window.hatchable.events.connect({authUrl:'/api/events-token?code='+encodeURIComponent(roomCode)});channel.channel('sc_'+roomCode).on('changed',event=>{if(route==='student'&&['answer','joined','vote','hint'].includes(event.data?.type))return;sync()})}}catch(e){console.warn('Realtime channel unavailable; periodic synchronization remains active.',e)}}
setInterval(()=>{if(!roomCode||route==='home')return;sync()},15000);
async function init(){const p=path();roomCode=p.code;const clean=new URL(location.href);for(let k of ['source','utm_source','ref'])clean.searchParams.delete(k);if(clean.search!==location.search)history.replaceState({},'',clean.pathname+clean.search+clean.hash);if(p.view==='lab')return lab();if(p.view==='guide')return guide();if(p.view==='report'){route='report';return instructorReportPage()}if(!['host','join','present'].includes(p.view)||!/^[A-Z0-9]{6}$/.test(roomCode)){route='home';return renderShell(intro(),'home-page')}route=p.view==='join'?'student':p.view;hostToken=stored('sc_host_'+roomCode);studentToken=stored('sc_student_'+roomCode);if(route==='host'&&!hostToken)return renderShell('<div class="phase-msg"><h2>Host access unavailable.</h2><p>Open the room in the browser where it was created. The private host token is never included in a join link.</p><a href="/">Create a new room</a></div>','host-page');try{await sync(true);attachLive()}catch(e){renderShell('<div class="error-msg">'+esc(e.message)+'</div>')}}
window.addEventListener('popstate',init);init();