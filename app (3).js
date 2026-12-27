'use strict';
const STORE_KEY = 'bio_quiz_2026_A_complete_v1';
const LETTERS = ['A','B','C','D','E','F','G','H'];
const clone = x => JSON.parse(JSON.stringify(x));
let questions = clone(BANK.questions);
let passages = clone(BANK.passages);
let progress = {selected:{},answers:{},customQuestions:[],customPassages:[],streak:0};
try {
  const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
  if (saved && typeof saved === 'object') {
    progress = {...progress,...saved};
    if (Array.isArray(progress.customPassages)) passages = passages.concat(progress.customPassages);
    if (Array.isArray(progress.customQuestions)) questions = questions.concat(progress.customQuestions);
  }
} catch (e) { /* private browsing or malformed prior state: continue with embedded question bank */ }
let current=(progress.currentQuestion===undefined||progress.currentQuestion===null||!Number.isFinite(Number(progress.currentQuestion)))?-1:Math.max(0,Math.min(Number(progress.currentQuestion),questions.length-1));if(!Array.isArray(progress.buddies)||!progress.buddies.length)progress.buddies=[{id:'buddy-1',name:'小藻',kind:'',branch:'原核細胞路線',stage:0,motile:true}];if(!progress.activeBuddyId||!progress.buddies.some(b=>b.id===progress.activeBuddyId))progress.activeBuddyId=progress.buddies[0].id;if(!progress.buddyPosition||!Number.isFinite(progress.buddyPosition.x)||!Number.isFinite(progress.buddyPosition.y))progress.buddyPosition={x:innerWidth-62,y:innerHeight-72};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const idOf = q => String(q._id || ('q-' + q.number));
const lettersOf = q => Object.keys(q.options || {}).sort();
const getOptions = q => q.options || {};
const scoreOf = q => {
  const a = progress.answers[idOf(q)];
  return a && Number.isFinite(a.score) ? a.score : 0;
};
const maxTotal = () => questions.length * 2;
function save(){ try{ localStorage.setItem(STORE_KEY,JSON.stringify(progress)); }catch(e){ toast('瀏覽器儲存空間不足；本次進度可能無法保存。若剛匯入過含圖片的大型題庫，請更新到最新版 App 後重新開啟。'); } }
function toast(text){ const el=document.getElementById('toast'); el.textContent=text; el.classList.remove('hidden'); clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.add('hidden'),4500); }
function keySets(q){ const fx=progress.answerFixes&&progress.answerFixes[idOf(q)]; if(Array.isArray(fx)&&fx.length)return [new Set(fx.map(String))]; const arr=[q.answer,...(Array.isArray(q.alternative_answers)?q.alternative_answers:[])]; return arr.filter(Array.isArray).map(x=>new Set(x.map(String))); }
function isMulti(q){ return keySets(q).some(s=>s.size>1); }
let exam=null,useExam=false,altStore=null;
const stores=()=>useExam?(altStore||exam||progress):progress;
function selectedSet(q){ return new Set((stores().selected[idOf(q)]||[]).map(String)); }
function evaluate(q, selected){
  const keys=keySets(q); if(!keys.length) return 0;
  if(!isMulti(q)) return keys.some(k=>k.size===selected.size && [...k].every(x=>selected.has(x))) ? 2 : 0;
  const diffs=keys.map(k=>{let n=0;for(const x of k)if(!selected.has(x))n++;for(const x of selected)if(!k.has(x))n++;return n;});
  if(diffs.includes(0)) return 2;
  const d=Math.min(...diffs); return d===1?1.2:d===2?0.4:0;
}
function keysText(q){return keySets(q).map(s=>[...s].sort().join('、')).join('；或 ');}
function escapedTableCell(value){return esc(value).replace(/\n/g,'<br>');}
function makeDataTable(title, columns, rows){
  return `<div class="table-wrap"><table class="data-table"><caption>${esc(title||'資料表')}</caption><thead><tr>${columns.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${escapedTableCell(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function survivalFigure(){
  const data=[['Col-0',100,0],['cpk15-1',0,0],['CPK15COM-1',93.75,10.83],['CPK15COM-2',100,0]];
  const x0=150,x1=560,scale=(x1-x0)/110,top=36,rowH=40;
  const bars=data.map((d,i)=>{const y=top+i*rowH+8,w=d[1]*scale,ex=d[2]*scale;const error=d[2]>0?`<line x1="${x0+w-ex}" y1="${y+8}" x2="${x0+w+ex}" y2="${y+8}" stroke="#24364c" stroke-width="2"/><line x1="${x0+w-ex}" y1="${y+3}" x2="${x0+w-ex}" y2="${y+13}" stroke="#24364c"/><line x1="${x0+w+ex}" y1="${y+3}" x2="${x0+w+ex}" y2="${y+13}" stroke="#24364c"/>`:'';return `<text x="0" y="${y+12}" font-size="12" fill="#27364a">${esc(d[0])}</text><rect x="${x0}" y="${y}" width="${Math.max(w,1)}" height="16" rx="5" fill="#5b8dde"/>${error}<text x="${Math.min(x0+w+ex+7,620)}" y="${y+13}" font-size="11" fill="#44546b">${d[1]} ± ${d[2].toFixed(2)}%</text>`}).join('');
  const ticks=[0,20,40,60,80,100].map(v=>{const x=x0+v*scale;return `<line x1="${x}" y1="25" x2="${x}" y2="198" stroke="#e5eaf1"/><text x="${x}" y="216" text-anchor="middle" font-size="10" fill="#68758a">${v}</text>`}).join('');
  return `<div class="figure-box"><div class="figure-title">圖丁｜乾旱試驗恢復期存活率（原文提供數值）</div><svg viewBox="0 0 660 232" role="img" aria-label="四種阿拉伯芥基因型的乾旱恢復存活率長條圖" style="width:100%;height:auto">${ticks}${bars}<text x="350" y="230" text-anchor="middle" font-size="11" fill="#68758a">存活率（%）</text></svg><div class="figure-caption">誤差線依 JSON 中的 ± 數值表示；0±0 與 100±0 無可見誤差線。</div></div>`;
}
function passageVisuals(id,p){
  if(id==='P13-14'){
    const timeline=`<div class="figure-box"><div class="figure-title">圖一｜嫁接組織癒合時間示意</div><div class="schematic-note">依文字描述繪製的階段示意，非原圖影像，且不代表定量比例。</div><div class="timeline"><div class="thead">處理</div><div class="thead">6 d</div><div class="thead">7 d</div><div class="thead">8 d</div><div class="thead">9 d</div><div class="rowhead">CK 對照</div><div>採樣</div><div>分離層開始消失</div><div>持續癒合</div><div>約一半分離層消失；尚未形成維管束橋</div><div class="rowhead">T 實驗</div><div>採樣</div><div>較多分離層次消失</div><div>約一半分離層消失</div><div>分離層完全消失；出現維管束橋</div></div><div class="figure-caption">CT 胼胝質；NL 分離層；Sc 接穗；St 砧木；VB 維管束橋。日期外的未詳數值不作補造。</div></div>`;
    const enz=[['SOD','CK6d → CK9d：活性上升','T9d 相對 CK9d：光照促進（文字敘述）'],['POD','未提供 CK6d 與 CK9d 的明確趨勢','T9d 相對 CK9d：光照促進（文字敘述）'],['CAT（觸酶）','CK6d → CK9d：活性下降（解析敘述）','T9d 相對 CK9d：光照促進（文字敘述）'],['GSH-Px','CK6d → CK9d：活性上升（解析敘述）','CK9d 與 T9d：無顯著差異（解析敘述）'],['AsA（抗壞血酸）','CK6d → CK9d：含量下降（解析敘述）','未提供 T9d 定量趨勢']];
    const enzHtml=`<div class="figure-box"><div class="figure-title">圖二｜抗氧化酵素與 AsA 的描述性整理</div><div class="schematic-note">來源只有圖說及解析中的方向性描述，沒有原圖數值。以下僅標示明確提及的變化；「未提供」不推定為無變化。</div><div class="viz-grid">${enz.map(([n,a,b])=>`<div class="trend"><h4>${esc(n)}</h4><p>${esc(a)}</p><p>${esc(b)}</p></div>`).join('')}</div><div class="figure-caption">比較組別：CK6d、CK9d、T9d。箭頭／文字是定性描述，不是依比例繪製的數值圖。</div></div>`;
    return timeline+enzHtml;
  }
  if(id==='P15-17'){
    const aba=`<div class="figure-box"><div class="figure-title">圖甲–丙｜ABA、基因型與氣孔反應的概念示意</div><div class="schematic-note">圖說有基因型與測量項目，但未附實際曲線或氣孔孔徑數值。此處只整理題目解析明述的結論，不補畫數值曲線。</div><div class="viz-grid"><div class="trend"><h4>圖甲｜ABA 相對氣孔傳導度</h4><p><b>資料提及：</b>Col-0、cpk15-1、cpk3/4/5/6/11。</p><p><span class="arrow">●</span> 解析指出 cpk15-1 對 ABA 氣孔關閉反應受損；原始曲線缺失。</p></div><div class="trend"><h4>圖乙｜CPK15 基因型比較</h4><p><b>資料提及：</b>Col-0、cpk15-1、cpk15-2、CPK15COM-1、CPK15COM-2。</p><p><span class="arrow">●</span> 互補株用於觀察回復情形；沒有足夠數據重建曲線。</p></div><div class="trend"><h4>圖丙｜外加 ABA 後氣孔孔徑</h4><p>原圖孔徑數值未提供。解析指出 CPK15 參與氣孔大小調控，互補株並未比野生型更大。</p></div><div class="trend"><h4>圖示關係｜概念流程（非定量）</h4><svg viewBox="0 0 520 105" role="img" aria-label="ABA 與 CPK15、氣孔調節及耐旱的概念流程圖" style="width:100%;height:auto"><defs><marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#4679db"/></marker></defs><g fill="#edf3ff" stroke="#8ba9df"><rect x="6" y="30" width="92" height="42" rx="9"/><rect x="142" y="30" width="105" height="42" rx="9"/><rect x="292" y="30" width="95" height="42" rx="9"/><rect x="430" y="30" width="84" height="42" rx="9"/></g><g font-size="12" fill="#27364a" text-anchor="middle"><text x="52" y="56">ABA 訊號</text><text x="194" y="49">CPK15 / Ca²⁺</text><text x="194" y="64">訊號調控</text><text x="339" y="56">氣孔關閉</text><text x="472" y="49">水分保留</text><text x="472" y="64">耐旱表現</text></g><g stroke="#4679db" stroke-width="2" marker-end="url(#arrowhead)"><line x1="101" y1="51" x2="136" y2="51"/><line x1="250" y1="51" x2="286" y2="51"/><line x1="390" y1="51" x2="424" y2="51"/></g></svg><p>僅表達題幹與解析的定性關係，不表示曲線、效應大小或各基因型實際數值。</p></div></div></div>`;
    return aba+survivalFigure();
  }
  if(id==='P29-30'){
    const rows=Object.entries(p.experiment_results||{}).map(([k,v])=>[k.toUpperCase(),v]);
    return makeDataTable('芳香化酶實驗結果（原文）',['實驗','結果'],rows);
  }
  if(id==='P33-34' && p.table){
    const rows=p.table.rows.map(r=>r.slice());
    const table=makeDataTable(p.table.title,p.table.columns,rows);
    return table+`<div class="schematic-note">表格照題庫提供的 8 列逐項呈現；原資料中的「Abc」與「aBc」表型標籤各重複兩次，依要求原樣保留，未自行更正。</div>`;
  }
  return '';
}
function renderPassage(q){
  if(!q.passage_id)return '';
  const p=passages.find(x=>x.id===q.passage_id); if(!p)return '';
  const real=figureHTML(p.id),visual=real||passageVisuals(p.id,p);
  const dataTable=p.table && p.id==='P13-14' ? makeDataTable(p.table.title,p.table.columns,p.table.rows) : '';
  const captions=!real&&Array.isArray(p.figures)?`<div class="figure-caption"><b>原始圖說：</b>${p.figures.map(x=>esc(x)).join('<br>')}</div>`:'';
  return `<details class="passage" open><summary>共同題組｜本組題目共用以下資料</summary><div class="passage-body">${esc(p.text)}${dataTable}${visual}${captions}${imgListHTML(p.images)}</div></details>`;
}
function sourceOf(q){
  if(/^q-\d+$/.test(String(q._id||'')))return `${BANK.exam}（檔案：${BANK.source_file}）`;
  return q.source?String(q.source):`${q.source_exam||'匯入題庫'}（自訂匯入）`;
}
const sourceLine=q=>`<div class="source-line">📖 出處：${esc(sourceOf(q))}</div>`;
function figureHTML(key){
  const a=typeof FIGURES!=='undefined'&&FIGURES[key];if(!a)return '';
  return `<div class="fig-wrap">${a.map(f=>`<figure class="fig"><img class="fig-img" src="${f.src}" width="${f.w}" height="${f.h}" alt="${esc(f.caption)}" loading="lazy"><figcaption>${esc(f.caption)}</figcaption></figure>`).join('')}<div class="small">點圖片可放大查看。</div></div>`;
}
function figurePlaceholder(q){
  if(/^q-\d+$/.test(String(q._id||''))){const real=figureHTML('q-'+q.number);if(real)return real;}
  const builtin=/^q-\d+$/.test(String(q._id||''));
  if(builtin&&q.number===27)return `<div class="placeholder"><b>原圖／資料佔位（第 27 題）：</b>題幹提到 T7 單側脊髓損傷示意圖，但來源 JSON 未附圖像像素；以下選項表格仍照提供內容呈現。請提供原圖以便補入。</div>`;
  if(builtin&&q.number===40)return `<div class="placeholder"><b>原圖／資料佔位（第 40 題）：</b>題幹引用 ASFV 全基因組序列比對圖，但來源 JSON 未附圖或 SNP 明細。此處不重建、不推測序列資料；請提供原圖／資料。</div>`;
  if(builtin&&q.number===37)return `<div class="placeholder"><b>原圖未隨 JSON 提供（第 37 題）：</b>題幹引用染色體互換圖；此頁不臆造圖像內容。</div>`;
  return '';
}
function renderOptionsTable(q,answered){
  const t=q.options_table, cols=t.columns||[], rows=t.rows||{};
  const headers=cols.length && cols[0]==='' ? cols.slice(1) : cols.slice();
  const body=Object.entries(rows).map(([letter,cells])=>{
    const selected=selectedSet(q).has(letter), corr=keySets(q).some(s=>s.has(letter));
    let cls=answered?(corr?'correct':(selected?'incorrect':'')):'';
    return `<tr class="${cls}"><td class="select-cell"><label><input class="table-select" type="checkbox" data-letter="${esc(letter)}" aria-label="選擇選項 ${esc(letter)}" ${selected?'checked':''} ${answered?'disabled':''}> <b>${esc(letter)}</b></label></td>${cells.map(v=>`<td>${escapedTableCell(v)}</td>`).join('')}</tr>`;
  }).join('');
  return `<div class="figure-box"><div class="figure-title">選項資料表（勾選左欄選項作答）</div><div class="table-wrap"><table class="data-table"><thead><tr><th class="select-cell" scope="col">選取</th>${headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div></div>`;
}
/* ---- 作答卡：練習頁（隨機挑題）與錯題頁（就地重練）共用 ---- */
let retakeId=null,retakeFresh=false,fixOpenId=null;
const answeredCount=()=>questions.filter(q=>progress.answers[idOf(q)]).length;
function quizHTML(i,mode){const prev=useExam,pa=altStore;useExam=(mode==='test'||mode==='lookup');altStore=mode==='lookup'?LK:null;try{return quizHTMLInner(i,mode);}finally{useExam=prev;altStore=pa;}}
function quizHTMLInner(i,mode){
  const q=questions[i],id=idOf(q),retake=mode==='retake';
  const fresh=retake&&retakeId===id&&retakeFresh;
  const saved=fresh?null:stores().answers[id];
  const chosen=selectedSet(q),keys=lettersOf(q),multi=isMulti(q),opts=getOptions(q);
  const label=multi?'複選題':'單選題';
  const optionsHTML=q.options_table?renderOptionsTable(q,!!saved):`<div class="choices">${keys.map(letter=>{const selected=chosen.has(letter),correct=keySets(q).some(s=>s.has(letter));let cls='choice'+(selected?' selected':'');if(saved&&correct)cls+=' correct';else if(saved&&selected&&!correct)cls+=' incorrect';return `<button type="button" class="${cls}" data-letter="${esc(letter)}" aria-pressed="${selected?'true':'false'}" ${saved?'disabled':''}><span class="letter">${esc(letter)}</span><span>${esc(optStr(opts[letter]))}</span></button>`}).join('')}</div>`;
  const feedback=saved?`<div class="feedback ${saved.score===2?'ok':saved.score>0?'partial':'no'}"><b>${saved.score===2?'本題滿分':saved.score>0?'部分得分':'本題 0 分'}</b>　得分 ${Number(saved.score).toFixed(saved.score%1?1:0)} / 2<br><b>標準答案組合：</b>${esc(keysText(q)||'未提供')}${q.explanation?`<br><br><b>解析：</b>${esc(q.explanation)}`:''}${imgListHTML(q.explanation_images)}${q.related_question?`<br><br><b>補充：</b>${esc(q.related_question)}`:''}</div>`:'';
  const typeText=q.question_type?` · ${esc(q.question_type)}`:'';
  const RI=rangeIdx(),done=RI.filter(i=>progress.answers[idOf(questions[i])]).length,total=RI.length;
  const head=(mode==='test'||mode==='lookup')?'':retake?`<div class="topline"><span>錯題重練</span><span>${label}${typeText}</span></div>`:`<div class="topline"><span>已作答 ${done}／${total} 題</span><span>${label}${typeText}</span></div><div class="progress"><div class="bar" style="width:${total?done/total*100:0}%"></div></div>`;
  const dis=saved||chosen.size===0?'disabled':'';
  let actions;
  if(mode==='lookup')actions=saved?`<button class="button secondary" data-act="lkagain">重新作答</button>`:`<button class="button" data-act="submit" ${dis}>送出答案</button><button class="button secondary" data-act="clear" ${dis}>清除選擇</button>`;
  else if(mode==='test')actions=saved?`<button class="button" data-act="next">${exam&&exam.pos>=exam.qs.length-1?'查看結果':'下一題'}</button>`:`<button class="button" data-act="submit" ${dis}>送出答案</button><button class="button secondary" data-act="clear" ${dis}>清除選擇</button>`;
  else if(!retake)actions=`<button class="button" data-act="submit" ${dis}>送出答案</button><button class="button secondary" data-act="clear" ${dis}>清除選擇</button><button class="button secondary" data-act="next">下一題（隨機）</button>`;
  else if(fresh)actions=`<button class="button" data-act="submit" ${dis}>送出答案</button><button class="button secondary" data-act="clear" ${dis}>清除選擇</button><button class="button secondary" data-act="close">取消重練</button>`;
  else actions=`${Number(saved.score)<2?'<button class="button secondary" data-act="again">再試一次</button>':''}<button class="button" data-act="close">完成</button>`;
  return `${head}${renderPassage(q)}<div class="question">${esc(q.stem||q.question||'')}</div>${figurePlaceholder(q)}${qExtraHTML(q)}<div class="hint">${multi?'選取所有你認為正確的選項':'選取一個答案'}，再按「送出答案」。題幹若為「何者錯誤／哪些不是」，請直接選出題目要求的選項；不反轉答案鍵。</div>${optionsHTML}<div class="actions">${actions}</div>${feedback}${mode==='lookup'&&saved?'<div class="small">題庫搜尋的作答不計分，也不會留下紀錄。</div>':''}${mode==='test'?'':videoBlock(q)}${sourceLine(q)}${mode==='test'?'':fixBox(q)}`;
}
function renderQuestion(){
  const q=questions[current],id=idOf(q),saved=progress.answers[id];
  const host=document.getElementById('quizCard');host.dataset.qi=current;host.dataset.mode='practice';
  host.innerHTML=quizHTML(current,'practice');
  document.getElementById('earned').textContent=saved?Number(saved.score).toFixed(saved.score%1?1:0):'—';
  document.getElementById('correct').textContent=saved?keysText(q):'尚未作答';
  document.getElementById('status').textContent=saved?'已提交':'未作答';
  document.getElementById('sum').textContent=totalScore();document.getElementById('sumMax').textContent=maxTotal();document.getElementById('maxTotal').textContent=maxTotal();
}
function afterChange(mode){if(mode==='lookup')renderLookup();else if(mode==='test')renderExam();else{save();renderAll();}}
function toggleChoice(i,letter,mode){const q=questions[i],id=idOf(q),s=selectedSet(q);if(s.has(letter))s.delete(letter);else s.add(letter);stores().selected[id]=[...s];afterChange(mode);}
function toggleTableChoice(i,letter,on,mode){const q=questions[i],id=idOf(q),s=selectedSet(q);if(on)s.add(letter);else s.delete(letter);stores().selected[id]=[...s];afterChange(mode);}
function submitAnswer(i,mode){
  if(mode==='lookup')return submitLookup(i);
  if(mode==='test')return submitExam(i);
  const q=questions[i],id=idOf(q),sel=selectedSet(q);
  const allowed=mode==='retake'?(retakeId===id&&retakeFresh):!progress.answers[id];
  if(!sel.size||!allowed)return;
  const score=evaluate(q,sel);const correct=score===2;
  ensureWallet();const prev=Number(progress.answers[id]&&progress.answers[id].score)||0,gain=Math.max(0,Number((score-prev).toFixed(1)));progress.pointsEarned=Number((progress.pointsEarned+gain).toFixed(1));
  progress.answers[id]={selected:[...sel],score,correct,submitted:new Date().toISOString()};
  progress.selected[id]=[...sel];if(mode==='retake')retakeFresh=false;progress.streak=correct?(Number(progress.streak)||0)+1:0;save();renderAll();
  toast(gain>0?`＋${fmt(gain)} 分！剩餘分數 ${fmt(walletInfo().balance)}，可到「細胞夥伴」進化。`:'本題沒有新增分數。');
}
/* 隨機挑題：優先抽還沒作答的題目；全部作答過才從全部題目抽；盡量不連抽同一題 */
function pickRandom(){
  const all=rangeIdx(),fresh=all.filter(i=>!progress.answers[idOf(questions[i])]);
  let pool=fresh.length?fresh:all;if(pool.length>1)pool=pool.filter(i=>i!==current);
  return pool[Math.floor(Math.random()*pool.length)];
}
function goRandom(){current=pickRandom();progress.currentQuestion=current;save();renderAll();window.scrollTo({top:0,behavior:'smooth'});}
document.addEventListener('click',e=>{
  const host=e.target.closest('.quiz-host');if(!host)return;
  const i=Number(host.dataset.qi),mode=host.dataset.mode,q=questions[i];if(!q)return;
  const prevUE=useExam,prevAlt=altStore;useExam=(mode==='test'||mode==='lookup');altStore=mode==='lookup'?LK:null;
  try{
    const ch=e.target.closest('.choice');
    if(ch&&host.contains(ch)){if(!ch.disabled)toggleChoice(i,ch.dataset.letter,mode);return;}
    const act=e.target.closest('[data-act]');if(!act||act.disabled||!host.contains(act))return;
    const a=act.dataset.act,id=idOf(q);
    if(a==='submit')submitAnswer(i,mode);
    else if(a==='clear'){stores().selected[id]=[];afterChange(mode);}
    else if(a==='next'){if(mode==='test')examNext();else goRandom();}
    else if(a==='again'){retakeFresh=true;progress.selected[id]=[];save();renderAll();}
    else if(a==='lkagain'){delete LK.answers[id];delete LK.selected[id];renderLookup();}
    else if(a==='fixopen'){fixOpenId=id;fixRerender(mode);}
    else if(a==='fixclose'){fixOpenId=null;fixRerender(mode);}
    else if(a==='fixsave'){const L=[...host.querySelectorAll('.fix-cb:checked')].map(x=>x.value);if(!L.length)return toast('請至少勾選一個正確選項。');applyFix(q,L);fixOpenId=null;fixRerender(mode);}
    else if(a==='fixreset'){applyFix(q,null);fixOpenId=null;fixRerender(mode);}
    else if(a==='close'){retakeId=null;retakeFresh=false;renderAll();}
  }finally{useExam=prevUE;altStore=prevAlt;}
});
document.addEventListener('change',e=>{const t=e.target.closest&&e.target.closest('.table-select');if(!t)return;const host=t.closest('.quiz-host');if(host){const prevUE=useExam,prevAlt=altStore,md=host.dataset.mode;useExam=(md==='test'||md==='lookup');altStore=md==='lookup'?LK:null;try{toggleTableChoice(Number(host.dataset.qi),t.dataset.letter,t.checked,md);}finally{useExam=prevUE;altStore=prevAlt;}}});
function totalScore(){return Number(questions.reduce((sum,q)=>sum+scoreOf(q),0).toFixed(1));}
const BUDDY_KINDS=['變形蟲','草履蟲','細菌（可運動型）','植物細胞','動物細胞','藻類細胞'],BRANCHES=['原核細胞路線','真核細胞路線','粒線體共生主題','葉綠體共生主題','藻類／植物細胞','纖毛蟲型夥伴','變形蟲型夥伴'],STAGES=['原始原核細胞','代謝適應','細胞構造發展','功能分化','成熟夥伴'];
/* 分數錢包：答題獲得的分數累積成「可用分數」，進化夥伴時消耗。
   - 每題只計入「進步的分數」（重練時只加差額，不會重複獲得）。
   - 第 2～5 階各需消耗 EVOLVE_COST 中對應的分數。 */
