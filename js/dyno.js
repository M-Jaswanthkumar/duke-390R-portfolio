(() => {
  'use strict';

  const { $, $$, gen3Torque, gen2Torque, torqueToPs } = window.DukeApp;
  const dynoCanvas = $('#dynoCanvas');
  const ctx = dynoCanvas.getContext('2d');
  let dynoCompare = false;
  let hoverRpm = 6500;

  function drawDyno() {
    const rect = dynoCanvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dynoCanvas.width = rect.width * dpr;
    dynoCanvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const W = rect.width, H = rect.height;
    const pad = { l: 44, r: 24, t: 20, b: 32 };
    const plotW = W - pad.l - pad.r, plotH = H - pad.t - pad.b;
    const minR = 2000, maxR = 10500, maxY = 52;
    const xOf = (r) => pad.l + ((r - minR) / (maxR - minR)) * plotW;
    const yOf = (v) => pad.t + plotH - (v / maxY) * plotH;

    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#7E8897';

    for (let v = 0; v <= 50; v += 10) {
      const y = yOf(v);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
      ctx.fillText(v, 10, y + 3);
    }
    for (let r = 2000; r <= 10500; r += 1000) {
      const x = xOf(r);
      ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, H - pad.b); ctx.stroke();
      ctx.fillText((r / 1000) + 'k', x - 8, H - 10);
    }

    const strokeCurve = (fn, color, width, dash = []) => {
      ctx.save();
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
      ctx.beginPath();
      for (let r = minR; r <= maxR; r += 100) {
        const x = xOf(r), y = yOf(fn(r));
        r === minR ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };

    if (dynoCompare) {
      strokeCurve((r) => torqueToPs(gen2Torque(r), r), 'rgba(255,102,0,0.45)', 1.8, [6, 5]);
      strokeCurve(gen2Torque, 'rgba(47,140,168,0.45)', 1.8, [6, 5]);
    }
    strokeCurve((r) => torqueToPs(gen3Torque(r), r), '#FF6600', 2.8);
    strokeCurve(gen3Torque, '#2F8CA8', 2.5);

    const cx = xOf(hoverRpm);
    const curNm = gen3Torque(hoverRpm);
    const curPs = Math.min(46.2, torqueToPs(curNm, hoverRpm));

    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx, pad.t); ctx.lineTo(cx, H - pad.b); ctx.stroke();

    ctx.fillStyle = '#FF6600';
    ctx.beginPath(); ctx.arc(cx, yOf(curPs), 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2F8CA8';
    ctx.beginPath(); ctx.arc(cx, yOf(curNm), 5, 0, Math.PI * 2); ctx.fill();

    $('#dynoRpm').textContent = Math.round(hoverRpm).toLocaleString('en-IN');
    $('#dynoPs').textContent = curPs.toFixed(1) + ' PS';
    $('#dynoNm').textContent = curNm.toFixed(1) + ' Nm';
  }

  function handlePointer(e) {
    const rect = dynoCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const rel = Math.max(0, Math.min(1, (clientX - rect.left - 44) / (rect.width - 68)));
    hoverRpm = Math.round((2000 + rel * 8500) / 50) * 50;
    drawDyno();
  }

  dynoCanvas.addEventListener('pointermove', handlePointer);
  dynoCanvas.addEventListener('pointerdown', handlePointer);
  $$('[data-dyno]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-dyno]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    dynoCompare = btn.dataset.dyno === 'compare';
    drawDyno();
  }));

  window.DukeApp.drawDyno = drawDyno;
})();
