/* Site content (English-first, per the planning page). Projects marked candidate are not final — confirm what can be shown. */
window.BIP = (() => {
  const pad = n => String(n).padStart(2, '0');
  const CAT = { product: 'Product Design', uxui: 'UX/UI Design', research: 'Design Research' };
  /* 12.18 53차: field names and tags stay in English on cards and the detail kicker (user), though the project text is Korean */
  const CAT_ORDER = ['product', 'uxui', 'research'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${MON[m - 1]} ${d}, ${y}`; };

  /* projects — candidates from the planning page (decision ②). year/role/team stay empty until confirmed.
     The detail page draws only what is filled in (site.js renderProject): timeline · team · role · tools, did, links, cover, glance, cs. */
  const works = [
    { name: 'BOLT', cat: 'product', line: '대동물 수의사를 위한 차량 탑재형 현장 진료 시스템', tags: ['Robotics', 'Team'], year: '2026', thumb: 'bolt.jpg', selected: true },
    { name: 'AXIIS', cat: 'product', line: 'VR 조작 인터페이스를 갖춘 원격 협업 로봇', tags: ['Robotics'], year: '', selected: true, thumb: 'axiis.jpg' },
    { name: 'TOKY', cat: 'uxui', line: '고려대-연세대 정기전 승부예측 서비스', tags: ['Team'], year: '2023–2025', selected: true, thumb: 'toky.jpg',
      links: [['인스타그램', 'https://www.instagram.com/official.toky/']] },
    { name: 'flAsk', cat: 'uxui', line: 'SKY 대학생 커뮤니티 앱', tags: [], year: '', thumb: 'flask.jpg' },
    { name: 'Repicka', cat: 'uxui', line: '고려대 레플리카 유니폼을 사고 빌리는 중고거래 플랫폼', tags: ['Team'], year: '2025', thumb: 'repicka.jpg' },
    { name: 'VERi', cat: 'uxui', line: '모은 문장을 독서카드로 만드는 독서 앱', tags: ['Team'], year: '2025', thumb: 'veri.jpg' },
    /* 12.15 — Prometheus AI club team projects, kept at the end of the list. mini → a MINI PROJECT chip on the thumbnail.
       band: false keeps Nikeypoint and Foodragon out of the Home band; 성재네 초밥집 (Seongjae’s Sushi until 50차) is in it. */
    { name: 'Nikeypoint', cat: 'uxui', line: '정답 데이터 기반 러닝 자세 분석 서비스', tags: ['AI', 'Team'], year: '2024', thumb: 'nikeypoint.jpg', mini: true, band: false },
    { name: '성재네 초밥집', cat: 'product', line: '강화학습 에이전트와 대결하는 3D 턴제 게임', tags: ['AI', '3D', 'Team'], year: '2024', thumb: 'sushi.jpg', mini: true },
    { name: 'Foodragon', cat: 'uxui', line: '다음 식사로 균형을 맞추는 음식 궁합 서비스', tags: ['AI', 'Team'], year: '2024', thumb: 'foodragon.jpg', mini: true, band: false }
  ].map((w, i) => ({ timeline: '', team: '', role: '', tools: '', ...w, ...((window.BIP_CASES || {})[w.name] || {}), id: pad(i + 1),
    x: [22, 70, 34, 80, 18, 52, 60, 44, 26][i] + '%', y: [86, 20, 70, 90, 30, 54, 78, 40, 62][i] + '%' }));  /* 12.15: detail content comes from cases.js by name */
  const meta = w => [CAT[w.cat], w.year, ...w.tags].filter(Boolean).join(' · ');

  /* notes — placeholders until real notes exist (body language: decision ⑪) */
  const TYPES = ['Study note', 'Essay', 'Process'];
  const topics = ['Typography', 'UX', 'AI'];
  const notes = [
    ['Essay', 'Typography', 'Title of the latest note', '2026-12-12', 5],
    ['Study note', 'Typography', 'Note title — one thing I learned, in a sentence', '2026-12-08', 5],
    ['Essay', 'UX', 'Note title — one thought, in a sentence', '2026-11-24', 4],
    ['Process', 'AI', 'Note title — one thing I made, and how', '2026-11-10', 6]
  ].map(([type, topic, title, date, min], i) => ({ id: pad(i + 1), type, topic, title, date, when: fmtDate(date), min,
    sum: 'A two- or three-sentence summary — what I learned, and what changed.',
    x: (20 + (i * 37) % 60) + '%', y: (15 + (i * 53) % 70) + '%' }));

  /* interview — questions in English, answers in the original Korean with spelling fixed (decision ⑪) */
  const interviews = [
    { k: 'Thought', ko: '', q: 'What thought has stayed with me the longest lately?', a: [
      '세상에서 저의 쓰임새가 어떻게 될지를 자주 생각합니다. 모두에게 쓸모 있는 사람이 될 필요는 당연히 없겠죠. 하지만 필요한 사람에게 기쁨을 주는 사람이 되고 싶어요. 그러기 위해서 어떤 것을 갖춰야 하고 버려야 할지를 되짚고 계획하는 데에 많은 시간을 씁니다.'] },
    { k: 'Habit', ko: '', q: 'What do I keep doing even though no one asked me to?', a: [
      '저는 남을 살피는 일을 습관적으로 해요. 쉽게 말하자면 눈치를 본다는 말일 수도 있고, 예민하다는 뜻일수도 있다고 생각합니다. 저랑 관계가 깊지 않은 사람들은 그렇다고 생각하지 않겠지만, 저는 다른 사람들이 지금 어떻게 느끼는지를 자주 신경써요. 웬만하면 저와 함께하는 시간이 꽤 즐겁기를 바라는 마음에서 나오지 않나 싶습니다.',
      '이 점이 제게 큰 장점이 될 때도 있고 스트레스를 줄 때도 있지만 디자이너로서 강점으로 발전시켜나갈 수 있다고 생각해서 이 습관을 지속하고 싶어요. 남의 눈치 보며 살 필요 없는 나이가 되었다고 느낄 때까지도요.'] },
    { k: 'Root', ko: '', q: 'What’s still the same between the child I was and who I am now?', a: [
      '매일 상상의 나래를 펼치는 시간이 꼭 필요하다는 점, 그리고 햇볕 받는 걸 좋아한다는 점 이 두 가지라고 생각합니다. 초등학교 시절의 저는 학교를 다녀오면 남는 시간이 되게 많았어요. 맞벌이인 부모님은 늦게 들어오시고, 언니와 남동생은 학년이 달라서 하교 시간이나 하원 시간이 꽤 차이가 났었어요.',
      '그럴 때면 저는 밖에 나가서 사람이 없는 곳에 혼자 앉아 햇볕 쬐는 걸 좋아했어요. 그리고 돌멩이나 나뭇잎, 새 깃털 같은 걸 주워 모으면서 학교에서 봤던 만화책이나 소설책의 줄거리를 생각하고는 했습니다. 한여름에 땀을 뻘뻘 흘려도 밖에서 혼자만의 시간을 보내고 있을 때면 안정감을 느꼈어요.',
      '지금도 바쁜 하루를 보내고 나면 혼자서 생각할 시간이 늘 필요해요. 또, 버스를 타거나 카페를 갈 때도 햇볕이 드는 자리를 가장 좋아합니다.'] },
    { k: 'Real', ko: '', q: 'Where do people tend to misread me, and how is the real me different?', a: [
      '저를 되게 꼼꼼하다고 생각하는 사람들이 꽤 있어요. 하지만 저는 스스로 되게 덤벙대는 편이라고 생각해요. 그런 실수들을 하지 않기 위해서 여러 가지 장치들을 만들어서 노력할 뿐입니다.',
      '그래서 누가 저한테 어떤 일을 리마인드 해달라고 부탁하거나, 무슨 물건을 가져와달라고 하면 저는 그걸 해낼 때까지 신경이 아주 곤두서 있어요. 곧 끝내고 나면 바로 풀어지지만요. 아무튼 저는 천성이 꼼꼼한 사람은 아니고 그저 노력할 뿐입니다.'] },
    { k: 'Me', ko: '', q: 'When do I feel most like myself?', a: [
      '뱉은 말을 지키려고 노력할 때. 저는 스스로를 속이거나 믿지 못하는 걸 못 견뎌요. 다른 사람 또는 스스로와 약속되어 있는 일들을 꼭 지켜야 하고, 그걸 해냈을 때 자신에 대한 신뢰가 커지는 걸 느낍니다.',
      '지금까지 제가 아는 ‘나’는 스스로를 사랑하고 믿는 사람이에요. 그래서 뱉은 말을 지키고 나와 다른 사람의 약속을 지키려고 노력하는 나를 볼 때면, 내가 제대로 행동하고 있구나 라는 확신이 생겨요.'] },
    { k: 'Grow', ko: '', q: 'What is slowly growing in my life right now?', a: [
      '여유입니다. 제가 목표하는 방향성이기도 한데, 저는 여유 있는 어른이 되고 싶어요. 여유라고 하면 사람마다 느껴지는 어감이 다르겠지만, 저는 마음의 여유를 키워가기 위해서 노력하고 있어요. 다른 사람을 배려할 수 있는 마음을 가지고 삶을 행복하게 살기 위해서는 여유가 꼭 필요하다고 생각합니다.',
      '지금보다 훨씬 어렸을 때의 저는 정해진 규칙을 잘 따르는 아이였고 그만큼 경험도 적고 남을 잘 돌아봐주지 않았어요. 지금은 경험의 폭을 늘려가면서, 다른 사람을 이해하고 스스로를 더 생각해주는 여유가 생겨나가고 있다고 생각합니다. 물론 아직 갈 길이 멀지만, 그만큼 지금보다 훨씬 더 좋은 사람이 될 여지가 많이 남았다고 생각하면 마음이 좋아집니다.'] }
  ];

  /* Self (57차) — pieces made to introduce myself. Each one is a card in the Home stack (newest last — it comes in from the right
     and covers the earlier ones) and a section on the Self page with the id self-<key>. vis = what the card's right half draws */
  const selfs = [
    { key: 'interview', label: 'Interview · Sep 2026', title: 'Self Interview',
      sum: 'Six short questions I asked myself, from habits to what I’m growing into. Draw a ball from the capsule to open one.',
      tags: interviews.map(iv => iv.k), vis: 'capsule', count: '6 stories' }
  ];

  /* experience timeline — months as [year, month]; end null = present */
  const TL_CATS = [['work', 'Work & Research'], ['gov', 'Student Leadership'], ['club', 'Clubs & Societies'], ['prog', 'Programs']];
  /* links: [kind, url, icon, label] — kind is web | ig | fb | news | yt; icon = file in assets/icons (ig, fb use their own);
     label overrides the kind's name. Shown under the row when it's hovered, open in a new tab */
  const timeline = [
    { org: 'KUSPA · Arts & Culture Planning Club', role: 'Design Team Lead (27th)', s: [2021, 8], e: [2022, 6], cat: 'club',
      links: [['fb', 'https://www.facebook.com/kuspa1223/']] },
    { org: 'DEKHAUS · Exhibition Planning Club', role: 'President (1st–2nd)', s: [2022, 9], e: [2023, 6], cat: 'club',
      links: [['web', 'https://and.korea.ac.kr/kuand/reference/gallery2.do', 'ku']] },
    { org: 'Design School Student Council, KU (33rd)', role: 'President, Emergency Committee Chair', s: [2022, 9], e: [2023, 12], cat: 'gov',
      links: [['ig', 'https://www.instagram.com/koreauniv_artndesign/']] },
    { org: 'DevKor · KU Software Development Society', role: 'UX/UI Designer, Vice President', s: [2022, 9], e: [2026, 2], cat: 'club', home: true,
      desc: 'Guided product direction across developers, planners, and designers.', rel: [['TOKY', '#project-03'], ['Repicka', '#project-05']],
      links: [['web', 'https://devkor.club/', 'devkor'], ['ig', 'https://www.instagram.com/devkor.ku/']] },
    { org: 'Design Innovation Center, KU', role: 'Student Intern — KU brand UI', s: [2022, 12], e: [2023, 3], cat: 'work', home: true,
      links: [['web', 'https://give.korea.ac.kr/give/802/subview.do', 'ku']] },
    { org: 'Central Steering Committee, KU (54th)', role: 'Member, Budget & Election Committees', s: [2022, 12], e: [2023, 12], cat: 'gov',
      links: [['ig', 'https://www.instagram.com/ku_studentunion/']] },
    { org: 'Metric Studio', role: 'Brand Designer', s: [2023, 8], e: [2023, 12], cat: 'work', home: true, links: [] },
    { org: 'LG Crew (4th)', role: 'Life insights for LG Electronics', s: [2024, 3], e: [2024, 9], cat: 'prog', home: true,
      links: [['news', 'https://www.lge.co.kr/story/newsroom/226701', 'lg'], ['ig', 'https://www.instagram.com/lgcrew_official/'], ['yt', 'https://www.youtube.com/@life_soft_research', 'youtube', 'LSR YouTube']] },
    { org: '9oormthon UNIV (4th)', role: 'KU Lead · Seoul Northwest Lead', s: [2025, 3], e: [2025, 9], cat: 'prog',
      links: [['web', 'https://9oormthon.university/', 'goorm'], ['ig', 'https://www.instagram.com/9oormthonuniv.official/']] },
    { org: 'Korea Consumer Forum, Team White (28th)', role: 'Member', s: [2025, 3], e: [2025, 9], cat: 'prog',
      links: [['web', 'https://ateamwhite.kcforum.co.kr/', 'teamwhite'], ['ig', 'https://www.instagram.com/ateamwhite/']] },
    { org: 'Prometheus · Intercollegiate AI Club', role: 'UX/UI & Content Designer (7th)', s: [2025, 4], e: [2026, 7], cat: 'club', home: true,
      links: [['web', 'https://prometheus-ai.net/', 'prometheus']] },
    { org: 'DAO SOLUTION', role: 'Product Designer', s: [2025, 9], e: [2026, 12], cat: 'work', home: true,
      links: [['web', 'https://daosolution.io/']] },
    { org: 'Intelligent Blockchain Engineering Lab, KU', role: 'Undergraduate Researcher (Design)', s: [2025, 10], e: null, cat: 'work', home: true,
      links: [['web', 'https://ibel.korea.ac.kr/', 'ku']] },
    { org: 'Graduation Exhibition Committee, KU', role: 'Chair (Design)', s: [2026, 3], e: [2026, 12], cat: 'gov',
      links: [['web', 'http://kiid.korea.ac.kr/', 'ku']] },
    { org: 'Phi Institute of Design', role: 'Learner (1st)', s: [2026, 8], e: null, cat: 'prog', home: true,
      links: [['web', 'https://phi.design/'], ['ig', 'https://www.instagram.com/phi.instituteofdesign/'], ['yt', 'https://www.youtube.com/channel/UCg977JsEXEGyA7WBtgFIbSA', 'youtube']] }
  ];
  /* Around the web (About) — Notion-style bookmarks: articles and pages from my activities, in display order.
     t = page title · d = the page's own preview text (og/meta description or lead, '…' where it is cut; '' when it repeats the title) · u = address · ic = assets/icons/<ic>.png (default web)
     act = which activity (add ' · Quoted' when the page names me) · img = the page's og:image (optional — hidden if it fails to load) */
  const press = [
    { t: "“그라운드220에서 ‘모각공’하면 어때요?” LG전자 만난 ‘평균 나이 스물셋’ LG크루의 제안", d: "LG전자(대표이사 조주완)가 Z세대와 소통하며 차별화된 미래 고객경험을 찾기 위해 운영하는 LG크루 4기 활동을 종료했다.", u: "https://www.lge.co.kr/story/newsroom/226701", ic: "lg", act: "LG Crew · Quoted", img: "https://static.lge.co.kr/newsroom/uploads/2024/08/1lg-11.jpg" },
    { t: "LG전자 만난 ‘평균 나이 스물셋’ LG크루의 제안", d: "■ LG전자 고객 연구 프로젝트 참여…Z세대의 참신한 시각 선사 □ 6개월 간 LG전자 CX센터 연구원들과 협업…Z세대 인사이트 전해…", u: "https://www.lg.co.kr/media/release/28052", ic: "lg", act: "LG Crew · Quoted", img: "https://www.lg.co.kr/media/images/57509" },
    { t: "LG전자, Z세대 소통 프로젝트 'LG크루' 4기 활동 종료", d: "LG전자(대표이사 조주완)가 Z세대와 소통하며 차별화된 미래 고객경험을 찾기 위해 운영하는 LG크루 4기 활동을 종료했다고 28일 밝혔습니다…", u: "https://www.paxetv.com/news/articleView.html?idxno=210975", act: "LG Crew · Quoted", img: "https://www.paxetv.com/news/thumbnail/202408/210975_188673_518_v150.jpg" },
    { t: "건축·디조(디자인조형학부), 실습 지원 부족에 아우성", d: "본교 건축학과와 디자인조형학부의 학생들은 실습수업서 과제를 만들고 과제전과 졸업전시회에서 결과물을 평가받는다…", u: "https://www.kunews.ac.kr/news/articleView.html?idxno=40508", ic: "ku", act: "Design School Student Council · Quoted" },
    { t: "집 덕후들의 커뮤니티 ‘라이프집’ 절반이 Z세대라고? 소통에 진심인 LG전자, Z세대에게 제대로 통했다!", d: "소통에 진심인 LG전자의 YG(Young Generation) 고객 맞춤 소통 전략이 Z세대의 마음을 적중했습니다!…", u: "https://www.lge.co.kr/story/newsroom/226757", ic: "lg", act: "LG Crew", img: "https://static.lge.co.kr/newsroom/uploads/2024/09/lifezip3.jpg" },
    { t: "Z세대 인사이트 듣는 LG전자…'LG크루' 4기 활동 종료", d: "LG전자가 Z세대와 소통하는 'LG크루' 4기 활동을 종료했다고 28일 밝혔다.", u: "https://view.asiae.co.kr/article/2024082808491017601", act: "LG Crew", img: "https://cphoto.asiae.co.kr/listimglink/1/2024082808481498843_1724802494.jpg" },
    { t: "LG전자, LG크루 4기 아이디어 발표회 개최...\"Z세대 인사이트로 혁신\"", d: "[디지털투데이 석대건 기자] LG전자가 LG크루 4기 활동을 종료했다고 28일 밝혔다…", u: "https://www.digitaltoday.co.kr/news/articleView.html?idxno=531264", act: "LG Crew", img: "https://cdn.digitaltoday.co.kr/news/photo/202408/531264_496019_4318.jpg" },
    { t: "LG전자, Z세대 소통 프로젝트 'LG크루' 4기 활동 종료", d: "LG전자가 Z세대와 소통하며 차별화된 미래 고객경험을 찾기 위해 운영하는 LG크루 4기 활동을 종료했다고 28일 밝혔다.LG크루는 지난 27일 …", u: "https://www.cnet.co.kr/view/?no=20240828102429", act: "LG Crew", img: "https://image.cnet.co.kr/2024/08/28/a13aec1bf7f46300e9e3cc9b82259a70-770xAAA.jpg" },
    { t: "LG전자, Z세대의 참신한 통찰·시각 통해 미래 고객 경험 혁신한다", d: "LG크루 4기가 8월 27일 서울 영등포구에 위치한 LG전자의 복합 문화 공간 ‘그라운드220’에서 열린 최종 발표회 ‘스물셋(평균 나이)에 만난 LG전자’에서 기념촬영을 하고 있…", u: "https://ceoscoredaily.com/page/view/2024082814355926407", act: "LG Crew", img: "https://ceoscoredaily.com/photos/2024/08/28/2024082814350538839_l.jpg" },
    { t: "LG전자, Z세대 체험단 'LG크루' 성료", d: "|스마트투데이=이주영 기자| LG전자(대표 조주완)는 Z세대와 소통하며 차별화된 미래 고객경험을 찾기 위해 운영하는 LG크루 4기 활동을 종료했다고 28일 밝혔다…", u: "https://www.smarttoday.co.kr/ko-kr/articles/58407", act: "LG Crew", img: "https://cdn.www.smarttoday.co.kr/w1200/q100/f_jpg/article-images/202408/58407_52023_1846.jpg" },
    { t: "LG전자, LG크루 4기 활동 종료…여러 영역서 다양한 의견 제시", d: "(조세금융신문=김필주 기자) LG전자가 LG크루 4기 활동을 종료했다고 28일 밝혔다…", u: "https://www.tfmedia.co.kr/mobile/article.html?no=168556", act: "LG Crew", img: "https://www.tfmedia.co.kr/data/photos/20240835/art_17248301034717_982a00.jpg" },
    { t: "“Z세대 눈으로 미래 그린다”…LG전자, ‘LG크루’ 4기 출범", d: "LG전자(대표이사 조주완)가 올해도 ‘LG크루’와 함께 Z세대 관점의 차별화된 고객경험 찾기에 나선다…", u: "https://www.lge.co.kr/story/newsroom/222184", ic: "lg", act: "LG Crew", img: "https://static.lge.co.kr/newsroom/uploads/2024/03/1-1lg-3.jpg" },
    { t: "\"Z세대 눈으로 미래 그린다\"… LG전자, 'LG크루' 4기 출범", d: "■ Z세대 관점의 차별화된 고객경험 찾기 나서□ 27:1 경쟁률 뚫고 Z세대 20명 모여…12일 ‘그라운드220’에서 발대식…", u: "https://lg.co.kr/media/release/27443", ic: "lg", act: "LG Crew", img: "https://www.lg.co.kr/media/images/55302" },
    { t: "LG전자 'LG크루 4기' 출범...Z세대 관점에서 고객경험 찾는다", d: "LG전자가 ‘LG크루’와 함께 Z세대 관점의 차별화된 고객경험 찾기에 나선다…", u: "https://zdnet.co.kr/view/?no=20240314092104", act: "LG Crew", img: "https://image.zdnet.co.kr/2024/03/14/9e7d19ec63aefa4b23398e1f06e02569.jpg" },
    { t: "\"Z세대와 소통 나선다\"…LG전자, 'LG크루' 4기 출범", d: "▲권혁진 LG전자 CX센터 LSR고객연구소장 상무(오른쪽에서 세번째)가 12일 서울 영등포구 '그라운드220'에서 열리는 LG크루 4기 발대식에 앞서 LG크루…", u: "https://www.etoday.co.kr/news/view/2340092", act: "LG Crew", img: "https://img.etoday.co.kr/pto_db/2024/03/20240314090238_1999055_1200_800.jpg" },
    { t: "\"Z세대 눈으로 미래 그린다\"…LG전자 'LG크루' 4기 출범", d: "LG전자는지난12일서울영등포구양평동 그라운드220에서LG크루4기발대식을열었다고 14일 밝혔다.이날 발대식에는 27대1의경쟁률을뚫고선발된LG크루20명과LSR(Lif…", u: "https://www.ajunews.com/view/20240314093115096", act: "LG Crew", img: "https://image.ajunews.com/content/image/2024/03/14/20240314094341670107.jpg" },
    { t: "\"Z세대 눈으로 미래 그린다\"…‘LG크루’ 4기 출범", d: "LG전자가 올해도 ‘LG크루’와 함께 Z세대 관점의 차별화된 고객경험 찾기에 나선다…", u: "https://www.g-enews.com/article/Industry/2024/03/2024031414072685826ed0c62d49_1", act: "LG Crew", img: "https://nimage.g-enews.com/phpwas/restmb_allidxmake.php?idx=5&simg=20240314095348015086ed0c62d49210113351.jpg" },
    { t: "토스가 만든 ‘파이(Phi) 디자인 스쿨’ 정식 개소, 첫 공식 프로그램 수강생 모집", d: "토스(운영사 비바리퍼블리카, 대표 이승건)의 디자인 교육 자회사 ‘파이 인스티튜트 오브 디자인(Phi Institute of Design, 이하 파이 디자인 스쿨)’이 2026년 첫 번째 공식 프로그램인 ‘프리코스(Pre-Course)’를 공개하고…", u: "https://toss.im/tossfeed/article/46885", act: "Phi Institute of Design" },
    { t: "고려대 블록체인연구소, 인젝티브와 파트너십…RWA 가능성 연구", d: "인젝티브 네트워크 밸리데이터로 참여 고려대학교 블록체인연구소가 글로벌 블록체인 네트워크 인젝티브(Injective)와 파트너십을 체결했다고 12일 밝혔다. 인호(왼쪽) 고려대학교…", u: "https://www.heraldk.com/article/2026011220000005163", ic: "ku", act: "Intelligent Blockchain Engineering Lab", img: "https://wimg.heraldcorp.com/news/cms/2026/01/13/news-p.v1.20260112.1012f4fdbf424ac38c7d8f843a425c0f_P1.png" },
    { t: "사계절 구름과 함께 - 9oormthonUNIV", d: "사계절 구름과 함께, 구름톤 유니브", u: "https://9oormthon.university/", ic: "goorm", act: "9oormthon UNIV", img: "https://velog.velcdn.com/images/seochan99/post/22e22c59-3cfd-46d5-915e-73c1417a8f43/image.png" },
    { t: "대학생 인공지능 단체 프로메테우스", d: "", u: "https://prometheus-ai.net/", ic: "prometheus", act: "Prometheus" },
    { t: "DAO SOLUTION — Invisible Data, Visible Assets.", d: "다오솔루션은 보이지 않는 데이터를 보이는 자산으로, 금융과 산업의 경계를 허무는 기술로 새로운 부를 창출합니다.", u: "https://daosolution.io/", act: "DAO SOLUTION" },
    { t: "IBEL | Korea University", d: "Korea University Intelligent Blockchain Engineering Lab | IBEL · 고려대학교 지능형 블록체인 공학 연구실", u: "https://ibel.korea.ac.kr/", ic: "ku", act: "Intelligent Blockchain Engineering Lab", img: "https://static.wixstatic.com/media/4e338c_c01dc4ad86234872828efb2cda3b90a3%7Emv2.png/v1/fit/w_2500,h_1330,al_c/4e338c_c01dc4ad86234872828efb2cda3b90a3%7Emv2.png" },
    { t: "파이 디자인 스쿨 | Phi Institute of Design", d: "기술이 아닌 사고방식을 학습하는 디자인 스쿨", u: "https://phi.design/", act: "Phi Institute of Design", img: "https://phi.design/img/phi/meta-og-tag.png?v=2" }
  ];
  /* oldest start first; same start → the one that ended first */
  const mo = d => d ? d[0] * 12 + d[1] : 1e9;
  timeline.sort((a, b) => mo(a.s) - mo(b.s) || mo(a.e) - mo(b.e));
  const period = t => {
    const f = ([y, m]) => `${MON[m - 1]} ${y}`;
    if (!t.e) return `${f(t.s)} – Present`;
    return t.s[0] === t.e[0] ? `${MON[t.s[1] - 1]} – ${MON[t.e[1] - 1]} ${t.e[0]}` : `${f(t.s)} – ${f(t.e)}`;
  };

  return { pad, CAT, CAT_ORDER, meta, works, notes, TYPES, topics, interviews, selfs, timeline, press, TL_CATS, period, fmtDate, ivDate: 'Sep 20, 2026' };
})();
