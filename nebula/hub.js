// zhoulab.io/nebula. No dependencies.
// Tool clip names, captions and durations come from clips/clips.js (written by clips/build.mjs).
// Front-door vertical films live in films/ and lead both the visitor page and the booth iPad.
(function () {
  'use strict';
  var CLIPS = window.NEBULA_CLIPS || {};
  var CONFIG = window.NEBULA_CONFIG || {};
  var FILMS = {
    'hop-film': {
      ready: CONFIG.filmsEnabled !== false,
      film: true,
      vertical: true,
      hasAudio: false,
      tabLabel: 'Film',
      name: 'You\u2019re in Hawai\u2018i',
      title: 'One lab team \u00b7 Four open interfaces',
      file: 'films/hop-film',
      seconds: 56,
      boothPlays: 1,
      darkInk: true,
      captions: [
        'Hop: 74 Claude, Codex, and Antigravity agents on one team (600 messages in 2\u00bd hours).',
        'Nebula Notebook: you run a cell; ask your agent and it writes & runs the next one.',
        'Mybot: ask in plain English; it searches past sessions and cites the exact source.',
        'Nebula Writer: ask for an edit; accept inline or export native Word tracked changes.'
      ],
      marks: [[0, 30], [30, 37], [37, 43.7], [43.7, 56.2]]
    }
  };
  var MEDIA = {};
  var k;
  for (k in CLIPS) MEDIA[k] = CLIPS[k];
  for (k in FILMS) MEDIA[k] = FILMS[k];

  var TOOL_ORDER = ['hop', 'notebook', 'mybot', 'writer'];
  var BOOTH_ORDER = CONFIG.filmsEnabled !== false
    ? ['hop-film', 'hop', 'notebook', 'mybot', 'writer']
    : ['overview', 'hop', 'notebook', 'mybot', 'writer'];
  var COLORS = {
    'hop-film': '#5EEAD4', 'lab-film': '#5EEAD4', overview: '#5EEAD4',
    hop: '#1B568C', notebook: '#007A6C', mybot: '#8A5A2B', writer: '#9E402A'
  };
  var reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = !!(reduceMotionQuery && reduceMotionQuery.matches);
  var supportsLazyMedia = typeof HTMLMediaElement !== 'undefined' && Object.hasOwn && Object.hasOwn(HTMLMediaElement.prototype, 'loading');
  var booth = /[?&#]booth\b/.test(location.search + location.hash);
  // Folder this script was loaded from, so paths resolve the same at /nebula and /nebula/.
  var BASE = ((document.currentScript && document.currentScript.src) || '').split(/[?#]/)[0].replace(/[^/]*$/, '');

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var key in attrs || {}) {
      if (attrs[key] != null) n.setAttribute(key, attrs[key]);
    }
    if (text != null) n.textContent = text;
    return n;
  }
  function mediaBase(id) {
    var m = MEDIA[id] || {};
    return BASE + (m.file || ('clips/' + id));
  }
  function src(id) {
    return mediaBase(id) + '.mp4' + (CONFIG.version ? '?v=' + CONFIG.version : '');
  }
  function posterSrc(id) {
    return mediaBase(id) + '.jpg' + (CONFIG.version ? '?v=' + CONFIG.version : '');
  }

  function makeVideo(id, opts) {
    opts = opts || {};
    var m = MEDIA[id] || {};
    var w = m.vertical ? '720' : '1080';
    var h = m.vertical ? '1280' : '1080';
    var attrs = {
      muted: '',
      playsinline: '',
      width: w,
      height: h,
      preload: opts.preload || 'none'
    };
    if (opts.lazy) {
      attrs.loading = 'lazy';
      if (supportsLazyMedia) attrs.poster = posterSrc(id);
    } else {
      attrs.poster = posterSrc(id);
    }
    var v = el('video', attrs);
    if (opts.lazy && !supportsLazyMedia) v.dataset.poster = posterSrc(id);
    v.muted = true;
    v.loop = !opts.noLoop;
    v.src = src(id);
    v.setAttribute('aria-label', (m.name || id) + (m.hasAudio ? ' film' : ' demo, silent') + ', ' + Math.round(m.seconds || 15) + ' seconds');
    return v;
  }

  // Mark the caption that matches the part of the clip now playing.
  function trackBeats(video, list, id) {
    var items = list.querySelectorAll('li');
    if (!items.length) return;
    var marks = (MEDIA[id] || {}).marks || [];
    video.addEventListener('timeupdate', function () {
      var t = video.currentTime;
      for (var j = 0; j < items.length; j++) items[j].classList.toggle('on', !!marks[j] && t >= marks[j][0] && t < marks[j][1]);
    });
  }
  function fillBeats(list, id) {
    list.textContent = '';
    ((MEDIA[id] || {}).captions || []).forEach(function (c) { list.appendChild(el('li', null, c)); });
  }

  // ---------- Booth mode: one film or clip at a time, for narrating at the board ----------
  if (booth) {
    document.body.classList.add('is-booth');
    var root = document.getElementById('booth');
    root.hidden = false;
    var stage = document.getElementById('booth-video');
    var tabs = document.getElementById('booth-tabs');
    var autoBtn = document.getElementById('booth-auto');
    var soundBtn = document.getElementById('booth-sound');
    var auto = true, current = null, plays = 0, video = null, soundWanted = false;
    var ready = BOOTH_ORDER.filter(function (id) { return MEDIA[id] && MEDIA[id].ready; });

    function syncBoothSound() {
      var m = MEDIA[current] || {};
      if (!soundBtn) return;
      if (!m.hasAudio) {
        soundBtn.hidden = true;
        return;
      }
      soundBtn.hidden = false;
      var unmuted = !!(video && !video.muted);
      soundBtn.setAttribute('aria-pressed', String(unmuted));
      soundBtn.textContent = unmuted ? 'Music on' : 'Music off';
    }

    function show(id) {
      current = id; plays = 0;
      var m = MEDIA[id] || {};
      stage.textContent = '';
      stage.classList.toggle('vertical', !!m.vertical);
      video = makeVideo(id, { preload: 'auto', noLoop: true });
      if (m.hasAudio && soundWanted) video.muted = false;
      stage.appendChild(video);
      var beats = document.getElementById('booth-beats');
      fillBeats(beats, id);
      trackBeats(video, beats, id);
      document.getElementById('booth-eyebrow').textContent = m.title || '';
      document.getElementById('booth-name').textContent = m.name || id;
      [].forEach.call(tabs.children, function (b) {
        var sel = b.dataset.clip === id;
        b.setAttribute('aria-selected', String(sel));
        if (sel && b.scrollIntoView) {
          try { b.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' }); }
          catch (_) { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
        }
      });
      syncBoothSound();
      video.addEventListener('error', function () {
        if (auto && ready.length > 1) show(ready[(ready.indexOf(id) + 1) % ready.length]);
      });
      video.addEventListener('ended', function () {
        plays += 1;
        var targetPlays = m.boothPlays || 2;
        if (auto && plays >= targetPlays && ready.length > 1) show(ready[(ready.indexOf(id) + 1) % ready.length]);
        else { video.currentTime = 0; video.play().catch(function () {}); }
      });
      video.addEventListener('click', function () { video.paused ? video.play() : video.pause(); });
      video.play().catch(function () {
        if (!video.muted) { video.muted = true; syncBoothSound(); video.play().catch(function () {}); }
      });
    }

    ready.forEach(function (id) {
      var m = MEDIA[id];
      var label = m.tabLabel || (id === 'overview' ? 'Overview' : m.name.replace('Nebula ', ''));
      var cls = m.darkInk || id === 'overview' ? 'dark-ink' : null;
      var b = el('button', { type: 'button', role: 'tab', 'class': cls, 'data-clip': id, style: '--c:' + COLORS[id] }, label);
      b.addEventListener('click', function () { show(id); });
      tabs.appendChild(b);
    });
    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        if (!video) return;
        soundWanted = video.muted;
        video.muted = !soundWanted;
        if (!video.muted && video.paused) video.play().catch(function () {});
        syncBoothSound();
      });
    }
    autoBtn.addEventListener('click', function () {
      auto = !auto;
      autoBtn.setAttribute('aria-pressed', String(auto));
      autoBtn.textContent = 'Auto-advance ' + (auto ? 'on' : 'off');
    });
    if (ready.length) show(ready[0]);
    // Keep a copy of everything on the device, so the booth keeps working without Wi-Fi.
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(BASE + 'sw.js').then(function (reg) {
        if (reg && reg.update) reg.update().catch(function () {});
      }).catch(function () {});
    }
    return;
  }

  // Visitor view: if this browser previously opened ?booth on the same origin, unregister
  // the booth offline worker and clear any leftover offline caches before loading videos.
  if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
    var wasControlled = !!navigator.serviceWorker.controller;
    var sweepBoothCaches = function () {
      return (window.caches && caches.keys)
        ? caches.keys().then(function (keys) {
            return Promise.all(keys.filter(function (k) { return k.indexOf('nebula-booth-') === 0; }).map(function (k) { return caches.delete(k); }));
          })
        : Promise.resolve();
    };
    navigator.serviceWorker.getRegistrations().then(function (regs) {
      var unregs = [];
      regs.forEach(function (reg) {
        if (reg.scope && location.origin === new URL(reg.scope).origin) {
          unregs.push(reg.unregister().catch(function () { return false; }));
        }
      });
      if (!unregs.length && !wasControlled) {
        sweepBoothCaches();
        return;
      }
      Promise.all(unregs).then(sweepBoothCaches).then(function () {
        var flag = 'nebula_sw_cleared_v' + (CONFIG.version || '0');
        if (!sessionStorage.getItem(flag)) {
          sessionStorage.setItem(flag, '1');
          location.reload();
        }
      });
    }).catch(function () {});
  }

  // ---------- Optional provenance note ----------
  if (CONFIG.eveningNote) {
    [].forEach.call(document.querySelectorAll('[data-evening-note]'), function (n) {
      n.textContent = CONFIG.eveningNote;
    });
  }

  // ---------- The page a visitor's phone opens ----------
  var players = [];

  function play(p) {
    players.forEach(function (q) { if (q !== p && q.video) q.video.pause(); });
    p.box.classList.remove('paused');
    if (p.video.dataset && p.video.dataset.poster) {
      p.video.poster = p.video.dataset.poster;
      delete p.video.dataset.poster;
    }
    var r = p.video.play();
    if (r && r.catch) r.catch(function () { p.box.classList.add('paused'); });
  }

  // 1. Front-door vertical film player with switcher (Hawai'i film / Lab film).
  var filmBox = document.querySelector('[data-film-player]');
  var filmTabBtns = document.querySelectorAll('[data-film]');
  var filmState = null;
  if (filmBox) {
    if (CONFIG.filmsEnabled === false) {
      // Fallback to square overview reel if films are switched off.
      filmBox.classList.remove('vertical');
      var tabWrap = document.querySelector('.film-tabs');
      if (tabWrap) tabWrap.hidden = true;
      filmBox.dataset.player = 'overview';
    } else {
      var activeFilm = 'hop-film';
      var filmToggle = el('button', { type: 'button', 'class': 'toggle', 'aria-label': 'Pause or play film' });
      var filmBadge = el('span', { 'class': 'badge' }, 'Paused \u00b7 tap to play');
      var soundToggle = el('button', { type: 'button', 'class': 'sound-btn', 'aria-pressed': 'false' }, 'Muted \u00b7 tap for music');
      filmState = { id: activeFilm, video: null, box: filmBox, userPaused: reduceMotion };
      if (reduceMotion) filmBox.classList.add('paused');

      var syncSoundBtn = function () {
        var fm = FILMS[filmState.id] || {};
        if (!fm.hasAudio || !filmState.video) {
          soundToggle.hidden = true;
          return;
        }
        soundToggle.hidden = false;
        var on = !filmState.video.muted;
        soundToggle.setAttribute('aria-pressed', String(on));
        soundToggle.textContent = on ? 'Music on' : 'Muted \u00b7 tap for music';
      };

      var loadFilm = function (filmId, autoplayNow) {
        var fm = FILMS[filmId];
        if (!fm) return;
        filmState.id = filmId;
        if (filmState.video) {
          filmState.video.pause();
          filmState.video.remove();
        }
        var v = makeVideo(filmId, { preload: 'metadata', lazy: false });
        // Fall back gracefully to the overview reel if local film files are absent.
        v.addEventListener('error', function () {
          if (CLIPS.overview && CLIPS.overview.ready && filmState.id === filmId) {
            var tw = document.querySelector('.film-tabs');
            if (tw) tw.hidden = true;
            soundToggle.hidden = true;
            filmBox.classList.remove('vertical');
            v.remove();
            var ov = makeVideo('overview', { preload: 'metadata', lazy: false });
            filmBox.insertBefore(ov, filmToggle);
            filmState.video = ov;
            if (!filmState.userPaused) play(filmState);
          }
        });
        filmBox.insertBefore(v, filmToggle);
        filmState.video = v;
        filmToggle.setAttribute('aria-label', 'Pause or play the ' + fm.name + ' film');
        [].forEach.call(filmTabBtns, function (btn) {
          var sel = btn.dataset.film === filmId;
          btn.setAttribute('aria-selected', String(sel));
          if (sel && btn.id) filmBox.setAttribute('aria-labelledby', btn.id);
        });
        syncSoundBtn();
        if (autoplayNow && !filmState.userPaused) play(filmState);
      };

      filmBox.appendChild(filmToggle);
      filmBox.appendChild(filmBadge);
      filmBox.appendChild(soundToggle);
      loadFilm(activeFilm, false);

      filmToggle.addEventListener('click', function () {
        var v = filmState.video;
        if (!v) return;
        if (v.paused) { filmState.userPaused = false; play(filmState); }
        else { filmState.userPaused = true; v.pause(); filmBox.classList.add('paused'); }
      });
      soundToggle.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var v = filmState.video;
        if (!v) return;
        v.muted = !v.muted;
        if (!v.muted && v.paused) { filmState.userPaused = false; play(filmState); }
        syncSoundBtn();
      });
      [].forEach.call(filmTabBtns, function (btn, idx) {
        btn.addEventListener('click', function () {
          if (btn.dataset.film === filmState.id) return;
          filmState.userPaused = false;
          loadFilm(btn.dataset.film, true);
        });
        btn.addEventListener('keydown', function (ev) {
          if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
          ev.preventDefault();
          var next = filmTabBtns[(idx + (ev.key === 'ArrowRight' ? 1 : filmTabBtns.length - 1)) % filmTabBtns.length];
          next.focus();
          next.click();
        });
      });
      players.push(filmState);
    }
  }

  // 2. Below-the-fold tool clips (15-second real screen captures).
  [].forEach.call(document.querySelectorAll('[data-player]'), function (box) {
    var id = box.dataset.player, clip = CLIPS[id];
    var list = document.querySelector('[data-beats="' + id + '"]');
    if (list) fillBeats(list, id);
    if (!clip || !clip.ready) {
      box.classList.add('pending');
      box.textContent = 'Clip coming soon';
      return;
    }
    var isHeroFallback = box === filmBox;
    var v = makeVideo(id, { preload: isHeroFallback ? 'metadata' : 'none', lazy: !isHeroFallback });
    var toggle = el('button', { type: 'button', 'class': 'toggle', 'aria-label': 'Pause or play the ' + clip.name + ' clip' });
    var badge = el('span', { 'class': 'badge' }, 'Paused \u00b7 tap to play');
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

  // Deferred poster hydration fallback for browsers without native <video loading="lazy">.
  if (!supportsLazyMedia && 'IntersectionObserver' in window) {
    var posterIo = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var vid = e.target;
        if (vid.dataset.poster) {
          vid.poster = vid.dataset.poster;
          delete vid.dataset.poster;
        }
        obs.unobserve(vid);
      });
    }, { rootMargin: '250px 0px' });
    players.forEach(function (p) {
      if (p.video && p.video.dataset && p.video.dataset.poster) posterIo.observe(p.video);
    });
  }

  // Respect live prefers-reduced-motion toggles.
  if (reduceMotionQuery && reduceMotionQuery.addEventListener) {
    reduceMotionQuery.addEventListener('change', function (ev) {
      reduceMotion = ev.matches;
      if (reduceMotion) {
        players.forEach(function (p) {
          p.userPaused = true;
          if (p.video) p.video.pause();
          p.box.classList.add('paused');
        });
      }
    });
  }

  // Only the player on screen plays, so a phone streams one video at a time.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var p = players.filter(function (q) { return q.box === e.target; })[0];
        if (!p || !p.video) return;
        if (e.isIntersecting && e.intersectionRatio >= 0.55) { if (!p.userPaused) play(p); }
        else p.video.pause();
      });
    }, { threshold: [0, 0.55] });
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
          if (on && a.scrollIntoView) {
            try { a.scrollIntoView({ block: 'nearest', inline: 'center', container: 'nearest' }); }
            catch (_) { a.scrollIntoView({ block: 'nearest', inline: 'center' }); }
          }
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
  [].forEach.call(document.querySelectorAll('[data-email]'), function (p) {
    if (!email && !placeholders) return;
    var a = p.querySelector('a');
    if (email) a.href = 'mailto:' + email;
    a.textContent = email || 'address coming soon';
    p.hidden = false;
  });

  // "Send this to myself": opens the phone's share sheet (or pre-filled email) with every
  // install command and repository in the page's Hop -> Notebook -> Mybot -> Writer order.
  function sendText() {
    var lines = ['Open Lab Interfaces for Agentic Science (Hop + Nebula)',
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
      var title = 'Hop & Nebula: open lab interfaces for agentic science';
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
