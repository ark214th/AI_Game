import test from 'node:test';
import assert from 'node:assert/strict';
import { measure, protectEdges, preventGameScroll, soundBus } from './lifecycle.mjs';

test('rotations preserve aspect ratio and keep all corners inside the safe area', () => {
  for (const [w,h] of [[1024,768],[768,1024],[1600,740],[740,1600],[1024,768]]) {
    const safe={left:44,right:19,top:3,bottom:21};
    const view=measure(w,h,safe,1200,820);
    assert.equal(view.portrait,h>w);
    assert.ok(view.left>=safe.left-0.01 && view.top>=safe.top-0.01);
    assert.ok(view.left+view.width<=w-safe.right+0.01);
    assert.ok(view.top+view.height<=h-safe.bottom+0.01);
    assert.ok(Math.abs(view.width/view.height-1200/820)<1e-6);
  }
});

test('only cancelable edge gestures on the game are prevented', () => {
  function prevented(xs,link=false,cancelable=true){
    let result=false;
    protectEdges({changedTouches:xs.map(clientX=>({clientX})),cancelable,
      target:{closest:()=>link},preventDefault(){result=true}},1024);
    return result;
  }
  assert.ok(prevented([1]));
  assert.ok(prevented([510,1020]));
  assert.ok(!prevented([1],true));
  assert.ok(!prevented([1],false,false));
  assert.ok(!prevented([50,970]));
});

test('block page movement across the playfield and margins, but leave controls alone', () => {
  function prevented(tag, cancelable=true) {
    const target = {closest: selectors => selectors.split(',').includes(tag)};
    let result = false;
    preventGameScroll({target, cancelable, preventDefault(){ result=true }});
    return result;
  }
  assert.ok(prevented('canvas'));
  assert.ok(prevented('body'));
  assert.ok(!prevented('canvas', false));
  for (const tag of ['a','button','input','textarea','select','[contenteditable]']) {
    assert.ok(!prevented(tag));
  }
});

test('leaving twice disconnects playing and future notes once, and blocks new notes until a fresh start', () => {
  let starts=0,suspends=0,disconnected=0;
  const stops=[];
  const ctx={state:'running',resume:async()=>{starts++},suspend:async()=>{suspends++}};
  const bus=soundBus(()=>ctx);
  const gain={connect(){},disconnect(){disconnected++}};
  const source=()=>({connect(){},disconnect(){disconnected++},start(){},stop(when){stops.push(when)}});
  bus.start();bus.start();
  const ended=source();
  bus.note(ended,gain,0,1);
  ended.onended();
  bus.note(source(),gain,1,2);
  bus.note(source(),gain,4,6);
  bus.stop();bus.stop();
  bus.note(source(),gain,6,7);
  assert.equal(bus.active,null);
  assert.deepEqual(stops,[1,2,6,0,0]);
  assert.equal(disconnected,6);
  assert.equal(suspends,1);
  bus.start();
  assert.equal(starts,2);
  assert.equal(bus.active,ctx);
});
