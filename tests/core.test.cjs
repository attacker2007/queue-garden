const test=require('node:test');
const assert=require('node:assert/strict');
const C=require('../core.js');

test('all presets are valid and reproducible',()=>{
  for(const c of Object.values(C.presets)){
    assert.equal(C.validConfig(c),true);
    assert.deepEqual(C.simulate(c),C.simulate(c));
  }
});
test('simulation respects metric bounds and sampling window',()=>{
  const c=C.presets.market,r=C.simulate(c);
  assert.ok(r.count>0);
  assert.ok(r.average>=0&&r.p90>=0&&r.maxQueue>=0);
  assert.ok(r.utilization>=0&&r.utilization<=1.0000001);
  assert.equal(r.points.length,c.duration+1);
  assert.equal(r.points[0].queue,0);
  assert.equal(r.points.at(-1).time,c.duration);
  assert.ok(r.points.every(p=>p.queue>=0&&p.queue<=r.maxQueue));
});
test('more stations reduce waiting for the same arrivals and service draws',()=>{
  const c={...C.presets.market,staff:2};
  const a=C.simulate(c),b=C.simulate({...c,staff:8});
  assert.equal(a.count,b.count);
  assert.ok(b.average<a.average);
  assert.ok(b.maxQueue<a.maxQueue);
});
test('seed changes the run and overloaded systems still drain',()=>{
  const c={...C.presets.market,arrivals:300,service:30,staff:1};
  const a=C.simulate(c),b=C.simulate({...c,seed:43});
  assert.notDeepEqual(a.points,b.points);
  assert.ok(a.lastEnd>c.duration);
  assert.ok(a.load>1);
});
test('rejects invalid settings and malformed workspaces',()=>{
  assert.equal(C.validConfig({...C.presets.market,staff:0}),false);
  assert.equal(C.validConfig({...C.presets.market,service:NaN}),false);
  assert.throws(()=>C.simulate({...C.presets.market,duration:-1}));
  const w={version:1,current:C.presets.market,scenarios:[]};
  assert.equal(C.validWorkspace(w),true);
  assert.equal(C.validWorkspace({...w,scenarios:[{id:'a',name:'Test',config:w.current},{id:'a',name:'Other',config:w.current}]}),false);
  assert.equal(C.validWorkspace({...w,scenarios:[{id:'a',name:'',config:w.current}]}),false);
});
