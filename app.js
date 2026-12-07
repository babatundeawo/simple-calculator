(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const out = $("#out"), expr = $("#expr"), toastEl = $("#toast");
  const SYM = { "+": "+", "-": "−", "*": "×", "/": "÷" };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cur = "0", prev = null, op = null, fresh = false, error = false;
  let history = [];
  try { history = JSON.parse(localStorage.getItem("calc-history")) || []; } catch (e) {}

  const num = (n) => parseFloat(n.toPrecision(12));
  const str = (n) => {
    const v = num(n);
    if (v !== 0 && (Math.abs(v) >= 1e15 || Math.abs(v) < 1e-9)) return v.toExponential(6).replace(/\.?0+e/, "e");
    return String(v);
  };
  const pretty = (s) => {
    if (s.includes("e")) return s.replace("-", "−");
    const neg = s.startsWith("-"), [i, d] = s.replace("-", "").split(".");
    const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "−" : "") + g + (d !== undefined ? "." + d : "");
  };
  const calc = (a, b, o) => o === "+" ? a + b : o === "-" ? a - b : o === "*" ? a * b : b === 0 ? NaN : a / b;

  function render() {
    out.textContent = error ? "Can't divide by 0" : pretty(cur);
    const n = out.textContent.length;
    out.dataset.len = error ? "l" : n > 13 ? "l" : n > 9 ? "m" : "";
    expr.textContent = prev !== null ? pretty(str(prev)) + " " + SYM[op] : "";
    document.querySelectorAll(".op").forEach((b) => b.classList.toggle("on", fresh && b.dataset.o === op && prev !== null));
  }
  function buzz() { if (!reduce && navigator.vibrate) navigator.vibrate(8); }
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove("show"), 1600); }

  function digit(d) {
    if (error) clear();
    if (fresh) { cur = "0"; fresh = false; }
    if (cur.replace(/[-.]/g, "").length >= 15) return;
    cur = cur === "0" ? d : cur === "-0" ? "-" + d : cur + d;
  }
  function dot() { if (error) clear(); if (fresh) { cur = "0"; fresh = false; } if (!cur.includes(".")) cur += "."; }
  function operator(o) {
    if (error) return;
    if (op !== null && !fresh) {
      const r = calc(prev, parseFloat(cur), op);
      if (Number.isNaN(r)) { fail(); return; }
      prev = num(r); cur = str(r);
    } else if (op === null) prev = parseFloat(cur);
    op = o; fresh = true;
  }
  function equals() {
    if (op === null || error || fresh) return;
    const b = parseFloat(cur), r = calc(prev, b, op);
    if (Number.isNaN(r)) { fail(); return; }
    const line = pretty(str(prev)) + " " + SYM[op] + " " + pretty(str(b));
    cur = str(r); log(line, cur);
    prev = null; op = null; fresh = true;
  }
  function fail() { error = true; cur = "0"; prev = null; op = null; fresh = true; }
  function clear() { cur = "0"; prev = null; op = null; fresh = false; error = false; }
  function back() { if (error) return clear(); if (fresh) return; cur = cur.length > 1 && cur !== "-0" ? cur.slice(0, -1) : "0"; if (cur === "-") cur = "0"; }
  function sign() { if (error) return; cur = cur.startsWith("-") ? cur.slice(1) : cur === "0" && !fresh ? "-0" : "-" + cur; if (cur === "-0" && fresh) cur = "0"; }
  function pct() { if (error) return; cur = str(parseFloat(cur) / 100); fresh = true; }

  const actions = { clear, back, sign, pct, dot, eq: equals };
  function press(el) {
    if (el.dataset.d) digit(el.dataset.d);
    else if (el.dataset.o) operator(el.dataset.o);
    else if (actions[el.dataset.a]) actions[el.dataset.a]();
    buzz(); render();
  }
  $("#keys").addEventListener("click", (e) => { const b = e.target.closest(".k"); if (b) press(b); });

  const keyMap = { Enter: "[data-a=eq]", "=": "[data-a=eq]", Backspace: "[data-a=back]", Escape: "[data-a=clear]", Delete: "[data-a=clear]", ".": "[data-a=dot]", ",": "[data-a=dot]", "%": "[data-a=pct]", x: "[data-o='*']", X: "[data-o='*']" };
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
    if (e.target.closest("button") && (e.key === "Enter" || e.key === " ")) return;
    let sel = keyMap[e.key];
    if (!sel && /^[0-9]$/.test(e.key)) sel = `[data-d="${e.key}"]`;
    if (!sel && "+-*/".includes(e.key) && e.key.length === 1) sel = `[data-o="${e.key}"]`;
    const b = sel && $("#keys " + sel);
    if (!b) return;
    e.preventDefault(); press(b);
    b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 90);
  });

  // History tape
  const tape = $("#tape"), tapeBtn = $("#tape-btn"), list = $("#tape-list");
  function log(line, res) {
    history.unshift({ line, res }); history = history.slice(0, 30);
    try { localStorage.setItem("calc-history", JSON.stringify(history)); } catch (e) {}
    drawTape();
  }
  function drawTape() {
    list.textContent = "";
    history.forEach((h) => {
      const li = document.createElement("li"), b = document.createElement("button"), s = document.createElement("small");
      s.textContent = h.line + " ="; b.append(s, document.createTextNode(pretty(h.res)));
      b.addEventListener("click", () => { cur = h.res; prev = null; op = null; fresh = true; error = false; render(); setTape(false); });
      li.append(b); list.append(li);
    });
  }
  function setTape(open) {
    tape.hidden = !open; tapeBtn.setAttribute("aria-expanded", open);
    tapeBtn.setAttribute("aria-label", open ? "Hide history" : "Show history");
  }
  tapeBtn.addEventListener("click", () => setTape(tape.hidden));
  $("#tape-clear").addEventListener("click", () => { history = []; try { localStorage.removeItem("calc-history"); } catch (e) {} drawTape(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !tape.hidden) setTape(false); });
  drawTape();

  $("#copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(out.textContent.replace(/,/g, "").replace("−", "-")); toast("Copied"); }
    catch (e) { toast("Copy not available here"); }
  });

  // Theme
  $("#theme").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("calc-theme", root.dataset.theme); } catch (e) {}
  });

  // Install
  const installBtn = $("#install"), ios = $("#ios");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let deferred = null;
  if (!standalone && isIOS) installBtn.hidden = false;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; if (!standalone) installBtn.hidden = false; });
  addEventListener("appinstalled", () => { installBtn.hidden = true; deferred = null; toast("Installed"); });
  installBtn.addEventListener("click", async () => {
    if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; installBtn.hidden = true; }
    else ios.showModal();
  });

  // Service worker with safe update flow
  if ("serviceWorker" in navigator) {
    const bar = $("#update");
    addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").then((reg) => {
        const watch = (w) => w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) bar.hidden = false; });
        if (reg.waiting && navigator.serviceWorker.controller) bar.hidden = false;
        reg.addEventListener("updatefound", () => watch(reg.installing));
        $("#refresh").addEventListener("click", () => (reg.waiting || reg.installing || {}).postMessage?.({ type: "SKIP_WAITING" }));
      }).catch(() => {});
    });
    let reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (!reloading) { reloading = true; location.reload(); } });
  }
  render();
})();
