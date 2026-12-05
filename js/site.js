(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function start() {
    glidingNav();
    wallpapers();
    musicPlayer();
    sizePicker();
    liveBars();
    todayGlyphs();
    taskbarClock();
    revealOnScroll();
  }

  function glidingNav() {
    var pill = document.querySelector('.nav-pill');
    if (!pill) return;

    var highlight = pill.querySelector('.nav-hl');
    var links = pill.querySelectorAll('a');
    var current = pill.querySelector('[aria-current="page"]');
    if (!highlight) return;

    var moveTo = function (link) {
      if (!link) {
        highlight.style.clipPath = 'inset(0 100% 0 0 round 16px)';
        return;
      }
      var left = link.offsetLeft - highlight.offsetLeft;
      var right = highlight.offsetWidth - left - link.offsetWidth;
      highlight.style.clipPath = 'inset(0 ' + right + 'px 0 ' + left + 'px round 16px)';
    };

    moveTo(current);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { highlight.classList.add('is-live'); });
    });

    for (var i = 0; i < links.length; i++) {
      (function (link) {
        link.addEventListener('mouseenter', function () { moveTo(link); });
        link.addEventListener('focus', function () { moveTo(link); });
      })(links[i]);
    }
    pill.addEventListener('mouseleave', function () { moveTo(current); });
    pill.addEventListener('focusout', function (e) {
      if (!pill.contains(e.relatedTarget)) moveTo(current);
    });
    window.addEventListener('resize', function () { moveTo(current); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { moveTo(current); });
    }
  }

  var STARS = [[70, 60, 2], [190, 150, 1.5], [270, 44, 1.5], [330, 196, 2], [470, 240, 1.5], [640, 232, 1.5],
    [770, 64, 2], [820, 180, 1.5], [900, 36, 1.5], [960, 130, 2], [1020, 220, 1.5], [150, 232, 1.5]];

  function wallMarkup() {
    var stars = '';
    for (var i = 0; i < STARS.length; i++) {
      stars += '<circle cx="' + STARS[i][0] + '" cy="' + STARS[i][1] + '" r="' + STARS[i][2] + '"/>';
    }
    return '<svg class="wall" viewBox="0 0 1064 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' +
      '<rect class="wall-sky" width="1064" height="520"/>' +
      '<g class="wall-stars">' + stars + '</g>' +
      '<rect class="wall-band" y="212" width="1064" height="62"/>' +
      '<rect class="wall-band2" y="272" width="1064" height="62"/>' +
      '<g class="wall-sunx"><circle class="wall-sun" cx="830" cy="332" r="36"/></g>' +
      '<g class="wall-cloudx-a"><g class="wall-cloud wall-cloud--a"><rect x="96" y="124" width="124" height="22" rx="11"/><rect x="128" y="108" width="62" height="22" rx="11"/></g></g>' +
      '<g class="wall-cloudx-b"><g class="wall-cloud wall-cloud--b"><rect x="884" y="76" width="104" height="20" rx="10"/><rect x="908" y="62" width="52" height="20" rx="10"/></g></g>' +
      '<g class="wall-cloud wall-cloud--c"><rect x="430" y="232" width="84" height="16" rx="8"/><rect x="452" y="221" width="40" height="16" rx="8"/></g>' +
      '<rect class="wall-sea" y="332" width="1064" height="188"/>' +
      '<g class="wall-sunx wall-glint"><rect x="800" y="346" width="60" height="4" rx="2"/><rect x="812" y="358" width="36" height="4" rx="2"/><rect x="821" y="370" width="18" height="4" rx="2"/></g>' +
      '<g class="wall-landx">' +
        '<ellipse class="wall-shade" cx="942" cy="337" rx="92" ry="5"/>' +
        '<rect class="wall-land" x="931" y="258" width="8" height="32"/>' +
        '<circle class="wall-light" cx="935" cy="258" r="4"/>' +
        '<path class="wall-land" d="M850 332C880 332 898 286 936 286C968 286 980 318 1006 322C1018 324 1024 332 1034 332Z"/>' +
      '</g>' +
    '</svg>';
  }

  function wallpapers() {
    var screens = document.querySelectorAll('.screen, .stage');
    for (var i = 0; i < screens.length; i++) {
      var screen = screens[i];
      if (!screen.hasAttribute('data-wall')) screen.setAttribute('data-wall', 'lagoon');
      screen.insertAdjacentHTML('afterbegin', wallMarkup());
    }
  }

  var TRACK_WALLS = ['dusk', 'sunset', 'lagoon'];

  function musicPlayer() {
    var player = document.querySelector('[data-player]');
    if (!player) return;
    var host = player.closest('[data-island]');
    var rows = player.querySelectorAll('[data-track]');
    var tracks = (window.Islet && window.Islet.tracks) || [];
    var covers = document.querySelectorAll('[data-cover]');

    for (var i = 0; i < rows.length; i++) {
      (function (row) {
        var index = +row.getAttribute('data-track');
        var art = row.querySelector('.player-art');
        if (art && tracks[index]) art.style.backgroundImage = tracks[index].art;

        var length = row.querySelector('.player-len');
        if (length) length.insertAdjacentHTML('beforebegin', '<span class="player-bars" data-bars><i></i><i></i><i></i><i></i></span>');

        row.addEventListener('click', function () {
          if (host && host.islet) host.islet.setTrack(index);
        });
      })(rows[i]);
    }

    var show = function (track) {
      for (var r = 0; r < rows.length; r++) {
        rows[r].setAttribute('aria-current', +rows[r].getAttribute('data-track') === track ? 'true' : 'false');
      }
      if (host && TRACK_WALLS[track]) host.setAttribute('data-wall', TRACK_WALLS[track]);
      for (var c = 0; c < covers.length; c++) {
        if (tracks[track]) covers[c].style.backgroundImage = tracks[track].art;
      }
    };

    if (host) {
      host.addEventListener('islet:change', function (e) { show(e.detail.track); });
      if (host.islet) show(host.islet.track);
    }
  }

  function sizePicker() {
    var picker = document.querySelector('[data-sizes]');
    if (!picker) return;
    var host = document.querySelector(picker.getAttribute('data-sizes'));
    var buttons = picker.querySelectorAll('[data-size]');
    if (!host || !host.islet) return;

    var show = function (state) {
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].setAttribute('aria-pressed', buttons[i].getAttribute('data-size') === state ? 'true' : 'false');
      }
    };

    for (var i = 0; i < buttons.length; i++) {
      (function (button) {
        var go = function () {
          var state = button.getAttribute('data-size');
          if (host.islet.state !== state) host.islet.setState(state);
        };
        button.addEventListener('mouseenter', go);
        button.addEventListener('focus', go);
        button.addEventListener('click', go);
      })(buttons[i]);
    }

    host.addEventListener('islet:state', function (e) { show(e.detail.state); });
    show(host.islet.state);
  }

  function liveBars() {
    var groups = document.querySelectorAll('[data-bars]');
    if (!groups.length) return;
    var fallback = document.querySelector('[data-island][data-attract]') || document.querySelector('[data-island]');
    var items = [];
    for (var i = 0; i < groups.length; i++) {
      var host = groups[i].closest('[data-island]') || fallback;
      if (host) items.push({ host: host, bars: groups[i].children });
    }
    if (!items.length) return;

    var draw = function () {
      if (document.hidden) return;
      for (var g = 0; g < items.length; g++) {
        var islet = items[g].host.islet;
        if (!islet) continue;
        for (var b = 0; b < items[g].bars.length; b++) {
          items[g].bars[b].style.transform = 'scaleY(' + (0.2 + 0.8 * (islet.levels[b] || 0)).toFixed(3) + ')';
        }
      }
    };
    draw();
    setInterval(draw, 33);
  }

  function todayGlyphs() {
    var days = document.querySelectorAll('[data-today]');
    for (var i = 0; i < days.length; i++) days[i].textContent = new Date().getDate();
  }

  function taskbarClock() {
    var clocks = document.querySelectorAll('[data-clock]');
    if (!clocks.length) return;
    var time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
    var date = new Intl.DateTimeFormat('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' });
    var tick = function () {
      var now = new Date();
      for (var i = 0; i < clocks.length; i++) {
        clocks[i].innerHTML = time.format(now) + '<br>' + date.format(now);
      }
    };
    tick();
    setInterval(tick, 15000);
  }

  function revealOnScroll() {
    if (reducedMotion || !window.IntersectionObserver) return;

    var targets = document.querySelectorAll(
      '.split-head, .rows > *, .spec > div, .feature-text, .feature-row .stage-frame, .faq, .cta');
    var fold = window.innerHeight;
    var hidden = [];
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i];
      if (el.closest('.enter')) continue;
      if (el.getBoundingClientRect().top < fold) continue;

      var order = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--d', Math.min(order, 5) * 60 + 'ms');
      el.classList.add('reveal');
      hidden.push(el);
    }
    if (!hidden.length) return;

    var observer = new IntersectionObserver(function (entries) {
      for (var e = 0; e < entries.length; e++) {
        var entry = entries[e];
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px' });

    for (var h = 0; h < hidden.length; h++) observer.observe(hidden[h]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
