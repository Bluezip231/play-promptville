// Staging coordinates are in the 640 by 360 camera frame.
window.directScene=(stage,story,beat=-1)=>{
 const id=({birthdayEnd:"invite",posterEnd:"poster",pizzaEnd:"pizza",picnicEnd:"picnic"})[story]||story,win=id!==story;
 const actors=[...stage.querySelectorAll('.actor svg')].slice(0,2).map(a=>a.firstElementChild.outerHTML.replace('<g class="head">','<g class="head"><title>Head</title>').replace('<ellipse class="eye"','<path class="brow" d="M10 -79q5-4 10-1" fill="none"/><ellipse class="eye"'));
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const box=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const label=(x,y,s,t,c='#173d39')=>`<text x="${x}" y="${y}" font-family="Georgia" font-size="${s}" font-weight="bold" text-anchor="middle" fill="${c}" stroke="none">${t}</text>`;
 const g=(name,body)=>'<g data-part="'+name+'">'+body+'</g>';
 const red='#df5033',cream='#fff1c9',gold='#ffbf36',ink='#183d3a',green='#128978';
 const kitchen=['invite','pizza'].includes(id);
 const sky=box(-100,-80,840,520,0,'url(#sky)')+circle(324,66,36,gold)+
 '<path fill="#76b294" d="M-100 213Q70 10 330 180Q520 12 740 151V420H-100Z"/>'+
 many(12,i=>circle(i*65-28,216+15*Math.sin(i),48,i%2?'#43876e':'#599871'))+box(-100,235,840,160,0,'#bbcd72');
 const room=kitchen?box(-100,-60,840,400,0,'#f4cc91')+many(25,i=>box(i*34-90,0,9,280,0,'#f8d8a6'))+
 box(203,9,234,189,20,cream)+box(215,21,210,162,13,'#8cd3d0')+circle(362,65,26,gold)+
 '<path fill="#599778" d="M215 142Q300 58 425 140V183H215Z"/>'+box(315,18,10,167,0,cream)+box(213,102,215,10,0,cream)+box(194,184,252,14,6,'#ac6841'):'';
 const roof=id==='picnic'?many(12,i=>circle(i*66-40,-25,57+18*Math.cos(i),'#337557')):many(16,i=>box(i*48-64,-60,49,91,19,i%2?cream:red));
 const table=box(-80,266,800,140,0,id==='picnic'?'#ea6546':'#c88450')+
 (id==='picnic'?many(20,i=>box(i*42-80,266,18,110,0,'#fff4ca44'))+many(3,i=>box(-80,273+42*i,800,18,0,'#fff4ca44')):many(8,i=>box(i*106-72,276+i%3*21,63,4,2,'#ab643f')));
 const plate='<ellipse rx="94" ry="18" fill="#85463455" cy="10"/><ellipse rx="92" ry="17" fill="#fff5d6" stroke="#25524b" stroke-width="4"/>';
 const card=box(-81,-63,162,126,8,ink)+box(-77,-59,154,118,6,cream)+label(0,-23,22,'Biscuit’s party',red)+label(0,11,24,'Saturday')+label(0,48,35,'at 3');
 const cake=plate+box(-63,-62,126,61,15,'#a45132')+box(-63,-38,126,12,0,cream)+box(-64,-72,128,25,12,'#ffcfca')+many(6,i=>circle(i*21-52,-51,11,'#ffcfca'))+box(-5,-110,10,41,1,green)+g('flame','<path d="M0 0Q-18-6 2-34Q20-3 0 0" fill="#ff9b11"/>'+circle(0,-8,5,cream));
 const sleeper='<path fill="#90bbda" stroke="#173d39" stroke-width="4" d="M-52 76Q-55 8-25-6L27-6Q58 13 54 76Z"/>'+circle(0,-15,42,cream)+'<path d="M-43-32Q-8-117 63-55L-42-24" fill="#43659a" stroke="#173d39" stroke-width="4"/>'+circle(62,-54,10,cream)+'<path d="M-25-16q8 9 16 0M10-16q8 9 16 0" fill="none" stroke="#153844" stroke-width="4"/><path d="M-12 0L0-9L12 0L0 9Z" fill="#fa9122"/>'+label(47,-88,29,'z Z',ink);
 const cookie=circle(0,0,23,'#a45629')+circle(0,-3,21,'#efb557')+'<path d="M0 9Q-27-9-10-14Q-3-15 0-8Q10-22 15-9Q18-3 0 9" fill="#cf4531"/>';
 const sign=box(-86,-82,172,164,7,ink)+box(-81,-77,162,154,4,cream)+label(0,-42,22,'Rose’s Diner')+label(0,-4,30,'Bake Sale',red)+label(0,17,10,'Saturday at 10 AM')+label(0,53,27,'♥',red);
 const wedge='<path d="M0 0L0-80A80 80 0 0 1 80 0Z" fill="#fbc748" stroke="#954126" stroke-width="3"/><path d="M0-74A74 74 0 0 1 74 0" fill="none" stroke="#d97c33" stroke-width="10"/>'+circle(23,-38,10,red)+circle(44,-19,9,red)+circle(15,-14,4,green);
 const cup='<path d="M-22-46H22L16 0H-16Z" fill="#14868a" stroke="#183d3a" stroke-width="3"/>'+box(-26,-51,52,9,4,cream)+label(0,-14,19,'♥',cream);
 const props={
 invite:g('cake',cake)+g('card',card)+g('guest',sleeper),
 poster:g('tray',plate+many(4,i=>'<g transform="translate('+(i*36-54)+' '+(-17-i%2*14)+')">'+cookie+'</g>'))+g('sign',sign)+g('lens','<path d="M26 26L65 69" stroke="#653922" stroke-width="13" stroke-linecap="round"/><circle r="39" fill="#c9faff44" stroke="#164d49" stroke-width="7"/><path d="M-25-4Q-21-23-8-24" stroke="white" stroke-width="6" fill="none"/>'),
 pizza:g('book',box(-64,-52,128,104,6,ink)+box(-60,-48,120,96,4,cream)+label(0,10,34,'½   ?   ¼'))+g('pizza',many(4,i=>g('slice'+i,wedge))),
 picnic:many(4,i=>g('plate'+i,plate))+g('cup',cup)+g('bag',box(-59,-53,118,72,16,'#aa6333')+'<path d="M-40-53Q0-152 40-53" fill="none" stroke="#924e2e" stroke-width="12"/>'+many(4,i=>box(-55,-45+i*15,110,7,3,'#e6a74f')))
 };
 const layer=document.createElement('div');layer.className='acting';stage.append(layer);
 const skyId='sky'+Math.random().toString(36).slice(2);
 layer.innerHTML='<svg style="display:block;width:100%;height:100%" viewBox="0 0 640 360"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#7ccad7"/><stop offset="1" stop-color="#fff3bc"/></linearGradient></defs>'+g('world',sky+room+roof+g('a0',actors[0])+g('a1',actors[1])+table+props[id]+(win?g('gift',id==='poster'?cookie:id==='picnic'?many(4,i=>'<g transform="translate('+(i*66-99)+' 0)">'+cup+'</g>'):label(0,0,50,'♥',red)):'')+g('surprise',label(0,0,47,'!',red)))+'</svg>';
 layer.querySelector('linearGradient').id=skyId;
 layer.querySelector('[fill="url(#sky)"]').setAttribute('fill','url(#'+skyId+')');
 const part=name=>layer.querySelector('[data-part="'+name+'"]');
 const clamp=x=>Math.max(0,Math.min(1,x)),s=Math.sin;
 const move=(name,x,y,r=0,z=1,sy=z)=>part(name).setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${z} ${sy})`);
 return (t,k)=>{
  const speaker=k;if(beat>=0)k=1;
  const e=(a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
  const reveal=beat>=0?1:e(1.1,2.45),look=e(2.5,3.1)-e(4.4,5.2),jump=Math.max(0,s(Math.PI*clamp((t-2.4)/.6)));
  const zoom=1+.13*(1-e(.25,1.4))+.09*look;
  move('world',320*(1-zoom)+(k?-16:16)*(1-reveal),185*(1-zoom),0,zoom);
  for(let i=0;i<2;i++){
   const a=part('a'+i),talk=i===speaker,dir=i?-1:1;
   const small=stage.querySelectorAll('.actor')[i].classList.contains('Mia');
   const nod=t<3.2?s(t*6)*5:0,step=!k&&talk?1-e(0,.85):0;
   const lean=talk?reveal*.45:look;
   const size=small?2.02:2.36;
   move('a'+i,(i?510:130)+dir*(lean*24-step*52),318-(talk?Math.abs(s(t*10))*step*25:jump*29)+3*s(t*3+i),dir*(lean*8-3),dir*size,size);
   const rot=(q,d,x,y)=>a.querySelector(q).setAttribute('transform',`rotate(${d} ${x} ${y})`);
   rot('.head',talk?nod+6*reveal:12*look-8*jump,0,-49);
   rot('.arm',-8-(talk?65*(e(.4,1.4)-e(3.3,4.5)):48*jump),-29,-46);
   rot('.beak',talk&&t<3.2&&t%1.05<.88?32*Math.abs(s(t*18)):0,28,-62);
   rot('.brow',talk?-15+nod:25*look,16,-79);
   a.querySelector('.eye').setAttribute('ry',Math.abs((t+i*.6)%2.8-1.3)<.075?.45:id==='poster'&&i&&k&&look>.4?1:4+jump*2);
  }
  move('surprise',speaker?107:530,66-jump*12,10,win?0:jump);
  if(id==='invite'){
   move('cake',320+(k?122:0),305,0,k?.62:1);move('flame',0,-110,8*s(t*9),1,.96+.12*s(t*12));
   move('card',k?209:205+115*reveal,k?270:358-235*reveal,k?-8:-17+22*reveal,k?.55:reveal);
   move('guest',318,443-263*reveal+4*s(t*2),-8+4*s(t*2),k?1.25:0);
  }
  if(win&&id==='invite'){move('guest',0,0,0,0);move('card',0,0,0,0);move('cake',321,304,0,1.05)}
  if(id==='poster'){
   move('tray',k?320:181+128*reveal,315,0,.96);
   move('sign',320,k?151:410-260*reveal,k?0:-12+12*reveal,k?1:reveal);
   move('lens',478-38*reveal,355-201*reveal,20-30*reveal,k?1:0);
  }
  if(win&&id==='poster'){move('lens',0,0,0,0);move('sign',0,0,0,0)}
  if(id==='pizza'){
   move('book',320,k?160+280*reveal:310-116*reveal,-8+9*reveal,k?1:1.3);
   move('pizza',320,435-228*reveal,90*(1-reveal),k?1.02:0);
   for(let j=0;j<4;j++){const d=e(2.4+j*.13,3.1+j*.13)*(j===0?29:7);move('slice'+j,[1,1,-1,-1][j]*d,[-1,1,1,-1][j]*d,j*90)}
  }
  if(id==='picnic'){
   move('bag',k?494:121,317,0,.88);
   for(let j=0;j<4;j++){const f=k?1:e(.35+j*.47,.92+j*.47);move('plate'+j,120+(137+j%2*128)*f,299+(Math.floor(j/2)*46-10)*f-112*s(Math.PI*f),0,.58*f)}
   move('cup',k?485-165*reveal:320,k?265-46*jump:411-170*reveal,k?45*(1-reveal):0,1);
  }
  if(win){
   if(id==='picnic')move('cup',0,0,0,0);
   move('gift',320,id==='picnic'?246:105-12*s(t*3),id==='picnic'?0:8*s(t*3),(.15+.85*e(0,.65))*(id==='poster'?2:1));
  }
 };
};
