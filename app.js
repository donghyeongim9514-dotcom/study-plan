/* =====================================================================
   오늘의 공부 — 앱의 두뇌
   읽는 순서 추천: ① 저장  ② 날짜 도우미  ③ 계획 만들기  ④ 밤 기록과 조정
                  ⑤ 화면 그리기  ⑥ 버튼 연결
   ===================================================================== */
{
// ─────────────────────────────────────────────────────────────
// ① 저장: 모든 데이터는 state 객체 하나에 담고, 브라우저 저장소(localStorage)에 JSON 글자로 넣는다.
//    localStorage는 이 브라우저에만 남는 작은 메모장이라고 생각하면 된다.
// ─────────────────────────────────────────────────────────────
const KEY = "study-plan-v1";
const blank = () => ({
  settings: null,      // { examDate, weekdayMin, weekendMin, subjects: [{ name, now, goal }] }
  days: {},            // "2026-12-14": { tasks, difficulty, mood, wrong, logged, note }
  review: [],          // 틀린 단원 복습 대기열: { id, subject, unit, created, step, due }
  load: 1.0,           // 부하 계수: 1.0 = 설정한 시간 그대로, 0.8 = 80%만
  loadDate: null, loadBase: 1.0, // 같은 날 밤 기록을 두 번 저장해도 두 번 깎이지 않게
  lastNote: "",        // 오늘 계획을 이렇게 짠 이유
  // 목표 틀: q = 석 달(시작일부터 3개월), m = 달별, w = 주별(월요일 날짜가 열쇠), past = 끝난 석 달 목표
  goals: { q: null, m: {}, w: {}, past: [] }
});
let state;
try { state = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); }
catch (e) { state = blank(); }
// 저장할 때마다 이 브라우저에 쓰고, 로그인 중이면 서버에도 올린다(⑦ 계정 참고)
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  if (typeof pushSoon === "function") pushSoon();
};

// ─────────────────────────────────────────────────────────────
// ② 날짜 도우미: 날짜는 "YYYY-MM-DD" 글자로 다룬다. 글자끼리 크기 비교도 된다("2026-12-14" < "2026-12-15").
//    주의: new Date("2026-12-14")는 세계 표준시로 읽혀서 한국에선 하루가 어긋날 수 있다. 그래서 직접 만든다.
// ─────────────────────────────────────────────────────────────
const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
const isWeekend = s => [0, 6].includes(parse(s).getDay());
const TODAY = ymd(new Date());
const WEEK = "일월화수목금토";
const DAYNO = diffDays("2026-01-01", TODAY);          // 날마다 1씩 커지는 번호: 명언·지문 고르기에 쓴다
const weekStart = s => addDays(s, -((parse(s).getDay() + 6) % 7));   // 그 주의 월요일
const monthKey = s => s.slice(0, 7);                                  // "2026-12"
const addMonths = (s, n) => { const d = parse(s); d.setMonth(d.getMonth() + n); return ymd(d); };
const md = s => { const d = parse(s); return `${d.getMonth() + 1}/${d.getDate()}`; };

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const $ = id => document.getElementById(id);

// ─────────────────────────────────────────────────────────────
// ③ 계획 만들기 — PLAN.md의 조정 규칙 1, 3, 4, 5, 6
// ─────────────────────────────────────────────────────────────
const REVIEW_MIN = 15;                 // 복습 한 단원에 15분
const OFFSETS = [1, 3, 7];             // 틀린 날로부터 1일, 3일, 7일 뒤에 다시

// 10분 단위로 반올림 (계획이 "37분"이면 지키기 어렵다)
const round10 = n => Math.max(10, Math.round(n / 10) * 10);

// 가장 최근에 밤 기록을 남긴 날 (오늘 이전)
function lastLogged(before) {
  return Object.keys(state.days).filter(d => d < before && state.days[d].logged).sort().pop();
}

function makePlan(date) {
  const s = state.settings;
  const notes = [];
  let budget = (isWeekend(date) ? s.weekendMin : s.weekdayMin) * state.load;   // 규칙 1
  if (state.load !== 1) notes.push(`최근 기록을 보고 분량을 ${Math.round(state.load * 100)}%로 맞췄어요`);

  // 규칙 5: 바로 전날 컨디션이 1~2면 새 진도 대신 복습 위주로, 분량 70%
  const prev = lastLogged(date);
  const tired = prev && diffDays(prev, date) === 1 && state.days[prev].mood <= 2;
  if (tired) { budget *= 0.7; notes.push("어제 컨디션이 낮아서 오늘은 가볍게, 복습 위주로 짰어요"); }

  const tasks = [];

  // 규칙 4: 오늘까지 복습할 단원을 먼저 넣는다 (전체의 40%까지, 피곤한 날은 60%까지)
  const due = state.review.filter(r => r.due <= date).sort((a, b) => a.due.localeCompare(b.due));
  const cap = Math.floor((budget * (tired ? 0.6 : 0.4)) / REVIEW_MIN);
  due.slice(0, Math.max(cap, due.length ? 1 : 0)).forEach(r => {
    tasks.push({ id: uid(), subject: r.subject, kind: `복습 ${r.step + 1}/3`, text: `${r.unit} — 예전에 틀린 문제를 안 보고 다시 풀기`, min: REVIEW_MIN, done: false, reviewId: r.id });
  });
  if (due.length) notes.push(`틀렸던 단원 ${Math.min(due.length, tasks.length)}개를 다시 넣었어요`);
  let left = budget - tasks.length * REVIEW_MIN;

  // 규칙 3: 목표 등급과 차이가 큰 과목에 시간을 더 준다. 가중치 = (현재 - 목표) + 1
  let subs = s.subjects.filter(x => x.name).map(x => ({ ...x, w: Math.max(0, x.now - x.goal) + 1 }));
  subs.sort((a, b) => b.w - a.w);
  // 한 과목에 20분도 못 주면 의미가 없으니, 가중치 낮은 과목부터 오늘은 뺀다
  while (subs.length > 1 && left * subs[subs.length - 1].w / subs.reduce((t, x) => t + x.w, 0) < 20) subs.pop();
  const total = subs.reduce((t, x) => t + x.w, 0);

  const dayNo = diffDays("2026-01-01", date);   // 개념/문제를 하루씩 번갈아 주려고 쓰는 번호
  subs.forEach((x, i) => {
    if (left < 20) return;
    const min = round10(left * x.w / total);
    const gap = x.now - x.goal;
    // 규칙 6: "[과목] 무엇을 얼마나" 형식. 교재는 모르니 사용자가 눌러서 고친다.
    if (tired) {
      tasks.push({ id: uid(), subject: x.name, kind: "가볍게", text: "지난 오답노트와 필기 다시 보기", min, done: false });
    } else if (min >= 80) {
      const a = round10(min * 0.4);
      tasks.push({ id: uid(), subject: x.name, kind: "개념", text: "교재 한 단원 — 핵심 원리를 내 말로 3줄 요약", min: a, done: false });
      tasks.push({ id: uid(), subject: x.name, kind: "문제", text: "방금 단원 문제 풀이 — 틀린 문항은 왜 틀렸는지 한 줄", min: min - a, done: false });
    } else if (gap >= 2 && (dayNo + i) % 2 === 0) {
      tasks.push({ id: uid(), subject: x.name, kind: "개념", text: "교재 한 단원 — 핵심 원리를 내 말로 3줄 요약", min, done: false });
    } else {
      tasks.push({ id: uid(), subject: x.name, kind: "문제", text: "문제 풀이 — 틀린 문항은 왜 틀렸는지 한 줄", min, done: false });
    }
  });

  const day = state.days[date] || (state.days[date] = { wrong: [] });
  day.tasks = tasks;
  day.load = state.load;   // 오늘 계획을 만든 때의 분량 (밤 기록 뒤 state.load는 내일 값으로 바뀐다)
  state.lastNote = notes.join(" · ") || "설정한 시간과 목표 등급대로 짰어요";
  save();
}