const EVOLVE_COST=[6,10,14,18];
const fmt=n=>String(Number((Number(n)||0).toFixed(1)));
function ensureWallet(){
  if(!Number.isFinite(progress.pointsEarned))progress.pointsEarned=totalScore();
  if(!Number.isFinite(progress.pointsSpent))progress.pointsSpent=0;
}
function walletInfo(){ensureWallet();const earned=Number(progress.pointsEarned),spent=Number(progress.pointsSpent);return{earned,spent,balance:Math.max(0,Number((earned-spent).toFixed(1)))};}
const HUMAN=CellArt.HUMAN,HCOST=CellArt.HUMAN_COST,EXAM_PASS=8,EXAM_N=5;
/* 三域六界演化路徑：岔路口 1（階段 1→2）選「域」；岔路口 2（階段 2→3，真核域）選「界／型態」；岔路口 3（動物成熟後）可進入人類細胞支線 */
const DOMAINS={bacteria:{name:'細菌域',king:'真細菌界',kind:'細菌（可運動型）'},archaea:{name:'古菌域',king:'古細菌界',kind:'古菌'},eukarya:{name:'真核域',king:null,kind:'真核細胞（未分化）'}};
const TYPES={'變形蟲':{kingdom:'protista',king:'原生生物界',node:'AMO',show:'變形蟲'},'草履蟲':{kingdom:'protista',king:'原生生物界',node:'PAR',show:'草履蟲'},'藻類細胞':{kingdom:'protista',king:'原生生物界',node:'ALG',show:'衣藻（藻類）'},'真菌細胞':{kingdom:'fungi',king:'真菌界',node:'FUN',show:'酵母菌'},'植物細胞':{kingdom:'plantae',king:'植物界',node:'PLA',show:'植物細胞'},'動物細胞':{kingdom:'animalia',king:'動物界',node:'ANI',show:'動物細胞'}};
const isHuman=b=>!!b&&b.line==='human'&&Number.isFinite(Number(b.hTier));
const canEnterHuman=b=>b.kind==='動物細胞'&&(Number(b.stage)||0)>=4&&!isHuman(b);
const humanSub=b=>HUMAN[b.hTier].subs.find(x=>x.id===b.hSub)||HUMAN[b.hTier].subs[0];
const stageOf=b=>Math.max(0,Math.min(4,Number(b.stage)||0));
function autoBranch(b){const st=stageOf(b);if(st<=1||b.domain==='bacteria'||b.domain==='archaea')return '原核細胞路線';if(st===2||!b.kingdom)return '真核細胞路線';return (b.kind==='植物細胞'||b.kind==='藻類細胞')?'葉綠體共生主題':'粒線體共生主題';}
/* 整理夥伴資料：舊版存檔沒有 domain／kingdom，依原本的類型推回路徑 */
function migrateBuddy(b){
  const st=stageOf(b);
  if(st<2){delete b.domain;delete b.kingdom;delete b.line;delete b.hTier;delete b.hSub;b.kind='';b.branch='原核細胞路線';return;}
  if(!b.domain)b.domain=(b.kind==='細菌（可運動型）')?'bacteria':(b.kind==='古菌')?'archaea':'eukarya';
  if(b.domain==='bacteria'){b.kind='細菌（可運動型）';delete b.kingdom;}
  else if(b.domain==='archaea'){b.kind='古菌';delete b.kingdom;}
  else{
    if(!b.kingdom&&TYPES[b.kind])b.kingdom=TYPES[b.kind].kingdom;
    if(st>=3&&!TYPES[b.kind]){b.kind='變形蟲';b.kingdom='protista';}
    if(!b.kingdom)b.kind='真核細胞（未分化）';
  }
  if(isHuman(b)){b.domain='eukarya';b.kind='動物細胞';b.kingdom='animalia';b.stage=4;}
  b.branch=autoBranch(b);
}
/* 實際用來畫圖的類型：階段 2 的真核細胞尚未分「界」，畫成原始真核細胞 */
function effKind(b){const st=stageOf(b);if(st<2)return b.kind||'';if(b.domain==='bacteria')return '細菌（可運動型）';if(b.domain==='archaea')return '古菌';if(isHuman(b))return '動物細胞';if(!b.kingdom||st===2)return '真核細胞（未分化）';return b.kind;}
function nodeOf(b){const st=stageOf(b);if(st===0)return 'R0';if(st===1)return 'S1';if(isHuman(b))return 'H'+b.hTier;if(b.domain==='bacteria')return 'B'+st;if(b.domain==='archaea')return 'A'+st;if(!b.kingdom||st===2)return 'E2';return (TYPES[b.kind]||TYPES['變形蟲']).node+st;}
function pendingFork(b){const st=stageOf(b);if(isHuman(b))return null;if(st===1)return 'S1';if(st===2&&b.domain==='eukarya'&&!b.kingdom)return 'E2';if(canEnterHuman(b))return 'ANI4';return null;}
function spendPoints(cost){progress.pointsSpent=Number((progress.pointsSpent+cost).toFixed(1));}
function evolveBuddy(id){
  const b=progress.buddies.find(x=>x.id===id);if(!b)return;
  const w=walletInfo();
  if(isHuman(b)){
    const t=Number(b.hTier);if(t>=4)return toast('已是最終型態：大腦皮質錐狀神經元。');
    const cost=HCOST[t+1];if(w.balance<cost)return toast(`可用分數不足：需要 ${cost} 分，目前只有 ${fmt(w.balance)} 分。`);
    return t===3?startExam(b.id):openHumanChooser(b.id,t+1);
  }
  if(canEnterHuman(b)){const cost=HCOST[0];if(w.balance<cost)return toast(`可用分數不足：需要 ${cost} 分，目前只有 ${fmt(w.balance)} 分。`);return openHumanChooser(b.id,0);}
  const st=stageOf(b);
  if(st>=4)return toast(`${b.name||'夥伴'}已經是成熟夥伴。`);
  const cost=EVOLVE_COST[st];
  if(w.balance<cost)return toast(`可用分數不足：需要 ${cost} 分，目前只有 ${fmt(w.balance)} 分。`);
  if(st===1)return openDomainFork(b.id);
  if(st===2&&b.domain==='eukarya'&&!b.kingdom)return openKingdomFork(b.id);
  spendPoints(cost);b.stage=st+1;migrateBuddy(b);save();refreshBuddies();
  toast(`${b.name||'夥伴'}進化為「${STAGES[b.stage]}」，消耗 ${cost} 分，剩餘 ${fmt(walletInfo().balance)} 分。`);
}
function evolveLabel(b){
  const bal=walletInfo().balance;
  if(isHuman(b)){
    const t=Number(b.hTier);if(t>=4)return{text:'已是最終型態：大腦皮質錐狀神經元',disabled:true};
    const cost=HCOST[t+1],ok=bal>=cost;
    return{text:ok?(t===3?`挑戰特殊測驗：大腦皮質錐狀神經元（消耗 ${cost} 分）`:`進化為${HUMAN[t+1].name}（消耗 ${cost} 分）`):`分數不足（需 ${cost} 分）`,disabled:!ok};
  }
  if(canEnterHuman(b)){const cost=HCOST[0],ok=bal>=cost;return{text:ok?`前往岔路口 3：進入人類細胞分支（消耗 ${cost} 分）`:`分數不足（需 ${cost} 分）`,disabled:!ok};}
  const st=stageOf(b);if(st>=4)return{text:'已是成熟夥伴',disabled:true};
  const cost=EVOLVE_COST[st],ok=bal>=cost;
  if(!ok)return{text:`分數不足（需 ${cost} 分）`,disabled:true};
  if(st===1)return{text:`前往岔路口 1：選擇「域」（消耗 ${cost} 分）`,disabled:false};
  if(st===2&&b.domain==='eukarya'&&!b.kingdom)return{text:`前往岔路口 2：選擇「界」（消耗 ${cost} 分）`,disabled:false};
  return{text:`進化（消耗 ${cost} 分）`,disabled:false};
}
function buddyStatus(b){
  if(isHuman(b))return `人類細胞・${HUMAN[b.hTier].name}（${humanSub(b).name}）`;
  const st=stageOf(b),sn=STAGES[st];
  if(st<2)return sn;
  if(b.domain==='bacteria')return '細菌域・'+sn;
  if(b.domain==='archaea')return '古菌域・'+sn;
  if(st===2||!b.kingdom)return '真核域・'+sn;
  const t=TYPES[b.kind]||TYPES['變形蟲'];return `真核域・${t.king}・${t.show}・${sn}`;
}
function buddyPath(b){
  const st=stageOf(b),p=['最原始原核細胞'];
  if(st>=1)p.push('代謝適應');
  if(st>=2){if(b.domain==='bacteria')p.push('細菌域（真細菌界）');else if(b.domain==='archaea')p.push('古菌域（古細菌界）');else p.push('真核域');}
  if(b.domain==='eukarya'&&b.kingdom&&st>=3){const t=TYPES[b.kind]||TYPES['變形蟲'];p.push(t.king+'：'+t.show);}
  if(isHuman(b))p.push('人類細胞支線（'+HUMAN[b.hTier].name+'）');
  return p.join(' → ');
}
const buddyArtHTML=b=>isHuman(b)?CellArt.renderHuman(b.hTier,b.hSub):CellArt.render(effKind(b),stageOf(b),b.branch);
const buddyArtKey=b=>isHuman(b)?['h',b.hTier,b.hSub].join('|'):[effKind(b),stageOf(b),b.branch].join('|');
const buddyMiniHTML=b=>isHuman(b)?CellArt.mini('動物細胞',4,b.branch,{tier:b.hTier,sub:b.hSub}):CellArt.mini(effKind(b),stageOf(b),b.branch);
function buddyNote(b){
  if(isHuman(b))return CellArt.humanNote(b.hTier,b.hSub);
  const st=stageOf(b);let t=CellArt.note(effKind(b),st);
  if(st===1)t+=' 再進化時會遇到岔路口 1：選擇「域」。';
  else if(st===4&&canEnterHuman(b))t+=' 動物細胞成熟後，可以進入「人類細胞分支」繼續演化。';
  return t;
}

