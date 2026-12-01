(function () {
  "use strict";

  var app = document.getElementById("app");
  var modal = document.getElementById("big-modal");
  var toast = document.getElementById("toast");
  var toastTimer = 0;
  var phraseState = null;
  var flash = null;
  var quiz = null;
  var modalTrigger = null;
  var touchStartX = 0;
  var touchStartY = 0;
  var touchOnCard = false;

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

  function countLearned(items, bag) {
    var n = 0;
    items.forEach(function (item) {
      if (bag[item.id]) n += 1;
    });
    return n;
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

  function rateBtn() {
    var slow = window.Speech && window.Speech.getRate && window.Speech.getRate() === 0.7;
    return (
      '<button type="button" class="chip-btn' +
      (slow ? " is-active" : "") +
      '" data-rate aria-pressed="' +
      (slow ? "true" : "false") +
      '">' +
      (slow ? "Đọc chậm" : "Đọc vừa") +
      "</button>"
    );
  }

  function topbar(href, label, title) {
    return (
      '<header class="topbar"><nav aria-label="Điều hướng"><a class="back" href="' +
      href +
      '" aria-label="Quay về ' +
      esc(label) +
      '">← ' +
      esc(label) +
      '</a></nav><h1 tabindex="-1">' +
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
      '<p class="eyebrow">Dành cho điện thoại</p>' +
      '<h1 tabindex="-1">Học tiếng Anh</h1>' +
      '<p class="lede">Câu ngắn để nói lúc làm việc. Bấm <strong>Nghe</strong> để nghe tiếng Anh, rồi đọc theo phiên âm.</p>' +
      '<nav class="job-list" aria-label="Chọn nghề">' +
      jobLink(data["phu-ho"], HAT, "Công trường: nhận việc, dụng cụ, an toàn, lương") +
      jobLink(data["xe-om"], BIKE, "Chạy xe: đón khách, chỉ đường, giá, tiền") +
      "</nav>" +
      '<a class="exp-3d-btn" href="3d/">' +
      '<span class="exp-3d-tag">Thử nghiệm 3D</span>' +
      '<span class="exp-3d-title">Nhập vai Công trường &amp; Phố 3D</span>' +
      '<span class="exp-3d-blurb">Chạm vào cái búa, mũ bảo hộ, đèn đỏ, khách Tây ngay trong khung cảnh 3D</span>' +
      "</a>" +
      '<p class="fine">Không cần đăng nhập. Mở một lần là xem lại được khi mất mạng. Máy chỉ lưu trên điện thoại: câu đã thuộc và điểm kiểm tra.</p>' +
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
    var learnedP = countLearned(phrases, store.phrases);
    var learnedC = countLearned(job.cards, store.cards);
    var best = store.bestCorrect === null ? "Chưa làm" : store.bestCorrect + "/" + store.bestTotal;
    var scoreLine = "Điểm cao nhất: " + best;
    if (store.lastCorrect !== null && store.lastTotal !== null) {
      scoreLine += " · Gần nhất: " + store.lastCorrect + "/" + store.lastTotal;
    }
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
      " thẻ<br>" +
      scoreLine +
      "</p>" +
      '<nav class="menu" aria-label="Phần học">' +
      '<a class="menu-btn" href="#/' +
      job.id +
      '/phrases"><span>Câu giao tiếp</span><small>Nói theo tình huống (' +
      phrases.length +
      " câu)</small></a>" +
      '<a class="menu-btn" href="#/' +
      job.id +
      '/cards"><span>Thẻ từ</span><small>Lật thẻ để nhớ (' +
      job.cards.length +
      " thẻ)</small></a>" +
      '<a class="menu-btn" href="#/' +
      job.id +
      '/quiz"><span>Kiểm tra</span><small>10 câu ngắn</small></a>' +
      "</nav></div>";
  }

  function ensurePhraseState(job) {
    if (!phraseState || phraseState.jobId !== job.id) {
      phraseState = { jobId: job.id, unlearnedOnly: false };
    }
  }

  function renderPhrases(job) {
    document.title = job.title + " — Câu giao tiếp";
    ensurePhraseState(job);
    var store = window.Store.load(job.id);
    var phrases = allPhrases(job);
    var unlearnedCount = phrases.length - countLearned(phrases, store.phrases);
    var onlyUnlearned = phraseState.unlearnedOnly;

    var visibleSits = [];
    job.situations.forEach(function (sit) {
      var list = onlyUnlearned
        ? sit.phrases.filter(function (p) {
            return !store.phrases[p.id];
          })
        : sit.phrases;
      if (list.length) visibleSits.push({ id: sit.id, title: sit.title, phrases: list });
    });

    var html =
      '<div class="wrap">' +
      topbar("#/" + job.id, job.title, "Câu giao tiếp") +
      '<p class="lede">Bấm Nghe. Đọc theo dòng phiên âm. Bấm “Đã thuộc” khi nhớ câu.</p>' +
      '<div class="toolbar" role="group" aria-label="Lọc câu và tốc độ đọc">' +
      '<button type="button" class="chip-btn' +
      (!onlyUnlearned ? " is-active" : "") +
      '" data-pfilter="all" aria-pressed="' +
      (!onlyUnlearned ? "true" : "false") +
      '">Tất cả (' +
      phrases.length +
      ")</button>" +
      '<button type="button" class="chip-btn' +
      (onlyUnlearned ? " is-active" : "") +
      '" data-pfilter="unlearned" aria-pressed="' +
      (onlyUnlearned ? "true" : "false") +
      '">Chưa thuộc (<span data-unlearned-count>' +
      unlearnedCount +
      "</span>)</button>" +
      rateBtn() +
      "</div>";

    if (visibleSits.length > 1) {
      html += '<nav class="jump-list" aria-label="Nhảy nhanh tới tình huống">';
      visibleSits.forEach(function (sit) {
        html +=
          '<button type="button" class="jump-btn" data-jump="sit-' +
          esc(sit.id) +
          '">' +
          esc(sit.title) +
          "</button>";
      });
      html += "</nav>";
    }

    if (!visibleSits.length) {
      html +=
        '<div class="empty-box"><p>Bạn đã đánh dấu thuộc hết tất cả câu!</p>' +
        '<button type="button" class="primary" data-pfilter="all">Xem lại tất cả câu</button></div>';
    } else {
      visibleSits.forEach(function (sit) {
        html += '<section class="situation" id="sit-' + esc(sit.id) + '"><h2>' + esc(sit.title) + "</h2>";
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
            '<div class="phrase-actions">' +
            learnedBtn("phrase", p.id, !!store.phrases[p.id]) +
            '<button type="button" class="show-big" data-big-en="' +
            esc(p.en) +
            '" data-big-vi="' +
            esc(p.vi) +
            '" aria-label="Phóng to cho người đối diện đọc: ' +
            esc(p.en) +
            '">Chữ to</button></div>' +
            "</article>";
        });
        html += "</section>";
      });
    }

    html += "</div>";
    app.innerHTML = html;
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

  function buildFlashOrder(job, unlearnedOnly, doShuffle) {
    var store = window.Store.load(job.id);
    var ids = [];
    job.cards.forEach(function (c) {
      if (!unlearnedOnly || !store.cards[c.id]) ids.push(c.id);
    });
    return doShuffle ? shuffle(ids) : ids;
  }

  function ensureFlash(job) {
    if (!flash || flash.jobId !== job.id) {
      flash = {
        jobId: job.id,
        unlearnedOnly: false,
        order: buildFlashOrder(job, false, false),
        index: 0,
        flipped: false
      };
    }
    if (flash.order.length === 0) {
      flash.index = 0;
    } else {
      if (flash.index < 0) flash.index = 0;
      if (flash.index >= flash.order.length) flash.index = 0;
    }
  }

  function findCard(job, id) {
    for (var i = 0; i < job.cards.length; i++) {
      if (job.cards[i].id === id) return job.cards[i];
    }
    return null;
  }

  function flashFaceHtml(card, flipped) {
    return flipped
      ? '<p class="flash-vi">' +
        esc(card.vi) +
        '</p><p class="say"><span class="say-label">Đọc</span> <span lang="vi">' +
        esc(card.say) +
        "</span></p>"
      : iconHtml(card.icon) + '<p class="flash-en" lang="en">' + esc(card.en) + "</p>";
  }

  function renderCards(job) {
    document.title = job.title + " — Thẻ từ";
    ensureFlash(job);
    var store = window.Store.load(job.id);
    var learnedCount = countLearned(job.cards, store.cards);
    var unlearnedCount = job.cards.length - learnedCount;

    var html =
      '<div class="wrap">' +
      topbar("#/" + job.id, job.title, "Thẻ từ") +
      '<p class="lede">Mặt trước là tiếng Anh. Bấm thẻ để lật, hoặc vuốt trái/phải để đổi thẻ.</p>' +
      '<div class="toolbar" role="group" aria-label="Lọc và xáo thẻ">' +
      '<button type="button" class="chip-btn' +
      (flash.unlearnedOnly ? " is-active" : "") +
      '" data-cfilter aria-pressed="' +
      (flash.unlearnedOnly ? "true" : "false") +
      '">Chưa thuộc (<span data-card-unlearned-count>' +
      unlearnedCount +
      "</span>)</button>" +
      '<button type="button" class="chip-btn" data-cshuffle>Xáo thẻ</button>' +
      rateBtn() +
      "</div>";

    if (!flash.order.length) {
      html +=
        '<div class="empty-box"><p>Bạn đã đánh dấu thuộc hết tất cả thẻ!</p>' +
        '<button type="button" class="primary" data-cfilter>Xem lại tất cả thẻ</button></div></div>';
      app.innerHTML = html;
      return;
    }

    var card = findCard(job, flash.order[flash.index]) || job.cards[0];
    html +=
      '<p class="count">Thẻ ' +
      (flash.index + 1) +
      " / " +
      flash.order.length +
      ' · Đã thuộc <span data-card-learned-count>' +
      learnedCount +
      "</span>/" +
      job.cards.length +
      "</p>" +
      '<button type="button" class="flash-card' +
      (flash.flipped ? " is-back" : "") +
      '" data-flip aria-pressed="' +
      (flash.flipped ? "true" : "false") +
      '" aria-label="' +
      (flash.flipped ? "Mặt tiếng Việt. Bấm để lật lại." : "Mặt tiếng Anh. Bấm để lật.") +
      '"><span class="flash-face" aria-live="polite">' +
      flashFaceHtml(card, flash.flipped) +
      "</span></button>" +
      speakBtn(card.en, true) +
      '<div class="row2"><button type="button" class="navbtn" data-card="prev">Trước</button>' +
      '<button type="button" class="navbtn" data-card="next">Sau</button></div>' +
      learnedBtn("card", card.id, !!store.cards[card.id]) +
      "</div>";

    app.innerHTML = html;
  }

  function pickPrioritized(items, learnedBag, limit) {
    var unlearned = [];
    var learned = [];
    items.forEach(function (item) {
      if (learnedBag[item.id]) learned.push(item);
      else unlearned.push(item);
    });
    return shuffle(unlearned).concat(shuffle(learned)).slice(0, limit);
  }

  function makeQuiz(job) {
    var store = window.Store.load(job.id);
    var phrases = allPhrases(job).map(function (p) {
      return { id: p.id, en: p.en, vi: p.vi, say: p.say, kind: "phrase" };
    });
    var cards = job.cards.map(function (c) {
      return { id: c.id, en: c.en, vi: c.vi, say: c.say, kind: "card" };
    });
    var pool = phrases.concat(cards);
    var chosen = pickPrioritized(cards, store.cards, 5).concat(pickPrioritized(phrases, store.phrases, 5));
    chosen = shuffle(chosen);
    return chosen.map(function (item, n) {
      var enToVi = n % 2 === 0;
      var answer = enToVi ? item.vi : item.en;
      var field = enToVi ? "vi" : "en";
      var sameKindPool = item.kind === "card" ? cards : phrases;

      function pickDistractors(src) {
        var list = src.filter(function (other) {
          return norm(other[field]) !== norm(answer);
        });
        list.sort(function (a, b) {
          return Math.abs(a[field].length - answer.length) - Math.abs(b[field].length - answer.length);
        });
        return shuffle(list.slice(0, 8));
      }

      var opts = [answer];
      var candidates = pickDistractors(sameKindPool).concat(pickDistractors(pool));
      candidates.forEach(function (other) {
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
        en: item.en,
        vi: item.vi,
        say: item.say,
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
        wrong: [],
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
      var isRight = disabled && norm(opt) === norm(q.answer);
      var isWrong = disabled && quiz.picked === i && norm(opt) !== norm(q.answer);
      if (isRight) cls += " is-right";
      if (isWrong) cls += " is-wrong";
      var prefix = isRight ? "✓ " : isWrong ? "✗ " : i + 1 + ". ";
      var optLang = q.enToVi ? "vi" : "en";
      html +=
        '<button type="button" class="' +
        cls +
        '" data-opt="' +
        i +
        '"' +
        (disabled ? " disabled" : "") +
        '><span class="opt-tag" aria-hidden="true">' +
        prefix +
        '</span><span lang="' +
        optLang +
        '">' +
        esc(opt) +
        "</span></button>";
    });
    html += "</div>";
    if (quiz.picked !== null) {
      var correct = norm(q.options[quiz.picked]) === norm(q.answer);
      var ansLang = q.enToVi ? "vi" : "en";
      html +=
        '<div class="feedback ' +
        (correct ? "is-right" : "is-wrong") +
        '" role="status" tabindex="-1">' +
        '<p class="feedback-msg">' +
        (correct
          ? "✓ Đúng rồi!"
          : '✗ Chưa đúng. Đáp án: <span lang="' + ansLang + '">' + esc(q.answer) + "</span>") +
        "</p>" +
        '<p class="say"><span class="say-label">Đọc</span> <span lang="vi">' +
        esc(q.say) +
        "</span></p>" +
        speakBtn(q.speak, true) +
        "</div>" +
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
    var html =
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
      '<div class="end-actions">' +
      '<button type="button" class="primary" data-retry>Làm lại</button>' +
      '<a class="menu-btn" href="#/' +
      job.id +
      '">Về phần ' +
      esc(job.title) +
      "</a></div>";

    if (quiz.wrong.length) {
      html += '<section class="review-list"><h2>Câu cần xem lại (' + quiz.wrong.length + ")</h2>";
      quiz.wrong.forEach(function (w) {
        html +=
          '<article class="phrase"><div class="phrase-row">' +
          speakBtn(w.en, false) +
          '<div class="phrase-body"><p class="en" lang="en">' +
          esc(w.en) +
          '</p><p class="vi">' +
          esc(w.vi) +
          '</p><p class="say"><span class="say-label">Đọc</span> <span lang="vi">' +
          esc(w.say) +
          "</span></p></div></div></article>";
      });
      html += "</section>";
    }

    html += "</div>";
    app.innerHTML = html;
  }

  function parseHash() {
    var hash = (location.hash || "#/").replace(/^#/, "");
    var parts = hash.split("/").filter(Boolean);
    var job = parts[0] ? jobs()[parts[0]] : null;
    return { parts: parts, job: job };
  }

  function focusSafe(el) {
    if (!el || typeof el.focus !== "function") return;
    try {
      el.focus({ preventScroll: true });
    } catch (e) {
      el.focus();
    }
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
    if (opts.focusHeading) {
      focusSafe(app.querySelector("h1"));
    }
  }

  function targetEl(e) {
    var t = e.target;
    if (t && t.nodeType !== 1) t = t.parentElement;
    return t;
  }

  function stepCard(dir) {
    if (!flash || !flash.order.length) return;
    var n = flash.order.length;
    if (dir === "next") flash.index = (flash.index + 1) % n;
    else flash.index = (flash.index - 1 + n) % n;
    flash.flipped = false;
    window.Speech.stop();
    render();
  }

  function handleSpeak(speakEl) {
    window.Speech.speak(
      speakEl.getAttribute("data-speak"),
      showToast,
      function () {
        speakEl.classList.add("is-speaking");
      },
      function () {
        speakEl.classList.remove("is-speaking");
      }
    );
  }

  function openBigModal(en, vi, trigger) {
    if (!modal) return;
    modalTrigger = trigger || null;
    modal.innerHTML =
      '<div class="big-box">' +
      '<p class="big-en" id="big-en" lang="en">' +
      esc(en) +
      "</p>" +
      '<p class="big-vi">' +
      esc(vi) +
      "</p>" +
      speakBtn(en, true) +
      '<button type="button" class="primary" data-big-close>Đóng</button>' +
      "</div>";
    modal.hidden = false;
    focusSafe(modal.querySelector("[data-big-close]"));
  }

  function closeBigModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    modal.innerHTML = "";
    window.Speech.stop();
    if (modalTrigger && document.contains(modalTrigger)) {
      focusSafe(modalTrigger);
    }
    modalTrigger = null;
  }

  app.addEventListener("click", function (e) {
    var t = targetEl(e);
    if (!t || !t.closest) return;

    var speakEl = t.closest("[data-speak]");
    if (speakEl) {
      e.preventDefault();
      e.stopPropagation();
      handleSpeak(speakEl);
      return;
    }

    var bigEl = t.closest("[data-big-en]");
    if (bigEl) {
      openBigModal(bigEl.getAttribute("data-big-en"), bigEl.getAttribute("data-big-vi") || "", bigEl);
      return;
    }

    var rateEl = t.closest("[data-rate]");
    if (rateEl) {
      var nextRate = window.Speech.getRate() === 0.7 ? 0.85 : 0.7;
      window.Speech.setRate(nextRate);
      var isSlow = nextRate === 0.7;
      rateEl.classList.toggle("is-active", isSlow);
      rateEl.setAttribute("aria-pressed", isSlow ? "true" : "false");
      rateEl.textContent = isSlow ? "Đọc chậm" : "Đọc vừa";
      showToast(isSlow ? "Đã đổi sang đọc chậm." : "Đã đổi sang tốc độ vừa.");
      return;
    }

    var jumpEl = t.closest("[data-jump]");
    if (jumpEl) {
      var target = document.getElementById(jumpEl.getAttribute("data-jump"));
      if (target && target.scrollIntoView) {
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
      return;
    }

    var pfilterEl = t.closest("[data-pfilter]");
    if (pfilterEl) {
      var curP = parseHash();
      if (!curP.job) return;
      ensurePhraseState(curP.job);
      phraseState.unlearnedOnly = pfilterEl.getAttribute("data-pfilter") === "unlearned";
      render();
      return;
    }

    var cfilterEl = t.closest("[data-cfilter]");
    if (cfilterEl) {
      var curCf = parseHash();
      if (!curCf.job) return;
      ensureFlash(curCf.job);
      flash.unlearnedOnly = !flash.unlearnedOnly;
      flash.order = buildFlashOrder(curCf.job, flash.unlearnedOnly, false);
      flash.index = 0;
      flash.flipped = false;
      render();
      return;
    }

    var cshuffleEl = t.closest("[data-cshuffle]");
    if (cshuffleEl) {
      var curCs = parseHash();
      if (!curCs.job) return;
      ensureFlash(curCs.job);
      flash.order = buildFlashOrder(curCs.job, flash.unlearnedOnly, true);
      flash.index = 0;
      flash.flipped = false;
      render();
      showToast("Đã xáo thứ tự thẻ.");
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
      var on;
      if (bag[id]) {
        delete bag[id];
        on = false;
      } else {
        bag[id] = true;
        on = true;
      }
      window.Store.save(cur.job.id, store);
      learned.classList.toggle("is-on", on);
      learned.setAttribute("aria-pressed", on ? "true" : "false");
      learned.textContent = on ? "✓ Đã thuộc" : "Đánh dấu đã thuộc";

      if (kind === "phrase") {
        var phrases = allPhrases(cur.job);
        var uEl = app.querySelector("[data-unlearned-count]");
        if (uEl) uEl.textContent = String(phrases.length - countLearned(phrases, store.phrases));
      } else {
        var lCount = countLearned(cur.job.cards, store.cards);
        var clEl = app.querySelector("[data-card-learned-count]");
        var cuEl = app.querySelector("[data-card-unlearned-count]");
        if (clEl) clEl.textContent = String(lCount);
        if (cuEl) cuEl.textContent = String(cur.job.cards.length - lCount);
      }
      return;
    }

    var flipEl = t.closest("[data-flip]");
    if (flipEl && flash && flash.order.length) {
      var curFlip = parseHash();
      if (!curFlip.job) return;
      var card = findCard(curFlip.job, flash.order[flash.index]);
      if (!card) return;
      flash.flipped = !flash.flipped;
      flipEl.classList.toggle("is-back", flash.flipped);
      flipEl.setAttribute("aria-pressed", flash.flipped ? "true" : "false");
      flipEl.setAttribute(
        "aria-label",
        flash.flipped ? "Mặt tiếng Việt. Bấm để lật lại." : "Mặt tiếng Anh. Bấm để lật."
      );
      var faceEl = flipEl.querySelector(".flash-face");
      if (faceEl) faceEl.innerHTML = flashFaceHtml(card, flash.flipped);
      return;
    }

    var nav = t.closest("[data-card]");
    if (nav && flash) {
      stepCard(nav.getAttribute("data-card"));
      return;
    }

    var opt = t.closest("[data-opt]");
    if (opt && quiz && quiz.picked === null && !quiz.done) {
      var idx = Number(opt.getAttribute("data-opt"));
      var q = quiz.questions[quiz.index];
      quiz.picked = idx;
      if (norm(q.options[idx]) === norm(q.answer)) {
        quiz.score += 1;
      } else {
        quiz.wrong.push(q);
      }
      render({ keepScroll: true });
      var fb = app.querySelector(".feedback");
      if (fb) {
        if (fb.scrollIntoView) fb.scrollIntoView({ block: "nearest" });
        focusSafe(fb);
      }
      return;
    }

    if (t.closest("[data-next]") && quiz) {
      window.Speech.stop();
      if (quiz.index + 1 >= quiz.questions.length) quiz.done = true;
      else {
        quiz.index += 1;
        quiz.picked = null;
      }
      render({ focusHeading: true });
      return;
    }

    if (t.closest("[data-retry]")) {
      window.Speech.stop();
      var curQuiz = parseHash();
      if (curQuiz.job) ensureQuiz(curQuiz.job, true);
      render({ focusHeading: true });
    }
  });

  if (modal) {
    modal.addEventListener("click", function (e) {
      var t = targetEl(e);
      if (t === modal || (t && t.closest && t.closest("[data-big-close]"))) {
        closeBigModal();
        return;
      }
      var speakEl = t && t.closest ? t.closest("[data-speak]") : null;
      if (speakEl) {
        e.preventDefault();
        e.stopPropagation();
        handleSpeak(speakEl);
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && !modal.hidden) {
      closeBigModal();
      return;
    }
    if (modal && !modal.hidden) return;
    var cur = parseHash();
    if (!cur.job || cur.parts[1] !== "cards" || !flash || !flash.order.length) return;
    if (e.key === "ArrowRight") stepCard("next");
    else if (e.key === "ArrowLeft") stepCard("prev");
  });

  app.addEventListener(
    "touchstart",
    function (e) {
      var t = targetEl(e);
      if (!t || !t.closest || !t.closest("[data-flip]") || !e.touches || e.touches.length !== 1) {
        touchOnCard = false;
        return;
      }
      touchOnCard = true;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  app.addEventListener(
    "touchend",
    function (e) {
      if (!touchOnCard || !e.changedTouches || e.changedTouches.length !== 1) return;
      touchOnCard = false;
      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        stepCard(dx < 0 ? "next" : "prev");
      }
    },
    { passive: true }
  );

  window.addEventListener("hashchange", function () {
    closeBigModal();
    window.Speech.stop();
    var cur = parseHash();
    var view = cur.parts[1] || "home";
    if (view !== "quiz") quiz = null;
    render({ focusHeading: true });
  });

  render();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
