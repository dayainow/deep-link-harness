# Deep Link Harness

`deep-link-harness`는 앱 딥링크, Universal Link, Android App Link 라우팅을 순수 TypeScript로 검증하는 하네스입니다.
Expo Router, React Navigation, 커스텀 라우터를 쓰기 전에 URL이 의도한 화면과 파라미터로 매칭되는지 빠르게 확인할 수 있습니다.

## 주요 기능

- 커스텀 스킴 딥링크 검사: `todaylibrary://book/:id`
- Universal Link / App Link 검사: `https://example.com/events/:id`
- query string과 path param 추출
- 실패 이유(`no-route`, `segment-count-mismatch`) 리포트
- JSON 시나리오 기반 CLI 검증

## 사용 예시

```ts
import { matchDeepLink } from "deep-link-harness";

const routes = [
  { name: "book-detail", pattern: "todaylibrary://book/:id" }
];

const match = matchDeepLink("todaylibrary://book/301?from=push", routes);
console.log(match.routeName); // book-detail
console.log(match.params.id); // 301
```

## CLI

```json
{
  "routes": [
    { "name": "book-detail", "pattern": "todaylibrary://book/:id" }
  ],
  "cases": [
    {
      "label": "push to book",
      "url": "todaylibrary://book/301?from=push",
      "expectRoute": "book-detail",
      "expectParams": { "id": "301" }
    }
  ]
}
```

```bash
npx deep-link-harness ./deep-links.json
```

## 로컬 개발

```bash
npm install
npm test
```
