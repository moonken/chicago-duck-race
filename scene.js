// A perspective river. City geometry is cached; spray, wakes, currents and banks
// are projected afresh. The 3D actors use locally rendered angular sprite sheets.
const View=(()=>{
 const canvas=document.getElementById('river'),ctx=canvas.getContext('2d',{alpha:false});
 let c=ctx,W,H,R,hz,F,T,sky,bridge,water,hw,base,poster,camX,camZ,playerScreen;
 const {sin,cos,PI,min,max,abs,pow}=Math;
 const {clamp,random,LENGTH}=Course;
 const hero=new Image(),ducks=new Image();
 hero.src='./hero.webp';ducks.src='./ducks.webp';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const flakes=Array.from({length:440},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function oval(x,y,a,b,col){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fill()
 }
 function path(col,w,...xy){
   c.beginPath();c.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
   if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function grad(y,z,...colors){
   const g=c.createLinearGradient(0,y,0,z);
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 function cache(w,h,fn,scale=R){
   const b=document.createElement('canvas');b.width=Math.ceil(w*scale);b.height=Math.ceil(h*scale);
   const old=c;c=b.getContext('2d');c.scale(scale,scale);fn();c=old;return b;
 }
 function tower(x,y,w,h,style,round=false){
   const [face,side,glass,trim]=style,step=max(3,w*.14),sideW=w*.3;
   rect(x,y-h,w,h,face);rect(x+w-sideW,y-h,sideW,h,side);
   rect(x+w*.1,y-h-w*.09,w*.62,w*.09,trim);
   if(round){
     for(let yy=y-h;yy<y;yy+=step*.7){
       rect(x-w*.06,yy,w*1.12,step*.38,trim);rect(x+w*.7,yy,w*.36,step*.38,face)
     }
     rect(x,y-h*.22,w,h*.22,side)
   }else{
     for(let xx=x+w*.06;xx<x+w*.95;xx+=w*.135)
       rect(xx,y-h,w*.081,h,xx<x+w*.7?glass:'#32598670');
     for(let yy=y-h;yy<y;yy+=step)rect(x,yy,w,step*.2,'#fffbdf73');
     path('#fffcdd51',0,x,y-h*.66,x+w*.7,y-h*.81,x+w*.7,y-h*.66,x,y-h*.51)
   }
   rect(x,y-h,w,1.4,trim);
 }
 function skyline(){
   let rng=random(41);
   rect(0,0,W,hz+4,grad(0,hz,'#2cacf0','#8bdeff','#fff4d1'));
   const s=hz/330,u=min(W*.72,hz*1.9);
   let glow=c.createRadialGradient(W*.73,hz*.65,2,W*.73,hz*.65,hz*.8);
   glow.addColorStop(0,'#ffffe9');glow.addColorStop(1,'#ffffed00');rect(0,0,W,hz,glow);
   for(let i=0;i<16;i++){
     const x=rng()*W,y=hz*(.15+rng()*.62),w=s*(24+75*rng());
     for(let k=-3;k<=3;k++){
       let a=(.12+rng()*.23)*(1-abs(k)*.19)*w;
       oval(x+k*w*.22,y-a*.51,w*.29,a,'#fffcecbb')
     }
     oval(x,y,w,.036*w,'#ffffef')
   }
   // small distant gulls
   for(let i=0;i<10;i++){
     const x=W*(.31+rng()*.36),y=hz*(.07+rng()*.45),w=s*(2+rng()*7);
     path('#2a668d',1.5*s,x-w,y-w*.4,x-.3*w,y-.26*w,x,y,x+w*.48,y-w*.52,x+w,y-w*.52)
   }
   const palettes=[
     ['#baeafa','#77b4d5','#77b8da','#effdff'],
     ['#febf8f','#ca7780','#a58281','#fff0d6'],
     ['#668fbc','#345985','#396794','#b4def6'],
     ['#8bdee4','#4298b5','#40abcd','#d8fff1'],
     ['#ffeccd','#d79d84','#c0886e','#fff9da']
   ];
   for(let i=0;i<3;i++){
     for(let x=-10;x<W;){
       let k=abs(x-W*.5)/W*2;
       let w=(13+rng()*22)*(1+i*.42)*s;
       let h=(.08+rng()*.22+k*(.22+rng()*.4))*hz;
       if(i&&k<.36){x+=w;continue}
       tower(x,hz,w,h,palettes[Math.floor(rng()*palettes.length)]);
       x+=w*(.85+rng()*.4)
     }
     rect(0,0,W,hz,i===0?'#d7faff90':i===1?'#b8ebff42':'#e5f7ff17');
     if(i===1){
       // Twin set-back antenna tower and paired scalloped towers.
       const x=W*.5+u*.23,w=.146*hz;
       const style=['#425a80','#344569','#19385c','#81add0'];
       tower(x-w*.25,hz,w*1.4,hz*.53,style);
       tower(x,hz,w,hz*.71,style);
       for(let a of [.17,.69]){
         rect(x+w*a,hz*.125,2*s,hz*.17,'#264366');rect(x+w*a,hz*.125,2*s,hz*.024,'#ff6149')
       }
       for(let a of [-.224,-.134])tower(W*.5+u*a,hz,.115*hz,.48*hz,palettes[2],true);
     }
   }
   rect(0,0,W,hz,grad(0,hz,'#ffffff00','#ffffff00','#ffeaca42'));
   for(let side of [-1,1]){
     const x=side<0?0:W*.58;
     for(let i=0;i<64;i++){
       const xx=x+rng()*.42*W,y=hz-(4+19*rng())*s;
       oval(xx,y,13*s,14*s,'#268888');oval(xx-3*s,y-5*s,10*s,11*s,i%2?'#75c152':'#a8d863')
     }
     rect(x,hz-7*s,W*.42,9*s,'#375276');rect(x,hz-10*s,W*.42,4*s,'#f7dab1')
   }
 }
 function bridgeArt(){
   const iron='#ba4545',light='#f67b54',shadow='#783745';
   rect(0,224,1200,24,shadow);rect(0,222,1200,12,iron);rect(0,221,1200,4,light);
   for(let i=0;i<=24;i++){
     let x=i*50,y=210-114*sin(i*PI/24),y2=210-114*sin((i+1)*PI/24);
     path(shadow,8,x,y,x,222);
     if(i<24){
       path(iron,7,x,y,x+50,222);path(iron,7,x,222,x+50,y2);
       path(shadow,14,x,y,x+50,y2);path(light,8,x,y-4,x+50,y2-4);
     }
     if(i%4===2){
       rect(x-2,y-41,4,40,shadow);oval(x,y-45,7,8,'#fffbdc')
     }
   }
   for(let x of [90,1110]){
     rect(x-36,135,72,180,'#974844');rect(x-34,127,48,188,'#db7757');rect(x-43,170,86,12,shadow);
     rect(x-41,102,82,53,'#fee2af');rect(x-36,111,72,31,'#37778a');
     for(let i=-3;i<4;i++)rect(x+i*12,110,3,32,'#ffe6c3');
     path('#315974',0,x-51,105,x-15,65,x+15,65,x+51,105);rect(x-3,24,6,44,shadow);
     path('#ff5645',0,x,25,x+46,32,x,43)
   }
 }
 function resize(lobby){
   const w=innerWidth,h=innerHeight;
   if(w===W&&h===H&&poster===lobby)return;
   poster=lobby;W=w;H=h;R=min(devicePixelRatio||1,2,Math.sqrt(3100000/(w*h)));
   canvas.width=Math.ceil(w*R);canvas.height=Math.ceil(h*R);ctx.setTransform(R,0,0,R,0,0);
   hz=H*(lobby?.47:W/H<.85?.29:.305);F=min(W*.49+H*.22,H*.66);
   sky=cache(W,hz+3,skyline);bridge=cache(1200,320,bridgeArt,1.5);
   water=grad(hz,H,'#70ece1','#1acacf','#0b9dd1','#0867bd');
 }
 function river(offset){
   c.drawImage(sky,0,0,W,hz+3);rect(0,hz,W,H-hz,water);
   const e=H-hz;
   for(const [x,a,b,d] of flakes){
     let yy=(a+offset*.012)%1;
     const y=hz+yy*yy*e,len=(.12+yy*yy)*(5+55*b)*W/950,k=sin(T*2.6+d*83);
     const xx=W*(x-.5)*(.7+yy*1.3)+W*.5+k*5;
     const col=d>.66?'#f9ffff80':d>.34?'#0061aa37':'#92ffff69';
     rect(xx,y,len,max(1,yy*yy*5),col);
     if(d>.91&&k>.51) star(xx+len,y,(.2+yy)*k*7);
   }
 }
 function star(x,y,s){
   path('#ffffef',0,x,y-s*1.5,x+s*.22,y-s*.2,x+s,y,x+s*.2,y+s*.2,x,y+1.5*s,x-s*.21,y+s*.27,x-s,y,x-s*.21,y-s*.2)
 }
 function actor(x,y,w,i,yaw,fast,mine=false){
   if(x+w<0||x-w>W||y-w>H)return;
   c.save();c.translate(x,y);c.scale(w,w);
   const f=fast?1:0,a=sin(T*4+x*.003)*.013;
   oval(0,0,.332,.074,'#07557f75');
   if(w>60) {
     for(let j=0;j<5;j++)oval(sin(j*3+T)*.013,.022+j*.023,.23-j*.034,.014,'#ffc83654');
   }
   c.lineCap='round';
   for(let dir of [-1,1]){
     for(let j=0;j<3;j++){
       const t=(T*(.85+f*.66)+j/3)%1;
       c.globalAlpha=1-t;
       path('#e4ffff',.015+f*.014,dir*.21,.01,dir*(.39+t*.23),.033+t*(.22+f*.31));
     }
     c.globalAlpha=1;
   }
   c.save();
   c.beginPath();c.rect(-.65,-1,1.3,1.012);c.clip();
   c.rotate(yaw*.13+a);
   if(i===-1){
     if(hero.naturalWidth)c.drawImage(hero,-.48,-.737+a,1,1);
   }else if(ducks.naturalWidth){
     if(i<0)c.scale(-1,1);
     i=abs(i);c.drawImage(ducks,i%5*256,Math.floor(i/5)*256,256,256,-.5,-.738+a,1,1)
   }
   c.restore();
   c.fillStyle='#fbffff';c.lineWidth=.017;c.strokeStyle='#eeffff';
   c.beginPath();c.ellipse(0,.002,.307,.039,0,0,PI);c.stroke();
   if(w>43)for(let j=0;j<(fast?30:14);j++){
     const t=(T*1.85+j*.3141)%1,d=j%2?-1:1,s=.006+j%5*.0024;
     const dx=d*(.237+t*(.093+j%7*.024)),dy=.032-(.05+.014*(j%9)+.08*f)*sin(t*PI)+t*.052;
     oval(dx,dy,s,s*1.42,j%3?'#eaffff':'#9af5ff')
   }
   if(mine&&i!==-1){
     path('#163452',0,-.083,-.739,.083,-.739,0,-.641);
     path('#ffdd31',0,-.06,-.729,.06,-.729,0,-.657)
   }
   c.restore()
 }
 function flags(x1,y,x2,sag,size){
   const cols=['#fff7de','#ff5448','#ffdb39','#24cccc','#fff7de'];
   const n=Math.ceil((x2-x1)/size);let px=x1,py=y;
   for(let i=1;i<=n;i++){
     const x=x1+(x2-x1)*i/n,yy=y+sag*sin(i*PI/n);
     path('#334965',1.7,px,py,x,yy);
     path(cols[i%5],0,px,py,x,yy,(x+px)/2+size*.13*sin(T+i),yy+size*1.28);
     px=x;py=yy;
   }
 }
 function welcome(){
   const phone=W/H<.98, x=phone?W*.53:W*.722,w=phone?min(W*.94,H*.452):min(W*.446,H*.81);
   const y=H*(phone?.624:.764);
   const b=min(W*1.05,H*1.77);
   c.drawImage(bridge,W*.5-b*.5,hz-b*.216,b,b*320/1200);
   flags(-10,H*.047,W*.33,H*.09,min(21,W*.034));
   flags(.69*W,H*.03,W+10,H*.088,min(21,W*.034));
   for(let j=0;j<42;j++){
     const frac=((j*13)%43)/43;
     const yy=hz+(j/42)**2*H*.4;
     const ww=H*(.05+(j/42)**2*.21);
     if(abs(W*frac-x)<w*.29 && yy>y-.03*H)continue;
     if(!phone && frac<.46 && yy>hz+20)continue;
     if(phone&&yy>y+.06*H)continue;
     actor(W*frac,yy,ww,frac>.5?2:-2,.15,false)
   }
   actor(x,y,w,-1,.03,true,true);
   for(const [u,v,s] of [[-.34,-.48,1],[.39,-.28,.85],[.3,-.036,.53],[-.385,-.11,.62]]){
     star(x+w*u,y+w*v,w*.029*s*(.83+.17*cos(T*3+u*7)))
   }
 }
 function proj(x,z){
   const k=F/max(.05,z-camZ);
   return [W/2+(x-camX)*k,hz+6.4*k,k]
 }
 function banks(t){
   // riverwalk, lawn and the road behind it
   function strip(dir,start,end,tint) {
     const [a,b,ka]=proj(dir*start,camZ+150),[x,y,kx]=proj(dir*start,camZ+2);
     const [l]=proj(dir*end,camZ+150),[m]=proj(dir*end,camZ+2);
     path(tint,0,a,b-1.7*ka,l,b-1.7*ka,m,y-1.7*kx,x,y-1.7*kx)
   }
   for(let dir of [-1,1]){
     const [x,y,k]=proj(dir*10.6,camZ+150),[a,b,s]=proj(dir*10.6,camZ+2),edge=dir<0?0:W;
     path('#1b879e77',0,x,y,edge,y,edge,b,a-dir*s*.8,b);
     path('#415971',0,x,y,edge,y,edge,b,a,b);
     path('#fab989',0,x,y-1.7*k,edge,y-1.7*k,edge,b-1.7*s,a,b-1.7*s);
     path('#ffe3af',0,x,y-1.7*k,a,b-1.7*s,a,b-1.4*s,x,y-1.4*k);
     path('#27a98d',0,x,y-1.7*k,edge,y-1.7*k,edge,b-1.7*s,a,b-1.7*s);
     strip(dir,10.6,12,'#ffdfa3');strip(dir,12,12.15,'#d69470');
     strip(dir,12.15,14,'#efc194');strip(dir,14,16,'#93d460');
     strip(dir,16,16.25,'#fff0be');strip(dir,16.25,21,'#557898');
     strip(dir,18.45,18.57,'#fff1b6');strip(dir,21,21.4,'#ffe5b6');
     for(let i=Math.ceil(camZ/4)+31;i>=Math.ceil(camZ/4);i--){
       const [xx,yy,u]=proj(dir*10.7,i*4);
       if(xx<-3*u||xx>W+3*u||u>H*.21)continue;
       c.save();c.translate(xx,yy);c.scale(dir*u,u);
       rect(-.09,-1.56,.25,1.69,'#2b465b');rect(-.13,-1.66,.33,.14,'#ffdbad');
       path('#b0866c',.04,0,-1.69,3.3,-1.69);
       if(i%2===0){
         oval(4.4,-1.77,1,.17,'#14745d6b');
         rect(4.1,-4,.24,2.3,'#714d57');
         oval(4.4,-4.1,1.35,1.41,'#228465');
         oval(4.06,-4.4,1.12,1.21,'#70c460');
       }
       if(i%3===0){
         rect(1.9,-4.8,.4,3.1,'#774759');
         oval(2.4,-5,1.83,1.68,'#138574');oval(1.9,-5.6,1.57,1.56,'#65bd54');oval(1.69,-6,1.06,1.01,'#b8e767')
       }else if(i%3===1){
         rect(.1,-5,.11,3.3,'#204457');oval(.15,-5,.23,.27,'#fffae8');
         path('#ff5947',0,.1,-4.76,-.92,-4.76,-.92,-3.16,-.46,-3.5,.1,-3.16)
       }else{
         for(let j=0;j<4;j++){
           let xx=.6+j*.48,yy=-2.47+.14*sin(t*5+j+i);
           rect(xx-.19,yy,.41,-1.68-yy,['#fb5e44','#ffc739','#e5fbff','#325187'][j]);
           oval(xx,yy-.22,.21,.225,'#f7bb82');
         }
       }
       c.restore()
     }
   }
 }
 function feature(o,x,y,s){
   c.save();c.translate(x,y);c.scale(s,s);
   if(o.pad){
     c.scale(1,clamp(s*6.4/F,.15,.9));
     rect(-1.5,-1.6,3,3.2,'#32ffbdad');
     for(const j of [-.9,.1,1.1])path('#f5ff99',.36,-1.12,j,0,j-.68,1.12,j)
   }else{
     oval(0,0,.86,.17,'#dcffff');
     oval(0,-.34,.63,.61,'#c13035');oval(-.12,-.48,.53,.52,'#ff5434');
     oval(-.05,-.47,.595,.26,'#ffffe6');oval(-.05,-.6,.56,.235,'#ff5329');
     oval(-.28,-.78,.135,.08,'#ffca87');rect(-.09,-1.15,.19,.22,'#892139');
   }
   c.restore()
 }
 function gate(z,end){
   const [x,y,s]=proj(0,z);
   if(z-camZ<2 || s<1)return;
   if(end){
     for(let i=-10;i<10;i++)for(let j=0;j<2;j++)
       rect(x+i*s,y+j*s*.32,s+.6,.32*s+.3,(i+j)%2?'#1f314e':'#fffadf');
   }
   const a=s*(end?6.4:5.3);
   if(z<camZ+3)return;
   if(end){
     for(let i of [-10,10])rect(x+i*s-.2*s,y-a-2*s,.4*s,a+2*s,'#f53f39');
     rect(x-10*s,y-a-2*s,20*s,2*s,'#f84a39');
     c.fillStyle='#fffbe8';c.font='italic 1000 '+s*1.68+'px Arial';c.textAlign='center';c.fillText('FINISH',x,y-a-.38*s);
   }else{
     // Leave the route open beneath the elevated truss.
     c.save();c.globalAlpha=clamp((z-camZ-3)/13,0,1);
     c.drawImage(bridge,x-s*13.3,y-11.75*s,26.6*s,26.6*s*320/1200);
     for(let side of [-1,1])rect(x+side*s*11-.9*s,y-6*s,1.8*s,6*s,'#96414a');
     c.restore()
   }
 }
 function race(r,finale,photo){
   const p=r.player;
   camX=p.x*.84;camZ=p.z-F*6.4/(H*.746-hz);
   banks(T);
   for(const z of [72,162,251,356,LENGTH]){
     if(z<camZ+145&&z>camZ)gate(z,z===LENGTH)
   }
   const arr=[];
   for(const o of r.things)if(o.z>camZ+3&&o.z<camZ+115)arr.push(o);
   for(const d of r.ducks){
     const z=d.done?LENGTH+(r.time-d.done)*4:d.z;
     if(z>camZ+3 && z<camZ+150)arr.push({...d,z})
   }
   arr.sort((a,b)=>b.z-a.z);
   for(const d of arr){
     const [x,y,s]=proj(d.x,d.z);
     if(y>H+3*s)continue;
     if(d.pad!==undefined){feature(d,x,y,s);continue}
     const yaw=clamp(d.vx*.096,-1,1);
     const id=d.id===0?14+Math.round(yaw*3):9-Math.round(abs(yaw)*3);
     if(!d.id)playerScreen=[x,y,s,yaw];
     else actor(x,y,s*2.03,yaw>0?-id:id,yaw,d.boost>0)
   }
   if(playerScreen){
     const [x,y,s,yaw]=playerScreen;
     const m=clamp(photo*1.4,0,1);
     if(m===0)actor(x,y,s*2.52,14+Math.round(yaw*3),yaw+(p.hit>0?.83*sin(T*26):0),p.boost>0,true);
     else {
       const ease=m*m*(3-2*m),w=s*2.52+(min(W*.89,H*.66)-s*2.52)*ease;
       actor(x+(W*.5-x)*ease,y,w,-1,0,false,true)
     }
   }
   if(p.boost>0&&!reduced){
     for(let j=0;j<30;j++){
       let a=j*PI*.54,k=.66+(T*2+j*.47)%1*.54;
       path('#ffffff99',2,W*(.5+cos(a)*k*.57),H*(.5+sin(a)*k*.54),W*(.5+cos(a)*k*.73),H*(.5+sin(a)*k*.72));
     }
   }
   if(finale){
     for(const [x,y,b,h] of flakes.slice(0,110)){
       c.save();c.translate(W*x+sin(T*h)*50,((y+T*(b+.46)*.35)%1)*H);
       c.rotate(T*4+h*20);rect(-3,-6,7,11,['#f74957','#fff286','#09ebdc','#ff9420'][Math.floor(h*4)]);c.restore();
     }
   }
 }
 return {draw(r,lobby,time,done,photo=0){
   resize(lobby);T=reduced?0:time;river(lobby?T*.3:r.player.z);
   if(lobby)welcome();else race(r,done&&!reduced,reduced?0:photo)
 },reduced}
})();