/* ---- 岔路口與選擇視窗 ---- */
let chooserCb=null;
function openChooser(title,desc,groups,cb){
  chooserCb=cb;
  document.getElementById('hmTitle').textContent=title;document.getElementById('hmDesc').textContent=desc;
  document.getElementById('hmList').innerHTML=groups.map(g=>(g.label?`<div class="hm-group">${esc(g.label)}</div>`:'')+g.opts.map(o=>`<button type="button" class="hm-opt" data-key="${esc(o.key)}"><span class="hm-prev">${o.prev}</span><span class="hm-txt"><b>${esc(o.name)}</b><small>${esc(o.note)}</small></span></button>`).join('')).join('');
  document.getElementById('humanModal').classList.remove('hidden');applyAnim();
}
document.getElementById('hmList').addEventListener('click',e=>{const o=e.target.closest('.hm-opt');if(!o||!chooserCb)return;const cb=chooserCb;chooserCb=null;document.getElementById('humanModal').classList.add('hidden');cb(o.dataset.key);});
document.getElementById('hmCancel').onclick=()=>{chooserCb=null;document.getElementById('humanModal').classList.add('hidden');};
document.getElementById('humanModal').onclick=e=>{if(e.target.id==='humanModal'){chooserCb=null;e.currentTarget.classList.add('hidden');}};
function afterEvolve(b,text){migrateBuddy(b);save();refreshBuddies();toast(text);}

function openDomainFork(id){
  const cost=EVOLVE_COST[1];
  openChooser('岔路口 1｜選擇演化的「域」',`三域系統把生物分成細菌域、古菌域與真核域。本次消耗 ${cost} 分；選擇後不能回頭，除非按「重新演化」。`,[{opts:[
    {key:'bacteria',name:'細菌域（真細菌界）',note:'細胞壁含肽聚糖、環狀 DNA；分布最廣，如大腸桿菌、藍菌。',prev:CellArt.mini('細菌（可運動型）',2,null)},
    {key:'archaea',name:'古菌域（古細菌界）',note:'細胞膜脂質為醚鍵，DNA 與組織蛋白結合；常見於高溫、高鹽、無氧等極端環境，與真核生物親緣較近。',prev:CellArt.mini('古菌',2,null)},
    {key:'eukarya',name:'真核域',note:'DNA 被核膜包起來、有膜狀胞器。之後還有岔路口 2，要再選擇「界」（原生生物、真菌、植物、動物）。',prev:CellArt.mini('真核細胞（未分化）',2,null)}]}],
    key=>{const b=progress.buddies.find(x=>x.id===id);if(!b)return;if(walletInfo().balance<cost)return toast(`可用分數不足：需要 ${cost} 分。`);
      spendPoints(cost);b.domain=key;b.kind=DOMAINS[key].kind;b.stage=2;
      afterEvolve(b,`${b.name||'夥伴'}選擇了「${DOMAINS[key].name}」，消耗 ${cost} 分，剩餘 ${fmt(walletInfo().balance)} 分。`);});
}
function openKingdomFork(id){
  const cost=EVOLVE_COST[2],opt=(k,note)=>({key:k,name:TYPES[k].show,note,prev:CellArt.mini(k,3,null)});
  openChooser('岔路口 2｜選擇「界」與型態',`真核域分成原生生物界、真菌界、植物界與動物界（六界系統）。本次消耗 ${cost} 分；選擇後不能回頭，除非按「重新演化」。`,[
    {label:'原生生物界（單細胞真核生物，三種型態）',opts:[opt('變形蟲','靠偽足流動與捕食，用食泡消化、伸縮泡排水。'),opt('草履蟲','全身覆蓋纖毛，擺動前進，口溝攝食。'),opt('藻類細胞','衣藻型：有鞭毛與杯狀葉綠體，能行光合作用。')]},
    {label:'真菌界',opts:[opt('真菌細胞','酵母菌：細胞壁含幾丁質，異營，以出芽生殖增殖。')]},
    {label:'植物界',opts:[opt('植物細胞','有細胞壁、中央大液泡與葉綠體，行光合作用。')]},
    {label:'動物界',opts:[opt('動物細胞','沒有細胞壁與葉綠體；成熟後可進入人類細胞分支。')]}],
    key=>{const b=progress.buddies.find(x=>x.id===id);if(!b||!TYPES[key])return;if(walletInfo().balance<cost)return toast(`可用分數不足：需要 ${cost} 分。`);
      spendPoints(cost);b.kind=key;b.kingdom=TYPES[key].kingdom;b.stage=3;
      afterEvolve(b,`${b.name||'夥伴'}選擇了「${TYPES[key].king}・${TYPES[key].show}」，消耗 ${cost} 分，剩餘 ${fmt(walletInfo().balance)} 分。`);});
}

