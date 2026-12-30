/* 정우영 루트: 시작 장면 다음부터 네 엔딩까지의 구성.
   시작 장면의 문장은 wooyoungRoute.js 에 있고 여기서는 건드리지 않는다.
   이야기 글은 모두 빈칸이다. 게임 안의 '대본 쓰기' 창에서 채우거나, 아래 빈칸(n)을 [{ speaker, text }, ...] 로 바꾼다. */
{
  const 빈칸 = n => Array.from({ length: n }, () => ({ speaker: '', text: '' }));

  Object.assign(wooyoungRoute, {
    next: 'play-wooyoung',
    speakers: ['', '정우영', '최산'],  // '' 는 서술

    /* ── 시간 ── 계절은 봄. 정확한 날짜는 정하지 않고 회차, 일차, 시각만 보여 준다 (startDate 는 비워 둔다) */
    timeProgression: {
      startDate: '',
      schedule: [['09:00', '수업 시작'], ['12:10', '점심시간'], ['13:10', '오후 수업'], ['16:40', '하교'], ['19:00', '헤어질 시간']],
    },

    /* ── 배경 ── view: 카메라 자리. tall 은 세로 화면에서 보여 줄 부분 */
    sceneBackgrounds: {
      room:      { name: '정우영의 방', image: 'assets/rooms/wooyoung-room.webp', view: { wide: [.5, .5, .985], tall: [.37, .5, .985] } },
      street:    { name: '등굣길', image: 'assets/places/street.webp',    view: { wide: [.5, .5, .96], tall: [.36, .5, .97] } },
      classroom: { name: '교실',   image: 'assets/places/classroom.webp', view: { wide: [.5, .5, .96], tall: [.4, .52, .96] } },
      hallway:   { name: '복도',   image: 'assets/places/hallway.webp',   view: { wide: [.5, .5, .96], tall: [.5, .5, .97] } },
      store:     { name: '매점',   image: 'assets/places/store.webp',     view: { wide: [.5, .5, .96], tall: [.43, .5, .97] } },
      yard:      { name: '운동장', image: 'assets/places/yard.webp',      view: { wide: [.5, .5, .96], tall: [.2, .5, .97] } },
      cafe:      { name: '카페',   image: 'assets/places/cafe.webp',      view: { wide: [.5, .5, .96], tall: [.42, .5, .97] } },
      // 회상에만 나오는 공간
      dawnroom:  { name: '새벽의 방', image: 'assets/places/dawnroom.webp', view: { wide: [.5, .55, .9], tall: [.455, .55, .9] } },
      hospital:  { name: '병원 앞', image: 'assets/places/hospital.webp', view: { wide: [.5, .5, .97], tall: [.5, .5, .97] } },
      emergency: { name: '응급실 입구', image: 'assets/places/emergency.webp', view: { wide: [.5, .5, .97], tall: [.5, .5, .97] } },
      corridor:  { name: '병원 복도', image: 'assets/places/corridor.webp', view: { wide: [.5, .5, .97], tall: [.5, .5, .97] } },
      waiting:   { name: '대기실', image: 'assets/places/waiting.webp', view: { wide: [.5, .5, .97], tall: [.5, .5, .97] } },
    },
    // 색감. plain 은 그림 그대로. sat: 채도, multiply: 곱하는 색, lift: 옅게 덮는 색
    tones: {
      plain: { sat: 1, multiply: '#ffffff', lift: 'rgba(0,0,0,0)' },
      day:   { sat: 1, multiply: '#fffaf4', lift: 'rgba(255,240,226,.07)' },
      soft:  { sat: .95, multiply: '#fff0ea', lift: 'rgba(255,226,214,.10)' },
      dusk:  { sat: .82, multiply: '#f3cfc8', lift: 'rgba(150,120,170,.13)' },
      gray:  { sat: .55, multiply: '#d3d8e8', lift: 'rgba(170,178,205,.12)' },
      blue:  { sat: .38, multiply: '#aab6d6', lift: 'rgba(110,122,165,.14)' },
      warm:  { sat: 1, multiply: '#fffaf2', lift: 'rgba(255,236,222,.07)' },
      night: { sat: .42, multiply: '#56608f', lift: 'rgba(30,32,66,.26)' },
      cold:  { sat: .16, multiply: '#a3adc6', lift: 'rgba(90,100,135,.14)' },
      faint: { sat: .7, multiply: '#f0ebe8', lift: 'rgba(240,232,232,.17)' },
      dream: { sat: .85, multiply: '#f3e2f4', lift: 'rgba(250,234,248,.30)' },
    },

    /* ── 캐릭터 그림 자리 ── 그림이 준비되면 file 이름으로 넣고 ready 를 true 로 바꾼다 */
    characterSprites: {
      'san-walk1-uniform': { who: '최산', file: 'assets/sprites/san-walk1-uniform.webp', use: '1회차 등굣길 첫 등장', ready: true },
      // 각각 한 장면에만 배치하는 사용자 제공 사진
      'san-class1-side': { who: '최산', file: 'assets/sprites/san-class1-side.webp', use: '1회차 교실 옆자리', ready: true },
      // 1회차 교실 쪽지. 순간마다 따로 쓰는 자리
      'san-note-read':   { who: '최산', file: 'assets/sprites/san-note-read.webp',   use: '1회차 교실, 쪽지를 읽는 순간', ready: false, fallback: 'san-class1-side' },
      'san-note-reply1': { who: '최산', file: 'assets/sprites/san-note-reply1.webp', use: '1회차 교실, 선택지 1에 답장하는 순간', ready: false, fallback: 'san-class1-side' },
      'san-note-reply2': { who: '최산', file: 'assets/sprites/san-note-reply2.webp', use: '1회차 교실, 선택지 2에 답장하는 순간', ready: false, fallback: 'san-class1-side' },
      'san-note-reply3': { who: '최산', file: 'assets/sprites/san-note-reply3.webp', use: '1회차 교실, 선택지 3에 답장하는 순간', ready: false, fallback: 'san-class1-side' },
      'san-hall1-profile': { who: '최산', file: 'assets/sprites/san-hall1-profile.webp', use: '미사용. 알맞은 복도 장면이 생기면 쓴다', ready: true },
      'san-stroll2': { who: '최산', file: 'assets/sprites/san-stroll2.webp', use: '2회차 산책', ready: true },
      // 매점 케이크는 동일한 촬영 환경의 연속 컷으로 맞춘다. 이전 사진 파일은 보존한다.
      'san-store1-cake':  { who: '최산', file: 'assets/sprites/san-store1-cake-prep.webp', use: '1회차 매점, 딸기 케이크를 골랐을 때', ready: true },
      'san-store1-cake-bite': { who: '최산', file: 'assets/sprites/san-store1-cake-bite.webp', use: '1회차 매점, 케이크 첫입', ready: true },
      'san-store1-cake-taste': { who: '최산', file: 'assets/sprites/san-store1-cake-taste.webp', use: '1회차 매점, 케이크 한 입 더', ready: true },
      'san-store1-cake-smile': { who: '최산', file: 'assets/sprites/san-store1-cake-smile.webp', use: '1회차 매점, 맛을 보고 웃음', ready: true },
      'san-store1-cake-wipe': { who: '최산', file: 'assets/sprites/san-store1-cake-wipe.webp', use: '1회차 매점, 입에 크림이 묻어 손을 올림', ready: true },
      'san-store1-cake-cream': { who: '최산', file: 'assets/sprites/san-store1-cake-cream.webp', use: '1회차 매점, 크림 묻은 채 손을 내림', ready: true },
      'san-store1-coffee-start': { who: '최산', file: 'assets/sprites/san-store1-coffee-start.webp', use: '1회차 매점, 달고나 커피 처음 젓는 모습', ready: true },
      'san-store1-coffee-stir': { who: '최산', file: 'assets/sprites/san-store1-coffee-stir.webp', use: '1회차 매점, 달고나 커피 계속 저어 보는 모습', ready: true },
      'san-store1-coffee-aside': { who: '최산', file: 'assets/sprites/san-store1-coffee-aside.webp', use: '1회차 매점, 달고나 커피 내려놓고 시선을 돌림', ready: true },
      'san-store1-mochi-whole': { who: '최산', file: 'assets/sprites/san-store1-mochi-whole.webp', use: '1회차 매점, 딸기모찌 통째로 들어 보여 줌', ready: true },
      'san-store1-mochi-chew': { who: '최산', file: 'assets/sprites/san-store1-mochi-chew.webp', use: '1회차 매점, 딸기모찌 한입 먹고 내려다봄', ready: true },
      'san-store1-mochi-taste': { who: '최산', file: 'assets/sprites/san-store1-mochi-taste.webp', use: '1회차 매점, 딸기모찌 정면을 보며 맛봄', ready: true },
      'san-store1-mochi-show': { who: '최산', file: 'assets/sprites/san-store1-mochi-show.webp', use: '1회차 매점, 딸기모찌 딸기 단면을 보여 줌', ready: true },
      'san-store1-mochi-tilt': { who: '최산', file: 'assets/sprites/san-store1-mochi-tilt.webp', use: '1회차 매점, 딸기모찌 고개를 기울여 단면을 보여 줌', ready: true },
      'san-store1-saltbread-bite': { who: '최산', file: 'assets/sprites/san-store1-saltbread-bite.webp', use: '1회차 매점, 소금빵 한입 먹음', ready: true },
      'san-store1-saltbread-eat': { who: '최산', file: 'assets/sprites/san-store1-saltbread-eat.webp', use: '1회차 매점, 소금빵을 들고 씹음', ready: true },
      'san-store1-saltbread-chew': { who: '최산', file: 'assets/sprites/san-store1-saltbread-chew.webp', use: '1회차 매점, 소금빵을 내려 들고 씹음', ready: true },
      'san-store1-bananamilk-show': { who: '최산', file: 'assets/sprites/san-store1-bananamilk-show.webp', use: '1회차 매점, 바나나우유 팩을 보여 줌', ready: true },
      'san-store1-bananamilk-sip': { who: '최산', file: 'assets/sprites/san-store1-bananamilk-sip.webp', use: '1회차 매점, 빨대로 바나나우유를 마심', ready: true },
      'san-store1-bananamilk-drink': { who: '최산', file: 'assets/sprites/san-store1-bananamilk-drink.webp', use: '1회차 매점, 바나나우유를 계속 마심', ready: true },
      'san-store1':       { who: '최산', file: 'assets/sprites/san-store1.webp', use: '1회차 매점에 도착했을 때', ready: false, fallback: 'san-seat1' },
      'san-store1-ice':   { who: '최산', file: 'assets/sprites/san-store1-ice.webp', use: '1회차 매점, 아이스크림을 들고 있는 사진', ready: true },
      'san-store1-smile': { who: '최산', file: 'assets/sprites/san-store1-smile.webp', use: '1회차 매점, 아이스크림을 받고 웃는 사진', ready: true },
      'san-store1-milk':  { who: '최산', file: 'assets/sprites/san-store1-milk.webp', use: '1회차 매점, 딸기우유를 골랐을 때', ready: false },
      'san-store1-other': { who: '최산', file: 'assets/sprites/san-store1-other.webp', use: '1회차 매점, 나머지 간식을 골랐을 때', ready: false, fallback: 'san-seat1' },
      'san-cafe2':        { who: '최산', file: 'assets/sprites/san-cafe2.webp', use: '2회차 카페', ready: false, fallback: 'san-seat1-turn' },
      'san-recall3-seat': { who: '최산', file: 'assets/sprites/san-recall3-seat.webp', use: '3회차 교실 대화', ready: true },
      'san-smile':  { who: '최산', file: 'assets/sprites/san-smile.webp',  use: '등굣길, 점심시간', ready: false, fallback: 'san-walk1-uniform' },
      'san-side':   { who: '최산', file: 'assets/sprites/san-side.webp',   use: '교실 옆자리, 복도', ready: false, fallback: 'san-hall1-profile' },
      'san-snack':  { who: '최산', file: 'assets/sprites/san-snack.webp',  use: '매점, 카페', ready: false, fallback: 'san-seat1' },
      'san-rain':   { who: '최산', file: 'assets/sprites/san-rain.webp',   use: '비 오는 등굣길', ready: false, fallback: 'san-walk1-uniform' },
      'san-quiet':  { who: '최산', file: 'assets/sprites/san-quiet.webp',  use: '컨디션 살피기, 후반 장면', ready: false, fallback: 'san-seat1-listen' },
      'san-back':   { who: '최산', file: 'assets/sprites/san-back.webp',   use: '귀갓길 뒷모습', ready: false },
      'pair-photo': { who: '두 사람', file: 'assets/sprites/pair-photo.webp', use: '함께 찍은 사진', ready: false, fallback: 'san-walk1-uniform' },
      'wooyoung-back': { who: '정우영', file: 'assets/sprites/wooyoung-back.webp', use: '노멀엔딩에서 걸어가는 뒷모습', ready: false },
    },

    /* ── 미래가 바뀔 확률의 점수 ── 살핌 기록과 따로 둔다(st.daily). 화면 위에 점수로 보이고, 아래 futureChance 에 더해진다.
       '회차/장면' 이름표마다 한 번만 적으므로 저장하고 불러와도 겹쳐 더해지지 않는다. 선택지의 daily, 미니게임의 scores 에서 생긴다 */

    /* ── 살핌 기록 ── 플레이어에게는 보이지 않는다 */
    characterStatus: {
      noticed: '알아차림', remembered: '기억', responded: '반응', listened: '경청',
      respected: '존중', connected: '도움', cherished: '함께한 시간', honest: '솔직함',
    },

    // 선택지 문장이 아직 없을 때 대신 보여 주는 말. text 를 채우면 나오지 않는다
    emptyChoices: {
      noticed: '달라진 점을 살펴보기', remembered: '기억하고 있다고 말하기', responded: '먼저 챙겨 주기', listened: '이야기를 들어 주기',
      respected: '뜻을 존중하기', connected: '도움을 함께 찾기', cherished: '함께 시간 보내기', honest: '솔직하게 말하기', none: '그냥 넘어가기',
    },

    /* ── 회차와 장면 ──
       do: talk 대사 / choice 선택 / game 미니게임 / memory·diary·clue 수집 / event 관계 이벤트
           show·hide 그림 자리 / flash 기억이 스침 / flashback 1인칭 회상 / messages 휴대폰 확인 / sleep 잠들기 / note 공책 쪽지 (from: 쓴 사람) / moment 그림을 잠깐 보여 줌 / listen 음악 없이 주변 소리만 / bell 예비종과 함께 다음 장면으로 / stroll 배경이 걷듯이 움직임 / arrive 천천히 저물듯 다음 장소로 / collage 지난 장면이 겹침 / quiet 음악과 창이 사라진 여백
       if: 이 조건일 때만 나온다. 예: { loop: 2 } (2회차부터), { plan: 'cafe' }, { event: 'umbrella' }, { memory: 'promise' }, { min: { noticed: 2 } },
           { reply: 'who' } (아침에 고른 카카오톡 답장),
           { picked: { home1: 0 } } (가장 최근에 home1 선택지에서 첫 번째를 골랐을 때. 지난 회차의 선택도 기억한다)
       회차마다 달라지는 까닭: 정우영이 지난 회차를 기억하고, 플레이어의 선택이 남기 때문이다. 장소를 억지로 바꾸지 않고
       같은 장소에서도 위의 if 로 다른 대화와 상황을 넣는다. */
    storyChapters: [
      { loop: 1,
        lost: { id: 'end1', title: '비어 있는 교실', day: 2, time: '17:20', place: 'classroom', tone: 'dusk', music: 'dusk', steps: [
          { do: 'talk', id: 'end1' }, { do: 'quiet' }, { do: 'talk', id: 'end1-last' } ] },
        scenes: [
        { id: 'walk1', title: '함께 등교하기', day: 1, time: '08:35', place: 'street', tone: 'day', music: 'day', steps: [
          { do: 'memory', id: 'chat' }, { do: 'talk', id: 'walk1-before' }, { do: 'flashback', id: 'walk1' }, { do: 'talk', id: 'walk1-back' }, { do: 'show', id: 'san-walk1-uniform' }, { do: 'talk', id: 'walk1-meet' },
          { do: 'talk', id: 'walk1-who', if: { reply: 'who' } }, { do: 'choice', id: 'walk1-who', if: { reply: 'who' }, fade: true },
          { do: 'talk', id: 'walk1-call', if: { reply: 'call' } }, { do: 'choice', id: 'walk1-call', if: { reply: 'call' }, fade: true },
          { do: 'talk', id: 'walk1-meet3', if: { reply: 'meet' } }, { do: 'choice', id: 'walk1-meet3', if: { reply: 'meet' }, fade: true },
          { do: 'stroll' }, { do: 'game', id: 'steps', count: 10, need: 6, start: true, scores: true, gives: { cherished: 1 } }, { do: 'memory', id: 'walk' }, { do: 'arrive' } ] },
        { id: 'class1', title: '수업 중 몰래 장난치기', day: 1, time: '09:40', place: 'classroom', tone: 'day', music: 'day', steps: [
          { do: 'show', id: 'san-class1-side' }, { do: 'talk', id: 'class1' }, { do: 'note', from: 'wooyoung', text: '산아, 무슨 일 있어?' }, { do: 'game', id: 'note', gives: { cherished: 1 } },
          { do: 'show', id: 'san-note-read' }, { do: 'moment' }, { do: 'note', from: 'san', text: '무슨 일 없는데... 왜!?' }, { do: 'choice', id: 'class1-note' }, { do: 'arrive' } ] },
        { id: 'store1', title: '매점에서 간식 사 먹기', day: 1, time: '10:35', place: 'store', tone: 'day', music: 'day', steps: [
          { do: 'show', id: 'san-store1' }, { do: 'talk', id: 'store1' },
          { do: 'game', id: 'snack', scores: true, picks: { cake: 'store1-cake', icecream: 'store1-icecream', strawmilk: 'store1-strawmilk', dalgona: 'store1-coffee', mochi: 'store1-mochi', saltbread: 'store1-saltbread', bananamilk: 'store1-bananamilk' }, other: 'store1-other', gives: { remembered: 1 } }, { do: 'memory', id: 'snack' },
          { do: 'talk', id: 'store1-after' }, { do: 'listen', around: 'shop', sequences: [{ snack: 'cake', frames: [{ id: 'san-store1-cake', ms: 500 }, { id: 'san-store1-cake-bite', ms: 800 }, { id: 'san-store1-cake-taste', ms: 800 }, { id: 'san-store1-cake-smile', ms: 1000 }, { id: 'san-store1-cake-wipe', ms: 950 }, { id: 'san-store1-cake-cream', ms: 1150 }] }, { snack: 'dalgona', frames: [{ id: 'san-store1-coffee-start', ms: 1450 }, { id: 'san-store1-coffee-stir', ms: 2350 }, { id: 'san-store1-coffee-aside', ms: 1400 }] }, { snack: 'mochi', frames: [{ id: 'san-store1-mochi-chew', ms: 1300 }, { id: 'san-store1-mochi-taste', ms: 1300 }, { id: 'san-store1-mochi-show', ms: 1300 }, { id: 'san-store1-mochi-tilt', ms: 1300 }] }, { snack: 'saltbread', frames: [{ id: 'san-store1-saltbread-bite', ms: 1400 }, { id: 'san-store1-saltbread-eat', ms: 1800 }, { id: 'san-store1-saltbread-chew', ms: 2000 }] }, { snack: 'bananamilk', frames: [{ id: 'san-store1-bananamilk-show', ms: 1200 }, { id: 'san-store1-bananamilk-sip', ms: 2000 }, { id: 'san-store1-bananamilk-drink', ms: 2000 }] }, { snack: 'icecream', frames: [{ id: 'san-store1-ice', ms: 2500 }, { id: 'san-store1-smile', ms: 2700 }] }] }, { do: 'talk', id: 'store1-last' }, { do: 'bell' } ] },
        // 점심시간부터 귀가, 밤, 2일째는 wooyoungDays.js 에 있다
      ] },

      { loop: 2,
        lost: { id: 'end2', title: '비어 있는 복도', day: 2, time: '18:10', place: 'hallway', tone: 'dusk', music: 'dusk', steps: [ { do: 'talk', id: 'end2' }, { do: 'collage' }, { do: 'quiet' }, { do: 'talk', id: 'end2-last' } ] },
        scenes: [
        { id: 'wake2', title: '다시, 그날 아침', day: 1, time: '07:20', place: 'room', tone: 'soft', music: '', steps: [ { do: 'wake' }, { do: 'talk', id: 'wake2' } ] },
        { id: 'walk2', title: '비 오는 날 우산 같이 쓰기', day: 1, time: '08:30', place: 'street', tone: 'gray', music: 'dusk', rain: true, steps: [
          { do: 'show', id: 'san-rain' }, { do: 'talk', id: 'walk2' }, { do: 'game', id: 'umbrella', win: 'walk2-win', lose: 'walk2-lose', gives: { responded: 1 } }, { do: 'event', id: 'umbrella' }, { do: 'memory', id: 'umbrella' } ] },
        { id: 'hall2', title: '쉬는 시간에 대화하기', day: 1, time: '10:30', place: 'hallway', tone: 'soft', music: 'day', steps: [
          { do: 'show', id: 'san-quiet' }, { do: 'talk', id: 'hall2' }, { do: 'game', id: 'condition', key: 'condition1' }, { do: 'clue', id: 'clue2' } ] },
        { id: 'plan2', title: '함께 보낼 시간 정하기', day: 1, time: '11:50', place: 'classroom', tone: 'soft', music: 'day', steps: [
          { do: 'talk', id: 'plan2' }, { do: 'game', id: 'plan', gives: { cherished: 1 } }, { do: 'talk', id: 'plan2-after' } ] },
        { id: 'store2', title: '다시 간 매점', day: 1, time: '12:20', place: 'store', tone: 'soft', music: 'day', if: { plan: 'store' }, steps: [
          { do: 'show', id: 'san-snack' }, { do: 'talk', id: 'store2' }, { do: 'game', id: 'snack', match: 'store2-match', other: 'store2-other', unknown: 'store2-unknown', gives: { remembered: 1 } } ] },
        { id: 'cafe2', title: '카페에서 시간 보내기', day: 1, time: '17:00', place: 'cafe', tone: 'soft', music: 'dusk', if: { plan: 'cafe' }, steps: [
          { do: 'show', id: 'san-cafe2' }, { do: 'talk', id: 'cafe2' }, { do: 'choice', id: 'cafe2' }, { do: 'event', id: 'cafe' }, { do: 'memory', id: 'cafe' } ] },
        { id: 'stroll2', title: '별다른 목적 없이 함께 걷기', day: 1, time: '17:00', place: 'street', tone: 'dusk', music: 'dusk', if: { not: { plan: 'cafe' } }, steps: [
          { do: 'show', id: 'san-stroll2' }, { do: 'talk', id: 'stroll2' }, { do: 'choice', id: 'stroll2' } ] },
        { id: 'photo2', title: '같은 자리에서 다시 사진 찍기', day: 2, time: '12:30', place: 'yard', tone: 'soft', music: 'day', steps: [
          { do: 'show', id: 'san-smile' }, { do: 'talk', id: 'photo2' }, { do: 'game', id: 'photo', memory: 'photo2', win: 'photo2-win', lose: 'photo2-lose', gives: { noticed: 1 } } ] },
        { id: 'promise2', title: '사소한 약속', day: 2, time: '16:55', place: 'street', tone: 'dusk', music: 'dusk', steps: [
          { do: 'show', id: 'san-stroll2' }, { do: 'talk', id: 'promise2' }, { do: 'choice', id: 'promise2' }, { do: 'memory', id: 'promise' }, { do: 'diary', id: 'diary1' } ] },
      ] },

      { loop: 3,
        lost: { id: 'end3', title: '늦은 오후의 운동장', day: 2, time: '18:20', place: 'yard', tone: 'blue', music: 'late', steps: [ { do: 'talk', id: 'end3' }, { do: 'collage' }, { do: 'quiet' }, { do: 'talk', id: 'end3-last' } ] },
        scenes: [
        { id: 'wake3', title: '세 번째 아침', day: 1, time: '07:20', place: 'room', tone: 'gray', music: '', steps: [ { do: 'wake' }, { do: 'talk', id: 'wake3' } ] },
        { id: 'walk3', title: '같은 길, 다른 아침', day: 1, time: '08:35', place: 'street', tone: 'gray', music: 'dusk', steps: [
          { do: 'show', id: 'san-smile' }, { do: 'flash' }, { do: 'talk', id: 'walk3' }, { do: 'choice', id: 'walk3' } ] },
        { id: 'recall3', title: '우리가 나눈 이야기', day: 1, time: '09:50', place: 'classroom', tone: 'gray', music: 'dusk', steps: [
          { do: 'show', id: 'san-recall3-seat' }, { do: 'talk', id: 'recall3' }, { do: 'game', id: 'recall', win: 'recall3-win', lose: 'recall3-lose', gives: { remembered: 1 } }, { do: 'memory', id: 'recall' } ] },
        { id: 'spot3', title: '책상 위의 작은 변화', day: 1, time: '13:05', place: 'classroom', tone: 'gray', music: 'dusk', steps: [
          { do: 'talk', id: 'spot3' }, { do: 'game', id: 'spot', win: 'spot3-win', lose: 'spot3-lose', gives: { noticed: 1 } }, { do: 'clue', id: 'clue3' } ] },
        { id: 'diary3', title: '돌려줘야 할 노트', day: 1, time: '17:10', place: 'classroom', tone: 'dusk', music: 'dusk', steps: [
          { do: 'talk', id: 'diary3' }, { do: 'choice', id: 'diary3' }, { do: 'diary', id: 'diary2' }, { do: 'clue', id: 'clue4' } ] },
        { id: 'cafe3', title: '마주 앉은 시간', day: 2, time: '16:55', place: 'cafe', tone: 'dusk', music: 'dusk', steps: [
          { do: 'show', id: 'san-quiet' }, { do: 'talk', id: 'cafe3' }, { do: 'game', id: 'condition', key: 'condition2' }, { do: 'choice', id: 'cafe3' }, { do: 'memory', id: 'gift' } ] },
      ] },

      { loop: 4,
        lost: { id: 'end4', title: '다시 비어 버린 자리', day: 2, time: '18:20', place: 'hallway', tone: 'blue', music: 'late', steps: [ { do: 'talk', id: 'end4' }, { do: 'collage' }, { do: 'quiet' }, { do: 'talk', id: 'end4-last' } ] },
        scenes: [
        { id: 'wake4', title: '또 한 번의 아침', day: 1, time: '07:20', place: 'room', tone: 'gray', music: '', steps: [ { do: 'wake' }, { do: 'talk', id: 'wake4' } ] },
        { id: 'walk4', title: '보폭을 맞추는 길', day: 1, time: '08:35', place: 'street', tone: 'gray', music: 'late', steps: [
          { do: 'show', id: 'san-smile' }, { do: 'talk', id: 'walk4' }, { do: 'talk', id: 'walk4-umbrella', if: { event: 'umbrella' } }, { do: 'game', id: 'steps', hard: true, win: 'walk4-win', lose: 'walk4-lose', gives: { responded: 1 } } ] },
        { id: 'talk4', title: '이야기를 듣는 시간', day: 1, time: '12:25', place: 'yard', tone: 'gray', music: 'late', steps: [
          { do: 'show', id: 'san-quiet' }, { do: 'talk', id: 'talk4' }, { do: 'choice', id: 'talk4' }, { do: 'clue', id: 'clue5' } ] },
      ] },
    ],

    /* ── 최산을 지켰을 때 ── 몇 회차든 이틀이 끝난 뒤 이어지는 장면. 마지막 선택으로 엔딩이 갈린다 */
    finale: { scenes: [
        { id: 'help4', title: '혼자 하지 않기', day: 2, time: '17:10', place: 'hallway', tone: 'blue', music: 'late', steps: [
          { do: 'show', id: 'san-side' }, { do: 'talk', id: 'help4' }, { do: 'choice', id: 'help4' }, { do: 'diary', id: 'diary3' } ] },
        { id: 'truth4', title: '비어 있던 자리', day: 2, time: '17:50', place: 'classroom', tone: 'blue', music: '', steps: [
          { do: 'show', id: 'san-recall3-seat' }, { do: 'talk', id: 'truth4' }, { do: 'collage', if: { loop: 2 } }, { do: 'quiet' }, { do: 'show', id: 'san-recall3-seat' }, { do: 'talk', id: 'truth4-after' }, { do: 'memory', id: 'lastday' }, { do: 'clue', id: 'clue6' }, { do: 'choice', id: 'final' } ] },
      ] },

    /* ── 선택지 ── text 가 화면에 나오는 문장. gives 는 살핌 기록, then 은 이어지는 대사, daily 는 미래가 바뀔 확률에 더해지는 점수, need 는 나타나는 조건 */
    choiceBranches: {
      // 1회차 교실에서 주고받는 쪽지. 고른 답도 쪽지로 쓴다. notes 는 이어지는 쪽지, photo 는 그때 보일 최산의 그림 자리
      'class1-note': { options: [
        { text: '표정이 안 좋아서...', gives: {}, daily: 5, notes: [
          { from: 'san', text: '그냥 수업이 지루해서 그래 ㅎㅎ', photo: 'san-note-reply1' }, { from: 'wooyoung', text: '끝나고 매점가자. 사줄게.' } ] },
        { text: '무슨 일 있으면 나한테 기대도 돼', gives: {}, daily: 10, notes: [
          { from: 'san', text: '뭐야 ㅋㅋㅋㅋ 무슨 좀이따 매점 갈래?', photo: 'san-note-reply2' }, { from: 'wooyoung', text: '그래 좋아.' } ] },
        { text: '그냥. 끝나고 매점 갈까?', gives: {}, daily: -5, notes: [
          { from: 'san', text: '갑자기? ㅋㅋㅋ 그래 그러자', photo: 'san-note-reply3' } ] },
      ] },
      // 1회차 등굣길. 아침에 고른 카카오톡 답장에 따라 셋 중 하나만 나온다
      'walk1-who': { options: [
        { text: '그냥 이상한 꿈이었어~', gives: {}, daily: -5, then: 'walk1-who-1' },
        { text: '별 거 아니야 ㅋㅋㅋ 신경쓰지 마.', gives: {}, daily: -10, then: 'walk1-who-2' },
        { text: '응 너가 사라지는 꿈을 꿨어', gives: {}, daily: 5, then: 'walk1-who-3' },
      ] },
      'walk1-call': { options: [
        { text: '그냥. 목소리 듣고 싶어서.', gives: {}, daily: 10, then: 'walk1-call-1' },
        { text: '괜찮아. 그냥 꿈이 뒤숭숭해서.', gives: {}, daily: -10, then: 'walk1-call-2' },
        { text: '늦잠 잤어? ㅋㅋㅋ 어쩐지 급해보이더라.', gives: {}, daily: 5, then: 'walk1-call-3' },
      ] },
      'walk1-meet3': { options: [
        { text: '그냥 이상한 꿈을 꿔서.', gives: {}, daily: -10, then: 'walk1-meet3-1' },
        { text: '아침이라 그래~ 피곤해 죽겠다.', gives: {}, daily: 5, then: 'walk1-meet3-2' },
        { text: '안 피곤하고 너랑 만나서 좋은데?', gives: {}, daily: 10, then: 'walk1-meet3-3' },
      ] },
      cafe2:   { options: [ { text: '', gives: { listened: 1 }, then: 'cafe2-a' }, { text: '', gives: { honest: 1 }, then: 'cafe2-b' } ] },
      stroll2: { options: [ { text: '', gives: { cherished: 1 }, then: 'stroll2-a' }, { text: '', gives: { noticed: 1 }, then: 'stroll2-b' } ] },
      promise2:{ options: [ { text: '', gives: { remembered: 1, cherished: 1 }, then: 'promise2-a' }, { text: '', gives: { honest: 1 }, then: 'promise2-b' }, { text: '', gives: {}, then: 'promise2-c' } ] },
      walk3:   { options: [ { text: '', gives: { noticed: 1 }, then: 'walk3-a' }, { text: '', gives: { remembered: 1 }, then: 'walk3-b', need: { memory: 'promise' } }, { text: '', gives: {}, then: 'walk3-c' } ] },
      diary3:  { options: [ { text: '', gives: { respected: 1 }, then: 'diary3-a' }, { text: '', gives: { noticed: 1 }, then: 'diary3-b' } ] },
      cafe3:   { options: [ { text: '', gives: { honest: 1 }, then: 'cafe3-a' }, { text: '', gives: { respected: 1 }, then: 'cafe3-b' }, { text: '', gives: {}, then: 'cafe3-c' } ] },
      talk4:   { options: [ { text: '', gives: { listened: 1, respected: 1 }, then: 'talk4-a' }, { text: '', gives: { honest: 1, listened: 1 }, then: 'talk4-b' }, { text: '', gives: {}, then: 'talk4-c' } ] },
      help4:   { options: [ { text: '', gives: { connected: 1, respected: 1 }, then: 'help4-a' }, { text: '', gives: { connected: 1 }, hint: '더 이야기하고 함께 도움 찾기', then: 'help4-b', need: { min: { listened: 2 } } }, { text: '', gives: {}, then: 'help4-c' } ] },
      final:   { options: [ { text: '', gives: { honest: 1 }, set: { final: 'love' }, hint: '마음 전하기', then: 'final-love' }, { text: '', gives: { respected: 1 }, set: { final: 'cheer' }, hint: '응원하기', then: 'final-cheer' }, { text: '', gives: {}, set: { final: 'hold' }, hint: '말하지 못하기', then: 'final-hold' },
                              { text: '', gives: {}, set: { final: 'secret' }, hint: '시크릿엔딩', then: 'final-secret', need: { loop: 3, ending: 'secret' } } ] },
    },

    /* ── 최산을 지키는 조건 ── 회차마다 이틀이 끝나면 확인한다. 못 채우면 lost 장면을 지나 배드엔딩이 된다.
       ever: 지금까지 한 번이라도 (알아차린 것은 다음 회차에도 기억한다), now: 이번 회차 안에서 */
    rescue: { ever: { noticed: 1 }, now: { listened: 1 } },
    /* 미래가 바뀔 확률(%). 두 사람의 소통과 관계 변화를 보여 주는 표시일 뿐, 생사나 엔딩을 정하는 데에는 쓰지 않는다.
       start 에서 시작해 일상 점수(이번 회차 합계, 1점에 1%)와 위의 두 가지(하나마다 care)가 더해진다 */
    futureChance: { start: 5, care: 20, name: '미래가 바뀔 확률', score: '점수' },
    rescueNames: { noticed: '작은 변화를 알아차리기', listened: '이야기를 끝까지 들어 주기' },

    /* ── 엔딩 조건 ── 모든 회차가 같은 네 엔딩을 쓴다. 위에서부터 차례로 보고 처음 맞는 엔딩으로 간다.
       met: 이틀째에 두 사람이 이야기를 나눴는지. caring: 위의 rescue 두 가지(알아차리기, 끝까지 들어 주기)를 모두 했는지. loop: 필요한 회차.
       점수와 미래가 바뀔 확률은 엔딩을 정하지 않는다 */
    endingConditions: [
      { id: 'secret', all: { loop: 3, flag: { final: 'secret' }, ending: 'secret' } },
      { id: 'happy',  all: { met: true, caring: true, not: { final: ['cheer', 'hold'] } } },
      { id: 'normal', all: { met: true } },
      { id: 'bad',    all: {} },
    ],
    // 마지막 선택에서 시크릿엔딩 선택지가 나타나는 조건
    secretUnlock: { memories: 10, diaries: 3, clues: 5, events: ['umbrella', 'cafe'], min: { respected: 2, connected: 1, cherished: 3 } },

    /* before: 엔딩 앞에 이어지는 장면. card 를 적으면 장면이 열리기 전에 그 말이 크게 나온다. if: 조건이 맞을 때만. again: 다음 회차 아침으로 이어진다.
       해피엔딩은 루프하지 않고 처음으로 3일째를 맞는다. 회차는 그대로이고 나눈 메시지도 남아 있다 */
    endingScripts: {
      happy:  {
        before: [
          { id: 'confide', title: '최산이 털어놓는 이야기', if: { loop: 2 }, day: 2, time: '18:30', place: 'yard', tone: 'soft', music: 'warm', steps: [ { do: 'show', id: 'san-quiet' }, { do: 'talk', id: 'confide' } ] }, // 1회차에는 2일째 장면에서 이미 털어놓았다
          { id: 'nextday', title: '다음 날 아침', card: '다음 날', day: 3, time: '07:20', place: 'room', tone: 'warm', music: '', steps: [ { do: 'wake', gentle: true }, { do: 'lastphone', news: 'nextDayMessages' }, { do: 'talk', id: 'nextday' } ] },
        ],
        day: 3, place: 'street', tone: 'warm', music: 'day', light: 'sun', time: '08:35', petals: true, steps: [ { do: 'show', id: 'san-happy' }, { do: 'talk', id: 'end-happy' }, { do: 'hide' }, { do: 'showAlbum' }, { do: 'walk' }, { do: 'talk', id: 'end-happy-last' } ] },
      normal: { place: 'park', tone: 'sunset', music: 'lazy', light: 'sunset', time: '19:00', steps: [ { do: 'pause', ms: 1600 }, { do: 'talk', id: 'end-normal' }, { do: 'part' }, { do: 'walk' }, { do: 'talk', id: 'end-normal-last' } ] },
      bad:    { place: 'classroom', tone: 'eve2', music: '', around: 'clock', time: '19:10', again: true, steps: [ { do: 'pause', ms: 2600 }, { do: 'talk', id: 'end-bad' }, { do: 'collage', if: { loop: 2 } }, { do: 'lastphone' }, { do: 'talk', id: 'end-bad-phone' }, { do: 'pause', ms: 1400 }, { do: 'talk', id: 'end-bad-last' }, { do: 'blackout', sound: 'steps-away', ms: 6200 } ] },
      secret: { place: 'street', tone: 'dream', music: 'dream', time: '08:35', petals: true, again: true, steps: [ { do: 'fadeAlbum', stay: true }, { do: 'talk', id: 'end-secret' }, { do: 'flash' }, { do: 'blackout', ms: 2600 }, { do: 'pause', ms: 1800 }, { do: 'ceiling', alarm: true }, { do: 'talk', id: 'end-secret-last' } ] },
    },

    /* ── 회상 ── 정우영 루트 1회차 등굣길에서만 쓴다. 인물 그림 없이 1인칭으로만 보여 준다.
       cuts 를 차례로 보여 주고, 화면을 누르면 서술을 읽으며 다음으로 넘어간다. 대사는 characterDialogue 의 text 이름에 적는다.
       text 가 없는 장면은 일부러 비워 둔 곳이다: 대화창 없이 화면만 보여 준다.
       do: chat 답장 없는 휴대폰 / phone 지난 대화를 직접 올려 보는 휴대폰 (pastChat 과 unanswered 가 나온다) / place 공간 / tears 눈물이 고인 시야 / ceiling 그날 아침의 천장.  ring: 전화벨 횟수, far: 멀리서 들림
       pass: 누르지 않아도 잠시 뒤 넘어간다
       unanswered: 답장이 오지 않은 메시지. 누를 때마다 말풍선이 하나씩 나온다
       pastChat: 돌아오기 전에 나눈 대화. 이번 회차의 메시지(phoneMessages, replyResponses)와는 따로 둔다
                 예: { from: 'san', text: '...' }, { from: 'wooyoung', text: '...' }  위에서부터 오래된 순서 */
    flashbacks: {
      walk1: {
        from: { place: 'street', tone: 'day' }, unanswered: ['산아', '무슨 일 있어?', '연락이 안되네', '학교도 안 오고', '걱정되잖아'],
        pastChat: [
          { from: 'san', text: '영아' },
          { from: 'san', text: '내가 만약에 사라지면 어떡할 거야 ㅎㅎ' },
          { from: 'wooyoung', text: '그런 건 왜 ㅋㅋㅋ' },
          { from: 'wooyoung', text: '지구 끝까지 찾아간다 진짜' },
          { from: 'san', text: '약속해라' },
        ],
        cuts: [
          { do: 'chat', name: '답장 없는 휴대폰', text: 'recall-chat' },
          { do: 'place', name: '새벽 2시', place: 'dawnroom', tone: 'plain', ring: 2, text: 'recall-dawn' },
          { do: 'place', name: '병원 앞', place: 'hospital', tone: 'plain', ring: 1, far: true },
          { do: 'place', name: '응급실 입구', place: 'emergency', tone: 'plain' },
          { do: 'place', name: '병원 복도', place: 'corridor', tone: 'plain' },
          { do: 'place', name: '대기실', place: 'waiting', tone: 'plain' },
          { do: 'phone', name: '지난 대화', place: 'waiting', tone: 'plain' },
          { do: 'tears', name: '눈물이 고인 시야', place: 'waiting', tone: 'plain' },
          { do: 'ceiling', name: '그날 아침의 천장', tone: 'soft', pass: true },
        ],
      },
    },

    // 1일째 밤, 휴대폰에 새로 와 있는 메시지. 비어 있으면 아침에 나눈 대화만 보인다

    // 해피엔딩의 다음 날 아침, 지난 대화 아래에 새로 와 있는 메시지. 비어 있으면 지난 대화만 보인다
    nextDayMessages: [ { from: 'san', text: '영아' }, { from: 'san', text: '일어났어??' }, { from: 'san', text: '오늘 같이 학교 가자 ㅎㅎ' } ],

    /* ── 회차마다 달라지는 것 ── 엔딩은 어느 회차에서든 날 수 있다. 5회차부터는 4회차 구성을 다시 쓴다. extra 에 적은 대사는 그 회차에만 아침에 나온다 */
    loopEvents: { 5: { extra: 'loop5' }, 6: { extra: 'loop6' } },

    /* ── 관계 이벤트 ── */
    relationshipEvents: { umbrella: { name: '우산 같이 쓰기' }, cafe: { name: '카페에서 시간 보내기' } },

    /* ── 추억 ── text: 처음 설명, later: 3회차부터 바뀌는 설명 */
    memoryCollection: [
      { id: 'chat',     name: '아침에 나눈 대화', kind: 'chat',  text: '', later: '' },
      { id: 'walk',     name: '함께 걸은 등굣길', place: 'street', tone: 'day', text: '', later: '' },
      { id: 'snack',    name: '매점의 간식', kind: 'snack', text: '', later: '' },
      { id: 'photo1',   name: '운동장에서 찍은 사진', kind: 'photo', text: '', later: '' },
      { id: 'umbrella', name: '우산 하나', place: 'street', tone: 'gray', text: '', later: '' },
      { id: 'cafe',     name: '창가 자리', place: 'cafe', tone: 'soft', text: '', later: '' },
      { id: 'photo2',   name: '같은 자리의 사진', kind: 'photo', text: '', later: '' },
      { id: 'promise',  name: '사소한 약속', place: 'street', tone: 'dusk', text: '', later: '' },
      { id: 'recall',   name: '나눴던 이야기', place: 'classroom', tone: 'gray', text: '', later: '' },
      { id: 'gift',     name: '작은 선물', kind: 'gift', text: '', later: '' },
      { id: 'lastday',  name: '비어 있던 교실', place: 'classroom', tone: 'blue', text: '', later: '' },
    ],
    diaryEntries: [ { id: 'diary1', name: '첫 번째 조각', text: '' }, { id: 'diary2', name: '두 번째 조각', text: '' }, { id: 'diary3', name: '세 번째 조각', text: '' } ],
    discoveredClues: [1, 2, 3, 4, 5, 6].map(n => ({ id: 'clue' + n, name: `알게 된 것 ${n}`, text: '' })),

    /* ── 미니게임 ── */
    miniGames: {
      // scores: [맞춘 걸음 수(이상), 점수] 를 위에서부터 차례로 본다
      steps:     { name: '등굣길 발걸음', how: '동그라미가 발자국에 겹칠 때 누르세요', need: 5, scores: [[10, 15], [8, 10], [6, 5], [4, -5], [0, -10]] },
      note:      { name: '몰래 쪽지 넘기기', how: '누르고 있으면 쪽지가 가요. 선생님이 돌아보면 손을 떼세요' },
      snack:     { name: '매점 간식 고르기', how: '최산이 좋아할 것 같은 간식을 골라 주세요', // 진열대에 놓이는 차례. [그림 이름, 상품 이름, 미래가 바뀔 확률에 더해지는 점수]. 점수가 있는 것이 최산이 좋아하는 간식이고, 고르기 전에는 보여 주지 않는다
        items: [ ['mochi', '딸기모찌', 0], ['dalgona', '달고나 커피', 0], ['saltbread', '소금빵', 0], ['icecream', '딸기 아이스크림', 10], ['bananamilk', '바나나우유', 0], ['cake', '딸기 케이크', 20] ] },
      photo:     { name: '사진 찍기', how: '초점이 맞는 순간 셔터를 누르세요' },
      condition: { name: '오늘의 컨디션', how: '지금은 어떻게 할까요',
        options: [ { id: 'rest', text: '조금 쉬자고 제안하기', gives: { responded: 1 } }, { id: 'ask', text: '무슨 일이 있는지 물어보기', gives: { noticed: 1 } }, { id: 'listen', text: '최산의 이야기를 들어 주기', gives: { listened: 1 } }, { id: 'keep', text: '원래 계획대로 진행하기', gives: { respected: 1 } } ],
        condition1: { sprite: 'san-quiet', face: '', voice: '', now: '' }, condition2: { sprite: 'san-quiet', face: '', voice: '', now: '' } },
      recall:    { name: '기억하고 있나요', how: '함께 보낸 시간을 떠올려 보세요', need: 2,
        quiz: [ { q: '', answer: '', wrong1: '', wrong2: '' }, { q: '', answer: '', wrong1: '', wrong2: '' }, { q: '', answer: '', wrong1: '', wrong2: '' } ] },  // 채우면 이 문제가 나오고, 비어 있으면 플레이 기록으로 문제를 만든다
      plan:      { name: '함께할 시간 맞추기', how: '남은 시간 안에서 함께할 일을 고르세요', minutes: 120,
        items: [ ['store', '매점 가기', 20], ['photo', '사진 찍기', 20], ['stroll', '학교 한 바퀴 걷기', 30], ['cafe', '카페 가기', 80], ['nap', '교실에서 쉬기', 30] ] },
      umbrella:  { name: '우산 같이 쓰기', how: '바람에 밀리지 않게 우산을 두 사람 위로 옮기세요' },
      spot:      { name: '달라진 것 찾기', how: '책상을 잘 봐 두었다가 달라진 물건을 고르세요', need: 2 },
    },
  });

  /* ── 대사 ── mono: true 는 독백. 대화창이 흐린 회색으로 나온다 */
  Object.assign(wooyoungRoute.characterDialogue, {
    
    'walk1-before': [
      { speaker: '정우영', text: '뭐지, 정말 꿈인가?', mono: true },
      { speaker: '정우영', text: '아무리 생각해도 너무 생생한데.', mono: true },
    ],
   
    // 1회차 등굣길에서 만난 최산. who, call, meet3 은 아침에 고른 답장(첫째, 둘째, 셋째)에 따라 하나만 나온다
    'walk1-meet': [
      { speaker: '최산', text: '영아!' },
      { speaker: '정우영', text: '어어, 산아. 왔어?' },
      { speaker: '정우영', text: '그러고보니까 오늘은...', mono: true },
      { speaker: '정우영', text: '...', mono: true },
      { speaker: '정우영', text: '그날의 전날이다.', mono: true },
    ],
    'walk1-who': [
      { speaker: '최산', text: '아까 카톡도 그렇고' },
      { speaker: '최산', text: '무슨 꿈 꿨길래 그래' },
    ],
    'walk1-who-1': [
      { speaker: '최산', text: '꿈이라서 다행이네 ㅎㅎ' },
      { speaker: '최산', text: '가자!' },
    ],
    'walk1-who-2': [
      { speaker: '최산', text: '아... 알겠어!' },
      { speaker: '최산', text: '가자!' },
    ],
    'walk1-who-3': [
      { speaker: '최산', text: '응?' },
      { speaker: '최산', text: '좀 이상한 꿈이네.' },
      { speaker: '최산', text: '이제 가자.' },
    ],
    'walk1-call': [
      { speaker: '최산', text: '아침에 전화 못 해줘서 미안.' },
      { speaker: '최산', text: '안 그래도 늦잠 잤었어~' },
    ],
    'walk1-call-1': [
      { speaker: '최산', text: '뭐야... 미쳤나 봐.' },
      { speaker: '최산', text: '빨리 따라오기나 해!' },
    ],
    'walk1-call-2': [
      { speaker: '최산', text: '꿈? 무슨 꿈이길래...' },
      { speaker: '최산', text: '아니다.' },
      { speaker: '최산', text: '너 이렇게 물어보는 거 싫어하지.' },
      { speaker: '최산', text: '가자!' },
    ],
    'walk1-call-3': [
      { speaker: '최산', text: '그렇게 급하진 않았거든...' },
      { speaker: '최산', text: '가자 얼른.' },
    ],
    'walk1-meet3': [
      { speaker: '최산', text: '응.' },
      { speaker: '최산', text: '오늘 뭔가 피곤해보이네?' },
      { speaker: '최산', text: '뭔 일 있었어?' },
    ],
    'walk1-meet3-1': [
      { speaker: '최산', text: '꿈? 무슨 꿈이길래...' },
      { speaker: '최산', text: '아니다.' },
      { speaker: '최산', text: '너 이렇게 물어보는 거 싫어하지.' },
      { speaker: '최산', text: '가자!' },
    ],
    'walk1-meet3-2': [
      { speaker: '최산', text: '가서 매점가자...' },
      { speaker: '최산', text: '에너지 드링크 사야할 것 같아.' },
    ],
    'walk1-meet3-3': [
      { speaker: '최산', text: '...' },
      { speaker: '최산', text: '미친놈...' },
      { speaker: '최산', text: '두고 갈게.' },
    ],
    // 회상의 대사
    'recall-chat': [
      { speaker: '정우영', text: '얘가 이럴 애가 아닌데...', mono: true },
      { speaker: '정우영', text: '내일 집이라도 가봐야겠다.', mono: true },
    ],
    'recall-dawn': [
      { speaker: '정우영', text: '뭐야...' },
      { speaker: '정우영', text: '이 시간에 누가...' },
      { speaker: '???', text: '정우영 씨 되세요?' },
      { speaker: '???', text: '다름이 아니라 최산 학생의 부모님 전화를 아나 해서...' },
      { speaker: '???', text: '최산 학생이 지금 응급실에...' },
    ],
    // 회상에서 돌아온 등굣길, 최산이 나타나기 전
    'walk1-back': [
      { speaker: '정우영', text: '꿈은 아닌데.', mono: true },
      { speaker: '정우영', text: '분명히...', mono: true },
      { speaker: '정우영', text: '산이는 죽었었어.', mono: true },
    ],
    'class1': [ { speaker: '정우영', text: '산이 표정이 안 좋아 보이네...', mono: true } ],
    // 1회차 매점. show: 그 대사에서 바꿔 보일 그림, light: 햇살, sound: 효과음
    'store1': [
      { speaker: '최산', text: '뭐 먹지...' },
      { speaker: '최산', text: '영아, 너는 뭐 먹을 거야?' },
      { speaker: '정우영', text: '넌 뭐 먹고 싶은데?' },
      { speaker: '최산', text: '모르겠어.' },
      { speaker: '최산', text: '네가 골라 줘 봐.' },
      { speaker: '정우영', text: '그러고 보니까 산이가 좋아하는 게 뭐였더라.', mono: true },
    ],
    'store1-cake': [
      { speaker: '최산', text: '헐, 딸기 케이크!', show: 'san-store1-cake', light: 'sun', sound: 'bright' },
      { speaker: '최산', text: '어떻게 알았어?' },
      { speaker: '최산', text: '안 그래도 이거 먹고 싶었는데.' },
      { speaker: '정우영', text: '너 딸기 좋아하잖아.' },
      { speaker: '최산', text: '뭐야 ㅋㅋㅋ' },
      { speaker: '최산', text: '그런 것도 기억해?' },
      { speaker: '정우영', text: '당연하지.' },
    ],
    'store1-icecream': [
      { speaker: '최산', text: '오, 딸기 맛이다!', show: 'san-store1-ice' },
      { speaker: '최산', text: '잘 골랐네, 정우영.', show: 'san-store1-smile' },
      { speaker: '정우영', text: '맛있게 먹어라~' },
    ],
    'store1-strawmilk': [
      { speaker: '최산', text: '딸기우유?', show: 'san-store1-milk' },
      { speaker: '최산', text: '좋지 ㅎㅎ' },
      { speaker: '정우영', text: '하나 더 사 줄까?' },
      { speaker: '최산', text: '됐어 ㅋㅋㅋ 하나면 돼.' },
    ],
    'store1-coffee': [
      { speaker: '최산', text: '어? 달고나 커피?', show: 'san-store1-coffee-start' },
      { speaker: '최산', text: '나 이거 처음 먹어 봐.' },
      { speaker: '최산', text: '잠깐만. 이거 섞어 먹는 거 맞지?', show: 'san-store1-coffee-stir' },
    ],
    'store1-mochi': [
      { speaker: '최산', text: '와, 딸기모찌!', show: 'san-store1-mochi-whole' },
      { speaker: '최산', text: '맛있겠다. 잘 먹을게~' },
      { speaker: '최산', text: '영아, 이거 봐 봐. 딸기 진짜 크다.', show: 'san-store1-mochi-tilt' },
    ],
    'store1-saltbread': [
      { speaker: '최산', text: '오~ 소금빵.', show: 'san-store1-saltbread-bite' },
      { speaker: '최산', text: '나 이런 빵 좋아하는데.' },
      { speaker: '최산', text: '너도 먹을래?' },
    ],
    'store1-bananamilk': [
      { speaker: '최산', text: '오, 바나나우유다.', show: 'san-store1-bananamilk-show' },
      { speaker: '최산', text: '근데 이거 엄청 작다 ㅋㅋㅋ.' },
      { speaker: '최산', text: '금방 다 먹겠는데?' },
    ],
    'store1-other': [
      { speaker: '최산', text: '오, 이거?', show: 'san-store1-other' },
      { speaker: '최산', text: '그래, 이거 먹자.' },
      { speaker: '정우영', text: '맛있겠다.' },
      { speaker: '최산', text: '너도 좀 먹어.' },
    ],
    'store1-after': [
      { speaker: '최산', text: '근데 오늘 무슨 날이야?' },
      { speaker: '최산', text: '아침부터 왜 이렇게 잘해 줘?' },
      { speaker: '정우영', text: '내가 언제는 안 잘해 줬냐?' },
      { speaker: '최산', text: '아 ㅋㅋㅋㅋ' },
      { speaker: '최산', text: '알겠어, 알겠어.' },
    ],
    'store1-last': [
      { speaker: '최산', text: '내일도 오자.' },
      { speaker: '최산', text: '내일은 내가 사 줄게.' },
      { speaker: '정우영', text: '약속했다?' },
      { speaker: '최산', text: '알겠다고 ㅋㅋㅋ' },
    ],

    'end1': 빈칸(5), 'end1-last': 빈칸(2),
    'wake2': 빈칸(5), 'walk2': 빈칸(6), 'walk2-win': 빈칸(4), 'walk2-lose': 빈칸(3), 'hall2': 빈칸(5),
    'condition1-rest': 빈칸(4), 'condition1-ask': 빈칸(4), 'condition1-listen': 빈칸(4), 'condition1-keep': 빈칸(4),
    'plan2': 빈칸(3), 'plan2-after': 빈칸(3), 'store2': 빈칸(4), 'store2-match': 빈칸(4), 'store2-other': 빈칸(3), 'store2-unknown': 빈칸(3),
    'cafe2': 빈칸(6), 'cafe2-a': 빈칸(4), 'cafe2-b': 빈칸(4), 'stroll2': 빈칸(5), 'stroll2-a': 빈칸(3), 'stroll2-b': 빈칸(3),
    'photo2': 빈칸(4), 'photo2-win': 빈칸(3), 'photo2-lose': 빈칸(3), 'promise2': 빈칸(5), 'promise2-a': 빈칸(3), 'promise2-b': 빈칸(3), 'promise2-c': 빈칸(3),
    'end2': 빈칸(5), 'end2-last': 빈칸(2),
    'wake3': 빈칸(5), 'walk3': 빈칸(6), 'walk3-a': 빈칸(3), 'walk3-b': 빈칸(4), 'walk3-c': 빈칸(3),
    'recall3': 빈칸(4), 'recall3-win': 빈칸(4), 'recall3-lose': 빈칸(3), 'spot3': 빈칸(4), 'spot3-win': 빈칸(3), 'spot3-lose': 빈칸(3),
    'diary3': 빈칸(5), 'diary3-a': 빈칸(4), 'diary3-b': 빈칸(4), 'cafe3': 빈칸(6),
    'condition2-rest': 빈칸(4), 'condition2-ask': 빈칸(4), 'condition2-listen': 빈칸(4), 'condition2-keep': 빈칸(4),
    'cafe3-a': 빈칸(4), 'cafe3-b': 빈칸(4), 'cafe3-c': 빈칸(3), 'end3': 빈칸(5), 'end3-last': 빈칸(2), 'end4': 빈칸(5), 'end4-last': 빈칸(2),
    'wake4': 빈칸(5), 'loop5': 빈칸(3), 'loop6': 빈칸(3), 'walk4': 빈칸(6), 'walk4-umbrella': 빈칸(3), 'walk4-win': 빈칸(3), 'walk4-lose': 빈칸(3),
    'talk4': 빈칸(8), 'talk4-a': 빈칸(5), 'talk4-b': 빈칸(5), 'talk4-c': 빈칸(3), 'help4': 빈칸(6), 'help4-a': 빈칸(5), 'help4-b': 빈칸(5), 'help4-c': 빈칸(3),
    'truth4': 빈칸(8), 'truth4-after': 빈칸(6), 'final-love': 빈칸(4), 'final-cheer': 빈칸(4), 'final-hold': 빈칸(3), 'final-secret': 빈칸(4),
    'confide': 빈칸(10),
  });
}
