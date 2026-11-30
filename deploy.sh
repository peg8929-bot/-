#!/usr/bin/env bash
# 쥬빌리세라믹 대시보드 배포 스크립트
# 저장소 생성 권한이 있는 GitHub 연결에서 실행하세요.
set -euo pipefail

OWNER="${OWNER:-peg8929-bot}"
REPO="${REPO:-jubilee-ceramic-dashboard}"
URL="https://${OWNER}.github.io/${REPO}/"

echo "▶ 대상: ${OWNER}/${REPO}"

if gh api "repos/${OWNER}/${REPO}" >/dev/null 2>&1; then
  echo "· 저장소가 이미 있습니다"
else
  echo "· 저장소 생성 시도"
  gh repo create "${OWNER}/${REPO}" --public \
    --description "쥬빌리세라믹 공방 운영 대시보드 (부산 명지 도자기 공방)"
fi

if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "https://github.com/${OWNER}/${REPO}.git"
fi

git push -u origin main

echo "· GitHub Pages 활성화 (main / root)"
if gh api "repos/${OWNER}/${REPO}/pages" >/dev/null 2>&1; then
  echo "· Pages가 이미 설정되어 있습니다"
else
  gh api -X POST "repos/${OWNER}/${REPO}/pages" \
    -f "source[branch]=main" -f "source[path]=/" || \
    echo "! Pages API가 막혀 있으면 저장소 Settings → Pages → Source: main / (root) 에서 직접 켜 주세요"
fi

echo "▶ 배포 URL: ${URL}"
echo "  (첫 배포는 1~2분 걸립니다)"
