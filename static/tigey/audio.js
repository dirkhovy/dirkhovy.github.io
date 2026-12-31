/* Tigey Meeowy — Synthesized Web Audio API Sound Effects
 * Zero external audio files. Safe for legacy Safari (iOS 10+ webkitAudioContext),
 * hardware mute-switch playback channel routing, HTML5 audio fallback, and silent environments.
 */
(function (root) {
  'use strict';

  // Apple CoreAudio-verified 0.287s 44.1kHz mono silent MP3 (1149 bytes, 32kbps LAME).
  // Matches hardware sample rate and promotes iOS audio session from Ringer/Ambient to Media Playback.
  var SILENT_MP3_B64 =
    '//sQxAADwAABpAAAACAAADSAAAAETEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VUxBTUUzLjEwMFX/+xLEKYPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFX/+xDEU4PAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVf/7EsR9A8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVf/7EMSnA8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBV//sSxNCDwAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//sQxNYDwAABpAAAACAAADSAAAAE' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+xLE1YPAAAG' +
    'kAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVX/+xDE1gPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVf/7EsTVg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7EMTWA8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV' +
    'VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';

  var ctx = null;
  var muted = false;
  var noiseBuffer = null;
  var noiseCtx = null;
  var silentAudioEl = null;
  var silentBlobUrl = null;
  var bridgeTriedBlob = false;
  var bridgeState = 'idle';
  var lastError = '';
  var gestureBound = false;
  var activeNodes = [];
  var useHtml5Fallback = false;
  var waHealthChecked = false;
  var html5Cache = {};
  var html5Player = null;

  function recordError(tag, e) {
    try {
      var msg = (e && e.message) ? e.message : String(e);
      lastError = tag + ':' + msg;
    } catch (ignore) {}
  }

  function isIOSDevice() {
    try {
      var nav = root.navigator || {};
      var ua = nav.userAgent || '';
      if (/iPad|iPhone|iPod/.test(ua)) return true;
      if (nav.platform === 'MacIntel' && nav.maxTouchPoints && nav.maxTouchPoints > 1) return true;
    } catch (e) {}
    return false;
  }

  function base64ToBlobUrl(b64, mime) {
    try {
      if (typeof root.atob !== 'function' || typeof root.Blob !== 'function') return null;
      var URLApi = root.URL || root.webkitURL;
      if (!URLApi || typeof URLApi.createObjectURL !== 'function') return null;
      var bin = root.atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return URLApi.createObjectURL(new root.Blob([bytes], { type: mime }));
    } catch (e) {
      recordError('blob', e);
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
        bridgeState = 'native';
        return;
      }
    } catch (e) {}

    // Legacy iOS (including iOS 10.3.4): Web Audio uses the Ambient/Ringer channel
    // and is silenced by the hardware mute switch unless an HTML5 <audio> element
    // plays a tiny silent 44.1kHz MP3 to promote the session to Media Playback.
    if (!isIOSDevice()) return;
    if (typeof document === 'undefined' || document.hidden) return;

    try {
      if (!silentAudioEl) {
        silentAudioEl = document.createElement('audio');
        silentAudioEl.setAttribute('x-webkit-airplay', 'deny');
        silentAudioEl.setAttribute('playsinline', '');
        silentAudioEl.setAttribute('webkit-playsinline', '');
        silentAudioEl.preload = 'auto';
        silentAudioEl.loop = true;
        silentAudioEl.addEventListener('playing', function () {
          bridgeState = 'playing';
        }, false);
        silentAudioEl.addEventListener('pause', function () {
          if (bridgeState === 'playing') bridgeState = 'paused';
        }, false);
        silentAudioEl.addEventListener('error', function () {
          var code = silentAudioEl.error ? silentAudioEl.error.code : '?';
          bridgeState = 'err:' + code;
          if (!bridgeTriedBlob) {
            bridgeTriedBlob = true;
            silentBlobUrl = base64ToBlobUrl(SILENT_MP3_B64, 'audio/mpeg');
            if (silentBlobUrl) {
              silentAudioEl.src = silentBlobUrl;
              silentAudioEl.load();
            }
          }
        }, false);
        silentAudioEl.src = 'data:audio/mpeg;base64,' + SILENT_MP3_B64;
        silentAudioEl.load();
      }
      if (silentAudioEl.paused) {
        var playPromise = silentAudioEl.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(function () {
            bridgeState = 'playing';
          }, function (err) {
            bridgeState = 'blocked';
            recordError('mp3play', err);
          });
        } else {
          bridgeState = silentAudioEl.paused ? 'paused' : 'playing';
        }
      }
    } catch (e) {
      bridgeState = 'err';
      recordError('bridge', e);
    }
  }

  function pausePlaybackSession() {
    try {
      if (silentAudioEl && !silentAudioEl.paused) {
        silentAudioEl.pause();
        bridgeState = 'paused';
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
      recordError('ctx', e);
      return null;
    }
  }

  function resumeContext(c) {
    if (!c) return null;
    try {
      if (c.state && c.state !== 'running' && typeof c.resume === 'function') {
        var p = c.resume();
        if (p && typeof p.catch === 'function') {
          p.catch(function (err) { recordError('resume', err); });
        }
        return p || null;
      }
    } catch (e) {
      recordError('resume', e);
    }
    return null;
  }

  function trackNode(node, cleanupMs, extraNodes) {
    activeNodes.push(node);
    var cleaned = false;
    function cleanup() {
      if (cleaned) return;
      cleaned = true;
      var idx = activeNodes.indexOf(node);
      if (idx !== -1) activeNodes.splice(idx, 1);
      try { node.disconnect(); } catch (e) {}
      if (extraNodes) {
        for (var i = 0; i < extraNodes.length; i++) {
          try { extraNodes[i].disconnect(); } catch (e2) {}
        }
      }
    }
    try { node.onended = cleanup; } catch (e) {}
    setTimeout(cleanup, cleanupMs);
  }

  function checkWebAudioHealth() {
    if (waHealthChecked || muted || !ctx) return;
    waHealthChecked = true;
    var t0 = ctx.currentTime || 0;
    setTimeout(function () {
      if (muted || !ctx) return;
      var t1 = ctx.currentTime || 0;
      if (t1 > t0 || ctx.state === 'running') {
        useHtml5Fallback = false;
      } else {
        useHtml5Fallback = true;
      }
    }, 450);
  }

  function unlock() {
    if (muted) {
      pausePlaybackSession();
      return;
    }
    enablePlaybackSession();
    var c = ensureContext();
    if (!c) {
      useHtml5Fallback = true;
      return;
    }
    resumeContext(c);
    try {
      var rate = c.sampleRate || 44100;
      var buf = c.createBuffer(1, 1, rate);
      var src = c.createBufferSource();
      src.buffer = buf;
      src.connect(c.destination);
      trackNode(src, 250, null);
      if (typeof src.start === 'function') {
        src.start(0);
      } else if (typeof src.noteOn === 'function') {
        src.noteOn(0);
      }
    } catch (e) {
      recordError('unlock', e);
    }
    if (c.state === 'running' && (c.currentTime || 0) > 0) {
      useHtml5Fallback = false;
    } else {
      checkWebAudioHealth();
    }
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

  /* ================= HTML5 <audio> SYNTHESIS FALLBACK (if WebAudio is unavailable/stuck) ================= */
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

  function buildToneWavUrl(notes) {
    var sampleRate = 22050;
    var totalDur = 0;
    var i;
    for (i = 0; i < notes.length; i++) {
      var endT = (notes[i].delay || 0) + notes[i].dur;
      if (endT > totalDur) totalDur = endT;
    }
    var numSamples = Math.max(1, Math.floor(sampleRate * totalDur));
    var dataBytes = numSamples * 2;
    var out = [];
    writeAscii(out, 'RIFF');
    writeU32LE(out, 36 + dataBytes);
    writeAscii(out, 'WAVE');
    writeAscii(out, 'fmt ');
    writeU32LE(out, 16);
    writeU16LE(out, 1);
    writeU16LE(out, 1);
    writeU32LE(out, sampleRate);
    writeU32LE(out, sampleRate * 2);
    writeU16LE(out, 2);
    writeU16LE(out, 16);
    writeAscii(out, 'data');
    writeU32LE(out, dataBytes);

    var bytes = new Uint8Array(44 + dataBytes);
    for (i = 0; i < 44; i++) bytes[i] = out[i];

    for (var s = 0; s < numSamples; s++) {
      var t = s / sampleRate;
      var val = 0;
      for (i = 0; i < notes.length; i++) {
        var n = notes[i];
        var d0 = n.delay || 0;
        if (t >= d0 && t < d0 + n.dur) {
          var lt = t - d0;
          var frac = lt / n.dur;
          var env = (lt < 0.012 ? lt / 0.012 : Math.pow(1 - frac, 1.8));
          var f = n.endFreq ? (n.freq + (n.endFreq - n.freq) * frac) : n.freq;
          val += Math.sin(2 * Math.PI * f * lt) * (n.amp || 0.28) * env;
        }
      }
      if (val > 0.95) val = 0.95;
      if (val < -0.95) val = -0.95;
      var pcm = Math.floor(val * 32767);
      if (pcm < 0) pcm += 65536;
      var off = 44 + s * 2;
      bytes[off] = pcm & 255;
      bytes[off + 1] = (pcm >> 8) & 255;
    }

    try {
      var URLApi = root.URL || root.webkitURL;
      if (typeof root.Blob === 'function' && URLApi && typeof URLApi.createObjectURL === 'function') {
        return URLApi.createObjectURL(new root.Blob([bytes], { type: 'audio/wav' }));
      }
    } catch (e) {}

    try {
      if (typeof root.btoa === 'function') {
        var bin = '';
        for (i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return 'data:audio/wav;base64,' + root.btoa(bin);
      }
    } catch (e2) {}
    return null;
  }

  function playHtml5Preset(key, notes) {
    if (muted || typeof document === 'undefined') return false;
    try {
      if (!html5Cache[key]) {
        html5Cache[key] = buildToneWavUrl(notes);
      }
      var url = html5Cache[key];
      if (!url) return false;
      if (!html5Player) {
        html5Player = document.createElement('audio');
        html5Player.setAttribute('x-webkit-airplay', 'deny');
        html5Player.setAttribute('playsinline', '');
        html5Player.setAttribute('webkit-playsinline', '');
      }
      html5Player.src = url;
      html5Player.load();
      var p = html5Player.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function (err) { recordError('h5play', err); });
      }
      return true;
    } catch (e) {
      recordError('h5', e);
      return false;
    }
  }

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

  // Always schedule synchronously (never deadlock waiting for resume() Promise on iOS 10 WebKit)
  function scheduleAudio(fn) {
    var c = ensureContext();
    if (!c) return;
    resumeContext(c);
    try {
      fn(c);
    } catch (e) {
      recordError('sched', e);
    }
  }

  function playTone(freq, duration, type, gainPeak, startDelay, endFreq) {
    scheduleAudio(function (c) {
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
      trackNode(osc, Math.ceil(((startDelay || 0) + dur + 0.15) * 1000), [gain]);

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
    scheduleAudio(function (c) {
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
      trackNode(src, Math.ceil(((startDelay || 0) + dur + 0.15) * 1000), [filter, gain]);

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
    if (useHtml5Fallback) {
      var f = (cmd === 'FIRE') ? 480 : (DIR_NOTES[cmd] || 523.25);
      playHtml5Preset('tap_' + cmd, [{ freq: f, dur: 0.12, amp: 0.32 }]);
      return;
    }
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
    if (useHtml5Fallback) {
      var f = DIR_NOTES[dir] || 523.25;
      playHtml5Preset('step_' + dir, [{ freq: f * 0.9, endFreq: f * 1.12, dur: 0.11, amp: 0.28 }]);
      return;
    }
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
    if (useHtml5Fallback) {
      playHtml5Preset('bonk', [{ freq: 220, endFreq: 95, dur: 0.16, amp: 0.36 }]);
      return;
    }
    playTone(220, 0.16, 'triangle', 0.2, 0, 92);
    playTone(155, 0.18, 'sine', 0.14, 0.05, 85);
  }

  function playWin() {
    if (useHtml5Fallback) {
      playHtml5Preset('win', [
        { freq: 523.25, dur: 0.14, delay: 0.0, amp: 0.28 },
        { freq: 659.25, dur: 0.14, delay: 0.09, amp: 0.28 },
        { freq: 783.99, dur: 0.16, delay: 0.18, amp: 0.28 },
        { freq: 1046.5, dur: 0.26, delay: 0.27, amp: 0.32 }
      ]);
      return;
    }
    var notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    for (var i = 0; i < notes.length; i++) {
      playTone(notes[i], 0.34, 'triangle', 0.15, i * 0.085);
      playTone(notes[i] * 2, 0.22, 'sine', 0.05, i * 0.085 + 0.02);
    }
  }

  function playUnlock() {
    if (useHtml5Fallback) {
      playHtml5Preset('unlock', [
        { freq: 587.33, dur: 0.12, delay: 0.0, amp: 0.28 },
        { freq: 880, dur: 0.2, delay: 0.1, amp: 0.3 }
      ]);
      return;
    }
    var notes = [587.33, 739.99, 880, 1174.66];
    for (var i = 0; i < notes.length; i++) {
      playTone(notes[i], 0.28, 'sine', 0.12, i * 0.07);
    }
  }

  function playUndo() {
    if (useHtml5Fallback) {
      playHtml5Preset('undo', [{ freq: 440, endFreq: 330, dur: 0.1, amp: 0.26 }]);
      return;
    }
    playTone(440, 0.1, 'sine', 0.11, 0, 330);
  }

  function playClear() {
    if (useHtml5Fallback) {
      playHtml5Preset('clear', [{ freq: 392, endFreq: 220, dur: 0.14, amp: 0.26 }]);
      return;
    }
    playTone(392, 0.09, 'sine', 0.1, 0, 293.66);
    playTone(293.66, 0.11, 'sine', 0.09, 0.06, 220);
  }

  function playHint() {
    if (useHtml5Fallback) {
      playHtml5Preset('hint', [
        { freq: 698.46, dur: 0.1, delay: 0, amp: 0.26 },
        { freq: 880, dur: 0.16, delay: 0.08, amp: 0.28 }
      ]);
      return;
    }
    playTone(698.46, 0.12, 'sine', 0.11, 0);
    playTone(880, 0.18, 'sine', 0.12, 0.08);
  }

  function playPaint() {
    if (useHtml5Fallback) {
      playHtml5Preset('paint', [{ freq: 540, endFreq: 620, dur: 0.08, amp: 0.26 }]);
      return;
    }
    playTone(540, 0.08, 'triangle', 0.11, 0, 620);
  }

  function playHeroAction(heroId, didClear, theme) {
    if (useHtml5Fallback) {
      playHtml5Preset(didClear ? 'act_ok' : 'act_puff', didClear
        ? [{ freq: 523.25, endFreq: 880, dur: 0.18, amp: 0.3 }]
        : [{ freq: 320, endFreq: 220, dur: 0.12, amp: 0.24 }]);
      return;
    }
    if (!heroId || heroId === 'tigey') {
      if (didClear) playMelt(theme);
      else playPuff();
      return;
    }
    if (heroId === 'hedgehog') {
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
      playNoise(0.18, 1800, 'bandpass', 0.09, 0);
      playTone(587.33, 0.14, 'sine', 0.13, 0.02, 880);
      if (didClear) {
        playTone(880, 0.18, 'triangle', 0.11, 0.1, 1318.5);
      }
      return;
    }
    if (heroId === 'leopard') {
      playNoise(0.15, 2400, 'highpass', 0.11, 0);
      playTone(720, 0.12, 'triangle', 0.14, 0, 460);
      if (didClear) {
        playTone(880, 0.16, 'sine', 0.11, 0.09, 1174.66);
      }
      return;
    }
    if (heroId === 'seal') {
      playNoise(0.24, 950, 'bandpass', 0.14, 0);
      playTone(340, 0.12, 'sine', 0.14, 0.02, 620);
      if (didClear) {
        playTone(520, 0.14, 'sine', 0.12, 0.1, 880);
        playTone(780, 0.15, 'sine', 0.09, 0.16, 1120);
      }
      return;
    }
    if (heroId === 'fox') {
      playNoise(0.26, 1400, 'bandpass', 0.13, 0);
      playTone(440, 0.18, 'sine', 0.11, 0, 784);
      if (didClear) {
        playTone(659.25, 0.16, 'triangle', 0.1, 0.12, 987.77);
      }
      return;
    }
    if (heroId === 'squirrel') {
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
    if (useHtml5Fallback) {
      playHtml5Preset('select', [
        { freq: 523.25, dur: 0.1, delay: 0, amp: 0.28 },
        { freq: 659.25, dur: 0.12, delay: 0.07, amp: 0.28 },
        { freq: 783.99, dur: 0.16, delay: 0.14, amp: 0.3 }
      ]);
      return;
    }
    playTone(523.25, 0.12, 'triangle', 0.13, 0);
    playTone(659.25, 0.14, 'triangle', 0.13, 0.07);
    playTone(783.99, 0.2, 'sine', 0.12, 0.14);
  }

  function getDiagnostics() {
    var api = root.AudioContext ? 'AC' : (root.webkitAudioContext ? 'wkAC' : 'none');
    var st = ctx ? (ctx.state || 'ok') : 'none';
    var tm = ctx ? (ctx.currentTime || 0).toFixed(2) : '0.00';
    var br = isIOSDevice() ? bridgeState : 'n/a';
    return {
      api: api,
      state: st,
      time: tm,
      ios: isIOSDevice(),
      bridge: br,
      html5Fallback: useHtml5Fallback,
      muted: muted,
      lastError: lastError
    };
  }

  function runDiagnosticTest(onDone) {
    if (muted) {
      if (typeof onDone === 'function') onDone(getDiagnostics());
      return;
    }
    unlock();
    var t0 = ctx ? (ctx.currentTime || 0) : 0;
    // Play a clear 3-note chime through Web Audio
    playTone(523.25, 0.15, 'triangle', 0.22, 0);
    playTone(659.25, 0.15, 'triangle', 0.22, 0.1);
    playTone(783.99, 0.24, 'triangle', 0.24, 0.2);

    setTimeout(function () {
      var t1 = ctx ? (ctx.currentTime || 0) : 0;
      if (!ctx || (t1 <= t0 && ctx.state !== 'running')) {
        // Web Audio did not advance — engage & test HTML5 <audio> fallback!
        useHtml5Fallback = true;
        playHtml5Preset('test_chime', [
          { freq: 523.25, dur: 0.12, delay: 0, amp: 0.34 },
          { freq: 659.25, dur: 0.12, delay: 0.09, amp: 0.34 },
          { freq: 783.99, dur: 0.2, delay: 0.18, amp: 0.36 }
        ]);
      } else {
        useHtml5Fallback = false;
      }
      if (typeof onDone === 'function') onDone(getDiagnostics());
    }, 320);
  }

  root.TigeyAudio = {
    unlock: unlock,
    setMuted: setMuted,
    isMuted: isMuted,
    getDiagnostics: getDiagnostics,
    runDiagnosticTest: runDiagnosticTest,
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
