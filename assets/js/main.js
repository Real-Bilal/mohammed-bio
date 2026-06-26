const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= STARFIELD ================= */
const starCanvas = document.getElementById('starfield');
const sctx = starCanvas.getContext('2d');
let stars = [];
function sizeStarfield(){
  starCanvas.width = window.innerWidth;
  starCanvas.height = window.innerHeight * 1.0;
  const count = Math.floor((starCanvas.width * starCanvas.height) / 4500);
  stars = Array.from({length:count},()=>({
    x: Math.random()*starCanvas.width,
    y: Math.random()*starCanvas.height,
    r: Math.random()*1.3+0.2,
    base: Math.random()*0.5+0.2,
    speed: Math.random()*0.015+0.005,
    phase: Math.random()*Math.PI*2
  }));
}
sizeStarfield();
window.addEventListener('resize', sizeStarfield);

let starParallax = 0;
function drawStars(t){
  sctx.clearRect(0,0,starCanvas.width,starCanvas.height);
  for(const s of stars){
    const tw = s.base + Math.sin(t*0.001*s.speed*60 + s.phase)*0.25;
    sctx.beginPath();
    sctx.fillStyle = `rgba(232,234,240,${Math.max(0,tw)})`;
    sctx.arc(s.x, s.y - starParallax, s.r, 0, Math.PI*2);
    sctx.fill();
  }
  requestAnimationFrame(drawStars);
}
requestAnimationFrame(drawStars);

/* ================= BOOT SEQUENCE ================= */
const bootEl = document.getElementById('boot');
const bootTerminal = document.getElementById('boot-terminal');
const bootGlitch = document.getElementById('boot-glitch');
const nav = document.querySelector('nav');

const bootLines = [
  {text:'initializing profile...', ok:false},
  {text:'loading interests...', ok:true},
  {text:'compiling skills...', ok:true},
  {text:'connecting to mission control...', ok:false},
  {text:'welcome, Mohammed.', ok:false}
];

let bootSkipped = false;
let bootTimers = [];

function finishBoot(instant){
  bootTimers.forEach(t=>clearTimeout(t));
  if(instant){
    bootEl.style.transition = 'none';
    bootEl.style.opacity = '0';
    bootEl.style.pointerEvents = 'none';
    bootEl.remove();
    revealHero(true);
    return;
  }
  if(reduceMotion){
    bootEl.remove();
    revealHero(true);
    return;
  }
  gsap.to('#boot-terminal',{scale:0.94,opacity:0,duration:0.5,ease:'power2.inOut'});
  gsap.to(bootGlitch,{opacity:0.9,duration:0.08,onComplete:()=>{
    gsap.to(bootGlitch,{opacity:0,duration:0.18});
  }});
  gsap.to('#boot',{opacity:0,duration:0.5,delay:0.15,ease:'power2.inOut',onComplete:()=>{
    bootEl.remove();
  }});
  revealHero(false);
}

function typeLine(lineObj, container, onDone){
  const lineEl = document.createElement('div');
  lineEl.className = 'boot-line';
  const prompt = document.createElement('span');
  prompt.className = 'boot-prompt';
  prompt.textContent = '>';
  const textSpan = document.createElement('span');
  const cursor = document.createElement('span');
  cursor.className = 'boot-cursor';
  lineEl.appendChild(prompt);
  lineEl.appendChild(textSpan);
  lineEl.appendChild(cursor);
  container.appendChild(lineEl);
  gsap.to(lineEl,{opacity:1,duration:0.15});

  let i = 0;
  const chars = lineObj.text.split('');
  function step(){
    if(bootSkipped) return;
    if(i < chars.length){
      textSpan.textContent += chars[i];
      i++;
      const delay = 20 + Math.random()*25;
      bootTimers.push(setTimeout(step, delay));
    } else {
      cursor.remove();
      if(lineObj.ok){
        const ok = document.createElement('span');
        ok.className = 'boot-ok';
        ok.textContent = '[OK]';
        lineEl.appendChild(ok);
        gsap.to(ok,{opacity:1,duration:0.25});
      }
      bootTimers.push(setTimeout(onDone, 180));
    }
  }
  step();
}

