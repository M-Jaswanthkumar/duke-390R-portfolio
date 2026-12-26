(() => {
  'use strict';

  const { $, $$, DOSSIERS, showToast } = window.DukeApp;

  // Slide-over engineering dossier drawer
  const drawer = $('#dossierDrawer');
  const overlay = $('#drawerOverlay');

  function openDossier(key) {
    const d = DOSSIERS[key];
    if (!d) return;
    $('#dCat').textContent = d.cat;
    $('#dTitle').textContent = d.title;
    $('#dStat').textContent = d.stat;
    $('#dBody').textContent = d.body;
    const specsBox = $('#dSpecs');
    specsBox.innerHTML = '';
    d.specs.forEach(([k, v]) => {
      const row = document.createElement('div');
      const sp = document.createElement('span'); sp.textContent = k;
      const st = document.createElement('strong'); st.textContent = v;
      row.append(sp, st);
      specsBox.appendChild(row);
    });
    drawer.classList.add('open');
    overlay.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  }

  function closeDossier() {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  $$('[data-dossier]').forEach((btn) => btn.addEventListener('click', () => openDossier(btn.dataset.dossier)));
  $('#drawerCloseBtn').addEventListener('click', closeDossier);
  overlay.addEventListener('click', closeDossier);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDossier(); });

  // Studio bay photo auto-detect + upload + drag/drop
  const studioBay = $('#studioBay');
  const bikePhotoEl = $('#bikePhotoEl');
  const fileInput = $('#photoFileInput');
  const toggleSourceBtn = $('#toggleSourceBtn');
  const stageStatusLabel = $('#stageStatusLabel');
  const toggleFrameBtn = $('#toggleFrameBtn');
  let hasUserPhoto = false;

  function applyPhoto(src, label, matchCleanStudio = false) {
    bikePhotoEl.src = src;
    hasUserPhoto = true;
    studioBay.classList.add('showing-photo');
    toggleSourceBtn.style.display = 'inline-block';
    toggleSourceBtn.textContent = 'Show Vector';
    stageStatusLabel.textContent = label || 'Studio Bay · My Photo';
    if (matchCleanStudio) {
      studioBay.classList.add('clean-studio');
      toggleFrameBtn.classList.add('active');
      toggleFrameBtn.textContent = 'Dark Blend';
    }
  }

  // Silent auto-probe for bundled assets/images/duke390r.avif
  const probe = new Image();
  probe.onload = () => applyPhoto('assets/images/duke390r.avif', 'Studio Bay · duke390r.avif', true);
  probe.onerror = () => {};
  probe.src = 'assets/images/duke390r.avif';

  function handleFiles(files) {
    const f = files && files[0];
    if (!f || !f.type.startsWith('image/')) {
      showToast('Please choose a valid image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      applyPhoto(ev.target.result, 'Studio Bay · ' + f.name, false);
      showToast('Loaded ' + f.name);
    };
    reader.readAsDataURL(f);
  }

  $('#uploadHeaderBtn').addEventListener('click', () => fileInput.click());
  $('#uploadBayBtn').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => handleFiles(e.target.files));

  ['dragenter', 'dragover'].forEach((ev) => studioBay.addEventListener(ev, (e) => {
    e.preventDefault();
    studioBay.classList.add('dragover');
  }));
  ['dragleave', 'drop'].forEach((ev) => studioBay.addEventListener(ev, (e) => {
    e.preventDefault();
    studioBay.classList.remove('dragover');
  }));
  studioBay.addEventListener('drop', (e) => handleFiles(e.dataTransfer.files));

  toggleSourceBtn.addEventListener('click', () => {
    if (!hasUserPhoto) return;
    const showing = studioBay.classList.toggle('showing-photo');
    toggleSourceBtn.textContent = showing ? 'Show Vector' : 'My Photo';
    stageStatusLabel.textContent = showing ? 'Studio Bay · My Photo' : 'Studio Bay · Vector Render';
  });

  toggleFrameBtn.addEventListener('click', (e) => {
    const clean = studioBay.classList.toggle('clean-studio');
    e.currentTarget.classList.toggle('active', clean);
    e.currentTarget.textContent = clean ? 'Dark Blend' : 'Clean White';
  });

  $$('[data-rim]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-rim]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const sec = $('#heroStageSection');
    sec.classList.remove('rim-atlantic', 'rim-orange', 'rim-studio');
    sec.classList.add(btn.dataset.rim);
  }));
})();
