'use strict';
(() => {
const scenarios={
  "cooperacao": {
    "title": "合作与再生",
    "image": "sobral-resiliente",
    "alt": "半干旱地区城市的艺术构想，包含遮阴设施、分布式能源与社区生活。",
    "description": "如果机构、社区与技术能够透明且持续地协作，技术进步就可能促进关怀、教育和生态恢复。",
    "conditions": "持续投资、公众参与、人工智能的人为审查，以及根据结果跟踪适应措施。",
    "signals": "已测试的应急方案、可获取的知识、可质疑的决策以及经验证的生态恢复。",
    "response": "以教育、联结和关怀为宗旨的开放学院及守护阵线，不集中权力。",
    "years": {
      "2031": [
        "建设与测试",
        "在这一情景下，最早的地方小组可以测试数字自主性工作坊、档案保护与连续性流程。应以测试和记录而非公告证明进展。"
      ],
      "2036": [
        "联结有效的实践",
        "如果试点产生实际成效，并且持续获得资源与治理支持，社区便可以共享资料库、培训与连续性实践。合作需要保留地方差异及各自的责任。"
      ],
      "2046": [
        "在保持自由的同时再生",
        "文学叙事中的未来：技术接受人类治理，记忆可被获取，生态系统逐步恢复的文明。这样的可能性取决于一系列持续的选择，并非必然结局。"
      ]
    }
  },
  "fragmentacao": {
    "title": "分裂与依赖",
    "image": "mundo-fragmentado",
    "alt": "虚构的未来城市，数字网络分裂，人们在不均衡的基础设施中相互合作。",
    "description": "若服务与知识依赖于少数彼此不兼容的系统，切换平台、学习和质疑决策的自由就可能出现不平等分配。",
    "conditions": "基础设施集中、依赖供应商、互操作性不足，以及缺少替代方案。",
    "signals": "文件导出受阻、决策缺少人为复核、关键服务缺乏经测试的替代方案。",
    "response": "建立互操作性桥梁、独立图书馆与线下服务，并确保真正的退出权。",
    "years": {
      "2031": [
        "识别依赖关系",
        "建议通过演练梳理依赖同一供应商的文件、服务与决策。真正值得警惕的是缺少经测试的替代方案，而非技术本身的存在。"
      ],
      "2036": [
        "恢复选择能力",
        "如果集中化持续加剧，批判性教育、开放标准与人为复核将更为重要。虚构中的Realmetaverso网络将作为不同系统和世代之间的桥梁。"
      ],
      "2046": [
        "重新开放数字堡垒",
        "文学叙事中的未来：“数字堡垒”象征着人们已失去选择控制权的社会。虚构任务是恢复自主性及人际联结，而非对抗特定人群或拒绝一切技术。"
      ]
    }
  },
  "cascata": {
    "title": "级联危机",
    "image": "mundo-fragmentado",
    "alt": "未来城市面临酷热、不均衡基础设施以及社会合作的概念艺术图；并非真实危机记录。",
    "description": "若预防与协调失效，高温、水、能源或信息冲击可能相互强化并导致服务中断。影响程度取决于各地的脆弱性与应对能力。",
    "conditions": "暴露于冲击、维护不足、缺乏经测试的冗余依赖安排，以及脆弱的通信系统。",
    "signals": "多项故障同时发生、服务恢复困难、团队缺乏演练计划，以及尚未梳理的关键依赖关系。",
    "response": "协调公民关怀、制定应急方案、恢复服务，并与有明确责任的主管机构和团队重建信任。",
    "years": {
      "2031": [
        "识别薄弱环节",
        "模拟能源或通信中断，可暴露被忽视的依赖关系。医疗服务中的任何演练都必须经过授权、做好计划，并保障照护安全。"
      ],
      "2036": [
        "防止单一故障扩散",
        "若风险加剧而适应措施不足，一项故障可能引发其他问题。建议测试恢复及通信能力、复核供应商，并记录尚无替代方案的依赖项。"
      ],
      "2046": [
        "有尊严地重建",
        "文学叙事中的未来包含本可避免的损失与艰难的重建，但并非不可避免的灭绝。Realmetaverso构想用于接纳和铭记的公民空间；实体落实需具备资源、工程能力与治理。"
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
function storageWarning(){const el=document.getElementById('storage-note');if(el){el.hidden=false;el.textContent='浏览器未允许保存，本次勾选仅在当前会话中有效。您可以下载清单。';}}
try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const t of tasks)t.checked=saved[t.dataset.task]===true;}catch(e){storageWarning();}
function progress(){setText('check-progress','本浏览器已勾选'+tasks.filter(t=>t.checked).length+'项，共'+tasks.length+'项');}
tasks.forEach(t=>t.addEventListener('change',()=>{progress();try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(tasks.map(t=>[t.dataset.task,t.checked]))));}catch(e){storageWarning();}}));progress();
document.getElementById('export-plan')?.addEventListener('click',()=>{const date=new Intl.DateTimeFormat('zh-CN',{timeZone:'America/Fortaleza'}).format(new Date());const content='# 世界360X · 个人行动清单\n\n导出日期：'+date+'.\n本浏览器中的自报勾选记录，不能证明机构已实施行动。\n\n'+tasks.map(t=>'- ['+(t.checked?'x':' ')+'] '+t.parentElement.textContent.trim().replace(/\s+/g,' ')).join('\n')+'\n\n下一步行动： ____________________\n观察结果： ____________________\n';const url=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='World_360X_zh_Checklist.md';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
})();
