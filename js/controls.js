(() => {
  'use strict';

  const { $, $$, PRESETS, audio } = window.DukeApp;

  // Ch 03: Seat height toggle
  $$('[data-seat]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-seat]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const tall = btn.dataset.seat === '820';
    $('#ergoSeatGroup').style.transform = tall ? 'translateY(-11px)' : 'translateY(0)';
    $('#ergoHeightSvgTxt').textContent = tall ? '820 mm' : '800 mm';
    $('#ergoSeatVal').textContent = tall ? '820 mm' : '800 mm';
    $('#ergoKneeVal').textContent = tall ? 'Relaxed Legroom' : 'Balanced';
    $('#ergoReachVal').textContent = tall ? 'Tip-Toe / Sport' : 'Easy Flat-Foot';
    $('#ergoNoteText').textContent = tall
      ? 'The optional 820 mm Ergo seat raises the hip point slightly, easing knee bend on longer highway stints and pitching weight subtly forward onto the front tyre.'
      : 'At 800 mm, the narrow waist lets riders confidently plant both feet at signals while keeping sporty ground clearance for canyon lean angles.';
  }));

  // Ch 04: WP APEX suspension lab
  const fcS = $('#fcSlider'), frS = $('#frSlider'), rrS = $('#rrSlider'), rpS = $('#rpSlider');

  function updateSusp(presetKey) {
    let label = 'Custom';
    if (presetKey && PRESETS[presetKey]) {
      const p = PRESETS[presetKey];
      fcS.value = p.fc; frS.value = p.fr; rrS.value = p.rr; rpS.value = p.rp;
      label = p.name;
      $('#suspAdviceTxt').textContent = p.msg;
    } else {
      $('#suspAdviceTxt').textContent = `Custom setup active: balancing front hydraulic control (${fcS.value}C/${frS.value}R) with rear rebound ${rrS.value} and preload step ${rpS.value}.`;
    }

    $('#fcVal').textContent = `${fcS.value} / 5`;
    $('#frVal').textContent = `${frS.value} / 5`;
    $('#rrVal').textContent = `${rrS.value} / 5`;
    $('#rpVal').textContent = `${rpS.value} / 10`;

    const forkShift = (Number(fcS.value) - 3) * -4;
    $('#forkInnerSvg').style.transform = `translateY(${forkShift}px)`;
    $('#forkStateLbl').textContent = fcS.value >= 4 ? 'Firm Track Support' : fcS.value <= 2 ? 'Plush Compliance' : 'Balanced Street';

    const springScale = 1 - (Number(rpS.value) - 1) * 0.025;
    $('#shockCoilSvg').style.transform = `scaleY(${springScale.toFixed(3)})`;
    $('#shockStateLbl').textContent = rpS.value >= 7 ? 'High Preload / Crisp' : rpS.value <= 3 ? 'Balanced Sag' : 'Loaded Touring';

    $('#certSusp').textContent = `${label} (${fcS.value}/${frS.value}/${rrS.value}/${rpS.value})`;
  }

  $$('[data-preset]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-preset]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    updateSusp(btn.dataset.preset);
  }));
  [fcS, frS, rrS, rpS].forEach((s) => s.addEventListener('input', () => {
    $$('[data-preset]').forEach((b) => b.classList.remove('active'));
    updateSusp(null);
  }));

  // Ch 05: Tech accordion
  const syncOpenPanels = () => {
    $$('.acc-item.open .acc-panel').forEach((panel) => {
      panel.style.maxHeight = panel.scrollHeight + 'px';
    });
  };
  $$('.acc-item').forEach((item) => {
    const trigger = $('.acc-trigger', item);
    const panel = $('.acc-panel', item);
    if (item.classList.contains('open')) panel.style.maxHeight = panel.scrollHeight + 'px';
    trigger.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0px';
    });
  });
  window.addEventListener('resize', syncOpenPanels);

  // Ch 06: Media gallery tabs
  $$('.tab-btn').forEach((btn) => btn.addEventListener('click', () => {
    $$('.tab-btn').forEach((b) => b.classList.remove('active'));
    $$('.tab-pane').forEach((p) => p.classList.remove('active'));
    btn.classList.add('active');
    $('#tab-' + btn.dataset.tab).classList.add('active');
    if (btn.dataset.tab === 'audios' && audio) audio.startWaveLoop();
  }));

  window.DukeApp.updateSusp = updateSusp;
})();
