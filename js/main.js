/* 화면 비율에 맞는 배경을 고르고 첫 화면을 연다 */
(() => {
  const stage = VN.$('stage'), bg = VN.$('scene-bg'), curtain = VN.$('scene-curtain');
  stage.classList.add('loading');
  const reveal = () => stage.classList.remove('loading');

  curtain.addEventListener('load', VN.curtainLoaded);
  bg.addEventListener('load', reveal);
  bg.addEventListener('error', reveal);
  setTimeout(reveal, 4000);

  function pick() {
    const set = VN.config.images[VN.tall.matches ? 'tall' : 'wide'];
    bg.src = set.background;
    curtain.hidden = !set.curtain;
    if (set.curtain) curtain.src = set.curtain;
  }
  VN.tall.addEventListener('change', pick);
  pick();
})();