function runBoot(){
  if(reduceMotion){ finishBoot(true); return; }
  let idx = 0;
  function next(){
    if(bootSkipped) return;
    if(idx < bootLines.length){
      typeLine(bootLines[idx], bootTerminal, ()=>{ idx++; next(); });
    } else {
      bootTimers.push(setTimeout(()=>finishBoot(false), 350));
    }
  }
  next();
}

function skipBoot(){
  if(bootSkipped) return;
  bootSkipped = true;
  finishBoot(true);
}
window.addEventListener('keydown', skipBoot, {once:true});
bootEl.addEventListener('click', skipBoot, {once:true});

/* ================= HERO REVEAL ================= */
function revealHero(instant){
  document.body.style.overflow = '';
  if(instant || reduceMotion){
    gsap.set(nav,{opacity:1});
    gsap.set('h1 .line span',{y:0});
    gsap.set('.hero-eyebrow, .hero-sub, .hero-scroll',{opacity:1,y:0});
    initScrollSystem();
    return;
  }
  gsap.timeline()
    .to(nav,{opacity:1,duration:0.6,ease:'power2.out'},0.1)
    .to('.hero-eyebrow',{opacity:1,duration:0.5,ease:'power2.out'},0.15)
    .to('h1 .line span',{y:0,duration:0.9,stagger:0.1,ease:'power3.out'},0.2)
    .to('.hero-sub',{opacity:1,y:0,duration:0.7,ease:'power2.out'},0.55)
    .to('.hero-scroll',{opacity:1,duration:0.6},0.8)
    .call(()=>initScrollSystem());
}

gsap.set('.hero-sub, .hero-scroll',{y:14});
document.body.style.overflow = 'hidden';
runBoot();

