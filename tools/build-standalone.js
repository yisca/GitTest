// בונה את landing-standalone.html מתוך האתר. הרצה: npm i --no-save esbuild && node tools/build-standalone.js
const es=require('esbuild'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'..')+'/',V=R+'assets/vendor/three/';
const mime={'.jpg':'image/jpeg','.png':'image/png'};const uri=p=>`data:${mime[path.extname(p)]};base64,${fs.readFileSync(R+p).toString('base64')}`;
(async()=>{
 const b=await es.build({entryPoints:[R+'assets/js/scene/main.js'],bundle:true,format:'iife',globalName:'BECAL_SCENE',minify:true,write:false,legalComments:'inline',plugins:[{name:'v',setup(x){x.onResolve({filter:/^three$/},()=>({path:V+'three.module.min.js'}));x.onResolve({filter:/^three\/addons\//},a=>({path:V+'addons/'+a.path.slice(13)}))}}]});
 let h=fs.readFileSync(R+'index.html','utf8'),css=fs.readFileSync(R+'assets/css/site.css','utf8'),app=fs.readFileSync(R+'assets/js/app.js','utf8');
 const seen=new Set();css=css.replace(/url\(\.\.\/3d\/([\w-]+\.jpg)\)/g,(m,f)=>`url(${uri('assets/3d/'+f)})`);
 const imgs={};for(const m of app.matchAll(/'([\w-]+\.jpg)'/g))imgs[m[1]]=uri('assets/img/'+m[1]);
 app=app.replace("const I = 'assets/img/';",'const IMG = '+JSON.stringify(imgs)+';').replace(/\$\{I \+ (p\.imgs\[0\]|s)\}/g,'${IMG[$1]}');
 if(/\bI \+/.test(app))throw Error('image path left');
 const safe=s=>s.replace(/<\/script/gi,'<\\/script');
 h=h.replace(/<script type="importmap">.*?<\/script>\n/s,'').replace('<link rel="stylesheet" href="assets/css/site.css">',()=>'<style>'+css+'</style>').replace('<script src="assets/js/app.js"></script>',()=>'<script>'+safe(b.outputFiles[0].text)+';window.BECAL_SCENE=BECAL_SCENE;</script>\n<script>'+safe(app)+'</script>')
  .replace(/(src|href)="(assets\/img\/[\w-]+\.(?:jpg|png))"/g,(m,a,p)=>`${a}="${uri(p)}"`);
 const left=h.replace(/base64,[A-Za-z0-9+/=]+/g,'').match(/["'(]\.?\/?assets\/[^"')]*/g);console.log('left',left);
 fs.writeFileSync(process.argv[2]||R+'landing-standalone.html',h);console.log((h.length/1e6).toFixed(1)+'MB');
})();
