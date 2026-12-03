/* Runs before every build. Run: node tests/check.js
   1. The app file is the artifact page plus the phone helper, and nothing else.
   2. Every script in it parses.
   3. Every form still produces a well-formed Obsidian page. */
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
if(fail){console.error(fail+' check(s) failed');process.exit(1)}
console.log('all checks passed: '+schema.types.length+' forms');
