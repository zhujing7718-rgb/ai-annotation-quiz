let current = [];
let answers = {};
let submitted = false;

const $ = (id) => document.getElementById(id);

const PAGES = {
  outline: { btn: "tabOutline", page: "outlinePage" },
  key: { btn: "tabKey", page: "keyPage" },
  know: { btn: "tabKnow", page: "knowPage" },
  quiz: { btn: "tabQuiz", page: "quizPage" },
};

function toOptions(q) {
  if (Array.isArray(q.options)) {
    return { A: q.options[0], B: q.options[1] };
  }
  return q.options;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startQuiz() {
  const filter = $("unitFilter").value;
  let pool = QUESTIONS.slice();
  if (filter !== "全部") pool = pool.filter((q) => q.category === filter);
  current = shuffle(pool).slice(0, 10);
  answers = {};
  submitted = false;
  $("resultBar").classList.add("hidden");
  renderQuestions();
}

function renderQuestions() {
  const box = $("quizBox");
  if (current.length === 0) {
    box.innerHTML = '<div class="card meta">该分类下暂无题目。</div>';
    return;
  }
  box.innerHTML = current
    .map((q, i) => {
      const opts = toOptions(q);
      const optKeys = Object.keys(opts);
      const optsHtml = optKeys
        .map((k) => {
          let cls = "opt";
          if (submitted) {
            cls += " disabled";
            if (k === q.answer) cls += " correct";
            else if (answers[i] === k) cls += " wrong";
          } else if (answers[i] === k) {
            cls += " selected";
          }
          return `<div class="${cls}" data-q="${i}" data-k="${k}">
            <span class="tag">${k}</span><span>${opts[k]}</span>
          </div>`;
        })
        .join("");
      const badgeType = q.type === "judge" ? "judge" : "single";
      const typeText = q.type === "judge" ? "判断题" : "单选题";
      return `<div class="q-card">
        <div class="q-head">
          <span class="badge ${badgeType}">${typeText}</span>
          <span class="badge cat">${q.category}</span>
          <span class="meta">第 ${i + 1} 题</span>
        </div>
        <div class="q-title">${q.q}</div>
        <div class="opts">${optsHtml}</div>
        ${submitted ? resultHtml(q) : ""}
      </div>`;
    })
    .join("");

  box.querySelectorAll(".opt").forEach((el) => {
    el.addEventListener("click", () => {
      if (submitted) return;
      answers[el.dataset.q] = el.dataset.k;
      renderQuestions();
    });
  });
}

function resultHtml(q) {
  const correct = q.answer;
  const chosen = answers[current.indexOf(q)];
  const ok = chosen === correct;
  const opts = toOptions(q);
  return `<div class="result-line ${ok ? "ok" : "bad"}">
    ${ok ? "✔ 回答正确" : "✘ 回答错误"}
    　正确答案：<b>${correct}. ${opts[correct]}</b>
    <div class="explain"><b>解析：</b>${q.explain}</div>
  </div>`;
}

function submitQuiz() {
  if (current.length === 0) return;
  const unanswered = current.filter((_, i) => !answers[i]).length;
  if (unanswered > 0 && !confirm(`还有 ${unanswered} 题未作答，确定提交吗？`)) return;
  submitted = true;
  let right = 0;
  current.forEach((q, i) => { if (answers[i] === q.answer) right++; });
  const pct = Math.round((right / current.length) * 100);
  const bar = $("resultBar");
  bar.classList.remove("hidden");
  bar.innerHTML = `<div class="score-bar">本次得分：${right} / ${current.length}（${pct} 分）</div>
    <div class="meta">错题已标红并附上正确答案与解析，可对照复习后再来一组。</div>`;
  renderQuestions();
  bar.scrollIntoView({ behavior: "smooth" });
}

function switchTab(name) {
  Object.keys(PAGES).forEach((key) => {
    $("" + PAGES[key].page).classList.toggle("hidden", key !== name);
    $("" + PAGES[key].btn).classList.toggle("active", key === name);
  });
}

Object.keys(PAGES).forEach((key) => {
  $(PAGES[key].btn).addEventListener("click", () => switchTab(key));
});

$("btnStart").addEventListener("click", startQuiz);
$("btnSubmit").addEventListener("click", submitQuiz);
$("btnAgain").addEventListener("click", startQuiz);

(function init() {
  const cats = ["全部", ...new Set(QUESTIONS.map((q) => q.category))];
  const sel = $("unitFilter");
  sel.innerHTML = cats.map((c) => `<option>${c}</option>`).join("");
  $("totalCount").textContent = QUESTIONS.length;
})();
