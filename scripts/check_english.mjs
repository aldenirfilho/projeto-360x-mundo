// Lightweight DOM contract test for the English scenario explorer and local checklist.
// The test exercises script logic, not browser rendering.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root = fileURLToPath(new URL('../', import.meta.url));
const content=readFileSync(root+'en/index.html','utf8');
const idMap=new Map();
const el=(dataset={})=>({
  dataset,events:{},attrs:{},hidden:true,checked:false,textContent:'',
  setAttribute(k,v){this.attrs[k]=v},
  addEventListener(k,fn){this.events[k]=fn},
  click(){this.events.click?.()},
  remove(){},
});
for(const match of content.matchAll(/\bid="([^"]+)"/g)){assert(!idMap.has(match[1]),'Duplicate id '+match[1]); idMap.set(match[1],el());}
const scenarioNames=['cooperacao','fragmentacao','cascata'];
const scenarios=scenarioNames.map(s=>el({scenario:s}));
const years=['2031','2036','2046'].map(year=>el({year}));
const tasks=[...content.matchAll(/data-task="([^"]+)"/g)].map(m=>({...el({task:m[1]}),parentElement:{textContent:'An action'}}));
assert.equal(tasks.length,5);
let reading=false,exported,downloadName;
const stored=new Map();
const select={'[data-scenario]':scenarios,'[data-year]':years,'[data-task]':tasks};
const document={
 getElementById:id=>idMap.get(id),
 querySelectorAll:q=>select[q]??[],
 documentElement:{classList:{contains:()=>reading,toggle:()=>reading=!reading}},
 createElement:()=>({...el(),click(){downloadName=this.download}}),
 body:{append(){}},
};
vm.runInNewContext(readFileSync(root+'en/futuro.js','utf8'),{
 document,localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},Intl,Date,Blob,
 URL:{createObjectURL:b=>{exported=b;return 'test-url'},revokeObjectURL(){}},setTimeout:f=>f(),
});
const get=k=>idMap.get(k);
for(const id of ['scenario-controls','horizon-controls','export-plan','check-progress'])assert.equal(get(id).hidden,false);
const title=['Cooperation and regeneration','Fragmentation and dependence','Cascading crises'];
const observed=new Set();
for(let i=0;i<scenarios.length;i++){
 scenarios[i].click(); assert.equal(get('scenario-title').textContent,title[i]);
 for(const y of years){y.click(); assert.match(get('horizon-title').textContent,new RegExp('^'+y.dataset.year+' · '));const description=get('horizon-text').textContent;assert(description.length>70);observed.add(description);assert.equal(y.attrs['aria-pressed'],'true');}
}
assert.equal(observed.size,9);
assert.equal(get('scenario-image').src,'../assets/img/novos/mundo-fragmentado.webp');
get('read-toggle').click();assert.equal(reading,true);assert.equal(stored.get('x360-dys'),'1');
tasks[0].checked=true;tasks[0].events.change();assert.equal(get('check-progress').textContent,'1 of 5 actions marked in this browser');
assert.equal(JSON.parse(stored.get('mundo360x-preservacao-checklist-v1'))[tasks[0].dataset.task],true);
get('export-plan').click();assert.equal(downloadName,'World_360X_Checklist.md');
assert.match(await exported.text(),/World 360X · Personal checklist/);assert.match(await exported.text(),/- \[x\] An action/);
console.log('PASS: 9 scenario horizons; reading mode; local checklist; Markdown export.');
