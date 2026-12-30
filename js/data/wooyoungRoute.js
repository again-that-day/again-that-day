/* 정우영 루트의 문장과 설정. 최산 루트(sanRoute.js)와는 아무것도 나눠 쓰지 않는다.
   화면에는 여기 적힌 문장이 그대로 나온다. '' 는 아직 정해지지 않은 값이다. */
const wooyoungRoute = {
  scene: 'wooyoung-01',     // 화면 이름
  character: 'wooyoung',
  label: '정우영의 방',

  // 방은 배경으로만 쓴다. 나중에 물건 설명이 필요하면 여기에 적는다.
  roomDescriptions: {},

  // 혼잣말. { speaker, text } 를 더하면 누를 때마다 차례로 나온다.
  characterDialogue: {
    awake: [
      { speaker: '정우영', text: '뭐야, 난 분명 산이 장례식이었는데...', mono: true },
    ],
  },

  // 휴대폰. date 가 '' 이면 날짜를 보여 주지 않는다. time 이 '' 이면 지금 시각이 나온다. 예: time: '7:20'
  phone: {
    date: '',
    time: '7:20',      // 본편의 아침 시간과 같게
    passcode: '0710',  // 최산의 생일
    hint: '',          // 힌트는 쓰지 않기로 함
    app: '카카오톡',
    contact: '산이',   // 정우영이 저장해 둔 이름
  },

  // 주고받는 메시지 원본
  phoneMessages: {
    opening1: { from: 'san', text: '영아' },
    opening2: { from: 'san', text: '오늘은 몇 시에 나올 거야' },
  },

  // 잠금 화면 알림. phoneMessages 의 이름을 적으면 미리보기와 대화방에 같은 문장이 나온다.
  notificationMessages: [
    { sender: '산이', messages: ['opening1', 'opening2'] },
  ],

  // 답장 선택지. response 는 replyResponses 의 이름과 이어진다.
  replyChoices: [
    { id: 'who',  text: '뭐야, 최산...? 산아 너 맞아?', response: 'who' },
    { id: 'call', text: '전화할 수 있어?',              response: 'call' },
    { id: 'meet', text: '8시 30분에 만나자',             response: 'meet' },
  ],

  // 선택한 뒤 차례로 나오는 말풍선. from: 'wooyoung' 은 오른쪽, 'san' 은 왼쪽
  replyResponses: {
    who: [
      { from: 'wooyoung', text: '뭐야, 최산...? 산아 너 맞아?' },
      { from: 'san',      text: '?? 나 맞지... 뭐야 꿈 꿨어?' },
    ],
    call: [
      { from: 'wooyoung', text: '전화할 수 있어?' },
      { from: 'san',      text: '전화? 나 지금 씻어야 되는데... 왜?' },
    ],
    meet: [
      { from: 'wooyoung', text: '8시 30분에 만나자' },
      { from: 'san',      text: '응 그때 만나자.' },
    ],
  },

  // 방 배경 (공식 이미지). 이 루트에서만 쓴다
  room: {
    image: 'assets/rooms/wooyoung-room.webp',
    // 카메라. x, y: 그림에서 바라보는 가운데(0~1), h: 보이는 높이(1이면 그림 전체), roll: 기울기
    ceiling: { x: .552, y: .069, h: .134, roll: 1.2 },
    startle: { x: .552, y: .063, h: .122, roll: -1 },
    // 기상할 때는 천장과 벽, 창문 윗부분이 함께 보이는 넓은 구도를 쓴다.
    wakeCeiling: { x: .55, y: .24, h: .48 },
    // 천장에서 내려오며 차례로 지나는 자리. 마지막이 멈추는 곳이다
    down: {
      wide: [{ x: .54, y: .31, h: .58 }, { x: .52, y: .56, h: .78 }, { x: .5, y: .5, h: .985 }],
      tall: [{ x: .62, y: .31, h: .58 }, { x: .84, y: .52, h: .9 }, { x: .84, y: .5, h: .985 }],
    },
    // 세로 화면은 폭이 좁으므로 방을 한 번 가로질러 보여 준다
    across: { tall: [{ x: .37, y: .5, h: .985 }] },
    phone: { wide: { x: .5, y: .62, h: .8 }, tall: { x: .37, y: .6, h: .86 } },
  },

  images: {
    wallpaper: 'assets/images/classroom-mobile.webp',
    wallpaperTint: 'rgba(75,74,120,.34)',
    // 대화방 프로필 사진. 사용자가 준 원본 그대로 쓴다
    avatar: { src: 'assets/characters/san-profile.jpg', size: 'cover', at: '50% 50%' },
  },

  next: '',  // 다음 장면의 화면 이름
};
