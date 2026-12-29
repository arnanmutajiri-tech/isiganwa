// Writes sw.js: the list of everything the game needs offline, each with a fingerprint of its content.
// Vercel runs this on every push, so a changed file always reaches the players.  node tools/offline.mjs
import fs from 'fs';import path from 'path';import crypto from 'crypto';import {fileURLToPath} from 'url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),read=f=>fs.readFileSync(path.join(root,f)),print=f=>crypto.createHash('sha1').update(read(f)).digest('hex').slice(0,10);
const walk=d=>fs.readdirSync(path.join(root,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]).sort();
// roads on the menu, in the order of the levels
const main=String(read('src/main.js')),roads=[...main.matchAll(/^\s*\{id:'[\w-]+',file:'([\w-]+)'.*\}/gm)].filter(m=>!/off:1/.test(m[0])).map(m=>m[1]);
const pics=new Set([...String(read('src/hud.js')).match(/const PICTURE=(.*);/)[1].matchAll(/'(M\d+)'/g)].map(m=>m[1]));
const old=/^assets\/(L\d+\.webp|pictures\.js)$/,assets=walk('assets').filter(f=>!old.test(f)&&!(/\/M\d+\.jpg$/.test(f)&&!pics.has(path.basename(f,'.jpg'))));
const list=a=>Object.fromEntries(a.map(f=>[f,print(f)]));
const core=list(['index.html','about.html','share.jpg','app.webmanifest','style.css',...walk('src'),...walk('vendor'),...assets]),data=list(roads.flatMap(r=>[`data/${r}.json`,`data/${r}-ground.webp`,`data/${r}-sky.webp`,...(fs.existsSync(path.join(root,`data/${r}-streets.json`))?[`data/${r}-streets.json`]:[])]));
fs.writeFileSync(path.join(root,'sw.js'),`// Written by tools/offline.mjs. Do not edit by hand.
const CORE=${JSON.stringify(core)};
const ROADS=${JSON.stringify(data)};
`+String(read('tools/sw-code.js')));
const mb=o=>(Object.keys(o).reduce((s,f)=>s+read(f).length,0)/1e6).toFixed(1);console.log('sw.js:',Object.keys(core).length,'files,',mb(core),'MB at once,',mb(data),'MB of roads later');
