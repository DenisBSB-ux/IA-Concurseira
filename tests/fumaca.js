/* Teste de fumaça no navegador (Playwright): abre o site de verdade e falha se a página não carregar ou se houver erro de JavaScript.
   Uso: node tests/fumaca.js        (ou: bash tests/run.sh, que o chama quando o Playwright existe)
   Sem Playwright instalado, pula com aviso (o CI não precisa dele). Rede externa (CDN do Firebase etc.) pode estar bloqueada
   no ambiente: falha de rede NÃO reprova; só erro de código (pageerror) e console.error que não seja de rede. */
const http = require('http'), fs = require('fs'), path = require('path');
let chromium; try { chromium = require('playwright').chromium; } catch(_){ console.log('fumaça: Playwright ausente, pulado'); process.exit(0); }
const RAIZ = path.join(__dirname, '..');
const TIPOS = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]), f = path.join(RAIZ, u === '/' ? 'index.html' : u);
  if(!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const porta = srv.address().port, falhas = [];
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  p.on('pageerror', e => falhas.push('erro de JavaScript: ' + String(e.message || e).slice(0, 200)));
  p.on('console', m => { if(m.type() === 'error' && !/net::ERR|Failed to load resource|ERR_|CORS|firebase|gstatic|jsdelivr|favicon/i.test(m.text())) falhas.push('console.error: ' + m.text().slice(0, 200)); });
  await p.goto('http://127.0.0.1:' + porta + '/index.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await p.waitForTimeout(4000);
  const info = await p.evaluate(() => ({
    versao: (window.__TCDF_BUILD__ || {}).versao, app: !!document.getElementById('app'),
    conteudo: (document.getElementById('app') || {}).innerText ? document.getElementById('app').innerText.length : 0,
    funcoes: ['concursoComparar', 'processImportedText', 'ligarTemasAoEdital', 'esc'].filter(n => typeof window[n] !== 'function')
  }));
  const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8'), vHtml = (html.match(/\?v=(v\d+)/) || [])[1];
  if(!info.app) falhas.push('sem #app');
  if(info.versao !== vHtml) falhas.push('versão da página (' + info.versao + ') difere do ?v= do index.html (' + vHtml + ')');
  if(info.funcoes.length) falhas.push('funções ausentes: ' + info.funcoes.join(', '));
  if(!info.conteudo) falhas.push('a tela não desenhou nada (login ou app)');
  await b.close(); srv.close();
  if(falhas.length){ console.log('FUMAÇA: FALHOU\n - ' + falhas.join('\n - ')); process.exit(1); }
  console.log('FUMAÇA: ok (versão ' + info.versao + ', tela com ' + info.conteudo + ' caracteres)');
})().catch(e => { try{ srv.close(); }catch(_){} console.log('FUMAÇA: erro ao rodar: ' + e.message); process.exit(1); });
