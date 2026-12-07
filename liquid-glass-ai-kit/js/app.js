/* ==========================================================================
   Liquid Glass — interactions
   Pure DOM. No dependencies. Everything degrades gracefully.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $all(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function readPref(key, fallback) {
    try {
      var v = localStorage.getItem("lg:" + key);
      return v == null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function writePref(key, value) {
    try {
      localStorage.setItem("lg:" + key, String(value));
    } catch (e) {
      /* private mode / file:// — preferences simply won't persist */
    }
  }

  var finePointer =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reduceQuery =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");

  var prefs = {
    theme: root.dataset.theme === "light" ? "light" : "dark",
    glass: root.dataset.glass || "clear",
    blur: parseFloat(root.style.getPropertyValue("--glass-blur")) || 18,
    motion: !root.classList.contains("reduced-motion"),
    lens: readPref("lens", "on") !== "off",
    haptics: readPref("haptics", "on") !== "off",
    chroma: parseFloat(readPref("chroma", "20"))
  };

  if (!isFinite(prefs.chroma)) prefs.chroma = 20;

  function motionOff() {
    return root.classList.contains("reduced-motion");
  }

  function haptic(pattern) {
    if (!prefs.haptics) return;
    if (navigator.vibrate) {
      try {
        navigator.vibrate(pattern || 8);
      } catch (e) {
        /* unsupported */
      }
    }
  }

  function scrollToId(selector) {
    var target = $(selector);
    if (!target) return;
    try {
      target.scrollIntoView({
        behavior: motionOff() ? "auto" : "smooth",
        block: "start"
      });
    } catch (e) {
      target.scrollIntoView();
    }
  }

  function flash(el) {
    if (!el) return;
    el.classList.remove("is-flash");
    void el.offsetWidth;
    el.classList.add("is-flash");
    setTimeout(function () {
      el.classList.remove("is-flash");
    }, 1400);
  }

  /* ======================================================================
     Toasts — one system for every component
     ====================================================================== */
  var TOAST_ICONS = {
    info:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    bell:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 9a6 6 0 1 0-12 0c0 7-2 7-2 7h16s-2 0-2-7"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>'
  };

  function showToast(options) {
    var opts = options || {};
    var stack = $("#toastStack");
    if (!stack) return;

    while (stack.children.length >= 3) {
      stack.removeChild(stack.lastElementChild);
    }

    var el = document.createElement("div");
    el.className = "toast glass glass--refract" + (opts.tone === "success" ? " toast--success" : "");
    el.innerHTML =
      '<span class="toast__icon">' +
      (opts.tone === "success" ? TOAST_ICONS.check : opts.icon === "bell" ? TOAST_ICONS.bell : TOAST_ICONS.info) +
      "</span>" +
      '<div class="toast__text"><b></b><p></p></div>' +
      '<button class="toast__close" type="button" aria-label="关闭通知">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>' +
      "</button>" +
      '<span class="toast__progress" aria-hidden="true"></span>';

    $(".toast__text b", el).textContent = opts.title || "Done";
    $(".toast__text p", el).textContent = opts.message || "";
    stack.insertBefore(el, stack.firstChild);

    var timer = null;
    var closed = false;

    function dismiss() {
      if (closed) return;
      closed = true;
      if (timer) clearTimeout(timer);
      el.classList.remove("is-in");
      el.classList.add("is-out");
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 500);
    }

    $(".toast__close", el).addEventListener("click", function (e) {
      e.stopPropagation();
      dismiss();
    });

    el.addEventListener("click", dismiss);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        el.classList.add("is-in");
      });
    });
    timer = setTimeout(dismiss, 4400);
  }

  /* ======================================================================
     Theme
     ====================================================================== */
  var themeMeta = $("#themeColor");

  function applyTheme(theme, animate) {
    if (theme !== "light" && theme !== "dark") theme = "dark";

    function commit() {
      root.dataset.theme = theme;
      prefs.theme = theme;
      writePref("theme", theme);
      if (themeMeta) {
        themeMeta.setAttribute("content", theme === "light" ? "#f2f1ed" : "#171716");
      }
      var btn = $("#themeToggle");
      if (btn) btn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
    }

    if (animate && typeof document.startViewTransition === "function" && !motionOff()) {
      try {
        document.startViewTransition(commit);
      } catch (e) {
        commit();
      }
    } else {
      commit();
    }
  }

  applyTheme(prefs.theme, false);

  var themeToggle = $("#themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(prefs.theme === "dark" ? "light" : "dark", true);
      haptic(8);
    });
  }

  /* ======================================================================
     Glass mode — segmented control
     ====================================================================== */
  var SEG_MODES = ["clear", "tinted", "frosted"];
  var SEG_LABELS = {
    clear: "CLEAR · 清透",
    tinted: "TINTED · 着色",
    frosted: "FROSTED · 磨砂"
  };
  var segmented = $("#segmented");
  var segButtons = $all(".segmented__btn", segmented || document);
  var segDragging = false;

  function setGlassMode(mode, silent) {
    if (SEG_MODES.indexOf(mode) === -1) mode = "clear";
    var changed = prefs.glass !== mode;
    root.dataset.glass = mode;
    prefs.glass = mode;
    writePref("glass", mode);

    var index = SEG_MODES.indexOf(mode);
    if (segmented) segmented.dataset.index = String(index);
    segButtons.forEach(function (btn, i) {
      btn.setAttribute("aria-checked", i === index ? "true" : "false");
    });
    var value = $("#segValue");
    if (value) value.textContent = SEG_LABELS[mode];
    if (!silent && changed) haptic(5);
  }

  function segIndexAt(clientX) {
    if (!segmented) return 0;
    var rect = segmented.getBoundingClientRect();
    var inner = Math.max(1, rect.width - 10);
    var x = clientX - rect.left - 5;
    return clamp(Math.floor(x / (inner / 3)), 0, 2);
  }

  if (segmented) {
    segButtons.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        setGlassMode(SEG_MODES[i]);
      });
    });

    segmented.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button !== 0) return;
      segDragging = true;
      try {
        segmented.setPointerCapture(e.pointerId);
      } catch (err) {
        /* no-op */
      }
      setGlassMode(SEG_MODES[segIndexAt(e.clientX)]);
    });

    segmented.addEventListener("pointermove", function (e) {
      if (!segDragging) return;
      setGlassMode(SEG_MODES[segIndexAt(e.clientX)], true);
    });

    function endSeg() {
      segDragging = false;
    }
    segmented.addEventListener("pointerup", endSeg);
    segmented.addEventListener("pointercancel", endSeg);

    segmented.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      var current = SEG_MODES.indexOf(prefs.glass);
      var next = clamp(current + (e.key === "ArrowRight" ? 1 : -1), 0, 2);
      setGlassMode(SEG_MODES[next]);
      if (segButtons[next]) segButtons[next].focus();
    });
  }

  setGlassMode(prefs.glass, true);

  /* ======================================================================
     Blur slider
     ====================================================================== */
  var BLUR_MIN = 6;
  var BLUR_MAX = 40;
  var blurSlider = $("#blurSlider");
  var blurTrack = $("#blurTrack");
  var blurValue = $("#blurValue");
  var blurBubble = $("#blurBubble");
  var blurDragging = false;

  function setBlur(value, silent) {
    value = clamp(Math.round(value), BLUR_MIN, BLUR_MAX);
    prefs.blur = value;
    root.style.setProperty("--glass-blur", value + "px");
    var pct = ((value - BLUR_MIN) / (BLUR_MAX - BLUR_MIN)) * 100;

    if (blurSlider) blurSlider.style.setProperty("--p", pct.toFixed(3));
    if (blurValue) blurValue.textContent = value + " px";
    if (blurBubble) blurBubble.textContent = value + " px";
    if (blurTrack) {
      blurTrack.setAttribute("aria-valuenow", String(value));
      blurTrack.setAttribute("aria-valuetext", value + " 像素");
    }
    if (!silent) writePref("blur", value);
  }

  function blurAt(clientX) {
    if (!blurTrack) return prefs.blur;
    var rect = blurTrack.getBoundingClientRect();
    var ratio = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    return BLUR_MIN + ratio * (BLUR_MAX - BLUR_MIN);
  }

  if (blurTrack) {
    blurTrack.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button !== 0) return;
      e.preventDefault();
      blurDragging = true;
      try {
        blurTrack.setPointerCapture(e.pointerId);
      } catch (err) {
        /* no-op */
      }
      try {
        blurTrack.focus({ preventScroll: true });
      } catch (err) {
        blurTrack.focus();
      }
      setBlur(blurAt(e.clientX));
      blurSlider && blurSlider.classList.add("is-dragging");
    });

    blurTrack.addEventListener("pointermove", function (e) {
      if (!blurDragging) return;
      setBlur(blurAt(e.clientX), true);
    });

    function endBlurDrag() {
      if (!blurDragging) return;
      blurDragging = false;
      blurSlider && blurSlider.classList.remove("is-dragging");
      writePref("blur", prefs.blur);
      haptic(5);
    }
    blurTrack.addEventListener("pointerup", endBlurDrag);
    blurTrack.addEventListener("pointercancel", endBlurDrag);

    blurTrack.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 5 : 1;
      var next = prefs.blur;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") next += step;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next -= step;
      else if (e.key === "Home") next = BLUR_MIN;
      else if (e.key === "End") next = BLUR_MAX;
      else if (e.key === "PageUp") next += 5;
      else if (e.key === "PageDown") next -= 5;
      else return;
      e.preventDefault();
      setBlur(next);
      haptic(4);
    });

    blurTrack.addEventListener(
      "wheel",
      function (e) {
        e.preventDefault();
        setBlur(prefs.blur + (e.deltaY > 0 ? -2 : 2));
      },
      { passive: false }
    );
  }

  setBlur(prefs.blur, true);

  /* ======================================================================
     Chroma knob
     ====================================================================== */
  var knob = $("#auroraKnob");
  var knobTicks = $("#knobTicks");
  var knobValue = $("#knobValue");
  var knobStartY = 0;
  var knobStartValue = 0;
  var knobDragging = false;
  var knobLastHapticBucket = Math.floor(prefs.chroma / 10);

  if (knob && knobTicks) {
    for (var t = 0; t <= 20; t++) {
      var tick = document.createElement("span");
      tick.className = "knob__tick";
      tick.style.setProperty("--deg", (-125 + t * 12.5).toFixed(2) + "deg");
      knobTicks.appendChild(tick);
    }
  }

  function setKnob(value, silent) {
    value = clamp(Math.round(value), 0, 100);
    prefs.chroma = value;
    var angle = -125 + (value / 100) * 250;

    if (knob) {
      knob.style.setProperty("--angle", angle.toFixed(2) + "deg");
      knob.style.setProperty("--sweep", ((value / 100) * 270).toFixed(2) + "deg");
      knob.setAttribute("aria-valuenow", String(value));
      knob.setAttribute("aria-valuetext", "色度 " + value + "%");
    }
    if (knobValue) knobValue.textContent = String(value);
    root.style.setProperty("--chroma", (value / 100).toFixed(2));

    if (knobTicks) {
      var ticks = knobTicks.children;
      for (var i = 0; i < ticks.length; i++) {
        var tickValue = (i / 20) * 100;
        ticks[i].classList.toggle("is-on", tickValue <= value + 0.01 && value > 0);
      }
    }
    if (!silent) writePref("chroma", value);
  }

  if (knob) {
    knob.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button !== 0) return;
      e.preventDefault();
      knobDragging = true;
      knobStartY = e.clientY;
      knobStartValue = prefs.chroma;
      try {
        knob.setPointerCapture(e.pointerId);
      } catch (err) {
        /* no-op */
      }
      try {
        knob.focus({ preventScroll: true });
      } catch (err) {
        knob.focus();
      }
    });

    knob.addEventListener("pointermove", function (e) {
      if (!knobDragging) return;
      setKnob(knobStartValue + (knobStartY - e.clientY) * 1.1, true);
      var bucket = Math.floor(prefs.chroma / 10);
      if (bucket !== knobLastHapticBucket) {
        knobLastHapticBucket = bucket;
        haptic(4);
      }
    });

    function endKnob() {
      if (!knobDragging) return;
      knobDragging = false;
      writePref("chroma", prefs.chroma);
      haptic(6);
    }
    knob.addEventListener("pointerup", endKnob);
    knob.addEventListener("pointercancel", endKnob);

    knob.addEventListener(
      "wheel",
      function (e) {
        e.preventDefault();
        setKnob(prefs.chroma + (e.deltaY > 0 ? -3 : 3));
      },
      { passive: false }
    );

    knob.addEventListener("dblclick", function () {
      setKnob(20);
      haptic(8);
    });

    knob.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 10 : 2;
      var next = prefs.chroma;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") next += step;
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft") next -= step;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = 100;
      else return;
      e.preventDefault();
      setKnob(next);
      haptic(4);
    });
  }

  setKnob(prefs.chroma, true);

  /* ======================================================================
     Switch preferences
     ====================================================================== */
  var lensSwitch = $("#lensSwitch");
  var hapticsSwitch = $("#hapticsSwitch");
  var motionSwitch = $("#motionSwitch");

  function syncSwitch(el, on) {
    if (!el) return;
    el.setAttribute("aria-checked", on ? "true" : "false");
  }

  function setLens(on, silent) {
    if (on && !finePointer) {
      syncSwitch(lensSwitch, false);
      if (!silent) {
        showToast({
          title: "Pointer lens needs a mouse",
          message: "这块玻璃只为精确指针准备，触屏上会保持关闭。"
        });
      }
      return;
    }
    prefs.lens = !!on;
    syncSwitch(lensSwitch, prefs.lens);
    writePref("lens", prefs.lens ? "on" : "off");
    if (!prefs.lens) hideLens();
    else if (heroStage && heroStage.matches(":hover")) showLens();
    if (!silent) haptic(6);
  }

  function setHaptics(on, silent) {
    prefs.haptics = !!on;
    syncSwitch(hapticsSwitch, prefs.haptics);
    writePref("haptics", prefs.haptics ? "on" : "off");
    if (!silent && prefs.haptics) haptic(12);
  }

  function setMotion(on, silent) {
    prefs.motion = !!on;
    root.classList.toggle("reduced-motion", !prefs.motion);
    syncSwitch(motionSwitch, prefs.motion);
    writePref("motion", prefs.motion ? "on" : "off");
    if (!prefs.motion) {
      hideLens();
    } else if (!silent) {
      haptic(8);
      showToast({
        title: "Motion on",
        message: "弹簧、光斑与滚动入场已恢复。",
        tone: "success"
      });
    }
  }

  if (lensSwitch) {
    if (!finePointer) {
      lensSwitch.setAttribute("aria-disabled", "true");
      lensSwitch.setAttribute("aria-checked", "false");
      lensSwitch.setAttribute("title", "指针透镜仅在桌面鼠标设备可用");
    } else {
      syncSwitch(lensSwitch, prefs.lens);
      lensSwitch.addEventListener("click", function () {
        setLens(lensSwitch.getAttribute("aria-checked") !== "true");
      });
    }
  }

  if (hapticsSwitch) {
    syncSwitch(hapticsSwitch, prefs.haptics);
    hapticsSwitch.addEventListener("click", function () {
      setHaptics(hapticsSwitch.getAttribute("aria-checked") !== "true");
    });
  }

  if (motionSwitch) {
    syncSwitch(motionSwitch, prefs.motion);
    motionSwitch.addEventListener("click", function () {
      setMotion(motionSwitch.getAttribute("aria-checked") !== "true");
    });

    if (reduceQuery) {
      var onReduceChange = function (e) {
        // Only follow the OS while the user has never made an explicit choice.
        if (readPref("motion", null) == null) {
          prefs.motion = !e.matches;
          root.classList.toggle("reduced-motion", e.matches);
          syncSwitch(motionSwitch, !e.matches);
        }
      };
      if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduceChange);
      else if (reduceQuery.addListener) reduceQuery.addListener(onReduceChange);
    }
  }

  /* ======================================================================
     Directional press feedback
     A press starts on pointer-down and leans the control toward the point
     of contact. Translation and scale live on their own CSS properties so
     they compose with each component's existing transform.
     ====================================================================== */
  if (finePointer) {
    var pressSelector = "button, .gbtn, .nav-cta";
    var pressStates = new WeakMap();
    var activePress = null;

    function getPressState(el) {
      var state = pressStates.get(el);
      if (state) return state;

      var x = LG.spring(0, { response: 0.22, damping: 1 });
      var y = LG.spring(0, { response: 0.22, damping: 1 });
      var sx = LG.spring(1, { response: 0.22, damping: 1 });
      var sy = LG.spring(1, { response: 0.22, damping: 1 });

      state = { el: el, x: x, y: y, sx: sx, sy: sy };

      function apply() {
        el.style.translate = x.value.toFixed(2) + "px " + y.value.toFixed(2) + "px";
        el.style.scale = sx.value.toFixed(4) + " " + sy.value.toFixed(4);
      }

      x.onChange(apply);
      y.onChange(apply);
      sx.onChange(apply);
      sy.onChange(apply);
      apply();

      pressStates.set(el, state);
      return state;
    }

    function endPress() {
      if (!activePress) return;
      var state = activePress.state;
      var el = activePress.el;
      var snap = motionOff();
      state.x.to(0, { immediate: snap });
      state.y.to(0, { immediate: snap });
      state.sx.to(1, { immediate: snap });
      state.sy.to(1, { immediate: snap });
      el.style.willChange = "";
      activePress = null;
    }

    function aimPress(clientX, clientY) {
      if (!activePress) return;
      var rect = activePress.rect;
      if (!rect.width || !rect.height) return;

      // Normalize around the resting center so the control keeps leaning
      // toward the pointer even after it has moved out from under it.
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = clamp((clientX - cx) / (rect.width / 2), -1, 1);
      var dy = clamp((clientY - cy) / (rect.height / 2), -1, 1);
      var snap = motionOff();
      var state = activePress.state;

      state.x.to(dx * activePress.maxShift, { immediate: snap });
      state.y.to(dy * activePress.maxShift, { immediate: snap });
      state.sx.to(1 - 0.01 - Math.abs(dx) * 0.035, { immediate: snap });
      state.sy.to(1 - 0.01 - Math.abs(dy) * 0.035, { immediate: snap });
    }

    document.addEventListener(
      "pointerdown",
      function (e) {
        if (e.button !== 0 || e.pointerType === "touch") return;
        var el = e.target && e.target.closest ? e.target.closest(pressSelector) : null;
        if (!el) return;
        if (el.disabled || el.getAttribute("aria-disabled") === "true") return;
        if (el.closest(".select-menu, .search__results, .sheet__row, .sheet__rows")) return;
        if (activePress && activePress.el === el) return;

        endPress();

        var rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        var state = getPressState(el);
        activePress = {
          el: el,
          state: state,
          rect: rect,
          pointerId: e.pointerId,
          maxShift: clamp(Math.min(rect.width, rect.height) * 0.085, 3.5, 7.5)
        };
        el.style.willChange = "translate, scale";
        aimPress(e.clientX, e.clientY);
      },
      { passive: true }
    );

    document.addEventListener(
      "pointermove",
      function (e) {
        if (!activePress || e.pointerId !== activePress.pointerId) return;
        aimPress(e.clientX, e.clientY);
      },
      { passive: true }
    );

    document.addEventListener("pointerup", endPress, { passive: true });
    document.addEventListener("pointercancel", endPress, { passive: true });
    document.addEventListener("mouseleave", endPress);
    window.addEventListener("blur", endPress);
    window.addEventListener("scroll", endPress, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) endPress();
    });
  }

  /* ======================================================================
     Pointer glow + lens
     ====================================================================== */
  var heroStage = $("#heroStage");
  var lens = $("#lens");
  var lensX = null;
  var lensY = null;
  var lensVisible = false;

  function initGlassSheen(el) {
      if (!finePointer || !el || el.querySelector(":scope > .glass-sheen")) return;

      var sheen = document.createElement("span");
      sheen.className = "glass-sheen";
      sheen.setAttribute("aria-hidden", "true");

      var orb = document.createElement("span");
      orb.className = "glass-sheen__orb";
      sheen.appendChild(orb);
      el.insertBefore(sheen, el.firstChild);

      var half = 230;
      var x = LG.spring(0, { response: 0.32, damping: 1 });
      var y = LG.spring(0, { response: 0.32, damping: 1 });

      function render() {
        orb.style.transform =
          "translate3d(" +
          (x.value - half).toFixed(1) +
          "px," +
          (y.value - half).toFixed(1) +
          "px,0)";
      }

      x.onChange(render);
      y.onChange(render);

      var lastLeave = 0;

      function positionAt(e, immediate) {
        var rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var px = clamp((e.clientX - rect.left) / rect.width, 0, 1) * rect.width;
        var py = clamp((e.clientY - rect.top) / rect.height, 0, 1) * rect.height;
        var snap = immediate || motionOff();
        x.to(px, { immediate: snap });
        y.to(py, { immediate: snap });
      }

      el.addEventListener("pointerenter", function (e) {
        // A fresh enter starts the light under the pointer; a quick re-enter
        // glides from the previous position instead of snapping.
        var fresh = performance.now() - lastLeave > 450;
        positionAt(e, fresh);
        el.classList.add("is-lit");
      });

      el.addEventListener(
        "pointermove",
        function (e) {
          if (!el.classList.contains("is-lit")) return;
          positionAt(e, false);
        },
        { passive: true }
      );

      function leave() {
        if (!el.classList.contains("is-lit")) return;
        el.classList.remove("is-lit");
        lastLeave = performance.now();
      }

      el.addEventListener("pointerleave", leave);
      el.addEventListener("pointercancel", leave);
  }

  if (finePointer) {
    $all(".glass--glow").forEach(function (el) {
      // The header is a flat bar, and the hero stage is its own backdrop.
      if (el.classList.contains("nav-glass")) return;
      if (el.id === "heroStage") return;
      initGlassSheen(el);
    });
  }

  if (finePointer && lens) {
    lensX = LG.spring(-200, { response: 0.28, damping: 0.9 });
    lensY = LG.spring(-200, { response: 0.28, damping: 0.9 });

    function renderLens() {
      var speed = Math.min(Math.hypot(lensX.velocity, lensY.velocity) / 2200, 1);
      var scale = 1 + speed * 0.07;
      lens.style.transform =
        "translate3d(" + lensX.value.toFixed(1) + "px," + lensY.value.toFixed(1) + "px,0) scale(" + scale.toFixed(3) + ")";
    }

    lensX.onChange(renderLens);
    lensY.onChange(renderLens);

    window.__showLens = function showLens() {
      if (!prefs.lens || motionOff()) return;
      lensVisible = true;
      lens.classList.add("is-on");
    };

    window.__hideLens = function hideLens() {
      lensVisible = false;
      if (lens) lens.classList.remove("is-on");
    };
  } else {
    window.__showLens = function () {};
    window.__hideLens = function () {};
  }

  var showLens = window.__showLens;
  var hideLens = window.__hideLens;

  if (heroStage && lensX && lensY) {
    heroStage.addEventListener("pointerenter", function () {
      showLens();
    });
    heroStage.addEventListener("pointermove", function (e) {
      if (!prefs.lens || motionOff()) return;
      if (!lensVisible) showLens();
      lensX.to(e.clientX, { immediate: motionOff() });
      lensY.to(e.clientY, { immediate: motionOff() });
    });
    heroStage.addEventListener("pointerleave", function () {
      hideLens();
    });
  }

  if (!finePointer && lensSwitch) {
    lensSwitch.addEventListener("click", function (e) {
      e.preventDefault();
      showToast({
        title: "仅桌面可用",
        message: "指针透镜跟随鼠标，触屏设备上会自动关闭。"
      });
    });
  }

  /* ======================================================================
     Header, scroll progress, active nav, reveal
     ====================================================================== */
  var header = $("#siteHeader");
  var progress = $("#scrollProgress");
  var scrollTicking = false;

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.scrollY / max : 0;
      if (progress) progress.style.setProperty("--progress", p.toFixed(4));
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
      scrollTicking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var navLinks = $all("[data-nav]");
  var tocLinks = $all('.toc a[href^="#"]');
  if ("IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = "#" + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("data-nav") === id);
          });
          tocLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );
    ["controls", "input", "actions", "navigation", "surfaces"].forEach(function (id) {
      var section = document.getElementById(id);
      if (section) navObserver.observe(section);
    });
  }

  $all(".bento").forEach(function (bento) {
    var items = Array.prototype.filter.call(bento.children, function (child) {
      return child.classList.contains("reveal");
    });
    items.forEach(function (el, i) {
      el.style.setProperty("--reveal-delay", Math.min(i * 70, 210) + "ms");
    });
  });

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.06 }
    );
    $all(".reveal").forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    $all(".reveal").forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* ======================================================================
     Hero buttons
     ====================================================================== */
  var plusBtn = $("#plusBtn");
  if (plusBtn) {
    plusBtn.addEventListener("click", function () {
      var pressed = plusBtn.getAttribute("aria-pressed") === "true";
      plusBtn.setAttribute("aria-pressed", String(!pressed));
      var ripple = document.createElement("span");
      ripple.className = "ripple";
      plusBtn.appendChild(ripple);
      setTimeout(function () {
        if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
      }, 760);
      plusBtn.classList.add("is-ringing");
      setTimeout(function () {
        plusBtn.classList.remove("is-ringing");
      }, 760);
      haptic(10);
      showToast({
        title: pressed ? "Glass removed" : "New glass created",
        message: pressed ? "那一块玻璃已经收回。" : "一块新的玻璃已经加入画布。",
        tone: pressed ? "info" : "success"
      });
    });
  }

  var startBtn = $("#startBtn");
  if (startBtn) {
    startBtn.addEventListener("click", function () {
      haptic(8);
      scrollToId("#controls");
    });
  }

  var ctaStart = $("#ctaStart");
  if (ctaStart) {
    ctaStart.addEventListener("click", function () {
      haptic(8);
      scrollToId("#controls");
      showToast({
        title: "Let's make it glass",
        message: "从分段控件开始，慢慢摸过去。",
        tone: "success"
      });
    });
  }

  /* ======================================================================
     Search
     ====================================================================== */
  var SEARCH_ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    layers: '<path d="M12 3 21 8l-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    message: '<path d="M4 5h16v11H8l-4 4V5Z"/>',
    gem: '<path d="M6 3h12l3 6-9 12L3 9l3-6Z"/>',
    play: '<path d="M8 5.2v13.6L19 12 8 5.2Z"/>',
    nav: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    tab: '<rect x="3" y="5" width="18" height="14" rx="4"/><path d="M8 19v-4h8v4"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>',
    sheet: '<path d="M4 4h16v16H4z"/><path d="M8 14h8"/>',
    lens: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'
  };

  var SEARCH_INDEX = [
    { label: "Plus & Get started", desc: "Hero · 圆形加号 / 胶囊按钮", target: "#heroStage", icon: "plus", keywords: "hero start 加号 按钮" },
    { label: "Segmented control", desc: "Controls · 清透 / 着色 / 磨砂", target: "#segmentedDemo", icon: "layers", keywords: "segment glass 材质 分段" },
    { label: "Switches", desc: "Controls · 指针透镜 / 触感 / 动效", target: "#togglesDemo", icon: "sliders", keywords: "switch toggle 开关 设置" },
    { label: "Slider", desc: "Controls · 全局玻璃模糊", target: "#blurDemo", icon: "sliders", keywords: "blur 模糊 滑杆" },
    { label: "Dial", desc: "Controls · 背景色度旋钮", target: "#knobDemo", icon: "lens", keywords: "knob dial 旋钮 色度 chroma" },
    { label: "Search", desc: "Input · 聚焦展开建议", target: "#searchDemo", icon: "search", keywords: "搜索 输入框" },
    { label: "Prompt composer", desc: "Input · Gemini 风格输入框", target: "#composerDemo", icon: "message", keywords: "gemini 聊天 输入 提示词" },
    { label: "Go Pro", desc: "Actions · 折射边黑色玻璃按钮", target: "#goProDemo", icon: "gem", keywords: "升级 按钮 upgrade" },
    { label: "Launch", desc: "Actions · 带轨道的启动按钮", target: "#launchDemo", icon: "play", keywords: "启动 launch 按钮" },
    { label: "Toasts", desc: "Actions · 玻璃通知", target: "#toastDemo", icon: "message", keywords: "通知 toast 反馈" },
    { label: "Navigation bar", desc: "Navigation · 桌面胶囊导航", target: "#navigationDemo", icon: "nav", keywords: "导航 菜单 nav" },
    { label: "Floating tab bar", desc: "Navigation · 移动标签栏", target: "#tabbarDemo", icon: "tab", keywords: "标签 tab 底部 导航" },
    { label: "Player card", desc: "Surfaces · 玻璃播放卡", target: "#playerDemo", icon: "music", keywords: "音乐 播放器 player" },
    { label: "Bottom sheet", desc: "Surfaces · 可拖拽抽屉", target: "#sheetDemo", icon: "sheet", keywords: "抽屉 sheet 弹窗" }
  ];

  var search = $("#search");
  var searchInput = $("#searchInput");
  var searchResults = $("#searchResults");
  var searchClear = $("#searchClear");
  var searchSubmit = $("#searchSubmit");
  var searchActive = 0;
  var searchItems = [];

  function iconSvg(name) {
    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (SEARCH_ICONS[name] || SEARCH_ICONS.search) +
      "</svg>"
    );
  }

  function closeSearch() {
    if (!searchResults || !searchInput) return;
    searchResults.hidden = true;
    searchInput.setAttribute("aria-expanded", "false");
  }

  function renderSearch(query) {
    if (!searchResults) return;
    var q = (query || "").trim().toLowerCase();
    var matches = SEARCH_INDEX.filter(function (item) {
      if (!q) return true;
      return (item.label + " " + item.desc + " " + item.keywords).toLowerCase().indexOf(q) !== -1;
    });

    searchResults.innerHTML = "";
    searchActive = 0;

    if (!matches.length) {
      var empty = document.createElement("div");
      empty.className = "search__empty";
      empty.textContent = "没有找到「" + q + "」";
      searchResults.appendChild(empty);
    } else {
      matches.forEach(function (item, i) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search__item";
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", i === 0 ? "true" : "false");
        btn.dataset.target = item.target;
        btn.innerHTML =
          '<span class="search__item-icon">' +
          iconSvg(item.icon) +
          '</span><span class="search__item-text"><b></b><span></span></span><span class="search__item-kbd">↵</span>';
        $(".search__item-text b", btn).textContent = item.label;
        $(".search__item-text span", btn).textContent = item.desc;
        searchResults.appendChild(btn);
      });
    }

    searchResults.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
    searchItems = $all(".search__item", searchResults);
  }

  function chooseSearchResult(target) {
    if (!target) return;
    closeSearch();
    var el = $(target);
    if (!el) return;
    scrollToId(target);
    flash(el);
    haptic(8);
  }

  if (searchInput) {
    searchInput.addEventListener("focus", function () {
      renderSearch(searchInput.value);
    });

    searchInput.addEventListener("input", function () {
      if (searchClear) searchClear.hidden = searchInput.value.length === 0;
      renderSearch(searchInput.value);
    });

    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeSearch();
        return;
      }
      if (!searchItems.length) {
        if (e.key === "Enter") {
          e.preventDefault();
          renderSearch(searchInput.value);
        }
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (searchResults.hidden) renderSearch(searchInput.value);
        searchItems = $all(".search__item", searchResults);
        if (!searchItems.length) return;
        var delta = e.key === "ArrowDown" ? 1 : -1;
        searchActive = (searchActive + delta + searchItems.length) % searchItems.length;
        searchItems.forEach(function (item, i) {
          item.setAttribute("aria-selected", i === searchActive ? "true" : "false");
        });
        searchItems[searchActive].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        e.preventDefault();
        var active = searchItems[searchActive] || searchItems[0];
        if (active) chooseSearchResult(active.dataset.target);
      }
    });
  }

  if (searchResults) {
    searchResults.addEventListener("click", function (e) {
      var item = e.target.closest ? e.target.closest(".search__item") : null;
      if (!item) return;
      chooseSearchResult(item.dataset.target);
    });
  }

  $all("[data-jump]").forEach(function (button) {
    button.addEventListener("click", function () {
      chooseSearchResult(button.getAttribute("data-jump"));
    });
  });

  if (searchSubmit) {
    searchSubmit.addEventListener("click", function () {
      var active = searchItems[searchActive];
      if (active) chooseSearchResult(active.dataset.target);
      else if (searchInput) {
        renderSearch(searchInput.value);
        searchInput.focus();
      }
    });
  }

  if (searchClear) {
    searchClear.addEventListener("click", function () {
      if (!searchInput) return;
      searchInput.value = "";
      searchClear.hidden = true;
      renderSearch("");
      searchInput.focus();
    });
  }

  document.addEventListener("click", function (e) {
    if (search && !search.contains(e.target)) closeSearch();
  });

  /* ======================================================================
     Prompt composer
     ====================================================================== */
  var composerInput = $("#composerInput");
  var composer = $("#composer");
  var sendBtn = $("#sendBtn");
  var thread = $("#thread");
  var micBtn = $("#micBtn");
  var attachBtn = $("#attachBtn");
  var fileInput = $("#fileInput");
  var micTimer = null;

  function autoGrowComposer() {
    if (!composerInput) return;
    composerInput.style.height = "auto";
    var height = Math.min(composerInput.scrollHeight, 148);
    composerInput.style.height = Math.max(56, height) + "px";
    if (sendBtn) sendBtn.disabled = composerInput.value.trim().length === 0;
  }

  function addBubble(content, kind, asHtml) {
    if (!thread) return null;
    var bubble = document.createElement("div");
    bubble.className = "bubble" + (kind === "user" ? " bubble--user" : "");
    if (asHtml) bubble.innerHTML = content;
    else bubble.textContent = content;
    thread.appendChild(bubble);
    thread.scrollTop = thread.scrollHeight;
    return bubble;
  }

  function craftReply(text) {
    var lower = text.toLowerCase();
    if (/glass|玻璃|liquid|折射/.test(lower)) {
      return "玻璃的关键其实不是模糊，而是边缘：顶部一条亮线、底部一条暗线，再加一点背景折射。模糊只负责把背景推远，边缘才让它看起来像一块固体。";
    }
    if (/ios|动画|动效|motion|弹簧|spring/.test(lower)) {
      return "这套动效统一使用阻尼 1.0、响应 0.35s 的弹簧；拖拽释放时会带上手指速度，所以中途反悔也能被接住。系统开启减少动效时，它会直接落位。";
    }
    if (/knob|dial|旋钮|slider|滑杆|音量/.test(lower)) {
      return "旋钮与滑杆都支持拖拽、滚轮和方向键。旋钮向上拖是增加，双击回到 50%；滑杆调的是整页玻璃的模糊半径，6 到 40px。";
    }
    if (/手机|mobile|触屏|touch/.test(lower)) {
      return "触屏上会关闭 hover 依赖的动效，保留 :active 反馈；输入框是 16px，不会触发 iOS 的聚焦缩放；底部抽屉与 Toast 都留了安全区。";
    }
    return "收到。这个实验室里的每一块玻璃都支持指针、键盘和触屏；试着拖动分段控件、旋钮或底部抽屉，看看弹簧是怎么接管手势的。";
  }

  function sendMessage() {
    if (!composerInput) return;
    var text = composerInput.value.trim();
    if (!text) return;

    composerInput.value = "";
    autoGrowComposer();
    addBubble(text, "user");
    haptic(14);

    var typing = addBubble('<span class="typing" aria-label="正在输入"><i></i><i></i><i></i></span>', "ai", true);
    var delay = 900 + Math.random() * 550;
    setTimeout(function () {
      if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
      addBubble(craftReply(text), "ai");
      haptic(6);
    }, delay);
  }

  if (composerInput) {
    composerInput.addEventListener("input", autoGrowComposer);
    composerInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        sendMessage();
      }
    });
    autoGrowComposer();
  }

  if (sendBtn) sendBtn.addEventListener("click", sendMessage);

  $all("[data-prompt]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (!composerInput) return;
      composerInput.value = button.getAttribute("data-prompt") || "";
      autoGrowComposer();
      composerInput.focus();
      haptic(6);
    });
  });

  var selects = [];

  function setupSelect(wrap, button, onPick) {
    if (!wrap || !button) return null;
    var menu = $(".select-menu", wrap);
    var api = {
      close: function () {
        wrap.classList.remove("is-open");
        button.setAttribute("aria-expanded", "false");
      },
      toggle: function () {
        var open = !wrap.classList.contains("is-open");
        selects.forEach(function (other) {
          if (other !== api) other.close();
        });
        wrap.classList.toggle("is-open", open);
        button.setAttribute("aria-expanded", open ? "true" : "false");
      }
    };

    button.addEventListener("click", function (e) {
      e.stopPropagation();
      api.toggle();
    });

    if (menu) {
      menu.addEventListener("click", function (e) {
        var item = e.target.closest ? e.target.closest(".select-menu__item") : null;
        if (!item) return;
        e.stopPropagation();
        onPick(item);
        api.close();
      });
    }

    selects.push(api);
    return api;
  }

  setupSelect($("#toolsSelect"), $("#toolsBtn"), function (item) {
    $all("#toolsSelect .select-menu__item").forEach(function (el) {
      el.classList.toggle("is-selected", el === item);
    });
    var tool = item.getAttribute("data-tool") || "Tool";
    haptic(5);
    showToast({
      title: tool,
      message: "工具已选好，继续输入你的提示词。"
    });
  });

  setupSelect($("#modelSelect"), $("#modelBtn"), function (item) {
    $all("#modelSelect .select-menu__item").forEach(function (el) {
      el.classList.toggle("is-selected", el === item);
    });
    var label = $("#modelLabel");
    if (label) label.textContent = item.getAttribute("data-model") || "Fast";
    haptic(5);
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest(".select")) {
      selects.forEach(function (api) {
        api.close();
      });
    }
  });

  if (micBtn) {
    micBtn.addEventListener("click", function () {
      var listening = micBtn.getAttribute("aria-pressed") === "true";
      if (listening) {
        micBtn.setAttribute("aria-pressed", "false");
        micBtn.classList.remove("is-listening");
        if (micTimer) clearTimeout(micTimer);
        return;
      }
      micBtn.setAttribute("aria-pressed", "true");
      micBtn.classList.add("is-listening");
      haptic(6);
      micTimer = setTimeout(function () {
        micBtn.setAttribute("aria-pressed", "false");
        micBtn.classList.remove("is-listening");
        if (!composerInput) return;
        composerInput.value = (composerInput.value + " 让玻璃更有液态感").trim();
        autoGrowComposer();
        composerInput.focus();
        haptic(8);
        showToast({
          title: "Dictation",
          message: "已把一句话放进输入框。",
          tone: "success"
        });
      }, 1500);
    });
  }

  if (attachBtn && fileInput) {
    attachBtn.addEventListener("click", function () {
      fileInput.click();
    });
    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      if (file) {
        showToast({
          title: "Attached",
          message: file.name + " · " + Math.max(1, Math.round(file.size / 1024)) + " KB",
          tone: "success"
        });
        haptic(6);
      }
      fileInput.value = "";
    });
  }

  /* ======================================================================
     Navigation bar demo
     ====================================================================== */
  var pagesItem = $("#pagesItem");
  var pagesBtn = $("#pagesBtn");
  var pagesDrop = $("#pagesDrop");

  function closePages() {
    if (!pagesItem) return;
    pagesItem.classList.remove("is-open");
    if (pagesBtn) pagesBtn.setAttribute("aria-expanded", "false");
  }

  if (pagesBtn && pagesItem) {
    pagesBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !pagesItem.classList.contains("is-open");
      pagesItem.classList.toggle("is-open", open);
      pagesBtn.setAttribute("aria-expanded", open ? "true" : "false");
      haptic(4);
    });
  }

  if (pagesDrop) {
    pagesDrop.addEventListener("click", function (e) {
      var item = e.target.closest ? e.target.closest("button") : null;
      if (!item) return;
      e.stopPropagation();
      closePages();
      $all("[data-navdemo]").forEach(function (el) {
        el.classList.remove("is-active");
      });
      if (pagesBtn) pagesBtn.classList.add("is-active");
      haptic(5);
      showToast({
        title: "Page · " + item.textContent.trim().replace(/\s+\d+$/, ""),
        message: "菜单从触发点展开，点击背景或 Esc 关闭。"
      });
    });
  }

  $all("[data-navdemo]").forEach(function (link) {
    link.addEventListener("click", function () {
      $all("[data-navdemo]").forEach(function (el) {
        el.classList.remove("is-active");
      });
      link.classList.add("is-active");
      closePages();
      haptic(4);
    });
  });

  document.addEventListener("click", function (e) {
    if (pagesItem && !pagesItem.contains(e.target)) closePages();
  });

  /* ======================================================================
     Floating tab bar
     ====================================================================== */
  var TAB_DATA = {
    home: {
      title: "Home",
      desc: "今天也有一整页玻璃等你触摸。",
      icon: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2v-9Z"/>'
    },
    search: {
      title: "Search",
      desc: "输入一个词，玻璃会带你跳到对应组件。",
      icon: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'
    },
    create: {
      title: "Create",
      desc: "新建一块玻璃：加号、提示词或一张图。",
      icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'
    },
    alerts: {
      title: "Alerts",
      desc: "三块玻璃通知正在排队，4.4 秒后自行退场。",
      icon: '<path d="M18 9a6 6 0 1 0-12 0c0 7-2 7-2 7h16s-2 0-2-7"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>'
    },
    profile: {
      title: "Profile",
      desc: "你的玻璃设置保存在本地，刷新后会记得。",
      icon: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>'
    }
  };

  var tabPanel = $("#tabPanel");
  var tabPanelTitle = $("#tabPanelTitle");
  var tabPanelDesc = $("#tabPanelDesc");
  var tabPanelIcon = $("#tabPanelIcon");
  var tabbar = $(".tabbar");

  function selectTab(id, focus) {
    var tab = document.getElementById("tab-" + id);
    if (!tab || !TAB_DATA[id]) return;

    $all(".tabbar__item").forEach(function (item) {
      var selected = item === tab;
      item.setAttribute("aria-selected", selected ? "true" : "false");
      item.setAttribute("tabindex", selected ? "0" : "-1");
    });

    var data = TAB_DATA[id];
    if (tabPanelTitle) tabPanelTitle.textContent = data.title;
    if (tabPanelDesc) tabPanelDesc.textContent = data.desc;
    if (tabPanelIcon) {
      tabPanelIcon.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        data.icon +
        "</svg>";
    }
    if (tabPanel) {
      tabPanel.setAttribute("aria-labelledby", "tab-" + id);
      tabPanel.classList.remove("is-switching");
      void tabPanel.offsetWidth;
      tabPanel.classList.add("is-switching");
    }
    if (focus) tab.focus();
    haptic(5);
  }

  $all(".tabbar__item").forEach(function (tab) {
    tab.addEventListener("click", function () {
      selectTab(tab.getAttribute("data-tab"), false);
    });
  });

  if (tabbar) {
    tabbar.addEventListener("keydown", function (e) {
      var keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
      if (keys.indexOf(e.key) === -1) return;
      e.preventDefault();
      var tabs = $all(".tabbar__item", tabbar);
      var current = tabs.indexOf(document.activeElement);
      if (current === -1) current = tabs.findIndex(function (t) {
        return t.getAttribute("aria-selected") === "true";
      });
      var next = current;
      if (e.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
      else if (e.key === "ArrowRight") next = (current + 1) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      var id = tabs[next].getAttribute("data-tab");
      selectTab(id, true);
    });
  }

  /* ======================================================================
     Player
     ====================================================================== */
  var TRACKS = [
    {
      title: "Liquid Dreams",
      artist: "AURORA · 2026",
      album: "GLASSWORKS / 01",
      duration: 204,
      bg: "linear-gradient(135deg, #d8d3c8 0%, #8b877e 55%, #2b2a27 100%)"
    },
    {
      title: "Refraction",
      artist: "NOVA ENSEMBLE",
      album: "GLASSWORKS / 02",
      duration: 186,
      bg: "linear-gradient(135deg, #c9b89f 0%, #7d6c55 55%, #2a2520 100%)"
    },
    {
      title: "Soft Light",
      artist: "MIRA KITE",
      album: "GLASSWORKS / 03",
      duration: 231,
      bg: "linear-gradient(135deg, #cfd3d2 0%, #7d8a86 55%, #242b29 100%)"
    }
  ];

  var player = $("#player");
  var playerArt = $("#playerArt");
  var playerTitle = $("#playerTitle");
  var playerArtist = $("#playerArtist");
  var playerAlbum = $("#playerAlbum");
  var playerRange = $("#playerRange");
  var playerElapsed = $("#playerElapsed");
  var playerDuration = $("#playerDuration");
  var playBtn = $("#playBtn");
  var prevBtn = $("#prevBtn");
  var nextBtn = $("#nextBtn");
  var playerHeart = $("#playerHeart");
  var trackIndex = 0;
  var playing = false;
  var progress = 0;
  var playTimer = null;

  function formatTime(seconds) {
    seconds = Math.max(0, Math.floor(seconds));
    var m = Math.floor(seconds / 60);
    var s = seconds % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function setProgress(pct) {
    progress = clamp(pct, 0, 100);
    if (playerRange) {
      playerRange.value = String(progress);
      playerRange.style.setProperty("--pp", progress.toFixed(2) + "%");
    }
    var duration = TRACKS[trackIndex].duration;
    if (playerElapsed) playerElapsed.textContent = formatTime((progress / 100) * duration);
    if (playerDuration) playerDuration.textContent = formatTime(duration);
  }

  function renderTrack() {
    var track = TRACKS[trackIndex];
    if (playerArt) playerArt.style.background = track.bg;
    if (playerTitle) playerTitle.textContent = track.title;
    if (playerArtist) playerArtist.textContent = track.artist;
    if (playerAlbum) playerAlbum.textContent = track.album;
    if (playerDuration) playerDuration.textContent = formatTime(track.duration);
    setProgress(0);
  }

  function stopPlayTimer() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
  }

  function startPlayTimer() {
    stopPlayTimer();
    playTimer = setInterval(function () {
      var duration = TRACKS[trackIndex].duration;
      setProgress(progress + 100 / duration);
      if (progress >= 100) {
        trackIndex = (trackIndex + 1) % TRACKS.length;
        renderTrack();
      }
    }, 1000);
  }

  function setPlaying(on) {
    playing = !!on;
    if (player) player.classList.toggle("is-playing", playing);
    if (playBtn) playBtn.setAttribute("aria-label", playing ? "暂停" : "播放");
    if (playing) startPlayTimer();
    else stopPlayTimer();
  }

  if (player) {
    renderTrack();

    if (playBtn) {
      playBtn.addEventListener("click", function () {
        setPlaying(!playing);
        haptic(8);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        trackIndex = (trackIndex + 1) % TRACKS.length;
        renderTrack();
        haptic(6);
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        trackIndex = (trackIndex - 1 + TRACKS.length) % TRACKS.length;
        renderTrack();
        haptic(6);
      });
    }
    if (playerRange) {
      playerRange.addEventListener("input", function () {
        setProgress(parseFloat(playerRange.value));
      });
    }
    if (playerHeart) {
      playerHeart.addEventListener("click", function () {
        var liked = playerHeart.getAttribute("aria-pressed") === "true";
        playerHeart.setAttribute("aria-pressed", liked ? "false" : "true");
        haptic(6);
        showToast({
          title: liked ? "Removed from favourites" : "Added to favourites",
          message: liked ? "这首已经移出收藏。" : "《" + TRACKS[trackIndex].title + "》已收藏。",
          tone: liked ? "info" : "success"
        });
      });
    }
  }

  /* ======================================================================
     Sheets
     ====================================================================== */
  function initSheet(dialog) {
    if (!dialog || dialog.__lgInit) return;
    dialog.__lgInit = true;
    var panel = $(".sheet__panel", dialog);
    var grabber = $(".sheet__grabber", dialog);
    var closeTimer = null;
    var closing = false;
    var dragging = false;
    var startY = 0;
    var lastY = 0;
    var lastT = 0;
    var velocity = 0;
    var isMenu = dialog.id === "menuSheet";

    function syncMenuButton(open) {
      var menuBtn = $("#menuBtn");
      if (menuBtn && isMenu) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function open() {
      if (!dialog.open) {
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
        closing = false;
        dialog.showModal();
        body.classList.add("modal-open");
        syncMenuButton(true);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            dialog.classList.add("is-open");
          });
        });
      }
    }

    function close() {
      if (!dialog.open || closing) return;
      closing = true;
      body.classList.remove("modal-open");
      syncMenuButton(false);
      dialog.classList.remove("is-open");

      function finish() {
        closing = false;
        closeTimer = null;
        if (dialog.open) dialog.close();
        if (panel) panel.style.transform = "";
      }

      if (motionOff()) finish();
      else closeTimer = setTimeout(finish, 500);
    }

    dialog.addEventListener("cancel", function (e) {
      e.preventDefault();
      close();
    });

    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) close();
    });

    $all("[data-sheet-close]", dialog).forEach(function (el) {
      el.addEventListener("click", function () {
        close();
      });
    });

    if (grabber && panel) {
      grabber.addEventListener("pointerdown", function (e) {
        if (!dialog.open) return;
        dragging = true;
        startY = e.clientY;
        lastY = e.clientY;
        lastT = performance.now();
        velocity = 0;
        dialog.classList.add("is-dragging");
        try {
          grabber.setPointerCapture(e.pointerId);
        } catch (err) {
          /* no-op */
        }
        e.preventDefault();
      });

      grabber.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        var dy = Math.max(0, e.clientY - startY);
        var resistant = dy < 90 ? dy : 90 + (dy - 90) * 0.62;
        panel.style.transform = "translateY(" + resistant.toFixed(1) + "px)";
        var now = performance.now();
        var dt = now - lastT;
        if (dt > 0) velocity = (e.clientY - lastY) / dt;
        lastY = e.clientY;
        lastT = now;
      });

      function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        dialog.classList.remove("is-dragging");
        var dy = Math.max(0, (e.clientY || lastY) - startY);
        if (performance.now() - lastT > 90) velocity = 0;
        panel.style.transform = "";
        if (dy > 110 || velocity > 0.6) close();
        velocity = 0;
      }

      grabber.addEventListener("pointerup", endDrag);
      grabber.addEventListener("pointercancel", endDrag);
    }

    $all('[data-sheet-open="' + dialog.id + '"]').forEach(function (trigger) {
      trigger.addEventListener("click", open);
    });

    dialog.__lgOpen = open;
    dialog.__lgClose = close;
  }

  var glassSheet = $("#glassSheet");
  var menuSheet = $("#menuSheet");
  $all("dialog.sheet").forEach(initSheet);

  var menuBtn = $("#menuBtn");
  if (menuBtn && menuSheet) {
    menuBtn.addEventListener("click", function () {
      menuSheet.__lgOpen();
    });
  }

  if (menuSheet) {
    $all("a[data-sheet-close]", menuSheet).forEach(function (link) {
      link.addEventListener("click", function () {
        window.setTimeout(function () {
          body.classList.remove("modal-open");
        }, 0);
      });
    });
  }

  /* ======================================================================
     Demo toasts
     ====================================================================== */
  var toastBtn = $("#toastBtn");
  if (toastBtn) {
    toastBtn.addEventListener("click", function () {
      haptic(6);
      showToast({
        title: "Glass notification",
        message: "4.4 秒后自动退场，点击通知也能立即关闭。",
        icon: "bell"
      });
    });
  }

  var successToastBtn = $("#successToastBtn");
  if (successToastBtn) {
    successToastBtn.addEventListener("click", function () {
      haptic(8);
      showToast({
        title: "Saved to favourites",
        message: "玻璃设置已经写入本地存储。",
        tone: "success"
      });
    });
  }

  /* ======================================================================
     Go Pro / Launch
     ====================================================================== */
  var proBtn = $("#proBtn");
  var proLabel = $("#proLabel");
  if (proBtn) {
    proBtn.addEventListener("click", function () {
      var active = proBtn.classList.toggle("is-pro");
      if (proLabel) proLabel.textContent = active ? "Pro active" : "Go Pro";
      haptic(active ? 16 : 8);
      showToast({
        title: active ? "Pro unlocked" : "Back to Free",
        message: active ? "折射边已经亮起，感谢体验。" : "随时可以再升一次。",
        tone: active ? "success" : "info"
      });
    });
  }

  var launchBtn = $("#launchBtn");
  if (launchBtn) {
    launchBtn.addEventListener("click", function () {
      if (launchBtn.classList.contains("is-launching")) return;
      launchBtn.classList.add("is-launching");
      haptic([8, 40, 8]);
      setTimeout(function () {
        launchBtn.classList.remove("is-launching");
        showToast({
          title: "Liftoff",
          message: "系统已就绪，玻璃轨道稳定。",
          tone: "success"
        });
      }, 1650);
    });
  }

  /* ======================================================================
     Global escape
     ====================================================================== */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeSearch();
    selects.forEach(function (api) {
      api.close();
    });
    closePages();
    hideLens();
  });

  /* Keep the lens from getting stuck when the tab is hidden. */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) hideLens();
  });

  function initDynamic(root) {
    var ctx = root || document;
    if (finePointer) {
      if (
        ctx.matches &&
        ctx.matches(".glass--glow") &&
        !ctx.classList.contains("nav-glass") &&
        ctx.id !== "heroStage"
      ) {
        initGlassSheen(ctx);
      }
      $all(".glass--glow", ctx).forEach(function (el) {
        if (el.classList.contains("nav-glass") || el.id === "heroStage") return;
        initGlassSheen(el);
      });
    }
    if (ctx.matches && ctx.matches("dialog.sheet")) initSheet(ctx);
    $all("dialog.sheet", ctx).forEach(initSheet);
  }

  function sheetFrom(value) {
    if (!value) return null;
    return typeof value === "string" ? document.getElementById(value) : value;
  }

  function openSheet(value) {
    var dialog = sheetFrom(value);
    if (dialog && dialog.__lgOpen) dialog.__lgOpen();
  }

  function closeSheet(value) {
    var dialog = sheetFrom(value);
    if (dialog && dialog.__lgClose) dialog.__lgClose();
  }

  /* Small helper for the console / future extensions. */
  window.LiquidGlass = {
    toast: showToast,
    setTheme: applyTheme,
    setGlassMode: setGlassMode,
    setBlur: setBlur,
    setKnob: setKnob,
    init: initDynamic,
    initSheen: initGlassSheen,
    initSheet: initSheet,
    openSheet: openSheet,
    closeSheet: closeSheet
  };
})();
