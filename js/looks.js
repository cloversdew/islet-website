(function () {
  'use strict';

  var Islet = window.Islet;
  if (!Islet || !Islet.icons || !Islet.sound.now) return;

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WIDE = { hypr: 820, eclipse: 1360 };
  var NEEDS = { wide: { hypr: 318, eclipse: 300 }, compact: { hypr: 572, eclipse: 330 } };
  var STAGE_RATIO = 0.3125;
  var NARROW = 380;
  var COMPACT_BELOW = { hypr: 640, eclipse: 1040 };
  var BARS = 12;

  var line = function (body, width) {
    return '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="' +
      (width || 1.3) + '" stroke-linecap="round" stroke-linejoin="round">' + body + '</g></svg>';
  };

  var ICON = {
    note: Islet.icons.note,
    calendar: Islet.icons.calendar,
    play: Islet.icons.play,
    pause: Islet.icons.pause,
    prev: Islet.icons.prev,
    next: Islet.icons.next,
    partly: Islet.icons.wxPartly,
    sunny: Islet.icons.wxSun,
    cloudy: Islet.icons.wxCloud,
    chevron: line('<path d="M6 3.5 10.5 8 6 12.5"/>', 1.6),
    cloud: line('<path d="M4.8 12.5a2.8 2.8 0 0 1-.4-5.57 3.7 3.7 0 0 1 7.2-.6 3.1 3.1 0 0 1-.1 6.17z"/>'),
    chip: line('<rect x="4" y="4" width="8" height="8" rx="1.5"/><path d="M6.5 1.8V4M9.5 1.8V4M6.5 12v2.2M9.5 12v2.2M1.8 6.5H4M1.8 9.5H4M12 6.5h2.2M12 9.5h2.2"/>'),
    timer: line('<circle cx="8" cy="9" r="5"/><path d="M8 6.2V9l1.8 1.2M6.5 1.8h3M12.2 4.2l.9-.9"/>'),
    clock: line('<circle cx="8" cy="8" r="6"/><path d="M8 4.6V8l2.3 1.5"/>'),
    volume: line('<path d="M2 6.2h2.3L7.5 3.5v9L4.3 9.8H2z"/><path d="M10.2 6a3 3 0 0 1 0 4M12.2 4.2a5.6 5.6 0 0 1 0 7.6"/>'),
    muted: line('<path d="M2 6.2h2.3L7.5 3.5v9L4.3 9.8H2z"/><path d="M10.5 6.2l3.4 3.6M13.9 6.2l-3.4 3.6"/>'),
    gear: line('<circle cx="8" cy="8" r="2.1"/><path d="M8 1.8v1.7M8 12.5v1.7M1.8 8h1.7M12.5 8h1.7M3.6 3.6l1.2 1.2M11.2 11.2l1.2 1.2M3.6 12.4l1.2-1.2M11.2 4.8l1.2-1.2"/>'),
    eye: line('<path d="M1.6 8.6C3 6 5.3 4.6 8 4.6s5 1.4 6.4 4"/><circle cx="8" cy="9" r="2"/>'),
    minus: line('<path d="M3.5 8h9"/>', 1.5),
    plus: line('<path d="M3.5 8h9M8 3.5v9"/>', 1.5),
    reset: line('<path d="M3 8a5 5 0 1 0 1.6-3.7"/><path d="M3 2.8v2.7h2.7"/>')
  };

  var WEATHER = {
    icon: 'partly', temp: 21, summary: 'Partly cloudy', high: 23, low: 16, place: 'Lisbon, Portugal',
    days: [{ icon: 'sunny', high: 24, low: 16 }, { icon: 'sunny', high: 25, low: 17 }, { icon: 'cloudy', high: 21, low: 15 }]
  };

  var PERSON = { name: 'robin', machine: 'desktop', up: '3h 12m' };
  var STATUS = [['online', 'online', ''], ['away', 'away', 'away'], ['do not disturb', 'busy', 'busy']];
  var SECTIONS = [['player', 'note', 'Music'], ['calendar', 'calendar', 'Calendar'], ['weather', 'cloud', 'Weather'],
    ['system', 'chip', 'System'], ['timer', 'timer', 'Focus timer']];

  var PALETTES = {
    mocha: ['#1E1E2E', '#313244', '#45475A', '#CDD6F4', '#A6ADC8', '#CBA6F7', '#A6E3A1'],
    nord: ['#2E3440', '#3B4252', '#4C566A', '#ECEFF4', '#AEB7C7', '#88C0D0', '#A3BE8C'],
    gruvbox: ['#282828', '#3C3836', '#504945', '#EBDBB2', '#A89984', '#FABD2F', '#B8BB26'],
    rose: ['#191724', '#26233A', '#403D52', '#E0DEF4', '#908CAA', '#EBBCBA', '#9CCFD8'],
    tokyo: ['#1A1B26', '#24283B', '#414868', '#C0CAF5', '#7F88B5', '#7AA2F7', '#9ECE6A'],
    paper: ['#F2EEE6', '#E4DED2', '#D0C8B8', '#2A2824', '#7A746A', '#C4532F', '#3E8E5A']
  };
  var SLOTS = ['--lk-bg', '--lk-surface', '--lk-edge', '--lk-text', '--lk-soft', '--lk-accent', '--lk-playing'];

  var fmtWeekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' });
  var fmtShortDay = new Intl.DateTimeFormat('en-US', { weekday: 'short' });
  var fmtMonthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
  var fmtDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  function clock(date) {
    var h = date.getHours();
    var m = date.getMinutes();
    return { time: ((h + 11) % 12 + 1) + ':' + (m < 10 ? '0' : '') + m, half: h < 12 ? 'am' : 'pm' };
  }

  function mmss(seconds) {
    seconds = Math.max(0, Math.round(seconds));
    var s = seconds % 60;
    return Math.floor(seconds / 60) + ':' + (s < 10 ? '0' : '') + s;
  }

  function weekStart() {
    try {
      var locale = new Intl.Locale(navigator.language);
      var info = locale.getWeekInfo ? locale.getWeekInfo() : locale.weekInfo;
      if (info && info.firstDay) return info.firstDay % 7;
    } catch (e) {}
    return 0;
  }

  function days(letterCase, blanks) {
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var first = weekStart();
    var month = new Date(today.getFullYear(), today.getMonth(), 1);
    var lead = (month.getDay() - first + 7) % 7;
    var html = '';
    for (var d = 0; d < 7; d++) {
      var name = fmtShortDay.format(new Date(2000, 0, 2 + first + d)).charAt(0);
      html += '<span class="lk-dow">' + (letterCase === 'lower' ? name.toLowerCase() : name) + '</span>';
    }
    for (var i = 0; i < 42; i++) {
      var day = new Date(month.getFullYear(), month.getMonth(), 1 - lead + i);
      var other = day.getMonth() !== month.getMonth();
      var kind = day.getTime() === today.getTime() ? ' is-today' : other ? ' is-other' : '';
      html += '<span class="lk-day' + kind + '">' + (other && blanks ? '' : day.getDate()) + '</span>';
    }
    return html;
  }

  function repeat(html, count) {
    var out = '';
    for (var i = 0; i < count; i++) out += html;
    return out;
  }

  function button(cls, attrs, label, body) {
    return '<button class="' + cls + '" type="button" ' + attrs + ' aria-label="' + label + '">' + body + '</button>';
  }

  function hyprMarkup(track) {
    var title = track.title.toLowerCase();
    var artist = track.artist.toLowerCase();
    return '<div class="hy" data-hy>' +
      '<div class="hy-frost"></div>' +
      '<svg class="hy-shape" aria-hidden="true"><path></path></svg>' +
      button('hy-bar', 'data-hy-open', 'Open the dashboard',
        '<span class="hy-part">' + ICON.clock + '<span data-clock-lower></span></span>' +
        '<span class="hy-part">' + ICON.note + '<span class="hy-song">' + title + '</span></span>' +
        '<span class="hy-part">' + ICON.partly + '<span>' + WEATHER.temp + '°</span></span>' +
        '<span class="hy-part">' + ICON.chip + '<span data-cpu-pad></span></span>' +
        '<span class="hy-part" data-timer-part hidden>' + ICON.timer + '<span data-timer-short></span></span>') +
      '<div class="hy-dash" data-hy-dash>' +
        '<div class="hy-tile hy-user"><span class="hy-avatar">' + PERSON.name.charAt(0) + '</span><div>' +
          '<div class="hy-name">' + PERSON.name + '</div><div class="hy-soft">on ' + PERSON.machine + '</div>' +
          button('hy-status', 'data-status', 'Change status', '<i class="lk-dot"></i><span data-status-long></span>') +
        '</div></div>' +
        '<div class="hy-tile hy-clock"><div class="hy-time" data-clock-time></div><div class="hy-soft" data-clock-date></div>' +
          '<div class="hy-label hy-mono">up ' + PERSON.up + '</div></div>' +
        '<div class="hy-tile hy-cal"><div class="hy-cal-head">' + ICON.calendar + '<span data-month-lower></span></div>' +
          '<div class="lk-cal">' + days('lower', true) + '</div></div>' +
        '<div class="hy-tile hy-play"><span class="hy-art" data-art></span>' +
          '<div class="hy-track"><div class="hy-title">' + title + '</div><div class="hy-soft">' + artist + '</div></div>' +
          '<div class="hy-bars" data-bars="4">' + repeat('<i></i>', 4) + '</div>' +
          '<div class="hy-label hy-mono hy-progress" data-progress-text></div>' +
          '<div class="hy-buttons">' + button('hy-btn', 'data-media="prev"', 'Previous track', ICON.prev) +
            button('hy-btn hy-btn-play', 'data-media="toggle"', 'Play or pause', '') +
            button('hy-btn', 'data-media="next"', 'Next track', ICON.next) + '</div>' +
          '<div class="lk-track"><i data-progress></i></div></div>' +
        '<div class="hy-tile hy-wx"><div class="hy-label">weather • ' + WEATHER.place.toLowerCase() + '</div>' +
          '<div class="hy-wx-main">' + ICON[WEATHER.icon] + '<span>' + WEATHER.temp + '°</span></div>' +
          '<div class="hy-soft">' + WEATHER.summary.toLowerCase() + ' • h ' + WEATHER.high + '° l ' + WEATHER.low + '°</div></div>' +
        '<div class="hy-tile hy-sys"><div class="hy-label">system</div>' +
          '<div class="hy-mono hy-meter-text">cpu <span data-cpu-pad></span></div><div class="lk-track"><i data-cpu-fill></i></div>' +
          '<div class="hy-mono hy-meter-text">ram <span data-ram-pad></span></div><div class="lk-track"><i data-ram-fill></i></div></div>' +
        '<div class="hy-tile hy-timer"><div><div class="hy-label" data-timer-label>focus timer</div>' +
          '<div class="hy-mono hy-timer-text" data-timer-text></div></div>' +
          '<div class="hy-timer-buttons"><div>' + button('hy-btn', 'data-timer="toggle"', 'Start or pause the timer', '') +
            button('hy-btn', 'data-timer="reset"', 'Reset the timer', ICON.reset) + '</div><div>' +
            button('hy-btn hy-btn-sm', 'data-timer="less"', 'Five minutes less', ICON.minus) +
            button('hy-btn hy-btn-sm', 'data-timer="more"', 'Five minutes more', ICON.plus) + '</div></div></div>' +
      '</div></div>';
  }

  function eclipseMarkup(track) {
    var sections = '';
    var rail = '';
    for (var i = 0; i < SECTIONS.length; i++) {
      var s = SECTIONS[i];
      sections += button('ec-sec', 'data-sec="' + s[0] + '" aria-pressed="false"', s[2], ICON[s[1]]);
      rail += button('ec-rail-btn', 'data-sec="' + s[0] + '" data-rail aria-pressed="false"', s[2], ICON[s[1]]);
    }

    var forecast = '';
    var today = new Date();
    for (var d = 0; d < WEATHER.days.length; d++) {
      var day = WEATHER.days[d];
      var date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + d + 1);
      forecast += '<div class="ec-day"><span class="ec-soft">' + fmtShortDay.format(date) + '</span>' + ICON[day.icon] +
        '<span>' + day.high + '°</span><span class="ec-soft">' + day.low + '°</span></div>';
    }

    return '<div class="ec" data-ec>' +
      '<div class="ec-bar"><div class="ec-left">' +
        '<span class="ec-pill ec-menu">' + ICON.chevron + '</span>' +
        button('ec-pill ec-profile', 'data-status', 'Change status', '<span class="ec-avatar">' + PERSON.name.charAt(0) + '</span>' +
          '<span>' + PERSON.name + '</span><i class="lk-dot"></i><span class="ec-soft" data-status-short></span>') +
        '<div class="ec-group">' + sections + '</div>' +
        button('ec-pill ec-timer-pill', 'data-sec="timer" data-timer-part hidden', 'Focus timer', ICON.timer + '<span data-timer-short></span>') +
      '</div><div class="ec-mid">' +
        button('ec-pill ec-song', 'data-sec="player"', 'Music', '<span data-play-glyph></span><span class="ec-song-text">' +
          track.title + ' [' + track.artist + ']</span>') +
        button('ec-pill', 'data-sec="calendar"', 'Calendar', '<span data-clock-upper></span>') +
        button('ec-pill ec-net', 'data-sec="system"', 'System', '<span data-up></span><span class="ec-soft"> ↑ </span><span data-down></span><span class="ec-soft"> ↓</span>') +
        button('ec-pill ec-cava', 'data-sec="player"', 'Music', '<span class="ec-pill-bars" data-bars="12">' + repeat('<i></i>', BARS) + '</span>') +
      '</div><div class="ec-right">' +
        button('ec-pill', 'data-sec="weather"', 'Weather', ICON[WEATHER.icon] + '<span>' + WEATHER.temp + '° ' + WEATHER.summary + '</span>') +
        button('ec-pill', 'data-sec="system"', 'System', '<span class="ec-soft">cpu </span><span data-cpu-pad></span><span class="ec-soft">  ram </span><span data-ram-pad></span>') +
        button('ec-pill ec-vol', 'data-volume', 'Volume. Scroll to change, click to mute', '<span data-volume-glyph></span><span data-volume-text></span>') +
        '<div class="ec-group"><span class="ec-ico">' + ICON.gear + '</span><span class="ec-ico">' + ICON.eye + '</span></div>' +
      '</div></div>' +
      '<div class="ec-card" data-ec-card><div class="ec-rail">' + rail + '</div><div class="ec-pages">' +
        '<div class="ec-page ec-player" data-page="player">' +
          '<div class="ec-now"><span class="ec-art" data-art></span><div><div class="ec-title">' + track.title + '</div>' +
            '<div class="ec-artist">' + track.artist + '</div></div></div>' +
          '<div class="ec-card-bars" data-bars="12">' + repeat('<i></i>', BARS) + '</div>' +
          '<div class="ec-controls"><span class="ec-time" data-elapsed></span><div>' +
            button('ec-btn', 'data-media="prev"', 'Previous track', ICON.prev) +
            button('ec-btn ec-btn-round', 'data-media="toggle"', 'Play or pause', '') +
            button('ec-btn', 'data-media="next"', 'Next track', ICON.next) +
          '</div><span class="ec-time" data-total></span></div>' +
          '<div class="lk-track"><i data-progress></i></div></div>' +
        '<div class="ec-page ec-calendar" data-page="calendar" hidden><div>' +
          '<div class="ec-weekday" data-weekday></div><div class="ec-number" data-daynumber></div><div class="ec-soft" data-month></div></div>' +
          '<div class="lk-cal">' + days('upper', false) + '</div></div>' +
        '<div class="ec-page ec-weather" data-page="weather" hidden><div>' +
          '<div class="ec-wx-main">' + ICON[WEATHER.icon] + '<span>' + WEATHER.temp + '°</span></div>' +
          '<div class="ec-wx-summary">' + WEATHER.summary + '</div>' +
          '<div class="ec-soft">H ' + WEATHER.high + '°   L ' + WEATHER.low + '°</div>' +
          '<div class="ec-soft">' + WEATHER.place + '</div></div><div class="ec-forecast">' + forecast + '</div></div>' +
        '<div class="ec-page ec-system" data-page="system" hidden>' +
          '<div class="ec-row"><span class="ec-soft">Processor</span><span class="ec-mono" data-cpu></span></div><div class="lk-track"><i data-cpu-fill></i></div>' +
          '<div class="ec-row"><span class="ec-soft">Memory</span><span class="ec-mono" data-ram></span></div><div class="lk-track"><i data-ram-fill></i></div>' +
          '<div class="ec-speeds"><span><span class="ec-soft">Download  </span><span class="ec-mono" data-down-long></span></span>' +
            '<span><span class="ec-soft">Upload  </span><span class="ec-mono" data-up-long></span></span></div>' +
          '<div class="ec-soft ec-machine">' + PERSON.name + ' on ' + PERSON.machine + '  •  up ' + PERSON.up + '</div></div>' +
        '<div class="ec-page ec-timer" data-page="timer" hidden><div class="ec-soft" data-timer-label>Focus timer</div>' +
          '<div class="ec-mono ec-timer-text" data-timer-text></div><div>' +
            button('ec-btn', 'data-timer="less"', 'Five minutes less', ICON.minus) +
            button('ec-btn ec-btn-round', 'data-timer="toggle"', 'Start or pause the timer', '') +
            button('ec-btn', 'data-timer="more"', 'Five minutes more', ICON.plus) +
            button('ec-btn', 'data-timer="reset"', 'Reset the timer', ICON.reset) + '</div></div>' +
      '</div></div></div>';
  }

  function Looks(root) {
    this.root = root;
    this.stage = root.querySelector('.look-stage');
    this.mid = root.querySelector('.look-mid');
    this.canvas = root.querySelector('.look-canvas');
    this.colours = root.querySelector('.look-colours');
    this.glassPick = root.querySelector('[data-glass]');
    this.glass = false;
    this.track = Islet.tracks[0];
    this.look = '';
    this.palette = 'default';
    this.compact = false;
    this.scale = 1;
    this.visible = true;
    this.open = true;
    this.cardOpen = true;
    this.section = 'player';
    this.status = 0;
    this.volume = 40;
    this.muted = false;
    this.playing = true;
    this.position = this.track.start || 0;
    this.levels = [];
    this.phase = Math.random() * 10;
    this.stats = { cpu: 12, ram: 48, up: 0, down: 84 };
    this.statsAge = 0;
    this.second = 0;
    this.timer = { minutes: 25, left: 25 * 60, running: false };
    this.w = new Islet.Spring(780, 240, 24);
    this.h = new Islet.Spring(282, 240, 24);
    this.shown = new Islet.Spring(1, 300, 30);
    this.drawn = '';
    for (var i = 0; i < BARS; i++) this.levels.push(0.12);

    this.canvas.innerHTML = hyprMarkup(this.track) + eclipseMarkup(this.track);
    this.hy = this.canvas.querySelector('[data-hy]');
    this.ec = this.canvas.querySelector('[data-ec]');
    this.hyPath = this.hy.querySelector('.hy-shape path');
    this.hyFrost = this.hy.querySelector('.hy-frost');
    this.hyBar = this.hy.querySelector('.hy-bar');
    this.hyDash = this.hy.querySelector('[data-hy-dash]');
    this.card = this.ec.querySelector('[data-ec-card]');

    var arts = this.canvas.querySelectorAll('[data-art]');
    for (var a = 0; a < arts.length; a++) arts[a].style.backgroundImage = this.track.art;

    this.bind();
    this.setSection('player');
    this.setCard(true);
    this.writeStatus();
    this.writeVolume();
    this.writeStats();
    this.writeTimer();
    this.writeClock();
    this.setLook(root.getAttribute('data-looks') || 'hypr');
  }

  Looks.prototype.each = function (selector, fn) {
    var nodes = this.canvas.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) fn(nodes[i]);
  };

  Looks.prototype.text = function (selector, value) {
    this.each(selector, function (node) { if (node.textContent !== value) node.textContent = value; });
  };

  Looks.prototype.bind = function () {
    var self = this;

    this.root.addEventListener('click', function (e) {
      var target = e.target.closest('button, .look-stage');
      if (!target || !self.root.contains(target)) return;
      if (target.hasAttribute('data-look')) return self.setLook(target.getAttribute('data-look'));
      if (target.hasAttribute('data-palette')) return self.setPalette(target.getAttribute('data-palette'));
      if (target.hasAttribute('data-glass')) return self.setGlass(!self.glass);
      if (target.hasAttribute('data-hy-open')) return self.setOpen(true);
      if (target.hasAttribute('data-sec')) return self.pickSection(target.getAttribute('data-sec'), target.hasAttribute('data-rail'));
      if (target.hasAttribute('data-media')) return self.media(target.getAttribute('data-media'));
      if (target.hasAttribute('data-timer')) return self.timerAct(target.getAttribute('data-timer'));
      if (target.hasAttribute('data-status')) {
        self.status = (self.status + 1) % STATUS.length;
        return self.writeStatus();
      }
      if (target.hasAttribute('data-volume')) {
        self.muted = !self.muted;
        return self.writeVolume();
      }
      if (target === self.stage && !e.target.closest('.hy-dash, .ec-bar, .ec-card, .look-mid')) {
        if (self.look === 'hypr') self.setOpen(!self.open);
        if (self.look === 'eclipse') self.setCard(false);
      }
    });

    this.canvas.querySelector('[data-volume]').addEventListener('wheel', function (e) {
      e.preventDefault();
      self.muted = false;
      self.volume = Math.min(100, Math.max(0, self.volume + (e.deltaY < 0 ? 5 : -5)));
      self.writeVolume();
    }, { passive: false });

    if (window.ResizeObserver) {
      this.sizeWatch = new ResizeObserver(function () { self.fit(); });
      this.sizeWatch.observe(this.root);
    }
    if (window.IntersectionObserver) {
      this.viewWatch = new IntersectionObserver(function (entries) {
        self.visible = entries[entries.length - 1].isIntersecting;
      });
      this.viewWatch.observe(this.stage);
    }
  };

  Looks.prototype.setLook = function (look) {
    if (look !== 'midnight' && look !== 'eclipse') look = 'hypr';
    this.look = look;
    var picks = this.root.querySelectorAll('[data-look]');
    for (var i = 0; i < picks.length; i++) {
      picks[i].setAttribute('aria-pressed', picks[i].getAttribute('data-look') === look ? 'true' : 'false');
    }
    this.mid.hidden = look !== 'midnight';
    this.canvas.hidden = look === 'midnight';
    this.hy.hidden = look !== 'hypr';
    this.ec.hidden = look !== 'eclipse';
    this.canvas.setAttribute('data-style', look);
    if (this.colours) this.colours.hidden = look === 'midnight';
    this.applyPalette();
    this.fit();
  };

  Looks.prototype.setPalette = function (name) {
    this.palette = PALETTES[name] ? name : 'default';
    var chips = this.root.querySelectorAll('[data-palette]');
    for (var i = 0; i < chips.length; i++) {
      chips[i].setAttribute('aria-pressed', chips[i].getAttribute('data-palette') === this.palette ? 'true' : 'false');
    }
    this.applyPalette();
  };

  Looks.prototype.setGlass = function (on) {
    this.glass = !!on;
    this.stage.classList.toggle('is-glass', this.glass);
    if (this.glassPick) this.glassPick.setAttribute('aria-pressed', this.glass ? 'true' : 'false');
  };

  Looks.prototype.applyPalette = function () {
    var colours = PALETTES[this.palette];
    for (var i = 0; i < SLOTS.length; i++) {
      if (colours) this.canvas.style.setProperty(SLOTS[i], colours[i]);
      else this.canvas.style.removeProperty(SLOTS[i]);
    }
  };

  Looks.prototype.fit = function () {
    var width = this.stage.clientWidth;
    if (!width) return;
    var hypr = this.look === 'hypr';
    this.compact = width < COMPACT_BELOW[hypr ? 'hypr' : 'eclipse'];
    var design = this.compact ? NARROW : WIDE[hypr ? 'hypr' : 'eclipse'];
    this.scale = Math.min(width / design, this.compact ? 1.15 : 1);
    this.canvas.toggleAttribute('data-compact', this.compact);
    this.canvas.style.width = (width / this.scale) + 'px';
    this.canvas.style.transform = 'scale(' + this.scale + ')';

    var need = 300;
    if (this.look !== 'midnight') need = NEEDS[this.compact ? 'compact' : 'wide'][hypr ? 'hypr' : 'eclipse'] * this.scale;
    this.stage.style.height = Math.round(Math.max(Math.min(width, 1200) * STAGE_RATIO, need)) + 'px';
    this.setOpen(this.open, true);
  };

  Looks.prototype.setOpen = function (open, snap) {
    this.open = open;
    var dash = this.compact ? [NARROW - 4, 546] : [780, 282];
    this.w.target = open ? dash[0] : this.hyBar.offsetWidth + 40;
    this.h.target = open ? dash[1] : 30;
    this.shown.target = open ? 1 : 0;
    this.hy.classList.toggle('is-open', open);
    this.hyBar.tabIndex = open ? -1 : 0;
    this.each('.hy-dash button', function (node) { node.tabIndex = open ? 0 : -1; });
    if (snap || reducedMotion) {
      this.w.snap();
      this.h.snap();
      this.shown.snap();
    }
    this.drawn = '';
  };

  Looks.prototype.drawHypr = function (dt) {
    if (this.w.atRest() && this.h.atRest() && this.shown.atRest() && this.drawn) return;
    this.w.step(dt);
    this.h.step(dt);
    this.shown.step(dt);
    var w = Math.max(this.w.value, 60);
    var h = Math.max(this.h.value, 20);
    var t = Math.min(Math.max(this.shown.value, 0), 1);
    var key = w.toFixed(1) + ',' + h.toFixed(1) + ',' + t.toFixed(3);
    if (key === this.drawn) return;
    this.drawn = key;
    var top = 6 + 4 * t;
    var bottom = 10 + 14 * t;
    this.hyPath.setAttribute('d', Islet.notchPath(w, h, top, bottom));
    this.hyPath.setAttribute('transform', 'translate(' + (-w / 2).toFixed(2) + ' 0)');
    var frost = this.hyFrost.style;
    frost.width = (w - 2 * top).toFixed(2) + 'px';
    frost.height = h.toFixed(2) + 'px';
    frost.left = (top - w / 2).toFixed(2) + 'px';
    frost.borderRadius = '0 0 ' + bottom.toFixed(2) + 'px ' + bottom.toFixed(2) + 'px';
    this.hyBar.style.opacity = Math.max(0, 1 - t * 2.5).toFixed(3);
    this.hyDash.style.opacity = Math.max(0, t * 1.6 - 0.6).toFixed(3);
    this.hyDash.style.transform = 'scale(' + (0.94 + 0.06 * t).toFixed(4) + ')';
  };

  Looks.prototype.pickSection = function (name, fromRail) {
    if (!fromRail && this.cardOpen && this.section === name) return this.setCard(false);
    this.setSection(name);
    this.setCard(true);
  };

  Looks.prototype.setSection = function (name) {
    this.section = name;
    this.each('[data-page]', function (page) { page.hidden = page.getAttribute('data-page') !== name; });
    this.markSections();
  };

  Looks.prototype.setCard = function (open) {
    this.cardOpen = open;
    this.card.classList.toggle('is-open', open);
    this.each('.ec-card button', function (node) { node.tabIndex = open ? 0 : -1; });
    this.markSections();
  };

  Looks.prototype.markSections = function () {
    var self = this;
    this.each('.ec-sec, .ec-rail-btn', function (node) {
      var on = node.getAttribute('data-sec') === self.section && (self.cardOpen || node.hasAttribute('data-rail'));
      node.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  };

  Looks.prototype.media = function (name) {
    var now = Islet.sound.now();
    if (now.on) {
      var host = document.querySelector('[data-island]');
      if (host && host.islet) host.islet.act(name);
      return;
    }
    if (name === 'toggle') this.playing = !this.playing;
    else this.position = this.track.start || 0;
  };

  Looks.prototype.timerAct = function (name) {
    var timer = this.timer;
    if (name === 'toggle') {
      if (timer.left <= 0) timer.left = timer.minutes * 60;
      timer.running = !timer.running;
    } else if (name === 'reset') {
      timer.running = false;
      timer.left = timer.minutes * 60;
    } else if (!timer.running) {
      timer.minutes = Math.min(90, Math.max(5, timer.minutes + (name === 'more' ? 5 : -5)));
      timer.left = timer.minutes * 60;
    }
    this.writeTimer();
  };

  Looks.prototype.writeTimer = function () {
    var timer = this.timer;
    var text = mmss(timer.left);
    var started = timer.running || timer.left < timer.minutes * 60;
    this.text('[data-timer-text]', text);
    this.text('[data-timer-short]', text);
    this.each('[data-timer-part]', function (node) { node.hidden = !started; });
    this.each('[data-timer="toggle"]', function (node) {
      var glyph = timer.running ? ICON.pause : ICON.play;
      if (node.innerHTML !== glyph) node.innerHTML = glyph;
    });
    this.each('[data-timer="less"], [data-timer="more"]', function (node) { node.disabled = timer.running; });
    if (this.look === 'hypr' && !this.open) this.setOpen(false);
  };

  Looks.prototype.writeStatus = function () {
    var status = STATUS[this.status];
    this.text('[data-status-long]', status[0]);
    this.text('[data-status-short]', status[1]);
    this.each('.lk-dot', function (node) { node.className = 'lk-dot' + (status[2] ? ' is-' + status[2] : ''); });
  };

  Looks.prototype.writeVolume = function () {
    var muted = this.muted;
    this.text('[data-volume-text]', muted ? 'muted' : this.volume + '%');
    this.each('[data-volume-glyph]', function (node) { node.innerHTML = muted ? ICON.muted : ICON.volume; });
  };

  Looks.prototype.writeStats = function () {
    var stats = this.stats;
    var pad = function (n) { return (n < 10 ? '  ' : n < 100 ? ' ' : '') + n + '%'; };
    var speed = function (k) { return k >= 1000 ? (k / 1000).toFixed(1) + 'M' : k + 'K'; };
    this.text('[data-cpu-pad]', pad(stats.cpu));
    this.text('[data-ram-pad]', pad(stats.ram));
    this.text('[data-cpu]', stats.cpu + '%');
    this.text('[data-ram]', stats.ram + '%');
    this.text('[data-up]', speed(stats.up));
    this.text('[data-down]', speed(stats.down));
    this.text('[data-up-long]', speed(stats.up) + '/s');
    this.text('[data-down-long]', speed(stats.down) + '/s');
    this.each('[data-cpu-fill]', function (node) { node.style.transform = 'scaleX(' + stats.cpu / 100 + ')'; });
    this.each('[data-ram-fill]', function (node) { node.style.transform = 'scaleX(' + stats.ram / 100 + ')'; });
  };

  Looks.prototype.writeClock = function () {
    var now = new Date();
    var c = clock(now);
    this.text('[data-clock-lower]', c.time + ' ' + c.half);
    this.text('[data-clock-upper]', c.time + ' ' + c.half.toUpperCase());
    this.text('[data-clock-time]', c.time);
    this.text('[data-clock-date]', c.half + ' • ' + fmtDate.format(now).toLowerCase());
    this.text('[data-month-lower]', fmtMonthYear.format(now).toLowerCase());
    this.text('[data-month]', fmtMonthYear.format(now));
    this.text('[data-weekday]', fmtWeekday.format(now));
    this.text('[data-daynumber]', String(now.getDate()));
  };

  Looks.prototype.writeMedia = function (playing, position) {
    var length = this.track.length;
    var glyph = playing ? ICON.pause : ICON.play;
    this.each('[data-media="toggle"]', function (node) { if (node.innerHTML !== glyph) node.innerHTML = glyph; });
    this.each('[data-play-glyph]', function (node) {
      var mark = playing ? ICON.play : ICON.pause;
      if (node.innerHTML !== mark) node.innerHTML = mark;
    });
    this.text('[data-elapsed]', mmss(position));
    this.text('[data-total]', mmss(length));
    this.text('[data-progress-text]', mmss(position) + ' / ' + mmss(length));
    this.each('[data-progress]', function (node) { node.style.transform = 'scaleX(' + Math.min(position / length, 1).toFixed(4) + ')'; });
  };

  Looks.prototype.moveBars = function (dt, playing, real) {
    this.phase += dt;
    var bars = this.levels;
    for (var i = 0; i < BARS; i++) {
      var target = 0.12;
      if (playing && !reducedMotion) {
        if (real) {
          var at = i / (BARS - 1) * 3;
          var low = Math.floor(at);
          var high = Math.min(low + 1, 3);
          var mixed = real[low] + (real[high] - real[low]) * (at - low);
          target = mixed * (0.72 + 0.28 * Math.sin(this.phase * (5 + i * 0.7) + i * 1.9));
        } else {
          var beat = Math.pow(Math.max(0, Math.sin(this.phase * 6.2 - i * 0.22)), 3);
          target = 0.2 + 0.34 * (0.5 + 0.5 * Math.sin(this.phase * (2.1 + i * 0.43) + i * 1.7)) +
            0.4 * beat * (1 - i / (BARS * 1.4));
        }
      } else if (playing) {
        target = 0.3 + 0.25 * Math.sin(i * 1.3);
      }
      target = Math.min(Math.max(target, 0.08), 1);
      bars[i] += (target - bars[i]) * Math.min(1, dt * (target > bars[i] ? 22 : 9));
    }

    this.each(this.look === 'hypr' ? '.hy [data-bars]' : '.ec [data-bars]', function (group) {
      var count = group.children.length;
      for (var b = 0; b < count; b++) {
        var level = count === BARS ? bars[b] : (bars[b * 3] + bars[b * 3 + 1] + bars[b * 3 + 2]) / 3;
        group.children[b].style.transform = 'scaleY(' + level.toFixed(3) + ')';
      }
    });
  };

  Looks.prototype.tick = function (dt) {
    if (!this.visible || this.look === 'midnight') return;

    var now = Islet.sound.now();
    var playing = now.on ? now.playing : this.playing;
    if (!now.on && playing) {
      this.position += dt;
      if (this.position >= this.track.length) this.position = this.track.start || 0;
    }
    var position = now.on ? now.position : this.position;
    if (now.on) this.position = position;

    this.moveBars(dt, playing, now.on && now.playing ? now.levels : null);
    if (this.look === 'hypr') this.drawHypr(dt);

    this.second += dt;
    if (this.second < 0.25) return;
    var passed = this.second;
    this.second = 0;

    this.writeMedia(playing, position);
    this.writeClock();

    if (this.timer.running) {
      this.timer.left = Math.max(0, this.timer.left - passed);
      if (this.timer.left === 0) this.timer.running = false;
      this.writeTimer();
    }

    this.statsAge += passed;
    if (this.statsAge >= 2) {
      this.statsAge = 0;
      var stats = this.stats;
      stats.cpu = Math.round(Math.min(38, Math.max(3, stats.cpu + (Math.random() - 0.5) * 9)));
      stats.ram = Math.round(Math.min(56, Math.max(44, stats.ram + (Math.random() - 0.5) * 2)));
      stats.up = Math.round(Math.max(0, Math.random() * 14 - 6));
      stats.down = Math.round(12 + Math.random() * 180);
      this.writeStats();
    }
  };

  Looks.prototype.destroy = function () {
    if (this.sizeWatch) this.sizeWatch.disconnect();
    if (this.viewWatch) this.viewWatch.disconnect();
    this.root.looks = null;
  };

  var mounted = [];
  var ticker = 0;

  function tickAll() {
    var last = performance.now();
    ticker = setInterval(function () {
      var now = performance.now();
      var dt = Math.min((now - last) / 1000, 0.25);
      last = now;
      for (var i = mounted.length - 1; i >= 0; i--) {
        if (!document.body.contains(mounted[i].root)) {
          mounted[i].destroy();
          mounted.splice(i, 1);
        } else if (!document.hidden) {
          mounted[i].tick(dt);
        }
      }
      if (!mounted.length) {
        clearInterval(ticker);
        ticker = 0;
      }
    }, 33);
  }

  function mount() {
    var roots = document.querySelectorAll('[data-looks]');
    for (var i = 0; i < roots.length; i++) {
      if (roots[i].looks) continue;
      roots[i].looks = new Looks(roots[i]);
      mounted.push(roots[i].looks);
    }
    if (mounted.length && !ticker) tickAll();
  }

  window.IsletLooks = { mount: mount };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
