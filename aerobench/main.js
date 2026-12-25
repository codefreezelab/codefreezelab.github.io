const $=s=>document.querySelector(s), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
document.body.className='loop'
startLoop()
const steps=[
['Set the span','Begin with the 1.095 m AeroScout. Stretch the wing to 1.13 m and leave the balance target at 25% of mean aerodynamic chord.','builder','Aircraft builder'],
['Calculate lift','NeuralFoil estimates how each wing section behaves. A vortex-lattice solver models the whole aircraft. The reference grid uses 3,240 panels.','engineering','Flight Studio · Engineering'],
['Fly the model','JSBSim advances the physics 120 times a second. Godot draws the matching aircraft. Fly with a keyboard, mouse, gamepad or transmitter.','flight','Runway · Chase camera'],
['Read the landing','Did the longer wing change your approach? Compare stall margin and landing speed with the original flight, then change one thing and fly again.','report','Flight report']]
$('#story').textContent='Inside AeroBench.'
steps.forEach(([title,copy,img,label],i)=>{
 let bt=document.createElement('button');bt.innerHTML='0'+(i+1)+'　'+title+'<p>'+copy+'</p>';bt.onclick=()=>{for(let z of $('#steps').children){z.className=z===bt?'selected':'';z.setAttribute('aria-pressed',z===bt)}$('#screen').src=img+'.webp';$('#screen').alt=label;$('figcaption').textContent=label};$('#steps').append(bt);if(!i)bt.click()
})

if(new URLSearchParams(location.search).has('manual'))$('#manual').showModal()
if(!reduce){
 const reveals=new IntersectionObserver(list=>list.forEach(({target,isIntersecting})=>{
 if(isIntersecting){target.classList.remove('pending');reveals.unobserve(target)}
 }),{threshold:.12})
 document.querySelectorAll('#work figure,#replay video,footer h2').forEach(el=>{el.classList.add('pending');reveals.observe(el)})
 const film=$('#replay video')
 let started=false
 new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting&&!started){started=true;film.play().catch(()=>{})}
 if(!entry.isIntersecting)film.pause()
 },{threshold:.45}).observe(film)
 $('#screen').onload=()=>$('#screen').animate([{opacity:.45,transform:'scale(.965)'},{opacity:1,transform:'none'}],{duration:380})
}
{
 const gallery=$('#work'),rail=document.createElement('div')
 gallery.before(rail);rail.id='tour';rail.append(gallery)
 const tabs=[...document.querySelectorAll('#steps button')]
 const hint=document.createElement('small');hint.textContent='Scroll through the software or select a step';gallery.insertBefore(hint,$('#feature'))
 function tour(){
 if(reduce||innerHeight<670||innerWidth<761){hint.hidden=true;hint.style.display='none';return}
 hint.style.display='block'
 let pos=-rail.getBoundingClientRect().top/(rail.offsetHeight-innerHeight)
 pos=Math.max(0,Math.min(1,pos))
 let num=Math.min(3,Math.floor(pos*4))
 if(num!==tour.last){tour.last=num;tabs[num].click()}
 }
 addEventListener('scroll',tour,{passive:true});addEventListener('resize',tour);tour()
}
