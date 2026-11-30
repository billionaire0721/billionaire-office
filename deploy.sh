#!/usr/bin/env bash
# billionaire-office 배포 스크립트
# 저장소(billionaire0721/billionaire-office)가 이미 존재할 때 실행한다.
# 푸시 → GitHub Pages 활성화 시도 → 실제 서빙(HTTP 200) 확인까지 한다.
set -u

OWNER_REPO="billionaire0721/billionaire-office"
PAGES_URL="https://billionaire0721.github.io/billionaire-office/"
cd "$(dirname "$0")" || exit 1

echo "== 1. 저장소 확인"
if ! gh repo view "$OWNER_REPO" >/dev/null 2>&1; then
  echo "!! $OWNER_REPO 저장소가 없습니다."
  echo "   GitHub 앱 연결에는 administration 권한이 없어 저장소를 만들 수 없습니다."
  echo "   https://github.com/new?name=billionaire-office&visibility=public 에서 만든 뒤 다시 실행하세요."
  exit 2
fi
echo "ok: $OWNER_REPO"

echo "== 2. 브랜치 정리 (main)"
if [ "$(git branch --show-current)" != "main" ]; then
  git branch -M main
fi

echo "== 3. 푸시"
git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$OWNER_REPO.git"
if ! git push -u origin main; then
  echo "!! 푸시 실패. GitHub 연결에 이 저장소가 포함됐는지 확인하세요:"
  echo "   https://github.com/apps/pickle/installations/new"
  exit 3
fi
echo "ok: pushed"

echo "== 4. GitHub Pages 활성화 (main / 루트)"
for try in 1 2 3 4 5; do
  out=$(gh api -X POST "repos/$OWNER_REPO/pages" \
        -f "source[branch]=main" -f "source[path]=/" 2>&1)
  case "$out" in
    *'"html_url"'*|*'already'*|*'exists'*) echo "ok: pages enabled"; break ;;
    *)
      # 이미 켜져 있으면 GET으로 확인
      if gh api "repos/$OWNER_REPO/pages" >/dev/null 2>&1; then
        echo "ok: pages already enabled"; break
      fi
      echo "   시도 $try 실패: $(echo "$out" | head -2)"
      sleep 3
      ;;
  esac
done

if ! gh api "repos/$OWNER_REPO/pages" >/dev/null 2>&1; then
  echo "!! Pages 자동 활성화가 막혔습니다. 직접 켜 주세요:"
  echo "   https://github.com/$OWNER_REPO/settings/pages → Source: Deploy from a branch → main / (root)"
  exit 4
fi

echo "== 5. 서빙 확인 (최대 5분)"
for i in $(seq 1 60); do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$PAGES_URL")
  echo "   [$i] $code $PAGES_URL"
  [ "$code" = "200" ] && { echo "ok: live"; exit 0; }
  sleep 5
done
echo "!! 200 확인 실패. 조금 뒤 다시 확인하세요: $PAGES_URL"
exit 5
