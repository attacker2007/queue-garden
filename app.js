(function(){
  'use strict';
  const C=QueueGarden,$=s=>document.querySelector(s),main=$('#main'),dialog=$('#dialog'),dc=$('#dialog-content');
  const key='queue-garden-v1';
  let workspace={version:1,current:{...C.presets.market},scenarios:[]},view='simulator',result,timer;
  try{const saved=JSON.parse(localStorage.getItem(key));if(C.validWorkspace(saved))workspace=saved;}catch(e){}
  const paths={
    people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
    queue:'<path d="M3 5h13a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h13"/>',
    save:'<path d="M4 3h13l4 4v14H3V3Zm3 0v7h10V3M7 21v-7h10v7"/>',
    sliders:'<path d="M3 6h9m4 0h5M3 18h5m4 0h9"/><circle cx="14" cy="6" r="2"/><circle cx="10" cy="18" r="2"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/>',
    shuffle:'<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 4-3 5-6m2-4c2-2 3-2 5-2h3m-4-4 4 4-4 4"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>'
  };
  function icon(n){return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[n]+'</svg>';}
  function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function button(text,action,ic,cls='secondary',extra=''){return '<button type="button" class="btn '+cls+'" data-action="'+action+'" '+extra+'>'+(ic?icon(ic):'')+text+'</button>';}
  function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2700);}
  function persist(){try{localStorage.setItem(key,JSON.stringify(workspace));return true;}catch(e){toast('Browser storage is unavailable. Export a backup to keep your work.');return false;}}
  function uid(){return typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);}
  function fmt(n){return n<1?n.toFixed(1):n<100?n.toFixed(1):Math.round(n).toLocaleString();}
  function pct(n){return Math.round(n*100)+'%';}
  const art='<svg viewBox="0 0 380 220" role="img" aria-label="Illustration of people moving through an event queue"><g stroke="#7056a7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 181h343" fill="none" stroke-width="2"/><path d="M32 153h157c18 0 24-10 24-20s-9-18-24-18H87c-17 0-26-10-26-21s10-21 26-21h153" stroke="#ad98d6" stroke-width="22" fill="none"/><path d="M32 153h157c18 0 24-10 24-20s-9-18-24-18H87c-17 0-26-10-26-21s10-21 26-21h153" stroke="#f5efff" stroke-width="3" stroke-dasharray="3 7" fill="none"/><g fill="#f5c774" stroke-width="2"><path d="M246 83h84v77h-84z"/><path d="m239 83 12-25h76l12 25Z"/><path d="M254 89h68v27h-68z" fill="#f9e4ac"/><path d="M258 123h60v37h-60z" fill="#eab166"/><path d="M278 160v-27h20v27" fill="#f4d496"/><path d="M245 83h85m-71-25-5 25m25-25-2 25m23-25 2 25m15-25 7 25" fill="none"/></g><g stroke-width="2.3"><g transform="translate(43 121)"><circle cx="0" cy="0" r="7" fill="#f3c575"/><path d="M-9 22v-8c0-12 18-12 18 0v8" fill="#8c75c7"/></g><g transform="translate(94 121)"><circle cx="0" cy="0" r="7" fill="#edb987"/><path d="M-9 22v-8c0-12 18-12 18 0v8" fill="#b49cdb"/></g><g transform="translate(145 121)"><circle cx="0" cy="0" r="7" fill="#f3c575"/><path d="M-9 22v-8c0-12 18-12 18 0v8" fill="#8c75c7"/></g><g transform="translate(102 44)"><circle cx="0" cy="0" r="7" fill="#edb987"/><path d="M-9 22v-8c0-12 18-12 18 0v8" fill="#b49cdb"/></g><g transform="translate(154 44)"><circle cx="0" cy="0" r="7" fill="#f3c575"/><path d="M-9 22v-8c0-12 18-12 18 0v8" fill="#8c75c7"/></g><g transform="translate(205 44)"><circle cx="0" cy="0" r="7" fill="#edb987"/><path d="M-9 22v-8c0-12 18-12 18 0v8" fill="#b49cdb"/></g></g><g fill="none" stroke="#8c75c7" stroke-width="2"><path d="M21 76h12m-6-6v12m320-41h12m-6-6v12M35 43l5 4m-3-13 6 2"/><circle cx="230" cy="25" r="3"/></g></g></svg>';
  function metric(label,value,note,ic){return '<div class="metric"><div><div class="metric-label">'+label+'</div><div class="metric-value">'+value+'</div><div class="metric-note">'+note+'</div></div><div class="metric-icon">'+icon(ic)+'</div></div>';}
  function metrics(){
    return metric('Average wait',fmt(result.average)+' min','Across all arrivals','clock')+
      metric('Peak queue',result.maxQueue.toLocaleString(),'People waiting at once','queue')+
      metric('Staff utilization',pct(result.utilization),'During arrival window','people');
  }
  function niceMax(n){if(n<=4)return 4;const p=Math.pow(10,Math.floor(Math.log10(n)));return Math.ceil(n/(p/2))*(p/2);}
  function chart(){
    const W=680,H=290,L=51,R=17,T=18,B=42,plotW=W-L-R,plotH=H-T-B, ymax=niceMax(Math.max(...result.points.map(p=>p.queue)));
    const x=t=>L+t/workspace.current.duration*plotW,y=q=>T+plotH-q/ymax*plotH;
    const line=result.points.map((p,i)=>(i?'L':'M')+x(p.time).toFixed(2)+' '+y(p.queue).toFixed(2)).join(' ');
    const area=line+' L'+x(workspace.current.duration)+' '+y(0)+' L'+L+' '+y(0)+' Z';
    let grid='';
    for(let i=0;i<=4;i++){const val=ymax*i/4,yy=y(val);grid+='<path d="M'+L+' '+yy+'H'+(W-R)+'" stroke="#e4e0ea" stroke-dasharray="4 4"/><text x="'+(L-10)+'" y="'+(yy+4)+'" text-anchor="end">'+Number(val.toFixed(1))+'</text>';}
    for(let i=0;i<=4;i++){const t=workspace.current.duration*i/4;grid+='<text x="'+x(t)+'" y="'+(H-14)+'" text-anchor="middle">'+Number(t.toFixed(1))+'m</text>';}
    return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Queue length over '+workspace.current.duration+' minutes. Peak '+result.maxQueue+' people."><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9b83e2" stop-opacity=".47"/><stop offset="100%" stop-color="#cbbcf2" stop-opacity=".07"/></linearGradient></defs>'+grid+'<path d="'+area+'" fill="url(#fill)"/><path d="'+line+'" fill="none" stroke="#5944a8" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M'+L+' '+T+'V'+(H-B)+'H'+(W-R)+'" fill="none" stroke="#bcb5cb"/></svg>';
  }
  function note(){
    const r=result,c=workspace.current;
    const text=r.load>=1?'Average demand exceeds service capacity. Try adding staff or shortening service time.':r.load*c.peak*3/(2+c.peak)>1?'The busy middle period exceeds capacity. Consider extra staff for the rush.':'Average demand is within capacity. Random bursts can still create a queue.';
    return icon('info')+'<p>'+text+' The 90th percentile wait is '+fmt(r.p90)+' min.</p>';
  }
  function range(k,label,min,max,step,unit,hint){
    return '<div class="control"><div class="control-top"><label for="range-'+k+'">'+label+'</label><span class="value" id="value-'+k+'">'+workspace.current[k]+unit+'</span></div><input id="range-'+k+'" data-range="'+k+'" data-unit="'+unit+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+workspace.current[k]+'"><p class="muted">'+hint+'</p></div>';
  }
  function presetName(){
    const c=workspace.current;
    return Object.keys(C.presets).find(k=>['arrivals','service','staff','duration','peak','variation'].every(p=>C.presets[k][p]===c[p]))||'custom';
  }
  function controls(){
    const c=workspace.current;
    return '<div class="controls"><label class="field">Starting preset<select id="preset"><option value="custom">Custom settings</option>'+Object.entries(C.presets).map(([k,v])=>'<option value="'+k+'">'+v.label+'</option>').join('')+'</select></label>'+
      range('arrivals','Arrivals per hour',1,300,1,' / hr','Base arrival rate outside the rush.')+
      range('service','Service time',0.5,30,0.5,' min','Average time per customer.')+
      range('staff','Staff stations',1,20,1,'','One customer per station.')+
      range('peak','Rush multiplier',1,3,0.1,'×','Applies during the middle third.')+
      range('duration','Arrival window',30,360,5,' min','Arrivals stop after this period.')+
      '<label class="field">Service variability<select id="variation">'+['low','typical','high'].map(v=>'<option value="'+v+'" '+(v===c.variation?'selected':'')+'>'+v[0].toUpperCase()+v.slice(1)+'</option>').join('')+'</select></label>'+
      '<div class="divider"></div><div class="control-row">'+button('Save scenario','save','save','primary')+button('New run','rerun','shuffle')+'</div><p class="muted" id="seed">Simulation seed '+c.seed+'</p></div>';
  }
  function simulator(){
    main.innerHTML='<section class="hero"><div class="hero-copy"><div class="eyebrow">Event planning sandbox</div><h1>Design a better queue.</h1><p>Explore the trade-offs between arrivals, staffing and service time before the crowd shows up.</p></div><div class="hero-art">'+art+'</div><span class="hero-stamp">FIG. 01 · THE EVENT FLOW</span></section>'+
      '<section class="metrics" id="metrics" aria-label="Simulation results">'+metrics()+'</section>'+
      '<div class="dashboard"><section class="panel"><div class="panel-head"><div><div class="kicker">01 · Live simulation</div><h2>Queue over time</h2><p class="muted">'+result.count.toLocaleString()+' simulated arrivals in the window</p></div></div><div class="chart-wrap" id="chart">'+chart()+'</div><div class="legend"><i></i>People waiting</div><div class="chart-note" id="note">'+note()+'</div></section>'+
      '<section class="panel"><div class="panel-head"><div><div class="kicker">02 · Parameters</div><h2>Control room</h2></div></div>'+controls()+'</section></div>';
    $('#preset').value=presetName();
  }
  function refresh(){
    result=C.simulate(workspace.current);persist();
    if(view!=='simulator')return;
    $('#metrics').innerHTML=metrics();$('#chart').innerHTML=chart();$('#note').innerHTML=note();
    $('.dashboard .panel-head p') && ($('.dashboard .panel-head p').textContent=result.count.toLocaleString()+' simulated arrivals in the window');
    $('#preset').value=presetName();$('#seed').textContent='Simulation seed '+workspace.current.seed;
  }
  function scenarios(){
    main.innerHTML='<div class="page-heading"><div><div class="kicker">Workspace library</div><h1 class="page-title">Scenarios</h1><p class="muted">Save and compare staffing plans using their original simulation settings.</p></div><div class="control-row">'+button('Export','export','download')+button('Import','import')+button('Save current','save','save','primary')+'</div></div>'+
      (workspace.scenarios.length?'<div class="scenario-list">'+workspace.scenarios.map(s=>{
        const r=C.simulate(s.config),c=s.config;
        return '<article class="panel scenario"><div class="kicker">Saved scenario</div><h2>'+esc(s.name)+'</h2><div class="scenario-stats"><span><strong>'+fmt(r.average)+' min</strong> avg wait</span><span><strong>'+r.maxQueue+'</strong> peak queue</span><span><strong>'+pct(r.utilization)+'</strong> utilized</span></div><p class="muted">'+c.staff+' stations · '+c.arrivals+' arrivals/hr · '+c.service+' min service · seed '+c.seed+'</p><div class="control-row">'+button('Load','load','arrow','primary','data-id="'+esc(s.id)+'"')+button('Remove','remove',null,'danger','data-id="'+esc(s.id)+'"')+'</div></article>';
      }).join('')+'</div>':'<section class="panel empty">No saved scenarios yet. Adjust the simulator, then save a scenario to compare it here.</section>');
  }
  function guide(){
    main.innerHTML='<div class="page-heading"><div><div class="kicker">Field manual</div><h1 class="page-title">How it works</h1><p class="muted">A compact guide to the model and its limits.</p></div></div><div class="guide">'+
      [['Start with a preset','Choose a starting preset, then move the sliders to reflect your event. Save a scenario before changing staffing so you can compare the results.'],['Arrival model','People arrive randomly at a Poisson rate. The middle third of the arrival window uses the base rate multiplied by the rush multiplier. The queue begins empty.'],['Service model','A single first-in, first-out queue feeds identical parallel stations. Service times follow a gamma distribution with the chosen mean and variability. Stations stay open until everyone is served.'],['Reading the results','Average wait measures time before service starts. Peak queue counts people waiting, excluding those in service. Utilization measures busy station time during the arrival window. The chart samples each minute.'],['Compare carefully','The seed makes each run reproducible. Use New run to explore random variation. A single run is an estimate, and real events may include breaks, priority lanes, no-shows or changing service times.'],['Your data','Settings and saved scenarios stay in this browser. Export a JSON backup from Scenarios to move them to another device. Import replaces the current workspace after confirmation.']].map(([h,p])=>'<article class="panel"><h2>'+h+'</h2><p>'+p+'</p></article>').join('')+'</div>';
  }
  function render(){
    document.querySelectorAll('.nav').forEach(b=>{b.classList.toggle('active',b.dataset.view===view);if(b.dataset.view===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    result=C.simulate(workspace.current);
    ({simulator,scenarios,guide})[view]();
  }
  function go(v){if(!['simulator','scenarios','guide'].includes(v))return;view=v;location.hash=v;render();window.scrollTo(0,0);}
  function modal(title,body){dc.innerHTML='<div class="dialog-head"><h2>'+esc(title)+'</h2><button class="icon-btn" data-action="close" aria-label="Close dialog">'+icon('close')+'</button></div>'+body;if(!dialog.open)dialog.showModal();}
  function saveModal(){modal('Save a scenario','<form id="save-form"><label class="field">Scenario name<input name="name" maxlength="80" required placeholder="e.g. Saturday rush" autofocus></label><div class="actions"><button class="btn primary" type="submit">Save scenario</button></div></form>');}
  let pending=null;
  function confirmModal(title,text,action,id=''){modal(title,'<p class="muted">'+esc(text)+'</p><div class="actions">'+button('Cancel','close')+button('Confirm',action,null,'danger','data-id="'+esc(id)+'"')+'</div>');}
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.view){go(b.dataset.view);return;}
    const id=b.dataset.id;
    switch(b.dataset.action){
      case 'close':dialog.close();break;
      case 'save':saveModal();break;
      case 'rerun':workspace.current.seed=(workspace.current.seed+1)%2147483648;refresh();toast('New simulation run');break;
      case 'load':{const s=workspace.scenarios.find(s=>s.id===id);if(s){workspace.current={...s.config};persist();go('simulator');toast('Scenario loaded');}break;}
      case 'remove':confirmModal('Remove scenario?','This removes the saved scenario from this browser.','confirm-remove',id);break;
      case 'confirm-remove':workspace.scenarios=workspace.scenarios.filter(s=>s.id!==id);persist();dialog.close();render();toast('Scenario removed');break;
      case 'export':{const url=URL.createObjectURL(new Blob([JSON.stringify(workspace,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='queue-garden-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Backup exported');break;}
      case 'import':$('#import-file').click();break;
      case 'confirm-import':if(pending){workspace=pending;pending=null;persist();dialog.close();render();toast('Backup imported');}break;
    }
  });
  document.addEventListener('input',e=>{
    const k=e.target.dataset.range;if(!k)return;
    workspace.current[k]=Number(e.target.value);$('#value-'+k).textContent=e.target.value+e.target.dataset.unit;refresh();
  });
  document.addEventListener('change',e=>{
    if(e.target.id==='preset'&&C.presets[e.target.value]){workspace.current={...C.presets[e.target.value]};persist();render();toast('Preset applied');}
    if(e.target.id==='variation'){workspace.current.variation=e.target.value;refresh();}
  });
  document.addEventListener('submit',e=>{
    if(e.target.id!=='save-form')return;e.preventDefault();
    const name=String(new FormData(e.target).get('name')).trim();if(!name)return;
    if(workspace.scenarios.length>=100){toast('Scenario limit reached');return;}
    workspace.scenarios.push({id:uid(),name,config:{...workspace.current}});persist();dialog.close();toast('Scenario saved');if(view==='scenarios')render();
  });
  $('#import-file').addEventListener('change',async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    try{if(f.size>1000000)throw Error();const w=JSON.parse(await f.text());if(!C.validWorkspace(w))throw Error();
      pending={version:1,current:{...w.current},scenarios:w.scenarios.map(s=>({id:s.id,name:s.name,config:{...s.config}}))};
      confirmModal('Replace workspace?','Importing replaces current settings and saved scenarios.','confirm-import');
    }catch(err){toast('Invalid backup. Choose a Queue Garden JSON export.');}
  });
  function fromHash(){const v=location.hash.slice(1);if(['simulator','scenarios','guide'].includes(v)){view=v;render();}}
  window.addEventListener('hashchange',fromHash);fromHash();render();
})();
