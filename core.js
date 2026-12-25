(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.QueueGarden=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const presets={
    market:{label:'Community market',arrivals:72,service:3,staff:4,duration:120,peak:1.8,variation:'typical',seed:42},
    festival:{label:'Festival entry',arrivals:180,service:1.5,staff:5,duration:120,peak:2.2,variation:'low',seed:42},
    clinic:{label:'Appointment desk',arrivals:30,service:6,staff:4,duration:180,peak:1.5,variation:'high',seed:42},
    library:{label:'Library checkout',arrivals:42,service:2,staff:3,duration:90,peak:1.4,variation:'typical',seed:42}
  };
  const limits={arrivals:[1,300],service:[0.5,30],staff:[1,20],duration:[30,360],peak:[1,3]};
  function validConfig(c){
    if(!c||!['low','typical','high'].includes(c.variation)||!Number.isSafeInteger(c.seed)||c.seed<0||c.seed>2147483647)return false;
    return Object.entries(limits).every(([k,[min,max]])=>typeof c[k]==='number'&&Number.isFinite(c[k])&&c[k]>=min&&c[k]<=max&&(!['staff','duration','arrivals'].includes(k)||Number.isInteger(c[k])));
  }
  function random(seed){
    let a=seed>>>0;
    return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  }
  function exponential(r){return -Math.log(Math.max(1e-12,1-r()));}
  function simulate(c){
    if(!validConfig(c))throw Error('Invalid simulation settings');
    const arrivalRandom=random(c.seed), serviceRandom=random(c.seed^0x9e3779b9);
    const servers=Array(c.staff).fill(0), arrivals=[],starts=[],waits=[],events=[];
    let busy=0, lastEnd=0;
    const cuts=[0,c.duration/3,2*c.duration/3,c.duration];
    const shape={low:9,typical:3,high:1}[c.variation];
    for(let segment=0;segment<3;segment++){
      const rate=c.arrivals*(segment===1?c.peak:1)/60;
      let t=cuts[segment];
      while(true){
        t+=exponential(arrivalRandom)/rate;
        if(t>=cuts[segment+1])break;
        let duration=0;
        for(let j=0;j<shape;j++)duration+=exponential(serviceRandom)*c.service/shape;
        let k=0;
        for(let j=1;j<servers.length;j++)if(servers[j]<servers[k])k=j;
        const start=Math.max(t,servers[k]), end=start+duration, wait=start-t;
        servers[k]=end;lastEnd=Math.max(lastEnd,end);
        busy+=Math.max(0,Math.min(end,c.duration)-Math.min(start,c.duration));
        arrivals.push(t);starts.push(start);waits.push(wait);
        if(wait>0){events.push([t,1],[start,-1]);}
      }
    }
    const sorted=waits.slice().sort((a,b)=>a-b);
    const avg=waits.length?waits.reduce((a,b)=>a+b,0)/waits.length:0;
    const p90=sorted.length?sorted[Math.ceil(sorted.length*.9)-1]:0;
    events.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    let q=0,maxQueue=0;
    for(const e of events){q+=e[1];maxQueue=Math.max(maxQueue,q);}
    const sortedStarts=starts.slice().sort((a,b)=>a-b), points=[];
    let ai=0,si=0;
    for(let t=0;t<=c.duration;t++){
      while(ai<arrivals.length&&arrivals[ai]<=t)ai++;
      while(si<sortedStarts.length&&sortedStarts[si]<=t)si++;
      points.push({time:t,queue:Math.max(0,ai-si)});
    }
    return {count:waits.length,average:avg,p90,maxQueue,utilization:busy/(c.staff*c.duration),points,
      waited:waits.filter(w=>w>0.01).length,lastEnd,load:c.arrivals*(2+c.peak)/3*c.service/(60*c.staff)};
  }
  function validWorkspace(w){
    if(!w||w.version!==1||!validConfig(w.current)||!Array.isArray(w.scenarios)||w.scenarios.length>100)return false;
    const ids=new Set();
    return w.scenarios.every(s=>s&&typeof s.id==='string'&&s.id.length>0&&s.id.length<=100&&!ids.has(s.id)&&ids.add(s.id)&&typeof s.name==='string'&&s.name.trim().length>0&&s.name.length<=80&&validConfig(s.config));
  }
  return {presets,limits,validConfig,simulate,validWorkspace};
});
