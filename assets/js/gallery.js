// Each exhibit has a different medium. The controls and keyboard model stay the same.
(() => {
  const {$,$$} = Core;
  const {reduce,store}=SBM;
  const projects=SOBLYSS.projects.filter(p=>!p.hidden);
  const num=n=>String(n).padStart(2,'0');
  const mira=['Головна','Про нас','Історії','Формати','Процес','Відгуки','Цитата','Заявка'];
  const stops=[0,750,2378,3495,4245,5375,6314,7435];
  // Кількість кадрів і крок. Сама розмітка робіт є в index.html (див. _build/build.js).
  const channel={'mira-wedding':{n:8,step:4.2},pilates:{n:11,step:3.3},creatives:{n:3,step:3.8}};
  function listen(el,prev,next){
    el.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();(e.key==='ArrowLeft'?prev:next)();
    });
    let start;
    el.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
    el.addEventListener('touchend',e=>{
      const end=e.changedTouches[0];if(!start||!end)return;
      const delta=end.clientX-start.clientX;
      const selection=e.target.closest('button[data-to]');
      if(selection && Math.hypot(delta,end.clientY-start.clientY)<10){
        // A browser can suppress the synthetic click after a fast swipe.
        // Select on a stationary tap, leaving drags and native scrolling alone.
        if(e.cancelable)e.preventDefault();
        selection.click();
      }else if(!e.target.closest('.reel') && Math.abs(delta)>40 && Math.abs(delta)>Math.abs(end.clientY-start.clientY)*1.4){
        (delta>0?prev:next)();
      }
      start=null;
    },{passive:false});
  }
  const back=store.get('sbBack'), resumed=back && Date.now()-back.at<30000;
  const recent=store.get('homeScene');
  const returned=performance.getEntriesByType('navigation')[0]?.type==='back_forward';
  store.del('sbBack');
  for(const project of projects){
    const {id}=project, m=channel[id];
    if(!m)continue;
    const item=document.getElementById('work-'+id);
    if(!item)continue;
    const windowEl=$('.window',item);
    const group=id==='mira-wedding'?'.pocket img':id==='creatives'?'.campaign':'.slides img';
    let state=resumed&&back.id===id?Math.floor(back.t/m.step)%m.n:0;
    if((returned||resumed)&&recent?.id===id)state=recent.frame;
    let globalPause=reduce,recording=false,seen=false;
    let paused=Boolean((returned||resumed)&&recent?.id===id&&recent.paused);
    const isMira=id==='mira-wedding';
    const panorama=isMira?$('.desktop img',item):null;
    const cursor={y:stops[state]};
    let timer,scrollTween,manualMove=false,movie;
    function paintScroll(){
      panorama.style.transform='translateY('+(-100*cursor.y/8185)+'%)';
      item.dispatchEvent(new Event('miramove'));
    }
    function autoplay(){
      clearTimeout(timer);
      const visible=seen&&!recording&&!document.hidden;
      const running=visible&&!globalPause&&!paused;
      item.classList.toggle('in-view',visible);
      if(scrollTween){
        scrollTween.paused(!(visible&&(running||manualMove)));
        return;
      }
      if(running){
        const hold=isMira?(state===0||state===7?740:560):id==='pilates'?2550:5300;
        timer=setTimeout(()=>go(state+1,false),hold);
      }
    }
    function moveMira(manual,initial){
      const target=stops[state];
      scrollTween?.kill();scrollTween=null;
      if(initial||reduce||globalPause||!seen||cursor.y===target){
        cursor.y=target;paintScroll();return;
      }
      const distance=Math.abs(target-cursor.y);
      const duration=distance>4000 ? 2.08 : manual ? .86 : Math.min(1.98,1.38+distance/2900);
      manualMove=manual;
      scrollTween=gsap.to(cursor,{y:target,duration,ease:'sine.inOut',onUpdate:paintScroll,
        onComplete:()=>{scrollTween=null;autoplay()}});
    }
    function go(frame,manual=true,initial=false){
      state=(frame+m.n)%m.n;
      item.dataset.slide=String(state);
      if(manual)paused=true;
      if(isMira)moveMira(manual,initial);
      $$(group,item).forEach((el,i)=>{
        const on=i===(isMira?(state<2?0:state<4?1:2):state);
        el.classList.toggle('shown',on);el.setAttribute('aria-hidden',String(!on));
      });
      $('.count',item).textContent=num(state+1)+' / '+num(m.n);
      $$('[data-to]',item).forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.to===state)));
      const reel=$('.reel',item);
      if(reel&&reel.scrollWidth>reel.clientWidth+2){
        const thumb=reel.children[state];
        reel.scrollTo({left:thumb.offsetLeft-(reel.clientWidth-thumb.offsetWidth)/2,behavior:reduce||initial?'instant':'smooth'});
      }
      if(isMira){$('.medium',item).textContent=mira[state];item.dispatchEvent(new Event('miramove'))}
      autoplay();
    }
    const prev=()=>go(state-1), next=()=>go(state+1);
    $('.prev',item).onclick=prev;$('.next-frame',item).onclick=next;
    windowEl.addEventListener('keydown',e=>{
      if(e.code!=='Space'||e.repeat)return;
      e.preventDefault();
      paused=!(paused||globalPause);
      globalPause=false;manualMove=false;autoplay();
    });
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)movie?.pause();
      autoplay();
    });
    const source=SOBLYSS.recordings?.[id];
    const media=$('.media',item);
    if(source){
      media.insertAdjacentHTML('afterbegin','<div class="media-switch"><button aria-pressed="true">Галерея</button><button aria-pressed="false">Відео</button></div>');
      movie=document.createElement('video');movie.controls=true;movie.playsInline=true;movie.muted=true;movie.className='recording';movie.hidden=true;movie.src=source;
      media.append(movie);
      const options=$$('.media-switch button',item);
      function switchMode(on){
        recording=on;
        $$('.window,.reel,.transport',item).forEach(el=>el.hidden=on);
        options.forEach((el,k)=>el.setAttribute('aria-pressed',String(+on===k)));
        movie.hidden=!on;
        if(on&&!globalPause)movie.play().catch(()=>{});else movie.pause();
        autoplay();
      }
      movie.onerror=()=>{switchMode(false);$('.media-switch',item).hidden=true};
      options[0].onclick=()=>switchMode(false);
      options[1].onclick=()=>switchMode(true);
      new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)movie.pause()}).observe(movie);
    }
    document.addEventListener('motionchange',e=>{globalPause=e.detail;manualMove=false;if(globalPause)movie?.pause();else paused=false;autoplay()});
    $$('[data-to]',item).forEach(el=>el.onclick=()=>go(+el.dataset.to));
    $('.case-link',item).addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
      const n=id==='pilates'?[0,1,2,3,3,4,4,5,5,6,7][state]:state;
      store.set('sbCase',{id,y:scrollY,t:n*m.step+1.2,at:Date.now()});
      store.set('homeScene',{id,frame:state,paused});
    });
    listen(item,prev,next);
    go(state,false,true);
    new IntersectionObserver(([entry])=>{
      seen=entry.intersectionRatio>=.5;
      autoplay();
    },{threshold:[0,.5]}).observe(windowEl);
  }
  if(resumed && !location.hash){
    const last=document.getElementById('work-'+back.id);
    if(last)document.fonts.ready.then(()=>{
      last.scrollIntoView({block:'center',behavior:'instant'});
      $('.case-link',last).focus({preventScroll:true});
    });
  }
})();
