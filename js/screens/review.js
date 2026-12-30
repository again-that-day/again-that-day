/* 후기 남기기: 게임 안에서 쓴 후기를 제작자의 메일로 바로 보내고, 보낸 사람은 자기 후기를 𝕏에 공유할 수 있다.
   보내는 일은 EmailJS 가 대신한다. 코드에는 공개용 번호(js/config.js 의 review.mail)만 있고 메일 주소, 비밀번호, Private Key 는 어디에도 적지 않는다.
   후기를 불러오는 기능은 없다. 다른 플레이어의 후기는 볼 수 없다. */
(() => {
  const { review, title, images } = VN.config, W = 1080, H = 1350, $ = VN.$, form = $('review-form'), done = $('review-done'), name = $('review-name'), text = $('review-text'), send = $('review-send'), note = $('review-note'), trap = $('review-trap'), anon = $('review-anon'), pic = $('review-pic'), picNote = $('review-pic-note'), saver = $('review-save');
  let busy = false, file = null;
  text.maxLength = review.max;

  const draft = () => ({ name: anon.checked ? '' : name.value.trim(), text: text.value.trim() });
  const keep = () => VN.store.write('review', { text: text.value.trim(), anon: anon.checked }); // 보내기 전에 닫아도 이 기기에 남는다
  const paint = () => { $('review-count').textContent = `${text.value.length}/${review.max}`; send.disabled = busy || !text.value.trim(); send.textContent = busy ? '보내는 중' : '후기 보내기'; };

  VN.review = { open() { if (!busy) { const d = VN.store.read('review', {}); name.value = VN.profile.get().name; anon.checked = !!d.anon; name.disabled = anon.checked; text.value = d.text || ''; note.textContent = ''; form.hidden = false; done.hidden = true; } paint(); } };
  anon.addEventListener('change', () => { name.disabled = anon.checked; keep(); }); text.addEventListener('input', () => { note.textContent = ''; paint(); keep(); });

  /* 공유할 글. 한글은 두 글자로 센다. 길면 후기를 줄이고 태그는 남긴다. 직접 확인하고 올리는 작성 화면만 연다 */
  const weigh = t => [...t].reduce((n, c) => n + (c.codePointAt(0) < 0x1100 ? 1 : 2), 0);
  function post(t) {
    const tail = `\n\n${review.tag}`, room = 280 - weigh(tail); let body = t;
    if (weigh(body) > room) { const c = [...t]; let w = weigh(t); while (w > room - 2) w -= weigh(c.pop()); body = c.join('').trimEnd() + '…'; }
    return 'https://x.com/intent/tweet?' + new URLSearchParams({ text: body + tail });
  }

  /* ── 후기 카드 ── */
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  function wrap(c, t, w) {
    const out = [];
    for (const para of t.split('\n')) {
      let line = '';
      for (const word of para.split(/(?<=\s)/)) {
        if (c.measureText(line + word.trimEnd()).width <= w) { line += word; continue; }
        if (line) { out.push(line); line = ''; }
        for (const ch of word) { if (line && c.measureText(line + ch).width > w) { out.push(line); line = ''; } line += ch; }
      }
      out.push(line);
    }
    return out;
  }
  async function card(d) {
    const cv = document.createElement('canvas'), c = cv.getContext('2d'), body = '"Gowun Batang","Nanum Myeongjo",serif', logo = title.join(' ');
    cv.width = W; cv.height = H;
    const [bg] = await Promise.all([load(images.tall.background).catch(() => null), document.fonts.load(`40px "Gowun Batang"`, d.text + d.name + '드림익명의플레이어').catch(() => 0), document.fonts.load('100px "Logo Hand"', logo).catch(() => 0)]);
    c.fillStyle = '#8482b2'; c.fillRect(0, 0, W, H);
    if (bg) { const s = Math.max(W / bg.width, H / bg.height); c.drawImage(bg, (W - bg.width * s) / 2, 0, bg.width * s, bg.height * s); }
    c.fillStyle = 'rgba(75,74,120,.3)'; c.fillRect(0, 0, W, H);
    // 제목
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fffafd'; c.shadowColor = 'rgba(66,60,110,.6)'; c.shadowBlur = 18;
    c.save(); c.translate(W / 2, 158); c.rotate(-.04); c.font = '150px "Logo Hand","Nanum Pen Script",cursive'; c.fillText(logo, 0, 0); c.restore();
    // 편지지
    const x = 90, y = 290, w = W - 180, h = 860; c.shadowColor = 'rgba(52,48,94,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = '#fffafd'; c.fillRect(x, y, w, h); c.shadowColor = 'transparent';
    c.strokeStyle = '#c9c2e0'; c.lineWidth = 2; c.strokeRect(x + 18, y + 18, w - 36, h - 36);
    // 글: 칸에 맞을 때까지 글자를 줄인다
    let size = 50, lines; const room = h - 220;
    do { c.font = `${size}px ${body}`; lines = wrap(c, d.text, w - 150); if (lines.length * size * 1.65 <= room) break; size -= 2; } while (size > 18);
    const lh = size * 1.65, most = Math.floor(room / lh); if (lines.length > most) { lines = lines.slice(0, most); lines[most - 1] = lines[most - 1].trimEnd() + '…'; }
    c.fillStyle = '#4b4a78'; c.textAlign = 'left'; const top = y + 70 + Math.max(0, (room - lines.length * lh) / 2) + lh / 2;
    lines.forEach((t, i) => c.fillText(t.trimEnd(), x + 75, top + i * lh));
    // 보낸 사람
    c.font = `34px ${body}`; c.textAlign = 'right'; c.fillText(d.name ? `${d.name} 드림` : '익명의 플레이어', x + w - 75, y + h - 84);
    c.textAlign = 'center'; c.fillStyle = '#fffafd'; c.shadowColor = 'rgba(66,60,110,.6)'; c.shadowBlur = 12; c.shadowOffsetY = 0; c.font = '36px "Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif'; c.fillText(review.tag, W / 2, 1240);
    return cv;
  }

  // 카드를 보여 준다. 다른 사이트 안에서 열렸을 때는 저장 단추가 막히므로 길게 눌러 저장하게 한다
  const inside = (() => { try { return self !== top; } catch { return true; } })();
  async function showCard(d) {
    pic.hidden = saver.hidden = true; file = null; picNote.textContent = '후기 카드를 만들고 있어요';
    try {
      const cv = await card(d); pic.src = cv.toDataURL('image/png'); pic.alt = `후기 카드: ${d.text}`; pic.hidden = false;
      if (!inside) { file = await new Promise(ok => cv.toBlob(ok, 'image/png')); saver.hidden = !file; }
      picNote.textContent = `카드를 ${matchMedia('(pointer:coarse)').matches ? '길게 눌러도' : '오른쪽 클릭해도'} 저장할 수 있어요.`;
    } catch { picNote.textContent = '카드를 만들지 못했어요. 글은 그대로 공유할 수 있어요.'; }
  }
  saver.addEventListener('click', () => { const a = document.createElement('a'), url = URL.createObjectURL(file); a.href = url; a.download = '다시_그날에_후기.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000); });

  // 실제로 접수됐을 때만 true. 그 밖에는 이유를 던진다
  async function deliver(d) {
    if (!review.mail.key) throw '후기 받을 곳을 아직 연결하지 않았어요. 쓴 글은 이 기기에 남겨 뒀어요.';
    const last = VN.store.read('review.sent', {}), left = Math.ceil((review.wait * 1000 - (Date.now() - (last.at || 0))) / 1000);
    if (left > 0 && left <= review.wait) throw `조금 전에 후기를 보냈어요. ${left}초 뒤에 다시 보내 주세요.`;
    let res, why = '';
    try {
      res = await fetch('https://api.emailjs.com/api/v1.0/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ service_id: review.mail.service, template_id: review.mail.template, user_id: review.mail.key, template_params: { nickname: d.name || '익명', message: d.text } }) });
      if (res.status !== 200) why = await res.text().catch(() => '');
    } catch { throw '보내지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요. 쓴 글은 남겨 뒀어요.'; }
    if (/quota/i.test(why)) throw '이번 달에 받을 수 있는 후기가 가득 찼어요. 쓴 글은 이 기기에 남겨 뒀어요.';
    if (res.status !== 200) throw res.status === 429 ? '지금은 후기가 많이 몰렸어요. 잠시 뒤에 다시 보내 주세요. 쓴 글은 남겨 뒀어요.' : '보내지 못했어요. 잠시 뒤에 다시 시도해 주세요. 쓴 글은 남겨 뒀어요.';
    VN.store.write('review.sent', { at: Date.now() });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault(); const d = draft(); if (busy || !d.text || trap.value) return; // trap: 사람 눈에 안 보이는 칸. 자동 프로그램만 채운다
    busy = true; name.disabled = text.disabled = anon.disabled = true; note.textContent = ''; keep(); paint();
    try {
      await deliver(d); VN.store.write('review', { text: '', anon: anon.checked }); text.value = '';
      $('review-share').href = post(d.text); form.hidden = true; done.hidden = false; VN.sound.play('keep'); $('panel-review').scrollTop = 0; $('review-done-h').focus({ preventScroll: true }); showCard(d);
    } catch (why) { note.textContent = typeof why === 'string' ? why : '보내지 못했어요. 쓴 글은 남겨 뒀어요.'; }
    busy = false; text.disabled = anon.disabled = false; name.disabled = anon.checked; paint();
  });
})();