/* ---- 人類細胞分支：選擇細胞種類 ---- */
function openHumanChooser(buddyId,tier){
  const T=HUMAN[tier],cost=HCOST[tier];
  openChooser((tier===0?'岔路口 3｜進入人類細胞分支：':'')+'選擇「'+T.name+'」的種類',T.desc+' 本次消耗 '+cost+' 分；順序為：上皮 → 結締 → 肌肉 → 神經 → 中樞神經（大致分類，每種組織內還有許多不同細胞）。',
    [{opts:T.subs.map(x=>({key:x.id,name:x.name,note:x.note,prev:CellArt.mini('動物細胞',4,null,{tier,sub:x.id})}))}],
    sub=>confirmHuman(buddyId,tier,sub));
}
function confirmHuman(buddyId,tier,sub){
  const b=progress.buddies.find(x=>x.id===buddyId);if(!b)return;
  const cost=HCOST[tier];if(walletInfo().balance<cost)return toast(`可用分數不足：需要 ${cost} 分。`);
  spendPoints(cost);b.line='human';b.hTier=tier;b.hSub=sub;b.stage=4;
  afterEvolve(b,`${b.name||'夥伴'}進化為「${HUMAN[tier].subs.find(x=>x.id===sub).name}」，消耗 ${cost} 分，剩餘 ${fmt(walletInfo().balance)} 分。`);
}

/* ---- 中樞神經細胞：特殊測試（從「神經與肌肉」「內分泌與激素」單元抽 5 題，滿分 10，需 8 分以上） ---- */
function startExam(buddyId){
  const b=progress.buddies.find(x=>x.id===buddyId);if(!b)return;
  const cost=HCOST[4];if(walletInfo().balance<cost)return toast(`可用分數不足：需要 ${cost} 分。`);
  const pool=questions.map((q,i)=>i).filter(i=>{const u=unitOfQuestion(questions[i]);return u&&(u.id==='neuro'||u.id==='endo');});
  for(let k=pool.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[pool[k],pool[j]]=[pool[j],pool[k]];}
  exam={buddy:buddyId,qs:pool.slice(0,Math.min(EXAM_N,pool.length)),pos:0,answers:{},selected:{},total:0,finished:false};
  document.getElementById('examModal').classList.remove('hidden');renderExam();
}
function renderExam(){
  const host=document.getElementById('examHost');if(!exam)return;
  const max=exam.qs.length*2;
  if(exam.finished){
    const pass=exam.total>=Math.min(EXAM_PASS,max);exam.passed=pass;
    host.dataset.qi='-1';
    host.innerHTML=`<h2>${pass?'🎉 測驗通過':'這次沒有通過'}</h2><p>你的得分：<b>${fmt(exam.total)}</b> / ${max} 分（通過標準：${Math.min(EXAM_PASS,max)} 分）。</p>`+(pass?`<p class="small">你可以進化為「大腦皮質錐狀神經元」了，消耗 ${HCOST[4]} 分。</p><div class="actions"><button class="button" data-act="examgo">進化為大腦皮質錐狀神經元</button></div>`:`<p class="small">沒關係，複習「神經與肌肉」「內分泌與激素」單元後可以再挑戰；再次挑戰會重新抽題，測驗不會消耗分數。</p><div class="actions"><button class="button" data-act="examretry">再挑戰一次</button><button class="button secondary" data-act="examexit">先離開</button></div>`);
    return;
  }
  const i=exam.qs[exam.pos];host.dataset.qi=i;host.dataset.mode='test';
  host.innerHTML=`<h2>大腦皮質錐狀神經元｜特殊測試</h2><div class="small">第 ${exam.pos+1}／${exam.qs.length} 題｜目前累計 ${fmt(exam.total)} 分（滿分 ${max}，${Math.min(EXAM_PASS,max)} 分通過）。測驗的得分不會計入剩餘分數。</div>`+quizHTML(i,'test')+`<div class="actions"><button class="button secondary" data-act="examexit">放棄測驗</button></div>`;
}
function submitExam(i){
  const q=questions[i],id=idOf(q),sel=selectedSet(q);if(!sel.size||exam.answers[id])return;
  const score=evaluate(q,sel);exam.answers[id]={selected:[...sel],score,correct:score===2};exam.total=Number((exam.total+score).toFixed(1));renderExam();
}
function examNext(){if(exam.pos<exam.qs.length-1)exam.pos++;else exam.finished=true;renderExam();}
document.getElementById('examModal').addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
  if(act==='examexit'){document.getElementById('examModal').classList.add('hidden');exam=null;}
  else if(act==='examretry'){const id=exam.buddy;startExam(id);}
  else if(act==='examgo'){const id=exam.buddy;document.getElementById('examModal').classList.add('hidden');exam=null;confirmHuman(id,4,'pyramidal');}
});

/* ---- 細胞動畫開關 ---- */
function animOn(){return progress.anim===undefined?!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches):progress.anim!==false;}
function applyAnim(){
  const on=animOn();document.documentElement.dataset.anim=on?'on':'off';
  document.querySelectorAll('#cellArt svg,.float-cell svg,#hmList svg').forEach(sv=>{try{if(on)sv.unpauseAnimations();else{sv.setCurrentTime(0);sv.pauseAnimations();}}catch(err){}});
  const t=document.getElementById('animToggle');if(t)t.textContent=on?'⏸ 關閉動畫':'▶ 開啟動畫';
}
document.getElementById('animToggle').addEventListener('click',()=>{progress.anim=!animOn();save();applyAnim();});
function updateBuddy(){
  const score=totalScore(),w=walletInfo();
  const b=progress.buddies.find(x=>x.id===progress.activeBuddyId)||progress.buddies[0];
  const stage=Math.max(0,Math.min(4,Number(b.stage)||0)),lvl=isHuman(b)?Number(b.hTier):stage;
  const art=document.getElementById('cellArt'),key=buddyArtKey(b);
  if(art&&art.dataset.key!==key){art.dataset.key=key;art.innerHTML=buddyArtHTML(b);}
  const sn=document.getElementById('stageNote');if(sn)sn.textContent=buddyNote(b);
  document.getElementById('buddyLabel').textContent=(b.name||'細胞夥伴')+'｜'+buddyStatus(b);
  document.querySelectorAll('#cellStage .cell-dot').forEach((d,i)=>d.classList.toggle('on',i<=lvl));
  const box=document.getElementById('walletBox');
  if(box)box.innerHTML=`<div class="wallet-main"><span class="wallet-label">🪙 剩餘分數</span><b class="wallet-num">${fmt(w.balance)}</b></div><div class="wallet-sub">累積獲得 ${fmt(w.earned)} 分　−　已消耗 ${fmt(w.spent)} 分</div>`;
  const ev=document.getElementById('evolveActive');
  if(ev){const l=evolveLabel(b);ev.textContent=l.disabled?l.text:`讓「${b.name||'夥伴'}」${l.text}`;ev.disabled=l.disabled;}
  const note=document.getElementById('evoNote');
  if(note)note.textContent=isHuman(b)?'人類細胞分支：'+HUMAN.map((t,i)=>`${t.name} ${HCOST[i]} 分`).join(' → ')+'。到最後一級「大腦皮質錐狀神經元」前需通過特殊測驗。':'演化路徑：'+buddyPath(b)+'。進化消耗：'+EVOLVE_COST.map((c,i)=>`第 ${i+2} 階 ${c} 分`).join('、')+'；岔路口需要你自己選擇方向。';
  const pill=document.getElementById('walletPill');if(pill)pill.textContent=fmt(w.balance);
  document.getElementById('total').textContent=score.toFixed(score%1?1:0);document.getElementById('streak').textContent=Number(progress.streak)||0;
}
const TREE_COLORS=['#e0564f','#3f8fd6','#3fae6a','#e0a020','#9a62d0'];
function renderTree(){
  const host=document.getElementById('evoTree');if(!host)return;
  const ab=progress.buddies.find(x=>x.id===progress.activeBuddyId)||progress.buddies[0];
  host.innerHTML=EvoTree.render({markers:progress.buddies.map((b,i)=>({id:b.id,num:i+1,color:TREE_COLORS[i%5],node:nodeOf(b),active:b===ab,name:(b.name||'夥伴 '+(i+1))+'：'+buddyStatus(b)})),waiting:progress.buddies.map(pendingFork).filter(Boolean),activeNode:ab?nodeOf(ab):null});
  const lg=document.getElementById('treeLegend');
  if(lg)lg.innerHTML=progress.buddies.map((b,i)=>`<button type="button" class="legend-item${b===ab?' on':''}" data-id="${esc(b.id)}"><span class="ldot" style="background:${TREE_COLORS[i%5]}">${i+1}</span><span class="ltxt"><b>${esc(b.name||'夥伴 '+(i+1))}</b><small>${esc(buddyStatus(b))}${pendingFork(b)?'　⚠ 在岔路口':''}</small></span></button>`).join('');
}
function selectBuddy(id){if(!progress.buddies.some(b=>b.id===id))return;progress.activeBuddyId=id;save();refreshBuddies();}
document.getElementById('evoTree').addEventListener('click',e=>{const m=e.target.closest('.tmark');if(m)selectBuddy(m.dataset.bid);});
document.getElementById('treeLegend').addEventListener('click',e=>{const m=e.target.closest('.legend-item');if(m)selectBuddy(m.dataset.id);});
function refreshBuddies(){progress.buddies.forEach(migrateBuddy);updateBuddy();renderTree();renderBuddyRoster();syncFloatingBuddy();applyAnim();}

/* ---- 手機／平板版面 ---- */
function applyDevice(){
  const d=progress.device||(window.innerWidth>=768?'tablet':'phone');
  document.documentElement.dataset.device=d;
  document.querySelectorAll('.device-switch [data-device]').forEach(x=>{const on=x.dataset.device===d;x.classList.toggle('active',on);x.setAttribute('aria-pressed',on?'true':'false');});
}
document.querySelector('.device-switch').addEventListener('click',e=>{const x=e.target.closest('[data-device]');if(!x)return;progress.device=x.dataset.device;save();applyDevice();toast(x.dataset.device==='tablet'?'已切換為平板模式。':'已切換為手機模式。');});