// ─────────────────────────────────────────────────────────────
// ④ 밤 기록과 조정 — 규칙 2(분량 조정), 규칙 4(복습 단계 올리기)
// ─────────────────────────────────────────────────────────────
const completion = day => {
  const t = (day && day.tasks) || [];
  return t.length ? t.filter(x => x.done).length / t.length : null;
};

// 그날 복습 과제를 했으면 다음 단계로, 3단계까지 마치면 졸업. 안 했으면 그대로 남아서 내일 또 나온다.
// 과제마다 applied 표시를 남겨서, 밤 기록을 여러 번 저장해도 한 번만 반영된다.
function applyReviews(date) {
  const day = state.days[date];
  if (!day || !day.tasks) return;
  day.tasks.filter(t => t.reviewId && t.done && !t.applied).forEach(t => {
    t.applied = true;
    const r = state.review.find(x => x.id === t.reviewId);
    if (!r) return;
    r.step++;
    if (r.step >= OFFSETS.length) state.review = state.review.filter(x => x !== r);   // 졸업
    else {
      const planned = addDays(r.created, OFFSETS[r.step]);
      r.due = planned > date ? planned : addDays(date, 1);   // 늦게 했으면 내일 이후로
    }
  });
}

// 규칙 2: 최근 3일 완료율로 부하 계수를 조정한다
function adjustLoad(date) {
  if (state.loadDate !== date) { state.loadDate = date; state.loadBase = state.load; }
  let load = state.loadBase;
  const recent = Object.keys(state.days).filter(d => d <= date && state.days[d].tasks && state.days[d].tasks.length).sort().slice(-3);
  if (recent.length < 3) { state.load = load; return `기록이 3일 쌓이면 분량을 자동으로 조정하기 시작해요 (지금 ${recent.length}일)`; }
  const avg = recent.reduce((t, d) => t + completion(state.days[d]), 0) / 3;
  const easy = recent.filter(d => state.days[d].difficulty === "easy").length;
  let msg = `최근 3일 완료율 ${Math.round(avg * 100)}%`;
  if (avg < 0.6) { load -= 0.2; msg += " → 내일 분량을 줄일게요. 못 지키는 계획보다 지키는 계획이 낫습니다"; }
  else if (avg > 0.9 && easy >= 2) { load += 0.1; msg += "에 쉬움이 많았어요 → 내일 분량을 조금 늘릴게요"; }
  else msg += " → 지금 분량을 유지할게요";
  state.load = Math.round(Math.min(1.2, Math.max(0.6, load)) * 100) / 100;
  return msg;
}

// 앱을 열 때: 지난날 복습 결과를 반영하고, 오늘 계획이 없으면 만든다
function ensureToday() {
  if (!state.settings) return;
  Object.keys(state.days).filter(d => d < TODAY).forEach(applyReviews);
  if (!state.days[TODAY] || !state.days[TODAY].tasks) makePlan(TODAY);
}

