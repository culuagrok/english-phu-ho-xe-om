/* Lưu trên máy: câu/thẻ đã thuộc và điểm cao nhất. Không gửi đi đâu. */
(function () {
  "use strict";
  var PREFIX = "ehpxo:v1:";

  function empty() {
    return { phrases: {}, cards: {}, bestCorrect: null, bestTotal: null, lastCorrect: null, lastTotal: null, level: null, levelBest: {} };
  }

  function load(id) {
    try {
      var raw = localStorage.getItem(PREFIX + id);
      if (!raw) return empty();
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return empty();
      data.phrases = data.phrases && typeof data.phrases === "object" ? data.phrases : {};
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

  window.Store = { load: load, save: save, saveQuiz: saveQuiz, PREFIX: PREFIX };
})();
