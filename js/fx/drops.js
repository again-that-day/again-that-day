/* 휴대폰 액정에 떨어지는 눈물방울.
   방울마다 화면을 한 벌 더 겹쳐 조금 크게 비추고(볼록한 물), 가장자리는 반대로 눌러 비춰 글자와 배경이 굴절되어 보인다.
   누르거나 스크롤하는 것은 모두 아래 화면으로 지나간다. 특수 필터를 쓰지 않아 휴대폰 브라우저에서도 똑같이 보인다. */
VN.createDrops = (glass, face) => {
  const node = cls => { const e = document.createElement('div'); e.className = cls; return e; };
  const layer = node('tear-layer'), log = face.querySelector('.log'), live = new Set(); glass.append(layer);
  let timer = 0, raf = 0, count = 0, still = false;
  const SHAPES = ['54% 46% 50% 50%/56% 52% 48% 44%', '48% 52% 56% 44%/50% 58% 42% 50%', '52% 48% 46% 54%/46% 50% 50% 54%'];

  function copy(cls) { const c = face.cloneNode(true); c.classList.add(cls); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); c.querySelectorAll('button').forEach(b => { b.tabIndex = -1; }); return c; }
  // 방울이 놓인 자리의 화면을 그 자리에 맞춰 비춘다
  function place(d) {
    d.el.style.transform = `translate(${d.x - d.r}px,${d.y - d.r}px)`;
    for (const [c, k] of [[d.rim, .9], [d.lens, 1.17]]) { c.style.left = `${d.r - d.x}px`; c.style.top = `${d.r - d.y}px`; c.style.transformOrigin = `${d.x}px ${d.y}px`; c.style.transform = `scale(${k})`; }
  }
  const follow = () => { for (const d of live) for (const c of [d.rim, d.lens]) c.querySelector('.log').scrollTop = log.scrollTop; };
  log.addEventListener('scroll', follow, { passive: true });

  function land(x, y, r) {
    const el = node('tear-drop'), body = node('tear-body'), d = { x, y, r, el, rim: copy('rim'), lens: copy('lens'), born: performance.now(), y0: y };
    const W = glass.clientWidth, H = glass.clientHeight;
    el.style.width = el.style.height = body.style.width = body.style.height = r * 2 + 'px'; body.style.borderRadius = SHAPES[count % 3];
    for (const c of [d.rim, d.lens]) { c.style.width = W + 'px'; c.style.height = H + 'px'; }
    const eye = node('tear-lens'); eye.append(d.lens); body.append(d.rim, eye, node('tear-shine'));
    el.append(body); layer.append(el); live.add(d); place(d); follow();
    if (still) body.animate([{ opacity: 0 }, { opacity: 1 }], 900);
    else body.animate([{ scale: .35 }, { scale: '1.16 1.1', offset: .4 }, { scale: '.95 .97', offset: .7 }, { scale: 1 }], { duration: 420, easing: 'ease-out' });
    return d;
  }
  function dry(d) { if (d.gone) return; d.gone = true; const a = d.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 2600, fill: 'forwards' }); a.onfinish = () => { d.el.remove(); live.delete(d); }; }

  function fall() {
    const W = glass.clientWidth, H = glass.clientHeight, r = Math.min(W, 420) * (.036 + Math.random() * .034);
    let x, y, tries = 0;
    do { x = W * (.16 + Math.random() * .68); y = H * (.2 + Math.random() * .42); } while (++tries < 20 && [...live].some(d => Math.hypot(d.x - x, d.y - y) < (d.r + r) * 1.9));
    const hit = () => {
      if (!timer) return;
      const d = land(x, y, r); count++; VN.sound.play('tear');
      if (count % 3 === 0) land(x + r * (Math.random() < .5 ? -1.6 : 1.6), y - r * .7, r * .24); // 가끔 아주 작은 방울이 곁에 튄다
      if (!still && count % 4 === 2) d.slide = performance.now() + 1500;                         // 가끔 한 방울이 조금 흘러내린다
      if (d.slide && !raf) raf = requestAnimationFrame(slip);
      if (live.size > 6) dry([...live].filter(d => !d.gone).sort((a, b) => a.born - b.born)[0]);
    };
    if (still) { hit(); return; }
    // 눈에서 떨어지는 방울: 가까울 때 크고 흐리다가 액정에 닿는다
    const f = node('tear-fall'); f.style.width = f.style.height = r * 2 + 'px'; f.style.left = x - r + 'px'; f.style.top = y - r + 'px'; layer.append(f);
    f.animate([{ scale: 3, opacity: 0, filter: 'blur(9px)', translate: '0 -46px' }, { opacity: .5, offset: .6 }, { scale: .5, opacity: .85, filter: 'blur(1px)', translate: '0 0' }], { duration: 460, easing: 'cubic-bezier(.5,0,.9,.6)' }).onfinish = () => { f.remove(); hit(); };
  }
  function slip(t) {
    let more = false;
    for (const d of live) if (d.slide) {
      const k = Math.min(1, Math.max(0, (t - d.slide) / 5200)), e = k * k * (3 - 2 * k);
      d.y = d.y0 + glass.clientHeight * .055 * e; place(d); if (k < 1) more = true; else d.slide = 0;
    }
    raf = more ? requestAnimationFrame(slip) : 0;
  }
  return {
    start(calm) {
      still = calm;
      const next = ms => { timer = setTimeout(() => { if (!document.hidden) fall(); for (const d of live) if (performance.now() - d.born > 13000) dry(d); next(1700 + Math.random() * 1500); }, ms); };
      next(0);
    },
    stop() { clearTimeout(timer); timer = 0; cancelAnimationFrame(raf); raf = 0; log.removeEventListener('scroll', follow); layer.remove(); live.clear(); },
  };
};
