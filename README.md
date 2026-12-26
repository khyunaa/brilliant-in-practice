# brilliant.in.practice

김현아의 개인 포트폴리오·아카이브 사이트. 빌드 과정이 없는 정적 사이트(HTML·CSS·JS)에 글쓰기용 Vercel 함수(api/)가 붙어 있고, Vercel로 배포합니다.

## 구조

```
index.html          화면 7개의 뼈대 (Home · Work · Work Detail · About · Notes · Note · Write)
favicon.svg         심볼 파비콘
assets/site.css     공통 토큰(색·글자 크기·버튼·탭·헤더·푸터)
assets/pages.css    화면별 스타일
assets/cases.js     작업 상세 페이지 내용 — 작업 이름별(AXIIS · TOKY · flAsk · Nikeypoint · Seongjae’s Sushi · Foodragon), 블록 종류는 파일 맨 위 설명
assets/data.js      콘텐츠 — 작업, 노트, 인터뷰, 활동 이력
assets/site.js      동작 — 화면 이동, 심볼 인트로, 캐러셀, 인터뷰 캡슐, 글쓰기 에디터
```

## 콘텐츠 바꾸기

- 작업·노트·인터뷰·활동 이력은 `assets/data.js`만 고치면 됩니다. 작업 상세(케이스 스터디)는 `assets/cases.js`, 이미지는 `assets/works/<작업>/`. 작업에 `band: false`를 넣으면 Work 페이지에만 보이고 Home의 Selected work 띠에는 안 나옵니다.
- 화면 주소: `#home` `#work` `#about` `#notes` `#write` `#project-01`~ `#note-<글 주소>` `#edit-<글 주소>`, `#contact`(Home 하단 연락 카드로 이동)
- Home 구성(2026.12.13 밤): 하프톤 포털 히어로 → Experience 타임라인 축약판 → Selected work(작업 카드가 한 줄로 계속 흐름, 마우스·포커스에서 멈춤) → What I do → A few sides of me(가챠) → Notes(3편 이상일 때) → Let’s talk → 푸터
- 색: Apple 시스템 회색 체계(어두운 화면은 elevated 배경: 페이지 #1C1C1E → 카드 #2C2C2E → 버튼 · 호버 #3A3A3C, #000000 배경은 쓰지 않음), 포인트 파랑 없음. 색 토큰은 site.css :root(어두움)와 .light(밝음)
- 콘텐츠는 assets/data.js: works(후보 6개 — 연도·역할은 비어 있음), interviews(질문 영어 · 답변 한국어), timeline(시작·끝 월, 분류, home 순서)
- 밝은 구간은 `.light` 클래스가 색 변수를 흰 배경용으로 바꿔요

## 노트 쓰기

- `#write`에서 GitHub(khyunaa)로 로그인해 쓰고 발행합니다. 발행 · 수정 · 삭제는 각각 main 커밋 하나이고, Vercel이 다시 배포하면 공개됩니다.
- 글은 `content/notes.js`(목록) · `content/notes/<주소>.json`(본문) · `content/notes/img/<주소>/`(사진). 손으로 고치지 말고 에디터를 쓰세요. 첫 글이 생기면 Notes가 저절로 열립니다.
- 글은 블록을 쌓아 씁니다. 블록 42종의 규격은 Figma `NOTE` 페이지, 코드는 `assets/blocks.js`(종류 · 그리기 · 검사)와 `pages.css`의 NOTE BLOCKS(PC 900 이상 · 태블릿 600~899 · 그 아래 휴대폰, 글이 놓인 너비 기준). 블록을 더하거나 이름을 바꾸면 `api/notes.js`의 `KINDS`도 함께 고치세요. 블록 이전 글(`body`)은 읽을 때 블록으로 바뀝니다.
- 함수: `api/login` · `callback` · `logout`(로그인), `image`(사진), `notes`(발행 · 수정 · 삭제), `_lib.js`(공통 — 모든 쓰기 권한 확인)
- Vercel 환경 변수: `GITHUB_CLIENT_SECRET` 하나(Client ID는 공개 값이라 `api/_lib.js`에 있음) — 이 저장소에만 설치한 GitHub 앱(Contents: Read and write, 콜백 `https://<도메인>/api/callback`). 도메인을 바꾸면 앱에 콜백 주소를 추가하세요.
- 사이트에서 글이 발행되면 main이 앞서 나가므로, 로컬에서 푸시하기 전에 항상 pull(rebase) 하세요.

## 로컬에서 보기

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## 배포

CSS·JS를 고친 뒤에는 `index.html`에서 해당 파일 주소 끝의 `?v=` 숫자를 새로 바꿔 주세요. 방문자 브라우저에 남은 예전 파일 대신 새 파일을 받게 됩니다.


`main` 브랜치에 푸시하면 Vercel이 자동으로 새로 배포합니다. 빌드 명령과 출력 폴더는 비워 둡니다(Framework: Other).

## 디자인

- Figma: 나만의 사이트_2026.12
- 배경 짙은 남색, UI는 흑백(포인트 색 없음), 콘텐츠 폭 1080 (1440 기준 좌우 180)
- 서체 Pretendard (jsDelivr CDN)

## 하프톤 그라디언트 (assets/halftone.js)

포스터 'From Complexity To Clarity'처럼 행성의 지평선을 R·G·B 망점으로 찍어 그립니다. 점 크기 = 그 자리의 밝기.

- `<canvas class="ht" data-ht="horizon|planet|ring|halo">`를 넣으면 자동으로 그려집니다. WebGL 컨텍스트는 하나만 쓰고, 보이는 캔버스에만 복사합니다.
- `horizon`: 섹션 아래쪽 지평선 (`data-top` 지평선 높이 비율, `data-band` 색 띠 두께, `data-lift` 스크롤하면 떠오름)
- `planet`: 카드 모서리의 작은 행성 / `ring`: 인터뷰 캡슐 둘레 / `halo`: 연락처 심볼 뒤
- 인터랙션: 커서 쪽으로 지평선이 끌려옴, 지나간 자리의 점이 커졌다 돌아옴, 클릭하면 물결, 가만히 두면 천천히 일렁임
- 움직임 줄이기 설정이면 멈춘 그림 한 장만, WebGL이 없으면 CSS 그라디언트로 대체
