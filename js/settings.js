(() => {
  const onOff = [['on', '켜기'], ['off', '끄기']];
  // 설정 항목을 더하면 OPTION 창에 자동으로 나타납니다.
  const defs = [
    { key: 'motion',  label: '화면 움직임', options: onOff, initial: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'off' : 'on' },
    { key: 'petals',  label: '꽃잎', options: [['0', '없음'], ['1', '적게'], ['2', '보통'], ['3', '많이']], initial: '2', needs: 'motion' },
    { key: 'music',   label: '배경음악', options: onOff, initial: 'on' },
    { key: 'sound',   label: '효과음', options: onOff, initial: 'on' },
    ...(VN.config.scriptEditor ? [{ key: 'write', label: '모든 대사에 쓰기 단추', options: onOff, initial: 'off' }] : []),
  ];
  const saved = VN.store.read('settings', {});
  const values = {};
  for (const d of defs) values[d.key] = d.options.some(o => o[0] === saved[d.key]) ? saved[d.key] : d.initial;
  const listeners = [];

  VN.settings = {
    defs,
    get: key => values[key],
    set(key, value) {
      values[key] = value;
      VN.store.write('settings', values);
      listeners.forEach(f => f());
    },
    watch(f) { listeners.push(f); f(); },
  };
  VN.settings.watch(() => document.documentElement.classList.toggle('still', values.motion === 'off'));
})();
