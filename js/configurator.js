(() => {
  'use strict';

  const { $, $$, showToast } = window.DukeApp;

  function updatePortfolio() {
    const rider = ($('#riderNameIn').value || 'Owner Edition').trim();
    const city = ($('#riderCityIn').value || 'India').trim();
    const nick = ($('#bikeNickIn').value || 'Atlantic Blade').trim();
    const style = $('#rideStyleIn').value;
    const serial = ($('#buildNoIn').value || 'DUKE-390R-AB01').trim();

    $('#certRider').textContent = rider;
    $('#certCity').textContent = city;
    $('#certBikeName').textContent = nick;
    $('#certStyle').textContent = style;
    $('#certSerial').textContent = serial;

    let total = 0;
    const selected = [];
    $$('#partsList .part-row').forEach((row) => {
      const cb = $('input[type="checkbox"]', row);
      row.classList.toggle('selected', cb.checked);
      if (cb.checked) {
        total += Number(cb.dataset.price);
        selected.push(cb.value);
      }
    });

    const chips = $('#certChips');
    chips.innerHTML = '';
    if (selected.length === 0) {
      const sp = document.createElement('span');
      sp.className = 'cert-chip';
      sp.textContent = 'Stock Factory Specification';
      chips.appendChild(sp);
    } else {
      selected.forEach((name) => {
        const sp = document.createElement('span');
        sp.className = 'cert-chip';
        sp.textContent = name;
        chips.appendChild(sp);
      });
    }
    $('#certTotal').textContent = '₹' + total.toLocaleString('en-IN');
  }

  $$('#partsList input, #riderNameIn, #riderCityIn, #bikeNickIn, #rideStyleIn, #buildNoIn').forEach((el) => {
    el.addEventListener('input', updatePortfolio);
    el.addEventListener('change', updatePortfolio);
  });

  function buildSummaryText() {
    const parts = $$('#partsList input:checked').map((cb) => cb.value);
    return [
      'KTM 390 DUKE R — ATLANTIC BLUE BUILD SHEET',
      '==========================================',
      `Build Name : ${$('#certBikeName').textContent}`,
      `Serial ID  : ${$('#certSerial').textContent}`,
      `Rider      : ${$('#certRider').textContent}`,
      `Garage     : ${$('#certCity').textContent}`,
      `Focus      : ${$('#certStyle').textContent}`,
      `Suspension : ${$('#certSusp').textContent}`,
      `Seat Setup : ${$('#ergoSeatVal').textContent}`,
      `PowerParts : ${parts.length ? parts.join(', ') : 'Stock Factory Spec'}`,
      `Est. Add-ons Total: ${$('#certTotal').textContent} (approx., excl. bike & fitting)`
    ].join('\n');
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('Build sheet copied!');
    } catch {
      showToast('Use Download .TXT on this browser');
    }
  }

  $('#printCertBtn').addEventListener('click', () => window.print());
  $('#copyCertBtn').addEventListener('click', () => {
    const txt = buildSummaryText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => showToast('Build sheet copied!')).catch(() => fallbackCopy(txt));
    } else {
      fallbackCopy(txt);
    }
  });
  $('#downloadCertBtn').addEventListener('click', () => {
    const blob = new Blob([buildSummaryText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ktm-390-duke-r-build-sheet.txt';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded .TXT summary');
  });

  window.DukeApp.updatePortfolio = updatePortfolio;
})();
