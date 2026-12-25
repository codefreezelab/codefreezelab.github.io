function startLoop(){
const get=s=>document.querySelector(s),cl=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=cl(x),x*x*(3-2*x)),lerp=(a,b,t)=>a+(b-a)*t,
 track=get('#track'),air=get('#air'),trail=get('#trail'),stage=get('#stage'),work=get('#work')
const peak=log.reduce((a,b)=>a[1]>b[1]?a:b),end=log[540]
const point=r=>[500+(24.65-r[2])*30,560-(r[1]-35)*30]
const path=r=>'M'+r.map(x=>point(x).map(v=>v.toFixed(2)).join(',')).join('L')
const d=path(log.slice(0,541))
trail.setAttribute('viewBox','0 0 1000 700')
trail.innerHTML=`<defs><linearGradient id="smoke" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#edff9c"/><stop offset="1" stop-color="#caff17"/></linearGradient></defs>
<g id="plot" fill="none"><g id="echo">${Array.from({length:18},(_,i)=>`<path d="${d}" stroke="#ddff51" opacity="${.42-.021*i}" stroke-width="1" transform="translate(500 340) scale(${1+i*.016}) translate(-500 -340)"/>`).join('')}</g>
<path d="${d}" stroke="#dde7bd" stroke-opacity=".55" stroke-dasharray="4 7" stroke-width="1.7"/>
<g id="points">${log.slice(0,541).filter((r,i)=>i%30===0).map(r=>`<circle cx="${point(r)[0]}" cy="${point(r)[1]}" r="3.3" fill="#e6f4c8"/>`).join('')}</g>
<path id="flown" d="${d}" stroke="url(#smoke)" stroke-width="4" stroke-linecap="round"/><circle id="apex" cx="${point(peak)[0]}" cy="${point(peak)[1]}" r="8" fill="#111" stroke="#ddff51" stroke-width="3"/></g>`
const flown=get('#flown'),len=flown.getTotalLength(),dist=[0]
for(let i=1;i<=540;i++){let [x,y]=point(log[i]),[u,v]=point(log[i-1]);dist.push(dist[i-1]+Math.hypot(x-u,y-v))}
flown.style.strokeDasharray=len+' '+len
trail.insertAdjacentElement('beforebegin',Object.assign(document.createElement('div'),{id:'flight'}))
const flight=get('#flight');flight.append(trail,air)
get('#instruments').innerHTML='<div><small>Time / s</small><b id="time"></b></div><div><small>Height / m</small><b id="alt"></b></div><div><small>Speed / m·s⁻¹</small><b id="vel"></b></div>'
get('#caption').textContent='AeroScout S 2  /  JSBSim  •  120 Hz'
get('#go').textContent='↓  Scroll to fly'
const acts=[
['RC flight simulator','Fly it <br><em>first.</em>','Design a radio-controlled plane. Fly it through a loop before you cut a single wing.'],
['01 / Entry','Line it <br><em>up.</em>','The AeroScout enters at 21 m/s, 35 metres above the field. Each dot marks a quarter of a second.'],
['02 / Pull-up','Trade <br><em>speed.</em>','The elevator pitches the nose up. As the plane climbs, the gaps between the dots get shorter.'],
['03 / Inverted','Over the <br><em>top.</em>','The AeroScout is upside down. At the highest point it reaches '+peak[1].toFixed(1)+' metres and slows to '+peak[3].toFixed(1)+' m/s.'],
['04 / Descent','Nose <br><em>down.</em>','Gravity helps the plane accelerate. The elevator keeps the nose turning back toward level flight.'],
['05 / Recovery','Back to <br><em>level.</em>','The aircraft crosses its entry path and settles near 35 metres. How did AeroBench calculate that turn?']]
const graph=(key,min,max)=>'M'+log.slice(0,541).map((r,i)=>[i*900/540,365-315*(r[key]-min)/(max-min)].map(v=>v.toFixed(2)).join(',')).join('L')
const charts=[graph(1,34,51),graph(3,13,22)]
let upper=[],lower=[]
for(let i=0;i<=200;i++){
 let x=(1-Math.cos(Math.PI*i/200))/2,m=x<.4?.4:.6,cam=.02/(m*m)*(x<.4?.8*x-x*x:.2+.8*x-x*x),theta=Math.atan(.04/(m*m)*(.4-x)),th=.6*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1015*x**4)
 for(const sign of [1,-1])(sign===1?upper:lower).push([100+800*(x-sign*th*Math.sin(theta)),300-800*(cam+sign*th*Math.cos(theta))])
}
const foil='M'+upper.concat(lower.reverse()).map(p=>p.map(v=>v.toFixed(2))).join('L')+'Z'
const intro=document.createElement('section');intro.id='process';work.before(intro)
intro.innerHTML=`<div id="lab"><div id="labHead"><small>Inside the loop</small><small id="index"></small></div>
<div id="visual">
<div id="build"><canvas aria-label="AeroScout assembly"></canvas><svg viewBox="0 0 1000 700" aria-hidden="true"><path d="M100 123V45M900 123V45M100 57H900" stroke="currentColor" stroke-width="2"/><text x="500" y="43" text-anchor="middle">1,095 mm</text></svg></div>
<svg id="foil" viewBox="0 0 1000 600" aria-label="NACA 2412 section with illustrative airflow">
${Array.from({length:34},(_,i)=>{let side=i<17?-1:1,h=(i%17)*15+8,y=300+side*h,v=(side<0?-113:66)*Math.exp(-h/170);return `<path d="M-20 ${y} C80 ${y} 94 ${y+v} 320 ${y+v} S820 ${y} 1020 ${y}" stroke="currentColor" fill="none" opacity="${.78-h/370}" stroke-width="1.5" />`}).join('')}
<path id="section" d="${foil}" stroke="#deff54" stroke-width="4" fill="#131611"/><path d="M100 300H900" stroke="white" stroke-dasharray="10 8"/>
<text x="100" y="545">NACA 2412</text><text x="900" y="545" text-anchor="end">Illustrative flow</text></svg>
<svg id="panels" viewBox="0 0 1000 600" aria-label="Illustration of the wing panel grid">
<g transform="translate(500 295) rotate(-14) skewX(24) scale(.83 .82)">
${[-1,1].map(sign=>Array.from({length:30},(_,i)=>{
 const vertex=(i,j)=>[sign*i*16,24*i/30+(j/12-.5)*(206-57*i/30)]
 return Array.from({length:12},(_,j)=>'<polygon points="'+[vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1)].join(' ')+'" fill="currentColor" fill-opacity="'+(.05+.73*Math.sin((j+1)/13*Math.PI)*(1-i/34))+'" stroke="#141a0a" stroke-width="1.5"/>').join('')
}).join('')).join('')}
</g><text x="65" y="560">Wing grid</text><text x="940" y="560" text-anchor="end">30 × 12 / side</text></svg>
<div id="chart"><div><small>Height <b id="ht"></b></small><small>Speed <b id="sp"></b></small></div>
<svg viewBox="0 0 900 430" aria-label="Height and speed over the first 4.5 seconds, each on its own scale">
${[0,1,2,3,4].map(i=>`<path d="M${200*i} 25V375" stroke="currentColor" opacity=".25"/><text x="${200*i}" y="410">${i}s</text>`).join('')}
${charts.map((d,i)=>`<path d="${d}" stroke="${i?'#607477':'#111'}" stroke-width="5" fill="none" opacity=".25"/><path class="trace" d="${d}" stroke="${i?'#455f64':'#111'}" stroke-width="5" fill="none" clip-path="url(#cut)"/>`).join('')}
<defs><clipPath id="cut"><rect width="0" height="430"/></clipPath></defs><path id="cursor" d="M0 15V380" stroke="#111" stroke-width="2"/><circle id="hDot" r="10"/><circle id="vDot" r="10" fill="#455f64"/></svg><input type="range" aria-label="Inspect flight time" min="0" max="540" value="0"><small id="clock"></small></div>
</div><div id="detail"><small></small><h2></h2><p></p></div><div id="meter"><i></i></div></div>`
const chapters=[
['01 / Airframe','Start with a wing.','The AeroScout spans 1.095 metres. Its wing, tail and moving surfaces all come from the dimensions you enter in the builder.'],
['02 / Controls','Pull it apart.','The small panels behind the wing are the ailerons. For this loop, the key surface is farther back. The elevator changes the pitch of the nose.'],
['03 / Aerodynamics','Meet the curve.','Slice through the wing and you get an airfoil. This model uses NACA 2412 as an approximation. NeuralFoil estimates how the section responds as its angle to the air changes.'],
['04 / Forces','From air to motion.','A vortex-lattice solver divides the lifting surfaces into 3,240 panels on this reference model. JSBSim uses the resulting flight model to advance the aircraft 120 times per second.'],
['05 / Flight log','Read the climb.','Follow the two curves from the opening flight. As height rises, speed falls. Drag the timeline to compare the values at any instant.'],
['06 / Recovery','Check the exit.','At 4.50 seconds the plane is back within a tenth of a metre of its entry altitude. Compare that with the high point at '+peak[0].toFixed(2)+' seconds.']]
const lab=get('#lab'),slider=get('#chart input'),build=get('#build'),foilView=get('#foil'),chart=get('#chart')
function inspect(i){
 let [time,h,,v]=log[i],x=i*900/540
 slider.value=i;get('#ht').textContent=h.toFixed(1)+' m';get('#sp').textContent=v.toFixed(1)+' m/s';get('#clock').textContent=time.toFixed(2)+' s / 4.50 s'
 get('#cut rect').setAttribute('width',x);get('#cursor').setAttribute('transform','translate('+x+' 0)')
 for(let [id,y] of [['#hDot',365-315*(h-34)/17],['#vDot',365-315*(v-13)/9]]){get(id).setAttribute('cx',x);get(id).setAttribute('cy',y)}
}
slider.oninput=()=>inspect(+slider.value)
const clampProgress=el=>cl(-el.getBoundingClientRect().top/(el.offsetHeight-el.firstElementChild.offsetHeight))
let draw,assembly,prev=-1,chapter=-1,dx=0,dy=0,frame=0,last=-1
function paint(){
 frame=0
 let p=clampProgress(track),q=clampProgress(intro)
 if(track.getBoundingClientRect().bottom>=0){
 let f=smooth(p/.14),n=cl((p-.14)/.84)*540,i=Math.min(539,Math.floor(n)),row=log[i].map((v,j)=>lerp(v,log[i+1][j],n-i)),[t,h,x,v,angle]=row
 let k=p<.09?0:t<1.1?1:t<2.12?2:t<2.85?3:t<3.72?4:5
 if(prev!==k){
 let [l,title,copy]=acts[k];get('#flag').textContent=l;get('h1').innerHTML=title;get('#intro').textContent=copy;prev=k
 get('#go').textContent=k===0?'↓  Scroll to fly':k===5?'↓  Inside the loop':'↓  Next phase'
 }
 let [u,w]=point(row),pan=(Math.min(0,810-u)+Math.max(0,185-u))*f
 get('#plot').setAttribute('transform','translate('+pan+' 0)')
 get('#echo').style.opacity=1-f;get('#points').style.opacity=get('#apex').style.opacity=f
 flown.style.strokeDashoffset=f*(len-lerp(dist[i],dist[i+1],n-i))
 get('#time').textContent=t.toFixed(2);get('#alt').textContent=h.toFixed(1);get('#vel').textContent=v.toFixed(1)
 let size=lerp(1,.203,f)
 air.style.transform='translate(-50%,-50%) scale('+size+')'
 air.style.left=lerp(500,u+pan,f)/10+'%';air.style.top=lerp(350,w,f)/7+'%'
 if(draw)draw(lerp(-.88+dx,0,f),lerp(-.47+dy,-.13,f),lerp(.53,-angle*Math.PI/180,f),.87,0,1)
 else if(air.querySelector('img'))air.querySelector('img').style.transform='rotate('+(angle+33)*f+'deg)'
 }
 if(intro.getBoundingClientRect().top<=innerHeight&&intro.getBoundingClientRect().bottom>=0&&q!==last){
 last=q
 const j=q<.14?0:q<.33?1:q<.5?2:q<.66?3:q<.89?4:5
 if(j!==chapter){
 chapter=j;lab.className=j<2?'paper':j<4?'wind':'lime'
 get('#index').textContent='0'+(j+1)+' / 06';let [l,title,txt]=chapters[j]
 get('#detail small').textContent=l;get('#detail h2').textContent=title;get('#detail p').textContent=txt
 if(!reduce)get('#detail').animate([{opacity:0},{opacity:1}],{duration:320})
 }
 get('#meter i').style.width=q*100+'%'
 let explode=smooth((q-.075)/.15),spin=smooth(q/.32)
 build.style.opacity=1-smooth((q-.29)/.04);build.querySelector('svg').style.opacity=1-smooth(q/.11)
 if(assembly&&q<.34)assembly(lerp(-1.57,-.48,spin),lerp(-1.45,-.38,spin),-.12*spin,.72-.14*explode,.99*explode,0,true)
 foilView.style.opacity=smooth((q-.30)/.05)*(1-smooth((q-.47)/.04))
 foilView.style.transform='rotate('+(-11*smooth((q-.41)/.2))+'deg)'
 get('#panels').style.opacity=smooth((q-.48)/.035)*(1-smooth((q-.62)/.04))
 get('#panels').style.clipPath='inset(0 '+(1-smooth((q-.48)/.09))*50+'%)'
 chart.style.opacity=smooth((q-.63)/.05);chart.inert=q<.65
 if(q>.63)inspect(Math.round(540*cl((q-.67)/.31)))
 }
}
function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
for(let [el,fn,img] of [[air,f=>draw=f,1],[build,f=>assembly=f,2]])aircraft(el.querySelector('canvas')).then(f=>{fn(f);last=-1;schedule()}).catch(()=>{el.querySelector('canvas').outerHTML='<img src="fallback'+img+'.png" alt="AeroScout S 2">'})
onresize=()=>{last=-1;schedule()};onscroll=schedule
onpointermove=event=>{if(!reduce&&event.pointerType==='mouse'&&scrollY<innerHeight*.5){dx=(event.clientX/innerWidth-.5)*.3;dy=(event.clientY/innerHeight-.5)*.2;schedule()}}
get('#go').onclick=()=>scrollTo({top:[.15,.38,.55,.71,.88,1][prev]*(track.offsetHeight-stage.offsetHeight)+(prev===5?stage.offsetHeight:0),behavior:reduce?'instant':'smooth'})
paint()
}
