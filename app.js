// ============================================================
// APP — state, screens, video player, task rendering, scoring
// ============================================================
const LS_KEY = "musicQuestState_v1";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let state = loadState();
let currentSceneId = null;
let dialogueState = null;

// ---------- STATE ----------
function defaultState() {
  return {
    name: "",
    currentScreen: "start",
    completedScenes: [],
    unlockedScenes: [1],
    scores: {},
    loyalty: {},
    answers: {},
    totalScore: 0,
    finished: false
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    return Object.assign(defaultState(), s);
  } catch { return defaultState(); }
}
function saveState() {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}
function resetState() {
  if (!confirm("Пройти заново? Весь прогресс будет удалён.")) return;
  localStorage.removeItem(LS_KEY);
  state = defaultState();
  showScreen("start");
}

// ---------- SCREENS ----------
function showScreen(name) {
  $$(".screen").forEach(s => s.classList.remove("active"));
  $(`#screen-${name}`).classList.add("active");
  state.currentScreen = name;
  saveState();
  window.scrollTo(0, 0);

  if (name === "start") renderStart();
  if (name === "hub") renderHub();
  if (name === "results") renderResults();
}

function renderStart() {
  $("#inp-name").value = state.name || "";
  const hasProgress = state.unlockedScenes.length > 1 || Object.keys(state.scores).length > 0;
  $("#btn-continue").hidden = !hasProgress;
}

function renderHub() {
  const completed = state.completedScenes.length;
  $("#hub-progress").textContent = completed;
  $("#hub-total").textContent = state.totalScore;
  $("#hub-max").textContent = QUEST.maxTotal;

  $$(".scene-node").forEach(n => {
    const id = +n.dataset.scene;
    n.classList.remove("locked", "completed", "current");
    if (state.completedScenes.includes(id)) n.classList.add("completed");
    else if (state.unlockedScenes.includes(id)) n.classList.add("current");
    else n.classList.add("locked");
  });
}

// ---------- VIDEO PLAYER ----------
const video = $("#video");
let ccOn = false;
let currentCues = [];

function setupVideo(scene) {
  video.innerHTML = "";
  video.poster = scene.poster;
  video.src = scene.video;
  const track = document.createElement("track");
  track.kind = "subtitles";
  track.label = "English";
  track.srclang = "en";
  track.src = scene.vtt;
  track.default = true;
  video.appendChild(track);
  video.load();

  $("#media-fallback").hidden = true;
  video.onerror = () => {
    $("#media-fallback").hidden = false;
    $("#fallback-text").textContent = `Media file not found: ${scene.video} — replace with your recording.`;
  };

  loadVTT(scene.vtt);
  ccOn = false;
  $("#cc-overlay").hidden = true;
  $("#btn-cc").classList.remove("active");
  updatePlayBtn(false);
}

function loadVTT(url) {
  currentCues = [];
  fetch(url).then(r => r.ok ? r.text() : "").then(text => {
    if (!text) return;
    currentCues = parseVTT(text);
  }).catch(() => {});
}

function parseVTT(text) {
  const cues = [];
  const blocks = text.split(/\n\n+/);
  for (const b of blocks) {
    const lines = b.trim().split("\n");
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/(\d{1,2}:)?(\d{2}):(\d{2})\.(\d{3})\s*-->\s*(\d{1,2}:)?(\d{2}):(\d{2})\.(\d{3})/);
      if (m) {
        const start = (+m[2] || 0) * 60 + +m[3] + +m[4] / 1000 + (m[1] ? parseInt(m[1]) * 3600 : 0);
        const end = (+m[6] || 0) * 60 + +m[7] + +m[8] / 1000 + (m[5] ? parseInt(m[5]) * 3600 : 0);
        const txt = lines.slice(i + 1).join("\n").trim();
        cues.push({ start, end, text: txt });
        break;
      }
    }
  }
  return cues;
}

function fmtTime(s) {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}
function updatePlayBtn(playing) {
  $("#btn-play").textContent = playing ? "⏸" : "▶";
}
function updateCC() {
  const t = video.currentTime;
  const cue = currentCues.find(c => t >= c.start && t <= c.end);
  const ov = $("#cc-overlay");
  if (ccOn && cue) { ov.textContent = cue.text; ov.hidden = false; }
  else ov.hidden = true;
}

