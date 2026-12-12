# brilliant.in.practice

김현아의 개인 포트폴리오·아카이브 사이트. 빌드 과정이 없는 정적 사이트(HTML·CSS·JS)이고, Vercel로 배포합니다.

## 구조

```
index.html          화면 7개의 뼈대 (Home · Work · Work Detail · About · Notes · Note · Write)
favicon.svg         심볼 파비콘
assets/site.css     공통 토큰(색·글자 크기·버튼·탭·헤더·푸터)
assets/pages.css    화면별 스타일
assets/data.js      콘텐츠 — 작업, 노트, 인터뷰, 활동 이력
assets/site.js      동작 — 화면 이동, 심볼 인트로, 캐러셀, 인터뷰 캡슐, 글쓰기 에디터
```

## 콘텐츠 바꾸기

- 작업·노트·인터뷰·활동 이력은 `assets/data.js`만 고치면 됩니다.
- 작업 12개와 노트 18개는 아직 자리 표시 내용입니다.
- 화면 주소: `#home` `#work` `#about` `#notes` `#write` `#project-01`~`12` `#note-01`~`18`

## 로컬에서 보기

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## 배포

`main` 브랜치에 푸시하면 Vercel이 자동으로 새로 배포합니다. 빌드 명령과 출력 폴더는 비워 둡니다(Framework: Other).

## 디자인

- Figma: 나만의 사이트_2026.12 → `03 Toss v3`
- 배경 짙은 남색, 빛 그라디언트는 크림 #FDDEA7 · 호박 #F2B86A · 번트 오렌지 #D0600A · 적갈색 #7A1C02 · 회청색 #ACBCB2, 포인트 하늘색 #5CCBFF
- 서체 Pretendard (jsDelivr CDN)
