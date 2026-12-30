/* 잠에서 깨는 첫 장면: 천장 → 알림음 → 깨어남 → 혼잣말 → 휴대폰.
   두 루트가 같은 진행을 쓰고, 그림과 문장은 넘겨받은 루트 데이터에서만 가져온다. */
VN.createWakeScene = route => {
  const { scene: NAME, room } = route;
  const screen = document.createElement('section');
  screen.className = 'screen story'; screen.id = 'screen-' + NAME; screen.hidden = true;
  screen.setAttribute('aria-label', route.label);
  screen.innerHTML = `
    <div class="view-room" aria-hidden="true"></div>
    <div class="lids" aria-hidden="true"><i></i><i></i></div>
    <button class="advance" type="button" aria-label="계속"><span class="cue" aria-hidden="true"></span></button>
    <div class="talk" aria-live="polite" hidden><p class="talk-name"></p><p class="talk-text"></p></div>
    <div class="phone-wrap" hidden></div>
    <button class="to-title" type="button" data-go="title">TITLE</button>`;
  document.querySelector('main').append(screen);
  const $ = s => screen.querySelector(s);
  const lids = $('.lids'), advance = $('.advance');
  const camera = VN.createCamera($('.view-room'), room.image);
  const talk = VN.createTalk($('.talk'));
  const shape = () => VN.tall.matches ? 'tall' : 'wide';
  let run = 0, tapped = null;

  const phone = VN.createPhone($('.phone-wrap'), route, {
    onReply(choice) { VN.choices.set(NAME, 'reply', choice.id); },
    onEnd(place) {
      const b = document.createElement('button');
      b.className = 'reply-end'; b.type = 'button';
      b.textContent = route.next ? '계속' : '타이틀로 돌아가기';
      b.addEventListener('click', () => VN.go(route.next || 'title', { character: VN.route.get() }));
      place.append(b);
    },
  });

  (VN.preloads ??= []).push(() => camera.load());

  const wait = ms => new Promise(r => setTimeout(r, ms));
  function tap() {
    advance.classList.add('waiting');
    return new Promise(r => { tapped = r; });
  }
  advance.addEventListener('click', () => {
    if (talk.finish() || !tapped) return;
    const r = tapped; tapped = null;
    advance.classList.remove('waiting');
    r();
  });
  const eyes = state => { lids.dataset.eyes = state; };

  async function play() {
    const id = ++run, gone = () => id !== run, moves = VN.settings.get('motion') === 'on';
    eyes('shut');
    await camera.load(); if (gone()) return;
    camera.set(room.wakeCeiling || room.ceiling); camera.start();
    await wait(900); if (gone()) return;

    // 1. 아무 말 없이 천장
    eyes('drowsy');
    await wait(moves ? (room.wakeCeiling ? 3600 : 4600) : 1800); if (gone()) return;
    VN.sound.play('message');
    camera.shake(room.wakeCeiling ? .3 : .9);
    screen.classList.add('buzz');
    await wait(700); screen.classList.remove('buzz'); if (gone()) return;
    await tap(); if (gone()) return;

    // 2. 놀라서 깨어나 시선이 방으로 내려온다
    if (moves) {
      eyes('blink'); await wait(170); if (gone()) return;
      eyes('open'); camera.shake(room.wakeCeiling ? .2 : .5);
      if (!room.wakeCeiling) { await camera.to([room.startle], 260); if (gone()) return; }
      await wait(260); if (gone()) return;
      const across = room.across[shape()], down = camera.to(room.down[shape()], 4200);
      await wait(900); if (gone()) return;
      eyes('blink'); await wait(190); if (gone()) return;
      eyes('open');
      await down; if (gone()) return;
      if (across) { await wait(300); await camera.to(across, 4600); if (gone()) return; }
      await wait(500);
    } else {
      eyes('shut'); await wait(300); camera.set((room.across[shape()] || room.down[shape()]).at(-1)); eyes('open'); await wait(400);
    }
    if (gone()) return;
    await tap(); if (gone()) return;

    // 3. 혼잣말
    for (const line of route.characterDialogue.awake) {
      talk.show(line);
      await tap(); if (gone()) return;
    }
    talk.hide();

    // 4. 휴대폰
    await camera.to([room.phone[shape()]], 1100); if (gone()) return;
    screen.classList.add('with-phone');
    phone.open();
  }

  function reset() {
    run++; tapped = null;
    camera.stop(); talk.hide(); phone.close();
    advance.classList.remove('waiting');
    screen.classList.remove('with-phone', 'buzz');
  }

  VN.screen(NAME, {
    enter() {
      reset();
      if (VN.route.get() !== route.character) { eyes('shut'); setTimeout(() => VN.go('select'), 800); return; }
      VN.choices.clear(NAME);
      play();
    },
    leave() { setTimeout(() => { if (VN.current() !== NAME) reset(); }, 750); run++; },
  });
};
