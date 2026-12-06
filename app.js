const $=s=>document.querySelector(s),A=window.api;
let notes=[],cur=null,sel=null,timer,cell=null,tool=null,inkDirty=false,edited=false;
const IC={plus:'<path d="M12 5v14M5 12h14"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
calendar:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',sidebar:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/>',
back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',more:'<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>',
chevup:'<path d="m6 15 6-6 6 6"/>',chevdown:'<path d="m6 9 6 6 6-6"/>',chevl:'<path d="m15 6-6 6 6 6"/>',chevr:'<path d="m9 6 6 6-6 6"/>',
today:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/>',
bold:'<path d="M7 5h5.5a3.5 3.5 0 0 1 0 7H7zM7 12h6.5a3.5 3.5 0 0 1 0 7H7z"/>',italic:'<path d="M18 4h-8M14 20H6M15 4 9 20"/>',underline:'<path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14"/>',
strike:'<path d="M4 12h16M16.5 7C16 5.5 14.5 4.5 12 4.5c-2.5 0-4.5 1.2-4.5 3.2 0 1.8 1.6 2.6 4.5 3.3M8 17c.5 1.6 2 2.5 4 2.5 2.6 0 4.5-1.2 4.5-3.2"/>',
list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1" fill="currentColor"/><circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="4.5" cy="18" r="1" fill="currentColor"/>',
listnum:'<path d="M10 6h10M10 12h10M10 18h10M4 4.5l1.5-1v5.5M3.8 14.5c0-1.3 2.7-1.3 2.7.2 0 1.1-2.7 1.7-2.7 3.3h2.8"/>',
alignl:'<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',alignc:'<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',alignr:'<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
image:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m20.5 16-4.5-4.5L7 19.5"/>',
table:'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M3.5 10h17M3.5 14.5h17M9.5 5v14M15 5v14"/>',
rowadd:'<rect x="3.5" y="4" width="17" height="9" rx="2.5"/><path d="M12 16.5v4M10 18.5h4"/>',coladd:'<rect x="3.5" y="4" width="9" height="16" rx="2.5"/><path d="M18 9v6M15 12h6"/>',
rowdel:'<rect x="3.5" y="4" width="17" height="9" rx="2.5"/><path d="M10 18.5h4"/>',coldel:'<rect x="3.5" y="4" width="9" height="16" rx="2.5"/><path d="M15 12h6"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',type:'<path d="M6 5h12M12 5v14M9 19h6"/>',
pen:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',brush:'<path d="M18.5 3.5l2 2L11 15l-3-3z"/><path d="M8.5 13C6 13 4.5 14.8 4.5 17c0 1.5-.8 2.5-1.5 3 3.5 1 7 .5 8-2.5.5-1.8-.6-3.5-2.5-4.5z"/>',
marker:'<path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',
eraser:'<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7M5 11l9 9"/>',
undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',textcolor:'<path d="M5.5 19 12 5l6.5 14M8 14h8"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>'};
const svg=n=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC[n]+'</svg>';
document.querySelectorAll('[data-i]').forEach(b=>b.innerHTML=svg(b.dataset.i));

const COLORS=['#ffffff','#fff3b0','#cdeff5','#d8efd8','#fbd3e0','#e2d9f3','#ffe4c7','#2b2a27'];
const FONTS=['Segoe UI','Arial','Calibri','Cambria','Consolas','Courier New','Georgia','Times New Roman','Trebuchet MS','Verdana','Comic Sans MS','Impact'];
const ink=c=>{const n=parseInt(c.slice(1),16);return .299*(n>>16)+.587*(n>>8&255)+.114*(n&255)<110?'#e8f1f5':'#111'};
const ask=(t,err,mode,val)=>new Promise(r=>{const i=$('#di'),d=$('#dlg'),isT=mode==='text',isD=mode==='date',pw=!mode,yn=mode==='yes'||mode==='say';
 $('#dt').textContent=t;$('#de').textContent=err||'';i.type=isT?'text':'password';i.value=isT?val||'':'';$('#dp').value=isD?val||'':'';
 i.classList.toggle('hide',!(pw||isT));$('#dp').classList.toggle('hide',!isD);$('#drm').classList.toggle('hide',!isD);$('#dno').classList.toggle('hide',mode==='say');
 d.classList.remove('hide');(pw||isT?i:isD?$('#dp'):$('#dok')).focus();if(isT)i.select();
 const got=()=>isD?($('#dp').value||null):isT?i.value.trim():mode?true:i.value,no=yn?false:null;
 const f=v=>{d.classList.add('hide');$('#dok').onclick=$('#dno').onclick=$('#drm').onclick=d.onkeydown=null;r(v)};
 $('#dok').onclick=()=>f(got());$('#dno').onclick=()=>f(no);$('#drm').onclick=()=>f('');
 d.onkeydown=e=>{if(e.key==='Enter')f(got());if(e.key==='Escape')f(no)}});
const yes=t=>ask(t,'','yes'),say=t=>ask(t,'','say');
FONTS.forEach(f=>$('#ff').add(new Option(f,f)));
[10,12,14,16,18,20,24,28,32,40,48,64].forEach(s=>$('#fs').add(new Option(s+' pt',s)));$('#fs').value=16;
COLORS.forEach(c=>{const b=document.createElement('button');b.className='dot';b.style.background=c;b.title=c;b.onclick=()=>setColor(c);$('#sw').prepend(b)});
const cc=document.createElement('input');cc.type='color';cc.title='Custom page color';cc.oninput=()=>setColor(cc.value);$('#sw').prepend(cc);
document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&$('#ed').contains(s.anchorNode)){sel=s.getRangeAt(0);const n=s.anchorNode,el=n.nodeType===1?n:n.parentElement;cell=el&&el.closest('td,th');tbs()}});
const rs=()=>{$('#ed').focus();if(sel){const s=getSelection();s.removeAllRanges();s.addRange(sel)}};
const ex=(c,v)=>{rs();document.execCommand(c,false,v);sched()};
document.execCommand('styleWithCSS',false,true);
document.querySelectorAll('[data-c]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>ex(b.dataset.c)});
$('#ff').onchange=()=>ex('fontName',$('#ff').value);
$('#hd').onchange=()=>ex('formatBlock',$('#hd').value);
$('#hl').oninput=()=>ex('hiliteColor',$('#hl').value);
$('#fc').oninput=()=>ex('foreColor',$('#fc').value);
$('#fs').onchange=()=>{rs();document.execCommand('fontSize',false,'7');
 document.querySelectorAll('#ed font[size="7"],#ed [style*="xxx-large"]').forEach(e=>{if(e.tagName==='FONT'){const s=document.createElement('span');s.innerHTML=e.innerHTML;e.replaceWith(s);e=s}e.style.fontSize=$('#fs').value+'pt'});sched()};
function addImg(f){const r=new FileReader;r.onload=()=>{const i=new Image;i.onload=()=>{let u=r.result;if(i.width>1600){const c=document.createElement('canvas');c.width=1600;c.height=i.height*1600/i.width;c.getContext('2d').drawImage(i,0,0,c.width,c.height);u=c.toDataURL('image/png')}rs();document.execCommand('insertImage',false,u);sched()};i.src=r.result};r.readAsDataURL(f)}
$('#ed').addEventListener('paste',e=>{e.preventDefault();const im=[...e.clipboardData.items].find(i=>i.type.startsWith('image/'));im?addImg(im.getAsFile()):document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))});
$('#ed').addEventListener('drop',e=>{const f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();const r=document.caretRangeFromPoint(e.clientX,e.clientY);if(r)sel=r;addImg(f)}});
$('#img').onclick=()=>$('#fi').click();$('#fi').onchange=()=>{if($('#fi').files[0])addImg($('#fi').files[0]);$('#fi').value=''};
function save(){if(!cur||!edited)return;edited=false;cur.html=$('#ed').innerHTML;cur.title=$('#title').value;if(cur.tv!==1){cur.tv=1;if(cur.ink)inkDirty=true}if(inkDirty){cur.ink=cv.toDataURL();inkDirty=false}cur.updated=Date.now();A.invoke('save',cur);$('#st').textContent='Saved '+new Date().toLocaleTimeString();render()}
function sched(){edited=true;clearTimeout(timer);$('#st').textContent='Saving...';timer=setTimeout(save,400)}
$('#ed').oninput=$('#title').oninput=sched;
function paint(){$('#page').style.background=cur.color;$('#page').style.color=ink(cur.color);}
function setColor(c){cur.color=c;paint();sched()}
function render(){renderCal();const q=$('#q').value.toLowerCase();$('#list').innerHTML='';
 const L=notes.filter(n=>(n.title+(n.locked?'':' '+n.html.replace(/<[^>]+>/g,' '))).toLowerCase().includes(q)).sort((a,b)=>b.updated-a.updated);
 if(!L.length){$('#list').innerHTML='<div class="empty">'+(notes.length?'No notes match your search.':'No notes yet. Click the <b>+</b> button to start.')+'</div>';return}
 L.forEach(n=>{const d=document.createElement('div');d.className='it'+(cur&&n.id===cur.id?' on':'');d.style.borderLeftColor=n.color;
  d.innerHTML='<div class="tx"><b></b><small></small></div><button class="mo" title="More options">'+svg('more')+'</button>';
  d.querySelector('b').textContent=(n.locked?'\u{1F512} ':'')+(n.title||'Untitled');d.querySelector('small').textContent='Edited '+new Date(n.updated).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
  d.onclick=()=>open(n.id);const m=d.querySelector('.mo');m.onclick=e=>{e.stopPropagation();menu(n,m)};$('#list').append(d)})}
