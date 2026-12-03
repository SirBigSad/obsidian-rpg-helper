/* Builds rpg-wiki-builder.html (the single file the Android APK is made from).
   It is src/index.html, the Claude artifact exactly as published, with src/app-shim.js added at the top of <body>.
   Run: node build.js            writes rpg-wiki-builder.html
        node build.js --check    fails if rpg-wiki-builder.html is out of date with src/ */
const fs=require('fs'),path=require('path');const S=path.join(__dirname,'src');
const page=fs.readFileSync(path.join(S,'index.html'),'utf8');
const shim=fs.readFileSync(path.join(S,'app-shim.js'),'utf8').replace(/<\/script/g,'<\\/script');
if(page.split('<body>').length!==2)throw new Error('expected exactly one <body> in src/index.html');
const html=page.replace('<body>','<body>\n<script id="app-shim">\n'+shim+'</script>');
const out=path.join(__dirname,'rpg-wiki-builder.html');
if(process.argv.includes('--check')){const cur=fs.existsSync(out)?fs.readFileSync(out,'utf8'):'';if(cur!==html){console.error('rpg-wiki-builder.html is out of date: run node build.js');process.exit(1)}console.log('rpg-wiki-builder.html is up to date')}
else{fs.writeFileSync(out,html);console.log('built rpg-wiki-builder.html',(html.length/1024).toFixed(0)+' KB')}