// ─────────────────────────────────────────────────────────────
// ⑤ 화면 그리기: state를 보고 HTML을 만든다. 데이터가 바뀌면 render()를 다시 부르면 된다.
// ─────────────────────────────────────────────────────────────
function render() {
  const s = state.settings;
  const day = state.days[TODAY] || { tasks: [] };
  const d = parse(TODAY);
  $("today-label").textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEK[d.getDay()]})`;
  $("dday").textContent = s && s.examDate ? `D-${diffDays(TODAY, s.examDate)}` : "D-?";
  const c = completion(day);
  $("progress").textContent = c === null ? "-" : `${Math.round(c * 100)}%`;
  $("load").textContent = `${Math.round((day.load ?? state.load) * 100)}%`;

  // 오늘
  $("why").textContent = s ? state.lastNote : "먼저 설정 탭에서 수능 날짜와 과목을 넣어 주세요.";
  $("tasks").innerHTML = (day.tasks || []).map(t => `
    <li class="${t.done ? "done" : ""} ${t.reviewId ? "review" : ""}" data-id="${t.id}">
      <input type="checkbox" ${t.done ? "checked" : ""} aria-label="완료">
      <div class="task-body">
        <div class="subj">${esc(t.subject)}<span class="kind">${esc(t.kind)}</span></div>
        <div class="text" contenteditable="true" spellcheck="false">${esc(t.text)}</div>
      </div>
      <span class="min">${t.min}분</span>
    </li>`).join("");

  // 밤 기록
  const opts = s ? s.subjects.filter(x => x.name).map(x => `<option>${esc(x.name)}</option>`).join("") : "";
  $("wrong-subject").innerHTML = opts;
  for (const g of ["difficulty", "mood"]) {
    $(g).querySelectorAll("button").forEach(b => b.classList.toggle("on", String(day[g]) === b.dataset.v));
  }
  $("wrong-list").innerHTML = (day.wrong || []).map((w, i) =>
    `<li>${esc(w.unit)} <small>${esc(w.subject)}</small><button data-i="${i}" aria-label="삭제">✕</button></li>`).join("");

  // 지난 기록: 최근 14일 막대
  const rows = [];
  for (let i = 13; i >= 0; i--) {
    const k = addDays(TODAY, -i), dd = state.days[k], cc = completion(dd);
    if (cc === null) continue;
    const p = parse(k);
    rows.push(`<div class="bar"><span>${p.getMonth() + 1}/${p.getDate()} ${WEEK[p.getDay()]}</span>
      <div class="track"><div class="fill" style="width:${Math.round(cc * 100)}%"></div></div>
      <span>${Math.round(cc * 100)}%</span></div>`);
  }
  $("bars").innerHTML = rows.join("") || `<p class="empty">아직 기록이 없어요.</p>`;
  $("review-list").innerHTML = state.review.length
    ? state.review.slice().sort((a, b) => a.due.localeCompare(b.due)).map(r =>
      `<li>${esc(r.unit)} <small>${esc(r.subject)} · ${r.due.slice(5).replace("-", "/")} · ${r.step + 1}/3</small></li>`).join("")
    : `<li class="empty">없어요</li>`;

  renderQuote();
  renderReading(day);
  renderMath(day);
  renderGoals(day);

  // 설정
  const st = s || defaults();
  $("exam-date").value = st.examDate;
  $("weekday-min").value = st.weekdayMin;
  $("weekend-min").value = st.weekendMin;
  drawSubjects(st.subjects);
}

// ── 오늘의 명언: 날짜 번호를 명언 개수로 나눈 나머지 → 날마다 다음 명언
function renderQuote() {
  const q = window.QUOTES[DAYNO % window.QUOTES.length];
  $("quote-text").textContent = `“${q.text}”`;
  $("quote-by").textContent = `— ${q.by}`;
}

// ── 하루 독서: 지문은 명언과 엇갈리게 7씩 건너뛰며 고른다
const READ = window.READINGS[(DAYNO * 7) % window.READINGS.length];
function renderReading(day) {
  $("read-field").textContent = READ.book ? `${READ.field} · ${READ.book}` : READ.field;
  $("read-title").textContent = READ.title;
  $("read-text").innerHTML = READ.text.split("\n\n").map(p => `<p>${esc(p)}</p>`).join("");
  $("read-q").textContent = READ.q;
  const pick = day.read ? day.read.pick : null;
  $("read-choices").innerHTML = READ.choices.map((c, i) => {
    let cls = "";
    if (pick !== null) cls = i === READ.answer ? "right" : (i === pick ? "wrong" : "");
    return `<button data-i="${i}" class="${cls}" ${pick !== null ? "disabled" : ""}>${"①②③④"[i]} ${esc(c)}</button>`;
  }).join("");
  const why = $("read-why");
  why.hidden = pick === null;
  if (pick !== null) why.textContent = `${pick === READ.answer ? "정답이에요." : `아쉬워요. 정답은 ${"①②③④"[READ.answer]}이에요.`} ${READ.why}`;
}

// ── 그래프: 문제마다 graph 정보가 있으면 SVG로 그린다 (라이브러리 없이)
function plotSVG(g) {
  const W = 560, H = 340, P = 34;
  const [x0, x1] = g.x, [y0, y1] = g.y;
  const X = x => P + (x - x0) / (x1 - x0) * (W - 2 * P);
  const Y = y => H - P - (y - y0) / (y1 - y0) * (H - 2 * P);
  const nice = r => { const raw = r / 8, e = Math.pow(10, Math.floor(Math.log10(raw))); const m = raw / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; };
  const fmt = v => +v.toFixed(4) + "";
  const C = ["var(--main)", "var(--warn)", "#3b82f6", "#a855f7"];
  const cid = "c" + Math.random().toString(36).slice(2, 8);
  let out = `<defs><clipPath id="${cid}"><rect x="${P}" y="${P / 2}" width="${W - 2 * P}" height="${H - P - P / 2}"/></clipPath></defs>`;
  // 격자와 눈금
  const sx = g.xstep || nice(x1 - x0), sy = g.ystep || nice(y1 - y0);
  for (let v = Math.ceil(x0 / sx) * sx; v <= x1 + 1e-9; v += sx) {
    out += `<line x1="${X(v)}" y1="${P / 2}" x2="${X(v)}" y2="${H - P}" class="grid"/>`;
    if (Math.abs(v) > 1e-9) out += `<text x="${X(v)}" y="${Math.min(H - P + 14, Math.max(P, Y(0) + 14))}" class="tick" text-anchor="middle">${fmt(v)}</text>`;
  }
  for (let v = Math.ceil(y0 / sy) * sy; v <= y1 + 1e-9; v += sy) {
    out += `<line x1="${P}" y1="${Y(v)}" x2="${W - P}" y2="${Y(v)}" class="grid"/>`;
    if (Math.abs(v) > 1e-9) out += `<text x="${Math.max(P, Math.min(W - P, X(0))) - 4}" y="${Y(v) + 4}" class="tick" text-anchor="end">${fmt(v)}</text>`;
  }
  // 축
  if (y0 <= 0 && y1 >= 0) out += `<line x1="${P}" y1="${Y(0)}" x2="${W - P}" y2="${Y(0)}" class="axis"/>`;
  if (x0 <= 0 && x1 >= 0) out += `<line x1="${X(0)}" y1="${P / 2}" x2="${X(0)}" y2="${H - P}" class="axis"/>`;
  const path = (f, a, b) => { let d = ""; const n = 240; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (!isFinite(y)) continue; d += (d ? "L" : "M") + X(x).toFixed(1) + "," + Y(Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), y))).toFixed(1); } return d; };
  // 색칠한 영역 (두 함수 사이, 또는 함수와 x축 사이)
  (g.fills || []).forEach(F => {
    const lo = F.lo || (() => 0), n = 120; let d = "";
    for (let i = 0; i <= n; i++) { const x = F.from + (F.to - F.from) * i / n; d += (i ? "L" : "M") + X(x) + "," + Y(F.hi(x)); }
    for (let i = n; i >= 0; i--) { const x = F.from + (F.to - F.from) * i / n; d += "L" + X(x) + "," + Y(lo(x)); }
    out += `<path d="${d}Z" class="fill" clip-path="url(#${cid})"/>`;
  });
  // 가로선 (y = k 같은 것)
  (g.hlines || []).forEach(h => {
    out += `<line x1="${P}" y1="${Y(h.y)}" x2="${W - P}" y2="${Y(h.y)}" class="hline"/>`;
    if (h.label) out += `<text x="${W - P - 4}" y="${Y(h.y) - 6}" class="lbl" text-anchor="end">${esc(h.label)}</text>`;
  });
  // 함수 곡선
  (g.fns || []).forEach((F, i) => {
    out += `<path d="${path(F.f, F.from ?? x0, F.to ?? x1)}" class="curve" clip-path="url(#${cid})" style="stroke:${F.color || C[i]}"/>`;
    if (F.label) {
      const lx = F.lx ?? (x0 + (x1 - x0) * 0.82), ly = F.ly ?? F.f(lx), right = X(lx) > W * 0.68;
      out += `<text x="${X(lx) + (right ? -8 : 6)}" y="${Y(ly) - 8}" class="lbl" text-anchor="${right ? "end" : "start"}" style="fill:${F.color || C[i]}">${esc(F.label)}</text>`;
    }
  });
  // 점
  (g.points || []).forEach(p => {
    out += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4.5" class="pt"/>`;
    if (p.label) out += `<text x="${X(p.x) + 8}" y="${Y(p.y) + (p.below ? 16 : -8)}" class="lbl">${esc(p.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(g.title || "그래프")}">${out}</svg>` + (g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : "");
}

