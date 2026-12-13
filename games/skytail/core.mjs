export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export const zones=['風車の丘','サンセット港','星降る街','桜の空庭']
export const zone=d=>Math.floor(d/450)%4
export const lane=2.45
export function random(seed){
  let n=seed|0
  return ()=>{n=(Math.imul(1664525,n)+1013904223)|0;return (n>>>0)/4294967296}
}
export const wardrobe=[
  ['そよかぜ',1,0,0x0aded2,0x193170,0xff8622],
  ['いちごミルク',2,100,0xff477c,0x962558,0xffb062],
  ['月夜の銀ぎつね',4,280,0x38caff,0x40348a,0xdce8ff],
  ['若葉のたより',6,450,0xa0eb38,0x006a6c,0xf88731],
  ['夕焼けハンター',9,700,0xff512e,0x301d42,0x735165],
  ['星空のつばさ',13,1200,0xffb71b,0x15338d,0x657de1],
  ['黄金の配達屋',18,2000,0xffe322,0xbc2540,0xffce4d],
  ['オーロラ',25,3500,0xc78aff,0x0288ab,0xfff6fa]]
export const perks=[
  ['引きよせ','mag',l=>(1+.12*l).toFixed(2)+' 倍','コイン・手紙を取れる横幅'],
  ['空のつばさ','wing',l=>(5+.5*l).toFixed(1)+' 秒','無敵で飛べる時間'],
  ['おまもり','shield',l=>(1.6+.35*l).toFixed(2)+' 秒','ぶつかった後の無敵時間'],
  ['配達ボーナス','mail',l=>(8+3*l)+' 枚','手紙１通でもらえるコイン']]
export const prices=[20,65,125,215,330,500,760,1100,1550,2200]
export const newSave=()=>({xp:0,cash:0,best:0,runs:0,total:0,letters:0,coins:0,fly:0,clear:0,
  perfect:0,chain:0,up:[0,0,0,0],look:0,owned:[0],orders:[0,0,0],taught:false,sound:true,daily:'',record:0,bonus:''})
export const need=l=>Math.floor(75*(l-1)+18*(l-1)**2)
export function level(xp){let l=1;while(l<50&&need(l+1)<=xp)l++;return l}
export const goals=[[2,'衣装・いちごミルク'],[3,'空中でもう一度ジャンプ'],[4,'衣装・月夜の銀ぎつね'],[5,'ハートが３個に増える'],[6,'衣装・若葉のたより'],[8,'開始時に磁石が８秒間有効'],[9,'衣装・夕焼けハンター'],[12,'手紙を１通持ってスタート'],[13,'衣装・星空のつばさ'],[18,'衣装・黄金の配達屋'],[25,'衣装・オーロラ'],[30,'ハートが４個に増える'],[50,'配達マスターの称号']]
export const rank=l=>l>=50?'配達マスター':l>=20?'空のエース':l>=10?'一等配達士':l>=5?'配達士':'見習い配達士'
export const orders=[
  ['total','合計で走る','m',300,250],['letters','手紙を集める','通',3,2],['clear','障害物を飛ぶ・くぐる','回',6,4]]
export function order(s,i){
  const [key,label,unit,a,b]=orders[i],n=s.orders[i],goal=a*(n+1)+b*n*(n+1)/2
  return {label,unit,goal,now:s[key],done:s[key]>=goal,reward:35+n*15,number:n+1}
}
export function claim(s,i){
  const o=order(s,i)
  if(!o.done)return false
  s.cash+=o.reward;s.orders[i]++;return true
}
export function buy(s,i){
  const p=prices[s.up[i]]
  if(p===undefined||s.cash<p)return false
  s.cash-=p;s.up[i]++;return true
}
export function dress(s,i){
  const [,lv,p]=wardrobe[i]
  if(!s.owned.includes(i)){
    if(level(s.xp)<lv||s.cash<p)return false
    s.owned.push(i);s.cash-=p
  }
  s.look=i;return true
}
export function settle(s,r){
  if(r.paid)return r.paid
  const d=Math.floor(r.d),old=level(s.xp),daily=r.daily
  const best=d>(daily?s.daily===daily?s.record:0:s.best)
  if(daily){
    s.record=s.daily===daily?Math.max(s.record,d):d;s.daily=daily
  }else s.best=Math.max(s.best,d)
  const bonus=daily&&d>=500&&s.bonus!==daily?150:0
  if(bonus)s.bonus=daily
  const mail=r.letters*(8+3*r.up[3]),cash=r.coins+mail+bonus
  const xp=Math.floor(d*.21+r.letters*9+r.clear*2+r.fly*12)
  s.xp+=xp;s.cash+=cash;s.perfect+=r.perfect;s.chain=Math.max(s.chain,r.maxChain);s.runs++;s.total+=d
  for(const k of ['letters','coins','fly','clear'])s[k]+=r[k]
  return r.paid={old,lv:level(s.xp),d,best,cash,xp,mail,bonus}
}

