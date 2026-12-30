/* 캐릭터 선택 */
(() => {
  const cast = VN.$('cast'), screen = VN.$('screen-select');
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  let chosen = false;

  for (const c of VN.config.characters) {
    const b = node('button', 'actor'); b.type = 'button'; b.id = 'actor-' + c.id;
    b.style.setProperty('--tint', c.tint);
    const img = node('img'); img.src = c.image; img.alt = ''; img.draggable = false; img.style.aspectRatio = c.ratio;
    const words = node('span', 'who'), en = node('span', 'who-en', c.en); en.lang = 'en';
    words.append(node('span', 'who-name', c.name), en, node('span', 'who-note', c.note));
    b.append(img, words);
    b.addEventListener('pointerenter', () => VN.sound.play('move'));
    b.addEventListener('click', () => choose(b, c));
    cast.append(b);
  }

  function choose(b, { id, next }) {
    if (chosen || VN.current() !== 'select') return;
    chosen = VN.route.start(id);
    if (!chosen) return;
    VN.profile.played();
    VN.sound.play('select');
    b.classList.add('picked');
    screen.classList.add('chosen');
    setTimeout(() => VN.go(next || VN.config.afterSelect, { character: id }), VN.settings.get('motion') === 'on' ? 1000 : 0);
  }

  VN.screen('select', {
    enter() {
      VN.music.play('title');
      VN.route.end(); // 새로 고르는 순간에만 이전 시점을 비운다
      chosen = false;
      VN.preloads?.forEach(load => load());
      screen.classList.remove('chosen');
      cast.querySelector('.picked')?.classList.remove('picked');
    },
  });

  addEventListener('keydown', e => {
    if (e.key === 'Escape' && VN.current() === 'select' && !chosen) VN.go('title');
  });

  // 프롤로그를 만들 때 이 부분을 새 파일로 옮겨 채운다
  VN.screen('prologue', {
    enter() { VN.$('prologue-lead').textContent = `${VN.route.character()?.name ?? ''}의 이야기`; },
  });
})();

