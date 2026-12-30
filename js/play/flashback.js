/* 1인칭 회상. 인물 그림 없이 공간, 색감, 초점, 암전, 눈꺼풀, 소리로 이어 간다.
   장면(cuts)마다 서술을 띄우고 기다렸다가, 화면을 누르면 다음으로 넘어간다.
   게임 속 시간은 흐르지 않는다: 장면 시각은 건드리지 않고, 끝나면 떠난 자리로 그대로 돌아온다.
   순서와 배경, 서술은 루트 데이터가 정한다. 여기에는 이야기 글이 없다. */
VN.createFlashback = ({ screen, camera, places, lids, route, pose, wakeCeiling }) => {
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const room = screen.querySelector('.view-room'), tears = VN.createTears(room);
  const box = node('div', 'recall'); box.hidden = true; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<div class="recall-glow"></div><div class="recall-phone"></div><div class="recall-dark"></div>';
  screen.querySelector('.lids').before(box);
  const skip = node('button', 'recall-skip', '건너뛰기'); skip.type = 'button'; skip.hidden = true; screen.append(skip);
  const dark = box.querySelector('.recall-dark'), glow = box.querySelector('.recall-glow'), hand = box.querySelector('.recall-phone');
  let view = null;  // 지금 보고 있는 자리. 화면을 돌리면 다시 맞춘다

  function look({ gray = 0, bright = 1, blur = 0, ms = 0 }) {
    room.style.transition = ms ? `filter ${ms}ms ease-in-out, scale ${ms}ms ease-in-out` : 'none';
    if (!ms) room.offsetWidth;
    room.style.filter = `grayscale(${gray}) brightness(${bright}) blur(${blur}px)`;
    room.style.scale = blur ? 1.07 : 1; // 흐려진 가장자리가 비치지 않게
  }
  const shade = (v, ms) => { dark.style.transition = `opacity ${ms}ms ease-in-out`; dark.style.opacity = v; };
  const eyes = s => { lids.dataset.eyes = s; };

  // 답장이 오지 않던 대화방. 문장이 비어 있으면 알아볼 수 없게 번진 말풍선으로 보인다
  function chat(lines) {
    hand.innerHTML = '<div class="phone"><div class="phone-screen"><div class="face chat"><header><span class="avatar"></span><b></b></header><ol class="log"></ol><footer><span class="reply-field"></span></footer></div></div></div>';
    const a = route.images.avatar, av = hand.querySelector('.avatar'); av.style.backgroundImage = `url("${a.src}")`; av.style.backgroundSize = a.size; av.style.backgroundPosition = a.at;
    hand.querySelector('b').textContent = route.phone.contact;
    const log = hand.querySelector('.log');
    return lines.map((text, i) => () => {
      const li = node('li', 'mine'), p = node('p', text ? '' : 'smudge', text); if (!text) p.style.width = [46, 62, 34, 54][i % 4] + '%';
      li.append(p, node('i', 'unread', '1')); log.append(li); log.scrollTop = log.scrollHeight;
    });
  }

  // 돌아오기 전에 나눈 대화(pastChat)와 그 아래 답장이 오지 않은 메시지. 이번 회차의 메시지는 섞지 않는다
  let drops = null;
  function history(f) {
    chat(f.unanswered).forEach(add => add());
    const scr = hand.querySelector('.phone-screen'), log = hand.querySelector('.log'), foot = hand.querySelector('footer');
    let last = '';
    const old = f.pastChat.filter(m => m.text).map(m => {
      const mine = m.from === route.character, li = node('li', mine ? 'mine sent' : 'theirs');
      if (!mine) { const again = last === m.from, a = node('span', again ? 'avatar gap' : 'avatar'); if (!again) a.style.cssText = hand.querySelector('header .avatar').style.cssText; li.append(a); if (!again) li.append(node('small', '', route.phone.contact)); }
      last = m.from; li.append(node('p', '', m.text)); return li;
    });
    log.prepend(...old);
    const next = node('button', 'recall-next', '계속'); next.type = 'button'; next.disabled = true; foot.replaceChildren(next);
    const hint = node('p', 'scroll-hint', '위로 스크롤'), asleep = node('div', 'phone-asleep'); hint.style.margin = 0; scr.append(hint, asleep);
    log.tabIndex = 0; log.setAttribute('aria-label', '지난 대화');
    return { scr, log, next, hint, asleep, face: scr.querySelector('.face'),
      // 켜면 답장 없는 메시지만 보이고, 지난 대화는 그 위에 가려져 있다
      settle() {
        const mark = log.querySelector('.mine:not(.sent)');
        if (old.length) mark.style.marginTop = Math.max(14, log.clientHeight - (log.lastElementChild.getBoundingClientRect().bottom - mark.getBoundingClientRect().top) - 26) + 'px';
        hint.hidden = !old.length; log.scrollTop = log.scrollHeight;
      },
      // 지난 대화의 첫머리까지 올라가면 끝난다. 한동안 가만히 있으면 화면이 저절로 천천히 올라간다
      upward(idle, sig) {
        if (!old.length) return Promise.resolve();
        return new Promise((ok, no) => {
          let raf = 0, held = false; const timer = setTimeout(() => {
            const from = log.scrollTop, t0 = performance.now(), ms = 1200 + from * 6;
            const roll = t => { if (held) return; const k = Math.min(1, (t - t0) / ms); log.scrollTop = from * (1 - k * k * (3 - 2 * k)); if (k < 1) raf = requestAnimationFrame(roll); }; raf = requestAnimationFrame(roll);
          }, idle);
          const mine = () => { held = true; clearTimeout(timer); }; // 직접 만지기 시작하면 맡긴다
          for (const e of ['pointerdown', 'touchstart', 'wheel', 'keydown']) log.addEventListener(e, mine, { once: true, passive: true });
          const see = () => { if (log.scrollTop > 6) return; log.removeEventListener('scroll', see); ok(); };
          log.addEventListener('scroll', see, { passive: true });
          sig.addEventListener('abort', () => { clearTimeout(timer); cancelAnimationFrame(raf); no(sig); }, { once: true });
        });
      } };
  }

  return {
    reframe() { if (!view) return false; camera.set(view()); return true; },
    /* start: 이어서 볼 장면 번호, read(cut, 번호, 신호): 대사를 보여 주고 다 읽을 때까지 기다린다, touch(신호, 글자 수): 한 번 누를 때까지 기다린다, hurry(): 빠르게 넘기는 중인지 */
    async play(id, { sig: out, still, start = 0, read, touch, hurry, auto, back, music, mute }) {
      const f = route.flashbacks[id], cuts = f.cuts, seenKey = `seen.${route.character}.${id}`, seen = VN.store.read(seenKey, false);
      // 건너뛰기는 회상만 멈춘다. 화면을 떠나는 신호(out)가 오면 함께 멈춘다
      const inner = new AbortController(), sig = inner.signal, stop = () => inner.abort(); out.addEventListener('abort', stop, { once: true });
      const hold = ms => new Promise((ok, no) => { if (sig.aborted) { no(sig); return; } const t = setTimeout(ok, hurry() ? Math.min(ms, 260) : ms); sig.addEventListener('abort', () => { clearTimeout(t); no(sig); }, { once: true }); });
      const go = async (place, tone, at) => { const pic = await places.get(place, tone); if (out.aborted) throw out; view = at || (() => pose(place)); camera.use(pic); camera.set(view()); };
      const near = (place, k) => () => { const p = pose(place); return { ...p, h: p.h * k }; };
      const drift = () => { if (still) return; const p = view(); camera.to([{ ...p, h: p.h * .9 }], 16000); }; // 읽는 동안 아주 천천히 다가간다
      const soft = still ? 0 : 1;
      const away = async () => { look({ gray: 1, bright: .5, blur: 10 * soft, ms: 620 }); shade(1, 560); await hold(760); };
      const ready = c => { if (c?.place) places.image(c.place).catch(() => {}); };

      const SHOW = {
        // 답장이 오지 않는 휴대폰
        async chat() {
          if (dark.style.opacity !== '1') shade(1, 0);
          const send = chat(f.unanswered); hand.classList.remove('off', 'soft'); hand.classList.add('on');
          look({ gray: 1, bright: .22, blur: 9 * soft }); shade(0, 700); await hold(800);
          // 누를 때마다 말풍선이 하나씩 올라간다
          for (const [i, s] of send.entries()) { s(); VN.sound.play('bubble'); await hold(240); await touch(sig, f.unanswered[i].length); }
        },
        // 공간. 흐릿하게 떠올랐다가 초점이 맞는다
        async place(c) {
          await go(c.place, c.tone, near(c.place, .97)); look({ gray: 1, bright: .72, blur: 13 * soft }); shade(0, 900); await hold(300);
          look({ gray: 1, bright: 1, ms: 1300 }); drift();
          for (let i = 0; i < (c.ring || 0); i++) { VN.sound.play(c.far ? 'ring-far' : 'ring'); if (!c.far) { glow.classList.remove('ring'); glow.offsetWidth; glow.classList.add('ring'); } await hold(1950); }
          await hold(c.ring ? 0 : 900);
        },
        // 휴대폰을 켜고 지난 대화를 직접 올려 본다. 잠시 뒤 액정 위로 눈물이 한 방울씩 떨어진다
        async phone(c) {
          await go(c.place, c.tone, near(c.place, .92));
          hand.classList.remove('off', 'soft'); hand.classList.add('on', 'reading');
          const p = history(f); p.settle(); look({ gray: 1, bright: .24, blur: 9 * soft }); shade(0, 700); await hold(1000);
          VN.sound.play('key'); p.asleep.classList.add('on'); await hold(500);
          drops = VN.createDrops(p.scr, p.face); box.classList.add('touch'); box.removeAttribute('aria-hidden'); p.log.focus({ preventScroll: true });
          p.log.addEventListener('scroll', () => { if (p.log.scrollTop < p.log.scrollHeight - p.log.clientHeight - 24) p.hint.classList.add('seen'); }, { passive: true });
          const done = new Promise((ok, no) => {
            p.next.addEventListener('click', () => { VN.sound.play('key'); ok(); }, { once: true }); sig.addEventListener('abort', () => no(sig), { once: true });
            // 자동이나 빠르게로 보는 중이면 기다리지 않는다
            const t0 = Date.now(), t = setInterval(() => { if (hurry() || (auto() && Date.now() - t0 > 12000)) ok(); }, 200); sig.addEventListener('abort', () => clearInterval(t), { once: true }); p.stop = () => clearInterval(t);
          }); done.catch(() => {});
          // 지난 대화를 올려 본 다음에 눈물이 떨어지고, 첫 방울이 닿은 뒤에 '계속' 이 나타난다
          await Promise.race([p.upward(hurry() || auto() ? 600 : 4500, sig), done]); await hold(1500); drops.start(still); await hold(1900); p.next.disabled = false;
          await done; p.stop(); p.hint.classList.add('seen');
          box.classList.remove('touch'); box.setAttribute('aria-hidden', 'true'); p.next.style.visibility = 'hidden';
        },
        // 같은 자리를 보는 동안 눈물이 고인다
        async tears(c, fresh) {
          if (fresh) { await go(c.place, c.tone, near(c.place, .92)); look({ gray: 1, bright: 1 }); shade(0, 800); await hold(900); }
          VN.sound.play('low');
          if (still) look({ gray: 1, bright: .9, blur: 6, ms: 1600 }); else { look({ gray: 1, bright: .92, ms: 2600 }); tears.to(1, 3000); }
          await hold(still ? 1700 : 3000);
        },
        // 눈을 감았다 뜨면 그날 아침의 천장. 한 번 더 깜빡이면 선명해진다
        async ceiling(c, fresh) {
          const up = () => go('room', c.tone, wakeCeiling);
          if (still || fresh) {
            if (!fresh) { shade(1, 500); await hold(650); }
            await up(); look({ gray: .45, bright: 1 }); VN.sound.play('message'); shade(0, 900); await hold(1000); return;
          }
          eyes('blink'); await hold(260); await up(); look({ gray: .8, bright: .92 }); await hold(120);
          VN.sound.play('message'); eyes('drowsy'); await hold(500); look({ gray: .5, bright: 1, ms: 1800 }); tears.to(.62, 1500); await hold(1700);
          eyes('blink'); await hold(260); tears.to(.22); await hold(120); eyes('open'); tears.to(0, 700); await hold(1500);
        },
      };
      // 다음 장면으로 넘어가며 지금 장면을 거둔다. 눈물과 천장은 앞 장면에서 바로 이어진다
      const leave = async (c, next) => {
        if (next?.do === 'ceiling' || (next?.do === 'tears' && c.do === 'place')) return;
        if (c.do === 'ceiling') { if (still) { shade(1, 500); await hold(600); } else { eyes('blink'); await hold(330); } return; }
        if (c.do === 'chat' || c.do === 'phone') { hand.classList.add('soft'); await hold(420); hand.classList.add('off'); shade(1, 560); await hold(760); drops?.stop(); drops = null; hand.classList.remove('on', 'reading'); hand.replaceChildren(); return; }
        await away();
      };

      box.hidden = false; view = () => pose(f.from.place); skip.hidden = !seen; skip.onclick = () => { VN.sound.play('select'); stop(); };
      try {
        if (start) { mute(600); shade(1, 500); await hold(560); }
        else {
          // 음악이 멀어지고 등굣길의 색이 빠진다
          shade(0, 0); mute(still ? 1500 : 3600);
          look({ gray: 1, bright: .9, ms: still ? 1500 : 3400 });
          if (!still) camera.to([near(f.from.place, .84)()], 5200);
          await hold(still ? 1700 : 3300);
          VN.sound.play('low');
          look({ gray: 1, bright: .5, blur: 9 * soft, ms: 1200 }); await hold(500); shade(1, 800); await hold(950);
        }
        for (let i = start; i < cuts.length; i++) {
          const c = cuts[i]; ready(cuts[i + 1]);
          await SHOW[c.do](c, i === start || cuts[i - 1].do === 'phone');
          await read(c, i, sig);
          await leave(c, cuts[i + 1]);
        }
      } catch (e) { if (e !== sig || out.aborted) throw out.aborted ? out : e; shade(1, 250); await new Promise(r => setTimeout(r, 280)); if (out.aborted) throw out; }
      finally {
        out.removeEventListener('abort', stop); skip.hidden = true; skip.onclick = null; tears.stop(); drops?.stop(); drops = null; box.classList.remove('touch'); box.setAttribute('aria-hidden', 'true'); hand.classList.remove('on', 'reading'); hand.replaceChildren(); glow.classList.remove('ring');
        if (out.aborted) { box.hidden = true; view = null; room.removeAttribute('style'); }
      }
      // 현재로. 떠났던 등굣길, 같은 시각
      VN.store.write(seenKey, true);
      await go(f.from.place, f.from.tone); view = null;
      look({ gray: .7, bright: 1.18 }); music(2600); shade(0, 500); eyes('open'); look({ ms: 1900 });
      const calm = ms => new Promise((ok, no) => { const t = setTimeout(ok, ms); out.addEventListener('abort', () => { clearTimeout(t); no(out); }, { once: true }); });
      try { await calm(1500); back(); await calm(600); } finally { box.hidden = true; room.removeAttribute('style'); }
    },
  };
};
