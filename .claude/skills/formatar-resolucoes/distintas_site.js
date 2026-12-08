const path=require('path'),fs=require('fs'),{execSync}=require('child_process');
const {chromium}=require(path.join(execSync('npm root -g').toString().trim(),'playwright'));
const R=path.resolve(__dirname,'../../..'); // raiz do repo
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage();
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!=='app.test')return r.abort();let f=path.join(R,decodeURIComponent(u.pathname));if(u.pathname==='/')f=R+'/index.html';fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.fulfill({status:404,body:''});});
 await p.goto('http://app.test/index.html');await p.waitForTimeout(2000);
 const o=await p.evaluate(md=>{const A=parseTxtQuestions(md).results;const c=A.map(x=>chaveDeEnunciado(textoDeChave(x)));const g=[];for(let i=0;i<A.length;i++)for(let j=0;j<i;j++)if(c[i]&&c[j]&&mesmaQuestao(c[i],c[j])){g.push([j+1,i+1]);break;}
  const tipos={};A.forEach(x=>tipos[x.t]=(tipos[x.t]||0)+1);return {n:A.length,g,tipos};},fs.readFileSync(process.argv[2],'utf8'));
 console.log(JSON.stringify(o));await b.close();})();
