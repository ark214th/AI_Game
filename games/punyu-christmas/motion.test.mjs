import test from 'node:test';
import assert from 'node:assert/strict';
import {spring, smooth, out, jump, arc, opening, pullDistance} from './motion.mjs';

test('springs settle, and delay or dropped frames do not overshoot end poses',()=>{
 for(const f of [spring, smooth, out]){
  assert.equal(f(-1),0);assert.equal(f(0),0);assert.equal(f(1),1);assert.equal(f(88),1);
 }
 assert.ok(spring(.29)>1);
 assert.equal(jump(.5),1);assert.equal(jump(7),0);
});
test('a flying gift lands at its target and lifts clear of the two endpoints',()=>{
 const f=t=>arc(10,400,30,300,190,t);
 assert.deepEqual(f(-1),[10,400]);assert.deepEqual(f(.5),[20,160]);assert.deepEqual(f(6),[30,300])
});
test('ribbon works in either direction and gift appears after lid starts rising',()=>{
 assert.equal(pullDistance(-105,0),1);assert.equal(pullDistance(0,-200),1);
 assert.equal(pullDistance(21,0),.2);
 assert.equal(opening(-1).show,0);assert.equal(opening(.2).show,0);
 assert.ok(opening(.2).lid>0);assert.equal(opening(.9).lid,1);
 assert.equal(opening(2).dimmer,0);assert.equal(opening(2).show,1);
 assert.equal(opening(2).settle,1);assert.equal(opening(2).flash,0);
});
