# Todo Tutorial

[Claude Code Playbook](https://docs.claude-hunt.com) 강의에서 작은 할 일 앱을 직접 만들어 보며 Claude Code 쓰는 법을 배우는 연습용 저장소입니다.

## 관련 링크

- 강의 본문: https://docs.claude-hunt.com
- 수강생 결과물 공유: https://claude-hunt.com

## 기술 스택

- Next.js 16 (App Router, Turbopack)
- React 19
- Tailwind CSS v4
- shadcn/ui (radix-maia 스타일, taupe 베이스)
- TypeScript / ESLint / Prettier
- 패키지 매니저: bun 1.3.6

## 시작하기

### 1. 필요한 도구 설치

| 도구    | 버전           | 확인 명령         | 설치 안내                     |
| ------- | -------------- | ----------------- | ----------------------------- |
| Git     | 아무 최신 버전 | `git --version`   | https://git-scm.com/downloads |
| Node.js | 20.9 이상      | `node --version`  | https://nodejs.org            |
| bun     | 1.3.6 이상     | `bun --version`   | https://bun.sh                |

> Next.js가 내부적으로 Node.js를 쓰기 때문에 bun만 있어서는 안 되고 Node.js도 함께 설치되어 있어야 합니다.

세 명령이 모두 버전을 출력하면 준비가 끝난 것입니다.

### 2. 저장소 받기

```bash
git clone https://github.com/sungyoulbae/todo-tutorial.git
cd todo-tutorial
```

이후 명령은 모두 이 `todo-tutorial` 폴더 안에서 실행합니다.

### 3. 의존성 설치

```bash
bun install
```

`node_modules` 폴더가 생기고 `bun.lock`에 적힌 버전 그대로 패키지가 설치됩니다. 따로 만들어야 하는 `.env` 파일은 없습니다.

### 4. 개발 서버 실행

```bash
bun dev
```

터미널에 `Ready` 가 보이면 브라우저에서 [http://localhost:3000](http://localhost:3000) 을 엽니다. "오늘의 할 일" 화면이 나오면 성공입니다. 서버는 터미널에서 `Ctrl + C` 로 끕니다.

> 3000번 포트를 다른 프로그램이 쓰고 있으면 Next.js가 3001 같은 다른 포트로 띄웁니다. 터미널에 출력된 `Local:` 주소를 여세요.

### 5. 테스트로 확인 (선택)

```bash
bun run test
```

모든 테스트가 통과하면 설치가 제대로 된 것입니다.

> `bun test` 가 아니라 `bun run test` 입니다. `bun test` 는 bun 자체 테스트 러너를 실행해서 이 저장소의 Vitest 테스트와 맞지 않습니다.

### 자주 쓰는 스크립트

```bash
bun run test       # Vitest 테스트 한 번 실행
bun run test:watch # 파일이 바뀔 때마다 테스트 다시 실행
bun run lint       # ESLint
bun run typecheck  # tsc --noEmit
bun run format     # Prettier 포맷팅
bun run build      # 프로덕션 빌드
bun run start      # 빌드 결과 실행 (먼저 bun run build 필요)
```

## 레슨별 시작 브랜치

레슨마다 시작 시점의 코드를 `lesson/<레슨 이름>` 브랜치로 제공합니다. 레슨 본문이 안내하는 브랜치로 바꾼 뒤 따라가세요.

```shell
git checkout lesson/claude-md
```

## 컴포넌트 추가

shadcn/ui 컴포넌트는 다음과 같이 추가합니다.

```bash
bunx --bun shadcn@latest add button
```

`components/ui` 디렉토리에 컴포넌트가 추가됩니다.

## 컴포넌트 사용

```tsx
import { Button } from "@/components/ui/button";
```