async function unlock(n){let err='';for(;;){const p=await ask('Password for "'+(n.title||'Untitled')+'"',err);if(p===null)return false;const r=await A.invoke('unlock',n.id,p);if(r){n.html=r.html;n.ink=r.ink;n.ul=true;return true}err='Wrong password'}}
function relock(n){if(n.locked&&n!==cur){n.html='';n.ink='';n.ul=false;A.invoke('relock',n.id)}}
function toText(html){const body=new DOMParser().parseFromString(html||'','text/html').body;let o='';const B=/^(P|DIV|H[1-6]|LI|TR|UL|OL|TABLE|BLOCKQUOTE|PRE)$/;
 (function w(n){for(const c of n.childNodes){if(c.nodeType===3){o+=c.textContent;continue}if(c.nodeType!==1)continue;const t=c.tagName;
  if(t==='BR'){o+='\n';continue}if(t==='IMG'){o+='[image]';continue}if(t==='TD'||t==='TH'){w(c);o+='\t';continue}
  if(t==='LI')o+='- ';w(c);if(B.test(t)&&!o.endsWith('\n'))o+='\n'}})(body);
 return o.replace(/\t\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim()}
async function expo(n){if(n.locked&&!n.ul&&!await unlock(n))return;if(n===cur)save();
 await A.invoke('export',{name:n.title,text:((n.title||'Untitled')+'\n\n'+toText(n.html)).replace(/\n/g,'\r\n')});relock(n)}
async function del(n){if(!await yes('Delete "'+(n.title||'Untitled')+'"?'))return;A.invoke('del',n.id);notes=notes.filter(x=>x!==n);
 if(cur===n){cur=null;clearTimeout(timer);setTool(null);$('#editor').classList.add('hide');$('#home').classList.remove('hide')}render()}
function dup(n){if(n===cur)save();const c={...n,id:crypto.randomUUID(),title:(n.title||'Untitled')+' (copy)',created:Date.now(),updated:Date.now()};notes.push(c);A.invoke('save',c);render()}
async function setPw(n){const p=await ask('Set a password for this note. If you forget it, the note cannot be recovered.');if(!p)return;if(await ask('Repeat the password')!==p)return say('The passwords did not match.');
 if(n===cur)save();if(!await A.invoke('setlock',n.id,p))return say('Could not set the password.');n.locked=true;n.ul=true;relock(n);render()}
async function rmPw(n){if(!n.ul&&!await unlock(n))return;if(!await yes('Remove the password from "'+(n.title||'Untitled')+'"? The note will no longer be protected.'))return relock(n);
 if(!await A.invoke('setlock',n.id,null))return;n.locked=false;n.ul=false;render()}
const fmtSize=b=>b<1024?b+' bytes':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(2)+' MB';
async function details(n){if(n===cur)save();const sz=await A.invoke('size',n.id),where=await A.invoke('where');
 const f=t=>t?new Date(t).toLocaleString([],{dateStyle:'full',timeStyle:'medium'}):'Not recorded (older note)';
 const rows=[['Title',n.title||'Untitled'],['Created',f(n.created)],['Last edited',f(n.updated)],['Linked date',n.date?fmtD(n.date):'None'],['Size',fmtSize(sz)],['Password',n.locked?'Protected':'None'],['Saved in',where]];
 $('#dd').innerHTML='';rows.forEach(([k,v])=>{const r=document.createElement('div');r.className='dr';r.innerHTML='<span></span><b></b>';r.firstChild.textContent=k;r.lastChild.textContent=v;$('#dd').append(r)});
 $('#dd').classList.remove('hide');await ask('Details','','say');$('#dd').classList.add('hide')}
function menu(n,btn){const m=$('#menu');m.innerHTML='';
 const it=[['Rename',()=>rename(n)],['Make sticky',async()=>{if(n.locked&&!n.ul&&!await unlock(n))return;if(n===cur)save();await A.invoke('sticky',n.id);relock(n)}]];
 if(!n.locked)it.push(['Duplicate',()=>dup(n)]);
 it.push([n.date?'Change linked date':'Link date',()=>linkDate(n)],['Export as .txt',()=>expo(n)],['Details',()=>details(n)],[n.locked?'Remove password':'Set password',()=>n.locked?rmPw(n):setPw(n)],['Delete',()=>del(n)]);
 it.forEach(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{m.classList.add('hide');f()};m.append(b)});
 m.classList.remove('hide');const r=btn.getBoundingClientRect();m.style.left=Math.max(8,r.right-m.offsetWidth)+'px';m.style.top=Math.min(r.bottom+4,innerHeight-m.offsetHeight-8)+'px'}
