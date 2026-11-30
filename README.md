# Billionaire Office

에이디랩 운영용 모바일 현황판. 채널별 초안·임시저장·일정·체크 항목을 한 화면에서 본다.
GitHub Pages로 서빙되며, 홈 화면에 추가하면 앱처럼 열린다.

- 주소: https://billionaire0721.github.io/billionaire-office/
- 상단의 `LIVE` 배지를 누르면 `data.json`을 다시 읽는다.

## 파일

| 파일 | 역할 |
| --- | --- |
| `index.html` | 화면 구조 |
| `styles.css` | 디자인 (크림 배경 `#F7F4EE`, 카드 파스텔) |
| `app.js` | `data.json` fetch · 렌더 · 탭 · 바텀시트 · 체크 저장 |
| `data.json` | **모든 수치와 문구. 이 파일만 고치면 화면이 바뀐다** |
| `manifest.json` | PWA 설정 |
| `assets/hero.png` | 히어로 일러스트 (webp/jpg 최적화본도 함께) |
| `assets/icon-*.png` | 앱 아이콘 |

## data.json 갱신 방법

`updatedAt`을 현재 시각(ISO 8601, `+09:00`)으로 바꾸고 아래 배열을 고친다.
값을 지우면 화면에서도 사라진다. 스키마를 바꾸지 않아도 되는 범위에서만 문구를 수정한다.

```jsonc
{
  "app":     { "title": "Billionaire Office", "name": "빌리어네어", "briefing": "히어로 말풍선 한 줄" },
  "updatedAt": "2026-11-30T16:35:00+09:00",   // 헤더 LIVE 표기
  "summary": [ { "value": "4", "unit": "채널", "label": "가동", "tone": "green" } ],
  "channels": [                                // 4개 고정 (2×2 그리드)
    {
      "id": "threads",
      "emoji": "🧵", "name": "스레드", "handle": "@billionaire_0214",
      "tone": "pink",                          // pink | green | purple | blue
      "badge": "대기 3",                        // 카드 우상단 라벨
      "items": [ { "text": "카드에 보일 한 줄", "tag": "초안" } ],
      "detail": {
        "head": "시트 상단 요약 한 줄",
        "tasks": [ { "title": "항목", "tag": "임시저장", "note": "설명" } ],
        "note": "시트 하단 회색 안내문"
      }
    }
  ],
  "schedule": [ { "date": "11.30", "day": "오늘 · 월", "title": "일정 이름",
                  "time": "23:30까지", "tag": "D-DAY",
                  "tone": "red" } ],           // red | gold | green | blue
  "checks":   [ { "id": "tax", "title": "체크 항목", "note": "설명", "tag": "오늘" } ]
}
```

- `checks`의 체크 상태는 브라우저 localStorage(`billionaire-office-checks-v1`)에만 저장된다.
  `id`를 바꾸면 기존 체크가 새 항목에 이어지지 않는다.
- `data.json`을 `no-store`로 읽으므로, 갱신 후 새로고침하면 바로 반영된다.

## 공개 저장소 주의

이 저장소는 public이다. 실명·연락처·이메일·주소·사업자번호·세금 금액·클라이언트 실명은
`data.json`을 포함한 어떤 파일에도 넣지 않는다. 채널 핸들과 사업자 표기(에이디랩, 비트고래)까지만 쓴다.