$("#btn-play").onclick = () => {
  if (video.paused) video.play().catch(() => {});
  else video.pause();
};
video.onplay = () => updatePlayBtn(true);
video.onpause = () => updatePlayBtn(false);
video.ontimeupdate = () => {
  $("#timecode").textContent = `${fmtTime(video.currentTime)} / ${fmtTime(video.duration)}`;
  updateCC();
};
$("#btn-rew").onclick = () => video.currentTime = Math.max(0, video.currentTime - 10);
$("#btn-fwd").onclick = () => video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
$("#btn-mute").onclick = () => {
  video.muted = !video.muted;
  $("#btn-mute").textContent = video.muted ? "🔇" : "🔊";
};
$("#btn-cc").onclick = () => {
  ccOn = !ccOn;
  $("#btn-cc").classList.toggle("active", ccOn);
  if (!ccOn) $("#cc-overlay").hidden = true;
  else updateCC();
};

// ---------- SCENE ----------
function openScene(id) {
  const scene = QUEST.scenes.find(s => s.id === id);
  if (!scene || !state.unlockedScenes.includes(id)) return;
  currentSceneId = id;
  $("#scene-title").textContent = scene.title;
  $("#scene-context").innerHTML = scene.context;
  setupVideo(scene);
  renderTasks(scene);
  $("#feedback").hidden = true;
  $("#btn-next").hidden = true;
  $("#btn-retry").hidden = true;
  $("#btn-check").disabled = false;
  showScreen("scene");
}

function renderTasks(scene) {
  const c = $("#tasks-container");
  c.innerHTML = "";
  scene.tasks.forEach((task, ti) => {
    const wrap = document.createElement("div");
    wrap.className = "task";
    wrap.dataset.ti = ti;
    wrap.innerHTML = `<h4 class="task-title">${task.title}</h4>`;
    if (task.type === "mcq") renderMCQ(wrap, task, ti);
    else if (task.type === "match") renderMatch(wrap, task, ti);
    else if (task.type === "gap") renderGap(wrap, task, ti);
    else if (task.type === "dialogue") renderDialogue(wrap, task, ti, scene);
    else if (task.type === "reorder") renderReorder(wrap, task, ti);
    else if (task.type === "listen") renderListen(wrap, task, ti);
    else if (task.type === "error") renderError(wrap, task, ti);
    else if (task.type === "who") renderWho(wrap, task, ti);
    else if (task.type === "build") renderBuild(wrap, task, ti);
    else if (task.type === "sms") renderSMS(wrap, task, ti);
    c.appendChild(wrap);
  });
}

// ---------- TASK RENDERERS ----------
function renderMCQ(wrap, task, ti) {
  task.items.forEach((it, qi) => {
    const q = document.createElement("div");
    q.className = "task-q";
    q.dataset.qi = qi;
    q.innerHTML = `<p class="q-text">${qi + 1}. ${it.q}</p><div class="opts"></div><div class="fb-slot"></div>`;
    const opts = q.querySelector(".opts");
    it.opts.forEach((o, oi) => {
      const b = document.createElement("button");
      b.className = "opt";
      b.textContent = o;
      b.onclick = () => {
        q.querySelectorAll(".opt").forEach(x => x.classList.remove("selected"));
        b.classList.add("selected");
        setAnswer(ti, qi, oi);
      };
      opts.appendChild(b);
    });
    wrap.appendChild(q);
  });
}

function renderMatch(wrap, task, ti) {
  const shuffled = [...task.pairs.map(p => p.r), ...(task.extra || [])].sort(() => Math.random() - 0.5);
  task.pairs.forEach((p, qi) => {
    const q = document.createElement("div");
    q.className = "task-q";
    q.dataset.qi = qi;
    q.innerHTML = `<div class="match-grid"><div class="match-left">${p.l}</div><div class="match-arrow">→</div><select class="q-select"><option value="">—</option>${shuffled.map(s => `<option>${s}</option>`).join("")}</select></div><div class="fb-slot"></div>`;
    q.querySelector("select").onchange = e => setAnswer(ti, qi, e.target.value);
    wrap.appendChild(q);
  });
}

function renderGap(wrap, task, ti) {
  task.items.forEach((it, qi) => {
    const q = document.createElement("div");
    q.className = "task-q";
    q.dataset.qi = qi;
    q.innerHTML = `<p class="q-text">${qi + 1}. ${it.q}</p><select class="q-select"><option value="">—</option>${it.opts.map(o => `<option>${o}</option>`).join("")}</select><div class="fb-slot"></div>`;
    q.querySelector("select").onchange = e => setAnswer(ti, qi, e.target.value);
    wrap.appendChild(q);
  });
}

