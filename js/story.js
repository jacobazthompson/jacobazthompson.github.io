// Map engine shared by every project page.
// Each page sets window.STORY (data, places, layers, ramp, tip) and marks up
// <... data-center="lon,lat" data-zoom="9" data-layers="a,b"> on the opening chart and on each story step.
(function () {
  const { reducedMotion, colors, getStyle } = window.PORTFOLIO;
  const $ = (id) => document.getElementById(id);
  const box = $("story-map"), tip = $("tip"), place = $("place");
  const steps = Array.from(document.querySelectorAll("[data-center]"));
  const visible = {};   // layer id -> on or off
  const cfg = window.STORY(colors);

  // Views were framed for a map of 800 by 600 px, so zoom in a little on bigger maps and out on smaller ones.
  const fit = (zoom) => zoom + Math.max(-1.2, Math.min(0.5, Math.log2(Math.min((box.clientWidth || 800) / 800, (box.clientHeight || 600) / 600))));
  function readStep(el) {
    const n = (k, d) => (el.dataset[k] !== undefined ? Number(el.dataset[k]) : d);
    return {
      view: () => ({ center: el.dataset.center.split(",").map(Number), zoom: fit(n("zoom", 9)), pitch: n("pitch", 0), bearing: n("bearing", 0) }),
      layers: (el.dataset.layers || "").split(",").map((s) => s.trim()).filter(Boolean),
    };
  }

  // ---- Key above the map: color ramp, then one checkbox per layer with its symbol ----
  function symbol(s) {
    const line = (w, color, dash) => `<path d="M1 10H25" stroke="${color}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`;
    const draw = {
      fill: () => `<rect x="2" y="3" width="22" height="14" rx="3" fill="${s.color}" stroke="${s.stroke || "none"}"/>`,
      box: () => `<rect x="3" y="4" width="20" height="12" fill="none" stroke="${s.color}" stroke-width="2" stroke-dasharray="${s.dash || ""}"/>`,
      line: () => (s.casing ? line(6, s.casing, s.dash) : "") + line(3, s.color, s.dash),
      dot: () => `<circle cx="13" cy="10" r="7" fill="${s.color}" stroke="${s.stroke}" stroke-width="${s.width || 1.6}"/>`,
      ramp: () => s.colors.map((c, i) => `<rect x="${2 + (i * 22) / s.colors.length}" y="3" width="${22 / s.colors.length + 0.3}" height="14" fill="${c}"/>`).join(""),
    };
    return `<svg width="26" height="20" viewBox="0 0 26 20" aria-hidden="true">${draw[s.type]()}</svg>`;
  }
  function drawKey() {
    const key = $("key");
    key.textContent = "";
    if (cfg.ramp) {
      const r = document.createElement("div");
      r.className = "ramp";
      r.innerHTML = `<b></b><div class="ramp-steps">${cfg.ramp.steps.map((s) => `<i style="background:${s.color}"></i>`).join("")}</div><div class="ramp-labels">${cfg.ramp.steps.map((s) => `<span>${s.label}</span>`).join("")}</div>`;
      r.querySelector("b").textContent = cfg.ramp.title;
      key.appendChild(r);
    }
    cfg.layers.forEach((l) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.id = "layer-" + l.id;
      input.checked = !!visible[l.id];
      input.addEventListener("change", () => setVisible(l.id, input.checked));
      label.appendChild(input);
      label.insertAdjacentHTML("beforeend", symbol(l.symbol));
      label.append(l.label);
      key.appendChild(label);
    });
  }

  // ---- Chart beside the map ----
  function drawChart() {
    const el = $("chart"), ch = cfg.chart;
    if (!el || !ch) return;
    const w = el.clientWidth, h = 400, l = 74, r = 6, t = 34, b = 84;
    const y = (v) => t + (1 - v / ch.max) * (h - t - b), slot = (w - l - r) / ch.bars.length, bw = Math.min(130, slot * 0.6);
    const f = (v) => v.toLocaleString("en-US") + (ch.unit || "");
    let o = "";
    ch.ticks.forEach((v) => { o += `<line x1="${l}" x2="${w - r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${l - 8}" y="${y(v) + 5}" text-anchor="end">${f(v)}</text>`; });
    ch.bars.forEach((d, i) => {
      const c = l + slot * (i + 0.5), x = c - bw / 2, rad = Math.min(4, y(0) - y(d.value));
      o += `<path d="M${x},${y(0)}V${y(d.value) + rad}q0,-${rad} ${rad},-${rad}H${x + bw - rad}q${rad},0 ${rad},${rad}V${y(0)}Z" fill="${d.color}" stroke="var(--ink)" stroke-width="1.5"/>
        <text class="num" x="${c}" y="${y(d.value) - 9}" text-anchor="middle">${f(d.value)}</text>
        <text class="k" x="${c}" y="${h - 58}" text-anchor="middle">${d.label}</text>${d.sub ? `<text class="sub" x="${c}" y="${h - 38}" text-anchor="middle">${d.sub}</text>` : ""}`;
    });
    o += `<path d="M${l},${t}V${y(0)}H${w - r}" fill="none" stroke="var(--ink)" stroke-width="1.5"/><text class="k" transform="translate(16,${(t + y(0)) / 2}) rotate(-90)" text-anchor="middle">${ch.axis}</text>`;
    el.innerHTML = `<svg width="${w}" height="${h}" role="img" aria-label="${ch.alt}">${o}</svg>`;
  }

  drawKey();
  drawChart();
  if ($("chart") && cfg.chart) new ResizeObserver(drawChart).observe($("chart"));
  place.innerHTML = `<option value="">Jump to a place</option>` + cfg.places.map((p, i) => `<option value="${i}">${p.label}</option>`).join("");

  getStyle().then((basemap) => {
    const map = new maplibregl.Map({
      container: "story-map",
      style: basemap,
      ...readStep(steps[0]).view(),
      attributionControl: { compact: true },
      // Page scroll drives the story, so the map only zooms with Ctrl/Cmd + scroll or two fingers.
      cooperativeGestures: true,
    });
    map.addControl(new maplibregl.ScaleControl({ unit: "imperial" }), "bottom-left");

    function moveTo(view) {
      if (reducedMotion) map.jumpTo(view);
      else map.flyTo({ ...view, speed: 0.7, curve: 1.3, essential: false });
    }
    $("zoom-in").addEventListener("click", () => map.zoomIn());
    $("zoom-out").addEventListener("click", () => map.zoomOut());
    place.addEventListener("change", () => {
      const p = cfg.places[place.value];
      if (p) moveTo({ center: p.center, zoom: fit(p.zoom), pitch: 0, bearing: 0 });
    });

    function apply(id) {
      ["", "-casing"].forEach((s) => { if (map.getLayer(id + s)) map.setLayoutProperty(id + s, "visibility", visible[id] ? "visible" : "none"); });
    }
    setVisible = (id, on) => {
      visible[id] = on;
      const input = $("layer-" + id);
      if (input) input.checked = on;
      apply(id);
    };

    // ---- Data layers. Fills and lines go under the place names, points go on top ----
    function addLayers() {
      if (map.getSource("story")) return;
      map.addSource("story", { type: "geojson", data: cfg.data });
      const names = map.getStyle().layers.find((l) => l.type === "symbol" && /^place/.test(l["source-layer"] || ""));
      cfg.layers.forEach((l) => {
        const before = l.layer.type === "circle" || !names ? undefined : names.id;
        const base = { ...l.layer, source: "story", layout: { ...(l.layer.layout || {}), visibility: visible[l.id] ? "visible" : "none" } };
        // A wider dark line under a colored one keeps it readable on any background.
        if (l.casing) map.addLayer({ ...base, id: l.id + "-casing", paint: l.casing }, before);
        map.addLayer({ ...base, id: l.id }, before);
      });
      $("load").hidden = true;
    }
    map.on("style.load", addLayers);

    // ---- Hover or tap for values, so color is never the only way to read them ----
    function hideTip() { tip.style.display = "none"; }
    function showTip(e) {
      const ids = cfg.layers.filter((l) => l.tip && visible[l.id] && map.getLayer(l.id)).map((l) => l.id);
      const f = ids.length && map.queryRenderedFeatures(e.point, { layers: ids })[0];
      map.getCanvas().style.cursor = f ? "pointer" : "";
      if (!f) return hideTip();
      tip.innerHTML = cfg.tip(f.properties);
      tip.style.display = "block";
      const { x, y } = e.point, W = box.clientWidth, H = box.clientHeight;
      tip.style.left = Math.max(8, Math.min(W - tip.offsetWidth - 8, x + 14)) + "px";
      tip.style.top = (y + tip.offsetHeight + 24 > H ? Math.max(8, y - tip.offsetHeight - 12) : y + 16) + "px";
    }
    map.on("mousemove", (e) => { if (!e.originalEvent.buttons) showTip(e); });
    map.on("click", showTip);
    map.on("mouseout", hideTip);
    map.on("movestart", hideTip);

    // ---- Steps ----
    let active = -1;
    function activate(i) {
      if (i === active) return;
      const start = active === -1;
      active = i;
      steps.forEach((s, j) => s.classList.toggle("is-active", j === i));
      const s = readStep(steps[i]);
      cfg.layers.forEach((l) => setVisible(l.id, s.layers.includes(l.id)));
      place.value = "";
      if (start && i === 0) return;   // the map already opened on this view
      moveTo(s.view());
      $("map-status").textContent = "Map updated: " + steps[i].querySelector("h2").textContent;
    }
    activate(0);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && activate(steps.indexOf(en.target))),
      // On one-column screens the map covers the top half, so a step activates lower down.
      { rootMargin: window.matchMedia("(max-width: 1100px)").matches ? "-65% 0px -25% 0px" : "-45% 0px -45% 0px" }
    );
    steps.forEach((s) => io.observe(s));
  });

  // Replaced once the map exists; until then a checkbox only records the choice.
  function noMapYet(id, on) { visible[id] = on; }
  var setVisible = noMapYet;
})();
