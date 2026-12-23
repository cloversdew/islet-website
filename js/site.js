(function () {
  'use strict';

  var root = document.documentElement;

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
          if (host.islet && host.islet.state !== state) host.islet.setState(state);
        };
        button.addEventListener('mouseenter', go);
        button.addEventListener('focus', go);
        button.addEventListener('click', go);
      })(buttons[i]);
    }

    host.addEventListener('islet:state', function (e) { show(e.detail.state); });
    show(host.islet.state);
  }

  function calmOnPhones() {
    var hero = document.querySelector('.desk.full');
    if (hero && hero.islet && window.matchMedia('(max-width: 1100px)').matches) hero.islet.stopAttract();
  }

  function showSound(on) {
    var buttons = document.querySelectorAll('[data-sound]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      buttons[i].lastElementChild.textContent = on ? 'Turn sound off' : 'Play with sound';
    }
  }

  function soundButtons() {
    var sound = window.Islet && window.Islet.sound;
    if (!sound) return;
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-sound]')) sound.toggle();
    });
    document.addEventListener('islet:sound', function (e) { showSound(e.detail.on); });
  }

  function recall(key) {
    try { return window.sessionStorage.getItem(key); } catch (e) { return null; }
  }

  function keep(key, value) {
    try { window.sessionStorage.setItem(key, value); } catch (e) {}
  }

  function autoplay() {
    var sound = window.Islet && window.Islet.sound;
    if (!sound || recall('islet-sound') === 'off') return;
    var at = parseFloat(recall('islet-sound-at')) || 0;
    var armed = false;

    function onFirst(e) {
      disarm();
      var target = e.target;
      if (target && target.closest && target.closest('[data-sound], [data-act]')) return;
      if (!sound.isOn()) sound.start(at);
    }

    function arm() {
      if (armed) return;
      armed = true;
      document.addEventListener('click', onFirst, true);
      document.addEventListener('keydown', onFirst, true);
    }

    function disarm() {
      armed = false;
      document.removeEventListener('click', onFirst, true);
      document.removeEventListener('keydown', onFirst, true);
    }

    document.addEventListener('islet:sound', function (e) {
      if (e.detail.blocked) {
        arm();
        return;
      }
      disarm();
      keep('islet-sound', e.detail.on ? 'on' : 'off');
    });

    window.addEventListener('pagehide', function () {
      if (sound.isOn()) keep('islet-sound-at', String(sound.time()));
    });

    sound.start(at);
  }

  function startPage() {
    calmOnPhones();
    sizePicker();
    if (window.IsletLooks) window.IsletLooks.mount();
    if (window.Islet && window.Islet.sound) showSound(window.Islet.sound.isOn());
  }

  var pages = {};
  var here = pageKey(location.pathname);

  function pageKey(pathname) {
    return pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  }

  function pageLink(link) {
    if (link.origin !== location.origin || link.hasAttribute('download') || link.target) return false;
    return /\.html$/.test(link.pathname) || !/\.[a-z0-9]+$/i.test(link.pathname);
  }

  function load(url) {
    var key = pageKey(url.pathname);
    if (!pages[key]) {
      pages[key] = fetch(url.pathname).then(function (response) {
        if (!response.ok) throw new Error('page');
        return response.text().then(function (html) {
          return { html: html, path: new URL(response.url).pathname };
        });
      });
      pages[key].catch(function () { delete pages[key]; });
    }
    return pages[key];
  }

  function assets(doc) {
    var nodes = doc.querySelectorAll('link[rel="stylesheet"], script[src]');
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      var ref = nodes[i].getAttribute('href') || nodes[i].getAttribute('src');
      if (/^(css|js)\//.test(ref)) list.push(ref);
    }
    return list.join(' ');
  }

  function show(page, url, push) {
    var next = new DOMParser().parseFromString(page.html, 'text/html');
    if (!next.body || !next.body.children.length) throw new Error('page');
    if (assets(next) !== assets(document)) throw new Error('page');

    window.Islet.unmountAll();
    root.classList.remove('first');
    document.title = next.title;
    document.body.innerHTML = next.body.innerHTML;
    here = pageKey(page.path);
    if (push) history.pushState(null, '', page.path + url.hash);
    window.Islet.mountAll();
    startPage();

    var mark = url.hash.length > 1 && document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (mark) mark.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  function go(url, push) {
    load(url).then(function (page) {
      show(page, url, push);
    }).catch(function () {
      location.href = url.href;
    });
  }

  function router() {
    if (!window.fetch || !window.DOMParser || !window.history || !history.pushState || !window.Islet || !window.Islet.unmountAll) return;

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var link = e.target.closest && e.target.closest('a[href]');
      if (!link || !pageLink(link)) return;
      if (pageKey(link.pathname) === here && link.hash) return;
      e.preventDefault();
      go(new URL(link.href), true);
    });

    document.addEventListener('pointerover', function (e) {
      var link = e.target.closest && e.target.closest('a[href]');
      if (link && pageLink(link) && pageKey(link.pathname) !== here) load(new URL(link.href)).catch(function () {});
    });

    window.addEventListener('popstate', function () {
      if (pageKey(location.pathname) === here) return;
      go(new URL(location.href), false);
    });
  }

  function start() {
    startPage();
    soundButtons();
    autoplay();
    router();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
