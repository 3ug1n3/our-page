/* Liquid glass: real edge bending where the browser can do it (Chrome, Edge, Android), light that follows you, and bars you can drag.
   Safari cannot bend a page's backdrop, so there the glass stays blur, shine and colour. Nothing here is needed for the page to work. */
(() => {
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches, $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const GLASS = "#tabbar,#fab,.demo-bar,.addm-list,.film-pill,.film-x";
  const brands = (navigator.userAgentData && navigator.userAgentData.brands || []).some(b => /Chromium/.test(b.brand));
  const canBend = brands && CSS.supports("backdrop-filter", "url(#a)") && !matchMedia("(prefers-reduced-transparency: reduce)").matches;

  // ── the lens: a map that says, for every point near the edge, where to take the picture from ──
  const NS = "http://www.w3.org/2000/svg", maps = new Map(); let defs = null;
  function lensMap(w, h, r, edge) { const q = w * h > 60000 ? 2 : 1, W = Math.max(2, Math.round(w / q)), H = Math.max(2, Math.round(h / q)), c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d"), d = x.createImageData(W, H), p = d.data, hw = w / 2, hh = h / 2; r = Math.min(r, hw, hh);
    for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k += 4) { const px = (i + .5) * q - hw, py = (j + .5) * q - hh, ax = Math.abs(px) - (hw - r), ay = Math.abs(py) - (hh - r);
      let nx = 0, ny = 0, deep; if (ax > 0 && ay > 0) { const l = Math.hypot(ax, ay) || 1; nx = ax / l; ny = ay / l; deep = r - l; } else if (ax > ay) { nx = 1; deep = r - ax; } else { ny = 1; deep = r - ay; }
      // a rounded rim: no bending on the flat top, strongest at the very edge
      const t = Math.min(1, Math.max(0, 1 - deep / edge)), m = deep < 0 ? 0 : 1 - Math.sqrt(1 - t * t * .98);
      p[k] = 127.5 - Math.sign(px) * nx * m * 127; p[k + 1] = 127.5 - Math.sign(py) * ny * m * 127; p[k + 2] = 128; p[k + 3] = 255; }
    x.putImageData(d, 0, 0); return c.toDataURL(); }
  function lens(el) { const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return; const r = Math.round(el.classList.contains("addm-list") ? 24 : parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0), rad = Math.min(r, w / 2, h / 2), id = `lens-${w}-${h}-${Math.round(rad)}`;
    if (el._lens === id) return; el._lens = id;
    if (!maps.has(id)) { if (maps.size > 24) { maps.clear(); defs.textContent = ""; }
      const edge = Math.min(26, h * .42), f = document.createElementNS(NS, "filter"); f.id = id; for (const [k, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" })) f.setAttribute(k, v);
      const im = document.createElementNS(NS, "feImage"); for (const [k, v] of Object.entries({ href: lensMap(w, h, rad, edge), x: 0, y: 0, width: w, height: h, preserveAspectRatio: "none", result: "m" })) im.setAttribute(k, v);
      const dm = document.createElementNS(NS, "feDisplacementMap"); for (const [k, v] of Object.entries({ in: "SourceGraphic", in2: "m", scale: Math.round(edge * 2.6), xChannelSelector: "R", yChannelSelector: "G" })) dm.setAttribute(k, v);
      f.append(im, dm); defs.appendChild(f); maps.set(id, 1); }
    el.style.setProperty("--lens", `url(#${id})`); }

  // ── light: the bright rim turns with the pointer on a computer and with scrolling on a phone ──
  let angle = 0, want = 0, moving = false; const turn = () => { angle += (want - angle) * .16; $$(GLASS).forEach(e => e.style.setProperty("--lit", angle.toFixed(1) + "deg")); if (Math.abs(want - angle) > .3) requestAnimationFrame(turn); else moving = false; };
  const aim = a => { want = a; if (!moving && !calm()) { moving = true; requestAnimationFrame(turn); } };
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") aim((e.clientX / innerWidth - .5) * 90 + (e.clientY / innerHeight - .5) * 40); }, { passive: true });
  addEventListener("scroll", () => { if (innerWidth < 900) aim(Math.sin(scrollY / 420) * 46); }, { passive: true });

  // ── touch: glass fills with light from under the finger ──
  addEventListener("pointerdown", e => { const g = e.target.closest && e.target.closest("#tabbar,.addm-list,#fab,.film-pill,.film-x"); if (!g || calm() || !g.animate) return;
    const b = g.getBoundingClientRect(), k = g.offsetWidth / b.width || 1, s = document.createElement("span"); s.className = "glow"; s.setAttribute("aria-hidden", "true"); s.style.cssText = `--x:${(e.clientX - b.left) * k}px;--y:${(e.clientY - b.top) * k + g.scrollTop}px`; g.appendChild(s);
    s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, fill: "forwards" });
    const move = m => { s.style.setProperty("--x", (m.clientX - b.left) * k + "px"); s.style.setProperty("--y", (m.clientY - b.top) * k + g.scrollTop + "px"); };
    const end = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); const rm = () => s.remove(); s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: "forwards" }).finished.then(rm, rm); };
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerup", end); addEventListener("pointercancel", end); }, { passive: true });

  // ── drag: hold the highlight and slide it along the bar; the tab under it opens when you let go ──
  let hold = null;
  addEventListener("pointerdown", e => { if (hold || e.button || !e.isPrimary) return; const bar = e.target.closest && e.target.closest("#tabbar,.seg"); if (!bar || (bar.id === "tabbar" && innerWidth >= 900)) return;
    const pill = bar.querySelector(".ind,.pill"), keys = $$("[data-tab],[data-segk]", bar); if (!pill || keys.length < 2) return; hold = { bar, pill, keys, x: e.clientX, id: e.pointerId, on: false }; }, { passive: true });
  addEventListener("pointermove", e => { const h = hold; if (!h || e.pointerId !== h.id) return; if (!h.bar.isConnected) { hold = null; return; }
    if (!h.on) { if (Math.abs(e.clientX - h.x) < 8) return; h.on = true; h.now = h.keys.findIndex(b => b.matches(".active,.on")); h.bar.classList.add("grab"); }
    const b = h.bar.getBoundingClientRect(), k = h.bar.offsetWidth / b.width, x = (e.clientX - b.left) * k, w = h.pill.offsetWidth, lo = h.keys[0].offsetLeft, last = h.keys[h.keys.length - 1], hi = last.offsetLeft + last.offsetWidth - w, left = Math.min(hi, Math.max(lo, x - w / 2));
    h.pill.style.transform = h.bar.id === "tabbar" ? `translate3d(${left}px,${h.keys[0].offsetTop}px,0)` : `translate3d(${left - lo}px,0,0)`;
    const at = h.keys.reduce((m, q, i) => Math.abs(q.offsetLeft + q.offsetWidth / 2 - left - w / 2) < Math.abs(h.keys[m].offsetLeft + h.keys[m].offsetWidth / 2 - left - w / 2) ? i : m, 0);
    if (at !== h.now) { h.now = at; if (navigator.vibrate && e.pointerType === "touch") try { navigator.vibrate(6); } catch (x) {} } h.keys.forEach((q, i) => q.classList.toggle("near", i === at)); }, { passive: true });
  const drop = e => { const h = hold; if (!h || e.pointerId !== h.id) return; hold = null; if (!h.on) return; h.bar.classList.remove("grab"); h.keys.forEach(q => q.classList.remove("near"));
    const stop = c => { if (c.isTrusted && h.bar.contains(c.target)) { c.stopPropagation(); c.preventDefault(); } }; addEventListener("click", stop, true); setTimeout(() => removeEventListener("click", stop, true), 60);
    const to = h.keys[h.now], back = e.type === "pointercancel" || to.matches(".active,.on"); dispatchEvent(new Event("glass:settle")); if (!back) to.click(); };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);

  // ── keep every piece of glass fitted ──
  if (canBend) { const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", 0); svg.setAttribute("height", 0); svg.setAttribute("aria-hidden", "true"); svg.style.cssText = "position:absolute;pointer-events:none"; defs = document.createElementNS(NS, "defs"); svg.appendChild(defs); document.body.appendChild(svg); document.documentElement.classList.add("bend");
    const ro = new ResizeObserver(list => list.forEach(x => lens(x.target))), seen = new WeakSet(), fit = () => $$(GLASS).forEach(e => { if (!seen.has(e)) { seen.add(e); ro.observe(e); } });
    fit(); new MutationObserver(fit).observe(document.body, { childList: true }); }
})();
