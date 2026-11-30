'use client';
import {useEffect, useRef} from 'react';

// Twelve rendered views of the supplied red-cell mesh share one texture.
export default function CellTrail() {
  const layer = useRef(null);
  useEffect(() => {
    const canvas = layer.current;
    const hero = canvas.closest('header');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const atlas = new Image();
    atlas.src = '/models/red-cell-spin.webp';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const cells = [];
    let pointer = null, frame = 0, last = 0, nextBurst = 0;
    let width = 0, height = 0;

    function resize() {
      width = hero.clientWidth;
      height = hero.clientHeight;
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(hero);
    resize();

    function burst(n) {
      for (let i = 0; i < n; i++) {
        const direction = Math.random() * Math.PI * 2;
        const speed = 18 + Math.random() * 72;
        cells.push({x:pointer.x, y:pointer.y, vx:Math.cos(direction)*speed,
          vy:Math.sin(direction)*speed-25, size:15+Math.random()*33, age:0,
          life:0.9+Math.random()*1.1, angle:direction, phase:Math.random()*12,
          spin:(Math.random()-.5)*4});
      }
      if (cells.length > 96) cells.splice(0, cells.length-96);
    }
    function draw(now) {
      frame = 0;
      const dt = Math.min((now-last)/1000, .05);
      last = now;
      ctx.clearRect(0,0,width,height);
      if (pointer && now >= nextBurst) { burst(3); nextBurst = now+70; }
      for (let i=cells.length-1; i>=0; i--) {
        const c=cells[i];
        c.age+=dt;
        if(c.age>=c.life){cells.splice(i,1);continue;}
        c.x+=c.vx*dt; c.y+=c.vy*dt; c.angle+=c.spin*dt;
        const f=Math.floor(c.phase+c.age*7)%12;
        if(atlas.complete && atlas.naturalWidth) {
          const tile=atlas.naturalWidth/4;
          ctx.save();
          ctx.translate(c.x,c.y);ctx.rotate(c.angle);
          ctx.globalAlpha=Math.min(1,(c.life-c.age)*2);
          ctx.drawImage(atlas,(f%4)*tile,Math.floor(f/4)*tile,tile,tile,-c.size/2,-c.size/2,c.size,c.size);
          ctx.restore();
        }
      }
      if(pointer || cells.length) frame=requestAnimationFrame(draw);
    }
    function track(event) {
      if(reduced.matches || document.hidden)return;
      const rect=hero.getBoundingClientRect();
      pointer={x:event.clientX-rect.left,y:event.clientY-rect.top};
      hero.style.setProperty('--depth',((pointer.x/width-.5)*14)+'px');
      if(!frame){burst(9);last=performance.now();frame=requestAnimationFrame(draw);}
    }
    function leave(){pointer=null;hero.style.setProperty('--depth','0px');}
    function stop(){
      leave();cells.length=0;cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,width,height);
    }
    function onScroll(){leave();}
    hero.addEventListener('pointerenter',track);
    hero.addEventListener('pointermove',track);
    hero.addEventListener('pointerdown',track);
    hero.addEventListener('pointerup',touchEnd);
    function touchEnd(e){if(e.pointerType==='touch')leave();}
    hero.addEventListener('pointerleave',leave);
    hero.addEventListener('pointercancel',leave);
    window.addEventListener('scroll',onScroll,{passive:true});
    reduced.addEventListener('change',stop);
    document.addEventListener('visibilitychange',stop);
    return ()=>{
      observer.disconnect();stop();
      for(const type of ['pointerenter','pointermove','pointerdown'])hero.removeEventListener(type,track);
      hero.removeEventListener('pointerup',touchEnd);
      hero.removeEventListener('pointerleave',leave);hero.removeEventListener('pointercancel',leave);
      window.removeEventListener('scroll',onScroll);
      reduced.removeEventListener('change',stop);document.removeEventListener('visibilitychange',stop);
    };
  },[]);
  return <canvas className="cell-trail" aria-hidden="true" ref={layer}/>;
}
