/* 엔딩 목록 */
(() => {
  const { endings, showAllEndings, images } = VN.config;
  const seen = () => showAllEndings ? endings.map(e => e.id) : VN.store.read('endings', []);
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const LOCK = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 21v-6a9 9 0 0 1 18 0v6" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="10" y="21" width="28" height="20" rx="2.5" fill="currentColor"/><path d="M24 27a2.6 2.6 0 0 1 1.3 4.85V36h-2.6v-4.15A2.6 2.6 0 0 1 24 27Z" fill="var(--blue)"/></svg>';

  // 아직 깨지 못한 엔딩: 자물쇠와 이름만
  function locked(e) {
    const d = node('div', 'ending locked'), pic = node('span', 'pic');
    d.id = 'ending-' + e.id;
    pic.innerHTML = LOCK;
    d.append(pic, node('span', 'name', e.name), node('span', 'sr', '잠김'));
    return d;
  }

  function opened(e, i) {
    const d = node('details', 'ending');
    d.name = 'ending'; d.id = 'ending-' + e.id;
    const s = node('summary'), pic = node('span', 'pic'), words = node('span', 'words');
    pic.style.backgroundImage = `linear-gradient(${e.tint},${e.tint}),url("${images.tall.background}")`;
    pic.style.backgroundPosition = `0 0,${e.focus}`;
    const type = node('span', 'type', `${String(i + 1).padStart(2, '0')}. ${e.type}`);
    type.lang = 'en';
    words.append(type, node('span', 'name', e.name), node('span', 'kind', e.kind));
    s.append(pic, words);
    d.append(s, node('p', '', e.text));
    return d;
  }

  // 1회차용 엔딩이 따로 있던 때의 기록을 합친 엔딩으로 옮긴다
  const old = { end1: 'happy', end2: 'normal', end3: 'bad', end4: 'bad' }, kept = VN.store.read('endings', []);
  if (kept.some(id => old[id])) VN.store.write('endings', [...new Set(kept.map(id => old[id] || id))]);

  VN.endings = {
    unlock(id) {
      const got = VN.store.read('endings', []);
      if (!got.includes(id)) VN.store.write('endings', [...got, id]);
    },
    draw() {
      const got = seen();
      VN.$('ending-count').textContent = `${endings.filter(e => got.includes(e.id)).length}/${endings.length}`;
      VN.$('view-endings').replaceChildren(...endings.map((e, i) => got.includes(e.id) ? opened(e, i) : locked(e)));
    },
  };
})();
