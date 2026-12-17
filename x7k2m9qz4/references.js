/* 참고자료 목록 — 새 자료는 맨 위에 한 줄 추가합니다.
   title: 주제, url: 링크, note: 한 줄 설명(없어도 됨), added: 올린 날 */
window.__REFERENCES = [
  {
    title: "나도 모르는 나의 구매심리 — 구술시험 실습실",
    url: "https://namogu-oral-lab.woodsycream22.chatgpt.site",
    note: "구술시험·꼬리질문·음성 답변·교수 채점 시연",
    added: "2026-12-18"
  },
  {
    title: "NaMoGu Learning Lab — 소비자의 고통을 해결하라",
    url: "references/namogu-learning-lab-wedu.html",
    note: "수업용 학습 랩 페이지",
    added: "2026-12-13"
  },
  {
    title: "NaMoGu Learning Lab — 나도 모르는 나의 구매심리 (학습활동·평가)",
    url: "https://namogu-learning-assessment-2026.woodsycream22.chatgpt.site",
    note: "주차별 학습활동·형성 퀴즈·사례 설계 시연",
    added: "2026-12-13"
  },
  {
    title: "매장 관리와 VMD — 13회차 수업 홈",
    url: "https://claude.ai/artifact/CZPmGZh2aQjetj1Gve2jMe",
    note: "매장 성과 방정식·사례 매장 A/B·13회차 강의",
    added: "2026-12-13"
  },
  {
    title: "나도 모르는 나의 구매심리 · AI 튜터 체험",
    url: "references/consumer_psychology_tutor_demo.html?v=3",
    note: "11주차 체험판 · 손실회피 · 보유 효과 · 윤리적 메시지 설계",
    added: "2026-12-16"
  }
];

/* 참고자료 페이지(references.html)의 맨 위·맨 아래에 붙는 두 블록.
   - 맨 위: 내가 원하는 바 (요청)
   - 맨 아래: ChatGPT 공부 모드를 본 소감 (첨언)
   문구를 고치려면 아래 두 문자열만 고치면 됩니다. */
(function () {
  var main = document.querySelector('main');
  if (!main) return;
  var KR = "'Noto Sans KR','Malgun Gothic',sans-serif";

  var top = document.createElement('div');
  top.className = 'todo';
  top.style.cssText = 'margin:0 0 clamp(40px,5vw,66px);max-width:1180px';
  top.innerHTML =
    '<p class="eyebrow">REQUEST / 내가 원하는 바</p>' +
    '<h3>내 학습 사이트에서 학교 AI 튜터로 — 심화 방식으로 연결</h3>' +
    '<ol>' +
    '<li>출석·지각 등 공식 기록은 학교 시스템에 그대로 둡니다.</li>' +
    '<li>학교 수업 페이지에 제 학습 사이트 링크를 겁니다.</li>' +
    '<li>그 사이트에서 학교의 과목별 AI 튜터로 바로 연결합니다.</li>' +
    '<li>AI 튜터는 답을 한 번에 주지 않고, 질문과 힌트로 이끄는 심화 방식으로 작동합니다.</li>' +
    '</ol>' +
    '<p style="margin:16px 0 0;font:800 clamp(16px,1.8vw,21px)/1.5 ' + KR + ';letter-spacing:-.03em;color:#b9d038;word-break:keep-all">→ 이것이 가능한지 확인을 부탁드립니다.</p>';
  main.insertBefore(top, main.firstChild);

  var sub = 'margin:16px 0 6px;font:800 clamp(15px,1.6vw,18px)/1.4 ' + KR + ';letter-spacing:-.03em;color:#111;word-break:keep-all';
  var dot = 'margin:0;padding:8px 0;border-bottom:1px solid #d5d5d5;font:500 clamp(14px,1.45vw,16px)/1.6 ' + KR + ';color:#222;word-break:keep-all';

  var bottom = document.createElement('div');
  bottom.className = 'plan';
  bottom.style.cssText = 'margin-top:clamp(40px,5vw,66px);max-width:1180px';
  bottom.innerHTML =
    '<p class="plan-label">첨언</p>' +
    '<h3>ChatGPT 공부 모드를 본 소감</h3>' +
    '<p style="' + sub + '">평가의 목적 두 가지</p>' +
    '<p style="' + dot + ';border-top:1px solid #111">· 현재 수준 진단</p>' +
    '<p style="' + dot + '">· 학습 목표 달성 푸시</p>' +
    '<p style="' + sub + ';margin-top:22px">실효적인 평가를 하려면</p>' +
    '<ol>' +
    '<li>지금 사회에 맞는 실효적 역량 재정의</li>' +
    '<li>그 역량을 볼 수 있는 평가·진단 방식 재설계</li>' +
    '<li>예전에 못 쓰던 학습 도구 적극 활용</li>' +
    '</ol>';
  main.appendChild(bottom);
})();
