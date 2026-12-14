<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# 커밋 메시지 길이
- 커밋 메시지는 제목과 본문을 합쳐 500자 이상 700자 이하로 쓴다. 공백과 줄바꿈도 글자 수에 포함한다. 500자보다 짧으면 무엇을 바꿨는지와 그 이유를 더 적고, 700자를 넘으면 줄인다.
- Commit messages must be between 500 and 700 characters, counting the subject, body, spaces, and line breaks together. Add what changed and why when shorter than 500. Shorten the message when it is longer than 700.

# `main` 브랜치 푸시 권한
- `YelloWriter/workbridge` 저장소의 `main` 브랜치는 보호 규칙(Branch Protection / Ruleset)이 없으며, 등록된 모든 협업자(`YelloWriter`, `byeolthree`, `leehyering01-spec`)와 해당 권한으로 작업하는 모든 에이전트에게 `main` 직접 푸시 권한이 허용되어 있습니다.
- 푸시 전 `git pull origin main`으로 원격 최신본을 먼저 반영하세요.
