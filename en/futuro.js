'use strict';
(() => {
const scenarios={
  "cooperacao": {
    "title": "Cooperation and regeneration",
    "image": "sobral-resiliente",
    "alt": "Artistic vision of a city in a semiarid region with shade, distributed energy and community life.",
    "description": "If institutions, communities and technology work together transparently and continuously, technical gains may support care, education and environmental recovery.",
    "conditions": "Sustained investment, civic participation, human review of AI and adaptation monitored through outcomes.",
    "signals": "Tested contingencies, accessible knowledge, contestable decisions and verified environmental recovery.",
    "response": "Open Academies and Preservation Fronts that teach, connect and care without concentrating power.",
    "years": {
      "2031": [
        "build and test",
        "In this scenario, the first local groups could test digital-autonomy workshops, archive preservation and continuity procedures. Progress would be demonstrated through tests and records, not announcements."
      ],
      "2036": [
        "connect what worked",
        "If pilots produce results and maintain resources and governance, communities could share collections, training and continuity practices. Cooperation would need to preserve local distinctions and responsibilities."
      ],
      "2046": [
        "regenerate without losing freedom",
        "Narrative horizon: a civilization with technology under human governance, accessible memory and recovering ecosystems. Its possibility depends on sustained choices; it is not a guaranteed outcome."
      ]
    }
  },
  "fragmentacao": {
    "title": "Fragmentation and dependence",
    "image": "mundo-fragmentado",
    "alt": "Imagined futuristic city with fragmented digital networks and people cooperating amid unequal infrastructure.",
    "description": "If services and knowledge depend on a few incompatible systems, freedom to switch platforms, learn and contest decisions may become unevenly distributed.",
    "conditions": "Concentration of infrastructure, supplier dependence, low interoperability and insufficient alternatives.",
    "signals": "Barriers to exporting files, decisions without human review and essential services without a tested alternative.",
    "response": "Interoperability bridges, independent libraries, in-person services and a genuine right to exit.",
    "years": {
      "2031": [
        "recognize dependencies",
        "The exercise proposes mapping files, services and decisions that depend on one provider. The relevant warning is the absence of a tested alternative, not simply the presence of technology."
      ],
      "2036": [
        "recover the ability to choose",
        "If concentration persists, critical education, open standards and human review would become even more important. The imaginary Realmetaverso network would serve as a bridge between systems and generations."
      ],
      "2046": [
        "reopen the Digital Fortress",
        "Literary horizon: the Digital Fortress symbolizes a society in which people have lost control of their choices. The fictional mission is to restore autonomy and connections, without fighting people or rejecting all technology."
      ]
    }
  },
  "cascata": {
    "title": "Cascading crises",
    "image": "mundo-fragmentado",
    "alt": "Concept art of a futuristic city under heat, with unequal infrastructure and civic cooperation; not a record of a real crisis.",
    "description": "If prevention and coordination fail, shocks involving heat, water, energy or information could reinforce one another and interrupt services. Impacts would depend on each territory's vulnerability and response capacity.",
    "conditions": "Exposure to shocks, insufficient maintenance, dependencies without tested redundancy and fragile communications.",
    "signals": "Simultaneous failures, difficulty restoring services, teams without practiced plans and unmapped critical dependencies.",
    "response": "Coordinated civic care, contingency planning, restoration of services and rebuilding trust with accountable authorities and teams.",
    "years": {
      "2031": [
        "identify weak points",
        "A simulated energy or communications disruption can reveal overlooked dependencies. Any exercise in a health service requires authorization, planning and protection of care."
      ],
      "2036": [
        "prevent one failure from multiplying",
        "If risks grow without adaptation, a failure could aggravate others. The proposal is to test recovery and communication, review suppliers and record what still lacks an alternative."
      ],
      "2046": [
        "rebuild with dignity",
        "A narrative horizon of avoidable losses and difficult reconstruction, without inevitable extinction. Realmetaverso imagines civic spaces for welcome and remembrance; physical implementation would require resources, engineering and governance."
      ]
    }
  }
};
let selected='cooperacao',year='2031';
const setText=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value;};
function render(){const s=scenarios[selected];setText('scenario-title',s.title);setText('scenario-description',s.description);setText('scenario-conditions',s.conditions);setText('scenario-signals',s.signals);setText('scenario-response',s.response);const img=document.getElementById('scenario-image');if(img){img.src='../assets/img/novos/'+s.image+'.webp';img.srcset='../assets/img/novos/'+s.image+'-768.webp 768w, ../assets/img/novos/'+s.image+'-1280.webp 1280w, ../assets/img/novos/'+s.image+'.webp 1672w';img.alt=s.alt;}setText('horizon-title',year+' · '+s.years[year][0]);setText('horizon-text',s.years[year][1]);document.querySelectorAll('[data-scenario]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scenario===selected)));document.querySelectorAll('[data-year]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.year===year)));}
document.querySelectorAll('[data-scenario]').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.scenario;render();}));document.querySelectorAll('[data-year]').forEach(b=>b.addEventListener('click',()=>{year=b.dataset.year;render();}));
for(const id of ['scenario-controls','horizon-controls','export-plan','check-progress']){const el=document.getElementById(id);if(el)el.hidden=false;}
const toggle=document.getElementById('read-toggle');if(toggle){toggle.setAttribute('aria-pressed',String(document.documentElement.classList.contains('x-dys')));toggle.addEventListener('click',()=>{const on=document.documentElement.classList.toggle('x-dys');toggle.setAttribute('aria-pressed',String(on));try{localStorage.setItem('x360-dys',on?'1':'0');}catch(e){}});}
const tasks=[...document.querySelectorAll('[data-task]')],key='mundo360x-preservacao-checklist-v1';
function storageWarning(){const el=document.getElementById('storage-note');if(el){el.hidden=false;el.textContent='Your marks are available only in this session: the browser did not allow saving. You can download the checklist.';}}
try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const t of tasks)t.checked=saved[t.dataset.task]===true;}catch(e){storageWarning();}
function progress(){setText('check-progress',tasks.filter(t=>t.checked).length+' of '+tasks.length+' actions marked in this browser');}
tasks.forEach(t=>t.addEventListener('change',()=>{progress();try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(tasks.map(t=>[t.dataset.task,t.checked]))));}catch(e){storageWarning();}}));progress();
document.getElementById('export-plan')?.addEventListener('click',()=>{const date=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Fortaleza'}).format(new Date());const content='# World 360X · Personal checklist\n\nExported on '+date+'.\nSelf-reported marks from this browser; they do not demonstrate institutional execution.\n\n'+tasks.map(t=>'- ['+(t.checked?'x':' ')+'] '+t.parentElement.textContent.trim().replace(/\s+/g,' ')).join('\n')+'\n\nNext action: ____________________\nObserved result: ____________________\n';const url=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='World_360X_Checklist.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
})();