// ── 5분 문제 (수학·국어·영어): 과목마다 하루 기본 1문제, 원하면 2문제 더 (최대 3).
//    하루에 3칸씩 넘어가므로 수학은 대수 → 확통 → 미적분I, 국어는 독서 → 문학 → 문법이 매일 한 번씩 나온다.
const MATH_MAX = 3;
const BANKS = {
  math: { name: "수학", key: "maths", list: window.MATHQ || [] },
  kor:  { name: "국어", key: "kors",  list: window.KORQ || [] },
  eng:  { name: "영어", key: "engs",  list: window.ENGQ || [] },
};
let qsub = "math";
const B = () => BANKS[qsub];
const qIdx = k => (DAYNO * MATH_MAX + k) % Math.max(1, B().list.length);
const answerIdx = Q => Q.ans != null ? Q.ans : Q.choices.indexOf(Q.answer);
function mathList(day) {
  const key = B().key;
  if (!day[key]) day[key] = [{ tries: 0 }];
  return day[key];
}
// 지문 표시: [[ ]]는 밑줄, 빈 줄은 문단, 줄바꿈은 그대로 (시)
const richText = t => esc(t).split("\n\n").map(p => `<p>${p.replace(/\[\[(.+?)\]\]/g, "<u>$1</u>").replace(/\n/g, "<br>")}</p>`).join("");
function renderMath(day) {
  document.querySelectorAll("#qsub button").forEach(b => b.classList.toggle("on", b.dataset.s === qsub));
  const bank = B();
  if (!bank.list.length) { $("math-list").innerHTML = ""; return; }
  const list = day[bank.key] || [{ tries: 0 }];
  $("math-count").textContent = `${bank.name} 오늘 ${list.length} / ${MATH_MAX}문제`;
  $("math-list").innerHTML = list.map((m, k) => {
    const Q = bank.list[qIdx(k)], done = !!(m.ok || m.gaveUp), ai = answerIdx(Q);
    let msg = "", cls = "";
    if (m.ok) { msg = `정답! (${m.tries}번 만에${m.tries === 1 ? "" : " · 찍어서 맞힌 건 아닌지 풀이 확인"})`; cls = "right"; }
    else if (m.gaveUp) { msg = `정답은 ${"①②③④⑤"[ai]}${qsub === "math" ? " " + Q.answer : ""}이에요. 해설을 따라가 보고, 다음에 다시 혼자 풀어 보세요.`; cls = "wrong"; }
    else if (m.tries) { msg = `아쉬워요. 다시 해 보세요 (${m.tries}번 시도)`; cls = "wrong"; }
    const givenFirst = Q.box && /주어진/.test(Q.q);
    const box = Q.box ? `<div class="qbox">${qsub === "kor" ? "<b>&lt;보기&gt;</b>" : ""}${richText(Q.box)}</div>` : "";
    const text = typeof Q.choices[0] === "string" && Q.choices.some(c => String(c).length > 12);
    return `<article class="mcard" data-k="${k}">
      <span class="field">${k + 1}번 · ${esc(Q.subject)} · ${esc(Q.unit)}</span>
      ${qsub !== "math" ? `<p class="qstem">${esc(Q.q)}</p>` : ""}
      ${givenFirst ? box : ""}
      ${Q.passage ? `<div class="passage qpass">${richText(Q.passage)}</div>` : ""}
      ${!givenFirst ? box : ""}
      ${qsub === "math" ? `<p class="mathq">${esc(Q.q)}</p>` : ""}
      <div class="mchoices ${text ? "long" : ""}" data-k="${k}">${Q.choices.map((c, i) => {
        const picked = (m.picks || []).includes(i);
        const st = done && i === ai ? "right" : picked ? "wrong" : "";
        return `<button data-i="${i}" class="${st}" ${done || picked ? "disabled" : ""}>${/^[①-⑤]$/.test(String(c)) ? c : `${"①②③④⑤"[i]} ${esc(String(c))}`}</button>`;
      }).join("")}</div>
      <button class="ghost mgive" data-k="${k}" ${done ? "hidden" : ""}>풀이 보기</button>
      <p class="msg ${cls}">${msg}</p>
      ${done && Q.graph ? `<figure class="graph">${plotSVG(Q.graph)}</figure>` : ""}
      ${done ? `<ol class="steps">${Q.steps.map(t => `<li>${esc(t)}</li>`).join("")}</ol>` : ""}
    </article>`;
  }).join("");
  const last = list[list.length - 1];
  const more = $("math-more");
  more.hidden = !(last.ok || last.gaveUp) || list.length >= MATH_MAX;
  more.textContent = `${bank.name} 한 문제 더 풀기 (${MATH_MAX - list.length}개 남음)`;
}

