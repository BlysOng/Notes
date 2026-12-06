const {app,BrowserWindow,ipcMain,dialog,Menu}=require('electron');
const path=require('path'),fs=require('fs'),crypto=require('crypto');
let win,notes=[],store,file;const stk={},keys={};
const enc=(k,s)=>{const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',k,iv),d=Buffer.concat([c.update(s,'utf8'),c.final()]);return{iv:iv.toString('base64'),tag:c.getAuthTag().toString('base64'),d:d.toString('base64')}};
const dec=(k,o)=>{const c=crypto.createDecipheriv('aes-256-gcm',k,Buffer.from(o.iv,'base64'));c.setAuthTag(Buffer.from(o.tag,'base64'));return Buffer.concat([c.update(Buffer.from(o.d,'base64')),c.final()]).toString('utf8')};
const kdf=(p,s)=>crypto.scryptSync(p,Buffer.from(s,'base64'),32);
const meta=s=>({id:s.id,title:s.title,color:s.color,created:s.created,updated:s.updated,date:s.date,tv:s.tv});
const pack=(n,k,salt)=>({...meta(n),locked:true,salt,...enc(k,JSON.stringify({html:n.html||'',ink:n.ink||''}))});
const plain=s=>s.locked?{...meta(s),locked:true,...JSON.parse(dec(keys[s.id],s))}:s;
const persist=()=>{if(store.enc)return;store={enc:false,notes};fs.writeFileSync(file+'.tmp',JSON.stringify(store));fs.renameSync(file+'.tmp',file)};
const wp=()=>({preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false});
const icon=path.join(__dirname,'icon.png');
app.whenReady().then(()=>{
  Menu.setApplicationMenu(null);
  file=path.join(app.getPath('userData'),'cybernote.json');
  store=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{enc:false,notes:[]};
  if(!store.enc)notes=store.notes||[];
  win=new BrowserWindow({width:1280,height:800,minWidth:900,minHeight:560,backgroundColor:'#fbfaf7',icon,title:'CyberNote',titleBarStyle:'hidden',titleBarOverlay:{color:'#fbfaf7',symbolColor:'#3d3a33',height:36},webPreferences:wp()});
  win.loadFile('index.html');
  win.on('closed',()=>Object.values(stk).forEach(w=>!w.isDestroyed()&&w.close()));
});
app.on('window-all-closed',()=>app.quit());
const H=(c,f)=>ipcMain.handle(c,(e,...a)=>f(e,...a));
// state.legacy = notes saved by an older version with one passphrase for everything (upgraded once by 'migrate')
H('state',()=>({legacy:!!store.enc}));
H('migrate',(e,p)=>{if(!store.enc)return true;try{const old=JSON.parse(dec(kdf(p,store.salt),store));fs.copyFileSync(file,file+'.bak');store={enc:false,notes:[]};
  notes=old.map(n=>{const salt=crypto.randomBytes(16).toString('base64');return pack(n,kdf(p,salt),salt)});persist();return true}catch{return false}});
H('notes',()=>store.enc?[]:notes.map(s=>s.locked?(keys[s.id]?plain(s):{...meta(s),locked:true,html:'',ink:''}):s));
H('unlock',(e,id,p)=>{const s=notes.find(x=>x.id===id);if(!s||!s.locked)return null;try{const k=kdf(p,s.salt),o=JSON.parse(dec(k,s));keys[id]=k;return o}catch{return null}});
H('relock',(e,id)=>{if(!(stk[id]&&!stk[id].isDestroyed()))delete keys[id];return 1});
H('setlock',(e,id,pw)=>{const i=notes.findIndex(x=>x.id===id);if(i<0||store.enc||(notes[i].locked&&!keys[id]))return 0;const n=plain(notes[i]);
  if(pw){const salt=crypto.randomBytes(16).toString('base64'),k=kdf(pw,salt);keys[id]=k;notes[i]=pack(n,k,salt)}
  else{delete keys[id];notes[i]={...meta(n),html:n.html||'',ink:n.ink||''}}
  persist();return 1});
H('save',(e,n)=>{if(store.enc)return 0;const i=notes.findIndex(x=>x.id===n.id);if(i>=0)n={...n,date:notes[i].date};let s=n;
  if(n.locked){const k=keys[n.id];if(!k||i<0)return 0;s=pack(n,k,notes[i].salt)}else if(i>=0&&notes[i].locked)return 0;
  i<0?notes.push(s):notes[i]=s;persist();BrowserWindow.getAllWindows().forEach(w=>w.webContents!==e.sender&&w.webContents.send('upd',n));return 1});
H('setmeta',(e,id,p)=>{const i=notes.findIndex(x=>x.id===id);if(i<0||store.enc)return null;const s=notes[i];
  if(typeof p.title==='string'){s.title=p.title;s.updated=Date.now()}if(typeof p.date==='string')s.date=p.date;persist();
  if(!s.locked||keys[id]){const n=plain(s);BrowserWindow.getAllWindows().forEach(w=>w.webContents!==e.sender&&w.webContents.send('upd',n))}return meta(s)});
H('size',(e,id)=>{const s=notes.find(x=>x.id===id);return s?Buffer.byteLength(JSON.stringify(s)):0});
H('where',()=>file);
H('del',(e,id)=>{if(store.enc)return 0;notes=notes.filter(x=>x.id!==id);delete keys[id];persist();if(stk[id]&&!stk[id].isDestroyed())stk[id].close();return 1});
H('sticky',(e,id)=>{if(stk[id]&&!stk[id].isDestroyed())return stk[id].focus();const w=new BrowserWindow({width:300,height:320,minWidth:200,minHeight:160,frame:false,alwaysOnTop:true,icon,webPreferences:wp()});w.loadFile('sticky.html',{query:{id}});stk[id]=w});
H('pin',e=>{const w=BrowserWindow.fromWebContents(e.sender);w.setAlwaysOnTop(!w.isAlwaysOnTop());return w.isAlwaysOnTop()});
H('closeme',e=>BrowserWindow.fromWebContents(e.sender).close());
H('export',async(e,{name,text})=>{const r=await dialog.showSaveDialog(win,{defaultPath:(name||'note').replace(/[\\/:*?"<>|]/g,'_')+'.txt',filters:[{name:'Text file',extensions:['txt']}]});if(!r.canceled)fs.writeFileSync(r.filePath,text,'utf8');win.webContents.focus();return !r.canceled});
