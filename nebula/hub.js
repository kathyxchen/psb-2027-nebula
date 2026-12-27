// zhoulab.io/nebula. No dependencies.
// Clip names, captions and durations come from clips/clips.js, which the clip
// build writes, so the text on the page always matches the video.
(function () {
  'use strict';
  var CLIPS = window.NEBULA_CLIPS || {};
  var CONFIG = window.NEBULA_CONFIG || {};
  var ORDER = ['overview', 'notebook', 'hop', 'mybot', 'writer'];
  var COLORS = { overview: '#5EEAD4', notebook: '#007A6C', hop: '#1B568C', mybot: '#8A5A2B', writer: '#9E402A' };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var booth = /[?&#]booth\b/.test(location.search + location.hash);
  // Folder this script was loaded from, so clips resolve the same at /nebula and /nebula/.
  var BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[^/]*$/, '');

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function src(id) { return BASE + 'clips/' + id + '.mp4' + (CONFIG.version ? '?v=' + CONFIG.version : ''); }

  function makeVideo(id, opts) {
    var v = el('video', { muted: '', playsinline: '', preload: opts && opts.preload || 'none', poster: BASE + 'clips/' + id + '.jpg' });
    v.muted = true;
    v.loop = !(opts && opts.noLoop);
    v.src = src(id);
    v.setAttribute('aria-label', (CLIPS[id] || {}).name + ' demo, silent, ' + Math.round((CLIPS[id] || {}).seconds || 15) + ' seconds');
    return v;
  }

  // Mark the caption that matches the part of the clip now playing.
  function trackBeats(video, list, id) {
    var items = list.querySelectorAll('li');
    if (!items.length) return;
    var marks = (CLIPS[id] || {}).marks || [];
    video.addEventListener('timeupdate', function () {
      var t = video.currentTime;
      for (var j = 0; j < items.length; j++) items[j].classList.toggle('on', !!marks[j] && t >= marks[j][0] && t < marks[j][1]);
    });
  }
  function fillBeats(list, id) {
    list.textContent = '';
    ((CLIPS[id] || {}).captions || []).forEach(function (c) { list.appendChild(el('li', null, c)); });
  }

  // ---------- Booth mode: one clip at a time, for narrating at the board ----------
  if (booth) {
    document.body.classList.add('is-booth');
    var root = document.getElementById('booth');
    root.hidden = false;
    var stage = document.getElementById('booth-video');
    var tabs = document.getElementById('booth-tabs');
    var autoBtn = document.getElementById('booth-auto');
    var auto = true, current = null, plays = 0, video = null;
    var ready = ORDER.filter(function (id) { return CLIPS[id] && CLIPS[id].ready; });

    function show(id) {
      current = id; plays = 0;
      stage.textContent = '';
      video = makeVideo(id, { preload: 'auto', noLoop: true });
      stage.appendChild(video);
      var beats = document.getElementById('booth-beats');
      fillBeats(beats, id);
      trackBeats(video, beats, id);
      document.getElementById('booth-eyebrow').textContent = CLIPS[id].title;
      document.getElementById('booth-name').textContent = CLIPS[id].name;
      [].forEach.call(tabs.children, function (b) { b.setAttribute('aria-selected', String(b.dataset.clip === id)); });
      video.addEventListener('ended', function () {
        plays += 1;
        // Each clip plays twice, then the next one starts, so an unattended iPad cycles.
        if (auto && plays >= 2 && ready.length > 1) show(ready[(ready.indexOf(id) + 1) % ready.length]);
        else { video.currentTime = 0; video.play().catch(function () {}); }
      });
      video.addEventListener('click', function () { video.paused ? video.play() : video.pause(); });
      video.play().catch(function () {});
    }
    ready.forEach(function (id) {
      var b = el('button', { role: 'tab', 'data-clip': id, style: '--c:' + COLORS[id] }, id === 'overview' ? 'Overview' : CLIPS[id].name.replace('Nebula ', ''));
      b.addEventListener('click', function () { show(id); });
      tabs.appendChild(b);
    });
    autoBtn.addEventListener('click', function () {
      auto = !auto;
      autoBtn.setAttribute('aria-pressed', String(auto));
      autoBtn.textContent = 'Auto-advance ' + (auto ? 'on' : 'off');
    });
    if (ready.length) show(ready[0]);
    // Keep a copy of everything on the device, so the booth keeps working without Wi-Fi.
    if ('serviceWorker' in navigator) navigator.serviceWorker.register(BASE + 'sw.js').catch(function () {});
    return;
  }

  // ---------- The page a visitor's phone opens ----------
  var players = [];
  [].forEach.call(document.querySelectorAll('[data-player]'), function (box) {
    var id = box.dataset.player, clip = CLIPS[id];
    var list = document.querySelector('[data-beats="' + id + '"]');
    if (list) fillBeats(list, id);
    if (!clip || !clip.ready) {
      box.classList.add('pending');
      box.textContent = 'Clip coming soon';
      return;
    }
    var v = makeVideo(id);
    var toggle = el('button', { 'class': 'toggle', 'aria-label': 'Pause or play the ' + clip.name + ' clip' });
    var badge = el('span', { 'class': 'badge' }, 'Paused · tap to play');
    box.appendChild(v); box.appendChild(toggle); box.appendChild(badge);
    if (list) trackBeats(v, list, id);
    var state = { id: id, video: v, box: box, userPaused: reduceMotion };
    if (reduceMotion) box.classList.add('paused');
    toggle.addEventListener('click', function () {
      if (v.paused) { state.userPaused = false; play(state); }
      else { state.userPaused = true; v.pause(); box.classList.add('paused'); }
    });
    players.push(state);
  });

  function play(p) {
    players.forEach(function (q) { if (q !== p) q.video.pause(); });
    p.box.classList.remove('paused');
    var r = p.video.play();
    if (r && r.catch) r.catch(function () { p.box.classList.add('paused'); });
  }

  // Only the clip on screen plays, so a phone downloads one video at a time.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var p = players.filter(function (q) { return q.box === e.target; })[0];
        if (!p) return;
        if (e.isIntersecting && e.intersectionRatio >= 0.6) { if (!p.userPaused) play(p); }
        else p.video.pause();
      });
    }, { threshold: [0, 0.6] });
    players.forEach(function (p) { io.observe(p.box); });
  } else if (players[0] && !reduceMotion) play(players[0]);

  // Highlight the section in view in the jump bar.
  var links = document.querySelectorAll('.jump a');
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        [].forEach.call(links, function (a) {
          var on = a.dataset.clip === e.target.dataset.clip;
          a.classList.toggle('on', on);
          if (on && a.scrollIntoView) a.scrollIntoView({ block: 'nearest', inline: 'center' });
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    [].forEach.call(document.querySelectorAll('section[data-clip]'), function (s) { seen.observe(s); });
  }

  // Copy an install command.
  [].forEach.call(document.querySelectorAll('[data-copy]'), function (b) {
    b.addEventListener('click', function () {
      var label = b.querySelector('span');
      var done = function (ok) {
        label.textContent = ok ? 'Copied' : 'Press and hold to copy';
        setTimeout(function () { label.textContent = 'Copy'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(b.dataset.copy).then(function () { done(true); }, function () { done(false); });
      else done(false);
    });
  });

  // Optional follow and sign-up links, at the top and again under "Talk to us", and a
  // contact address under "Talk to us". Each shows only when config.js names an address for it.
  var email = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(CONFIG.contactEmail || '') ? CONFIG.contactEmail : '';
  var LINKS = {
    follow: { url: CONFIG.followUrl, label: CONFIG.followLabel || 'Follow the lab' },
    signup: { url: CONFIG.signupUrl, label: CONFIG.signupLabel || 'Stay in touch' },
  };
  // config.previewPlaceholders shows the follow button and the contact line before they
  // have an address, for reviewing the layout: they are visible and go nowhere.
  var placeholders = !!CONFIG.previewPlaceholders;
  [].forEach.call(document.querySelectorAll('[data-link]'), function (a) {
    var link = LINKS[a.dataset.link];
    if (!link) return;
    if (/^https?:\/\//.test(link.url || '')) a.href = link.url;
    else if (placeholders && a.dataset.link === 'follow') { a.setAttribute('aria-disabled', 'true'); a.title = 'Link coming soon'; }
    else return;
    a.textContent = link.label;
    a.hidden = false;
  });
  // The address is shown as text: a mail link alone does nothing on a phone with no mail app set up.
  [].forEach.call(document.querySelectorAll('[data-email]'), function (p) {
    if (!email && !placeholders) return;
    var a = p.querySelector('a');
    if (email) a.href = 'mailto:' + email;
    a.textContent = email || 'address coming soon';
    p.hidden = false;
  });

  // "Send this to myself": nobody installs from a phone at a poster. This opens the phone's
  // share sheet (Mail, Messages, Notes, AirDrop), or a pre-filled email where there is none,
  // with every install command and repository. The text is read from the page, so it cannot drift.
  function sendText() {
    var lines = ['Nebula: four open-source tools for labs that work with coding agents.',
      'Zhou Lab, University of Chicago. PSB 2027, board 52.', ''];
    [].forEach.call(document.querySelectorAll('section.tool'), function (s) {
      var cmd = s.querySelector('[data-copy]'), repo = s.querySelector('a.repo');
      lines.push(s.querySelector('h2').textContent.trim());
      if (cmd) lines.push(cmd.dataset.copy);
      if (repo) lines.push(repo.href);
      lines.push('');
    });
    return lines.join('\n');
  }
  var pageUrl = CONFIG.shareUrl || location.href.split(/[?#]/)[0];
  [].forEach.call(document.querySelectorAll('[data-send]'), function (b) {
    b.addEventListener('click', function () {
      var title = 'Nebula: open tools for labs that work with coding agents';
      var text = sendText();
      var mail = function () {
        location.href = 'mailto:?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text + 'Demos: ' + pageUrl + '\n');
      };
      if (navigator.share) {
        navigator.share({ title: title, text: text, url: pageUrl })
          .catch(function (e) { if (!e || e.name !== 'AbortError') mail(); });
      } else mail();
    });
  });
})();
