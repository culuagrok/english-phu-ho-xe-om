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

  function tabIcon(d) {
    return (
      '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">' +
      '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="' +
      d +
      '"/></svg>'
    );
  }

  var TAB_ICONS = {
    home: tabIcon("M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6"),
    phrases: tabIcon("M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12.5h5"),
    cards: tabIcon("M7 3h11a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM3 7v13a1 1 0 0 0 1 1h10"),
    quiz: tabIcon("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.5l2.6 2.6L16.5 9")
  };

  var LEVEL_ALL = "all";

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
    }, 2500);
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

  /* ---------- Cấp độ từ ---------- */

  function levelsOf(job) {
    if (job.levels && job.levels.length) return job.levels;
    return [{ id: 1, title: "Cấp 1", name: "Tất cả từ" }];
  }

  function cardLevel(card) {
    return String(card.level || 1);
  }

  function findLevel(job, id) {
    var list = levelsOf(job);
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) return list[i];
    }
    return null;
  }

  function validLevel(job, raw) {
    if (raw === LEVEL_ALL) return LEVEL_ALL;
    if (raw !== null && raw !== undefined && findLevel(job, raw)) return String(raw);
    return null;
  }

  function cardsOf(job, level) {
    if (level === LEVEL_ALL) return job.cards;
    return job.cards.filter(function (c) {
      return cardLevel(c) === String(level);
    });
  }

  function savedLevel(job) {
    return validLevel(job, window.Store.load(job.id).level) || String(levelsOf(job)[0].id);
  }

  function rememberLevel(job, level) {
    var store = window.Store.load(job.id);
    if (store.level !== level) {
      store.level = level;
      window.Store.save(job.id, store);
    }
  }

  function levelLabel(job, level) {
    if (level === LEVEL_ALL) return "Tất cả cấp";
    var lv = findLevel(job, level);
    return lv ? lv.title : "Cấp " + level;
  }

  /* ---------- Mảnh giao diện ---------- */

  function iconHtml(name) {
    var icons = window.ICONS || {};
    if (icons[name]) return icons[name];
    return '<span class="icon-fallback" aria-hidden="true">' + esc((name || "?").charAt(0).toUpperCase()) + "</span>";
  }

  function pic(name, size) {
    return '<span class="pic pic-' + (size || "md") + '">' + iconHtml(name) + "</span>";
  }

  function bar(n, total, label) {
    var pct = total ? Math.round((n / total) * 100) : 0;
    return (
      '<span class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' +
      total +
      '" aria-valuenow="' +
      n +
      '" aria-label="' +
      esc(label) +
      '"><span class="bar-fill" style="width:' +
      pct +
      '%"></span></span>'
    );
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

  function topbar(job, href, label, title) {
    return (
      '<header class="topbar' +
      (job ? " topbar-" + esc(job.id) : "") +
      '"><a class="back" href="' +
      href +
      '" aria-label="Quay về ' +
      esc(label) +
      '"><span aria-hidden="true">←</span></a><div class="topbar-text"><p class="topbar-kicker">' +
      esc(label) +
      '</p><h1 tabindex="-1">' +
      esc(title) +
      "</h1></div>" + (job ? '<a class="back pocket" href="#/saved" aria-label="Sổ tay">' + BOOK + '</a>' : "") + "</header>"
    );
  }

  function tabbar(job, current) {
    var tabs = [
      { key: "home", href: "#/" + job.id, label: "Bài" },
      { key: "phrases", href: "#/" + job.id + "/phrases", label: "Câu" },
      { key: "cards", href: "#/" + job.id + "/cards", label: "Thẻ từ" },
      { key: "quiz", href: "#/" + job.id + "/quiz", label: "Kiểm tra" }
    ];
    var html = '<nav class="tabbar tabbar-' + esc(job.id) + '" aria-label="Phần học">';
    tabs.forEach(function (t) {
      var on = t.key === current;
      html +=
        '<a class="tab' +
        (on ? " is-current" : "") +
        '" href="' +
        t.href +
        '"' +
        (on ? ' aria-current="page"' : "") +
        ">" +
        TAB_ICONS[t.key] +
        "<span>" +
        t.label +
        "</span></a>";
    });
    return html + "</nav>";
  }

  function learnedBtn(kind, id, on) {
    return (
      '<button type="button" class="learned' +
      (on ? " is-on" : "") +
      '" aria-label="Đánh dấu đã thuộc" data-kind="' +
      kind +
      '" data-id="' +
      esc(id) +
      '" aria-pressed="' +
      (on ? "true" : "false") +
      '">' +
      (on ? "✓ Đã thuộc" : "Đánh dấu") +
      "</button>"
    );
  }

  function sayLine(say) {
    return '<p class="say"><span class="say-label">Đọc</span> <span lang="vi">' + esc(say) + "</span></p>";
  }

  /* ---------- Trang chủ ---------- */

  var BOOK = tabIcon("M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z");
  var SEARCH = tabIcon("M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6");
  var ARROW = tabIcon("M4 12h16m-7-7 7 7-7 7");
  var CUBE = tabIcon("M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10");

  function worldLink(job) {
    return '<a class="world-link" href="3d/' + (job ? "#" + job.id : "") + '">' +
      '<span><strong>' + CUBE + 'Nhập vai 3D</strong>' +
      (job ? (job.id === "xe-om" ? "Chở khách trong phố" : "Làm việc ở công trường") : "Luyện nói trong phố và ở công trường") +
      '</span><img src="town.svg?v=9" alt=""></a>';
  }

  function renderHome(saved) {
    document.title = saved ? "Sổ tay — Tiếng Anh đi làm" : "Học tiếng Anh — Phụ hồ & Xe ôm";
    var data = jobs();
    app.innerHTML =
      '<div class="wrap home">' +
      (saved ? topbar(null, "#/", "Trang chủ", "Sổ tay") :
        '<header class="brand"><img src="favicon.svg?v=9" width="44" height="44" alt="">' +
        '<h1 tabindex="-1">Tiếng Anh đi làm</h1><a href="#/saved">' + BOOK + 'Sổ tay</a></header>') +
      '<label class="lookup">' + SEARCH + '<input id="lookup" type="search" autocomplete="off" aria-label="Tìm câu hoặc từ" placeholder="' +
      (saved ? "Tìm trong sổ tay" : "Tìm câu, từ tiếng Việt hoặc Anh") + '"></label>' +
      '<div id="matches"></div>' +
      (saved ? "" : '<div id="start"><h2 class="choose">Chọn nghề của bạn</h2>' +
      '<nav class="job-list" aria-label="Chọn nghề">' +
      jobLink(data["phu-ho"]) + jobLink(data["xe-om"]) + '</nav>' +
      worldLink() +
      '<h2 class="section-title">Cách học</h2>' +
      '<ol class="steps">' +
      '<li><span class="step-n">1</span>Nghe câu, đọc theo phiên âm.</li>' +
      '<li><span class="step-n">2</span>Lật thẻ từ theo từng cấp.</li>' +
      '<li><span class="step-n">3</span>Làm bài kiểm tra 10 câu.</li></ol>' +
      '<p class="fine">Bài học 2D có thể xem lại khi mất mạng. Sổ tay, tiến độ và điểm chỉ lưu trên máy này.</p></div>') +
      "</div>";
    if (saved) updateMatches();
  }

  function jobLink(job) {
    if (!job) return '<p class="lede">Không tải được bài học.</p>';
    var store = window.Store.load(job.id);
    var phrases = allPhrases(job);
    var total = phrases.length + job.cards.length;
    var done = countLearned(phrases, store.phrases) + countLearned(job.cards, store.cards);
    return '<a class="job-btn job-' + job.id + '" href="#/' + job.id + '">' +
      '<img alt="" src="' + job.id + '.svg?v=9">' +
      '<strong class="job-title">' + esc(job.title) + ARROW + '</strong>' +
      '<span>' + phrases.length + ' câu · ' + job.cards.length + ' thẻ</span>' +
      '<span class="job-progress">' + bar(done, total, "Đã thuộc " + done + " trên " + total) +
      'Đã thuộc ' + done + '/' + total + '</span></a>';
  }

  // Tìm được cả khi gõ không dấu trên điện thoại.
  function plain(text) {
    return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").trim();
  }

  function updateMatches() {
    var term = plain(document.getElementById("lookup").value);
    var start = document.getElementById("start");
    var box = document.getElementById("matches");
    if (start) {
      start.hidden = !!term;
      if (!term) { box.innerHTML = ""; return; }
    }
    var html = "";
    var count = 0;
    Object.keys(jobs()).forEach(function (key) {
      var job = jobs()[key];
      var store = window.Store.load(key);
      var topics = {};
      job.situations.forEach(function (sit) {
        if (term && plain(sit.title).includes(term)) {
          sit.phrases.forEach(function (p) { topics[p.id] = true; });
        }
      });
      var list = job.cards.concat(allPhrases(job)).filter(function (item) {
        if (!start && !store.saved[item.id]) return false;
        return !term || topics[item.id] || plain(item.en).includes(term) || plain(item.vi).includes(term) || plain(item.say).includes(term);
      });
      if (!list.length) return;
      count += list.length;
      html += '<section class="situation"><h2>' + esc(job.title) + ' (' + list.length + ')</h2>';
      list.forEach(function (item) {
        html += phraseHtml(item, job, store);
      });
      html += '</section>';
    });
    if (!count) html = '<p class="empty-box" role="status">' + (term ?
      'Chưa tìm thấy. Thử gõ ít chữ hơn nhé.' :
      'Bấm biểu tượng đánh dấu bên cạnh câu hoặc thẻ từ để lưu vào đây. Bạn cũng có thể lưu câu khi nhập vai 3D.') + '</p>';
    box.innerHTML = html;
  }

  app.addEventListener("input", function (e) {
    if (e.target.id === "lookup") updateMatches();
  });

  function phraseHtml(p, job, store) {
    return '<article class="phrase" data-job-id="' + job.id + '"><div class="phrase-row">' +
      speakBtn(p.en, false) + '<div class="phrase-body"><p class="en" lang="en">' +
      esc(p.en) + '</p><p class="vi">' + esc(p.vi) + '</p>' + sayLine(p.say) +
      '</div></div><div class="phrase-actions">' +
      (p.level ? learnedBtn("card", p.id, !!store.cards[p.id]) : learnedBtn("phrase", p.id, !!store.phrases[p.id])) +
      '<button type="button" class="show-big" data-big-en="' + esc(p.en) + '" data-big-vi="' + esc(p.vi) +
      '" aria-label="Phóng to cho người đối diện đọc: ' + esc(p.en) + '">Chữ to</button>' +
      window.Store.bookmark(job.id, p, store) + '</div></article>';
  }

  /* ---------- Menu nghề ---------- */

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

    var html =
      '<div class="wrap">' +
      topbar(job, "#/", "Trang chủ", job.title) +
      '<p class="lede">' +
      esc(job.intro) +
      "</p>" +
      '<div class="stats">' +
      '<p class="stat-row"><span>Câu đã thuộc</span><strong>' +
      learnedP +
      "/" +
      phrases.length +
      "</strong></p>" +
      bar(learnedP, phrases.length, "Câu đã thuộc") +
      '<p class="stat-row"><span>Thẻ từ đã thuộc</span><strong>' +
      learnedC +
      "/" +
      job.cards.length +
      "</strong></p>" +
      bar(learnedC, job.cards.length, "Thẻ từ đã thuộc") +
      '<p class="stat-score">' +
      scoreLine +
      "</p></div>" +
      worldLink(job) +
      '<h2 class="section-title">Học từ theo cấp</h2>' +
      '<nav class="level-list" aria-label="Chọn cấp từ vựng">';

    levelsOf(job).forEach(function (lv) {
      var list = cardsOf(job, String(lv.id));
      if (!list.length) return;
      var n = countLearned(list, store.cards);
      var lb = store.levelBest && store.levelBest[String(lv.id)];
      html +=
        '<a class="level-card" href="#/' +
        job.id +
        "/cards/" +
        lv.id +
        '">' +
        pic(list[0].icon, "sm") +
        '<span class="level-body"><span class="level-title">' +
        esc(lv.title) +
        " · " +
        esc(lv.name) +
        "</span>" +
        (lv.blurb ? '<span class="level-blurb">' + esc(lv.blurb) + "</span>" : "") +
        bar(n, list.length, lv.title + ": đã thuộc " + n + " trên " + list.length) +
        '<span class="level-meta">Đã thuộc ' +
        n +
        "/" +
        list.length +
        " từ" +
        (typeof lb === "number" ? " · Kiểm tra cao nhất " + lb + "/10" : "") +
        "</span></span></a>";
    });

    html +=
      "</nav>" +
      '<h2 class="section-title">Luyện tập</h2>' +
      '<nav class="menu" aria-label="Phần học">' +
      menuBtn("#/" + job.id + "/phrases", "Câu giao tiếp", "Nói theo tình huống (" + phrases.length + " câu)", job.situations[0] && job.situations[0].icon) +
      menuBtn("#/" + job.id + "/cards", "Thẻ từ", "Hình + từ, bấm để lật (" + job.cards.length + " thẻ)", job.cards[0] && job.cards[0].icon) +
      menuBtn("#/" + job.id + "/quiz", "Kiểm tra", "10 câu ngắn, có câu nhìn hình", "danger") +
      "</nav></div>" +
      tabbar(job, "home");
    app.innerHTML = html;
  }

  function menuBtn(href, title, sub, icon) {
    return (
      '<a class="menu-btn" href="' +
      href +
      '">' +
      (icon ? pic(icon, "xs") : "") +
      '<span class="menu-text"><span>' +
      esc(title) +
      "</span><small>" +
      esc(sub) +
      "</small></span></a>"
    );
  }

  /* ---------- Câu giao tiếp ---------- */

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
      if (list.length) visibleSits.push({ id: sit.id, title: sit.title, icon: sit.icon, phrases: list });
    });

    var html =
      '<div class="wrap">' +
      topbar(job, "#/" + job.id, job.title, "Câu giao tiếp") +
      '<p class="lede">Nghe và đọc theo. Đánh dấu câu đã thuộc.</p>' +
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
      html += '<details class="jump"><summary>Chọn tình huống</summary><nav class="jump-list" aria-label="Nhảy nhanh tới tình huống">';
      visibleSits.forEach(function (sit) {
        html +=
          '<button type="button" class="jump-btn" data-jump="sit-' +
          esc(sit.id) +
          '">' +
          (sit.icon ? pic(sit.icon, "xxs") : "") +
          "<span>" +
          esc(sit.title) +
          "</span></button>";
      });
      html += "</nav></details>";
    }

    if (!visibleSits.length) {
      html +=
        '<div class="empty-box"><p>Bạn đã đánh dấu thuộc hết tất cả câu!</p>' +
        '<button type="button" class="primary" data-pfilter="all">Xem lại tất cả câu</button></div>';
    } else {
      visibleSits.forEach(function (sit) {
        html +=
          '<section class="situation" id="sit-' +
          esc(sit.id) +
          '"><h2>' +
          (sit.icon ? pic(sit.icon, "xxs") : "") +
          "<span>" +
          esc(sit.title) +
          "</span></h2>";
        sit.phrases.forEach(function (p) {
          html += phraseHtml(p, job, store);
        });
        html += "</section>";
      });
    }

    html += "</div>" + tabbar(job, "phrases");
    app.innerHTML = html;
  }

  /* ---------- Thẻ từ ---------- */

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

  function buildFlashOrder(job, level, unlearnedOnly, doShuffle) {
    var store = window.Store.load(job.id);
    var ids = [];
    cardsOf(job, level).forEach(function (c) {
      if (!unlearnedOnly || !store.cards[c.id]) ids.push(c.id);
    });
    return doShuffle ? shuffle(ids) : ids;
  }

  function ensureFlash(job, level) {
    if (!flash || flash.jobId !== job.id) {
      flash = { jobId: job.id, level: level, view: "flip", unlearnedOnly: false, order: [], index: 0, flipped: false };
      flash.order = buildFlashOrder(job, level, false, false);
    } else if (flash.level !== level) {
      flash.level = level;
      flash.order = buildFlashOrder(job, level, flash.unlearnedOnly, false);
      flash.index = 0;
      flash.flipped = false;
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
      ? pic(card.icon, "md") +
          '<p class="flash-en-small" lang="en">' +
          esc(card.en) +
          '</p><p class="flash-vi">' +
          esc(card.vi) +
          "</p>" +
          sayLine(card.say)
      : pic(card.icon, "lg") +
          '<p class="flash-en" lang="en">' +
          esc(card.en) +
          '</p><p class="flash-hint" aria-hidden="true">Bấm để xem nghĩa</p>';
  }

  function levelTabs(job, level, base) {
    var items = levelsOf(job)
      .filter(function (lv) {
        return cardsOf(job, String(lv.id)).length > 0;
      })
      .map(function (lv) {
        return { key: String(lv.id), label: lv.title };
      });
    if (items.length > 1) items.push({ key: LEVEL_ALL, label: "Tất cả" });
    if (items.length < 2) return "";
    var html = '<nav class="seg" aria-label="Chọn cấp từ vựng">';
    items.forEach(function (it) {
      var on = it.key === level;
      html +=
        '<a class="seg-btn' +
        (on ? " is-active" : "") +
        '" href="' +
        base +
        it.key +
        '"' +
        (on ? ' aria-current="true"' : "") +
        ">" +
        esc(it.label) +
        "</a>";
    });
    return html + "</nav>";
  }

  function renderCards(job, rawLevel) {
    document.title = job.title + " — Thẻ từ";
    var level = validLevel(job, rawLevel) || savedLevel(job);
    rememberLevel(job, level);
    ensureFlash(job, level);
    var store = window.Store.load(job.id);
    var levelCards = cardsOf(job, level);
    var learnedCount = countLearned(levelCards, store.cards);
    var unlearnedCount = levelCards.length - learnedCount;
    var lvInfo = level === LEVEL_ALL ? null : findLevel(job, level);
    var isList = flash.view === "list";

    var html =
      '<div class="wrap">' +
      topbar(job, "#/" + job.id, job.title, "Thẻ từ") +
      levelTabs(job, level, "#/" + job.id + "/cards/") +
      '<p class="level-line"><strong>' +
      esc(levelLabel(job, level)) +
      "</strong>" +
      (lvInfo ? " · " + esc(lvInfo.name) : "") +
      "</p>" +
      '<div class="seg seg-view" role="group" aria-label="Cách xem">' +
      '<button type="button" class="seg-btn' +
      (!isList ? " is-active" : "") +
      '" data-cview="flip" aria-pressed="' +
      (!isList ? "true" : "false") +
      '">Lật thẻ</button>' +
      '<button type="button" class="seg-btn' +
      (isList ? " is-active" : "") +
      '" data-cview="list" aria-pressed="' +
      (isList ? "true" : "false") +
      '">Bảng từ</button></div>' +
      "";
    var tools =
      '<div class="toolbar" role="group" aria-label="Lọc và xáo thẻ">' +
      '<button type="button" class="chip-btn' +
      (flash.unlearnedOnly ? " is-active" : "") +
      '" data-cfilter aria-pressed="' +
      (flash.unlearnedOnly ? "true" : "false") +
      '">Chưa thuộc (<span data-card-unlearned-count>' +
      unlearnedCount +
      "</span>)</button>" +
      (isList ? "" : '<button type="button" class="chip-btn" data-cshuffle>Xáo</button>') +
      rateBtn() +
      "</div>";

    if (!flash.order.length) {
      html +=
        tools +
        '<div class="empty-box"><p>Bạn đã đánh dấu thuộc hết thẻ ở ' +
        esc(levelLabel(job, level)) +
        "!</p>" +
        '<button type="button" class="primary" data-cfilter>Xem lại tất cả thẻ</button>' +
        nextLevelLink(job, level) +
        "</div></div>" +
        tabbar(job, "cards");
      app.innerHTML = html;
      return;
    }

    if (isList) {
      html +=
        tools +
        '<p class="count">Đã thuộc <span data-card-learned-count>' +
        learnedCount +
        "</span>/" +
        levelCards.length +
        "</p>" +
        '<ul class="word-list">';
      flash.order.forEach(function (id) {
        var c = findCard(job, id);
        if (!c) return;
        html +=
          '<li class="word"><div class="word-row">' +
          pic(c.icon, "sm") +
          '<div class="word-body"><p class="en" lang="en">' +
          esc(c.en) +
          '</p><p class="vi">' +
          esc(c.vi) +
          "</p>" +
          sayLine(c.say) +
          '</div></div><div class="word-actions">' +
          speakBtn(c.en, true) +
          learnedBtn("card", c.id, !!store.cards[c.id]) +
          window.Store.bookmark(job.id, c, store) +
          "</div></li>";
      });
      html += "</ul></div>" + tabbar(job, "cards");
      app.innerHTML = html;
      return;
    }

    var card = findCard(job, flash.order[flash.index]) || levelCards[0];
    html +=
      '<p class="count">Thẻ ' +
      (flash.index + 1) +
      " / " +
      flash.order.length +
      ' · Đã thuộc <span data-card-learned-count>' +
      learnedCount +
      "</span>/" +
      levelCards.length +
      "</p>" +
      bar(flash.index + 1, flash.order.length, "Thẻ " + (flash.index + 1) + " trên " + flash.order.length) +
      '<button type="button" class="flash-card' +
      (flash.flipped ? " is-back" : "") +
      '" data-flip aria-pressed="' +
      (flash.flipped ? "true" : "false") +
      '" aria-label="' +
      (flash.flipped ? "Mặt tiếng Việt. Bấm để lật lại." : "Mặt tiếng Anh. Bấm để lật.") +
      '"><span class="flash-face" aria-live="polite">' +
      flashFaceHtml(card, flash.flipped) +
      "</span></button>" +
      '<div class="listen-row"><button type="button" class="navbtn" data-card="prev">← Trước</button>' +
      speakBtn(card.en, true) +
      '<button type="button" class="navbtn" data-card="next">Sau →</button></div>' +
      '<div class="listen-row">' + learnedBtn("card", card.id, !!store.cards[card.id]) +
      window.Store.bookmark(job.id, card, store) + '</div>' +
      '<div class="tools-below">' +
      tools +
      "</div></div>" +
      tabbar(job, "cards");

    app.innerHTML = html;
  }

  function nextLevelLink(job, level) {
    if (level === LEVEL_ALL) return "";
    var list = levelsOf(job);
    for (var i = 0; i < list.length - 1; i++) {
      if (String(list[i].id) === level) {
        return (
          '<a class="menu-btn next-level" href="#/' +
          job.id +
          "/cards/" +
          list[i + 1].id +
          '"><span class="menu-text"><span>Sang ' +
          esc(list[i + 1].title) +
          " →</span><small>" +
          esc(list[i + 1].name) +
          "</small></span></a>"
        );
      }
    }
    return "";
  }

  /* ---------- Kiểm tra ---------- */

  function pickPrioritized(items, learnedBag, limit) {
    var unlearned = [];
    var learned = [];
    items.forEach(function (item) {
      if (learnedBag[item.id]) learned.push(item);
      else unlearned.push(item);
    });
    return shuffle(unlearned).concat(shuffle(learned)).slice(0, limit);
  }

  function makeQuiz(job, level) {
    var store = window.Store.load(job.id);
    var phrases = allPhrases(job).map(function (p) {
      return { id: p.id, en: p.en, vi: p.vi, say: p.say, kind: "phrase" };
    });
    var toItem = function (c) {
      return { id: c.id, en: c.en, vi: c.vi, say: c.say, icon: c.icon, kind: "card" };
    };
    var allCards = job.cards.map(toItem);
    var levelCards = cardsOf(job, level).map(toItem);
    if (levelCards.length < 4) levelCards = allCards;
    var chosen = shuffle(
      pickPrioritized(levelCards, store.cards, 5).concat(pickPrioritized(phrases, store.phrases, 5))
    );
    var cardTypes = shuffle(["pic-en", "en-pic", "en-vi", "pic-en", "en-pic"]);
    var cardN = 0;

    return chosen.map(function (item, n) {
      var type;
      if (item.kind === "card") {
        type = cardTypes[cardN % cardTypes.length];
        cardN += 1;
      } else {
        type = n % 2 === 0 ? "en-vi" : "vi-en";
      }
      var field = type === "en-vi" ? "vi" : "en";
      var srcs = item.kind === "card" ? [levelCards, allCards] : [phrases, phrases.concat(allCards)];

      function sameAs(a, b) {
        if (type === "en-pic" || type === "pic-en") {
          if (a.icon === b.icon) return true;
        }
        return norm(a[field]) === norm(b[field]) || a.id === b.id;
      }

      function closeFirst(src) {
        var list = src.filter(function (other) {
          return !sameAs(other, item);
        });
        list.sort(function (a, b) {
          return Math.abs(a[field].length - item[field].length) - Math.abs(b[field].length - item[field].length);
        });
        return shuffle(list.slice(0, 8));
      }

      var picked = [item];
      srcs.forEach(function (src) {
        closeFirst(src).forEach(function (other) {
          if (picked.length >= 4) return;
          var dup = picked.some(function (p) {
            return sameAs(p, other);
          });
          if (!dup && (type !== "en-pic" || other.icon)) picked.push(other);
        });
      });

      var options = shuffle(picked).map(function (o) {
        return { key: o.id, text: o[field], en: o.en, vi: o.vi, icon: o.icon };
      });
      return {
        type: type,
        kind: item.kind,
        id: item.id,
        icon: item.icon,
        en: item.en,
        vi: item.vi,
        say: item.say,
        answerKey: item.id,
        options: options
      };
    });
  }

  function ensureQuiz(job, force, level) {
    var lv = level || (quiz && quiz.jobId === job.id ? quiz.level : null) || savedLevel(job);
    if (force || !quiz || quiz.jobId !== job.id) {
      quiz = {
        jobId: job.id,
        level: lv,
        questions: makeQuiz(job, lv),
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

  var ASK = {
    "en-vi": "Nghe và chọn nghĩa tiếng Việt",
    "vi-en": "Chọn câu tiếng Anh",
    "pic-en": "Nhìn hình, chọn từ tiếng Anh",
    "en-pic": "Nghe và chọn hình đúng"
  };

  function quizLevelTabs(job) {
    var items = levelsOf(job)
      .filter(function (lv) {
        return cardsOf(job, String(lv.id)).length >= 4;
      })
      .map(function (lv) {
        return { key: String(lv.id), label: lv.title };
      });
    if (items.length < 2) return "";
    items.push({ key: LEVEL_ALL, label: "Tất cả" });
    var html = '<div class="seg" role="group" aria-label="Cấp từ vựng trong bài">';
    items.forEach(function (it) {
      var on = it.key === quiz.level;
      html +=
        '<button type="button" class="seg-btn' +
        (on ? " is-active" : "") +
        '" data-qlevel="' +
        it.key +
        '" aria-pressed="' +
        (on ? "true" : "false") +
        '">' +
        esc(it.label) +
        "</button>";
    });
    return html + "</div>";
  }

  function renderQuiz(job) {
    document.title = job.title + " — Kiểm tra";
    ensureQuiz(job, false);
    if (quiz.done) {
      renderQuizEnd(job);
      return;
    }
    var q = quiz.questions[quiz.index];
    var answered = quiz.picked !== null;
    var html = '<div class="wrap">' + topbar(job, "#/" + job.id, job.title, "Kiểm tra");

    if (quiz.index === 0 && !answered) {
      html += '<p class="level-line">Thẻ từ trong bài lấy từ:</p>' + quizLevelTabs(job);
    } else {
      html += '<p class="level-line">Từ vựng: <strong>' + esc(levelLabel(job, quiz.level)) + "</strong></p>";
    }

    html +=
      '<p class="count">Câu ' +
      (quiz.index + 1) +
      " / " +
      quiz.questions.length +
      " · Đúng " +
      quiz.score +
      "</p>" +
      bar(quiz.index + (answered ? 1 : 0), quiz.questions.length, "Tiến độ bài kiểm tra") +
      '<p class="quiz-ask">' +
      ASK[q.type] +
      "</p>" +
      '<div class="quiz-prompt' +
      (q.type === "pic-en" ? " quiz-prompt-pic" : "") +
      '">';

    if (q.type === "pic-en") {
      html += pic(q.icon, "lg");
    } else {
      if (q.type !== "vi-en") html += speakBtn(q.en, false);
      html +=
        '<p class="quiz-prompt-text" lang="' +
        (q.type === "vi-en" ? "vi" : "en") +
        '">' +
        esc(q.type === "vi-en" ? q.vi : q.en) +
        "</p>";
    }
    html += "</div>";

    var picOpts = q.type === "en-pic";
    html += '<div class="opts' + (picOpts ? " opts-pic" : "") + '" role="group" aria-label="Đáp án">';
    q.options.forEach(function (opt, i) {
      var cls = picOpts ? "opt opt-pic" : "opt";
      var isRight = answered && opt.key === q.answerKey;
      var isWrong = answered && quiz.picked === i && opt.key !== q.answerKey;
      if (isRight) cls += " is-right";
      if (isWrong) cls += " is-wrong";
      var prefix = isRight ? "✓ " : isWrong ? "✗ " : i + 1 + ". ";
      if (picOpts) {
        html +=
          '<button type="button" class="' +
          cls +
          '" data-opt="' +
          i +
          '"' +
          (answered ? " disabled" : "") +
          ' aria-label="Hình ' +
          (i + 1) +
          ": " +
          esc(opt.vi) +
          '"><span class="opt-tag" aria-hidden="true">' +
          prefix +
          "</span>" +
          pic(opt.icon, "opt") +
          (answered ? '<span class="opt-cap" lang="en">' + esc(opt.en) + "</span>" : "") +
          "</button>";
      } else {
        html +=
          '<button type="button" class="' +
          cls +
          '" data-opt="' +
          i +
          '"' +
          (answered ? " disabled" : "") +
          '><span class="opt-tag" aria-hidden="true">' +
          prefix +
          '</span><span lang="' +
          (q.type === "en-vi" ? "vi" : "en") +
          '">' +
          esc(opt.text) +
          "</span></button>";
      }
    });
    html += "</div>";

    if (answered) {
      var correct = q.options[quiz.picked].key === q.answerKey;
      html +=
        '<div class="feedback ' +
        (correct ? "is-right" : "is-wrong") +
        '" role="status" tabindex="-1">' +
        (q.kind === "card" ? pic(q.icon, "sm") : "") +
        '<p class="feedback-msg">' +
        (correct ? "✓ Đúng rồi!" : "✗ Chưa đúng. Đáp án:") +
        '</p><p class="feedback-ans"><span lang="en">' +
        esc(q.en) +
        "</span> = " +
        esc(q.vi) +
        "</p>" +
        sayLine(q.say) +
        speakBtn(q.en, true) +
        "</div>" +
        '<button type="button" class="primary" data-next>' +
        (quiz.index + 1 >= quiz.questions.length ? "Xem điểm" : "Câu tiếp →") +
        "</button>";
    }
    html += "</div>" + tabbar(job, "quiz");
    app.innerHTML = html;
  }

  function scoreMessage(score, total) {
    if (score === total) return "Tuyệt vời! Đúng hết.";
    if (score >= total * 0.8) return "Giỏi lắm!";
    if (score >= total * 0.5) return "Khá rồi. Xem lại câu sai rồi làm lại nhé.";
    return "Học lại thẻ và câu, rồi làm lại nhé.";
  }

  function renderQuizEnd(job) {
    if (!quiz.saved) {
      quiz.savedResult = window.Store.saveQuiz(job.id, quiz.score, quiz.questions.length, quiz.level);
      quiz.saved = true;
    }
    var result = quiz.savedResult;
    var total = quiz.questions.length;
    var pct = total ? Math.round((quiz.score / total) * 100) : 0;
    var html =
      '<div class="wrap">' +
      topbar(job, "#/" + job.id, job.title, "Kết quả") +
      '<div class="score-box' +
      (pct >= 80 ? " is-good" : pct >= 50 ? " is-ok" : "") +
      '"><p class="score">' +
      quiz.score +
      "/" +
      total +
      '</p><p class="score-msg">' +
      esc(scoreMessage(quiz.score, total)) +
      "</p></div>" +
      '<p class="lede">Bạn đúng ' +
      quiz.score +
      " / " +
      total +
      " câu. Từ vựng: " +
      esc(levelLabel(job, quiz.level)) +
      ".</p>" +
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
      '"><span class="menu-text"><span>Về phần ' +
      esc(job.title) +
      "</span></span></a></div>";

    if (quiz.wrong.length) {
      html += '<section class="review-list"><h2>Câu cần xem lại (' + quiz.wrong.length + ")</h2>";
      var progress = window.Store.load(job.id);
      quiz.wrong.forEach(function (w) {
        html +=
          '<article class="phrase"><div class="phrase-row">' +
          (w.kind === "card" ? pic(w.icon, "sm") : speakBtn(w.en, false)) +
          '<div class="phrase-body"><p class="en" lang="en">' +
          esc(w.en) +
          '</p><p class="vi">' +
          esc(w.vi) +
          "</p>" +
          sayLine(w.say) +
          "</div></div>" +
          '<div class="listen-row">' + learnedBtn(w.kind, w.id, !!progress[w.kind === "card" ? "cards" : "phrases"][w.id]) +
          window.Store.bookmark(job.id, w, progress) + '</div>' +
          (w.kind === "card" ? speakBtn(w.en, true) : "") +
          "</article>";
      });
      html += "</section>";
    }

    html += "</div>" + tabbar(job, "quiz");
    app.innerHTML = html;
  }

  /* ---------- Điều hướng ---------- */

  function parseHash() {
    var hash = (location.hash || "#/").replace(/^#/, "");
    var parts = hash.split("/").filter(Boolean);
    var job = Object.prototype.hasOwnProperty.call(jobs(), parts[0]) ? jobs()[parts[0]] : null;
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
    document.body.dataset.job = cur.job ? cur.job.id : "";
    if (!cur.job) {
      renderHome(cur.parts[0] === "saved");
    } else {
      var view = cur.parts[1] || "home";
      if (view === "phrases") renderPhrases(cur.job);
      else if (view === "cards") renderCards(cur.job, cur.parts[2]);
      else if (view === "quiz") renderQuiz(cur.job);
      else renderJob(cur.job);
    }
    document.body.classList.toggle("has-tabbar", !!app.querySelector(".tabbar"));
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
    if (!flash || !flash.order.length || flash.view === "list") return;
    var n = flash.order.length;
    if (dir === "next") flash.index = (flash.index + 1) % n;
    else flash.index = (flash.index - 1 + n) % n;
    flash.flipped = false;
    window.Speech.stop();
    render({ keepScroll: true });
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

  function updateLearnedCounts(job, kind, store) {
    if (kind === "phrase") {
      var phrases = allPhrases(job);
      var uEl = app.querySelector("[data-unlearned-count]");
      if (uEl) uEl.textContent = String(phrases.length - countLearned(phrases, store.phrases));
      return;
    }
    var list = flash ? cardsOf(job, flash.level) : job.cards;
    var lCount = countLearned(list, store.cards);
    var clEl = app.querySelector("[data-card-learned-count]");
    var cuEl = app.querySelector("[data-card-unlearned-count]");
    if (clEl) clEl.textContent = String(lCount);
    if (cuEl) cuEl.textContent = String(list.length - lCount);
  }

  app.addEventListener("click", function (e) {
    var t = targetEl(e);
    if (!t || !t.closest) return;

    var saveBtn = t.closest("[data-save]");
    if (saveBtn) {
      var saved = window.Store.toggleSaved(saveBtn.dataset.owner, saveBtn.dataset.save);
      var changed = saved !== (saveBtn.getAttribute("aria-pressed") === "true");
      saveBtn.setAttribute("aria-pressed", String(saved));
      if (!changed) showToast("Máy này không lưu được sổ tay.");
      else if (parseHash().parts[0] === "saved") updateMatches();
      else showToast(saved ? "Đã lưu vào sổ tay." : "Đã bỏ khỏi sổ tay.");
      return;
    }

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
      jumpEl.closest("details").open = false;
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

    var cviewEl = t.closest("[data-cview]");
    if (cviewEl && flash) {
      flash.view = cviewEl.getAttribute("data-cview") === "list" ? "list" : "flip";
      flash.flipped = false;
      window.Speech.stop();
      render();
      return;
    }

    var cfilterEl = t.closest("[data-cfilter]");
    if (cfilterEl && flash) {
      var curCf = parseHash();
      if (!curCf.job) return;
      flash.unlearnedOnly = !flash.unlearnedOnly;
      flash.order = buildFlashOrder(curCf.job, flash.level, flash.unlearnedOnly, false);
      flash.index = 0;
      flash.flipped = false;
      render();
      return;
    }

    var cshuffleEl = t.closest("[data-cshuffle]");
    if (cshuffleEl && flash) {
      var curCs = parseHash();
      if (!curCs.job) return;
      flash.order = buildFlashOrder(curCs.job, flash.level, flash.unlearnedOnly, true);
      flash.index = 0;
      flash.flipped = false;
      render();
      showToast("Đã xáo thứ tự thẻ.");
      return;
    }

    var learned = t.closest("[data-kind]");
    if (learned) {
      var cur = parseHash();
      var owner = learned.closest("[data-job-id]");
      if (owner) cur.job = jobs()[owner.dataset.jobId];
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
      learned.textContent = on ? "✓ Đã thuộc" : "Đánh dấu";
      updateLearnedCounts(cur.job, kind, store);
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
      flipEl.classList.remove("flip-anim");
      void flipEl.offsetWidth;
      flipEl.classList.add("flip-anim");
      return;
    }

    var nav = t.closest("[data-card]");
    if (nav && flash) {
      stepCard(nav.getAttribute("data-card"));
      return;
    }

    var qlevelEl = t.closest("[data-qlevel]");
    if (qlevelEl) {
      var curQl = parseHash();
      if (!curQl.job) return;
      var lv = validLevel(curQl.job, qlevelEl.getAttribute("data-qlevel"));
      if (!lv) return;
      rememberLevel(curQl.job, lv);
      window.Speech.stop();
      ensureQuiz(curQl.job, true, lv);
      render({ keepScroll: true });
      var again = app.querySelector('[data-qlevel="' + lv + '"]');
      focusSafe(again);
      return;
    }

    var opt = t.closest("[data-opt]");
    if (opt && quiz && quiz.picked === null && !quiz.done) {
      var idx = Number(opt.getAttribute("data-opt"));
      var q = quiz.questions[quiz.index];
      quiz.picked = idx;
      if (q.options[idx].key === q.answerKey) {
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
      if (curQuiz.job) ensureQuiz(curQuiz.job, true, quiz ? quiz.level : null);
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

  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    if (document.getElementById("lookup")) updateMatches();
    else {
      var job = parseHash().job;
      if (!job) return;
      var data = window.Store.load(job.id);
      app.querySelectorAll("[data-save]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(!!data.saved[btn.dataset.save]));
      });
    }
  });

  window.addEventListener("hashchange", function () {
    toast.hidden = true;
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
