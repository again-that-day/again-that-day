/* 배경 그림을 불러오고 회차와 시간에 맞는 색감을 입힌다. 원본 파일은 그대로 둔다 */
VN.createPlaces = route => {
  const files = {}, graded = new Map();
  const image = place => files[place] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(place)); i.src = route.sceneBackgrounds[place].image; });
  async function get(place, tone) {
    const id = place + '/' + tone;
    if (graded.has(id)) return graded.get(id);
    const img = await image(place), t = route.tones[tone], c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d'), all = (op, color, a = 1) => { x.globalCompositeOperation = op; x.globalAlpha = a; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1; };
    x.drawImage(img, 0, 0);
    if (t.sat < 1) all('saturation', '#808080', 1 - t.sat);
    all('multiply', t.multiply); all('source-over', t.lift);
    const bg = route.sceneBackgrounds[place], W = c.width, H = c.height; x.globalCompositeOperation = 'source-over';
    // 하늘 쪽부터 덮는 노을이나 저녁 빛
    if (t.grad) { const g = x.createLinearGradient(0, 0, 0, H); t.grad.forEach((k, i) => g.addColorStop(i / (t.grad.length - 1), k)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    // 창밖이 어두워진 밤. 그림은 그대로 두고 유리 자리만 덮는다
    if (t.night && bg.glass) for (const q of bg.glass) { const g = x.createLinearGradient(0, q[0][1] * H, 0, q[2][1] * H); g.addColorStop(0, 'rgba(38,40,88,.9)'); g.addColorStop(1, 'rgba(92,72,122,.8)'); x.fillStyle = g; x.beginPath(); q.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * W, b * H)); x.fill(); }
    if (t.lamps) {
      x.globalCompositeOperation = 'lighter';
      for (const [a, b, c2, d] of bg.panes || []) { const g = x.createLinearGradient(0, b * H, 0, d * H); g.addColorStop(0, 'rgba(150,104,40,.55)'); g.addColorStop(1, 'rgba(190,140,70,.62)'); x.fillStyle = g; x.fillRect(a * W, b * H, (c2 - a) * W, (d - b) * H); }
      x.globalCompositeOperation = 'screen';
      for (const [a, b, r] of bg.lamps || []) { const g = x.createRadialGradient(a * W, b * H, 0, a * W, b * H, r * W); g.addColorStop(0, 'rgba(255,230,184,.95)'); g.addColorStop(.12, 'rgba(255,206,150,.6)'); g.addColorStop(.45, 'rgba(236,160,130,.2)'); g.addColorStop(1, 'rgba(236,160,130,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
      x.globalCompositeOperation = 'source-over';
    }
    graded.set(id, c);
    if (graded.size > 6) graded.delete(graded.keys().next().value);
    return c;
  }
  return { get, image };
};

/* 앨범 사진: 찍은 자리와 색감만 저장해 두고 그때그때 다시 그린다 */
VN.photo = (() => {
  let places = null, route = null;
  return {
    bind(r, p) { route = r; places = p; },
    async draw(cv, { place, tone, x, y, h, blur = 0 }) {
      const pic = await places.get(place, tone); if (!cv.isConnected && !cv.dataset.keep) return;
      const W = cv.clientWidth || 320, H = cv.clientHeight || 240, k = Math.min(devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(W * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
      const sh = h * pic.height, sw = Math.min(sh * W / H, pic.width), sx = Math.min(pic.width - sw, Math.max(0, x * pic.width - sw / 2)), sy = Math.min(pic.height - sh, Math.max(0, y * pic.height - sh / 2));
      const c = cv.getContext('2d'); c.globalAlpha = 1; c.drawImage(pic, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
      // 초점이 어긋난 만큼 조금 밀어 겹쳐 그린다
      if (blur > .05) for (const d of [-1, 1, -2, 2]) { c.globalAlpha = .3; c.drawImage(pic, sx, sy, sw, sh, d * blur * cv.width * .006, 0, cv.width, cv.height); }
      c.globalAlpha = 1;
    },
  };
})();