// ── 목표 틀
function goalCards() {
  const g = state.goals;
  const wk = weekStart(TODAY), mk = monthKey(TODAY);
  const d = parse(TODAY);
  const cards = [];
  // 석 달
  if (!g.q) cards.push({ key: "q", title: "석 달 목표", start: true,
    hint: "석 달 뒤에 무엇이 달라져 있어야 하나요? 결과로 적으세요. 예: 3월 모의고사 수학 2등급, 앱 사용자 10명" });
  else if (TODAY > g.q.end) cards.push({ key: "q", title: "석 달 목표", period: `${md(g.q.start)} ~ ${md(g.q.end)}`, items: g.q.items, ended: true,
    hint: "기간이 끝났어요. 무엇을 이뤘고 무엇이 남았는지 돌아본 뒤 새로 세우세요." });
  else cards.push({ key: "q", title: "석 달 목표", period: `${md(g.q.start)} ~ ${md(g.q.end)} · ${diffDays(TODAY, g.q.end)}일 남음`, items: g.q.items,
    hint: "석 달 뒤에 무엇이 달라져 있어야 하나요? 결과로 적으세요. 예: 3월 모의고사 수학 2등급" });
  // 한 달, 일주일
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  cards.push({ key: "m", title: `${d.getMonth() + 1}월 목표`, period: `${lastDay - d.getDate()}일 남음`, items: g.m[mk] || [],
    hint: "석 달 목표를 위해 이번 달 안에 끝낼 것. 예: 수열 단원 개념 + 기출 100문항" });
  cards.push({ key: "w", title: "이번 주 목표", period: `${md(wk)} ~ ${md(addDays(wk, 6))}`, items: g.w[wk] || [],
    hint: "이번 달 목표를 위해 이번 주에 끝낼 분량. ‘오늘로’를 누르면 오늘 할 일에 들어가요." });
  return cards;
}
function goalList(key) {   // 카드 열쇠로 실제 배열을 찾아 준다 (없으면 만든다)
  const g = state.goals;
  if (key === "q") return g.q.items;
  if (key === "m") return g.m[monthKey(TODAY)] || (g.m[monthKey(TODAY)] = []);
  return g.w[weekStart(TODAY)] || (g.w[weekStart(TODAY)] = []);
}
function renderGoals(day) {
  const html = goalCards().map(c => `
    <div class="goal-card" data-key="${c.key}">
      <h3>${esc(c.title)} ${c.period ? `<small>${esc(c.period)}</small>` : ""}</h3>
      <p class="hint ${c.ended ? "ended" : ""}">${esc(c.hint)}</p>
      ${c.start ? `<button class="primary" data-act="q-start">석 달 목표 세우기 시작</button>` : `
      <ul>${c.items.map(it => `
        <li class="${it.done ? "done" : ""}" data-id="${it.id}">
          <input type="checkbox" data-act="toggle" ${it.done ? "checked" : ""} aria-label="달성">
          <span>${esc(it.text)}</span>
          ${c.key === "w" && !it.done ? `<button data-act="to-today">오늘로</button>` : ""}
          <button data-act="del" aria-label="삭제">✕</button>
        </li>`).join("")}</ul>
      ${c.ended ? `<button class="primary" data-act="q-renew">돌아봤어요, 새 석 달 시작</button>` : `
      <div class="row"><input placeholder="목표 추가" maxlength="40" data-input><button data-act="add">추가</button></div>`}`}
    </div>`).join("");
  // 오늘 카드: 할 일 탭과 연결
  const t = day.tasks || [];
  const today = `
    <div class="goal-card" data-key="t">
      <h3>오늘 <small>할 일 ${t.length}개 · 완료 ${t.filter(x => x.done).length}개</small></h3>
      <p class="hint">자동으로 짜인 계획에 내가 꼭 할 일을 더할 수 있어요.</p>
      <div class="row"><input placeholder="예: 수학 수열 기출 10문항" maxlength="40" data-input>
        <input type="number" value="30" min="10" step="10" style="flex:0 0 80px" aria-label="분" data-min>
        <button data-act="today-add">추가</button></div>
    </div>`;
  $("goal-cards").innerHTML = html + today;

  // 오늘 탭 위쪽 한 줄: 이번 주 목표 진행
  const wl = state.goals.w[weekStart(TODAY)] || [];
  const next = wl.find(x => !x.done);
  $("goal-line").innerHTML = wl.length
    ? `이번 주 목표 <b>${wl.filter(x => x.done).length}/${wl.length}</b>${next ? ` · 다음: ${esc(next.text)}` : " · 모두 달성!"}`
    : `목표 탭에서 이번 주 목표를 정해 보세요.`;
}

