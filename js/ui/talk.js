/* 비주얼 노벨 대화창. 어느 장면에서나 VN.createTalk(요소) 로 만들어 쓴다 */
VN.createTalk = box => {
  const name = box.querySelector('.talk-name'), text = box.querySelector('.talk-text');
  let timer = 0, full = '';
  return {
    show({ speaker, text: line, mono = false }) {
      clearInterval(timer);
      box.hidden = false; box.classList.toggle('mono', mono); // 독백은 흐린 회색 창
      name.textContent = speaker; name.hidden = !speaker;
      full = line;
      if (VN.settings.get('motion') === 'off' || !line) { text.textContent = line; timer = 0; return; }
      const chars = [...line]; let n = 0;
      text.textContent = '';
      timer = setInterval(() => {
        text.textContent = chars.slice(0, ++n).join('');
        if (n >= chars.length) { clearInterval(timer); timer = 0; }
      }, 55);
    },
    // 글자가 나오는 중이면 한 번에 다 보여 주고 true 를 돌려준다
    finish() {
      if (!timer) return false;
      clearInterval(timer); timer = 0; text.textContent = full;
      return true;
    },
    hide() { clearInterval(timer); timer = 0; box.hidden = true; },
  };
};
