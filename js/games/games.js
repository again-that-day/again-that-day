/* 미니게임. 하나가 함수 하나이고, area 에 그린 뒤 done(결과) 를 부른다.
   결과: { result: 'win' | 'lose' | ..., ...남길 정보 } */
(() => {
  const node = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const button = (cls, text) => { const b = node('button', cls); b.type = 'button'; b.textContent = text ?? ''; return b; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const G = VN.games = {};

  /* 발걸음: 줄어드는 동그라미가 발자국에 겹칠 때 누른다 */
  G.steps = ({ area, conf, step, loop, done, say, onPress }) => {
    const N = step.count || 8, need = step.need || conf.need, gap = step.hard ? .82 : 1, row = node('div', 'steps'); row.style.setProperty('--n', N);
    const mine = [], his = [];
    for (let i = 0; i < N; i++) { const c = node('div', 'foot-pair'); const a = node('span', 'foot his', VN.icon('foot')), b = node('span', 'foot mine', VN.icon('foot') + '<i></i>'); a.style.translate = `0 ${i % 2 ? 5 : -5}px`; b.style.translate = `0 ${i % 2 ? 5 : -5}px`; c.append(a, b); row.append(c); mine.push(b); his.push(a); }
    const tap = button('big', '지금!');
    area.append(row, tap);
    let t = -1.1, hit = 0, i = 0; const state = Array(N).fill(0);
    loop(dt => {
      t += dt;
      mine.forEach((m, k) => {
        const left = k * gap - t, ring = m.lastElementChild;
        ring.style.opacity = !state[k] && left < gap && left > -.2 ? 1 : 0;
        ring.style.scale = 1 + Math.max(0, left / gap) * 1.1;
      });
      while (i < N && t > i * gap + .2) { if (!state[i]) { state[i] = -1; mine[i].classList.add('miss'); } i++; }
      if (t > (N - 1) * gap + .7) {
        const score = step.scores ? conf.scores.find(([n]) => hit >= n)[1] : undefined;
        if (step.scores) { tap.remove(); say(''); const r = node('p', 'steps-result'); r.append(node('b', '', `${hit}걸음 맞췄어요`), node('span', '', score > 0 ? '+' + score : String(score).replace('-', '−'))); area.append(r); }
        done({ result: hit >= need ? 'win' : 'lose', hit, score }, step.scores ? 1900 : 900); return true;
      }
    });
    onPress(tap, () => {
      const k = Math.round(t / gap);
      if (k < 0 || k >= N || state[k] || Math.abs(t - k * gap) > .2) { tap.classList.add('no'); setTimeout(() => tap.classList.remove('no'), 160); return; }
      state[k] = 1; hit++; VN.sound.play('step');
      mine[k].classList.add('hit'); his[k].classList.add('hit'); say(`${hit}걸음 맞췄어요`);
    });
  };

  /* 쪽지: 누르는 동안 쪽지가 가고, 선생님이 볼 때는 멈춰야 한다 */
  G.note = ({ area, loop, done, say, onHold }) => {
    const look = node('div', 'look'), track = node('div', 'track', `<span class="desk">내 자리</span><b>${VN.icon('memo')}</b><span class="desk">최산 자리</span>`), tap = button('big', '누르고 있기');
    area.append(look, track, tap);
    const slip = track.querySelector('b');
    let p = 0, left = 16, held = false, turn = 1.8, watching = false, warn = false, caught = 0;
    const show = () => { look.dataset.state = watching ? 'on' : warn ? 'soon' : 'off'; look.textContent = watching ? '선생님이 이쪽을 보고 있어요' : warn ? '돌아볼 것 같아요' : '선생님이 칠판에 글씨를 쓰고 있어요'; };
    show();
    loop(dt => {
      left -= dt; turn -= dt;
      const w = !watching && turn < .55; if (w !== warn) { warn = w; show(); }
      if (turn <= 0) { watching = !watching; turn = watching ? rnd(.9, 1.5) : rnd(1.4, 2.6); warn = false; show(); }
      if (held && !watching) p += dt * .17;
      if (held && watching && turn < 1.2) { p = Math.max(0, p - .22); caught++; held = false; tap.classList.remove('held'); track.classList.add('oops'); setTimeout(() => track.classList.remove('oops'), 400); say('들킬 뻔했어요'); VN.sound.play('wrong'); }
      slip.style.left = `${14 + clamp(p, 0, 1) * 72}%`;
      if (p >= 1 || left <= 0) { done({ result: p >= 1 ? 'win' : 'lose', caught }); return true; }
    });
    onHold(tap, on => { held = on; tap.classList.toggle('held', on); });
  };

  /* 매점: 진열대에 놓인 상품을 직접 집는다. 점수는 고르기 전에 보여 주지 않는다 */
  // 아직 없는 사진은 빌려 쓰기로 정한 사진(fallback)을 돌려준다
  const photoOf = (route, id) => { const all = route.characterSprites, own = all[id]; return own.ready || !all[own.fallback]?.ready ? own : all[own.fallback]; };

  G.snack = ({ area, conf, step, done }) => {
    const shelf = node('div', 'shelf');
    // 자리: 가로 화면은 3칸(w), 세로 화면은 2칸(t)
    conf.items.forEach(([id, name, score], i) => {
      const b = button('goods'); b.id = 'snack-' + id; for (const [k, v] of [['--wx', i % 3], ['--wy', Math.floor(i / 3)], ['--tx', i % 2], ['--ty', Math.floor(i / 2)]]) b.style.setProperty(k, v);
      b.innerHTML = `<img src="assets/snacks/${id}.webp" alt=""><span>${name}</span>`;
      b.addEventListener('click', () => { VN.sound.play('select'); b.classList.add('on'); shelf.classList.add('done'); shelf.inert = true; done({ result: score ? 'match' : 'other', pick: id, name, score: step.scores ? score : undefined }, 1100); });
      shelf.append(b);
    });
    area.append(shelf);
  };

  /* 사진: 초점 고리가 좁아지는 순간 셔터를 누른다. 찍은 자리와 색감을 기억해 앨범에서 다시 그린다 */
  G.photo = ({ area, ctx, loop, done, say, onPress }) => {
    const box = node('div', 'finder'), cv = node('canvas'), mark = node('div', 'focus'), who = node('span', 'who-here'), flash = node('i', 'flash');
    const sp = photoOf(ctx.route, 'pair-photo');
    who.textContent = '두 사람 그림 자리'; if (sp.ready) { who.textContent = ''; who.append(Object.assign(new Image(), { src: sp.file, alt: '' })); }
    const tap = button('big shutter', '찰칵');
    box.append(cv, who, mark, flash); area.append(box, tap);
    let t = 0, blur = 1, shot = false; const base = { place: ctx.place, tone: ctx.tone, x: ctx.place === 'yard' ? .3 : .5, y: .55, h: .62 };
    const now = () => ({ ...base, x: base.x + Math.sin(t * .8) * .035, y: base.y + Math.sin(t * 1.1) * .02 });
    loop(dt => {
      if (shot) return true;
      t += dt; blur = Math.abs(Math.sin(t * 1.45));
      mark.style.scale = .72 + blur * .75; mark.classList.toggle('sharp', blur < .24);
      VN.photo.draw(cv, { ...now(), blur });
      if (t > 20) { snap(); return true; }
    });
    function snap() {
      if (shot) return; shot = true; VN.sound.play('shutter'); flash.classList.add('go'); tap.disabled = true;
      const p = { ...now(), blur: blur < .24 ? 0 : +blur.toFixed(2) };
      VN.photo.draw(cv, p); mark.hidden = true;
      say(p.blur ? '조금 흔들렸지만 앨범에 담았어요' : '또렷하게 찍혔어요. 앨범에 담았어요');
      done({ result: p.blur ? 'lose' : 'win', photo: p }, 1500);
    }
    onPress(tap, snap);
  };

  /* 컨디션: 정답이 없는 선택 */
  G.condition = ({ area, conf, step, ctx, done }) => {
    const c = conf[step.key], sp = photoOf(ctx.route, c.sprite), wrap = node('div', 'mood'), pic = node('div', 'mood-pic'), list = node('dl');
    if (sp.ready) pic.append(Object.assign(new Image(), { src: sp.file, alt: sp.who })); else pic.append(node('span', '', `${sp.who} 표정 자리<br><small>${sp.file.split('/').pop()}</small>`));
    for (const [k, n] of [['face', '표정'], ['voice', '말투'], ['now', '지금']]) { const d = node('dd'); d.textContent = c[k] || '아직 준비 중이에요'; if (!c[k]) d.className = 'empty'; list.append(node('dt', '', n), d); }
    wrap.append(pic, list);
    const opts = node('div', 'options');
    for (const o of conf.options) { const b = button('option', o.text); b.id = 'cond-' + o.id; b.addEventListener('click', () => { opts.inert = true; b.classList.add('on'); done({ result: o.id, gives: o.gives, text: o.text, then: `${step.key}-${o.id}` }, 450); }); opts.append(b); }
    area.append(wrap, opts);
  };

  /* 기억: 직접 적은 문제가 있으면 그 문제를, 없으면 지금까지의 플레이로 문제를 만든다 */
  G.recall = ({ area, conf, ctx, done, say }) => {
    const written = conf.quiz.filter(q => q.q && q.answer).map(q => ({ q: q.q, a: q.answer, wrong: [q.wrong1, q.wrong2].filter(Boolean) }));
    const qs = [...written, ...ctx.facts()].slice(0, 3), title = node('p', 'quiz-q'), opts = node('div', 'options');
    area.append(title, opts);
    let i = 0, right = 0;
    (function next() {
      if (i >= qs.length) { done({ result: right >= Math.min(conf.need, qs.length) ? 'win' : 'lose', right }, 500); return; }
      const q = qs[i++]; title.textContent = q.q; opts.replaceChildren(); opts.inert = false;
      for (const a of shuffle([q.a, ...q.wrong])) {
        const b = button('option', a);
        b.addEventListener('click', () => { opts.inert = true; const ok = a === q.a; if (ok) right++; b.classList.add(ok ? 'on' : 'off'); [...opts.children].find(x => x.textContent === q.a).classList.add('on'); say(ok ? '기억하고 있었어요' : '조금 달랐어요'); VN.sound.play(ok ? 'keep' : 'key'); setTimeout(next, 1000); });
        opts.append(b);
      }
    })();
  };

  /* 시간표: 남은 시간 안에 함께할 일을 담는다 */
  G.plan = ({ area, conf, done, say }) => {
    const bar = node('div', 'plan-bar'), left = node('p', 'plan-left'), grid = node('div', 'options'), ok = button('big', '이렇게 정하기'), on = new Set();
    const used = () => conf.items.filter(i => on.has(i[0])).reduce((s, i) => s + i[2], 0);
    function draw() {
      bar.replaceChildren(...conf.items.filter(i => on.has(i[0])).map(([, n, m]) => { const s = node('span'); s.style.width = m / conf.minutes * 100 + '%'; s.textContent = n; return s; }));
      left.textContent = `남은 시간 ${conf.minutes - used()}분`; ok.disabled = !on.size;
      for (const b of grid.children) b.setAttribute('aria-pressed', on.has(b.dataset.id));
    }
    for (const [id, name, min] of conf.items) {
      const b = button('option plan'); b.dataset.id = id; b.id = 'plan-' + id; b.append(node('span', '', name), node('small', '', `${min}분`));
      b.addEventListener('click', () => { if (on.has(id)) on.delete(id); else if (used() + min > conf.minutes) { say('시간이 모자라요. 다른 약속을 하나 빼 주세요'); b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 200); return; } else on.add(id); VN.sound.play('key'); say(''); draw(); });
      grid.append(b);
    }
    ok.addEventListener('click', () => done({ result: 'win', plan: [...on] }));
    area.append(left, bar, grid, ok); draw();
  };

  /* 우산: 바람에 밀리는 우산을 두 사람 위로 유지한다 */
  G.umbrella = ({ area, loop, done, onAim }) => {
    const field = node('div', 'rainy', `<svg class="umbrella" viewBox="0 0 200 150" aria-hidden="true"><path d="M8 74C14 26 54 8 100 8s86 18 92 66c-12-9-24-9-34 0-10-9-26-9-36 0-8-9-36-9-44 0-10-9-26-9-36 0-10-9-22-9-34 0Z" fill="#c4bfe0" stroke="#4b4a78" stroke-width="3" stroke-linejoin="round"/><path d="M100 8V2m0 66v66a10 10 0 0 0 20 0" fill="none" stroke="#4b4a78" stroke-width="4" stroke-linecap="round"/></svg><span class="pair"><i>정우영</i><i>최산</i></span>`), meter = node('div', 'meter', '<i></i>');
    area.append(field, meter);
    const u = field.querySelector('.umbrella'), fill = meter.firstElementChild;
    let x = .5, aim = .5, wind = 0, next = .8, t = 0, good = 0; const T = 12;
    field.tabIndex = 0; field.setAttribute('role', 'slider'); field.setAttribute('aria-label', '우산 위치');
    loop(dt => {
      t += dt; next -= dt;
      if (next <= 0) { wind = rnd(.2, .42) * (Math.random() < .5 ? -1 : 1); next = rnd(1.1, 2); field.style.setProperty('--wind', wind > 0 ? '14deg' : '-14deg'); }
      x += (aim - x) * Math.min(1, dt * 7) + wind * dt; aim = clamp(aim + wind * dt * .9, .08, .92); x = clamp(x, .08, .92);
      const ok = Math.abs(x - .5) < .11; if (ok) good += dt;
      field.classList.toggle('dry', ok); u.style.left = x * 100 + '%'; u.style.rotate = wind * 22 + 'deg'; fill.style.width = good / T * 100 + '%';
      if (t >= T) { done({ result: good / T > .55 ? 'win' : 'lose', kept: +(good / T).toFixed(2) }); return true; }
    });
    onAim(field, v => { aim = clamp(v, .08, .92); }, d => { aim = clamp(aim + d * .07, .08, .92); });
  };

  /* 관찰: 잠시 본 책상에서 달라진 물건을 찾는다 */
  G.spot = ({ area, conf, done, say, later }) => {
    const all = ['pencil', 'eraser', 'book', 'cup', 'key', 'clock', 'memo', 'glasses', 'phones', 'leaf'], grid = node('div', 'grid desk'), rounds = 3;
    area.append(grid); let r = 0, right = 0;
    (function round() {
      if (r++ >= rounds) { done({ result: right >= conf.need ? 'win' : 'lose', right }); return; }
      const pool = shuffle(all), items = pool.slice(0, 6), odd = Math.floor(Math.random() * 6), other = pool[6];
      const draw = (list, live) => grid.replaceChildren(...list.map((n, i) => { const b = button('card'); b.innerHTML = VN.icon(n); b.setAttribute('aria-label', `물건 ${i + 1}`); b.disabled = !live; if (live) b.addEventListener('click', () => { grid.inert = true; const ok = i === odd; if (ok) right++; b.classList.add(ok ? 'on' : 'off'); grid.children[odd].classList.add('on'); say(ok ? '맞아요, 이게 달라졌어요' : '달라진 건 다른 물건이었어요'); VN.sound.play(ok ? 'keep' : 'key'); later(round, 1000); }); return b; }));
      grid.inert = false; draw(items, false); say(`${r}번째 책상이에요. 잘 봐 두세요`);
      later(() => { grid.classList.add('cover'); later(() => { const b = [...items]; b[odd] = other; draw(b, true); grid.classList.remove('cover'); grid.dataset.odd = odd; say('무엇이 달라졌나요?'); }, 700); }, 2600);
    })();
  };

  /* 공통 틀: 안내, 건너뛰기, 일시정지, 조작 */
  VN.playGame = (host, step, ctx) => new Promise(resolve => {
    const conf = ctx.route.miniGames[step.id], stop = new AbortController(), on = { signal: stop.signal };
    host.replaceChildren(); host.hidden = false;
    const card = node('div', 'game-card card-' + step.id), head = node('header'), area = node('div', 'game-area game-' + step.id), foot = node('footer'), tell = node('p', 'game-say'); tell.setAttribute('role', 'status');
    const h = node('h2'); h.textContent = conf.name; const how = node('p'); how.textContent = conf.how; head.append(h, how);
    const skip = button('text-button', '건너뛰기'); foot.append(tell, skip); card.append(head, area, foot); host.append(card);
    let over = false, raf = 0;
    const timers = new Set(), paused = () => document.hidden || document.querySelector('dialog[open]');
    function finish(r) { if (over) return; over = true; stop.abort(); cancelAnimationFrame(raf); timers.forEach(clearInterval); host.hidden = true; host.replaceChildren(); resolve(r); }
    const later = (f, ms) => { let left = ms; const id = setInterval(() => { if (paused()) return; left -= 50; if (left <= 0) { clearInterval(id); timers.delete(id); if (!over) f(); } }, 50); timers.add(id); };
    const done = (r, ms = 900) => { if (over) return; skip.disabled = true; later(() => finish(r), ms); };
    skip.addEventListener('click', () => finish({ result: step.id === 'condition' ? 'keep' : step.id === 'snack' ? 'unknown' : ['camera', 'eraser'].includes(step.id) ? 'skip' : 'lose', skipped: true, plan: [], then: step.id === 'condition' ? `${step.key}-keep` : '' }));
    ctx.signal?.addEventListener('abort', () => finish(null));
    const key = f => addEventListener('keydown', e => { if (!paused()) f(e); }, on);
    const play = () => G[step.id]({
      area, conf, step, ctx, done, later, onKey: key, say: t => { tell.textContent = t; },
      loop(f) { let last = 0; (function tick(t) { raf = requestAnimationFrame(tick); const dt = last ? Math.min((t - last) / 1000, .05) : 0; last = t; if (over || paused()) return; if (f(dt)) cancelAnimationFrame(raf); })(0); },
      onPress(el, f) { let block = 0; const go = () => { f(); }; el.addEventListener('pointerdown', e => { e.preventDefault(); block = Date.now(); go(); }, on); el.addEventListener('click', () => { if (Date.now() - block > 500) go(); }, on); key(e => { if (e.code === 'Space' && !e.repeat && e.target !== el) { e.preventDefault(); go(); } }); },
      onHold(el, f) { el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture?.(e.pointerId); f(true); }, on); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, () => f(false), on); el.addEventListener('contextmenu', e => e.preventDefault(), on); key(e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) f(true); } }); addEventListener('keyup', e => { if (e.code === 'Space') { e.preventDefault(); f(false); } }, on); },
      onAim(el, f, nudge) { const go = e => { const r = el.getBoundingClientRect(); f((e.clientX - r.left) / r.width); }; el.addEventListener('pointerdown', e => { el.setPointerCapture?.(e.pointerId); go(e); }, on); el.addEventListener('pointermove', go, on); key(e => { if (e.key === 'ArrowLeft') nudge(-1); if (e.key === 'ArrowRight') nudge(1); }); },
    });
    const aim = () => (area.querySelector('button:not(:disabled),[tabindex]') || skip).focus({ preventScroll: true });
    // start 를 적으면 안내를 먼저 보여 주고, 시작을 눌러야 게임이 움직인다
    if (step.start) { const b = button('big', '시작'); b.classList.add('begin'); b.addEventListener('click', () => { VN.sound.play('select'); area.replaceChildren(); play(); aim(); }, { once: true }); area.append(b); }
    else play();
    aim();
  });
})();
