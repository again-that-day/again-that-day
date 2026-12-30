/* 휴대폰: 잠금 화면 → 비밀번호 → 대화방 → 답장 선택.
   VN.createPhone(요소, 장면 데이터, { onReply(선택지), onEnd() }) */
VN.createPhone = (root, data, hooks) => {
  const { phone, phoneMessages, notificationMessages, replyChoices, replyResponses, images, character: me } = data;
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const btn = (cls, text) => { const b = node('button', cls, text); b.type = 'button'; return b; };
  const quick = () => VN.settings.get('motion') === 'off';
  const CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4C6.800 4 3 7.200 3 11.200c0 2.500 1.500 4.700 3.900 6L6 21l4.200-2.700c.6.1 1.200.1 1.800.1 5.200 0 9-3.200 9-7.200S17.200 4 12 4Z" fill="currentColor"/></svg>'.replace(/(\.\d)00/g, '$1');
  let run = 0, typed = '', locked = false;
  const wait = ms => new Promise(r => setTimeout(r, quick() ? Math.min(ms, 250) : ms));

  root.innerHTML = `
    <div class="phone" role="group" aria-label="휴대폰">
      <div class="phone-screen">
        <div class="status"><span data-time></span><i aria-hidden="true"></i></div>
        <div class="face lock"><p class="lock-date" data-date></p><p class="lock-time" data-time></p><div class="notes"></div></div>
        <div class="face pass" hidden><p class="pass-title">비밀번호 입력</p><div class="dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="pass-note" role="status"></p><div class="keys"></div></div>
        <div class="face chat" hidden><header><span class="avatar"></span><b></b></header><ol class="log" aria-live="polite"></ol><footer></footer></div>
      </div>
    </div>`;
  const $ = s => root.querySelector(s);
  const screen = $('.phone-screen'), faces = { lock: $('.lock'), pass: $('.pass'), chat: $('.chat') };
  const log = $('.log'), foot = $('.chat footer'), dots = $('.dots'), note = $('.pass-note');
  screen.style.setProperty('--wall', `url("${new URL(images.wallpaper, document.baseURI)}")`);
  screen.style.setProperty('--wall-tint', images.wallpaperTint);
  const face = e => { e.style.backgroundImage = `url("${images.avatar.src}")`; e.style.backgroundSize = images.avatar.size; e.style.backgroundPosition = images.avatar.at; return e; };
  face($('.chat .avatar')); $('.chat b').textContent = phone.contact;

  function show(name) {
    screen.dataset.face = name;
    for (const k in faces) faces[k].hidden = k !== name;
  }

  function clock() {
    const now = new Date();
    const time = phone.time || `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
    for (const e of root.querySelectorAll('[data-time]')) e.textContent = time;
    $('[data-date]').textContent = phone.date; $('[data-date]').hidden = !phone.date; // 실제 날짜는 보여 주지 않는다
  }

  // 잠금 화면
  for (const n of notificationMessages) {
    const b = btn('note'), icon = node('span', 'note-icon'), body = node('span', 'note-body');
    icon.innerHTML = CHAT;
    body.append(node('small', '', phone.app), node('b', '', n.sender), ...n.messages.map(id => node('span', '', phoneMessages[id].text)));
    b.append(icon, body);
    b.addEventListener('click', () => { VN.sound.play('key'); clearPass(); show('pass'); });
    $('.notes').append(b);
  }

  // 비밀번호
  const keys = $('.keys');
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '취소', '0', '지움']) {
    const b = btn(k.length > 1 ? 'word' : '', k);
    b.addEventListener('click', () => press(k));
    keys.append(b);
  }
  function paintDots() {
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i < typed.length));
    faces.pass.style.setProperty('--n', typed.length);
  }
  function clearPass() { typed = ''; locked = false; note.textContent = ''; dots.classList.remove('bad'); paintDots(); }
  async function press(k) {
    if (locked) return;
    VN.sound.play('key');
    if (k === '취소') { show('lock'); return; }
    if (k === '지움') { typed = typed.slice(0, -1); paintDots(); return; }
    if (!typed) note.textContent = '';
    dots.classList.remove('bad');
    typed += k; paintDots();
    if (typed.length < phone.passcode.length) return;
    locked = true;
    const id = run;
    await wait(420); if (id !== run) return;
    if (typed === phone.passcode) {
      VN.sound.play('unlock');
      faces.pass.classList.add('open');
      await wait(520); if (id !== run) return;
      faces.pass.classList.remove('open');
      show('chat'); log.scrollTop = log.scrollHeight;
    } else {
      VN.sound.play('wrong');
      dots.classList.add('bad');
      note.textContent = ['비밀번호가 맞지 않아요. 다시 입력해 주세요.', phone.hint].filter(Boolean).join('\n');
      typed = '';
      await wait(480); if (id !== run) return;
      paintDots(); locked = false;
    }
  }
  function onKey(e) {
    if (root.hidden || faces.pass.hidden || document.querySelector('dialog[open]')) return;
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('지움');
  }
  addEventListener('keydown', onKey);

  // 대화방
  function bubble(m) {
    const mine = m.from === me, li = node('li', mine ? 'mine' : 'theirs');
    if (!mine) {
      const again = log.lastElementChild?.classList.contains('theirs');
      li.append(again ? node('span', 'avatar gap') : face(node('span', 'avatar')));
      if (!again) li.append(node('small', '', phone.contact));
    }
    const p = node('p', m.pic ? 'sent-pic' : '', m.text); if (m.pic) p.append(m.pic()); li.append(p);
    return li;
  }
  function add(li) {
    log.append(li);
    log.scrollTo({ top: log.scrollHeight, behavior: quick() ? 'auto' : 'smooth' });
  }

  function askReply() {
    const field = btn('reply-field', '답장 입력');
    field.addEventListener('click', () => {
      VN.sound.play('key');
      const list = node('div', 'choices');
      list.setAttribute('role', 'group'); list.setAttribute('aria-label', '답장 선택');
      for (const c of replyChoices) {
        const b = btn('', c.text); b.id = 'reply-' + c.id;
        b.addEventListener('click', () => reply(c), { once: true });
        list.append(b);
      }
      foot.replaceChildren(list);
      log.scrollTop = log.scrollHeight;
      list.firstElementChild.focus({ preventScroll: true });
    });
    foot.replaceChildren(field);
  }

  async function reply(choice) {
    const id = run;
    hooks.onReply(choice);
    const busy = btn('reply-field', '답장 입력'); busy.disabled = true;
    foot.replaceChildren(busy);
    await wait(350);
    // 빈 메시지는 아직 정해지지 않은 것이므로 건너뛴다
    for (const m of replyResponses[choice.response].filter(m => m.text)) {
      if (id !== run) return;
      if (m.from !== me) {
        await wait(900); if (id !== run) return;
        const dotsLi = bubble({ from: m.from, text: '' });
        dotsLi.classList.add('typing'); dotsLi.lastElementChild.innerHTML = '<i></i><i></i><i></i>';
        dotsLi.setAttribute('aria-hidden', 'true');
        add(dotsLi);
        await wait(900 + m.text.length * 55); if (id !== run) return;
        dotsLi.remove();
      }
      VN.sound.play('bubble');
      add(bubble(m));
    }
    await wait(1400); if (id !== run) return;
    foot.replaceChildren(); hooks.onEnd(foot);
  }

  return {
    open() {
      run++;
      clock(); clearPass(); show('lock');
      log.replaceChildren();
      for (const n of notificationMessages) for (const id of n.messages) log.append(bubble(phoneMessages[id]));
      askReply();
      root.hidden = false;
      $('.note').focus({ preventScroll: true });
    },
    // 지난 대화를 다시 본다. reply: 그때 고른 답장, news: 새로 온 메시지
    review({ reply, then, today, time, extra = [], news = [], done }) {
      run++; clock(); show('chat');
      for (const e of root.querySelectorAll('[data-time]')) e.textContent = time.replace(/^0/, '');
      const day = t => { const li = node('li', 'day'); li.append(node('span', '', t)); return li; };
      const chosen = replyChoices.find(c => c.id === reply);
      log.replaceChildren(day(then));
      for (const n of notificationMessages) for (const id of n.messages) log.append(bubble(phoneMessages[id]));
      if (chosen) for (const m of replyResponses[chosen.response].filter(m => m.text)) log.append(bubble(m));
      for (const m of extra) log.append(bubble(m)); // 그날 보낸 사진
      if (today !== then) log.append(day(today));
      for (const m of news.filter(m => m.text)) log.append(bubble(m));
      const b = btn('reply-end', '휴대폰 내려놓기');
      b.addEventListener('click', () => { VN.sound.play('key'); done(); }, { once: true });
      foot.replaceChildren(b); root.hidden = false; log.scrollTop = log.scrollHeight;
      b.focus({ preventScroll: true });
    },
    close() { run++; root.hidden = true; },
  };
};
