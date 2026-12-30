/* 플레이어 프로필. 이 기기의 브라우저에만 저장되고 어디에도 보내지 않는다.
   따로 저장하는 것(vn.profile): 닉네임, 플레이 횟수, 가장 멀리 간 회차, 지금까지 모은 추억 앨범.
   진행 상황(vn.auto.인물), 저장 기록(vn.saves), 엔딩(vn.endings), 설정(vn.settings)은 원래 자리의 것을 읽기만 한다.

   kind 는 지금은 'guest' 하나뿐이다. 나중에 X 로그인을 붙이면 accounts 에 { x: { id, handle } } 처럼 더하고,
   닉네임과 앨범은 그대로 쓰면 된다. 로그인 토큰 같은 인증 정보는 여기에 저장하지 않는다. */
(() => {
  const KEY = 'profile', { read, write } = VN.store, MAX = 12;
  const empty = () => ({ v: 1, kind: 'guest', name: '', plays: 0, far: 0, album: {}, accounts: {} });
  let p = { ...empty(), ...read(KEY, {}) };
  const save = () => write(KEY, p);
  const autos = () => VN.config.characters.map(c => ({ who: c, save: read('auto.' + c.id, null) })).filter(x => x.save?.data);

  // 진행 기록에서 새로 모은 것만 옮겨 담는다. 새로 시작해도 모은 앨범은 남는다
  function gather(st) {
    if (!st?.character) return false;
    const mine = p.album[st.character] ||= { memories: [], diaries: [], clues: [] }; let changed = false;
    for (const tab of ['memories', 'diaries', 'clues']) for (const m of st[tab] || []) {
      const at = mine[tab].findIndex(x => x.id === m.id), e = { ...m };
      if (m.id === 'photo1') { const c = (st.chat || []).find(x => x.shot && x.loop === m.loop), shot = c && (st.shots || []).find(x => x.id === c.shot); if (shot) e.sent = { ...shot }; }
      if (m.id === 'snack' && st.facts?.snackId) e.snack = { id: st.facts.snackId, name: st.facts.snack };
      if (at < 0) { mine[tab].push(e); changed = true; } else if (e.sent && !mine[tab][at].sent) { mine[tab][at] = e; changed = true; }
    }
    if ((st.loop || 0) > p.far) { p.far = st.loop; changed = true; }
    return changed;
  }

  // 프로필이 생기기 전부터 플레이하던 사람의 기록을 이어받는다
  const old = [...autos().map(x => x.save.data), ...read('saves', []).map(s => s?.data)].filter(Boolean);
  let moved = false; for (const d of old) moved = gather(d) || moved;
  if (!p.plays && (old.length || read('endings', []).length)) { p.plays = 1; moved = true; }
  if (moved) save();

  VN.profile = {
    max: MAX,
    clean: t => [...t.replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, MAX).join(''),
    get: () => p,
    rename(t) { const n = VN.profile.clean(t); if (!n) return false; p.name = n; save(); return true; },
    played() { p.plays++; save(); },
    collect(st) { if (gather(st)) save(); },
    now: autos, // 지금 진행 중인 이야기
  };
})();