function drawSubjects(list) {
  $("subjects").innerHTML = `<div class="subject subject-head"><span>과목</span><span>현재 등급</span><span>목표 등급</span><span></span></div>` +
    list.map(x => `<div class="subject">
      <input value="${esc(x.name)}" placeholder="과목명" aria-label="과목명">
      <input type="number" min="1" max="9" value="${x.now}" aria-label="현재 등급">
      <input type="number" min="1" max="9" value="${x.goal}" aria-label="목표 등급">
      <button aria-label="과목 삭제">✕</button></div>`).join("");
}

// 처음 쓰는 사람을 위한 기본값 (수능 날짜는 예상일 — 발표된 날짜로 고쳐 주세요)
function defaults() {
  return {
    examDate: "2027-11-18", weekdayMin: 180, weekendMin: 360,
    subjects: [{ name: "국어", now: 3, goal: 2 }, { name: "수학", now: 3, goal: 1 }, { name: "영어", now: 2, goal: 1 }, { name: "탐구", now: 3, goal: 2 }]
  };
}
const readSubjects = () => [...$("subjects").querySelectorAll(".subject:not(.subject-head)")].map(r => {
  const [n, a, b] = r.querySelectorAll("input");
  return { name: n.value.trim(), now: Math.min(9, Math.max(1, +a.value || 5)), goal: Math.min(9, Math.max(1, +b.value || 3)) };
});

// ─────────────────────────────────────────────────────────────
// ⑥ 버튼 연결
// ─────────────────────────────────────────────────────────────
const show = v => {
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.view === v));
  document.querySelectorAll(".view").forEach(x => x.classList.toggle("on", x.id === v));
  window.scrollTo(0, 0);
};
document.querySelector("nav").addEventListener("click", e => { if (e.target.dataset.view) show(e.target.dataset.view); });

// 할 일 체크 / 글자 고치기
const findTask = el => (state.days[TODAY].tasks || []).find(t => t.id === el.closest("li").dataset.id);
$("tasks").addEventListener("change", e => { const t = findTask(e.target); t.done = e.target.checked; save(); render(); });
$("tasks").addEventListener("focusout", e => {
  if (!e.target.classList.contains("text")) return;
  const t = findTask(e.target); t.text = e.target.textContent.trim() || t.text; save();
});
$("tasks").addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing && e.target.classList.contains("text")) { e.preventDefault(); e.target.blur(); } });

// 두 번 눌러야 실행되는 버튼 (실수 방지)
function twice(btn, label, fn) {
  const orig = btn.textContent;
  btn.addEventListener("click", () => {
    if (btn.dataset.armed) { delete btn.dataset.armed; btn.textContent = orig; fn(); return; }
    btn.dataset.armed = 1; btn.textContent = label;
    setTimeout(() => { delete btn.dataset.armed; btn.textContent = orig; }, 3000);
  });
}
twice($("regen"), "한 번 더 누르면 체크가 지워지고 새로 만들어요", () => { if (state.settings) { makePlan(TODAY); render(); } });

// 하루 독서: 10분 타이머와 문제
let left = 600, timerId = null;
const showTime = () => {
  $("timer").textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
  $("timer").classList.toggle("over", left === 0);
};
$("timer-btn").addEventListener("click", () => {
  if (timerId) { clearInterval(timerId); timerId = null; $("timer-btn").textContent = "계속"; return; }
  if (left === 0) left = 600;
  $("timer-btn").textContent = "멈춤";
  timerId = setInterval(() => {
    left--; showTime();
    if (left === 0) { clearInterval(timerId); timerId = null; $("timer-btn").textContent = "다시"; }
  }, 1000);
});
$("read-choices").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.disabled) return;
  const day = state.days[TODAY] || (state.days[TODAY] = { wrong: [] });
  day.read = { pick: +b.dataset.i, ok: +b.dataset.i === READ.answer };
  save(); render();
});

// 5분 수학: 타이머와 채점 (독서 타이머와 따로 돈다)
let mleft = 300, mtimer = null;
const mshow = () => { $("mtimer").textContent = `${Math.floor(mleft / 60)}:${pad(mleft % 60)}`; $("mtimer").classList.toggle("over", mleft === 0); };
const mstop = () => { clearInterval(mtimer); mtimer = null; };
$("mtimer-btn").addEventListener("click", () => {
  if (mtimer) { mstop(); $("mtimer-btn").textContent = "계속"; return; }
  if (mleft === 0) mleft = 300;
  $("mtimer-btn").textContent = "멈춤";
  mtimer = setInterval(() => {
    mleft--; mshow();
    if (mleft === 0) { mstop(); $("mtimer-btn").textContent = "다시"; }
  }, 1000);
});
const mathDay = () => state.days[TODAY] || (state.days[TODAY] = { wrong: [] });
$("math-list").addEventListener("click", e => {
  const give = e.target.closest(".mgive");
  const pick = e.target.closest(".mchoices button");
  if (!give && !pick) return;
  const k = +(give ? give.dataset.k : pick.parentElement.dataset.k);
  const m = mathList(mathDay())[k];
  if (give) m.gaveUp = true;
  else {
    const i = +pick.dataset.i;
    m.tries = (m.tries || 0) + 1;
    if (i === answerIdx(B().list[qIdx(k)])) m.ok = true;
    else (m.picks || (m.picks = [])).push(i);
  }
  if (m.ok || m.gaveUp) mstop();
  save(); render();
});
// 과목 바꾸기: 타이머는 5분으로 되돌린다
$("qsub").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.dataset.s === qsub) return;
  qsub = b.dataset.s;
  mstop(); mleft = 300; mshow(); $("mtimer-btn").textContent = "시작";
  render();
});
// 한 문제 더: 타이머를 5분으로 되돌리고 새 문제를 연다
$("math-more").addEventListener("click", () => {
  const list = mathList(mathDay());
  if (list.length >= MATH_MAX) return;
  list.push({ tries: 0 });
  mstop(); mleft = 300; mshow(); $("mtimer-btn").textContent = "시작";
  save(); render();
  const cards = document.querySelectorAll(".mcard");
  cards[cards.length - 1].scrollIntoView({ behavior: "smooth", block: "start" });
});

