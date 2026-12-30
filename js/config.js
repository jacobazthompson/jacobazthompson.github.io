// Shared settings: map colors and the CARTO basemap (free with attribution, no API key).
(function () {
  // Every map color lives here, and tools/check_contrast.py reads this block, so keep it valid JSON.
  const PALETTE = /*palette*/{
    "land": "#26211c", "water": "#15171a", "road": "#3a332b", "ink": "#f6efe6", "bg": "#181512", "mute": "#b5a99c",
    "accent": "#ff8c42",
    "green": ["#4f9d7f", "#66b293", "#89cdab", "#b4e3ca", "#e6f7ec"],
    "ndvi": ["#ecd08c", "#c98a35", "#8a8178", "#3fa79e", "#93dbcf"],
    "purple": "#9478dc", "orange": "#ff8c42", "county": "#b5a99c"
  }/*end*/;

  const BASEMAP = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

  // Recolor the CARTO style to the site's own land, water and road colors.
  // CARTO renamed its source layers in late 2026, so match on word stems that cover both sets of names.
  function tint(style, c) {
    const set = (l, k, v) => { l.paint = { ...l.paint, [k]: v }; };
    const is = (l, re) => re.test(l["source-layer"] || "");
    style.layers = style.layers.filter((l) => !is(l, /^(landcover|landuse|park|building)/) && l.id !== "water_shadow");
    style.layers.forEach((l) => {
      if (l.type === "background") set(l, "background-color", c.land);
      else if (l.type === "fill" && is(l, /^water/)) set(l, "fill-color", c.water);
      else if (l.type === "line" && is(l, /^water/)) set(l, "line-color", c.water);
      else if (l.type === "line" && is(l, /^bound/)) set(l, "line-color", c.mute);
      else if (l.type === "line") set(l, "line-color", c.road);
      else if (l.type === "symbol") {
        set(l, "text-color", is(l, /^place/) ? c.ink : c.mute);
        set(l, "text-halo-color", is(l, /^water/) ? c.water : c.land);
      }
    });
    return style;
  }

  window.PORTFOLIO = {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    colors: PALETTE,
    // Resolves to the tinted basemap, or a plain background after 6 seconds without a response,
    // so the project data still draws if the basemap can't be reached.
    getStyle() {
      const c = PALETTE;
      const plain = { version: 8, sources: {}, layers: [{ id: "background", type: "background", paint: { "background-color": c.land } }] };
      const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 6000));
      const load = fetch(BASEMAP).then((r) => (r.ok ? r.json() : null)).then((s) => s && tint(s, c)).catch(() => null);
      return Promise.race([load, timeout]).then((s) => s || plain);
    },
  };
})();
