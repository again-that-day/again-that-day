/* 배경음악과 주변 소리. 브라우저의 첫 입력 제한과 화면 전환을 처리한다. */
(() => {
  const make = () => { const a = new Audio(); a.loop = true; a.volume = 0; a.preload = 'auto'; return a; };
  const tracks = { music: { el: make(), name: '', loaded: '', version: 0, vol: 0 }, around: { el: make(), name: '', loaded: '', version: 0, vol: 0 } };
  const LEVEL = { music: .5, around: .35 };
  const allowed = () => VN.settings.get('music') === 'on' && !document.hidden;
  // ms 를 적으면 그 시간에 걸쳐 서서히 바뀐다. 음량은 따로 센다: 음량 조절을 막아 둔 휴대폰에서도 곡이 제때 바뀌게
  const set = (t, v) => { t.vol = Math.max(0, Math.min(1, v)); t.el.volume = t.vol; };
  function fade(t, to, done, ms) {
    clearInterval(t.timer);
    const step = ms ? Math.max(.002, Math.abs(to - t.vol) * 40 / ms) : .03;
    const tick = () => {
      const d = to - t.vol;
      if (Math.abs(d) <= step) { set(t, to); clearInterval(t.timer); t.timer = null; done?.(); }
      else set(t, t.vol + Math.sign(d) * step);
    };
    if (Math.abs(to - t.vol) <= step) tick();
    else t.timer = setInterval(tick, 40);
  }
  function start(kind) {
    const t = tracks[kind];
    if (!t.name || t.loaded !== t.name || !allowed() || !t.el.paused) return;
    const version = t.version;
    t.el.play().then(() => {
      if (version !== t.version) return;
      if (!allowed()) { t.el.pause(); return; }
      fade(t, LEVEL[kind], null, t.rise); t.rise = 0;
    }).catch(() => { /* 자동 재생 차단: 다음 사용자 입력에서 다시 시도 */ });
  }
  function change(kind, name, ms = 0) {
    const t = tracks[kind];
    if (name === t.name) { start(kind); return; }
    t.rise = name ? ms : 0;
    t.name = name;
    const version = ++t.version;
    const load = () => {
      if (version !== t.version) return;
      t.el.pause(); t.loaded = name;
      const src = VN.config.music[name];
      if (!src) { t.loaded = ''; t.el.removeAttribute('src'); t.el.load(); return; }
      t.el.src = src; start(kind);
    };
    if (t.el.paused || t.vol <= .03 || !allowed()) { clearInterval(t.timer); set(t, 0); load(); }
    else fade(t, 0, load, name ? 0 : ms);
  }
  VN.music = { play: (name, ms) => change('music', name || '', ms), around: name => change('around', name || ''), stop(ms) { change('music', '', ms); change('around', '', ms); } };
  const resume = () => { for (const k in tracks) start(k); };
  let previous = VN.settings.get('music');
  VN.settings.watch(() => {
    const next = VN.settings.get('music');
    if (next === previous) return;
    previous = next;
    if (allowed()) resume(); else for (const k in tracks) tracks[k].el.pause();
  });
  for (const type of ['pointerdown', 'pointerup', 'keydown', 'click']) addEventListener(type, resume, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) for (const k in tracks) tracks[k].el.pause();
    else resume();
  });
})();