// 목표 틀: 카드 안의 버튼은 data-act 이름으로 구분한다
$("goal-cards").addEventListener("click", e => {
  const act = e.target.dataset.act; if (!act) return;
  const card = e.target.closest(".goal-card"), key = card.dataset.key;
  const g = state.goals;
  if (act === "q-start" || act === "q-renew") {
    if (g.q) g.past.push(g.q);
    g.q = { start: TODAY, end: addDays(addMonths(TODAY, 3), -1), items: [] };
  } else if (act === "add") {
    const inp = card.querySelector("[data-input]"), text = inp.value.trim(); if (!text) return;
    goalList(key).push({ id: uid(), text, done: false });
  } else if (act === "today-add") {
    const text = card.querySelector("[data-input]").value.trim(); if (!text || !state.days[TODAY] || !state.days[TODAY].tasks) return;
    const min = Math.max(10, +card.querySelector("[data-min]").value || 30);
    state.days[TODAY].tasks.push({ id: uid(), subject: "내 할 일", kind: "직접", text, min, done: false });
  } else {
    const list = goalList(key), id = e.target.closest("li").dataset.id, it = list.find(x => x.id === id);
    if (act === "toggle") it.done = e.target.checked;
    if (act === "del") list.splice(list.indexOf(it), 1);
    if (act === "to-today" && state.days[TODAY] && state.days[TODAY].tasks) {
      state.days[TODAY].tasks.push({ id: uid(), subject: "이번 주 목표", kind: "목표", text: it.text, min: 30, done: false });
    }
  }
  save(); render();
});
$("goal-cards").addEventListener("keydown", e => {
  // isComposing: 한글을 조합하는 중에 누른 Enter는 무시해야 마지막 글자가 두 번 들어가지 않는다
  if (e.key !== "Enter" || e.isComposing || !e.target.matches("[data-input]")) return;
  e.target.closest(".goal-card").querySelector("[data-act=add],[data-act=today-add]").click();
});

// 밤 기록
for (const g of ["difficulty", "mood"]) {
  $(g).addEventListener("click", e => {
    const v = e.target.dataset.v; if (!v) return;
    const day = state.days[TODAY] || (state.days[TODAY] = { wrong: [] });
    day[g] = g === "mood" ? +v : v; save(); render();
  });
}
const addWrong = () => {
  const unit = $("wrong-unit").value.trim(); if (!unit || !$("wrong-subject").value) return;
  const day = state.days[TODAY] || (state.days[TODAY] = { wrong: [] });
  (day.wrong = day.wrong || []).push({ subject: $("wrong-subject").value, unit });
  $("wrong-unit").value = ""; save(); render(); $("wrong-unit").focus();
};
$("wrong-add").addEventListener("click", addWrong);
$("wrong-unit").addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) addWrong(); });
$("wrong-list").addEventListener("click", e => {
  if (e.target.dataset.i === undefined) return;
  state.days[TODAY].wrong.splice(+e.target.dataset.i, 1); save(); render();
});
$("night-save").addEventListener("click", () => {
  const day = state.days[TODAY];
  if (!state.settings || !day || !day.tasks) { $("night-msg").textContent = "먼저 설정을 저장해 주세요."; return; }
  if (!day.difficulty || !day.mood) { $("night-msg").textContent = "난이도와 컨디션을 골라 주세요."; return; }
  // 틀린 단원을 복습 대기열에 넣는다. 같은 날 다시 저장해도 중복되지 않게 그날 것만 새로 만든다.
  state.review = state.review.filter(r => r.created !== TODAY || r.step > 0);
  (day.wrong || []).forEach(w => state.review.push({ id: uid(), subject: w.subject, unit: w.unit, created: TODAY, step: 0, due: addDays(TODAY, 1) }));
  applyReviews(TODAY);
  day.logged = true;
  const msg = adjustLoad(TODAY);
  save(); render();
  $("night-msg").textContent = `저장했어요. ${msg}.`;
});

// 설정
$("subject-add").addEventListener("click", () => drawSubjects([...readSubjects(), { name: "", now: 3, goal: 2 }]));
$("subjects").addEventListener("click", e => {
  if (e.target.tagName !== "BUTTON") return;
  e.target.closest(".subject").remove();
});
$("settings-save").addEventListener("click", () => {
  const subjects = readSubjects().filter(x => x.name);
  if (!$("exam-date").value || !subjects.length) { $("settings-msg").textContent = "수능 날짜와 과목을 하나 이상 넣어 주세요."; return; }
  state.settings = {
    examDate: $("exam-date").value,
    weekdayMin: Math.max(30, +$("weekday-min").value || 180),
    weekendMin: Math.max(30, +$("weekend-min").value || 360),
    subjects
  };
  makePlan(TODAY); render(); show("today");
});

// 데이터 복사·불러오기·초기화
$("export").addEventListener("click", async () => {
  const box = $("data-box"); box.hidden = false; box.value = JSON.stringify(state); box.select();
  try { await navigator.clipboard.writeText(box.value); $("settings-msg").textContent = "복사했어요."; }
  catch (e) { $("settings-msg").textContent = "아래 글을 직접 복사하세요."; }
});
$("import").addEventListener("click", () => {
  const box = $("data-box");
  if (box.hidden || !box.value.trim()) { box.hidden = false; box.value = ""; box.focus(); $("settings-msg").textContent = "복사해 둔 기록을 붙여 넣고 한 번 더 누르세요."; return; }
  try { state = Object.assign(blank(), JSON.parse(box.value)); save(); ensureToday(); render(); box.hidden = true; $("settings-msg").textContent = "불러왔어요."; }
  catch (e) { $("settings-msg").textContent = "형식이 맞지 않아요."; }
});
twice($("reset"), "한 번 더 누르면 모든 기록이 지워져요", () => { state = blank(); save(); render(); show("settings"); });

