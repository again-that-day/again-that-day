(() => {
  // 공통: 닫기 단추, 바깥쪽 누르기, 화면 이동 단추
  for (const d of document.querySelectorAll('dialog')) {
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  }
  for (const d of document.querySelectorAll('dialog')) d.addEventListener('close', () => VN.sound.play('close'));
  for (const b of document.querySelectorAll('[data-go]')) b.addEventListener('click', () => { VN.sound.play('select'); VN.go(b.dataset.go); });

  // LOAD: 스토리 화면이 VN.store.write('saves', [{ label, time, data }]) 로 남긴 기록을 보여 준다
  const slots = VN.$('slots');
  const openPanel = VN.open;
  VN.open = name => { if (name === 'load') { VN.$('tab-saves').click(); drawSlots(); VN.endings.draw(); } openPanel(name); };
  function drawSlots() {
    const saves = VN.store.read('saves', []), auto = VN.config.characters.map(c => VN.store.read('auto.' + c.id, null)).filter(Boolean).map(s => ({ ...s, label: '이어하기 · ' + s.label }));
    slots.replaceChildren(...[...auto, ...Array.from({ length: VN.config.saveSlots }, (_, i) => saves[i])].map((s, n) => {
      const i = n - auto.length, li = document.createElement('li'), b = document.createElement('button');
      const a = document.createElement('span'), t = document.createElement('span');
      a.textContent = s ? s.label : `기록 ${i + 1}`; t.textContent = s ? s.time : '비어 있음';
      b.disabled = !s; b.append(a, t); li.append(b);
      b.addEventListener('click', () => { VN.$('panel-load').close(); if (s.data?.character) { VN.route.end(); VN.route.start(s.data.character); } VN.go(s.data?.v ? 'play-' + s.data.character : VN.route.character()?.next || VN.config.afterSelect, s.data); });
      return li;
    }));
  }

  const tabs = ['saves', 'endings'].map(n => VN.$('tab-' + n));
  function showTab(tab) {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      VN.$(t.getAttribute('aria-controls')).hidden = !on;
    }
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => showTab(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const o = tabs[1 - i]; showTab(o); o.focus(); }
    });
  });

  // OPTION
  const form = VN.$('option-form');
  form.innerHTML = VN.settings.defs.map(d => `<fieldset data-needs="${d.needs || ''}"><legend>${d.label}</legend><div class="seg">${
    d.options.map(([v, l]) => `<label><input type="radio" id="opt-${d.key}-${v}" name="${d.key}" value="${v}"><span>${l}</span></label>`).join('')}</div></fieldset>`).join('');
  form.addEventListener('change', e => VN.settings.set(e.target.name, e.target.value));
  VN.settings.watch(() => {
    for (const d of VN.settings.defs) VN.$(`opt-${d.key}-${VN.settings.get(d.key)}`).checked = true;
    for (const f of form.querySelectorAll('fieldset')) f.disabled = !!f.dataset.needs && VN.settings.get(f.dataset.needs) === 'off';
  });
  const full = VN.$('fullscreen');
  full.hidden = !document.fullscreenEnabled;
  full.addEventListener('click', () => {
    const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    p?.catch(() => { full.hidden = true; });
  });

  // 팬창작 안내
  const { notice } = VN.config, open = VN.$('notice-open');
  open.textContent = notice.label; VN.$('notice-h').textContent = notice.label;
  VN.$('notice-body').append(...notice.text.map(t => Object.assign(document.createElement('p'), { textContent: t })));
  open.addEventListener('click', () => VN.open('notice'));

  // EXIT: 브라우저는 스스로 창을 닫을 수 없으므로 종료 화면으로 옮긴다
  VN.$('exit-yes').addEventListener('click', () => { VN.$('panel-exit').close(); VN.go('end'); });
})();
