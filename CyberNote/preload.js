const {contextBridge,ipcRenderer:r}=require('electron');
contextBridge.exposeInMainWorld('api',{invoke:(c,...a)=>r.invoke(c,...a),on:(c,f)=>r.on(c,(_,...a)=>f(...a))});
