/* NIX home page: nav, taper staircase, breathing ring. Everything reads without it. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  document.documentElement.classList.add("js");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  var nav = $("#nav"), burger = $(".burger"), menu = $("#menu");
  function open(v) { menu.classList.toggle("open", v); burger.setAttribute("aria-expanded", v); edge(); }
  function edge() { nav.classList.toggle("on", window.scrollY > 8 || menu.classList.contains("open")); }
  window.addEventListener("scroll", edge, { passive: true });
  burger.addEventListener("click", function () { open(!menu.classList.contains("open")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) open(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("open")) { open(false); burger.focus(); } });
  edge();

  /* Same steps as the app: cut to 75% (rounded) every 3 days, always at least one fewer. */
  var day = $("#day"), cols = $("#cols"), STEP = 3;
  function taper(n) { var out = [n]; while (n > 0) { var x = Math.round(n * 0.75); n = x >= n ? n - 1 : x; out.push(n); } return out; }
  function yearly(n) { return Math.min(400, Math.max(20, Math.round(n * 30 * 0.4 / 5) * 5)) * 12; }
  function draw() {
    var n = +day.value, t = taper(n), room = window.innerWidth < 820 ? 132 : 152;
    $("#stairs").style.setProperty("--h", Math.min(19, room / n).toFixed(2) + "px");
    while (cols.children.length > t.length) cols.removeChild(cols.children[cols.children.length - 2]);
    while (cols.children.length < t.length) {
      var li = document.createElement("li"); li.innerHTML = "<i></i><b></b><span></span>";
      cols.insertBefore(li, cols.lastElementChild);
    }
    t.forEach(function (v, i) {
      var li = cols.children[i]; li.style.setProperty("--n", v);
      li.children[1].textContent = v;
      li.children[2].textContent = !v ? (t.length > 9 && window.innerWidth < 820 ? "Quit" : "Quit day") : (t.length > 9 && window.innerWidth < 820 ? "" : "Day ") + (i * STEP + 1);
    });
    $("#p-n").textContent = n;
    $("#p-d").textContent = (t.length - 1) * STEP;
    $("#p-c").textContent = "$" + yearly(n).toLocaleString("en-US");
    day.setAttribute("aria-valuetext", n + " a day, 0 in " + (t.length - 1) * STEP + " days");
  }
  day.addEventListener("input", draw);
  document.querySelectorAll("[data-step]").forEach(function (b) {
    b.addEventListener("click", function () { day.value = +day.value + +b.dataset.step; draw(); });
  });
  draw();
  window.addEventListener("resize", draw);

  /* The app's breathing timing: 4 in, 4 hold, 6 out, six cycles. */
  var go = $("#breathe"), phone = $("#sosp"), ball = $(".ball"), arc = $(".arc"), say2 = $(".say"), word = $(".say b"), num = $(".say span"), cyc = $(".cyc"), say = $("#say"), x = $("#sosx");
  var t0 = 0, raf = 0, last = "";
  function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function stop(done) {
    cancelAnimationFrame(raf); raf = 0; last = ""; phone.classList.remove("go"); x.hidden = true;
    go.textContent = done ? "Go again" : "Breathe with it"; say.textContent = done ? "Done. Six cycles." : "";
  }
  function tick(now) {
    var s = (now - t0) / 1000; if (s >= 84) return stop(true);
    var c = s % 14, p = c < 4 ? "Breathe in" : c < 8 ? "Hold" : "Breathe out";
    var left = Math.ceil((c < 4 ? 4 : c < 8 ? 8 : 14) - c);
    var k = c < 4 ? 1 + 0.35 * ease(c / 4) : c < 8 ? 1.35 : 1.35 - 0.35 * ease((c - 8) / 6);
    ball.style.transform = say2.style.transform = "scale(" + (calm.matches ? 1.35 : k) + ")";
    arc.style.strokeDasharray = (s / 84 * 100).toFixed(2) + " 100";
    word.textContent = p; num.textContent = left; cyc.textContent = "Cycle " + (Math.floor(s / 14) + 1) + " of 6";
    if (p !== last) { last = p; say.textContent = p; }
    raf = requestAnimationFrame(tick);
  }
  go.hidden = false;
  go.addEventListener("click", function () {
    if (raf) return stop(false);
    phone.classList.add("go"); x.hidden = false; go.textContent = "Stop"; t0 = performance.now(); raf = requestAnimationFrame(tick);
    /* On phones the screen sits below the button: bring it up with its own close button in view. */
    var r = phone.getBoundingClientRect();
    if (r.top > window.innerHeight * 0.55 || r.bottom < 200) phone.scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" });
  });
  x.addEventListener("click", function () { stop(false); go.focus({ preventScroll: true }); });
})();
