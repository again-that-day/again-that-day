/* 게임 제목, 문구, 이미지를 바꾸는 곳입니다. 색과 글꼴은 css/tokens.css 에 있습니다. */
window.VN = {
  config: {
    // 두 묶음으로 나누면 PC에서는 한 줄, 모바일에서는 두 줄로 놓입니다.
    title: ['다시,', '그날에'],
    tagline: ['다시 돌아온 하루,', '그리고 지켜야 할 너'],
    copyright: '© 2026. 다시, 그날에 All rights reserved.',

    // action: 화면 이름(go) 또는 창 이름(open)
    menu: [
      { id: 'start',  label: 'START',  go: 'select' },
      { id: 'load',   label: 'LOAD',   open: 'load' },
      { id: 'option', label: 'OPTION', open: 'option' },
      { id: 'review', label: '후기 남기기', open: 'review' },
      { id: 'exit',   label: 'EXIT',   open: 'exit' },
    ],

    // 커튼은 배경과 같은 크기의 투명 이미지입니다. 없으면 '' 로 두세요.
    images: {
      wide: { background: 'assets/images/classroom-pc.webp',     curtain: 'assets/images/curtain-pc.webp' },
      tall: { background: 'assets/images/classroom-mobile.webp', curtain: 'assets/images/curtain-mobile.webp' },
    },

    // 캐릭터 선택 화면. 앞의 인물이 PC 왼쪽, 모바일 위쪽에 놓입니다.
    // tint: 인물 뒤 교실 배경에 덮는 색, next: 고른 뒤 열리는 첫 장면
    characters: [
      { id: 'wooyoung', name: '정우영', en: 'JUNG WOOYOUNG', note: '그의 시점으로 이야기를 시작합니다.', image: 'assets/characters/wooyoung.webp', next: 'wooyoung-01', ratio: '916/1717', tint: 'rgba(178,152,180,.62)' },
      { id: 'san',      name: '최산',   en: 'CHOI SAN',      note: '그의 시점으로 이야기를 시작합니다.', image: 'assets/characters/san.webp', next: 'san-01', ratio: '1536/2048', tint: 'rgba(130,136,174,.62)' },
    ],
    afterSelect: 'prologue',  // next 가 없는 인물이 가는 화면

    saveSlots: 3,

    // 엔딩 목록 (LOAD 창의 '엔딩' 탭)
    // 도달하기 전에는 자물쇠와 이름만 보입니다. VN.endings.unlock('happy') 를 부르면 내용과 배경이 열립니다.
    // focus: 배경 그림에서 보여 줄 위치, tint: 그 위에 덮는 색
    endings: [
      {
        id: 'happy', type: 'HAPPY ENDING', kind: '해피엔딩', name: '내일도, 우리',
        text: '두 사람은 서로의 진심을 이해하고, 앞으로의 시간을 함께하기로 한다.',
        focus: '34% 27%', tint: 'rgba(243,211,225,.18)',
      },
      {
        id: 'normal', type: 'NORMAL ENDING', kind: '노멀엔딩', name: '조금 늦은 대답',
        text: '서로의 이야기를 나누지만 관계에 아직 해결되지 않은 부분이 남아 있다.',
        focus: '45% 53%', tint: 'rgba(169,178,216,.3)',
      },
      {
        id: 'bad', type: 'BAD ENDING', kind: '배드엔딩', name: '닿지 못한 하루',
        text: '두 사람이 이번 회차에는 충분한 이야기를 나누지 못하고 엇갈린다.',
        focus: '78% 84%', tint: 'rgba(52,51,88,.38)',
      },
      {
        id: 'secret', type: 'SECRET ENDING', kind: '시크릿엔딩', name: '다시, 그날에',
        text: '기억을 모두 되찾지 못한 채 다음 회차의 아침으로 돌아간다.',
        focus: '96% 34%', tint: 'rgba(236,230,243,.32)',
      },
    ],
    showAllEndings: false,  // 제작 중 확인용. true 면 모두 열려 보입니다.

    // 게임 안의 대본 쓰기 창. 제작용이라 평소에는 꺼 둡니다. true 로 바꾸면 메뉴에 나타납니다.
    scriptEditor: false,

    // 비어 있는 대사 자리를 화면에 보여 줄지. 대본을 다 채우고 공개할 때 false 로 바꾸면 빈 자리는 건너뜁니다.
    showEmptyLines: true,

    // 배경음악과 주변 소리. 파일을 바꾸거나 '' 로 비울 수 있습니다.
    music: {
      title: 'assets/music/title.mp3',
      day: 'assets/music/day.mp3', dusk: 'assets/music/dusk.mp3', late: 'assets/music/late.mp3', warm: 'assets/music/warm.mp3', dream: 'assets/music/dream.mp3',
      rain: 'assets/music/rain.mp3', wind: 'assets/music/wind.mp3', shop: 'assets/music/shop.mp3',
      lunch: 'assets/music/lunch.mp3', cafeteria: 'assets/music/cafeteria.mp3', lazy: 'assets/music/lazy.mp3', class: 'assets/music/class.mp3', road: 'assets/music/road.mp3',
      evening: 'assets/music/evening.mp3', indoor: 'assets/music/indoor.mp3', hush: 'assets/music/hush.mp3', clock: 'assets/music/clock.mp3',
    },

    // 팬창작 안내 (타이틀 왼쪽 위)
    notice: {
      label: '비공식 팬창작 게임',
      text: ['이 게임은 에이티즈를 모티브로 한 비공식 팬창작물이에요. 공식 콘텐츠가 아니며, 소속사나 아티스트와 관련이 없어요.', '게임 속 사건, 관계, 감정, 결말은 모두 지어낸 이야기예요. 실제 멤버의 사생활이나 경험을 나타내지 않아요.'],
    },

    // 후기 남기기. mail: EmailJS 의 Service ID, Template ID, Public Key(모두 공개돼도 되는 값. 메일 주소와 Private Key 는 절대 적지 않는다), max: 글자 수, wait: 다시 보낼 수 있을 때까지의 초
    review: { mail: { service: 'service_3bkde2q', template: 'template_2i971b5', key: 'P_FDgO8bs8wdmIUsk' }, tag: '#웡낫_다시_그날의_후기', max: 500, wait: 60 },

    // 효과음 파일을 assets/sounds 에 넣고 경로를 적으면 바로 재생됩니다. 예: 'assets/sounds/select.mp3'
    sounds: {
      move: 'assets/sounds/move.mp3',    // 메뉴 위로 옮겨 갈 때
      select: 'assets/sounds/select.mp3',  // 메뉴를 골랐을 때
      close: 'assets/sounds/close.mp3',   // 창을 닫을 때
      message: 'assets/sounds/message.mp3',  // 카카오톡 알림음 (임시 소리. 같은 이름으로 파일만 바꿔도 됩니다)
      key: 'assets/sounds/key.mp3',          // 비밀번호 숫자를 누를 때
      wrong: 'assets/sounds/wrong.mp3',      // 비밀번호가 틀렸을 때
      unlock: 'assets/sounds/unlock.mp3',    // 잠금이 풀릴 때
      step: 'assets/sounds/step.mp3',        // 발걸음
      shutter: 'assets/sounds/shutter.mp3',  // 사진 찍을 때
      keep: 'assets/sounds/keep.mp3',        // 추억을 담을 때
      bubble: 'assets/sounds/bubble.mp3',    // 말풍선이 나타날 때
      ring: 'assets/sounds/ring.mp3',        // 회상 속 전화벨
      'ring-far': 'assets/sounds/ring-far.mp3', // 멀어진 전화벨
      tear: 'assets/sounds/tear.mp3',        // 액정에 눈물이 떨어질 때
      bright: 'assets/sounds/bright.mp3',    // 딸기 케이크를 골랐을 때
      bell: 'assets/sounds/bell.mp3',        // 예비종
      chime: 'assets/sounds/chime.mp3',      // 수업 종료 종
      slide: 'assets/sounds/slide.mp3',      // 지우개가 미끄러질 때
      knock: 'assets/sounds/knock.mp3',      // 지우개가 부딪칠 때
      leaving: 'assets/sounds/leaving.mp3',  // 가방을 챙기고 교실을 나가는 소리
      door: 'assets/sounds/door.mp3',        // 현관문
      bag: 'assets/sounds/bag.mp3',          // 가방을 내려놓을 때
      doorbell: 'assets/sounds/doorbell.mp3', // 초인종
      dial: 'assets/sounds/dial.mp3',        // 전화 신호음
      'steps-away': 'assets/sounds/steps-away.mp3', // 멀어지는 발걸음
      blanket: 'assets/sounds/blanket.mp3',  // 이불이 바스락거리는 소리
      alarm: 'assets/sounds/alarm.mp3',      // 아침 알람
      vibrate: 'assets/sounds/vibrate.mp3',  // 휴대폰 진동
      paper: 'assets/sounds/paper.mp3',      // 쪽지를 펼칠 때
      fold: 'assets/sounds/fold.mp3',        // 쪽지를 접을 때
      pencil: 'assets/sounds/pencil.mp3',    // 연필로 쓸 때
      low: 'assets/sounds/low.mp3',          // 회상에 낮게 깔리는 울림
    },
  },
};

