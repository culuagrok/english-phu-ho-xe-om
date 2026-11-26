(function () {
  "use strict";

  var app = document.getElementById("app");
  var toast = document.getElementById("toast");
  var toastTimer = 0;
  var flash = null;
  var quiz = null;

  var SPEAKER =
    '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M4 9h3.2L12 5v14l-4.8-4H4z"/>' +
    '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15.5 9.2a3.6 3.6 0 010 5.6M17.8 7a6.2 6.2 0 010 10"/>' +
    "</svg>";

  var HAT =
    '<svg class="job-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M10 38c2-16 10-24 22-24s20 8 22 24v4H10z"/>' +
    '<path fill="currentColor" d="M4 42h56v8H4z"/>' +
    "</svg>";

  var BIKE =
    '<svg class="job-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<circle cx="16" cy="44" r="10" fill="none" stroke="currentColor" stroke-width="4"/>' +
    '<circle cx="48" cy="44" r="10" fill="none" stroke="currentColor" stroke-width="4"/>' +
    '<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M16 44h10l8-16h8M30 44l6-16"/>' +
    "</svg>";

  function jobs() {
    return window.JOB_DATA || {};
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 4500);
  }

  function allPhrases(job) {
    var list = [];
    job.situations.forEach(function (s) {
      s.phrases.forEach(function (p) {
        list.push(p);
      });
    });
    return list;
  }

  function iconHtml(name) {
    var icons = window.ICONS || {};
    if (icons[name]) return icons[name];
    return '<span class="icon-fallback" aria-hidden="true">' + esc((name || "?").charAt(0).toUpperCase()) + "</span>";
  }

  function speakBtn(text, wide) {
    return (
      '<button type="button" class="speak' +
      (wide ? " speak-wide" : "") +
      '" data-speak="' +
      esc(text) +
      '" aria-label="Nghe: ' +
      esc(text) +
      '">' +
      SPEAKER +
      "<span>Nghe</span></button>"
    );
  }

  function topbar(href, label, title) {
    return (
      '<header class="topbar"><a class="back" href="' +
      href +
      '">← ' +
      esc(label) +
      "</a><h1>" +
      esc(title) +
      "</h1></header>"
    );
  }

  function learnedBtn(kind, id, on) {
    return (
      '<button type="button" class="learned' +
      (on ? " is-on" : "") +
      '" data-kind="' +
      kind +
      '" data-id="' +
      esc(id) +
      '" aria-pressed="' +
      (on ? "true" : "false") +
      '">' +
      (on ? "✓ Đã thuộc" : "Đánh dấu đã thuộc") +
      "</button>"
    );
  }

  function renderHome() {
    document.title = "Học tiếng Anh — Phụ hồ & Xe ôm";
    var data = jobs();
    app.innerHTML =
      '<div class="wrap home">' +
      '<p class="eyebrow">Bản 1 · Dành cho điện thoại</p>' +
      "<h1>Học tiếng Anh</h1>" +
      '<p class="lede">Câu ngắn để nói lúc làm việc. Bấm <strong>Nghe</strong> để nghe tiếng Anh, rồi đọc theo phiên âm.</p>' +
      '<nav class="job-list" aria-label="Chọn nghề">' +
      jobLink(data["phu-ho"], HAT, "Công trường: nhận việc, dụng cụ, an toàn, lương") +
      jobLink(data["xe-om"], BIKE, "Chạy xe: đón khách, chỉ đường, giá, tiền") +
      "</nav>" +
      '<p class="fine">Không cần đăng nhập. Máy chỉ lưu trên điện thoại: câu đã thuộc và điểm kiểm tra.</p>' +
      "</div>";
  }

  function jobLink(job, mark, blurb) {
    if (!job) {
      return '<p class="lede">Không tải được bài học.</p>';
    }
    return (
      '<a class="job-btn job-' +
      job.id +
      '" href="#/' +
      job.id +
      '">' +
      mark +
      '<span class="job-kicker">' +
      esc(job.kicker) +
      '</span><span class="job-title">' +
      esc(job.title) +
      '</span><span class="job-blurb">' +
      esc(blurb) +
      "</span></a>"
    );
  }

  function renderJob(job) {
    document.title = job.title + " — Học tiếng Anh";
    var store = window.Store.load(job.id);
    var phrases = allPhrases(job);
    var learnedP = 0;
    var learnedC = 0;
    phrases.forEach(function (p) {
      if (store.phrases[p.id]) learnedP += 1;
    });
    job.cards.forEach(function (c) {
      if (store.cards[c.id]) learnedC += 1;
    });
    var best = store.bestCorrect === null ? "Chưa làm" : store.bestCorrect + "/" + store.bestTotal;
    app.innerHTML =
      '<div class="wrap">' +
      topbar("#/", "Trang chủ", job.title) +
      '<p class="lede">' +
      esc(job.intro) +
      "</p>" +
      '<p class="stats">Đã thuộc ' +
      learnedP +
      "/" +
      phrases.length +
      " câu · " +
      learnedC +
      "/" +
      job.cards.length +
      " thẻ<br>Điểm cao nhất: " +
      best +
      "</p>" +
      '<nav class="menu" aria-label="Phần học">' +
      '<a class="menu-btn" href="#/' +
      job.id +
      '/phrases"><span>Câu giao tiếp</span><small>Nói theo tình huống</small></a>' +
      '<a class="menu-btn" href="#/' +
      job.id +
      '/cards"><span>Thẻ từ</span><small>Lật thẻ để nhớ</small></a>' +
      '<a class="menu-btn" href="#/' +
      job.id +
      '/quiz"><span>Kiểm tra</span><small>10 câu ngắn</small></a>' +
      "</nav></div>";
  }

  function renderPhrases(job) {
    document.title = job.title + " — Câu giao tiếp";
    var store = window.Store.load(job.id);
    var html =
      '<div class="wrap">' +
      topbar("#/" + job.id, job.title, "Câu giao tiếp") +
      '<p class="lede">Bấm Nghe. Đọc theo dòng phiên âm. Bấm “Đã thuộc” khi nhớ câu.</p>';
    job.situations.forEach(function (sit) {
      html += '<section class="situation"><h2>' + esc(sit.title) + "</h2>";
      sit.phrases.forEach(function (p) {
        html +=
          '<article class="phrase"><div class="phrase-row">' +
          speakBtn(p.en, false) +
          '<div class="phrase-body"><p class="en" lang="en">' +
          esc(p.en) +
          '</p><p class="vi">' +
          esc(p.vi) +
          '</p><p class="say"><span class="say-label">Đọc</span> <span lang="vi">' +
          esc(p.say) +
          "</span></p></div></div>" +
          learnedBtn("phrase", p.id, !!store.phrases[p.id]) +
          "</article>";
      });
      html += "</section>";
    });
    html += "</div>";
    app.innerHTML = html;
  }

  function ensureFlash(job) {
    if (!flash || flash.jobId !== job.id) {
      flash = { jobId: job.id, index: 0, flipped: false };
    }
    if (flash.index < 0) flash.index = 0;
    if (flash.index >= job.cards.length) flash.index = 0;
  }

  function renderCards(job) {
    document.title = job.title + " — Thẻ từ";
    ensureFlash(job);
    var card = job.cards[flash.index];
    var store = window.Store.load(job.id);
    var face = flash.flipped
      ? '<p class="flash-vi">' +
        esc(card.vi) +
        '</p><p class="say"><span class="say-label">Đọc</span> <span lang="vi">' +
        esc(card.say) +
        "</span></p>"
      : iconHtml(card.icon) + '<p class="flash-en" lang="en">' + esc(card.en) + "</p>";
    app.innerHTML =
      '<div class="wrap">' +
      topbar("#/" + job.id, job.title, "Thẻ từ") +
      '<p class="lede">Mặt trước là tiếng Anh. Bấm thẻ để lật sang tiếng Việt.</p>' +
      '<p class="count">Thẻ ' +
      (flash.index + 1) +
      " / " +
      job.cards.length +
      "</p>" +
      '<button type="button" class="flash-card' +
      (flash.flipped ? " is-back" : "") +
      '" data-flip aria-label="' +
      (flash.flipped ? "Mặt tiếng Việt. Bấm để lật lại." : "Mặt tiếng Anh. Bấm để lật.") +
      '"><span class="flash-face">' +
      face +
      "</span></button>" +
      speakBtn(card.en, true) +
      '<div class="row2"><button type="button" class="navbtn" data-card="prev">Trước</button>' +
      '<button type="button" class="navbtn" data-card="next">Sau</button></div>' +
      learnedBtn("card", card.id, !!store.cards[card.id]) +
      "</div>";
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function norm(s) {
    return String(s).trim().toLowerCase();
  }

  function makeQuiz(job) {
    var phrases = allPhrases(job).map(function (p) {
      return { en: p.en, vi: p.vi };
    });
    var cards = job.cards.map(function (c) {
      return { en: c.en, vi: c.vi };
    });
    var pool = phrases.concat(cards);
    var chosen = shuffle(cards).slice(0, 5).concat(shuffle(phrases).slice(0, 5));
    chosen = shuffle(chosen);
    return chosen.map(function (item, n) {
      var enToVi = n % 2 === 0;
      var answer = enToVi ? item.vi : item.en;
      var field = enToVi ? "vi" : "en";
      var distract = pool.filter(function (other) {
        return norm(other[field]) !== norm(answer);
      });
      distract.sort(function (a, b) {
        return Math.abs(a[field].length - answer.length) - Math.abs(b[field].length - answer.length);
      });
      var near = shuffle(distract.slice(0, 8));
      var opts = [answer];
      near.forEach(function (other) {
        if (opts.length >= 4) return;
        var text = other[field];
        var exists = opts.some(function (o) {
          return norm(o) === norm(text);
        });
        if (!exists) opts.push(text);
      });
      return {
        enToVi: enToVi,
        prompt: enToVi ? item.en : item.vi,
        speak: item.en,
        answer: answer,
        options: shuffle(opts)
      };
    });
  }

  function ensureQuiz(job, force) {
    if (force || !quiz || quiz.jobId !== job.id) {
      quiz = {
        jobId: job.id,
        questions: makeQuiz(job),
        index: 0,
        score: 0,
        picked: null,
        done: false,
        saved: false,
        savedResult: null
      };
    }
  }

  function renderQuiz(job) {
    document.title = job.title + " — Kiểm tra";
    ensureQuiz(job, false);
    if (quiz.done) {
      renderQuizEnd(job);
      return;
    }
    var q = quiz.questions[quiz.index];
    var html =
      '<div class="wrap">' +
      topbar("#/" + job.id, job.title, "Kiểm tra") +
      '<p class="count">Câu ' +
      (quiz.index + 1) +
      " / " +
      quiz.questions.length +
      "</p>" +
      '<p class="quiz-ask">' +
      (q.enToVi ? "Nghe và chọn nghĩa tiếng Việt" : "Chọn câu tiếng Anh") +
      "</p>" +
      '<div class="quiz-prompt">' +
      (q.enToVi ? speakBtn(q.speak, false) : "") +
      '<p class="quiz-prompt-text" lang="' +
      (q.enToVi ? "en" : "vi") +
      '">' +
      esc(q.prompt) +
      "</p></div><div class=\"opts\" role=\"group\" aria-label=\"Đáp án\">";
    q.options.forEach(function (opt, i) {
      var cls = "opt";
      var disabled = quiz.picked !== null;
      if (disabled && norm(opt) === norm(q.answer)) cls += " is-right";
      if (disabled && quiz.picked === i && norm(opt) !== norm(q.answer)) cls += " is-wrong";
      html +=
        '<button type="button" class="' +
        cls +
        '" data-opt="' +
        i +
        '"' +
        (disabled ? " disabled" : "") +
        ">" +
        esc(opt) +
        "</button>";
    });
    html += "</div>";
    if (quiz.picked !== null) {
      var correct = norm(q.options[quiz.picked]) === norm(q.answer);
      html +=
        '<p class="feedback ' +
        (correct ? "is-right" : "is-wrong") +
        '" role="status">' +
        (correct ? "Đúng rồi!" : "Chưa đúng. Đáp án: " + esc(q.answer)) +
        "</p>" +
        '<button type="button" class="primary" data-next>' +
        (quiz.index + 1 >= quiz.questions.length ? "Xem điểm" : "Câu tiếp") +
        "</button>";
    }
    html += "</div>";
    app.innerHTML = html;
  }

  function renderQuizEnd(job) {
    if (!quiz.saved) {
      quiz.savedResult = window.Store.saveQuiz(job.id, quiz.score, quiz.questions.length);
      quiz.saved = true;
    }
    var result = quiz.savedResult;
    var total = quiz.questions.length;
    app.innerHTML =
      '<div class="wrap">' +
      topbar("#/" + job.id, job.title, "Kết quả") +
      '<p class="score">' +
      quiz.score +
      "/" +
      total +
      "</p>" +
      '<p class="lede">Bạn đúng ' +
      quiz.score +
      " / " +
      total +
      " câu.</p>" +
      '<p class="stats">' +
      (result.lastWasBest ? "Kỷ lục mới! " : "") +
      "Điểm cao nhất: " +
      result.bestCorrect +
      "/" +
      result.bestTotal +
      "</p>" +
      '<button type="button" class="primary" data-retry>Làm lại</button>' +
      '<a class="menu-btn" href="#/' +
      job.id +
      '">Về phần ' +
      esc(job.title) +
      "</a></div>";
  }

  function parseHash() {
    var hash = (location.hash || "#/").replace(/^#/, "");
    var parts = hash.split("/").filter(Boolean);
    var job = parts[0] ? jobs()[parts[0]] : null;
    return { parts: parts, job: job };
  }

  function render(opts) {
    opts = opts || {};
    var y = opts.keepScroll ? window.scrollY : 0;
    var cur = parseHash();
    if (!cur.parts.length || !cur.job) {
      renderHome();
    } else {
      var view = cur.parts[1] || "home";
      if (view === "phrases") renderPhrases(cur.job);
      else if (view === "cards") renderCards(cur.job);
      else if (view === "quiz") renderQuiz(cur.job);
      else renderJob(cur.job);
    }
    window.scrollTo(0, y);
    if (y) {
      window.requestAnimationFrame(function () {
        window.scrollTo(0, y);
      });
    }
  }

  function targetEl(e) {
    var t = e.target;
    if (t && t.nodeType !== 1) t = t.parentElement;
    return t;
  }

  app.addEventListener("click", function (e) {
    var t = targetEl(e);
    if (!t || !t.closest) return;

    var speakEl = t.closest("[data-speak]");
    if (speakEl) {
      e.preventDefault();
      e.stopPropagation();
      window.Speech.speak(speakEl.getAttribute("data-speak"), showToast, function (u) {
        speakEl.classList.add("is-speaking");
        var clear = function () {
          speakEl.classList.remove("is-speaking");
        };
        u.addEventListener("end", clear);
        u.addEventListener("error", clear);
      });
      return;
    }

    var learned = t.closest("[data-kind]");
    if (learned) {
      var cur = parseHash();
      if (!cur.job) return;
      var id = learned.getAttribute("data-id");
      var kind = learned.getAttribute("data-kind");
      var store = window.Store.load(cur.job.id);
      var bag = kind === "card" ? store.cards : store.phrases;
      if (bag[id]) delete bag[id];
      else bag[id] = true;
      window.Store.save(cur.job.id, store);
      render({ keepScroll: true });
      return;
    }

    if (t.closest("[data-flip]") && flash) {
      flash.flipped = !flash.flipped;
      render({ keepScroll: true });
      return;
    }

    var nav = t.closest("[data-card]");
    if (nav && flash) {
      var curCard = parseHash();
      var n = curCard.job.cards.length;
      if (nav.getAttribute("data-card") === "next") flash.index = (flash.index + 1) % n;
      else flash.index = (flash.index - 1 + n) % n;
      flash.flipped = false;
      render();
      return;
    }

    var opt = t.closest("[data-opt]");
    if (opt && quiz && quiz.picked === null && !quiz.done) {
      var idx = Number(opt.getAttribute("data-opt"));
      var q = quiz.questions[quiz.index];
      quiz.picked = idx;
      if (norm(q.options[idx]) === norm(q.answer)) quiz.score += 1;
      render({ keepScroll: true });
      var fb = app.querySelector(".feedback");
      if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: "nearest" });
      return;
    }

    if (t.closest("[data-next]") && quiz) {
      if (quiz.index + 1 >= quiz.questions.length) quiz.done = true;
      else {
        quiz.index += 1;
        quiz.picked = null;
      }
      render();
      return;
    }

    if (t.closest("[data-retry]")) {
      var curQuiz = parseHash();
      if (curQuiz.job) ensureQuiz(curQuiz.job, true);
      render();
    }
  });

  window.addEventListener("hashchange", function () {
    var cur = parseHash();
    var view = cur.parts[1] || "home";
    if (view !== "quiz") quiz = null;
    render();
  });

  render();
})();
