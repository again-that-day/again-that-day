/* 정우영 루트 1회차: 1일째 점심시간부터 2일째 엔딩까지.
   대사는 모두 사용자가 쓴 문장이다. 아직 정해지지 않은 곳은 빈칸(n)으로 둔다. */
{
  const 빈칸 = n => Array.from({ length: n }, () => ({ speaker: '', text: '' }));
  // 한 사람이 이어서 하는 말. 줄마다 한 번씩 눌러 넘긴다
  const 산 = (...t) => t.map(text => ({ speaker: '최산', text }));
  const 영 = (...t) => t.map(text => ({ speaker: '정우영', text }));
  const 독백 = (...t) => t.map(text => ({ speaker: '정우영', text, mono: true }));
  const 선생님 = (...t) => t.map(text => ({ speaker: '선생님', text }));
  const 학생 = (...t) => t.map(text => ({ speaker: '같은 반 학생', text }));
  const show = id => ({ do: 'show', id }), talk = id => ({ do: 'talk', id }), choice = id => ({ do: 'choice', id });
  const R = wooyoungRoute, place = (name, file, wide, tall, more) => ({ name, image: `assets/places/${file}.webp`, view: { wide, tall }, ...more });

  /* ── 배경 ── front: 인물 앞에 놓이는 그림, lamps: 저녁에 켜지는 불빛 [x, y, 크기], panes: 저녁에 불이 켜지는 창 */
  Object.assign(R.sceneBackgrounds, {
    cafeteria: place('급식실', 'cafeteria', [.5, .5, .96], [.5, .5, .97], { front: 'assets/places/lunch-table.webp' }),
    alley:     place('꽃이 핀 골목', 'alley', [.5, .5, .96], [.42, .5, .97], { lamps: [[.432, .262, .13], [.573, .372, .09]] }),
    park:      place('공원 산책로', 'park', [.5, .5, .96], [.45, .5, .97], { lamps: [[.35, .25, .14], [.602, .318, .11], [.468, .402, .06]] }),
    lead:      place('계단길', 'lead', [.5, .5, .96], [.5, .5, .97], { lamps: [[.565, .3, .12], [.537, .312, .07]] }),
    sanhome:   place('최산의 집 앞', 'sanhome', [.5, .5, .96], [.52, .5, .97], { lamps: [[.79, .2, .2], [.497, .455, .12]], panes: [[.298, .182, .417, .342], [.598, .488, .72, .582]] }),
  });
  // 방 창문. 저녁에는 바깥이 어두워진다. glow 는 책상 스탠드
  Object.assign(R.sceneBackgrounds.room, { glass: [[[.5275, .262], [.6142, .24], [.6145, .588], [.53, .586]], [[.6238, .241], [.7062, .2349], [.7112, .583], [.6285, .5815]]], lamps: [[.343, .47, .3]] });

  /* ── 색감 ── grad: 위에서 아래로 덮는 색, lamps: 불빛을 켬 */
  Object.assign(R.tones, {
    after:   { sat: .97, multiply: '#fff0dc', lift: 'rgba(255,212,158,.13)' },                                                                       // 나른한 오후
    sunset:  { sat: .85, multiply: '#ffe0cf', lift: 'rgba(255,164,134,.09)', grad: ['rgba(255,166,134,.34)', 'rgba(255,212,178,.05)'] },              // 노을
    evening: { sat: .6, multiply: '#a09abf', lift: 'rgba(72,58,112,.1)', grad: ['rgba(74,64,122,.4)', 'rgba(222,146,150,.16)'], lamps: true },      // 가로등이 켜진 저녁
    indoors: { sat: .7, multiply: '#a69cc2', lift: 'rgba(60,46,92,.14)', lamps: true, night: true },                                                  // 저녁의 방
    lamp:    { sat: .5, multiply: '#7078a4', lift: 'rgba(34,32,72,.2)', lamps: true, night: true },                                                    // 스탠드만 켠 밤의 방
    lampoff: { sat: .32, multiply: '#2f3357', lift: 'rgba(16,16,44,.4)', night: true },                                                                // 불을 끈 방
    dawn2:   { sat: .4, multiply: '#b3bfda', lift: 'rgba(118,134,174,.16)' },                                                                         // 2일째 아침: 흐린 푸른색
    gray2:   { sat: .24, multiply: '#c6cad6', lift: 'rgba(150,155,170,.17)' },                                                                        // 2일째 오전: 회색빛
    noon2:   { sat: .5, multiply: '#e9e3de', lift: 'rgba(240,224,202,.14)' },                                                                         // 2일째 오후: 희미한 햇살
    eve2:    { sat: .5, multiply: '#827aa8', lift: 'rgba(40,32,80,.14)', grad: ['rgba(38,40,88,.48)', 'rgba(110,78,130,.24)'], lamps: true },          // 2일째 저녁: 보라색과 남색
    mild2:   { sat: .7, multiply: '#f3e8e2', lift: 'rgba(250,226,208,.12)' },                                                                         // 이야기를 나누며 돌아오는 색
    warm2:   { sat: .95, multiply: '#fff2e2', lift: 'rgba(255,224,190,.11)' },
  });

  /* ── 인물 사진 자리 ── ready 를 true 로 바꾸면 나타난다. quiet: 사진이 없으면 자리 표시도 하지 않고 배경만 보인다 */
  const slot = (file, use, more) => ({ who: '최산', file: `assets/sprites/${file}.webp`, use, ready: false, ...more });
  Object.assign(R.characterSprites, {
    'san-lunch1-class': slot('san-lunch1-class', '1회차 점심, 교실에서 급식을 물어볼 때', { fallback: 'san-class1-side' }),
    'san-lunch1-meal':  slot('san-lunch1-meal',  '1회차 급식실, 마주 앉아 이야기할 때', { ready: true, wide: 'assets/sprites/san-lunch1-meal-wide.webp' }),
    'san-lunch1-happy': slot('san-lunch1-happy', '1회차 급식실, 선택지 1, 2에서 좋아할 때', { fallback: 'san-lunch1-meal' }),
    'san-lunch1-pout':  slot('san-lunch1-pout',  '1회차 급식실, 선택지 3에서 투덜거릴 때', { fallback: 'san-lunch1-meal' }),
    'san-lunch1-photo': slot('san-lunch1-photo', '1회차 급식실, 휴대폰으로 찍히는 모습 (찍은 사진과 앨범에도 나옴)', { ready: true, wide: 'assets/sprites/san-lunch1-photo-wide.webp' }),
    'san-lunch1-laugh': slot('san-lunch1-laugh', '1회차 급식실, 찍은 사진을 보고 웃을 때', { fallback: 'san-lunch1-photo' }),
    'san-lunch1-tired': slot('san-lunch1-tired', '1회차 급식실, 수업 듣기 싫다고 할 때', { fallback: 'san-lunch1-photo' }),
    'san-after1-sleepy': slot('san-after1-sleepy', '1회차 오후 교실, 졸릴 때', { fallback: 'san-seat1-listen' }),
    'san-after1-sleep':  slot('san-after1-sleep',  '1회차 오후 교실, 책상에 엎드린 모습', { fallback: 'san-seat1-listen' }),
    'san-after1-wake':   slot('san-after1-wake',   '1회차 오후 교실, 막 잠에서 깬 모습', { fallback: 'san-seat1-turn' }),
    'san-seat1':  slot('san-seat1',  '1회차 오후 교실, 자리 바꾸기 이야기', { ready: true, wide: 'assets/sprites/san-seat1-wide.webp' }),
    'san-seat1-listen': slot('san-seat1-listen', '1회차 오후 교실, 턱을 괴는 이어지는 자세', { ready: true, wide: 'assets/sprites/san-seat1-listen-wide.webp' }),
    'san-seat1-turn': slot('san-seat1-turn', '1회차 오후 교실, 손을 턱에 대는 이어지는 자세', { ready: true, wide: 'assets/sprites/san-seat1-turn-wide.webp' }),
    'san-break1': slot('san-break1', '1회차 쉬는 시간, 사진 보여 달라고 할 때', { fallback: 'san-seat1' }),
    'san-leave1': slot('san-leave1', '1회차 하교 준비, 노을빛 교실', { fallback: 'san-seat1' }),
    'san-way1':   slot('san-way1',   '1회차 하굣길, 함께 걸을 때', { fallback: 'san-walk1-uniform' }),
    'san-door1':  slot('san-door1',  '1회차 최산의 집 앞, 헤어질 때', { fallback: 'san-walk1-uniform' }),
    'san-door1-back': slot('san-door1-back', '1회차 최산의 집 앞, 들어가는 뒷모습', { quiet: true, ready: true }),
    'san-day2-a': slot('san-day2-a', '1회차 2일째 A, 조용한 곳에서 털어놓을 때', { fallback: 'san-seat1' }),
    'san-day2-b': slot('san-day2-b', '1회차 2일째 B, 말을 고르며 망설일 때', { fallback: 'san-seat1-listen' }),
    'san-happy': slot('san-happy', '해피엔딩, 다시 함께 걷는 아침', { quiet: true, fallback: 'san-walk1-uniform' }),
  });

  /* ── 약속 ── kept: 지켰을 때, broken: 지키지 못했을 때의 점수. due: 언제 판정하는지.
     { do: 'promise', id } 로 약속하고 { do: 'settle', id, ok } 로 판정한다. 판정하기 전에는 점수가 그대로다.
     photo 는 밤의 휴대폰에서 사진을 보냈는지로 판정한다. arrive 는 귀가 직후(back1), contact 는 씻고 난 뒤(night1) 놓여 있는 휴대폰을 직접 열어
     연락했는지로 판정한다. 휴대폰을 열 시간이 없었으면 판정하지 않는다. hold: 지켰는지만 기록하고 점수는 바꾸지 않는다 */
  R.promises = {
    store:    { name: '수업 끝나고 매점 가기' },
    wake:     { name: '잠들면 깨워 주기' },
    store2:   { name: '내일도 매점 가기', due: { day: 2, slot: 'break' } },
    alley:    { name: '예쁜 꽃이 핀 골목에 같이 가 보기' },
    otherway: { name: '내일은 다른 길로 가기', due: { day: 2, slot: 'afterschool' } },
    photo:    { name: '집에 가서 사진 보내 주기', due: { day: 1, slot: 'night' }, kept: 5, broken: -10 },
    contact:  { name: '씻고 연락하기', due: { day: 1, slot: 'night' }, kept: 5, broken: -15, hold: true },
    arrive:   { name: '집에 도착하면 연락하기', due: { day: 1, slot: 'night' }, kept: 0, broken: -10, hold: true },
    morning:  { name: '내일 아침에 연락하기', due: { day: 2, slot: 'morning' } },
  };

  /* ── 휴대폰 배경화면으로 고를 수 있는, 이전에 받은 사진 ── fromSan: 최산이 보내 준 사진 */
  R.givenPhotos = [
    { id: 'first', name: '처음 배경화면', src: 'assets/images/classroom-mobile.webp' },
    { id: 'profile', name: '산이 프로필 사진', src: 'assets/characters/san-profile.jpg', fromSan: true },
  ];

  /* ── 1회차 장면 ── way: 하교 선택지에 따라, band: 2일째 점수 구간에 따라 장소와 색감이 달라진다 */
  const loop1 = R.storyChapters[0], keepScenes = Object.fromEntries(loop1.scenes.map(s => [s.id, s]));
  // 이미 만든 장면에 약속 기록만 더한다
  keepScenes.store1.steps.splice(3, 0, { do: 'settle', id: 'store', ok: { bought: true }, only: { bought: true } });
  keepScenes.store1.steps.splice(-1, 0, { do: 'promise', id: 'store2' });

  loop1.scenes = [
    keepScenes.walk1, keepScenes.class1, keepScenes.store1,
    { id: 'lunch1', title: '점심시간', day: 1, time: '12:10', place: 'classroom', tone: 'day', music: 'day', steps: [
      { do: 'chime' }, show('san-lunch1-class'), talk('lunch1'), { do: 'via', place: 'hallway', tone: 'day' } ] },
    { id: 'meal1', title: '급식실', day: 1, time: '12:20', place: 'cafeteria', tone: 'day', music: 'lunch', around: 'cafeteria', steps: [
      { do: 'pause', ms: 1500 }, show('san-lunch1-meal'), talk('meal1'), choice('meal1'), show('san-lunch1-meal'), talk('meal1-ask'),
      { do: 'game', id: 'camera', memory: 'photo1', sprite: 'san-lunch1-photo', win: 'meal1-win', lose: 'meal1-lose', gives: { cherished: 1 } },
      show('san-lunch1-tired'), talk('meal1-last'), { do: 'bell' } ] },
    { id: 'after1', title: '오후 수업', day: 1, time: '13:20', place: 'classroom', tone: 'after', music: 'lazy', around: 'class', light: 'sun', steps: [
      show('san-after1-sleepy'), talk('after1'), { do: 'promise', id: 'wake' }, { do: 'hide' }, { do: 'pause', ms: 2600 }, show('san-after1-sleep'), { do: 'pause', ms: 900 }, talk('after1-asleep'),
      { do: 'look', wide: [.42, .78, .5], tall: [.36, .78, .56], ms: 2400 },
      { do: 'game', id: 'eraser', start: true, wake: true, win: 'after1-win', lose: 'after1-lose', gives: { cherished: 1 } }, { do: 'pause', ms: 500 } ] },
    { id: 'seat1', title: '자리 바꾸기 이야기', day: 1, time: '14:10', place: 'classroom', tone: 'after', music: 'lazy', light: 'sun', steps: [
      { do: 'chime' }, show('san-seat1'), talk('seat1'), choice('seat1') ] },
    { id: 'break1', title: '쉬는 시간', day: 1, time: '15:10', place: 'classroom', tone: 'after', music: 'lazy', light: 'sun', steps: [
      show('san-break1'), talk('break1'), choice('break1'), { do: 'send' }, { do: 'pause', ms: 700 }, talk('break1-way'), { do: 'hear', id: 'alley' }, { do: 'promise', id: 'alley' } ] },
    { id: 'leave1', title: '하교 준비', day: 1, time: '16:40', place: 'classroom', tone: 'after', music: '', light: 'sun', steps: [
      { do: 'chime' }, { do: 'tone', tone: 'sunset', light: 'sunset', music: 'dusk', ms: 3600 }, { do: 'sound', id: 'leaving', ms: 3000 },
      show('san-leave1'), talk('leave1'), choice('leave1'), { do: 'settle', id: 'alley', ok: { flag: { way: 'alley' } }, only: { flag: { way: 'alley' } } }, { do: 'arrive' } ] },
    { id: 'way1', title: '함께 하교하기', day: 1, time: '16:55', place: 'street', tone: 'sunset', music: 'dusk', light: 'sunset',
      by: { way: { alley: { place: 'alley' }, park: { place: 'park' }, street: { place: 'street' }, lead: { place: 'lead' } } }, steps: [
      show('san-way1'), talk('way1'), { do: 'hide' }, { do: 'listen', around: 'road' }, show('san-way1'), talk('way1-wall'), choice('way1'), { do: 'wall' }, { do: 'arrive' } ] },
    { id: 'door1', title: '집 앞', day: 1, time: '18:20', place: 'sanhome', tone: 'sunset', music: 'evening', around: '', steps: [
      { do: 'tone', tone: 'evening', ms: 4200 }, show('san-door1'), talk('door1'), choice('door1'), { do: 'clue', id: 'clue1' }, { do: 'away', id: 'san-door1-back' } ] },
    { id: 'back1', title: '집으로', day: 1, time: '18:50', place: 'room', tone: 'indoors', music: '', around: 'indoor', steps: [
      { do: 'sound', id: 'door', ms: 3300 }, { do: 'sound', id: 'bag', ms: 1500 }, talk('back1'), { do: 'freephone', ms: 10000, at: '오후 6:50', promise: 'arrive', talk: 'homeTalk' }, { do: 'pause', ms: 900 } ] },
    { id: 'night1', title: '1일째 밤', day: 1, time: '22:40', place: 'room', tone: 'lamp', music: 'dusk', steps: [
      { do: 'sound', id: 'blanket', ms: 1700 }, talk('night1'), { do: 'nightphone', after: 'night1-phone' }, { do: 'lightsout', tone: 'lampoff' } ] },

    /* ── 2일째 ── */
    { id: 'day2', title: '2일째 아침', day: 2, time: '07:20', place: 'room', tone: 'dawn2', music: '', around: 'clock', steps: [
      { do: 'wake', silent: true }, { do: 'pause', ms: 3200 }, talk('day2-wake'), { do: 'morning' } ] },
    { id: 'day2-go', title: '어디로 갈까', day: 2, time: '08:10', place: 'room', tone: 'dawn2', music: 'hush', steps: [
      talk('day2-go'), { do: 'roam' }, { do: 'contact' } ] },
    { id: 'day2-talk', title: '이야기', day: 2, time: '14:30', place: 'park', tone: 'noon2', music: '', if: { not: { band: 'C' } },
      by: { band: { A: { place: 'park', tone: 'mild2', music: 'warm' }, B: { place: 'park', tone: 'gray2', music: '', around: 'wind' } } }, steps: [
      { do: 'pause', ms: 1600 },
      { do: 'show', id: 'san-day2-a', if: { band: 'A' } }, { do: 'talk', id: 'day2-a', if: { band: 'A' } }, { do: 'choice', id: 'day2-a', if: { band: 'A' } }, { do: 'tone', tone: 'warm2', ms: 3600, if: { band: 'A' } },
      { do: 'show', id: 'san-day2-b', if: { band: 'B' } }, { do: 'talk', id: 'day2-b', slow: true, if: { band: 'B' } },
      { do: 'choice', id: 'day2-b1', if: { band: 'B' } }, { do: 'pause', ms: 3600, if: { band: 'B' } }, { do: 'choice', id: 'day2-b2', if: { band: 'B' } }, { do: 'pause', ms: 3600, if: { band: 'B' } },
      { do: 'tone', tone: 'mild2', music: 'warm', ms: 4600, if: { band: 'B' } }, { do: 'pause', ms: 900 } ] },
    { id: 'day2-miss', title: '엇갈린 하루', day: 2, time: '14:30', place: 'classroom', tone: 'gray2', music: '', around: 'clock', if: { band: 'C' }, steps: [
      { do: 'pause', ms: 2400 }, talk('day2-c'), { do: 'drift' }, { do: 'lastphone' } ] },
    { id: 'day2-memory', title: '기억의 조각', day: 2, time: '16:00', place: 'classroom', tone: 'noon2', music: 'hush', by: { band: { A: { place: 'park', tone: 'warm2' }, B: { place: 'park', tone: 'mild2' }, C: { place: 'classroom', tone: 'noon2' } } }, steps: [ { do: 'fragments' } ] },
    { id: 'day2-eve', title: '저녁', day: 2, time: '18:40', place: 'street', tone: 'noon2', music: 'evening',
      by: { band: { A: { place: 'street', tone: 'warm2' }, B: { place: 'street', tone: 'mild2' }, C: { place: 'sanhome', tone: 'noon2', music: 'hush' } } }, steps: [
      { do: 'pause', ms: 1800 }, { do: 'tone', tone: 'sunset', light: 'sunset', ms: 4600, if: { band: 'A' } }, { do: 'tone', tone: 'eve2', ms: 5200, if: { not: { band: 'A' } } }, talk('day2-eve') ] },
  ];
  // 이틀이 끝나면 따로 정리하는 장면 없이 바로 엔딩으로 간다. 엔딩 조건은 wooyoungStory.js 의 endingConditions 하나뿐이다
  loop1.direct = true;
  /* 2일째 연락이 닿는 방식. [이 점수 이상, 구간] 을 위에서부터 본다. 만남과 대화의 분위기만 달라지고 생사와는 관계없다 */
  R.contactBands = [[50, 'A'], [30, 'B'], [-Infinity, 'C']];

  /* ── 선택지 ── daily 를 목록으로 적으면 위에서부터 처음 맞는 조건의 점수를 준다. then 도 같다. promise: 고르면 생기는 약속 */
  R.choiceBranches['class1-note'].options.forEach(o => { o.promise = 'store'; });
  Object.assign(R.choiceBranches, {
    meal1: { options: [
      { text: '영화 보러 갈까?', gives: {}, daily: 5, then: 'meal1-1' },
      { text: '네가 가고 싶은 데 가자.', gives: {}, daily: 10, then: 'meal1-2' },
      { text: '아직 주말까지 한참 남았는데 ㅋㅋㅋ', gives: {}, daily: 0, then: 'meal1-3' },
    ] },
    seat1: { options: [
      { text: '이번에도 우리 같이 앉으면 웃기겠다 ㅋㅋㅋ', gives: {}, daily: 10, then: 'seat1-1' },
      { text: '너 창가 좋아하잖아. 창가 자리 걸렸으면 좋겠네.', gives: {}, daily: 5, then: 'seat1-2' },
      { text: '이번엔 앞자리만 아니었으면 좋겠다.', gives: {}, daily: -5, then: 'seat1-3' },
      { text: '다른 자리 앉아도 쉬는 시간마다 보면 되지.', gives: {}, daily: [{ if: { judged: 'broken' }, n: -10 }, { if: { judged: 'kept' }, n: 10 }, { n: 0 }], then: 'seat1-4' },
    ] },
    break1: { options: [
      { text: '잠깐만. 마음에 드는 걸로 골라서 보내 줄게.', gives: {}, daily: 5, set: { send: 'pick' }, then: 'break1-1' },
      { text: '이따 집 가서 보내 줄게.', gives: {}, promise: 'photo', set: { send: '' }, then: 'break1-2' },
      { text: '그냥 다 보내 줄까?', gives: {}, daily: 10, set: { send: 'all' }, then: 'break1-3' },
      { text: '아까 네가 좋아했던 사진 있잖아. 그거부터 보낼게.', gives: {}, daily: [{ if: { liked: true }, n: 15 }, { n: 0 }], set: { send: 'liked' }, then: 'break1-4' },
    ] },
    // 들어 준 이야기를 기억하는 것(listened)이 여기서도 쌓인다. 전에 있던 귀가 장면의 기록을 그대로 옮겼다
    leave1: { options: [
      { text: '그러면 아까 네가 말했던 골목으로 갈까?', gives: { listened: 1 }, daily: [{ if: { heard: 'alley' }, n: 15 }, { n: 0 }], set: { way: 'alley' }, then: 'leave1-1' },
      { text: '오늘 날씨 좋은데 공원 쪽으로 돌아서 가자.', gives: { cherished: 1 }, daily: 5, set: { way: 'park' }, then: 'leave1-2' },
      { text: '오늘은 평소 길로 가고 내일 다른 데로 가자.', gives: {}, daily: [{ if: { busy: 'afterschool' }, n: -10 }, { n: 0 }], set: { way: 'street' }, promise: 'otherway', then: 'leave1-3' },
      { text: '네가 앞장서. 오늘은 따라갈게.', gives: { cherished: 1 }, daily: 10, set: { way: 'lead' }, then: 'leave1-4' },
    ] },
    way1: { options: [
      { text: '아까 찍은 사진 중에 하나로 바꾸려고.', gives: {}, daily: 10, then: 'way1-1' },
      { text: '너랑 같이 골라 보려고 아직 안 정했어.', gives: {}, daily: 15, then: 'way1-2' },
      { text: '그냥 전에 쓰던 거 그대로 쓸까 했는데.', gives: {}, daily: 0, then: 'way1-3' },
      { text: '네가 보내 준 사진으로 해 놨어.', gives: {}, daily: [{ if: { wall: 'san' }, n: 10 }, { if: { wall: 'other' }, n: -15 }, { n: 0 }],
        then: [{ if: { wall: 'san' }, id: 'way1-4' }, { if: { wall: 'other' }, id: 'way1-4x' }, { id: 'way1-4none' }] },
    ] },
    door1: { options: [
      { text: '씻고 너한테 연락하려고.', gives: {}, promise: 'contact', then: 'door1-1' },
      { text: '아까 찍은 사진부터 정리해야지.', gives: {}, daily: 10, then: 'door1-2' },
      { text: '오늘은 좀 쉴까 봐. 내일 아침에 연락할게.', gives: {}, daily: 5, promise: 'morning', then: 'door1-3' },
      { text: '아직 모르겠어. 집 도착하면 연락할게.', gives: {}, promise: 'arrive', then: 'door1-4' },
    ] },
    'day2-a': { options: [
      { text: '지금 당장 다 말 안 해도 돼.', gives: { respected: 1, listened: 1 }, then: 'day2-a1' },
      { text: '내가 그동안 놓친 게 있었어?', gives: { noticed: 1, listened: 1 }, then: 'day2-a2' },
      { text: '우리 천천히 이야기해 보자.', gives: { respected: 1, listened: 1 }, then: 'day2-a3' },
    ] },
    // B: 한 번으로 끝나지 않는다. 첫 번째에 고르지 않은 것 가운데 하나를 더 고른다
    'day2-b1': { options: [
      { text: '기다리기', gives: { listened: 1 }, set: { b1: 'wait' }, then: 'day2-b-wait' },
      { text: '질문 바꾸기', gives: { noticed: 1 }, set: { b1: 'ask' }, then: 'day2-b-ask' },
      { text: '조용히 함께 있기', gives: { respected: 1 }, set: { b1: 'stay' }, then: 'day2-b-stay' },
    ] },
    'day2-b2': { options: [
      { text: '기다리기', gives: { listened: 1 }, need: { not: { flag: { b1: 'wait' } } }, plain: true, then: 'day2-b-wait' },
      { text: '질문 바꾸기', gives: { noticed: 1 }, need: { not: { flag: { b1: 'ask' } } }, plain: true, then: 'day2-b-ask' },
      { text: '조용히 함께 있기', gives: { respected: 1 }, need: { not: { flag: { b1: 'stay' } } }, plain: true, then: 'day2-b-stay' },
    ] },
  });

  /* ── 2일째에 갈 수 있는 곳 ── acts: 그곳에서 할 수 있는 일 */
  R.dayTwo = {
    places: {
      school: { name: '학교', place: 'classroom', tone: 'gray2', talk: 'day2-school', acts: ['teacher', 'again'] },
      home:   { name: '최산의 집 앞', place: 'sanhome', tone: 'gray2', acts: ['doorbell', 'call', 'message'] },
      road:   { name: '평소 만나는 등굣길', place: 'street', tone: 'dawn2', echo: 'walk1-meet', acts: ['teacher2'] },
    },
    acts: {
      teacher:  { text: '선생님에게 상황 확인하기', kind: 'teacher' },
      teacher2: { text: '학교에 상황 확인하기', kind: 'teacher' },
      again:    { text: '최산에게 다시 연락하기', kind: 'call' },
      doorbell: { text: '초인종 누르기', kind: 'doorbell' },
      call:     { text: '전화 걸기', kind: 'call' },
      message:  { text: '메시지 보내기', kind: 'message' },
      move:     { text: '다른 곳으로 가기' },
    },
    // 선생님에게 확인했을 때 알게 되는 것. 대사(day2-teacher)를 채우면 대사가 먼저 나온다
    news: '최산은 안전해요. 오늘은 좀 쉬기로 했대요.',
    morning: ['산아', '일어났어?', '오늘 몇 시에 만날까?'],
    more: '산아, 일어나면 연락 좀 줘.',
    reply: {
      A: [['san', '영아.'], ['san', '미안.'], ['san', '오늘은 학교 못 갈 것 같아.']],
      B: [['san', '미안 ㅎㅎ'], ['san', '좀 늦게 봤어.'], ['wooyoung', '오늘 학교 안 와?'], ['san', '응.'], ['san', '오늘은 좀 쉴까 해서.']],
    },
  };

  /* ── 집에 오자마자 직접 연락했을 때의 메시지 ── 첫 줄은 플레이어가 입력창을 눌러 직접 보낸다 */
  R.homeTalk = [ ['wooyoung', '나 집 도착했어.'], ['san', '오 벌써?'], ['san', '나도 방금 도착했어 ㅋㅋ'], ['wooyoung', '그래 쉬어~'], ['san', '엉엉'] ];

  /* ── 1일째 밤의 메시지 ── [보낸 사람, 말, 간식에 따라 바뀌는 말]. 한 덩어리가 끝나면 rest 만큼 쉬었다가 다음으로 간다. at: 휴대폰 시각.
     입력창 왼쪽의 + 로 사진을 보내면 그 덩어리가 끝난 뒤 photo 의 답장이 온다. 보낼 수 있다는 안내는 어디에도 하지 않는다 */
  R.nightTalk = {
    before: { ms: 10000, at: '오후 10:40' }, // 최산이 먼저 연락하기 전에 휴대폰이 놓여 있는 시간
    parts: [
      { at: '22:41', rest: 7000, lines: [
        ['san', '영아'], ['san', '머해'], ['san', '씻었어??'], ['wooyoung', '엉 방금 누웠어'], ['san', '나도 ㅎㅎ'], ['san', '아까 집 오자마자 잠들 뻔했어'], ['san', '오늘 왜 이렇게 졸리지'],
        ['wooyoung', '너 학교에서도 잤잖아'], ['san', 'ㅋㅋㅋㅋㅋㅋㅋ 그러니까'] ] },
      // 딸기 간식을 골랐을 때만
      { at: '22:47', rest: 3000, snack: ['cake', 'icecream', 'strawmilk', 'mochi'], lines: [
        ['san', '아'], ['san', '오늘 매점에서 먹은 거 또 생각난다', { cake: '오늘 매점에서 먹은 케이크 또 생각난다' }], ['san', '맨날 팔았으면 좋겠어'], ['wooyoung', '그렇게 맛있었냐 ㅋㅋㅋ'], ['san', '엉'], ['san', '딸기는 실패하기가 어렵잖아'] ] },
      { at: '22:54', rest: 2400, lines: [ ['san', '영아 너 내일 몇 시에 일어날 거야?'], ['wooyoung', '일곱 시쯤?'], ['san', '오 나도 그쯤'] ] },
      { at: '23:01', rest: 3400, lines: [ ['san', '나 이제 자려고'], ['wooyoung', '벌써?'], ['san', '오늘 수업 시간에도 졸았잖아 ㅋㅋㅋ'], ['san', '내일 보자'], ['wooyoung', '엉 잘 자'], ['san', '너도 잘 자 ㅎㅎ'] ] },
    ],
    photo: [ ['san', '어?'], ['san', 'ㅋㅋㅋㅋㅋㅋㅋㅋ'], ['san', '이거 언제 봐도 웃기네'], ['san', '나도 저장해야겠다'], ['san', '고마워 ㅎㅎ'] ],
    since: '오후 10:41', // 아침에 나눈 메시지와 구분하는 줄
    end: '23:04',
  };

  R.memoryCollection.find(m => m.id === 'photo1').name = '점심시간에 찍은 사진';
  Object.assign(R.miniGames, {
    camera: { name: '사진 찍기', how: '움직이는 초점이 가운데에 들어왔을 때 촬영 버튼을 누르세요. 기회는 세 번이에요', shots: 3 },
    // scores: 첫 번째, 두 번째, 세 번째에 성공했을 때, 마지막은 모두 실패했을 때
    eraser: { name: '산이를 깨워라!', how: '지우개를 누른 채 뒤로 당겼다가 놓으세요. 최산 책상의 동그라미 안에 멈추면 성공이에요', scores: [10, 5, 0, -10] },
  });

  /* ── 대사 ── */
  Object.assign(R.characterDialogue, {
    'lunch1': [
      ...산('영아, 오늘 급식 뭐야?'), ...영('잠깐만.', '아, 돈까스 나온다.'), ...산('오예~', '빨리 가자. 늦으면 자리 없어.'),
      ...영('아까 매점에서도 먹었으면서 ㅋㅋㅋ'), ...산('그거랑 이거랑 같냐고.'),
    ],
    'meal1': [ ...산('영아.', '우리 주말에 뭐 할까?'), ...영('갑자기?'), ...산('그냥~', '맨날 학교에서만 보잖아.') ],
    'meal1-1': [ { ...산('좋다!')[0], show: 'san-lunch1-happy' }, ...산('영화 끝나고 맛있는 것도 먹자.') ],
    'meal1-2': [ { ...산('진짜?')[0], show: 'san-lunch1-happy' }, ...산('나중에 딴말 하기 없기다.') ],
    'meal1-3': [ { ...산('뭘 한참 남아.')[0], show: 'san-lunch1-pout' }, ...산('미리 정하면 좋잖아~') ],
    'meal1-ask': [ ...산('아 맞다.', '영아, 사진 좀 찍어 줘 봐.'), ...영('여기서?'), { ...산('응!')[0], show: 'san-lunch1-photo' }, ...산('이상하게 찍지 말고.') ],
    'meal1-win': [ { ...산('오, 잘 찍었는데?')[0], show: 'san-lunch1-laugh' }, ...산('나한테도 보내 줘.') ],
    'meal1-lose': [ { ...산('야, 정우영 ㅋㅋㅋㅋ')[0], show: 'san-lunch1-laugh' }, ...산('넌 진짜 사진 연습 좀 해라.') ],
    'meal1-last': [
      ...산('아... 수업 듣기 싫다.', '오늘 왜 이렇게 시간이 안 가지?'), ...영('그러게. 아직 오후 수업도 남았네.'),
      ...산('이따 끝나고 같이 가자.'), ...영('응, 알겠어.'),
    ],
    'after1': [ ...산('영아.'), ...영('왜?'), ...산('나 진짜 졸려.', '나 자면 깨워 줘.'), ...영('ㅋㅋㅋ 알겠어.') ],
    'after1-asleep': 독백('말한 지 얼마나 됐다고 벌써 자냐.'),
    'after1-win': [ { ...산('으응...')[0], show: 'san-after1-wake' }, ...산('아 맞다, 깨워 달라 했지.'), ...영('잠 좀 깼냐?'), ...산('응 ㅎㅎ') ],
    'after1-lose': [ { ...산('뭐 해...?')[0], show: 'san-after1-wake' }, ...영('너 깨우려고.'), ...산('그냥 어깨 톡톡 치면 되잖아 ㅋㅋㅋ') ],
    'seat1': [ ...산('영아.'), ...영('응?'), { ...산('다음 주에 자리 바꾼대.')[0], show: 'san-seat1-listen' }, ...영('벌써?'), ...산('어.'), { ...산('이번에는 누구 옆에 앉으려나.')[0], show: 'san-seat1-turn' } ],
    'seat1-1': 산('진짜 ㅋㅋㅋ', '그랬으면 좋겠다.'),
    'seat1-2': 산('어어.', '창가 좋긴 하지.'),
    'seat1-3': 산('아~', '앞자리 불편하긴 하지.'),
    'seat1-4': 산('응.', '뭐, 그렇겠지.'),
    'break1': [ ...산('아 맞다, 영아.', '아까 찍은 사진 좀 보여 줘 봐.'), ...영('지금?'), ...산('어어.', '궁금한데.') ],
    'break1-1': 산('어~', '알겠어.'),
    'break1-2': 산('그래.', '까먹지 마라.'),
    'break1-3': 산('응!', '나 이상하게 나온 것도 다 보내 줘.'),
    'break1-4': 산('어?', '그거 기억했어?'),
    'break1-way': [ ...산('아 맞다.', '학교 뒤쪽 골목에 예쁜 꽃 피었더라.'), ...영('언제 봤어?'), ...산('어제 지나가다가.', '나중에 같이 가 봐.') ],
    'leave1': [ ...산('영아.', '오늘 우리 어디로 갈까?'), ...영('집 가는 거 아니었어?'), ...산('응, 근데 맨날 똑같은 길로 가잖아.', '다른 데로 가 볼까 해서.') ],
    'leave1-1': 산('어?', '그거 기억하고 있었어?'),
    'leave1-2': 산('그래.', '좋다.'),
    'leave1-3': 산('어어.', '그럼 내일 가자.'),
    'leave1-4': 산('오케이 ㅋㅋㅋ', '나만 믿어.'),
    'way1': [ ...산('아, 오늘 진짜 길었다.'), ...영('네가 잔 시간 빼면 얼마 안 되지 않았냐?'), ...산('아 ㅋㅋㅋㅋ', '나 별로 안 잤거든.'), ...영('예예~') ],
    'way1-wall': [ ...산('영아.', '너 휴대폰 배경화면 뭐야?'), ...영('왜?'), ...산('그냥 궁금해서.', '아까 사진 찍었잖아.') ],
    'way1-1': 산('진짜?', '뭐로 할 건데?'),
    'way1-2': 산('오~', '보여 줘 봐.'),
    'way1-3': 산('아아~', '그 사진이구나.'),
    'way1-4': 산('아 그거? ㅋㅋㅋ', '나도 그 사진 좋아해.'),
    'way1-4x': 산('어? 그건 아닌데?', '...아, 헷갈렸나 보네.'),
    'way1-4none': [],  // 설정 기록이 없을 때의 대사는 아직 정해지지 않았다
    'door1': [ ...산('아, 다 왔네.'), ...영('들어가라~'), ...산('응.', '오늘 집 가서 뭐 할 거야?') ],
    'door1-1': 산('응.', '나 기다리고 있을게.'),
    'door1-2': 산('내 것도 보내 줘야 된다.'),
    'door1-3': 산('어어.', '푹 쉬어.'),
    'door1-4': 산('알겠어.', '조심히 들어가.'),
    'back1': 독백('오늘 하루 진짜 길었다.', '내일도 오늘 같았으면 좋겠는데.'),

    'night1': 독백('아 피곤해.', '··· 정말 과거로 돌아온 건가?', '몇 시지?', '벌써 열 시 사십 분이야?', '내일도 학교 가야 되는데.', '산이가 없어지고 그러는 건 아니겠지.'),
    'night1-phone': 독백('벌써 열한 시가 넘었네.', '이제 진짜 자야 돼.', '이게 꿈이 아니었으면 좋겠어.'),

    'day2-wake': 독백('...', '몇 시지?'),
    'day2-wait': 독백('아직 자나...', '어제 피곤해 보이긴 했으니까.'),
    'day2-wait2': 독백('...', '잠깐만.'),
    'day2-nocall': 독백('안 받네.'),
    'day2-go': 독백('어제까지만 해도 평소랑 똑같았는데.', '학교에 먼저 갔나?'),
    'day2-school': [ ...영('혹시 산이 오늘 왔어?'), ...학생('최산?', '아직 못 봤는데.') ],
    'day2-teacher': [ ...영('선생님, 혹시 최산 오늘 왜 안 왔어요?'), ...선생님('산이? 오늘은 학교에 못 나온다고 연락이 왔어.'), ...영('무슨 일 있는 건 아니죠?'), ...선생님('걱정되면 나중에 연락해 보렴. 오늘은 좀 쉬기로 했대.') ],
    'day2-a': [ ...산('사실은 나 요즘 좀 힘들었어.', '그냥 너한테 어떻게 말해야 될지 모르겠더라.'), ...영('왜 혼자 그랬어?'), ...산('나도 잘 모르겠어.', '그냥 말 꺼내기가 어려웠어.') ],
    'day2-a1': [ ...산('··· 그래도 말하고 싶었어.'), ...영('그럼 천천히 해.'), ...산('엉.', '고맙다.') ],
    'day2-a2': [ ...산('그런 게 어딨어.', '내가 말을 안 했는데 네가 어떻게 알아.'), ...영('그래도 앞으로는 좀 말해 줘.'), ...산('알겠어.') ],
    'day2-a3': [ ...산('오늘 시간 많아?'), ...영('어. 별일 없어.'), ...산('그럼 조금만 더 앉아 있다 가자.'), ...영('그래.') ],
    'day2-b': [ ...산('그냥...', '요즘 생각할 게 좀 많았어.'), ...영('무슨 일인데?'), ...산('말을 어디서부터 해야 할지 모르겠네.') ],
    'day2-b-wait': [ ...산('미안. 말이 잘 안 나오네.'), ...영('괜찮아.', '천천히 해도 돼.') ],
    'day2-b-ask': [ ...영('오늘 밥은 먹었어?'), ...산('아니. 아직.'), ...영('이따 뭐 먹으러 가자.') ],
    'day2-b-stay': [ ...산('영아.', '그냥 조금만 이렇게 앉아 있자.'), ...영('엉.') ],
    'day2-c': 독백('오늘은 결국 못 만났네.', '어제까지만 해도 같이 웃고 떠들었는데.', '··· 지금쯤 뭐 하고 있으려나.', '일단 연락을 기다려 봐야겠다.'),
    'day2-eve': 독백('벌써 해가 지네.', '오늘도 하루가 다 지나갔다.', '이상하게 이틀이 엄청 길게 느껴진다.', '내일은 조금 괜찮아지려나.'),

    /* ── 엔딩 ── */
    'nextday': 독백('··· 삼 일째다.', '날짜가 바뀌었어.', '어제로 돌아가지 않았어.', '진짜 내일이 왔다.'),
    'end-happy': [ ...산('정우영!'), ...영('어?'), ...산('뭐야. 왜 그렇게 봐? ㅋㅋㅋ'), ...영('아니, 그냥.'), ...산('빨리 가자. 지각하겠다.'), ...영('오늘 매점 갈 거지?'), ...산('당연하지.'), ...영('오늘은 네가 사는 거다.'), ...산('아 ㅋㅋㅋ 기억하고 있었냐?'), ...영('당연하지.') ],
    'end-happy-last': 독백('그렇게 아무렇지도 않게 하루가 시작됐다.', '몇 번이고 바라던 평범한 아침이었다.', '오늘은 오늘로 남고,', '내일은 또 내일이 된다.'),
    'end-normal': [ ...산('영아.'), ...영('엉?'), ...산('나 당분간 학교 좀 쉬려고.'), ...영('얼마나?'), ...산('모르겠어. 좀 쉬어 봐야 알 것 같아.'), ...영('그래. 천천히 와.'), ...산('나중에 연락할게.'), ...영('알겠어.') ],
    'end-normal-last': 독백('모든 게 원래대로 돌아온 건 아니었다.', '그래도 우리는 다시 이야기할 수 있었다.', '지금은 그걸로 충분하다.', '나머지는 앞으로의 일이니까.'),
    'end-bad': 독백('아무도 없네.', '벌써 이렇게 늦었어?', '오늘 산이랑 제대로 얘기도 못 했는데.'),
    'end-bad-phone': 독백('휴대폰 화면을 다시 확인했다.', '아직 새로운 메시지는 없었다.', '내일은 선생님께 다시 물어봐야겠다.'),
    'end-bad-last': 독백('집에 가자.', '··· 내일 보자, 산아.'),
    'end-secret': 독백('잠깐만.', '사진이 왜 이래?', '분명히 여기 있었는데.', '매점에서 찍은 사진도.', '같이 걸었던 길도.', '하나씩 흐려지고 있었다.', '휴대폰의 날짜마저 바뀌어 있었다.', '··· 또?'),
    'end-secret-last': 독백('아.', '이 천장.', '또 처음이다.', '하지만 이번에는 기억하고 있다.'),
  });
}
