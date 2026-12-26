# Stablecoin Reference

스테이블코인을 **입문 → 발행·상환 → 규제·시장 → 결제 실무 → 사건 분석** 순서로 읽는 한국어 Jekyll 사이트입니다.

- [라이브 사이트](https://pm430.github.io/stablecoin-reference/)
- [업계 이슈 편집 원본](pages/industry-watch.md)

## 로컬에서 보기

Ruby 및 Bundler를 설치하고 저장소에서 실행합니다. 라이브 사이트와 같은 baseurl을 쓰므로 미리보기는 `http://localhost:4000/stablecoin-reference/`입니다.

```sh
bundle config set --local path /tmp/stablecoin-reference-bundle
bundle install
bundle exec jekyll build
bundle exec jekyll serve
```

## 글과 트래커 업데이트

- 글: `_posts/YYYY-MM-DD-slug.md`. 글 간 링크는 Jekyll의 `post_url`로 연결합니다.
- 규제·업계 이슈: 발표 날짜, 실제 시행·운영 날짜, 단계, 적용 범위, 먼저 확인한 공식 원문을 남깁니다. 제안·법 시행·인가·파일럿·상용 운영을 구분합니다.
- 시장 수치: 기준일, 집계 기간·단위, 범위·방법론을 같이 적습니다. 조정 거래량도 결제액과 동일하지 않습니다.
- 입문 글과 비교 글에 상환 권리와 준비금 검증 범위를 명시하고, 투자 권유나 특정 사업자의 추천으로 쓰지 않습니다.

## 검증

```sh
bundle exec jekyll build
python3 scripts/check_site.py _site
```

게시일과 내용 갱신일은 분리한다. 정책·시장 자료의 확인 기준은 본문에 표기하며, 기존 글을 고칠 때 앞선 발표 사실을 삭제하지 않는다. 공개 사이트에는 공개 원문과 일반화한 가상 사례만 포함한다.

브라우저 동작 검증(선택): Python Playwright와 Chromium이 설치된 환경에서 `python3 scripts/check_browser.py _site`를 실행한다. 브라우저 확인은 로컬에서만 수행하며 실제 외부 서비스에 요청하지 않는다.
