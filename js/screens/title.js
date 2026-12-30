(() => {
  const { title, tagline, copyright, menu } = VN.config;
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  // 로고: 글자마다 높이와 기울기를 조금씩 달리해 손으로 쓴 듯 흐르게 한다
  const lift = [0, .05, -.02, .03, -.04, .02], lean = [-2, 1.5, -1, 2, -1.5, 1];
  const h1 = VN.$('logo-title');
  h1.setAttribute('aria-label', title.join(' '));
  let n = 0;
  for (const text of title) {
    const part = node('span', 'part'); part.ariaHidden = 'true';
    for (const ch of text) {
      const i = node('i', '', ch === ' ' ? '\u00a0' : ch);
      i.style.transform = `translateY(${lift[n % 6]}em) rotate(${lean[n % 6]}deg)`;
      part.append(i); n++;
    }
    h1.append(part, ' ');
  }
  document.title = title.join(' ');
  for (const line of tagline) VN.$('tagline').append(node('span', '', line), ' ');
  VN.$('copyright').textContent = copyright;

  // 메뉴
  const STAR = '<svg class="mark" viewBox="-14 -18 28 36" aria-hidden="true"><path d="M0-17C1.5-4 4-1.5 13 0C4 1.5 1.5 4 0 17C-1.5 4-4 1.5-13 0C-4-1.5-1.5-4 0-17Z"/></svg>';
  const buttons = menu.map(item => {
    const b = node('button'), label = node('span', 'label', item.label); b.id = 'menu-' + item.id; b.type = 'button';
    label.insertAdjacentHTML('beforeend', STAR); b.append(label);
    const li = node('li'); li.append(b); VN.$('menu').append(li);
    b.addEventListener('pointerenter', () => select(b, true));
    b.addEventListener('focus', () => select(b, true));
    b.addEventListener('click', () => {
      select(b);
      VN.sound.play('select');
      b.classList.add('tapped');
      // 손가락으로 눌러도 반응이 보이도록 아주 잠깐 머문다
      setTimeout(() => { b.classList.remove('tapped'); if (item.id === 'review') VN.review.open(); item.go ? VN.go(item.go) : VN.open(item.open); }, VN.settings.get('motion') === 'on' ? 260 : 0);
    });
    return b;
  });
  function select(b, audible) {
    if (audible && !b.classList.contains('on')) VN.sound.play('move');
    for (const x of buttons) x.classList.toggle('on', x === b); }
  select(buttons[0]);

  addEventListener('keydown', e => {
    if (VN.current() !== 'title' || document.querySelector('dialog[open]')) return;
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const at = buttons.findIndex(b => b.classList.contains('on'));
    if (step) { e.preventDefault(); buttons[(at + step + buttons.length) % buttons.length].focus(); }
    else if (e.key === 'Enter' && document.activeElement === document.body) buttons[at].click();
  });

  VN.screen('title', { enter() { select(buttons[0]); VN.music.play('title'); } });
  // 첫 방문에도 타이틀 음악을 준비한다. 자동 재생이 막히면 첫 입력에서 시작된다.
  VN.music.play('title');
})();

