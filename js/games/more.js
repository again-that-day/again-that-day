/* 미니게임 더하기: 휴대폰 카메라(camera), 지우개 밀기(eraser). 공통 틀은 games.js 에 있다 */
(() => {
  const node = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const button = (cls, text) => { const b = node('button', cls); b.type = 'button'; b.textContent = text ?? ''; return b; };
  const still = () => VN.settings.get('motion') === 'off';

  // 급식실에서 찍은 원본 연속 사진. 사진첩에는 촬영 완료 후 전부 저장한다.
  const lunchPhotos = ["assets/photos/lunch1-01.webp","assets/photos/lunch1-02.webp","assets/photos/lunch1-03.webp","assets/photos/lunch1-04.webp","assets/photos/lunch1-05.webp","assets/photos/lunch1-06.webp","assets/photos/lunch1-07.webp"];

  /* 휴대폰 카메라: 움직이는 초점이 가운데 틀에 들어왔을 때 누른다. 세 번 가운데 한 번이라도 맞으면 성공.
     찍은 사진은 모두 결과에 담아 보낸다 (shots) */
  VN.games.camera = ({ area, conf, step, ctx, loop, done, say, later, onPress }) => {
    const card = area.closest('.game-card'), sp = ctx.route.characterSprites[step.sprite], front = ctx.route.sceneBackgrounds[ctx.place].front;
    const view = node('div', 'cam-view'), cv = node('canvas'), who = node('span', 'cam-who'), ring = node('i', 'cam-ring'), frame = node('i', 'cam-frame'), flash = node('i', 'flash');
    if (sp.ready) { const pic = node('picture'); if (sp.wide) pic.append(Object.assign(document.createElement('source'), { media: '(min-aspect-ratio: 1001/1000)', srcset: sp.wide })); pic.append(Object.assign(new Image(), { src: sp.file, alt: sp.who })); who.append(pic); } else { who.classList.add('empty'); who.innerHTML = `${sp.who}<br>그림 자리<br><small>${sp.file.split('/').pop()}</small>`; }
    view.append(cv, who); if (front) view.append(Object.assign(new Image(), { src: front, alt: '', className: 'cam-front' }));
    view.append(node('i', 'cam-lines'), frame, ring, flash);
    const bar = node('div', 'cam-bar'), last = node('span', 'cam-last'), left = node('span', 'cam-left'), tap = button('shutter-round'); tap.setAttribute('aria-label', '촬영');
    bar.append(last, tap, left); area.append(view, bar); tap.disabled = true; ring.hidden = frame.hidden = true;
    const N = conf.shots, shots = []; let t = 0, on = false, wait = false;
    const gallery = step.sprite === 'san-lunch1-photo' ? lunchPhotos : [];
    const marks = () => { left.innerHTML = Array.from({ length: N }, (_, i) => `<i class="${i < shots.length ? 'used' : ''}"></i>`).join(''); left.setAttribute('aria-label', `남은 촬영 ${N - shots.length}번`); };
    marks();
    const base = { place: ctx.place, tone: ctx.tone, x: .5, y: .5, h: .82 }, draw = () => VN.photo.draw(cv, { ...base, x: base.x + Math.sin(t * .7) * .008, y: base.y + Math.sin(t) * .008 });
    const at = () => { const u = t * 1.75 + 1.1; return [Math.sin(u), Math.sin(2 * u) * .55]; }, off = () => Math.hypot(...at());
    // 휴대폰을 꺼내 들고, 카메라가 켜진 뒤 안내와 시작 단추가 나온다
    card.classList.add('raise'); const start = button('big begin', '시작');
    later(() => { card.classList.add('awake'); VN.sound.play('unlock'); draw(); }, still() ? 50 : 900);
    later(() => { card.classList.add('ready'); area.append(start); start.focus({ preventScroll: true }); }, still() ? 100 : 1700);
    start.addEventListener('click', () => { VN.sound.play('select'); start.remove(); card.classList.add('live'); ring.hidden = frame.hidden = false; tap.disabled = false; on = true; tap.focus({ preventScroll: true }); });
    loop(dt => {
      if (!card.classList.contains('awake') || wait) return;
      t += dt; draw(); if (!on) return;
      const [x, y] = at(), W = view.clientWidth, H = view.clientHeight, A = Math.min(W * .36, H * .6), B = Math.min(H * .34, W * .5);
      ring.style.translate = `calc(-50% + ${x * A}px) calc(-50% + ${y * B}px)`; const ok = off() < .34; ring.classList.toggle('sharp', ok); frame.classList.toggle('sharp', ok);
    });
    onPress(tap, () => {
      if (!on || wait || shots.length >= N) return;
      wait = true; tap.disabled = true; const d = off(), good = d < .34; VN.sound.play('shutter'); flash.classList.remove('go'); flash.offsetWidth; flash.classList.add('go');
      const shot = { id: `${ctx.stamp}-${shots.length + 1}`, ...base, blur: good ? 0 : +Math.min(1, .35 + d * .5).toFixed(2), front: !!front, sprite: step.sprite, ...(gallery[shots.length] ? { photoFile: gallery[shots.length] } : {}) };
      shots.push(shot); marks(); last.replaceChildren(VN.shotPicture(ctx.route, shot)); view.classList.toggle('blurry', !good);
      const rest = N - shots.length;
      say(good ? '또렷하게 찍혔어요' : rest ? `조금 흔들렸어요. ${rest}번 남았어요` : '조금 흔들렸어요');
      if (good || !rest) {
        const best = [...shots].sort((a, b) => a.blur - b.blur)[0];
        // 셔터 기회와 성공 판정은 그대로. 사진첩에는 이 촬영 세트의 나머지 컷도 담는다.
        const collection = gallery.length ? gallery.map((photoFile, i) => shots[i] || {
          id: `${ctx.stamp}-lunch-extra-${i + 1}`, ...base, blur: 0, front: !!front, sprite: step.sprite, photoFile
        }) : shots;
        done({ result: good ? 'win' : 'lose', shots: collection, best }, 1700);
      }
      else later(() => { view.classList.remove('blurry'); say(''); wait = false; tap.disabled = false; }, 1200);
    });
  };

  // 찍은 사진 한 장. 장면 그림과 식탁, 인물 사진 자리를 겹쳐 그린다. 없는 사진을 새로 만들지 않는다
  VN.shotPicture = (route, p) => {
    if (p.photoFile) {
      const f = node('span', 'pic shot original-shot'), img = new Image();
      img.alt = '점심시간에 찍은 사진'; img.src = p.photoFile; f.append(img);
      return f;
    }
    const f = node('span', 'pic shot'), cv = node('canvas'); cv.dataset.keep = 1; f.append(cv); if (p.blur) f.style.setProperty('--blur', p.blur);
    const s = route.characterSprites[p.sprite], who = s?.ready && Object.assign(new Image(), { alt: s.who, className: 'shot-who' }); if (who) f.append(who);
    const paint = () => { VN.photo.draw(cv, p); if (!who) return; const file = s.wide && f.clientWidth > f.clientHeight * 1.15 ? s.wide : s.file; if (who.getAttribute('src') !== file) who.src = file; }; // 넓은 칸에는 가로용 사진
    requestAnimationFrame(paint); new ResizeObserver(paint).observe(f);
    const front = p.front && route.sceneBackgrounds[p.place].front; if (front) f.append(Object.assign(new Image(), { src: front, alt: '', className: 'shot-front' }));
    return f;
  };

  /* 지우개 밀기: 뒤로 당겼다가 놓으면 반대쪽으로 미끄러진다. 책상 좌표는 가운데가 0, 위가 최산의 책상 */
  VN.games.eraser = ({ area, conf, done, say, later, loop, onKey }) => {
    const tall = VN.tall.matches, W = tall ? 1.5787 : 3.283, H = 2.42, HALF = tall ? .75 : 1.25;
    // 부딪히는 물건: 가운데 x, y, 반폭, 반높이
    const things = tall ? [[.5, -.32, .22, .11], [-.5, .92, .22, .12]] : [[.88, -.34, .28, .12], [-.86, .3, .28, .11]];
    const field = node('div', 'desk-field' + (tall ? ' tall' : '')), goal = node('i', 'goal'), aim = node('i', 'aim'), er = node('button', 'eraser', '<img src="assets/places/eraser.webp" alt="">'), tries = node('p', 'tries');
    er.type = 'button'; er.setAttribute('aria-label', '지우개. 방향키로 방향과 세기를 정하고 스페이스로 밀어요');
    field.append(goal, aim, er, tries); area.append(field);
    const put = (e, x, y) => { e.style.left = (.5 + x / W) * 100 + '%'; e.style.top = (.5 - y / H) * 100 + '%'; };
    const K = 4.4, MAX = .44, DRAG = 2.3, RAD = tall ? .185 : .19, target = { x: (Math.random() - .5) * (tall ? .3 : .7), y: .5 + Math.random() * .14 };
    goal.style.width = RAD * 2 / W * 100 + '%'; put(goal, target.x, target.y);
    let n = 0, p, v = null, pull = { x: 0, y: 0 }, held = null, spin = 0, rot = 0, sent = 0;
    function reset() { p = { x: (Math.random() - .5) * .16, y: -.82 }; v = null; rot = (Math.random() - .5) * 14; pull = { x: 0, y: 0 }; er.classList.remove('gone'); er.disabled = false; tries.textContent = `${n + 1}번째`; paint(); }
    function paint() {
      put(er, p.x, p.y); er.style.rotate = rot + 'deg';
      const d = Math.hypot(pull.x, pull.y), show = !v && d > .03; aim.style.opacity = show ? 1 : 0; if (!show) return;
      put(aim, p.x, p.y); const k = field.clientHeight / H; aim.style.height = Math.min(d, MAX) * k * 1.75 + 'px'; aim.style.rotate = Math.atan2(-pull.x, -pull.y) + 'rad'; aim.style.setProperty('--p', Math.min(1, d / MAX));
    }
    function push() {
      const d = Math.min(MAX, Math.hypot(pull.x, pull.y)); if (v || d < .04) { pull = { x: 0, y: 0 }; paint(); return; }
      const a = Math.hypot(pull.x, pull.y), s = Math.sqrt(2 * DRAG * d * K); v = { x: -pull.x / a * s, y: -pull.y / a * s }; spin = (Math.random() - .5) * 60; er.disabled = true; aim.style.opacity = 0; sent = 0; VN.sound.play('slide'); say('');
    }
    function stop(out) {
      const d = Math.hypot(p.x - target.x, p.y - target.y), good = !out && d < RAD; n++; v = null;
      if (good) { VN.sound.play('knock'); goal.classList.add('hit'); tries.textContent = ''; say('최산의 책상에 도착했어요'); done({ result: 'win', tries: n, score: conf.scores[n - 1] }, 1300); return; }
      say(p.y > target.y + RAD * .7 || (out && p.y > .9) ? '너무 셌어요. 조금 지나갔어요' : p.y < target.y - RAD * .7 && !out ? '조금 약했어요. 중간에 멈췄어요' : '옆으로 빗나갔어요');
      if (n >= 3) done({ result: 'lose', tries: n, score: conf.scores[3] }, 1500); else later(reset, 1100);
    }
    loop(dt => {
      if (!v) return; let s = Math.hypot(v.x, v.y); sent += dt; const slow = Math.max(0, s - DRAG * dt); v.x *= slow / s; v.y *= slow / s; const q = { x: p.x + v.x * dt, y: p.y + v.y * dt };
      for (const [x, y, w, h] of things) if (Math.abs(q.x - x) < w + .06 && Math.abs(q.y - y) < h + .1) { if (Math.abs(p.x - x) >= w + .06) v.x *= -.35; else v.y *= -.35; q.x = p.x; q.y = p.y; VN.sound.play('knock'); }
      p = q; rot += spin * dt * slow; paint();
      if (Math.abs(p.x) > HALF + .02 || p.y > 1.2 || p.y < -1.2) { er.classList.add('gone'); stop(true); } else if (slow < .02) stop(false);
    });
    const where = e => { const r = field.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width - .5) * W, y: (.5 - (e.clientY - r.top) / r.height) * H }; };
    er.addEventListener('pointerdown', e => { if (v || er.disabled) return; e.preventDefault(); er.setPointerCapture(e.pointerId); held = where(e); er.classList.add('held'); });
    er.addEventListener('pointermove', e => { if (!held) return; const q = where(e); pull = { x: q.x - held.x, y: q.y - held.y }; const d = Math.hypot(pull.x, pull.y); if (d > MAX) { pull.x *= MAX / d; pull.y *= MAX / d; } paint(); });
    for (const t of ['pointerup', 'pointercancel']) er.addEventListener(t, () => { if (!held) return; held = null; er.classList.remove('held'); if (t === 'pointerup') push(); else { pull = { x: 0, y: 0 }; paint(); } });
    let deg = 0, pow = .28;
    onKey(e => {
      if (v || er.disabled || !er.isConnected) return; const k = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.key];
      if (k) { e.preventDefault(); deg = Math.max(-60, Math.min(60, deg + k[0])); pow = Math.max(.06, Math.min(MAX, pow + k[1])); const a = deg * Math.PI / 180; pull = { x: -Math.sin(a) * pow, y: -Math.cos(a) * pow }; paint(); }
      if (e.code === 'Space' && !e.repeat) { e.preventDefault(); push(); }
    });
    field.dataset.goal = [target.x, target.y].map(x => x.toFixed(3)); reset();
  };
})();
