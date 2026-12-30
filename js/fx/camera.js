/* 배경 그림 한 장 안에서 움직이는 카메라. 그림은 고치지 않고 보이는 자리만 옮긴다.
   자리: { x, y: 바라보는 가운데(0~1), h: 보이는 높이(1이면 전체), roll: 기울기(도) } */
VN.createCamera = (host, src) => {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  host.append(canvas);
  const img = new Image();
  let pic = img;  // 지금 그리는 그림. 색감을 입히면 캔버스가 된다
  const pose = { x: .5, y: .5, h: 1, roll: 0 };
  let raf = 0, move = null, jolt = 0, loading = null;
  const lively = () => VN.settings.get('motion') === 'on';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function draw(t = 0) {
    const W = canvas.width, H = canvas.height, iw = pic.naturalWidth ?? pic.width, ih = pic.naturalHeight ?? pic.height;
    if (!W || !iw) return;
    const s = t / 1000, on = lively() ? 1 : 0, roll = pose.roll * Math.PI / 180;
    // 숨 쉬듯 아주 조금 흔들린다. 그림 밖은 절대 보이지 않는다
    const h = Math.min(pose.h * (1 + on * Math.sin(s * .8) * .006), 1, iw / (ih * W / H));
    const w = h * ih * W / H / iw;
    const c = Math.cos(roll), n = Math.abs(Math.sin(roll)), grow = Math.max(c + n * H / W, c + n * W / H);
    const vw = Math.min(w, 1), scale = H / (h * ih) * grow;
    const x = clamp(pose.x + on * Math.sin(s * .43) * .006 * h, vw / 2, 1 - vw / 2), y = clamp(pose.y + on * Math.sin(s * .9) * .008 * h, h / 2, 1 - h / 2);
    ctx.setTransform(1, 0, 0, 1, W / 2 + Math.cos(s * 47) * jolt * H * .006, H / 2 + Math.sin(s * 55) * jolt * H * .009);
    ctx.rotate(roll);
    const k = scale * (1 + Math.min(jolt, 1) * .03);
    ctx.scale(k, k);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(pic, -x * iw, -y * ih);
  }

  // 여러 자리를 부드럽게 잇는다. 크기는 비율로 섞어야 당기고 미는 속도가 고르다
  function along(points, k) {
    const n = points.length - 1, f = Math.min(k * n, n - 1e-6), i = Math.floor(f), u = f - i;
    const at = j => points[clamp(j, 0, n)];
    const mix = get => {
      const a = get(at(i - 1)), b = get(at(i)), c = get(at(i + 1)), d = get(at(i + 2));
      return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
    };
    pose.x = mix(p => p.x); pose.y = mix(p => p.y); pose.roll = mix(p => p.roll ?? 0);
    pose.h = Math.exp(mix(p => Math.log(p.h)));
  }

  function tick(t) {
    raf = requestAnimationFrame(tick);
    if (move) {
      move.start ??= t;
      const k = Math.min(1, (t - move.start) / move.ms);
      along(move.points, k * k * (3 - 2 * k));
      if (k === 1) { const m = move; move = null; Object.assign(pose, { roll: 0 }, m.points.at(-1)); m.done(); }
    }
    jolt = jolt > .01 ? jolt * .9 : 0;
    draw(t);
  }

  function size() {
    const k = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(host.clientWidth * k); canvas.height = Math.round(host.clientHeight * k);
    draw(performance.now());
  }
  new ResizeObserver(size).observe(host);

  const api = {
    load() {
      return loading ??= new Promise(done => { img.onload = img.onerror = () => { size(); done(); }; img.src = src; });
    },
    // 다른 그림(또는 색감을 입힌 캔버스)으로 바꾼다
    use(next) { pic = next; draw(performance.now()); },
    start() { cancelAnimationFrame(raf); size(); raf = requestAnimationFrame(tick); },
    stop() { cancelAnimationFrame(raf); move = null; jolt = 0; },
    set(p) { move = null; Object.assign(pose, { roll: 0 }, p); draw(performance.now()); },
    shake(power = 1) { if (lively()) jolt = power; },
    // points 를 차례로 지나 마지막 자리에 멈춘다
    to(points, ms) {
      if (!lively()) { api.set(points.at(-1)); return Promise.resolve(); }
      return new Promise(done => { move = { points: [{ ...pose }, ...points], ms, done }; });
    },
  };
  return api;
};
