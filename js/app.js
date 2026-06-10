/* =====================================================================
   MULTIMEDIA — Final Revision  |  App engine
   ===================================================================== */
(function () {
  "use strict";
  const DATA = window.APP_DATA;
  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));

  const NOINTRO = location.search.indexOf("nointro") >= 0 ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const hasGSAP = typeof gsap !== "undefined";
  if (hasGSAP && typeof ScrollTrigger !== "undefined") gsap.registerPlugin(ScrollTrigger);

  /* ---------------------------------------------------------------- *
   *  Preloader
   * ---------------------------------------------------------------- */
  document.body.classList.add("locked");
  let revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    const p = $("#preloader");
    if (p) p.classList.add("done");
    document.body.classList.remove("locked");
    heroIntro();
  }
  window.addEventListener("load", () => setTimeout(reveal, 700));
  setTimeout(reveal, 2600);
  if (NOINTRO) reveal();

  /* ---------------------------------------------------------------- *
   *  Three.js animated background
   * ---------------------------------------------------------------- */
  function initBG() {
    if (typeof THREE === "undefined") return;
    const canvas = $("#bg-canvas");
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.z = 9;

    const group = new THREE.Group();
    scene.add(group);

    // Central wireframe — torus knot for multimedia theme
    const geo = new THREE.TorusKnotGeometry(2.2, 0.7, 100, 16);
    const wire = new THREE.WireframeGeometry(geo);
    const mat = new THREE.LineBasicMaterial({ color: 0xEFE1CE, transparent: true, opacity: 0.25 });
    const mesh = new THREE.LineSegments(wire, mat);
    group.add(mesh);

    // Inner core
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.0, 0),
      new THREE.MeshBasicMaterial({ color: 0x674550, transparent: true, opacity: 0.08, wireframe: true })
    );
    group.add(core);

    // Floating particles
    const pCount = 300;
    const pGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount * 3; i++) pos[i] = (Math.random() - 0.5) * 26;
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0xd9c4a6, size: 0.045, transparent: true, opacity: 0.45 })
    );
    scene.add(points);

    let mx = 0, my = 0, tx = 0, ty = 0;
    window.addEventListener("pointermove", (e) => {
      mx = (e.clientX / window.innerWidth - 0.5);
      my = (e.clientY / window.innerHeight - 0.5);
    });

    function resize() {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize);
    resize();

    let scrollR = 0;
    window.addEventListener("scroll", () => { scrollR = window.scrollY * 0.0006; }, { passive: true });

    function loop() {
      requestAnimationFrame(loop);
      tx += (mx - tx) * 0.04;
      ty += (my - ty) * 0.04;
      group.rotation.y += 0.0015 + tx * 0.02;
      group.rotation.x += 0.0008 + ty * 0.02;
      group.rotation.z = scrollR;
      core.rotation.y -= 0.005;
      points.rotation.y += 0.0004;
      camera.position.x += (tx * 2 - camera.position.x) * 0.05;
      camera.position.y += (-ty * 2 - camera.position.y) * 0.05;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
    }
    loop();
  }
  initBG();

  /* ---------------------------------------------------------------- *
   *  GSAP intro + reveals
   * ---------------------------------------------------------------- */
  function heroIntro() {
    if (hasGSAP && !NOINTRO) {
      const tl = gsap.timeline();
      tl.from(".hero-badge", { y: 20, opacity: 0, duration: 0.6, ease: "power3.out" })
        .from(".hero-title .line", { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power4.out" }, "-=0.3")
        .from(".hero-desc", { y: 20, opacity: 0, duration: 0.6 }, "-=0.5")
        .from(".hero-stats .stat", { y: 24, opacity: 0, stagger: 0.1, duration: 0.5 }, "-=0.3")
        .from(".hero-cta .btn", { y: 20, opacity: 0, stagger: 0.1, duration: 0.5 }, "-=0.3");
    }
    countUp();
    setupReveals();
  }

  function countUp() {
    $$("[data-count]").forEach((el) => {
      const target = +el.dataset.count;
      if (hasGSAP && !NOINTRO) {
        const o = { v: 0 };
        gsap.to(o, { v: target, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)) });
      } else el.textContent = target;
    });
  }

  function setupReveals() {
    if (NOINTRO || !hasGSAP || typeof ScrollTrigger === "undefined") {
      $$(".reveal").forEach((e) => (e.style.opacity = 1, e.style.transform = "none"));
      return;
    }
    $$(".reveal").forEach((el) => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });
  }

  /* ---------------------------------------------------------------- *
   *  Navbar
   * ---------------------------------------------------------------- */
  const navbar = $("#navbar");
  window.addEventListener("scroll", () => navbar.classList.toggle("scrolled", window.scrollY > 30), { passive: true });
  const navToggle = $("#navToggle"), navLinks = $(".nav-links");
  navToggle.addEventListener("click", () => {
    navToggle.classList.toggle("open");
    navLinks.classList.toggle("open");
  });

  /* ---------------------------------------------------------------- *
   *  Router
   * ---------------------------------------------------------------- */
  const views = { home: $("#view-home"), essays: $("#view-essays"), mcq: $("#view-mcq"), quiz: $("#view-quiz") };
  let current = "home";
  let routing = false;

  function go(name) {
    if (!views[name]) name = "home";
    Object.values(views).forEach((v) => (v.hidden = true));
    views[name].hidden = false;
    current = name;
    $$(".nav-links a").forEach((a) => a.classList.toggle("active", a.dataset.nav === name));
    navToggle.classList.remove("open");
    navLinks.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "auto" });
    if (hasGSAP && !NOINTRO) gsap.fromTo(views[name], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" });
    if (name === "quiz") resetQuizToSetup();
    if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
    if (location.hash.slice(1) !== name) { routing = true; location.hash = name; routing = false; }
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-nav]");
    if (t) { e.preventDefault(); go(t.dataset.nav); }
  });
  window.addEventListener("hashchange", () => { if (!routing) go(location.hash.slice(1) || "home"); });

  /* ---------------------------------------------------------------- *
   *  ESSAYS
   * ---------------------------------------------------------------- */
  let essayFilter = "all";

  function getEssayChapters() {
    const chs = new Set();
    DATA.essays.forEach(e => {
      const ch = (e.tag || "").split("·")[0].trim();
      if (ch) chs.add(ch);
    });
    return [...chs];
  }

  function renderEssayTabs() {
    const tabs = $("#essayTabs");
    const chs = getEssayChapters();
    let html = `<div class="tab active" data-ch="all">All <small>(${DATA.essays.length})</small></div>`;
    chs.forEach(ch => {
      const count = DATA.essays.filter(e => (e.tag||"").startsWith(ch)).length;
      html += `<div class="tab" data-ch="${ch}">${ch} <small>(${count})</small></div>`;
    });
    tabs.innerHTML = html;
    $$(".tab", tabs).forEach(t => t.addEventListener("click", () => {
      $$(".tab", tabs).forEach(x => x.classList.remove("active"));
      t.classList.add("active");
      essayFilter = t.dataset.ch;
      renderEssays();
    }));
  }

  function renderEssays() {
    const list = $("#essayList");
    const term = ($("#essaySearch").value || "").trim().toLowerCase();
    let essays = DATA.essays;
    if (essayFilter !== "all") essays = essays.filter(e => (e.tag||"").startsWith(essayFilter));
    if (term) essays = essays.filter(e => (e.q + " " + (e.tag||"")).toLowerCase().includes(term));

    list.innerHTML = essays.map((e, i) => `
      <article class="essay-item ${e.important ? 'important' : ''}" data-id="${e.id}" data-text="${esc((e.q + " " + e.tag).toLowerCase())}">
        <div class="essay-q">
          <span class="qn">${DATA.essays.indexOf(e) + 1}</span>
          <span class="qt">${esc(e.q)}</span>
          ${e.important ? '<span class="qtag">⭐ Important</span>' : `<span class="qtag">${esc(e.tag || "")}</span>`}
          <span class="chev">⌄</span>
        </div>
        <div class="essay-a"><div class="essay-a-in">${e.html}</div></div>
      </article>`).join("");

    if (!essays.length) list.innerHTML = `<p style="color:var(--ink-dim);text-align:center;padding:40px">No results found.</p>`;

    $$(".essay-item", list).forEach((item) => {
      const q = $(".essay-q", item), a = $(".essay-a", item);
      q.addEventListener("click", () => {
        const open = item.classList.contains("open");
        if (open) {
          if (hasGSAP) gsap.to(a, { height: 0, duration: 0.4, ease: "power2.inOut" });
          else a.style.height = 0;
          item.classList.remove("open");
        } else {
          item.classList.add("open");
          const target = $(".essay-a-in", a).offsetHeight;
          if (hasGSAP) gsap.fromTo(a, { height: 0 }, { height: target, duration: 0.5, ease: "power3.out", onComplete: () => (a.style.height = "auto") });
          else a.style.height = "auto";
        }
      });
    });
  }

  $("#essaySearch").addEventListener("input", renderEssays);

  /* ---------------------------------------------------------------- *
   *  MCQ REVIEW
   * ---------------------------------------------------------------- */
  function renderMcqList() {
    const wrap = $("#mcqList");
    const term = ($("#mcqSearch").value || "").trim().toLowerCase();
    let qs = DATA.mcq.map((q, idx) => ({ q, idx }));
    if (term) qs = qs.filter(({ q }) => (q.q + " " + q.opts.join(" ")).toLowerCase().includes(term));

    let html = "";
    qs.forEach(({ q, idx }) => {
      html += `<article class="mcq-card">
        <div class="mq"><span class="mqn">${idx + 1}.</span><span>${esc(q.q)}</span></div>
        <ul class="mcq-opts">
          ${q.opts.map((o, i) => `<li${q.correct.includes(i) ? ' class="correct"' : ""}><span class="lt">${LETTERS[i]}</span><span>${esc(o)}</span></li>`).join("")}
        </ul>
      </article>`;
    });
    wrap.innerHTML = html || `<p style="color:var(--ink-dim);text-align:center;padding:40px">No results found.</p>`;
  }

  $("#mcqSearch").addEventListener("input", renderMcqList);

  /* ---------------------------------------------------------------- *
   *  QUIZ ENGINE
   * ---------------------------------------------------------------- */
  const setupEl = $("#quizSetup"), runEl = $("#quizRun"), resultEl = $("#quizResult");
  let cfg = { count: 15, instant: true };
  let session = null;

  function buildSetup() {
    const total = DATA.mcq.length;
    const opts = [10, 15, 25, 40].filter(n => n < total);
    opts.push(total);
    const uniq = [...new Set(opts)];
    if (!uniq.includes(cfg.count)) cfg.count = uniq[Math.min(1, uniq.length - 1)];
    $("#quizCount").innerHTML = uniq.map(n => {
      const label = n === total ? `All (${n})` : `${n} Q`;
      return `<div class="chip ${n === cfg.count ? "active" : ""}" data-n="${n}">${label}</div>`;
    }).join("");
    $$("#quizCount .chip").forEach(c => c.addEventListener("click", () => {
      $$("#quizCount .chip").forEach(x => x.classList.remove("active"));
      c.classList.add("active");
      cfg.count = +c.dataset.n;
    }));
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
    const doShuffleQ = $("#optShuffle").checked;
    const doShuffleO = $("#optShuffleOpts").checked;
    cfg.instant = $("#optInstant").checked;

    let pool = DATA.mcq.map(q => ({ ...q }));
    if (doShuffleQ) pool = shuffle(pool);
    pool = pool.slice(0, cfg.count);

    const questions = pool.map(q => {
      let order = q.opts.map((_, i) => i);
      if (doShuffleO) order = shuffle(order);
      return {
        text: q.q,
        opts: order.map(i => q.opts[i]),
        correct: order.map((i, ni) => (q.correct.includes(i) ? ni : -1)).filter(x => x >= 0),
      };
    });

    session = { questions, idx: 0, answers: questions.map(() => ({ sel: [], done: false })) };
    setupEl.hidden = true; resultEl.hidden = true; runEl.hidden = false;
    renderQuestion();
  }

  function renderQuestion() {
    const s = session, q = s.questions[s.idx], ans = s.answers[s.idx];
    $("#quizBar").style.width = (s.idx / s.questions.length) * 100 + "%";
    $("#quizCounter").textContent = `${s.idx + 1} / ${s.questions.length}`;
    const score = s.answers.filter(a => a.correct).length;
    $("#quizScore").textContent = `✓ ${score}`;

    const card = $("#quizCard");
    card.innerHTML = `
      <div class="qtext">${esc(q.text)}</div>
      <ul class="q-opts">
        ${q.opts.map((o, i) => `<li class="q-opt" data-i="${i}"><span class="lt">${LETTERS[i]}</span><span class="ot">${esc(o)}</span><span class="mark"></span></li>`).join("")}
      </ul>
      <div class="q-feedback"></div>`;

    if (hasGSAP) gsap.fromTo(".q-opt", { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.05, ease: "power2.out" });

    $$(".q-opt", card).forEach(el => el.addEventListener("click", () => onPick(+el.dataset.i)));

    const nextBtn = $("#quizNext");
    nextBtn.disabled = true;
    nextBtn.textContent = "تأكيد الإجابة";
    nextBtn.dataset.stage = "confirm";
    if (hasGSAP) gsap.fromTo("#quizCard", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" });
  }

  function onPick(i) {
    const ans = session.answers[session.idx];
    if (ans.done) return;
    ans.sel = [i];
    $$(".q-opt").forEach(el => el.classList.toggle("sel", ans.sel.includes(+el.dataset.i)));
    $("#quizNext").disabled = false;
    if (cfg.instant) confirmAnswer();
  }

  function arrEq(a, b) {
    if (a.length !== b.length) return false;
    const sa = [...a].sort(), sb = [...b].sort();
    return sa.every((v, k) => v === sb[k]);
  }

  function confirmAnswer() {
    const s = session, q = s.questions[s.idx], ans = s.answers[s.idx];
    if (ans.done || ans.sel.length === 0) return;
    ans.done = true;
    ans.correct = arrEq(ans.sel, q.correct);

    $$(".q-opt").forEach(el => {
      const i = +el.dataset.i;
      el.classList.add("locked");
      if (q.correct.includes(i)) { el.classList.add("right"); $(".mark", el).textContent = "✓"; }
      else if (ans.sel.includes(i)) { el.classList.add("wrong"); $(".mark", el).textContent = "✕"; }
    });

    const fb = $(".q-feedback");
    fb.classList.add("show", ans.correct ? "ok" : "no");
    const correctText = q.correct.map(i => LETTERS[i] + ") " + q.opts[i]).join(", ");
    fb.innerHTML = ans.correct
      ? `✓ Correct!`
      : `✕ Wrong. Correct answer: <b>${esc(correctText)}</b>`;

    const score = s.answers.filter(a => a.correct).length;
    $("#quizScore").textContent = `✓ ${score}`;

    const nb = $("#quizNext");
    nb.disabled = false;
    nb.dataset.stage = "next";
    nb.textContent = s.idx === s.questions.length - 1 ? "Show Results" : "Next →";
  }

  function advance() {
    const s = session;
    if (s.idx < s.questions.length - 1) { s.idx++; renderQuestion(); }
    else finishQuiz();
  }

  $("#quizNext").addEventListener("click", () => {
    const stage = $("#quizNext").dataset.stage;
    if (stage === "confirm") confirmAnswer();
    else advance();
  });

  $("#quizSkip").addEventListener("click", () => {
    const ans = session.answers[session.idx];
    if (!ans.done) { ans.done = true; ans.correct = false; ans.sel = []; }
    advance();
  });

  $("#quizExit").addEventListener("click", () => { if (confirm("Exit quiz?")) resetQuizToSetup(); });

  function resetQuizToSetup() {
    session = null;
    runEl.hidden = true; resultEl.hidden = true; setupEl.hidden = false;
  }

  function finishQuiz() {
    const s = session;
    runEl.hidden = true; resultEl.hidden = false;
    const total = s.questions.length;
    const correct = s.answers.filter(a => a.correct).length;
    const wrong = total - correct;
    const pct = Math.round((correct / total) * 100);

    let msg, emoji;
    if (pct >= 90) { msg = "Outstanding! You're ready for the exam 🔥"; emoji = "🏆"; }
    else if (pct >= 75) { msg = "Excellent! Very strong performance."; emoji = "🌟"; }
    else if (pct >= 50) { msg = "Good — review your mistakes and you'll ace it."; emoji = "💪"; }
    else { msg = "Needs more revision — focus on the mistakes below."; emoji = "📚"; }

    const circ = 2 * Math.PI * 75;
    const wrongList = s.questions.map((q, i) => ({ q, a: s.answers[i] })).filter(x => !x.a.correct);

    resultEl.innerHTML = `
      <div class="result-hero">
        <div class="ring">
          <svg width="170" height="170" viewBox="0 0 170 170">
            <defs><linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#EFE1CE"/><stop offset="1" stop-color="#674550"/></linearGradient></defs>
            <circle class="bg" cx="85" cy="85" r="75"/>
            <circle class="fg" cx="85" cy="85" r="75" stroke-dasharray="${circ}" stroke-dashoffset="${circ}"/>
          </svg>
          <div class="pct">${emoji}</div>
        </div>
        <div class="result-title">${pct}%</div>
        <p class="result-msg">${msg}</p>
        <div class="result-stats">
          <div class="rs ok"><b>${correct}</b><span>Correct</span></div>
          <div class="rs no"><b>${wrong}</b><span>Wrong</span></div>
          <div class="rs"><b>${total}</b><span>Total</span></div>
        </div>
        <div class="result-actions">
          <button class="btn btn-primary" id="reQuiz">New Quiz</button>
          <button class="btn btn-ghost" id="retrySame">Retry Same</button>
        </div>
      </div>
      ${wrongList.length ? `<h3 class="review-title">Review Your Mistakes (${wrongList.length})</h3>` : `<h3 class="review-title">🎉 Perfect Score — No Mistakes!</h3>`}
      <div id="reviewList"></div>`;

    // animate ring
    const fg = $(".ring .fg", resultEl);
    const offset = circ - (pct / 100) * circ;
    if (hasGSAP) gsap.to(fg, { strokeDashoffset: offset, duration: 1.3, ease: "power3.out", delay: 0.2 });
    else fg.style.strokeDashoffset = offset;
    if (hasGSAP) gsap.from(".result-stats .rs", { y: 20, opacity: 0, stagger: 0.08, duration: 0.5, delay: 0.3 });

    // wrong review
    const rl = $("#reviewList", resultEl);
    rl.innerHTML = wrongList.map(({ q, a }) => {
      const your = a.sel.length ? a.sel.map(i => LETTERS[i] + ") " + q.opts[i]).join(", ") : "— (skipped)";
      const cor = q.correct.map(i => LETTERS[i] + ") " + q.opts[i]).join(", ");
      return `<div class="review-item">
        <div class="rq">${esc(q.text)}</div>
        <div class="ra"><div class="you">✕ Your answer: ${esc(your)}</div><div class="cor">✓ Correct: ${esc(cor)}</div></div>
      </div>`;
    }).join("");

    $("#reQuiz")?.addEventListener("click", resetQuizToSetup);
    $("#retrySame")?.addEventListener("click", () => startQuiz());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $("#startQuiz").addEventListener("click", startQuiz);

  /* ---------------------------------------------------------------- *
   *  Init
   * ---------------------------------------------------------------- */
  renderEssayTabs();
  renderEssays();
  renderMcqList();
  buildSetup();

  const startView = location.hash.slice(1);
  if (startView && views[startView] && startView !== "home") go(startView);
})();
