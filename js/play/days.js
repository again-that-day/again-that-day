/* 1일째 오후부터 2일째까지 쓰는 연출과 기록. play.js 의 단계(do)에 더해진다.
   이야기 글은 여기에 없다. 모두 wooyoungDays.js 에 있다 */
VN.createDays = g => {
  const { route, screen, WHO, $, node, st, scene, wait, tap, say, keep, camera, pose, places, veil, cast, collage, showSprite, showHud, setTone, pickOne, setFast, cardPicture, day, toast, daily, test, gone, lids, wakeCeiling } = g;
  const dev = VN.createDevice($('.device-wrap'), route), spots = $('.spots'), black = $('.black'), ghosts = $('.ghosts'), D = route.dayTwo;
  const S = () => st(), two = () => S().d2, NAME = { [WHO]: '정우영', san: '최산' };
  const mine = p => p.loop === S().loop;

  /* ── 약속 ── */
  function promise(id) { const s = S(); if (!route.promises[id] || s.promises.some(p => mine(p) && p.id === id)) return; s.promises.push({ id, loop: s.loop, day: scene().day ?? 1, state: 'open' }); }
  // 지켰는지 한 번만 정한다. 이미 정해진 약속은 다시 바뀌지 않아서 점수도 겹쳐 더해지지 않는다
  function settle(id, ok) {
    const p = S().promises.find(p => mine(p) && p.id === id && p.state === 'open'); if (!p) return false;
    p.state = ok ? 'kept' : 'broken'; const { hold, [p.state]: n } = route.promises[id]; if (n && !hold) daily('promise-' + id, n); return true;
  }
  const judged = () => S().promises.filter(p => mine(p) && p.state !== 'open');
  const band = () => route.contactBands.find(([n]) => g.score() >= n)[1];
  Object.assign(g.tests, {
    judged: v => { const j = judged(); return (j.some(p => p.state === 'broken') ? 'broken' : j.length ? 'kept' : 'none') === v; },
    promise: v => Object.entries(v).every(([id, x]) => (S().promises.find(p => mine(p) && p.id === id)?.state || 'none') === x),
    busy: v => S().promises.some(p => mine(p) && p.state === 'open' && route.promises[p.id].due?.day === 2 && route.promises[p.id].due.slot === v),
    heard: v => S().heard.includes(`${S().loop}/${v}`),
    liked: v => shots().some(s => s.liked) === v,
    bought: v => !!S().facts.snack === v,
    wall: v => { const w = S().wall; return (!w ? 'none' : w.fromSan ? 'san' : 'other') === v; },
    met: v => (g.direct() ? (two()?.band || band()) !== 'C' : !g.lacking().length) === v,
    caring: v => !g.lacking().length === v,
    final: v => v.includes(S().flags.final),
    band: v => (two()?.band || band()) === v,
  });

  /* ── 사진 ── */
  const shots = () => S().shots.filter(mine);
  const sent = (shot, d) => S().chat.push({ loop: S().loop, day: d, from: WHO, shot: shot.id });
  const face = m => ({ ...m, shot: m.shot && S().shots.find(s => s.id === m.shot) });
  // 이번 회차에 나눈 대화 전부. 날이 바뀌는 곳에 줄을 긋는다
  function thread(until = 9) {
    const r = route.replyChoices.find(c => c.id === g.reply()), out = [{ line: day(1) }, ...route.notificationMessages.flatMap(n => n.messages.map(id => route.phoneMessages[id])), ...(r ? route.replyResponses[r.response].filter(m => m.text) : [])]; let last = 1;
    for (const m of S().chat.filter(m => mine(m) && m.day <= until)) { if (m.day !== last) out.push({ line: day(m.day) }); last = m.day; if (m.at) out.push({ line: m.at }); out.push(face(m)); }
    return out;
  }
  const wallNow = () => { const w = S().wall; return w && { ...w, shot: w.shot && S().shots.find(s => s.id === w.shot) }; };
  const lift = (time = scene().time) => { showHud(false); $('.menu-open').hidden = false; screen.classList.add('with-phone'); dev.open(time, wallNow()); };
  const lower = () => { dev.close(); screen.classList.remove('with-phone'); showHud(true); };
  // 휴대폰을 든 채로 혼잣말을 한다
  const think = async (id, sig) => { dev.idle(true); try { await say(id, sig); } finally { dev.idle(false); } };
  // 메시지 한 줄. 이미 보낸 것은 기록에 남아 있어 다시 보내지 않는다
  async function send(text, from, sig, ms = 900) { await wait(ms, sig); post(text, from); }
  function post(text, from, quiet) { const m = { loop: S().loop, day: scene().day, from, text, unread: from === WHO && true }; if (from !== WHO) { for (const x of S().chat) delete x.unread; dev.read(); } S().chat.push(m); S().log.push({ s: NAME[from], t: text, w: g.when() }); if (!quiet) dev.push(m); keep(); }

  /* ── 그냥 놓여 있는 휴대폰 ──
     알림도 안내도 없다. 누르면 열리고, 직접 글을 써서 보내면 연락한 것이 된다. 열어 둔 동안에는 시간이 멈춘다.
     시간이 다 지나면 끝난다. 열어 둔 채로 연락했으면 true 를 돌려준다 */
  // 화면 효과를 꺼도 그대로 흐르는 시간. 메뉴가 열려 있거나 held 인 동안에는 멈춘다
  const rest = (ms, sig, held, until) => new Promise((ok, no) => {
    let left = ms, last = performance.now(); const t = setInterval(() => { const now = performance.now(), d = now - last; last = now; if (held?.() || document.hidden || document.querySelector('dialog[open]')) return; left -= d; if (left <= 0 || until?.()) { clearInterval(t); ok(); } }, 40);
    sig.addEventListener('abort', () => { clearInterval(t); no(sig); }, { once: true });
  });
  // 메시지 한 줄이 나오기까지. 내 말은 입력창에 써지고, 상대의 말은 잠시 뒤에 온다
  async function write(text, from, pause) {
    if (from === WHO) { await pause(900); for (let i = 1; i <= text.length; i++) { dev.typing(text.slice(0, i)); await pause(85); } await pause(320); dev.typing(''); }
    else await pause(Math.min(2300, 850 + text.length * 60));
  }
  async function free({ ms, at, time, promise: id, talk }, sig, onPlus) {
    const key = `${S().loop}/${scene().id}`, done = S().free ||= []; if (done.includes(key)) return false;
    // talk: 정해진 첫마디를 직접 보내면 이어지는 짧은 대화. 중간에 나갔다 와도 이어진다
    const said = () => S().chat.filter(m => mine(m) && m.home).length, lines = talk && route[talk];
    const goOn = async () => { dev.composer(); while (said() < lines.length) { const [from, text] = lines[said()]; await write(text, from, n => rest(n, sig)); post(text, from); S().chat.at(-1).home = true; keep(); } await rest(1800, sig); done.push(key); keep(); lower(); return true; };
    if (lines && said()) { lift(time); dev.chat(thread()); return goOn(); }
    const lying = node('button', 'lying'); lying.type = 'button'; lying.setAttribute('aria-label', '휴대폰'); lying.append(node('i')); screen.append(lying);
    let left = ms, open = false, told = false;
    const reach = () => { told = true; if (id) settle(id, true); if (!S().chat.some(m => mine(m) && m.at === at)) { S().chat.at(-1).at = at; dev.chat(thread(), true); } keep(); }; // 연락했다. 첫 메시지 위에 시각을 적는다
    const use = () => new Promise((ok, no) => {
      const off = () => { clearInterval(t); sig.removeEventListener('abort', stop); }, stop = () => { off(); no(sig); }; let quiet = performance.now();
      const leave = v => { off(); ok(v); }, t = setInterval(() => { if (dev.writing() || document.hidden || document.querySelector('dialog[open]') || !told || !onPlus) { quiet = performance.now(); return; } if (performance.now() - quiet > 2600) leave(true); }, 80);
      sig.addEventListener('abort', stop, { once: true });
      dev.composer(onPlus && (async () => { if (await onPlus()) { quiet = performance.now(); reach(); } }), {
        close: () => { VN.sound.play('close'); leave(false); },
        draft: lines?.[0][1],
        send: text => { post(text, WHO); if (lines) S().chat.at(-1).home = true; quiet = performance.now(); reach(); if (lines) leave('talk'); },
      });
    });
    try {
      while (left > 0) {
        await new Promise((ok, no) => {
          let last = performance.now(); const t = setInterval(() => { const now = performance.now(), d = now - last; last = now; if (document.hidden || document.querySelector('dialog[open]')) return; left -= d; if (left <= 0) { clearInterval(t); ok(); } }, 60);
          lying.onclick = () => { clearInterval(t); open = true; VN.sound.play('key'); ok(); }; sig.addEventListener('abort', () => { clearInterval(t); no(sig); }, { once: true });
        });
        if (!open) break;
        lying.hidden = true; lift(time); await dev.lock(null, sig); dev.chat(thread()); const end = await use(); if (end === 'talk') return await goOn(); if (end) { done.push(key); keep(); return true; }
        lower(); lying.hidden = false; open = false; left = Math.max(left, 1500);
      }
      if (id && !told) settle(id, false); done.push(key); keep(); return false;
    } finally { lying.remove(); }
  }

  /* ── 2일째: 장소와 행동 ── */
  function choosePlace(sig) {
    spots.replaceChildren(node('h2', '', '어디로 갈까'), (() => { const row = node('div', 'spot-row'); return row; })()); const row = spots.lastElementChild;
    return new Promise((ok, no) => {
      sig.addEventListener('abort', () => { spots.hidden = true; no(sig); }, { once: true });
      for (const [id, p] of Object.entries(D.places)) {
        const b = node('button', 'spot'), cv = node('canvas'); b.type = 'button'; b.id = 'spot-' + id; cv.dataset.keep = 1; b.append(cv, node('span', '', p.name)); if (two().seen.includes(id)) b.append(node('small', '', '다녀온 곳'));
        b.addEventListener('click', () => { VN.sound.play('select'); row.inert = true; b.classList.add('on'); setTimeout(() => { spots.hidden = true; ok(id); }, 420); }); row.append(b);
        requestAnimationFrame(() => VN.photo.draw(cv, { place: p.place, tone: p.tone, ...pose(p.place), h: .8 }));
      }
      spots.className = 'spots places'; spots.hidden = false; row.firstElementChild.focus({ preventScroll: true });
    });
  }
  // 전날의 발소리와 대화가 희미하게 겹친다. 실제로 들었던 말만 나온다
  async function echo(id, sig) {
    const lines = route.characterDialogue[id].filter(l => l.text && !l.mono).slice(0, 2); VN.music.stop(1800); ghosts.replaceChildren(); ghosts.hidden = false;
    try { for (let i = 0; i < 7; i++) { VN.sound.play('step'); if (lines[(i - 1) / 2]) ghosts.append(node('p', '', lines[(i - 1) / 2].text)); await wait(620, sig); } await wait(2400, sig); } finally { ghosts.hidden = true; }
  }
  const ready = () => { const d = two(), n = d.acts.length; return d.band === 'A' ? n >= 1 : d.band === 'B' ? n >= 2 : n >= 2 && d.news; };
  async function act(kind, sig) {
    const d = two();
    if (kind === 'doorbell') { VN.music.stop(1200); VN.sound.play('doorbell'); await wait(5200, sig); }
    if (kind === 'teacher') { await say('day2-teacher', sig); toast(D.news); d.news = true; await wait(3400, sig); }
    if (kind === 'call') { lift(); await call(sig); lower(); }
    if (kind === 'message') { lift(); dev.chat(thread()); if (d.more) await wait(3000, sig); else { d.more = true; await send(D.more, WHO, sig); await wait(2600, sig); } lower(); }
  }
  async function call(sig) { dev.call('연결하는 중'); VN.sound.play('dial'); await wait(6200, sig); dev.call('전화를 받지 않아요'); dev.hang(); VN.sound.play('close'); await wait(1300, sig); await think('day2-nocall', sig); }

  const DO = {
    async chime(s, sig) { VN.sound.play('chime'); await wait(4300, sig); },
    async pause(s, sig) { await wait(s.ms, sig); },
    async sound(s, sig) { VN.sound.play(s.id); await wait(s.ms, sig); },
    // 다른 곳을 지나간다. 발소리에 맞춰 앞으로 걷는다
    async via(s, sig) {
      showHud(false); veil.classList.add('on'); await wait(600, sig); cast.replaceChildren(); const pic = await places.get(s.place, s.tone); gone(sig);
      camera.use(pic); camera.set(pose(s.place)); veil.classList.remove('on'); const p = pose(s.place); camera.to([{ ...p, h: p.h * .6, y: p.y + .01 }], 4600);
      for (let i = 0; i < 7; i++) { VN.sound.play('step'); await wait(540, sig); } veil.classList.add('on'); await wait(600, sig);
    },
    async look(s, sig) { const [x, y, h] = VN.tall.matches ? s.tall : s.wide; cast.classList.add('aside'); camera.to([{ x, y, h }], s.ms); try { await wait(s.ms + 100, sig); } finally { cast.classList.remove('aside'); } cast.replaceChildren(); },
    async tone(s, sig) { if (s.music != null) VN.music.play(s.music, 2200); await setTone(s, sig); },
    async hear(s) { const k = `${S().loop}/${s.id}`; if (!S().heard.includes(k)) S().heard.push(k); },
    async promise(s) { promise(s.id); },
    async settle(s) { if (test(s.only)) settle(s.id, test(s.ok)); g.meter(); },
    // 찍은 사진을 보낸다. 고른 말에 따라 직접 고르거나, 모두 또는 좋아한 사진이 골라져 있다
    async send(s, sig) {
      const all = shots(), how = S().flags.send, picked = how === 'all' ? all : how === 'liked' ? all.filter(x => x.liked) : []; if (!how || !all.length || (how === 'liked' && !picked.length)) return;
      lift(); const ids = await dev.gallery({ title: '사진', how: '산이에게 보낼 사진을 골라 주세요', many: true, picked: picked.map(x => x.id), ok: '보내기', groups: [{ name: '오늘 찍은 사진', items: all.map((x, i) => ({ id: x.id, name: `${i + 1}번째 사진`, w: { shot: x } })) }] }, sig);
      for (const id of ids) if (!S().chat.some(m => m.shot === id)) sent({ id }, scene().day); keep(); dev.chat(thread()); VN.sound.play('bubble'); await wait(2200, sig); lower();
    },
    async wall(s, sig) {
      lift(); const all = shots(), groups = [{ name: '오늘 찍은 사진', none: '오늘 찍은 사진이 없어요', items: all.map((x, i) => ({ id: x.id, name: `${i + 1}번째 사진`, w: { shot: x } })) }, { name: '이전 사진', items: route.givenPhotos.map(x => ({ id: x.id, name: x.name, w: x })) }];
      const id = await dev.gallery({ title: '배경화면 고르기', how: '사진을 누르면 잠금 화면에서 미리 볼 수 있어요', groups, trial: true, no: '그대로 두기' }, sig);
      if (id) { const f = route.givenPhotos.find(x => x.id === id); S().wall = { ...(f || { id, shot: id }), loop: S().loop, day: scene().day }; S().walls.push({ id, loop: S().loop, day: scene().day }); keep(); await wait(900, sig); }
      lower(); if (id) toast('배경화면을 바꿨어요');
    },
    async freephone(s, sig) { setFast(false); try { await free({ ...s, time: scene().time }, sig); } finally { if (!$('.device-wrap').hidden) lower(); } },
    // 뒷모습이 천천히 멀어진다. 사진이 없으면 배경과 발소리만 남는다
    async away(s, sig) {
      const p = pose(scene().place); if (route.characterSprites[s.id].ready) { const f = showSprite(s.id); await wait(700, sig); f.style.animation = 'none'; f.offsetWidth; if (VN.settings.get('motion') !== 'off') f.classList.add('leaving'); } else cast.replaceChildren(); // 앞모습에서 뒷모습으로 돌아선 다음 멀어진다
      VN.sound.play('steps-away'); camera.to([{ ...p, h: p.h * .84 }], 6400); await wait(6400, sig); cast.replaceChildren();
    },

    /* 1일째 밤의 휴대폰. n.p: 0 알림, 1 대화, 2 혼잣말 / n.part, n.i: 대화 어디까지 / n.photo: 사진을 보냈는지, n.r: 그 답장 어디까지.
       메시지 사이의 시간은 화면 효과를 꺼도 그대로 흐르고, 사진첩이나 메뉴가 열려 있는 동안에는 멈춘다 */
    async nightphone(s, sig) {
      const T = route.nightTalk, n = S().night ||= { p: 0, part: 0, i: 0, r: 0 }, id = S().facts.snackId, parts = T.parts.filter(p => !p.snack || p.snack.includes(id)); let away = false;
      const hold = (ms, until) => rest(ms, sig, () => away, until);
      const line = async ([from, plain, by], key) => {
        const text = by?.[id] || plain;
        await write(text, from, hold); n[key]++; post(text, from);
      };
      // 입력창의 +. 찍은 사진을 골라 보낸다. 같은 사진은 기록에 한 번만 남는다
      const plus = async () => {
        if (away) return; away = true; let any = false;
        try {
          const all = shots(), ids = await dev.gallery({ title: '사진', groups: [{ name: '오늘 찍은 사진', none: '사진이 없어요', items: all.map((x, i) => ({ id: x.id, name: `${i + 1}번째 사진`, w: { shot: x } })) }], many: true, ok: all.length ? '보내기' : '', no: '닫기' }, sig);
          dev.back(); for (const shot of ids || []) { const had = S().chat.find(m => mine(m) && m.night && m.shot === shot); if (!had) S().chat.push({ loop: S().loop, day: 1, night: true, from: WHO, shot, unread: true }); dev.push(face({ from: WHO, shot, unread: true })); n.photo = any = true; }
          if (n.photo) { settle('photo', true); keep(); }
        } catch (e) { if (e !== sig) throw e; } finally { away = false; } return any;
      };
      setFast(false); const at = t => { g.setTime(t); dev.clock(t); };
      // 최산이 먼저 연락하기 전에, 직접 휴대폰을 열어 연락할 수 있는 잠깐의 시간. 이미 대화가 시작된 기록에서는 판정하지 않는다
      const here = !n.p && await free({ ...T.before, promise: 'contact', time: scene().time }, sig, plus), told = S().chat.some(m => mine(m) && m.at === T.before.at);
      if (here) { n.p = 1; keep(); }
      else if (!n.p) { VN.sound.play('vibrate'); await hold(500); VN.sound.play('message'); lift(parts[0].at); await dev.lock([parts[0].lines[0][1]], sig); n.p = 1; n.i = 1; post(parts[0].lines[0][1], parts[0].lines[0][0], true); if (!told) S().chat.at(-1).at = T.since; keep(); } else lift();
      try {
        dev.chat(thread());
        if (n.p === 1) {
          dev.composer(plus);
          while (n.part < parts.length) {
            const p = parts[n.part]; at(p.at); while (n.i < p.lines.length) await line(p.lines[n.i], 'i');
            await hold(p.rest, () => n.photo && !n.r); if (n.photo && n.r < T.photo.length) { await hold(1100); while (n.r < T.photo.length) await line(T.photo[n.r], 'r'); await hold(1600); }
            n.part++; n.i = 0; keep();
          }
          if (shots().length) settle('photo', !!n.photo); // 보낼 사진이 아예 없으면 판정하지 않는다
          n.p = 2; keep(); dev.chat(thread());
        }
        at(T.end); await hold(900); await think(s.after, sig); dev.dark(); await wait(1100, sig);
      } finally { dev.close(); screen.classList.remove('with-phone'); }
    },
    // 불이 서서히 꺼지고 소리도 잦아든다. 어두운 채로 다음 날로 넘어간다
    async lightsout(s, sig) { showHud(false); VN.music.stop(6800); VN.sound.play('blanket'); await setTone({ tone: s.tone, ms: 5200 }, sig); black.style.transitionDuration = '2400ms'; black.classList.add('on'); await wait(2700, sig); },

    // 2일째 아침의 휴대폰. d.p 는 어디까지 했는지
    async morning(s, sig) {
      const d = two(); d.p ||= 0; lift();
      try {
        if (!d.p) { await dev.lock(null, sig); settle('morning', true); d.p = 1; keep(); }
        dev.chat(thread()); await wait(1200, sig);
        if (d.p === 1) { for (const t of D.morning.slice(S().chat.filter(m => mine(m) && m.day === 2).length)) await send(t, WHO, sig, 1300); d.p = 2; keep(); }
        if (d.p === 2) { await wait(6000, sig); await think('day2-wait', sig); d.p = 3; keep(); }
        if (d.p === 3) {
          await wait(4600, sig); await think('day2-wait2', sig);
          VN.sound.play('low'); dev.chat(route.flashbacks.walk1.unanswered.map(text => ({ from: WHO, text }))); dev.ghost(true); await wait(1500, sig); dev.ghost(false); dev.chat(thread()); d.p = 4; keep(); // 회상 속 채팅창의 잔상
        }
        for (;;) {
          const id = await dev.ask([!d.called && { id: 'call', text: '전화 걸기' }, !d.more && { id: 'more', text: '메시지 한 번 더 보내기' }, { id: 'go', text: '학교에서 확인하기' }].filter(Boolean), sig);
          S().choices.push({ loop: S().loop, day: 2, at: scene().title, text: { call: '전화 걸기', more: '메시지 한 번 더 보내기', go: '학교에서 확인하기' }[id] });
          if (id === 'go') break;
          if (id === 'call') { d.called = true; await call(sig); dev.chat(thread()); } else { d.more = true; await send(D.more, WHO, sig, 300); await wait(2800, sig); }
          keep();
        }
      } finally { lower(); }
    },
    // 장소를 옮겨 다니며 찾는다. 점수 구간은 얼마나 빨리 연락이 닿는지만 정한다
    async roam(s, sig) {
      const d = two(); d.band ||= band(); d.seen ||= []; d.acts ||= []; keep(); VN.music.stop(9000);
      while (!ready()) {
        if (!d.at) { d.at = await choosePlace(sig); keep(); }
        const p = D.places[d.at]; await g.moveTo({ place: p.place, tone: p.tone, time: ['08:35', '09:20', '10:10', '11:00'][Math.min(3, d.seen.length)] }, sig);
        if (!d.seen.includes(d.at)) { if (p.echo) await echo(p.echo, sig); else await wait(1500, sig); if (p.talk) await say(p.talk, sig); d.seen.push(d.at); keep(); }
        while (!ready()) {
          const left = p.acts.filter(a => !d.acts.includes(d.at + ':' + a) && !(D.acts[a].kind === 'teacher' && d.news)), a = await pickOne([...left, 'move'].map(id => ({ id, text: D.acts[id].text })), 'go-' + d.at, sig);
          S().choices.push({ loop: S().loop, day: 2, at: p.name, text: D.acts[a].text }); if (a === 'move') { d.at = null; keep(); break; }
          await act(D.acts[a].kind, sig); d.acts.push(d.at + ':' + a); keep();
        }
      }
    },
    // 연락이 돌아온다. A 는 비교적 일찍, B 는 한참 뒤에. C 는 닿지 않는다
    async contact(s, sig) {
      const d = two(), list = D.reply[d.band]; setFast(false); if (!list) { await wait(3000, sig); return; }
      const have = S().chat.filter(m => mine(m) && m.reply).length; await wait(d.band === 'A' ? 2600 : 7600, sig);
      if (!have) VN.sound.play('message'); lift({ A: '11:20', B: '13:40' }[d.band]);
      try {
        if (!have) await dev.lock([list[0][1]], sig); dev.chat(thread());
        for (const [i, [from, text]] of list.entries()) if (i >= have) { await send(text, from, sig, i ? (d.band === 'A' ? 1500 : 2400) : 500); S().chat.at(-1).reply = true; keep(); }
        await wait(1200, sig); await dev.ask([{ id: 'down', text: '휴대폰 내려놓기' }], sig);
      } finally { lower(); }
    },
    // 빈자리, 닫힌 문, 비어 있는 길이 천천히 지나간다
    async drift(s, sig) { for (const [p, t] of [['hallway', 'gray2'], ['sanhome', 'gray2'], ['street', 'gray2']]) { await setTone({ place: p, tone: t, ms: 2200 }, sig); await wait(1500, sig); } },
    async lastphone(s, sig) { lift(); try { const news = (route[s.news] || []).filter(m => m.text); dev.chat([...thread(), ...(news.length ? [{ line: day(scene().day) }, ...news] : [])]); await wait(2600, sig); await dev.ask([{ id: 'down', text: '휴대폰 내려놓기' }], sig); } finally { lower(); } },

    // 기억의 조각. 실제로 지나온 것만 나온다. 흐린 조각을 누르면 또렷해지고 그때 고른 말이 보인다
    async fragments(s, sig) {
      const x = S(), open = x.frags[x.loop] ||= [], items = pieces(); showHud(false); $('.menu-open').hidden = false; cast.replaceChildren();
      const tell = node('div', 'frag-tell'), row = node('div', 'frag-row'), go = node('button', 'text-button', '기억 덮어 두기'); go.type = 'button'; tell.setAttribute('role', 'status'); tell.append(node('p', '', '흐린 기억을 눌러 보세요'));
      try {
        await new Promise((ok, no) => {
          sig.addEventListener('abort', () => no(sig), { once: true });
          for (const it of items) {
            const b = node('button', 'frag'); b.type = 'button'; b.id = 'frag-' + it.id; b.append(it.pic(), node('span', '', it.name)); b.classList.toggle('clear', open.includes(it.id));
            b.addEventListener('click', () => { for (const o of row.children) o.classList.remove('on'); b.classList.add('on', 'clear'); VN.sound.play('keep'); if (!open.includes(it.id)) { open.push(it.id); keep(); } tell.replaceChildren(node('b', '', it.name), ...it.lines.map(l => node('p', '', l))); go.textContent = open.length >= items.length ? '계속' : '기억 덮어 두기'; }); row.append(b);
          }
          go.addEventListener('click', () => { VN.sound.play('select'); ok(); }, { once: true }); if (open.length >= items.length) go.textContent = '계속';
          spots.className = 'spots frags'; spots.replaceChildren(node('h2', '', '기억의 조각'), row, tell, go); spots.hidden = false; (row.firstElementChild || go).focus({ preventScroll: true });
        });
      } finally { spots.hidden = true; }
      // 모두 되찾았으면 작은 변화를 알아차린 것으로 남는다
      if (open.length >= items.length && x.flags.memory !== 'all') { x.flags.memory = 'all'; g.give({ noticed: 1 }); } showHud(true);
    },
    async showAlbum(s, sig) {
      const box = node('div', 'fading bright'); box.append(...S().memories.slice(-8).map(m => cardPicture(m))); collage.replaceChildren(box); collage.classList.add('on'); showHud(false);
      for (const c of box.children) { await wait(520, sig); c.classList.add('in'); } await wait(3200, sig); collage.classList.remove('on'); collage.replaceChildren();
    },
    async blackout(s, sig) { showHud(false); VN.music.stop(s.ms * .6); cast.replaceChildren(); if (s.sound) VN.sound.play(s.sound); black.style.transitionDuration = s.ms + 'ms'; black.classList.add('on'); await wait(s.ms, sig); },
  };

  const said = id => { const o = route.choiceBranches[id]?.options[S().picked[id]]; return o && S().choices.some(c => c.loop === S().loop && c.id === id) ? `“${o.text}”` : ''; };
  function pieces() {
    const x = S(), pic = (place, tone) => () => cardPicture({ id: 'walk', photo: { place, tone, ...pose(place), h: .8 }, loop: x.loop }), icon = html => () => { const f = node('span', 'pic'); f.innerHTML = html; return f; }, out = [], add = (id, name, p, lines) => { lines = lines.filter(Boolean); if (lines.length) out.push({ id, name, pic: p, lines }); };
    add('walk', '등굣길', pic('street', 'day'), [{ who: said('walk1-who'), call: said('walk1-call'), meet: said('walk1-meet3') }[g.reply()]]);
    add('note', '교실에서 주고받은 쪽지', icon(VN.icon('memo')), [said('class1-note')]);
    if (x.facts.snack) add('snack', '매점에서 고른 간식', () => cardPicture({ id: 'snack', loop: x.loop }), [x.facts.snack]);
    const best = shots().find(s => s.liked) || shots()[0]; if (best) add('photo', '점심시간에 찍은 사진', () => VN.shotPicture(route, best), [said('meal1') || '사진을 찍었어요']);
    add('seat', '오후에 나눈 이야기', pic('classroom', 'after'), [said('seat1'), said('break1')]);
    const way = route.storyChapters[0].scenes.find(s => s.id === 'way1').by.way[x.flags.way]; if (way) add('way', '함께 걸은 하굣길', pic(way.place, 'sunset'), [said('leave1'), said('way1')]);
    add('door', '집 앞에서 한 말', pic('sanhome', 'evening'), [said('door1')]);
    add('promise', '약속', icon(VN.icon('leaf')), judged().map(p => `${route.promises[p.id].name}: ${p.state === 'kept' ? '지켰어요' : '지키지 못했어요'}`));
    return out;
  }

  // 앨범의 '지난 기록': 회차마다 고른 말과 약속
  function records() {
    const s = S(), n = [...new Set([...s.choices.map(c => c.loop), ...s.promises.map(p => p.loop)])].sort((a, b) => b - a), state = { open: '아직 정해지지 않았어요', kept: '지켰어요', broken: '지키지 못했어요' };
    if (!n.length) { const a = node('article', 'none'); a.append(node('b', '', '아직 비어 있어요')); return [a]; }
    return n.map(l => {
      const a = node('article'); a.append(node('b', '', `${l}회차`)); let at = '';
      for (const c of s.choices.filter(c => c.loop === l)) { if (c.at !== at) a.append(node('small', '', `${day(c.day)} · ${at = c.at}`)); a.append(node('p', '', c.text)); }
      const ps = s.promises.filter(p => p.loop === l); if (ps.length) a.append(node('small', '', '약속'), ...ps.map(p => node('p', '', `${route.promises[p.id].name}: ${state[p.state]}`))); return a;
    });
  }
  // 어둠이 천천히 걷힌다
  const dawn = () => { black.style.transitionDuration = '900ms'; black.classList.remove('on'); };
  return { dawn, DO, promise, settle, records, dev, thread, reset() { dev.close(); spots.hidden = ghosts.hidden = true; black.style.transitionDuration = '0ms'; black.classList.remove('on'); screen.classList.remove('with-phone'); } };
};