function renderDialogue(wrap, task, ti, scene) {
  dialogueState = { step: 0, loyalty: 50, history: [], done: false, success: false };
  state.loyalty[scene.id] = 50;

  const box = document.createElement("div");
  box.className = "dialogue";
  box.innerHTML = `
    <div class="loyalty-label">Loyalty: <span id="loy-val">50</span>/100</div>
    <div class="loyalty-bar"><div class="loyalty-fill" id="loy-fill" style="width:50%"></div></div>
    <div id="d-log"></div>
    <div id="d-choices" class="d-choices"></div>
    <div class="fb-slot"></div>`;
  wrap.appendChild(box);
  renderDialogueStep(scene);
}

function renderDialogueStep(scene) {
  const d = scene.dialogue;
  const log = $("#d-log");
  const ch = $("#d-choices");
  ch.innerHTML = "";
  if (dialogueState.step >= d.steps.length || dialogueState.done) return;
  const step = d.steps[dialogueState.step];
  const msg = document.createElement("div");
  msg.className = "d-msg " + (step.speaker === "vol" ? "vol" : "stu");
  msg.textContent = step.text;
  log.appendChild(msg);
  step.choices.forEach((c, ci) => {
    const b = document.createElement("button");
    b.className = "d-choice";
    b.textContent = c.t;
    b.onclick = () => pickDialogueChoice(scene, ci);
    ch.appendChild(b);
  });
}

function pickDialogueChoice(scene, ci) {
  const step = scene.dialogue.steps[dialogueState.step];
  const choice = step.choices[ci];
  dialogueState.loyalty = Math.max(0, Math.min(100, dialogueState.loyalty + choice.loyalty));
  dialogueState.history.push({ step: dialogueState.step, choice: ci });
  state.loyalty[scene.id] = dialogueState.loyalty;

  const log = $("#d-log");
  const msg = document.createElement("div");
  msg.className = "d-msg stu";
  msg.textContent = choice.t;
  log.appendChild(msg);

  $("#loy-val").textContent = dialogueState.loyalty;
  $("#loy-fill").style.width = dialogueState.loyalty + "%";

  $("#d-choices").innerHTML = "";

  if (choice.next === "fail") {
    dialogueState.done = true;
    dialogueState.success = false;
    const sys = document.createElement("div");
    sys.className = "d-msg sys";
    sys.textContent = scene.dialogue.failMsg;
    log.appendChild(sys);
    setAnswer(dialogueTaskIndex(scene), 0, "fail");
    return;
  }
  if (choice.next === "win") {
    dialogueState.done = true;
    dialogueState.success = true;
    const sys = document.createElement("div");
    sys.className = "d-msg sys";
    sys.textContent = scene.dialogue.winMsg;
    log.appendChild(sys);
    setAnswer(dialogueTaskIndex(scene), 0, "win");
    return;
  }
  dialogueState.step = choice.next;
  renderDialogueStep(scene);
}

function dialogueTaskIndex(scene) {
  return scene.tasks.findIndex(t => t.type === "dialogue");
}

function renderReorder(wrap, task, ti) {
  const q = document.createElement("div");
  q.className = "task-q";
  q.dataset.qi = 0;
  const shuffled = [...task.lines].sort(() => Math.random() - 0.5);
  q.innerHTML = `<p class="q-text">Tap the lines in the correct order:</p>
    <div class="reorder-wrap" id="ro-pick-${ti}"></div>
    <div class="reorder-bank" id="ro-bank-${ti}"></div>
    <div class="fb-slot"></div>`;
  wrap.appendChild(q);
  const bank = q.querySelector(`#ro-bank-${ti}`);
  const pick = q.querySelector(`#ro-pick-${ti}`);
  const current = [];
  shuffled.forEach(line => {
    const b = document.createElement("div");
    b.className = "reorder-block";
    b.textContent = line;
    b.onclick = () => {
      if (b.parentElement === bank) {
        pick.appendChild(b);
        current.push(line);
      } else {
        bank.appendChild(b);
        current.splice(current.indexOf(line), 1);
      }
      setAnswer(ti, 0, [...current]);
    };
    bank.appendChild(b);
  });
}

function renderListen(wrap, task, ti) {
  task.items.forEach((it, qi) => {
    const q = document.createElement("div");
    q.className = "task-q";
    q.dataset.qi = qi;
    q.innerHTML = `<p class="q-text">${qi + 1}. ${it.q}</p><input type="text" class="q-input" style="width:100%;padding:10px;border-radius:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#fff" /><div class="fb-slot"></div>`;
    q.querySelector("input").oninput = e => setAnswer(ti, qi, e.target.value);
    wrap.appendChild(q);
  });
}

