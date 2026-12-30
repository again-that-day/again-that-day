/* 공책 종이 쪽지. 글은 한 글자씩 손글씨로 나타나고, 종이는 세 번 접히고 펼쳐진다.
   누르는 일은 이야기 화면(advance)이 맡고, 여기서는 그리기만 한다. from 이 필체를 정한다 */
VN.createNote = host => {
  const node = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; return e; };
  const LINE = 44; let paper = null, letters = [], shown = 0, timer = 0;
  const calm = () => VN.settings.get('motion') === 'off';
  const move = (e, frames, ms, easing = 'ease-in-out') => { const a = e.animate(frames, { duration: calm() ? 1 : ms, easing, fill: 'both' }); return a; };

  // 다 쓴 종이 한 장. 글자 자리를 미리 잡아 두어 쓰는 동안 줄이 흔들리지 않는다
  function build(text, from) {
    clear();
    const box = node('slip'), flat = node('note-sheet'), p = node('note-text', 'p'); box.dataset.from = from;
    p.setAttribute('aria-label', text);
    // 낱말은 줄 끝에서 나뉘지 않게 묶는다
    letters = []; text.split(' ').forEach((w, i, all) => {
      const g = node('', 'span'); for (const c of w) { const s = node('', 'span'); s.textContent = c; g.append(s); letters.push(s); } p.append(g); if (i < all.length - 1) p.append(' ');
    });
    for (const g of p.children) g.setAttribute('aria-hidden', 'true');
    flat.append(p); box.append(flat); host.replaceChildren(box); host.hidden = false;
    // 접는 자리가 줄과 맞도록 세 칸의 배수로 높이를 정한다
    const rows = Math.max(6, Math.ceil((Math.ceil(p.offsetHeight / LINE) + 2) / 3) * 3); box.style.setProperty('--rows', rows);
    paper = { box, flat, p, rows }; shown = 0; return paper;
  }
  // 접히는 세 조각. 앞면은 같은 종이를 나눠 보여 주고, 뒷면은 빈 종이다
  function strips() {
    const f = node('note-folds');
    for (let i = 0; i < 3; i++) { const s = node('note-fold'), front = node('front'), copy = paper.flat.cloneNode(true); s.dataset.i = i; copy.style.top = `calc(var(--rows)*${LINE}px/-3*${i})`; front.append(copy); s.append(front, node('back')); f.append(s); }
    paper.box.append(f); paper.flat.style.visibility = 'hidden'; paper.folds = f; return [...f.children];
  }
  const SHUT = ['rotateX(-178deg)', 'none', 'rotateX(179deg)'];
  function flatten() { paper.folds?.remove(); paper.folds = null; paper.flat.style.visibility = ''; }

  function show(n) { for (; shown < n; shown++) letters[shown].classList.add('on'); }
  function finish() { if (!timer) return false; clearInterval(timer); timer = 0; show(letters.length); paper.pencil?.remove(); return true; }
  // 한 글자씩. 쓰는 중에는 연필이 따라간다
  function write(pencil) {
    if (calm()) { show(letters.length); return; }
    if (pencil) { paper.pencil = node('note-pencil'); paper.pencil.innerHTML = '<svg viewBox="0 0 90 90" aria-hidden="true"><path d="M4 86l5-19 14 14z" fill="#f1ddc6"/><path d="M4 86l2-7 5 5z" fill="#4a4a5c"/><path d="M9 67L64 12l14 14-55 55z" fill="#d9a6bb"/><path d="M14 72L69 17l4 4-55 55z" fill="#e9c3d1"/><path d="M64 12l5-5q4-3 8 1l5 5q4 4 1 8l-5 5z" fill="#8f97c6"/></svg>'; paper.flat.append(paper.pencil); }
    let wait = 0;
    timer = setInterval(() => {
      if (wait-- > 0) return;
      const s = letters[shown]; if (!s) { clearInterval(timer); timer = 0; const e = paper.pencil; if (e) { e.classList.add('off'); setTimeout(() => e.remove(), 400); } return; }
      if (shown % 4 === 0) VN.sound.play('pencil');
      if (paper.pencil) paper.pencil.style.translate = `${s.offsetLeft + s.offsetWidth * .8}px ${s.offsetTop + 30}px`;
      show(shown + 1); if (/[.,!?]/.test(s.textContent)) wait = 1; else if (!s.nextSibling) wait = 1; // 낱말 사이에서 살짝 쉰다
    }, 95);
  }
  function clear() { clearInterval(timer); timer = 0; host.replaceChildren(); host.hidden = true; paper = null; letters = []; }

  return {
    finish, clear,
    // 빈 종이를 꺼내 쓰기 시작한다
    open(text, from) { build(text, from); VN.sound.play('paper'); move(paper.box, [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }], 480, 'ease-out'); },
    write,
    // 접힌 쪽지가 건너온다
    arrive(text, from) {
      build(text, from); strips().forEach((s, i) => { s.style.transform = SHUT[i]; }); paper.box.classList.add('folded'); VN.sound.play('fold');
      move(paper.box, [{ opacity: 0, translate: '-46px -90px', rotate: '-13deg', scale: .5 }, { opacity: 1, translate: '0 0', rotate: '-3deg', scale: .72 }], 700, 'cubic-bezier(.2,.8,.3,1)');
    },
    async unfold(wait) {
      const [a, , c] = paper.folds.children; VN.sound.play('paper'); paper.box.classList.remove('folded');
      move(paper.box, [{ rotate: '-3deg', scale: .72 }, { rotate: '0deg', scale: 1 }], 900);
      move(c, [{ transform: SHUT[2] }, { transform: 'rotateX(0)' }], 480); await wait(380);
      move(a, [{ transform: SHUT[0] }, { transform: 'rotateX(0)' }], 480); await wait(540); flatten();
    },
    // 접어서 건넨다
    async fold(wait, away) {
      finish(); const [a, , c] = strips(); VN.sound.play('fold');
      move(a, [{ transform: 'rotateX(0)' }, { transform: SHUT[0] }], 380); await wait(330);
      move(c, [{ transform: 'rotateX(0)' }, { transform: SHUT[2] }], 380); await wait(420);
      paper.box.classList.add('folded');
      move(paper.box, [{ opacity: 1, translate: '0 0', scale: 1 }, { opacity: 0, translate: away ? '-60px -110px' : '0 60px', rotate: away ? '-12deg' : '4deg', scale: .5 }], 460, 'ease-in'); await wait(470); clear();
    },
  };
};
