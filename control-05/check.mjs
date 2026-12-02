import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
const exec=promisify(execFile);
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const docker='/Applications/Docker.app/Contents/Resources/bin/docker';
const env={...process.env,PATH:`/Applications/Docker.app/Contents/Resources/bin:${process.env.PATH}`,DATABASE_URL:process.env.KR5_TEST_DATABASE_URL??'postgresql://tip_app:kr5_local_test@127.0.0.1:5545/kr5_test',NODE_DISABLE_COLORS:'1'};
async function command(file,args,cwd=root){const r=await exec(file,args,{cwd,env,maxBuffer:2e6});return r.stdout+r.stderr;}
export const cases={
 1:{title:'КР5. Откат SQL-транзакции',command:'node practice-13/examples/transaction.js\nDATABASE_URL задан для отдельной базы kr5_test',run:()=>command(process.execPath,['practice-13/examples/transaction.js'])},
 2:{title:'КР5. HTTP и PostgreSQL: интеграционные тесты',command:'npm run test:integration --prefix practice-13\nnpm run test:db --prefix practice-13\nDATABASE_URL задан для отдельной базы kr5_test',run:async()=>await command('npm',['run','test:integration','--prefix','practice-13'])+'\n'+await command('npm',['run','test:db','--prefix','practice-13'])},
 3:{title:'КР5. Контейнеры API и PostgreSQL',command:'docker ps --filter label=com.docker.compose.project=practice-14\ndocker compose ps',run:async()=>await command(docker,['ps','--filter','label=com.docker.compose.project=practice-14','--format','table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'])+'\n'+await command(docker,['compose','ps'],resolve(root,'practice-14'))},
 4:{title:'КР5. Healthcheck и JSON-журнал контейнера',command:'GET http://127.0.0.1:5505/api/health (HTTP fetch)\ndocker compose logs --no-color --tail=100 api',run:async()=>{
  const response=await fetch('http://127.0.0.1:5505/api/health');const id=response.headers.get('x-request-id');const body=await response.json();
  if(response.status!==200||body.status!=='ok')throw new Error('Healthcheck failed');
  let found;
  for(let n=0;n<10;n++){const logs=await command(docker,['compose','logs','--no-color','--tail=100','api'],resolve(root,'practice-14'));found=logs.split('\n').find(line=>line.includes(id));if(found)break;await new Promise(r=>setTimeout(r,100));}
  if(!found)throw new Error('Запись запроса не найдена в журнале контейнера');
  return `HTTP ${response.status}\nX-Request-Id: ${id}\n${JSON.stringify(body,null,2)}\n\nJSON-запись из docker compose logs:\n${JSON.stringify(JSON.parse(found.slice(found.indexOf('{'))),null,2)}`;
 }}
};
export async function runCase(id){const c=cases[id];if(!c)throw new Error('Неизвестное задание');const result={title:c.title,command:c.command,output:await c.run(),executedAt:new Date().toISOString()};await writeFile(resolve(root,`control-05/results/task-${id}.json`),JSON.stringify(result,null,2));return result;}
if(process.argv[1]===fileURLToPath(import.meta.url)){const r=await runCase(process.argv[2]);process.stdout.write(r.command+'\n\n'+r.output+'\n');}