/* ---- 蔡任圃老師教學影片 ---- */
function linkList(links){return links.map(([t,u])=>`<a class="external" href="${esc(u)}" target="_blank" rel="noopener noreferrer"><b>${esc(t)}</b><small>蔡任圃老師教學影片／網頁 ↗</small></a>`).join('');}
function videoBlock(q){
  const u=unitOfQuestion(q);
  return `<details class="video-box"><summary>📺 蔡任圃老師教學影片｜${u?esc(u.title):'教學影片總覽'}</summary>${linkList(u?u.links.concat(TSAI_GENERAL.slice(0,1)):TSAI_GENERAL)}</details>`;
}
function renderUnitDirectory(){
  const host=document.getElementById('unitDirectory');if(!host)return;
  host.innerHTML='<div class="score-title" style="margin-top:14px">蔡任圃老師影片（依單元）</div>'+UNITS.map(u=>`<details class="video-box"><summary>${esc(u.title)}<span class="small">　共 ${u.q.length} 題</span></summary>${linkList(u.links)}</details>`).join('')+linkList(TSAI_GENERAL);
}
function renderAll(){renderQuestion();renderMistakes();refreshBuddies();if(typeof renderBankList==='function')renderBankList();if(typeof renderRange==='function')renderRange();}
function optStr(v,letter){
  let t='';
  if(v==null)t='';
  else if(typeof v==='string'||typeof v==='number'||typeof v==='boolean')t=String(v);
  else if(Array.isArray(v))t=v.map(x=>optStr(x)).filter(Boolean).join(' ');
  else if(typeof v==='object'){
    const k=['text','content','option','value','desc','description','name','body','title'].find(k=>typeof v[k]==='string'&&v[k].trim());
    if(k)t=v[k];else{const vals=Object.values(v).filter(x=>typeof x==='string'&&x.trim()).sort((a,b)=>b.length-a.length);t=vals[0]||'';}
  }
  t=t.trim();
  if(letter)t=t.replace(new RegExp('^[\\(（]?'+letter+'[\\)）\\.．、:：]\\s*','i'),'');
  return t;
}
function normalizeImported(data){
  const list=Array.isArray(data)?data:(data&&Array.isArray(data.questions)?data.questions:null);if(!list||!list.length)throw new Error('JSON 必須包含非空 questions 陣列或直接提供題目陣列。');
  const exam=(data&&data.exam)||'匯入題庫';
  const incomingPassages=(data&&!Array.isArray(data)&&Array.isArray(data.passages))?data.passages:[];
  const added=list.map((raw,i)=>{
    if(!raw||typeof raw!=='object')throw new Error(`第 ${i+1} 題不是物件。`);
    let opts=raw.options;
    if(Array.isArray(opts)){const o={};opts.forEach((v,j)=>{let L=LETTERS[j];if(v&&typeof v==='object'&&!Array.isArray(v)){const c=['label','letter','key','id','choice'].map(k=>v[k]).find(x=>typeof x==='string'&&/^[A-Ea-e]$/.test(x.trim()));if(c)L=c.trim().toUpperCase();}o[L]=optStr(v,L);});opts=o;}
    else if(opts&&typeof opts==='object')opts=Object.fromEntries(Object.entries(opts).map(([k,v])=>[k,optStr(v,k)]));
    if(!opts||typeof opts!=='object')opts={};
    let ans=raw.answer;
    if(typeof ans==='string')ans=(ans.toUpperCase().match(/[A-E]/g)||[]);
    if(typeof ans==='number'){const k=LETTERS[ans];ans=k?[k]:[];}
    if(!Array.isArray(ans))throw new Error(`第 ${i+1} 題缺少 answer 陣列。`);
    const stem=raw.stem||raw.question;if(typeof stem!=='string'||!stem.trim())throw new Error(`第 ${i+1} 題缺少 stem/question。`);
    const q={...raw,number:raw.number||i+1,passage_id:raw.passage_id||null,stem,options:raw.options_table?{}:opts,answer:ans.map(String),explanation:String(raw.explanation||''),_id:'import-'+Date.now()+'-'+i+'-'+Math.random().toString(36).slice(2,6),source_exam:raw.source_exam||exam};
    if(Array.isArray(raw.alternative_answers))q.alternative_answers=raw.alternative_answers.map(a=>Array.isArray(a)?a.map(String):[]);
    if(Array.isArray(raw.options_table?.rows)){ /* already in array-compatible source form */ }
    else if(raw.options_table?.rows && typeof raw.options_table.rows==='object') q.options_table={...raw.options_table,rows:raw.options_table.rows};
    return q;
  });
  return {added,incomingPassages};
}

let activePage=progress.activePage||'buddies-page';
function activatePage(page,store=true){if(!['buddies-page','practice-page','import-page','mistakes-page','ai-page'].includes(page))page='buddies-page';activePage=page;document.querySelectorAll('.tab-page').forEach(x=>x.classList.toggle('active',x.id===page));document.querySelectorAll('.app-tab').forEach(x=>x.classList.toggle('active',x.dataset.page===page));if(store){progress.activePage=page;save();}}
function renderMistakes(){
  const host=document.getElementById('mistakeList');
  const wrong=questions.map((q,i)=>({q,i,a:progress.answers[idOf(q)]})).filter(x=>x.a&&Number(x.a.score)<2);
  const items=questions.map((q,i)=>({q,i,a:progress.answers[idOf(q)]})).filter(x=>x.a&&(Number(x.a.score)<2||idOf(x.q)===retakeId));
  document.getElementById('mistakeCount').textContent=wrong.length;document.getElementById('mistakeSummary').textContent=wrong.length+' 題';
  host.innerHTML=items.length?items.map(({q,i,a})=>idOf(q)===retakeId
    ?`<article class="mistake-item retaking"><div class="quiz-host" data-qi="${i}" data-mode="retake">${quizHTML(i,'retake')}</div></article>`
    :`<article class="mistake-item"><div class="topline"><span>${Number(a.score)>0?'部分得分':'未得分'}</span><span class="pill">${Number(a.score).toFixed(Number(a.score)%1?1:0)} / 2 分</span></div><h3>${esc(q.stem||q.question||'')}</h3><button class="button secondary retake-btn" data-id="${esc(idOf(q))}" type="button">重新作答</button>${videoBlock(q)}${sourceLine(q)}</article>`).join(''):'<div class="empty-state">目前沒有待重練題目。得分低於 2 分的題目會自動收錄。</div>';
}
function beginRetake(id){if(!questions.some(q=>idOf(q)===id))return;retakeId=id;retakeFresh=true;progress.selected[id]=[];save();renderAll();const el=document.querySelector('#mistakeList .retaking');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}
function renderBuddyRoster(){const host=document.getElementById('buddyRoster');if(!host)return;document.getElementById('addBuddyBtn').disabled=progress.buddies.length>=5;host.innerHTML=progress.buddies.map((b,i)=>`<article class="roster-item" data-buddy="${esc(b.id)}"><div><h3>${esc(b.name||'細胞夥伴 '+(i+1))}${progress.activeBuddyId===b.id?' <span class="pill">浮動夥伴</span>':''}</h3><div class="small">${esc(buddyStatus(b))}</div></div><div class="roster-actions"><button class="button secondary select-buddy" data-id="${esc(b.id)}" type="button">設為浮動夥伴</button>${progress.buddies.length>1?`<button class="button secondary remove-buddy" data-id="${esc(b.id)}" type="button">移除</button>`:''}</div><div class="roster-fields"><div><label>夥伴名稱</label><input type="text" data-field="name" value="${esc(b.name||'')}" maxlength="20"></div><div class="roster-pos"><label>演化位置</label><div class="small pos-text">${esc(buddyPath(b))}${pendingFork(b)?'　⚠ 目前在岔路口':''}</div></div><div><label>${isHuman(b)?'人類細胞分支：'+esc(HUMAN[b.hTier].name)+'（'+(b.hTier+1)+'／5）':'階段：'+esc(STAGES[b.stage||0])+'（'+((b.stage||0)+1)+'／5）'}</label><button class="button evolve-buddy" data-id="${esc(b.id)}" type="button" ${evolveLabel(b).disabled?'disabled':''}>${evolveLabel(b).text}</button></div><div><label class="check-line"><input type="checkbox" data-field="motile" ${b.motile?'checked':''}> 自主運動</label><span class="small">關閉可拖曳</span></div><div><button class="button secondary re-evolve" data-id="${esc(b.id)}" type="button">重新演化（回到原點）</button></div></div></article>`).join('');}
function syncFloatingBuddy(){const el=document.getElementById('floatingBuddy'),b=progress.buddies.find(x=>x.id===progress.activeBuddyId)||progress.buddies[0];if(!b)return;el.dataset.motile=b.motile?'1':'0';el.classList.toggle('is-motile',!!b.motile);el.classList.toggle('is-static',!b.motile);el.title=(b.name||'細胞夥伴')+'｜點擊詢問';const p=progress.buddyPosition||{x:innerWidth-62,y:innerHeight-72},x=Math.max(4,Math.min(innerWidth-54,Number(p.x)||innerWidth-62)),y=Math.max(4,Math.min(innerHeight-54,Number(p.y)||innerHeight-72));el.style.left=x+'px';el.style.top=y+'px';const fc=el.querySelector('.float-cell'),fk=buddyArtKey(b);if(fc.dataset.key!==fk){fc.dataset.key=fk;fc.innerHTML=buddyMiniHTML(b);}}
function persistBuddyField(el){const row=el.closest('.roster-item'),b=progress.buddies.find(x=>x.id===row?.dataset.buddy),f=el.dataset.field;if(!b||!f)return;b[f]=f==='motile'?el.checked:f==='stage'?Number(el.value):el.value;save();refreshBuddies();}
function localBioHint(t){const text=t.toLowerCase(),hints=[['滲透|高張|質壁|水勢','水會透過選擇性通透膜朝水勢較低的一側淨移動。植物細胞在高張外液中失水，原生質體可與細胞壁分離形成質壁分離。'],['光合作用|葉綠體|光反應|卡爾文','光反應在類囊體膜產生 ATP、NADPH；碳固定反應利用它們固定 CO₂。請分清反應位置與物質／能量來源。'],['粒線體|呼吸作用|ATP|電子傳遞','糖解作用位於細胞質；真核細胞呼吸後續主要在粒線體。電子傳遞建立質子梯度，ATP 合成酶利用梯度合成 ATP。'],['減數分裂|有絲分裂|染色體|互換','有絲分裂通常維持染色體套數；減數分裂形成單套配子。同源染色體互換發生在減數分裂 I 前期。'],['孟德爾|等位基因|基因型|表現型|遺傳','先列親代基因型與配子，再推算子代。完全顯性等假設不成立時，表現型比例會改變。'],['演化|天擇|自然選擇|適存度','天擇作用於可遺傳表型差異；演化描述族群跨世代改變，不是個體因需要而改變。'],['生態系|能量|營養階層|食物鏈','能量沿營養階層流動並部分以熱散失；物質可循環。傳遞效率不是固定的 10%。'],['免疫|抗體|B細胞|T細胞','先天免疫通常快速且廣泛；適應性免疫具特異性與記憶，抗體由漿細胞分泌。']];const hit=hints.find(x=>new RegExp(x[0],'i').test(text));return (hit?'【離線學習提示】\n'+hit[1]:'【一般解題提示】\n本頁未連接 AI。先確認題目涉及的生物層級與已知條件；若附圖表，先讀座標、單位與對照組。')+'\n\n此為固定本機提示，並非 AI 生成解答；請查證教材。';}
document.querySelectorAll('.app-tab').forEach(b=>b.addEventListener('click',()=>activatePage(b.dataset.page)));document.getElementById('mistakeList').addEventListener('click',e=>{const b=e.target.closest('.retake-btn');if(b)beginRetake(b.dataset.id);});document.getElementById('evolveActive').addEventListener('click',()=>evolveBuddy(progress.activeBuddyId));document.getElementById('addBuddyBtn').addEventListener('click',()=>{if(progress.buddies.length>=5)return toast('最多只能管理五位夥伴。');const id='buddy-'+Date.now();progress.buddies.push({id,name:'新夥伴 '+(progress.buddies.length+1),kind:'',branch:'原核細胞路線',stage:0,motile:true});progress.activeBuddyId=id;save();refreshBuddies();});
document.getElementById('buddyRoster').addEventListener('change',e=>persistBuddyField(e.target));document.getElementById('buddyRoster').addEventListener('click',e=>{const ev=e.target.closest('.evolve-buddy');if(ev){evolveBuddy(ev.dataset.id);return;}const c=e.target.closest('.select-buddy');if(c){progress.activeBuddyId=c.dataset.id;save();refreshBuddies();return;}const r=e.target.closest('.remove-buddy');if(r){progress.buddies=progress.buddies.filter(b=>b.id!==r.dataset.id);if(progress.activeBuddyId===r.dataset.id)progress.activeBuddyId=progress.buddies[0].id;save();refreshBuddies();return;}const v=e.target.closest('.re-evolve');if(v){const b=progress.buddies.find(x=>x.id===v.dataset.id);if(b&&confirm('重新演化會讓「'+(b.name||'夥伴')+'」回到最原始的原核細胞，並清除目前的演化路徑（包含人類細胞分支）。已消耗的分數不會退還。確定嗎？')){b.stage=0;b.kind='';delete b.domain;delete b.kingdom;delete b.line;delete b.hTier;delete b.hSub;migrateBuddy(b);save();refreshBuddies();toast('已回到最原始的原核細胞，可以重新選擇演化方向。');}}});
const floatEl=document.getElementById('floatingBuddy');let drag=null;floatEl.onpointerdown=e=>{if(floatEl.dataset.motile==='1')return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:parseFloat(floatEl.style.left),oy:parseFloat(floatEl.style.top),moved:false};floatEl.classList.add('is-dragging');floatEl.setPointerCapture(e.pointerId)};floatEl.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const x=Math.max(4,Math.min(innerWidth-54,drag.ox+e.clientX-drag.x)),y=Math.max(4,Math.min(innerHeight-54,drag.oy+e.clientY-drag.y));if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;floatEl.style.left=x+'px';floatEl.style.top=y+'px';progress.buddyPosition={x,y}};floatEl.onpointerup=()=>{if(!drag)return;const moved=drag.moved;drag=null;floatEl.classList.remove('is-dragging');save();if(moved)floatEl.dataset.moved='1'};floatEl.onclick=()=>{if(floatEl.dataset.moved){delete floatEl.dataset.moved;return}activatePage('ai-page')};window.onresize=()=>{progress.buddyPosition={x:Math.min(innerWidth-54,progress.buddyPosition.x),y:Math.min(innerHeight-54,progress.buddyPosition.y)};syncFloatingBuddy();save()};let motionAt=Date.now()+2000;setInterval(()=>{const b=progress.buddies.find(x=>x.id===progress.activeBuddyId);if(!b?.motile||document.hidden||Date.now()<motionAt)return;const p=progress.buddyPosition;progress.buddyPosition={x:Math.max(4,Math.min(innerWidth-52,p.x+(Math.random()-.5)*150)),y:Math.max(4,Math.min(innerHeight-52,p.y+(Math.random()-.5)*120))};syncFloatingBuddy();save();motionAt=Date.now()+3500+Math.random()*2500},1000);
document.getElementById('aiForm').onsubmit=e=>{e.preventDefault();const input=document.getElementById('aiInput'),t=input.value.trim();if(!t)return;const log=document.getElementById('chatLog'),u=document.createElement('div');u.className='chat-msg user';u.textContent=t;const h=document.createElement('div');h.className='chat-msg helper';h.textContent=localBioHint(t);log.append(u,h);log.scrollTop=log.scrollHeight;document.getElementById('webSearchLink').href='https://www.google.com/search?q='+encodeURIComponent(t+' 生物學');input.value=''};

