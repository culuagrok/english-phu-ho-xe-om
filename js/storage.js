/* Lưu trên máy: câu/thẻ đã thuộc và điểm cao nhất. Không gửi đi đâu. */
(function () {
  "use strict";
  var PREFIX = "ehpxo:v1:";

  function empty() {
    return { phrases: {}, cards: {}, saved: {}, bestCorrect: null, bestTotal: null, lastCorrect: null, lastTotal: null, level: null, levelBest: {} };
  }

  function load(id) {
    try {
      var raw = localStorage.getItem(PREFIX + id);
      if (!raw) return empty();
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return empty();
      data.phrases = data.phrases && typeof data.phrases === "object" ? data.phrases : {};
      data.saved = data.saved && typeof data.saved === "object" && !Array.isArray(data.saved) ? data.saved : {};
      data.cards = data.cards && typeof data.cards === "object" ? data.cards : {};
      if (typeof data.bestCorrect !== "number") data.bestCorrect = null;
      if (typeof data.bestTotal !== "number") data.bestTotal = null;
      if (typeof data.lastCorrect !== "number") data.lastCorrect = null;
      if (typeof data.lastTotal !== "number") data.lastTotal = null;
      if (typeof data.level !== "string") data.level = null;
      data.levelBest = data.levelBest && typeof data.levelBest === "object" ? data.levelBest : {};
      return data;
    } catch (e) {
      return empty();
    }
  }

  function save(id, data) {
    try {
      localStorage.setItem(PREFIX + id, JSON.stringify(data));
    } catch (e) {}
    return data;
  }

  function saveQuiz(id, correct, total, level) {
    var data = load(id);
    var prev = data.bestCorrect;
    var better = prev === null || correct > prev;
    if (better) {
      data.bestCorrect = correct;
      data.bestTotal = total;
    }
    if (level) {
      var lb = data.levelBest[level];
      if (typeof lb !== "number" || correct > lb) data.levelBest[level] = correct;
    }
    data.lastCorrect = correct;
    data.lastTotal = total;
    save(id, data);
    data.lastWasBest = better && correct > 0 && (prev === null || correct > prev);
    return data;
  }

  function toggleSaved(job, id) {
    var data = load(job);
    if (data.saved[id]) delete data.saved[id];
    else data.saved[id] = true;
    save(job, data);
    return !!load(job).saved[id];
  }

  function bookmark(job, item, data) {
    var on = !!data.saved[item.id];
    return '<button type="button" class="bookmark" data-save="' + item.id + '" data-owner="' + job +
      '" aria-label="Lưu vào sổ tay" aria-pressed="' + on + '">' +
      '<svg width="25" height="25" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z"/></svg></button>';
  }

  window.Store = { bookmark: bookmark, toggleSaved: toggleSaved, load: load, save: save, saveQuiz: saveQuiz, PREFIX: PREFIX };
})();
