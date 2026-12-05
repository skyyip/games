// A fixed glass with damped spoon strokes, liquid waves and rate-dependent spills.
export function installLemonAnimation(button) {
  const glass = button.querySelector('.bonus-glass');
  glass.innerHTML = `<svg viewBox="0 0 260 280" focusable="false" aria-hidden="true">
    <defs>
      <linearGradient id="lemon-steel"><stop stop-color="#64777e"/><stop offset=".35" stop-color="#f8ffff"/><stop offset=".55" stop-color="#a5b7bf"/><stop offset=".8" stop-color="#eef8fa"/><stop offset="1" stop-color="#566a74"/></linearGradient>
      <linearGradient id="lemon-tea" x2="0" y2="1"><stop stop-color="#e2a240" stop-opacity=".85"/><stop offset="1" stop-color="#934115" stop-opacity=".95"/></linearGradient>
      <clipPath id="lemon-cup"><path d="M64 82L78 242Q130 258 182 242L196 82Z"/></clipPath>
    </defs>
    <ellipse cx="130" cy="258" rx="69" ry="8" fill="#714621" opacity=".15"/>
    <path d="M62 82L77 244Q130 262 183 244L198 82" fill="#f3fbff" fill-opacity=".45" stroke="#849a9b" stroke-width="3"/>
    <ellipse cx="130" cy="82" rx="68" ry="11" fill="#f5ffff" fill-opacity=".35" stroke="#849a9b" stroke-width="3"/>
    <g clip-path="url(#lemon-cup)">
      <path class="tea-liquid" fill="url(#lemon-tea)"/>
      <ellipse class="tea-surface" cx="130" cy="110" rx="66" ry="10" fill="#f4c05b" fill-opacity=".6"/>
      <g class="tea-ice" fill="#f1ffff" fill-opacity=".6" stroke="#fff7dc" stroke-width="2"><rect x="81" y="105" width="26" height="25" rx="5" transform="rotate(-14 94 118)"/><rect x="153" y="106" width="27" height="26" rx="5" transform="rotate(19 166 119)"/></g>
      <g class="tea-lemon"><circle r="31" fill="#ffcb36" stroke="#fff6a5" stroke-width="3"/><circle r="26" fill="#ffe58a"/>${Array.from({length:8},(_,i)=>`<path d="M0 0L0 -26" stroke="#fff6ba" stroke-width="2" transform="rotate(${i*45})"/>`).join('')}<circle r="4" fill="#fff6ba"/></g>
    </g>
    <g class="tea-spoon" fill="url(#lemon-steel)" stroke="#637984" stroke-width="1"><path d="M148 17Q153 12 156 18L139 181L131 181Z"/><ellipse cx="134" cy="185" rx="11" ry="18" transform="rotate(7 134 185)"/><path d="M151 22L136 168" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2"/><ellipse cx="134" cy="184" rx="6" ry="12" fill="#697d85" fill-opacity=".3"/></g>
    <path d="M73 95L86 235M187 94L175 236" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>
    <path d="M63 83Q130 107 197 83M78 244Q130 261 182 244" fill="none" stroke="#aabfc0" stroke-width="3"/>
    <g class="tea-drops" fill="#c67b27" stroke="#ffe4a0" stroke-width=".7"/>
  </svg>`;
  const liquid = glass.querySelector('.tea-liquid'), surface = glass.querySelector('.tea-surface');
  const spoon = glass.querySelector('.tea-spoon'), lemon = glass.querySelector('.tea-lemon');
  const ice = glass.querySelector('.tea-ice'), drops = glass.querySelector('.tea-drops');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, last = 0, depth = 0, speed = 0, wave = 0, waveSpeed = 0;
  let crush = 0, loss = 0, taps = [], particles = [], lastSpill = -Infinity, stroke = 0;
  const gentle = () => motion.matches || document.body.classList.contains('show-gentle');
  function draw() {
    const y = 110 + loss, tilt = wave * .5;
    liquid.setAttribute('d', `M60 ${y+wave}Q130 ${y-wave*.4} 200 ${y-wave}V263H60Z`);
    surface.setAttribute('transform', `translate(0 ${loss}) rotate(${-tilt} 130 110)`);
    spoon.setAttribute('transform', `translate(${wave*.06} ${depth}) rotate(${wave*.08} 134 185)`);
    lemon.setAttribute('transform', `translate(${128+wave*.12} ${213+Math.max(0,depth)*.25}) rotate(${wave*.4}) scale(${1-crush*.12} ${1-crush*.3-Math.max(0,depth)*.008})`);
    ice.setAttribute('transform', `translate(${wave*.12} ${loss+Math.abs(depth)*.1}) rotate(${-tilt} 130 110)`);
    button.dataset.spilling = String(particles.length > 0);
  }
  function stop() {
    cancelAnimationFrame(frame); frame = 0; last = 0;
    depth = speed = wave = waveSpeed = 0; particles = []; drops.replaceChildren(); draw();
  }
  function reset() {
    crush = loss = stroke = 0; taps = []; lastSpill = -Infinity; stop();
  }
  function animate(now) {
    frame = 0;
    if (gentle() || !button.isConnected || button.hidden) { stop(); return; }
    const dt = last ? Math.min((now-last)/1000, 1/30) : 1/60; last = now;
    speed += (-depth*240-speed*19)*dt; depth += speed*dt;
    waveSpeed += (-wave*155-waveSpeed*9)*dt; wave += waveSpeed*dt;
    for (const p of particles) {
      p.life -= dt; p.x += p.vx*dt; p.vy += 420*dt; p.y += p.vy*dt;
      p.node.setAttribute('cx',p.x); p.node.setAttribute('cy',p.y);
      p.node.setAttribute('opacity',Math.min(1,p.life*4));
      if (p.life <= 0) p.node.remove();
    }
    particles = particles.filter(p=>p.life>0); draw();
    if (particles.length || Math.abs(depth)+Math.abs(speed)+Math.abs(wave)+Math.abs(waveSpeed)>.08) frame=requestAnimationFrame(animate);
    else { depth = speed = wave = waveSpeed = 0; last = 0; draw(); }
  }
  function tap(count) {
    crush = Math.min(1,count/60);
    if (gentle()) { stop(); return; }
    const now = performance.now(); taps = taps.filter(t=>now-t<800); taps.push(now);
    depth = Math.min(10,depth+3); speed = Math.min(105,speed+70);
    const side = ++stroke%2 ? -1 : 1;
    waveSpeed = side*Math.min(310,100+taps.length*25);
    if (taps.length>=6 && now-lastSpill>220 && particles.length<24) {
      lastSpill = now; loss = Math.min(14,loss+1.5); wave = side*28;
      for (let i=0;i<5;i++) {
        const node = document.createElementNS('http://www.w3.org/2000/svg','ellipse');
        node.setAttribute('rx',2+i%3); node.setAttribute('ry',3+i%2); drops.append(node);
        particles.push({node,x:side<0?64:196,y:83,vx:side*(48+i*19),vy:-100-i*16,life:.55+i*.025});
      }
    }
    draw(); if(!frame) frame=requestAnimationFrame(animate);
  }
  motion.addEventListener('change',()=>{if(gentle())stop();});
  reset(); return {reset,tap,stop};
}
