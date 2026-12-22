import test from 'node:test'
import assert from 'node:assert/strict'
import {bindButtons} from './buttons.mjs'

function setup(){
 const listeners={},actions=[]
 const root={defaultView:{PointerEvent:class{}},addEventListener(type,fn){listeners[type]=fn}}
 const input=bindButtons(root,action=>actions.push(action))
 function button(action){
  const classes=new Set()
  return {
   dataset:{do:action},isConnected:true,
   closest(selector){return selector==='[data-do]'?this:null},
   classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)},
   getBoundingClientRect:()=>({left:100,top:14,right:148,bottom:62}),
   setPointerCapture(id){this.captured=id}
  }
 }
 const send=(target,type,props={})=>listeners[type]({target,pointerType:'touch',pointerId:2,button:0,clientX:124,clientY:16,...props})
 return {actions,button,send,input}
}

test('top edge presses fire exactly once with or without a browser click',()=>{
 const {actions,button,send}=setup()
 for(const name of ['menu','map','journal','close','town']){
  const b=button(name)
  send(b,'pointerdown',{pointerType:'mouse'})
  assert.equal(b.captured,2)
  assert.ok(b.classList.contains('pressed'))
  send(b,'pointerup',{pointerType:'mouse'})
  send(b,'click',{detail:1,pointerType:'mouse'})
  assert.ok(!b.classList.contains('pressed'))
  send(b,'pointerdown')
  send(b,'pointerup',{clientY:5})
  assert.deepEqual(actions.splice(0),[name,name])
 }
})
test('secondary touch activates jump and action on contact without releasing another press',()=>{
 const {actions,button,send}=setup()
 const map=button('map')
 send(map,'pointerdown',{pointerId:1})
 for(const name of ['jump','act']){
  const b=button(name)
  send(b,'pointerdown',{isPrimary:false})
  assert.equal(actions.at(-1),name)
  send(b,'pointerup')
  send(b,'click',{detail:1})
 }
 send(map,'pointerup',{pointerId:1})
 assert.deepEqual(actions,['jump','act','map'])
})
test('drag cancels only its own selection, immediate taps and keyboard activation work',()=>{
 const {actions,button,send,input}=setup()
 const tile=button('item:54')
 send(tile,'pointerdown')
 input.cancel(2)
 send(tile,'pointerup')
 send(tile,'click',{detail:1})
 assert.deepEqual(actions,[])
 for(let i=0;i<3;i++){
  send(tile,'pointerdown')
  send(tile,'pointerup')
  send(tile,'click',{detail:1})
 }
 send(tile,'click',{detail:0,pointerType:''})
 assert.deepEqual(actions,Array(4).fill('item:54'))
})
test('scroll cancellation, dragging out, capture loss, reset and removed buttons never activate',()=>{
 const {actions,button,send,input}=setup()
 for(const reason of ['pointercancel','lostpointercapture','pointermove','reset','removed']){
  const b=button('menu')
  send(b,'pointerdown')
  if(reason==='reset')input.reset()
  else if(reason==='removed')b.isConnected=false
  else send(b,reason,{clientY:-15})
  send(b,'pointerup')
  send(b,'click',{detail:1})
  assert.ok(!b.classList.contains('pressed'))
 }
 assert.deepEqual(actions,[])
})
