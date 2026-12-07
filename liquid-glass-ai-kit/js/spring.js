/* ==========================================================================
   Liquid Glass — a tiny spring
   Damping ratio + response, Apple's two designer-friendly numbers.
   Mass is fixed at 1, so stiffness = omega^2 and damping = 2 * ratio * omega.
   ========================================================================== */
(function (global) {
  "use strict";

  function createSpring(initial, options) {
    var opts = options || {};
    var response = Math.max(0.08, opts.response || 0.35);
    var ratio = opts.damping == null ? 1 : Math.max(0.05, opts.damping);
    var omega = (2 * Math.PI) / response;
    var stiffness = omega * omega;
    var damping = 2 * ratio * omega;

    var value = Number(initial) || 0;
    var target = value;
    var velocity = opts.velocity || 0;
    var raf = null;
    var lastTime = 0;
    var listeners = [];

    function notify() {
      for (var i = 0; i < listeners.length; i++) listeners[i](value, velocity);
    }

    function step(now) {
      if (!lastTime) lastTime = now;
      var dt = Math.min((now - lastTime) / 1000, 1 / 30);
      lastTime = now;

      // Fixed sub-steps keep the integration stable at any refresh rate.
      var steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      var h = dt / steps;
      for (var i = 0; i < steps; i++) {
        var accel = -stiffness * (value - target) - damping * velocity;
        velocity += accel * h;
        value += velocity * h;
      }

      if (Math.abs(velocity) < 0.01 && Math.abs(value - target) < 0.01) {
        value = target;
        velocity = 0;
        raf = null;
        notify();
        return;
      }

      notify();
      raf = requestAnimationFrame(step);
    }

    function start() {
      if (raf) return;
      lastTime = 0;
      raf = requestAnimationFrame(step);
    }

    return {
      get value() {
        return value;
      },
      get velocity() {
        return velocity;
      },
      get target() {
        return target;
      },
      onChange: function (fn) {
        listeners.push(fn);
        return function () {
          var i = listeners.indexOf(fn);
          if (i > -1) listeners.splice(i, 1);
        };
      },
      set: function (next) {
        value = Number(next) || 0;
        target = value;
        velocity = 0;
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        notify();
      },
      to: function (next, toOptions) {
        var o = toOptions || {};
        target = Number(next) || 0;
        if (o.velocity != null) velocity = Number(o.velocity) || 0;
        if (o.immediate) {
          value = target;
          velocity = 0;
          if (raf) cancelAnimationFrame(raf);
          raf = null;
          notify();
          return;
        }
        start();
      },
      stop: function () {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
      }
    };
  }

  global.LG = global.LG || {};
  global.LG.spring = createSpring;
})(window);
