(function () {
  'use strict';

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

  function calmOnPhones() {
    var hero = document.querySelector('.desk.full');
    if (hero && hero.islet && window.matchMedia('(max-width: 700px)').matches) hero.islet.stopAttract();
  }

  function start() {
    calmOnPhones();
    sizePicker();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
