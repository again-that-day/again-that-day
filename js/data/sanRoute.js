/* 최산 루트의 문장과 설정. 정우영 루트(wooyoungRoute.js)와는 아무것도 나눠 쓰지 않는다.
   화면에는 여기 적힌 문장이 그대로 나온다. '' 는 아직 정해지지 않은 값이다. */
const sanRoute = {
  scene: 'san-01',          // 화면 이름
  character: 'san',
  label: '최산의 방',

  // 방은 배경으로만 쓴다. 나중에 물건 설명이 필요하면 여기에 적는다.
  roomDescriptions: {},

  // 혼잣말. { speaker, text } 를 더하면 누를 때마다 차례로 나온다.
  characterDialogue: {
    awake: [
      { speaker: '최산', text: '뭐야, 나는 분명 영이 장례식에 있었는데...', mono: true },
    ],
  },

  // 휴대폰. date 가 '' 이면 날짜를 보여 주지 않는다. time 이 '' 이면 지금 시각이 나온다. 예: time: '7:20'
  phone: {
    date: '',
    time: '',
    passcode: '1126',  // 정우영의 생일
    hint: '',          // 틀렸을 때 보여 줄 힌트
    app: '카카오톡',
    contact: '정우영',
  },

  // 주고받는 메시지 원본
  phoneMessages: {
    opening1: { from: 'wooyoung', text: '산아 준비하고 있지?' },
  },

  // 잠금 화면 알림. phoneMessages 의 이름을 적으면 미리보기와 대화방에 같은 문장이 나온다.
  notificationMessages: [
    { sender: '정우영', messages: ['opening1'] },
  ],

  // 답장 선택지. response 는 replyResponses 의 이름과 이어진다.
  replyChoices: [
    { id: 'who',   text: '영이...? 우영아 너 맞아?', response: 'who' },
    { id: 'call',  text: '전화 할 수 있어?',         response: 'call' },
    { id: 'ready', text: '응 준비 하고 있어',        response: 'ready' },
  ],

  // 선택한 뒤 차례로 나오는 말풍선. from: 'san' 은 오른쪽, 'wooyoung' 은 왼쪽
  replyResponses: {
    who: [
      { from: 'san',      text: '영이...? 우영아 너 맞아?' },
      { from: 'wooyoung', text: '뭐야 나 맞지 그럼 누구야 ㅋㅋㅋㅋ 잠 덜 깼네 얘' },
    ],
    call: [
      { from: 'san',      text: '전화 할 수 있어?' },
      { from: 'wooyoung', text: '전화? 왜 아침부터 내 목소리 듣고 싶어서? 나 씻고 있어 지금' },
    ],
    ready: [
      { from: 'san',      text: '응 준비 하고 있어' },
      { from: 'wooyoung', text: '어 알겠어~' },
    ],
  },

  // 방 배경 (공식 이미지). 이 루트에서만 쓴다
  room: {
    image: 'assets/rooms/san-room.webp',
    // 카메라. x, y: 그림에서 바라보는 가운데(0~1), h: 보이는 높이(1이면 그림 전체), roll: 기울기
    ceiling: { x: .478, y: .088, h: .165, roll: -1.2 },
    startle: { x: .478, y: .078, h: .15, roll: 1 },
    // 천장에서 내려오며 차례로 지나는 자리. 마지막이 멈추는 곳이다
    down: {
      wide: [{ x: .47, y: .28, h: .52 }, { x: .48, y: .56, h: .78 }, { x: .5, y: .5, h: .985 }],
      tall: [{ x: .4, y: .28, h: .54 }, { x: .17, y: .52, h: .9 }, { x: .17, y: .5, h: .985 }],
    },
    // 세로 화면은 폭이 좁으므로 방을 한 번 가로질러 보여 준다
    across: { tall: [{ x: .66, y: .5, h: .985 }] },
    phone: { wide: { x: .5, y: .62, h: .8 }, tall: { x: .66, y: .6, h: .86 } },
  },

  images: {
    wallpaper: 'assets/images/san-wallpaper.webp',
    wallpaperTint: 'rgba(112,80,96,.46)',
    // 대화방 얼굴 사진. 원본에서 얼굴이 보이는 부분만 원 안에 보여 준다
    avatar: { src: 'assets/characters/wooyoung.webp', size: '191% auto', at: '26% 4%' },
  },

  next: '',  // 다음 장면의 화면 이름
};
