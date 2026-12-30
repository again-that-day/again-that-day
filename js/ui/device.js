/* 장면 안에서 쓰는 휴대폰: 잠금 화면, 대화방, 전화, 사진첩. 첫 장면의 휴대폰(phone.js)과 같은 모양을 쓴다.
   어떤 말이 나오는지는 모두 부르는 쪽(days.js)이 정한다 */
VN.createDevice = (root, route) => {
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const btn = (cls, text) => { const b = node('button', cls, text); b.type = 'button'; return b; };
  const { phone: P, images, character: me } = route, CHAT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4C6.8 4 3 7.2 3 11.2c0 2.5 1.5 4.7 3.9 6L6 21l4.2-2.7c.6.1 1.2.1 1.8.1 5.2 0 9-3.2 9-7.2S17.2 4 12 4Z" fill="currentColor"/></svg>';
  root.innerHTML = `<div class="phone device" role="group" aria-label="휴대폰"><div class="phone-screen"><div class="wallpic" aria-hidden="true"></div>
    <div class="status"><span data-time></span><i aria-hidden="true"></i></div>
    <div class="face lock" hidden><p class="lock-time" data-time></p><div class="notes"></div><button class="unlock" type="button">눌러서 열기</button></div>
    <div class="face chat" hidden><header><span class="avatar"></span><b></b></header><ol class="log" aria-live="polite"></ol><footer></footer></div>
    <div class="face ringing" hidden><span class="avatar big-face"></span><b></b><p role="status"></p></div>
    <div class="face shots" hidden><header><b></b><p></p></header><div class="shots-body"></div><footer></footer></div>
    <div class="face trial" hidden><p class="lock-time" data-time></p><footer></footer></div></div></div>`;
  const $ = s => root.querySelector(s), screen = $('.phone-screen'), faces = {}, log = $('.log'), foot = $('.chat footer');
  for (const k of ['lock', 'chat', 'ringing', 'shots', 'trial']) faces[k] = $('.' + k);
  screen.style.setProperty('--wall', 'none'); screen.style.setProperty('--wall-tint', images.wallpaperTint);
  const face = e => { e.style.backgroundImage = `url("${images.avatar.src}")`; e.style.backgroundSize = images.avatar.size; e.style.backgroundPosition = images.avatar.at; return e; };
  face($('.chat .avatar')); face($('.big-face')); $('.chat b').textContent = $('.ringing b').textContent = P.contact;
  const show = name => { screen.dataset.face = name; for (const k in faces) faces[k].hidden = k !== name; root.hidden = false; };
  addEventListener('resize', () => { if (!root.hidden && !faces.chat.hidden) log.scrollTop = log.scrollHeight; }); // 글자판이 올라와도 마지막 메시지가 보이게
  const calm = () => VN.settings.get('motion') === 'off';
  const picture = w => { const p = w?.shot ? VN.shotPicture(route, w.shot) : node('span', 'pic given'); if (!w?.shot) p.style.backgroundImage = `url("${new URL(w?.src || images.wallpaper, document.baseURI)}")`; return p; };
  const wall = w => $('.wallpic').replaceChildren(picture(w));

  function bubble(m) {
    const mine = m.from === me, li = node('li', mine ? 'mine' : 'theirs');
    if (!mine) { const again = log.lastElementChild?.classList.contains('theirs'); li.append(again ? node('span', 'avatar gap') : face(node('span', 'avatar'))); if (!again) li.append(node('small', '', P.contact)); }
    const p = node('p', m.shot ? 'sent-pic' : '', m.text); if (m.shot) p.append(VN.shotPicture(route, m.shot)); li.append(p);
    if (mine && m.unread) li.append(node('small', 'unread', '1'));
    return li;
  }
  const SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // 직접 쓰는 입력창. 글이 있을 때만 보내기 단추가 켜진다
  function write(box, field, send, close) {
    const go = btn('go'), down = btn('reply-end', '닫기'); Object.assign(field, { type: 'text', maxLength: 80, autocomplete: 'off', enterKeyHint: 'send' }); field.setAttribute('aria-label', '메시지'); go.setAttribute('aria-label', '보내기');
    go.innerHTML = SEND;
    const paint = () => { go.disabled = !field.value.trim(); }, fire = () => { const t = field.value.trim(); if (!t) return; field.value = ''; paint(); send(t); field.focus({ preventScroll: true }); }; paint();
    field.addEventListener('input', paint); field.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); fire(); } }); go.addEventListener('click', fire); down.addEventListener('click', close, { once: true }); box.append(go); foot.append(down);
  }
  // 정해진 말을 보내는 입력창. 누르면 글이 써지고, 다 써지면 보낼 수 있다. 글자판은 올라오지 않는다
  function fill(box, field, send, close, draft) {
    const go = btn('go'), down = btn('reply-end', '닫기'); let n = 0, t = 0; field.type = 'button'; field.setAttribute('aria-label', '메시지'); go.setAttribute('aria-label', '보내기'); go.innerHTML = SEND; go.disabled = true;
    field.addEventListener('click', () => { if (t || n) return; VN.sound.play('key'); t = setInterval(() => { if (!field.isConnected) { clearInterval(t); return; } field.textContent = draft.slice(0, ++n); if (n >= draft.length) { clearInterval(t); go.disabled = false; field.setAttribute('aria-label', draft); go.focus({ preventScroll: true }); } }, 85); });
    go.addEventListener('click', () => send(draft), { once: true }); down.addEventListener('click', () => { clearInterval(t); close(); }, { once: true }); box.append(go); foot.append(down);
  }
  const row = m => { if (!m.line) return bubble(m); const li = node('li', 'day'); li.append(node('span', '', m.line)); return li; };
  return {
    bubble, picture,
    open(time, w) { for (const e of root.querySelectorAll('[data-time]')) e.textContent = time.replace(/^0/, ''); wall(w); root.classList.remove('idle'); },
    clock(time) { for (const e of root.querySelectorAll('[data-time]')) e.textContent = time.replace(/^0/, ''); },
    // 잠금 화면. messages 가 있으면 알림으로 보인다. 누르면 끝난다
    lock(messages, sig) {
      show('lock'); const notes = $('.device .notes'), open = $('.unlock'); notes.replaceChildren(); open.hidden = !!messages;
      return new Promise((ok, no) => {
        sig.addEventListener('abort', () => no(sig), { once: true }); const go = () => { VN.sound.play('unlock'); ok(); };
        if (messages) { const b = btn('note'), icon = node('span', 'note-icon'), body = node('span', 'note-body'); icon.innerHTML = CHAT; body.append(node('small', '', P.app), node('b', '', P.contact), ...messages.map(t => node('span', '', t))); b.append(icon, body); b.addEventListener('click', go, { once: true }); notes.append(b); b.focus({ preventScroll: true }); }
        else { open.onclick = go; open.focus({ preventScroll: true }); }
      });
    },
    chat(items, stay) { show('chat'); log.replaceChildren(); for (const m of items) log.append(row(m)); if (!stay) foot.replaceChildren(); log.scrollTop = log.scrollHeight; },
    push(m) { VN.sound.play('bubble'); log.append(bubble(m)); log.scrollTo({ top: log.scrollHeight, behavior: calm() ? 'auto' : 'smooth' }); },
    read() { for (const e of log.querySelectorAll('.unread')) e.remove(); },
    // 입력창. 왼쪽 + 를 누르면 onPlus 를 부른다. 누르라고 알려 주지 않는다. send 를 주면 직접 글을 써서 보낼 수 있다. draft 까지 주면 입력창을 눌렀을 때 정해진 말이 써진다
    composer(onPlus, { send, close, draft } = {}) {
      const box = node('div', 'composer'), plus = btn('plus'), field = node(!send ? 'span' : draft ? 'button' : 'input', 'field'); plus.setAttribute('aria-label', '더 보기'); plus.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
      plus.addEventListener('click', () => { VN.sound.play('key'); onPlus(); }); box.append(...(onPlus ? [plus] : []), field); foot.replaceChildren(box); if (send) (draft ? fill : write)(box, field, send, close, draft); log.scrollTop = log.scrollHeight;
    },
    writing: () => !!foot.querySelector('input.field')?.value.trim(), // 쓰다 만 글이 있는지
    typing(text) { const f = foot.querySelector('.field'); if (f) f.textContent = text; },
    back() { show('chat'); log.scrollTop = log.scrollHeight; }, // 사진첩에서 대화방으로
    dark() { VN.sound.play('close'); screen.classList.add('dark'); }, // 화면이 꺼진다
    // 아래쪽에 할 일을 띄우고 고른 것을 돌려준다
    ask(options, sig) {
      return new Promise((ok, no) => {
        sig.addEventListener('abort', () => no(sig), { once: true }); const list = node('div', 'choices');
        for (const o of options) { const b = btn('', o.text); b.id = 'act-' + o.id; b.addEventListener('click', () => { VN.sound.play('key'); foot.replaceChildren(); ok(o.id); }, { once: true }); list.append(b); }
        foot.replaceChildren(list); log.scrollTop = log.scrollHeight; list.firstElementChild.focus({ preventScroll: true });
      });
    },
    call(text) { show('ringing'); $('.ringing p').textContent = text; screen.classList.add('calling'); },
    hang() { screen.classList.remove('calling'); },
    // 사진첩. groups: [{ name, none, items: [{ id, name, w }] }], many: 여러 장, picked: 미리 고른 것
    gallery({ title, how, groups, many, picked = [], ok: okText, no: noText, trial }, sig) {
      const on = new Set(picked);
      return new Promise((ok, no) => {
        sig.addEventListener('abort', () => no(sig), { once: true });
        const body = $('.shots-body'), f = $('.shots footer'), all = groups.flatMap(g => g.items), yes = btn('reply-end', okText), later = btn('reply-end', noText);
        $('.shots b').textContent = title; $('.shots header p').textContent = how || ''; $('.shots header p').hidden = !how;
        const paint = () => { for (const b of body.querySelectorAll('button')) b.setAttribute('aria-pressed', on.has(b.dataset.id)); yes.disabled = !on.size; };
        const list = () => { show('shots'); paint(); };
        // 잠금 화면에서 어떻게 보이는지 먼저 보여 준다
        const preview = it => { wall(it.w); show('trial'); const use = btn('reply-end', '배경화면으로 설정'), back = btn('reply-end', '다른 사진 보기'); $('.trial footer').replaceChildren(use, back); use.addEventListener('click', () => { VN.sound.play('keep'); ok(it.id); }, { once: true }); back.addEventListener('click', () => { VN.sound.play('key'); list(); }, { once: true }); use.focus({ preventScroll: true }); };
        body.replaceChildren(...groups.map(g => {
          const s = node('section'), grid = node('div', 'shots-grid'); s.append(node('h3', '', g.name), g.items.length ? grid : node('p', 'none', g.none));
          for (const it of g.items) { const b = btn(''); b.dataset.id = it.id; b.id = 'shot-' + it.id; b.setAttribute('aria-label', it.name); b.append(picture(it.w), node('span', '', it.name)); b.addEventListener('click', () => { VN.sound.play('key'); if (trial) { preview(it); return; } if (on.has(it.id)) on.delete(it.id); else { if (!many) on.clear(); on.add(it.id); } paint(); }); grid.append(b); }
          return s;
        }));
        yes.addEventListener('click', () => ok(all.filter(i => on.has(i.id)).map(i => i.id)), { once: true }); later.addEventListener('click', () => { VN.sound.play('key'); ok(null); }, { once: true });
        f.replaceChildren(...(okText ? [yes] : []), ...(noText ? [later] : [])); list(); (body.querySelector('button') || f.firstElementChild).focus({ preventScroll: true });
      });
    },
    wall, idle(v) { root.classList.toggle('idle', v); },
    close() { root.hidden = true; root.classList.remove('idle', 'ghostly'); screen.classList.remove('calling', 'dark'); foot.replaceChildren(); },
    ghost(v) { root.classList.toggle('ghostly', v); },
  };
};
