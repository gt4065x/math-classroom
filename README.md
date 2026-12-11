# 수학 강의실

칸 아카데미 유튜브 영상을 퍼오고(임베드), 직접 만든 정리·예제·퀴즈를 덧붙인 강의 자료 사이트입니다.

## 전체 영상관
- [칸 아카데미 전체 영상 보기](library/) — 공식 유튜브 영상 약 1만 2천 개, 재생목록별 보기·제목 검색
- 영상 목록 새로 만들기: yt-dlp로 채널 목록을 받은 뒤 `python3 tools/build_catalog.py <데이터폴더>` 실행

## 강의
- [합차 공식 (a+b)(a−b) = a² − b²](lessons/diff-of-squares.html)

## 새 강의 추가하는 법
1. `lessons/diff-of-squares.html`을 복사해 새 이름으로 저장합니다.
2. 영상 주소의 `uNweU6I4Icw` 부분을 새 유튜브 영상 ID로 바꿉니다.
3. 정리·예제·퀴즈(`QUIZ` 목록) 내용을 고칩니다.
4. `index.html` 강의 목록에 링크를 추가합니다.

## 저작권
영상의 저작권은 칸 아카데미(Khan Academy)에 있으며, 유튜브 임베드 기능으로만 보여 줍니다.
이 사이트는 칸 아카데미와 관련이 없는 개인 학습 페이지입니다.

## 언어
화면 오른쪽 위에서 한국어 · 中文 · English 를 고를 수 있습니다. 메뉴와 강좌 맵(재생목록 이름)이 바뀝니다.
재생목록 이름은 `tools/translate_playlists.py`로 기계 번역한 뒤, `tools/glossary.json`의 용어로 바로잡았습니다.
번역을 고치려면 `tools/glossary.json`에 추가하고 두 스크립트를 다시 실행합니다.

## 로그인 · 진도 (Firebase)
- 구글 계정으로 로그인합니다. 영상을 90% 이상 보면 '시청 완료'로 기록됩니다.
- 기록 위치: Firebase Realtime Database `progress/{학생 uid}/{영상 ID}` = 시청 완료 시각
- Firebase 콘솔에서 처음 한 번 설정이 필요합니다.
  1. Authentication → 로그인 방법 → Google 사용 설정
  2. Authentication → 설정 → 승인된 도메인 → `gt4065x.github.io` 추가
  3. Realtime Database → 규칙 → `database.rules.json` 내용 붙여넣고 게시 (학생은 자기 기록만 읽고 쓸 수 있음)

## 시청 기록 · 랭킹 보드 (추가)
- **내 시청 기록**: 영상 재생을 시작하면 `history/{uid}`, 끝까지(90%) 보면 `progress/{uid}`에 저장됩니다. 영상관 왼쪽 맨 위 "🕘 내 시청 기록"과 첫 화면 "최근 본 영상"에서 볼 수 있습니다.
- **랭킹 보드** (`ranking/`): 영상 1개 시청 완료 = +10점. 점수는 `scores/{uid}`에 이름·사진·전체 점수·분야별 점수로 저장되며, 로그인한 사람만 볼 수 있습니다.
- 이 두 기능을 쓰려면 **Firebase 콘솔 → Realtime Database → 규칙**에 `database.rules.json` 내용을 다시 붙여넣고 "게시"해야 합니다.
- 점수는 학생 브라우저가 계산해 올리는 방식이라, 마음먹고 조작하려는 학생을 완벽히 막지는 못합니다(수업용 동기 부여 목적).
