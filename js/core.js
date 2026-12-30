/* 화면 전환. 새 화면: HTML에 <section class="screen" id="screen-이름" hidden> 을 넣고
   필요하면 VN.screen('이름', { enter(data){}, leave(){} }) 로 등록한 뒤 VN.go('이름') 을 부릅니다. */
(() => {
  const screens = {};
  let now = 'title';
  let busy = false;
  const el = name => document.getElementById('screen-' + name);

  VN.$ = id => document.getElementById(id);
  VN.tall = matchMedia('(max-aspect-ratio:1/1)');
  VN.screen = (name, hooks) => { screens[name] = hooks; };
  VN.current = () => now;
  // 타이틀 대신 다른 화면으로 시작한다. 첫 화면이 그려지기 전에만 부른다
  VN.begin = name => { el(now).hidden = true; now = name; el(name).hidden = false; };

  VN.go = (name, data) => {
    if (busy || name === now || !el(name)) return;
    busy = true;
    const from = el(now), to = el(name);
    from.classList.add('away');
    to.classList.add('away');
    to.hidden = false;
    to.offsetWidth; // 시작 상태를 확정해 전환이 보이게 한다
    to.classList.remove('away');
    screens[now]?.leave?.();
    // 타이틀/선택 화면의 음악만 공유하고 게임 화면에는 넘기지 않는다.
    if (['title', 'select'].includes(now) && !['title', 'select'].includes(name)) VN.music?.stop();
    now = name;
    screens[name]?.enter?.(data);
    setTimeout(() => {
      from.hidden = true;
      busy = false;
      if (name !== 'title') to.querySelector('button')?.focus({ preventScroll: true });
    }, VN.settings.get('motion') === 'on' ? 700 : 30);
  };

  VN.open = name => VN.$('panel-' + name).showModal();

  // 브라우저 저장소는 막혀 있을 수 있으므로 항상 이 함수를 거친다
  VN.store = {
    read(key, fallback) {
      try { return JSON.parse(localStorage.getItem('vn.' + key)) ?? fallback; } catch { return fallback; }
    },
    write(key, value) {
      try { localStorage.setItem('vn.' + key, JSON.stringify(value)); } catch { /* 저장 없이 계속 */ }
    },
  };
})();

