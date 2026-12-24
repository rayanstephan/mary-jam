import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';import fs from 'fs';
fs.mkdirSync('p',{recursive:true});const ids=process.argv[2].split(',').map(Number);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();p.on('console',m=>/error/.test(m.type())&&console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.stack||e));await p.goto('http://localhost:8103/r.html');await p.waitForFunction('window.ok',null,{timeout:60000});
for(const n of ids){const t=Date.now();const r=await p.evaluate(n=>shoot(n),n);fs.writeFileSync(`p/${n}.png`,Buffer.from(r[0],'base64'));fs.writeFileSync(`p/${n}m.png`,Buffer.from(r[1],'base64'));console.log(n,Date.now()-t)}await b.close();
