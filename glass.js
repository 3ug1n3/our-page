/* Liquid glass: real edge bending where the browser can do it (Chrome, Edge, Android), light that follows you, and bars you can drag.
   Safari cannot bend a page's backdrop, so there the glass stays blur, shine and colour. Nothing here is needed for the page to work. */
(() => {
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches, $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const GLASS = "#tabbar,#fab,.demo-bar,.addm-list,.film-pill,.film-x";
  // Chrome, Edge, Android and the browsers inside Android apps; every browser on an iPhone is Safari underneath
  const chromium = (navigator.userAgentData && navigator.userAgentData.brands || []).some(b => /Chromium/.test(b.brand)) || (/Chrome\/(\d+)/.test(navigator.userAgent) && +RegExp.$1 >= 100 && !/iPhone|iPad|CriOS/.test(navigator.userAgent));
  const canBend = chromium && CSS.supports("backdrop-filter", "url(#a)") && !matchMedia("(prefers-reduced-transparency: reduce)").matches;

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
    if (!maps.has(id)) { if (maps.size > 24) { const used = new Set($$(GLASS).map(e => e._lens)); for (const k of maps.keys()) if (!used.has(k)) { maps.delete(k); const old = document.getElementById(k); if (old) old.remove(); } } // only lenses nobody wears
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

  // ── drag: hold the highlight and slide it along the bar; the tab under it opens when you let go ──
  let hold = null;
  addEventListener("pointerdown", e => { if (hold || e.button || !e.isPrimary) return; const bar = e.target.closest && e.target.closest("#tabbar,.seg,.choice[data-ch]"); if (!bar || (bar.id === "tabbar" && innerWidth >= 900)) return;
    const pill = bar.querySelector(".ind,.pill"), keys = $$("button", bar); if (!pill || keys.length < 2) return; hold = { bar, pill, keys, x: e.clientX, id: e.pointerId, on: false }; }, { passive: true });
  addEventListener("pointermove", e => { const h = hold; if (!h || e.pointerId !== h.id) return; if (!h.bar.isConnected) { hold = null; return; }
    if (!h.on) { if (Math.abs(e.clientX - h.x) < 8) return; h.on = true; h.now = h.keys.findIndex(b => b.matches(".active,.on")); h.bar.classList.add("grab"); h.lx = e.clientX; h.lt = e.timeStamp; h.v = 0; try { h.bar.setPointerCapture(e.pointerId); } catch (x) {} } // once it slides, the page cannot take the finger back
    const b = h.bar.getBoundingClientRect(), k = h.bar.offsetWidth / b.width, x = (e.clientX - b.left) * k, w = h.pill.offsetWidth, lo = h.keys[0].offsetLeft, last = h.keys[h.keys.length - 1], hi = last.offsetLeft + last.offsetWidth - w, left = Math.min(hi, Math.max(lo, x - w / 2));
    const end = last.offsetLeft + last.offsetWidth, at = Math.min(h.keys.length - 1, Math.max(0, Math.floor((x - lo) / (end - lo) * h.keys.length))); // equal shares of the bar, so tabs changing width never confuse it
    // `translate`, not `transform`: the lifted drop is scaled, and scale would multiply a transform's distance
    if (h.bar.id === "tabbar") { const n = h.keys.length, f = Math.min(1, Math.max(0, (x - lo) / (end - lo) * n - at)), lean = (f - .5) * .4, u = (hi - lo) / (n - 1); h.pill.style.translate = `${Math.min(hi, Math.max(lo, lo + (at + lean) * u))}px ${h.keys[0].offsetTop}px`; } // sits on the tab that is open, leaning towards the finger
    else h.pill.style.translate = `${left - lo}px 0`;
    // like a drop: the faster it slides the longer and flatter it gets, and it calms down when the finger rests
    const dt = e.timeStamp - h.lt; if (dt > 8) { h.v = h.v * .6 + Math.abs(e.clientX - h.lx) / dt * .4; h.lx = e.clientX; h.lt = e.timeStamp; } const put = v => { const ends = Math.min(1, Math.max(0, Math.min(left - lo, hi - left)) / 24), q = calm() ? 0 : Math.min(1, v / 1.1) * ends; h.pill.style.setProperty("--sx", (q * .09).toFixed(3)); h.pill.style.setProperty("--sy", (q * -.1).toFixed(3)); };
    put(h.v); clearTimeout(h.rest); h.rest = setTimeout(() => { h.v = 0; put(0); }, 90);
    if (at !== h.now) { h.now = at; if (navigator.vibrate && e.pointerType === "touch") try { navigator.vibrate(6); } catch (x) {} } h.keys.forEach((q, i) => q.classList.toggle("near", i === at)); }, { passive: true });
  const drop = e => { const h = hold; if (!h || e.pointerId !== h.id) return; hold = null; if (!h.on) return; clearTimeout(h.rest); h.pill.style.removeProperty("--sx"); h.pill.style.removeProperty("--sy"); h.bar.classList.remove("grab"); h.keys.forEach(q => q.classList.remove("near"));
    const stop = c => { if (c.isTrusted && h.bar.contains(c.target)) { c.stopPropagation(); c.preventDefault(); } }; addEventListener("click", stop, true); setTimeout(() => removeEventListener("click", stop, true), 60);
    const to = h.keys[h.now], back = e.type === "pointercancel" || to.matches(".active,.on"); dispatchEvent(new CustomEvent("glass:settle", { detail: back ? "back" : "on" })); const was = document.activeElement, keys = was && h.bar.contains(was) && was.matches(":focus-visible"); if (!back) { if (keys) to.focus({ preventScroll: true }); else if (was && h.bar.contains(was)) was.blur(); to.click(); } };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);

  // ── what is behind the glass ──
  const tones = new Map(), lum = (r, g, b) => (.2126 * r + .7152 * g + .0722 * b) / 255, urlOf = e => { const u = getComputedStyle(e).backgroundImage.match(/url\("((?:[^"\\]|\\.)*)"\)/); return u && u[1].replace(/\\(.)/g, "$1"); };
  // average brightness of a picture, worked out once from a tiny copy
  function tone(src) { if (tones.has(src)) return tones.get(src); tones.set(src, null); if (/^https?:/.test(src) && !src.startsWith(location.origin)) return null; if (tones.size > 200) tones.clear(); const i = new Image(); i.onload = () => { try { const c = document.createElement("canvas"); c.width = c.height = 6; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0, 6, 6); const d = x.getImageData(0, 0, 6, 6).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += lum(d[k], d[k + 1], d[k + 2]); tones.set(src, s / 36); look(); } catch (e) {} }; i.src = src; return null; }
  const bar = $("#tabbar"), base = () => document.documentElement.dataset.mode === "dark" ? .1 : .95;
  function toneAt(x, y) { for (const e of document.elementsFromPoint(x, y)) { if (bar.contains(e) || e.closest("#fab,.demo-bar,.addm")) continue;
      if (e.tagName === "IMG" && /tile\.openstreetmap/.test(e.src)) return document.documentElement.dataset.mode === "dark" ? .18 : .86; // maps are shown dark in dark mode
      if (e.tagName === "IMG" && e.currentSrc) { const t = tone(e.currentSrc); if (t != null) return t; continue; } const u = e.classList.contains("phero") && urlOf(e); if (u) { const t = tone(u); if (t != null) return t * .8; continue; }
      const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); if (c && /^rgb/.test(getComputedStyle(e).backgroundColor) && (c[3] === undefined || +c[3] > .6)) return lum(+c[0], +c[1], +c[2]); } return base(); }
  // a small bar turns dark over dark pictures and light over bright ones, whatever the page's own mode
  let waiting = 0; function look() { if (waiting || !bar) return; waiting = setTimeout(() => { waiting = 0; if (innerWidth >= 900 || document.body.classList.contains("gated") || document.querySelector(".film,.lightbox")) return; const b = bar.getBoundingClientRect(), dark = document.documentElement.dataset.mode === "dark"; let s = 0; const at = [.08, .29, .5, .71, .92]; let lo = 1, hi = 0; at.forEach(k => { const t = toneAt(b.left + b.width * k, b.top + b.height / 2); s += t; lo = Math.min(lo, t); hi = Math.max(hi, t); }); s /= at.length; bar.toggleAttribute("data-mixed", hi - lo > .4); // half bright, half dark: thicker glass
      const now = bar.dataset.under, next = dark ? (s > (now === "light" ? .5 : .6) ? "light" : "") : (s < (now === "dark" ? .54 : .42) ? "dark" : ""); if (next === (now || "")) return; if (next) bar.dataset.under = next; else delete bar.dataset.under; }, 110); }
  addEventListener("scroll", look, { passive: true });

  // ── computer: colour from the photos beside it spills onto the side bar, mirrored, and moves as you scroll ──
  let spill = null, sheetEl = null, plan = ""; function pour() { if (!bar || innerWidth < 900) { if (spill) { spill.remove(); spill = null; plan = ""; } return; }
    if (!spill) { spill = document.createElement("span"); spill.className = "spill"; spill.setAttribute("aria-hidden", "true"); sheetEl = document.createElement("span"); spill.appendChild(sheetEl); bar.prepend(spill); }
    const b = bar.getBoundingClientRect(), list = []; $$("#screen :is(.phero,.scrap-bg,.otd-card img,.gallery .ph img)").forEach(e => { if (list.length > 13 || e.closest(".page-out")) return; const r = (e.className === "scrap-bg" ? e.parentNode : e).getBoundingClientRect(), gap = r.left - b.right; if (!r.width || gap > 60 || gap < 0) return; const src = e.tagName === "IMG" ? e.currentSrc || e.src : urlOf(e); if (src) list.push({ src, x: b.width + gap - r.width, y: r.top + scrollY - b.top, w: r.width, h: r.height }); });
    const key = list.map(l => [l.src.length, l.src.slice(-24), Math.round(l.y), Math.round(l.w)]).join("|"); if (key !== plan) { plan = key; const gone = sheetEl; gone.classList.add("out"); setTimeout(() => gone.remove(), 420); sheetEl = document.createElement("span"); spill.appendChild(sheetEl); if (sheetEl.animate && !calm()) sheetEl.animate([{ opacity: 0 }, {}], { duration: 380, easing: "ease-out" }); list.forEach(l => { const d = document.createElement("i"); d.style.cssText = `left:${l.x}px;top:${l.y}px;width:${l.w}px;height:${l.h}px`; d.style.backgroundImage = `url("${l.src.replace(/"/g, "%22")}")`; sheetEl.appendChild(d); }); }
    slide(); }
  const slide = () => { if (spill) sheetEl.style.transform = `translate3d(0,${-scrollY}px,0)`; }; addEventListener("scroll", slide, { passive: true });
  let soon = 0; const fresh = () => { clearTimeout(soon); soon = setTimeout(() => { pour(); look(); }, 40); }; if ($("#screen")) new MutationObserver(fresh).observe($("#screen"), { childList: true, subtree: true }); addEventListener("resize", fresh); addEventListener("load", fresh, true); new MutationObserver(fresh).observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] }); fresh();

  // ── keep every piece of glass fitted ──
  if (canBend) { const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", 0); svg.setAttribute("height", 0); svg.setAttribute("aria-hidden", "true"); svg.style.cssText = "position:absolute;pointer-events:none"; defs = document.createElementNS(NS, "defs"); svg.appendChild(defs); document.body.appendChild(svg); document.documentElement.classList.add("bend");
    const ro = new ResizeObserver(list => list.forEach(x => lens(x.target))), seen = new WeakSet(), fit = () => $$(GLASS).forEach(e => { if (!seen.has(e)) { seen.add(e); ro.observe(e); } });
    fit(); new MutationObserver(fit).observe(document.body, { childList: true }); }
})();