/* ================= LENIS + SCROLLTRIGGER ================= */
let lenis;
function initScrollSystem(){
  gsap.registerPlugin(ScrollTrigger);

  if(!reduceMotion && window.Lenis){
    lenis = new window.Lenis({
      duration: 1.2,
      easing: (t)=> t===1?1:1-Math.pow(2,-10*t),
      smoothWheel: true,
      lerp: 0.1
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time)=>{ lenis.raf(time*1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* scroll progress bar */
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: self => {
      document.getElementById('scroll-progress').style.width = (self.progress*100)+'%';
    }
  });

  /* starfield parallax (background slower than scroll) */
  ScrollTrigger.create({
    trigger: document.body,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: self => {
      starParallax = self.progress * (document.body.scrollHeight - window.innerHeight) * 0.12;
    }
  });

  /* hero pin/scale/fade on scroll past */
  if(!reduceMotion){
    gsap.to('#hero', {
      scale: 0.92,
      opacity: 0,
      ease: 'power1.in',
      scrollTrigger:{
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  /* section title clip reveal */
  document.querySelectorAll('.section-title .reveal-inner').forEach(el=>{
    if(reduceMotion){ gsap.set(el,{y:0}); return; }
    gsap.set(el,{y:'100%'});
    gsap.to(el,{
      y:'0%',
      duration:0.8,
      ease:'power3.out',
      scrollTrigger:{ trigger: el, start:'top 85%', toggleActions:'play none none none' }
    });
  });

  /* eyebrow fade */
  gsap.utils.toArray('.eyebrow').forEach(el=>{
    gsap.from(el,{
      opacity:0, x:-12, duration:0.6, ease:'power2.out',
      scrollTrigger:{ trigger: el, start:'top 88%', toggleActions:'play none none none' }
    });
  });

  /* tag cloud stagger */
  document.querySelectorAll('.interest-group').forEach(group=>{
    const tags = group.querySelectorAll('.tag');
    gsap.to(tags,{
      opacity:1, duration:0.4, stagger:0.025, ease:'power1.out',
      scrollTrigger:{ trigger: group, start:'top 80%', toggleActions:'play none none none' }
    });
  });

  /* card grid stagger w/ scale */
  document.querySelectorAll('.card').forEach((card,i)=>{
    gsap.fromTo(card,
      {opacity:0, y:24, scale:0.9},
      {opacity:1, y:0, scale:1, duration:0.6, ease:'back.out(1.4)',
       scrollTrigger:{ trigger: card, start:'top 85%', toggleActions:'play none none none' }}
    );
  });

  /* timeline reveal top-to-bottom */
  gsap.utils.toArray('.tl-item').forEach(item=>{
    gsap.from(item,{
      opacity:0, y:30, duration:0.7, ease:'power3.out',
      scrollTrigger:{ trigger:item, start:'top 85%', toggleActions:'play none none none' }
    });
  });

  /* about stats stagger */
  gsap.from('.about-stat',{
    opacity:0, x:20, duration:0.5, stagger:0.08, ease:'power2.out',
    scrollTrigger:{ trigger:'.about-stats', start:'top 85%', toggleActions:'play none none none' }
  });
  gsap.from('.about-text p',{
    opacity:0, y:16, duration:0.6, stagger:0.12, ease:'power2.out',
    scrollTrigger:{ trigger:'.about-text', start:'top 85%', toggleActions:'play none none none' }
  });

  /* resume panel */
  gsap.from('.resume-panel',{
    opacity:0, y:24, duration:0.7, ease:'power3.out',
    scrollTrigger:{ trigger:'.resume-panel', start:'top 85%', toggleActions:'play none none none' }
  });

  /* goals stagger */
  gsap.utils.toArray('.goal-item').forEach((g,i)=>{
    gsap.from(g,{
      opacity:0, x: i%2===0?-16:16, duration:0.5,
      scrollTrigger:{ trigger:g, start:'top 90%', toggleActions:'play none none none' }
    });
  });

  /* contact reveal */
  gsap.from('.contact-email',{
    opacity:0, scale:0.9, duration:0.7, ease:'back.out(1.4)',
    scrollTrigger:{ trigger:'.contact-email', start:'top 85%', toggleActions:'play none none none' }
  });

  /* nav active link highlighting */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');
  sections.forEach(sec=>{
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 50%',
      end: 'bottom 50%',
      onEnter: ()=>setActive(sec.id),
      onEnterBack: ()=>setActive(sec.id)
    });
  });
  function setActive(id){
    navLinks.forEach(l=>l.classList.toggle('active', l.getAttribute('href')==='#'+id));
  }

  ScrollTrigger.refresh();
  initSkillsConstellation();
}

/* smooth-scroll for nav anchor links via lenis */
document.querySelectorAll('.nav-links a, .contact-email').forEach(a=>{
  a.addEventListener('click', e=>{
    const href = a.getAttribute('href');
    if(href && href.startsWith('#')){
      e.preventDefault();
      const target = document.querySelector(href);
      if(target){
        if(lenis){ lenis.scrollTo(target, {duration:1.3}); }
        else target.scrollIntoView({behavior:'smooth'});
      }
    }
  });
});

window.addEventListener('resize', ()=>{ if(window.ScrollTrigger) ScrollTrigger.refresh(); });

/* ================= SKILLS CONSTELLATION ================= */
function initSkillsConstellation(){
  const wrap = document.getElementById('skills-canvas-wrap');
  const canvas = document.getElementById('skills-canvas');
  const ctx = canvas.getContext('2d');
  const tooltip = document.getElementById('skill-tooltip');

  const technical = ['Research','Professional Email Writing','Documentation','Project Planning','Computer Troubleshooting','Windows Configuration','AI Prompt Engineering','Digital Organization'];
  const soft = ['Analytical Thinking','Critical Thinking','Curiosity','Fast Learner','Independent Learning','Attention to Detail','Organization','Persistence'];

  let W,H,nodes=[],mouse={x:-9999,y:-9999};
  let animated = false;

  function layout(){
    W = wrap.clientWidth; H = wrap.clientHeight;
    canvas.width = W; canvas.height = H;
    nodes = [];
    const cx1 = W*0.30, cy1 = H*0.5, cx2 = W*0.70, cy2 = H*0.5;
    placeCluster(technical, cx1, cy1, Math.min(W,H)*0.30, '#64ffda', 0);
    placeCluster(soft, cx2, cy2, Math.min(W,H)*0.30, '#ff6b4a', technical.length);
  }
  function placeCluster(list, cx, cy, radius, color, offset){
    list.forEach((name,i)=>{
      const angle = (i/list.length)*Math.PI*2 + offset*0.3;
      const r = radius * (0.45 + Math.random()*0.55);
      nodes.push({
        name, color,
        x: cx + Math.cos(angle)*r,
        y: cy + Math.sin(angle)*r,
        baseX: cx + Math.cos(angle)*r,
        baseY: cy + Math.sin(angle)*r,
        r: 4 + Math.random()*2.5,
        scale: 0,
        targetScale: 1,
        delay: (offset>0?0.4:0) + i*0.05,
        twinklePhase: Math.random()*Math.PI*2,
        drift: Math.random()*0.6+0.3
      });
    });
  }
  layout();
  window.addEventListener('resize', layout);

  function clusterLines(list, startIdx){
    const lines = [];
    for(let i=0;i<list;i++){
      for(let j=i+1;j<list;j++){
        if(Math.random()<0.35) lines.push([startIdx+i, startIdx+j]);
      }
    }
    return lines;
  }
  const lines = [...clusterLines(technical.length,0), ...clusterLines(soft.length, technical.length)];
  const lineProgress = lines.map(()=>0);

  let startTime = null;
  function animate(ts){
    if(!startTime) startTime = ts;
    const elapsed = (ts-startTime)/1000;
    ctx.clearRect(0,0,W,H);

    /* lines */
    lines.forEach((pair,idx)=>{
      const target = Math.min(1, Math.max(0,(elapsed - 0.6 - idx*0.01)));
      lineProgress[idx] += (target - lineProgress[idx])*0.08;
      const a = nodes[pair[0]], b = nodes[pair[1]];
      if(!a||!b) return;
      const prog = lineProgress[idx];
      if(prog<=0) return;
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.lineTo(a.x + (b.x-a.x)*prog, a.y + (b.y-a.y)*prog);
      ctx.strokeStyle = `rgba(100,255,218,${0.10*prog})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    /* hover highlight lines */
    let hovered = null;
    nodes.forEach(n=>{
      const dx = mouse.x-n.x, dy = mouse.y-n.y;
      if(Math.sqrt(dx*dx+dy*dy) < n.r+8) hovered = n;
    });
    if(hovered){
      lines.forEach(pair=>{
        const a=nodes[pair[0]], b=nodes[pair[1]];
        if(a===hovered || b===hovered){
          ctx.beginPath();
          ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
          ctx.strokeStyle = 'rgba(100,255,218,0.55)';
          ctx.lineWidth = 1.3;
          ctx.stroke();
        }
      });
    }

    /* nodes */
    nodes.forEach((n,i)=>{
      const appearAt = 0.3 + n.delay;
      const t = Math.min(1, Math.max(0, (elapsed-appearAt)/0.6));
      const eased = backOut(t);
      n.scale += (eased - n.scale)*1;

      const drift = Math.sin(elapsed*n.drift + n.twinklePhase)*3;
      n.x = n.baseX + drift;
      n.y = n.baseY + Math.cos(elapsed*n.drift*0.8 + n.twinklePhase)*3;

      const twinkle = 0.7 + Math.sin(elapsed*1.5 + n.twinklePhase)*0.3;
      const isHover = n===hovered;
      const radius = n.r * n.scale * (isHover?1.6:1);

      ctx.beginPath();
      ctx.arc(n.x, n.y, radius*2.2, 0, Math.PI*2);
      const glow = ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,radius*2.2);
      glow.addColorStop(0, n.color+'33');
      glow.addColorStop(1, n.color+'00');
      ctx.fillStyle = glow;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(n.x, n.y, radius, 0, Math.PI*2);
      ctx.fillStyle = n.color;
      ctx.globalAlpha = twinkle * n.scale;
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    if(hovered){
      tooltip.style.opacity = '1';
      tooltip.style.left = hovered.x+'px';
      tooltip.style.top = hovered.y+'px';
      tooltip.textContent = hovered.name;
      canvas.style.cursor = 'pointer';
    } else {
      tooltip.style.opacity = '0';
      canvas.style.cursor = 'default';
    }

    requestAnimationFrame(animate);
  }
  function backOut(t){
    const c1=1.4, c3=c1+1;
    return 1 + c3*Math.pow(t-1,3) + c1*Math.pow(t-1,2);
  }
  requestAnimationFrame(animate);

  canvas.addEventListener('mousemove', e=>{
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX-rect.left;
    mouse.y = e.clientY-rect.top;
  });
  canvas.addEventListener('mouseleave', ()=>{ mouse.x=-9999; mouse.y=-9999; });
}
