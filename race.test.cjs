const assert=require('node:assert/strict');
const C=require('./race.js');
const book={points:0,runs:0,wins:0};
{
  const r=C.create(12,'冠军');
  // Both cross during one tick: duck 1 is closer than duck 0 despite the iteration order.
  r.player.z=C.LENGTH-.12;r.ducks[1].z=C.LENGTH-.02;
  C.step(r);
  assert.deepEqual(r.finish.map(d=>d.id),[1,0]);
  assert.equal(C.place(r),2);assert.ok(r.player.done<C.STEP);
}
{
  const r=C.create(2,'冠军');
  r.player.z=C.LENGTH-.01;C.step(r);
  assert.equal(C.award(r,book),100);
  assert.equal(C.award(r,book),0);
  assert.equal(C.award(r,JSON.parse(JSON.stringify(book))),0);
  assert.deepEqual([book.wins,book.points,book.runs],[1,100,1]);
}
{
  const r=C.create(3,'玩家');
  r.things=[{x:-.4,z:.02,pad:false}];C.step(r);
  assert.ok(r.player.vx>3&&r.player.v<7&&r.player.hit);
  assert.equal(C.dash(r.player),true);assert.equal(C.dash(r.player),false);
}
let wins=0,fastest=60,slowest=0;
for(let seed=1;seed<=100;seed++){
 const r=C.create(seed,'玩家');
 for(let j=0;j<51*60 && r.finish.length<C.TOTAL;j++){
   if(seed%2)C.dash(r.player);
   C.step(r);
 }
 assert.equal(r.finish.length,C.TOTAL);
 assert.equal(new Set(r.finish).size,C.TOTAL);
 assert.ok(r.finish.every((d,i,a)=>Number.isFinite(d.done)&&d.done>0&&(!i||d.done>=a[i-1].done)));
 assert.ok(r.player.done+3+1.68<60);
 if(r.finish[0]===r.player)wins++;
 fastest=Math.min(fastest,r.finish[0].done);slowest=Math.max(slowest,r.finish.at(-1).done)
}
assert.ok(wins>0);
console.log('PASS: ordered same-step crossings, collision, cooldown, award persistence and 100 seeded 24-duck races.',{wins,fastest,slowest});