document.addEventListener('click',e=>{if(!e.target.closest('#menu,.mo'))$('#menu').classList.add('hide')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#menu').classList.add('hide')});
async function open(id){const n=notes.find(x=>x.id===id);if(!n||(cur&&cur.id===id))return;if(n.locked&&!n.ul&&!await unlock(n))return;if(cur)leave();
 cur=n;edited=false;dlab();$('#home').classList.add('hide');$('#editor').classList.remove('hide');
 $('#title').value=n.title;$('#ed').innerHTML=n.html;cell=null;tbs();loadInk(n.ink);paint();$('#st').textContent='';render()}
function leave(){if(!cur)return;clearTimeout(timer);save();const n=cur;cur=null;setTool(null);relock(n)}
function back(){if(!cur)return;leave();$('#editor').classList.add('hide');$('#home').classList.remove('hide');render()}
function mk(t,h){const n={id:crypto.randomUUID(),title:t,html:h||'',color:'#ffffff',tv:1,created:Date.now(),updated:Date.now()};notes.push(n);A.invoke('save',n);return n}
$('#new').onclick=async()=>{if(cur)leave();const n=mk('');await open(n.id);$('#title').focus()};
$('#back').onclick=back;
$('#mo2').onclick=e=>{e.stopPropagation();if(cur)menu(cur,$('#mo2'))};
$('#q').oninput=render;
const rt=()=>{const h=$('#rib').classList.toggle('hide');$('#rtog').innerHTML=svg(h?'chevdown':'chevup');$('#rtog').title=h?'Show the ribbon (Ctrl+F1)':'Hide the ribbon (Ctrl+F1)';try{localStorage.setItem('rib',h?'0':'1')}catch{}};
$('#rtog').onclick=rt;try{if(localStorage.getItem('rib')==='0')rt()}catch{}
A.on('upd',n=>{const i=notes.findIndex(x=>x.id===n.id),o=notes[i];if(n.locked){if(o&&o.ul)n.ul=true;else{n.html='';n.ink=''}}
 i>-1?notes[i]=n:notes.push(n);
 if(cur&&cur.id===n.id){cur=n;if(!$('#ed').contains(document.activeElement)){$('#ed').innerHTML=n.html;$('#title').value=n.title;paint()}}render()});
document.addEventListener('keydown',e=>{if(e.ctrlKey&&e.key==='s'){e.preventDefault();save()}if(e.ctrlKey&&e.key==='n'){e.preventDefault();$('#new').click()}if(e.ctrlKey&&e.key==='F1'){e.preventDefault();if(cur)rt()}});
const mkp=()=>{const p=document.createElement('p');p.innerHTML='<br>';return p};
const fixT=t=>{if(!t.nextSibling)t.after(mkp());if(!t.previousSibling)t.before(mkp())};
const tbs=()=>{const ok=cell&&$('#ed').contains(cell);document.querySelectorAll('.tc').forEach(b=>b.disabled=!ok)};
const goCell=c=>{cell=c;tbs();$('#ed').focus();const r=document.createRange();r.selectNodeContents(c);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r)};
function insTable(R,C){const ed=$('#ed'),t=document.createElement('table');
 for(let i=0;i<R;i++){const tr=t.insertRow();for(let j=0;j<C;j++)tr.insertCell().innerHTML='<br>'}
 let n=sel&&ed.contains(sel.startContainer)?sel.startContainer:null;while(n&&n.parentNode!==ed)n=n.parentNode;
 if(n&&n.nodeType===1&&n.nodeName!=='TABLE'&&!n.textContent.trim()&&!n.querySelector('img,table'))n.replaceWith(t);else if(n)n.after(t);else ed.append(t);
 t.style.width=Math.max(160,Math.min(ed.clientWidth-68,C*140))+'px';fixT(t);$('#tp').classList.add('hide');goCell(t.rows[0].cells[0]);sched()}
const tg=$('#tg');for(let i=0;i<64;i++)tg.append(document.createElement('i'));
tg.onmouseover=e=>{const i=[...tg.children].indexOf(e.target);if(i<0)return;const R=(i>>3)+1,C=(i&7)+1;[...tg.children].forEach((x,k)=>x.classList.toggle('on',(k>>3)<R&&(k&7)<C));$('#tl').textContent=R+' x '+C;tg.dataset.r=R;tg.dataset.c=C};
tg.onclick=e=>{if(e.target!==tg&&tg.dataset.r)insTable(+tg.dataset.r,+tg.dataset.c)};
$('#tp').onmousedown=e=>e.preventDefault();
document.querySelectorAll('#tb,.tc').forEach(b=>b.onmousedown=e=>e.preventDefault());
$('#tb').onclick=()=>{const p=$('#tp'),r=$('#tb').getBoundingClientRect();p.classList.remove('hide');p.style.left=r.left+'px';p.style.top=(r.bottom+6)+'px';$('#tl').textContent='Pick a size';[...tg.children].forEach(x=>x.classList.remove('on'));delete tg.dataset.r};
document.addEventListener('click',e=>{if(!e.target.closest('#tp,#tb'))$('#tp').classList.add('hide')});
const getW=t=>{const g=t.querySelector('colgroup'),n=t.rows[0].cells.length;
 if(g&&g.children.length===n)return[...g.children].map(c=>parseFloat(c.style.width)||100/n);
 const w=t.getBoundingClientRect().width||1;return[...t.rows[0].cells].map(c=>c.getBoundingClientRect().width/w*100)};
const setW=(t,ws)=>{const o=t.querySelector('colgroup');if(o)o.remove();const g=document.createElement('colgroup');ws.forEach(p=>{const c=document.createElement('col');c.style.width=p+'%';g.append(c)});t.prepend(g)};
const rowAdd=(c,after)=>{const tr=c.parentNode,n=tr.cloneNode(false);n.removeAttribute('style');for(let i=0;i<tr.cells.length;i++)n.insertCell().innerHTML='<br>';after?tr.after(n):tr.before(n)};
const colAdd=(c,after)=>{const t=c.closest('table'),i=c.cellIndex+(after?1:0),ws=getW(t),k=ws.length/(ws.length+1);
 [...t.rows].forEach(r=>r.insertCell(i).innerHTML='<br>');const nw=ws.map(w=>w*k);nw.splice(i,0,100/(ws.length+1));setW(t,nw)};
const rowDel=c=>{const t=c.closest('table');t.rows.length>1?c.parentNode.remove():t.remove()};
const colDel=c=>{const t=c.closest('table'),i=c.cellIndex;if(c.parentNode.cells.length<2)return t.remove();
 const ws=getW(t);ws.splice(i,1);const sum=ws.reduce((a,b)=>a+b,0)||1;[...t.rows].forEach(r=>r.cells[i]&&r.deleteCell(i));setW(t,ws.map(w=>w/sum*100))};
const tblDel=c=>c.closest('table').remove();
const tact=f=>{if(!(cell&&$('#ed').contains(cell)))return;f(cell);sched()};
$('#ra').onclick=()=>tact(c=>rowAdd(c,1));
$('#ca').onclick=()=>tact(c=>colAdd(c,1));
$('#rd').onclick=()=>tact(c=>{rowDel(c);cell=null;tbs()});
$('#cd').onclick=()=>tact(c=>{colDel(c);cell=null;tbs()});
$('#td').onclick=()=>tact(c=>{tblDel(c);cell=null;tbs()});
$('#ed').addEventListener('contextmenu',e=>{const c=e.target.closest&&e.target.closest('td,th');if(!c||tool)return;e.preventDefault();cell=c;tbs();
 const t=c.closest('table'),m=$('#menu');m.innerHTML='';
 const add=(txt,f)=>{const b=document.createElement('button');b.textContent=txt;b.onclick=()=>{m.classList.add('hide');f();sched()};m.append(b)};
 const sep=()=>{const x=document.createElement('div');x.className='sep';m.append(x)};
 add('Border color...',()=>{const p=$('#bcp');p.value=(t.style.getPropertyValue('--bc')||'#808080').trim();p.style.left=e.clientX+'px';p.style.top=e.clientY+'px';p.oninput=()=>{t.style.setProperty('--bc',p.value);sched()};p.click()});
 add('Border: thin',()=>t.style.setProperty('--bw','1px'));add('Border: medium',()=>t.style.setProperty('--bw','2px'));add('Border: thick',()=>t.style.setProperty('--bw','4px'));
 add('Delete borders',()=>t.style.setProperty('--bw','0px'));sep();
 add('Insert row above',()=>rowAdd(c,0));add('Insert row below',()=>rowAdd(c,1));add('Insert column left',()=>colAdd(c,0));add('Insert column right',()=>colAdd(c,1));sep();
 add('Delete row',()=>{rowDel(c);cell=null;tbs()});add('Delete column',()=>{colDel(c);cell=null;tbs()});add('Delete table',()=>{tblDel(c);cell=null;tbs()});
 m.classList.remove('hide');m.style.left=Math.min(e.clientX,innerWidth-m.offsetWidth-8)+'px';m.style.top=Math.min(e.clientY,innerHeight-m.offsetHeight-8)+'px'});
document.addEventListener('contextmenu',e=>{if(!e.target.closest('#ed td,#ed th'))$('#menu').classList.add('hide')});
$('#ed').addEventListener('keydown',e=>{if(e.key!=='Tab'||!cell||!$('#ed').contains(cell))return;e.preventDefault();
 const t=cell.closest('table'),tr=cell.parentNode;let all=[...t.querySelectorAll('td,th')];const i=all.indexOf(cell)+(e.shiftKey?-1:1);
 if(i>=all.length){const n=tr.cloneNode(false);for(let k=0;k<tr.cells.length;k++)n.insertCell().innerHTML='<br>';tr.after(n);all=[...t.querySelectorAll('td,th')];sched()}
 if(all[i])goCell(all[i])});
// table: move (drag the handle), resize (corner grip, column and row borders)
const th=$('#th'),rg=$('#rg'),dl=$('#dl');let tbl=null,drag=null,rz=null,hov=null;
const hideH=()=>{th.classList.add('hide');rg.classList.add('hide')};
function placeH(t){const r=t.getBoundingClientRect();th.style.left=(r.left-24)+'px';th.style.top=r.top+'px';rg.style.left=(r.right-8)+'px';rg.style.top=(r.bottom-8)+'px';th.classList.remove('hide');rg.classList.remove('hide')}
function slot(y,skip){const ed=$('#ed');let last=null;
 for(const n of ed.childNodes){if(n===skip)continue;let r;
  if(n.nodeType===1)r=n.getBoundingClientRect();else if(n.nodeType===3&&n.textContent.trim()){const g=document.createRange();g.selectNode(n);r=g.getBoundingClientRect()}else continue;
  if(y<r.top+r.height/2)return{n,y:r.top};last=r}
 return{n:null,y:last?last.bottom:ed.getBoundingClientRect().top}}
document.addEventListener('mousemove',e=>{
 if(rz){const dx=e.clientX-rz.x,dy=e.clientY-rz.y;
  if(rz.k==='w'){rz.t.style.width=Math.max(120,Math.min($('#pw').clientWidth-40,rz.w+dx))+'px';if(Math.abs(dy)>3)rz.t.style.height=Math.max(30,rz.h+dy)+'px';placeH(rz.t)}
  else if(rz.k==='c'){const d=Math.max(5-rz.a,Math.min(rz.b-5,dx/rz.tw*100)),g=rz.t.querySelector('colgroup');g.children[rz.i].style.width=(rz.a+d)+'%';g.children[rz.i+1].style.width=(rz.b-d)+'%'}
  else rz.tr.style.height=Math.max(24,rz.h+dy)+'px';
  return}
 if(drag){drag.s=slot(e.clientY,drag.t);const r=$('#ed').getBoundingClientRect();dl.style.left=r.left+'px';dl.style.width=r.width+'px';dl.style.top=drag.s.y+'px';dl.classList.remove('hide');return}
 if(tool){hideH();$('#ed').style.cursor='';return}
 const t=[...$('#ed').querySelectorAll('table')].find(t=>{const r=t.getBoundingClientRect();return e.clientX>=r.left-26&&e.clientX<=r.right+14&&e.clientY>=r.top&&e.clientY<=r.bottom+14});
 if(t){tbl=t;placeH(t)}else hideH();
 hov=null;let cu='';const c=e.target.closest&&e.target.closest('#ed td,#ed th');
 if(c){const r=c.getBoundingClientRect(),tr=c.parentNode,Z=4;
  if(c.nextElementSibling&&Math.abs(e.clientX-r.right)<=Z){hov={k:'c',c};cu='col-resize'}
  else if(c.previousElementSibling&&Math.abs(e.clientX-r.left)<=Z){hov={k:'c',c:c.previousElementSibling};cu='col-resize'}
  else if(Math.abs(e.clientY-r.bottom)<=Z){hov={k:'r',c};cu='row-resize'}
  else if(tr.previousElementSibling&&Math.abs(e.clientY-r.top)<=Z){hov={k:'r',c:tr.previousElementSibling.cells[c.cellIndex]||tr.previousElementSibling.cells[0]};cu='row-resize'}}
 $('#ed').style.cursor=cu});
$('#ed').addEventListener('mousedown',e=>{if(!hov||tool||e.button)return;e.preventDefault();const c=hov.c,t=c.closest('table'),tr=c.parentNode;
 if(hov.k==='c'){const ws=getW(t),i=c.cellIndex,tw=t.getBoundingClientRect().width;setW(t,ws);rz={k:'c',t,i,a:ws[i],b:ws[i+1],x:e.clientX,y:e.clientY,tw}}
 else rz={k:'r',tr,x:e.clientX,y:e.clientY,h:tr.getBoundingClientRect().height}});
th.onmousedown=e=>{e.preventDefault();if(tbl){drag={t:tbl,s:null};document.body.style.cursor='grabbing'}};
rg.onmousedown=e=>{e.preventDefault();if(!tbl)return;const r=tbl.getBoundingClientRect();rz={k:'w',t:tbl,x:e.clientX,y:e.clientY,w:r.width,h:r.height};document.body.style.cursor='nwse-resize'};
document.addEventListener('mouseup',()=>{document.body.style.cursor='';if(rz){rz=null;sched();return}
 if(!drag)return;const{t,s}=drag;drag=null;dl.classList.add('hide');hideH();if(s){$('#ed').insertBefore(t,s.n);fixT(t);sched()}});
$('#page').onscroll=hideH;
// drawing: pen, brush, marker, eraser on a canvas layer over the page
const cv=$('#cv'),cx=cv.getContext('2d'),undo=[];let size=4,col='#e53935',stroke=null;
const TL={pen:{w:.5,a:1,cap:'round',blur:0},brush:{w:2,a:.9,cap:'round',blur:.6},marker:{w:4,a:.35,cap:'square',blur:0},eraser:{w:4,a:1,cap:'round',blur:0}};
function fit(w,h){w=Math.max(w,cv.width);h=Math.max(h,cv.height);if(w===cv.width&&h===cv.height)return;const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;t.getContext('2d').drawImage(cv,0,0);cv.width=w;cv.height=h;cx.drawImage(t,0,0)}
const grow=()=>fit($('#pw').clientWidth,$('#pw').offsetHeight);
new ResizeObserver(grow).observe($('#pw'));
function loadInk(src){undo.length=0;inkDirty=false;cv.width=Math.max($('#pw').clientWidth,1);cv.height=Math.max($('#pw').offsetHeight,1);
 if(src){const i=new Image;i.onload=()=>{if(cur&&cur.ink===src){const dy=cur.tv===1?0:58;fit(i.width,i.height+dy);cx.drawImage(i,0,dy)}};i.src=src}}
const snap=()=>{const b=document.createElement('canvas');b.width=cv.width;b.height=cv.height;b.getContext('2d').drawImage(cv,0,0);undo.push(b);if(undo.length>10)undo.shift();return b};
const dirty=()=>{inkDirty=true;sched()};
function paintStroke(){const T=TL[tool],p=stroke.pts,w=size*T.w;cx.globalCompositeOperation='source-over';cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(stroke.base,0,0);
 if(tool==='eraser')cx.globalCompositeOperation='destination-out';
 cx.lineJoin='round';cx.lineCap=T.cap;cx.lineWidth=w;cx.globalAlpha=T.a;cx.strokeStyle=cx.shadowColor=col;cx.shadowBlur=T.blur*w;
 cx.beginPath();cx.moveTo(p[0][0],p[0][1]);
 if(p.length<3)p.forEach(q=>cx.lineTo(q[0]+(p.length===1?.01:0),q[1]));
 else{for(let i=1;i<p.length-1;i++)cx.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);cx.lineTo(...p[p.length-1])}
 cx.stroke();cx.globalAlpha=1;cx.shadowBlur=0;cx.globalCompositeOperation='source-over'}
