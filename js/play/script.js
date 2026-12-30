/* 대본. 게임 안에서 쓴 글을 이 기기에 저장하고 루트 데이터에 얹는다. 원본 파일은 바뀌지 않는다 */
VN.createScript = route => {
  const KEY = 'script.' + route.character;
  let edits = VN.store.read(KEY, {});
  const at = path => path.split('/').reduce((o, k) => o?.[k], route);
  function put(path, value) {
    const keys = path.split('/'), last = keys.pop();
    const o = keys.reduce((o, k) => o?.[k], route);
    if (o) o[last] = value;
  }
  for (const p in edits) put(p, structuredClone(edits[p]));

  const S = [];  // [{ name, slots: [{ path, label, kind }] }]
  const { storyChapters, choiceBranches, characterStatus, miniGames } = route;
  const line = (path, label) => ({ path, label, kind: 'text' });
  const talk = (id, label) => ({ path: 'characterDialogue/' + id, label, kind: 'talk' });
  const axis = g => Object.keys(g || {}).map(k => characterStatus[k]).join(', ') || '변화 없음';
  const missing = [];
  route.replyChoices.forEach(c => route.replyResponses[c.response].forEach((m, i) => { if (!m.text || edits[`replyResponses/${c.response}/${i}/text`]) missing.push(line(`replyResponses/${c.response}/${i}/text`, `'${c.text}'를 골랐을 때 이어지는 답장`)); }));
  S.push({ name: '시작 장면', slots: [talk('awake', '깨어난 뒤 혼잣말'), ...missing, line('phone/date', '잠금 화면 날짜'), line('phone/time', '잠금 화면 시간'), line('phone/hint', '비밀번호 힌트')] });
  const extra = { win: '잘했을 때', lose: '놓쳤을 때', match: '좋아하는 간식을 골랐을 때', other: '다른 간식을 골랐을 때', unknown: '취향을 아직 모를 때' };
  for (const ch of [...storyChapters.map(c => ({ name: `${c.loop}회차`, scenes: [...c.scenes, c.lost] })), { name: '지켜 낸 뒤', scenes: route.finale.scenes }]) for (const sc of ch.scenes) {
    const slots = [];
    if (sc.id === 'wake4') slots.push(talk('loop5', '5회차 아침에만'), talk('loop6', '6회차 아침에만'));
    for (const st of sc.steps) {
      if (st.do === 'talk') slots.push(talk(st.id, st.if ? '조건이 맞을 때 나오는 대사' : '대사'));
      if (st.do === 'flashback') for (const c of route.flashbacks[st.id].cuts.filter(c => c.text)) slots.push(talk(c.text, `회상 · ${c.name}`));
      if (st.do === 'choice') choiceBranches[st.id].options.forEach((o, i) => { slots.push(line(`choiceBranches/${st.id}/options/${i}/text`, `선택지 ${i + 1} (${o.hint || axis(o.gives)})`)); if (o.then) slots.push(talk(o.then, `선택지 ${i + 1}을 고른 뒤`)); });
      if (st.do === 'game') {
        for (const k in extra) if (st[k]) slots.push(talk(st[k], `${miniGames[st.id].name}: ${extra[k]}`));
        if (st.id === 'condition') {
          for (const [k, n] of [['face', '표정'], ['voice', '말투'], ['now', '지금 상황']]) slots.push(line(`miniGames/condition/${st.key}/${k}`, `오늘의 컨디션: ${n}`));
          for (const o of miniGames.condition.options) slots.push(talk(`${st.key}-${o.id}`, `'${o.text}'를 고른 뒤`));
        }
      }
    }
    S.push({ name: `${ch.name} · ${sc.title}`, scene: sc.id, slots });
  }
  for (const e of VN.config.endings) S.push({ name: `엔딩 · ${e.name}`, slots: [...(route.endingScripts[e.id].before || []), { title: '엔딩', ...route.endingScripts[e.id] }].flatMap(p => p.steps.filter(s => s.do === 'talk').map(s => talk(s.id, p.title))) });
  S.push({ name: '추억 앨범 설명', slots: route.memoryCollection.flatMap((m, i) => [line(`memoryCollection/${i}/text`, m.name), line(`memoryCollection/${i}/later`, `${m.name} (3회차부터)`)]) });
  S.push({ name: '일기장', slots: route.diaryEntries.map((d, i) => line(`diaryEntries/${i}/text`, d.name)) });
  S.push({ name: '알게 된 것', slots: route.discoveredClues.map((d, i) => line(`discoveredClues/${i}/text`, d.name)) });
  S.push({ name: '미니게임', slots: [{ path: 'miniGames/snack/favorite', label: '최산이 좋아하는 간식', kind: 'pick', items: [['', '정하지 않음'], ...miniGames.snack.items] },
    ...miniGames.recall.quiz.flatMap((_, i) => [['q', '문제'], ['answer', '정답'], ['wrong1', '오답'], ['wrong2', '오답']].map(([k, n]) => line(`miniGames/recall/quiz/${i}/${k}`, `기억 문제 ${i + 1}: ${n}`)))] });
  S.push({ name: '날짜', slots: [line('timeProgression/startDate', '첫날 날짜 (예: 2026-04-09)')] });

  const listeners = [];
  return {
    groups: S, at,
    set(path, value) { edits[path] = structuredClone(value); put(path, value); VN.store.write(KEY, edits); listeners.forEach(f => f()); },
    watch: f => listeners.push(f),
    count: () => Object.keys(edits).length,
    text: () => JSON.stringify({ route: route.character, edits }, null, 1),
    groupOf: path => S.findIndex(g => g.slots.some(s => s.path === path)),
  };
};

