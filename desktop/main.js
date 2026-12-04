/* RPG Wiki Builder for PC: one window showing the same page as the phone app and the Claude artifact. */
const {app,BrowserWindow,ipcMain,dialog,shell,Menu}=require('electron');
const fs=require('fs'), path=require('path');
const SMOKE=process.argv.includes('--smoke');
const cfgFile=()=>path.join(app.getPath('userData'),'vault.json');
function readCfg(){try{return JSON.parse(fs.readFileSync(cfgFile(),'utf8'));}catch(e){return {};}}
function writeCfg(c){try{fs.mkdirSync(path.dirname(cfgFile()),{recursive:true}); fs.writeFileSync(cfgFile(),JSON.stringify(c));}catch(e){}}
let win=null, cfg={};

if(!SMOKE&&!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance',()=>{ if(win){ if(win.isMinimized()) win.restore(); win.focus(); } });

ipcMain.on('vault-root',e=>{e.returnValue=SMOKE?(process.env.RPG_SMOKE_VAULT||null):(cfg.root||null);});
ipcMain.on('set-vault-root',(e,dir)=>{ if(!SMOKE){cfg.root=dir||null; writeCfg(cfg);} e.returnValue=true; });
ipcMain.on('pick-vault',e=>{
  const r=dialog.showOpenDialogSync(win,{title:'Choose your Obsidian vault folder',properties:['openDirectory'],defaultPath:cfg.root||app.getPath('documents')});
  e.returnValue=(r&&r[0])||null;
});
ipcMain.on('save-file',(e,name,text)=>{
  const ext=(path.extname(name)||'.md').slice(1);
  const f=dialog.showSaveDialogSync(win,{title:'Save',defaultPath:path.join(cfg.saveDir||app.getPath('documents'),name),filters:[{name:ext.toUpperCase(),extensions:[ext]}]});
  if(!f){e.returnValue=false; return;}
  try{fs.writeFileSync(f,text,'utf8'); cfg.saveDir=path.dirname(f); writeCfg(cfg); e.returnValue=true;}catch(err){e.returnValue=false;}
});

function back(){ if(win) win.webContents.executeJavaScript('window.__back&&window.__back()',true).catch(()=>{}); }
function create(){
  cfg=readCfg(); const b=cfg.bounds||{};
  win=new BrowserWindow({width:b.width||820,height:b.height||940,x:b.x,y:b.y,minWidth:380,minHeight:560,backgroundColor:'#1e1e1e',show:!SMOKE,title:'RPG Wiki Builder',autoHideMenuBar:true,
    icon:path.join(__dirname,'icon.png'),
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:false,sandbox:false,nodeIntegration:false,spellcheck:true}});
  Menu.setApplicationMenu(null);
  win.webContents.setWindowOpenHandler(({url})=>{ if(/^https?:/i.test(url)) shell.openExternal(url); return {action:'deny'}; });
  win.webContents.on('will-navigate',(e,url)=>{ if(!/^file:/i.test(url)){e.preventDefault(); if(/^https?:/i.test(url)) shell.openExternal(url);} });
  win.on('app-command',(e,cmd)=>{ if(cmd==='browser-backward') back(); });
  win.webContents.on('before-input-event',(e,k)=>{
    if(k.type!=='keyDown') return; const c=k.control||k.meta, wc=win.webContents;
    if(k.alt&&k.key==='ArrowLeft'){e.preventDefault(); back();}
    else if(c&&(k.key==='='||k.key==='+')){e.preventDefault(); wc.setZoomLevel(Math.min(4,wc.getZoomLevel()+0.5));}
    else if(c&&k.key==='-'){e.preventDefault(); wc.setZoomLevel(Math.max(-2,wc.getZoomLevel()-0.5));}
    else if(c&&k.key==='0'){e.preventDefault(); wc.setZoomLevel(0);}
    else if(k.key==='F11'){e.preventDefault(); win.setFullScreen(!win.isFullScreen());}
    else if(c&&k.shift&&k.key.toLowerCase()==='i'&&!app.isPackaged){wc.toggleDevTools();}
  });
  win.on('close',()=>{ if(!SMOKE&&!win.isMaximized()&&!win.isFullScreen()){cfg.bounds=win.getBounds(); writeCfg(cfg);} });
  win.loadFile(path.join(__dirname,'app','index.html'));
  if(SMOKE) smoke();
}
/* Used by the build only: opens the real window against a throwaway vault, uses the bridge and the Play tab, and reports. */
function smoke(){
  const fail=m=>{console.error('SMOKE FAIL: '+m); app.exit(1);};
  const t=setTimeout(()=>fail('timed out'),60000);
  win.webContents.on('console-message',(e,level,msg)=>{ if(level>=3) console.log('page error: '+msg); });
  win.webContents.once('did-finish-load',()=>{
    setTimeout(()=>{
      win.webContents.executeJavaScript(`(async function(){
        var r={bridge:!!(window.Android&&Android.listVault),desktop:!!window.__desktop,claude:!!(window.claude&&window.claude.use)};
        r.name=Android.vaultName(); r.list=JSON.parse(Android.listVault());
        r.read=Android.readVaultFile('1 World/Zones/Mistfen.md');
        r.write=Android.writeVaultFile('2 People and Creatures/Characters/Smoke Test.md','---\\nstatus: Idea\\n---\\n# Smoke Test\\n');
        r.back=Android.readVaultFile('2 People and Creatures/Characters/Smoke Test.md');
        r.renamed=Android.renameVaultFile('2 People and Creatures/Characters/Smoke Test.md','Smoke Two.md');
        r.deleted=Android.deleteVaultFile('2 People and Creatures/Characters/Smoke Two.md');
        r.escape=Android.readVaultFile('../outside.md')+Android.writeVaultFile('../outside.md','x');
        r.after=JSON.parse(Android.listVault());
        var v=await window.claude.use('vault'); r.vault=!!v&&v.name();
        document.getElementById('tab-play').click(); await new Promise(function(f){setTimeout(f,800);});
        var inp=document.getElementById('pin'); inp.value='look'; inp.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); await new Promise(function(f){setTimeout(f,500);});
        r.play=document.getElementById('plog').innerText.slice(-400); r.tabs=[].map.call(document.querySelectorAll('#tabs button'),function(b){return b.innerText.trim();}).join('|');
        return r; })()`,true).then(r=>{
          clearTimeout(t); console.log(JSON.stringify(r,null,1));
          const bad=[];
          if(!r.bridge||!r.desktop||!r.claude) bad.push('bridge missing');
          if(r.name!=='smoke-vault') bad.push('vault name '+r.name);
          if(r.list.indexOf('1 World/Zones/Mistfen.md')<0) bad.push('list');
          if(r.read.indexOf('1')!==0||r.read.indexOf('Mistfen')<0) bad.push('read');
          if(!r.write||r.back.indexOf('# Smoke Test')<0) bad.push('write');
          if(!r.renamed||!r.deleted||r.after.some(x=>/Smoke/.test(x))) bad.push('rename/delete');
          if(r.escape!=='0false') bad.push('escaped the vault: '+r.escape);
          if(r.vault!=='smoke-vault') bad.push('page vault '+r.vault);
          if(!/Play/.test(r.tabs)||r.play.indexOf('> look')<0||r.play.indexOf('Mistfen')<0) bad.push('play tab');
          if(bad.length) fail(bad.join('; ')); else {console.log('SMOKE OK'); app.exit(0);}
        }).catch(e=>fail(String(e)));
    },1500);
  });
}
app.whenReady().then(create);
app.on('window-all-closed',()=>app.quit());
