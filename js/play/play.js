/* 이야기 진행: 회차, 장면, 대사, 선택, 수집, 저장, 엔딩.
   무엇이 나오는지는 모두 루트 데이터가 정하고, 여기에는 이야기 글이 없다. */
VN.createPlay = route => {
  const WHO = route.character, NAME = 'play-' + WHO, AUTO = 'auto.' + WHO;
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const screen = node('section', 'screen story play'); screen.id = 'screen-' + NAME; screen.hidden = true; screen.setAttribute('aria-label', '정우영 루트');
  screen.innerHTML = `
    <div class="view-room" aria-hidden="true"></div>
    <canvas class="rain" aria-hidden="true" hidden></canvas>
    <div class="slots-cast" aria-live="off"></div>
    <img class="front" alt="" aria-hidden="true" hidden>
    <div class="sunlight" aria-hidden="true"></div>
    <div class="black" aria-hidden="true"></div>
    <div class="ghosts" aria-hidden="true" hidden></div>
    <div class="collage" aria-hidden="true"></div>
    <div class="veil" aria-hidden="true"></div>
    <div class="lids" data-eyes="open" aria-hidden="true"><i></i><i></i></div>
    <button class="advance" type="button" aria-label="계속"><span class="cue" aria-hidden="true"></span></button>
    <div class="hud"><p><b data-loop></b><span data-when></span><span data-where></span></p><small data-left></small><div class="future" hidden><span data-chance-name></span><b data-chance></b><i><u></u></i><span class="score"><span data-score-name></span> <b data-score></b><em aria-hidden="true"></em></span></div></div>
    <button class="menu-open" type="button" aria-expanded="false">메뉴</button>
    <div class="menu-list" hidden><button data-act="log">대화 기록</button><button data-act="save">저장하기</button><button data-act="album">추억 앨범</button><button data-act="script">대본 쓰기</button><button data-act="option">설정</button><button data-act="title">타이틀로</button></div>
    <div class="talk" hidden><p class="talk-name"></p><p class="talk-text" aria-live="polite"></p></div>
    <div class="talk-tools" hidden><button data-write hidden>이 자리 쓰기</button><button data-auto aria-pressed="false">자동</button><button data-fast aria-pressed="false">빠르게</button></div>
    <div class="branch" hidden></div>
    <div class="spots" hidden></div>
    <div class="game" hidden></div>
    <div class="device-wrap" hidden></div>
    <div class="note-wrap" hidden></div>
    <div class="phone-wrap" hidden></div>
    <div class="title-card" hidden></div>
    <p class="toast" role="status" hidden></p>`;
  document.querySelector('main').append(screen);
  const $ = s => screen.querySelector(s);
  if (!VN.config.scriptEditor) $('[data-act=script]').remove();
  const camera = VN.createCamera($('.view-room'), route.sceneBackgrounds.room.image), places = VN.createPlaces(route), talk = VN.createTalk($('.talk')), phone = VN.createPhone($('.phone-wrap'), route, { onReply() {}, onEnd() {} }), script = VN.createScript(route);
  VN.photo.bind(route, places);
  const notes = VN.createNote($('.note-wrap'));
  const advance = $('.advance'), tools = $('.talk-tools'), veil = $('.veil'), branch = $('.branch'), cast = $('.slots-cast'), collage = $('.collage'), lids = $('.lids'), list = $('.menu-list'), opener = $('.menu-open');
  const still = () => VN.settings.get('motion') === 'off';
  let flashback = null;
  let st = null, abort = null, tapped = null, auto = false, fast = false, scene = null, writePath = '', idle = 0;

  /* ── 상태 ── */
  const fresh = () => ({ v: 1, character: WHO, loop: 1, phase: 'days', scene: 0, step: 0, line: 0, branch: null, status: {}, now: {}, flags: {}, plan: [], picked: {}, daily: {}, reply: null, layout: 9, choices: [], promises: [], heard: [], shots: [], chat: [], wall: null, walls: [], frags: {}, d2: { p: 0, seen: [], acts: [] }, events: [], memories: [], diaries: [], clues: [], facts: {}, log: [] });
  const chapter = () => route.storyChapters[Math.min(st.loop, route.storyChapters.length) - 1];
  const day = n => { const s = route.timeProgression.startDate; if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return `${n}일째`; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d + n - 1).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' }); };
  const when = () => `${st.loop}회차 · ${day(scene?.day ?? 1)}`;
  const snapshot = () => structuredClone({ ...st, log: st.log.slice(-80) });
  const label = () => ({ label: `${st.loop}회차 · ${scene?.title ?? ''}`, time: `${day(scene?.day ?? 1)} ${scene?.time ?? ''}`, data: snapshot() });
  const keep = () => { VN.store.write(AUTO, label()); VN.profile.collect(st); };
  function give(g) { for (const k in g || {}) { st.status[k] = (st.status[k] || 0) + g[k]; st.now[k] = (st.now[k] || 0) + g[k]; } }
  // 미래가 바뀔 확률에 더해지는 점수. 같은 이름표에는 다시 더하지 않고 고쳐 적는다. 합계가 필요하면 값을 모두 더한다
  // 점수를 조건 목록으로 적었으면 위에서부터 처음 맞는 것을 쓴다
  const worth = d => Array.isArray(d) ? d.find(x => test(x.if))?.n : d, where = d => Array.isArray(d) ? d.find(x => test(x.if))?.id : d;
  const daily = (id, n) => { if (typeof n === 'number') st.daily[`${st.loop}/${id}`] = n; };
  // 아침에 고른 답장. 저장 기록에 함께 남는다 (예전 기록에는 없어서 이 기기에 남은 선택을 쓴다)
  const reply = () => st.reply || VN.choices.get(route.scene, 'reply');
  // 최산을 지키는 데 모자란 것. 비어 있으면 지킨 것이다
  const lacking = () => { const { ever, now } = route.rescue; return [...Object.keys(ever).filter(k => (st.status[k] || 0) < ever[k]), ...Object.keys(now).filter(k => (st.now[k] || 0) < now[k])]; };
  // 미래가 바뀔 확률과 이번 회차의 점수. 보여 주기만 하고 판정에는 쓰지 않는다
  const score = () => Object.entries(st.daily).reduce((n, [k, v]) => k.startsWith(st.loop + '/') ? n + v : n, 0);
  const chance = () => {
    const f = route.futureChance, all = Object.keys(route.rescueNames).length, left = lacking().length;
    return Math.max(0, Math.min(99, f.start + score() + (all - left) * f.care));
  };
  // 지금 단계의 장면들: 이틀(days) → 지켰으면 finale, 못 지켰으면 lost
  const scenesNow = () => st.phase === 'finale' ? route.finale.scenes : st.phase === 'lost' ? [chapter().lost] : chapter().scenes;

  // 하교 선택지나 2일째 구간에 따라 장소와 색감이 달라지는 장면
  const here = s => s?.by ? { ...s, ...(s.by.way ? s.by.way[st.flags.way] : s.by.band[st.d2.band]) } : s;
  const tests = {};
  function test(c) {
    if (!c) return true;
    const min = m => Object.entries(m).every(([k, v]) => (st.status[k] || 0) >= v);
    return Object.entries(c).every(([k, v]) => {
      if (k === 'not') return !test(v);
      if (k === 'min') return min(v);
      if (k === 'loop') return st.loop >= v;
      if (k === 'plan') return st.plan.includes(v);
      if (k === 'event') return st.events.includes(v);
      if (k === 'memory') return st.memories.some(m => m.id === v);
      if (k === 'clue') return st.clues.some(m => m.id === v);
      if (k === 'reply') return (reply() || route.replyChoices.at(-1).id) === v;
      if (k === 'picked') return Object.entries(v).every(([a, b]) => st.picked[a] === b);
      if (tests[k]) return tests[k](v);
      if (k === 'flag') return Object.entries(v).every(([a, b]) => st.flags[a] === b);
      if (k === 'ending') { const u = route.secretUnlock; return st.memories.length >= u.memories && st.diaries.length >= u.diaries && st.clues.length >= u.clues && u.events.every(e => st.events.includes(e)) && min(u.min); }
      return false;
    });
  }

  // 플레이 기록으로 만드는 기억 문제
  function facts() {
    const f = st.facts, out = [], names = Object.values(route.sceneBackgrounds).map(b => b.name);
    if (f.snack) out.push({ q: '매점에서 고른 간식은 무엇이었나요?', a: f.snack, wrong: route.miniGames.snack.items.map(i => i[1]).filter(n => n !== f.snack).slice(0, 2) });
    const said = route.replyChoices.find(c => c.id === reply());
    if (said) out.push({ q: '그날 아침, 최산에게 고른 답장은 무엇이었나요?', a: said.text, wrong: route.replyChoices.filter(c => c !== said).map(c => c.text) });
    out.push({ q: '함께 사진을 찍은 곳은 어디였나요?', a: route.sceneBackgrounds[st.memories.find(m => m.id === 'photo1')?.photo?.place || 'yard'].name, wrong: names.filter(n => ['복도', '카페'].includes(n)) });
    out.push({ q: '두 사람이 우산을 같이 쓴 곳은 어디였나요?', a: route.sceneBackgrounds.street.name, wrong: names.filter(n => ['교실', '매점'].includes(n)) });
    return out;
  }

  /* ── 진행 도구 ── */
  const gone = sig => { if (sig.aborted) throw sig; };
  const wait = (ms, sig) => new Promise((ok, no) => { const id = setTimeout(ok, fast || still() ? Math.min(ms, 120) : ms); sig.addEventListener('abort', () => { clearTimeout(id); no(sig); }, { once: true }); });
  function tap(sig) {
    advance.classList.add('waiting'); idle = Date.now();
    return new Promise((ok, no) => { tapped = () => { tapped = null; advance.classList.remove('waiting'); ok(); }; sig.addEventListener('abort', () => { tapped = null; advance.classList.remove('waiting'); no(sig); }, { once: true }); });
  }
  advance.addEventListener('click', () => { closeMenu(); if (fast) { setFast(false); return; } if (talk.finish() || notes.finish()) return; tapped?.(); });
  // 자동 진행과 빠르게 넘기기
  let speaking = false, length = 0;
  setInterval(() => {
    if (!tapped || document.hidden || document.querySelector('dialog[open]') || VN.current() !== NAME) return;
    if (fast) { talk.finish(); tapped?.(); return; }
    if (auto && speaking && Date.now() - idle > 1500 + length * 115) tapped?.();
  }, 60);
  const setFast = v => { fast = v; $('[data-fast]').setAttribute('aria-pressed', v); if (v) setAuto(false); };
  const setAuto = v => { auto = v; idle = Date.now(); $('[data-auto]').setAttribute('aria-pressed', v); if (v) setFast(false); };
  $('[data-auto]').addEventListener('click', () => setAuto(!auto));
  $('[data-fast]').addEventListener('click', () => setFast(!fast));
  $('[data-write]').addEventListener('click', () => { setFast(false); setAuto(false); VN.scriptPanel.open(route, script, writePath); });

  let toastTimer = 0;
  function toast(t) { const e = $('.toast'); e.textContent = t; e.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { e.hidden = true; }, 2600); }
  const showHud = v => { if (v) meter(); $('.hud').hidden = !v; opener.hidden = !v; if (!v) closeMenu(); };

  function hud() {
    $('[data-loop]').textContent = `${st.loop}회차`;
    $('[data-when]').textContent = `${day(scene.day)} ${scene.time}`;
    $('[data-where]').textContent = route.sceneBackgrounds[scene.place].name;
    const now = m => { const [h, n] = m.split(':').map(Number); return h * 60 + n; }, next = route.timeProgression.schedule.find(([t]) => now(t) > now(scene.time));
    const d = next ? now(next[0]) - now(scene.time) : 0;
    $('[data-left]').textContent = next && scene.title ? `${next[1]}까지 ${d >= 60 ? `${Math.floor(d / 60)}시간 ` : ''}${d % 60 ? `${d % 60}분` : ''}`.trim() : '';
  }

  // 위쪽 표시. 값이 바뀌면 숫자가 차례로 오르내리고, 더해진 점수가 잠깐 보인다
  let shown = null, counting = 0;
  const signed = n => (n < 0 ? '−' : '') + Math.abs(n);
  function meter(now = false) {
    const f = route.futureChance, box = $('.future'), from = shown, to = { c: chance(), s: score() };
    box.hidden = !!st.ending || (st.loop === 1 && st.phase === 'days' && st.scene === 0 && st.step < 3); // 첫 회상이 끝난 뒤부터 보인다
    if (box.hidden) { shown = null; return; }
    if (from && from.c === to.c && from.s === to.s) return;
    shown = to; cancelAnimationFrame(counting);
    $('[data-chance-name]').textContent = f.name; $('[data-score-name]').textContent = f.score;
    const put = (c, s) => { $('[data-chance]').textContent = c + '%'; $('[data-score]').textContent = signed(s); box.style.setProperty('--c', c + '%'); };
    if (now || !from || still()) { put(to.c, to.s); return; }
    const d = to.s - from.s, em = $('.future em'); if (d) { em.textContent = (d > 0 ? '+' : '−') + Math.abs(d); em.getAnimations().forEach(a => a.cancel()); em.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0', offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 0, translate: '0 -4px' }], 2400); }
    let t0 = 0; (function tick(t) { t0 ||= t; const k = Math.min(1, (t - t0) / 900 || 0), e = 1 - (1 - k) ** 3; put(Math.round(from.c + (to.c - from.c) * e), Math.round(from.s + (to.s - from.s) * e)); if (k < 1) counting = requestAnimationFrame(tick); })(0);
  }

  /* ── 화면 연출 ── */
  const pose = place => { const [x, y, h] = route.sceneBackgrounds[place].view[VN.tall.matches ? 'tall' : 'wide']; return { x, y, h }; };
  const wakeCeiling = () => route.room.wakeCeiling || route.room.ceiling;
  let lookingAtCeiling = false;
  flashback = VN.createFlashback({ screen, camera, places, lids, route, pose, wakeCeiling });
  let shownDay = 0;  // 방금까지 보던 날. 하루가 지나면 '2일째' 화면을 띄운다
  async function setPlace(s, sig) {
    veil.classList.add('on'); preload(s); await wait(600, sig); days.dawn();
    cast.replaceChildren(); collage.replaceChildren(); talk.hide(); tools.hidden = true; screen.classList.remove('noting'); delete screen.dataset.light; setFront('');
    const toned = s.steps?.slice(0, st.step).filter(x => x.do === 'tone' && test(x.if)).at(-1); if (toned) s = scene = { ...s, tone: toned.tone, light: toned.light, music: toned.music ?? s.music };
    if (lids.dataset.eyes === 'closing') lids.dataset.eyes = 'open'; // 잠든 뒤에는 가려진 동안 눈을 뜬다
    const newDay = shownDay && s.day > shownDay; shownDay = s.day || 0;
    // '다음 날' 이라는 말은 루프하지 않는 해피엔딩에만 쓴다 (장면의 card)
    if (s.card && !st.step) { showHud(false); VN.music.stop(); await card(sig, s.card, `${st.loop}회차 · ${day(s.day)}`, 2400); }
    else if (newDay && !st.step) { showHud(false); VN.music.stop(); await card(sig, day(s.day), `${st.loop}회차`, 2000); }
    const pic = await places.get(s.place, s.tone); gone(sig);
    lookingAtCeiling = s.steps?.[st.step]?.do === 'wake' && test(s.steps[st.step].if);
    camera.use(pic); camera.start(); camera.set(lookingAtCeiling ? wakeCeiling() : pose(s.place));
    lids.dataset.eyes = lookingAtCeiling ? 'shut' : 'open';
    VN.music.play(s.music); VN.music.around(s.around != null ? s.around : s.rain ? 'rain' : s.tone === 'blue' || s.tone === 'cold' ? 'wind' : '');
    setFront(s.place); if (s.light) screen.dataset.light = s.light;
    rain(s.rain); VN.$('petals').classList.toggle('front', !!s.petals); hud(); showHud(!lookingAtCeiling);
    veil.classList.remove('on'); await wait(500, sig);
  }
  // 인물 앞에 놓이는 그림 (급식실 식탁)
  function setFront(place) { const src = place && route.sceneBackgrounds[place].front, f = $('.front'); f.hidden = !src; if (src) f.src = src; }
  // 지금 화면을 남겨 두고 새 색감이나 장소로 천천히 넘어간다
  async function setTone(s, sig) {
    const pic = await places.get(s.place || scene.place, s.tone); gone(sig);
    const room = $('.view-room'), now = room.querySelector('canvas'), old = node('canvas', 'before'); old.width = now.width; old.height = now.height; if (now.width) old.getContext('2d').drawImage(now, 0, 0); room.append(old);
    camera.use(pic); if (s.place && s.place !== scene.place) { cast.replaceChildren(); camera.set(pose(s.place)); }
    scene = { ...scene, place: s.place || scene.place, tone: s.tone }; setFront(scene.place); hud(); old.offsetWidth; const ms = fast || still() ? 120 : s.ms; old.style.transition = `opacity ${ms}ms ease-in-out`; old.style.opacity = 0;
    if (s.light) screen.dataset.light = s.light; else delete screen.dataset.light;
    try { await wait(s.ms, sig); } finally { old.remove(); }
  }
  async function moveTo(s, sig) {
    veil.classList.add('on'); await wait(600, sig); cast.replaceChildren(); const pic = await places.get(s.place, s.tone); gone(sig); scene = { ...scene, ...s };
    camera.use(pic); camera.set(pose(s.place)); setFront(s.place); hud(); showHud(true); veil.classList.remove('on'); await wait(500, sig);
  }
  VN.tall.addEventListener('change', () => { if (scene && VN.current() === NAME && !flashback.reframe()) camera.set(lookingAtCeiling ? wakeCeiling() : pose(scene.place)); });

  const rainCv = $('.rain'); let drops = null, rainRaf = 0;
  function rain(on) {
    cancelAnimationFrame(rainRaf); rainCv.hidden = !on; if (!on) return;
    const c = rainCv.getContext('2d'); drops = Array.from({ length: 90 }, () => [Math.random(), Math.random(), .5 + Math.random()]); let last = 0;
    (function tick(t) {
      const W = rainCv.width = rainCv.clientWidth, H = rainCv.height = rainCv.clientHeight, dt = Math.min((t - last) / 1000 || 0, .05); last = t;
      c.strokeStyle = 'rgba(255,250,253,.55)'; c.lineWidth = 1.2; c.beginPath();
      for (const d of drops) { if (!still()) d[1] += dt * (1 + d[2] * .7); if (d[1] > 1) { d[1] = -.1; d[0] = Math.random(); } c.moveTo(d[0] * W, d[1] * H); c.lineTo(d[0] * W - 3, d[1] * H + 16 * d[2] + 6); }
      c.stroke(); if (!still()) rainRaf = requestAnimationFrame(tick);
    })(0);
  }

  // 지금 보이는 그림 (사라지는 중인 앞 그림은 빼고)
  const onStage = () => cast.querySelector('.cast-slot:not(.old)');
  // 이 장면에 나올 사진을 미리 받아 둔다. 바뀌는 순간 비어 보이지 않게
  const ready = new Map();
  // 아직 제작되지 않은 점심 표정은 지정된 같은 촬영 세트의 사진을 임시로 유지한다.
  const visibleSpriteId = id => { const s = route.characterSprites[id]; return s && !s.ready && route.characterSprites[s.fallback]?.ready ? s.fallback : id; };
  function preload(s) {
    const ids = new Set(), from = id => { for (const l of route.characterDialogue[id] || []) if (l.show) ids.add(l.show); }, then = t => Array.isArray(t) ? t.forEach(x => from(x.id)) : from(t);
    for (const x of s.steps || []) { if (x.do === 'show') ids.add(x.id); if (x.do === 'talk') from(x.id); if (x.do === 'choice') route.choiceBranches[x.id]?.options.forEach(o => then(o.then)); if (x.do === 'game') { ids.add(x.sprite); from(x.win); from(x.lose); Object.values(x.picks || {}).forEach(from); } if (x.do === 'listen') (x.sequences || (x.sequence ? [x.sequence] : [])).forEach(q => q.frames.forEach(f => ids.add(f.id))); }
    for (const requested of ids) {
      const id = visibleSpriteId(requested), c = route.characterSprites[id];
      if (!c?.ready) continue;
      for (const file of [c.file, c.wide].filter(Boolean)) if (!ready.has(file)) {
        const i = new Image(); i.src = file; i.decode().catch(() => {}); ready.set(file, i);
      }
    }
  }
  function showSprite(id, cls = '') {
    id = visibleSpriteId(id);
    const was = cls ? null : onStage(); if (was?.dataset.id === id) return was; // 같은 그림이면 다시 등장시키지 않는다
    const s = route.characterSprites[id], f = node('figure', 'cast-slot ' + cls); f.dataset.id = id; if (!s.ready && s.quiet) { cast.replaceChildren(); return f; }
    if (s.ready) {
      const i = new Image(); i.src = s.file; i.alt = s.who;
      if (s.wide) {
        const picture = node('picture'), source = node('source');
        source.media = '(min-aspect-ratio: 1001/1000), (min-width: 960px)'; source.srcset = s.wide; picture.append(source, i); f.append(picture);
      } else f.append(i);
    } else { f.classList.add('empty'); const c = node('figcaption'); c.append(node('b', '', s.who), node('span', '', '그림 자리'), node('small', '', s.file.split('/').pop())); f.append(c); }
    for (const o of cast.querySelectorAll('.old')) o.remove();
    if (!was || still()) { cast.replaceChildren(f); if (was) f.classList.add('swap'); return f; }
    // 앞 그림을 그 자리에 둔 채 새 그림을 겹쳐 나타내고, 그다음 앞 그림을 지운다. 인물이 자세를 바꾸는 것처럼 보인다
    const a = cast.getBoundingClientRect(), b = was.getBoundingClientRect(); was.classList.add('old');
    Object.assign(was.style, { left: b.left - a.left + 'px', top: b.top - a.top + 'px', width: b.width + 'px', height: b.height + 'px' });
    f.classList.add('swap'); f.style.opacity = 0; cast.append(f); const pic = f.querySelector('img');
    (pic ? pic.decode().catch(() => {}) : Promise.resolve()).then(() => {
      if (!f.isConnected) return; f.style.opacity = ''; f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
      was.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, delay: 140, fill: 'both', easing: 'ease-in' }).finished.then(() => was.remove(), () => was.remove());
    });
    return f;
  }
  // 지난 장면들이 짧게 겹쳐 지나간다
  async function passBy(items, sig, ms) {
    collage.replaceChildren(); collage.classList.add('on');
    for (const [place, tone] of items) {
      const cv = node('canvas'); collage.append(cv); const p = pose(place);
      await VN.photo.draw(cv, { place, tone, ...p, h: p.h * .9 }); gone(sig);
      cv.offsetWidth; cv.classList.add('in'); await wait(ms, sig); cv.classList.add('out');
    }
    await wait(500, sig); collage.classList.remove('on'); collage.replaceChildren();
  }

  /* ── 한 단계씩 ── */
  // 보여 준 대사 수를 돌려준다. title 은 빈 자리를 알리는 말에 쓴다
  // 대사에 붙은 연출: 그림 바꾸기, 햇살, 효과음
  function cue(l, quiet) {
    if (l.show) showSprite(l.show);
    if (l.light) screen.dataset.light = l.light;
    if (l.sound && !quiet) VN.sound.play(l.sound);
  }
  async function say(id, sig, title = scene.title, fade = false, slow = false) {
    for (const l of route.characterDialogue[id].slice(0, st.line)) cue(l, true); // 이어서 할 때 앞선 연출을 되살린다
    let shown = 0; screen.classList.remove('noting'); const path = 'characterDialogue/' + id;
    for (; ;) {
      const lines = route.characterDialogue[id]; if (st.line >= lines.length) break;
      const allBlank = lines.every(l => !l.text);
      const l = lines[st.line], blank = !l.text; writePath = path;
      // 빈 대사는 안내문으로 바꾸지 않는다. 통째로 빈 장면은 배경만 보고 한 번 눌러 진행한다.
      if (blank && (!VN.config.showEmptyLines || !allBlank)) { st.line++; continue; }
      shown++;
      $('.talk').classList.remove('blank'); tools.hidden = false; $('[data-write]').hidden = !VN.config.scriptEditor || (!blank && VN.settings.get('write') !== 'on');
      cue(l); if (blank) talk.hide(); else talk.show(l);
      speaking = true; length = l.text.length; keep();
      await tap(sig); speaking = false;
      const read = route.characterDialogue[id][st.line]; // 기다리는 동안 대본을 고쳤을 수 있다
      if (read?.text) st.log.push({ s: read.speaker, t: read.text, w: when() });
      st.line = allBlank && blank ? lines.length : st.line + 1; // 통째로 빈 대사는 한 번만 진행을 기다린다
      if (slow && !fast) { talk.hide(); tools.hidden = true; await wait(1300, sig); } // 대사 사이의 긴 틈
    }
    if (fade && shown) { tools.hidden = true; $('.talk').classList.add('leaving'); try { await wait(520, sig); } finally { $('.talk').classList.remove('leaving'); } }
    st.line = 0; talk.hide(); tools.hidden = true; return shown;
  }
  // 쪽지 한 장. 내가 쓰면 다 쓴 뒤 접어서 건네고, 받은 쪽지는 눌러서 펼쳐 읽는다
  async function note(n, sig, log = true) {
    const mine = n.from === WHO, pause = ms => wait(ms, sig);
    if (n.photo) showSprite(n.photo);
    screen.classList.add('noting'); talk.hide(); tools.hidden = true;
    const touch = async len => { speaking = true; length = len; try { await tap(sig); } finally { speaking = false; } };
    try {
      if (mine) { notes.open(n.text, n.from); await pause(620); }
      else { await pause(n.photo ? 900 : 200); notes.arrive(n.text, n.from); await pause(760); await touch(0); await notes.unfold(pause); }
      notes.write(mine); await touch(n.text.length * 1.4);
      if (log) st.log.push({ s: mine ? '정우영' : '최산', t: n.text, w: when() });
      await notes.fold(pause, mine);
    } catch (e) { notes.clear(); throw e; }
  }
  const add = (kind, id, more) => { if (st[kind].some(m => m.id === id)) return false; st[kind].push({ id, loop: st.loop, day: scene.day ?? 1, ...more }); return true; };

  const DO = {
    talk: (s, sig) => say(s.id, sig, undefined, false, s.slow),
    async show(s) { showSprite(s.id); },
    note: (s, sig) => note(s, sig),
    async moment(s, sig) { screen.classList.add('noting'); await wait(1500, sig); },
    async hide() { cast.replaceChildren(); },
    async event(s) { if (!st.events.includes(s.id)) st.events.push(s.id); },
    async memory(s) { const m = route.memoryCollection.find(m => m.id === s.id); if (add('memories', s.id, m.kind === 'chat' ? { reply: reply() } : {})) { VN.sound.play('keep'); toast(`추억 앨범에 담았어요: ${m.name}`); } },
    async diary(s) { if (add('diaries', s.id)) { VN.sound.play('keep'); toast('일기장 조각을 찾았어요'); } },
    async clue(s) { if (add('clues', s.id)) toast('알게 된 것이 하나 늘었어요'); },
    async flash(s, sig) { collage.classList.remove('on'); collage.replaceChildren(); screen.classList.add('memory'); VN.sound.play('step'); await wait(260, sig); await passBy([['classroom', 'cold'], ['hallway', 'cold']], sig, 380); screen.classList.remove('memory'); },
    async collage(s, sig) { cast.replaceChildren(); await passBy([['street', 'day'], ['store', 'day'], ['yard', 'soft'], ['cafe', 'dusk'], ['classroom', 'blue']], sig, 900); },
    async quiet(s, sig) { cast.replaceChildren(); VN.music.stop(); showHud(false); setFast(false); await wait(2600, sig); await tap(sig); showHud(true); },
    async wake(s, sig) {
      // 첫 기상 이후에는 익숙한 방을 다시 둘러보지 않는다.
      showHud(false); lookingAtCeiling = true; lids.dataset.eyes = 'shut'; camera.set(wakeCeiling());
      await wait(220, sig); if (!s.silent) VN.sound.play('message');
      if (!still() && !fast) {
        lids.dataset.eyes = 'open'; await wait(650, sig);
        lids.dataset.eyes = 'blink'; await wait(200, sig); // 눈이 감긴 동안 구도를 바꾼다
      }
      lookingAtCeiling = false; camera.set(pose('room')); lids.dataset.eyes = 'open';
      await wait(340, sig); showHud(true);
    },
    // 루프하지 않았다는 증거: 지난 대화가 휴대폰에 그대로 남아 있다
    async messages(s, sig) {
      screen.classList.add('with-phone'); showHud(false);
      try {
        await new Promise((ok, no) => {
          sig.addEventListener('abort', () => no(sig), { once: true });
          phone.review({ reply: reply(), then: day(1), today: day(scene.day), time: scene.time, news: route[s.news], done: ok,
            extra: st.chat.filter(m => m.loop === st.loop && m.day === 1 && m.shot).map(m => ({ from: m.from, text: '', pic: () => VN.shotPicture(route, st.shots.find(x => x.id === m.shot)) })) });
        });
      } finally { phone.close(); screen.classList.remove('with-phone'); }
      showHud(true);
    },
    // 회상. 장면 시각은 그대로 둔다. 중간에 나가면 보던 회상 장면(st.cut)부터 이어진다
    async flashback(s, sig) {
      cast.replaceChildren(); showHud(false); setFast(false); opener.hidden = false; // 시각은 숨기고 메뉴만 남긴다
      const touch = async (inner, n = 0) => { speaking = true; length = n; await tap(inner); speaking = false; };
      // 대사가 없는 장면은 대화창 없이 화면만 보고 눌러서 넘어간다. 휴대폰은 '계속' 단추가 그 일을 한다
      const read = async (c, i, inner) => { st.cut = i; keep(); if (c.pass) return; if (!(c.text && await say(c.text, inner)) && c.do !== 'phone') await touch(inner); };
      try {
        await flashback.play(s.id, { sig, start: st.cut || 0, read, touch, still: still(), hurry: () => fast, auto: () => auto, mute: ms => VN.music.stop(ms), music: ms => VN.music.play(scene.music, ms),
          back: () => { setFast(false); showHud(true); } });
      } finally { speaking = false; talk.hide(); tools.hidden = true; }
      st.cut = 0; st.line = 0;
    },
    // 불이 꺼진 방에서 눈이 감긴다
    async sleep(s, sig) { showHud(false); setFast(false); VN.music.stop(2600); await wait(500, sig); lids.dataset.eyes = 'closing'; await wait(3900, sig); },
    async ceiling(s, sig) { showHud(false); VN.$('petals').classList.remove('front'); lids.dataset.eyes = 'shut'; VN.music.stop(); await wait(900, sig); camera.use(await places.get('room', 'cold')); gone(sig); camera.set(route.room.ceiling); days.reset(); if (s.alarm) { VN.sound.play('alarm'); await wait(3200, sig); } lids.dataset.eyes = 'drowsy'; await wait(3600, sig); await tap(sig); },
    // 대화가 끝나고 함께 걷기 시작한다. 발소리에 맞춰 길이 천천히 다가온다
    async stroll(s, sig) {
      const p = pose(scene.place); talk.hide(); tools.hidden = true;
      camera.to([{ ...p, h: p.h * .8, y: p.y + .02 }], 9000);
      for (let i = 0; i < 4; i++) { VN.sound.play('step'); if (i) camera.shake(.1); await wait(520, sig); }
    },
    // 발소리가 이어지다가 화면이 천천히 옅어지며 다음 장소로 간다
    async arrive(s, sig) {
      showHud(false); cast.classList.add('aside'); const p = pose(scene.place); camera.to([{ ...p, h: p.h * .66, y: p.y + .03 }], 3200);
      veil.style.transition = 'opacity 1.7s ease-in'; veil.classList.add('on');
      try { for (let i = 0; i < 4; i++) { VN.sound.play('step'); await wait(480, sig); } } finally { veil.style.transition = ''; cast.classList.remove('aside'); }
    },
    // 대화창이 사라지고 음악 없이 주변 소리만 들린다. 끝나면 음악이 천천히 돌아온다
    async listen(s, sig) {
      setFast(false); VN.music.play('', 900); VN.music.around(s.around);
      const frames = sequenceFor(s)?.frames;
      if (frames?.length) {
        if (still()) { showSprite(frames.at(-1).id); await wait(5200, sig); }
        else for (const f of frames) { gone(sig); showSprite(f.id); await wait(f.ms, sig); }
      } else await wait(5200, sig);
      VN.music.play(scene.music, 2200);
    },
    // 예비종이 울리는 동안 화면이 천천히 옅어진다
    async bell(s, sig) {
      showHud(false); VN.music.stop(1200); VN.sound.play('bell'); await wait(1500, sig);
      veil.style.transition = 'opacity 1.9s ease-in'; veil.classList.add('on'); try { await wait(2300, sig); } finally { veil.style.transition = ''; }
    },
    async walk(s, sig) { const p = pose(scene.place); camera.to([{ ...p, h: .74, y: .56 }], 7000); await wait(5200, sig); },
    async part(s, sig) { const a = showSprite('wooyoung-back', 'go-left'), b = showSprite('san-back', 'go-right'); cast.replaceChildren(a, b); for (const f of [a, b]) f.animate([{ opacity: 0 }, { opacity: 1 }], 500); await wait(900, sig); if (!still()) cast.classList.add('parting'); /* 사진 속 인물이 보는 쪽으로 걸어 나간다 */ await wait(4200, sig); cast.classList.remove('parting'); cast.replaceChildren(); },
    async fadeAlbum(s, sig) {
      const box = node('div', s.stay ? 'fading raised' : 'fading'); collage.replaceChildren(box); collage.classList.add('on');
      const items = st.memories.map(m => cardPicture(m)).slice(0, 8); box.append(...items); await wait(1200, sig);
      if (s.stay) { items.forEach((c, i) => setTimeout(() => c.classList.add('lost'), 900 + i * 2600)); await wait(2200, sig); return; } // 독백이 이어지는 동안 하나씩 흐려진다
      for (const [i, c] of items.entries()) if (i % 4 !== 3) { c.classList.add('lost'); await wait(420, sig); }
      await wait(1800, sig);
      collage.classList.remove('on'); collage.replaceChildren();
    },

    async choice(s, sig) {
      if (!st.branch) {
        setFast(false); cast.classList.add('aside');
        const conf = route.choiceBranches[s.id], open = conf.options.map((o, i) => ({ o, i })).filter(({ o }) => test(o.need));
        const pick = await new Promise((ok, no) => {
          sig.addEventListener('abort', () => no(sig), { once: true });
          branch.replaceChildren(...open.map(({ o, i }) => {
            const b = node('button', 'pick', o.text); b.type = 'button'; b.id = `pick-${s.id}-${i}`;
            if (!o.text) { b.classList.add('blank'); b.append(node('span', '', o.hint || route.emptyChoices[Object.keys(o.gives)[0] || 'none'])); }
            if (o.need && !o.plain) b.classList.add('new');
            b.addEventListener('click', () => { VN.sound.play('select'); branch.inert = true; b.classList.add('on'); setTimeout(() => ok({ o, i }), still() ? 0 : 420); }); return b;
          }));
          if (VN.config.scriptEditor && open.some(({ o }) => !o.text)) { const w = node('button', 'write-here', '선택지 쓰기'); w.type = 'button'; w.addEventListener('click', () => VN.scriptPanel.open(route, script, `choiceBranches/${s.id}/options/0/text`)); branch.append(w); }
          branch.inert = false; branch.hidden = false; branch.querySelector('button').focus({ preventScroll: true });
        }).finally(() => { branch.hidden = true; cast.classList.remove('aside'); });
        const then = where(pick.o.then), n = worth(pick.o.daily); // 조건은 고르기 전의 기록으로 본다
        give(pick.o.gives); daily(s.id, n); Object.assign(st.flags, pick.o.set); if (pick.o.promise) days.promise(pick.o.promise);
        st.choices.push({ loop: st.loop, day: scene.day ?? 1, at: scene.title, id: s.id, text: pick.o.text || pick.o.hint || '' }); if (pick.o.text) st.log.push({ s: '선택', t: pick.o.text, w: when() });
        st.picked[s.id] = pick.i;
        st.branch = { then }; st.line = 0; keep(); meter();
      }
      const o = route.choiceBranches[s.id].options[st.picked[s.id]];
      if (o?.notes) { // 고른 답부터 쪽지로 주고받는다. 몇 번째 쪽지인지는 line 에 남는다
        const all = [{ from: WHO, text: o.text }, ...o.notes], seen = all.slice(0, st.line).filter(n => n.photo).at(-1); if (seen) showSprite(seen.photo);
        for (; st.line < all.length; st.line++) { keep(); await note(all[st.line], sig, st.line > 0); }
      }
      if (st.branch.then) await say(st.branch.then, sig, undefined, s.fade);
    },

    async game(s, sig) {
      if (!st.branch) {
        setFast(false); talk.hide(); cast.classList.add('aside');
        const r = await VN.playGame($('.game'), s, { route, place: scene.place, tone: scene.tone, stamp: st.loop, facts, signal: sig }).finally(() => cast.classList.remove('aside')); gone(sig);
        const good = ['win', 'match'].includes(r.result);
        give(s.id === 'condition' ? r.gives : good ? s.gives : {}); daily(scene.id + '-' + s.id, r.score);
        if (s.id === 'snack' && r.name) { st.facts.snack = r.name; st.facts.snackId = r.pick; }
        if (s.id === 'plan') st.plan = r.plan;
        if (s.wake && !r.skipped) days.settle('wake', good);
        // 휴대폰으로 찍은 사진은 모두 남기고, 가장 잘 나온 한 장을 앨범에 담는다. 건너뛰면 사진이 없다
        if (r.shots) { st.shots.push(...r.shots.map(x => ({ ...x, loop: st.loop, liked: good && x === r.best }))); if (add('memories', s.memory, { photo: { ...r.best } })) { VN.sound.play('keep'); toast(`추억 앨범에 담았어요: ${route.memoryCollection.find(m => m.id === s.memory).name}`); } }
        if (r.photo) { if (add('memories', s.memory, { photo: { ...r.photo, later: st.loop } })) VN.sound.play('keep'); }
        else if (s.id === 'photo') add('memories', s.memory, { photo: { place: scene.place, tone: scene.tone, x: .3, y: .55, h: .62, blur: .5 } });
        st.branch = { then: r.then || s.picks?.[r.pick] || s[r.result] || '' }; st.line = 0; keep(); meter();
        if (r.text) st.log.push({ s: '선택', t: r.text, w: when() });
      }
      if (st.branch.then) await say(st.branch.then, sig);
    },
  };

  // 고를 것을 몇 개 띄우고 고른 것의 id 를 돌려준다
  function pickOne(list, name, sig) {
    setFast(false); cast.classList.add('aside');
    return new Promise((ok, no) => {
      sig.addEventListener('abort', () => no(sig), { once: true });
      branch.replaceChildren(...list.map(o => { const b = node('button', 'pick', o.text); b.type = 'button'; b.id = `pick-${name}-${o.id}`; b.addEventListener('click', () => { VN.sound.play('select'); branch.inert = true; b.classList.add('on'); setTimeout(() => ok(o.id), still() ? 0 : 420); }); return b; }));
      branch.inert = false; branch.hidden = false; branch.querySelector('button').focus({ preventScroll: true });
    }).finally(() => { branch.hidden = true; cast.classList.remove('aside'); });
  }
  const days = VN.createDays({ route, screen, WHO, $, node, st: () => st, scene: () => scene, wait, tap, say, keep, camera, pose, places, veil, cast, collage, showSprite, showHud, setTone, moveTo, pickOne, setFast, setTime: t => { scene = { ...scene, time: t }; hud(); }, cardPicture, day, toast, daily, test, tests, gone, lids, wakeCeiling, score, reply, when, meter, give, lacking, direct: () => !!chapter().direct });
  Object.assign(DO, days.DO);

  const sequenceFor = s => (s.sequences || (s.sequence ? [s.sequence] : [])).find(q => q.snack === st.facts.snackId);

  async function runSteps(steps, sig) {
    // 이어서 할 때는 앞서 놓인 그림 자리를 되살린다
    const before = steps.slice(0, st.step).filter(s => (['show', 'hide', 'via', 'look', 'away'].includes(s.do) || (s.do === 'listen' && sequenceFor(s))) && test(s.if)).at(-1); if (before?.do === 'show') showSprite(before.id); else if (before?.do === 'listen') showSprite(sequenceFor(before).frames.at(-1).id);
    while (st.step < steps.length) {
      const s = steps[st.step];
      if (test(s.if)) { await DO[s.do](s, sig); gone(sig); }
      st.step++; st.line = 0; st.branch = null; keep();
    }
    st.step = 0;
  }

  async function card(sig, big, small, ms = 1700) {
    const c = $('.title-card'); c.replaceChildren(node('b', '', big), node('span', '', small)); c.hidden = false; await wait(ms, sig); c.classList.add('out'); await wait(500, sig); c.hidden = true; c.classList.remove('out');
  }

  async function run() {
    abort?.abort(); abort = new AbortController(); const sig = abort.signal;
    try {
      while (!st.ending) {
        const scenes = scenesNow();
        if (st.phase === 'days' && !st.scene && !st.step && !st.line && !st.branch) { veil.classList.add('on'); showHud(false); await card(sig, `${st.loop}회차`, day(1)); }
        while (st.scene < scenes.length) {
          const s = scenes[st.scene];
          if (test(s.if) || st.step) {
            scene = here(s); await setPlace(scene, sig);
            const extra = st.phase === 'days' && st.scene === 0 && route.loopEvents[st.loop]?.extra;
            await runSteps(extra ? [...s.steps, { do: 'talk', id: extra }] : s.steps, sig);
          }
          st.scene++; st.step = 0; keep();
        }
        st.scene = 0;
        if (st.phase === 'days') {
          // 이틀이 끝났다. 몇 회차든 여기서 갈린다
          st.missed = lacking();
          if (chapter().direct) st.ending = route.endingConditions.find(e => test(e.all)).id;
          else if (st.missed.length) st.phase = 'lost';
          else st.phase = 'finale';
        } else st.ending = route.endingConditions.find(e => test(e.all)).id;
        keep();
      }
      await ending(sig);
    } catch (e) { if (e !== sig) throw e; }
  }

  async function ending(sig) {
    const e = route.endingScripts[st.ending], info = VN.config.endings.find(x => x.id === st.ending);
    const parts = [...(e.before || []), { title: '', day: 2, ...e }];
    while (st.scene < parts.length) { if (!test(parts[st.scene].if)) { st.scene++; continue; } scene = parts[st.scene]; await setPlace(scene, sig); await runSteps(scene.steps, sig); st.scene++; st.step = 0; keep(); }
    showHud(false); cast.replaceChildren(); veil.classList.add('on'); await wait(900, sig); lids.dataset.eyes = 'open'; days.reset(); setFront('');
    VN.endings.unlock(st.ending); const done = VN.store.read('route.' + WHO, {}); VN.store.write('route.' + WHO, { ...done, endings: [...new Set([...(done.endings || []), st.ending])] });
    const missed = st.missed || [], bad = !!e.again; // 다음 회차 아침으로 이어지는 엔딩
    // 배드엔딩 뒤에는 기억을 가진 채 다음 회차 아침에서 이어진다. 타이틀로 나가도 '이어하기' 에 남는다
    if (bad) { Object.assign(st, { loop: st.loop + 1, phase: 'days', scene: 0, step: 0, line: 0, branch: null, ending: null, now: {}, flags: {}, plan: [], missed: [], wall: null, d2: fresh().d2 }); scene = chapter().scenes[0]; keep(); }
    else VN.store.write(AUTO, null);
    const c = $('.title-card'); c.replaceChildren(node('small', '', info.type), node('b', 'ending-name', info.name), node('span', '', info.kind)); c.hidden = false; c.classList.add('stay');
    if (bad && missed.length) c.append(node('p', 'missed', `이번 회차에 놓친 것: ${missed.map(k => route.rescueNames[k]).join(', ')}`));
    const row = node('div', 'row'), t = node('button', 'text-button', '타이틀로'); t.type = 'button'; t.addEventListener('click', () => VN.go('title')); row.append(t);
    const again = node('button', 'text-button', bad ? '다시 그날 아침으로' : '처음부터 다시 하기'); again.type = 'button';
    again.addEventListener('click', () => { if (!bad) { VN.go(route.scene); return; } c.hidden = true; c.classList.remove('stay'); run(); });
    row.append(again); c.append(row); again.focus({ preventScroll: true });
  }

  /* ── 앨범 ── */
  // 앨범에 보여 줄 기록. 플레이 중에는 지금 기록(st), 타이틀에서는 프로필에 모아 둔 기록
  let av = null;
  function cardPicture(m, from = st) {
    const d = route.memoryCollection.find(x => x.id === m.id), f = node('span', 'pic');
    // 밤에 보낸 사진이 있으면 그 사진을, 없으면 가장 잘 나온 사진을 보여 준다
    const sent = m.id === 'photo1' && from.chat.find(c => c.shot && c.loop === m.loop), photo = (sent && from.shots.find(x => x.id === sent.shot)) || m.photo;
    if (photo?.sprite) return VN.shotPicture(route, { ...photo, tone: from.loop - m.loop >= 2 && photo.tone === 'day' ? 'faint' : photo.tone });
    const p = m.photo || (d.place && { place: d.place, tone: d.tone, ...pose(d.place), h: .7 });
    if (p) {
      const cv = node('canvas'); cv.dataset.keep = 1; f.append(cv);
      // 회차가 지나면 같은 사진도 조금씩 색이 옅어진다
      const tone = m.photo && from.loop - m.loop >= 2 && p.tone === 'day' ? 'faint' : p.tone; requestAnimationFrame(() => VN.photo.draw(cv, { ...p, tone }));
      if (m.photo) { const all = route.characterSprites, s = all['pair-photo'].ready ? all['pair-photo'] : all[all['pair-photo'].fallback]; if (s?.ready) f.append(Object.assign(new Image(), { src: s.file, alt: '' })); }
    } else if (d.kind === 'snack' && route.miniGames.snack.items.some(i => i[0] === from.facts.snackId)) f.append(Object.assign(new Image(), { src: `assets/snacks/${from.facts.snackId}.webp`, alt: from.facts.snack, className: 'goods-pic' }));
    else f.innerHTML = VN.icon(d.kind === 'snack' ? from.facts.snackId || 'bread' : d.kind === 'gift' ? 'gift' : 'memo');
    return f;
  }
  function drawAlbum(tab = 'memories') {
    const body = VN.$('album-body'); for (const b of VN.$('album-tabs').children) b.setAttribute('aria-selected', b.dataset.tab === tab);
    if (tab === 'records') { body.className = 'album records'; body.replaceChildren(...days.records()); return; }
    const src = { memories: route.memoryCollection, diaries: route.diaryEntries, clues: route.discoveredClues }[tab], have = av[tab];
    body.className = 'album ' + tab;
    body.replaceChildren(...src.map((d, i) => {
      const m = have.find(x => x.id === d.id), a = node('article', m ? '' : 'none');
      if (!m) { a.append(...(tab === 'memories' ? [node('span', 'pic')] : []), node('b', '', '아직 비어 있어요')); return a; }
      let text = av.loop >= 3 && d.later ? d.later : d.text;
      if (d.kind === 'chat') { const c = route.replyChoices.find(c => c.id === m.reply); if (!text && c) text = route.replyResponses[c.response].filter(r => r.text).map(r => `${r.from === WHO ? '정우영' : '최산'}: ${r.text}`).join('\n'); }
      if (tab === 'memories') a.append(cardPicture(m, av));
      a.append(node('b', '', d.name), node('small', '', `${m.loop}회차 · ${day(m.day)}`), ...(tab === 'memories' && d.id === 'photo1' && av.chat.some(c => c.shot && c.loop === m.loop) ? [node('small', 'gave', '최산에게 보낸 사진')] : []), node('p', text ? '' : 'blank', text || '설명은 아직 준비 중이에요')); return a;
    }));
  }
  for (const b of VN.$('album-tabs').children) b.addEventListener('click', () => drawAlbum(b.dataset.tab));

  // 타이틀의 프로필에서 여는 앨범. 진행 중인 기록은 건드리지 않는다
  const kept = () => VN.profile.get().album[WHO] || { memories: [], diaries: [], clues: [] };
  (VN.albums ??= {})[WHO] = {
    all: route.memoryCollection.length, have: () => route.memoryCollection.filter(d => kept().memories.some(m => m.id === d.id)).length,
    open() {
      const k = kept(), pic = k.memories.find(m => m.id === 'photo1' && m.sent), snack = k.memories.find(m => m.snack)?.snack;
      av = { ...fresh(), ...k, chat: pic ? [{ shot: pic.sent.id, loop: pic.loop }] : [], shots: pic ? [pic.sent] : [], facts: snack ? { snackId: snack.id, snack: snack.name } : {} };
      VN.$('album-tabs').lastElementChild.hidden = true; VN.open('album'); drawAlbum();
    },
  };

  function drawSaves() {
    VN.$('save-slots').replaceChildren(...Array.from({ length: VN.config.saveSlots }, (_, i) => {
      const s = VN.store.read('saves', [])[i], li = node('li'), b = node('button'); b.type = 'button'; b.id = 'save-' + i;
      b.append(node('span', '', s ? s.label : `기록 ${i + 1}`), node('span', '', s ? s.time : '비어 있음'));
      b.addEventListener('click', () => { const all = VN.store.read('saves', []); all[i] = label(); VN.store.write('saves', Array.from(all, x => x ?? null)); VN.sound.play('keep'); drawSaves(); VN.$('save-note').textContent = `기록 ${i + 1}에 저장했어요.`; }); li.append(b); return li;
    }));
  }

  /* ── 메뉴 ── */
  function closeMenu() { list.hidden = true; opener.setAttribute('aria-expanded', 'false'); }
  opener.addEventListener('click', () => { list.hidden = !list.hidden; opener.setAttribute('aria-expanded', !list.hidden); if (!list.hidden) list.firstElementChild.focus(); });
  const ACT = {
    log() { const b = VN.$('log-body'); b.replaceChildren(...(st.log.length ? st.log.map((l, i, a) => { const li = node('li'); if (l.w !== a[i - 1]?.w) li.append(node('small', '', l.w)); if (l.s) li.append(node('b', '', l.s)); li.append(node('p', '', l.t)); return li; }) : [node('li', 'blank', '아직 지나온 대사가 없어요.')])); VN.open('log'); b.scrollTop = b.scrollHeight; },
    save() { VN.$('save-note').textContent = '저장하지 않아도 마지막 자리는 자동으로 남아요.'; drawSaves(); VN.open('save'); },
    album() { av = st; VN.$('album-tabs').lastElementChild.hidden = false; VN.open('album'); drawAlbum(); },
    script() { VN.scriptPanel.open(route, script, writePath); },
    option() { VN.open('option'); },
    title() { VN.go('title'); },
  };
  list.addEventListener('click', e => { const a = e.target.dataset.act; if (!a) return; closeMenu(); setFast(false); setAuto(false); VN.sound.play('select'); ACT[a](); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && VN.current() === NAME && !list.hidden) { closeMenu(); opener.focus(); } });
  // 대본을 고치면 지금 보이는 대사도 바로 바뀐다
  VN.$('panel-script').addEventListener('close', () => {
    if (VN.current() !== NAME || !tapped || $('.talk').hidden) return;
    const id = writePath.split('/')[1], l = route.characterDialogue[id]?.[st.line]; if (!l?.text) return;
    $('.talk').classList.remove('blank'); talk.show(l); length = l.text.length; idle = Date.now();
  });

  function leave() { keepable() && keep(); abort?.abort(); days.reset(); camera.stop(); rain(false); VN.music.stop(); setAuto(false); setFast(false); closeMenu(); VN.$('petals').classList.remove('front'); }
  const keepable = () => st && !$('.title-card').classList.contains('stay');
  VN.screen(NAME, {
    async enter(data) {
      $('.title-card').hidden = true; $('.title-card').classList.remove('stay'); veil.classList.add('on'); showHud(false); talk.hide(); tools.hidden = true; branch.hidden = true; $('.game').hidden = true; notes.clear(); screen.classList.remove('noting'); delete screen.dataset.light; days.reset(); setFront(''); phone.close(); screen.classList.remove('memory');
      if (VN.route.get() !== WHO) { setTimeout(() => VN.go('select'), 800); return; }
      shownDay = 0; shown = null;
      st = data?.v ? { ...fresh(), ...structuredClone(data) } : fresh();
      // 1일째 밤 장면이 생기기 전의 기록: 그 뒤에 있던 장면을 한 칸 민다
      if (data?.v && !data.layout && st.loop === 1 && st.phase === 'days' && st.scene >= 5) st.scene++;
      // 회상 뒤 등굣길 독백이 생기기 전의 기록도 같은 자리로 맞춘다
      if (data?.v && (data.layout || 1) < 3 && st.loop === 1 && st.phase === 'days' && st.scene === 0 && st.step >= 3) st.step++;
      // 등굣길 대화가 갈라지기 전의 기록. 새 대화 앞이나, 미니게임을 이미 마쳤으면 그 뒤로 옮긴다
      if (data?.v && (data.layout || 1) < 4 && st.loop === 1 && st.phase === 'days' && st.scene === 0 && st.step >= 5) {
        const done = st.step > 6 || (st.step === 6 && st.branch); Object.assign(st, { step: done ? st.step > 7 ? 15 : 14 : 5, line: 0, branch: null });
      }
      // 교실에서 쪽지를 주고받기 전의 기록. 미니게임을 이미 마쳤으면 그 뒤로 옮긴다
      if (data?.v && (data.layout || 1) < 5 && st.loop === 1 && st.phase === 'days' && st.scene === 1 && st.step >= 2) Object.assign(st, { step: st.branch || st.step > 2 ? 4 : 2, line: 0, branch: null });
      // 매점 대사가 생기기 전의 기록. 간식을 이미 골랐으면 그 뒤로 옮긴다
      if (data?.v && (data.layout || 1) < 6 && st.loop === 1 && st.phase === 'days' && st.scene === 2 && st.branch) Object.assign(st, { step: 3, line: 0, branch: null });
      if (!data?.v) st.reply = VN.choices.get(route.scene, 'reply') || null;
      // 점심시간부터 2일째까지 생기기 전의 기록. 장면 이름으로 새 자리를 찾는다
      if (data?.v && (data.layout || 1) < 7 && st.loop === 1 && st.phase === 'days' && !st.ending) {
        const to = id => route.storyChapters[0].scenes.findIndex(x => x.id === id), next = { 3: 'lunch1', 4: 'after1', 5: 'night1', 6: 'day2' }[st.scene];
        if (st.scene === 2 && st.step >= 3) st.step++;
        if (next) Object.assign(st, { scene: to(next), ...(next === 'night1' ? {} : { step: 0, line: 0, branch: null }) }); else if (st.scene > 6) Object.assign(st, { scene: to('day2'), step: 0, line: 0, branch: null });
      }
      // 엔딩이 8개이던 때의 기록. 합친 엔딩으로 옮기고 그 엔딩을 처음부터 보여 준다
      if (data?.v && (data.layout || 1) < 8 && st.ending) Object.assign(st, { ending: { end1: 'happy', end2: 'normal', end3: 'bad', end4: 'bad' }[st.ending] || st.ending, scene: 0, step: 0, line: 0, branch: null });
      // 밤 장면이 비어 있던 때의 기록
      if (data?.v && (data.layout || 1) < 9 && scenesNow()[st.scene]?.id === 'night1' && !st.ending) Object.assign(st, { step: st.step ? 2 : 0, line: 0, branch: null });
      st.layout = 9;
      if (data?.v && !data.now) st.now = { ...st.status }; // 예전 저장 기록
      scene = here(scenesNow()[st.scene]) ?? null;
      VN.lastPlay = { state: () => st, route, script, settle: days.settle };
      await camera.load(); run();
    },
    leave,
  });
  addEventListener('pagehide', () => { if (VN.current() === NAME && keepable()) keep(); });
};
VN.createPlay(wooyoungRoute);
