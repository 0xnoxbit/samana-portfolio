"use strict";
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
$("#year").textContent=new Date().getFullYear();
const nav=$("#nav"), menu=$("#menu-toggle");
function setMenu(open){menu.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open)}
menu.addEventListener("click",()=>setMenu(menu.getAttribute("aria-expanded")!=="true"));
$$(".nav-item").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
document.addEventListener("click",e=>{if(nav.classList.contains("open")&&!nav.contains(e.target)&&!menu.contains(e.target))setMenu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){setMenu(false);menu.focus()}});
matchMedia("(max-width: 800px)").addEventListener("change",()=>setMenu(false));
const order=["top","projects","about","notes","contact"];let active="";
function navState(){let current="top";for(const id of order){if(document.getElementById(id).getBoundingClientRect().top<Math.max(160,$(".header").getBoundingClientRect().bottom+45))current=id}if(current!==active){active=current;$$(".nav-item").forEach(a=>{const is=a.hash==="#"+current;a.classList.toggle("active",is);if(is)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")})}}
navState();
const atlasData={web:{category:"INTERACTIVE WEB",title:"Interfaces with a purpose.",text:"Exploring responsive, expressive experiences on the web.",color:"#d5fa65",pos:[.22,.24]},ai:{category:"ARTIFICIAL INTELLIGENCE",title:"Curiosity meets possibility.",text:"Learning how AI works, using it in my day-to-day work, and experimenting with what it can do.",color:"#bc9eff",pos:[.76,.23]},integration:{category:"AI INTEGRATION",title:"From model to application.",text:"Exploring how to connect AI models with real software, APIs, and workflows.",color:"#8ab6ff",pos:[.80,.63]},tools:{category:"DEVELOPER TOOLS",title:"Make the everyday easier.",text:"Experimenting with tools that help developers understand, build, and improve software.",color:"#f5b881",pos:[.56,.85]},automation:{category:"AI & AUTOMATION",title:"Less repetition, more focus.",text:"Exploring AI agents and automation for repetitive engineering workflows.",color:"#55d6c2",pos:[.20,.65]}};
let selected="ai";
$$(".node").forEach(node=>node.addEventListener("click",()=>{selected=node.dataset.node;$$(".node").forEach(n=>{const is=n===node;n.classList.toggle("selected",is);n.setAttribute("aria-pressed",String(is))});const d=atlasData[selected];$("#atlas-category").textContent=d.category;$("#atlas-title").textContent=d.title;$("#atlas-text").textContent=d.text;if(paused)render(0)}));
const canvas=$("#atlas-canvas"),ctx=canvas.getContext("2d"),stage=$("#atlas-stage"),motion=$("#motion-toggle");let anchors={},width=0,height=0,dpr=1,frame=0,atlasVisible=true,paused=matchMedia("(prefers-reduced-motion: reduce)").matches;
function size(){const r=stage.getBoundingClientRect();width=r.width;height=r.height;dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);anchors=Object.fromEntries($$(".node",stage).map(node=>{const b=node.getBoundingClientRect();return [node.dataset.node,[b.left-r.left+b.width/2,b.top-r.top+b.height/2]]}));render(performance.now())}
new ResizeObserver(size).observe(stage);
function render(ms){if(!width||!height)return;let t=ms/1000;ctx.clearRect(0,0,width,height);let cx=width/2,cy=height/2;const min=Math.min(width,height);ctx.save();ctx.translate(cx,cy);ctx.lineWidth=1;for(let i=0;i<4;i++){const r=min*(.17+i*.09);ctx.beginPath();ctx.setLineDash(i===1?[1,8]:i===3?[4,10]:[]);ctx.ellipse(0,0,r*1.05,r*.72,-.22,0,Math.PI*2);ctx.strokeStyle=i===0?"#8ba58955":"#7d9ca42b";ctx.stroke()}ctx.setLineDash([]);for(let i=0;i<7;i++){const a=(t*.2+i*Math.PI*2/7);const rx=min*.37,ry=min*.25;const x=Math.cos(a)*rx,y=Math.sin(a)*ry;const g=ctx.createRadialGradient(x,y,0,x,y,9);g.addColorStop(0,"#ceff8d55");g.addColorStop(1,"#ceff8d00");ctx.fillStyle=g;ctx.fillRect(x-9,y-9,18,18);ctx.beginPath();ctx.arc(x,y,1.5,0,Math.PI*2);ctx.fillStyle="#c6f6b5";ctx.fill()}ctx.restore();
Object.entries(atlasData).forEach(([key,d],i)=>{let [endX,endY]=anchors[key]||[d.pos[0]*width,d.pos[1]*height],x1=cx+(endX-cx)*.2,y1=cy+(endY-cy)*.2;let bendX=(x1+endX)/2+((i%2)?15:-15),bendY=(y1+endY)/2+((i%2)?14:-14);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(bendX,bendY);ctx.lineTo(endX,endY);ctx.strokeStyle=key===selected?d.color+"bc":"#63808c40";ctx.lineWidth=key===selected?1.8:1;ctx.stroke();let phase=(t*(key===selected?.35:.21)+i*.23)%1;let p=phase<.5?phase*2:(phase-.5)*2;let x=phase<.5?x1+(bendX-x1)*p:bendX+(endX-bendX)*p;let y=phase<.5?y1+(bendY-y1)*p:bendY+(endY-bendY)*p;ctx.beginPath();ctx.fillStyle=d.color;ctx.shadowBlur=key===selected?14:7;ctx.shadowColor=d.color;ctx.arc(x,y,key===selected?3:1.8,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.beginPath();ctx.arc(bendX,bendY,2,0,Math.PI*2);ctx.fillStyle="#91a8a5";ctx.fill()})}
function loop(t){if(!paused&&atlasVisible){render(t);frame=requestAnimationFrame(loop)}}
function setMotion(value){paused=value;cancelAnimationFrame(frame);motion.classList.toggle("paused",paused);document.body.classList.toggle("is-paused",paused);motion.setAttribute("aria-label",paused?"Resume constellation animation":"Pause constellation animation");motion.title=paused?"Resume animation":"Pause animation";if(!paused&&atlasVisible)frame=requestAnimationFrame(loop);else render(0)}
motion.addEventListener("click",()=>setMotion(!paused));setMotion(paused);size();
if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{const visible=entry.isIntersecting;if(visible===atlasVisible)return;atlasVisible=visible;cancelAnimationFrame(frame);if(visible&&!paused)frame=requestAnimationFrame(loop)},{threshold:0}).observe(stage);
const stacks={frontend:[["Ng","Angular","Components & SPAs","#ff7897"],["TS","TypeScript","Typed web apps","#80b5ff"],["JS","JavaScript","Web interactions","#fee17d"],["Rx","RxJS / NgRx","Reactive state","#c69afa"],["Re","React","UI components","#8bdef7"],["UI","HTML & CSS","Responsive interfaces","#ffb288"]],backend:[["C#","C#","Application logic","#b4a2fa"],[".N",".NET / ASP.NET","Web APIs","#bc9ae8"],["EF","Entity Framework","Data access","#9ebbf5"],["API","REST APIs","Service integration","#83e4bc"],["SQL","SQL / LINQ","Queries & models","#dbe98d"],["OOP","Design patterns","Maintainable code","#f2ab8e"]],cloud:[["Az","Microsoft Azure","Cloud platforms","#8fb9ff"],["DB","SQL Server","Relational data","#f6b2a7"],["🐳","Docker","Containers","#8bc7ff"],["K8","Kubernetes","Orchestration","#9eaffa"],["CI","CI/CD","Delivery pipelines","#b9e989"],["Git","Git","Version control","#f7ab86"]]};
function setStack(category){const stack=$("#stack-content");stack.replaceChildren();for(const [abbr,name,desc,color] of stacks[category]){const tile=document.createElement("div");tile.className="skill-tile";tile.style.setProperty("--skill-color",color);const icon=document.createElement("span");icon.textContent=abbr;icon.setAttribute("aria-hidden","true");const box=document.createElement("div"),title=document.createElement("strong"),small=document.createElement("small");title.textContent=name;small.textContent=desc;box.append(title,small);tile.append(icon,box);stack.append(tile)}}
$$(".stack-btn").forEach(btn=>btn.addEventListener("click",()=>{$$(".stack-btn").forEach(b=>{const on=b===btn;b.classList.toggle("selected",on);b.setAttribute("aria-pressed",String(on))});setStack(btn.dataset.stack)}));setStack("frontend");
const notes={
interfaces:{label:"LEARNING NOTE · FRONTEND",title:"Building interfaces that feel alive",intro:"Motion is most useful when it communicates something. A button can respond to an action, a transition can reveal hierarchy, and a loading state can reduce uncertainty.",sections:[["Start with the purpose","Before animating an element, decide what the visitor needs to understand. Use movement to reinforce focus or state changes, not to make every card move."],["Keep interaction accessible","Respect reduced-motion preferences, make controls work with a keyboard, and avoid animations that prevent someone from reading or using the interface."],["Experiment","Try one subtle animation on a meaningful state change. Compare it with a static version and decide whether it actually improves the experience."]]},
systems:{label:"LEARNING NOTE · SOFTWARE",title:"Think in systems, build in small steps",intro:"A complex project becomes easier to reason about when its boundaries are clear. A user interface, domain logic, data access and external integrations can evolve independently when their roles are understood.",sections:[["Separate responsibilities","Give each component a clear purpose. Keep reusable logic out of the interface and make the data leaving each boundary predictable."],["Make failure understandable","Plan for missing data, network delays, and errors; visible feedback helps users recover rather than wonder what happened."],["Keep the loop small","Build a working vertical slice before adding the next feature. Test the behavior and improve it one small step at a time."]]},
ai:{label:"LEARNING NOTE · AI & DEVELOPER TOOLS",title:"AI in the developer workflow",intro:"I am exploring how AI can fit into everyday software engineering, from understanding unfamiliar code to automating repetitive tasks.",sections:[["Start with a real problem","Pick a small, repetitive task and see whether AI can make it easier. Compare the result with the existing workflow."],["Integrate with intention","Connect models to useful context through APIs and tools, then give them clear boundaries and meaningful feedback."],["Verify the output","Review generated code, test edge cases, and keep human judgment in the loop. A useful developer tool should make work easier without compromising reliability."]]}
};
const dialog=$("#detail-dialog"),content=$("#dialog-content");let opener=null;
function showDetail(info,source,kind){opener=source;content.replaceChildren();const label=document.createElement("div");label.className="mono";label.textContent=info.label;const title=document.createElement("h2");title.id="dialog-title";title.textContent=info.title;const intro=document.createElement("p");intro.textContent=info.intro;content.append(label,title,intro);for(const [heading,body] of info.sections){const h=document.createElement("h3"),p=document.createElement("p");h.textContent=heading;p.textContent=body;content.append(h,p)}if(info.link){const row=document.createElement("div");row.className="dialog-actions";const a=document.createElement("a");a.className="primary";a.href=info.link;a.target="_blank";a.rel="noopener noreferrer";a.textContent=info.linkLabel;row.append(a);content.append(row)}if(kind==="note"){const foot=document.createElement("p");foot.className="dialog-foot";foot.textContent="A draft topic note for this evolving personal website.";content.append(foot)}dialog.showModal();document.body.style.overflow="hidden";$("#dialog-close").focus()}
$$("[data-note]").forEach(b=>b.addEventListener("click",()=>showDetail(notes[b.dataset.note],b,"note")));
$("#dialog-close").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener("close",()=>{document.body.style.overflow="";if(opener)opener.focus()});
$("#copy-email").addEventListener("click",async()=>{const status=$("#copy-status");try{await navigator.clipboard.writeText("paudelsamana99@gmail.com");status.textContent="Email address copied."}catch(e){status.textContent="Email: paudelsamana99@gmail.com"}});

// Physical feedback without hijacking native scrolling or changing the cursor.
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
const precisePointer=matchMedia("(hover: hover) and (pointer: fine)");
const root=document.documentElement;
let pageFrame=0, px=0, py=0;
function updatePagePosition(){pageFrame=0;root.style.setProperty("--page-x",px+"px");root.style.setProperty("--page-y",py+"px")}
document.addEventListener("pointermove",e=>{
  if(!precisePointer.matches||reduceMotion.matches||e.pointerType==="touch")return;
  px=e.clientX;py=e.clientY;document.body.classList.add("pointer-active");
  if(!pageFrame)pageFrame=requestAnimationFrame(updatePagePosition);
},{passive:true});
document.addEventListener("pointerout",e=>{if(!e.relatedTarget)document.body.classList.remove("pointer-active")});
for(const el of $$(".tactile")){
  el.addEventListener("pointermove",e=>{
    if(!precisePointer.matches||reduceMotion.matches||e.pointerType==="touch")return;
    const r=el.getBoundingClientRect();
    el.style.setProperty("--mx",(e.clientX-r.left)+"px");
    el.style.setProperty("--my",(e.clientY-r.top)+"px");
    el.style.setProperty("--spot","1");
  },{passive:true});
  el.addEventListener("pointerleave",()=>el.style.setProperty("--spot","0"));
}
stage.addEventListener("pointermove",e=>{
  if(!precisePointer.matches||reduceMotion.matches)return;
  const r=stage.getBoundingClientRect();
  stage.style.setProperty("--ax",(e.clientX-r.left)+"px");
  stage.style.setProperty("--ay",(e.clientY-r.top)+"px");
},{passive:true});
stage.addEventListener("pointerleave",()=>{stage.style.removeProperty("--ax");stage.style.removeProperty("--ay")});
let scrollFrame=0;
function scrollFeedback(){
  scrollFrame=0;
  const max=document.documentElement.scrollHeight-window.innerHeight;
  root.style.setProperty("--progress",String(max>0?Math.min(1,Math.max(0,scrollY/max)):0));
  $(".header").classList.toggle("scrolled",scrollY>20);
  if(max>0&&scrollY>=max-15){
    $$(".nav-item").forEach(a=>{
      const atEnd=a.hash==="#contact";
      a.classList.toggle("active",atEnd);
      if(atEnd)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");
    });
    active="contact";
  }else navState();
}
window.addEventListener("scroll",()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(scrollFeedback)},{passive:true});
window.addEventListener("resize",scrollFeedback,{passive:true});
scrollFeedback();
let revealObserver;
function initReveal(){
  revealObserver?.disconnect();
  document.body.classList.toggle("motion-ready",!reduceMotion.matches);
  $$(".reveal.waiting").forEach(el=>el.classList.remove("waiting"));
  if(reduceMotion.matches||!("IntersectionObserver" in window))return;
  revealObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){entry.target.classList.remove("waiting");revealObserver.unobserve(entry.target)}
  },{threshold:0.08,rootMargin:"0px 0px 30px 0px"});
  for(const el of $$(".reveal")){
    if(el.getBoundingClientRect().top>innerHeight+30){el.classList.add("waiting");revealObserver.observe(el)}
  }
}
initReveal();
reduceMotion.addEventListener("change",()=>{
  initReveal();setMotion(reduceMotion.matches);
  if(reduceMotion.matches)document.body.classList.remove("pointer-active");
});
