// Category-site kit: audio list from data/media.json ({book -> audio[{ep, lang, url, title_en, title_zh}]}).
// Chinese labels come from data-zh-* on the box (this file stays 0-CJK so English-only sites can load it).
// Pages never hard-code audio URLs; adding an episode only republishes that book's audio repo and the manifest.
(function () {
  var box = document.getElementById('bml-audio');
  if (!box || location.protocol === 'file:') return;
  var langs = (box.dataset.langs || 'en').split(','), en = box.dataset.mode === 'en';
  function lab(e, zh) { return en ? e : '<span class="l-en" lang="en">' + e + '</span><span class="l-zh" lang="zh-Hans">' + zh + '</span>'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  fetch(box.dataset.manifest, {cache: 'no-cache'}).then(function (r) { return r.ok ? r.json() : null; }).then(function (m) {
    var b = m && m.books && m.books[box.dataset.book]; if (!b) return;
    var eps = (b.audio || []).filter(function (e) { return langs.indexOf(e.lang) >= 0; });
    if (!eps.length) return;
    box.innerHTML = '<h2>' + lab('Episodes', box.dataset.zhEpisodes) + '</h2>' + eps.map(function (e) {
      return '<div class="ep" data-ep="' + esc(e.ep) + '" data-lang="' + esc(e.lang) + '"><b>' + lab(esc(e.title_en), esc(e.title_zh)) + '</b>' +
        '<audio controls preload="metadata" src="' + esc(e.url) + '"></audio>' +
        '<a class="dl" href="' + esc(e.url) + '" download>' + lab('Download', box.dataset.zhDownload) + ' (' + (e.bytes / 1e6).toFixed(1) + ' MB)</a></div>';
    }).join('');
    box.hidden = false;
  }).catch(function () {});
})();
// Language switch, shared by the whole category site: one choice (localStorage bml.lang) for the hub and every book,
// aria-pressed on the switch buttons, and an English-only tab title in EN mode (book titles are "EN · ZH | Book").
(function () {
  var root = document.documentElement, orig = document.title, CJK = /[\u3400-\u9fff\uf900-\ufaff]/;  // escapes, not literal characters: category_gate requires shared kit files to contain no Chinese
  function enTitle(t) {
    return t.split(' | ').map(function (part) {
      return part.split(' · ').filter(function (x) { return !CJK.test(x); }).join(' · ');
    }).filter(Boolean).join(' | ') || t;
  }
  function sync() {
    var l = root.dataset.lang || 'en';
    document.querySelectorAll('[data-set-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === l)); });
    document.title = l === 'en' ? enTitle(orig) : orig;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-set-lang]');
    if (!b) return;
    try { localStorage.setItem('bml.lang', b.getAttribute('data-set-lang')); } catch (x) {}
    setTimeout(sync, 0);
  });
  new MutationObserver(sync).observe(root, {attributes: true, attributeFilter: ['data-lang']});
  sync();
})();
