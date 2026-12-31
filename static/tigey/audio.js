/* Tigey Meeowy — Synthesized Web Audio API Sound Effects
 * Zero external audio files. Safe for legacy Safari (webkitAudioContext) and muted/silent environments.
 */
(function (root) {
  'use strict';

  var ctx = null;
  var muted = false;
  var noiseBuffer = null;
  var noiseCtx = null;

  function getContext() {
    if (muted) return null;
    try {
      if (!ctx) {
        var AudioCtx = root.AudioContext || root.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        var p = ctx.resume();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {});
        }
      }
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function unlock() {
    var c = getContext();
    if (!c) return;
    try {
      var buf = c.createBuffer(1, 1, 22050);
      var src = c.createBufferSource();
      src.buffer = buf;
      src.connect(c.destination);
      if (typeof src.start === 'function') {
        src.start(0);
      }
    } catch (e) {}
  }

  function setMuted(isMuted) {
    muted = !!isMuted;
  }

  function isMuted() {
    return muted;
  }

  function playTone(freq, duration, type, gainPeak, startDelay, endFreq) {
    var c = getContext();
    if (!c) return;
    try {
      var now = c.currentTime + (startDelay || 0);
      var osc = c.createOscillator();
      var gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak || 0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  function getNoiseBuffer(c) {
    if (noiseBuffer && noiseCtx === c) return noiseBuffer;
    var sampleRate = c.sampleRate || 44100;
    var length = Math.max(1, Math.floor(sampleRate * 0.4));
    var buf = c.createBuffer(1, length, sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
    noiseCtx = c;
    return buf;
  }

  function playNoise(duration, filterFreq, filterType, gainPeak, startDelay) {
    var c = getContext();
    if (!c) return;
    try {
      var now = c.currentTime + (startDelay || 0);
      var src = c.createBufferSource();
      src.buffer = getNoiseBuffer(c);

      var filter = c.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.frequency.setValueAtTime(filterFreq || 900, now);

      var gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak || 0.12, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    } catch (e) {}
  }

  var DIR_NOTES = {
    DOWN: 440,   // A4
    LEFT: 523.25, // C5
    RIGHT: 587.33, // D5
    UP: 659.25   // E5
  };

  function playTap(cmd) {
    if (cmd === 'FIRE') {
      playTone(392, 0.12, 'triangle', 0.15, 0, 520);
      playNoise(0.11, 1400, 'bandpass', 0.07, 0.01);
      return;
    }
    var freq = DIR_NOTES[cmd] || 523.25;
    playTone(freq, 0.14, 'triangle', 0.16, 0);
    playTone(freq * 2, 0.08, 'sine', 0.05, 0);
  }

  function playStep(dir) {
    var freq = DIR_NOTES[dir] || 523.25;
    playTone(freq * 0.9, 0.11, 'sine', 0.14, 0, freq * 1.15);
    playTone(freq * 1.5, 0.07, 'triangle', 0.04, 0.02);
  }

  function playFireWhoosh() {
    playNoise(0.28, 720, 'bandpass', 0.16, 0);
    playNoise(0.18, 1900, 'highpass', 0.06, 0.04);
    playTone(260, 0.2, 'triangle', 0.09, 0, 420);
  }

  function playMelt(theme) {
    playFireWhoosh();
    if (theme === 'vines') {
      playNoise(0.26, 2200, 'bandpass', 0.08, 0.1);
      playTone(587.33, 0.14, 'sine', 0.1, 0.12, 880);
      playTone(783.99, 0.16, 'triangle', 0.09, 0.18, 1046.5);
    } else {
      // Ice soft fizz + bright sparkling water chimes
      playNoise(0.3, 2800, 'highpass', 0.06, 0.1);
      playTone(659.25, 0.14, 'sine', 0.11, 0.12, 987.77);
      playTone(880, 0.18, 'sine', 0.1, 0.19, 1318.5);
    }
  }

  function playPuff() {
    playNoise(0.16, 520, 'lowpass', 0.11, 0);
    playTone(320, 0.12, 'sine', 0.08, 0.02, 220);
  }

  function playBonk() {
    // Goofy muted comic bonk
    playTone(220, 0.16, 'triangle', 0.2, 0, 92);
    playTone(155, 0.18, 'sine', 0.14, 0.05, 85);
  }

  function playWin() {
    var notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    for (var i = 0; i < notes.length; i++) {
      playTone(notes[i], 0.34, 'triangle', 0.15, i * 0.085);
      playTone(notes[i] * 2, 0.22, 'sine', 0.05, i * 0.085 + 0.02);
    }
  }

  function playUnlock() {
    var notes = [587.33, 739.99, 880, 1174.66];
    for (var i = 0; i < notes.length; i++) {
      playTone(notes[i], 0.28, 'sine', 0.12, i * 0.07);
    }
  }

  function playUndo() {
    playTone(440, 0.1, 'sine', 0.11, 0, 330);
  }

  function playClear() {
    playTone(392, 0.09, 'sine', 0.1, 0, 293.66);
    playTone(293.66, 0.11, 'sine', 0.09, 0.06, 220);
  }

  function playHint() {
    playTone(698.46, 0.12, 'sine', 0.11, 0);
    playTone(880, 0.18, 'sine', 0.12, 0.08);
  }

  function playPaint() {
    playTone(540, 0.08, 'triangle', 0.11, 0, 620);
  }

  function playHeroAction(heroId, didClear, theme) {
    if (!heroId || heroId === 'tigey') {
      if (didClear) playMelt(theme);
      else playPuff();
      return;
    }
    if (heroId === 'hedgehog') {
      // Zippy roll + bump-crush boing
      playTone(280, 0.14, 'triangle', 0.14, 0, 520);
      if (didClear) {
        playNoise(0.18, 1200, 'bandpass', 0.15, 0.12);
        playTone(190, 0.14, 'triangle', 0.18, 0.13, 340);
        playTone(740, 0.16, 'sine', 0.1, 0.2, 1046.5);
      } else {
        playTone(300, 0.1, 'sine', 0.08, 0.1, 220);
      }
      return;
    }
    if (heroId === 'owl') {
      // Feathery wing flutter + graceful rising swoop chime
      playNoise(0.18, 1800, 'bandpass', 0.09, 0);
      playTone(587.33, 0.14, 'sine', 0.13, 0.02, 880);
      if (didClear) {
        playTone(880, 0.18, 'triangle', 0.11, 0.1, 1318.5);
      }
      return;
    }
    if (heroId === 'leopard') {
      // Snappy pounce-swipe + emerald sparkle
      playNoise(0.15, 2400, 'highpass', 0.11, 0);
      playTone(720, 0.12, 'triangle', 0.14, 0, 460);
      if (didClear) {
        playTone(880, 0.16, 'sine', 0.11, 0.09, 1174.66);
      }
      return;
    }
    if (heroId === 'seal') {
      // Bubbly flipper splash!
      playNoise(0.24, 950, 'bandpass', 0.14, 0);
      playTone(340, 0.12, 'sine', 0.14, 0.02, 620);
      if (didClear) {
        playTone(520, 0.14, 'sine', 0.12, 0.1, 880);
        playTone(780, 0.15, 'sine', 0.09, 0.16, 1120);
      }
      return;
    }
    if (heroId === 'fox') {
      // Airy tail-whirl gust!
      playNoise(0.26, 1400, 'bandpass', 0.13, 0);
      playTone(440, 0.18, 'sine', 0.11, 0, 784);
      if (didClear) {
        playTone(659.25, 0.16, 'triangle', 0.1, 0.12, 987.77);
      }
      return;
    }
    if (heroId === 'squirrel') {
      // Bouncy acorn toss & pop!
      playTone(520, 0.09, 'triangle', 0.15, 0, 860);
      if (didClear) {
        playTone(680, 0.1, 'sine', 0.15, 0.1, 360);
        playTone(987.77, 0.16, 'sine', 0.11, 0.16, 1318.5);
      } else {
        playTone(420, 0.1, 'sine', 0.09, 0.08, 300);
      }
      return;
    }
    if (didClear) playMelt(theme);
    else playPuff();
  }

  function playHeroSelect() {
    playTone(523.25, 0.12, 'triangle', 0.13, 0);
    playTone(659.25, 0.14, 'triangle', 0.13, 0.07);
    playTone(783.99, 0.2, 'sine', 0.12, 0.14);
  }

  root.TigeyAudio = {
    unlock: unlock,
    setMuted: setMuted,
    isMuted: isMuted,
    playTap: playTap,
    playStep: playStep,
    playFireWhoosh: playFireWhoosh,
    playMelt: playMelt,
    playPuff: playPuff,
    playHeroAction: playHeroAction,
    playHeroSelect: playHeroSelect,
    playBonk: playBonk,
    playWin: playWin,
    playUnlock: playUnlock,
    playUndo: playUndo,
    playClear: playClear,
    playHint: playHint,
    playPaint: playPaint
  };
})(typeof window !== 'undefined' ? window : this);
