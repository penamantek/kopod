// Scroll-driven trifold wallet. Sets --p, --oT, --oB and --camy;
// all geometry lives in styles.css.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var narrow = window.matchMedia("(max-width: 960px)");
  var stage = document.querySelector(".stage");
  var wallet = document.querySelector(".wallet");
  if (!stage || !wallet) return;

  // timeline stops, as fractions of the stage's scroll length
  // top flap opens (profile), then the bottom flap opens as the view
  // returns to the pockets (featured), then the view moves to the links
  var T = { topOpen: [0.06, 0.28], bottomOpen: [0.38, 0.56], backToCenter: [0.4, 0.54], toLinks: [0.7, 0.82] };
  var FOCUS_AT = { "panel-top": 0.33, "panel-center": 0.62, "panel-bottom": 0.92 };

  function seg(p, r) { return Math.min(1, Math.max(0, (p - r[0]) / (r[1] - r[0]))); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function progress() {
    var rect = stage.getBoundingClientRect();
    var run = stage.offsetHeight - window.innerHeight;
    return run > 0 ? Math.min(1, Math.max(0, -rect.top / run)) : 1;
  }

  var ticking = false;
  function render() {
    ticking = false;
    var p = progress();
    var oT = ease(seg(p, T.topOpen));
    var oB = ease(seg(p, T.bottomOpen));
    // pan only when the open wallet is taller than the viewport
    var camy = 0;
    var H = wallet.offsetHeight;
    if (3 * H > window.innerHeight - 90) {
      camy = H * oT * (1 - ease(seg(p, T.backToCenter))) - H * ease(seg(p, T.toLinks));
    }
    stage.style.setProperty("--p", p.toFixed(4));
    wallet.style.setProperty("--oT", oT.toFixed(4));
    wallet.style.setProperty("--oB", oB.toFixed(4));
    wallet.style.setProperty("--camy", camy.toFixed(1) + "px");
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(render); } }

  function scrollToProgress(p) {
    var top = stage.getBoundingClientRect().top + window.scrollY;
    var run = stage.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + p * run, behavior: "auto" });
  }

  // keyboard users: tabbing into a folded panel unfolds it
  wallet.addEventListener("focusin", function (e) {
    if (root.classList.contains("flat")) return;
    var panel = e.target.closest(".panel");
    if (!panel) return;
    for (var cls in FOCUS_AT) {
      if (panel.classList.contains(cls)) { scrollToProgress(FOCUS_AT[cls]); break; }
    }
  });

  function setMode() {
    if (reduce.matches) {
      root.classList.add("flat");
      window.removeEventListener("scroll", onScroll);
      wallet.style.removeProperty("--oT");
      wallet.style.removeProperty("--oB");
      wallet.style.removeProperty("--camy");
    } else {
      root.classList.remove("flat");
      window.addEventListener("scroll", onScroll, { passive: true });
      render();
    }
  }

  window.addEventListener("resize", onScroll);
  (reduce.addEventListener ? reduce.addEventListener("change", setMode) : reduce.addListener(setMode));
  (narrow.addEventListener ? narrow.addEventListener("change", render) : narrow.addListener(render));
  setMode();
})();
