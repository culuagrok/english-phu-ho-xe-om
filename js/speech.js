/* Đọc tiếng Anh bằng speechSynthesis. Không tải file âm thanh. */
(function () {
  "use strict";

  var token = 0;
  var activeCleanup = null;
  var safetyTimer = 0;
  var RATE_KEY = "ehpxo:v1:rate";
  var FAIL = "Máy này không đọc tiếng được. Bạn đọc theo phiên âm nhé.";

  function getRate() {
    try {
      var raw = localStorage.getItem(RATE_KEY);
      if (raw === "0.7") return 0.7;
    } catch (e) {}
    return 0.85;
  }

  function setRate(rate) {
    var val = rate === 0.7 ? 0.7 : 0.85;
    try {
      localStorage.setItem(RATE_KEY, String(val));
    } catch (e) {}
    return val;
  }

  function clearActive() {
    window.clearTimeout(safetyTimer);
    safetyTimer = 0;
    if (typeof activeCleanup === "function") {
      var fn = activeCleanup;
      activeCleanup = null;
      try {
        fn();
      } catch (e) {}
    }
  }

  function stop() {
    token += 1;
    clearActive();
    var synth = window.speechSynthesis;
    if (synth && typeof synth.cancel === "function") {
      try {
        synth.cancel();
      } catch (e) {}
    }
  }

  function voicesOf(synth) {
    try {
      return synth.getVoices() || [];
    } catch (e) {
      return [];
    }
  }

  function pickVoice(synth) {
    var voices = voicesOf(synth);
    var i;
    var lang;
    for (i = 0; i < voices.length; i++) {
      lang = (voices[i].lang || "").toLowerCase().replace(/_/g, "-");
      if (lang === "en-us" || lang.indexOf("en-us") === 0) return voices[i];
    }
    for (i = 0; i < voices.length; i++) {
      lang = (voices[i].lang || "").toLowerCase().replace(/_/g, "-");
      if (lang.indexOf("en") === 0) return voices[i];
    }
    return null;
  }

  function fail(onFail) {
    clearActive();
    if (typeof onFail === "function") onFail(FAIL);
  }

  function speak(text, onFail, onUtter, onCleanup) {
    var synth = window.speechSynthesis;
    if (!synth || typeof synth.speak !== "function" || typeof window.SpeechSynthesisUtterance !== "function") {
      fail(onFail);
      return;
    }

    clearActive();
    var my = ++token;
    var started = false;
    activeCleanup = typeof onCleanup === "function" ? onCleanup : null;

    function run() {
      if (started || my !== token) return;
      started = true;
      var u;
      try {
        u = new SpeechSynthesisUtterance(text);
        u.lang = "en-US";
        u.rate = getRate();
        var voice = pickVoice(synth);
        if (voice) u.voice = voice;
        var finish = function () {
          if (my === token) clearActive();
        };
        u.onend = finish;
        u.onerror = function (ev) {
          finish();
          var code = ev && ev.error;
          if (code === "canceled" || code === "interrupted") return;
          fail(onFail);
        };
        if (typeof onUtter === "function") onUtter(u);
        try {
          synth.resume();
        } catch (e) {}
        try {
          synth.cancel();
        } catch (e2) {}
        window.setTimeout(function () {
          if (my !== token) return;
          try {
            synth.speak(u);
            safetyTimer = window.setTimeout(finish, 12000);
          } catch (e3) {
            fail(onFail);
          }
        }, 40);
      } catch (e4) {
        fail(onFail);
      }
    }

    var ready = voicesOf(synth);
    if (ready.length) {
      run();
      return;
    }

    var onVoices = function () {
      try {
        synth.removeEventListener("voiceschanged", onVoices);
      } catch (e) {}
      run();
    };
    try {
      synth.addEventListener("voiceschanged", onVoices);
    } catch (e5) {}
    window.setTimeout(function () {
      try {
        synth.removeEventListener("voiceschanged", onVoices);
      } catch (e6) {}
      run();
    }, 350);
  }

  window.Speech = {
    speak: speak,
    stop: stop,
    getRate: getRate,
    setRate: setRate,
    FAIL: FAIL
  };
})();
