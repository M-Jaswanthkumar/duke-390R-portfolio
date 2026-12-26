(() => {
  'use strict';

  const { $, $$, showToast } = window.DukeApp;
  let audioCtx = null, engineEnabled = false;
  let osc1 = null, osc2 = null, lfo = null, masterGain = null, lpFilter = null, analyser = null;
  let waveRafId = null;

  function ensureAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  function startEngineSound() {
    ensureAudio();
    if (osc1) return;
    osc1 = audioCtx.createOscillator(); osc1.type = 'sawtooth';
    osc2 = audioCtx.createOscillator(); osc2.type = 'triangle';
    lfo = audioCtx.createOscillator(); lfo.type = 'square';
    const lfoGain = audioCtx.createGain(); lfoGain.gain.value = 12;
    lpFilter = audioCtx.createBiquadFilter(); lpFilter.type = 'lowpass'; lpFilter.frequency.value = 320;
    masterGain = audioCtx.createGain(); masterGain.gain.value = 0.08;

    lfo.connect(lfoGain); lfoGain.connect(osc1.frequency);
    osc1.connect(lpFilter); osc2.connect(lpFilter);
    lpFilter.connect(masterGain); masterGain.connect(analyser);

    osc1.start(); osc2.start(); lfo.start();
    engineEnabled = true;
  }

  function stopEngineSound() {
    if (osc1) {
      osc1.stop(); osc2.stop(); lfo.stop();
      osc1.disconnect(); osc2.disconnect(); lfo.disconnect();
      osc1 = osc2 = lfo = masterGain = lpFilter = null;
    }
    engineEnabled = false;
  }

  function updateEnginePitch(rpm, throttleOn) {
    if (!engineEnabled || !osc1) return;
    const base = Math.max(26, (rpm / 60) * 0.55);
    const now = audioCtx.currentTime;
    osc1.frequency.setTargetAtTime(base, now, 0.04);
    osc2.frequency.setTargetAtTime(base * 2, now, 0.04);
    lfo.frequency.setTargetAtTime(base * 0.5, now, 0.04);
    lpFilter.frequency.setTargetAtTime(throttleOn ? 280 + rpm * 0.14 : 210 + rpm * 0.05, now, 0.05);
    masterGain.gain.setTargetAtTime(throttleOn ? 0.13 : 0.05, now, 0.05);
  }

  function drawWaveFrame() {
    const waveCanvas = $('#waveCanvas');
    const audioTab = $('#tab-audios');
    if (!waveCanvas || !audioTab || !audioTab.classList.contains('active')) {
      waveRafId = null;
      return;
    }
    const rect = waveCanvas.getBoundingClientRect();
    if (rect.width > 0) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      waveCanvas.width = rect.width * dpr;
      waveCanvas.height = rect.height * dpr;
      const ctx = waveCanvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.strokeStyle = '#FF6600';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (analyser) {
        const buf = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteTimeDomainData(buf);
        buf.forEach((v, i) => {
          const x = (i / (buf.length - 1)) * rect.width;
          const y = (v / 255) * rect.height;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
      } else {
        ctx.moveTo(0, rect.height / 2);
        ctx.lineTo(rect.width, rect.height / 2);
      }
      ctx.stroke();
    }
    waveRafId = requestAnimationFrame(drawWaveFrame);
  }

  function startWaveLoop() {
    if (!waveRafId) waveRafId = requestAnimationFrame(drawWaveFrame);
  }

  function playClip(type) {
    ensureAudio();
    const now = audioCtx.currentTime;
    const o = audioCtx.createOscillator(); o.type = 'sawtooth';
    const f = audioCtx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 480;
    const g = audioCtx.createGain();
    o.connect(f); f.connect(g); g.connect(analyser);

    if (type === 'idle') {
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.15);
      o.frequency.setValueAtTime(52, now);
      o.frequency.exponentialRampToValueAtTime(28, now + 0.8);
      o.frequency.setValueAtTime(27, now + 2.2);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.6);
      o.start(now); o.stop(now + 2.65);
    } else if (type === 'pull') {
      g.gain.setValueAtTime(0.12, now);
      o.frequency.setValueAtTime(42, now);
      o.frequency.exponentialRampToValueAtTime(145, now + 0.9);
      o.frequency.setValueAtTime(92, now + 0.94);
      o.frequency.exponentialRampToValueAtTime(160, now + 1.9);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.15);
      o.start(now); o.stop(now + 2.2);
    } else {
      g.gain.setValueAtTime(0.14, now);
      o.frequency.setValueAtTime(132, now);
      o.frequency.exponentialRampToValueAtTime(64, now + 0.5);
      o.frequency.setValueAtTime(118, now + 0.55);
      o.frequency.exponentialRampToValueAtTime(48, now + 1.25);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
      o.start(now); o.stop(now + 1.5);
    }
    startWaveLoop();
  }

  const globalAudioBtn = $('#globalAudioBtn');
  globalAudioBtn.addEventListener('click', () => {
    if (!engineEnabled) {
      startEngineSound();
      globalAudioBtn.classList.add('active');
      globalAudioBtn.setAttribute('aria-pressed', 'true');
      showToast('LC4c exhaust synth ON');
    } else {
      stopEngineSound();
      globalAudioBtn.classList.remove('active');
      globalAudioBtn.setAttribute('aria-pressed', 'false');
      showToast('Audio muted');
    }
  });

  $$('.play-clip-btn').forEach((btn) => btn.addEventListener('click', () => playClip(btn.dataset.clip)));
  window.DukeApp.audio = { ensureAudio, updateEnginePitch, startWaveLoop, playClip };
})();
