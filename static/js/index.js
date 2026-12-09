// Copy-to-clipboard for the BibTeX block (works on https and file://, with a textarea fallback).
(function () {
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function flash(btn, label) {
    var original = btn.getAttribute('data-label') || btn.textContent;
    btn.setAttribute('data-label', original);
    btn.textContent = label;
    btn.classList.add('copied');
    setTimeout(function () { btn.textContent = original; btn.classList.remove('copied'); }, 1600);
  }
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('copy-bibtex');
    var code = document.getElementById('bibtex-code');
    if (!btn || !code) return;
    btn.addEventListener('click', function () {
      var text = code.textContent;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { flash(btn, 'Copied!'); },
          function () { flash(btn, fallbackCopy(text) ? 'Copied!' : 'Press Ctrl+C'); });
      } else {
        flash(btn, fallbackCopy(text) ? 'Copied!' : 'Press Ctrl+C');
      }
    });
  });
})();

// Scene selectors: videos, supplementary qualitative gallery, before/after slider.
(function () {
  function setActive(container, btn) {
    container.querySelectorAll('.scene-tab').forEach(function (b) {
      var on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  // ---- Rendered-results videos ----
  function initVideos() {
    var tabs = document.getElementById('video-tabs');
    var video = document.getElementById('scene-video');
    var src = document.getElementById('scene-video-src');
    var missing = document.getElementById('video-missing');
    if (!tabs || !video || !src) return;
    function onError() { missing.hidden = false; }
    src.addEventListener('error', onError);
    video.addEventListener('error', onError);
    video.addEventListener('loadeddata', function () { missing.hidden = true; });
    if (video.networkState === 3) onError();
    tabs.addEventListener('click', function (e) {
      var btn = e.target.closest('.scene-tab');
      if (!btn) return;
      setActive(tabs, btn);
      missing.hidden = true;
      src.setAttribute('src', './static/videos/' + btn.dataset.scene + '.mp4');
      video.load();
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    });
  }

  // ---- Supplementary qualitative comparisons ----
  var SUPP = [
    { key: 'tg_building', name: 'Building', ds: 'ThermalGaussian', portrait: false,
      caption: 'Qualitative comparison on the Building scene of the ThermalGaussian dataset.' },
    { key: 'tg_parterre', name: 'Parterre', ds: 'ThermalGaussian', portrait: false,
      caption: 'Qualitative comparison on the Parterre scene of the ThermalGaussian dataset.' },
    { key: 'ts_winter', name: 'Winter', ds: 'ThermoScenes', portrait: true,
      caption: 'Qualitative comparison on the Winter scene of the ThermoScenes dataset.' },
    { key: 'ts_exhibition', name: 'Exhibition', ds: 'ThermoScenes', portrait: true,
      caption: 'Qualitative comparison on the Exhibition (building) scene of the ThermoScenes dataset.' },
    { key: 'ts_robot', name: 'Robot', ds: 'ThermoScenes', portrait: true,
      caption: 'Qualitative comparison on the Robot scene of the ThermoScenes dataset.' }
  ];
  var METHODS = [['3DGS', '3DGS'], ['TG', 'ThermalGaussian'], ['PhysIR', 'PhysIR-Splat'], ['Ours', '3D-GIFs (Ours)']];
  var ROWS = [
    ['RGB', '_rgb_rendered', 'GT_rgb'],
    ['RGB Diff', '_rgb_diff', 'diff_colorbar'],
    ['Thermal', '_thermal_rendered', 'GT_thermal'],
    ['Thermal Diff', '_thermal_diff', 'diff_colorbar']
  ];
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function img(src, alt, cls) {
    var i = el('img', cls);
    i.src = src; i.alt = alt; i.loading = 'lazy';
    return i;
  }
  function renderSupp(scene) {
    var grid = document.getElementById('supp-grid');
    var cap = document.getElementById('supp-caption');
    var base = './static/images/supp/' + scene.key + '/';
    grid.innerHTML = '';
    grid.classList.toggle('portrait', scene.portrait);
    grid.appendChild(el('div'));
    METHODS.forEach(function (m) { grid.appendChild(el('div', 'col-head' + (m[0] === 'Ours' ? ' ours' : ''), m[1])); });
    grid.appendChild(el('div', 'col-head', 'GT'));
    ROWS.forEach(function (r, ri) {
      grid.appendChild(el('div', 'row-head', r[0]));
      METHODS.forEach(function (m) {
        grid.appendChild(img(base + m[0] + r[1] + '.webp', m[1] + ' ' + r[0], m[0] === 'Ours' ? 'ours' : ''));
      });
      // Error colorbar is shown once (last diff row); first diff row leaves the GT cell empty.
      if (r[2] === 'diff_colorbar' && ri === 1) grid.appendChild(el('div', 'empty-cell'));
      else grid.appendChild(img(base + r[2] + '.webp', r[2] === 'diff_colorbar' ? 'Error colorbar' : 'Ground truth ' + r[0]));
    });
    cap.innerHTML = '';
    cap.appendChild(el('strong', null, scene.caption));
  }
  function initSupp() {
    var tabs = document.getElementById('supp-tabs');
    if (!tabs) return;
    SUPP.forEach(function (s, i) {
      var b = el('button', 'scene-tab' + (i === 0 ? ' is-active' : ''), s.name);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.appendChild(el('span', 'ds', s.ds));
      b.addEventListener('click', function () { setActive(tabs, b); renderSupp(s); });
      tabs.appendChild(b);
    });
    renderSupp(SUPP[0]);
  }

  // ---- Before/after slider ----
  function initSlider() {
    var slider = document.getElementById('ba-slider');
    var range = document.getElementById('ba-range');
    var before = document.getElementById('ba-before');
    var after = document.getElementById('ba-after');
    var tabs = document.getElementById('slider-tabs');
    if (!slider) return;
    function setPos(p) {
      p = Math.max(0, Math.min(100, p));
      slider.style.setProperty('--pos', p + '%');
      range.value = p;
    }
    function fromEvent(e) {
      var r = slider.getBoundingClientRect();
      setPos((e.clientX - r.left) / r.width * 100);
    }
    var dragging = false;
    slider.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.mod-switch')) return;
      dragging = true;
      if (slider.setPointerCapture) slider.setPointerCapture(e.pointerId);
      fromEvent(e);
      range.focus({ preventScroll: true });
    });
    slider.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      slider.addEventListener(t, function () { dragging = false; });
    });
    range.addEventListener('input', function () { setPos(parseFloat(range.value)); });
    var modTabs = document.getElementById('slider-modality');
    var state = { scene: 'LandScape', mod: 'thermal' };
    function update() {
      var suffix = state.mod === 'rgb' ? '_rgb' : '';
      before.src = './static/images/slider/' + state.scene + '_physir' + suffix + '.png';
      after.src = './static/images/slider/' + state.scene + '_ours' + suffix + '.png';
      before.alt = 'PhysIR-Splat ' + state.mod + ' render';
      after.alt = '3D-GIFs (Ours) ' + state.mod + ' render';
    }
    tabs.addEventListener('click', function (e) {
      var btn = e.target.closest('.scene-tab');
      if (!btn) return;
      setActive(tabs, btn);
      state.scene = btn.dataset.scene;
      update();
    });
    if (modTabs) modTabs.addEventListener('click', function (e) {
      var btn = e.target.closest('.scene-tab');
      if (!btn) return;
      setActive(modTabs, btn);
      state.mod = btn.dataset.mod;
      update();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initVideos();
    initSupp();
    initSlider();
  });
})();
