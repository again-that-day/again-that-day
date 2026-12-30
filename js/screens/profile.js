/* 프로필 화면: 처음 접속했을 때 닉네임 정하기, 타이틀 오른쪽 위 닉네임, 프로필 창 */
(() => {
  const $ = VN.$, P = VN.profile, node = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const badge = $('profile-open'), hello = $('hello-form'), first = $('hello-name'), edit = $('profile-form'), input = $('profile-name');
  const paint = () => { const n = P.get().name; badge.textContent = n; badge.hidden = !n; badge.setAttribute('aria-label', `${n}, 프로필 열기`); $('profile-now').textContent = n; };
  for (const i of [first, input]) i.maxLength = P.max;

  /* ── 최초 접속 ── */
  const ready = () => { $('hello-start').disabled = !P.clean(first.value); };
  first.addEventListener('input', ready); ready();
  hello.addEventListener('submit', e => { e.preventDefault(); if (!P.rename(first.value)) return; first.blur(); VN.sound.play('select'); paint(); VN.go('title'); });
  if (!P.get().name) VN.begin('hello');

  /* ── 프로필 창 ── */
  function draw() {
    const p = P.get(), now = P.now(), seen = VN.store.read('endings', []), list = VN.config.endings, rows = [['플레이 횟수', `${p.plays}번`], ['가장 멀리 간 회차', p.far ? `${p.far}회차` : '아직 없어요']];
    if (now.length) for (const { who, save } of now) rows.push([`진행 중 (${who.name})`, `${save.label}, ${save.time}`]); else rows.push(['진행 중', '진행 중인 이야기가 없어요']);
    $('profile-rows').replaceChildren(...rows.flatMap(([k, v]) => [node('dt', '', k), node('dd', '', v)]));
    $('profile-ending-count').textContent = `${list.filter(e => seen.includes(e.id)).length}/${list.length}`;
    const a = VN.albums; $('profile-album-count').textContent = `${Object.values(a).reduce((n, x) => n + x.have(), 0)}/${Object.values(a).reduce((n, x) => n + x.all, 0)}`;
  }
  const editing = on => { edit.hidden = !on; $('profile-head').hidden = on; };
  badge.addEventListener('click', () => { VN.sound.play('select'); editing(false); draw(); VN.open('profile'); });
  $('profile-edit').addEventListener('click', () => { input.value = P.get().name; editing(true); input.focus(); input.select(); });
  $('profile-cancel').addEventListener('click', () => { editing(false); $('profile-edit').focus(); });
  edit.addEventListener('submit', e => { e.preventDefault(); if (!P.rename(input.value)) { input.focus(); return; } VN.sound.play('keep'); paint(); editing(false); $('profile-edit').focus(); });
  $('profile-endings').addEventListener('click', () => { VN.open('load'); $('tab-endings').click(); });
  $('profile-album').addEventListener('click', () => Object.values(VN.albums)[0].open());
  paint();
})();
