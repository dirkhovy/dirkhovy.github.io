/* Tigey Meeowy — Synthesized Web Audio API Sound Effects
 * Zero external audio files. Safe for legacy Safari (iOS 10+ webkitAudioContext),
 * hardware mute-switch playback channel routing, and muted/silent environments.
 */
(function (root) {
  'use strict';

  var ctx = null;
  var muted = false;
  var noiseBuffer = null;
  var noiseCtx = null;
  var silentAudioEl = null;
  var silentWavUri = null;
  var gestureBound = false;

  function isIOSDevice() {
    try {
      var nav = root.navigator || {};
      var ua = nav.userAgent || '';
      if (/iPad|iPhone|iPod/.test(ua)) return true;
      if (nav.platform === 'MacIntel' && nav.maxTouchPoints && nav.maxTouchPoints > 1) return true;
    } catch (e) {}
    return false;
  }

  function writeU32LE(arr, val) {
    arr.push(val & 255, (val >> 8) & 255, (val >> 16) & 255, (val >> 24) & 255);
  }

  function writeU16LE(arr, val) {
    arr.push(val & 255, (val >> 8) & 255);
  }

  function writeAscii(arr, str) {
    for (var i = 0; i < str.length; i++) {
      arr.push(str.charCodeAt(i) & 255);
    }
  }

  // Generate a valid 0.25s 22050Hz 16-bit mono PCM silent WAV data URI in memory.
  // Inline data URI avoids iOS 10 AppCache/AVPlayer Range-request offline failures.
  function getSilentWavUri() {
    if (silentWavUri) return silentWavUri;
    try {
      if (typeof root.btoa !== 'function') return null;
      var sampleRate = 22050;
      var numSamples = 5512; // ~0.25s
      var dataBytes = numSamples * 2;
      var hdr = [];
      writeAscii(hdr, 'RIFF');
      writeU32LE(hdr, 36 + dataBytes);
      writeAscii(hdr, 'WAVE');
      writeAscii(hdr, 'fmt ');
      writeU32LE(hdr, 16);
      writeU16LE(hdr, 1);              // PCM
      writeU16LE(hdr, 1);              // Mono
      writeU32LE(hdr, sampleRate);
      writeU32LE(hdr, sampleRate * 2); // ByteRate
      writeU16LE(hdr, 2);              // BlockAlign
      writeU16LE(hdr, 16);             // BitsPerSample
      writeAscii(hdr, 'data');
      writeU32LE(hdr, dataBytes);

      var binary = '';
      var i;
      for (i = 0; i < hdr.length; i++) {
        binary += String.fromCharCode(hdr[i]);
      }
      // Append zero PCM samples in 256-byte chunks for speed on legacy CPUs
      var zeroChunk = '';
      for (i = 0; i < 256; i++) zeroChunk += '\x00';
      var fullChunks = Math.floor(dataBytes / 256);
      for (i = 0; i < fullChunks; i++) binary += zeroChunk;
      var rem = dataBytes - fullChunks * 256;
      for (i = 0; i < rem; i++) binary += '\x00';

      silentWavUri = 'data:audio/wav;base64,' + root.btoa(binary);
      return silentWavUri;
    } catch (e) {
      return null;
    }
  }

  function enablePlaybackSession() {
    // Modern iOS 16.4+ native AudioSession API
    try {
      if (root.navigator && root.navigator.audioSession) {
        if (root.navigator.audioSession.type !== 'playback') {
          root.navigator.audioSession.type = 'playback';
        }
        return;
      }
    } catch (e) {}

    // Legacy iOS (including iOS 10.3.4): Web Audio uses the Ambient/Ringer channel
    // and is completely silenced by the iPad mute switch unless an HTML5 <audio>
    // element plays silently to promote the session to Media Playback.
    if (!isIOSDevice()) return;
    if (typeof document === 'undefined' || document.hidden) return;

    try {
      if (!silentAudioEl) {
        var uri = getSilentWavUri();
        if (!uri) return;
        silentAudioEl = document.createElement('audio');
        silentAudioEl.setAttribute('x-webkit-airplay', 'deny');
        silentAudioEl.setAttribute('playsinline', '');
        silentAudioEl.setAttribute('webkit-playsinline', '');
        silentAudioEl.preload = 'auto';
        silentAudioEl.loop = true;
        silentAudioEl.src = uri;
      }
      if (silentAudioEl.paused) {
        var playPromise = silentAudioEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {});
        }
      }
    } catch (e) {}
  }

  function pausePlaybackSession() {
    try {
      if (silentAudioEl && !silentAudioEl.paused) {
        silentAudioEl.pause();
      }
    } catch (e) {}
  }

  function ensureContext() {
    if (muted) return null;
    try {
      if (!ctx) {
        var AudioCtx = root.AudioContext || root.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx();
      }
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function resumeContext(c) {
    if (!c) return null;
    try {
      // Handle both 'suspended' and iOS-specific 'interrupted' states
      if (c.state && c.state !== 'running' && typeof c.resume === 'function') {
        var p = c.resume();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {});
        }
        return p || null;
      }
    } catch (e) {}
    return null;
  }

  function withRunningContext(fn) {
    var c = ensureContext();
    if (!c) return;
    if (!c.state || c.state === 'running') {
      try { fn(c); } catch (e) {}
      return;
    }
    var p = resumeContext(c);
    if (p && typeof p.then === 'function') {
      var requestedAt = Date.now();
      p.then(function () {
        if (!muted && Date.now() - requestedAt < 400) {
          try { fn(c); } catch (e) {}
        }
      }, function () {});
    } else {
      try { fn(c); } catch (e) {}
    }
  }

  function unlock() {
    if (muted) {
      pausePlaybackSession();
      return;
    }
    enablePlaybackSession();
    var c = ensureContext();
    if (!c) return;
    resumeContext(c);
    try {
      var rate = c.sampleRate || 44100;
      var buf = c.createBuffer(1, 1, rate);
      var src = c.createBufferSource();
      src.buffer = buf;
      src.connect(c.destination);
      src.onended = function () {
        try { src.disconnect(); } catch (e) {}
      };
      if (typeof src.start === 'function') {
        src.start(0);
      } else if (typeof src.noteOn === 'function') {
        src.noteOn(0);
      }
    } catch (e) {}
  }

  function bindGlobalUnlock() {
    if (gestureBound || typeof document === 'undefined') return;
    gestureBound = true;

    function onGesture() {
      if (muted) return;
      var needsCtxUnlock = (!ctx || (ctx.state && ctx.state !== 'running'));
      var needsBridgeUnlock = (isIOSDevice() && !(root.navigator && root.navigator.audioSession) && (!silentAudioEl || silentAudioEl.paused));
      if (needsCtxUnlock || needsBridgeUnlock) {
        unlock();
      }
    }

    // Bind both touchstart and touchend (iOS 9/10 Safari specifically honors touchend)
    var events = ['touchstart', 'touchend', 'mousedown', 'click', 'keydown'];
    for (var i = 0; i < events.length; i++) {
      document.addEventListener(events[i], onGesture, true);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        pausePlaybackSession();
      }
    }, false);

    if (typeof root.addEventListener === 'function') {
      root.addEventListener('pagehide', pausePlaybackSession, false);
    }
  }

  bindGlobalUnlock();

  function setMuted(isMuted) {
    muted = !!isMuted;
    if (muted) {
      pausePlaybackSession();
    }
  }

  function isMuted() {
    return muted;
  }

  function scaleGain(peak) {
    var v = (peak || 0.16) * 1.25;
    return v > 0.34 ? 0.34 : v;
  }

  function playTone(freq, duration, type, gainPeak, startDelay, endFreq) {
    withRunningContext(function (c) {
      var now = Math.max(c.currentTime || 0, 0) + (startDelay || 0);
      var dur = Math.max(duration || 0.1, 0.04);
      var attack = Math.min(0.015, dur * 0.35);
      var peak = scaleGain(gainPeak || 0.16);

      var osc = c.createOscillator();
      var gain = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      }

      gain.gain.value = 0.0001;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.onended = function () {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch (e) {}
      };

      if (typeof osc.start === 'function') {
        osc.start(now);
        osc.stop(now + dur + 0.03);
      } else if (typeof osc.noteOn === 'function') {
        osc.noteOn(now);
        if (typeof osc.noteOff === 'function') osc.noteOff(now + dur + 0.03);
      }
    });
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
    withRunningContext(function (c) {
      var now = Math.max(c.currentTime || 0, 0) + (startDelay || 0);
      var dur = Math.max(duration || 0.12, 0.05);
      var attack = Math.min(0.03, dur * 0.35);
      var peak = scaleGain(gainPeak || 0.12);

      var src = c.createBufferSource();
      src.buffer = getNoiseBuffer(c);

      var filter = c.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.frequency.value = filterFreq || 900;
      filter.frequency.setValueAtTime(filterFreq || 900, now);

      var gain = c.createGain();
      gain.gain.value = 0.0001;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.onended = function () {
        try {
          src.disconnect();
          filter.disconnect();
          gain.disconnect();
        } catch (e) {}
      };

      if (typeof src.start === 'function') {
        src.start(now);
        src.stop(now + dur + 0.03);
      } else if (typeof src.noteOn === 'function') {
        src.noteOn(now);
        if (typeof src.noteOff === 'function') src.noteOff(now + dur + 0.03);
      }
    });
  }

  var DIR_NOTES = {
    DOWN: 440,    // A4
    LEFT: 523.25, // C5
    RIGHT: 587.33, // D5
    UP: 659.25    // E5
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