function renderError(wrap, task, ti) {
  task.items.forEach((it, qi) => {
    const q = document.createElement("div");
    q.className = "task-q";
    q.dataset.qi = qi;
    q.innerHTML = `<p class="q-text">${qi + 1}. ${it.q}</p><select class="q-select"><option value="">— correction —</option>${it.opts.map(o => `<option>${o}</option>`).join("")}</select><div class="fb-slot"></div>`;
    q.querySelector("select").onchange = e => setAnswer(ti, qi, e.target.value);
    wrap.appendChild(q);
  });
}

function renderWho(wrap, task, ti) {
  task.items.forEach((it, qi) => {
    const q = document.createElement("div");
    q.className = "task-q";
    q.dataset.qi = qi;
    q.innerHTML = `<p class="q-text">${qi + 1}. ${it.q}</p><div class="opts"></div><div class="fb-slot"></div>`;
    const opts = q.querySelector(".opts");
    ["Mia", "Jake", "Zara"].forEach(name => {
      const b = document.createElement("button");
      b.className = "opt";
      b.textContent = name;
      b.onclick = () => {
        q.querySelectorAll(".opt").forEach(x => x.classList.remove("selected"));
        b.classList.add("selected");
        setAnswer(ti, qi, name);
      };
      opts.appendChild(b);
    });
    wrap.appendChild(q);
  });
}

function renderBuild(wrap, task, ti) {
  task.items.forEach((it, qi) => {
    const q = document.createElement("div");
    q.className = "task-q";
    q.dataset.qi = qi;
    const shuffled = [...it.blocks].sort(() => Math.random() - 0.5);
    q.innerHTML = `<p class="q-text">${qi + 1}. Tap the blocks in order:</p>
      <div class="reorder-wrap" id="bp-${ti}-${qi}"></div>
      <div class="reorder-bank" id="bb-${ti}-${qi}"></div>
      <div class="fb-slot"></div>`;
    wrap.appendChild(q);
    const bank = q.querySelector(`#bb-${ti}-${qi}`);
    const pick = q.querySelector(`#bp-${ti}-${qi}`);
    const current = [];
    shuffled.forEach(bl => {
      const b = document.createElement("div");
      b.className = "reorder-block";
      b.textContent = bl;
      b.onclick = () => {
        if (b.parentElement === bank) { pick.appendChild(b); current.push(bl); }
        else { bank.appendChild(b); current.splice(current.indexOf(bl), 1); }
        setAnswer(ti, qi, [...current]);
      };
      bank.appendChild(b);
    });
  });
}

function renderSMS(wrap, task, ti) {
  const q = document.createElement("div");
  q.className = "task-q";
  q.dataset.qi = 0;
  q.innerHTML = `<p class="q-text">Write a short SMS (min ${task.minWords} words) using keywords from the video. Template: <i>${task.prompt}</i></p>
    <textarea class="q-area" placeholder="Hi! I'm at the festival..."></textarea>
    <div class="fb-slot"></div>`;
  q.querySelector("textarea").oninput = e => setAnswer(ti, 0, e.target.value);
  wrap.appendChild(q);
}

// ---------- ANSWERS ----------
function setAnswer(ti, qi, val) {
  if (!state.answers[currentSceneId]) state.answers[currentSceneId] = {};
  if (!state.answers[currentSceneId][ti]) state.answers[currentSceneId][ti] = {};
  state.answers[currentSceneId][ti][qi] = val;
  saveState();
}

// ---------- CHECK ----------
$("#btn-check").onclick = () => checkScene();

