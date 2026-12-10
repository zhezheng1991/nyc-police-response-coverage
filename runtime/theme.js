"use strict";
(() => {
  // src/agent/output/arcgis-cdn.ts
  var NOVA_ARCGIS_JS_VERSION = "5.2.4";
  var ARCGIS_JS_ORIGIN = "https://js.arcgis.com";
  var NOVA_ARCGIS_JS_BASE_URL = `${ARCGIS_JS_ORIGIN}/${NOVA_ARCGIS_JS_VERSION}/`;
  var ARCGIS_JS_BASE_URL = NOVA_ARCGIS_JS_BASE_URL;

  // src/protocol/app-design.ts
  var DENSITY = { compact: [4, 8, 12], balanced: [8, 16, 24], editorial: [16, 32, 64] };
  var CORNERS = { role: [8, 16], crisp: [2, 4], soft: [8, 12], rounded: [16, 24] };
  function resolveAppSurface(tokens = {}) {
    var _a, _b, _c, _d;
    const style = { motion: "subtle", ...tokens.style };
    if (typeof style.density !== "string" || !Object.hasOwn(DENSITY, style.density))
      delete style.density;
    if (typeof style.corners !== "string" || !Object.hasOwn(CORNERS, style.corners))
      delete style.corners;
    if (!style.density && ((_a = tokens.spacing) == null ? void 0 : _a.gap) === void 0) style.density = "compact";
    if (!style.corners && tokens.radius === void 0) style.corners = "role";
    if (style.elevation) delete style.depth;
    else if (!style.depth) style.elevation = "glass";
    const gap = DENSITY[(_b = style.density) != null ? _b : "compact"][1];
    return {
      style,
      spacing: { gap, padding: gap, ...tokens.spacing },
      radius: (_d = tokens.radius) != null ? _d : CORNERS[(_c = style.corners) != null ? _c : "role"][1],
      overlay: { opacity: 0.54, blur: 8, ...tokens.overlay }
    };
  }
  var APP_ARCGIS_THEME_LINK_ID = "app-arcgis-theme";
  var APP_DESIGN_STYLE_ID = "app-design-style";
  var PALETTE_PROPERTIES = {
    background: "--calcite-color-background",
    surface: "--calcite-color-foreground-1",
    surfaceRaised: "--calcite-color-foreground-2",
    foreground: "--calcite-color-text-1",
    foregroundMuted: "--calcite-color-text-2",
    border: "--calcite-color-border-1",
    accent: "--calcite-color-brand",
    accentHover: "--calcite-color-brand-hover",
    accentActive: "--calcite-color-brand-press",
    accentLabel: "--calcite-color-text-inverse",
    success: "--calcite-color-status-success",
    warning: "--calcite-color-status-warning",
    danger: "--calcite-color-status-danger",
    info: "--calcite-color-status-info",
    chrome: "--app-chrome",
    chromeText: "--app-chrome-text",
    chromeAccent: "--app-chrome-accent"
  };
  var chromeDerived = (palette) => [
    ...palette.chromeText === void 0 ? ["--app-chrome-text: var(--calcite-color-text-inverse);"] : [],
    ...palette.chromeAccent === void 0 ? ["--app-chrome-accent: var(--app-chrome-text);"] : [],
    "--app-chrome-muted: color-mix(in srgb, var(--app-chrome-text) 76%, var(--app-chrome));",
    "--app-chrome-border: color-mix(in srgb, var(--app-chrome-text) 24%, var(--app-chrome));",
    "--app-chrome-block: transparent;",
    "--app-header-figure: var(--app-chrome-accent);",
    "--app-header-link: var(--app-chrome-text);"
  ];
  var FIGURE_MONO = '"Cascadia Mono", Consolas, "SF Mono", Menlo, "DejaVu Sans Mono", monospace';
  function styleRules(style, typography, tokens) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
    const root = [];
    const rules = [];
    const scoped = (selectors, declarations) => rules.push({
      selector: selectors.map((selector) => `:root[data-design] ${selector}`).join(",\n"),
      declarations
    });
    if (style.panels === "rail") {
      root.push(
        "--app-main-pad: 0px;",
        "--app-main-gap: 0px;",
        "--app-panel-align: stretch;",
        "--app-panel-radius: 0px;",
        "--app-panel-edge: 0px;",
        "--app-view-radius: 0px;",
        "--app-view-edge: 0px;"
      );
    }
    if (style.edges === "bold") {
      root.push("--app-edge-width: 2px;", "--app-border: var(--calcite-color-text-1);");
    } else if (style.edges === "none") {
      root.push("--app-edge-width: 0px;");
    }
    if (style.depth === "soft") {
      root.push(
        "--app-rest-shadow: 0 1px 2px rgb(0 0 0 / 0.06), 0 14px 28px -18px rgb(0 0 0 / 0.28);"
      );
    }
    const spaces = style.density && DENSITY[style.density];
    if (spaces) {
      root.push(
        `--app-space-small: ${spaces[0]}px;`,
        `--app-gap: ${(_b = (_a = tokens.spacing) == null ? void 0 : _a.gap) != null ? _b : spaces[1]}px;`,
        `--app-gap-in-card: ${(_d = (_c = tokens.spacing) == null ? void 0 : _c.gap) != null ? _d : spaces[1]}px;`,
        `--app-space-group: ${spaces[2]}px;`,
        `--app-pad: ${(_f = (_e = tokens.spacing) == null ? void 0 : _e.padding) != null ? _f : spaces[1]}px;`,
        `--app-block-pad: ${((_g = tokens.spacing) == null ? void 0 : _g.padding) === void 0 || tokens.spacing.padding === spaces[1] ? spaces[1] : Math.min(tokens.spacing.padding, BLOCK_PADDING_LIMIT)}px;`
      );
    }
    const corners = style.corners && CORNERS[style.corners];
    if (corners) {
      const control = controlRadius((_h = tokens.radius) != null ? _h : corners[1], style.corners);
      root.push(
        `--app-card-corner: ${(_i = tokens.radius) != null ? _i : corners[1]}px;`,
        `--app-radius: ${(_j = tokens.radius) != null ? _j : corners[1]}px;`,
        `--app-control-radius: ${control}px;`,
        "--app-pill-radius: 9999px;",
        ...APP_CONTROL_CORNER_PROPERTIES.map((property) => `${property}: var(--app-control-radius);`)
      );
    }
    if (style.elevation || style.depth) {
      const shadow = style.elevation === "lines" || style.depth === "flat" ? "none" : "0 2px 8px rgb(0 0 0 / 0.12)";
      if (style.depth !== "soft" || style.elevation === "lines")
        root.push(`--app-rest-shadow: ${shadow};`);
      root.push(`--app-overlay-shadow: ${shadow};`);
      if (!style.edges) root.push("--app-edge-width: 1px;");
      if (style.elevation && style.elevation !== "glass")
        root.push(
          "--app-overlay: var(--app-surface);",
          "--app-overlay-opacity: 1;",
          "--app-overlay-blur: 0px;"
        );
    }
    if (style.figureTone === "accent") root.push("--app-figure-color: var(--app-accent);");
    if (root.length > 0) rules.push({ selector: ":root[data-design] body", declarations: root });
    if (typography.displayFamily !== void 0) {
      scoped(
        [
          "#app-title",
          ".app-page-section-title",
          ...style.titles === "caps" ? [] : [".app-region-title", ".app-block-title"]
        ],
        [`font-family: ${typography.displayFamily};`]
      );
    }
    if (style.titles === "caps") {
      scoped(
        [".app-region-title", ".app-block-title"],
        ["text-transform: uppercase;", "letter-spacing: 0.07em;", "font-weight: 700;"]
      );
      scoped([".app-block-title"], ["font-size: calc(0.75rem * var(--app-type-scale, 1));"]);
      scoped([".app-region-title"], ["font-size: calc(0.8125rem * var(--app-type-scale, 1));"]);
    }
    if (style.figures === "display") {
      scoped(
        [".app-block-value"],
        [
          ...typography.displayFamily !== void 0 ? [`font-family: ${typography.displayFamily};`] : [],
          "font-size: max(2.25rem, calc(var(--app-heading-size, 0px) + 16px));",
          ...typography.titleWeight !== void 0 ? [`font-weight: ${typography.titleWeight};`] : [],
          "letter-spacing: -0.02em;",
          "line-height: 1.05;"
        ]
      );
      scoped(
        [".app-region-header .app-block-value"],
        ["font-size: max(1.6rem, calc(var(--app-heading-size, 0px) + 8px));"]
      );
    } else if (style.figures === "mono") {
      scoped(
        [".app-block-value", ".app-block-chart-value", ".app-gauge-percent"],
        [`font-family: ${FIGURE_MONO};`, "letter-spacing: -0.02em;"]
      );
    }
    return rules;
  }
  var NEUTRAL_ROLES = [
    "background",
    "surface",
    "surfaceRaised",
    "foreground",
    "foregroundMuted",
    "border"
  ];
  var DERIVED_NEUTRALS = [
    "--calcite-color-foreground-3: color-mix(in srgb, var(--calcite-color-foreground-2) 95%, var(--calcite-color-text-1));",
    "--calcite-color-text-3: color-mix(in srgb, var(--calcite-color-text-2) 85%, var(--calcite-color-foreground-1));",
    "--calcite-color-border-2: color-mix(in srgb, var(--calcite-color-border-1) 75%, var(--calcite-color-foreground-1));",
    "--calcite-color-border-3: color-mix(in srgb, var(--calcite-color-border-1) 50%, var(--calcite-color-foreground-1));",
    "--calcite-color-border-input: color-mix(in srgb, var(--calcite-color-border-1) 60%, var(--calcite-color-text-1));"
  ];
  var BASE_BODY_SIZE = 13;
  var BLOCK_PADDING_LIMIT = 20;
  var CONTROL_RADIUS_LIMIT = 6;
  var CONTROL_RADIUS_FLOOR = 4;
  var controlRadius = (radius, preset) => {
    if (preset && radius === CORNERS[preset][1]) return CORNERS[preset][0];
    const corner = Math.min(Math.round(radius * 2 / 3), CONTROL_RADIUS_LIMIT);
    return radius >= CONTROL_RADIUS_FLOOR ? Math.max(corner, CONTROL_RADIUS_FLOOR) : corner;
  };
  var APP_CONTROL_CORNER_PROPERTIES = [
    "--calcite-button-corner-radius",
    "--calcite-input-corner-radius",
    "--calcite-input-number-corner-radius",
    "--calcite-input-text-corner-radius",
    "--calcite-select-corner-radius"
  ];
  function renderAppDesignStyles(tokens) {
    const rule = (selector, declarations) => {
      const present = declarations.filter((line) => typeof line === "string");
      return present.length > 0 ? [`${selector} {
${present.map((l) => `  ${l}`).join("\n")}
}`] : [];
    };
    const { typography = {}, spacing = {}, radius, overlay = {}, chart = {}, style = {} } = tokens;
    const series = (mode) => (Array.isArray(chart[mode]) ? chart[mode] : []).map(
      (color, index) => `--app-series-${index + 1}: ${color};`
    );
    return [
      ...["light", "dark"].flatMap(
        (mode) => {
          var _a;
          return rule(`:root[data-design] .calcite-mode-${mode}`, [
            ...Object.keys(PALETTE_PROPERTIES).map(
              (role) => {
                var _a2;
                return ((_a2 = tokens[mode]) == null ? void 0 : _a2[role]) !== void 0 && `${PALETTE_PROPERTIES[role]}: ${tokens[mode][role]};`;
              }
            ),
            ...NEUTRAL_ROLES.some((role) => {
              var _a2;
              return ((_a2 = tokens[mode]) == null ? void 0 : _a2[role]) !== void 0;
            }) ? DERIVED_NEUTRALS : [],
            ...((_a = tokens[mode]) == null ? void 0 : _a.chrome) !== void 0 ? chromeDerived(tokens[mode]) : [],
            ...series(mode)
          ]);
        }
      ),
      ...rule(":root[data-design]", [
        typography.fontFamily !== void 0 && `--app-font: ${typography.fontFamily};`,
        typography.headingSize !== void 0 && `--app-heading-size: ${typography.headingSize}px;`,
        spacing.gap !== void 0 && `--app-gap: ${spacing.gap}px;`,
        spacing.padding !== void 0 && `--app-pad: ${spacing.padding}px;`,
        radius !== void 0 && `--app-radius: ${radius}px;`,
        radius !== void 0 && `--app-card-corner: ${radius}px;`,
        overlay.opacity !== void 0 && `--app-overlay-opacity: ${overlay.opacity};`,
        overlay.blur !== void 0 && `--app-overlay-blur: ${overlay.blur}px;`,
        radius !== void 0 && `--app-control-radius: ${controlRadius(radius)}px;`,
        spacing.padding !== void 0 && `--app-block-pad: ${Math.min(spacing.padding, BLOCK_PADDING_LIMIT)}px;`,
        typography.bodySize !== void 0 && `--app-type-scale: ${Number((typography.bodySize / BASE_BODY_SIZE).toFixed(4))};`
      ]),
      ...rule(":root[data-design] .app-block", [
        typography.lineHeight !== void 0 && `--calcite-font-line-height-relative-snug: ${typography.lineHeight};`
      ]),
      ...rule(":root[data-design] body", [
        typography.fontFamily !== void 0 && `--calcite-font-family: ${typography.fontFamily};`,
        typography.bodySize !== void 0 && `font-size: ${typography.bodySize}px;`,
        typography.lineHeight !== void 0 && `line-height: ${typography.lineHeight};`
      ]),
      ...rule(":root[data-design] #app-title", [
        // A brand's title is written for a wide page; on a narrow one it must leave room for the map.
        typography.titleSize !== void 0 && `font-size: min(${typography.titleSize}px, 8vw);`,
        typography.titleWeight !== void 0 && `font-weight: ${typography.titleWeight};`,
        typography.titleLineHeight !== void 0 && `line-height: ${typography.titleLineHeight};`,
        typography.titleLetterSpacing !== void 0 && `letter-spacing: ${typography.titleLetterSpacing}em;`
      ]),
      ...rule(":root[data-design] .app-region-title,\n:root[data-design] .app-block-title", [
        typography.headingSize !== void 0 && `font-size: ${typography.headingSize}px;`
      ]),
      // After the sizes above, so a style's own title size is the one that holds.
      ...styleRules(style, typography, tokens).flatMap(
        ({ selector, declarations }) => rule(selector, declarations)
      )
    ].join("\n");
  }
  function hasAppDesignTokens(patch) {
    return Object.values(patch != null ? patch : {}).some(
      (value) => value !== void 0 && (typeof value !== "object" || Object.values(value).some((v) => v !== void 0))
    );
  }

  // src/protocol/app-theme.ts
  var APP_THEME_MODES = ["light", "dark"];
  function isAppThemeMode(value) {
    return APP_THEME_MODES.includes(value);
  }

  // src/frame/theme.ts
  var APP_BOOTING_ATTRIBUTE = "data-booting";
  function applyAppDesign(tokens) {
    var _a;
    const style = document.getElementById(APP_DESIGN_STYLE_ID);
    const surface = resolveAppSurface(tokens);
    if (style) style.textContent = renderAppDesignStyles({ ...tokens, ...surface });
    document.documentElement.dataset.design = "";
    document.documentElement.dataset.appMotion = surface.style.motion;
    document.documentElement.dataset.appElevation = (_a = surface.style.elevation) != null ? _a : "glass";
  }
  var VIEWER_MODE_KEY = "nova-app-theme:";
  function viewerModeKey(appId) {
    return `${VIEWER_MODE_KEY}${appId}`;
  }
  function readViewerMode(appId, appMode) {
    var _a;
    try {
      const saved = JSON.parse((_a = localStorage.getItem(viewerModeKey(appId))) != null ? _a : "null");
      return saved && saved.appMode === appMode && isAppThemeMode(saved.mode) ? saved.mode : void 0;
    } catch {
      return void 0;
    }
  }
  function readDesignTokens(value) {
    const clean = (entry) => {
      if (typeof entry === "number") return Number.isFinite(entry) ? entry : void 0;
      if (typeof entry === "string") return /^[#a-zA-Z0-9 ,."'-]*$/u.test(entry) ? entry : void 0;
      if (Array.isArray(entry)) return entry.map(clean).filter((item) => item !== void 0);
      if (entry && typeof entry === "object") {
        const result = {};
        for (const [key, item] of Object.entries(entry)) {
          if (key === "$schema") continue;
          const kept = clean(item);
          if (kept !== void 0) result[key] = kept;
        }
        return result;
      }
      return void 0;
    };
    const tokens = clean(value);
    return tokens && typeof tokens === "object" && !Array.isArray(tokens) ? tokens : void 0;
  }
  function readDesignLogo(manifest) {
    const logo = manifest == null ? void 0 : manifest.logo;
    const file = (name) => typeof name === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]*$/u.test(name) ? `./design/${name}` : void 0;
    const light = file(logo == null ? void 0 : logo.light);
    if (!light || typeof (logo == null ? void 0 : logo.alt) !== "string") return void 0;
    const dark = file(logo.dark);
    return { alt: logo.alt, light, ...dark ? { dark } : {} };
  }
  function readDesignAppearance(tokens, manifest) {
    const values = readDesignTokens(tokens);
    const logo = readDesignLogo(manifest);
    return {
      ...values && hasAppDesignTokens(values) ? { tokens: values } : {},
      ...logo ? { logo } : {}
    };
  }

  // src/frame/theme-boot.ts
  var BOOT_REVEAL_TIMEOUT_MS = 4e3;
  function appThemeKey(app) {
    var _a, _b, _c;
    const nova = app == null ? void 0 : app.nova;
    return `${String((_a = nova == null ? void 0 : nova.basename) != null ? _a : "app")}:${String((_c = (_b = nova == null ? void 0 : nova.origin) == null ? void 0 : _b.mapId) != null ? _c : "")}`;
  }
  function appDefaultMode(app) {
    var _a, _b;
    const mode = (_b = (_a = app == null ? void 0 : app.app) == null ? void 0 : _a.theme) == null ? void 0 : _b.mode;
    return isAppThemeMode(mode) ? mode : "light";
  }
  async function readJson(path) {
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}.`);
    return await response.json();
  }
  function whileParsing(observer, options) {
    if (document.readyState !== "loading") return;
    observer.observe(document.documentElement, options);
    document.addEventListener("DOMContentLoaded", () => observer.disconnect(), { once: true });
  }
  function whenElement(id, apply) {
    const found = document.getElementById(id);
    if (found) {
      apply(found);
      return;
    }
    whileParsing(
      new MutationObserver((_records, observer) => {
        const element = document.getElementById(id);
        if (!element) return;
        observer.disconnect();
        apply(element);
      }),
      { childList: true, subtree: true }
    );
  }
  function whenBody(apply) {
    if (document.body) {
      apply(document.body);
      return;
    }
    whileParsing(
      new MutationObserver((_records, observer) => {
        if (!document.body) return;
        observer.disconnect();
        apply(document.body);
      }),
      { childList: true }
    );
  }
  function startThemeBoot() {
    const root = document.documentElement;
    root.setAttribute(APP_BOOTING_ATTRIBUTE, "");
    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      root.removeAttribute(APP_BOOTING_ATTRIBUTE);
    };
    const timer = setTimeout(show, BOOT_REVEAL_TIMEOUT_MS);
    const boot = Promise.all([
      readJson("./app.json").catch(() => null),
      readJson("./design/tokens.json").catch(() => null),
      readJson("./design/manifest.json").catch(() => null)
    ]).then(([app, tokens, manifest]) => {
      var _a;
      const appMode = appDefaultMode(app);
      let appearance;
      try {
        appearance = readDesignAppearance(tokens, manifest);
      } catch {
        appearance = readDesignAppearance(null, null);
      }
      return {
        app,
        mode: (_a = readViewerMode(appThemeKey(app), appMode)) != null ? _a : appMode,
        appearance
      };
    });
    void boot.catch(show);
    void boot.then(({ app, mode, appearance }) => {
      root.dataset.theme = mode;
      whenElement(APP_DESIGN_STYLE_ID, () => {
        try {
          applyAppDesign(appearance.tokens);
        } catch {
        }
      });
      whenElement(APP_ARCGIS_THEME_LINK_ID, (link) => {
        const done = () => {
          clearTimeout(timer);
          show();
        };
        link.addEventListener("load", done, { once: true });
        link.addEventListener("error", done, { once: true });
        link.setAttribute("href", `${ARCGIS_JS_BASE_URL}esri/themes/${mode}/main.css`);
      });
      whenBody((body) => {
        var _a;
        body.classList.add(`calcite-mode-${mode}`);
        const presentation = (_a = app == null ? void 0 : app.nova) == null ? void 0 : _a.presentationMode;
        if (presentation === "map") body.classList.add("app-map-presentation");
      });
    });
    return boot;
  }

  // src/frame/theme-main.ts
  window.__novaBoot = startThemeBoot();
})();