/* ---- 匯入／匯出：支援 JSON 與 Base64（UTF-8，含 data: URI、URL-safe、換行、省略 = 補位） ---- */
function parseBankText(raw){
  let t=String(raw||'').replace(/^\uFEFF/,'').trim();
  if(!t)throw new Error('內容是空的。');
  if(/^[\[{]/.test(t)){try{return JSON.parse(t);}catch(e){throw new Error('JSON 格式有誤，請檢查括號、逗號與引號。');}}
  const m=t.match(/^data:[^,]*?;base64,/i);if(m)t=t.slice(m[0].length);
  t=t.replace(/\s+/g,'').replace(/-/g,'+').replace(/_/g,'/');
  if(!/^[A-Za-z0-9+/]+={0,2}$/.test(t))throw new Error('看不出是 JSON 或 Base64：請貼上以 { 或 [ 開頭的 JSON，或有效的 Base64 文字。');
  t=t.replace(/=+$/,'');
  if(t.length%4===1)throw new Error('Base64 內容不完整，可能被截斷。');
  t+='='.repeat((4-t.length%4)%4);
  let bin;try{bin=atob(t);}catch(e){throw new Error('Base64 解碼失敗。');}
  const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
  let txt;try{txt=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch(e){throw new Error('Base64 解碼後不是 UTF-8 文字，請用 UTF-8 編碼的 JSON 再轉 Base64。');}
  txt=txt.replace(/^\uFEFF/,'').trim();
  try{return JSON.parse(txt);}catch(e){throw new Error('Base64 解碼成功，但內容不是有效的 JSON。');}
}
function toBase64Utf8(str){const bytes=new TextEncoder().encode(str);let bin='';for(let i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(bin);}
const qSig=q=>`${q.source_exam||''}|${q.number}|${String(q.stem||q.question||'').slice(0,60)}`;
const importData=async raw=>{try{
  const {added,incomingPassages}=normalizeImported(raw);
  await stashImages(added,incomingPassages);
  const known=new Set(questions.map(idOf)),sigs=new Set(questions.filter(q=>!/^q-\d+$/.test(String(q._id||''))).map(qSig));
  const fresh=added.filter(q=>!known.has(idOf(q))&&!sigs.has(qSig(q))),skipped=added.length-fresh.length;
  questions=questions.concat(fresh);progress.customQuestions=(progress.customQuestions||[]).concat(fresh);
  const passKnown=new Set(passages.map(p=>p.id)),pFresh=incomingPassages.filter(p=>!passKnown.has(p.id));
  passages=passages.concat(pFresh);progress.customPassages=(progress.customPassages||[]).concat(pFresh);
  save();renderAll();
  toast(fresh.length?`已新增 ${fresh.length} 題${pFresh.length?`、${pFresh.length} 個題組`:''}${skipped?`（另有 ${skipped} 題已存在，已略過）`:''}。`:`這份題庫的 ${skipped} 題都已經存在，沒有重複新增；若原本缺圖，圖片已補回。`);
  document.getElementById('jsonText').value='';document.getElementById('jsonFile').value='';
}catch(e){toast(e.message||'匯入失敗，請確認 JSON 格式。');}};
document.getElementById('importBtn').onclick=()=>{
  const file=document.getElementById('jsonFile').files[0],text=document.getElementById('jsonText').value;
  const run=raw=>{let data;try{data=parseBankText(raw);}catch(e){toast(e.message||'匯入失敗。');return;}importData(data);};
  if(text.trim())run(text);
  else if(file){const r=new FileReader();r.onload=()=>run(r.result);r.onerror=()=>toast('讀取檔案失敗。');r.readAsText(file,'utf-8');}
  else toast('請先選擇檔案，或貼上 JSON／Base64 內容。');
};
document.getElementById('jsonFile').onchange=e=>{const f=e.target.files[0];if(f){const r=new FileReader();r.onload=()=>{document.getElementById('jsonText').value=r.result;};r.readAsText(f,'utf-8');}};
function bankJson(){const output={exam:BANK.exam,source_file:BANK.source_file,total_questions:questions.length,notes:BANK.notes,passages,questions:questions.map(q=>{const x={...q};delete x._id;return x;})};return JSON.stringify(output,null,2);}
function downloadText(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
document.getElementById('exportBtn').onclick=()=>downloadText('生奧練習室_題庫備份.json',bankJson(),'application/json;charset=utf-8');
document.getElementById('exportB64Btn').onclick=()=>downloadText('生奧練習室_題庫備份.b64.txt',toBase64Utf8(bankJson()),'text/plain;charset=utf-8');
document.getElementById('copyB64Btn').onclick=()=>{const b64=toBase64Utf8(bankJson());const box=document.getElementById('jsonText');box.value=b64;box.select();
  const ok=()=>toast('已複製 Base64（也已放入上方文字框）。'),fail=()=>{try{document.execCommand('copy')?ok():toast('已放入上方文字框，請手動複製。');}catch(e){toast('已放入上方文字框，請手動複製。');}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(b64).then(ok,fail);else fail();};
document.getElementById('resetBtn').onclick=()=>{if(confirm('確定清除目前作答選擇、得分、連續全對紀錄與剩餘分數？題庫與夥伴已進化的階段會保留。')){progress.answers={};progress.selected={};progress.streak=0;progress.pointsEarned=0;progress.pointsSpent=0;retakeId=null;retakeFresh=false;save();renderAll();toast('作答進度已重設。');}};
if(current<0){current=pickRandom();progress.currentQuestion=current;}
applyDevice();
renderAll();
renderUnitDirectory();
activatePage(activePage,false);

/* ---- PWA：離線快取與持久儲存（僅在 http/https 下啟用；桌面版 file:// 不需要） ---- */
if (location.protocol === 'http:' || location.protocol === 'https:') {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}


/* ---- 圖片放大檢視 ---- */
(function(){
  const lb=document.getElementById('lightbox'),img=document.getElementById('lbImg');let zoom=1;
  const apply=()=>{img.style.width=(zoom*100)+'%';};
  document.addEventListener('click',e=>{
    const f=e.target.closest('.fig-img');
    if(f){img.src=f.src;img.alt=f.alt;zoom=1;apply();lb.classList.remove('hidden');document.body.classList.add('no-scroll');return;}
    if(e.target.id==='lbClose'||e.target===lb){lb.classList.add('hidden');document.body.classList.remove('no-scroll');}
    else if(e.target.id==='lbIn'){zoom=Math.min(5,zoom*1.4);apply();}
    else if(e.target.id==='lbOut'){zoom=Math.max(1,zoom/1.4);apply();}
  });
})();


/* ===================================================================
   進度備份碼＋題庫搜尋（小幫手）。介面由程式動態建立，不需修改 index.html／style.css
   =================================================================== */
const LK={answers:{},selected:{}};let lkIndex=-1,lkTitle='';
(function injectExtraStyle(){
  const c=document.createElement('style');
  c.textContent=`.lk-form{display:grid;gap:10px;margin-top:10px}.lk-form label,#backupCard label{display:block;font-weight:700;margin-bottom:4px}
.lk-form input,#backupCard textarea,#backupCard input[type=file]{width:100%;box-sizing:border-box;padding:10px;border:1px solid #b99a5f;border-radius:8px;background:#fffaf0;color:#2b1d10;font:inherit}
#backupCard textarea{min-height:90px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px}
.lk-head{margin:12px 0 6px;padding:8px 10px;background:#f1e2bd;border-left:4px solid #8f6d22;border-radius:6px;font-size:14px;line-height:1.5}
#lkResult:empty{display:none}.lk-msg{margin-top:8px;font-size:13.5px;line-height:1.6}.lk-msg.err{color:#8c2f2f;font-weight:700}
.lk-pick{display:block;width:100%;margin:6px 0 0;text-align:left}
.fix-box{margin-top:10px}.fix-link{background:none;border:0;color:#8c2f2f;text-decoration:underline;font:inherit;font-size:13px;cursor:pointer;padding:6px 0}
.fix-panel{margin-top:6px;padding:10px;border:1px dashed #b99a5f;border-radius:8px;background:#fbf3df}.fix-opts{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0}.fix-opts label{display:inline-flex;align-items:center;gap:6px;font-weight:700;padding:6px 10px;border:1px solid #cfb07a;border-radius:8px;background:#fffaf0}
html[data-device="tablet"] .lk-form{grid-template-columns:2fr 1fr auto;align-items:end}`;
  document.head.appendChild(c);
})();

/* ---------- 答案修正（只存在這台裝置，會一起放進進度備份碼） ---------- */
const origKeysText=q=>[q.answer,...(Array.isArray(q.alternative_answers)?q.alternative_answers:[])].filter(Array.isArray).map(a=>a.map(String).sort().join('、')).join('；或 ');
function fixBox(q){
  const id=idOf(q),fx=(progress.answerFixes||{})[id],open=fixOpenId===id;
  let h='<div class="fix-box">';
  if(Array.isArray(fx)&&fx.length)h+=`<div class="small">✅ 這題的標準答案已由你修正為：<b>${esc(fx.join('、'))}</b>（原答案：${esc(origKeysText(q))}）</div>`;
  if(!open)return h+'<button type="button" class="fix-link" data-act="fixopen">⚠ 答案有誤？修正這題的答案</button></div>';
  const cur=keySets(q)[0]||new Set();
  return h+`<div class="fix-panel"><b>勾選這題「正確」的選項：</b><div class="fix-opts">${lettersOf(q).map(L=>`<label><input type="checkbox" class="fix-cb" value="${esc(L)}" ${cur.has(L)?'checked':''}> ${esc(L)}</label>`).join('')}</div><div class="small">修正只會存在這台裝置，已作答的分數會依新答案重新計算；想還原隨時可以按「還原原答案」。</div><div class="actions"><button type="button" class="button" data-act="fixsave">儲存修正</button><button type="button" class="button secondary" data-act="fixreset">還原原答案</button><button type="button" class="button secondary" data-act="fixclose">取消</button></div></div></div>`;
}
function reScore(q){
  const id=idOf(q),a=progress.answers[id];if(!a)return;
  const old=Number(a.score)||0,ns=evaluate(q,new Set((a.selected||[]).map(String)));a.score=ns;a.correct=ns===2;
  const d=Number((ns-old).toFixed(1));if(d){ensureWallet();progress.pointsEarned=Number(Math.max(Number(progress.pointsSpent)||0,Number(progress.pointsEarned)+d).toFixed(1));}
}
function applyFix(q,letters){
  const id=idOf(q);progress.answerFixes=progress.answerFixes||{};
  if(letters)progress.answerFixes[id]=letters;else delete progress.answerFixes[id];
  reScore(q);save();toast(letters?`已把這題的標準答案修正為：${letters.join('、')}。`:'已還原這題的原答案。');
}
function fixRerender(mode){if(mode==='lookup')renderLookup();else renderAll();}

/* ---------- 題庫查詢 ---------- */
const lkNorm=t=>String(t||'').toLowerCase().replace(/[\s\u3000\-_()（）【】\[\]「」『』、，,.。：:]/g,'');
function lkBanks(){
  const map=new Map();
  questions.forEach((q,i)=>{const builtin=/^q-\d+$/.test(String(q._id||''));const name=builtin?BANK.exam:(q.source_exam||'匯入題庫');
    if(!map.has(name))map.set(name,{name,alias:builtin?[BANK.exam,BANK.source_file,String(BANK.source_file||'').replace(/\.pdf$/i,'')]:[name],items:[]});
    map.get(name).items.push(i);});
  return [...map.values()];
}
function lkNumberOf(q,pos){const n=Number(q.number);return Number.isFinite(n)&&q.number!==null&&q.number!==''?n:pos+1;}
function lkMatch(bank,t){
  let best=0;bank.alias.forEach(a=>{const n=lkNorm(a);if(!n)return;if(n===t)best=Math.max(best,3);else if(n.includes(t)||t.includes(n))best=Math.max(best,2);else{let k=0;for(const ch of n){if(ch===t[k])k++;}if(k===t.length)best=Math.max(best,1);}});
  return best;
}
function lkSetMsg(html,err){if(err){lkIndex=-1;renderLookup();}const m=document.getElementById('lkMsg');m.className='lk-msg'+(err?' err':'');m.innerHTML=html;}
function lkShow(i,bankName,num){
  lkIndex=i;lkTitle=`${bankName}｜第 ${num} 題`;LK.answers={};LK.selected={};renderLookup();lkSetMsg('');
  const c=document.getElementById('lkResult');if(c&&c.scrollIntoView)c.scrollIntoView({behavior:'smooth',block:'start'});
}
function renderLookup(){
  const host=document.getElementById('lkResult');if(!host)return;
  if(lkIndex<0||!questions[lkIndex]){host.innerHTML='';host.dataset.qi='-1';return;}
  host.dataset.qi=lkIndex;host.dataset.mode='lookup';
  host.innerHTML=`<div class="lk-head">📌 查詢結果：<b>${esc(lkTitle)}</b>（作答不計分）</div>`+quizHTML(lkIndex,'lookup');
}
function submitLookup(i){
  const q=questions[i],id=idOf(q),sel=selectedSet(q);if(!sel.size||LK.answers[id])return;
  const score=evaluate(q,sel);LK.answers[id]={selected:[...sel],score,correct:score===2};renderLookup();
}
/* 回傳 {ok:true} 或 {ok:false,msg}；bankText 可留空（只有一個題庫時自動選用；多個題庫時列出供選擇） */
function lookupQuestion(bankText,num,fromChat){
  const banks=lkBanks();const t=lkNorm(bankText);
  if(!Number.isFinite(num)||num<1){lkSetMsg('請輸入正確的題號（正整數）。',true);return{ok:false,msg:'請輸入正確的題號。'};}
  let cands;
  if(!t){cands=banks.length===1?banks:banks.filter(b=>b.items.some((i,pos)=>lkNumberOf(questions[i],pos)===num));}
  else{const sc=banks.map(b=>({b,s:lkMatch(b,t)})).filter(x=>x.s>0);const top=sc.reduce((m,x)=>Math.max(m,x.s),0);cands=sc.filter(x=>x.s===top).map(x=>x.b);}
  if(!cands.length){const names=banks.map(b=>'「'+esc(b.name)+'」').join('、');const msg=t?`找不到名稱含「${bankText}」的題庫。目前有：${names}。`:`目前的題庫中沒有第 ${num} 題。`;lkSetMsg(msg,true);return{ok:false,msg:msg.replace(/<[^>]+>/g,'')};}
  if(cands.length>1){
    lkSetMsg('有多個題庫符合，請點選要查詢的題庫：'+cands.map((b,k)=>`<button type="button" class="button secondary lk-pick" data-bank="${k}">${esc(b.name)}（共 ${b.items.length} 題）</button>`).join(''),false);
    lkSetMsg.cands=cands;lkSetMsg.num=num;return{ok:false,msg:'有多個題庫符合，已列在「題庫搜尋」區，請點選。'};
  }
  const b=cands[0],pos=b.items.findIndex((i,k)=>lkNumberOf(questions[i],k)===num);
  if(pos<0){const nums=b.items.map((i,k)=>lkNumberOf(questions[i],k));const msg=`「${b.name}」沒有第 ${num} 題（題號範圍：${Math.min(...nums)}～${Math.max(...nums)}）。`;lkSetMsg(esc(msg),true);return{ok:false,msg};}
  lkShow(b.items[pos],b.name,num);return{ok:true,bank:b.name,num};
}
(function buildLookupUI(){
  const page=document.getElementById('ai-page');if(!page)return;
  const sec=document.createElement('section');sec.className='card';sec.id='lookupCard';
  sec.innerHTML=`<h1>題庫搜尋</h1><p class="small">輸入題庫名稱與題號，就會顯示指定的題目；也可以直接在下方小幫手輸入「2026 生奧複選 A 卷 第 13 題」。這裡的作答<b>不計分</b>，也不會留下紀錄。</p>
<form id="lkForm" class="lk-form" autocomplete="off"><div><label for="lkBank">題庫名稱</label><input id="lkBank" list="lkBanks" placeholder="例如：2026 生奧複選 A 卷（只有一個題庫可留空）"><datalist id="lkBanks"></datalist></div><div><label for="lkNum">題號</label><input id="lkNum" type="number" min="1" inputmode="numeric" placeholder="例如：13"></div><button class="button" type="submit">查詢題目</button></form>
<div id="lkMsg" class="lk-msg" aria-live="polite"></div><div id="lkResult" class="quiz-host" data-mode="lookup" data-qi="-1"></div>`;
  page.insertBefore(sec,page.firstChild);
  const fillList=()=>{document.getElementById('lkBanks').innerHTML=lkBanks().map(b=>`<option value="${esc(b.name)}">`).join('');};
  fillList();document.getElementById('lkBank').addEventListener('focus',fillList);
  document.getElementById('lkForm').addEventListener('submit',e=>{e.preventDefault();lookupQuestion(document.getElementById('lkBank').value,parseInt(document.getElementById('lkNum').value,10));});
  document.getElementById('lkMsg').addEventListener('click',e=>{const b=e.target.closest('.lk-pick');if(!b||!lkSetMsg.cands)return;const bank=lkSetMsg.cands[Number(b.dataset.bank)],num=lkSetMsg.num,pos=bank.items.findIndex((i,k)=>lkNumberOf(questions[i],k)===num);
    if(pos<0){lkSetMsg(esc(`「${bank.name}」沒有第 ${num} 題。`),true);return;}lkShow(bank.items[pos],bank.name,num);});
  /* 小幫手對話：句子中同時有「題號」與題庫名稱（或只有題號）時，直接查題目 */
  const form=document.getElementById('aiForm'),prev=form.onsubmit;
  form.onsubmit=e=>{
    const input=document.getElementById('aiInput'),text=input.value.trim();
    const m=text.match(/第\s*(\d{1,3})\s*題|題號\s*[:：]?\s*(\d{1,3})|(\d{1,3})\s*號題/);
    if(!m)return prev(e);
    e.preventDefault();
    const num=parseInt(m[1]||m[2]||m[3],10),bankText=text.replace(m[0],' ').replace(/請|幫我|我要|我想|想要|查詢|搜尋|搜索|尋找|找|看|給我|顯示|出示|的|題庫|試題|考題|題目|是/g,' ').trim();
    const log=document.getElementById('chatLog'),u=document.createElement('div');u.className='chat-msg user';u.textContent=text;
    const r=lookupQuestion(bankText,num,true),h=document.createElement('div');h.className='chat-msg helper';
    h.textContent=r.ok?`已找到「${r.bank}」第 ${r.num} 題，顯示在上方「題庫搜尋」區（作答不計分）。`:r.msg;
    log.append(u,h);log.scrollTop=log.scrollHeight;input.value='';
  };
})();

/* ---------- 進度備份碼 ---------- */
const bkHash=str=>{let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))|0;return (h>>>0).toString(36);};
function bkMake(){const payload=JSON.stringify({app:'bio-quiz',v:1,time:new Date().toISOString(),progress});return 'BIOQ1:'+bkHash(payload)+':'+toBase64Utf8(payload);}
function bkRead(text){
  const t=String(text||'').replace(/\s+/g,'');if(!t)throw new Error('請先貼上進度備份碼，或選擇備份檔。');
  const m=t.match(/^BIOQ1:([0-9a-z]+):([A-Za-z0-9+/=]+)$/);if(!m)throw new Error('這不是進度備份碼：應以「BIOQ1:」開頭，後面是英數字元。請確認有完整複製。');
  let raw;try{const bin=atob(m[2]);raw=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(bin,c=>c.charCodeAt(0)));}catch(e){throw new Error('備份碼解碼失敗，可能複製不完整。');}
  if(bkHash(raw)!==m[1])throw new Error('檢查碼不符：備份碼不完整或被修改過，已停止還原。');
  let obj;try{obj=JSON.parse(raw);}catch(e){throw new Error('備份碼內容損毀。');}
  if(!obj||obj.app!=='bio-quiz'||!obj.progress||typeof obj.progress!=='object')throw new Error('這份備份碼不屬於生奧練習室。');
  return obj;
}
function bkSummary(pr){const ans=Object.keys(pr.answers||{}).length,earned=Number(pr.pointsEarned)||0,spent=Number(pr.pointsSpent)||0,bd=Array.isArray(pr.buddies)?pr.buddies.length:0,cq=Array.isArray(pr.customQuestions)?pr.customQuestions.length:0;return `已作答 ${ans} 題、剩餘分數 ${fmt(Math.max(0,earned-spent))}、夥伴 ${bd} 位、匯入題目 ${cq} 題`;}
(function buildBackupUI(){
  const page=document.getElementById('import-page');if(!page)return;
  const sec=document.createElement('section');sec.className='card';sec.id='backupCard';
  sec.innerHTML=`<h2>進度備份與還原（換手機／平板用）</h2><p class="small">把作答紀錄、得分、剩餘分數、夥伴與演化位置、匯入的自訂題庫、版面與動畫設定打包成一段文字。換裝置時在新裝置貼上就能接續，不需要帳號，也不會上傳到任何地方。</p>
<div class="actions"><button class="button" type="button" id="bkCopy">複製進度備份碼</button><button class="button secondary" type="button" id="bkDownload">下載備份檔（.txt）</button></div>
<label for="bkText" style="margin-top:12px">還原：貼上進度備份碼</label><textarea id="bkText" placeholder="BIOQ1:…"></textarea>
<label for="bkFile" style="margin-top:8px">或選擇備份檔（.txt）</label><input id="bkFile" type="file" accept=".txt,text/plain">
<div class="actions"><button class="button" type="button" id="bkRestore">還原進度</button></div><div id="bkMsg" class="lk-msg" aria-live="polite"></div>`;
  page.appendChild(sec);
  const msg=(t,err)=>{const m=document.getElementById('bkMsg');m.className='lk-msg'+(err?' err':'');m.textContent=t;};
  document.getElementById('bkCopy').onclick=()=>{const code=bkMake(),box=document.getElementById('bkText');box.value=code;box.select();
    const ok=()=>msg('已複製進度備份碼（也已放入下方文字框）。目前進度：'+bkSummary(progress)+'。');
    const fail=()=>{try{document.execCommand('copy')?ok():msg('已放入下方文字框，請長按全選後手動複製。');}catch(e){msg('已放入下方文字框，請長按全選後手動複製。');}};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(ok,fail);else fail();};
  document.getElementById('bkDownload').onclick=()=>{const d=new Date(),ds=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;downloadText(`生奧練習室_進度備份_${ds}.txt`,bkMake(),'text/plain;charset=utf-8');msg('已下載備份檔。目前進度：'+bkSummary(progress)+'。');};
  document.getElementById('bkFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{document.getElementById('bkText').value=String(r.result||'').trim();msg('已讀入備份檔，請按「還原進度」。');};r.onerror=()=>msg('讀取檔案失敗。',true);r.readAsText(f,'utf-8');};
  document.getElementById('bkRestore').onclick=()=>{
    let obj;try{obj=bkRead(document.getElementById('bkText').value);}catch(e){msg(e.message,true);return;}
    const when=obj.time?new Date(obj.time).toLocaleString('zh-TW'):'未知時間';
    if(!confirm(`即將還原備份（${when}）：\n${bkSummary(obj.progress)}。\n\n這會「覆蓋」這台裝置目前的進度（${bkSummary(progress)}）。確定要還原嗎？`))return;
    try{localStorage.setItem(STORE_KEY,JSON.stringify(obj.progress));}catch(e){msg('儲存失敗：瀏覽器儲存空間不足或被禁止。',true);return;}
    msg('還原完成，正在重新載入…');setTimeout(()=>location.reload(),500);
  };
})();


/* ---------- 題庫列表（匯入題庫頁）：點開題庫看所有題目 ---------- */
const bankOpen=new Set();
(function(){const c=document.createElement('style');c.textContent=`.bank-item{border:1px solid #cfb07a;border-radius:10px;background:#fffaf0;margin:8px 0;padding:6px 10px}.bank-item summary{cursor:pointer;padding:6px 0;font-family:var(--serif);line-height:1.5}
.bank-qs{display:grid;gap:4px;margin:6px 0 8px}.bank-q{display:flex;gap:8px;align-items:baseline;text-align:left;width:100%;padding:7px 8px;border:1px solid #e0cba0;border-radius:8px;background:#fff;color:#2b1d10;font:inherit;cursor:pointer}.bank-q:hover{background:#f6e7bd}
.bq-n{flex:0 0 auto;font-weight:800;color:#6b4220;min-width:3.6em}.bq-t{flex:1;font-size:13.5px;line-height:1.45}.bq-s{flex:0 0 auto;font-weight:800}.bq-ok{color:#2f6b4a}.bq-mid{color:#8a6a14}.bq-no{color:#8c2f2f}
.bank-del{margin-top:4px}`;document.head.appendChild(c);})();
function bankRows(b){
  return b.items.map((i,pos)=>{const q=questions[i],n=lkNumberOf(q,pos),a=progress.answers[idOf(q)];
    const st=a?(Number(a.score)>=2?'<span class="bq-s bq-ok">✓</span>':Number(a.score)>0?'<span class="bq-s bq-mid">△</span>':'<span class="bq-s bq-no">✗</span>'):'';
    const stem=String(q.stem||q.question||'').replace(/\s+/g,' ');
    return `<button type="button" class="bank-q" data-i="${i}" data-n="${n}"><span class="bq-n">第 ${n} 題</span><span class="bq-t">${esc(stem.length>46?stem.slice(0,46)+'…':stem)}</span>${st}</button>`;}).join('');
}
function renderBankList(){
  const host=document.getElementById('bankList');if(!host)return;
  const banks=lkBanks();
  host.innerHTML=banks.map(b=>{const builtin=b.items.length&&/^q-\d+$/.test(String(questions[b.items[0]]._id||'')),open=bankOpen.has(b.name);
    return `<details class="bank-item" data-name="${esc(b.name)}" ${open?'open':''}><summary><b>${esc(b.name)}</b>　共 ${b.items.length} 題（${builtin?'內建':'匯入'}）</summary>${open?`<div class="bank-qs">${bankRows(b)}</div>`:''}${builtin?'':`<button type="button" class="button secondary bank-del" data-name="${esc(b.name)}">刪除這個匯入題庫</button>`}</details>`;}).join('');
}
function deleteBank(name){
  const ids=new Set(questions.filter(q=>!/^q-\d+$/.test(String(q._id||''))&&(q.source_exam||'匯入題庫')===name).map(idOf));
  if(!ids.size)return;
  progress.customQuestions=(progress.customQuestions||[]).filter(q=>!ids.has(idOf(q)));
  questions=questions.filter(q=>!ids.has(idOf(q)));
  ids.forEach(id=>{delete progress.answers[id];delete progress.selected[id];if(progress.answerFixes)delete progress.answerFixes[id];});
  const used=new Set(questions.map(q=>q.passage_id).filter(Boolean)),core=new Set(BANK.passages.map(p=>p.id));
  progress.customPassages=(progress.customPassages||[]).filter(p=>used.has(p.id));passages=passages.filter(p=>core.has(p.id)||used.has(p.id));
  bankOpen.delete(name);retakeId=null;retakeFresh=false;lkIndex=-1;current=pickRandom();progress.currentQuestion=current;
  save();renderAll();renderLookup();toast(`已刪除匯入題庫「${name}」（${ids.size} 題）。`);gcImages();
}
(function buildBankListUI(){
  const page=document.getElementById('import-page');if(!page)return;
  const sec=document.createElement('section');sec.className='card';sec.id='bankListCard';
  sec.innerHTML='<h2>題庫列表</h2><p class="small">點開題庫可以看到裡面所有的題目（✓ 滿分、△ 部分得分、✗ 未得分）。點題目會到「小幫手」的題庫搜尋顯示該題，作答不計分。</p><div id="bankList"></div>';
  const ref=document.getElementById('backupCard');page.insertBefore(sec,ref||null);
  const host=document.getElementById('bankList');
  host.addEventListener('toggle',e=>{const d=e.target;if(!d.classList||!d.classList.contains('bank-item'))return;const name=d.dataset.name;if(d.open)bankOpen.add(name);else bankOpen.delete(name);
    const old=d.querySelector('.bank-qs');if(old)old.remove();if(d.open){const b=lkBanks().find(x=>x.name===name);if(b)d.querySelector('summary').insertAdjacentHTML('afterend',`<div class="bank-qs">${bankRows(b)}</div>`);}},true);
  host.addEventListener('click',e=>{
    const del=e.target.closest('.bank-del');if(del){const name=del.dataset.name;if(confirm(`確定要刪除匯入題庫「${name}」嗎？\n這個題庫的題目、作答紀錄與答案修正都會一併刪除，已獲得的分數不會扣回。`))deleteBank(name);return;}
    const q=e.target.closest('.bank-q');if(!q)return;const i=Number(q.dataset.i),n=Number(q.dataset.n),qq=questions[i];if(!qq)return;
    const name=/^q-\d+$/.test(String(qq._id||''))?BANK.exam:(qq.source_exam||'匯入題庫');
    activatePage('ai-page');lkShow(i,name,n);
  });
  renderBankList();
})();


/* ---------- 練習範圍：可複選題庫 ---------- */
function bankNameOfQ(q){return /^q-\d+$/.test(String(q._id||''))?BANK.exam:(q.source_exam||'匯入題庫');}
function rangeNames(){const names=new Set(questions.map(bankNameOfQ)),sel=Array.isArray(progress.practiceBanks)?progress.practiceBanks:[];return sel.filter(n=>names.has(n));}
function rangeIdx(){const idx=questions.map((q,i)=>i),act=rangeNames();if(!act.length)return idx;const S=new Set(act);return idx.filter(i=>S.has(bankNameOfQ(questions[i])));}
(function(){const c=document.createElement('style');c.textContent=`#rangeCard summary{cursor:pointer;font-weight:800;font-family:var(--serif);line-height:1.6}.range-opt{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border:1px solid #cfb07a;border-radius:8px;background:#fffaf0;margin:6px 0;cursor:pointer}.range-opt input{margin-top:4px;width:18px;height:18px}#rangeCard .actions{margin-top:8px}`;document.head.appendChild(c);})();
function renderRange(){
  const host=document.getElementById('rangeList'),sum=document.getElementById('rangeSum');if(!host||!sum)return;
  const act=new Set(rangeNames()),cnt=new Map();questions.forEach(q=>{const n=bankNameOfQ(q);cnt.set(n,(cnt.get(n)||0)+1);});
  host.innerHTML=[...cnt].map(([n,c])=>`<label class="range-opt"><input type="checkbox" value="${esc(n)}" ${act.has(n)?'checked':''}><span><b>${esc(n)}</b><br><span class="small">共 ${c} 題</span></span></label>`).join('');
  sum.textContent='🎯 練習範圍：'+(act.size?[...act].join('、')+`（共 ${rangeIdx().length} 題）`:`全部題庫（共 ${questions.length} 題）`)+'　▾ 點此選擇題庫';
}
function setRange(names){
  progress.practiceBanks=names;save();
  if(!rangeIdx().includes(current)){current=pickRandom();progress.currentQuestion=current;save();}
  renderAll();toast(names.length?`練習範圍：${names.join('、')}（${rangeIdx().length} 題）`:'練習範圍：全部題庫。');
}
(function buildRangeUI(){
  const page=document.getElementById('practice-page');if(!page)return;
  const sec=document.createElement('section');sec.className='card';sec.id='rangeCard';
  sec.innerHTML='<details id="rangeBox"><summary id="rangeSum"></summary><p class="small">勾選要練習的題庫（可複選）；全部不勾就是練習全部題庫。切換後會從範圍內重新隨機出題；錯題練習不受影響。</p><div id="rangeList"></div><div class="actions"><button type="button" class="button secondary" id="rangeAll">全選</button><button type="button" class="button secondary" id="rangeNone">清除（練習全部）</button></div></details>';
  page.insertBefore(sec,page.firstChild);
  document.getElementById('rangeList').addEventListener('change',()=>{setRange([...document.querySelectorAll('#rangeList input:checked')].map(x=>x.value));});
  document.getElementById('rangeAll').onclick=()=>setRange([...new Set(questions.map(bankNameOfQ))]);
  document.getElementById('rangeNone').onclick=()=>setRange([]);
  renderRange();
})();


/* ===================================================================
   匯入題庫的圖片：放在 IndexedDB（localStorage 容量太小）。
   題目／題組可帶 images、explanation_images（[{src:'data:image/...',w,h,caption}]），表格用 stem_tables。
   =================================================================== */
(function(){const c=document.createElement('style');c.textContent=`.question,.passage-body,.feedback{white-space:pre-line}.layout>*,.maincol,.quiz-host,.passage,.passage-body{min-width:0;max-width:100%}.table-wrap,.imp-tab{overflow-x:auto;max-width:100%}.imp-tab th,.imp-tab td{min-width:5em}.fig-missing{padding:14px;border:1px dashed #b99a5f;border-radius:8px;background:#f4e6b8;color:#6a4d14;font-size:13.5px;line-height:1.6}`;document.head.appendChild(c);})();
const IMG_DB={p:null};
function idbOpen(){
  if(IMG_DB.p)return IMG_DB.p;
  IMG_DB.p=new Promise((res,rej)=>{
    if(!window.indexedDB){rej(new Error('此瀏覽器不支援 IndexedDB'));return;}
    const r=indexedDB.open('bio-quiz-img',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('img');
    r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error||new Error('IndexedDB 開啟失敗'));
  });
  IMG_DB.p.catch(()=>{IMG_DB.p=null;});return IMG_DB.p;
}
function idbTx(mode,fn){return idbOpen().then(db=>new Promise((res,rej)=>{const tx=db.transaction('img',mode),out=fn(tx.objectStore('img'));tx.oncomplete=()=>res(out&&'result' in out?out.result:undefined);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('寫入中止'));}));}
const idbPut=(k,v)=>idbTx('readwrite',st=>st.put(v,k)),idbGet=k=>idbTx('readonly',st=>st.get(k)),idbKeys=()=>idbTx('readonly',st=>st.getAllKeys()),idbDel=k=>idbTx('readwrite',st=>st.delete(k));
function imgKey(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677);}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)+'-'+str.length.toString(36);}
async function stashImages(qs,ps){
  const arrs=[];
  qs.forEach(q=>['images','explanation_images'].forEach(k=>{if(Array.isArray(q[k]))arrs.push(q[k]);}));
  ps.forEach(p=>{if(Array.isArray(p.images))arrs.push(p.images);});
  try{for(const arr of arrs)for(const f of arr){if(f&&typeof f.src==='string'&&f.src.startsWith('data:image/')){const k=imgKey(f.src);await idbPut(k,f.src);f.src='idb:'+k;}}}
  catch(e){throw new Error('圖片無法儲存到瀏覽器（IndexedDB）：'+(e&&e.message?e.message:e)+'。請確認不是無痕模式，且儲存空間足夠。');}
}
const PIXEL='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
function imgTag(f){
  if(!f||typeof f.src!=='string')return '';
  const dims=Number(f.w)&&Number(f.h)?` width="${Number(f.w)}" height="${Number(f.h)}"`:'',cap=f.caption?`<figcaption>${esc(f.caption)}</figcaption>`:'',alt=esc(f.caption||'附圖');
  if(f.src.startsWith('idb:'))return `<figure class="fig"><img class="fig-img" data-idb="${esc(f.src.slice(4))}" src="${PIXEL}" alt="${alt}"${dims}>${cap}</figure>`;
  if(f.src.startsWith('data:image/'))return `<figure class="fig"><img class="fig-img" src="${esc(f.src)}" alt="${alt}"${dims}>${cap}</figure>`;
  return '';
}
function imgListHTML(arr){const h=Array.isArray(arr)?arr.map(imgTag).join(''):'';return h?`<div class="fig-wrap">${h}<div class="small">點圖片可放大查看。</div></div>`:'';}
function qExtraHTML(q){
  const tabs=Array.isArray(q.stem_tables)?q.stem_tables.map(t=>`<div class="imp-tab">${makeDataTable(t.title||'資料表',t.columns||[],t.rows||[])}</div>`).join(''):'';
  return tabs+imgListHTML(q.images);
}
function hydrateImgs(){
  document.querySelectorAll('img[data-idb]:not([data-hyd])').forEach(img=>{
    img.dataset.hyd='1';
    idbGet(img.dataset.idb).then(v=>{if(typeof v==='string'&&v)img.src=v;else missing(img);}).catch(()=>missing(img));
  });
  function missing(img){const d=document.createElement('div');d.className='fig-missing';d.textContent='⚠ 這台裝置沒有這張圖片。請到「匯入題庫」重新選擇題庫檔匯入一次（題目不會重複新增，只會補回圖片）。';img.replaceWith(d);}
}
async function gcImages(){
  try{
    const used=new Set(),add=a=>(Array.isArray(a)?a:[]).forEach(f=>{if(f&&String(f.src).startsWith('idb:'))used.add(String(f.src).slice(4));});
    (progress.customQuestions||[]).forEach(q=>{add(q.images);add(q.explanation_images);});(progress.customPassages||[]).forEach(p=>add(p.images));
    for(const k of await idbKeys())if(!used.has(k))await idbDel(k);
  }catch(e){}
}
new MutationObserver(()=>hydrateImgs()).observe(document.body,{childList:true,subtree:true});
hydrateImgs();


/* ---- 自動修復：舊版把圖片（base64）直接塞進 localStorage 的匯入題庫，搬到圖片庫以釋放空間 ---- */
(async function migrateInlineImages(){
  try{
    const qs=progress.customQuestions||[],ps=progress.customPassages||[];
    const has=a=>Array.isArray(a)&&a.some(f=>f&&typeof f.src==='string'&&f.src.startsWith('data:image/'));
    if(!qs.some(q=>has(q.images)||has(q.explanation_images))&&!ps.some(p=>has(p.images)))return;
    await stashImages(qs,ps);save();renderAll();
    toast('已把先前匯入題庫的圖片搬到圖片庫，釋放了瀏覽器儲存空間。');
  }catch(e){}
})();
