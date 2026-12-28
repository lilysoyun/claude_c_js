# Git 커맨드 문서

`.claude/commands/git/` 폴더에 있는 Claude Code 슬래시 커맨드 목록입니다.
각 파일 상단의 frontmatter(`description`, `argument-hint`)는 `/help`와 자동완성에 표시됩니다.

## 명령 목록

| 명령 | 파일 | 인자 | 설명 |
|:---|:---|:---|:---|
| `/git:commit` | `commit.md` | `<커밋 메시지>` | 현재 작업 상태를 커밋합니다. 입력한 인자가 커밋 메시지로 사용됩니다. |
| `/git:push` | `push.md` | `<원격 이름>` | 현재 커밋된 상태를 지정한 원격 레포지토리에 push합니다. |
| `/git:pull` | `pull.md` | 없음 | 현재 파일은 내용이 비어 있어 동작이 정의되어 있지 않습니다. |

## 사용 예시

```text
/git:commit s7 모바일 배너 이미지 추가
/git:push origin
```

## 주의 사항

- `commit.md`의 본문에는 `$ARGUMENTS`가 들어 있어, 명령 뒤에 입력한 문장 전체가 커밋 메시지가 됩니다.
- `push.md`의 본문은 `$1`을 사용하므로, 첫 번째 인자가 원격 이름으로 전달됩니다.
- `pull.md`는 비어 있는 파일입니다. 내용을 채우면 이 문서도 함께 갱신해 주세요.
- 이 `README.md`도 커맨드 폴더 안에 있으므로 `/git:README`로 노출됩니다. 노출을 원하지 않으면 폴더 밖으로 옮기세요.
