/* 쥬빌리세라믹 운영 대시보드 */
(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------------- toast ---------------- */
  var toastEl = $("#toast");
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 1900);
  }

  /* ---------------- tabs ---------------- */
  var tabs = $$(".tab");
  var panels = $$(".panel");

  function activate(id, push) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("aria-controls") === id;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      p.classList.toggle("active", p.id === id);
    });
    if (push && location.hash !== "#" + id) {
      history.replaceState(null, "", "#" + id);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  tabs.forEach(function (t, i) {
    t.tabIndex = t.getAttribute("aria-selected") === "true" ? 0 : -1;
    t.addEventListener("click", function () { activate(t.getAttribute("aria-controls"), true); });
    t.addEventListener("keydown", function (e) {
      var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      var next = tabs[(i + dir + tabs.length) % tabs.length];
      next.focus();
      activate(next.getAttribute("aria-controls"), true);
    });
  });

  var initial = (location.hash || "").replace("#", "");
  if (initial && document.getElementById(initial) && document.getElementById(initial).classList.contains("panel")) {
    activate(initial, false);
  }

  /* ---------------- checklist persistence ---------------- */
  var TODO_KEY = "jubilee.todos.v1";
  var todoState = {};
  try { todoState = JSON.parse(localStorage.getItem(TODO_KEY) || "{}") || {}; } catch (e) { todoState = {}; }

  $$("#todoList li").forEach(function (li) {
    var key = li.getAttribute("data-key");
    var box = $("input[type=checkbox]", li);
    if (!key || !box) return;
    box.checked = !!todoState[key];
    li.classList.toggle("done", box.checked);
    box.addEventListener("change", function () {
      todoState[key] = box.checked;
      li.classList.toggle("done", box.checked);
      try { localStorage.setItem(TODO_KEY, JSON.stringify(todoState)); } catch (e) {}
      if (box.checked) toast("체크했어요");
    });
  });

  /* ---------------- copy buttons ---------------- */
  function copyText(text) {
    if (!text) { toast("복사할 내용이 없어요"); return; }
    var done = function () { toast("복사했어요"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { toast("복사가 막혀 있어요. 직접 선택해 주세요."); }
      document.body.removeChild(ta);
    }
  }

  $$(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-target");
      var text = target ? ($("#" + target) || {}).value : "";
      if (!target) {
        var box = btn.closest(".tpl-body");
        text = box ? $("textarea", box).value : "";
      }
      copyText(text);
    });
  });

  /* ---------------- photo preview ---------------- */
  var photoInput = $("#photoInput");
  var thumb = $("#photoThumb");
  var dropMain = $("#dropMain");
  var dropSub = $("#dropSub");
  var dropZone = $("#dropZone");
  var photoName = "";

  function loadPhoto(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast("이미지 파일만 볼 수 있어요"); return; }
    photoName = file.name;
    var url = URL.createObjectURL(file);
    thumb.innerHTML = "";
    var img = document.createElement("img");
    img.src = url;
    img.alt = "선택한 도자기 사진 미리보기";
    thumb.appendChild(img);
    dropMain.textContent = "사진 선택됨";
    var kb = Math.max(1, Math.round(file.size / 1024));
    dropSub.textContent = file.name + " · " + kb.toLocaleString("ko-KR") + "KB · 다시 누르면 바꿀 수 있어요";
  }

  if (photoInput) {
    photoInput.addEventListener("change", function () {
      if (photoInput.files && photoInput.files[0]) loadPhoto(photoInput.files[0]);
    });
  }
  if (dropZone) {
    ["dragenter", "dragover"].forEach(function (ev) {
      dropZone.addEventListener(ev, function (e) { e.preventDefault(); dropZone.classList.add("over"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      dropZone.addEventListener(ev, function (e) { e.preventDefault(); dropZone.classList.remove("over"); });
    });
    dropZone.addEventListener("drop", function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) loadPhoto(f);
    });
  }

  /* ---------------- prompt builder ---------------- */
  var SHOP = {
    name: "쥬빌리세라믹",
    addr: "부산 강서구 명지국제8로 282 진우빌딩 3층",
    tel: "0507-1389-4150",
    note: "재료비·후작업·가마 소성비 포함 · 수업 약 40~60분 · 작품 완성 5~6주 · 매주 일요일 휴무 · 건물 지하 1층 주차",
    hours: "예약제 운영"
  };

  var TAGS = {
    base: ["#쥬빌리세라믹", "#명지도자기공방", "#부산도자기공방", "#부산원데이클래스"],
    kids: ["#명지키즈클래스", "#부산아이랑가볼만한곳", "#강서구키즈체험", "#방학클래스"],
    couple: ["#명지데이트", "#부산커플데이트", "#부산실내데이트", "#이색데이트"],
    gift: ["#연말선물", "#핸드메이드선물", "#생일선물추천", "#감성그릇"],
    local: ["#강서구도자기", "#명지국제신도시", "#부산가볼만한곳", "#주말클래스"]
  };

  function tagSet(cls, channel) {
    var tags = TAGS.base.slice();
    if (/키즈|단체/.test(cls)) tags = tags.concat(TAGS.kids);
    else if (/생일|괄사/.test(cls)) tags = tags.concat(TAGS.gift);
    else tags = tags.concat(TAGS.couple);
    tags = tags.concat(TAGS.local);
    if (channel === "인스타 릴스 대본") tags = tags.slice(0, 12);
    return Array.from(new Set(tags)).join(" ");
  }

  function classParts() {
    var sel = $("#clsSelect");
    var v = sel.value.split("|");
    return { name: v[0], price: v[1] || "" };
  }

  function buildPrompt(o) {
    var photoLine = o.hasPhoto
      ? "첨부한 사진은 이 공방의 완성 도자기 사진입니다. 사진 속 작품의 형태·색·질감(유약 표현)을 구체적으로 묘사에 반영해 주세요."
      : "첨부 사진이 없다면, 아래 조건에 맞는 도자기 원데이클래스 홍보 문구를 새로 써 주세요.";

    var L = [];
    L.push("[역할]");
    L.push("너는 부산 명지의 도자기 공방 '쥬빌리세라믹'의 콘텐츠 담당자다. 아래 조건으로 " + o.channel + "용 글을 쓴다.");
    L.push("");
    L.push("[공방 정보 — 사실만 사용]");
    L.push("- 상호: " + SHOP.name + " (부산 강서구 명지, 원데이·키즈·단체 도자기 클래스)");
    L.push("- 주소: " + SHOP.addr);
    L.push("- 전화: " + SHOP.tel + " / 카카오톡 오픈채팅으로도 문의 가능");
    L.push("- 운영: " + SHOP.hours + " · " + SHOP.note);
    L.push("- 네이버 리뷰 37건, 네이버 예약 평점 5.0, 예약 상품 7종 운영");
    L.push("- 진행 중인 혜택: 2026.12.3~12.31 네 명 이상 예약 시 2만원 상당 키링 만들기 무료 / 예약 결제 70,000원 이상 시 10,000원 쿠폰 할인");
    L.push("");
    L.push("[이번 콘텐츠 조건]");
    L.push("- 클래스: " + o.cls + (o.price ? " (" + o.price + "원)" : ""));
    if (o.extra) L.push("- 강조점: " + o.extra);
    L.push("- 말투: " + o.tone);
    L.push("- 출력 채널: " + o.channel);
    L.push("");
    L.push(photoLine);
    L.push("");
    L.push("[채널별 형식]");
    if (o.channel === "플레이스 소식") {
      L.push("- 제목 1줄(25자 내외) + 본문 3~5문단, 각 문단 2줄 이내");
      L.push("- 첫 문단에 무엇을 하는지, 마지막에 주소·주차·예약 방법을 한 번에 안내");
      L.push("- 이모지는 문단당 최대 1개, 가격과 기간은 정확히 표기");
    } else if (o.channel === "인스타 피드 캡션") {
      L.push("- 첫 줄 훅(스크롤을 멈추게 하는 한 문장) → 2~3줄 설명 → 안내(가격·소요시간·주소·예약) → 해시태그 10~15개");
      L.push("- 문단 사이 줄바꿈으로 읽기 쉽게, 마지막에 저장·공유 유도 한 줄");
    } else if (o.channel === "인스타 릴스 대본") {
      L.push("- 0~3초 / 3~10초 / 10~18초 / 18~25초로 시간별 장면과 자막을 나눠서 작성");
      L.push("- 촬영 컷 리스트 5개(무엇을 어떻게 찍을지), 배경음악 분위기 1줄, 마지막 자막에 가격·위치·예약 안내");
    } else {
      L.push("- 200자 이내 단체 공지문. 일시·인원·소요시간·준비물·문의처를 빠짐없이, 정중한 말투로");
    }
    L.push("");
    L.push("[금지]");
    L.push("- 위에 없는 가격·할인·수상·수치를 새로 만들지 말 것 (특히 '최저가', '1위', '체험단 모집' 같은 표현)");
    L.push("- 과장된 최상급 표현과 이모지 남발 금지");
    L.push("- 문구만 출력하고 설명은 붙이지 말 것");
    return L.join("\n");
  }

  function buildDraft(o) {
    var cls = o.cls;
    var price = o.price;
    var extra = o.extra ? o.extra : "";
    var tags = tagSet(cls, o.channel);
    var isKids = /키즈|단체/.test(cls);
    var isGift = /생일|괄사/.test(cls);
    var D = [];

    if (o.channel === "플레이스 소식") {
      D.push("[제목] " + (isGift ? "연말엔 직접 만든 그릇, " : isKids ? "아이 손으로 만드는 그릇, " : "") + cls + " 예약 안내");
      D.push("");
      D.push("안녕하세요, 명지 도자기 공방 쥬빌리세라믹입니다.");
      D.push("");
      D.push((isKids
        ? "아이가 직접 흙을 만지고 그릇을 만드는 " + cls + " 수업이 있어요. 손으로 빗는 동안 집중하는 아이들을 보면 저도 덩달아 즐겁습니다."
        : "직접 흙을 빚어 그릇을 만드는 " + cls + ". 손끝에서 그릇이 만들어지는 시간은 생각보다 훨씬 재미있습니다."));
      D.push("");
      D.push("· 클래스: " + cls + (price ? " · " + price + "원" : "") + (extra ? " (" + extra + ")" : ""));
      D.push("· 소요 시간: 약 40~60분 · 재료비·후작업·가마 소성비 포함");
      D.push("· 작품 완성: 제작 후 약 5~6주 (방문 수령 또는 배송)");
      D.push("· 휴무: 매주 일요일 · 주차: 건물 지하 1층(낭만노가리 옆 입구)");
      D.push("");
      D.push("지금 예약하시면 결제 금액 70,000원 이상 시 10,000원 쿠폰 할인이 적용되고, 12월 3일부터 31일까지 네 명 이상 예약하시면 2만원 상당 키링 만들기를 무료로 드려요.");
      D.push("");
      D.push("주소: " + SHOP.addr + " / 전화 " + SHOP.tel + " / 네이버 예약으로 바로 예약하실 수 있습니다.");
    } else if (o.channel === "인스타 피드 캡션") {
      D.push(isKids ? "아이가 만든 그릇은 왜 이렇게 예쁠까요 🌱" : isGift ? "올해 선물, 아직 고민 중이라면 🎁" : "손으로 만든 그릇은 조금 다릅니다.");
      D.push("");
      D.push("명지 쥬빌리세라믹에서 진행하는 " + cls + ".");
      D.push(isKids
        ? "흙을 만지고, 두드리고, 자기만의 모양을 만드는 시간. 40~60분이면 충분해요."
        : "흙을 빚고 유약을 고르는 시간까지, 결과물보다 과정이 더 오래 남더라고요.");
      D.push("");
      D.push("· " + cls + (price ? " " + price + "원" : ""));
      D.push("· 약 40~60분 / 재료비·소성비 포함 / 작품은 5~6주 뒤 도착");
      D.push("· 매주 일요일 휴무 · 진우빌딩 지하 1층 주차");
      if (extra) D.push("· " + extra);
      D.push("");
      D.push("📍 " + SHOP.addr);
      D.push("예약은 프로필 링크(네이버 예약)에서 :)");
      D.push("");
      D.push(tags);
    } else if (o.channel === "인스타 릴스 대본") {
      D.push("[0~3초] (완성품을 손에 들고) 자막: \"" + (isKids ? "아이가 만든 그릇, 6주 뒤에 도착합니다" : isGift ? "연말 선물, 직접 만들면 어떨까요" : "흙 한 덩이가 그릇이 되기까지") + "\"");
      D.push("[3~10초] 흙 반죽 → 손으로 판 만들기 → 물레 또는 성형 장면 (손끝 클로즈업, 소리 살리기)");
      D.push("[10~18초] 유약 고르는 손, 가마 앞, 완성품 클로즈업 (자막: \"" + cls + (price ? " · " + price + "원" : "") + "\")");
      D.push("[18~25초] 공방 전경 + 자막: \"명지 쥬빌리세라믹 · 매주 일요일 휴무 · 네이버 예약\"");
      D.push("");
      D.push("[촬영 컷 리스트]");
      D.push("1. 손에 흙을 올리는 손바닥 클로즈업 (자연광)");
      D.push("2. 작품이 회전하는 옆모습 (삼각대 고정)");
      D.push("3. 유약 병을 고르는 손 (색이 보이게)");
      D.push("4. 완성품을 테이블에 내려놓는 장면 (그림자 주의)");
      D.push("5. 공방 간판과 주소가 함께 보이는 마무리 컷");
      D.push("");
      D.push("[음악] 잔잔한 어쿠스틱 또는 로파이, 타격음 살리기");
      D.push("[캡션] " + (isKids ? "아이와 함께 만드는 그릇" : "직접 만드는 그릇") + " · " + cls + " · " + tags);
    } else {
      D.push("안녕하세요, 쥬빌리세라믹입니다.");
      D.push("");
      D.push(cls + " 예약 안내드립니다.");
      D.push("· 소요 시간: 약 40~60분 · 재료비·소성비 포함" + (price ? " · " + price + "원" : ""));
      D.push("· 준비물: 없음 (앞치마 제공) · 편한 복장 권장");
      D.push("· 주소: " + SHOP.addr + " (건물 지하 1층 주차)");
      D.push("· 휴무: 매주 일요일");
      if (extra) D.push("· " + extra);
      D.push("");
      D.push("인원과 시간은 예약 상황에 맞춰 조정 가능합니다. 네이버 예약 또는 " + SHOP.tel + "로 문의 주세요. 감사합니다.");
    }
    return D.join("\n");
  }

  function generate() {
    var c = classParts();
    var o = {
      cls: c.name,
      price: c.price,
      tone: $("#toneSelect").value,
      channel: $("#chSelect").value,
      extra: ($("#extraInput").value || "").trim(),
      hasPhoto: !!photoName
    };
    $("#promptOut").value = buildPrompt(o);
    $("#draftOut").value = buildDraft(o);
    toast("프롬프트와 초안을 만들었어요");
  }

  var genBtn = $("#genBtn");
  if (genBtn) genBtn.addEventListener("click", generate);

  var resetBtn = $("#resetBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      $("#promptOut").value = "";
      $("#draftOut").value = "";
      $("#extraInput").value = "";
      $("#clsSelect").selectedIndex = 0;
      $("#chSelect").selectedIndex = 0;
      $("#toneSelect").selectedIndex = 0;
      thumb.innerHTML = "＋";
      dropMain.textContent = "완성 도자기 사진 선택";
      dropSub.textContent = "클릭하거나 사진을 끌어다 놓으세요 · 미리보기만 하고 외부로 전송되지 않아요";
      photoName = "";
      if (photoInput) photoInput.value = "";
      toast("초기화했어요");
    });
  }

  /* ---------------- cost calculator ---------------- */
  var ids = ["clayPrice", "clayUse", "glaze", "kiln", "kilnCount", "etc", "wage", "minutes", "price", "feeRate", "target"];
  var COST_KEY = "jubilee.cost.v1";

  function num(id) {
    var el = $("#" + id);
    if (!el) return 0;
    var v = parseFloat(String(el.value).replace(/,/g, ""));
    return isFinite(v) && v > 0 ? v : 0;
  }

  function won(n) {
    if (!isFinite(n)) n = 0;
    return Math.round(n).toLocaleString("ko-KR") + "원";
  }

  function calc() {
    var clay = num("clayPrice") / 1000 * num("clayUse");
    var glaze = num("glaze");
    var kiln = num("kiln") * num("kilnCount");
    var etc = num("etc");
    var labor = num("wage") * (num("minutes") / 60);
    var price = num("price");
    var feeRate = num("feeRate") / 100;
    var target = Math.min(Math.max(num("target"), 1), 90) / 100;

    var mat = clay + glaze + kiln + etc;
    var cost = mat + labor;
    var fee = price * feeRate;
    var margin = price - cost - fee;
    var rate = price > 0 ? (margin / price) * 100 : 0;

    var suggest = 0;
    if (cost > 0 && target + feeRate < 1) {
      suggest = cost / (1 - target - feeRate);
      suggest = Math.ceil(suggest / 1000) * 1000;
    }

    $("#mMat").textContent = won(mat);
    $("#mLabor").textContent = won(labor);
    $("#mCost").textContent = won(cost);
    $("#mFee").textContent = won(fee);
    $("#mMargin").textContent = won(margin);
    $("#mRate").textContent = (price > 0 ? rate.toFixed(1) : "0.0") + "%";
    $("#mSuggest").textContent = suggest ? won(suggest) : "—";

    var metric = $("#mMargin").closest(".metric");
    metric.classList.toggle("neg", margin < 0);
    metric.classList.toggle("pos", margin >= 0);

    var base = price > 0 ? price : Math.max(cost, 1);
    var seg = {
      mat: Math.max(0, (mat / base) * 100),
      labor: Math.max(0, (labor / base) * 100),
      fee: Math.max(0, (fee / base) * 100),
      margin: Math.max(0, (margin / base) * 100)
    };
    $$("#costBar span").forEach(function (s) {
      var k = s.getAttribute("data-seg");
      s.style.width = (seg[k] || 0) + "%";
    });

    var msg;
    if (!cost && !price) {
      msg = "값을 입력하면 계산돼요. 재료비·공임은 실제 구매 영수증 기준으로 넣는 게 가장 정확해요.";
    } else if (!cost) {
      msg = "클래스는 고르셨는데 재료비·공임이 비어 있어요. 입력하거나 '예시 값 채우기'로 계산 방법을 먼저 볼 수 있어요.";
    } else if (price <= 0) {
      msg = "판매가를 넣으면 마진과 마진율이 계산돼요.";
    } else if (margin < 0) {
      msg = "지금 가격으로는 남는 금액이 마이너스예요. 재료비·공임을 다시 확인하거나 가격을 조정해 보세요.";
    } else if (rate < 30) {
      msg = "마진율 " + rate.toFixed(1) + "% — 목표(" + (target * 100).toFixed(0) + "%)보다 낮아요." + (suggest ? " 적정 수강료 " + won(suggest) + " 수준이면 목표에 닿아요." : "");
    } else {
      msg = "마진율 " + rate.toFixed(1) + "% — 목표 마진율 " + (target * 100).toFixed(0) + "%를 넘었어요." + (suggest ? " 목표 기준 적정 수강료는 " + won(suggest) + "이에요." : "");
    }
    $("#calcMsg").textContent = msg;

    saveCost();
  }

  function saveCost() {
    var data = {};
    ids.forEach(function (id) { var el = $("#" + id); if (el) data[id] = el.value; });
    try { localStorage.setItem(COST_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function restoreCost() {
    var raw = null;
    try { raw = localStorage.getItem(COST_KEY); } catch (e) {}
    if (!raw) return;
    var data;
    try { data = JSON.parse(raw); } catch (e) { return; }
    ids.forEach(function (id) {
      if (data[id] !== undefined) { var el = $("#" + id); if (el) el.value = data[id]; }
    });
  }

  ids.forEach(function (id) {
    var el = $("#" + id);
    if (!el) return;
    el.addEventListener("input", calc);
  });

  var costClass = $("#costClass");
  if (costClass) {
    costClass.addEventListener("change", function () {
      $("#price").value = costClass.value;
      calc();
    });
    // sync initial price
    if ($("#price") && !$("#price").value) $("#price").value = costClass.value;
  }

  var fillSample = $("#fillSample");
  if (fillSample) {
    fillSample.addEventListener("click", function () {
      var sample = { clayPrice: 2500, clayUse: 1500, glaze: 1500, kiln: 4000, kilnCount: 2, etc: 1000, wage: 30000, minutes: 60 };
      Object.keys(sample).forEach(function (k) {
        var el = $("#" + k);
        if (el) el.value = sample[k];
      });
      calc();
      toast("예시 값을 넣었어요 (실제 단가로 바꿔 주세요)");
    });
  }

  var clearCost = $("#clearCost");
  if (clearCost) {
    clearCost.addEventListener("click", function () {
      ["clayPrice", "clayUse", "glaze", "kiln", "etc", "wage", "minutes"].forEach(function (k) {
        var el = $("#" + k);
        if (el) el.value = "";
      });
      var kc = $("#kilnCount");
      if (kc) kc.value = 2;
      calc();
      toast("비웠어요");
    });
  }

  restoreCost();
  calc();

  var photoNote = $("#photoName");
  if (photoNote) photoNote.textContent = photoName;
})();