const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.onpointerdown=e=>{if(!tool||e.button)return;grow();cv.setPointerCapture(e.pointerId);stroke={base:snap(),pts:[pt(e)]};paintStroke()};
cv.onpointermove=e=>{if(stroke){stroke.pts.push(pt(e));paintStroke()}};
cv.onpointerup=cv.onpointercancel=()=>{if(stroke){stroke=null;dirty()}};
function setTool(t){tool=t;document.querySelectorAll('.tl').forEach(b=>b.classList.toggle('on',(b.dataset.t||null)===t));cv.style.pointerEvents=t?'auto':'none';cv.style.cursor=t==='eraser'?'cell':'crosshair';if(t){$('#th').classList.add('hide');$('#rg').classList.add('hide')}else $('#ed').focus()}
document.querySelectorAll('.tl,#iu,#ic').forEach(b=>b.onmousedown=e=>e.preventDefault());
document.querySelectorAll('.tl').forEach(b=>b.onclick=()=>setTool(b.dataset.t||null));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tool)setTool(null)});
['#e53935','#1e88e5','#43a047','#111111','#ffeb3b'].forEach(c=>{const b=document.createElement('button');b.className='dot';b.style.background=c;b.title='Draw color';b.onmousedown=e=>e.preventDefault();b.onclick=()=>{col=c;$('#dc').value=c};$('#dg').insertBefore(b,$('#dc'))});
$('#dc').oninput=()=>col=$('#dc').value;
[2,4,6,8,12,16,24].forEach(n=>$('#ds').add(new Option(n+' px',n)));$('#ds').value=4;$('#ds').onchange=()=>size=+$('#ds').value;
$('#iu').onclick=()=>{const b=undo.pop();if(!b)return;cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(b,0,0);dirty()};
$('#ic').onclick=async()=>{if(!await yes('Erase all drawings on this note?'))return;snap();cx.clearRect(0,0,cv.width,cv.height);dirty()};
// rename, link a date, calendar
async function rename(n){if(n===cur)save();const v=await ask('Rename note','','text',n.title||'');if(v===null)return;
 const r=await A.invoke('setmeta',n.id,{title:v});if(r){n.title=r.title;n.updated=r.updated;if(n===cur)$('#title').value=r.title;render()}}