/* 대본 쓰기 창 */
VN.scriptPanel = (() => {
  const pick = VN.$('script-scene'), body = VN.$('script-body'), copy = VN.$('script-copy'), note = VN.$('script-note');
  let script = null, route = null;
  const node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };

  function area(value, label, save) {
    const t = node('textarea'); t.rows = 1; t.value = value; t.setAttribute('aria-label', label);
    t.addEventListener('input', () => { save(t.value); grow(t); });
    return t;
  }
  function draw() {
    const g = script.groups[pick.value];
    body.replaceChildren(...g.slots.map(s => {
      const box = node('section', 'slot'); box.dataset.path = s.path; box.append(node('h3', '', s.label));
      if (s.kind === 'talk') {
        const lines = script.at(s.path), save = () => script.set(s.path, lines);
        lines.forEach((l, i) => {
          const row = node('div', 'line'), who = node('select'); who.setAttribute('aria-label', '말하는 사람');
          for (const n of route.speakers) who.append(new Option(n || '서술', n, false, n === l.speaker));
          who.addEventListener('change', () => { l.speaker = who.value; save(); });
          const cut = node('button', 'cut', '지우기'); cut.type = 'button';
          cut.addEventListener('click', () => { lines.splice(i, 1); if (!lines.length) lines.push({ speaker: '', text: '' }); save(); draw(); });
          row.append(who, area(l.text, `${s.label} ${i + 1}`, v => { l.text = v; save(); }), cut); box.append(row);
        });
        const more = node('button', 'text-button', '줄 추가'); more.type = 'button';
        more.addEventListener('click', () => { lines.push({ speaker: lines.at(-1)?.speaker ?? '', text: '' }); save(); draw(); }); box.append(more);
      } else if (s.kind === 'pick') {
        const sel = node('select'); sel.setAttribute('aria-label', s.label);
        for (const [v, n] of s.items) sel.append(new Option(n, v, false, v === script.at(s.path)));
        sel.addEventListener('change', () => script.set(s.path, sel.value)); box.append(sel);
      } else box.append(area(script.at(s.path) ?? '', s.label, v => script.set(s.path, v)));
      return box;
    }));
    body.scrollTop = 0; body.querySelectorAll('textarea').forEach(grow);
  }
  pick.addEventListener('change', draw);
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(script.text()); note.textContent = '복사했어요. 대화창에 붙여 넣으면 게임 파일에 그대로 넣을 수 있어요.'; }
    catch { note.textContent = '복사가 막혀 있어요. 아래 글을 길게 눌러 복사해 주세요.'; const t = node('textarea', 'raw'); t.readOnly = true; t.value = script.text(); body.prepend(t); t.select(); }
  });
  return {
    open(r, s, path) {
      route = r; script = s;
      pick.replaceChildren(...s.groups.map((g, i) => new Option(g.name, i)));
      const g = path ? s.groupOf(path) : 0; pick.value = Math.max(0, g);
      note.textContent = '쓰는 대로 이 기기에 저장돼요.';
      VN.$('panel-script').showModal(); draw();
      if (path) { const e = body.querySelector(`[data-path="${CSS.escape(path)}"]`); e?.scrollIntoView({ block: 'start' }); e?.querySelector('textarea')?.focus({ preventScroll: true }); }
    },
  };
})();
