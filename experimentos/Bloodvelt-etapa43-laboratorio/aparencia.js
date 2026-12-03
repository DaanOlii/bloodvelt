/* Bloodvelt 45B — camada visual experimental, independente do motor. */
(function(root){'use strict';
let fabric=null;
function draw(g,pose,project,options){
 if(!fabric){let c=document.createElement('canvas');c.width=c.height=64;let x=c.getContext('2d');let seed=45;for(let i=0;i<2200;i++){seed=(seed*1664525+1013904223)>>>0;let a=seed%64;seed=(seed*1664525+1013904223)>>>0;let b=(seed>>>10)%64;x.fillStyle=i%2?'rgba(255,238,204,.10)':'rgba(12,18,16,.14)';x.fillRect(a,b,1,2)}fabric=g.createPattern(c,'repeat');}

 const j=pose.joints, theta=options.theta, cs=Math.cos(theta), sn=Math.sin(theta), s=options.scale;
 const palettes={clara:['#c89b79','#edc7a3','#80523d'],media:['#a97450','#d7a780','#63432f'],escura:['#79513c','#b37e58','#493126']};
 const [skin,light,dark]=palettes[options.skin]||palettes.media;
 const outfit=options.profile?.outfit||'cloth', base=outfit==='base', armor=outfit==='armor'; const cloth=armor?'#65727a':base?skin:'#475d52', clothLight=armor?'#b4c4cb':base?light:'#84947c', clothDark=armor?'#343f49':base?dark:'#293b34';
 const hair=options.hairColor||'#45332b'; const profile=options.profile||{}; const preset={slender:[15,5],average:[80,15],strong:[30,85]}[profile.build]||[80,15]; const muscle=Math.max(0,Math.min(1,Number(profile.muscle??preset[0])/100)), fat=Math.max(0,Math.min(1,Number(profile.fat??preset[1])/100)); const build=.79+.23*muscle+.29*fat; const definition=muscle*(1-fat*.88); const face={oval:1,angular:1.08,round:1.12}[profile.face]||1; const female=profile.model==='female'; const style=profile.style||'short'; const beard=profile.beard||'none';
 const detail=Number(profile.detail??2); const anatomy=Math.max(0,Math.min(1,Number(profile.anatomy??85)/100)); const outline='rgba(32,24,18,'+(0.16+anatomy*0.16).toFixed(3)+')'; const p=a=>project(a);const offset=(a,x,y,z=0)=>({x:a.x+x,y:a.y+y,z:a.z+z});
 function oval(a,rx,ry,fill,stroke,angle=0){const v=p(a);g.beginPath();g.ellipse(v.x,v.y,rx*s,ry*s,angle,0,Math.PI*2);g.fillStyle=fill;g.fill();g.strokeStyle=stroke||outline;g.lineWidth=stroke?1.15:.8;g.globalAlpha=stroke?1:.9;g.stroke();g.globalAlpha=1}
 function segment(a,b,wa,wb,base,hi,lo){a=p(a);b=p(b);let dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;wa*=s/2;wb*=s/2;let grad=g.createLinearGradient(a.x+nx*wa,a.y+ny*wa,a.x-nx*wa,a.y-ny*wa);grad.addColorStop(0,lo);grad.addColorStop(.43,base);grad.addColorStop(.73,hi);grad.addColorStop(1,base);g.beginPath();g.moveTo(a.x+nx*wa,a.y+ny*wa);g.bezierCurveTo(a.x+dx*.32+nx*wa*1.05,a.y+dy*.32+ny*wa*1.05,b.x-dx*.24+nx*wb*1.15,b.y-dy*.24+ny*wb*1.15,b.x+nx*wb,b.y+ny*wb);g.quadraticCurveTo(b.x+dx/len*wb*.45,b.y+dy/len*wb*.45,b.x-nx*wb,b.y-ny*wb);g.bezierCurveTo(b.x-dx*.25-nx*wb*1.1,b.y-dy*.25-ny*wb*1.1,a.x+dx*.3-nx*wa,a.y+dy*.3-ny*wa,a.x-nx*wa,a.y-ny*wa);g.quadraticCurveTo(a.x-dx/len*wa*.4,a.y-dy/len*wa*.4,a.x+nx*wa,a.y+ny*wa);g.fillStyle=grad;g.fill();}
 function ribbon(points,width,base,edge){let ps=points.map(p);if(ps.length<2)return;let left=[],right=[];for(let i=0;i<ps.length;i++){let a=ps[Math.max(0,i-1)],b=ps[Math.min(ps.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy)||1,w=width*s*(.35+.65*i/(ps.length-1))/2;left.push([ps[i].x-dy/n*w,ps[i].y+dx/n*w]);right.push([ps[i].x+dy/n*w,ps[i].y-dx/n*w])}g.beginPath();[...left,...right.reverse()].forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.closePath();g.fillStyle=base;g.fill();g.strokeStyle=edge;g.lineWidth=1.1;g.stroke()}
 // Continuous, variable-width silhouette across the joint. The outline is
 // rebuilt from the current projected skeleton, rather than rigid cutouts.
 function contour(points,widths,base,hi,lo){
   const ps=points.map(p), L=[],R=[];
   for(let i=0;i<ps.length;i++){
     const a=ps[Math.max(0,i-1)],b=ps[Math.min(ps.length-1,i+1)];
     let dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy);
     if(n<.01){dx=0;dy=1;n=1} const w=widths[i]*s/2*build;
     L.push({x:ps[i].x-dy/n*w,y:ps[i].y+dx/n*w});R.push({x:ps[i].x+dy/n*w,y:ps[i].y-dx/n*w});
   }
   const q=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
   function edge(arr){for(let i=1;i<arr.length-1;i++){let m=q(arr[i],arr[i+1],.5);g.quadraticCurveTo(arr[i].x,arr[i].y,m.x,m.y)}let e=arr[arr.length-1];g.lineTo(e.x,e.y)}
   const m=ps[Math.floor(ps.length/2)],w=Math.max(...widths)*s/2*build;
   const grad=g.createLinearGradient(m.x-w,m.y,m.x+w,m.y);grad.addColorStop(0,lo);grad.addColorStop(.40,base);grad.addColorStop(.70,hi);grad.addColorStop(1,base);
   g.beginPath();g.moveTo(L[0].x,L[0].y);edge(L);g.lineTo(R.at(-1).x,R.at(-1).y);edge(R.reverse());g.closePath();g.fillStyle=grad;g.fill(); if(outfit!=='base'&&detail>=2&&fabric&&[cloth,clothDark].includes(base)){g.save();g.fillStyle=fabric;g.fill();g.restore()}
 }
 const between=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
 function leg(l,far){let h=l.h,k=l.knee,a=l.ankle,t=l.toe;
   const upper=1+fat*.22, calf=1+muscle*.13;
   contour([between(h,k,-.12),between(h,k,.20),between(h,k,.65),k,between(k,a,.25),between(k,a,.5),between(k,a,.82),a],(female?[33,38*upper,29,20,23*calf,21,15,12]:[32,35*upper,27,21,25*calf,23,15,13]),far?clothDark:cloth,far?cloth:clothLight,clothDark);
   trace(between(h,k,.18),between(h,k,.52),between(h,k,.85),clothDark,.2+definition*.55);
   trace(between(k,a,.12),between(k,a,.4),between(k,a,.82),clothLight,.35+definition*.35);
   if(base){const f=Math.abs(sn);trace(offset(k,0,-4,-3),offset(k,2,1,0),offset(k,0,5,3),dark,.25+definition*.35);trace(between(k,a,.25),offset(between(k,a,.5),1,0,2),between(k,a,.86),dark,.22+definition*.28);
   contour([between(k,a,.88),a,between(a,t,.36),between(a,t,.72),t],[13,13,17,18,12],far?dark:skin,far?skin:light,dark);oval(t,6.2,4.2,far?dark:skin,null);} 
   else {contour([between(k,a,.72),a,between(a,t,.5),t],[17,15,19,13],armor?'#65727a':'#514238',armor?'#b4c4cb':'#78604a','#302a25');}
 }
 function hand(l,far){let a=p(l.elbow),b=p(l.wrist),dx=b.x-a.x,dy=b.y-a.y;let gripping=!!pose.contextAction;g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(dy,dx)-Math.PI/2);g.scale(s*build,s*build);let grad=g.createLinearGradient(-8,0,9,0);grad.addColorStop(0,dark);grad.addColorStop(.45,far?skin:light);grad.addColorStop(1,skin);g.fillStyle=grad;g.beginPath();g.moveTo(-4,-6);g.quadraticCurveTo(-8,-1,-8,6);g.quadraticCurveTo(-8,12,-3,15);if(gripping){g.lineTo(4,13);g.quadraticCurveTo(11,9,10,1);g.quadraticCurveTo(9,-5,4,-6);}else{g.quadraticCurveTo(-1,18,0,14);g.quadraticCurveTo(2,19,4,14);g.quadraticCurveTo(6,18,8,12);g.quadraticCurveTo(10,13,11,8);g.quadraticCurveTo(11,2,9,-1);g.quadraticCurveTo(8,-5,4,-6);}g.closePath();g.fill();g.strokeStyle=outline;g.lineWidth=.75;g.globalAlpha=.9;g.stroke();if(detail>=2){g.strokeStyle=dark;g.globalAlpha=.32*anatomy;g.lineWidth=.6;g.beginPath();g.moveTo(-3,8);g.quadraticCurveTo(0,3,4,7);g.moveTo(1,11);g.lineTo(6,10);g.stroke();}g.restore()}
 function arm(l,far){let a=l.shoulder,b=l.elbow,c=l.wrist;
   contour([between(a,b,-.17),a,between(a,b,.25),between(a,b,.65),b,between(b,c,.25),between(b,c,.65),between(b,c,.94),c],(female?[10,22,23,17,13,17,13,10,9]:[12,25,27,20,15,20,15,11,10]).map((v,i)=>v*(i===2||i===5?1+muscle*.14:1)),far?dark:skin,far?skin:light,dark);
   trace(between(a,b,.17),between(a,b,.5),between(a,b,.85),dark,.18+definition*.6);trace(between(b,c,.12),between(b,c,.5),between(b,c,.8),light,.25+definition*.4);hand(l,far);if(!base){
 contour([between(a,b,-.15),a,between(a,b,.22),between(a,b,.43)],[12,29,28,23],far?clothDark:cloth,clothLight,clothDark);
 segment(between(a,b,.37),between(a,b,.45),24,23,'#544333','#8e7653','#30251e');
 contour([between(b,c,.54),between(b,c,.68),between(b,c,.94),c],[17,16,13,12],armor?'#687783':'#594635','#9b8060','#302720');
 if(armor)oval(a,15*build,13*build,cloth,null);
 }
 }
 const limbs=pose.limbs.slice().sort((a,b)=>((a.h.x*sn+a.h.z*cs)-(b.h.x*sn+b.h.z*cs)));
 const width=(35+23*Math.abs(sn))*(female?.88:1);
 function pelvis(){
 const h=j.pelvis, l=pose.limbs[0],r=pose.limbs[1],center=p(h),top=p(between(h,j.lumbar,.55));
 const ends=[p(between(l.h,l.knee,.27)),p(between(r.h,r.knee,.27))].sort((a,b)=>a.x-b.x), hips=[p(l.h),p(r.h)].sort((a,b)=>a.x-b.x), w=(female?20:18)*build*s;
 const left=Math.min(hips[0].x-w,ends[0].x-w*.72,center.x-w),right=Math.max(hips[1].x+w,ends[1].x+w*.72,center.x+w);
 const c=base?'#293b34':cloth,hi=base?'#666c61':clothLight,lo=base?'#303833':clothDark;
 const grad=g.createLinearGradient(left,center.y,right,center.y);grad.addColorStop(0,lo);grad.addColorStop(.48,hi);grad.addColorStop(1,c);
 g.beginPath();g.moveTo(top.x-w*.8,top.y);g.bezierCurveTo(left,top.y,left,center.y,left,center.y+8*s);g.quadraticCurveTo(left,ends[0].y+5*s,ends[0].x,ends[0].y);g.quadraticCurveTo(center.x,center.y+10*s,ends[1].x,ends[1].y);g.quadraticCurveTo(right,ends[1].y+5*s,right,center.y+8*s);g.bezierCurveTo(right,center.y,right,top.y,top.x+w*.8,top.y);g.closePath();g.fillStyle=grad;g.fill(); if(detail>=2){g.strokeStyle=outline;g.lineWidth=.85;g.stroke();}
 if(base&&Math.sin(theta)<-.35)trace(offset(h,-2,2),offset(h,-2,12),offset(h,-2,20),'#303833',.33);
 }
 function trace(a,b,c,col,alpha=.55){if(detail<2)return; alpha*=anatomy; a=p(a);b=p(b);c=p(c);g.save();g.globalAlpha=alpha;g.strokeStyle=col;g.lineWidth=detail===3?1.5:1;g.lineCap='round';g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(b.x,b.y,c.x,c.y);g.stroke();g.restore()}
 function torso(){
   // Continuous upper silhouette: neck base, trapezius and shoulder caps share one path.
   contour([j.chest,j.neck,between(j.neck,j.head,.55)],[female?23:26,female?19:22,female?18:20],skin,light,dark);
   contour([j.pelvis,between(j.pelvis,j.lumbar,.5),j.lumbar,j.mid,j.chest],[female?47:40,(female?43:39)+fat*9,(female?28:32)+fat*25,width*.87+fat*12,width],cloth,clothLight,clothDark);
   const c=p(j.chest),n=p(j.neck), shoulders=limbs.map(l=>p(l.shoulder)).sort((a,b)=>a.x-b.x), r=(female?11:13)*s*build;
   const left=shoulders[0],right=shoulders[1], half=Math.max(width*s*build/2,(right.x-left.x)/2+r*.72), nx=n.x, ny=n.y+5*s;
   const gradient=g.createLinearGradient(c.x-half,c.y,c.x+half,c.y);gradient.addColorStop(0,clothDark);gradient.addColorStop(.48,clothLight);gradient.addColorStop(1,cloth);
   g.beginPath();g.moveTo(nx-8*s,ny);g.bezierCurveTo(nx-13*s,ny+5*s,left.x-r*.75,left.y-r,c.x-half,left.y+3*s);g.quadraticCurveTo(c.x-half,c.y+13*s,c.x-half*.75,c.y+19*s);g.lineTo(c.x+half*.75,c.y+19*s);g.quadraticCurveTo(c.x+half,c.y+13*s,c.x+half,right.y+3*s);g.bezierCurveTo(right.x+r*.75,right.y-r,nx+13*s,ny+5*s,nx+8*s,ny);g.closePath();g.fillStyle=gradient;g.fill();
   if(detail>=2){for(const side of [-1,1]){trace(offset(j.chest,0,8,side*12),offset(j.mid,0,-4,side*15),offset(j.mid,0,12,side*9),clothDark,.7);trace(offset(j.mid,0,7,side*9),offset(j.lumbar,0,-3,side*12),offset(j.lumbar,0,8,side*8),clothLight,.65);}}const b=p(j.pelvis);if(base){const f=Math.sin(theta), surface=f>=0?1:-1; const at=(a,y,z)=>offset(a,8*surface,y,z);if(detail>=2){if(f>.28){for(let side of [-1,1]){if(!female)trace(at(j.chest,10,side*5),at(j.chest,17,side*15),at(j.chest,10,side*22),dark,.18+definition*.62);if(definition>.2){for(let row=0;row<3;row++){let a=between(j.mid,j.pelvis,.18+row*.22);trace(at(a,0,side*2),at(a,3,side*7),at(a,1,side*12),dark,definition*.64)}}}trace(at(j.mid,0,0),at(j.lumbar,0,0),at(j.lumbar,8,0),dark,.18+definition*.34);if(fat>.4)trace(at(j.lumbar,8,-12),at(j.lumbar,15,0),at(j.lumbar,8,12),dark,fat*.45)}else if(f<-.28){for(let side of [-1,1])trace(at(j.chest,7,side*16),at(j.mid,-4,side*12),at(j.mid,8,side*8),dark,.22+definition*.45);trace(at(j.chest,7,0),at(j.mid,5,0),at(j.lumbar,4,0),dark,.35)}else{trace(at(j.mid,5,0),at(j.lumbar,0,0),at(j.pelvis,-9,0),dark,.25+definition*.3)}}if(female)contour([j.mid,between(j.mid,j.chest,.65)],[width*.88,width*.93],'#293b34','#666c61','#303833')}

 }
 function garment(){
 const hip=j.pelvis, waist=between(hip,j.lumbar,.38), w=width*.44*build;
 // Tunic hem follows pelvis and upper legs; leather belt sits above all body layers.
 contour([between(hip,j.lumbar,.55),hip,offset(hip,0,16)],[width*.82,width*.95,width*1.02],cloth,clothLight,clothDark);
 const a=p(waist);g.save();g.translate(a.x,a.y);g.fillStyle='#3b2d24';g.beginPath();g.roundRect(-w*s,-4*s,w*2*s,9*s,2*s);g.fill();g.strokeStyle='#9a805a';g.lineWidth=s;g.beginPath();g.moveTo(-w*s+2,3*s);g.lineTo(w*s-2,3*s);g.stroke();if(sn>-.2){g.strokeStyle='#c3a46c';g.lineWidth=2*s;g.strokeRect(-5*s,-4*s,10*s,9*s);g.fillStyle='#c3a46c';g.fillRect(0,0,5*s,1.5*s)}g.restore();
 if(detail>=2){for(let side of [-1,1]){trace(offset(hip,0,1,side*13),offset(hip,0,9,side*15),offset(hip,0,15,side*13),clothDark,.6);}}
 if(sn>.25){let a=p(j.chest), b=p(j.mid);g.save();g.strokeStyle='#b4a17b';g.lineWidth=1.5*s;g.beginPath();g.moveTo(a.x-6*s,a.y+3*s);g.lineTo(b.x,b.y-6*s);g.lineTo(a.x+6*s,a.y+3*s);g.stroke();for(let k=0;k<3;k++){g.beginPath();g.moveTo(a.x-3*s,a.y+(8+k*4)*s);g.lineTo(a.x+3*s,a.y+(11+k*4)*s);g.stroke()}g.restore()}
 }
 function head(){const a=p(j.head),n=p(j.neck),tilt=Math.atan2(a.y-n.y,a.x-n.x)+Math.PI/2;g.save();g.translate(a.x,a.y);g.rotate(tilt);g.scale(s*.88*face*(female?.94:1),s*.91);let facing=theta+pose.headTurn,side=Math.cos(facing),front=Math.sin(facing);let grad=g.createLinearGradient(-20,0,20,0);grad.addColorStop(0,dark);grad.addColorStop(.48,skin);grad.addColorStop(.76,light);grad.addColorStop(1,skin);g.fillStyle=grad;g.strokeStyle=dark;g.lineWidth=1.1;g.beginPath();g.moveTo(-16,-17);g.bezierCurveTo(-24,-35,19,-35,21,-12);g.bezierCurveTo(23,5,13,19,5,24);g.quadraticCurveTo(-8,25,-15,12);g.quadraticCurveTo(-21,0,-16,-17);g.fill();if(style!=='bald'&&options.hair){g.fillStyle=hair; if(front<-.35){g.beginPath();g.ellipse(0,-4,21,29,0,0,Math.PI*2);g.fill();}else{g.beginPath();g.moveTo(-19,2);g.bezierCurveTo(-29,-32,15,-40,23,-15);g.lineTo(20,-4);g.lineTo(10,-14);g.lineTo(-2,-10);g.lineTo(-13,-17);g.lineTo(-14,6);g.closePath();g.fill();} }if(front>-.35){
 const eyes=front>.45?[-7+side*4,7+side*4]:[side*10];
 for(const ex of eyes){g.fillStyle=dark;g.beginPath();g.ellipse(ex,-4,4.1,1.1,side*.08,0,Math.PI*2);g.fill();g.fillStyle='#d9c9b4';g.beginPath();g.ellipse(ex,0,3.7,1.6,0,0,Math.PI*2);g.fill();g.fillStyle='#3b3029';g.beginPath();g.arc(ex+side*.8,0,1.45,0,Math.PI*2);g.fill();}
 let nx=side*10;g.strokeStyle=dark;g.lineWidth=.9;g.beginPath();g.moveTo(nx,-1);g.quadraticCurveTo(nx+side*5,6,nx+side*2,8);g.lineTo(nx-2,8);g.stroke();g.strokeStyle='#784b40';g.beginPath();g.moveTo(nx-4,15);g.quadraticCurveTo(nx,16,nx+4,15);g.stroke();
 if(beard!=='none'){g.fillStyle=hair;g.beginPath();g.moveTo(-12,11);g.quadraticCurveTo(0,19,14,11);g.lineTo(9,beard==='full'?29:22);g.quadraticCurveTo(0,beard==='full'?33:24,-9,21);g.closePath();g.fill();}}
 if(detail===3&&front>-.35){g.strokeStyle=dark;g.lineWidth=.75;g.beginPath();g.moveTo(side*8-3,-6);g.quadraticCurveTo(side*8,-8,side*8+3,-6);g.stroke();}if(detail>=2&&style!=='bald'&&options.hair){g.strokeStyle='rgba(220,190,150,.23)';g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.moveTo(-13+i*7,-21);g.quadraticCurveTo(-8+i*7,-30,9+i*3,-20);g.stroke()}}g.restore()}
 // Depth is evaluated in the same camera coordinates as the limb ordering.
 const facing=theta+pose.headTurn, front=Math.sin(facing), longHair=options.hair&&(style==='long'||style==='pony');
 function hairTail(){if(!longHair)return;const turn=pose.headTurn||0, anchor=offset(j.head,-14*Math.cos(turn),style==='pony'?-7:1,-14*Math.sin(turn));const src=pose.chains.cabelo;const pts=src.map((v,i)=>offset(anchor,(v.x-src[0].x)*.85,(v.y-src[0].y)*(style==='long'?1.55:1.2),(v.z-src[0].z)*.85));ribbon(pts,style==='pony'?12:26,hair,'#312720');if(style==='pony')oval(anchor,5,5,'#80664a',null);}
 function cape(){if(options.cloth&&!base)ribbon(pose.chains.capa,48,'#78473c','#452e29')}
 if(front>=0){cape();hairTail();}leg(limbs[0],true);arm(limbs[0],true);leg(limbs[1],false);torso();pelvis();if(!base)garment();head();arm(limbs[1],false);if(front<0){cape();hairTail();}if(longHair&&front>.35&&style==='long'){for(const side of [-1,1]){let a=offset(j.head,-8,0,side*17),b=offset(a,-2,22,side*2),c=offset(b,-3,17);ribbon([a,b,c],9,hair,'#312720')}}if(options.ribbon&&!base)ribbon(pose.chains.faixa,11,'#bd9b59','#72552f');
}
root.BloodveltAppearance={draw};})(globalThis);
