(() => {
  'use strict';

  const { $, $$, MODE_INFO, audio } = window.DukeApp;
  let rpm = 1450, gear = 0, speed = 0, throttle = false, rideMode = 'street';
  const shiftLeds = $$('.shift-led');
  const tftBezel = $('#tftBezel');
  const drlBeam = $('#drlBeam');
  const drlCone = $('#drlCone');
  const gearFactors = [0, 7.6, 10.6, 13.4, 15.8, 17.8, 19.6];

  $$('[data-mode]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-mode]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    rideMode = btn.dataset.mode;
    tftBezel.className = 'tft-bezel mode-' + rideMode;
    $('#tftModeBadge').textContent = MODE_INFO[rideMode].badge;
    $('#tftAbsLabel').textContent = MODE_INFO[rideMode].abs;
    $('#modeDesc').textContent = MODE_INFO[rideMode].desc;
  }));

  const revBtn = $('#revTriggerBtn');
  const startRev = (e) => {
    if (e && e.cancelable) e.preventDefault();
    throttle = true;
    revBtn.classList.add('revving');
  };
  const stopRev = () => {
    throttle = false;
    revBtn.classList.remove('revving');
  };

  revBtn.addEventListener('pointerdown', startRev);
  window.addEventListener('pointerup', stopRev);
  revBtn.addEventListener('pointercancel', stopRev);
  $('#resetGearBtn').addEventListener('click', () => { gear = 0; speed = 0; rpm = 1450; });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      startRev();
    }
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space') stopRev(); });

  let lastT = performance.now();
  function tickCockpit(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;

    const climbRate = rideMode === 'track' ? 5600 : rideMode === 'rain' ? 3200 : 4500;
    if (throttle) {
      if (gear === 0) gear = 1;
      rpm += climbRate * dt;
      if (rpm >= 9600 && gear < 6) {
        gear += 1;
        rpm = 6650;
        const gEl = $('#tftGear');
        gEl.style.transform = 'scale(1.18)';
        setTimeout(() => { gEl.style.transform = 'scale(1)'; }, 110);
      } else if (rpm > 10400) {
        rpm = 10150 + (Math.random() - 0.5) * 320;
      }
    } else {
      rpm -= 3800 * dt;
      if (rpm < 1450) rpm = 1450;
      if (rpm < 3100 && gear > 1) { gear -= 1; rpm = 4400; }
      if (rpm <= 1500 && speed < 4) gear = 0;
    }

    const targetSpd = gear === 0 ? 0 : (rpm / 1000) * gearFactors[gear];
    speed += (targetSpd - speed) * Math.min(1, dt * 6);
    const lean = throttle && speed > 45 ? Math.round(Math.sin(now * 0.0022) * (rideMode === 'track' ? 34 : 18)) : 0;

    $('#tftSpeed').textContent = Math.round(speed);
    $('#tftGear').textContent = gear === 0 ? 'N' : gear;
    $('#tftRpmTxt').textContent = Math.round(rpm).toLocaleString('en-IN') + ' RPM';
    $('#tftThrottle').textContent = throttle ? '100%' : '0%';
    $('#tftTemp').textContent = Math.round(82 + (rpm - 1450) / 1000) + ' °C';
    $('#rpmBarFill').style.width = Math.min(100, (rpm / 10500) * 100) + '%';

    const activeLeds = Math.floor((rpm / 10200) * shiftLeds.length);
    const isFlashing = rpm > 9300 && Math.floor(now / 65) % 2 === 0;
    shiftLeds.forEach((led, idx) => {
      led.className = 'shift-led';
      if (isFlashing) led.classList.add('flash');
      else if (idx < activeLeds) led.classList.add(idx >= 9 ? 'on-red' : 'on-orange');
    });

    const rad = ((lean - 90) * Math.PI) / 180;
    $('#leanNeedle').setAttribute('x2', (60 + Math.cos(rad) * 42).toFixed(1));
    $('#leanNeedle').setAttribute('y2', (56 + Math.sin(rad) * 42).toFixed(1));
    $('#tftLeanTxt').textContent = 'LEAN ' + Math.abs(lean) + '°';

    if (drlBeam && drlCone) {
      const boost = Math.min(1, (rpm - 1450) / 8000);
      drlCone.setAttribute('opacity', (0.06 + boost * 0.24).toFixed(2));
      drlBeam.setAttribute('stroke-width', (5 + boost * 3.5).toFixed(1));
    }

    if (audio) audio.updateEnginePitch(rpm, throttle);
    requestAnimationFrame(tickCockpit);
  }
  requestAnimationFrame(tickCockpit);

  const tickClock = () => {
    const d = new Date();
    $('#tftClock').textContent = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }) + ' IST';
  };
  tickClock();
  setInterval(tickClock, 30000);
})();
