/* Đọc tiếng Anh bằng speechSynthesis. Không tải file âm thanh. */
(function () {
  "use strict";

  var token = 0;
  var FAIL = "Máy này không đọc tiếng được. Bạn đọc theo phiên âm nhé.";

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
    if (typeof onFail === "function") onFail(FAIL);
  }

  function speak(text, onFail, onUtter) {
    var synth = window.speechSynthesis;
    if (!synth || typeof synth.speak !== "function" || typeof window.SpeechSynthesisUtterance !== "function") {
      fail(onFail);
      return;
    }

    var my = ++token;
    var started = false;

    function run() {
      if (started || my !== token) return;
      started = true;
      var u;
      try {
        u = new SpeechSynthesisUtterance(text);
        u.lang = "en-US";
        u.rate = 0.85;
        var voice = pickVoice(synth);
        if (voice) u.voice = voice;
        u.onerror = function (ev) {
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

  window.Speech = { speak: speak, FAIL: FAIL };
})();
