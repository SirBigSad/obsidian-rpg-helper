/* Phone-app helper. The page in index.html is the Claude artifact, unchanged. On Claude it gets
   "Ideas", "Save .md" and copying from Claude itself. Inside the Android app this file supplies the
   same three things, so the page looks and works the same:
     - Ideas     -> asks Claude through the Anthropic API with your own key (kept on this phone only)
     - Save .md  -> the phone's "save file" screen
     - Copy page -> the phone's clipboard
   It also adds one thing Claude cannot offer: reading and writing your Obsidian vault folder directly. */
(function(){
  if(window.claude&&typeof window.claude.use==='function') return;   // running on Claude: nothing to add
  window.__build='__BUILD__';   // replaced with the build number when the APK is made
  var A=window.Android||null, KEY='rpgwiki-apikey', MODEL='claude-haiku-5-5';

  if(A&&A.copyText){
    try{
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:function(t){
        try{A.copyText(String(t)); return Promise.resolve();}catch(e){return Promise.reject(e);}
      }}});
    }catch(e){}
  }

  function getKey(){try{return localStorage.getItem(KEY)||'';}catch(e){return '';}}
  function setKey(k){try{k?localStorage.setItem(KEY,k):localStorage.removeItem(KEY);}catch(e){}}
  function el(tag,css,text){var e=document.createElement(tag); if(css) e.style.cssText=css; if(text) e.textContent=text; return e;}
  function askKey(){
    return new Promise(function(resolve,reject){
      var shade=el('div','position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px;z-index:50');
      var box=el('div','background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:16px;max-width:420px;width:100%;display:flex;flex-direction:column;gap:12px');
      box.setAttribute('role','dialog'); box.setAttribute('aria-label','Turn on Ideas');
      var h=el('h2','',"Turn on Ideas");
      var p=el('p','margin:0;font-size:.9rem;color:var(--muted)',"Ideas come from Claude. In this app that needs your own Anthropic API key. Create one at console.anthropic.com (Settings, then API keys) and paste it here. It stays on this phone.");
      var input=el('input',''); input.type='text'; input.id='apikey'; input.autocomplete='off'; input.placeholder='sk-ant-...'; input.setAttribute('aria-label','Anthropic API key');
      var row=el('div','display:flex;gap:8px');
      var no=el('button','flex:1','Not now'); no.type='button';
      var yes=el('button','flex:2','Save key'); yes.type='button'; yes.className='primary';
      function close(){document.body.removeChild(shade);}
      no.addEventListener('click',function(){close(); reject({code:'cancelled',message:'No key entered.'});});
      yes.addEventListener('click',function(){var k=input.value.trim(); if(!k){input.focus(); return;} setKey(k); close(); resolve(k);});
      row.appendChild(no); row.appendChild(yes);
      box.appendChild(h); box.appendChild(p); box.appendChild(input); box.appendChild(row);
      shade.appendChild(box); document.body.appendChild(shade); input.focus();
    });
  }
  function sample(input){
    var messages=typeof input==='string'?[{role:'user',content:input}]:input;
    var k=getKey();
    return (k?Promise.resolve(k):askKey()).then(function(key){
      return fetch('https://api.anthropic.com/v1/messages',{method:'POST',
        headers:{'x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true','content-type':'application/json'},
        body:JSON.stringify({model:MODEL,max_tokens:400,messages:messages})});
    }).then(function(r){
      if(r.status===401||r.status===403){setKey(''); throw {code:'bad_key',message:'That key was not accepted.'};}
      if(r.status===429) throw {code:'rate_limited',message:'Too many requests.'};
      if(!r.ok) throw {code:'failed',message:'Request failed ('+r.status+').'};
      return r.json();
    }).then(function(j){
      return {text:(j.content||[]).map(function(c){return c.text||'';}).join(''),truncated:j.stop_reason==='max_tokens'};
    });
  }
  var downloads=(A&&A.saveFile)?{save:function(o){
    return new Promise(function(resolve,reject){
      window.__saveDone=function(ok){ok?resolve():reject(new Error('not saved'));};
      A.saveFile(String(o.filename),/\.json$/i.test(o.filename)?'application/json':'text/markdown',String(o.data));
    });
  }}:null;

  // The vault: a folder you pick once. Paths are relative to it, like "1 World/Zones/Name.md".
  var vault=(A&&A.pickVault)?{
    name:function(){return A.vaultName()||'';},
    pick:function(){return new Promise(function(resolve){window.__vaultPicked=function(n){resolve(n||null);}; A.pickVault();});},
    forget:function(){A.forgetVault();},
    list:function(){return A.listVault();},                                    // JSON list of every .md path
    read:function(p){var r=A.readVaultFile(String(p)); return r&&r.charAt(0)==='1'?r.slice(1):null;},
    write:function(p,t){return !!A.writeVaultFile(String(p),String(t));},
    rename:A.renameVaultFile?function(p,n){return !!A.renameVaultFile(String(p),String(n));}:null,   // keeps the note, changes its file name
    remove:A.deleteVaultFile?function(p){return !!A.deleteVaultFile(String(p));}:null,                // takes one note out of the vault
    own:function(){return !!(A.vaultKind&&A.vaultKind()==='own');}                                    // true: kept in the app's own folder, not one you picked
  }:null;

  window.claude={use:function(name){return Promise.resolve(name==='sample'?sample:name==='downloads'?downloads:name==='vault'?vault:null);}};
})();