function checkScene() {
  const scene = QUEST.scenes.find(s => s.id === currentSceneId);
  let score = 0;
  let total = 0;
  const feedback = [];

  scene.tasks.forEach((task, ti) => {
    const ans = (state.answers[currentSceneId] || {})[ti] || {};
    if (task.type === "mcq") {
      task.items.forEach((it, qi) => {
        total++;
        const userAns = ans[qi];
        const ok = userAns === it.a;
        if (ok) score++;
        markOpt(ti, qi, userAns, it.a, it.opts, ok);
        feedback.push({ ok, hint: it.hint });
      });
    } else if (task.type === "match") {
      task.pairs.forEach((p, qi) => {
        total++;
        const userAns = ans[qi];
        const ok = userAns === p.r;
        if (ok) score++;
        feedback.push({ ok, correct: p.r });
      });
    } else if (task.type === "gap") {
      task.items.forEach((it, qi) => {
        total++;
        const userAns = ans[qi];
        const ok = userAns === it.opts[it.a];
        if (ok) score++;
        feedback.push({ ok, correct: it.opts[it.a], hint: it.hint });
      });
    } else if (task.type === "dialogue") {
      total += 5;
      const userAns = ans[0];
      const ok = userAns === "win";
      if (ok) score += 5;
      feedback.push({ ok, msg: ok ? "Polite path — well done!" : "Try a calmer approach." });
    } else if (task.type === "reorder") {
      task.lines.forEach((line, idx) => {
        total++;
        const userArr = ans[0] || [];
        const ok = userArr[idx] === line;
        if (ok) score++;
      });
      feedback.push({ ok: (ans[0] || []).join("|") === task.lines.join("|") });
    } else if (task.type === "listen") {
      task.items.forEach((it, qi) => {
        total++;
        const userAns = (ans[qi] || "").trim().toLowerCase().replace(/\s+/g, " ");
        const ok = userAns === it.a.toLowerCase();
        if (ok) score++;
        feedback.push({ ok, correct: it.a });
      });
    } else if (task.type === "error") {
      task.items.forEach((it, qi) => {
        total++;
        const userAns = ans[qi];
        const ok = userAns === it.opts[it.a];
        if (ok) score++;
        feedback.push({ ok, correct: it.opts[it.a], hint: it.hint });
      });
    } else if (task.type === "who") {
      task.items.forEach((it, qi) => {
        total++;
        const userAns = ans[qi];
        const ok = userAns === it.a;
        if (ok) score++;
        feedback.push({ ok, correct: it.a });
      });
    } else if (task.type === "build") {
      task.items.forEach((it, qi) => {
        total++;
        const userArr = ans[qi] || [];
        const ok = userArr.join(" ") === it.blocks.join(" ");
        if (ok) score++;
        feedback.push({ ok, correct: it.blocks.join(" "), hint: it.hint });
      });
    } else if (task.type === "sms") {
      total += 5;
      const txt = (ans[0] || "").trim();
      const words = txt.split(/\s+/).filter(Boolean);
      const lower = txt.toLowerCase();
      const kwHits = task.keywords.filter(k => lower.includes(k)).length;
      const ok = words.length >= task.minWords && kwHits >= 3;
      if (ok) score += 5;
      else if (words.length >= task.minWords || kwHits >= 3) score += 2;
      feedback.push({ ok, msg: `Words: ${words.length}/${task.minWords}. Keywords: ${kwHits}/${task.keywords.length}.` });
    }
  });

  state.scores[currentSceneId] = score;
  const passed = score / total >= 0.5;
  if (passed && !state.completedScenes.includes(currentSceneId)) {
    state.completedScenes.push(currentSceneId);
    const nextId = currentSceneId + 1;
    if (nextId <= 4 && !state.unlockedScenes.includes(nextId)) state.unlockedScenes.push(nextId);
  }
  state.totalScore = Object.values(state.scores).reduce((a, b) => a + b, 0);
  saveState();

  // Show feedback
  const fb = $("#feedback");
  fb.hidden = false;
  fb.className = "feedback " + (passed ? "pass" : "fail");
  fb.innerHTML = passed
    ? `✅ Отлично! <b>${score}/${total}</b> очков. Следующая сцена открыта.`
    : `❌ <b>${score}/${total}</b> очков. Нужно минимум 50%. Попробуй ещё раз!`;

  $("#btn-check").disabled = true;
  $("#btn-next").hidden = !passed;
  $("#btn-retry").hidden = false;

  if (passed && currentSceneId === 4) {
    state.finished = true;
    saveState();
    $("#btn-next").textContent = "Результаты →";
  }
}

function markOpt(ti, qi, userAns, correctIdx, opts, ok) {
  const q = document.querySelector(`.task[data-ti="${ti}"] .task-q[data-qi="${qi}"]`);
  if (!q) return;
  q.querySelectorAll(".opt").forEach((b, i) => {
    if (i === correctIdx) b.classList.add("correct");
    else if (i === userAns && !ok) b.classList.add("wrong");
  });
}