// A row describes the left, centre and right lanes. X is solid, J low, S overhead.
// Each non-flight row has a marked solution with at most one lateral step from the last one.
export class Run{
  constructor(s,seed,daily='',lesson=false){
    this.rng=random(seed);this.daily=daily;this.guide=lesson
    this.up=daily?[0,0,0,0]:s.up.slice();this.lv=daily?1:level(s.xp)
    this.hp=this.lv>=30?4:this.lv>=5?3:2
    this.charge=this.lv>=12?1:0;this.mag=this.lv>=8?8:0
    for(const k of ['d','t','x','target','jump','slide','y','inv','flight','air','landing','coins','letters','fly','clear','n','prev','stun','buffer','tilt'])this[k]=0
    this.next=38;this.v=14;this.objects=[];this.events=[];this.perfect=0;this.chain=0;this.maxChain=0;this.lastDodge=null
    this.nextLetter=4;this.nextPower=5;this.powerIndex=0;this.guard=false;this.rich=0;this.specialAt=225;this.sequence=[];this.combo=0
    this.fill()
  }
  event(k,o){this.events.push({k,o})}
  add(k,x,d,y=0){const o={k,x,d,y};this.objects.push(o);return o}
  row(){
    const n=++this.n,d=this.next,r=this.rng
    let layout,route
    const intro=['JJJ','SSS','.XX','J..','XJ.','.XS','X..','JSX']
    if(n<=intro.length&&(n<=3||this.guide||this.daily)){layout=intro[n-1];route=[0,0,-1,0,1,1,0,-1][n-1]}
    else{
      const hard=d>460
      const a=r();route=clamp(this.prev+(a<.34?-1:a<.68?1:0),-1,1)
      const sets=hard?['.XX','X.X','XX.','JXS','SXJ','JJJ','SSS','.JS','XSX','XJX','X..','.SX','JJX','XSS','J.X']:
        ['.XX','X.X','XX.','.X.','J..','..S','JJJ','SSS','XJ.','.SX','S.J']
      let options=sets.filter(v=>v[route+1]!== 'X' && v!==this.last)
      layout=options[Math.floor(r()*options.length)]
    }
    // Keep the gold line reachable even when a special set crosses a district boundary.
    let feature=''
    if(this.sequence.length)feature=this.sequence.shift()
    else if(d>=this.specialAt){
      const tier=Math.min(3,Math.floor(d/450))
      const pool=['spring','cart','tunnel','relay'].slice(0,tier+1)
      feature=this.tier!==tier?pool[tier]:pool.filter(k=>k!==this.previousFeature)[Math.floor(r()*Math.max(1,tier))]||'spring'
      this.previousFeature=feature;this.tier=tier
      this.specialAt=Math.min(d+78+r()*43,tier<3?(tier+1)*450:Infinity)
      if(feature==='relay')this.sequence=['duck','leap']
      if(feature==='cart'&&d+30<this.specialAt)this.sequence=['slalom']
    }
    if(feature){
      const path=k=>[-1,0,1].map(x=>x===route?k:'X').join('')
      if(feature==='spring')layout=['.JJ','J.J','JJ.'][route+1]
      if(feature==='cart'||feature==='slalom'){
        route=this.prev===0?(r()<.5?-1:1):0
        layout=path('.')
      }
      if(feature==='tunnel'||feature==='duck')layout='SSS'
      if(feature==='relay'||feature==='leap')layout='JJJ'
    }
    this.last=layout
    for(let i=0;i<3;i++)if(layout[i]!=='.'){
      const o=this.add(layout[i],i-1,d);o.tutorial=n<=3?n:0;o.feature=feature
      if(feature==='cart'&&o.x===this.prev)o.from=route
      if(feature==='tunnel')o.long=true
    }
    const step=feature==='relay'||feature==='duck'?20:n<4?32:Math.max(21,30-d*.005)+(r()-.5)*3
    const trick=layout[route+1]
    // A stamped envelope sometimes tempts the player away from the plain coin line.
    const delivery=n===this.nextLetter
    let alt=route
    if(delivery){
      this.nextLetter+=6+Math.floor(r()*3)
      if(!feature&&n>8&&trick==='.'){
        const choice=[route-1,route+1].find(x=>Math.abs(x-this.prev)<=1&&['J','S'].includes(layout[x+1]))
        if(choice!==undefined)alt=choice
      }
    }
    if(delivery&&n===this.nextPower)this.nextPower++
    const power=n===this.nextPower
    if(power)this.nextPower+=3+Math.floor(r()*2)
    const arc=(k,x)=>k==='J'?.72+1.67*Math.max(0,1-(x/7.6)**2):k==='S'?.43:.76
    if(n===1)for(let off=-30;off<-9;off+=3)this.add('coin',0,d+off,.76)
    for(let i=-3;i<=3;i++){
      if(i===0&&(power||delivery&&alt===route))continue
      this.add('coin',route,d+i*2.8,arc(trick,i*2.8))
    }
    if(delivery)this.add('letter',alt,d,arc(layout[alt+1],0))
    if(power)this.add(['rich','mag','guard','gem','mag','rich','gem'][this.powerIndex++%7],route,d,arc(trick,0))
    if(feature==='spring'){
      this.add('pad',route,d-6,.08)
      for(let i=-2;i<=2;i++)this.add('ruby',route,d+i*1.45,3.9-.24*i*i)
    }
    this.next+=step;this.prev=route
  }
  fill(){while(this.next<this.d+116)this.row()}
  act(a){
    if(this.dead||this.stun>0)return
    if(a==='left'||a==='right'){
      const x=clamp(this.target+(a==='left'?-1:1),-1,1)
      if(this.target!==x){this.lastDodge={t:this.t,x:this.target};this.target=x;this.event('move')}
    }else if(this.flight<=0){
      if(a==='up'){
        if(this.jump===0||this.lv>=3&&this.jumps===1){
          this.spring=false;this.base=this.y;this.jump=.001;this.jumps=this.y>0?2:1
          this.slide=0;this.buffer=0;this.event(this.jumps===2?'double':'jump')
        }else if(this.jump>.57)this.buffer=.14
      }else if(a==='down'){
        if(this.jump){this.jump=0;this.y=0;this.event('land')}
        if(!this.slide)this.crouched=this.t
        this.slide=.73;this.buffer=0;this.event('slide')
      }
    }
  }
  launch(){
    this.charge=0;this.fly++;this.combo=0;this.flight=this.duration=5+.5*this.up[1]
    this.airStart=this.d;this.airV=this.v*1.32;this.airEnd=this.d+this.duration*this.airV
    this.airBase=this.y;this.jump=this.slide=this.buffer=0
    // Do not consume the procedural course random stream for aerial routes.
    this.fill()
    const rand=random(Math.floor(this.d*0.1)+this.fly*23)
    let x=this.target
    for(let pos=this.d+.75*this.airV;pos<this.airEnd-.48*this.airV;pos+=.92*this.airV){
      x=x===0?(rand()<.5?1:-1):0
      this.add('ring',x,pos,5.3)
      for(let i=1;i<=4;i++)this.add('star',x,pos+i*2.65,5.3)
    }
    this.event('launch')
  }
  precision(o){
    if(this.guide||this.flight||this.inv||this.lastBonus===o.d)return
    this.lastBonus=o.d;this.chain++;this.perfect++
    this.maxChain=Math.max(this.chain,this.maxChain)
    this.coins+=Math.min(5,this.chain+1)
    this.event('perfect',o)
  }
  take(o){
    o.gone=true
    switch(o.k){
      case 'coin':this.coins+=this.rich?2:1;break
      case 'star':this.coins++;break
      case 'rich':this.rich=6;break
      case 'gem':this.coins+=12;break
      case 'ruby':this.coins+=3;break
      case 'guard':o.duplicate=this.guard;if(this.guard)this.coins+=8;this.guard=true;break
      case 'pad':this.slide=this.buffer=0;this.jump=.001;this.base=0;this.jumps=1;this.spring=true;break
      case 'ring':this.combo++;this.coins+=Math.min(10,2+this.combo);break
      case 'mag':this.mag=7;break
      case 'letter':this.letters++;this.charge++;break
    }
    this.event(o.k,o)
    if(this.charge>=3)this.launch()
  }
  tick(dt){
    if(this.dead)return
    if(this.stun>0){this.stun=Math.max(0,this.stun-dt);return}
    const h=this.objects.find(o=>o.tutorial&&o.d>this.d-1&&!o.gone)
    if(this.guide&&h&&h.d-this.d<9.4){
      const want=h.tutorial===1?'up':h.tutorial===2?'down':'left'
      const ready=want==='up'?this.jump>0:want==='down'?this.slide>0:this.target===-1
      if(!ready&&h.d-this.d<6.1){
        this.hint=want;return
      }
      if(h.d-this.d<6.1&&ready)for(const o of this.objects)if(o.d===h.d)o.tutorial=0
      this.hint=ready?'':want
    }else this.hint=''
    this.t+=dt
    this.v=this.flight?this.airV:Math.min(26,14+this.d*.008)
    this.d+=dt*this.v
    this.fill()
    if(this.guide&&this.d>105){this.guide=false;this.event('trained')}
    this.inv=Math.max(0,this.inv-dt);this.mag=Math.max(0,this.mag-dt);this.rich=Math.max(0,this.rich-dt)
    this.tilt+=(clamp((this.target-this.x)*2,-1,1)-this.tilt)*Math.min(1,dt*17)
    this.x+=clamp(this.target-this.x,-dt*6.7,dt*6.7)
    this.slide=Math.max(0,this.slide-dt);this.buffer=Math.max(0,this.buffer-dt)
    this.landing=Math.max(0,this.landing-dt)
    if(this.flight){
      this.flight=Math.max(0,this.flight-dt)
      const f=Math.min(1,(this.duration-this.flight)*2.6),g=Math.min(1,this.flight*2.6)
      this.y=(this.airBase+(4.55-this.airBase)*Math.sin(f*Math.PI/2))*Math.sin(g*Math.PI/2)
      if(!this.flight){this.y=0;this.inv=Math.max(.85,this.inv);this.landing=.16;this.event('land')}
    }else if(this.jump){
      this.jump+=dt;const t=this.jump/.72
      this.y=Math.max(0,this.base*(1-t)+(this.spring?13:7.5)*t*(1-t))
      if(!this.y){
        this.jump=0;this.landing=.14;this.event('land')
        if(this.buffer)this.act('up')
      }
    }
    let hurt=false,nearMiss=null
    for(const o of this.objects){
      if(o.gone)continue
      const dz=o.d-this.d,dx=Math.abs(this.x-o.x)
      if(o.k.length===1){
        if(dz>(o.long?1.75:.54)||dz<(o.long?-1.75:-.62)||o.pass)continue
        if(dx>.54){
          if(o.k==='X'&&this.lastDodge?.x===o.x&&this.t-this.lastDodge.t<=.21){
            nearMiss=o;this.lastDodge=null
          }
          continue
        }
        if(this.inv||this.flight){o.pass=true;continue}
        const safe=o.k==='J'?this.y>.52:o.k==='S'?this.slide>0:false
        if(safe){
          if(o.long&&dz> -1.45)continue
          o.pass=true;this.clear++;this.event('clear',o)
          if(o.k==='J'?this.jump<.218:this.t-this.crouched<.20)nearMiss=o
        }else if(!hurt){
          if(this.guard){this.guard=false;this.inv=1.1;o.pass=true;this.event('saved');continue}
          hurt=true;this.hp--;this.chain=0;this.stun=.17;this.inv=1.6+.35*this.up[2];o.pass=true
          this.cause=o.k;this.event('hurt',o)
          if(this.hp<=0){this.dead=true;return}
        }
      }else{
        const air=o.k==='star'||o.k==='ring'
        if(air!==!!this.flight)continue
        const magnet=this.mag>0&&o.k==='coin'
        if(o.k==='pad'){
          if(Math.abs(dz)<.45&&dx<.53&&this.y<.25)this.take(o)
          continue
        }
        const range=(o.k==='ring'?.66:.48)*(1+.12*this.up[0])
        if(this.spring&&this.jump&&Math.abs(dz)<1&&dx<range&&['mag','letter','rich','gem','guard','ruby'].includes(o.k)){this.take(o);continue}
        if(dz< (magnet?4:1.05)&&dz> -1.2&&(magnet||dx<range&&o.y>=this.y-.44&&o.y<this.y+1.98))this.take(o)
        else if(o.k==='ring'&&dz< -1.2&&!o.missed){o.missed=true;this.combo=0}
      }
    }
    if(nearMiss&&!hurt)this.precision(nearMiss)
    this.objects=this.objects.filter(o=>o.d>this.d-9&&!o.gone)
  }
}
