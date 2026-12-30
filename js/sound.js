/* 효과음. 파일 경로는 js/config.js 의 sounds 에 적는다. 비어 있거나 설정에서 끄면 조용하다. */
(() => {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  const buffers = {}, tags = {};

  // 휴대폰에서는 첫 터치 때 소리를 열어 두어야 나중에 저절로 울리는 알림음도 들린다
  function open() {
    if (!Ctx) return;
    if (!ctx) {
      ctx = new Ctx();
      for (const [name, src] of Object.entries(VN.config.sounds)) {
        if (src) fetch(src).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { buffers[name] = b; }).catch(() => {});
      }
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  for (const type of ['pointerup', 'keydown']) addEventListener(type, open, true);

  VN.sound = {
    play(name) {
      const src = VN.config.sounds[name];
      if (!src || VN.settings.get('sound') === 'off') return;
      if (buffers[name] && ctx.state === 'running') {
        const s = ctx.createBufferSource();
        s.buffer = buffers[name]; s.connect(ctx.destination); s.start();
        return;
      }
      const a = tags[name] ??= new Audio(src);
      a.currentTime = 0;
      a.play().catch(() => { /* 첫 터치 전에는 브라우저가 소리를 막는다 */ });
    },
  };
})();
