import http from 'node:http';
import { runCase, cases } from './check.mjs';
const html = `<!doctype html><html lang="ru"><meta charset="utf-8"><title>Проверка КР4</title><style>
body{font:16px Arial;margin:24px;color:#17202a;background:#f2f4f6} main{max-width:1120px;margin:auto;background:white;padding:24px;border:1px solid #d3d9df}h1{font-size:24px;margin:0 0 12px}p{line-height:1.4}nav{display:flex;gap:10px;margin:20px 0}a,button{color:#183c66;padding:8px 14px;border:1px solid #b6c4d2;background:#f7fafc;border-radius:4px;cursor:pointer;text-decoration:none}pre{font:14px/1.55 Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;padding:14px;background:#f5f7f9;border:1px solid #dbe2e8}#command{font-size:13px}#output{min-height:70px}.badge{color:#28602c}footer{color:#666;font-size:13px;margin-top:20px}</style><main><h1 id="title">Проверка КР4</h1><p>Осенний Илья · ЭФБО-13-25 · вариант 5</p><nav>${Object.keys(cases).map(id=>`<a href="/?task=${id}">Задание ${id}</a>`).join('')}</nav><p>Команда проверки</p><pre id="command"></pre><p class="badge" id="state">Запрос выполняется</p><pre id="output"></pre><button id="repeat">Повторить проверку</button><footer id="time"></footer></main><script>
const id=new URLSearchParams(location.search).get('task')||'1';
async function run(){document.querySelector('#state').textContent='Запрос выполняется';const r=await fetch('/run/'+id,{method:'POST'});const v=await r.json();document.querySelector('#title').textContent=v.title;document.querySelector('#command').textContent=v.command;document.querySelector('#output').textContent=v.output;document.querySelector('#state').textContent=r.ok?'Выполнено успешно':'Ошибка проверки';document.querySelector('#time').textContent='Фактический запуск: '+new Date(v.executedAt).toLocaleString('ru-RU');}
document.querySelector('#repeat').onclick=run;run();</script></html>`;
http.createServer(async(req,res)=>{
 try {
  const match=req.url.match(/^\/run\/([1-4])$/);
  if(req.method==='POST'&&match){res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(await runCase(match[1])));}
  else if(req.method==='GET'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html);}
  else {res.statusCode=405;res.end();}
 }catch(error){res.statusCode=500;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({title:'Ошибка',output:error.message,executedAt:new Date().toISOString()}));}
}).listen(5594,'127.0.0.1',()=>console.log('Проверки КР4: http://127.0.0.1:5594'));
