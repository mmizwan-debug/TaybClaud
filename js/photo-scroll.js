/* Real food pictures scroll by themselves, slowly and in a loop (menu page .jreal, registration form .real).
   They stop while someone touches, swipes or points at them, and go on a little later. Swiping by hand still works.
   Nothing moves for people who set "reduce motion", or while the row is off the screen. */
(function () {
  "use strict";
  if (!window.requestAnimationFrame || !document.querySelectorAll) return;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var SPEED = 42, REST = 1800;           // pixels a second; rest after a touch, in ms
  var keep = {};                         // the form draws itself again on every tap: go on from the same picture

  function start(el) {
    if (el.getAttribute("data-auto")) return;
    el.setAttribute("data-auto", "1");
    var first = el.firstElementChild, key = el.className.split(" ")[0];
    if (!first || el.children.length < 3) return;
    var list = Array.prototype.slice.call(el.children), mark = null;
    list.forEach(function (img) {
      var c = img.cloneNode(true);
      c.setAttribute("alt", ""); c.setAttribute("aria-hidden", "true");
      el.appendChild(c); if (!mark) mark = c;
    });
    el.style.scrollSnapType = "none";
    var pos = keep[key] || 0, last = 0, wait = 0, held = false, seen = true;
    if (pos) el.scrollLeft = pos;
    function touch() { held = true; }
    function free() { held = false; wait = Date.now() + REST; }
    ["touchstart", "pointerdown"].forEach(function (n) { el.addEventListener(n, touch, { passive: true }); });
    ["touchend", "touchcancel"].forEach(function (n) { el.addEventListener(n, free, { passive: true }); });
    ["pointerup", "pointercancel"].forEach(function (n) { el.addEventListener(n, function (e) { if (e.pointerType === "mouse") free(); }, { passive: true }); });
    el.addEventListener("mouseenter", touch); el.addEventListener("mouseleave", free);
    el.addEventListener("wheel", function () { wait = Date.now() + REST; }, { passive: true });
    el.addEventListener("scroll", function () { if (held || Date.now() < wait) { pos = el.scrollLeft; if (!held) wait = Date.now() + REST; } }, { passive: true });
    if (window.IntersectionObserver) new IntersectionObserver(function (x) { seen = x[x.length - 1].isIntersecting; }).observe(el);
    function step(t) {
      if (!document.body.contains(el)) return;                 // the form was drawn again: this row is gone
      var dt = last ? Math.min(t - last, 60) : 0; last = t;
      if (seen && !held && Date.now() >= wait) {
        var w = mark.offsetLeft - first.offsetLeft;
        if (w > el.clientWidth) {
          pos += SPEED * dt / 1000; if (pos >= w) pos -= w;
          el.scrollLeft = pos; keep[key] = pos;
        }
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function all() { if (calm && calm.matches) return; Array.prototype.forEach.call(document.querySelectorAll(".jreal, .real"), start); }
  all();
  var app = document.getElementById("app");
  if (app && window.MutationObserver) new MutationObserver(all).observe(app, { childList: true });
})();