const pad=n=>String(n).padStart(2,'0'),dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const fmtD=s=>pd(s).toLocaleDateString([],{month:'short',day:'numeric',year:'numeric'});
const dlab=()=>{$('#dtx').textContent=cur&&cur.date?fmtD(cur.date):''};
async function linkDate(n){const v=await ask('Link a date to "'+(n.title||'Untitled')+'"','','date',n.date||'');if(v===null)return;if(n===cur)save();
 const r=await A.invoke('setmeta',n.id,{date:v});if(r){n.date=r.date||'';if(n===cur)dlab();render()}}
$('#dbtn').onclick=()=>cur&&linkDate(cur);
$('#title').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#ed').focus()}};
let cy=new Date().getFullYear(),cm=new Date().getMonth(),cexp='';
$('#vc').onclick=back;
const sd=()=>{const c=document.body.classList.toggle('sc');try{localStorage.setItem('side',c?'0':'1')}catch{}};
$('#stg').onclick=sd;try{if(localStorage.getItem('side')==='0')document.body.classList.add('sc')}catch{}
function renderCal(){const c=$('#cal');c.innerHTML='';
 const by={};notes.forEach(n=>{if(n.date)(by[n.date]=by[n.date]||[]).push(n)});
 const first=new Date(cy,cm,1),start=first.getDay(),dim=new Date(cy,cm+1,0).getDate(),weeks=Math.ceil((start+dim)/7),tk=dkey(new Date());
 const h=document.createElement('div');h.className='ch';
 h.innerHTML='<div class="cmon"><span></span><i></i></div><div class="cnav"><button id="cp" title="Previous month">'+svg('chevl')+'</button><button id="ct" title="Today">'+svg('today')+'</button><button id="cn" title="Next month">'+svg('chevr')+'</button></div>';
 h.querySelector('span').textContent=first.toLocaleString([],{month:'long'});h.querySelector('i').textContent=cy;c.append(h);
 const wd=document.createElement('div');wd.className='wd';for(let i=0;i<7;i++){const x=document.createElement('span');x.textContent=new Date(2023,0,1+i).toLocaleDateString([],{weekday:'short'});wd.append(x)}c.append(wd);
 const g=document.createElement('div');g.className='cgrid';
 for(let i=0;i<weeks*7;i++){const d=new Date(cy,cm,1-start+i),k=dkey(d),cd=document.createElement('div');cd.className='cd'+(d.getMonth()!==cm?' o':'')+(k===tk?' today':'');
  const dn=document.createElement('div');dn.className='dn';dn.textContent=d.getDate();cd.append(dn);
  const L=(by[k]||[]).sort((a,b)=>a.updated-b.updated),show=cexp===k?L:L.slice(0,3);
  show.forEach(n=>{const p=document.createElement('div');p.className='pill';p.style.background=n.color;p.style.color=ink(n.color);p.textContent=(n.locked?'\u{1F512} ':'')+(n.title||'Untitled');p.title=p.textContent;p.onclick=()=>open(n.id);cd.append(p)});
  if(L.length>show.length){const m=document.createElement('div');m.className='more';m.textContent='+'+(L.length-show.length)+' more';m.onclick=()=>{cexp=k;renderCal()};cd.append(m)}
  g.append(cd)}
 c.append(g);
 const mv=n=>{const d=new Date(cy,cm+n,1);cy=d.getFullYear();cm=d.getMonth();cexp='';renderCal()};
 $('#cp').onclick=()=>mv(-1);$('#cn').onclick=()=>mv(1);$('#ct').onclick=()=>{const t=new Date();cy=t.getFullYear();cm=t.getMonth();cexp='';renderCal()}}
(async()=>{const s=await A.invoke('state');
 if(s.legacy){let err='';for(;;){const p=await ask('Your notes were protected by one passphrase. Enter it once to upgrade; each note will keep it as its own password.',err);if(p!==null&&await A.invoke('migrate',p))break;err=p===null?'':'Wrong passphrase'}}
 notes=await A.invoke('notes');render()})();
