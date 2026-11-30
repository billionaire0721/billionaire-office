(function () {
  "use strict";

  var DATA_URL = "data.json";
  var CHECK_KEY = "billionaire-office-checks-v1";

  /* 데이터를 못 받아도 화면이 비지 않도록 하는 최소 기본값 */
  var FALLBACK = {
    app: { title: "Billionaire Office", name: "빌리어네어", briefing: "대기 초안 9건 있어요. 오늘 마감도 체크해 주세요!" },
    updatedAt: null,
    summary: [
      { value: "4", unit: "채널", label: "가동", tone: "green" },
      { value: "2", unit: "건", label: "오늘 발행·완료", tone: "ink" },
      { value: "9", unit: "건", label: "대기·임시", tone: "gold" },
      { value: "4", unit: "건", label: "오늘 체크", tone: "ink" }
    ],
    channels: [],
    schedule: [],
    checks: []
  };

  var state = { data: null, checks: {} };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------------- 데이터 ---------------- */
  function load() {
    return fetch(DATA_URL + "?v=" + Date.now(), { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .catch(function () { return null; });
  }

  function stamp(iso) {
    if (!iso) return "–";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "–";
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return (d.getMonth() + 1) + "." + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  /* ---------------- 렌더 ---------------- */
  function render() {
    var d = state.data;
    if (!d) return;

    var app = d.app || {};
    $("brandName").textContent = app.title || "Billionaire Office";
    $("bubbleName").textContent = app.name || "빌리어네어";
    $("briefing").textContent = app.briefing || "";
    $("liveText").textContent = "LIVE · " + stamp(d.updatedAt);
    $("stampText").textContent = stamp(d.updatedAt);

    renderSummary(d.summary || []);
    renderChannels(d.channels || []);
    renderSchedule(d.schedule || []);
    renderChecks(d.checks || []);
  }

  function renderSummary(list) {
    var box = $("summary");
    box.innerHTML = "";
    list.forEach(function (s) {
      var el = document.createElement("div");
      el.className = "sum-item";
      el.setAttribute("role", "listitem");
      el.innerHTML =
        '<span class="sum-value tone-' + esc(s.tone || "ink") + '">' + esc(s.value) +
        '<span class="sum-unit">' + esc(s.unit || "") + '</span></span>' +
        '<span class="sum-label">' + esc(s.label || "") + '</span>';
      box.appendChild(el);
    });
  }

  function renderChannels(list) {
    var box = $("channels");
    box.innerHTML = "";
    list.forEach(function (c) {
      var card = document.createElement("article");
      card.className = "chan chan--" + (c.tone || "blue");

      var items = (c.items || []).map(function (it) {
        return '<li class="chan-item">' + esc(it.text) + "</li>";
      }).join("");

      card.innerHTML =
        '<div class="chan-head">' +
          '<span class="chan-emoji" aria-hidden="true">' + esc(c.emoji || "•") + "</span>" +
          '<span class="chan-name">' + esc(c.name || "") + "</span>" +
          '<span class="chan-badge">' + esc(c.badge || "") + "</span>" +
        "</div>" +
        (c.handle ? '<span class="chan-handle">' + esc(c.handle) + "</span>" : "") +
        '<ul class="chan-list">' + items + "</ul>" +
        '<button class="chan-btn" type="button">상세 보기 <span class="arrow" aria-hidden="true">→</span></button>';

      card.querySelector(".chan-btn").addEventListener("click", function () {
        openSheet(c);
      });
      box.appendChild(card);
    });
  }

  function tagClass(tag) {
    var t = String(tag || "");
    if (/완료|전달|공개/.test(t)) return "t-done";
    if (/대기|임시/.test(t)) return "t-wait";
    if (/확인|승인/.test(t)) return "t-check";
    return "t-info";
  }

  function renderSchedule(list) {
    var box = $("scheduleList");
    box.innerHTML = "";
    list.forEach(function (s) {
      var li = document.createElement("li");
      li.className = "tl-item";
      li.innerHTML =
        '<div class="tl-date"><b>' + esc(s.date) + "</b><span>" + esc(s.day || "") + "</span></div>" +
        '<div class="tl-body">' +
          '<p class="tl-title">' + esc(s.title) +
            (s.tag ? '<span class="tl-tag tag-' + esc(s.tone || "blue") + '">' + esc(s.tag) + "</span>" : "") +
          "</p>" +
          (s.time ? '<span class="tl-time">' + esc(s.time) + "</span>" : "") +
        "</div>";
      box.appendChild(li);
    });
    $("scheduleCount").textContent = list.length ? list.length + "개" : "비어 있음";
  }

  function readChecks() {
    try {
      var raw = localStorage.getItem(CHECK_KEY);
      state.checks = raw ? JSON.parse(raw) : {};
    } catch (e) { state.checks = {}; }
    if (!state.checks || typeof state.checks !== "object") state.checks = {};
  }

  function saveChecks() {
    try { localStorage.setItem(CHECK_KEY, JSON.stringify(state.checks)); } catch (e) {}
  }

  function renderChecks(list) {
    var box = $("checkList");
    box.innerHTML = "";
    list.forEach(function (c) {
      var done = !!state.checks[c.id];
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chk" + (done ? " is-done" : "");
      btn.setAttribute("aria-pressed", done ? "true" : "false");
      btn.innerHTML =
        '<span class="chk-box" aria-hidden="true">' + (done ? "✓" : "") + "</span>" +
        '<span class="chk-body">' +
          '<span class="chk-title">' + esc(c.title) +
            (c.tag ? '<span class="tl-tag tag-' + (c.tag === "오늘" ? "red" : c.tag === "승인" ? "gold" : "blue") + '">' + esc(c.tag) + "</span>" : "") +
          "</span>" +
          (c.note ? '<span class="chk-note">' + esc(c.note) + "</span>" : "") +
        "</span>";
      btn.addEventListener("click", function () {
        if (state.checks[c.id]) delete state.checks[c.id];
        else state.checks[c.id] = true;
        saveChecks();
        renderChecks(state.data.checks || []);
      });
      li.appendChild(btn);
      box.appendChild(li);
    });
    updateCheckProgress(list);
  }

  function updateCheckProgress(list) {
    var total = list.length;
    var done = list.filter(function (c) { return state.checks[c.id]; }).length;
    $("checkProgress").textContent = total ? done + " / " + total + " 완료" : "비어 있음";
    $("checkDot").classList.toggle("is-on", total > 0 && done < total);
  }

  /* ---------------- 탭 ---------------- */
  var tabs = document.querySelectorAll(".tab");
  function setView(name) {
    ["home", "schedule", "check"].forEach(function (v) {
      var view = $("view-" + v);
      if (!view) return;
      var on = v === name;
      view.hidden = !on;
      view.classList.toggle("is-active", on);
    });
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-view") === name;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  tabs.forEach(function (t) {
    t.addEventListener("click", function () { setView(t.getAttribute("data-view")); });
  });

  /* ---------------- 바텀시트 ---------------- */
  var lastFocus = null;
  function openSheet(c) {
    var detail = c.detail || {};
    $("sheetKicker").textContent = (c.name || "채널") + (c.handle ? " · " + c.handle : "");
    $("sheetTitle").textContent = c.name || "상세";
    $("sheetHeadline").textContent = detail.head || "";
    $("sheetNote").textContent = detail.note || "";
    $("sheetNote").style.display = detail.note ? "" : "none";

    var ul = $("sheetTasks");
    ul.innerHTML = "";
    (detail.tasks || c.items || []).forEach(function (t) {
      var li = document.createElement("li");
      li.className = "sheet-task";
      var tag = t.tag || "";
      li.innerHTML =
        '<div class="st-top">' +
          '<span class="st-title">' + esc(t.title || t.text || "") + "</span>" +
          (tag ? '<span class="st-tag ' + tagClass(tag) + '">' + esc(tag) + "</span>" : "") +
        "</div>" +
        (t.note ? '<span class="st-note">' + esc(t.note) + "</span>" : "");
      ul.appendChild(li);
    });

    lastFocus = document.activeElement;
    $("sheetBackdrop").hidden = false;
    document.body.style.overflow = "hidden";
    $("sheet").focus();
  }

  function closeSheet() {
    $("sheetBackdrop").hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  $("sheetClose").addEventListener("click", closeSheet);
  $("sheetBackdrop").addEventListener("click", function (e) {
    if (e.target === $("sheetBackdrop")) closeSheet();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("sheetBackdrop").hidden) closeSheet();
  });

  /* ---------------- 새로고침 ---------------- */
  $("liveBtn").addEventListener("click", function () {
    var btn = $("liveBtn");
    if (btn.classList.contains("is-loading")) return;
    btn.classList.add("is-loading");
    load().then(function (d) {
      if (d) { state.data = d; render(); }
      setTimeout(function () { btn.classList.remove("is-loading"); }, 500);
    });
  });

  $("resetChecks").addEventListener("click", function () {
    state.checks = {};
    saveChecks();
    renderChecks(state.data.checks || []);
  });

  /* ---------------- 시작 ---------------- */
  readChecks();
  load().then(function (d) {
    state.data = d || FALLBACK;
    render();
  });
})();
