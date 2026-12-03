/* Runs before every build. Run: node tests/check.js
   1. The app file is the artifact page plus the phone helper, and nothing else.
   2. Every script in it parses.
   3. Every form still produces a well-formed Obsidian page.
   4. Pages read back from the vault come back unchanged.
   5. Every form and essential question has guidance. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const page=fs.readFileSync(path.join(R,'src/index.html'),'utf8');
const app=fs.readFileSync(path.join(R,'rpg-wiki-builder.html'),'utf8');
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.error('FAIL: '+m)}};

const stripped=app.replace(/\n<script id="app-shim">[\s\S]*?<\/script>/,'');
ok(stripped===page,'the app page differs from src/index.html beyond the phone helper');
ok(/<script id="app-shim">/.test(app),'the phone helper is missing');

const scripts=[...app.matchAll(/<script(?![^>]*application\/json)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
ok(scripts.length===3,'expected 3 scripts, found '+scripts.length);
scripts.forEach((s,i)=>{try{new Function(s)}catch(e){ok(false,'script '+i+' does not parse: '+e.message)}});

const schema=JSON.parse(app.match(/<script id="schema" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const core=app.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const m={exports:{}};new Function('module',core)(m);
ok(schema.types.length>=50,'expected at least 50 forms, found '+schema.types.length);
for(const T of schema.types){
  const props={};T.props.forEach(p=>{if(p.kind==='check')props[p.key]=false});
  const md=m.exports.buildMarkdown(T,{props,vals:{},status:'Idea'},false);
  ok(md.startsWith('---\n')&&md.includes('\nstatus: Idea\n---\n'),T.name+': properties block is malformed');
  T.sections.forEach(S=>{if(S.title)ok(md.includes('\n## '+S.title+'\n'),T.name+': missing heading '+S.title)});
}
// 4. A page read back from the vault is the same page, and things added by hand in Obsidian are kept.
for(const T of schema.types){
  const st={aliases:T.single?'':'Alt name',status:'Draft',props:{},vals:{}};
  T.props.forEach((p,i)=>{st.props[p.key]=p.kind==='check'?true:p.kind==='number'?String(i+2):p.options?p.options[0]:'Value '+i});
  T.sections.forEach((S,si)=>{st.vals[si]={};S.parts.forEach((P,pi)=>{
    if(P.t==='fields'){st.vals[si][pi]={};P.names.forEach((n,k)=>st.vals[si][pi][n]='Answer '+k+' with a | pipe')}
    else if(P.t==='text')st.vals[si][pi]='A line\n\nAnother with [[A Link]]';
    else if(P.t==='list')st.vals[si][pi]='one\ntwo';
    else if(P.t==='check')st.vals[si][pi]=P.items.map((_,k)=>k%2===0);
    else if(P.t==='table'){const fx=P.rows.filter(r=>r[0]);st.vals[si][pi]=(fx.length?fx:[P.cols.map(()=>'')]).map(r=>r.map((c,ci)=>c||'cell '+ci))}
  })});
  const a=m.exports.buildMarkdown(T,st,false);
  ok(m.exports.buildMarkdown(T,m.exports.parseMarkdown(T,a),false)===a,T.name+': reading the page back changes it');
  const hand=a.replace('\nstatus: Draft','\ntags:\n  - mine\nstatus: Draft')+'\n## My own section\nHand-written\n';
  const c=m.exports.buildMarkdown(T,m.exports.parseMarkdown(T,hand),false);
  ok(c.includes('## My own section\nHand-written')&&c.includes('tags:\n  - mine'),T.name+': hand-added content is lost');
}
// 5. Every form says what it is for, and every essential question has guidance.
const guide=JSON.parse(app.match(/<script id="guide" type="application\/json">([\s\S]*?)<\/script>/)[1]);
for(const T of schema.types){
  const g=guide[T.name];
  ok(g&&g.about&&g.done,T.name+': no "what this page is for"');
  if(!g)continue;
  const first=T.sections[0];
  if(!T.single)first.parts[0].names.forEach(n=>ok(g.tips[n]||guide['*'].tips[n],T.name+': no guidance for '+n));
  else T.sections.forEach(S=>{
    const tip=k=>g.tips[k]||guide['*'].tips[k];
    const names=S.parts.filter(P=>P.t==='fields').flatMap(P=>P.names);
    ok(tip(S.title||T.name)||(names.length&&names.every(tip)),T.name+': no guidance for '+(S.title||T.name));
  });
}
if(fail){console.error(fail+' check(s) failed');process.exit(1)}
console.log('all checks passed: '+schema.types.length+' forms');
