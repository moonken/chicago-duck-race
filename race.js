// All dimensions: metres and seconds. Increasing z is downstream.
const Course = (() => {
  const LENGTH=420, HALF=10, STEP=1/60, COOLDOWN=6, TOTAL=24;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function random(seed) {
    return () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  }
  const names="松饼 芝士 奶黄包 跳跳 小浪花 可颂 海盐 扁嘴船长 桃子 薯条 橘子汽水 曲奇 土豆 泡泡 芒果 糯米 风铃 椰蓉 闪电 豆花 圆圆 青柠 布丁".split(' ');
  function create(seed,name) {
    const rng=random(seed),ducks=[],things=[];
    for(let id=0;id<TOTAL;id++) {
      const i=id===0?11:id===11?0:id;
      ducks.push({id,name:id?names[id-1]:name,x:i===11?0:(i%8-3.5)*2.47,z:(1-Math.floor(i/8))*2,
        vx:0,v:9.4,cruise: id?9.45+rng()*.94:9.63,phase:rng()*6.28,next:2+rng()*6,
        done:0,boost:0,hit:0,cd:0,bonus:0,bounces:0});
    }
    for(let z=24;z<LENGTH-10;z+=13+rng()*6) {
      const lane=Math.floor(5*rng());
      for(let j=0;j<5;j++) {
        if(j!==lane && rng()<.51) continue;
        things.push({x:(j-2)*4+rng()-.5,z:z+rng()*3,pad:j===lane});
      }
    }
    return {ducks,things,rng,time:0,finish:[],seed,player:ducks[0]};
  }
  function dash(d){
    if(d.done || d.cd>0) return false;
    d.boost=1.25;d.cd=COOLDOWN;return true;
  }
  function place(r,d=r.player){
    return d.done?r.finish.indexOf(d)+1:1+r.ducks.filter(a=>a.z>d.z || a.done).length;
  }
  function step(r,steer=0,emit=()=>{}) {
    const t=r.time,dt=STEP,batch=[];
    for(const d of r.ducks) {
      if(d.done) continue;
      const prev=d.z;
      d.cd=Math.max(0,d.cd-dt);d.hit=Math.max(0,d.hit-dt);d.boost=Math.max(0,d.boost-dt);
      if(d.id&&t>d.next){dash(d);d.next=t+6+r.rng()*7}
      const flow=Math.sin(t*1.1+d.phase+d.x*.4)+.8*Math.cos(d.z*.39+d.phase);
      const helm=d.id?Math.sin(t*1.6+d.phase)*2.2-.15*d.x:steer*9.4;
      d.vx+=(helm+flow-d.vx)*dt*(d.hit>0?1:6.1);
      const pace=d.cruise+.55*Math.sin(t*2+d.phase)+.53*flow+(d.boost>0?5.5:0);
      d.v+=(pace-d.v)*dt*3.7;
      // A final following current prevents a stalled racer missing the next heat.
      d.v=Math.max(d.v,(LENGTH-prev)/Math.max(dt,50-t));
      d.z+=dt*d.v;d.x+=dt*d.vx;
      if(Math.abs(d.x)>HALF-.53){d.x=Math.sign(d.x)*(HALF-.53);d.vx*=-.75}
      for(const o of r.things){
        if(o.z<prev||o.z>=d.z||Math.abs(o.x-d.x)>(o.pad?1.5:1.21))continue;
        if(o.pad){
          d.boost=Math.max(.88,d.boost);d.bonus++;d.cd=Math.max(0,d.cd-1.5);emit('pad',d);
        } else {
          d.hit=.32;d.v*=.49;d.vx=Math.sign(d.x-o.x||1)*(5+r.rng()*3);d.bounces++;emit('buoy',d);
        }
      }
      if(d.z>=LENGTH) {
        d.done=t+dt*(LENGTH-prev)/(d.z-prev);d.z=LENGTH;batch.push(d);
      }
    }
    // Soft body contacts change headings; a side bump must never move a duck over the line.
    for(let i=0;i<r.ducks.length;i++) {
      const a=r.ducks[i];if(a.done)continue;
      for(let j=0;j<i;j++){
        const b=r.ducks[j];if(b.done)continue;
        const dx=a.x-b.x,dz=a.z-b.z;
        if(Math.abs(dz)>1.18 || Math.abs(dx)>1.18)continue;
        const dist=Math.hypot(dx,dz);
        if(dist>=1.18)continue;
        const force=(1.18-dist)*.76*Math.sign(dx||1);
        a.vx=clamp(a.vx+force,-10,10);b.vx=clamp(b.vx-force,-10,10);
        a.v+=.05*dz;b.v-=.05*dz;
      }
    }
    batch.sort((a,b)=>a.done-b.done||a.id-b.id);
    r.finish.push(...batch);
    r.time+=dt;
    if(batch.length)emit('finish',batch[0]);
  }
  function award(r,book){
    if(!r.player.done || book.last===r.seed)return 0;
    const n=place(r),points=n===1?100:n<=3?50:n<=10?20:10;
    book.last=r.seed;book.points+=points;book.runs++;book.wins+=Number(n===1);book.best=Math.min(book.best||Infinity,r.player.done);
    return points;
  }
  return {create,random,place,step,dash,award,clamp,TOTAL,HALF,STEP,LENGTH,COOLDOWN};
})();
if(typeof module!=='undefined')module.exports=Course;
