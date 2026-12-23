(function () {
  'use strict';

  var clamp = function (v, lo, hi) { return Math.min(Math.max(v, lo), hi); };
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function Spring(initial, stiffness, damping) {
    this.value = this.target = initial;
    this.velocity = 0;
    this.k = stiffness || 280;
    this.c = damping || 24;
  }
  Spring.prototype.atRest = function () {
    return Math.abs(this.target - this.value) < 0.05 && Math.abs(this.velocity) < 0.5;
  };
  Spring.prototype.step = function (dt) {
    while (dt > 1e-9) {
      var s = Math.min(1 / 240, dt);
      var accel = this.k * (this.target - this.value) - this.c * this.velocity;
      this.velocity += accel * s;
      this.value += this.velocity * s;
      dt -= s;
    }
  };
  Spring.prototype.snap = function () {
    this.value = this.target;
    this.velocity = 0;
  };

  function notchPath(w, h, top, bottom) {
    var n = function (v) { return Math.round(v * 100) / 100; };
    return 'M0,0' +
      'A' + n(top) + ',' + n(top) + ' 0 0 1 ' + n(top) + ',' + n(top) +
      'L' + n(top) + ',' + n(h - bottom) +
      'A' + n(bottom) + ',' + n(bottom) + ' 0 0 0 ' + n(top + bottom) + ',' + n(h) +
      'L' + n(w - top - bottom) + ',' + n(h) +
      'A' + n(bottom) + ',' + n(bottom) + ' 0 0 0 ' + n(w - top) + ',' + n(h - bottom) +
      'L' + n(w - top) + ',' + n(top) +
      'A' + n(top) + ',' + n(top) + ' 0 0 1 ' + n(w) + ',0Z';
  }

  var svg = function (box, body) {
    return '<svg viewBox="0 0 ' + box + ' ' + box + '" aria-hidden="true" focusable="false">' + body + '</svg>';
  };
  var line = function (body) {
    return '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + body + '</g>';
  };
  var CLOUD = 'M7.2 19a4.2 4.2 0 0 1-.6-8.36 5.6 5.6 0 0 1 10.9-.9A4.7 4.7 0 0 1 17.3 19z';

  var ICON = {
    note: svg(16, '<path fill="currentColor" d="M6.5 3.6 13.5 2v9a2 2 0 1 1-1.2-1.83V4.9L7.7 6v6.5a2 2 0 1 1-1.2-1.83z"/>'),
    calendar: svg(16, '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><rect x="2" y="3" width="12" height="11" rx="2.5"/><path d="M2.3 6.6h11.4M5.2 1.6v2.5M10.8 1.6v2.5"/></g>'),
    sun: svg(16, '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="8" cy="8" r="2.9"/><path d="M8 1.2v1.6M8 13.2v1.6M1.2 8h1.6M13.2 8h1.6M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1"/></g>'),
    play: svg(20, '<path fill="currentColor" d="M6.5 3.9v12.2a.6.6 0 0 0 .92.5l9.4-6.1a.6.6 0 0 0 0-1L7.42 3.4a.6.6 0 0 0-.92.5z"/>'),
    pause: svg(20, '<rect fill="currentColor" x="5" y="3.5" width="3.6" height="13" rx="1"/><rect fill="currentColor" x="11.4" y="3.5" width="3.6" height="13" rx="1"/>'),
    prev: svg(16, '<path fill="currentColor" d="M3 3.2h1.6v9.6H3zM13.2 3.5v9a.5.5 0 0 1-.78.42L5.8 8.42a.5.5 0 0 1 0-.84l6.62-4.5a.5.5 0 0 1 .78.42z"/>'),
    next: svg(16, '<path fill="currentColor" d="M11.4 3.2H13v9.6h-1.6zM2.8 3.5v9a.5.5 0 0 0 .78.42l6.62-4.5a.5.5 0 0 0 0-.84L3.58 3.08a.5.5 0 0 0-.78.42z"/>'),
    left: svg(10, '<path fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" d="M6.5 1.5 3 5l3.5 3.5"/>'),
    right: svg(10, '<path fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" d="M3.5 1.5 7 5 3.5 8.5"/>'),
    edit: svg(10, '<path fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round" d="M1.5 8.5l.5-2 4.8-4.8 1.5 1.5L3.5 8z"/>'),
    wxSun: svg(24, line('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>')),
    wxPartly: svg(24, line('<path d="M8.2 7.2a3.6 3.6 0 0 1 6.6-1.6M10.5 1.8v1.6M4.9 4.1 6 5.2M16.1 4.1 15 5.2M3 9.4h1.6"/><path d="' + CLOUD + '" transform="translate(.5 1.5)"/>')),
    wxCloud: svg(24, line('<path d="' + CLOUD + '" transform="translate(0 -2)"/>')),
    wxRain: svg(24, line('<path d="' + CLOUD + '" transform="translate(0 -4.5)"/><path d="M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3"/>'))
  };

  var TRACKS = [
    { title: 'How to Pretend', artist: 'Lucy Bedroque', length: 224, start: 159, src: 'audio/how-to-pretend.mp3', art: 'url("audio/how-to-pretend.jpg")' }
  ];

  function startOf(index) {
    return TRACKS[index].start || 0;
  }

  var WEATHER = {
    icon: 'wxPartly', temp: 21, summary: 'Partly cloudy', high: 23, low: 16, place: 'Lisbon, Portugal',
    days: [
      { icon: 'wxSun', high: 24, low: 16 },
      { icon: 'wxSun', high: 25, low: 17 },
      { icon: 'wxCloud', high: 21, low: 15 },
      { icon: 'wxRain', high: 18, low: 14 }
    ]
  };

  var TABS = [
    { name: 'Playing', icon: ICON.note, height: 194 },
    { name: 'Calendar', icon: ICON.calendar, height: 214 },
    { name: 'Weather', icon: ICON.sun, height: 178 }
  ];
  var TAB_KEYS = { media: 0, playing: 0, calendar: 1, weather: 2 };

  var SIZE = {
    collapsed: { w: 196, h: 30, top: 6, bottom: 10 },
    hover: { w: 212, h: 34, top: 6, bottom: 12 }
  };
  var EXPANDED_WIDTH = 400;
  var MIN_EXPANDED_HEIGHT = 178;
  var PAGE_DISTANCE = 300;
  var RESTING_BAR = 0.2;

  function firstDayOfWeek() {
    try {
      var locale = new Intl.Locale(navigator.language);
      var info = locale.getWeekInfo ? locale.getWeekInfo() : locale.weekInfo;
      if (info && info.firstDay) return info.firstDay % 7;
    } catch (e) {}
    return 0;
  }

  function formatTime(seconds) {
    seconds = Math.max(0, Math.floor(seconds));
    var s = seconds % 60;
    return Math.floor(seconds / 60) + ':' + (s < 10 ? '0' : '') + s;
  }

  var fmtWeekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' });
  var fmtShortDay = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
  var fmtMonth = new Intl.DateTimeFormat('en-US', { month: 'long' });
  var fmtMonthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

  var islands = [];

  var FADE_IN = 2.5;
  var VOLUME = 0.4;
  var BANDS = [[1, 3], [3, 9], [9, 28], [28, 80]];
  var sound = { on: false, playing: false, position: 0, audio: null, ctx: null, gain: null, analyser: null, bins: null, levels: [0, 0, 0, 0], peak: [0, 0, 0, 0], low: [1, 1, 1, 1] };

  function buildSound() {
    if (sound.audio) return;
    var audio = new Audio(TRACKS[0].src);
    audio.preload = 'auto';
    audio.addEventListener('ended', function () { if (sound.on) startSound(true); });
    sound.audio = audio;

    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      var ctx = new Ctx();
      var source = ctx.createMediaElementSource(audio);
      var gain = ctx.createGain();
      var analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.35;
      analyser.minDecibels = -80;
      analyser.maxDecibels = -10;
      source.connect(gain);
      gain.connect(analyser);
      analyser.connect(ctx.destination);
      sound.ctx = ctx;
      sound.gain = gain;
      sound.analyser = analyser;
      sound.bins = new Uint8Array(analyser.frequencyBinCount);
    } catch (e) {}
  }

  function ramp(to, seconds, from) {
    if (!sound.gain) {
      sound.audio.volume = to;
      return;
    }
    var now = sound.ctx.currentTime;
    var gain = sound.gain.gain;
    var start = from === undefined ? gain.value : from;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(start, now);
    gain.linearRampToValueAtTime(to, now + seconds);
  }

  function setPlayingAll(playing) {
    for (var i = 0; i < islands.length; i++) {
      islands[i].playing = playing;
      islands[i].renderTrack();
    }
  }

  function startSound(restart, at) {
    var audio = sound.audio;
    if (sound.ctx && sound.ctx.state === 'suspended') sound.ctx.resume();
    if (restart) {
      try { audio.currentTime = at || 0; } catch (e) {}
      ramp(VOLUME, FADE_IN, 0);
    } else {
      ramp(VOLUME, 0.3);
    }
    sound.playing = true;
    var started = audio.play();
    if (started && started.catch) {
      started.catch(function (error) {
        if (error && error.name === 'AbortError') return;
        setSound(false, true);
      });
    }
    setPlayingAll(true);
  }

  function quietThenPause() {
    var audio = sound.audio;
    ramp(0, 0.15);
    setTimeout(function () { if (!sound.playing) audio.pause(); }, 170);
  }

  function pauseSound() {
    sound.playing = false;
    quietThenPause();
    setPlayingAll(false);
  }

  function setSound(on, blocked, at) {
    on = !!on;
    if (on === sound.on) return;
    sound.on = on;
    if (on) {
      buildSound();
      startSound(true, at);
    } else {
      sound.playing = false;
      sound.levels = [0, 0, 0, 0];
      quietThenPause();
      setPlayingAll(true);
    }
    try {
      document.dispatchEvent(new CustomEvent('islet:sound', { detail: { on: on, blocked: !!blocked } }));
    } catch (e) {}
  }

  function readSound() {
    sound.position = Math.min(startOf(0) + sound.audio.currentTime, TRACKS[0].length);
    if (!sound.analyser) return;
    if (!sound.playing) {
      sound.levels = [0, 0, 0, 0];
      return;
    }
    sound.analyser.getByteFrequencyData(sound.bins);
    for (var b = 0; b < 4; b++) {
      var band = BANDS[b];
      var sum = 0;
      for (var i = band[0]; i < band[1]; i++) sum += sound.bins[i];
      var v = sum / (band[1] - band[0]) / 255;
      sound.peak[b] = Math.max(v, sound.peak[b] - 0.004);
      sound.low[b] = Math.min(v, sound.low[b] + 0.004);
      sound.levels[b] = clamp(0.12 + 0.88 * (v - sound.low[b]) / Math.max(sound.peak[b] - sound.low[b], 0.1), 0, 1);
    }
  }

  function Island(host, options) {
    options = options || {};
    this.host = host;
    this.pinned = !!options.pinned;
    this.attract = !!options.attract && !this.pinned;
    this.tab = TAB_KEYS[options.tab] || 0;
    this.state = 'collapsed';
    this.visible = true;
    this.hoveredTab = -1;

    this.w = new Spring(SIZE.collapsed.w, 300, 25);
    this.h = new Spring(SIZE.collapsed.h, 250, 22);
    this.top = new Spring(SIZE.collapsed.top);
    this.bottom = new Spring(SIZE.collapsed.bottom);
    this.highlightX = new Spring(0, 320, 28);
    this.highlightW = new Spring(0, 320, 28);
    this.page = new Spring(0, 260, 26);
    this.tabWidths = [];

    this.track = 0;
    this.position = startOf(0);
    this.playing = sound.on ? sound.playing : options.playing !== false;
    this.levels = [0, 0, 0, 0];
    this.beat = Math.random() * 10;
    this.noise = [0.5, 0.5, 0.5, 0.5];

    this.calendarMonth = firstOfMonth(new Date());
    this.weekStart = firstDayOfWeek();
    this.wheel = 0;
    this.wheelLockedUntil = 0;

    this.build();
    this.measureTabs();
    this.renderTrack();
    this.renderCalendar();
    this.bind();

    this.aimTabs();
    this.setState(this.pinned ? 'expanded' : 'collapsed', false);

    var self = this;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { self.measureTabs(); self.aimTabs(); self.snapAll(); self.apply(); });
    }
    if (this.attract) this.startAttract();

    islands.push(this);
    startTicker();
  }

  function firstOfMonth(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  Island.prototype.build = function () {
    var bars = '<div class="isl-bars"><i></i><i></i><i></i><i></i></div>';
    var tabs = TABS.map(function (tab, i) {
      return '<div class="isl-tab" role="tab" tabindex="-1" data-tab="' + i + '" aria-label="' + tab.name + '">' +
        '<span class="isl-tab-in">' + tab.icon + '<span class="isl-tab-label">' + tab.name + '</span></span></div>';
    }).join('');

    var forecast = '';
    var day = new Date();
    for (var i = 0; i < WEATHER.days.length; i++) {
      day.setDate(day.getDate() + 1);
      var d = WEATHER.days[i];
      forecast += '<div class="isl-wx-day">' + fmtShortDay.format(day) + ICON[d.icon] +
        '<b>' + d.high + '°</b>' + d.low + '°</div>';
    }

    var root = document.createElement('div');
    root.className = 'isl' + (this.pinned ? ' isl--pinned' : '');
    root.innerHTML =
      '<div class="isl-body"' + (this.pinned ? '' : ' tabindex="0" role="group" aria-label="Islet demo. Press Enter to open or close it."') + '>' +
        '<svg class="isl-shape" aria-hidden="true"><path/></svg>' +
        '<div class="isl-clip">' +
          '<div class="isl-compact"><div class="isl-art isl-art--sm"></div>' + bars + '</div>' +
          '<div class="isl-card">' +
            '<div class="isl-tabbar"><div class="isl-tabpill" data-stop>' +
              '<div class="isl-tabhl"></div><div class="isl-tabs" role="tablist">' + tabs + '</div>' +
            '</div></div>' +
            '<div class="isl-pages">' +
              '<div class="isl-page isl-media">' +
                '<div class="isl-track"><div class="isl-art"></div>' +
                  '<div class="isl-track-text"><div class="isl-title"></div><div class="isl-artist"></div></div>' + bars +
                '</div>' +
                '<div class="isl-progress"><span class="isl-elapsed">0:00</span>' +
                  '<div class="isl-progress-track"><div class="isl-progress-fill"></div></div>' +
                  '<span class="isl-remaining">-0:00</span></div>' +
                '<div class="isl-controls">' +
                  '<button class="isl-btn" type="button" data-stop data-act="prev" aria-label="Previous track">' + ICON.prev + '</button>' +
                  '<button class="isl-btn isl-btn--play" type="button" data-stop data-act="toggle" aria-label="Play or pause"></button>' +
                  '<button class="isl-btn" type="button" data-stop data-act="next" aria-label="Next track">' + ICON.next + '</button>' +
                '</div>' +
              '</div>' +
              '<div class="isl-page isl-cal">' +
                '<div class="isl-today" data-stop data-act="today" title="Back to this month">' +
                  '<div class="isl-today-weekday"></div><div class="isl-today-number"></div><div class="isl-today-month"></div>' +
                '</div>' +
                '<div class="isl-month">' +
                  '<div class="isl-month-head"><div class="isl-month-title"></div><div class="isl-month-nav">' +
                    '<button class="isl-btn isl-btn--sm" type="button" data-stop data-act="month-prev" aria-label="Previous month">' + ICON.left + '</button>' +
                    '<button class="isl-btn isl-btn--sm" type="button" data-stop data-act="month-next" aria-label="Next month">' + ICON.right + '</button>' +
                  '</div></div>' +
                  '<div class="isl-grid"></div>' +
                '</div>' +
              '</div>' +
              '<div class="isl-page isl-wx">' +
                '<div class="isl-wx-now">' +
                  '<div class="isl-wx-main">' + ICON[WEATHER.icon] + '<div class="isl-wx-temp">' + WEATHER.temp + '°</div></div>' +
                  '<div class="isl-wx-summary">' + WEATHER.summary + '</div>' +
                  '<div class="isl-wx-range">H ' + WEATHER.high + '°   L ' + WEATHER.low + '°</div>' +
                  '<div class="isl-wx-place">' + WEATHER.place + ICON.edit + '</div>' +
                '</div>' +
                '<div class="isl-wx-days">' + forecast + '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    this.host.classList.add('isl-host');
    this.host.appendChild(root);

    var q = function (selector) { return root.querySelector(selector); };
    var all = function (selector) { return Array.prototype.slice.call(root.querySelectorAll(selector)); };
    this.root = root;
    this.body = q('.isl-body');
    this.shape = q('.isl-shape');
    this.path = q('.isl-shape path');
    this.clip = q('.isl-clip');
    this.compact = q('.isl-compact');
    this.card = q('.isl-card');
    this.highlight = q('.isl-tabhl');
    this.tabEls = all('.isl-tab');
    this.pageEls = all('.isl-page');
    this.barEls = all('.isl-bars').map(function (group) { return Array.prototype.slice.call(group.children); });
    this.artEls = all('.isl-art');
    this.titleEl = q('.isl-title');
    this.artistEl = q('.isl-artist');
    this.elapsedEl = q('.isl-elapsed');
    this.remainingEl = q('.isl-remaining');
    this.fillEl = q('.isl-progress-fill');
    this.playEl = q('[data-act="toggle"]');
    this.gridEl = q('.isl-grid');

    var cells = '';
    for (var c = 0; c < 7; c++) cells += '<div class="isl-dow"></div>';
    for (var k = 0; k < 42; k++) cells += '<div class="isl-day"></div>';
    this.gridEl.innerHTML = cells;
    this.dowEls = all('.isl-dow');
    this.dayEls = all('.isl-day');
  };

  Island.prototype.measureTabs = function () {
    var self = this;
    this.tabEls.forEach(function (el, i) {
      var inner = el.firstElementChild;
      var full = Math.ceil(inner.offsetWidth) || [80, 88, 86][i];
      var collapsed = 34;
      var spring = self.tabWidths[i] || new Spring(collapsed, 320, 28);
      self.tabWidths[i] = spring;
      spring.full = full;
      spring.collapsed = collapsed;
    });
  };

  Island.prototype.springs = function () {
    return [this.w, this.h, this.top, this.bottom, this.highlightX, this.highlightW, this.page].concat(this.tabWidths);
  };

  Island.prototype.snapAll = function () {
    this.springs().forEach(function (s) { s.snap(); });
  };

  Island.prototype.sizeFor = function (state) {
    if (state === 'expanded') return { w: EXPANDED_WIDTH, h: TABS[this.tab].height, top: 10, bottom: 26 };
    return SIZE[state];
  };

  Island.prototype.setState = function (state, animate) {
    if (this.pinned) state = 'expanded';
    this.state = state;
    try {
      this.host.dispatchEvent(new CustomEvent('islet:state', { detail: { state: state } }));
    } catch (e) {}
    var size = this.sizeFor(state);
    this.w.target = size.w;
    this.h.target = size.h;
    this.top.target = size.top;
    this.bottom.target = size.bottom;

    var open = state === 'expanded';
    this.card.style.pointerEvents = open ? 'auto' : 'none';
    this.tabEls.forEach(function (el) { el.tabIndex = open ? 0 : -1; });
    if (open && this.tab === 1) this.renderCalendar();
    this.renderProgress();

    if (animate === false || reducedMotion) {
      this.snapAll();
      this.apply();
    } else {
      this.startAnimating();
    }
  };

  Island.prototype.aimTabs = function () {
    var x = 0;
    for (var i = 0; i < this.tabWidths.length; i++) {
      var spring = this.tabWidths[i];
      var selected = i === this.tab;
      spring.target = selected ? spring.full : spring.collapsed;
      if (selected) this.highlightW.target = spring.full;
      else if (i < this.tab) x += spring.collapsed;
      this.tabEls[i].setAttribute('aria-selected', selected ? 'true' : 'false');
    }
    this.highlightX.target = x;
    this.page.target = this.tab;
  };

  Island.prototype.showTab = function (tab, animate) {
    this.tab = tab;
    if (tab === 1) this.calendarMonth = firstOfMonth(new Date());
    this.aimTabs();
    if (this.state === 'expanded') {
      this.setState('expanded', animate);
    } else if (animate === false || reducedMotion) {
      this.snapAll();
      this.apply();
    } else {
      this.startAnimating();
    }
  };

  Island.prototype.startAnimating = function () {
    if (this.animating) return;
    this.animating = true;
    this.lastFrame = 0;
    var self = this;
    var frame = function (now) {
      var dt = self.lastFrame ? Math.min((now - self.lastFrame) / 1000, 0.05) : 1 / 60;
      self.lastFrame = now;

      var springs = self.springs();
      var settled = true;
      for (var i = 0; i < springs.length; i++) {
        springs[i].step(dt);
        if (!springs[i].atRest()) settled = false;
      }
      if (settled) {
        self.snapAll();
        self.animating = false;
      } else {
        requestAnimationFrame(frame);
      }
      self.apply();
    };
    requestAnimationFrame(frame);
  };

  Island.prototype.apply = function () {
    var w = Math.max(this.w.value, 80);
    var h = Math.max(this.h.value, 16);
    var top = clamp(this.top.value, 0, h / 2);
    var bottom = clamp(this.bottom.value, 0, Math.min(h - top, (w - 2 * top) / 2));

    var body = this.body.style;
    body.width = w + 'px';
    body.height = h + 'px';
    body.left = (-w / 2) + 'px';
    body.setProperty('--isl-top', top.toFixed(2) + 'px');
    body.setProperty('--isl-bottom', bottom.toFixed(2) + 'px');

    var outline = notchPath(w, h, top, bottom);
    this.path.setAttribute('d', outline);
    this.clip.style.clipPath = 'path("' + outline + '")';
    this.clip.style.webkitClipPath = 'path("' + outline + '")';

    var p = clamp((h - SIZE.hover.h) / (MIN_EXPANDED_HEIGHT - SIZE.hover.h), 0, 1);
    var cardOpacity = clamp((p - 0.35) / 0.65, 0, 1);

    this.compact.style.opacity = clamp(1 - p * 4, 0, 1);
    this.card.style.opacity = cardOpacity;
    this.card.style.visibility = cardOpacity > 0 ? 'visible' : 'hidden';
    this.card.style.transform = 'scale(' + (0.92 + 0.08 * p) + ')';
    this.card.style.left = ((w - EXPANDED_WIDTH) / 2) + 'px';
    this.shape.style.filter = p > 0.01 ? 'drop-shadow(0 8px 14px rgba(0,0,0,' + (0.5 * p).toFixed(3) + '))' : 'none';

    this.applyTabs();
    this.applyPages();
  };

  Island.prototype.applyTabs = function () {
    for (var i = 0; i < this.tabEls.length; i++) {
      var spring = this.tabWidths[i];
      var width = Math.max(spring.value, 0);
      var el = this.tabEls[i];
      el.style.width = width + 'px';

      var open = clamp((width - spring.collapsed) / (spring.full - spring.collapsed), 0, 1);
      var inner = el.firstElementChild;
      inner.lastElementChild.style.opacity = open;
      inner.firstElementChild.style.opacity = Math.min(1, 0.5 + 0.5 * open + (this.hoveredTab === i ? 0.3 : 0));
    }
    this.highlight.style.transform = 'translateX(' + this.highlightX.value + 'px)';
    this.highlight.style.width = Math.max(this.highlightW.value, 0) + 'px';
  };

  Island.prototype.applyPages = function () {
    var position = this.page.value;
    for (var i = 0; i < this.pageEls.length; i++) {
      var el = this.pageEls[i];
      var offset = i - position;
      var distance = Math.abs(offset);
      if (distance >= 0.98) {
        el.style.display = 'none';
        continue;
      }
      el.style.display = '';
      el.style.opacity = clamp(1 - distance * 1.6, 0, 1);
      el.style.pointerEvents = (i === this.tab && distance < 0.25) ? '' : 'none';
      el.style.transform = 'translateX(' + (offset * PAGE_DISTANCE) + 'px) scale(' + (1 - 0.06 * distance) + ')';
    }
  };

  Island.prototype.bind = function () {
    var self = this;
    var body = this.body;

    var keyboardInside = function () {
      try { return body.matches(':focus-visible') || !!body.querySelector(':focus-visible'); }
      catch (e) { return false; }
    };

    body.addEventListener('mouseenter', function () {
      self.stopAttract();
      clearTimeout(self.collapseTimer);
      if (self.state === 'collapsed') self.setState('hover');
    });

    body.addEventListener('mouseleave', function () {
      if (self.pinned) return;
      if (self.state === 'expanded') {
        clearTimeout(self.collapseTimer);
        self.collapseTimer = setTimeout(function () {
          if (!body.matches(':hover') && !keyboardInside()) self.setState('collapsed');
        }, 350);
      } else {
        self.setState('collapsed');
      }
    });

    body.addEventListener('click', function (e) {
      self.stopAttract();
      var stop = e.target.closest('[data-stop]');
      if (stop) {
        var act = e.target.closest('[data-act]');
        if (act) self.act(act.getAttribute('data-act'));
        var tab = e.target.closest('.isl-tab');
        if (tab) self.showTab(+tab.getAttribute('data-tab'));
        return;
      }
      if (self.pinned) return;
      self.setState(self.state === 'expanded' ? 'hover' : 'expanded');
    });

    body.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') {
        if (e.key === 'Escape' && !self.pinned) self.setState('collapsed');
        return;
      }
      var tab = e.target.closest('.isl-tab');
      if (tab) {
        e.preventDefault();
        self.showTab(+tab.getAttribute('data-tab'));
      } else if (e.target === body && !self.pinned) {
        e.preventDefault();
        self.stopAttract();
        self.setState(self.state === 'expanded' ? 'hover' : 'expanded');
      }
    });

    body.addEventListener('focusout', function () {
      if (self.pinned) return;
      setTimeout(function () {
        if (!body.contains(document.activeElement) && !body.matches(':hover') && !self.attract) self.setState('collapsed');
      }, 0);
    });

    this.onOutside = function (e) {
      if (self.pinned || self.attract || e.pointerType === 'mouse') return;
      if (!body.contains(e.target) && self.state !== 'collapsed') self.setState('collapsed');
    };
    document.addEventListener('pointerdown', this.onOutside);

    this.tabEls.forEach(function (el, i) {
      el.addEventListener('mouseenter', function () { self.hoveredTab = i; self.applyTabs(); });
      el.addEventListener('mouseleave', function () { self.hoveredTab = -1; self.applyTabs(); });
    });

    body.addEventListener('wheel', function (e) {
      if (self.state !== 'expanded') return;
      self.stopAttract();

      var delta = e.deltaY * (e.deltaMode === 1 ? 33 : 1);
      var step = delta > 0 ? 1 : -1;
      var target = self.tab + step;
      if (target < 0 || target >= TABS.length) {
        if (performance.now() > self.wheelLockedUntil && !reducedMotion) {
          self.wheelLockedUntil = performance.now() + 400;
          self.page.velocity += step * 3;
          self.startAnimating();
        }
        self.wheel = 0;
        return;
      }

      e.preventDefault();
      if (performance.now() < self.wheelLockedUntil) return;
      self.wheel += delta;
      if (Math.abs(self.wheel) < 60) return;
      self.wheel = 0;
      self.wheelLockedUntil = performance.now() + 320;
      self.showTab(target);
    }, { passive: false });

    if (window.ResizeObserver) {
      this.sizeWatch = new ResizeObserver(function () { self.fit(); });
      this.sizeWatch.observe(this.host);
    }
    this.onResize = function () { self.fit(); };
    window.addEventListener('resize', this.onResize);
    this.fit();

    if (window.IntersectionObserver) {
      this.viewWatch = new IntersectionObserver(function (entries) {
        self.visible = entries[entries.length - 1].isIntersecting;
      });
      this.viewWatch.observe(this.host);
    }
  };

  Island.prototype.destroy = function () {
    this.attract = false;
    clearTimeout(this.attractTimer);
    clearInterval(this.attractInterval);
    clearTimeout(this.collapseTimer);
    document.removeEventListener('pointerdown', this.onOutside);
    window.removeEventListener('resize', this.onResize);
    if (this.sizeWatch) this.sizeWatch.disconnect();
    if (this.viewWatch) this.viewWatch.disconnect();
    var at = islands.indexOf(this);
    if (at >= 0) islands.splice(at, 1);
    this.host.islet = null;
  };

  Island.prototype.fit = function () {
    var room = this.host.clientWidth - 20;
    var scale = clamp(room / EXPANDED_WIDTH, 0.5, 1);
    this.root.style.setProperty('--isl-scale', scale.toFixed(4));
  };

  Island.prototype.act = function (name) {
    if (name === 'toggle') {
      if (sound.on) {
        if (sound.playing) pauseSound();
        else startSound(false);
      } else if (this.playing) {
        this.playing = false;
        this.renderTrack();
      } else {
        setSound(true);
      }
    } else if (name === 'next' || name === 'prev') {
      if (sound.on) {
        startSound(true);
        return;
      }
      if (name === 'prev' && this.position - startOf(this.track) > 3) {
        this.position = startOf(this.track);
      } else {
        this.track = (this.track + (name === 'next' ? 1 : TRACKS.length - 1)) % TRACKS.length;
        this.position = startOf(this.track);
      }
      this.renderTrack();
    } else if (name === 'month-prev' || name === 'month-next') {
      this.calendarMonth = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() + (name === 'month-next' ? 1 : -1), 1);
      this.renderCalendar();
    } else if (name === 'today') {
      this.calendarMonth = firstOfMonth(new Date());
      this.renderCalendar();
    }
  };

  Island.prototype.startAttract = function () {
    var self = this;
    var tour = [1, 2, 0];
    var step = 0;
    this.attractTimer = setTimeout(function () {
      self.setState('expanded');
      if (reducedMotion) {
        self.attract = false;
        return;
      }
      self.attractInterval = setInterval(function () {
        if (!self.visible || document.hidden) return;
        self.showTab(tour[step++]);
        if (step >= tour.length) self.stopAttract();
      }, 2800);
    }, 900);
  };

  Island.prototype.stopAttract = function () {
    if (!this.attract) return;
    this.attract = false;
    clearTimeout(this.attractTimer);
    clearInterval(this.attractInterval);
  };

  Island.prototype.renderTrack = function () {
    var track = TRACKS[this.track];
    this.titleEl.textContent = track.title;
    this.artistEl.textContent = track.artist;
    this.artEls.forEach(function (el) {
      el.style.backgroundImage = track.art;
      el.innerHTML = track.glyph && !el.classList.contains('isl-art--sm') ? ICON.note : '';
    });
    this.playEl.innerHTML = this.playing ? ICON.pause : ICON.play;
    this.playEl.setAttribute('aria-label', this.playing ? 'Pause' : 'Play');
    this.renderProgress();

    try {
      this.host.dispatchEvent(new CustomEvent('islet:change', { detail: { track: this.track, playing: this.playing } }));
    } catch (e) {}
  };

  Island.prototype.setTrack = function (index) {
    this.stopAttract();
    this.track = ((index % TRACKS.length) + TRACKS.length) % TRACKS.length;
    this.position = startOf(this.track);
    this.playing = true;
    this.renderTrack();
  };

  Island.prototype.renderProgress = function () {
    var track = TRACKS[this.track];
    var elapsed = formatTime(this.position);
    if (elapsed === this.shownElapsed && this.track === this.shownTrack) return;
    this.shownElapsed = elapsed;
    this.shownTrack = this.track;
    this.fillEl.style.width = (clamp(this.position / track.length, 0, 1) * 100).toFixed(2) + '%';
    this.elapsedEl.textContent = elapsed;
    this.remainingEl.textContent = '-' + formatTime(track.length - this.position);
  };

  Island.prototype.tick = function (dt) {
    if (sound.on) {
      this.position = sound.position;
      if (this.state === 'expanded') this.renderProgress();
    } else if (this.playing) {
      this.position += dt;
      if (this.position >= TRACKS[this.track].length) {
        this.track = (this.track + 1) % TRACKS.length;
        this.position = startOf(this.track);
        this.renderTrack();
      } else if (this.state === 'expanded') {
        this.renderProgress();
      }
    }

    var targets = sound.on && sound.analyser && !reducedMotion ? sound.levels : this.fakeLevels(dt);
    var moving = false;
    for (var i = 0; i < 4; i++) {
      var level = this.levels[i];
      level += (targets[i] - level) * (targets[i] > level ? 0.6 : 0.2);
      if (level < 0.005) level = 0;
      if (level !== this.levels[i]) moving = true;
      this.levels[i] = level;
    }
    if (!moving) return;

    for (var g = 0; g < this.barEls.length; g++) {
      for (var b = 0; b < 4; b++) {
        this.barEls[g][b].style.transform = 'scaleY(' + (RESTING_BAR + (1 - RESTING_BAR) * this.levels[b]).toFixed(3) + ')';
      }
    }
  };

  Island.prototype.fakeLevels = function (dt) {
    if (!this.playing) return [0, 0, 0, 0];
    if (reducedMotion) return [0.55, 0.85, 0.65, 0.4];

    this.beat += dt * (112 / 60);
    var kick = Math.exp(-5 * (this.beat % 1));
    var offbeat = Math.exp(-7 * ((this.beat + 0.5) % 1));
    for (var i = 0; i < 4; i++) {
      this.noise[i] = clamp(this.noise[i] + (Math.random() - 0.5) * 0.5, 0, 1);
    }
    return [
      clamp(0.25 + 0.75 * kick * (0.8 + 0.2 * this.noise[0]), 0, 1),
      clamp(0.2 + 0.45 * this.noise[1] + 0.3 * kick, 0, 1),
      clamp(0.15 + 0.5 * this.noise[2] + 0.35 * offbeat, 0, 1),
      clamp(0.08 + 0.4 * this.noise[3] + 0.4 * offbeat * this.noise[2], 0, 1)
    ];
  };

  Island.prototype.renderCalendar = function () {
    var root = this.root;
    var today = new Date();
    today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var month = this.calendarMonth;

    root.querySelector('.isl-today-weekday').textContent = fmtWeekday.format(today).toUpperCase();
    root.querySelector('.isl-today-number').textContent = today.getDate();
    root.querySelector('.isl-today-month').textContent = fmtMonth.format(today);
    root.querySelector('.isl-month-title').textContent = fmtMonthYear.format(month);

    for (var d = 0; d < 7; d++) {
      this.dowEls[d].textContent = fmtShortDay.format(new Date(2000, 0, 2 + this.weekStart + d)).slice(0, 2);
    }

    var lead = (month.getDay() - this.weekStart + 7) % 7;
    for (var i = 0; i < 42; i++) {
      var day = new Date(month.getFullYear(), month.getMonth(), 1 - lead + i);
      var cell = this.dayEls[i];
      cell.textContent = day.getDate();
      cell.className = 'isl-day' +
        (day.getTime() === today.getTime() ? ' isl-day--today' : day.getMonth() !== month.getMonth() ? ' isl-day--other' : '');
    }
  };

  var ticker = 0;
  function startTicker() {
    if (ticker) return;
    var last = performance.now();
    ticker = setInterval(function () {
      var now = performance.now();
      var dt = Math.min((now - last) / 1000, 0.25);
      last = now;
      if (document.hidden) return;
      if (sound.on) readSound();
      for (var i = 0; i < islands.length; i++) {
        if (islands[i].visible) islands[i].tick(dt);
      }
    }, 33);
  }

  function mountAll() {
    var hosts = document.querySelectorAll('[data-island]');
    for (var i = 0; i < hosts.length; i++) {
      var host = hosts[i];
      if (host.islet) continue;
      host.islet = new Island(host, {
        tab: host.getAttribute('data-tab') || 'media',
        pinned: host.hasAttribute('data-pinned'),
        attract: host.hasAttribute('data-attract'),
        playing: host.getAttribute('data-playing') !== 'false'
      });
    }

    var shapes = document.querySelectorAll('svg[data-notch]');
    for (var s = 0; s < shapes.length; s++) {
      var v = shapes[s].getAttribute('data-notch').split(',').map(Number);
      shapes[s].setAttribute('viewBox', '0 0 ' + v[0] + ' ' + v[1]);
      shapes[s].setAttribute('width', v[0]);
      shapes[s].setAttribute('height', v[1]);
      shapes[s].style.setProperty('--notch-w', v[0]);
      shapes[s].innerHTML = '<path fill="#000" d="' + notchPath(v[0], v[1], v[2], v[3]) + '"/>';
    }
  }

  function unmountAll() {
    var mounted = islands.slice();
    for (var i = 0; i < mounted.length; i++) mounted[i].destroy();
  }

  window.Islet = { Island: Island, Spring: Spring, notchPath: notchPath, mountAll: mountAll, unmountAll: unmountAll, tracks: TRACKS, icons: ICON,
    sound: {
      isOn: function () { return sound.on; },
      set: function (on) { setSound(on); },
      toggle: function () { setSound(!sound.on); },
      start: function (at) { setSound(true, false, at); },
      time: function () { return sound.audio ? sound.audio.currentTime : 0; },
      fade: function (to, seconds) { if (sound.audio && sound.on) ramp(to, seconds); },
      now: function () { return { on: sound.on, playing: sound.playing, position: sound.position, levels: sound.levels }; }
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll);
  else mountAll();
})();
