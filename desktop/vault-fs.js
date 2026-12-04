/* The same vault bridge the Android app gives the page, on a PC's file system.
   Paths are relative to the vault folder, with forward slashes: "1 World/Zones/Name.md".
   Nothing here can reach outside the folder that was picked. */
module.exports=function makeBridge(o){   // o: {fs, path, getRoot(), setRoot(dir|null), pickDir(), saveFile(name,text), copy(text), later(fn)}
  const fs=o.fs, path=o.path;
  function inside(rel){   // absolute path for a vault-relative one, or null when it would leave the vault
    const root=o.getRoot(); if(!root||typeof rel!=='string'||!rel) return null;
    if(/^[\\/]|^[A-Za-z]:|\0/.test(rel)) return null;
    const parts=rel.split(/[\\/]+/).filter(Boolean); if(!parts.length||parts.some(p=>p==='..'||p==='.')) return null;
    const abs=path.resolve(root,...parts), r=path.relative(root,abs);
    return (!r||r.startsWith('..')||path.isAbsolute(r))?null:abs;
  }
  function walk(dir,rel,out,depth){
    if(depth>12) return; let list; try{list=fs.readdirSync(dir,{withFileTypes:true});}catch(e){return;}
    for(const d of list){
      if(d.name.startsWith('.')) continue;                       // .obsidian, .trash, .git
      const r=rel?rel+'/'+d.name:d.name;
      if(d.isDirectory()) walk(path.join(dir,d.name),r,out,depth+1);
      else if(d.isFile()&&/\.(md|base|canvas)$/i.test(d.name)) out.push(r);
    }
  }
  return {
    vaultName(){const r=o.getRoot(); try{return r&&fs.statSync(r).isDirectory()?(o.isOwn&&o.isOwn()?'This PC':path.basename(r)):'';}catch(e){return '';}},
    vaultKind(){return o.isOwn&&o.isOwn()?'own':'folder';},
    pickVault(){const dir=o.pickDir(); if(dir) o.setRoot(dir); o.later(()=>{ if(typeof window!=='undefined'&&window.__vaultPicked) window.__vaultPicked(dir?path.basename(dir):''); });},
    forgetVault(){o.setRoot(null);},
    listVault(){const root=o.getRoot(), out=[]; if(root) walk(root,'',out,0); return JSON.stringify(out.sort());},
    readVaultFile(rel){const p=inside(rel); if(!p) return '0'; try{return '1'+fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'');}catch(e){return '0';}},
    writeVaultFile(rel,text){
      const p=inside(rel); if(!p||!/\.(md|json|base|canvas)$/i.test(p)) return false;
      try{fs.mkdirSync(path.dirname(p),{recursive:true}); const tmp=p+'.rpgtmp'; fs.writeFileSync(tmp,String(text),'utf8'); fs.renameSync(tmp,p); return true;}
      catch(e){try{fs.writeFileSync(p,String(text),'utf8'); return true;}catch(e2){return false;}}
    },
    renameVaultFile(rel,newName){
      const p=inside(rel); if(!p||typeof newName!=='string'||!newName||/[\\/]|^\.\.?$/.test(newName)) return false;
      const to=path.join(path.dirname(p),newName);
      try{ if(!fs.existsSync(p)) return false; if(fs.existsSync(to)&&to.toLowerCase()!==p.toLowerCase()) return false; fs.renameSync(p,to); return true;}catch(e){return false;}
    },
    deleteVaultFile(rel){const p=inside(rel); if(!p||!/\.(md|base|canvas)$/i.test(p)) return false; try{fs.unlinkSync(p); return true;}catch(e){return false;}},
    saveFile(name,mime,text){const ok=!!o.saveFile(String(name),String(text)); o.later(()=>{ if(typeof window!=='undefined'&&window.__saveDone) window.__saveDone(ok); });},
    copyText(text){o.copy(String(text));}
  };
};