// ---------- NAV ----------
$("#btn-start").onclick = () => {
  state.name = $("#inp-name").value.trim();
  saveState();
  showScreen("hub");
};
$("#btn-continue").onclick = () => showScreen("hub");
$("#btn-reset").onclick = resetState;
$("#btn-home").onclick = () => showScreen("hub");
$("#btn-home2").onclick = () => showScreen("hub");
$("#btn-back").onclick = () => showScreen("hub");
$("#btn-restart").onclick = resetState;

$$(".scene-node").forEach(n => {
  n.onclick = () => openScene(+n.dataset.scene);
});

$("#btn-next").onclick = () => {
  if (currentSceneId === 4 && state.finished) showScreen("results");
  else if (currentSceneId < 4) openScene(currentSceneId + 1);
};
$("#btn-retry").onclick = () => {
  state.answers[currentSceneId] = {};
  state.scores[currentSceneId] = 0;
  saveState();
  openScene(currentSceneId);
};

// ---------- RESULTS ----------
function renderResults() {
  const pct = Math.round((state.totalScore / QUEST.maxTotal) * 100);
  let badge = "🌟", title = "Rising Star";
  if (pct >= 80) { badge = "🏆"; title = "Concert Expert"; }
  else if (pct >= 60) { badge = "🎸"; title = "Music Fan"; }
  $("#res-badge").textContent = badge;
  $("#res-title").textContent = title;
  $("#res-name").textContent = state.name ? `For ${state.name}` : "";
  $("#res-score").textContent = state.totalScore;
  $("#res-max").textContent = QUEST.maxTotal;
  $("#res-pct").textContent = pct;

  const list = $("#scene-list");
  list.innerHTML = "";
  QUEST.scenes.forEach(s => {
    const row = document.createElement("div");
    row.className = "scene-row";
    const done = state.completedScenes.includes(s.id);
    row.innerHTML = `<span>${done ? "✅" : "⬜"} ${s.title}</span><span class="pts">${state.scores[s.id] || 0}/${s.max}</span>`;
    list.appendChild(row);
  });

  if (pct >= 60) confetti();
}

function confetti() {
  const colors = ["#ff4fa3", "#7a5cff", "#4fc3ff", "#4cde80", "#ffbd4f"];
  for (let i = 0; i < 60; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = Math.random() * 1.5 + "s";
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4500);
  }
}

// ---------- CERTIFICATE ----------
$("#btn-cert").onclick = () => {
  const canvas = $("#cert-canvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  // background
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#0b0b1a");
  g.addColorStop(1, "#2a1a4a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // border
  ctx.strokeStyle = "#ff4fa3"; ctx.lineWidth = 8;
  ctx.strokeRect(30, 30, W - 60, H - 60);
  ctx.strokeStyle = "#7a5cff"; ctx.lineWidth = 2;
  ctx.strokeRect(50, 50, W - 100, H - 100);
  // title
  ctx.fillStyle = "#fff"; ctx.textAlign = "center";
  ctx.font = "bold 56px sans-serif";
  ctx.fillText("Certificate of Completion", W / 2, 160);
  // quest
  ctx.font = "32px sans-serif"; ctx.fillStyle = "#c8bfff";
  ctx.fillText(QUEST.title, W / 2, 230);
  // name
  ctx.font = "bold 64px sans-serif"; ctx.fillStyle = "#ff4fa3";
  ctx.fillText(state.name || "Student", W / 2, 380);
  // body
  ctx.font = "28px sans-serif"; ctx.fillStyle = "#fff";
  ctx.fillText("has successfully completed the video quest", W / 2, 460);
  const pct = Math.round((state.totalScore / QUEST.maxTotal) * 100);
  let title = "Rising Star";
  if (pct >= 80) title = "Concert Expert";
  else if (pct >= 60) title = "Music Fan";
  ctx.font = "bold 40px sans-serif"; ctx.fillStyle = "#4fc3ff";
  ctx.fillText(`Badge: ${title}`, W / 2, 540);
  ctx.font = "30px sans-serif"; ctx.fillStyle = "#fff";
  ctx.fillText(`Score: ${state.totalScore} / ${QUEST.maxTotal} (${pct}%)`, W / 2, 600);
  // date
  ctx.font = "22px sans-serif"; ctx.fillStyle = "#9a9ab3";
  ctx.fillText(new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), W / 2, 760);
  // download
  const link = document.createElement("a");
  link.download = `certificate-${(state.name || "student").replace(/\s+/g, "_")}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
};

// ---------- INIT ----------
renderStart();
if (state.currentScreen === "hub" && state.unlockedScenes.length > 1) {
  // restore
}
