/* 천천히 흩날리는 꽃잎 */
(() => {
  const canvas = VN.$('petals'), ctx = canvas.getContext('2d');
  const TINTS = ['#fdeef4', '#f6d9e6', '#eccadd'];
  let w = 0, h = 0, dpr = 1, list = [], raf = 0, last = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // 꽃잎 모양은 미리 그려 두고 돌려 쓴다. 마지막은 아주 가까운, 초점이 나간 꽃잎.
  const sprites = [...TINTS.map(c => draw(c, 0)), draw(TINTS[1], 5)];
  function draw(color, blur) {
    const s = document.createElement('canvas'); s.width = s.height = 96;
    const c = s.getContext('2d');
    c.translate(48, 48);
    if (blur) c.filter = `blur(${blur}px)`;
    const shape = () => { c.beginPath(); c.moveTo(0, 34); c.bezierCurveTo(-30, 14, -26, -24, -6, -34); c.lineTo(0, -27); c.lineTo(6, -34); c.bezierCurveTo(26, -24, 30, 14, 0, 34); };
    shape(); c.fillStyle = color; c.fill();
    c.save(); shape(); c.clip();
    c.fillStyle = 'rgba(190,150,190,.28)';
    c.beginPath(); c.moveTo(0, 36); c.quadraticCurveTo(6, 0, 1, -30); c.lineTo(40, -30); c.lineTo(40, 36); c.fill();
    c.restore();
    return s;
  }

  function spawn(anywhere) {
    const near = Math.random() < .08, depth = near ? 1.6 : rnd(.45, 1.1);
    const base = Math.min(w, h) * .019 + 5;
    return {
      x: rnd(-.15, 1) * w, y: anywhere ? rnd(0, h) : -40,
      size: base * depth, vy: rnd(13, 21) * (.6 + depth * .5), vx: rnd(8, 17) * (.6 + depth * .4),
      a: rnd(0, 6.3), va: rnd(-.35, .35), flip: rnd(0, 6.3), vf: rnd(.5, 1.1), sway: rnd(0, 6.3),
      sprite: sprites[near ? 3 : Math.floor(rnd(0, 3))], alpha: near ? .6 : rnd(.7, .95),
    };
  }

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const pw = w, ph = h;
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    if (pw && ph) for (const p of list) { p.x *= w / pw; p.y *= h / ph; }
    fill();
  }

  function fill() {
    const level = +VN.settings.get('petals');
    const n = Math.round([0, 9, 20, 36][level] * (w > h ? 1.25 : .85));
    while (list.length < n) list.push(spawn(true));
    list.length = n;
    paint();
  }

  function paint() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const p of list) {
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.a);
      ctx.scale(1, .35 + .65 * Math.abs(Math.cos(p.flip)));
      ctx.globalAlpha = p.alpha;
      ctx.drawImage(p.sprite, -p.size, -p.size, p.size * 2, p.size * 2);
      ctx.restore();
    }
  }

  function tick(t) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((t - last) / 1000, .05); last = t;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      p.sway += dt * .7; p.flip += p.vf * dt; p.a += p.va * dt;
      p.x += (p.vx + Math.sin(p.sway) * 14) * dt;
      p.y += (p.vy + Math.cos(p.sway * 1.3) * 5) * dt;
      if (p.y > h + 50 || p.x > w + 60) list[i] = spawn(false);
    }
    paint();
  }

  new ResizeObserver(resize).observe(canvas);
  VN.settings.watch(() => {
    cancelAnimationFrame(raf);
    if (w) fill();
    if (VN.settings.get('motion') === 'on') raf = requestAnimationFrame(t => { last = t; tick(t); });
  });
})();
