---
layout: post
title: "스테이블코인 처음 읽기: 15분 학습 지도"
categories: onboarding
tags: [스테이블코인, 입문]
date: 2026-12-22 08:00:00 +0900
last_modified_at: 2026-12-26 08:00:00 +0900
excerpt: "발행·상환에서 결제 운영까지, 목적별로 읽는 순서입니다."
---

## 먼저 이해할 한 문장

스테이블코인은 기준 자산과 비슷한 가격을 유지하도록 설계된 토큰이다. 시장 가격이 목표에 가깝다는 사실, 내가 발행사에 액면 상환을 청구할 수 있다는 사실, 발행사가 실제로 지급할 수 있다는 사실은 서로 다르다.

| 알고 싶은 것 | 먼저 읽을 글 |
|---|---|
| 가격이 왜 1달러 근처에 머무는가 | [필수 개념과 핵심 메커니즘]({{ site.baseurl }}{% post_url 2026-08-21-stablecoin-essential-concepts-and-mechanisms %}) |
| 내가 직접 달러로 바꿀 수 있는가 | [발행·상환·준비금]({{ site.baseurl }}{% post_url 2026-12-22-mint-redeem-reserves %}) |
| 미국·유럽·한국 제도는 어떻게 다른가 | [지역별 규제 지도]({{ site.baseurl }}{% post_url 2026-12-22-stablecoin-regulation-map %}) |
| 거래량과 진짜 결제 건수를 어떻게 구분하는가 | [시장 지표 읽는 법]({{ site.baseurl }}{% post_url 2026-12-22-stablecoin-market-metrics %}) |
| 해외송금과 환전, 은행 지급을 어떻게 비교하는가 | [국경 간 지급 레일과 총비용]({{ site.baseurl }}{% post_url 2026-12-22-stablecoin-cross-border-payment %}) |
| 지갑·토큰·체인과 거래 통제는 무엇인가 | [지갑과 거래 통제]({{ site.baseurl }}{% post_url 2026-12-22-stablecoin-wallet-controls %}) |
| 결제 서비스에 붙이면 무엇이 달라지는가 | [PG 관점 도입 체크리스트]({{ site.baseurl }}{% post_url 2026-12-22-stablecoin-pg-settlement %}) |
| 체인 거래가 언제 실제 결제·정산 완료가 되는가 | [결제 완결성과 장애 대응]({{ site.baseurl }}{% post_url 2026-12-26-stablecoin-settlement-finality %}) |

**스테이블코인과 토큰화 예금·CBDC는 같은 말이 아니다.** 토큰화 예금은 일반적으로 은행 예금채권을 다른 기술로 표현한 것이고, CBDC는 중앙은행의 부채다. 스테이블코인의 청구권과 보호 범위는 발행 구조와 관할에 따라 다르다. 같은 달러 표시라고 예금과 동일하게 취급하면 안 된다. [BIS 연차보고서](https://www.bis.org/publications/aer-2025/next-generation-monetary-financial-system)

다음으로 [업계 이슈 트래커]({{ '/pages/industry-watch/' | relative_url }})에서 실제로 시행·운영된 것과 예정·연구 중인 것을 구분해 보자.

## 공식 영상으로 추가 학습

한국은행 공식 유튜브 영상이다. 2025년 당시의 설명이므로 **현재 규제 결론과는 구분**해 위 규제 지도·트래커에서 최신 단계도 확인한다.

{% include youtube.html id="F2TEUsROOks" title="한국은행 BOK이슈해설: 스테이블코인의 이해와 오해" %}

| 영상 (한국은행) | 추천 구간 |
|---|---|
| [스테이블코인의 모든 것 A to Z](https://www.youtube.com/watch?v=OrPiWQiZTTI) (2025-10-31) | 02:37 보고서 핵심 설명, 18:08 질의응답 |
| [스테이블코인의 이해와 오해](https://www.youtube.com/watch?v=F2TEUsROOks) (2025-12-14) | 00:40 지급수단, 04:52 고객확인·AML, 10:23 AI시대 결제 |
| [디지털화폐 활용성 테스트: 프로젝트 한강](https://www.youtube.com/watch?v=9WLABIErhkw) (2025-03-23) | 01:00 디지털화폐 네트워크, 02:31 예금토큰 사용 예시 |