// ─────────────────────────────────────────────────────────────
// ⑦ 계정: Supabase로 회원가입·로그인하고, state를 서버의 study_state 표에 한 줄로 저장한다.
//    서버 연결 정보(config.js)가 비어 있거나 라이브러리를 못 불러오면 손님 모드로 남는다.
// ─────────────────────────────────────────────────────────────
const cfg = window.SUPABASE_CONFIG || {};
let sb = null, user = null, pushTimer = null;
try { if (cfg.url && cfg.anonKey && window.supabase) sb = window.supabase.createClient(cfg.url, cfg.anonKey); } catch (e) { sb = null; }

// Supabase 오류 문구를 알아듣기 쉬운 말로
const korean = err => {
  const m = (err && err.message) || String(err);
  if (/Invalid login credentials/i.test(m)) return "이메일이나 비밀번호가 맞지 않아요.";
  if (/Email not confirmed/i.test(m)) return "메일함에서 인증 링크를 먼저 눌러 주세요.";
  if (/already registered|already been registered/i.test(m)) return "이미 가입된 이메일이에요. 로그인해 주세요.";
  if (/Password should be/i.test(m)) return "비밀번호는 8자 이상으로 해 주세요.";
  if (/rate limit/i.test(m)) return "너무 자주 시도했어요. 잠시 뒤에 다시 해 주세요.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "서버에 연결하지 못했어요. 인터넷을 확인해 주세요.";
  return "문제가 생겼어요: " + m;
};

// 서버로 올리기: 저장이 연달아 일어나도 1.5초 뒤 한 번만 올린다 (디바운스)
function pushSoon() {
  if (!sb || !user) return;
  clearTimeout(pushTimer);
  $("acc-sync").textContent = "저장 중…";
  pushTimer = setTimeout(pushNow, 1500);
}
async function pushNow() {
  if (!sb || !user) return;
  const { error } = await sb.from("study_state").upsert({ user_id: user.id, data: state, updated_at: new Date().toISOString() });
  $("acc-sync").textContent = error ? korean(error) : `서버에 저장됨 · ${new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}`;
}

// 로그인 직후: 서버에 기록이 있으면 그것을 쓰고, 없으면 지금 이 기기의 기록을 올린다
async function pullOnLogin() {
  const { data, error } = await sb.from("study_state").select("data").eq("user_id", user.id).maybeSingle();
  if (error) { $("acc-sync").textContent = korean(error); return; }
  if (data && data.data && data.data.settings) {
    state = Object.assign(blank(), data.data);
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    $("acc-sync").textContent = "서버의 기록을 불러왔어요.";
  } else {
    await pushNow();
    $("acc-sync").textContent = "이 기기의 기록을 서버에 올렸어요.";
  }
  ensureToday(); render();
  if (!state.settings) show("settings");
}

function renderAccount() {
  $("acc-off").hidden = !!sb;
  $("acc-login").disabled = $("acc-signup").disabled = !sb;
  $("acc-guest").hidden = !!user;
  $("acc-user").hidden = !user;
  $("account-btn").textContent = user ? user.email.split("@")[0] : "로그인";
  if (user) $("acc-who").textContent = user.email;
}

$("account-btn").addEventListener("click", () => show("account"));

async function authAction(kind) {
  const email = $("acc-email").value.trim(), pw = $("acc-pw").value;
  if (!email || pw.length < 8) { $("acc-msg").textContent = "이메일과 8자 이상 비밀번호를 넣어 주세요."; return; }
  $("acc-msg").textContent = kind === "up" ? "가입하는 중…" : "로그인하는 중…";
  try {
    if (kind === "up") {
      const redirect = location.protocol.startsWith("http") ? location.origin + location.pathname : undefined;
      const { data, error } = await sb.auth.signUp({ email, password: pw, options: { emailRedirectTo: redirect } });
      if (error) throw error;
      $("acc-msg").textContent = data.session ? "가입했어요!" : "가입 신청 완료! 메일함에서 인증 링크를 누른 뒤 로그인해 주세요.";
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password: pw });
      if (error) throw error;
      $("acc-msg").textContent = "";
    }
    $("acc-pw").value = "";
  } catch (e) { $("acc-msg").textContent = korean(e); }
}
$("acc-form").addEventListener("submit", e => { e.preventDefault(); if (sb) authAction("in"); });
$("acc-signup").addEventListener("click", () => { if (sb) authAction("up"); });

// 로그아웃: 공용 컴퓨터에 기록이 남지 않게 이 기기의 기록도 지운다
$("acc-logout").addEventListener("click", async () => {
  clearTimeout(pushTimer); await pushNow();
  await sb.auth.signOut();
});
twice($("acc-wipe"), "한 번 더 누르면 서버 기록이 지워져요", async () => {
  const { error } = await sb.from("study_state").delete().eq("user_id", user.id);
  $("acc-sync").textContent = error ? korean(error) : "서버에서 지웠어요. 이 기기의 기록은 남아 있고, 다음 저장 때 다시 올라가요.";
});

if (sb) {
  sb.auth.onAuthStateChange((event, session) => {
    const was = user;
    user = session ? session.user : null;
    renderAccount();
    // 로그인 이벤트에서 바로 DB를 부르면 라이브러리가 멈출 수 있어서 한 박자 뒤에 부른다
    if (user && (!was || was.id !== user.id)) setTimeout(pullOnLogin, 0);
    if (!user && was) {
      state = blank();
      try { localStorage.removeItem(KEY); } catch (e) {}
      render(); show("account");
    }
  });
}

// 시작
ensureToday();
render();
renderAccount();
if (!state.settings) show("settings");
}
