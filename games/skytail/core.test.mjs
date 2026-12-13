import test from 'node:test'
import assert from 'node:assert/strict'
import {Run,level,need,newSave,settle,claim,buy,prices,dress,order} from './core.mjs'
function advance(r,seconds){
  for(let i=0;i<seconds*100&&!r.dead;i++)r.tick(.01)
}
test('interactive lesson waits for input, including a mistaken gesture, then hands off to regular play',()=>{
  const r=new Run(newSave(),67,'',true)
  advance(r,4);assert.equal(r.hint,'up')
  const d=r.d;r.act('down');advance(r,2);assert.equal(r.d,d)
  r.act('up');advance(r,3);assert.equal(r.hint,'down')
  r.act('down');advance(r,3);assert.equal(r.hint,'left')
  r.act('left');advance(r,1.45)
  assert.ok(r.d>105);assert.equal(r.guide,false);assert.equal(r.hp,2)
  assert.ok(r.coins>=20);assert.equal(r.clear,2)
})
test('failure, retry, deposit only once, upgrade and save',()=>{
  const s=newSave(),r=new Run(s,100)
  advance(r,8);assert.ok(r.dead);assert.equal(r.cause,'S')
  assert.equal(r.hp,0);const p=settle(s,r)
  assert.deepEqual(settle(s,r),p);assert.equal(s.runs,1)
  const fresh=new Run(s,7);assert.equal(fresh.hp,2);assert.equal(fresh.d,0)
  assert.equal(buy(s,0),false)
  s.cash=prices[0];assert.ok(buy(s,0))
  assert.equal(new Run(JSON.parse(JSON.stringify(s)),2).up[0],1)
})
test('every generated obstacle row has a reachable path (32 courses, over 4000 rows)',()=>{
  for(let seed=0;seed<32;seed++){
    const r=new Run(newSave(),seed)
    let x=0,d=0
    for(let i=0;i<135;i++){
      if(i>0)r.row()
      const obs=r.objects.filter(o=>o.k.length===1&&o.d>d+.1)
      const pos=obs[0].d
      const guide=r.objects.find(o=>o.k==='coin'&&Math.abs(o.d-pos+2.8)<.1)
      assert.ok(Math.abs(guide.x-x)<=1)
      assert.ok(pos-d>=19.4)
      assert.ok(!obs.some(o=>o.k==='X'&&o.d===pos&&o.x===guide.x))
      d=pos;x=guide.x
    }
  }
})
test('initial and fully trained players can follow the indicated routes at maximum speed',()=>{
  for(const trained of [false,true])for(let seed=1;seed<=5;seed++){
    const s=newSave()
    if(trained){s.up.fill(10);s.xp=need(50)}
    const r=new Run(s,seed)
    let last=-1
    while(!r.dead&&r.d<3200){
      const o=r.objects.find(o=>o.k.length===1&&o.d>r.d&&o.d!==last)
      if(o&&!r.flight&&o.d-r.d<.52*r.v){
        const guide=r.objects.find(a=>a.k==='coin'&&Math.abs(a.d-o.d-2.8)<.05)
        if(guide){
          while(guide.x!==r.target)r.act(guide.x<r.target?'left':'right')
          const b=r.objects.find(a=>a.d===o.d&&a.x===guide.x&&a.k.length===1)
          if(b)r.act(b.k==='S'?'down':'up')
          last=o.d
        }
      }
      r.tick(.01)
      if(r.stun>0)assert.fail('unexpected hit at '+r.d)
    }
    assert.ok(!r.dead&&r.fly>0)
  }
})
test('three letters start flight, rings pay combo bonus, and landing grants protection',()=>{
  const r=new Run(newSave(),25)
  for(let i=0;i<3;i++)r.take({k:'letter'})
  assert.equal(r.flight,5);assert.equal(r.charge,0)
  r.take({k:'ring'});r.take({k:'ring'});assert.equal(r.coins,7)
  advance(r,5.1);assert.equal(r.y,0);assert.ok(r.inv>0);assert.equal(r.hp,2)
})
test('daily route ignores upgrades and only pays the 500m bonus once',()=>{
  const s=newSave();s.up.fill(8);s.xp=need(30)
  const run=()=>new Run(s,20261212,'20261212')
  const a=run(),b=run()
  assert.equal(a.hp,2);assert.equal(a.charge,0);assert.equal(a.lv,1)
  assert.deepEqual(a.objects,b.objects)
  a.d=561;b.d=529
  assert.equal(settle(s,a).bonus,150);assert.equal(settle(s,b).bonus,0)
  assert.equal(s.record,561);assert.equal(s.best,0)
})
test('growth unlocks mid-air jump, hearts, starting letter, and wardrobe',()=>{
  const s=newSave();s.cash=100000
  assert.equal(dress(s,3),false)
  s.xp=need(12);const r=new Run(s,2)
  assert.equal(level(s.xp),12);assert.equal(r.hp,3);assert.equal(r.charge,1)
  r.act('up');advance(r,.36);r.act('up');advance(r,.24)
  assert.ok(r.y>2.8)
  assert.ok(dress(s,3));assert.equal(s.cash,99550);dress(s,3);assert.equal(s.cash,99550)
  for(let i=0;i<10;i++)assert.ok(buy(s,1))
  assert.equal(buy(s,1),false)
  s.total=300;assert.ok(claim(s,0));assert.ok(!claim(s,0))
  assert.equal(order(s,0).goal,850)
})
test('last-second dodges pay only once per row and reset on impact',()=>{
  const r=new Run(newSave(),8)
  advance(r,2.49);r.act('up');advance(r,.3)
  assert.equal(r.perfect,1);assert.equal(r.chain,1)
  advance(r,2.4)
  assert.equal(r.hp,1);assert.equal(r.chain,0);assert.equal(r.maxChain,1)
})
test('distance unlocks, spaced deliveries and ground rewards',()=>{
  const r=new Run(newSave(),47)
  while(r.n<120)r.row()
  const letters=r.objects.filter(o=>o.k==='letter')
  assert.ok(letters.length>=15&&letters.length<=20)
  for(const [k,d] of [['spring',225],['cart',450],['tunnel',900],['relay',1350]]){
    const first=r.objects.find(o=>o.feature===k)
    assert.ok(first.d>=d&&first.d<d+35)
  }
  r.take({k:'rich'});r.take({k:'coin'});r.take({k:'gem'})
  assert.equal(r.coins,14)
  r.take({k:'guard'});advance(r,3)
  assert.equal(r.guard,false);assert.equal(r.hp,2)
})
