(()=>{
 const $=id=>document.getElementById(id),visible=(id,v)=>$(id).hidden=!v;
 const SAVE='river-rally-v1',book={points:0,wins:0,runs:0,best:0,name:'闪电小黄鸭'};
 try{Object.assign(book,JSON.parse(localStorage.getItem(SAVE)||'{}'))}catch{}
 function save(){try{localStorage.setItem(SAVE,JSON.stringify(book))}catch{}}
 let r,ac,sound=false,paused=false,state='home',timer=0,last=0,wall=0,ended=0,counter=0;
 const touch=matchMedia('(pointer:coarse)').matches;
 const keys=new Set();
 if(touch)document.querySelector('.hint').textContent='按住左右键转向 · 躲红浮标，踩绿箭头加速';
 $('points').textContent=book.points;$('name').value=book.name;
 function beep(f,length=.09,gain=.07){
   if(!ac||!sound)return;
   const g=ac.createGain(),o=ac.createOscillator();o.type='sine';o.frequency.value=f;
   o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(gain,ac.currentTime);
   g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+length);o.start();o.stop(ac.currentTime+length)
 }
 $('sound').onclick=()=>{
   try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();sound=!sound}catch{return}
   $('wave').setAttribute('d',sound?'M17 9q3 3 0 6m3-9q5 6 0 12':'M17 9l5 6m0-6-5 6');
   $('sound').setAttribute('aria-label',sound?'关闭音效':'开启音效');beep(740)
 };
 function switchTo(s){
   state=s;paused=false;keys.clear();
   for(const id of ['home','play','result'])visible(id,s===id);
   visible('wallet',s==='home');visible('pause',s==='play');visible('break',false)
 }
 function home(){switchTo('home');$('points').textContent=book.points}
 function start(lag=0){
   book.name=$('name').value.trim()||'闪电小黄鸭';$('name').value=book.name;save();
   r=Course.create(Date.now()*100+Math.floor(Math.random()*100),book.name);
   switchTo('play');timer=lag;counter=null;ended=0;$('tip').textContent='';updateHud();
 }
 function pause(){
   if(state!=='play')return;
   paused=!paused;keys.clear();visible('break',paused);last=performance.now();
   for(const i of ['left','right'])$(i).classList.remove('pressed')
 }
 $('go').onclick=$('again').onclick=()=>start();
 $('back').onclick=$('quit').onclick=home;
 $('pause').onclick=$('resume').onclick=pause;
 function tip(msg){$('tip').textContent=msg;ended=timer+1}
 function event(kind,d){
   if(d.id!==0)return;
   if(kind==='pad'){beep(931);tip('浪花加速！')}
   if(kind==='buoy'){beep(125,.16,.1);tip('撞到浮标啦！')}
 }
 function dash(){
   if(state==='play'&&!paused&&timer>=3&&Course.dash(r.player)){
     beep(615,.18);tip('冲鸭！')
   }
 }
 $('dash').onpointerdown=dash;
 $('dash').onclick=e=>{if(!e.detail)dash()};
 for(const side of ['left','right']){
   const el=$(side);
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);el.classList.add('pressed');keys.add(side)};
   el.onpointerup=el.onlostpointercapture=el.onpointercancel=()=>{keys.delete(side);el.classList.remove('pressed')}
 }
 window.addEventListener('keydown',e=>{
   if(state==='home'&&e.key==='Enter'&&!e.isComposing&&['INPUT','BODY'].includes(e.target.tagName)){e.preventDefault();start();return}
   if(state!=='play')return;
   if(e.code==='Escape'&&!e.repeat){pause();return}
   if(paused)return;
   if(e.code==='Space'){e.preventDefault();if(!e.repeat)dash()}
   keys.add(e.code)
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&state==='play'&&!paused)pause();
   last=0;
 });
 window.addEventListener('blur',()=>keys.clear());
 function finish(){
   const pos=Course.place(r),winner=r.finish[0],reward=Course.award(r,book);
   save();switchTo('result');
   $('medal').textContent=pos===1?'冠军鸭！':'第 '+pos+' 名';
   $('champ').textContent='冠军：'+winner.name+' · '+winner.done.toFixed(2)+' 秒';
   $('reward').textContent='+'+reward+' 积分';
   $('stats').textContent='用时 '+r.player.done.toFixed(2)+' 秒 · 累计 '+book.points+' 分';
   beep(660,.3);setTimeout(()=>beep(880,.45),110);
 }
 function updateHud(){
   const p=r.player,cd=p.cd,n=timer<3?Math.ceil(3-timer):timer<3.7?'冲鸭!':p.done?'冲线!':'';
   if(p.done)$('tip').textContent='';
   if(n!==counter){counter=n;$('count').textContent=n;if(n)beep(typeof n==='number'?415:840,.19)}
   $('rank').textContent=Course.place(r);
   $('progress').style.width=100*Math.max(0,p.z)/Course.LENGTH+'%';
   $('distance').textContent=Math.max(0,Math.ceil(Course.LENGTH-p.z))+' m';
   $('fuel').textContent=cd>0?Math.ceil(cd)+'s':'冲刺';
   $('dash').classList.toggle('cool',cd>0);
   if(ended<timer)$('tip').textContent=''
 }
 function run(dt){
   timer+=dt;
   if(state==='play'){
     const held=(...codes)=>Number(codes.some(k=>keys.has(k)));
     const steer=held('ArrowRight','KeyD','right')-held('ArrowLeft','KeyA','left');
     while(r.time+Course.STEP<=timer-3 && !r.player.done)Course.step(r,steer,event);
     updateHud();
     if(r.player.done&&timer-3-r.player.done>1.68)finish()
   }
   if(state==='result'){
     if(timer>=60)return start(timer-60);
     $('next').textContent=Math.ceil(60-timer)+' 秒后自动开赛'
   }
 }
 function frame(now){
   const dt=last?Math.min(.8,Math.max(0,(now-last)*.001)):0;last=now;
   if(!paused&&!document.hidden){
     wall+=dt;if(state!=='home')run(dt);
     View.draw(r,state==='home',wall,state==='result',r?.player.done?timer-3-r.player.done:0)
   }
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);
})();
