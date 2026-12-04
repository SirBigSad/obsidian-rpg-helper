/* Runs before the page. Gives it window.Android, the same bridge the phone app has, so the page and its helper are unchanged. */
const {ipcRenderer,clipboard}=require('electron');
const fs=require('fs'), path=require('path');
let root=ipcRenderer.sendSync('vault-root'), own=ipcRenderer.sendSync('vault-own');
window.Android=require('./vault-fs.js')({
  fs, path,
  getRoot:()=>root,
  setRoot:d=>{ipcRenderer.sendSync('set-vault-root',d||null); root=ipcRenderer.sendSync('vault-root'); own=ipcRenderer.sendSync('vault-own');},   // forgetting a folder falls back to the app's own
  isOwn:()=>own,
  pickDir:()=>ipcRenderer.sendSync('pick-vault'),
  saveFile:(name,text)=>ipcRenderer.sendSync('save-file',name,text),
  copy:t=>clipboard.writeText(t),
  later:fn=>setTimeout(fn,0)
});
window.__desktop=true;
try{document.documentElement.classList.add('desktop');}catch(e){}
document.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.add('desktop'));
