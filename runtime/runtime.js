"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/protocol/app-element-styles.ts
  var MAX_APP_ELEMENT_STYLE_SELECTOR_LENGTH = 300;
  var FORBIDDEN_SELECTOR_CHARS = /[{};@\r\n\0<]/u;
  var FORBIDDEN_SELECTOR_COMMENTS = /\/\*|\*\//u;
  var FORBIDDEN_SELECTOR_TARGETS = /(?:^|[\s,+~>])(?:html|:root|\*)(?=$|[\s,+~>.#[:])|\.app-element-(?:outline|editor|reference|hover|selection)/iu;
  var FRAGILE_POSITIONAL_PSEUDO = /:(?:nth-child|nth-last-child|nth-of-type|nth-last-of-type|first-child|last-child|only-child|first-of-type|last-of-type)\b/iu;
  var SDK_INTERNAL_CLASS = /\.esri-[a-z0-9_-]+/iu;
  var STABLE_ANCHOR_PATTERN = /#[a-zA-Z_-][a-zA-Z0-9_-]*|\[data-(?:block-id|app-mount|page-section|region|widget-type|row-key|element-id)\s*=/u;
  var NOVA_BLOCK_SINGLE_SLOTS = /* @__PURE__ */ new Set([
    "app-block-title",
    "app-block-title-text",
    "app-block-description",
    "app-block-content",
    "app-block-live",
    "app-block-live-status",
    "app-block-value-row",
    "app-block-value-text",
    "app-block-value",
    "app-block-number",
    "app-block-unit",
    "app-block-target",
    "app-block-list",
    "app-block-table",
    "app-block-chart",
    "app-block-donut",
    "app-block-empty",
    "app-trend-latest"
  ]);
  var NOVA_REGION_SINGLE_SLOTS = /* @__PURE__ */ new Set([
    "app-region-title",
    "app-region-title-text",
    "app-region-fold",
    "app-region-body"
  ]);
  var NOVA_PAGE_SECTION_SINGLE_SLOTS = /* @__PURE__ */ new Set(["app-page-section-title"]);
  var NOVA_HEADER_SINGLE_SLOTS = /* @__PURE__ */ new Set([
    "app-identity",
    "app-logo",
    "app-header-titles"
  ]);
  var NOVA_ROW_SINGLE_SLOTS = /* @__PURE__ */ new Set([
    "app-block-row-control",
    "app-block-chart-label",
    "app-block-chart-track",
    "app-block-chart-bar",
    "app-block-chart-value"
  ]);
  var CSS_IDENT = "[a-zA-Z_-][a-zA-Z0-9_-]*";
  var TAG_OPT = "(?:([a-z][a-z0-9-]*))?";
  var CLASS_OPT = `(?:\\.(${CSS_IDENT}))?`;
  var CLASSES_OPT = `((?:\\.${CSS_IDENT})*)`;
  var INTERACTIVE_PSEUDO_OPT = "((?::(?:hover|focus|focus-visible|active))*)";
  var EXACT_ATTR_VALUE = `(?:"((?:[^"\\\\]|\\\\.)+)"|'((?:[^'\\\\]|\\\\.)+)'|([a-zA-Z0-9_-]+))`;
  var ID_TARGET_RE = new RegExp(
    `^${TAG_OPT}#(${CSS_IDENT})${CLASSES_OPT}${INTERACTIVE_PSEUDO_OPT}$`,
    "u"
  );
  var ELEMENT_ID_TARGET_RE = new RegExp(
    `^${TAG_OPT}\\[data-element-id\\s*=\\s*${EXACT_ATTR_VALUE}\\s*\\]${INTERACTIVE_PSEUDO_OPT}$`,
    "u"
  );
  var CONTAINER_ATTR_RE = new RegExp(
    `^${TAG_OPT}${CLASS_OPT}\\[data-(block-id|app-mount|page-section|region)\\s*=\\s*${EXACT_ATTR_VALUE}\\s*\\]${INTERACTIVE_PSEUDO_OPT}$`,
    "u"
  );
  var ROW_ATTR_RE = new RegExp(
    `^${TAG_OPT}${CLASS_OPT}\\[data-row-key\\s*=\\s*${EXACT_ATTR_VALUE}\\s*\\]${INTERACTIVE_PSEUDO_OPT}$`,
    "u"
  );
  var REGION_ID_ANCHOR_RE = new RegExp(`^${TAG_OPT}#app-region-(header|left|right|footer)$`, "u");
  var HEADER_ANCHOR_RE = new RegExp(`^${TAG_OPT}#app-header$`, "u");
  var NOVA_SLOT_TARGET_RE = new RegExp(
    `^${TAG_OPT}\\.([a-z][a-z0-9-]*)${INTERACTIVE_PSEUDO_OPT}$`,
    "iu"
  );
  function splitSelectorList(selector) {
    const parts = [];
    let current = "";
    let quote = null;
    let bracketDepth = 0;
    let parenDepth = 0;
    for (let i = 0; i < selector.length; i += 1) {
      const ch = selector[i];
      if (quote) {
        current += ch;
        if (ch === "\\" && i + 1 < selector.length) {
          current += selector[++i];
        } else if (ch === quote) {
          quote = null;
        }
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        current += ch;
        continue;
      }
      if (ch === "[") bracketDepth += 1;
      else if (ch === "]") bracketDepth = Math.max(0, bracketDepth - 1);
      else if (ch === "(") parenDepth += 1;
      else if (ch === ")") parenDepth = Math.max(0, parenDepth - 1);
      if (ch === "," && bracketDepth === 0 && parenDepth === 0) {
        parts.push(current.trim());
        current = "";
        continue;
      }
      current += ch;
    }
    parts.push(current.trim());
    return parts;
  }
  function unescapeAttrValue(raw) {
    return raw.replace(/\\(.)/gu, "$1");
  }
  function readAttrValue(dQuoted, sQuoted, bare) {
    var _a;
    const raw = (_a = dQuoted != null ? dQuoted : sQuoted) != null ? _a : bare;
    if (!raw) return null;
    return unescapeAttrValue(raw);
  }
  function tokenizeClosedIdentitySelector(selector) {
    const segments = [];
    const combinators = [];
    let current = "";
    let quote = null;
    let bracketDepth = 0;
    let pendingCombinator = null;
    for (let i = 0; i < selector.length; i += 1) {
      const ch = selector[i];
      if (quote) {
        current += ch;
        if (ch === "\\") {
          if (i + 1 >= selector.length) return null;
          current += selector[++i];
        } else if (ch === quote) {
          quote = null;
        }
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        current += ch;
        continue;
      }
      if (ch === "[") {
        if (bracketDepth > 0) return null;
        if (pendingCombinator && segments.length > 0 && !current) {
          combinators.push(pendingCombinator);
          pendingCombinator = null;
        }
        bracketDepth = 1;
        current += ch;
        continue;
      }
      if (ch === "]") {
        if (bracketDepth === 0) return null;
        bracketDepth = 0;
        current += ch;
        continue;
      }
      if (bracketDepth > 0) {
        current += ch;
        continue;
      }
      if (ch === "(" || ch === ")" || ch === "," || ch === "+" || ch === "~" || ch === "*") {
        return null;
      }
      if (ch === ">") {
        if (current) {
          segments.push(current);
          current = "";
        } else if (segments.length === 0 || pendingCombinator === ">") {
          return null;
        }
        pendingCombinator = ">";
        continue;
      }
      if (ch === " " || ch === "	") {
        if (current) {
          segments.push(current);
          current = "";
          pendingCombinator = " ";
        }
        continue;
      }
      if (pendingCombinator && segments.length > 0 && !current) {
        combinators.push(pendingCombinator);
        pendingCombinator = null;
      }
      current += ch;
    }
    if (quote !== null || bracketDepth !== 0 || pendingCombinator === ">") {
      return null;
    }
    if (current) {
      if (pendingCombinator && segments.length > 0) {
        combinators.push(pendingCombinator);
      }
      segments.push(current);
    }
    if (segments.length === 0 || combinators.length !== segments.length - 1) {
      return null;
    }
    return { segments, combinators };
  }
  function parseExactContainerAnchor(segment) {
    const headerMatch = HEADER_ANCHOR_RE.exec(segment);
    if (headerMatch) {
      return { kind: "header", ...headerMatch[1] ? { tag: headerMatch[1].toLowerCase() } : {} };
    }
    const regionIdMatch = REGION_ID_ANCHOR_RE.exec(segment);
    if (regionIdMatch) {
      return {
        kind: "region-id",
        region: regionIdMatch[2],
        ...regionIdMatch[1] ? { tag: regionIdMatch[1].toLowerCase() } : {}
      };
    }
    const containerMatch = CONTAINER_ATTR_RE.exec(segment);
    if (containerMatch && !containerMatch[7]) {
      const value = readAttrValue(containerMatch[4], containerMatch[5], containerMatch[6]);
      if (!value) return null;
      const attr = containerMatch[3];
      const kind = attr === "block-id" ? "block" : attr === "app-mount" ? "mount" : attr === "page-section" ? "page-section" : "region-attr";
      return {
        kind,
        value,
        ...containerMatch[1] ? { tag: containerMatch[1].toLowerCase() } : {},
        ...containerMatch[2] ? { className: containerMatch[2] } : {}
      };
    }
    const rowMatch = ROW_ATTR_RE.exec(segment);
    if (rowMatch && !rowMatch[6]) {
      const value = readAttrValue(rowMatch[3], rowMatch[4], rowMatch[5]);
      if (!value) return null;
      return {
        kind: "row",
        value,
        ...rowMatch[1] ? { tag: rowMatch[1].toLowerCase() } : {},
        ...rowMatch[2] ? { className: rowMatch[2] } : {}
      };
    }
    return null;
  }
  function parseUniqueTargetAtom(segment) {
    const idMatch = ID_TARGET_RE.exec(segment);
    if (idMatch) {
      const classes = idMatch[3] ? idMatch[3].split(".").filter(Boolean) : void 0;
      return {
        kind: "id",
        id: idMatch[2],
        ...idMatch[1] ? { tag: idMatch[1].toLowerCase() } : {},
        ...(classes == null ? void 0 : classes.length) ? { classes } : {},
        ...idMatch[4] ? { pseudo: idMatch[4].toLowerCase() } : {}
      };
    }
    const elementIdMatch = ELEMENT_ID_TARGET_RE.exec(segment);
    if (elementIdMatch) {
      const elementId = readAttrValue(elementIdMatch[2], elementIdMatch[3], elementIdMatch[4]);
      if (!elementId) return null;
      return {
        kind: "element-id",
        elementId,
        ...elementIdMatch[1] ? { tag: elementIdMatch[1].toLowerCase() } : {},
        ...elementIdMatch[5] ? { pseudo: elementIdMatch[5].toLowerCase() } : {}
      };
    }
    const containerMatch = CONTAINER_ATTR_RE.exec(segment);
    if (containerMatch) {
      const value = readAttrValue(containerMatch[4], containerMatch[5], containerMatch[6]);
      if (!value) return null;
      const attr = containerMatch[3];
      const kind = attr === "block-id" ? "block" : attr === "app-mount" ? "mount" : attr === "page-section" ? "page-section" : "region-attr";
      return {
        kind: "container",
        container: {
          kind,
          value,
          ...containerMatch[1] ? { tag: containerMatch[1].toLowerCase() } : {},
          ...containerMatch[2] ? { className: containerMatch[2] } : {}
        },
        ...containerMatch[7] ? { pseudo: containerMatch[7].toLowerCase() } : {}
      };
    }
    const rowMatch = ROW_ATTR_RE.exec(segment);
    if (rowMatch) {
      const value = readAttrValue(rowMatch[3], rowMatch[4], rowMatch[5]);
      if (!value) return null;
      return {
        kind: "row",
        row: {
          kind: "row",
          value,
          ...rowMatch[1] ? { tag: rowMatch[1].toLowerCase() } : {},
          ...rowMatch[2] ? { className: rowMatch[2] } : {}
        },
        ...rowMatch[6] ? { pseudo: rowMatch[6].toLowerCase() } : {}
      };
    }
    const slotMatch = NOVA_SLOT_TARGET_RE.exec(segment);
    if (slotMatch) {
      const slotClass = slotMatch[2].toLowerCase();
      const slotGroup = NOVA_BLOCK_SINGLE_SLOTS.has(slotClass) ? "block" : NOVA_REGION_SINGLE_SLOTS.has(slotClass) ? "region" : NOVA_PAGE_SECTION_SINGLE_SLOTS.has(slotClass) ? "page-section" : NOVA_HEADER_SINGLE_SLOTS.has(slotClass) ? "header" : NOVA_ROW_SINGLE_SLOTS.has(slotClass) ? "row" : null;
      if (!slotGroup) return null;
      return {
        kind: "nova-slot",
        slotGroup,
        slotClass,
        ...slotMatch[1] ? { tag: slotMatch[1].toLowerCase() } : {},
        ...slotMatch[3] ? { pseudo: slotMatch[3].toLowerCase() } : {}
      };
    }
    return null;
  }
  function parseUniqueElementIdentity(selector) {
    const trimmed = selector.trim();
    if (!isValidElementStyleSelector(trimmed)) return null;
    const tokenized = tokenizeClosedIdentitySelector(trimmed);
    if (!tokenized || tokenized.segments.length > 3) return null;
    const { segments, combinators } = tokenized;
    const target = parseUniqueTargetAtom(segments[segments.length - 1]);
    if (!target) return null;
    if (segments.length === 1) {
      if (target.kind === "nova-slot") return null;
      return { ancestors: [], target };
    }
    const ancestorAnchors = [];
    for (let i = 0; i < segments.length - 1; i += 1) {
      const parsed = parseExactContainerAnchor(segments[i]);
      if (!parsed) return null;
      ancestorAnchors.push(parsed);
    }
    if (segments.length === 2) {
      const ancestor = ancestorAnchors[0];
      const combinator = combinators[0];
      if (target.kind === "id" || target.kind === "element-id") {
        return { ancestors: [{ anchor: ancestor, combinator }], target };
      }
      if (target.kind === "row") {
        if (ancestor.kind !== "block" && ancestor.kind !== "mount") return null;
        return { ancestors: [{ anchor: ancestor, combinator }], target };
      }
      if (target.kind === "nova-slot") {
        if (ancestor.kind === "mount") return null;
        const validOwner = target.slotGroup === "block" && ancestor.kind === "block" || target.slotGroup === "region" && (ancestor.kind === "region-id" || ancestor.kind === "region-attr" || ancestor.kind === "page-section") || target.slotGroup === "page-section" && ancestor.kind === "page-section" || target.slotGroup === "header" && ancestor.kind === "header" || target.slotGroup === "row" && ancestor.kind === "row";
        if (!validOwner) return null;
        return { ancestors: [{ anchor: ancestor, combinator }], target };
      }
      return null;
    }
    const [owner, rowAnchor] = ancestorAnchors;
    if (!owner || !rowAnchor || owner.kind !== "block" && owner.kind !== "mount" || rowAnchor.kind !== "row") {
      return null;
    }
    if (target.kind === "id" || target.kind === "element-id") {
      return {
        ancestors: [
          { anchor: owner, combinator: combinators[0] },
          { anchor: rowAnchor, combinator: combinators[1] }
        ],
        target
      };
    }
    if (target.kind === "nova-slot" && target.slotGroup === "row" && owner.kind === "block") {
      return {
        ancestors: [
          { anchor: owner, combinator: combinators[0] },
          { anchor: rowAnchor, combinator: combinators[1] }
        ],
        target
      };
    }
    return null;
  }
  function hasStableScopeAnchors(selector) {
    const segments = splitSelectorList(selector);
    return segments.length > 0 && segments.every((segment) => segment.length > 0 && STABLE_ANCHOR_PATTERN.test(segment));
  }
  function isValidElementStyleSelector(selector) {
    const trimmed = selector.trim();
    if (!trimmed || trimmed.length > MAX_APP_ELEMENT_STYLE_SELECTOR_LENGTH) return false;
    if (FORBIDDEN_SELECTOR_CHARS.test(trimmed) || FORBIDDEN_SELECTOR_COMMENTS.test(trimmed)) {
      return false;
    }
    if (FORBIDDEN_SELECTOR_TARGETS.test(trimmed)) return false;
    if (FRAGILE_POSITIONAL_PSEUDO.test(trimmed)) return false;
    if (SDK_INTERNAL_CLASS.test(trimmed)) return false;
    if (!hasStableScopeAnchors(trimmed)) return false;
    return true;
  }
  function isUniqueElementIdentitySelector(selector) {
    return parseUniqueElementIdentity(selector) !== null;
  }

  // src/frame/app-stylesheet.ts
  var APP_STYLESHEET_ID = "app-own-stylesheet";
  var request = 0;
  async function setAppStylesheet(href) {
    var _a;
    const current = ++request;
    const previous = document.getElementById(APP_STYLESHEET_ID);
    if (href === null || href === void 0) {
      previous == null ? void 0 : previous.remove();
      return { href: null };
    }
    if (typeof href !== "string" || !isAppStylesheetHref(href)) {
      throw new Error("set-app-stylesheet requires an href under ./src/styles/.");
    }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    await new Promise((resolve, reject) => {
      link.addEventListener("load", () => resolve(), { once: true });
      link.addEventListener(
        "error",
        () => reject(new Error(`The App stylesheet ${href} did not load.`)),
        {
          once: true
        }
      );
      document.head.append(link);
    }).catch((error) => {
      link.remove();
      throw error;
    });
    if (current !== request) {
      link.remove();
      return { href: null };
    }
    (_a = document.getElementById(APP_STYLESHEET_ID)) == null ? void 0 : _a.remove();
    link.id = APP_STYLESHEET_ID;
    return { href };
  }
  function isAppStylesheetHref(href) {
    return !href.includes("..") && (href === "./src/styles/app.css" || /^\.\/__nova-src\/[0-9a-z-]+\/src\/styles\/app\.css$/u.test(href));
  }
  var MOMENTARY_PSEUDO = /::[\w-]+(?:\([^)]*\))?|:(?:before|after|first-line|first-letter|hover|focus|focus-visible|focus-within|active|visited|link|target|checked|indeterminate|placeholder-shown|open|popover-open|user-invalid|user-valid|invalid|valid|disabled|enabled|empty|read-only|read-write|required|optional|autofill|fullscreen|modal|playing|paused|in-range|out-of-range)(?![\w-])/gu;
  var MAX_CHECKED_DECLARATIONS = 500;
  function checkAppStylesheet() {
    const link = document.getElementById(APP_STYLESHEET_ID);
    const sheet = link instanceof HTMLLinkElement ? link.sheet : null;
    return sheet ? checkStylesheet(sheet, document) : { unmatched: [], overridden: [], shared: [] };
  }
  function checkStylesheet(sheet, root) {
    const check = { unmatched: [], overridden: [], shared: [] };
    const seen = /* @__PURE__ */ new Set();
    let budget = MAX_CHECKED_DECLARATIONS;
    const still = document.createElement("style");
    still.textContent = "*, *::before, *::after { transition: none !important; }";
    document.head.append(still);
    const visit = (current) => {
      var _a, _b, _c;
      if (seen.has(current)) return;
      seen.add(current);
      const file = (_c = (_b = /\/(src\/styles\/[^?#]+\.css)/u.exec((_a = current.href) != null ? _a : "")) == null ? void 0 : _b[1]) != null ? _c : APP_STYLESHEET;
      let rules;
      try {
        rules = current.cssRules;
      } catch {
        return;
      }
      const walk = (list) => {
        for (const rule of Array.from(list)) {
          if (rule instanceof CSSImportRule) {
            if (rule.styleSheet) visit(rule.styleSheet);
          } else if (rule instanceof CSSStyleRule) {
            let element2;
            for (const selector of splitSelectors(rule.selectorText)) {
              if (insideEmptyMount(root, selector)) continue;
              const found = firstMatch(root, selector);
              if (found === null) check.unmatched.push({ file, selector });
              else element2 != null ? element2 : element2 = found;
              if (found && isUniqueElementIdentitySelector(selector)) {
                const count = matchCount(root, selector);
                if (count > 1) check.shared.push({ file, selector, count });
              }
            }
            if (element2 && budget > 0) {
              const properties = overriddenProperties(rule, element2, budget);
              budget -= rule.style.length;
              if (properties.length > 0) {
                check.overridden.push({ file, selector: rule.selectorText, properties });
              }
            }
          } else if ("cssRules" in rule) {
            walk(rule.cssRules);
          }
        }
      };
      walk(rules);
    };
    try {
      visit(sheet);
    } finally {
      still.remove();
    }
    return check;
  }
  function overriddenProperties(rule, element2, budget) {
    const properties = [];
    const style = rule.style;
    const names = Array.from({ length: Math.min(style.length, budget) }, (_, index) => style[index]);
    for (const name of names) {
      const value = style.getPropertyValue(name);
      if (name.startsWith("--") || !value || style.getPropertyPriority(name) === "important") {
        continue;
      }
      const shown = getComputedStyle(element2).getPropertyValue(name);
      style.setProperty(name, value, "important");
      const winning = getComputedStyle(element2).getPropertyValue(name);
      style.setProperty(name, value);
      if (winning !== shown) properties.push(name);
    }
    return properties;
  }
  var APP_STYLESHEET = "src/styles/app.css";
  function insideEmptyMount(root, selector) {
    for (const match of selector.matchAll(/\[data-(?:app-mount|block-id)=["']?([^"'\]]+)["']?\]/gu)) {
      const id = match[1];
      const mount = [...root.querySelectorAll("[data-app-mount]")].find(
        (element2) => element2.getAttribute("data-app-mount") === id
      );
      if (mount && mount.childElementCount === 0) return true;
    }
    return false;
  }
  function matchCount(root, selector) {
    try {
      return root.querySelectorAll(selector.replace(MOMENTARY_PSEUDO, ":where(*)")).length;
    } catch {
      return 0;
    }
  }
  function firstMatch(root, selector) {
    try {
      return root.querySelector(selector.replace(MOMENTARY_PSEUDO, ":where(*)"));
    } catch {
      return void 0;
    }
  }
  function splitSelectors(list) {
    const selectors = [];
    let depth = 0;
    let start2 = 0;
    for (let index = 0; index < list.length; index += 1) {
      const char = list[index];
      if (char === "(") depth += 1;
      else if (char === ")") depth = Math.max(0, depth - 1);
      else if (char === "," && depth === 0) {
        selectors.push(list.slice(start2, index).trim());
        start2 = index + 1;
      }
    }
    selectors.push(list.slice(start2).trim());
    return selectors.filter(Boolean);
  }

  // src/protocol/app-version.ts
  var MIN_READABLE_APP_VERSION = "0.3";
  var APP_VERSION = "0.6";
  function appVersionStanding(value) {
    if (value === APP_VERSION) return "current";
    if (typeof value !== "string" || !/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u.test(value)) {
      return "unknown";
    }
    if (compareAppVersions(value, APP_VERSION) > 0) return "newer";
    return compareAppVersions(value, MIN_READABLE_APP_VERSION) >= 0 ? "older" : "unknown";
  }
  function compareAppVersions(left, right) {
    const [leftMajor, leftMinor] = left.split(".");
    const [rightMajor, rightMinor] = right.split(".");
    return Number(leftMajor) - Number(rightMajor) || Number(leftMinor) - Number(rightMinor);
  }
  function isReadableAppVersion(value) {
    const standing = appVersionStanding(value);
    return standing === "current" || standing === "older";
  }

  // src/frame/artifact.ts
  function isAppArtifact(value) {
    var _a;
    return typeof value === "object" && value !== null && isReadableAppVersion(value.version) && value.kind === "app" && typeof ((_a = value.item) == null ? void 0 : _a.title) === "string" && typeof value.app === "object" && isMapReference(value.map);
  }
  function isScene(config) {
    return config.map.type === "webscene";
  }
  function isMapReference(value) {
    return typeof value === "object" && value !== null && (value.type === "webmap" && value.path === "./map.json" || value.type === "webscene" && value.path === "./scene.json");
  }

  // src/frame/boot-watch.ts
  var BOOT_WATCH_DELAY_MS = 1e4;
  function createBootWatch() {
    let current = "loading the page";
    const timer = setTimeout(() => {
      console.warn(
        `The app runtime has not started after ${BOOT_WATCH_DELAY_MS / 1e3}s. Waiting on: ${current}.`
      );
    }, BOOT_WATCH_DELAY_MS);
    return {
      enter: (step) => {
        current = step;
      },
      finish: () => clearTimeout(timer)
    };
  }

  // src/protocol/app-runtime-commands.ts
  var APP_REGION_BEHAVIOR_REINSTALL_ERROR = {
    code: "APP_REGION_BEHAVIOR_REINSTALL_FAILED",
    message: "The layout was applied, but some behaviors failed to reinstall."
  };
  function isAppRegionMutationResult(value) {
    if (typeof value !== "object" || value === null) return false;
    const result = value;
    return (result.status === "succeeded" || result.status === "partial") && result.layoutApplied === true && Array.isArray(result.reinstalledBehaviorIds) && result.reinstalledBehaviorIds.every((id) => typeof id === "string") && Array.isArray(result.failedBehaviors) && result.failedBehaviors.every(
      (failure2) => typeof failure2 === "object" && failure2 !== null && "id" in failure2 && typeof failure2.id === "string" && "code" in failure2 && typeof failure2.code === "string" && "message" in failure2 && typeof failure2.message === "string"
    );
  }
  var MAP_VIEW_COMMAND_TYPES = [
    "go-to-coordinates",
    "go-to-extent",
    "go-to-layer",
    "get-layer-schema",
    "query-feature-count",
    "query-features",
    "query-aggregate-statistics",
    "get-selection",
    "select-features",
    "clear-selection",
    "check-coordinates",
    "read-viewpoint",
    "set-initial-view"
  ];
  function isMapViewCommandType(type) {
    return MAP_VIEW_COMMAND_TYPES.includes(type);
  }

  // src/frame/bridge.ts
  var COMMAND_MESSAGE_TYPE = "nova-app-command";
  var RESPONSE_MESSAGE_TYPE = "nova-app-response";
  var READY_MESSAGE_TYPE = "nova-app-ready";
  var UI_EVENT_MESSAGE_TYPE = "nova-app-ui-event";
  function installAppRuntimeBridge(controller, runtimeLocation = window.location) {
    var _a;
    if (!isManagedPreviewLocation(runtimeLocation)) {
      return () => void 0;
    }
    const context = readManagedBridgeContext(runtimeLocation);
    const parent = readParentIdentity();
    if (!context || !parent) {
      return () => void 0;
    }
    const handleMessage = (event) => {
      if (event.source !== window.parent || event.origin !== parent.expectedOrigin || !isCommandEnvelope(event.data) || event.data.command.nonce !== context.nonce || event.data.command.target.projectId !== context.projectId || normalizeRelativePath(event.data.command.target.relativePath) !== context.relativePath) {
        return;
      }
      void respond(controller, event.data.command, parent.targetOrigin);
    };
    window.addEventListener("message", handleMessage);
    (_a = controller.setUiEventPublisher) == null ? void 0 : _a.call(
      controller,
      (event) => {
        const envelope = {
          type: UI_EVENT_MESSAGE_TYPE,
          nonce: context.nonce,
          frameGeneration: context.frameGeneration,
          event
        };
        window.parent.postMessage(envelope, parent.targetOrigin);
      },
      {
        attachSelection: context.attachSelection,
        spatialSuggestions: context.spatialSuggestions,
        ...context.deferAssistantEmbeddings ? { deferAssistantEmbeddings: true } : {}
      }
    );
    window.addEventListener(
      "pagehide",
      () => {
        var _a2;
        window.removeEventListener("message", handleMessage);
        (_a2 = controller.setUiEventPublisher) == null ? void 0 : _a2.call(controller, null);
      },
      { once: true }
    );
    return () => {
      window.parent.postMessage(
        {
          type: READY_MESSAGE_TYPE,
          nonce: context.nonce,
          frameGeneration: context.frameGeneration
        },
        parent.targetOrigin
      );
    };
  }
  function readPreviewSessionView(runtimeLocation = window.location) {
    var _a;
    if (!isManagedPreviewLocation(runtimeLocation)) {
      return null;
    }
    const parameters = new URLSearchParams(((_a = runtimeLocation.hash) != null ? _a : window.location.hash).slice(1));
    const encoded = parameters.get("nova-app-view");
    if (!encoded) {
      return null;
    }
    try {
      const sessionView = JSON.parse(encoded);
      const viewpoint = sessionView == null ? void 0 : sessionView.viewpoint;
      return typeof viewpoint === "object" && viewpoint !== null && !Array.isArray(viewpoint) && typeof (sessionView == null ? void 0 : sessionView.initialViewKey) === "string" ? { viewpoint, initialViewKey: sessionView.initialViewKey } : null;
    } catch {
      return null;
    }
  }
  function readManagedBridgeContext(location) {
    var _a, _b, _c, _d, _e, _f;
    const parameters = new URLSearchParams(((_a = location.hash) != null ? _a : window.location.hash).slice(1));
    const nonce = (_c = (_b = parameters.get("nova-app-nonce")) == null ? void 0 : _b.trim()) != null ? _c : "";
    const projectId = (_e = (_d = parameters.get("nova-app-project-id")) == null ? void 0 : _d.trim()) != null ? _e : "";
    const relativePath = normalizeRelativePath((_f = parameters.get("nova-app-relative-path")) != null ? _f : "");
    const frameGeneration = Number(parameters.get("nova-app-frame-generation"));
    if (!nonce || !projectId || !relativePath || !Number.isSafeInteger(frameGeneration) || frameGeneration <= 0) {
      return null;
    }
    return {
      nonce,
      projectId,
      relativePath,
      frameGeneration,
      attachSelection: parameters.get("nova-app-attach-enabled") === "1",
      spatialSuggestions: parameters.get("nova-app-suggestions-enabled") === "1",
      deferAssistantEmbeddings: parameters.get("nova-app-defer-assistant-embeddings") === "1"
    };
  }
  function normalizeRelativePath(value) {
    return value.trim().replace(/\\/gu, "/").replace(/^\.\//u, "");
  }
  async function respond(controller, command, parentOrigin) {
    let response;
    try {
      const result = await controller.applyOperation(
        command.type,
        command.payload
      );
      const partial = (command.type === "set-region" || command.type === "clear-region") && isAppRegionMutationResult(result) && result.status === "partial";
      response = {
        id: command.id,
        ok: !partial,
        result,
        ...partial ? {
          error: APP_REGION_BEHAVIOR_REINSTALL_ERROR
        } : {}
      };
    } catch (error) {
      response = {
        id: command.id,
        ok: false,
        error: {
          code: "APP_COMMAND_FAILED",
          message: error instanceof Error ? error.message : String(error)
        }
      };
    }
    window.parent.postMessage({ type: RESPONSE_MESSAGE_TYPE, response }, parentOrigin);
  }
  function isCommandEnvelope(value) {
    var _a, _b, _c, _d, _e;
    if (!value || typeof value !== "object") {
      return false;
    }
    const envelope = value;
    return envelope.type === COMMAND_MESSAGE_TYPE && typeof ((_a = envelope.command) == null ? void 0 : _a.id) === "string" && typeof ((_b = envelope.command) == null ? void 0 : _b.type) === "string" && typeof ((_c = envelope.command) == null ? void 0 : _c.payload) === "object" && envelope.command.payload !== null && typeof ((_d = envelope.command.target) == null ? void 0 : _d.projectId) === "string" && typeof ((_e = envelope.command.target) == null ? void 0 : _e.relativePath) === "string";
  }
  function isManagedPreviewLocation(location) {
    return location.protocol === "arcgis-nova:" && location.hostname === "preview";
  }
  function readParentIdentity() {
    var _a;
    const ancestor = (_a = readAncestorOrigin()) != null ? _a : readReferrerOrigin();
    if (!ancestor) {
      return null;
    }
    return ancestor === "file://" ? { expectedOrigin: "null", targetOrigin: "file://" } : { expectedOrigin: ancestor, targetOrigin: ancestor };
  }
  function readAncestorOrigin() {
    var _a;
    try {
      const ancestor = (_a = window.location.ancestorOrigins) == null ? void 0 : _a[0];
      return ancestor && ancestor !== "null" ? ancestor : null;
    } catch {
      return null;
    }
  }
  function readReferrerOrigin() {
    if (!document.referrer) {
      return null;
    }
    try {
      const parent = new URL(document.referrer);
      if (parent.protocol === "file:") {
        return "file://";
      }
      return parent.origin === "null" ? null : parent.origin;
    } catch {
      return null;
    }
  }

  // ../nova-types/src/app-runtime.ts
  var APP_ASSISTANT_STARTUP_TIMEOUT_MS = 125e3;
  var APP_RUNTIME_SCRIPT_TIMING = {
    defaultTimeoutMs: 3e4,
    maxTimeoutMs: 6e4
  };
  function appRuntimeScriptTimeoutMs(requested) {
    if (typeof requested !== "number" || !Number.isInteger(requested)) {
      return APP_RUNTIME_SCRIPT_TIMING.defaultTimeoutMs;
    }
    return Math.max(100, Math.min(requested, APP_RUNTIME_SCRIPT_TIMING.maxTimeoutMs));
  }
  var MAX_APP_MEDIA_IMAGE_BYTES = 25 * 1024 * 1024;

  // ../nova-types/src/chat.ts
  var FEATURE_SELECTION_SNAPSHOT_MAX_OBJECT_IDS = 50;

  // ../nova-types/src/common/gis/persistent-graphic-attributes.ts
  var PERSISTENT_GRAPHIC_ATTRIBUTE_PREFIX = "nova_";
  var PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS = {
    graphicId: "nova_graphicId",
    title: "nova_title",
    description: "nova_description",
    origin: "nova_origin",
    visible: "nova_visible",
    createdAt: "nova_createdAt",
    updatedAt: "nova_updatedAt",
    style: "nova_style"
  };
  var LEGACY_PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS = {
    graphicId: "graphicId",
    title: "title",
    description: "description",
    origin: "origin",
    visible: "visible",
    createdAt: "createdAt",
    updatedAt: "updatedAt",
    style: "novaStyle"
  };
  var LEGACY_ATTRIBUTE_NAMES = new Set(
    Object.values(LEGACY_PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS)
  );
  function isReservedPersistentGraphicAttributeName(name) {
    return name.startsWith(PERSISTENT_GRAPHIC_ATTRIBUTE_PREFIX);
  }
  function readPersistentGraphicAttributes(attributes) {
    const empty = {
      graphicId: null,
      title: null,
      description: null,
      origin: null,
      visible: null,
      createdAt: null,
      updatedAt: null,
      style: null,
      source: {}
    };
    if (!attributes) {
      return empty;
    }
    const isLegacy = !Object.keys(attributes).some(isReservedPersistentGraphicAttributeName);
    const keys = isLegacy ? LEGACY_PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS : PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS;
    const isNovaName = (name) => isLegacy ? LEGACY_ATTRIBUTE_NAMES.has(name) : isReservedPersistentGraphicAttributeName(name);
    const source = {};
    for (const [key, value] of Object.entries(attributes)) {
      if (isNovaName(key)) {
        continue;
      }
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean" || value === null) {
        source[key] = value;
      }
    }
    const origin = attributes[keys.origin];
    const style = attributes[keys.style];
    return {
      graphicId: readString(attributes[keys.graphicId]),
      title: readString(attributes[keys.title]),
      description: readString(attributes[keys.description]),
      origin: origin === "ui" || origin === "agent" || origin === "derived" || origin === "restore" || origin === "system" ? origin : null,
      visible: typeof attributes[keys.visible] === "boolean" ? attributes[keys.visible] : null,
      createdAt: readFiniteNumber(attributes[keys.createdAt]),
      updatedAt: readFiniteNumber(attributes[keys.updatedAt]),
      style: style && typeof style === "object" && !Array.isArray(style) ? structuredClone(style) : null,
      source
    };
  }
  function readString(value) {
    return typeof value === "string" && value.trim() ? value.trim() : null;
  }
  function readFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  }

  // ../nova-types/src/common/gis/portal-auth-realm.ts
  function normalizeArcGISOnlineAddressAlias(address) {
    return address.replace(/^arcgis\.com(?=\/|$)/u, "www.arcgis.com");
  }
  function normalizeDeploymentPortalRoot(value) {
    let url;
    try {
      url = new URL(value.trim());
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      throw new Error(
        "Invalid deployment Portal URL. Provide an absolute HTTPS URL, or HTTP for localhost or 127.0.0.1."
      );
    }
    const localHttp = url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1");
    if (url.protocol !== "https:" && !localHttp) {
      throw new Error("Deployment Portal URLs must use HTTPS except on localhost.");
    }
    if (url.username || url.password || url.search || url.hash) {
      throw new Error(
        "Deployment Portal URLs cannot contain credentials, query parameters, or fragments."
      );
    }
    url.pathname = url.pathname.replace(/\/+$/u, "").replace(/\/(?:sharing(?:\/rest)?|home(?:\/[^/]*)?)$/iu, "");
    url.hostname = normalizeArcGISOnlineAddressAlias(url.hostname);
    return url.href.replace(/\/+$/u, "");
  }

  // src/agent/output/app-map-persistence.ts
  function sanitizeCapturedAppMapDocument(value) {
    if (!isRecord(value)) {
      throw new Error("The open app did not return a native Web Map or Web Scene document.");
    }
    const sanitized = cloneRecord(value);
    removeRuntimeMetadata(sanitized);
    sanitizeLayerProperty(sanitized, "operationalLayers");
    sanitizeContainedLayerProperties(sanitized.baseMap, ["baseMapLayers", "referenceLayers"]);
    sanitizeContainedLayerProperties(sanitized.ground, ["layers"]);
    validateCapturedAppMapDocument(sanitized);
    return sanitized;
  }
  function validateCapturedAppMapDocument(document2) {
    if (typeof document2.version !== "string" || !/^\d+\.\d+$/u.test(document2.version)) {
      throw new Error("The captured app map document is missing a valid native version.");
    }
    if (!isLayerArray(document2.operationalLayers)) {
      throw new Error("The captured app map document has invalid operationalLayers.");
    }
    if (document2.baseMap !== void 0 && !isRecord(document2.baseMap)) {
      throw new Error("The captured app map document has an invalid baseMap.");
    }
  }
  function sanitizeContainedLayerProperties(value, properties) {
    if (!isRecord(value)) {
      return;
    }
    for (const property of properties) {
      sanitizeLayerProperty(value, property);
    }
  }
  function sanitizeLayerProperty(owner, property) {
    const layers = owner[property];
    if (!Array.isArray(layers)) {
      return;
    }
    owner[property] = layers.flatMap((layer) => {
      return [sanitizeLayer(layer)];
    });
  }
  function sanitizeLayer(value) {
    if (!isRecord(value)) {
      return cloneValue(value);
    }
    const sanitized = cloneRecord(value);
    removeRuntimeMetadata(sanitized);
    sanitizeLayerProperty(sanitized, "layers");
    return sanitized;
  }
  function removeRuntimeMetadata(value) {
    const sourceLayerType = isRecord(value.nova) && value.nova.sourceLayerType === "graphics" ? "graphics" : void 0;
    if (sourceLayerType) {
      value.nova = { sourceLayerType };
    } else {
      delete value.nova;
    }
    for (const key of TRANSIENT_RUNTIME_KEYS) {
      delete value[key];
    }
  }
  function cloneRecord(value) {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, cloneValue(child)]));
  }
  function cloneValue(value) {
    if (Array.isArray(value)) {
      return value.map(cloneValue);
    }
    return isRecord(value) ? cloneRecord(value) : value;
  }
  function isLayerArray(value) {
    return Array.isArray(value) && value.every(
      (layer) => isRecord(layer) && (layer.layers === void 0 || isLayerArray(layer.layers))
    );
  }
  function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  var TRANSIENT_RUNTIME_KEYS = /* @__PURE__ */ new Set([
    "loadError",
    "loadStatus",
    "loaded",
    "updating",
    "visibleAtCurrentScale"
  ]);

  // src/agent/output/basemap-ids.ts
  var BUILT_IN_BASEMAPS = [
    { id: "dark-gray", title: "Dark Gray Canvas", is3D: false },
    { id: "dark-gray-3d", title: "Dark Gray Canvas", is3D: true },
    { id: "dark-gray-vector", title: "Dark Gray Canvas", is3D: false },
    { id: "gray", title: "Light Gray Canvas", is3D: false },
    { id: "gray-3d", title: "Light Gray Canvas", is3D: true },
    { id: "gray-vector", title: "Light Gray Canvas", is3D: false },
    { id: "hybrid", title: "Imagery with Labels", is3D: false },
    { id: "navigation-3d", title: "Navigation", is3D: true },
    { id: "navigation-dark-3d", title: "Navigation (Dark)", is3D: true },
    { id: "oceans", title: "Oceans", is3D: false },
    { id: "osm", title: "OpenStreetMap", is3D: false },
    { id: "osm-3d", title: "OpenStreetMap", is3D: true },
    { id: "satellite", title: "Imagery", is3D: false },
    { id: "streets", title: "Streets", is3D: false },
    { id: "streets-3d", title: "Streets", is3D: true },
    { id: "streets-dark-3d", title: "Streets (Dark)", is3D: true },
    { id: "streets-navigation-vector", title: "World Navigation Map", is3D: false },
    { id: "streets-night-vector", title: "World Street Map (Night)", is3D: false },
    { id: "streets-relief-vector", title: "World Street Map (with Relief)", is3D: false },
    { id: "streets-vector", title: "Streets", is3D: false },
    { id: "terrain", title: "Terrain with Labels", is3D: false },
    { id: "topo", title: "Topographic", is3D: false },
    { id: "topo-3d", title: "Topographic", is3D: true },
    { id: "topo-vector", title: "Topographic", is3D: false }
  ];
  var DEFAULT_BLANK_MAP_BASEMAP_ID = "topo-vector";
  var DEFAULT_BLANK_SCENE_BASEMAP_ID = "hybrid";
  var DEFAULT_BLANK_MAP_SPATIAL_REFERENCE = Object.freeze({
    wkid: 102100,
    latestWkid: 3857
  });
  var DEFAULT_BLANK_MAP_BASEMAP_DOCUMENT = Object.freeze({
    title: "Topographic",
    baseMapLayers: [
      {
        id: "world-hillshade-layer",
        title: "World Hillshade",
        url: "https://services.arcgisonline.com/arcgis/rest/services/Elevation/World_Hillshade/MapServer",
        layerType: "ArcGISTiledMapServiceLayer",
        showLegend: false,
        visibility: true,
        opacity: 1
      },
      {
        id: "topo-vector-base-layer",
        title: "World Topo",
        styleUrl: "https://cdn.arcgis.com/sharing/rest/content/items/7dc6cea0b1764a1f9af2e679f642f0f5/resources/styles/root.json",
        layerType: "VectorTileLayer",
        visibility: true,
        opacity: 1
      }
    ]
  });
  var DEFAULT_BLANK_SCENE_BASEMAP_DOCUMENT = Object.freeze({
    title: "Imagery with Labels",
    baseMapLayers: [
      {
        id: "hybrid-base-layer",
        url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer",
        layerType: "ArcGISTiledMapServiceLayer",
        title: "World Imagery",
        showLegend: false,
        visibility: true,
        opacity: 1
      },
      {
        id: "hybrid-reference-layer",
        styleUrl: "https://cdn.arcgis.com/sharing/rest/content/items/30d6b8271e1849cd9c3042060001f425/resources/styles/root.json",
        layerType: "VectorTileLayer",
        title: "Hybrid Reference Layer",
        isReference: true,
        showLegend: false,
        visibility: true,
        opacity: 1
      }
    ]
  });
  var OSM_STYLE_BASEMAP_DOCUMENT = Object.freeze({
    title: "OpenStreetMap Style",
    baseMapLayers: [
      {
        id: "osm-style-base-layer",
        title: "OpenStreetMap Style",
        styleUrl: "https://cdn.arcgis.com/sharing/rest/content/items/165d7a1e43164d828064eb2027e219d5/resources/styles/root.json",
        layerType: "VectorTileLayer",
        visibility: true,
        opacity: 1
      }
    ]
  });
  var BUILT_IN_BASEMAP_IDS = BUILT_IN_BASEMAPS.map(
    (basemap) => basemap.id
  );
  function isPortalItemId2(value) {
    return /^[a-f0-9]{32}$/iu.test(value.trim());
  }
  function describeBuiltInBasemapIds() {
    return BUILT_IN_BASEMAP_IDS.join(", ");
  }
  var DEFAULT_VIEW_CENTER = Object.freeze({
    x: -10909310097741e-6,
    y: 472167157258e-5,
    spatialReference: DEFAULT_BLANK_MAP_SPATIAL_REFERENCE
  });
  var DEFAULT_VIEW_SCALE = 2e7;
  var DEFAULT_VIEW_ALTITUDE = 2e7;

  // src/agent/output/owned-graphics-layer.ts
  var OWNED_GRAPHICS_LAYER_PREFIX = "nova-graphics-";
  var DEFAULT_COLLECTION_ID = "project-graphics";
  var GEOMETRY_LAYER_SUFFIX = /--(?:polyline|polygon|multipoint)$/u;
  function readOwnedGraphicsCollectionId(layerId) {
    return layerId.startsWith(OWNED_GRAPHICS_LAYER_PREFIX) ? layerId.slice(OWNED_GRAPHICS_LAYER_PREFIX.length).replace(GEOMETRY_LAYER_SUFFIX, "") : null;
  }
  function isDefaultOwnedGraphicsCollectionId(collectionId) {
    return collectionId === DEFAULT_COLLECTION_ID;
  }
  var PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS_LIST = [
    PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS.graphicId,
    PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS.title,
    PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS.description,
    PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS.origin,
    PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS.visible,
    PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS.createdAt,
    PERSISTENT_GRAPHIC_ATTRIBUTE_KEYS.updatedAt
  ];
  function readOwnedGraphicId(graphic) {
    return readPersistentGraphicAttributes(isRecord2(graphic.attributes) ? graphic.attributes : null).graphicId;
  }
  function toPersistentGraphicDescriptor(graphic, collectionId, collectionTitle, index) {
    var _a, _b, _c, _d, _e;
    const attributes = readPersistentGraphicAttributes(
      isRecord2(graphic.attributes) ? graphic.attributes : null
    );
    const geometry = requireGraphicGeometry(graphic, index);
    const geometryType = inferPersistentGraphicGeometryType(geometry);
    const { title, description } = attributes;
    const style = attributes.style;
    const symbol = isRecord2(graphic.symbol) ? structuredClone(graphic.symbol) : void 0;
    const popupTemplate = isRecord2(graphic.popupTemplate) ? structuredClone(graphic.popupTemplate) : void 0;
    const readTimestamp = Date.now();
    return {
      graphicId: (_a = attributes.graphicId) != null ? _a : `graphic-${index + 1}`,
      ...title ? { title } : {},
      ...description ? { description } : {},
      geometryType,
      geometry,
      ...style ? { style } : {},
      ...Object.keys(attributes.source).length > 0 ? { attributes: attributes.source } : {},
      ...symbol ? { symbol } : {},
      ...popupTemplate ? { popupTemplate } : {},
      visible: (_b = attributes.visible) != null ? _b : true,
      origin: (_c = attributes.origin) != null ? _c : "agent",
      ...isDefaultOwnedGraphicsCollectionId(collectionId) ? {} : {
        group: {
          groupId: collectionId,
          groupName: collectionTitle
        }
      },
      createdAt: (_d = attributes.createdAt) != null ? _d : readTimestamp,
      updatedAt: (_e = attributes.updatedAt) != null ? _e : readTimestamp
    };
  }
  function toPersistentGraphicSummaryDescriptor(graphic) {
    return {
      graphicId: graphic.graphicId,
      ...graphic.title ? { title: graphic.title } : {},
      ...graphic.description ? { description: graphic.description } : {},
      geometrySummary: {
        geometryType: graphic.geometryType,
        spatialReferenceWkid: readSpatialReferenceWkid(graphic.geometry),
        ...readGeometryExtent(graphic.geometry) ? { extent: readGeometryExtent(graphic.geometry) } : {},
        ...readGeometryPointCount(graphic.geometryType, graphic.geometry) ? { pointCount: readGeometryPointCount(graphic.geometryType, graphic.geometry) } : {}
      },
      ...graphic.style ? { style: graphic.style } : {},
      visible: graphic.visible,
      origin: graphic.origin,
      ...graphic.group ? { group: graphic.group } : {},
      createdAt: graphic.createdAt,
      updatedAt: graphic.updatedAt
    };
  }
  function requireGraphicGeometry(graphic, index) {
    if (!isRecord2(graphic.geometry)) {
      throw new Error(`Owned app graphic at index ${index} is missing geometry.`);
    }
    return structuredClone(graphic.geometry);
  }
  function inferPersistentGraphicGeometryType(geometry) {
    if ("x" in geometry && "y" in geometry) {
      return "point";
    }
    if ("paths" in geometry) {
      return "polyline";
    }
    if ("rings" in geometry) {
      return "polygon";
    }
    if ("points" in geometry) {
      return "multipoint";
    }
    if ("xmin" in geometry && "ymin" in geometry && "xmax" in geometry && "ymax" in geometry) {
      return "extent";
    }
    throw new Error("Owned app graphic geometry uses an unsupported shape.");
  }
  function readSpatialReferenceWkid(geometry) {
    const reference = isRecord2(geometry.spatialReference) ? geometry.spatialReference : null;
    return typeof (reference == null ? void 0 : reference.wkid) === "number" ? reference.wkid : void 0;
  }
  function readGeometryExtent(geometry) {
    if ("xmin" in geometry && "ymin" in geometry && "xmax" in geometry && "ymax" in geometry) {
      return {
        xmin: geometry.xmin,
        ymin: geometry.ymin,
        xmax: geometry.xmax,
        ymax: geometry.ymax,
        ...geometry.spatialReference ? { spatialReference: geometry.spatialReference } : {}
      };
    }
    return void 0;
  }
  function readGeometryPointCount(geometryType, geometry) {
    switch (geometryType) {
      case "point":
        return 1;
      case "multipoint":
        return "points" in geometry ? geometry.points.length : void 0;
      case "polyline":
        return "paths" in geometry ? geometry.paths.reduce((count, path) => count + path.length, 0) : void 0;
      case "polygon":
        return "rings" in geometry ? geometry.rings.reduce((count, ring) => count + ring.length, 0) : void 0;
      case "extent":
        return 4;
      default:
        return void 0;
    }
  }
  function isRecord2(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  // src/protocol/app-layout.ts
  function findAppBlock(app, blockId) {
    var _a, _b;
    for (const region of ["header", "left", "right", "footer"]) {
      const block2 = (_a = app.layout[region]) == null ? void 0 : _a.blocks.find(({ id }) => id === blockId);
      if (block2) return { region, block: block2 };
    }
    const block = (_b = app.floatingAssistantBlocks) == null ? void 0 : _b.find(({ id }) => id === blockId);
    return block && { region: "floatingAssistant", block };
  }
  function assistantBlocks(app) {
    var _a;
    return [
      ...Object.values(app.layout).flatMap(
        (region) => {
          var _a2;
          return (_a2 = region == null ? void 0 : region.blocks.filter((block) => block.type === "assistant")) != null ? _a2 : [];
        }
      ),
      ...(_a = app.floatingAssistantBlocks) != null ? _a : []
    ];
  }
  function reconcileAssistantBlocks(app, previous = app) {
    var _a, _b, _c, _d;
    const existing = new Map(assistantBlocks(previous).map((block) => [block.widgetId, block]));
    const wasFloating = new Set((_a = previous.floatingAssistantBlocks) == null ? void 0 : _a.map(({ widgetId }) => widgetId));
    const floating = new Map((_b = app.floatingAssistantBlocks) == null ? void 0 : _b.map((block) => [block.widgetId, block]));
    const reserved = /* @__PURE__ */ new Map();
    for (const widget of app.widgets) {
      const block = widget.type === "assistant" ? (_c = existing.get(widget.id)) != null ? _c : floating.get(widget.id) : void 0;
      if (block) reserved.set(block.id, widget.id);
    }
    const occupied = /* @__PURE__ */ new Set([
      ...reserved.keys(),
      ...app.widgets.map(({ id }) => id),
      ...Object.values(app.layout).flatMap((region) => {
        var _a2;
        return (_a2 = region == null ? void 0 : region.blocks.map(({ id }) => id)) != null ? _a2 : [];
      })
    ]);
    const allocate = (preferred) => {
      let id = preferred;
      for (let index = 2; occupied.has(id); index++) {
        const suffix = `-${index}`;
        id = `${preferred.slice(0, 80 - suffix.length)}${suffix}`;
      }
      occupied.add(id);
      return id;
    };
    const docked = /* @__PURE__ */ new Set();
    const renamed = /* @__PURE__ */ new Map();
    for (const region of Object.values(app.layout)) {
      if (!region) continue;
      region.blocks = region.blocks.map((block) => {
        const widgetId = block.type === "assistant" ? block.widgetId : void 0;
        if (widgetId) docked.add(widgetId);
        const before = widgetId ? existing.get(widgetId) : void 0;
        if (before && (before.id !== block.id || wasFloating.has(before.widgetId))) {
          if (before.id !== block.id) renamed.set(block.id, before.id);
          return { ...before, ...block, id: before.id };
        }
        if (block.type === "assistant" && block.title === void 0 && (before == null ? void 0 : before.title) !== void 0)
          return { ...block, title: before.title };
        const owner = reserved.get(block.id);
        if (!owner || owner === widgetId) return block;
        const id = allocate(block.id);
        renamed.set(block.id, id);
        return { ...block, id };
      });
    }
    const blocks = [];
    for (const widget of app.widgets) {
      if (widget.type !== "assistant" || docked.has(widget.id)) continue;
      let block = (_d = floating.get(widget.id)) != null ? _d : existing.get(widget.id);
      if (!block) {
        block = {
          id: allocate(`${widget.id.slice(0, 74)}-block`),
          type: "assistant",
          widgetId: widget.id,
          ...widget.title ? { title: widget.title } : {}
        };
      }
      blocks.push(block);
    }
    if (blocks.length) app.floatingAssistantBlocks = blocks;
    else delete app.floatingAssistantBlocks;
    app.page = remapPageBlockIds(app.page, renamed);
    return renamed;
  }
  function remapPageBlockIds(page, renamed) {
    if (!page || !renamed.size) return page;
    const placement = (item) => item.type === "block" && renamed.has(item.blockId) ? { ...item, blockId: renamed.get(item.blockId) } : item;
    return {
      ...page,
      sections: page.sections.map((section) => ({
        ...section,
        items: section.items.map(
          (item) => item.type === "group" ? { ...item, items: item.items.map(placement) } : placement(item)
        )
      }))
    };
  }
  function appLayoutMode(app) {
    var _a;
    return (_a = app.layoutMode) != null ? _a : app.preset === "immersive" ? "floating" : "docked";
  }
  function appRegionHeading(region, defaultAssistantTitle) {
    var _a, _b;
    const first = region.blocks[0];
    return (_b = region.title) != null ? _b : region.blocks.length === 1 && (first == null ? void 0 : first.type) === "assistant" ? (_a = first.title) != null ? _a : defaultAssistantTitle : void 0;
  }
  function appBannerVisible(app, presentationMode) {
    if (presentationMode === "map") return false;
    const header = app.layout.header;
    return app.showHeader || appLayoutMode(app) !== "page" && !!header && !header.hidden && header.blocks.length > 0;
  }
  function immersiveWidgetSlot(widget) {
    if (widget.slotPinned && widget.slot) return widget.slot;
    return widget.type === "scaleBar" ? "bottom-right" : "top-right";
  }
  function appPagePlacements(items) {
    return items.flatMap((item) => item.type === "group" ? item.items : [item]);
  }
  function suppressedPageBlocks(app) {
    var _a, _b;
    const hidden = new Map(
      Object.entries(app.layout).flatMap(
        ([region, content]) => (content == null ? void 0 : content.hidden) ? content.blocks.map((block) => [block.id, region]) : []
      )
    );
    return ((_b = (_a = app.page) == null ? void 0 : _a.sections) != null ? _b : []).flatMap(
      (section) => appPagePlacements(section.items).flatMap((item) => {
        const region = item.type === "block" ? hidden.get(item.blockId) : void 0;
        return item.type === "block" && region ? [{ blockId: item.blockId, region }] : [];
      })
    );
  }
  function appPageSections(app) {
    const visible = Object.entries(app.layout).filter(([, region]) => region && !region.hidden);
    const sections = app.page ? app.page.sections.map((section) => ({ ...section, items: [...section.items] })) : [{ id: "map", items: [{ type: "map", span: 12, rowSpan: 1, height: 480 }] }];
    const placed = new Set(
      sections.flatMap(
        (section) => appPagePlacements(section.items).flatMap(
          (item) => item.type === "block" ? [item.blockId] : []
        )
      )
    );
    const sectionIds = new Set(sections.map((section) => section.id));
    for (const [name, region] of visible) {
      const blocks = region.blocks.filter((block) => !placed.has(block.id));
      if (blocks.length === 0) continue;
      let id = `region-${name}`;
      while (sectionIds.has(id)) id = `_${id}`;
      sectionIds.add(id);
      sections.push({
        id,
        region: name,
        ...region.title ? { title: region.title } : {},
        items: blocks.map((block) => {
          const type = block.type === "unavailable" ? block.original.type : block.type;
          return {
            type: "block",
            blockId: block.id,
            rowSpan: 1,
            span: type === "kpi" || type === "stat" ? 3 : type === "chart" || type === "trend" ? 6 : 12
          };
        })
      });
    }
    return sections;
  }
  function prunePagePlacements(app) {
    if (!app.page) return void 0;
    const ids = new Set(
      Object.values(app.layout).flatMap((region) => {
        var _a;
        return (_a = region == null ? void 0 : region.blocks.map((b) => b.id)) != null ? _a : [];
      })
    );
    return {
      ...app.page,
      sections: app.page.sections.map((section) => ({
        ...section,
        items: section.items.flatMap((item) => {
          if (item.type !== "group") {
            return item.type === "map" || ids.has(item.blockId) ? [item] : [];
          }
          const items = item.items.filter(
            (child) => child.type === "map" || ids.has(child.blockId)
          );
          return items.length > 0 ? [{ ...item, items }] : [];
        })
      })).filter((section) => section.items.length > 0)
    };
  }

  // src/protocol/app-theme.ts
  var APP_THEME_MODES = ["light", "dark"];
  function isAppThemeMode(value) {
    return APP_THEME_MODES.includes(value);
  }
  var CALCITE_BRAND_COLOR = {
    light: "#007ac2",
    dark: "#009af2"
  };

  // src/frame/markdown.ts
  var TABLE_DELIMITER = /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$/u;
  var HEADING = /^(#{1,4})\s+(.+)$/u;
  var BULLET = /^\s*[-*+]\s+(.+)$/u;
  var ORDERED = /^\s*\d+[.)]\s+(.+)$/u;
  var INLINE = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/u;
  var SAFE_LINK = /^(?:https?:|mailto:)/iu;
  function renderMarkdown(source) {
    var _a, _b;
    const root = document.createElement("div");
    root.className = "app-md";
    const lines = normalizeNewlines(source).split(/\r?\n/u);
    let index = 0;
    let paragraph = null;
    while (index < lines.length) {
      const line = lines[index];
      if (!line.trim()) {
        paragraph = null;
        index += 1;
        continue;
      }
      const heading = HEADING.exec(line);
      if (heading) {
        paragraph = null;
        const node = document.createElement("h4");
        node.className = `app-md-heading app-md-h${heading[1].length}`;
        appendInline(node, heading[2].trim());
        root.appendChild(node);
        index += 1;
        continue;
      }
      if (line.includes("|") && TABLE_DELIMITER.test((_a = lines[index + 1]) != null ? _a : "")) {
        paragraph = null;
        const rows2 = [];
        let cursor = index + 2;
        while (cursor < lines.length && lines[cursor].includes("|") && lines[cursor].trim()) {
          rows2.push(lines[cursor]);
          cursor += 1;
        }
        root.appendChild(renderTable(line, lines[index + 1], rows2));
        index = cursor;
        continue;
      }
      const listMatch = (_b = BULLET.exec(line)) != null ? _b : ORDERED.exec(line);
      if (listMatch) {
        paragraph = null;
        const ordered = !BULLET.test(line);
        const list = document.createElement(ordered ? "ol" : "ul");
        list.className = "app-md-list";
        let cursor = index;
        while (cursor < lines.length) {
          const item = (ordered ? ORDERED : BULLET).exec(lines[cursor]);
          if (!item) {
            break;
          }
          const entry2 = document.createElement("li");
          appendInline(entry2, item[1].trim());
          list.appendChild(entry2);
          cursor += 1;
        }
        root.appendChild(list);
        index = cursor;
        continue;
      }
      if (paragraph) {
        paragraph.appendChild(document.createElement("br"));
      } else {
        paragraph = document.createElement("p");
        paragraph.className = "app-md-paragraph";
        root.appendChild(paragraph);
      }
      appendInline(paragraph, line.trim());
      index += 1;
    }
    return root;
  }
  function normalizeNewlines(source) {
    return !/\n/u.test(source) && /\\n/u.test(source) ? source.replace(/\\n/gu, "\n") : source;
  }
  function splitCells(line) {
    const trimmed = line.trim().replace(/^\|/u, "").replace(/\|$/u, "");
    return trimmed.split("|").map((cell) => cell.trim());
  }
  function renderTable(headerLine, delimiterLine, rowLines) {
    const aligns = splitCells(delimiterLine).map((cell) => {
      const left = cell.startsWith(":");
      const right = cell.endsWith(":");
      return left && right ? "center" : right ? "right" : left ? "left" : null;
    });
    const wrap = document.createElement("div");
    wrap.className = "app-md-table-wrap";
    const table = document.createElement("table");
    table.className = "app-block-table app-md-table";
    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    splitCells(headerLine).forEach((cell, column) => {
      var _a;
      const th = document.createElement("th");
      alignCell(th, (_a = aligns[column]) != null ? _a : null);
      appendInline(th, cell);
      headRow.appendChild(th);
    });
    head.appendChild(headRow);
    table.appendChild(head);
    const body = document.createElement("tbody");
    for (const rowLine of rowLines) {
      const row = document.createElement("tr");
      splitCells(rowLine).forEach((cell, column) => {
        var _a;
        const td = document.createElement("td");
        alignCell(td, (_a = aligns[column]) != null ? _a : null);
        appendInline(td, cell);
        row.appendChild(td);
      });
      body.appendChild(row);
    }
    table.appendChild(body);
    wrap.appendChild(table);
    return wrap;
  }
  function alignCell(cell, align) {
    if (align) {
      cell.style.textAlign = align;
    }
  }
  function appendInline(parent, text) {
    let rest = text;
    while (rest) {
      const match = INLINE.exec(rest);
      if (!match) {
        parent.appendChild(document.createTextNode(rest));
        return;
      }
      if (match.index > 0) {
        parent.appendChild(document.createTextNode(rest.slice(0, match.index)));
      }
      parent.appendChild(inlineNode(match[0]));
      rest = rest.slice(match.index + match[0].length);
    }
  }
  function inlineNode(token) {
    if (token.startsWith("**") || token.startsWith("__")) {
      const node2 = document.createElement("strong");
      appendInline(node2, token.slice(2, -2));
      return node2;
    }
    if (token.startsWith("`")) {
      const node2 = document.createElement("code");
      node2.textContent = token.slice(1, -1);
      return node2;
    }
    if (token.startsWith("[")) {
      const split = token.indexOf("](");
      const label = token.slice(1, split);
      const href = token.slice(split + 2, -1);
      if (!SAFE_LINK.test(href)) {
        return document.createTextNode(label);
      }
      const link = document.createElement("a");
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = label;
      return link;
    }
    const node = document.createElement("em");
    appendInline(node, token.slice(1, -1));
    return node;
  }

  // src/frame/message-format.ts
  function formatMessage(catalogs, fallback, key, parameters = {}) {
    var _a, _b;
    const locale = document.documentElement.lang || "en-US";
    const messages = (_b = (_a = catalogs[locale]) != null ? _a : catalogs[locale.split("-", 1)[0]]) != null ? _b : fallback;
    return messages[key].replace(
      /\{(\w+)\}/gu,
      (_match, name) => {
        var _a2;
        return String((_a2 = parameters[name]) != null ? _a2 : "");
      }
    );
  }

  // src/frame/runtime-message-catalog.ts
  var EN_US_MESSAGES = {
    back: "Back",
    cancel: "Cancel",
    other: "Other",
    aiChat: "Chat",
    expandAiChat: "Open Chat",
    collapseAiChat: "Collapse Chat",
    assistantLoading: "Loading AI Chat...",
    assistantSend: "Ask",
    assistantError: "AI Chat could not load: {message}",
    assistantMetadataError: "The agent item metadata could not be refreshed. Check Portal access and retry.",
    assistantDownloadError: "File could not be downloaded: {message}",
    assistantBuiltInAgentsUnavailable: "Navigation, Help, Layer Styling and Data Exploration are unavailable because compatible embeddings could not be loaded or generated.",
    assistantWorkflowsUnavailable: "{count} Agent Builder agent(s) could not start. Check the source Portal sign-in and item access, then retry.",
    aiChatNoAgentsAvailable: "No agents are available. Check your ArcGIS AI access and retry, or configure an Agent Builder agent.",
    assistantRetry: "Retry AI Chat",
    assistantNativeInstructionUnavailable: "The map assistants could not load the additional instructions.",
    assistantAgentRegistrationUnavailable: "AI Chat could not register its assistants.",
    assistantApprove: "Approve",
    assistantReject: "Reject",
    assistantSubmit: "Submit",
    assistantResponse: "Your response",
    assistantConfirmationRequired: "Confirmation required",
    assistantInputRequired: "Response required",
    assistantCustomChoices: "Enter choices one per line. Available choices: {choices}",
    assistantSignedOut: "An ArcGIS sign-in is required to use AI Chat.",
    assistantWorkflowPreparing: "Preparing Agent Builder agent.",
    assistantWorkflowSelecting: "Selecting relevant prior tool results.",
    assistantWorkflowSelected: "Selected {count} prior tool result(s).",
    assistantWorkflowReplaying: "Replaying selected feature queries for agent context.",
    assistantWorkflowGenerating: "Generating typed agent inputs.",
    assistantWorkflowMissingInput: "Could not resolve prior tool data ({message}). Running the original assigned task.",
    assistantWorkflowInputReady: "Agent input ready; public variable overrides: {keys}.",
    assistantWorkflowNoOverrides: "none",
    assistantWorkflowEmptyResponse: "The runtime completed without returning a visible response.",
    assistantWorkflowStarted: "Agent started.",
    assistantWorkflowResumed: "Agent resumed after human input.",
    assistantWorkflowPaused: "Agent paused for human input.",
    assistantWorkflowCompleted: "Agent completed ({status}).",
    assistantWorkflowCancelled: "Agent was cancelled.",
    assistantWorkflowFailed: "Agent failed: {message}",
    assistantWorkflowNodeRetry: "Retrying node {label} ({attempt}/{max}).",
    assistantWorkflowNodeStarted: "Running node {label}.",
    assistantWorkflowNodeCompleted: "Node {label} completed ({status}).",
    assistantWorkflowNodeFailed: "Node {label} failed: {message}",
    assistantWorkflowModelStarted: "Calling the agent model.",
    assistantWorkflowModelCompleted: "Agent model responded.",
    assistantWorkflowModelFailed: "Agent model failed: {message}",
    assistantWorkflowToolStarted: "Calling tool {name}.",
    assistantWorkflowToolCompleted: "Tool {name} completed.",
    assistantWorkflowToolFailed: "Tool call failed: {message}",
    assistantWorkflowToolRejected: "Tool call rejected: {message}",
    assistantWorkflowSkillLoaded: "Skill {name} loaded.",
    assistantWorkflowMcpConnected: "MCP tool connection established.",
    assistantWorkflowMcpFailed: "MCP tool connection failed: {message}",
    reading: "Reading…",
    mapReplacedContent: "Content cleared after the map was replaced. This block can be edited.",
    readAt: "Read {time}",
    staleError: "Stale — {message}",
    unavailableError: "Unavailable — {message}",
    targetValue: "Target {value}",
    changeFrom: "Change from {label}",
    noFeaturesMatch: "No features match.",
    total: "Total",
    all: "All",
    appLoadError: "This app could not load: {message}",
    moduleLoaderUnavailable: "The ArcGIS module loader is unavailable.",
    collapsePanel: "Collapse {title}",
    collapseUntitledPanel: "Collapse panel",
    expandPanel: "Expand {title}",
    expandUntitledPanel: "Expand panel",
    pauseSteps: "Pause",
    playSteps: "Play through each step",
    rangeMaximum: "{label}, maximum",
    rangeMinimum: "{label}, minimum",
    stopTour: "Stop tour",
    tourPlaces: "Tour these places",
    noSavedPlaces: "This map has no saved bookmarks or slides.",
    noPlaces: "No features with a location match this source.",
    switchToDarkMode: "Switch to dark mode",
    switchToLightMode: "Switch to light mode"
  };
  var RUNTIME_MESSAGES = {
    "en-US": EN_US_MESSAGES,
    "zh-CN": {
      ...EN_US_MESSAGES,
      back: "返回",
      expandAiChat: "打开 Chat",
      collapseAiChat: "收起 Chat",
      assistantLoading: "正在加载 AI Chat…",
      assistantSend: "提问",
      assistantError: "无法加载 AI Chat：{message}",
      assistantWorkflowsUnavailable: "有 {count} 个 Agent Builder 智能体无法启动。请检查来源 Portal 的登录状态和内容访问权限后重试。",
      aiChatNoAgentsAvailable: "没有可用的智能体。请检查 ArcGIS AI 权限后重试，或配置 Agent Builder 智能体。",
      assistantRetry: "重试 AI Chat",
      assistantNativeInstructionUnavailable: "地图助手无法加载追加指令。",
      assistantAgentRegistrationUnavailable: "AI Chat 无法注册助手。"
    }
  };

  // src/frame/runtime-messages.ts
  function runtimeText(key, parameters = {}) {
    return formatMessage(RUNTIME_MESSAGES, EN_US_MESSAGES, key, parameters);
  }

  // src/frame/same-value.ts
  function sameValue(left, right) {
    if (left === right) {
      return true;
    }
    if (typeof left !== "object" || typeof right !== "object" || !left || !right) {
      return false;
    }
    if (Array.isArray(left) || Array.isArray(right)) {
      return Array.isArray(left) && Array.isArray(right) && left.length === right.length && left.every((item, index) => sameValue(item, right[index]));
    }
    const leftRecord = left;
    const rightRecord = right;
    const keys = /* @__PURE__ */ new Set([...Object.keys(leftRecord), ...Object.keys(rightRecord)]);
    return [...keys].every((key) => sameValue(leftRecord[key], rightRecord[key]));
  }

  // src/frame/blocks.ts
  function element(name, className) {
    const node = document.createElement(name);
    if (className) {
      node.className = className;
    }
    return node;
  }
  var SVG_NS = "http://www.w3.org/2000/svg";
  function svgElement(name, className) {
    const node = document.createElementNS(SVG_NS, name);
    if (className) {
      node.setAttribute("class", className);
    }
    return node;
  }
  function blockCard(block, surface) {
    var _a;
    const card = element(
      surface === "plain" || block.type === "assistant" ? "section" : "article",
      `app-block app-block-${block.type}${surface === "plain" ? " app-block-plain" : ""}`
    );
    card.setAttribute("data-block-id", block.id);
    if (block.type === "chart" || block.type === "trend") {
      card.dataset.chartHover = (_a = block.hover) != null ? _a : "emphasis";
    }
    return card;
  }
  function appendTitle(card, title, icon) {
    const heading = element("h3", "app-block-title");
    if (icon) {
      heading.appendChild(createIcon(icon));
    }
    const label = element("span", "app-block-title-text");
    label.textContent = title;
    label.title = title;
    heading.appendChild(label);
    card.appendChild(heading);
  }
  function patchAssistantBlockTitle(node, previous, next) {
    var _a, _b;
    if (previous.type !== "assistant" || next.type !== "assistant" || !sameValue({ ...previous, title: next.title }, next)) {
      return false;
    }
    const label = node.querySelector(
      ":scope > .app-block-title > .app-block-title-text"
    );
    if (!label) return false;
    label.textContent = label.title = (_a = next.title) != null ? _a : runtimeText("aiChat");
    (_b = node.querySelector(":scope > .app-assistant-mount > .app-assistant-widget")) == null ? void 0 : _b.setAttribute("aria-label", label.textContent);
    return true;
  }
  function createIcon(icon, scale = "s") {
    const node = element("calcite-icon", "app-icon");
    node.setAttribute("icon", icon);
    node.setAttribute("scale", scale);
    return node;
  }
  function appendDescription(card, description) {
    if (!description) {
      return;
    }
    const node = element("p", "app-block-description");
    node.textContent = description;
    card.appendChild(node);
  }
  var LIVE_SLOT_CLASS = "app-block-live";
  var LIVE_STATUS_CLASS = "app-block-live-status";
  function appendLiveSlot(card, block) {
    const slot = element("div", LIVE_SLOT_CLASS);
    slot.setAttribute("data-live-block", block.id);
    slot.setAttribute("data-state", "pending");
    card.appendChild(slot);
    const status = element("p", LIVE_STATUS_CLASS);
    status.textContent = runtimeText("reading");
    card.appendChild(status);
  }
  function renderBlock(block, surface = "card") {
    var _a, _b;
    const card = blockCard(block, surface);
    switch (block.type) {
      case "assistant": {
        appendTitle(card, (_a = block.title) != null ? _a : runtimeText("aiChat"), block.icon);
        const mount = element("div", "app-assistant-mount");
        mount.dataset.assistantWidget = block.widgetId;
        card.appendChild(mount);
        return card;
      }
      case "unavailable": {
        if (block.title) appendTitle(card, block.title, block.icon);
        card.setAttribute("data-content-state", "unavailable");
        const status = element("p", LIVE_STATUS_CLASS);
        status.setAttribute("role", "status");
        status.textContent = runtimeText("mapReplacedContent");
        card.appendChild(status);
        return card;
      }
      case "text": {
        if (block.format === "markdown") {
          card.appendChild(renderMarkdown(block.content));
        } else {
          const content = element("span", "app-block-content");
          content.textContent = block.content;
          card.appendChild(content);
        }
        return card;
      }
      case "kpi":
      case "stat":
      case "list":
      case "table":
      case "chart":
      case "trend":
      case "selector":
      case "places":
        appendTitle(card, block.title, block.icon);
        appendLiveSlot(card, block);
        appendDescription(
          card,
          block.type === "kpi" || block.type === "stat" ? block.description : void 0
        );
        return card;
      case "report":
        appendTitle(card, block.title, block.icon);
        card.appendChild(renderMarkdown(block.content));
        return card;
      case "customMount": {
        card.removeAttribute("data-block-id");
        if (block.title) {
          appendTitle(card, block.title, block.icon);
        }
        const mount = element("div", "app-code-mount");
        mount.id = `app-mount-${block.id}`;
        mount.setAttribute("data-app-mount", block.id);
        mount.dataset.chartHover = (_b = block.hover) != null ? _b : "emphasis";
        mount.setAttribute("data-block-id", block.id);
        card.appendChild(mount);
        return card;
      }
    }
  }
  function motionAllowed() {
    return document.documentElement.dataset.appMotion !== "still" && typeof window.matchMedia === "function" && typeof window.requestAnimationFrame === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function nextFrame(apply) {
    if (motionAllowed()) {
      window.requestAnimationFrame(() => window.requestAnimationFrame(apply));
    } else {
      apply();
    }
  }
  function formatNumber(value) {
    if (Math.abs(value) >= 1e6) {
      return new Intl.NumberFormat(void 0, {
        notation: "compact",
        maximumFractionDigits: 1
      }).format(value);
    }
    return new Intl.NumberFormat(void 0, {
      maximumFractionDigits: Number.isInteger(value) ? 0 : Math.abs(value) < 10 ? 2 : 1
    }).format(value);
  }
  function countTo(node, value) {
    const previous = Number(node.dataset.value);
    node.dataset.value = String(value);
    node.textContent = formatNumber(value);
    if (!motionAllowed() || !Number.isFinite(previous) || previous === value) {
      return;
    }
    const started = performance.now();
    const duration = document.documentElement.dataset.appMotion ? 200 : 700;
    const step = (now) => {
      if (node.dataset.value !== String(value)) {
        return;
      }
      if (!motionAllowed()) {
        node.textContent = formatNumber(value);
        return;
      }
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - progress) ** 3;
      node.textContent = formatNumber(
        progress < 1 ? roundLike(previous + (value - previous) * eased, value) : value
      );
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    node.textContent = formatNumber(previous);
    window.requestAnimationFrame(step);
  }
  function roundLike(value, target) {
    return Number.isInteger(target) ? Math.round(value) : value;
  }
  var GAUGE_RADIUS = 26;
  var GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;
  function paintValue(slot, value, options = {}) {
    var _a;
    let number = slot.querySelector(".app-block-number");
    if (!number) {
      slot.replaceChildren();
      const row = element("div", "app-block-value-row");
      if (options.target !== void 0) {
        row.appendChild(buildGauge());
      }
      const text = element("div", "app-block-value-text");
      const valueNode = element("p", "app-block-value");
      number = element("span", "app-block-number");
      valueNode.appendChild(number);
      if (options.unit) {
        const unitNode = element("span", "app-block-unit");
        unitNode.textContent = options.unit;
        valueNode.appendChild(unitNode);
      }
      text.appendChild(valueNode);
      if (options.target !== void 0) {
        const targetNode = element("p", "app-block-target");
        targetNode.textContent = runtimeText("targetValue", {
          value: formatNumber(options.target)
        });
        text.appendChild(targetNode);
      }
      row.appendChild(text);
      slot.appendChild(row);
    }
    if (value === null) {
      delete number.dataset.value;
      number.textContent = "—";
    } else {
      countTo(number, value);
    }
    const arc = slot.querySelector(".app-gauge-arc");
    const percent = slot.querySelector(".app-gauge-percent");
    if (arc && percent && options.target !== void 0) {
      const ratio = value === null || options.target === 0 ? 0 : value / options.target;
      const clamped = Math.max(0, Math.min(1, ratio));
      (_a = slot.querySelector(".app-gauge")) == null ? void 0 : _a.setAttribute("data-met", String(ratio >= 1));
      percent.textContent = value === null ? "—" : `${Math.round(ratio * 100)}%`;
      nextFrame(
        () => arc.setAttribute("stroke-dashoffset", String(GAUGE_CIRCUMFERENCE * (1 - clamped)))
      );
    }
  }
  function buildGauge() {
    const gauge = element("div", "app-gauge");
    const svg = svgElement("svg");
    svg.setAttribute("viewBox", "0 0 64 64");
    svg.setAttribute("aria-hidden", "true");
    const track = svgElement("circle", "app-gauge-track");
    const arc = svgElement("circle", "app-gauge-arc");
    for (const circle of [track, arc]) {
      circle.setAttribute("cx", "32");
      circle.setAttribute("cy", "32");
      circle.setAttribute("r", String(GAUGE_RADIUS));
    }
    arc.setAttribute("stroke-dasharray", String(GAUGE_CIRCUMFERENCE));
    arc.setAttribute("stroke-dashoffset", String(GAUGE_CIRCUMFERENCE));
    svg.append(track, arc);
    const percent = element("span", "app-gauge-percent");
    gauge.append(svg, percent);
    return gauge;
  }
  function choosableRow(row, key, choice) {
    if (key === void 0 || !choice) return false;
    row.setAttribute("data-row-key", key);
    row.onclick = () => choice.onChoose(key);
    return true;
  }
  function rowControl(...content) {
    const control = element("button", "app-block-row-control");
    control.setAttribute("type", "button");
    control.setAttribute("aria-pressed", "false");
    control.append(...content);
    return control;
  }
  function focusedRow(slot) {
    var _a, _b;
    const focused = slot.querySelector(".app-block-row-control:focus");
    return (_b = (_a = focused == null ? void 0 : focused.closest("[data-row-key]")) == null ? void 0 : _a.getAttribute("data-row-key")) != null ? _b : null;
  }
  function refocusRow(slot, key) {
    var _a;
    if (key === null) return;
    (_a = slot.querySelector(`[data-row-key="${cssEscape(key)}"] .app-block-row-control`)) == null ? void 0 : _a.focus({ preventScroll: true });
  }
  function markRows(slot, selected) {
    let first;
    slot.querySelectorAll("[data-row-key]").forEach((row) => {
      var _a;
      const marked = selected.has(row.getAttribute("data-row-key"));
      row.toggleAttribute("data-selected", marked);
      (_a = row.querySelector(".app-block-row-control")) == null ? void 0 : _a.setAttribute("aria-pressed", String(marked));
      if (marked) first != null ? first : first = row;
    });
    return first;
  }
  function paintList(slot, items, choice) {
    const focused = focusedRow(slot);
    slot.replaceChildren();
    if (items.length === 0) {
      slot.appendChild(emptyNote());
      return;
    }
    const list = element("ul", "app-block-list");
    items.forEach((item, index) => {
      const entry2 = element("li", "app-block-list-item app-enter");
      entry2.style.setProperty("--app-enter-index", String(index));
      const title = element("strong");
      title.textContent = item.title;
      title.title = item.title;
      const content = [title];
      if (item.subtitle) {
        const subtitle = element("span");
        subtitle.textContent = item.subtitle;
        subtitle.title = item.subtitle;
        content.push(subtitle);
      }
      entry2.append(
        ...choosableRow(entry2, choice == null ? void 0 : choice.keys[index], choice) ? [rowControl(...content)] : content
      );
      list.appendChild(entry2);
    });
    slot.appendChild(list);
    refocusRow(slot, focused);
  }
  function paintTable(slot, columns, rows2, choice) {
    const focused = focusedRow(slot);
    slot.replaceChildren();
    if (rows2.length === 0) {
      slot.appendChild(emptyNote());
      return;
    }
    const wrap = element("div", "app-md-table-wrap");
    const table = element("table", "app-block-table");
    const header = document.createElement("thead");
    const headerRow = document.createElement("tr");
    for (const column of columns) {
      const cell = document.createElement("th");
      cell.textContent = column;
      cell.title = column;
      headerRow.appendChild(cell);
    }
    header.appendChild(headerRow);
    table.appendChild(header);
    const body = document.createElement("tbody");
    rows2.forEach((row, index) => {
      const rowNode = element("tr", "app-enter");
      rowNode.style.setProperty("--app-enter-index", String(index));
      const choosable = choosableRow(rowNode, choice == null ? void 0 : choice.keys[index], choice);
      row.forEach((value, column) => {
        const cell = document.createElement("td");
        if (choosable && column === 0) {
          cell.appendChild(rowControl(document.createTextNode(value)));
        } else {
          cell.textContent = value;
        }
        cell.title = value;
        rowNode.appendChild(cell);
      });
      body.appendChild(rowNode);
    });
    table.appendChild(body);
    wrap.appendChild(table);
    slot.appendChild(wrap);
    refocusRow(slot, focused);
  }
  var SERIES_COLORS = 8;
  function seriesColor(index, datum) {
    var _a;
    return datum.other ? "var(--app-series-other)" : (_a = datum.color) != null ? _a : `var(--app-series-${index % SERIES_COLORS + 1})`;
  }
  function paintChart(slot, series, options) {
    var _a, _b;
    const kind = options.shape === "donut" ? "app-block-donut" : "app-block-chart";
    let chart = slot.querySelector(`:scope > .${kind}`);
    if (!chart) {
      slot.replaceChildren();
      chart = element("div", kind);
      slot.appendChild(chart);
    }
    chart.toggleAttribute("data-has-selection", Boolean((_a = options.selectedKeys) == null ? void 0 : _a.length));
    if (series.length === 0) {
      chart.replaceChildren(emptyNote());
      return;
    }
    (_b = chart.querySelector(":scope > .app-block-empty")) == null ? void 0 : _b.remove();
    if (options.shape === "donut") {
      paintDonut(chart, series, options);
    } else {
      paintBars(chart, series, options);
    }
  }
  function emptyNote() {
    const note = element("p", "app-block-empty");
    note.textContent = runtimeText("noFeaturesMatch");
    return note;
  }
  function datumButton(host, datum, className, options) {
    var _a, _b;
    let node = host.querySelector(`:scope > [data-key="${cssEscape(datum.key)}"]`);
    const created = !node;
    if (!node) {
      node = element("button", className);
      node.setAttribute("type", "button");
      node.setAttribute("data-key", datum.key);
    }
    node.onclick = datum.other || !options.onSelect ? null : () => options.onSelect(datum);
    node.setAttribute("aria-disabled", String(!node.onclick));
    const selected = (_b = (_a = options.selectedKeys) == null ? void 0 : _a.includes(datum.key)) != null ? _b : false;
    node.setAttribute("aria-pressed", String(selected));
    node.toggleAttribute("data-selected", selected);
    const label = `${datum.label}: ${formatNumber(datum.value)}`;
    node.setAttribute("aria-label", label);
    if (host.closest('[data-chart-hover="none"]')) node.removeAttribute("title");
    else node.title = label;
    return { node, created };
  }
  function paintBars(chart, series, options) {
    const maximum = Math.max(...series.map((entry2) => entry2.value), 1);
    const keep = /* @__PURE__ */ new Set();
    series.forEach((datum, index) => {
      var _a;
      const { node, created } = datumButton(chart, datum, "app-block-chart-row", options);
      if (created) {
        const label = element("span", "app-block-chart-label");
        const track = element("span", "app-block-chart-track");
        const bar2 = element("span", "app-block-chart-bar");
        bar2.style.width = "0%";
        track.appendChild(bar2);
        const value = element("span", "app-block-chart-value");
        node.append(label, track, value);
        node.classList.add("app-enter");
        node.style.setProperty("--app-enter-index", String(index));
      }
      node.querySelector(".app-block-chart-label").textContent = datum.label;
      countTo(node.querySelector(".app-block-chart-value"), datum.value);
      const bar = node.querySelector(".app-block-chart-bar");
      bar.style.background = (_a = datum.color) != null ? _a : "";
      const width = `${Math.max(2, datum.value / maximum * 100)}%`;
      if (created) {
        nextFrame(() => {
          bar.style.width = width;
        });
      } else {
        bar.style.width = width;
      }
      chart.appendChild(node);
      keep.add(node);
    });
    [...chart.children].forEach((child) => {
      if (!keep.has(child)) {
        child.remove();
      }
    });
  }
  var DONUT_RADIUS = 100 / (2 * Math.PI);
  function paintDonut(chart, series, options) {
    let ring = chart.querySelector(":scope > .app-donut-figure svg");
    let legend = chart.querySelector(":scope > .app-donut-legend");
    let total = chart.querySelector(".app-donut-total");
    if (!ring || !legend || !total) {
      chart.replaceChildren();
      const figure = element("div", "app-donut-figure");
      ring = svgElement("svg");
      ring.setAttribute("viewBox", "0 0 42 42");
      ring.setAttribute("aria-hidden", "true");
      const track = svgElement("circle", "app-donut-track");
      setCircle(track);
      ring.appendChild(track);
      const center = element("div", "app-donut-center");
      total = element("span", "app-donut-total");
      const caption = element("span", "app-donut-caption");
      caption.textContent = runtimeText("total");
      center.append(total, caption);
      figure.append(ring, center);
      legend = element("div", "app-donut-legend");
      chart.append(figure, legend);
    }
    const sum = series.reduce((acc, datum) => acc + Math.max(0, datum.value), 0);
    countTo(total, sum);
    let offset = 0;
    const keepSlices = /* @__PURE__ */ new Set();
    const keepRows = /* @__PURE__ */ new Set();
    series.forEach((datum, index) => {
      var _a, _b;
      const share = sum > 0 ? Math.max(0, datum.value) / sum * 100 : 0;
      const color = seriesColor(index, datum);
      let slice = ring.querySelector(`[data-key="${cssEscape(datum.key)}"]`);
      const created = !slice;
      if (!slice) {
        slice = svgElement("circle", "app-donut-slice");
        setCircle(slice);
        slice.setAttribute("data-key", datum.key);
        slice.setAttribute("stroke-dasharray", "0 100");
        slice.setAttribute("stroke-dashoffset", "25");
      }
      slice.style.stroke = color;
      slice.toggleAttribute("data-selected", (_b = (_a = options.selectedKeys) == null ? void 0 : _a.includes(datum.key)) != null ? _b : false);
      slice.toggleAttribute("data-selectable", !datum.other && Boolean(options.onSelect));
      slice.onclick = datum.other || !options.onSelect ? null : () => options.onSelect(datum);
      const length = share > 1.2 ? share - 0.6 : share;
      const dash = `${length} ${100 - length}`;
      const dashOffset = String(25 - offset);
      const apply = () => {
        slice.setAttribute("stroke-dasharray", dash);
        slice.setAttribute("stroke-dashoffset", dashOffset);
      };
      if (created) {
        nextFrame(apply);
      } else {
        apply();
      }
      ring.appendChild(slice);
      keepSlices.add(slice);
      offset += share;
      const { node, created: newRow } = datumButton(legend, datum, "app-donut-row", options);
      const segment = slice;
      const syncFeedback = () => {
        const active = segment.matches(":hover") || node.matches(":hover, :focus-visible");
        segment.toggleAttribute("data-feedback", active);
        node.toggleAttribute("data-feedback", active);
      };
      segment.onpointerenter = segment.onpointerleave = syncFeedback;
      node.onfocus = node.onblur = node.onpointerenter = node.onpointerleave = syncFeedback;
      if (newRow) {
        node.append(
          element("span", "app-donut-swatch"),
          element("span", "app-donut-label"),
          element("span", "app-donut-share")
        );
        node.classList.add("app-enter");
        node.style.setProperty("--app-enter-index", String(index));
      }
      node.querySelector(".app-donut-swatch").style.background = color;
      node.querySelector(".app-donut-label").textContent = datum.label;
      node.querySelector(".app-donut-share").textContent = `${Math.round(share)}%`;
      legend.appendChild(node);
      keepRows.add(node);
    });
    ring.querySelectorAll(".app-donut-slice").forEach((slice) => {
      if (!keepSlices.has(slice)) {
        slice.remove();
      }
    });
    [...legend.children].forEach((row) => {
      if (!keepRows.has(row)) {
        row.remove();
      }
    });
  }
  function setCircle(circle) {
    circle.setAttribute("cx", "21");
    circle.setAttribute("cy", "21");
    circle.setAttribute("r", String(DONUT_RADIUS));
  }
  var TREND_WIDTH = 300;
  var TREND_HEIGHT = 90;
  function paintTrend(slot, points) {
    var _a, _b, _c;
    let figure = slot.querySelector(":scope > .app-trend");
    if (!figure) {
      slot.replaceChildren();
      figure = buildTrend();
      slot.appendChild(figure);
    }
    if (points.length === 0) {
      figure.hidden = true;
      (_a = slot.querySelector(":scope > .app-block-empty")) == null ? void 0 : _a.remove();
      slot.appendChild(emptyNote());
      return;
    }
    figure.hidden = false;
    (_b = slot.querySelector(":scope > .app-block-empty")) == null ? void 0 : _b.remove();
    const latest = points[points.length - 1];
    const before = points.length > 1 ? points[points.length - 2] : null;
    countTo(figure.querySelector(".app-trend-latest"), latest.value);
    figure.querySelector(".app-trend-latest-label").textContent = latest.label;
    const delta = figure.querySelector(".app-trend-delta");
    if (before && before.value !== 0) {
      const change = (latest.value - before.value) / Math.abs(before.value) * 100;
      delta.hidden = false;
      delta.dataset.direction = change > 0.5 ? "up" : change < -0.5 ? "down" : "flat";
      delta.textContent = `${change > 0 ? "+" : ""}${Math.round(change)}%`;
      delta.title = runtimeText("changeFrom", { label: before.label });
    } else {
      delta.hidden = true;
    }
    const maximum = Math.max(...points.map((point) => point.value), 0);
    const minimum = Math.min(...points.map((point) => point.value), 0);
    const span = maximum - minimum || 1;
    const coordinates = points.map((point, index) => ({
      x: points.length === 1 ? TREND_WIDTH / 2 : index / (points.length - 1) * TREND_WIDTH,
      y: TREND_HEIGHT - 6 - (point.value - minimum) / span * (TREND_HEIGHT - 12)
    }));
    const line = coordinates.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
    const area = `${line} L${TREND_WIDTH} ${TREND_HEIGHT} L0 ${TREND_HEIGHT} Z`;
    const flat = coordinates.map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${TREND_HEIGHT}`).join(" ");
    const linePath = figure.querySelector(".app-trend-line");
    const areaPath = figure.querySelector(".app-trend-area");
    const previousCount = Number(linePath.dataset.count);
    linePath.dataset.count = String(points.length);
    if (previousCount !== points.length) {
      setPath(linePath, flat);
      setPath(areaPath, `${flat} L${TREND_WIDTH} ${TREND_HEIGHT} L0 ${TREND_HEIGHT} Z`);
    }
    nextFrame(() => {
      setPath(linePath, line);
      setPath(areaPath, area);
    });
    const hits = figure.querySelector(".app-trend-hits");
    const previous = new Map(
      Array.from(
        hits.querySelectorAll(".app-trend-hit"),
        (hit) => [hit.dataset.start, hit]
      )
    );
    let nextHit = null;
    for (let index = points.length - 1; index >= 0; index--) {
      const point = points[index];
      const key = String(point.start);
      const hit = (_c = previous.get(key)) != null ? _c : element("span", "app-trend-hit");
      previous.delete(key);
      hit.dataset.start = key;
      const label = `${point.label}: ${formatNumber(point.value)}`;
      hit.setAttribute("aria-label", label);
      hit.setAttribute("role", "img");
      hit.tabIndex = 0;
      if (!slot.closest('[data-chart-hover="none"]')) hit.title = label;
      else hit.removeAttribute("title");
      const { x, y } = coordinates[index];
      hit.style.left = `${x / TREND_WIDTH * 100}%`;
      hit.style.setProperty("--app-point-y", `${y / TREND_HEIGHT * 100}%`);
      const diameter = points.length > 1 ? 100 / (points.length - 1) : 100;
      hit.style.width = `${diameter}%`;
      if (!hit.parentElement) hits.insertBefore(hit, nextHit);
      nextHit = hit;
    }
    previous.forEach((hit) => hit.remove());
    const axis = figure.querySelector(".app-trend-axis");
    const labels = points.length > 2 ? [points[0].label, points[Math.floor((points.length - 1) / 2)].label, latest.label] : points.map((point) => point.label);
    axis.replaceChildren(
      ...labels.map((label) => {
        const node = element("span");
        node.textContent = label;
        return node;
      })
    );
  }
  function setPath(path, d) {
    path.setAttribute("d", d);
    path.style.setProperty("d", `path("${d}")`);
  }
  function buildTrend() {
    const figure = element("div", "app-trend");
    const head = element("div", "app-trend-head");
    const latest = element("span", "app-trend-latest app-block-value");
    const delta = element("span", "app-trend-delta");
    delta.hidden = true;
    const latestLabel = element("span", "app-trend-latest-label");
    head.append(latest, delta, latestLabel);
    const plot = element("div", "app-trend-plot");
    const svg = svgElement("svg");
    svg.setAttribute("viewBox", `0 0 ${TREND_WIDTH} ${TREND_HEIGHT}`);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.append(svgElement("path", "app-trend-area"), svgElement("path", "app-trend-line"));
    const hits = element("div", "app-trend-hits");
    plot.append(svg, hits);
    const axis = element("div", "app-trend-axis");
    figure.append(head, plot, axis);
    return figure;
  }
  function cssEscape(value) {
    return typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(value) : value.replace(/["\\]/gu, "\\$&");
  }

  // src/frame/assistant/floating.ts
  function createLauncherIcon() {
    const namespace = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(namespace, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    const outline = document.createElementNS(namespace, "path");
    outline.setAttribute(
      "d",
      "M5.5 4h13a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7L7 20.5V17H5.5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z"
    );
    icon.append(outline);
    return icon;
  }
  var FloatingAssistantLayer = class {
    constructor() {
      __publicField(this, "layer", document.createElement("div"));
      __publicField(this, "launchers", document.createElement("div"));
      __publicField(this, "chats", /* @__PURE__ */ new Map());
      __publicField(this, "dockedFooter", document.body.matches(".app-immersive, .app-page-layout") ? null : document.getElementById("app-region-footer"));
      __publicField(this, "resize", typeof ResizeObserver === "function" ? new ResizeObserver(() => {
        this.syncDockedFooter();
        this.reposition();
      }) : void 0);
      __publicField(this, "openChat");
      var _a, _b, _c;
      this.layer.className = "app-assistant-floating";
      this.launchers.className = "app-assistant-launchers";
      this.layer.append(this.launchers);
      document.body.append(this.layer);
      (_a = this.resize) == null ? void 0 : _a.observe(this.layer);
      (_b = this.resize) == null ? void 0 : _b.observe(this.launchers);
      if (this.dockedFooter) (_c = this.resize) == null ? void 0 : _c.observe(this.dockedFooter);
      this.syncDockedFooter();
    }
    mount(block, content) {
      var _a, _b;
      const id = block.widgetId;
      const panel = renderBlock(block, "plain");
      panel.id = `app-floating-assistant-${id}`;
      panel.classList.add("app-assistant-floating-panel");
      panel.setAttribute("aria-label", (_a = block.title) != null ? _a : runtimeText("aiChat"));
      panel.tabIndex = -1;
      (_b = panel.querySelector(".app-assistant-mount")) == null ? void 0 : _b.append(content);
      const button = document.createElement("calcite-action");
      button.setAttribute("appearance", "solid");
      button.setAttribute("scale", "l");
      button.setAttribute("aria-controls", panel.id);
      button.append(createLauncherIcon());
      const chat = { button, panel, block };
      this.setExpanded(chat, false);
      button.addEventListener("click", () => {
        if (this.openChat === chat) {
          this.close(chat);
          return;
        }
        if (this.openChat) this.setExpanded(this.openChat, false);
        this.openChat = chat;
        this.setExpanded(chat, true);
        this.reposition();
        panel.focus({ preventScroll: true });
      });
      panel.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
        event.stopPropagation();
        this.close(chat);
      });
      this.chats.set(id, chat);
      this.launchers.append(button);
      this.layer.append(panel);
    }
    update(block) {
      var _a;
      const chat = this.chats.get(block.widgetId);
      if (!chat) return false;
      if (sameValue(chat.block, block)) return true;
      if (!patchAssistantBlockTitle(chat.panel, chat.block, block)) return false;
      chat.block = block;
      chat.panel.setAttribute("aria-label", (_a = block.title) != null ? _a : runtimeText("aiChat"));
      this.setExpanded(chat, this.openChat === chat);
      return true;
    }
    remove(id) {
      const chat = this.chats.get(id);
      if (!chat) return;
      if (this.openChat === chat) this.openChat = void 0;
      chat.panel.remove();
      chat.button.remove();
      this.chats.delete(id);
    }
    dispose() {
      var _a;
      (_a = this.resize) == null ? void 0 : _a.disconnect();
      this.layer.remove();
      this.chats.clear();
      this.openChat = void 0;
    }
    setExpanded({ button, panel, block }, expanded) {
      panel.hidden = !expanded;
      button.toggleAttribute("active", expanded);
      button.setAttribute(
        "text",
        block.title ? runtimeText(expanded ? "collapsePanel" : "expandPanel", { title: block.title }) : runtimeText(expanded ? "collapseAiChat" : "expandAiChat")
      );
      const state = expanded ? "true" : "false";
      button.setAttribute("aria-expanded", state);
      button.aria = { expanded: state, controlsElements: [panel] };
    }
    close(chat) {
      var _a, _b;
      this.setExpanded(chat, false);
      this.openChat = void 0;
      void ((_b = (_a = chat.button).setFocus) == null ? void 0 : _b.call(_a));
    }
    syncDockedFooter() {
      if (!this.dockedFooter) return;
      const height = this.dockedFooter.getBoundingClientRect().height;
      this.layer.style.setProperty("--app-assistant-docked-footer", `${height}px`);
    }
    reposition() {
      if (!this.openChat) return;
      const { button, panel } = this.openChat;
      const bounds = this.layer.getBoundingClientRect();
      const row = this.launchers.getBoundingClientRect();
      const anchor = button.getBoundingClientRect();
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const gap = rem / 2;
      const width = Math.min(24 * rem, bounds.width);
      const height = Math.min(38 * rem, bounds.height);
      const above = Math.min(height, Math.max(0, row.top - bounds.top - gap));
      const left = Math.min(width, Math.max(0, row.left - bounds.left - gap));
      const toLeft = left * height > width * above;
      const w = toLeft ? left : width;
      const h = toLeft ? height : above;
      const x = (toLeft ? row.left - gap : anchor.right) - bounds.left - w;
      const y = (toLeft ? anchor.bottom : row.top - gap) - bounds.top - h;
      Object.assign(panel.style, {
        left: `${Math.max(0, Math.min(x, bounds.width - w))}px`,
        top: `${Math.max(0, Math.min(y, bounds.height - h))}px`,
        width: `${w}px`,
        height: `${h}px`
      });
    }
  };

  // src/protocol/assistant-agents.ts
  function assistantAgents(config) {
    var _a;
    return (_a = config.agents) != null ? _a : config.agent ? [config.agent] : [];
  }
  function assistantAgentKey({ portalUrl, itemId }) {
    return JSON.stringify([normalizeDeploymentPortalRoot(portalUrl), itemId.toLowerCase()]);
  }

  // src/frame/log.ts
  var LOG = "[nova-app]";
  function describe(detail) {
    if (detail === void 0) {
      return "";
    }
    try {
      return typeof detail === "string" ? detail : JSON.stringify(detail);
    } catch {
      return String(detail);
    }
  }
  function reportError(step, error) {
    const source = error != null ? error : {};
    const message = source.message ? source.message : String(error);
    const name = source.name ? source.name : "Error";
    const details = source.details ? describe(source.details) : "";
    try {
      console.error(
        LOG + " " + step + " :: " + name + ": " + message + (details ? " :: " + details : "")
      );
    } catch {
    }
  }

  // src/frame/auth.ts
  var assistantAuth = /* @__PURE__ */ new Map();
  function getAssistantRuntimeAuth(portalUrl, url) {
    const root = portalRootUrl(portalUrl);
    const auth = assistantAuth.get(root);
    if (!auth || auth.expiresAt !== void 0 && auth.expiresAt <= Date.now()) return void 0;
    if (url !== void 0) {
      const request2 = new URL(url);
      const portal = new URL(`${root}/sharing/rest`);
      if (request2.origin !== portal.origin || request2.pathname !== portal.pathname && !request2.pathname.startsWith(`${portal.pathname}/`))
        return void 0;
    }
    return auth;
  }
  function getRuntimeAuth() {
    const auth = window.__novaAuth;
    if (!auth || !auth.token || !auth.portalUrl) {
      return null;
    }
    if (auth.expiresAt && auth.expiresAt <= Date.now()) {
      return null;
    }
    return auth;
  }
  var enterpriseInterceptorOrigin = null;
  var enterpriseToken = null;
  function registerRuntimeAuth(IdentityManager, esriConfig) {
    var _a;
    const auth = getRuntimeAuth();
    const authWindow = window;
    assistantAuth.clear();
    for (const entry2 of (_a = authWindow.__novaAssistantAuth) != null ? _a : []) {
      assistantAuth.set(portalRootUrl(entry2.portalUrl), entry2);
    }
    delete authWindow.__novaAssistantAuth;
    delete authWindow.__novaAuth;
    const manager = IdentityManager;
    const config = esriConfig;
    if (config) {
      delete config.apiKey;
    }
    if (!manager || typeof manager.registerToken !== "function" || !config || !auth) {
      return void 0;
    }
    const portalUrl = applyRuntimeAuth(manager, config, auth);
    if (portalUrl) {
      installRuntimeAuthUpdate(manager, config, portalUrl);
    }
    return portalUrl;
  }
  function applyRuntimeAuth(manager, config, auth) {
    try {
      const portalUrl = portalRootUrl(auth.portalUrl);
      config.portalUrl = portalUrl;
      manager.registerToken({
        server: `${portalUrl}/sharing/rest`,
        token: auth.token,
        expires: auth.expiresAt || void 0,
        userId: auth.username || void 0,
        ssl: true
      });
      if (isArcGisOnlinePortal(portalUrl)) {
        config.apiKey = auth.token;
      } else {
        enterpriseToken = auth.token;
        installEnterpriseInterceptor(config, portalUrl);
      }
      return portalUrl;
    } catch (error) {
      reportError("preview auth registration failed for " + auth.portalUrl, error);
      return void 0;
    }
  }
  function installRuntimeAuthUpdate(manager, config, registeredPortalUrl) {
    window.__novaApplyAuth = (next) => {
      if (!(next == null ? void 0 : next.token) || !next.portalUrl || portalRootUrl(next.portalUrl) !== registeredPortalUrl) {
        return false;
      }
      return applyRuntimeAuth(manager, config, {
        token: next.token,
        portalUrl: next.portalUrl,
        ...next.expiresAt ? { expiresAt: next.expiresAt } : {},
        ...next.username ? { username: next.username } : {}
      }) !== void 0;
    };
  }
  function portalRootUrl(value) {
    return value.trim().replace(/\/sharing\/rest\/?$/iu, "").replace(/\/+$/u, "");
  }
  function isArcGisOnlinePortal(value) {
    const host = new URL(value).hostname.toLowerCase();
    return host === "arcgis.com" || host.endsWith(".arcgis.com");
  }
  function installEnterpriseInterceptor(config, portalUrl) {
    var _a;
    const origin = new URL(portalUrl).origin;
    if (enterpriseInterceptorOrigin === origin) {
      return;
    }
    const interceptors = (_a = config.request) == null ? void 0 : _a.interceptors;
    if (!interceptors) {
      return;
    }
    const escapedOrigin = origin.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    interceptors.push({
      urls: new RegExp(`^${escapedOrigin}/`, "u"),
      before(params) {
        var _a2, _b, _c, _d, _e;
        (_a2 = params.requestOptions) != null ? _a2 : params.requestOptions = {};
        (_c = (_b = params.requestOptions).query) != null ? _c : _b.query = {};
        if (enterpriseToken) {
          (_e = (_d = params.requestOptions.query).token) != null ? _e : _d.token = enterpriseToken;
        }
      }
    });
    enterpriseInterceptorOrigin = origin;
  }

  // src/frame/assistant/assistant-module.ts
  var runtimes = /* @__PURE__ */ new WeakMap();
  async function loadAssistantRuntime(resources) {
    let runtime = runtimes.get(resources);
    if (!runtime) {
      runtime = (async () => {
        const url = new URL("./runtime/assistant-runtime.js", document.baseURI).href;
        const adapter = await import(
          /* @vite-ignore */
          url
        );
        const modules = { ...resources.modules };
        await Promise.all(
          adapter.SDK_MODULE_IDS.map(async (id) => {
            if (id in modules) return;
            if (!resources.moduleLoader) throw new Error("The ArcGIS module loader is unavailable.");
            modules[id] = await resources.moduleLoader(id);
          })
        );
        return await adapter.initializeAssistantRuntime(modules);
      })();
      runtimes.set(resources, runtime);
    }
    try {
      return await runtime;
    } catch (error) {
      if (runtimes.get(resources) === runtime) runtimes.delete(resources);
      throw error;
    }
  }
  var featureLayerInstances = /* @__PURE__ */ new WeakMap();
  var nextFeatureLayerInstance = 0;
  function featureLayerKey({ map }) {
    var _a, _b, _c;
    return JSON.stringify(
      ((_c = (_b = (_a = map == null ? void 0 : map.allLayers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []).filter((layer) => layer.type === "feature").map((layer) => {
        var _a2;
        const instance = (_a2 = featureLayerInstances.get(layer)) != null ? _a2 : ++nextFeatureLayerInstance;
        featureLayerInstances.set(layer, instance);
        return [layer.id, instance];
      }).sort()
    );
  }
  async function getLocalEmbeddingResource(resources, signal, options) {
    const runtime = await loadAssistantRuntime(resources);
    signal.throwIfAborted();
    return await runtime.prepareLocalEmbeddings(resources, signal, options);
  }

  // src/frame/assistant/composer-sizing.ts
  function observeAssistantComposer(chat, signal) {
    let frame = 0;
    let width = -1;
    const update = () => {
      var _a, _b, _c;
      frame = 0;
      const entry2 = (_a = chat.shadowRoot) == null ? void 0 : _a.querySelector("arcgis-assistant-chat-entry");
      const control = (_b = entry2 == null ? void 0 : entry2.shadowRoot) == null ? void 0 : _b.querySelector("calcite-text-area");
      const textarea = (_c = control == null ? void 0 : control.shadowRoot) == null ? void 0 : _c.querySelector("textarea");
      if (!control || !(textarea == null ? void 0 : textarea.clientWidth)) return;
      const style = getComputedStyle(textarea);
      const lineHeight = parseFloat(style.lineHeight);
      if (!lineHeight) return;
      const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      const maxHeight = "--calcite-text-area-max-height";
      const previous = control.style.getPropertyValue(maxHeight);
      const scrollTop = textarea.scrollTop;
      control.style.setProperty(maxHeight, "0px");
      const lines = Math.round((textarea.scrollHeight - padding) / lineHeight);
      if (previous) control.style.setProperty(maxHeight, previous);
      else control.style.removeProperty(maxHeight);
      textarea.scrollTop = scrollTop;
      control.resize = "none";
      control.rows = Math.max(2, lines);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(([entry2]) => {
      if (entry2 && width !== entry2.contentRect.width) {
        width = entry2.contentRect.width;
        schedule();
      }
    }) : void 0;
    observer == null ? void 0 : observer.observe(chat);
    for (const event of ["calciteTextAreaInput", "arcgisSubmit", "arcgisPromptSelect"])
      chat.addEventListener(event, schedule, { signal });
    signal.addEventListener(
      "abort",
      () => {
        observer == null ? void 0 : observer.disconnect();
        if (frame) cancelAnimationFrame(frame);
      },
      { once: true }
    );
    schedule();
  }

  // src/frame/layer-access.ts
  function readLayerSource(payload) {
    const source = payload.source;
    if (!source || typeof source !== "object" || Array.isArray(source)) {
      throw new Error("materialize-layer requires a source.");
    }
    const candidate = source;
    if (typeof candidate.url === "string" && candidate.url.trim()) {
      return { url: candidate.url.trim() };
    }
    if (typeof candidate.portalItemId === "string" && candidate.portalItemId.trim()) {
      const layerId = typeof candidate.layerId === "number" ? candidate.layerId : void 0;
      return {
        portalItemId: candidate.portalItemId.trim(),
        ...layerId !== void 0 ? { layerId } : {}
      };
    }
    throw new Error("materialize-layer source requires a url or portalItemId.");
  }
  function readOptionalLayerSource(document2) {
    const url = typeof document2.url === "string" ? document2.url.trim() : "";
    if (url) {
      return { url };
    }
    const itemId = typeof document2.itemId === "string" ? document2.itemId.trim() : "";
    if (itemId) {
      const layerId = typeof document2.layerId === "number" ? document2.layerId : void 0;
      return { portalItemId: itemId, ...layerId === void 0 ? {} : { layerId } };
    }
    return null;
  }
  function findLayerById(layers, layerId) {
    var _a, _b;
    for (const layer of layers) {
      if (layer.id === layerId) {
        return layer;
      }
      const nested = (_b = (_a = layer.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a);
      if (nested == null ? void 0 : nested.length) {
        const match = findLayerById(nested, layerId);
        if (match) {
          return match;
        }
      }
    }
    return null;
  }
  function flattenLayers(layers) {
    return layers.flatMap((layer) => {
      var _a, _b, _c;
      return [layer, ...flattenLayers((_c = (_b = (_a = layer.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : [])];
    });
  }
  function toBasemapCatalogDescriptor(basemap) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m;
    if (!basemap) {
      return null;
    }
    const id = ((_b = (_a = basemap.portalItem) == null ? void 0 : _a.id) == null ? void 0 : _b.trim()) || ((_c = basemap.id) == null ? void 0 : _c.trim());
    if (!id) {
      return null;
    }
    const title = ((_d = basemap.title) == null ? void 0 : _d.trim()) || ((_f = (_e = basemap.portalItem) == null ? void 0 : _e.title) == null ? void 0 : _f.trim()) || id;
    const thumbnailUrl = ((_g = basemap.thumbnailUrl) == null ? void 0 : _g.trim()) || ((_i = (_h = basemap.portalItem) == null ? void 0 : _h.thumbnailUrl) == null ? void 0 : _i.trim());
    const itemType = (_m = (_l = (_j = basemap.portalItem) == null ? void 0 : _j.type) != null ? _l : (_k = basemap.item) == null ? void 0 : _k.type) == null ? void 0 : _m.trim().toLowerCase();
    const is3D = itemType === "web scene" || itemType === "webscene" || itemType === "mobile scene";
    return {
      id,
      title,
      ...thumbnailUrl ? { thumbnailUrl } : {},
      ...is3D ? { is3D: true, showSceneBadge: true } : {}
    };
  }
  async function loadResolvedBasemap(basemap, requestedId) {
    var _a;
    try {
      await ((_a = basemap.load) == null ? void 0 : _a.call(basemap));
    } catch (error) {
      throw new Error(
        `The basemap "${requestedId}" resolved but could not be loaded: ${error instanceof Error ? error.message : String(error)}. The app map was left as it was.`
      );
    }
    return basemap;
  }
  function removeLayerByIdFromMap(map, layerId) {
    var _a, _b, _c, _d;
    const rootLayers = (_c = (_b = (_a = map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : [];
    const topLevelLayer = rootLayers.find((layer) => layer.id === layerId);
    if (topLevelLayer) {
      (_d = map.remove) == null ? void 0 : _d.call(map, topLevelLayer);
      return true;
    }
    return removeLayerFromNestedCollection(rootLayers, layerId);
  }
  function removeLayerFromNestedCollection(layers, layerId) {
    var _a, _b, _c, _d;
    for (const layer of layers) {
      const children2 = (_c = (_b = (_a = layer.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : [];
      const child = children2.find((candidate) => candidate.id === layerId);
      if (child) {
        if (!((_d = layer.layers) == null ? void 0 : _d.remove)) {
          throw new Error(
            `Layer "${layerId}" is nested, but its owning collection does not support removal.`
          );
        }
        layer.layers.remove(child);
        return true;
      }
      if (children2.length > 0 && removeLayerFromNestedCollection(children2, layerId)) {
        return true;
      }
    }
    return false;
  }
  var RENDERER_KINDS = /* @__PURE__ */ new Set([
    "simple",
    "unique-value",
    "class-breaks",
    "heatmap",
    "dot-density",
    "pie-chart",
    "dictionary"
  ]);
  function describeLayerStyle(layer) {
    var _a, _b;
    const renderer = layer.renderer;
    const labels = Array.isArray(layer.labelingInfo) ? layer.labelingInfo.length : 0;
    const style = {
      ...(renderer == null ? void 0 : renderer.type) ? {
        renderer: {
          kind: RENDERER_KINDS.has(renderer.type) ? renderer.type : "other",
          ...renderer.field ? { field: renderer.field } : {},
          ...((_a = renderer.symbol) == null ? void 0 : _a.type) ? { baseSymbolFamily: renderer.symbol.type } : {},
          ...((_b = renderer.visualVariables) == null ? void 0 : _b.some((variable) => variable.type === "size")) ? { graduatedSize: true } : {}
        }
      } : {},
      ...labels > 0 ? { labels: { count: labels, visible: layer.labelsVisible !== false } } : {},
      ...layer.popupTemplate ? { popup: true } : {}
    };
    return Object.keys(style).length > 0 ? style : void 0;
  }

  // src/frame/assistant/tool-result-journal.ts
  function parseToolValue(value) {
    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    }
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (Object.keys(value).length === 1 && "input" in value && typeof value.input === "string") {
        return parseToolValue(value.input);
      }
      if ("content" in value) return parseToolValue(value.content);
    }
    return value;
  }
  var ToolResultJournal = class {
    constructor() {
      __publicField(this, "started", /* @__PURE__ */ new Map());
      __publicField(this, "results", []);
      __publicField(this, "turnIndex", 0);
      __publicField(this, "turnPrompt", "");
      __publicField(this, "finalAgentOutput");
    }
    recordSubmission(prompt) {
      if (!prompt.trim()) return;
      this.turnIndex += 1;
      this.turnPrompt = prompt.trim();
      this.finalAgentOutput = void 0;
    }
    recordFinalAgentOutput(output) {
      this.finalAgentOutput = output;
    }
    takeFinalAgentOutput() {
      const output = this.finalAgentOutput;
      this.finalAgentOutput = void 0;
      return output;
    }
    record(event, viewExtent) {
      var _a, _b;
      if (event.span.type !== "tool") return;
      const id = `${event.runId}:${event.span.id}`;
      if (event.phase === "started") {
        this.started.set(id, {
          toolName: event.span.label,
          agentId: event.agentId,
          input: event.span.input,
          ...this.turnIndex ? { turnIndex: this.turnIndex, turnPrompt: this.turnPrompt } : {},
          ...viewExtent !== void 0 ? { viewExtent } : {}
        });
        return;
      }
      const start2 = this.started.get(id);
      this.started.delete(id);
      if (event.phase !== "completed" || event.span.output === void 0) return;
      this.results.push({
        id,
        runId: event.runId,
        agentId: (_a = event.agentId) != null ? _a : start2 == null ? void 0 : start2.agentId,
        toolName: (_b = start2 == null ? void 0 : start2.toolName) != null ? _b : event.span.label,
        input: start2 == null ? void 0 : start2.input,
        ...(start2 == null ? void 0 : start2.viewExtent) !== void 0 ? { viewExtent: start2.viewExtent } : {},
        output: event.span.output,
        timestamp: event.timestamp,
        ...(start2 == null ? void 0 : start2.turnIndex) ? { turnIndex: start2.turnIndex, turnPrompt: start2.turnPrompt } : {}
      });
    }
    list() {
      return this.results;
    }
    addDerived(source, suffix, output) {
      const id = `${source.id}:${suffix}`;
      if (this.results.some((record) => record.id === id)) return;
      this.results.push({
        ...source,
        id,
        toolName: suffix,
        input: { sourceToolResultId: source.id, originalInput: source.input },
        output,
        timestamp: Date.now()
      });
    }
    clear() {
      this.started.clear();
      this.results.length = 0;
      this.turnIndex = 0;
      this.turnPrompt = "";
      this.finalAgentOutput = void 0;
    }
  };

  // src/frame/assistant/data-exploration.ts
  var SDK_DEFAULT_INCLUDED_EFFECT = "drop-shadow(2px, 2px, 2px, gray)";
  function installDataExplorationHighlight(chat, { map, view }, watch, signal) {
    const effectsBeforeTurn = /* @__PURE__ */ new Map();
    const highlights = /* @__PURE__ */ new Map();
    const pending = /* @__PURE__ */ new Map();
    const highlight = async (layer, effect) => {
      var _a;
      if (!view.whenLayerView || !effect.filter) {
        throw new Error("The Data Exploration highlight requires a layer view and feature filter.");
      }
      const filter = effect.filter;
      let ids;
      if (((_a = filter.objectIds) == null ? void 0 : _a.length) && !filter.geometry && !filter.where) {
        ids = Promise.resolve([...filter.objectIds]);
      } else {
        if (!layer.createQuery || !layer.queryObjectIds) {
          throw new Error("The Data Exploration layer cannot query matching feature IDs.");
        }
        ids = layer.queryObjectIds(
          Object.assign(layer.createQuery(), {
            ...filter.where ? { where: filter.where } : {},
            objectIds: filter.objectIds,
            geometry: filter.geometry,
            spatialRelationship: filter.spatialRelationship,
            distance: filter.distance,
            units: filter.units
          }),
          { signal }
        );
      }
      const [objectIds, layerView] = await Promise.all([ids, view.whenLayerView(layer)]);
      if (signal.aborted || layer.featureEffect !== effect || effect.filter !== filter || effect.includedEffect !== SDK_DEFAULT_INCLUDED_EFFECT)
        return;
      if (!layerView.highlight) {
        throw new Error("The Data Exploration layer view does not support highlighting.");
      }
      const handle = layerView.highlight(objectIds);
      effect.includedEffect = null;
      const watcher = watch(
        () => [layer.featureEffect, effect.includedEffect, effect.filter],
        ([current, includedEffect, currentFilter]) => {
          if (current !== effect || includedEffect !== null || currentFilter !== filter) remove();
        },
        { sync: true }
      );
      const remove = () => {
        watcher.remove();
        handle.remove();
        highlights.delete(layer);
      };
      highlights.set(layer, remove);
    };
    chat.addEventListener(
      "arcgisRuntime",
      ({ detail: event }) => {
        var _a, _b, _c, _d;
        if (event.phase === "started" && event.span.type === "workflow" && !event.span.parentId) {
          pending.clear();
          effectsBeforeTurn.clear();
          for (const layer of flattenLayers((_c = (_b = (_a = map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : [])) {
            effectsBeforeTurn.set(layer, layer.featureEffect);
          }
        }
        if (event.agentId !== "data-exploration" || event.span.type !== "tool" || event.span.label !== "setFeatureEffect")
          return;
        const id = `${event.runId}:${event.span.id}`;
        if (event.phase === "started") {
          const input = parseToolValue(event.span.input);
          const target = input && typeof input === "object" && "targetLayer" in input ? input.targetLayer : void 0;
          if (!target || typeof target !== "object" || !("layerId" in target) || typeof target.layerId !== "string") {
            console.error(
              "Cannot identify the Data Exploration highlight layer from its tool input."
            );
            return;
          }
          const layer = (_d = map.allLayers) == null ? void 0 : _d.find((candidate) => candidate.id === target.layerId);
          if ((layer == null ? void 0 : layer.type) === "feature") {
            pending.set(id, {
              layer,
              previous: effectsBeforeTurn.has(layer) ? effectsBeforeTurn.get(layer) : layer.featureEffect
            });
          }
          return;
        }
        const started = pending.get(id);
        pending.delete(id);
        if (event.phase !== "completed" || !started) return;
        const effect = started.layer.featureEffect;
        effectsBeforeTurn.set(started.layer, effect);
        if (effect && effect !== started.previous && effect.includedEffect === SDK_DEFAULT_INCLUDED_EFFECT) {
          void highlight(started.layer, effect).catch((error) => {
            if (!signal.aborted) reportError("applying the Data Exploration highlight failed", error);
          });
        }
      },
      { signal }
    );
    signal.addEventListener(
      "abort",
      () => {
        pending.clear();
        effectsBeforeTurn.clear();
        for (const remove of highlights.values()) remove();
      },
      { once: true }
    );
  }
  async function prepareDataExploration(artifact, resources, initialize, signal, timeoutMs = 15e3) {
    const source = artifact.nova.origin.sourceItem;
    if (artifact.map.type !== "webmap" || !source || !resources.moduleLoader || signal.aborted) {
      return false;
    }
    const map = resources.map;
    const previous = map.portalItem;
    const controller = new AbortController();
    let active = true;
    let timer;
    let abort = () => void 0;
    const unavailable = new Promise((resolve) => {
      abort = () => resolve(false);
      signal.addEventListener("abort", abort, { once: true });
      timer = setTimeout(abort, timeoutMs);
    });
    const preparation = (async () => {
      const PortalItem = await resources.moduleLoader(
        "esri/portal/PortalItem"
      );
      const item = new PortalItem({ id: source.itemId, portal: { url: source.portalUrl } });
      await item.load({ signal: controller.signal });
      if (!active || signal.aborted || item.type !== "Web Map") return false;
      map.portalItem = item;
      await initialize(resources.view, controller.signal);
      return active && !signal.aborted;
    })().catch(() => false);
    const ready = await Promise.race([preparation, unavailable]);
    active = false;
    controller.abort();
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
    if (!ready) map.portalItem = previous;
    return ready;
  }

  // src/frame/assistant/final-agent-response.ts
  function finalAgentResponse(message, finalAgentOutput) {
    var _a, _b;
    const content = (_a = message.content) == null ? void 0 : _a.trim();
    const finalOutput = finalAgentOutput.trim();
    if (!content || !finalOutput || content === finalOutput || !content.endsWith(finalOutput)) {
      return message;
    }
    return {
      ...message,
      content: finalOutput,
      blocks: [
        { type: "text", data: { content: finalOutput } },
        ...((_b = message.blocks) != null ? _b : []).filter((block) => block.type !== "text")
      ]
    };
  }

  // src/frame/assistant/replay-query-results.ts
  function object(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value) ? value : void 0;
  }
  function resolveSharedGeometry(record, journal, resourceId) {
    var _a;
    const preceding = journal.list().filter((item) => item.timestamp <= record.timestamp);
    const resource = preceding.filter((item) => item.toolName === "listSharedResources").flatMap((item) => {
      const output = object(parseToolValue(item.output));
      return Array.isArray(output == null ? void 0 : output.resources) ? output.resources : [];
    }).map(object).find((item) => (item == null ? void 0 : item.id) === resourceId);
    if (!resource || typeof resource.description !== "string") return void 0;
    const matches = preceding.flatMap((item) => {
      var _a2;
      const artifact = object((_a2 = object(item.output)) == null ? void 0 : _a2.artifact);
      return Array.isArray(artifact == null ? void 0 : artifact.sharedResourceAdditions) ? artifact.sharedResourceAdditions.map(object) : [];
    }).filter((item) => (item == null ? void 0 : item.kind) === resource.kind && (item == null ? void 0 : item.description) === resource.description);
    if (matches.length !== 1 || !["point", "polygon", "polyline"].includes(String(resource.kind)))
      return void 0;
    const payload = object((_a = matches[0]) == null ? void 0 : _a.payload);
    return payload ? { [String(resource.kind)]: payload } : void 0;
  }
  async function replayQueryResults(journal, resources, selectedResultIds, signal) {
    var _a, _b, _c;
    const records = journal.list().filter(
      (record) => record.toolName === "queryFeatures" && selectedResultIds.has(record.id) && !journal.list().some((item) => item.id === `${record.id}:queryFeaturesReplay`)
    );
    if (!records.length) return;
    const load = async (id) => {
      var _a2, _b2;
      signal.throwIfAborted();
      const module = (_b2 = resources.modules[id]) != null ? _b2 : await ((_a2 = resources.moduleLoader) == null ? void 0 : _a2.call(resources, id));
      if (!module) throw new Error(runtimeText("moduleLoaderUnavailable"));
      signal.throwIfAborted();
      return module;
    };
    const FeatureLayerClass = await load(
      "esri/layers/FeatureLayer"
    );
    for (const record of records) {
      signal.throwIfAborted();
      try {
        const input = object(parseToolValue(record.input));
        const targetLayer = object(input == null ? void 0 : input.targetLayer);
        const layer = (_a = resources.map.allLayers) == null ? void 0 : _a.find(
          (candidate) => candidate.id === (targetLayer == null ? void 0 : targetLayer.layerId)
        );
        if (!targetLayer || !(layer instanceof FeatureLayerClass)) {
          throw new Error("The selected query layer is no longer available for agent input.");
        }
        let geometryFilter = object(input == null ? void 0 : input.geometryFilter);
        if (typeof (geometryFilter == null ? void 0 : geometryFilter.sharedResourceId) === "string") {
          const resolved = resolveSharedGeometry(record, journal, geometryFilter.sharedResourceId);
          if (!resolved)
            throw new Error("The selected query geometry cannot be resolved unambiguously.");
          geometryFilter = {
            ...resolved,
            distance: geometryFilter.distance,
            units: geometryFilter.units
          };
        }
        const target = layer;
        const query = target.createQuery();
        const spatialReference = resources.view.spatialReference;
        const where = typeof targetLayer.where === "string" && targetLayer.where.trim() ? targetLayer.where : "1=1";
        query.where = layer.definitionExpression ? `(${layer.definitionExpression}) AND (${where})` : where;
        query.outFields = Array.isArray(targetLayer.outFields) ? targetLayer.outFields.filter((field) => typeof field === "string") : ["*"];
        query.orderByFields = Array.isArray(targetLayer.orderByFields) ? targetLayer.orderByFields.filter((field) => typeof field === "string") : [];
        query.outSpatialReference = spatialReference;
        if (geometryFilter) {
          for (const [kind, moduleId] of [
            ["point", "Point"],
            ["polygon", "Polygon"],
            ["polyline", "Polyline"]
          ]) {
            const geometry = object(geometryFilter[kind]);
            if (!geometry) continue;
            const Constructor = await load(`esri/geometry/${moduleId}`);
            query.geometry = Constructor.fromJSON({
              ...geometry,
              spatialReference: (_b = geometry.spatialReference) != null ? _b : resources.view.spatialReference
            });
            break;
          }
          if (!query.geometry && typeof geometryFilter.layerId === "string") {
            const source = (_c = resources.map.allLayers) == null ? void 0 : _c.find(
              (candidate) => candidate.id === geometryFilter.layerId
            );
            if (source instanceof FeatureLayerClass) {
              const geometryLayer = source;
              const result2 = await geometryLayer.queryFeatures(
                {
                  where: typeof geometryFilter.where === "string" && geometryFilter.where.trim() ? geometryFilter.where : "1=1",
                  returnGeometry: true,
                  outSpatialReference: spatialReference,
                  num: 751
                },
                { signal }
              );
              if (result2.exceededTransferLimit || result2.features.length > 750) {
                throw new Error("The selected geometry query is incomplete.");
              }
              const geometries = result2.features.flatMap(
                (feature) => feature.geometry ? [feature.geometry] : []
              );
              if (geometries.length === 1) query.geometry = geometries[0];
              else if (geometries.length > 1) {
                const union = await load(
                  "esri/geometry/operators/unionOperator"
                );
                query.geometry = union.executeMany(geometries);
              }
            }
          }
          if (!query.geometry) throw new Error("The selected query geometry is unavailable.");
          query.spatialRelationship = "intersects";
          if (typeof geometryFilter.distance === "number") query.distance = geometryFilter.distance;
          if (typeof geometryFilter.units === "string")
            query.units = geometryFilter.units;
        } else if ((input == null ? void 0 : input.useCurrentExtent) === true) {
          const extent = object(record.viewExtent);
          if (!extent) throw new Error("The selected query has no captured map extent.");
          const Extent = await load(
            "esri/geometry/Extent"
          );
          query.geometry = Extent.fromJSON(extent);
          query.spatialRelationship = "intersects";
        }
        const result = await target.queryFeatures(query, { signal });
        signal.throwIfAborted();
        journal.addDerived(record, "queryFeaturesReplay", result.toJSON());
      } catch (error) {
        signal.throwIfAborted();
        console.error("Could not replay a selected feature query for agent input.", record.id, error);
      }
    }
  }

  // src/frame/assistant/widget.ts
  async function startWorkflow(signal, initialize) {
    const deadline = new AbortController();
    const startup = AbortSignal.any([signal, deadline.signal]);
    const timer = setTimeout(
      () => deadline.abort(new DOMException("Agent Builder startup timed out.", "TimeoutError")),
      3e4
    );
    let onAbort;
    try {
      startup.throwIfAborted();
      const aborted = new Promise((_, reject) => {
        onAbort = () => reject(startup.reason);
        startup.addEventListener("abort", onAbort, { once: true });
      });
      return await Promise.race([
        aborted,
        (async () => {
          const bridge = await initialize(startup);
          if (startup.aborted) {
            bridge.dispose();
            startup.throwIfAborted();
          }
          return bridge;
        })()
      ]);
    } finally {
      clearTimeout(timer);
      if (onAbort) startup.removeEventListener("abort", onAbort);
    }
  }
  function hasRegistrationHost(chat) {
    return "register" in chat && typeof chat.register === "function";
  }
  function trackAssistantRegistrations(chat, instruction) {
    const agents = /* @__PURE__ */ new Map();
    const register = chat.register.bind(chat);
    const appendix = instruction == null ? void 0 : instruction.trim();
    const registerForWidget = (entry2) => {
      const { id, name, description } = entry2.agent;
      register(
        id === "navigation" && appendix ? {
          ...entry2,
          agent: {
            ...entry2.agent,
            description: `${description}

AI Chat collaboration instructions:
${appendix}`
          }
        } : entry2
      );
      agents.set(id, { id, name, description });
    };
    Object.defineProperty(chat, "register", { value: registerForWidget, configurable: true });
    return agents;
  }
  async function appendBuiltInMapAgents(chat, view, signal, initializationView = view) {
    const tags = [
      "arcgis-assistant-navigation-agent",
      "arcgis-assistant-help-agent",
      "arcgis-assistant-layer-styling-agent",
      "arcgis-assistant-data-exploration-agent"
    ];
    signal.throwIfAborted();
    await Promise.all(tags.map((tag) => customElements.whenDefined(tag)));
    signal.throwIfAborted();
    const reference = Object.assign(document.createElement("div"), {
      view,
      componentOnReady: async () => void 0
    });
    chat.referenceElement = initializationView === view ? reference : Object.assign(document.createElement("div"), {
      view: initializationView,
      componentOnReady: async () => void 0
    });
    for (const tag of tags) {
      const agent = document.createElement(tag);
      agent.referenceElement = reference;
      chat.append(agent);
    }
  }
  function installAssistantDownloads(element2, download, onError, signal) {
    const activate = (event) => {
      if (event.type === "auxclick" ? event.button !== 1 : event.button !== 0) return;
      const link = event.composedPath().find(
        (node) => node instanceof HTMLAnchorElement && node.hasAttribute("href")
      );
      if (!link) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      void (async () => {
        signal.throwIfAborted();
        const url = new URL(link.href);
        if (!["http:", "https:", "blob:", "data:"].includes(url.protocol)) return;
        await download(url.href);
      })().catch((error) => {
        if (!signal.aborted) onError(error);
      });
    };
    element2.addEventListener("click", activate, { capture: true, signal });
    element2.addEventListener("auxclick", activate, { capture: true, signal });
  }
  async function downloadAssistantFile(url, signal) {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    signal.throwIfAborted();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    const source = new URL(url);
    const name = source.protocol === "http:" || source.protocol === "https:" ? source.pathname.split("/").at(-1) : void 0;
    link.download = name || "download";
    link.hidden = true;
    document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 6e4);
    }
  }
  async function observeAssistantTurn(chat, watch, onTurn, signal, onClear) {
    await chat.componentOnReady();
    signal.throwIfAborted();
    const handle = watch(
      () => chat.messages.at(-1),
      (message) => {
        var _a;
        if ((message == null ? void 0 : message.role) === "user" && ((_a = message.content) == null ? void 0 : _a.trim())) onTurn(message.content);
        else if (!message) onClear == null ? void 0 : onClear();
      },
      { sync: true }
    );
    signal.addEventListener("abort", () => handle.remove(), { once: true });
  }
  function createRuntimeAuthentication(manager, portalUrl, signal) {
    return {
      portal: `${portalUrl.replace(/\/+$/u, "")}/sharing/rest`,
      async getToken(url) {
        signal.throwIfAborted();
        const cached = manager.findCredential(url);
        if ((cached == null ? void 0 : cached.token) && (!cached.expires || cached.expires > Date.now())) return cached.token;
        const remembered = getAssistantRuntimeAuth(portalUrl, url);
        if (remembered) return remembered.token;
        try {
          const credential = await manager.checkSignInStatus(url);
          signal.throwIfAborted();
          return credential.token;
        } catch {
          signal.throwIfAborted();
          return "";
        }
      }
    };
  }
  function mountAssistantWidget(widget, resources, artifact, requestDownload, initiallyDeferred = false) {
    var _a, _b, _c, _d, _e;
    const config = widget.config;
    const outputPortal = (_b = artifact.nova.origin.portalUrl) != null ? _b : (_a = artifact.nova.origin.sourceItem) == null ? void 0 : _a.portalUrl;
    const references = assistantAgents(config);
    const workflows = [
      ...new Map(
        references.flatMap((agent) => {
          var _a2;
          const portalUrl = (_a2 = agent.portalUrl) != null ? _a2 : outputPortal;
          const reference = portalUrl ? { portalUrl, itemId: agent.itemId } : null;
          return reference ? [[assistantAgentKey(reference), reference]] : [];
        })
      ).values()
    ];
    const element2 = document.createElement("section");
    element2.className = "app-assistant-widget";
    element2.id = `app-widget-${widget.id}`;
    element2.dataset.widgetType = "assistant";
    element2.setAttribute("aria-label", runtimeText("aiChat"));
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    const retry = document.createElement("calcite-button");
    retry.setAttribute("icon-start", "refresh");
    retry.textContent = runtimeText("assistantRetry");
    retry.hidden = true;
    element2.append(status, retry);
    let generation = 0;
    let bridges = [];
    let controller;
    let assistant;
    let liveStatus = "loading";
    let enabledAgents = [];
    let startupFailure;
    let layerKey;
    let deferred = initiallyDeferred;
    let deferredPreview;
    let refreshTimer;
    let markers = [];
    const graphics = resources.view;
    const removeMarker = () => {
      var _a2;
      for (const marker of markers) (_a2 = graphics.graphics) == null ? void 0 : _a2.remove(marker);
      markers = [];
    };
    const showGraphics = (values) => {
      if (!graphics.graphics) throw new Error("The Output view cannot display AI Chat graphics.");
      removeMarker();
      markers = values;
      for (const value of values) graphics.graphics.add(value);
    };
    let workflowController;
    const disposeChat = () => {
      controller == null ? void 0 : controller.abort();
      if (assistant == null ? void 0 : assistant.isConnected) assistant.cancelInterrupt();
      assistant == null ? void 0 : assistant.remove();
      assistant = void 0;
      removeMarker();
    };
    const disposeRun = () => {
      disposeChat();
      workflowController == null ? void 0 : workflowController.abort();
      for (const bridge of bridges) bridge.dispose();
      bridges = [];
    };
    const start2 = async (mode = "portal", journal = new ToolResultJournal()) => {
      var _a2, _b2, _c2, _d2;
      const current = ++generation;
      liveStatus = "loading";
      startupFailure = void 0;
      enabledAgents = [];
      element2.dataset.dataExploration = "disabled";
      element2.dataset.builtInMapAgents = mode === "workflow" ? "unavailable" : "checking";
      disposeChat();
      controller = new AbortController();
      const signal = controller.signal;
      element2.setAttribute("aria-busy", "true");
      retry.hidden = true;
      status.hidden = false;
      status.textContent = runtimeText("assistantLoading");
      try {
        const nativePortal = outputPortal != null ? outputPortal : references.length ? (_a2 = workflows[0]) == null ? void 0 : _a2.portalUrl : resources.portalUrl;
        const manager = resources.modules["esri/identity/IdentityManager"];
        const nativeCredential = mode !== "workflow" && nativePortal && (manager == null ? void 0 : manager.findCredential(`${nativePortal}/sharing/rest`));
        const nativeSignedIn = Boolean(nativeCredential);
        if (mode === "portal") {
          const available = workflows.map(
            ({ portalUrl }) => Boolean(
              getAssistantRuntimeAuth(portalUrl) || (portalUrl === nativePortal ? nativeSignedIn : manager == null ? void 0 : manager.findCredential(`${portalUrl}/sharing/rest`))
            )
          );
          if (!nativeSignedIn && !available.some(Boolean))
            throw new Error(runtimeText("assistantSignedOut"));
          const workflowSignal = (workflowController = new AbortController()).signal;
          const next = await Promise.all(
            workflows.map(async (workflow, index) => {
              if (!available[index]) return void 0;
              try {
                return await startWorkflow(workflowSignal, async (startup) => {
                  var _a3;
                  const module = await loadAssistantRuntime(resources);
                  startup.throwIfAborted();
                  return await module.createRuntimeAssistantAgent(
                    index === 0 ? `workflow-${widget.id}` : `workflow-${widget.id}-${index + 1}`,
                    workflow,
                    createRuntimeAuthentication(manager, workflow.portalUrl, startup),
                    startup,
                    {
                      journal,
                      replayQueries: (selectedIds, runSignal) => replayQueryResults(journal, resources, selectedIds, runSignal)
                    },
                    (_a3 = config.instruction) == null ? void 0 : _a3.text
                  );
                });
              } catch (error) {
                if (!workflowSignal.aborted)
                  console.warn("Agent Builder initialization failed.", error);
                return void 0;
              }
            })
          );
          const started = next.filter((entry2) => !!entry2);
          if (current !== generation || signal.aborted) {
            for (const entry2 of started) entry2.dispose();
            return;
          }
          bridges = started;
        }
        const registeredWorkflows = bridges;
        const hasWorkflow = registeredWorkflows.length > 0;
        const missingWorkflows = workflows.length - registeredWorkflows.length;
        if (missingWorkflows)
          startupFailure = workflows.length === 1 ? "The Agent Builder agent could not initialize." : "Some Agent Builder agents could not initialize.";
        if (!nativeSignedIn && !hasWorkflow) {
          throw new Error(runtimeText("assistantWorkflowsUnavailable", { count: missingWorkflows }));
        }
        const modules = { ...resources.modules };
        await Promise.all(
          ["esri/core/reactiveUtils"].map(async (id) => {
            if (!(id in modules)) {
              if (!resources.moduleLoader) throw new Error(runtimeText("moduleLoaderUnavailable"));
              modules[id] = await resources.moduleLoader(id);
            }
          })
        );
        await Promise.all(
          ["arcgis-assistant", "arcgis-assistant-agent"].map((tag) => customElements.whenDefined(tag))
        );
        signal.throwIfAborted();
        const chat = document.createElement("arcgis-assistant");
        if (!hasRegistrationHost(chat)) {
          throw new Error(runtimeText("assistantAgentRegistrationUnavailable"));
        }
        const registrations = trackAssistantRegistrations(
          chat,
          hasWorkflow ? void 0 : (_b2 = config.instruction) == null ? void 0 : _b2.text
        );
        chat.heading = "";
        chat.inert = deferred;
        assistant = chat;
        chat.hidden = true;
        chat.copyEnabled = true;
        chat.streamingDisabled = false;
        chat.logEnabled = true;
        chat.runtimeEventsEnabled = true;
        installDataExplorationHighlight(
          chat,
          resources,
          modules["esri/core/reactiveUtils"].watch,
          signal
        );
        chat.addEventListener(
          "arcgisRuntime",
          (event) => {
            var _a3, _b3;
            const extent = resources.view.extent;
            journal.record(event.detail, (_b3 = (_a3 = extent == null ? void 0 : extent.toJSON) == null ? void 0 : _a3.call(extent)) != null ? _b3 : extent);
          },
          { signal }
        );
        chat.addEventListener(
          "arcgisResponse",
          (event) => {
            const finalOutput = journal.takeFinalAgentOutput();
            if (!finalOutput) return;
            const response = finalAgentResponse(event.detail, finalOutput);
            if (response === event.detail) return;
            const index = chat.messages.toArray().findIndex((message) => message.id === event.detail.id);
            if (index >= 0) chat.messages.splice(index, 1, response);
          },
          { signal }
        );
        installAssistantDownloads(
          chat,
          async (url) => {
            if (requestDownload == null ? void 0 : requestDownload(url)) return;
            await downloadAssistantFile(url, signal);
          },
          (error) => {
            status.hidden = false;
            status.textContent = runtimeText("assistantDownloadError", {
              message: error instanceof Error ? error.message : String(error)
            });
          },
          signal
        );
        const addAgent = (registration) => {
          const child = document.createElement("arcgis-assistant-agent");
          child.agent = registration;
          child.context = { mapView: resources.view };
          chat.append(child);
        };
        for (const entry2 of registeredWorkflows) addAgent(entry2.registration);
        const interrupt = document.createElement("div");
        interrupt.slot = "interrupt";
        interrupt.className = "app-assistant-interrupt";
        chat.append(interrupt);
        const clearPending = () => {
          for (const entry2 of registeredWorkflows) entry2.clearPending();
        };
        chat.addEventListener("arcgisCancel", clearPending, { signal });
        chat.addEventListener("arcgisInterruptCancel", clearPending, { signal });
        chat.addEventListener(
          "arcgisInterrupt",
          (event) => {
            const detail = event.detail;
            for (const entry2 of registeredWorkflows) {
              const pseudo = entry2.pseudoAction(detail.message);
              if (!pseudo) continue;
              void executePseudoFunction(
                pseudo.action,
                resources,
                signal,
                (value) => showGraphics([value])
              ).then((response) => {
                if (current === generation && !signal.aborted)
                  chat.submitInterrupt(entry2.registerResult(pseudo.id, response));
              }).catch(() => {
                if (!signal.aborted) chat.cancelInterrupt();
              });
              return;
            }
            renderInterrupt(interrupt, detail, (value) => {
              chat.submitInterrupt(value);
              interrupt.replaceChildren();
            });
          },
          { signal }
        );
        const waitForReady = (preparationSignal) => new Promise((resolve, reject) => {
          preparationSignal.throwIfAborted();
          chat.addEventListener("arcgisReady", () => resolve(), {
            once: true,
            signal: preparationSignal
          });
          chat.addEventListener("arcgisError", (event) => reject(event.detail), {
            once: true,
            signal: preparationSignal
          });
          preparationSignal.addEventListener("abort", () => reject(preparationSignal.reason), {
            once: true
          });
          element2.append(chat);
        });
        if (nativeSignedIn) {
          let enabled = false;
          if (mode === "portal") {
            enabled = await prepareDataExploration(
              artifact,
              resources,
              async (view, preparationSignal) => {
                await appendBuiltInMapAgents(chat, view, preparationSignal);
                await waitForReady(preparationSignal);
              },
              signal
            );
          } else {
            const preparation = AbortSignal.any([signal, AbortSignal.timeout(3e4)]);
            const account = nativeCredential && ((_c2 = nativeCredential.userId) == null ? void 0 : _c2.trim());
            const appBase = new URL(".", document.baseURI);
            const identity = account && nativePortal && artifact.nova.basename ? {
              app: JSON.stringify([
                appBase.protocol === "arcgis-nova:" ? artifact.nova.projectId : appBase.pathname,
                artifact.nova.basename,
                artifact.generatedAt
              ]),
              portal: nativePortal,
              account,
              dimension: artifact.map.type
            } : void 0;
            let staleCache = false;
            const deadline = new Promise((_, reject) => {
              preparation.addEventListener("abort", () => reject(preparation.reason), { once: true });
            });
            try {
              await Promise.race([
                (async () => {
                  var _a3;
                  const resource = await getLocalEmbeddingResource(resources, preparation, {
                    identity,
                    regenerate: mode === "local-fresh"
                  });
                  try {
                    const view = resources.view;
                    const initializationView = {
                      when: (_a3 = view.when) == null ? void 0 : _a3.bind(view),
                      get ready() {
                        return Reflect.get(view, "ready");
                      },
                      get updating() {
                        return view.updating;
                      },
                      map: { allLayers: resources.map.allLayers, portalItem: resource.portalItem }
                    };
                    await appendBuiltInMapAgents(chat, view, preparation, initializationView);
                    await waitForReady(preparation);
                    const signedIn = nativePortal && manager.findCredential(`${nativePortal}/sharing/rest`);
                    if (identity && signedIn && signedIn.userId === account) await resource.accept();
                  } catch (error) {
                    if (!preparation.aborted) {
                      await resource.discard();
                      staleCache = resource.persisted;
                    }
                    throw error;
                  } finally {
                    resource.dispose();
                  }
                })(),
                deadline
              ]);
              enabled = true;
            } catch (error) {
              if (!signal.aborted) {
                const nativeFailure = preparation.aborted ? "Local embeddings or native Assistant initialization timed out." : "The local index could not be generated or accepted by the native Assistant.";
                startupFailure = startupFailure ? `${startupFailure} ${nativeFailure}` : nativeFailure;
                console.warn("Local AI Chat embedding initialization failed.", error);
              }
            }
            if (staleCache && current === generation && !signal.aborted) {
              await start2("local-fresh", journal);
              return;
            }
          }
          if (current !== generation || signal.aborted) return;
          if (!enabled && mode === "portal") {
            await start2("local", journal);
            return;
          }
          element2.dataset.builtInMapAgents = enabled ? "ready" : "unavailable";
          if (enabled) {
            if (!hasWorkflow && ((_d2 = config.instruction) == null ? void 0 : _d2.text.trim()) && !registrations.has("navigation")) {
              throw new Error(runtimeText("assistantNativeInstructionUnavailable"));
            }
            element2.dataset.dataExploration = "enabled";
          } else if (!hasWorkflow) {
            throw new Error(runtimeText("aiChatNoAgentsAvailable"));
          } else {
            await start2("workflow", journal);
            return;
          }
        } else {
          element2.dataset.builtInMapAgents = "unavailable";
        }
        if (chat.parentElement !== element2) {
          await waitForReady(AbortSignal.any([signal, AbortSignal.timeout(15e3)]));
        }
        await observeAssistantTurn(
          chat,
          modules["esri/core/reactiveUtils"].watch,
          (prompt) => journal.recordSubmission(prompt),
          signal,
          () => journal.clear()
        );
        signal.throwIfAborted();
        const workflowIds = new Set(registeredWorkflows.map(({ registration }) => registration.id));
        const nativeAgents = element2.dataset.builtInMapAgents === "ready" ? [...registrations.values()].filter(({ id }) => !workflowIds.has(id)) : [];
        enabledAgents = [
          ...nativeAgents,
          ...registeredWorkflows.map(({ registration: { id, name }, baseDescription }) => ({
            id,
            name,
            description: baseDescription
          }))
        ];
        liveStatus = "ready";
        element2.removeAttribute("aria-busy");
        const notices = [
          ...element2.dataset.builtInMapAgents !== "ready" ? [runtimeText("assistantBuiltInAgentsUnavailable")] : [],
          ...missingWorkflows ? [runtimeText("assistantWorkflowsUnavailable", { count: missingWorkflows })] : []
        ];
        status.hidden = !notices.length;
        status.textContent = notices.join(" ");
        retry.hidden = !missingWorkflows;
        chat.hidden = false;
        observeAssistantComposer(chat, signal);
      } catch (error) {
        if (current !== generation || signal.aborted) return;
        disposeRun();
        liveStatus = "unavailable";
        startupFailure != null ? startupFailure : startupFailure = error instanceof Error && error.message === runtimeText("assistantSignedOut") ? "The Preview does not have a signed-in ArcGIS session for AI Chat." : "No AI Chat agent could initialize.";
        element2.removeAttribute("aria-busy");
        status.hidden = false;
        status.textContent = runtimeText("assistantError", {
          message: error instanceof Error ? error.message : String(error)
        });
        retry.hidden = false;
      }
    };
    const startChat = () => {
      if (deferred) return;
      layerKey = featureLayerKey(resources);
      disposeRun();
      void start2();
    };
    const refresh = () => {
      clearTimeout(refreshTimer);
      if (!deferred && featureLayerKey(resources) !== layerKey) startChat();
    };
    const layerChanges = (_e = (_d = (_c = resources.map) == null ? void 0 : _c.allLayers) == null ? void 0 : _d.on) == null ? void 0 : _e.call(_d, "change", () => {
      if (deferred) return;
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(refresh, 0);
    });
    retry.addEventListener("click", () => {
      startChat();
    });
    if (initiallyDeferred) {
      status.hidden = true;
      const preview = document.createElement("div");
      preview.className = "app-assistant-deferred";
      preview.inert = true;
      const entry2 = document.createElement("arcgis-assistant-chat-entry");
      entry2.setAttribute("disabled", "");
      const send = document.createElement("calcite-button");
      send.setAttribute("slot", "entry-actions-end");
      send.setAttribute("icon-start", "send");
      send.setAttribute("round", "");
      send.setAttribute("disabled", "");
      send.textContent = runtimeText("assistantSend");
      entry2.append(send);
      preview.append(entry2);
      element2.append(preview);
      deferredPreview = preview;
    } else {
      startChat();
    }
    return {
      element: element2,
      inspect: () => ({ status: liveStatus, enabledAgents }),
      status: () => liveStatus,
      startupFailure: () => startupFailure,
      refresh,
      setEmbeddingUpdatesDeferred(value) {
        if (deferred === value) return;
        deferred = value;
        if (assistant) assistant.inert = deferred;
        if (deferred) clearTimeout(refreshTimer);
        else {
          deferredPreview == null ? void 0 : deferredPreview.remove();
          deferredPreview = void 0;
          refresh();
        }
      },
      dispose() {
        generation += 1;
        clearTimeout(refreshTimer);
        if (layerChanges) layerChanges.remove();
        disposeRun();
        element2.remove();
      }
    };
  }
  async function executePseudoFunction(action, resources, signal, show) {
    var _a, _b;
    try {
      signal.throwIfAborted();
      if (action.name !== "show_point_on_map")
        throw new Error(`Unsupported pseudo function: ${action.name}`);
      const latitude = Number((_a = action.arguments) == null ? void 0 : _a.latitude);
      const longitude = Number((_b = action.arguments) == null ? void 0 : _b.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90) {
        throw new Error("show_point_on_map requires valid numeric longitude and latitude.");
      }
      const Graphic = resources.modules["esri/Graphic"];
      const graphic = new Graphic({
        geometry: { type: "point", longitude, latitude, spatialReference: { wkid: 4326 } },
        symbol: {
          type: "simple-marker",
          color: "#e44",
          size: 10,
          outline: { color: "#fff", width: 1.5 }
        }
      });
      show(graphic);
      if (!resources.view.goTo) throw new Error("The Output view cannot navigate.");
      await resources.view.goTo({ target: graphic.geometry, scale: 5e3 });
      signal.throwIfAborted();
      return { ...action, output: { success: true, data: { latitude, longitude } } };
    } catch (error) {
      return {
        ...action,
        output: {
          success: false,
          data: {},
          error: error instanceof Error ? error.message : String(error)
        }
      };
    }
  }
  function renderInterrupt(host, detail, submit) {
    var _a, _b;
    host.replaceChildren();
    host.setAttribute("role", "group");
    const heading = document.createElement("h3");
    heading.id = `assistant-input-${crypto.randomUUID()}`;
    heading.className = "app-assistant-interrupt-heading";
    heading.textContent = runtimeText(
      detail.type === "boolean-choice" ? "assistantConfirmationRequired" : "assistantInputRequired"
    );
    host.setAttribute("aria-labelledby", heading.id);
    const message = document.createElement("div");
    message.className = "app-assistant-interrupt-message";
    message.append(renderMarkdown((_a = detail.message) != null ? _a : ""));
    const fields = document.createElement("div");
    fields.className = "app-assistant-interrupt-fields";
    const actions = document.createElement("div");
    actions.className = "app-assistant-interrupt-actions";
    host.append(heading, message, fields, actions);
    let text;
    let other;
    let otherText;
    const choices = [];
    if (detail.type === "text-input") {
      text = document.createElement("textarea");
      text.setAttribute("aria-label", runtimeText("assistantResponse"));
      fields.append(text);
    } else if (detail.type === "single-select" || detail.type === "multi-select") {
      const name = `assistant-choice-${crypto.randomUUID()}`;
      for (const option of (_b = detail.options) != null ? _b : []) {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = detail.type === "single-select" ? "radio" : "checkbox";
        input.name = name;
        input.value = option;
        choices.push(input);
        label.append(input, document.createTextNode(option));
        fields.append(label);
      }
      if (detail.showOtherOption) {
        const label = document.createElement("label");
        other = document.createElement("input");
        other.type = detail.type === "single-select" ? "radio" : "checkbox";
        other.name = name;
        otherText = document.createElement("textarea");
        otherText.setAttribute("aria-label", runtimeText("other"));
        label.append(other, document.createTextNode(runtimeText("other")), otherText);
        fields.append(label);
      }
    }
    const reject = document.createElement("calcite-button");
    reject.setAttribute("appearance", "outline");
    reject.setAttribute("icon-start", "x");
    reject.textContent = runtimeText(detail.type === "boolean-choice" ? "assistantReject" : "cancel");
    const accept = document.createElement("calcite-button");
    accept.setAttribute("icon-start", "check");
    accept.textContent = runtimeText(
      detail.type === "boolean-choice" ? "assistantApprove" : "assistantSubmit"
    );
    for (const button of [reject, accept]) {
      button.setAttribute("width", "full");
      button.setAttribute("scale", "s");
    }
    let submitted = false;
    const respond2 = (value) => {
      if (submitted) return;
      submitted = true;
      reject.setAttribute("disabled", "");
      accept.setAttribute("disabled", "");
      submit(value);
    };
    reject.addEventListener("click", () => respond2(false));
    const update = () => {
      const disabled = text ? !text.value.trim() : (detail.type === "single-select" || detail.type === "multi-select") && (!choices.some((choice) => choice.checked) && !(other == null ? void 0 : other.checked) || (other == null ? void 0 : other.checked) === true && !(otherText == null ? void 0 : otherText.value.trim()));
      accept.toggleAttribute("disabled", submitted || disabled);
    };
    text == null ? void 0 : text.addEventListener("input", update);
    other == null ? void 0 : other.addEventListener("change", update);
    otherText == null ? void 0 : otherText.addEventListener("input", update);
    for (const input of choices) input.addEventListener("change", update);
    accept.addEventListener("click", () => {
      update();
      if (accept.hasAttribute("disabled")) return;
      respond2(
        text ? text.value.trim() : choices.length || other ? [
          ...choices.filter((input) => input.checked).map((input) => input.value),
          ...(other == null ? void 0 : other.checked) ? [otherText.value.trim()] : []
        ] : true
      );
    });
    actions.append(reject, accept);
    update();
  }

  // src/frame/authoring/load.ts
  var entry;
  function loadAuthoringFeature(name) {
    if (!isManagedPreviewLocation(window.location)) return null;
    if (!entry) {
      const loading = import(new URL("runtime/authoring/authoring.js", document.baseURI).href);
      loading.catch(() => {
        if (entry === loading) entry = void 0;
      });
      entry = loading;
    }
    return entry.then(async (authoring) => await authoring.loadFeature(name));
  }

  // src/frame/query.ts
  var STAT_FIELD = "nova_stat";
  function isQueryableLayer(layer) {
    const candidate = layer;
    return typeof (candidate == null ? void 0 : candidate.createQuery) === "function" && typeof candidate.queryFeatures === "function";
  }
  function baseQuery(layer, source, view) {
    const query = layer.createQuery();
    narrowQuery(query, source.where);
    if (source.scope === "view" && (view == null ? void 0 : view.extent)) {
      query.geometry = view.extent;
      query.spatialRelationship = "intersects";
    }
    return query;
  }
  function readStatistic(attributes) {
    const value = attributes == null ? void 0 : attributes[STAT_FIELD];
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  }
  async function runStatistic(layer, source, statistic, field, view) {
    var _a, _b, _c, _d;
    const query = baseQuery(layer, source, view);
    if (statistic === "count") {
      return typeof layer.queryFeatureCount === "function" ? await layer.queryFeatureCount(query) : (_b = (_a = (await layer.queryFeatures(query)).features) == null ? void 0 : _a.length) != null ? _b : 0;
    }
    query.outStatistics = [
      {
        statisticType: statistic,
        onStatisticField: field,
        outStatisticFieldName: STAT_FIELD
      }
    ];
    query.returnGeometry = false;
    const result = await layer.queryFeatures(query);
    return readStatistic((_d = (_c = result.features) == null ? void 0 : _c[0]) == null ? void 0 : _d.attributes);
  }
  async function runGroupedStatistic(layer, source, groupBy, statistic, field, view) {
    var _a;
    const query = baseQuery(layer, source, view);
    query.outStatistics = [
      {
        statisticType: statistic,
        ...statistic === "count" ? {} : { onStatisticField: field },
        outStatisticFieldName: STAT_FIELD
      }
    ];
    if (statistic === "count") {
      query.outStatistics[0].onStatisticField = groupBy;
    }
    query.groupByFieldsForStatistics = [groupBy];
    query.orderByFields = [`${STAT_FIELD} DESC`];
    query.returnGeometry = false;
    const result = await layer.queryFeatures(query);
    return ((_a = result.features) != null ? _a : []).flatMap((feature) => {
      var _a2, _b;
      const value = readStatistic(feature.attributes);
      return value === null ? [] : [{ raw: (_b = (_a2 = feature.attributes) == null ? void 0 : _a2[groupBy]) != null ? _b : null, value }];
    });
  }
  async function runFieldStatistics(layer, source, fields, statistic, view) {
    var _a, _b, _c;
    const query = baseQuery(layer, source, view);
    query.outStatistics = fields.map((field, index) => ({
      statisticType: statistic,
      onStatisticField: field,
      outStatisticFieldName: `${STAT_FIELD}_${index}`
    }));
    query.returnGeometry = false;
    const result = await layer.queryFeatures(query);
    const attributes = (_c = (_b = (_a = result.features) == null ? void 0 : _a[0]) == null ? void 0 : _b.attributes) != null ? _c : {};
    const byName = new Map(
      Object.entries(attributes).map(([name, value]) => [name.toLowerCase(), value])
    );
    return fields.map((_field, index) => {
      const value = byName.get(`${STAT_FIELD}_${index}`);
      return typeof value === "number" && Number.isFinite(value) ? value : null;
    });
  }
  async function runFeatures(layer, source, fields, orderBy, limit, view) {
    var _a;
    const query = baseQuery(layer, source, view);
    query.outFields = [...new Set(fields)];
    query.returnGeometry = false;
    query.num = limit;
    if (orderBy) {
      query.orderByFields = [orderBy];
    }
    const result = await layer.queryFeatures(query);
    return ((_a = result.features) != null ? _a : []).slice(0, limit).map((feature) => {
      var _a2;
      return (_a2 = feature.attributes) != null ? _a2 : {};
    });
  }
  function formatLabel(value) {
    if (value === null || value === void 0 || value === "") {
      return "(none)";
    }
    return String(value);
  }
  function formatCell(layer, name, value) {
    var _a, _b, _c;
    if (typeof value === "number" && Number.isFinite(value)) {
      if (/date|timestamp/iu.test((_c = (_b = (_a = layer.fields) == null ? void 0 : _a.find((field) => field.name === name)) == null ? void 0 : _b.type) != null ? _c : "")) {
        return new Date(value).toLocaleString();
      }
      if (!Number.isInteger(value)) {
        return formatNumber(value);
      }
    }
    return formatLabel(value);
  }
  function narrowQuery(query, where) {
    if (!where) return;
    const own = query.where && query.where.trim() !== "1=1" ? query.where : void 0;
    query.where = combineWhere(own, where);
  }
  function combineWhere(...clauses) {
    const present = clauses.filter((clause) => Boolean(clause && clause.trim()));
    if (present.length === 0) {
      return void 0;
    }
    return present.length === 1 ? present[0] : present.map((clause) => `(${clause})`).join(" AND ");
  }
  var FIELD_NAME = /^[A-Za-z_][A-Za-z0-9_.]*$/u;
  function sqlField(name) {
    if (!FIELD_NAME.test(name)) {
      throw new Error(`"${name}" is not a field name this app can filter on.`);
    }
    return name;
  }
  function sqlLiteral(value) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return String(value);
    }
    return `'${String(value).replace(/'/gu, "''")}'`;
  }
  function equalsClause(field, raw) {
    return raw === null || raw === void 0 ? `${sqlField(field)} IS NULL` : `${sqlField(field)} = ${sqlLiteral(raw)}`;
  }
  function readTime(value) {
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
    if (value instanceof Date) {
      return value.getTime();
    }
    if (typeof value === "string") {
      const parsed = Date.parse(value);
      return Number.isNaN(parsed) ? null : parsed;
    }
    return null;
  }
  function floorToInterval(time, interval) {
    const date = new Date(time);
    switch (interval) {
      case "hour":
        return Date.UTC(
          date.getUTCFullYear(),
          date.getUTCMonth(),
          date.getUTCDate(),
          date.getUTCHours()
        );
      case "day":
        return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
      case "week": {
        const day = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
        return day - (date.getUTCDay() + 6) % 7 * 864e5;
      }
      case "month":
        return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
      case "year":
        return Date.UTC(date.getUTCFullYear(), 0, 1);
    }
  }
  function stepInterval(start2, interval, count) {
    const date = new Date(start2);
    switch (interval) {
      case "hour":
        return start2 + count * 36e5;
      case "day":
        return start2 + count * 864e5;
      case "week":
        return start2 + count * 7 * 864e5;
      case "month":
        return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + count, 1);
      case "year":
        return Date.UTC(date.getUTCFullYear() + count, 0, 1);
    }
  }
  function timestampLiteral(time) {
    return `TIMESTAMP '${new Date(time).toISOString().slice(0, 19).replace("T", " ")}'`;
  }
  async function runTrend(layer, source, dateField, interval, bins, statistic, field, view) {
    var _a, _b;
    const column = sqlField(dateField);
    const bounds = baseQuery(layer, source, view);
    bounds.outStatistics = [
      { statisticType: "min", onStatisticField: column, outStatisticFieldName: "nova_min" },
      { statisticType: "max", onStatisticField: column, outStatisticFieldName: "nova_max" }
    ];
    bounds.returnGeometry = false;
    const extremes = (_b = (_a = (await layer.queryFeatures(bounds)).features) == null ? void 0 : _a[0]) == null ? void 0 : _b.attributes;
    const latest = readTime(extremes == null ? void 0 : extremes.nova_max);
    const earliest = readTime(extremes == null ? void 0 : extremes.nova_min);
    if (latest === null) {
      return [];
    }
    const last = floorToInterval(latest, interval);
    const first = earliest === null ? last : floorToInterval(earliest, interval);
    const starts = [];
    for (let offset = bins - 1; offset >= 0; offset -= 1) {
      const start2 = stepInterval(last, interval, -offset);
      if (start2 >= first) {
        starts.push(start2);
      }
    }
    return await Promise.all(
      starts.map(async (start2) => {
        const where = combineWhere(
          source.where,
          `${column} >= ${timestampLiteral(start2)} AND ${column} < ${timestampLiteral(stepInterval(start2, interval, 1))}`
        );
        const value = await runStatistic(layer, { ...source, where }, statistic, field, view);
        return { start: start2, value: value != null ? value : 0 };
      })
    );
  }
  async function runDistinctValues(layer, where, field, limit) {
    var _a;
    const query = layer.createQuery();
    narrowQuery(query, where);
    query.outFields = [sqlField(field)];
    query.returnDistinctValues = true;
    query.returnGeometry = false;
    query.orderByFields = [field];
    const result = await layer.queryFeatures(query);
    const values = ((_a = result.features) != null ? _a : []).map((feature) => {
      var _a2, _b;
      return (_b = (_a2 = feature.attributes) == null ? void 0 : _a2[field]) != null ? _b : null;
    });
    return [...new Set(values)].slice(0, limit);
  }
  async function runRange(layer, where, field) {
    var _a, _b;
    const query = layer.createQuery();
    narrowQuery(query, where);
    query.outStatistics = [
      { statisticType: "min", onStatisticField: sqlField(field), outStatisticFieldName: "nova_min" },
      { statisticType: "max", onStatisticField: field, outStatisticFieldName: "nova_max" }
    ];
    query.returnGeometry = false;
    const attributes = (_b = (_a = (await layer.queryFeatures(query)).features) == null ? void 0 : _a[0]) == null ? void 0 : _b.attributes;
    const min = attributes == null ? void 0 : attributes.nova_min;
    const max = attributes == null ? void 0 : attributes.nova_max;
    return typeof min === "number" && typeof max === "number" ? { min, max } : null;
  }

  // src/frame/block-bindings.ts
  var LAYER_LOAD_WAIT_MS = 3e3;
  var LISTED_FIELD_LIMIT = 40;
  var NUMERIC_FIELD_TYPES = /* @__PURE__ */ new Set([
    "small-integer",
    "integer",
    "big-integer",
    "long",
    "single",
    "double",
    "oid"
  ]);
  var DATE_FIELD_TYPES = /* @__PURE__ */ new Set(["date", "date-only", "timestamp-offset"]);
  var ORDER_TERM_PATTERN = /^([A-Za-z_][\w.]*)(?:\s+(?:ASC|DESC))?$/iu;
  function readOrderFields(orderBy) {
    return (orderBy != null ? orderBy : "").split(",").flatMap((term) => {
      var _a;
      const name = (_a = ORDER_TERM_PATTERN.exec(term.trim())) == null ? void 0 : _a[1];
      return name ? [{ role: "orderBy", name }] : [];
    });
  }
  function readBlockFields(block) {
    const numeric = (statistic) => statistic === "count" ? void 0 : "number";
    switch (block.type) {
      case "kpi":
      case "stat":
        return block.field ? [{ role: "field", name: block.field, needs: numeric(block.statistic) }] : [];
      case "list":
        return [
          { role: "titleField", name: block.titleField },
          ...block.subtitleField ? [{ role: "subtitleField", name: block.subtitleField }] : [],
          ...readOrderFields(block.orderBy)
        ];
      case "table":
        return [
          ...block.fields.map((field) => ({ role: "fields", name: field.name })),
          ...readOrderFields(block.orderBy)
        ];
      case "chart":
        if (block.fields) {
          return block.fields.map((field) => ({
            role: "fields",
            name: field.name,
            needs: "number"
          }));
        }
        return [
          ...block.groupBy ? [{ role: "groupBy", name: block.groupBy }] : [],
          ...block.field ? [{ role: "field", name: block.field, needs: numeric(block.statistic) }] : []
        ];
      case "trend":
        return [
          { role: "dateField", name: block.dateField, needs: "date" },
          ...block.field ? [{ role: "field", name: block.field, needs: numeric(block.statistic) }] : []
        ];
      case "selector":
        return [{ role: "field", name: block.field }];
      case "places":
        return [
          ...block.titleField ? [{ role: "titleField", name: block.titleField }] : [],
          ...block.subtitleField ? [{ role: "subtitleField", name: block.subtitleField }] : [],
          ...readOrderFields(block.orderBy)
        ];
      default:
        return [];
    }
  }
  function readBlockLayerId(block) {
    return "source" in block && block.source ? block.source.layerId : null;
  }
  async function loadLayers(layers) {
    const loads = [...layers].flatMap(
      (layer) => {
        var _a;
        return !((_a = layer.fields) == null ? void 0 : _a.length) && layer.load ? [layer.load().catch(() => void 0)] : [];
      }
    );
    if (loads.length === 0) {
      return;
    }
    let timer;
    await Promise.race([
      Promise.all(loads),
      new Promise((resolve) => {
        timer = setTimeout(resolve, LAYER_LOAD_WAIT_MS);
      })
    ]);
    clearTimeout(timer);
  }
  async function checkBlockBindings(blocks, map) {
    var _a, _b, _c, _d, _e;
    const problems = [];
    const report = (block, message) => {
      problems.push({ blockId: block.id, message: `Block "${block.id}": ${message}` });
    };
    const bound = [];
    for (const block of blocks) {
      const layerId = readBlockLayerId(block);
      if (!layerId) {
        continue;
      }
      const layer = (_d = (_a = map.findLayerById) == null ? void 0 : _a.call(map, layerId)) != null ? _d : (_c = (_b = map.layers) == null ? void 0 : _b.toArray) == null ? void 0 : _c.call(_b).find((candidate) => candidate.id === layerId);
      if (!layer) {
        report(block, `the app map has no layer "${layerId}".`);
        continue;
      }
      if (!isQueryableLayer(layer)) {
        report(block, `layer "${layerId}" cannot answer a query. Bind it to a feature layer.`);
        continue;
      }
      bound.push({ block, layerId, layer });
    }
    await loadLayers(new Set(bound.map(({ layer }) => layer)));
    for (const { block, layerId, layer } of bound) {
      const fields = ((_e = layer.fields) == null ? void 0 : _e.length) ? layer.fields : null;
      if (!fields) {
        continue;
      }
      const byName = new Map(
        fields.flatMap((field) => field.name ? [[field.name.toLowerCase(), field]] : [])
      );
      for (const used of readBlockFields(block)) {
        const field = byName.get(used.name.toLowerCase());
        if (!field) {
          const names = fields.flatMap((candidate) => candidate.name ? [candidate.name] : []);
          report(
            block,
            `${used.role} "${used.name}" is not a field of layer "${layerId}". Its fields: ${names.slice(0, LISTED_FIELD_LIMIT).join(", ")}${names.length > LISTED_FIELD_LIMIT ? ", …" : ""}.`
          );
        } else if (used.needs === "number" && field.type && !NUMERIC_FIELD_TYPES.has(field.type)) {
          report(
            block,
            `${used.role} "${used.name}" is a ${field.type} field, and its ` + (used.role === "fields" ? "statistic needs a numeric one. A chart over fields reads only numeric fields." : "statistic needs a numeric one. Use a numeric field, or the count statistic.")
          );
        } else if (used.needs === "date" && field.type && !DATE_FIELD_TYPES.has(field.type)) {
          report(block, `dateField "${used.name}" is a ${field.type} field, not a date field.`);
        }
      }
    }
    return problems;
  }
  var REPETITION_SAMPLE = 2e3;
  var REPEATED_PER_LOCATION = 1.5;
  function locationKey(feature) {
    var _a;
    const geometry = feature.geometry;
    const point = typeof (geometry == null ? void 0 : geometry.x) === "number" && typeof geometry.y === "number" ? geometry : (_a = geometry == null ? void 0 : geometry.extent) == null ? void 0 : _a.center;
    const { x, y } = point != null ? point : {};
    return typeof x === "number" && typeof y === "number" ? `${x.toPrecision(9)},${y.toPrecision(9)}` : null;
  }
  async function readRepetition(layer, source, view, fields) {
    var _a, _b, _c;
    const query = baseQuery(layer, source, view);
    query.returnGeometry = true;
    const width = (_a = layer.fullExtent) == null ? void 0 : _a.width;
    if (layer.geometryType !== "point" && typeof width === "number" && width > 0) {
      query.maxAllowableOffset = width / 1e3;
    }
    query.outFields = [...fields];
    query.num = REPETITION_SAMPLE;
    const result = await layer.queryFeatures(query);
    const features = (_b = result.features) != null ? _b : [];
    const locations = /* @__PURE__ */ new Set();
    const byField = new Map(fields.map((field) => [field, /* @__PURE__ */ new Set()]));
    for (const feature of features) {
      const key = locationKey(feature);
      if (key === null) return null;
      locations.add(key);
      for (const [field, keys] of byField) {
        keys.add(`${key}|${String((_c = feature.attributes) == null ? void 0 : _c[field])}`);
      }
    }
    const separatedBy = new Set(
      [...byField].filter(([, keys]) => keys.size === features.length).map(([field]) => field)
    );
    return { features: features.length, locations: locations.size, separatedBy };
  }
  async function reviewTimeScope(blocks, map, view = null) {
    const findings = [];
    const reads = /* @__PURE__ */ new Map();
    const checks = blocks.flatMap((block) => {
      var _a, _b, _c, _d, _e, _f, _g;
      if (!("statistic" in block) || block.type === "trend" || !("source" in block)) return [];
      const layerId = readBlockLayerId(block);
      if (!layerId) return [];
      const found = (_d = (_a = map.findLayerById) == null ? void 0 : _a.call(map, layerId)) != null ? _d : (_c = (_b = map.layers) == null ? void 0 : _b.toArray) == null ? void 0 : _c.call(_b).find((candidate) => candidate.id === layerId);
      const timeField = (_e = found == null ? void 0 : found.timeInfo) == null ? void 0 : _e.startField;
      if (!isQueryableLayer(found)) return [];
      const source = block.source;
      const groupBy = block.type === "chart" ? block.groupBy : void 0;
      const selectors = blocks.flatMap(
        (other) => other.type === "selector" && other.source.layerId === layerId && other.field !== groupBy ? [other] : []
      );
      const fields = [...new Set(selectors.map((selector) => selector.field))].sort();
      const key = JSON.stringify([layerId, (_f = source.where) != null ? _f : "", (_g = source.scope) != null ? _g : "layer", fields]);
      let read = reads.get(key);
      if (!read) {
        read = readRepetition(found, source, view, fields).catch(() => null);
        reads.set(key, read);
      }
      return [
        {
          block,
          layerId,
          read,
          selectors,
          timeField: typeof timeField === "string" ? timeField : ""
        }
      ];
    });
    let timer;
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => resolve(null), LAYER_LOAD_WAIT_MS);
    });
    for (const { block, layerId, read, selectors, timeField } of checks) {
      const repetition = await Promise.race([read, timeout]);
      if (!repetition || repetition.locations < 2) continue;
      if (repetition.features < repetition.locations * REPEATED_PER_LOCATION) continue;
      const perLocation = Math.round(repetition.features / repetition.locations);
      const separating = selectors.find((selector) => repetition.separatedBy.has(selector.field));
      findings.push(
        `Block "${block.id}" computes its ${block.statistic} over layer "${layerId}", whose ${repetition.features} features lie at ${repetition.locations} locations, about ${perLocation} records per place` + (timeField ? `, told apart by its time field "${timeField}"` : ", such as one per year") + ". The statistic adds them all up" + (separating ? `, as the App opens and whenever selector "${separating.id}" is at All; it narrows only after the reader picks a "${separating.field}" value` : "") + ". Scope it with source.where, or say in its title what it covers, or tell the user."
      );
    }
    clearTimeout(timer);
    return findings;
  }

  // src/frame/control-use.ts
  var CONTROL_SELECTOR = [
    "button",
    "select",
    "input",
    "textarea",
    '[role="button"]',
    '[role="slider"]',
    '[role="switch"]',
    '[role="tab"]',
    "calcite-button",
    "calcite-select",
    "calcite-combobox",
    "calcite-slider",
    "calcite-switch",
    "calcite-checkbox",
    "calcite-radio-button-group",
    "calcite-segmented-control",
    "calcite-input",
    "calcite-input-number",
    "calcite-chip",
    "calcite-dropdown",
    "calcite-tab-title",
    "calcite-action",
    "calcite-list"
  ].join(", ");
  var USER_EVENTS = [
    "click",
    "change",
    "input",
    "calciteSelectChange",
    "calciteComboboxChange",
    "calciteSliderChange",
    "calciteSliderInput",
    "calciteSwitchChange",
    "calciteCheckboxChange",
    "calciteRadioButtonGroupChange",
    "calciteSegmentedControlChange",
    "calciteInputChange",
    "calciteInputNumberChange",
    "calciteChipSelect",
    "calciteDropdownSelect",
    "calciteTabsActivate",
    "calciteListChange"
  ];
  var INPUT_EVENTS = ["pointerdown", "keydown"];
  var MAX_LABEL_LENGTH = 40;
  var ControlUse = class {
    /** `isRealInput` is `event.isTrusted`; a test that cannot make a trusted event replaces it. */
    constructor(root, isRealInput = (event) => event.isTrusted) {
      __publicField(this, "isRealInput", isRealInput);
      /** `mountId\0control\0place` of each control an event reached. */
      __publicField(this, "operated", /* @__PURE__ */ new Set());
      /** The path of the last real pointer or key input. */
      __publicField(this, "lastInput", []);
      for (const type of INPUT_EVENTS) {
        root.addEventListener(
          type,
          (event) => {
            if (this.isRealInput(event)) this.lastInput = event.composedPath();
          },
          true
        );
      }
      for (const type of USER_EVENTS) {
        root.addEventListener(type, (event) => this.record(event), true);
      }
    }
    /** The outermost controls in each mount that no event reached, each named once. */
    unexercised(mounts) {
      var _a;
      const found = [];
      const seen = /* @__PURE__ */ new Set();
      for (const { behaviorId, mountId, element: element2 } of mounts) {
        const places = /* @__PURE__ */ new Map();
        for (const control of mountControls(element2)) {
          const described = describeControl(control);
          const place = (_a = places.get(described)) != null ? _a : 0;
          places.set(described, place + 1);
          const key = `${mountId}\0${described}\0${place}`;
          if (this.operated.has(key) || seen.has(key)) continue;
          seen.add(key);
          found.push({
            behaviorId,
            mountId,
            control: place ? `${described} (${place + 1})` : described
          });
        }
      }
      return found;
    }
    /** Forgets the controls operated in these mounts. */
    forget(mountIds) {
      const prefixes = mountIds.map((mountId) => `${mountId}\0`);
      for (const key of this.operated) {
        if (prefixes.some((prefix) => key.startsWith(prefix))) this.operated.delete(key);
      }
    }
    record(event) {
      var _a;
      const real = this.isRealInput(event);
      for (const node of event.composedPath()) {
        if (!(node instanceof Element) || !(node.matches(CONTROL_SELECTOR) || isSdkElement(node))) {
          continue;
        }
        if (!real && !(this.lastInput.includes(node) && ((_a = navigator.userActivation) == null ? void 0 : _a.isActive))) continue;
        const mount = node.closest("[data-app-mount]");
        const mountId = mount == null ? void 0 : mount.getAttribute("data-app-mount");
        if (!mount || !mountId) continue;
        const described = describeControl(node);
        const place = mountControls(mount).filter((control) => describeControl(control) === described).indexOf(node);
        if (place >= 0) this.operated.add(`${mountId}\0${described}\0${place}`);
      }
    }
  };
  function mountControls(mount) {
    if (isWidgetRoot(mount)) return [mount];
    const controls = [];
    const visit = (parent) => {
      for (const child of Array.from(parent.children)) {
        const control = isSdkElement(child) || child.matches(CONTROL_SELECTOR);
        if (control) controls.push(child);
        if (!control || isComponent(child)) visit(child);
      }
    };
    visit(mount);
    return controls;
  }
  function authoredElements(mount) {
    if (isWidgetRoot(mount)) return [];
    const elements = [];
    const visit = (parent) => {
      for (const child of Array.from(parent.children)) {
        elements.push(child);
        if (!isWidgetRoot(child)) visit(child);
      }
    };
    visit(mount);
    return elements;
  }
  function isSdkElement(element2) {
    return isComponent(element2) || isWidgetRoot(element2);
  }
  function isComponent(element2) {
    return element2.tagName.toLowerCase().startsWith("arcgis-");
  }
  function isWidgetRoot(element2) {
    return element2.classList.contains("esri-widget");
  }
  function describeControl(control) {
    var _a, _b, _c, _d, _e, _f;
    if (isSdkElement(control)) {
      const tag2 = control.tagName.toLowerCase();
      if (tag2.startsWith("arcgis-")) return tag2;
      return (_a = Array.from(control.classList).find(
        (name) => name.startsWith("esri-") && !name.startsWith("esri-widget")
      )) != null ? _a : "esri-widget";
    }
    const label = (_f = (_e = (_c = (_b = control.getAttribute("aria-label")) != null ? _b : control.getAttribute("label")) != null ? _c : control.getAttribute("placeholder")) != null ? _e : ((_d = control.textContent) == null ? void 0 : _d.replace(/\s+/gu, " ").trim()) || null) != null ? _f : control.id ? `#${control.id}` : null;
    const tag = control.tagName.toLowerCase();
    if (!label) return tag;
    const short = label.length > MAX_LABEL_LENGTH ? `${label.slice(0, MAX_LABEL_LENGTH - 1)}…` : label;
    return `${tag} "${short}"`;
  }

  // src/frame/values.ts
  function serializeValue(value) {
    if (value && typeof value === "object" && typeof value.toJSON === "function") {
      return value.toJSON();
    }
    return value;
  }
  function isRecord3(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  // src/frame/feature-helpers.ts
  function toSelectionObjectId(layerId, featureId) {
    if (!/^-?\d+$/u.test(featureId)) {
      throw new Error(
        `Feature id ${featureId} cannot be mapped to a stable object id for live selection highlighting on layer ${layerId}.`
      );
    }
    const objectId = Number(featureId);
    if (!Number.isSafeInteger(objectId)) {
      throw new Error(
        `Feature id ${featureId} is outside the supported object id range for live selection highlighting on layer ${layerId}.`
      );
    }
    return objectId;
  }
  function toQueryPreviewFeatureDescriptor(layerId, objectIdField, feature, index) {
    var _a;
    return {
      layerId,
      featureId: resolveFeatureId(layerId, objectIdField, feature, index),
      attributes: (_a = feature.attributes) != null ? _a : {}
    };
  }
  function toQueryFeatureDescriptor(layerId, objectIdField, feature, index) {
    var _a;
    return {
      layerId,
      featureId: resolveFeatureId(layerId, objectIdField, feature, index),
      attributes: (_a = feature.attributes) != null ? _a : {},
      geometry: serializeValue(feature.geometry)
    };
  }
  function resolveFeatureId(layerId, objectIdField, feature, index) {
    var _a, _b, _c, _d, _e;
    const attributes = (_a = feature.attributes) != null ? _a : {};
    const featureId = (_e = (_d = (_c = (_b = feature.getObjectId) == null ? void 0 : _b.call(feature)) != null ? _c : objectIdField ? attributes[objectIdField] : void 0) != null ? _d : attributes.OBJECTID) != null ? _e : `${layerId}:${index}`;
    return String(featureId);
  }
  function toGeoprocessingFeatureCollection(layer, features, layerId, resultSpatialReference) {
    var _a, _b, _c, _d, _e;
    const fields = ((_a = layer.fields) != null ? _a : []).flatMap((field) => {
      if (!field.name) {
        return [];
      }
      return [
        {
          name: field.name,
          ...field.alias ? { alias: field.alias } : {},
          type: toGeoprocessingFieldType(field.type),
          ...typeof field.nullable === "boolean" ? { nullable: field.nullable } : {}
        }
      ];
    });
    const geometryType = toGeoprocessingGeometryType(layer.geometryType);
    const resolvedSpatialReference = (_e = (_b = toSpatialReference(serializeValue(resultSpatialReference))) != null ? _b : toSpatialReference(serializeValue(layer.spatialReference))) != null ? _e : toSpatialReference(
      serializeValue(
        (_d = (_c = features[0]) == null ? void 0 : _c.geometry) == null ? void 0 : _d.spatialReference
      )
    );
    const spatialReference = resolvedSpatialReference ? { ...resolvedSpatialReference } : void 0;
    return {
      layers: [
        {
          layerDefinition: {
            id: layerId,
            ...layer.title ? { name: layer.title } : {},
            ...geometryType ? { geometryType } : {},
            ...layer.objectIdField ? { objectIdField: layer.objectIdField } : {},
            ...layer.displayField ? { displayField: layer.displayField } : {},
            ...spatialReference ? { spatialReference } : {},
            ...fields.length > 0 ? { fields } : {}
          },
          featureSet: {
            ...geometryType ? { geometryType } : {},
            ...spatialReference ? { spatialReference } : {},
            ...fields.length > 0 ? { fields } : {},
            features: features.map((feature) => ({
              ...feature.attributes ? { attributes: { ...feature.attributes } } : {},
              ...feature.geometry ? { geometry: serializeValue(feature.geometry) } : {}
            }))
          }
        }
      ]
    };
  }
  function toGeoprocessingGeometryType(geometryType) {
    switch (geometryType) {
      case "point":
        return "esriGeometryPoint";
      case "polyline":
        return "esriGeometryPolyline";
      case "polygon":
        return "esriGeometryPolygon";
      case "multipoint":
        return "esriGeometryMultipoint";
      default:
        return geometryType;
    }
  }
  function toGeoprocessingFieldType(fieldType) {
    switch (fieldType) {
      case "oid":
        return "esriFieldTypeOID";
      case "string":
        return "esriFieldTypeString";
      case "small-integer":
        return "esriFieldTypeSmallInteger";
      case "integer":
        return "esriFieldTypeInteger";
      case "long":
        return "esriFieldTypeBigInteger";
      case "single":
        return "esriFieldTypeSingle";
      case "double":
        return "esriFieldTypeDouble";
      case "date":
        return "esriFieldTypeDate";
      case "guid":
        return "esriFieldTypeGUID";
      case "global-id":
        return "esriFieldTypeGlobalID";
      default:
        return fieldType != null ? fieldType : "esriFieldTypeString";
    }
  }
  function aggregateStatisticValue(records, definition) {
    if (definition.statisticType === "count") {
      return records.length;
    }
    const values = records.map((record) => definition.fieldName ? record[definition.fieldName] : void 0).filter((value) => typeof value === "number" && Number.isFinite(value));
    if (values.length === 0) {
      return null;
    }
    switch (definition.statisticType) {
      case "sum":
        return values.reduce((total, value) => total + value, 0);
      case "avg":
        return values.reduce((total, value) => total + value, 0) / values.length;
      case "min":
        return Math.min(...values);
      case "max":
        return Math.max(...values);
      case "stddev": {
        const mean = values.reduce((total, value) => total + value, 0) / values.length;
        const variance = values.reduce((total, value) => total + (value - mean) ** 2, 0) / values.length;
        return Math.sqrt(variance);
      }
      default:
        return null;
    }
  }
  function sortAggregateRows(rows2, orderByFields) {
    const [first] = orderByFields;
    if (!first) {
      return rows2;
    }
    const [fieldName, rawDirection] = first.trim().split(/\s+/u);
    const direction = (rawDirection == null ? void 0 : rawDirection.toUpperCase()) === "DESC" ? -1 : 1;
    return [...rows2].sort((left, right) => {
      var _a, _b, _c, _d;
      const leftValue = (_b = left.statistics[fieldName]) != null ? _b : (_a = left.groupValues) == null ? void 0 : _a[fieldName];
      const rightValue = (_d = right.statistics[fieldName]) != null ? _d : (_c = right.groupValues) == null ? void 0 : _c[fieldName];
      if (leftValue === rightValue) {
        return 0;
      }
      if (leftValue == null) {
        return 1;
      }
      if (rightValue == null) {
        return -1;
      }
      return leftValue > rightValue ? direction : -direction;
    });
  }
  function applySelectionMode(currentIds, requestedIds, mode) {
    switch (mode) {
      case "replace":
        return [...requestedIds];
      case "add":
        return [.../* @__PURE__ */ new Set([...currentIds, ...requestedIds])];
      case "remove":
        return currentIds.filter((id) => !requestedIds.includes(id));
      default:
        return [...requestedIds];
    }
  }
  function buildFeatureIdWhereClause(objectIdField, featureIds) {
    if (!objectIdField || featureIds.length === 0) {
      return void 0;
    }
    const literals = featureIds.map(
      (featureId) => /^-?\d+(?:\.\d+)?$/u.test(featureId) ? featureId : `'${featureId.replace(/'/gu, "''")}'`
    );
    return `${objectIdField} IN (${literals.join(", ")})`;
  }
  function orderFeaturesByRequestedIds(features, featureIds) {
    const order = new Map(featureIds.map((featureId, index) => [featureId, index]));
    return [...features].sort(
      (left, right) => {
        var _a, _b;
        return ((_a = order.get(left.featureId)) != null ? _a : Number.MAX_SAFE_INTEGER) - ((_b = order.get(right.featureId)) != null ? _b : Number.MAX_SAFE_INTEGER);
      }
    );
  }
  function toServiceSpatialRelationship(value) {
    switch (value) {
      case "within-filter":
        return "contains";
      case "contains-filter":
        return "within";
      default:
        return value;
    }
  }
  function toExtent(value) {
    if (!isRecord3(value)) {
      return void 0;
    }
    return typeof value.xmin === "number" && typeof value.ymin === "number" && typeof value.xmax === "number" && typeof value.ymax === "number" ? {
      xmin: value.xmin,
      ymin: value.ymin,
      xmax: value.xmax,
      ymax: value.ymax,
      ...toSpatialReference(value.spatialReference) ? { spatialReference: toSpatialReference(value.spatialReference) } : {}
    } : void 0;
  }
  function toSpatialReference(value) {
    if (!isRecord3(value) || typeof value.wkid !== "number") {
      return void 0;
    }
    return {
      wkid: value.wkid,
      ...typeof value.wkt === "string" ? { wkt: value.wkt } : {}
    };
  }
  function toEpochMillis(value) {
    return value instanceof Date ? value.getTime() : value;
  }
  function readGraphic(fromJSON, json) {
    const symbol = isRecord3(json.symbol) ? json.symbol : null;
    const popupTemplate = isRecord3(json.popupTemplate) ? json.popupTemplate : null;
    const constructorSymbol = symbol && typeof symbol.type === "string" && !symbol.type.startsWith("esri") && symbol.type !== "CIMSymbolReference";
    const constructorPopup = popupTemplate !== null && "content" in popupTemplate;
    if (!constructorSymbol && !constructorPopup) {
      return fromJSON(json);
    }
    const graphic = fromJSON({
      ...json,
      ...constructorSymbol ? { symbol: void 0 } : {},
      ...constructorPopup ? { popupTemplate: void 0 } : {}
    });
    if (constructorSymbol) {
      graphic.symbol = symbol;
    }
    if (constructorPopup) {
      graphic.popupTemplate = popupTemplate;
    }
    return graphic;
  }
  function collectSymbolTypes(renderer) {
    const types = [];
    const read = (value) => {
      if (!isRecord3(value)) {
        return;
      }
      if (typeof value.type === "string") {
        types.push(value.type);
      }
    };
    read(renderer.symbol);
    read(renderer.defaultSymbol);
    for (const key of ["uniqueValueInfos", "classBreakInfos"]) {
      const infos = renderer[key];
      if (Array.isArray(infos)) {
        for (const info of infos) {
          read(isRecord3(info) ? info.symbol : null);
        }
      }
    }
    return types;
  }

  // src/agent/output/sdk-module-contract.ts
  function toAppEsmModuleId(moduleId) {
    return moduleId.startsWith("esri/") ? `@arcgis/core/${moduleId.slice("esri/".length)}.js` : moduleId;
  }
  function isSupportedAppArcgisModuleId(moduleId) {
    return /^esri\/[A-Za-z0-9_/-]+$/u.test(moduleId) || /^@arcgis\/core\/[A-Za-z0-9_/-]+\.js$/u.test(moduleId);
  }
  function isSensitiveAppArcgisModuleId(moduleId) {
    const esmModuleId = toAppEsmModuleId(moduleId);
    return esmModuleId === "@arcgis/core/config.js" || esmModuleId.startsWith("@arcgis/core/identity/");
  }

  // src/frame/modules.ts
  function loaderWindow() {
    return window;
  }
  function toEsmModuleId(moduleId) {
    return toAppEsmModuleId(moduleId);
  }
  function isSupportedArcgisModuleId(moduleId) {
    return isSupportedAppArcgisModuleId(moduleId);
  }
  function isSensitiveArcgisModuleId(moduleId) {
    return isSensitiveAppArcgisModuleId(moduleId);
  }
  function toLoadedModuleMap(moduleIds, modules) {
    const loaded = {};
    for (let index = 0; index < moduleIds.length; index += 1) {
      loaded[moduleIds[index]] = modules[index];
    }
    return loaded;
  }
  function loadArcgisModules(moduleIds, onLoad, onError) {
    let attempts = 0;
    function attempt() {
      if (typeof window === "undefined") {
        onError(new Error("The ArcGIS module loader requires a browser window."));
        return;
      }
      const host = loaderWindow();
      const captured = captureLoader(host);
      if (captured) {
        void captured.load(moduleIds).then((modules) => {
          removeAmbientEsmLoader(host);
          onLoad(toLoadedModuleMap(moduleIds, modules), captured.loadOne);
        }).catch(onError);
        return;
      }
      attempts += 1;
      if (attempts > 100) {
        onError(
          new Error("no ArcGIS module loader: neither window.require nor window.$arcgis appeared")
        );
        return;
      }
      setTimeout(attempt, 100);
    }
    attempt();
  }
  function captureLoader(host) {
    if (typeof host.require === "function") {
      const requireModules = host.require.bind(host);
      const load = async (moduleIds) => await new Promise((resolve, reject) => {
        requireModules(
          moduleIds.map(toAmdModuleId),
          (...modules) => resolve(modules),
          reject
        );
      });
      return {
        load,
        loadOne: async (moduleId) => (await load([moduleId]))[0]
      };
    }
    if (host.$arcgis && typeof host.$arcgis.import === "function") {
      const importModule = host.$arcgis.import.bind(host.$arcgis);
      const loadOne = async (moduleId) => await importModule(toEsmModuleId(moduleId));
      return {
        load: async (moduleIds) => await Promise.all(moduleIds.map(loadOne)),
        loadOne
      };
    }
    return null;
  }
  function toAmdModuleId(moduleId) {
    if (moduleId.startsWith("esri/")) {
      return moduleId;
    }
    return `esri/${toEsmModuleId(moduleId).slice("@arcgis/core/".length, -".js".length)}`;
  }
  function removeAmbientEsmLoader(host) {
    Reflect.deleteProperty(host, "$arcgis");
    if (host.$arcgis !== void 0) {
      try {
        Object.defineProperty(host, "$arcgis", {
          value: void 0,
          configurable: true,
          writable: true
        });
      } catch {
        Reflect.set(host, "$arcgis", void 0);
      }
    }
  }

  // src/frame/controller-support.ts
  var MAX_OBJECT_ID_SUGGESTIONS = 20;
  function readScriptTimeout(value) {
    return appRuntimeScriptTimeoutMs(value);
  }
  function readApprovedScriptModulePaths(value) {
    if (!Array.isArray(value) || !value.every(
      (moduleId) => typeof moduleId === "string" && isSupportedArcgisModuleId(moduleId) && !isSensitiveArcgisModuleId(moduleId)
    )) {
      throw new Error("App code execution requires its exact preflight-approved module paths.");
    }
    return new Set(value);
  }
  function readWorkspaceModulePath(value, command) {
    if (typeof value !== "string" || !value.trim()) {
      throw new Error(`${command} requires a modulePath.`);
    }
    return value;
  }
  function readModuleEntry(value, modulePath) {
    const entry2 = isRecord3(value) ? value.default : void 0;
    if (typeof entry2 !== "function") {
      throw new Error(`Module "${modulePath}" must export one default function.`);
    }
    return entry2;
  }
  function isBehaviorBundlePath(path) {
    return !path.includes("..") && (path.startsWith("./runtime/behaviors/") || path.startsWith("./src/behaviors/") || /^\.\/__nova-src\/[0-9a-z-]+\/src\/behaviors\//u.test(path));
  }
  function readBehaviorRecord(value) {
    if (!isRecord3(value) || typeof value.id !== "string" || !value.id || typeof value.bundlePath !== "string" || !isBehaviorBundlePath(value.bundlePath) || !Array.isArray(value.modulePaths) || !Array.isArray(value.mounts) || !Array.isArray(value.interactions) || !Array.isArray(value.ownedLayerIds) || !isRecord3(value.config)) {
      throw new Error("install-behavior requires a complete behavior record.");
    }
    return value;
  }
  var FIXED_COLOR_PATTERN = /(?<!url\(\s*['"]?)#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(/iu;
  var CHROME_COLOR_PROPERTY = /^(?:color|background(?:-color)?|border(?:-(?:top|right|bottom|left|block|inline)(?:-start|-end)?)?(?:-color)?|outline(?:-color)?)$/u;
  function setsFixedChromeColor(style) {
    return style.split(";").some((declaration) => {
      const colon = declaration.indexOf(":");
      return colon > 0 && CHROME_COLOR_PROPERTY.test(declaration.slice(0, colon).trim().toLowerCase()) && FIXED_COLOR_PATTERN.test(declaration.slice(colon + 1));
    });
  }
  function customMountIds(region) {
    var _a;
    return ((_a = region == null ? void 0 : region.blocks) != null ? _a : []).filter((block) => block.type === "customMount").map((block) => block.id);
  }
  function readRegionName(value) {
    if (value === "header" || value === "left" || value === "right" || value === "footer") {
      return value;
    }
    throw new Error("A valid region is required.");
  }
  function isAppRegion(value) {
    return typeof value === "object" && value !== null && Array.isArray(value.blocks) && value.blocks.length > 0;
  }
  function isAppWidget(value) {
    return typeof value === "object" && value !== null && typeof value.id === "string" && typeof value.type === "string";
  }
  function setText(id, value) {
    const node = document.getElementById(id);
    if (node) {
      node.textContent = value;
      node.hidden = value.length === 0;
    }
  }
  function escapeSelector(value) {
    return value.replace(/\\/gu, "\\\\").replace(/"/gu, '\\"');
  }
  function cssIdentifier(value) {
    return typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(value) : value.replace(/[^A-Za-z0-9_-]/gu, (character) => `\\${character}`);
  }
  function readReturnedCleanup(value) {
    if (typeof value === "function") {
      return async () => {
        await value();
      };
    }
    return null;
  }
  function requireRecord(value, error) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error(error);
    }
    return value;
  }
  function readObjectIdentity(value, name) {
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new Error(`app.objects requires a non-empty ${name}.`);
    }
    return value;
  }
  function readFeatureIdentities(value) {
    if (!Array.isArray(value) || value.length === 0) {
      throw new Error("app.objects.getFeatures requires one or more feature ids.");
    }
    const featureIds = value.map((featureId, index) => {
      if (typeof featureId === "number" && Number.isFinite(featureId)) {
        return featureId;
      }
      if (typeof featureId === "string" && featureId.trim().length > 0) {
        return featureId;
      }
      throw new Error(`app.objects received an invalid feature id at index ${index}.`);
    });
    if (new Set(featureIds.map(String)).size !== featureIds.length) {
      throw new Error("app.objects.getFeatures requires unique feature ids.");
    }
    return featureIds;
  }
  function quoteValue(value) {
    return JSON.stringify(value);
  }
  function quoteValues(values) {
    return values.map(quoteValue).join(", ");
  }
  function describeAvailableIds(kind, values) {
    const uniqueValues = [...new Set(values)];
    if (uniqueValues.length === 0) {
      return `No ${kind} IDs are available.`;
    }
    const visibleValues = uniqueValues.slice(0, MAX_OBJECT_ID_SUGGESTIONS);
    const truncation = uniqueValues.length > visibleValues.length ? ` Only the first ${MAX_OBJECT_ID_SUGGESTIONS} are shown.` : "";
    return `Available ${kind} IDs: ${quoteValues(visibleValues)}.${truncation}`;
  }
  function readExactFeatureObjectId(objectIdField, feature) {
    var _a, _b, _c, _d, _e;
    const objectId = (_e = (_c = (_a = feature.getObjectId) == null ? void 0 : _a.call(feature)) != null ? _c : objectIdField ? (_b = feature.attributes) == null ? void 0 : _b[objectIdField] : void 0) != null ? _e : (_d = feature.attributes) == null ? void 0 : _d.OBJECTID;
    return objectId === null || objectId === void 0 ? null : String(objectId);
  }
  function describeUnwrittenValues(messages, liveLayerIds) {
    return [
      ...new Set(
        messages.flatMap((entry2) => {
          var _a, _b;
          const targetId = (_b = (_a = entry2.details) == null ? void 0 : _a.target) == null ? void 0 : _b.id;
          return typeof targetId === "string" && liveLayerIds.has(targetId) || !entry2.message ? [] : [`The saved document left out a value: ${entry2.message}`];
        })
      )
    ];
  }
  function requireRecords(value, error) {
    if (!Array.isArray(value) || value.some((entry2) => !entry2 || typeof entry2 !== "object" || Array.isArray(entry2))) {
      throw new Error(error);
    }
    return value;
  }
  function readBoundedInt(value, fallback, min, max) {
    if (!Number.isInteger(value) || typeof value !== "number") {
      return fallback;
    }
    return Math.max(min, Math.min(max, value));
  }
  function programPathFromFrame(source) {
    var _a, _b;
    if (typeof source !== "string") {
      return null;
    }
    return (_b = (_a = /\/(?:runtime\/behaviors|\.nova-dev\/tasks|src)\/[^?\s)]+\.js/u.exec(source)) == null ? void 0 : _a[0]) != null ? _b : null;
  }
  function appSourceLocation(error, pageUrl = ((_a) => (_a = globalThis.document) == null ? void 0 : _a.baseURI)()) {
    const stack = error == null ? void 0 : error.stack;
    if (typeof stack !== "string" || !pageUrl) {
      return void 0;
    }
    let base;
    try {
      base = new URL("./", pageUrl).href;
    } catch {
      return void 0;
    }
    for (const [, url, line, column] of stack.matchAll(
      /([a-z][\w+.-]*:\/\/[^\s()]+):(\d+):(\d+)/giu
    )) {
      if (!url.startsWith(base)) continue;
      const path = url.slice(base.length).replace(/[?#].*$/u, "").replace(/^__nova-src\/[^/]+\//u, "");
      if (/^src\/.+\.js$/u.test(path)) {
        return `${path}:${line}:${column}`;
      }
    }
    return void 0;
  }
  function sanitizeErrorMessage(error) {
    return redactString(error instanceof Error ? error.message : String(error));
  }
  function detachLayer(map, layer) {
    var _a, _b, _c, _d, _e;
    const parent = (_a = layer.parent) != null ? _a : map;
    const index = (_d = (_c = (_b = parent.layers) == null ? void 0 : _b.indexOf) == null ? void 0 : _c.call(_b, layer)) != null ? _d : -1;
    (_e = parent.remove) == null ? void 0 : _e.call(parent, layer);
    return { parent, index };
  }
  var MediaChangeTimeoutError = class extends Error {
  };
  function topLevelAncestor(map, layer) {
    let node = layer;
    while (node.parent && node.parent !== map) {
      node = node.parent;
    }
    return node.parent === map ? node : null;
  }
  function appBaseUrl() {
    return new URL("./", document.baseURI).href;
  }
  function createRuntimeSnapshotId() {
    if (typeof (crypto == null ? void 0 : crypto.randomUUID) === "function") {
      return crypto.randomUUID();
    }
    return `snapshot-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
  function redactDebugDetails(details) {
    return Object.fromEntries(
      Object.entries(details).map(([key, value]) => {
        if (typeof value === "string") {
          return [key, redactString(value)];
        }
        return [key, value];
      })
    );
  }
  function redactString(value) {
    return value.replace(/access[_-]?token/giu, "[redacted-token]").replace(/authorization/giu, "[redacted-auth]").replace(/client[_-]?secret/giu, "[redacted-secret]");
  }
  function readGraphicPersistenceResult(payload) {
    const requestId = typeof payload.requestId === "string" ? payload.requestId.trim() : "";
    if (!requestId) {
      throw new Error("persist-graphic-result requires a requestId.");
    }
    if (payload.success === false) {
      const error = isRecord3(payload.error) ? payload.error : null;
      const code = typeof (error == null ? void 0 : error.code) === "string" ? error.code.trim() : "";
      const message = typeof (error == null ? void 0 : error.message) === "string" ? error.message.trim() : "";
      if (!code || !message) {
        throw new Error("persist-graphic-result requires an error code and message.");
      }
      return { requestId, success: false, error: { code, message } };
    }
    const graphic = isRecord3(payload.graphic) ? payload.graphic : null;
    if (payload.success !== true || !graphic || typeof graphic.graphicId !== "string" || typeof payload.appliedLive !== "boolean" || typeof payload.reloadRequired !== "boolean") {
      throw new Error("persist-graphic-result requires a successful Graphic result.");
    }
    return {
      requestId,
      success: true,
      graphic: structuredClone(graphic),
      appliedLive: payload.appliedLive,
      reloadRequired: payload.reloadRequired
    };
  }
  function normalizeAggregateGroupValue(value) {
    return typeof value === "string" || typeof value === "number" ? value : null;
  }
  var MODULE_IMPORT_TIMEOUT_MS = 15e3;
  async function withModuleImportTimeout(loading, moduleId) {
    let timeout;
    try {
      return await Promise.race([
        loading,
        new Promise((_resolve, reject) => {
          timeout = setTimeout(
            () => reject(
              new Error(
                `app.import("${moduleId}") did not return within ${MODULE_IMPORT_TIMEOUT_MS / 1e3} seconds. The most likely cause is a module id this SDK version does not have, which the loader never answers. Check the id with inspect_maps_sdk before importing it again.`
              )
            ),
            MODULE_IMPORT_TIMEOUT_MS
          );
        })
      ]);
    } finally {
      if (timeout) {
        clearTimeout(timeout);
      }
    }
  }
  function isGeographic(geometry) {
    var _a;
    return ((_a = geometry == null ? void 0 : geometry.spatialReference) == null ? void 0 : _a.isGeographic) === true;
  }
  function assertLatitudes(geometry, ys) {
    const invalid = ys.find((y) => Math.abs(y) > 90);
    if (isGeographic(geometry) && invalid !== void 0) {
      throw new Error(
        `In a geographic spatial reference x is the longitude and y is the latitude, and a latitude is between -90 and 90, but y is ${invalid}. Send the spatialReference the coordinates came with.`
      );
    }
  }
  function readGeometryYs(geometry) {
    const json = isRecord3(geometry) ? geometry : {};
    const vertices = [json.paths, json.rings, json.points].flatMap(
      (parts) => {
        var _a;
        return Array.isArray(parts) ? parts.flat(Array.isArray((_a = parts[0]) == null ? void 0 : _a[0]) ? 1 : 0) : [];
      }
    );
    return [
      json.y,
      json.ymin,
      json.ymax,
      ...vertices.map((vertex) => Array.isArray(vertex) ? vertex[1] : void 0)
    ].filter((y) => typeof y === "number");
  }
  function withGeographicDefault(value) {
    const json = requireRecord(value, "A valid geometry JSON object is required.");
    if (isRecord3(json.spatialReference)) {
      return json;
    }
    const ys = [json.y, json.ymin, json.ymax].filter(
      (entry2) => typeof entry2 === "number"
    );
    if (ys.length === 0 || ys.some((y) => Math.abs(y) > 90)) {
      throw new Error(
        "These coordinates are not longitude and latitude, so they need their spatialReference."
      );
    }
    return { ...json, spatialReference: { wkid: 4326 } };
  }
  function droppedSymbolTypes(submitted, readBack) {
    const applied = new Set(collectSymbolTypes(readBack));
    return [...new Set(collectSymbolTypes(submitted))].filter((name) => !applied.has(name));
  }

  // src/frame/feature-collections.ts
  var collectionSources = /* @__PURE__ */ new WeakMap();
  function isEmbeddedFeatureCollection(value) {
    return isRecord4(value) && isRecord4(value.featureCollection);
  }
  function isEmbeddedGraphicsCollection(value) {
    return isEmbeddedFeatureCollection(value) && isRecord4(value.nova) && value.nova.sourceLayerType === "graphics";
  }
  function readEmbeddedFeatureCollectionLayer(FeatureLayer, json) {
    const layer = new FeatureLayer();
    layer.read(json, { origin: "web-map" });
    layer.read(json, { origin: "web-scene" });
    collectionSources.set(layer, json);
    return layer;
  }
  function readEmbeddedGraphicsCollectionLayer(GraphicsLayer, Graphic, FeatureLayer, json) {
    const collection = isRecord4(json.featureCollection) && Array.isArray(json.featureCollection.layers) ? json.featureCollection.layers : [];
    const graphics = collection.flatMap((entry2) => {
      if (!isRecord4(entry2) || !isRecord4(entry2.featureSet) || !Array.isArray(entry2.featureSet.features)) {
        return [];
      }
      return entry2.featureSet.features.flatMap((feature) => {
        var _a, _b;
        if (!isRecord4(feature)) {
          return [];
        }
        return [(_b = (_a = Graphic.fromJSON) == null ? void 0 : _a.call(Graphic, feature, { origin: "web-map" })) != null ? _b : new Graphic(feature)];
      });
    });
    const first = collection.find(isRecord4);
    const display = new FeatureLayer();
    display.read(
      {
        ...json.effect !== void 0 ? { effect: json.effect } : {},
        ...json.blendMode !== void 0 ? { blendMode: json.blendMode } : {},
        ...isRecord4(first == null ? void 0 : first.layerDefinition) ? { layerDefinition: first.layerDefinition } : {}
      },
      { origin: "web-map" }
    );
    return new GraphicsLayer({
      id: json.id,
      title: json.title,
      opacity: json.opacity,
      visible: json.visibility !== false,
      ...typeof json.listMode === "string" ? { listMode: json.listMode } : {},
      effect: display.effect,
      blendMode: display.blendMode,
      minScale: display.minScale,
      maxScale: display.maxScale,
      graphics
    });
  }
  function isFeatureCollectionGroup(value) {
    return isEmbeddedFeatureCollection(value) && Array.isArray(value.featureCollection.layers) && value.featureCollection.layers.length > 1;
  }
  var readOnlyCollections = /* @__PURE__ */ new WeakMap();
  function readEmbeddedFeatureCollectionGroup(GroupLayer, FeatureLayer, json) {
    const group = readCollectionGroup(GroupLayer, FeatureLayer, json);
    rememberReadOnlyCollection(
      group,
      json,
      "web-scene",
      async () => readCollectionGroup(GroupLayer, FeatureLayer, structuredClone(json))
    );
    return group;
  }
  function readCollectionGroup(GroupLayer, FeatureLayer, json) {
    var _a, _b;
    const group = new GroupLayer();
    group.read(json, { origin: "web-scene" });
    const visibleLayers = Array.isArray(json.visibleLayers) ? json.visibleLayers : void 0;
    const showLegend = json.featureCollection.showLegend;
    const collectionLayers = Array.isArray(json.featureCollection.layers) ? json.featureCollection.layers : [];
    (_b = (_a = group.layers) == null ? void 0 : _a.addMany) == null ? void 0 : _b.call(
      _a,
      collectionLayers.map((collectionLayer, index) => {
        var _a2;
        const layer = new FeatureLayer();
        layer.read(collectionLayer, { origin: "web-map" });
        layer.read(collectionLayer, { origin: "web-scene" });
        layer.read(
          {
            id: `${String(json.id)}-sublayer-${index}`,
            visibility: (_a2 = visibleLayers == null ? void 0 : visibleLayers.includes(index)) != null ? _a2 : true,
            ...typeof showLegend === "boolean" ? { showLegend } : {}
          },
          { origin: "web-map" }
        );
        return layer;
      })
    );
    return group;
  }
  function rememberFeatureCollectionGroups(map, document2, WebMap) {
    const visit = (layers) => {
      var _a;
      for (const layer of Array.isArray(layers) ? layers : []) {
        if (!isRecord4(layer)) {
          continue;
        }
        if (isFeatureCollectionGroup(layer) && typeof layer.id === "string") {
          const live = (_a = map.findLayerById) == null ? void 0 : _a.call(map, layer.id);
          if (isRecord4(live) && live.type === "group") {
            const id = layer.id;
            rememberReadOnlyCollection(live, layer, "web-map", async () => {
              var _a2, _b;
              const scratch = WebMap.fromJSON({
                ...document2.version !== void 0 ? { version: document2.version } : {},
                operationalLayers: [structuredClone(layer)]
              });
              await ((_a2 = scratch.load) == null ? void 0 : _a2.call(scratch));
              return (_b = scratch.findLayerById) == null ? void 0 : _b.call(scratch, id);
            });
          }
        }
        visit(layer.layers);
      }
    };
    visit(document2.operationalLayers);
  }
  function rememberReadOnlyCollection(group, source, origin, readOffMap) {
    const collection = { source, origin, opened: Promise.resolve(null) };
    collection.opened = (async () => {
      try {
        const opened = await readOffMap();
        if (!opened) {
          return null;
        }
        await loadLayers2(opened);
        collection.sceneSource = origin === "web-scene" ? source : withSceneDrawing(source, opened);
        return writeCollectionGroup(opened);
      } catch {
        return null;
      }
    })();
    readOnlyCollections.set(group, collection);
  }
  async function loadLayers2(group) {
    var _a, _b, _c;
    await Promise.allSettled(
      ((_c = (_b = (_a = group.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []).map(async (layer) => {
        var _a2;
        return await ((_a2 = layer.load) == null ? void 0 : _a2.call(layer));
      })
    );
  }
  function withSceneDrawing(source, opened) {
    var _a, _b, _c, _d, _e, _f;
    const scene = structuredClone(source);
    const sceneGroup = (_a = opened.write) == null ? void 0 : _a.call(opened, {}, { origin: "web-scene" });
    for (const key of Object.keys((_c = (_b = opened.write) == null ? void 0 : _b.call(opened, {}, { origin: "web-map" })) != null ? _c : {})) {
      if (!isRecord4(sceneGroup) || !(key in sceneGroup)) {
        delete scene[key];
      }
    }
    const layers = (_f = (_e = (_d = opened.layers) == null ? void 0 : _d.toArray) == null ? void 0 : _e.call(_d)) != null ? _f : [];
    const collectionLayers = Array.isArray(scene.featureCollection.layers) ? scene.featureCollection.layers : [];
    collectionLayers.forEach((entry2, index) => {
      var _a2;
      if (!isRecord4(entry2)) {
        return;
      }
      const layer = layers.find(
        (candidate) => candidate.id === `${String(source.id)}-sublayer-${index}`
      );
      const written = (_a2 = layer == null ? void 0 : layer.write) == null ? void 0 : _a2.call(layer, {}, { origin: "web-scene" });
      const drawingInfo = isRecord4(written) && isRecord4(written.layerDefinition) ? written.layerDefinition.drawingInfo : void 0;
      const definition = isRecord4(entry2.layerDefinition) ? entry2.layerDefinition : {};
      if (isRecord4(drawingInfo)) {
        definition.drawingInfo = drawingInfo;
      } else {
        delete definition.drawingInfo;
      }
      entry2.layerDefinition = definition;
    });
    return scene;
  }
  function writeCollectionGroup(group) {
    var _a, _b, _c;
    const write = (layer) => {
      var _a2, _b2, _c2, _d;
      return {
        webMap: (_b2 = (_a2 = layer.write) == null ? void 0 : _a2.call(layer, {}, { origin: "web-map" })) != null ? _b2 : null,
        webScene: (_d = (_c2 = layer.write) == null ? void 0 : _c2.call(layer, {}, { origin: "web-scene" })) != null ? _d : null
      };
    };
    return JSON.stringify({
      group: write(group),
      layers: ((_c = (_b = (_a = group.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []).map((layer) => ({ id: layer.id, ...write(layer) }))
    });
  }
  function isReadOnlyCollection(layer) {
    return readOnlyCollections.has(layer);
  }
  function readOnlyCollectionOf(layer) {
    if (!isRecord4(layer)) {
      return void 0;
    }
    if (readOnlyCollections.has(layer)) {
      return { group: layer, whole: true };
    }
    const parent = layer.parent;
    return isRecord4(parent) && readOnlyCollections.has(parent) ? { group: parent, whole: false } : void 0;
  }
  async function describeReadOnlyCollectionChanges(liveLayers) {
    const warnings = [];
    const visit = async (layers) => {
      var _a, _b, _c;
      for (const layer of layers) {
        const collection = readOnlyCollections.get(layer);
        if (!collection) {
          await visit((_c = (_b = (_a = layer.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []);
          continue;
        }
        const opened = await collection.opened;
        await loadLayers2(layer);
        if (opened === null) {
          warnings.push(
            `Layer "${layer.title || layer.id}" is a feature collection with more than one layer, which Nova saves as it was opened. Nova could not read it as it was opened, so its changes on the map were not checked, and a Web Scene keeps its 2D symbols.`
          );
        } else if (opened !== writeCollectionGroup(layer)) {
          warnings.push(
            `Layer "${layer.title || layer.id}" is a feature collection with more than one layer, which Nova saves as it was opened. Its changes on the map, such as a style, a visibility, or a layer added, removed or moved, are not saved and are gone when the output is reopened.`
          );
        }
      }
    };
    await visit(liveLayers);
    return warnings;
  }
  function splitRuntimeFeatureCollections(document2, scene) {
    const collections = [];
    const split = (value, parentId) => {
      const layers = Array.isArray(value) ? value : [];
      return layers.flatMap((layer, index) => {
        if (!isRecord4(layer)) {
          return [layer];
        }
        const graphics = isEmbeddedGraphicsCollection(layer);
        if (graphics || scene && isEmbeddedFeatureCollection(layer)) {
          collections.push({
            index,
            json: layer,
            ...parentId ? { parentId } : {},
            sourceLayerType: graphics ? "graphics" : "feature"
          });
          return [];
        }
        if (Array.isArray(layer.layers)) {
          return [
            {
              ...layer,
              layers: split(layer.layers, typeof layer.id === "string" ? layer.id : parentId)
            }
          ];
        }
        return [layer];
      });
    };
    const operationalLayers = split(document2.operationalLayers);
    return collections.length === 0 ? { document: document2, collections } : { document: { ...document2, operationalLayers }, collections };
  }
  function writeClientSideLayers(document2, liveLayers, context) {
    if (!isRecord4(document2)) {
      return document2;
    }
    const captured = Array.isArray(document2.operationalLayers) ? document2.operationalLayers : [];
    return { ...document2, operationalLayers: writeLayerList(captured, liveLayers, context) };
  }
  function writeLayerList(captured, liveLayers, context) {
    var _a, _b, _c;
    const result = [...captured];
    let insertAt = 0;
    for (const live of liveLayers) {
      if (!live.id || context.omittedLayerIds.has(live.id)) {
        continue;
      }
      const index = result.findIndex((entry3) => isRecord4(entry3) && entry3.id === live.id);
      const entry2 = index === -1 ? void 0 : result[index];
      const written = writeClientSideLayer(live, isRecord4(entry2) ? entry2 : void 0, context);
      if (written) {
        if (index === -1) {
          result.splice(insertAt, 0, written);
          insertAt += 1;
        } else {
          result[index] = written;
          insertAt = index + 1;
        }
        continue;
      }
      if (index === -1) {
        continue;
      }
      const children2 = (_c = (_b = (_a = live.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : [];
      if (children2.length > 0 && isRecord4(entry2)) {
        const capturedChildren = Array.isArray(entry2.layers) ? entry2.layers : [];
        result[index] = { ...entry2, layers: writeLayerList(capturedChildren, children2, context) };
      }
      insertAt = index + 1;
    }
    return result;
  }
  function writeClientSideLayer(live, captured, context) {
    var _a, _b;
    if (live.type === "graphics") {
      return writeGraphicsLayer(live, context);
    }
    const readOnly = readOnlyCollections.get(live);
    if (readOnly) {
      return structuredClone(
        context.mapType === "webscene" ? (_a = readOnly.sceneSource) != null ? _a : readOnly.source : readOnly.source
      );
    }
    if (!isMemoryFeatureLayer(live)) {
      return void 0;
    }
    const source = (_b = collectionSources.get(live)) != null ? _b : captured;
    return isEmbeddedFeatureCollection(source) ? writeFeatureCollectionLayer(live, source, context) : void 0;
  }
  function writeFeatureCollectionLayer(live, source, context) {
    const scene = context.mapType === "webscene";
    const own = writeLive(live, scene);
    if (!own) {
      return void 0;
    }
    const collectionLayers = Array.isArray(source.featureCollection.layers) ? source.featureCollection.layers : [];
    const writes = [
      ...own.writes,
      ...writeAgain(
        context.FeatureLayer,
        {
          ...source,
          featureCollection: {
            ...source.featureCollection,
            layers: collectionLayers.map(
              (layer) => isRecord4(layer) ? withoutFeatures(layer) : layer
            )
          }
        },
        scene
      )
    ];
    const { layerDefinition, popupInfo, ...operational } = own.written;
    const [only] = collectionLayers;
    const { featureCollection: _featureCollection, ...sourceOperational } = source;
    return {
      ...unwrittenValues(sourceOperational, writes),
      ...operational,
      featureCollection: {
        ...source.featureCollection,
        layers: collectionLayers.length === 1 && isRecord4(only) ? [
          withCollectionDisplay(
            only,
            layerDefinition,
            popupInfo,
            writes.map((write) => write.layerDefinition).filter(isRecord4)
          )
        ] : collectionLayers
      }
    };
  }
  function writeLive(live, scene) {
    var _a, _b;
    const webMap = (_a = live.write) == null ? void 0 : _a.call(live, {}, { origin: "web-map" });
    if (!isRecord4(webMap)) {
      return void 0;
    }
    const webScene = scene ? (_b = live.write) == null ? void 0 : _b.call(live, {}, { origin: "web-scene" }) : void 0;
    if (!isRecord4(webScene)) {
      return { written: webMap, writes: [webMap] };
    }
    return {
      written: {
        ...webScene,
        layerDefinition: {
          ...isRecord4(webMap.layerDefinition) ? webMap.layerDefinition : {},
          ...isRecord4(webScene.layerDefinition) ? webScene.layerDefinition : {}
        }
      },
      writes: [webMap, webScene]
    };
  }
  function writeAgain(FeatureLayer, json, scene) {
    const layer = new FeatureLayer();
    layer.read(json, { origin: "web-map" });
    if (scene) {
      layer.read(json, { origin: "web-scene" });
    }
    return [
      layer.write({}, { origin: "web-map" }),
      ...scene ? [layer.write({}, { origin: "web-scene" })] : []
    ].filter(isRecord4);
  }
  function withoutFeatures(layer) {
    return isRecord4(layer.featureSet) ? { ...layer, featureSet: { ...layer.featureSet, features: [] } } : layer;
  }
  function unwrittenValues(record, writes) {
    return Object.fromEntries(
      Object.entries(record).filter(([key]) => !writes.some((write) => key in write))
    );
  }
  function withCollectionDisplay(collectionLayer, layerDefinition, popupInfo, writtenLayerDefinitions) {
    const { layerDefinition: previous, popupInfo: _popupInfo, ...rest } = collectionLayer;
    return {
      ...rest,
      layerDefinition: {
        ...isRecord4(previous) ? unwrittenValues(previous, writtenLayerDefinitions) : {},
        ...isRecord4(layerDefinition) ? layerDefinition : {}
      },
      ...popupInfo !== void 0 ? { popupInfo } : {}
    };
  }
  function writeGraphicsLayer(layer, context) {
    var _a, _b, _c, _d, _e;
    const grouped = /* @__PURE__ */ new Map();
    for (const graphic of (_c = (_b = (_a = layer.graphics) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []) {
      const serialized = toJson(graphic);
      const liveGeometry = isRecord4(graphic) && isRecord4(graphic.geometry) ? graphic.geometry : void 0;
      const serializedGeometry = isRecord4(serialized) && isRecord4(serialized.geometry) ? serialized.geometry : void 0;
      const geometry = liveGeometry != null ? liveGeometry : serializedGeometry;
      const geometryType = typeof (geometry == null ? void 0 : geometry.type) === "string" ? geometry.type : "unknown";
      grouped.set(geometryType, [...(_d = grouped.get(geometryType)) != null ? _d : [], serialized]);
    }
    const display = new context.FeatureLayer({
      effect: layer.effect,
      blendMode: layer.blendMode,
      minScale: layer.minScale,
      maxScale: layer.maxScale
    }).write({}, { origin: context.mapType === "webscene" ? "web-scene" : "web-map" });
    const scaleRange = isRecord4(display) && isRecord4(display.layerDefinition) ? display.layerDefinition : {};
    if (grouped.size === 0) {
      grouped.set("unknown", []);
    }
    const collectionLayers = [...grouped.entries()].map(([geometryType, features]) => {
      const webMapGeometryType = toWebMapGeometryType(geometryType);
      return {
        layerDefinition: {
          name: layer.title || layer.id || "Graphics",
          ...webMapGeometryType ? { geometryType: webMapGeometryType } : {},
          ...scaleRange
        },
        featureSet: {
          ...webMapGeometryType ? { geometryType: webMapGeometryType } : {},
          features
        }
      };
    });
    return {
      id: layer.id,
      title: layer.title || layer.id,
      layerType: "ArcGISFeatureLayer",
      opacity: (_e = layer.opacity) != null ? _e : 1,
      visibility: layer.visible !== false,
      ...layer.listMode ? { listMode: layer.listMode } : {},
      ...isRecord4(display) && display.effect !== void 0 ? { effect: display.effect } : {},
      ...isRecord4(display) && display.blendMode !== void 0 ? { blendMode: display.blendMode } : {},
      featureCollection: { layers: collectionLayers },
      nova: { sourceLayerType: "graphics" }
    };
  }
  function toWebMapGeometryType(type) {
    return {
      point: "esriGeometryPoint",
      multipoint: "esriGeometryMultipoint",
      polyline: "esriGeometryPolyline",
      polygon: "esriGeometryPolygon",
      mesh: "esriGeometryMesh"
    }[type];
  }
  function readClientFeatureContent(layer) {
    var _a, _b, _c, _d;
    const candidate = layer != null ? layer : {};
    const features = (_b = (_a = candidate.source) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a);
    if (!features) {
      return null;
    }
    const objectIdField = typeof candidate.objectIdField === "string" ? candidate.objectIdField : "OBJECTID";
    return JSON.stringify({
      title: (_c = candidate.title) != null ? _c : null,
      renderer: (_d = toJson(candidate.renderer)) != null ? _d : null,
      features: features.map((feature) => {
        var _a2, _b2, _c2;
        const graphic = isRecord4(feature) ? feature : {};
        const { [objectIdField]: _objectId, ...attributes } = isRecord4(graphic.attributes) ? graphic.attributes : {};
        return {
          geometry: (_a2 = toJson(graphic.geometry)) != null ? _a2 : null,
          attributes,
          symbol: (_b2 = toJson(graphic.symbol)) != null ? _b2 : null,
          popupTemplate: (_c2 = toJson(graphic.popupTemplate)) != null ? _c2 : null
        };
      })
    });
  }
  function isClientSideLayer(layer) {
    return layer.type === "graphics" || isMemoryFeatureLayer(layer) || readOnlyCollections.has(layer);
  }
  function isMemoryFeatureLayer(layer) {
    return layer.type === "feature" && !layer.url && isRecord4(layer.source) && layer.source.type === "memory";
  }
  function toJson(value) {
    return isRecord4(value) && typeof value.toJSON === "function" ? value.toJSON() : value;
  }
  function isRecord4(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  // src/frame/immersive.ts
  function mapPanelPlacement(slot) {
    return `${slot.endsWith("right") ? "leading" : "trailing"}-${slot.startsWith("top") ? "start" : "end"}`;
  }
  async function styleExpandParts(expand) {
    var _a, _b;
    await ((_a = expand.componentOnReady) == null ? void 0 : _a.call(expand));
    const style = document.createElement("style");
    style.textContent = `.content-container {
    border-radius: calc(var(--calcite-popover-corner-radius, var(--calcite-corner-radius-round, 4px)) - 1px);
    overflow: hidden;
  }
  :host([expanded]) .action {
    --calcite-action-background-color: var(--app-open-control-fill);
    --calcite-action-background-color-hover: var(--app-open-control-hover);
    --calcite-action-background-color-press: var(--app-open-control-hover);
    --calcite-action-text-color: var(--app-open-control-text);
    --calcite-action-text-color-press: var(--app-open-control-text);
  }`;
    (_b = expand.shadowRoot) == null ? void 0 : _b.append(style);
  }
  async function roundRailAction(expand) {
    var _a, _b, _c;
    await ((_a = expand.componentOnReady) == null ? void 0 : _a.call(expand));
    (_c = (_b = expand.shadowRoot) == null ? void 0 : _b.querySelector("calcite-action")) == null ? void 0 : _c.style.setProperty("--calcite-action-corner-radius", "calc(var(--app-radius) + 1px)");
  }
  var ATTRIBUTION_HEIGHT = 16;
  var MIN_PANEL_ROOM = 160;
  var WORLD_WIDTH = 40075016686e-3;
  var SCALE_PER_RESOLUTION = 96 / 0.0254;
  var PANEL_IDS = ["app-header", "app-region-left", "app-region-right", "app-region-footer"];
  function pageLength(property, fallback) {
    const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(property));
    return Number.isNaN(value) ? fallback : value;
  }
  var floatEdge = () => pageLength("--app-float-edge", 20);
  function setUiPadding(view, padding) {
    if (!view.ui || JSON.stringify(view.ui.padding) === JSON.stringify(padding)) return;
    view.ui.padding = padding;
  }
  function installMapControlEdges(view) {
    var _a;
    if (!view) return;
    const apply = () => {
      const edge = floatEdge();
      setUiPadding(view, { top: edge, right: edge, bottom: edge + ATTRIBUTION_HEIGHT, left: edge });
    };
    apply();
    (_a = window.matchMedia) == null ? void 0 : _a.call(window, "(max-width: 900px)").addEventListener("change", apply);
  }
  function setPanelRoom(expand, top, bottom) {
    const box = expand.getBoundingClientRect();
    const room = expand.closest(".esri-ui-bottom-left, .esri-ui-bottom-right") ? box.bottom - top : bottom - box.top;
    expand.style.setProperty("--app-panel-room", `${Math.round(Math.max(room, MIN_PANEL_ROOM))}px`);
  }
  function keepPanelOnPage(expand) {
    expand.addEventListener("arcgisPropertyChange", () => {
      const edge = floatEdge();
      setPanelRoom(expand, edge, window.innerHeight - edge);
    });
  }
  function visibleRect(element2) {
    if (!element2 || element2.hidden) return null;
    const rect = element2.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 ? rect : null;
  }
  function placeScaleBar(page, edge, bottomInset) {
    const bar = document.querySelector("#app-view [data-auto-scale]");
    if (!bar) return;
    const { width, height } = bar.getBoundingClientRect();
    if (!width || !height) return;
    const obstacles = [
      ...PANEL_IDS.map((id) => document.getElementById(id)),
      ...Array.from(document.querySelectorAll("#app-view .esri-ui-corner > *")).filter(
        (component) => !component.contains(bar)
      )
    ].map(visibleRect).filter((rect) => rect !== null);
    const bottoms = [page.bottom - bottomInset, ...obstacles.map((rect) => rect.top - 4)].sort(
      (a, b) => b - a
    );
    for (const bottom of bottoms) {
      const top = bottom - height;
      if (top < page.top + edge || bottom > page.bottom - bottomInset) continue;
      const rightmost = page.right - edge - width;
      const leftmost = page.left + edge;
      const edges = obstacles.flatMap((r) => [r.left - 4 - width, r.right + 4]);
      edges.sort(
        (a, b) => Math.min(a - leftmost, rightmost - a) - Math.min(b - leftmost, rightmost - b)
      );
      for (const left of [rightmost, leftmost, ...edges]) {
        if (left < leftmost || left > rightmost) continue;
        if (obstacles.some(
          (r) => left < r.right + 4 && left + width > r.left - 4 && top < r.bottom + 4 && bottom > r.top - 4
        ))
          continue;
        bar.style.setProperty("--app-scale-left", `${left}px`);
        bar.style.setProperty("--app-scale-top", `${top}px`);
        bar.toggleAttribute("data-edge-scale", true);
        return;
      }
    }
    bar.removeAttribute("data-edge-scale");
  }
  function measure(view) {
    var _a;
    const page = (_a = document.getElementById("app-view")) == null ? void 0 : _a.getBoundingClientRect();
    if (!page || page.width === 0 || page.height === 0) return;
    const header = visibleRect(document.getElementById("app-header"));
    const footer = visibleRect(document.getElementById("app-region-footer"));
    const style = document.body.style;
    const edge = floatEdge();
    const gap = pageLength("--app-gap", 16);
    const clearBottom = edge + ATTRIBUTION_HEIGHT;
    placeScaleBar(page, edge, clearBottom);
    const top = header ? header.bottom - page.top + gap : edge;
    const bottom = footer ? page.bottom - footer.top + gap : clearBottom;
    style.setProperty("--app-immersive-top", `${top}px`);
    style.setProperty("--app-immersive-bottom", `${bottom}px`);
    document.querySelectorAll(".esri-ui-corner arcgis-expand").forEach((expand) => setPanelRoom(expand, page.top + top, page.bottom - bottom));
    if (!view) return;
    const padding = { top: 0, right: 0, bottom: 0, left: 0 };
    for (const id of PANEL_IDS) {
      const rect = visibleRect(document.getElementById(id));
      if (!rect) continue;
      const centerY = (rect.top + rect.bottom) / 2 - page.top;
      const sheet = rect.left <= page.left + edge && rect.right >= page.right - edge;
      if (id === "app-header") {
        padding.top = Math.max(padding.top, rect.bottom - page.top);
      } else if (id === "app-region-footer") {
        padding.bottom = Math.max(padding.bottom, page.bottom - rect.top);
      } else if (sheet) {
        const stacked = padding.top > 0 && rect.top - page.top <= padding.top + gap;
        if (stacked || centerY < page.height / 2)
          padding.top = Math.max(padding.top, rect.bottom - page.top);
        else padding.bottom = Math.max(padding.bottom, page.bottom - rect.top);
      } else if (id === "app-region-left") {
        padding.left = Math.max(padding.left, rect.right - page.left);
      } else {
        padding.right = Math.max(padding.right, page.right - rect.left);
      }
    }
    for (const [start2, end, size] of [
      ["left", "right", page.width],
      ["top", "bottom", page.height]
    ]) {
      const total = padding[start2] + padding[end];
      if (total > size * 0.75) {
        const factor = size * 0.75 / total;
        padding[start2] *= factor;
        padding[end] *= factor;
      }
    }
    fillWidth(view);
    setUiPadding(view, {
      top: padding.top > 0 ? gap : edge,
      right: padding.right > 0 ? gap : edge,
      bottom: padding.bottom > 0 ? gap : clearBottom,
      left: padding.left > 0 ? gap : edge
    });
    const current = view.padding;
    if (!current || ["top", "right", "bottom", "left"].some(
      (edge2) => Math.round(current[edge2]) !== Math.round(padding[edge2])
    )) {
      view.padding = padding;
    }
  }
  var authoredMinScale = /* @__PURE__ */ new WeakMap();
  function fillWidth(view) {
    var _a, _b, _c;
    const constraints = view.constraints;
    if (view.type !== "2d" || !((_a = view.spatialReference) == null ? void 0 : _a.isWebMercator) || !constraints || !view.width)
      return;
    if (!authoredMinScale.has(view)) authoredMinScale.set(view, (_b = constraints.minScale) != null ? _b : 0);
    const authored = authoredMinScale.get(view);
    const world = WORLD_WIDTH / view.width * SCALE_PER_RESOLUTION;
    const minScale = authored > 0 ? Math.min(authored, world) : world;
    if (Math.round((_c = constraints.minScale) != null ? _c : 0) !== Math.round(minScale))
      constraints.minScale = minScale;
  }
  function installImmersiveLayout(view) {
    var _a, _b;
    (_b = (_a = view == null ? void 0 : view.ui) == null ? void 0 : _a.move) == null ? void 0 : _b.call(_a, "zoom", { position: "top-right", index: 0 });
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measure(view);
      });
    };
    const observer = new ResizeObserver(schedule);
    for (const id of ["app-view", ...PANEL_IDS]) {
      const element2 = document.getElementById(id);
      if (element2) observer.observe(element2);
    }
    const visibility = new MutationObserver(schedule);
    for (const id of PANEL_IDS) {
      const element2 = document.getElementById(id);
      if (element2)
        visibility.observe(element2, {
          attributes: true,
          attributeFilter: ["hidden", "data-floating-position", "data-floating-alignment"]
        });
    }
    const controls = new MutationObserver(schedule);
    const page = document.getElementById("app-view");
    if (page) controls.observe(page, { childList: true, subtree: true });
    schedule();
    return () => {
      observer.disconnect();
      visibility.disconnect();
      controls.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }

  // src/frame/layout-geometry.ts
  var TOLERANCE = 1;
  function overlap(a, b) {
    const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return width > TOLERANCE && height > TOLERANCE ? { width, height } : void 0;
  }
  function isDrawn(node) {
    const { width, height } = node.getBoundingClientRect();
    return !node.hidden && width > 0 && height > 0;
  }
  function reviewPageFit() {
    const problems = [];
    const { innerWidth, innerHeight } = window;
    if (innerWidth === 0 || innerHeight === 0) return problems;
    const pageWidth = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
    if (pageWidth - innerWidth > TOLERANCE) {
      problems.push(
        `The page is ${Math.ceil(pageWidth - innerWidth)}px wider than its ${innerWidth}px window. Find the content with a fixed width and let it wrap or scroll inside its own mount.`
      );
    }
    const map = document.getElementById("app-view");
    if (map && !map.hidden && (map.clientWidth === 0 || map.clientHeight === 0)) {
      problems.push(
        "The map has no visible area. Remove the style or fixed size that collapses it, so the panels leave it room."
      );
    }
    const surfaces = [
      ...document.querySelectorAll(".app-header, .app-region:not(.app-region-header)")
    ].filter(isDrawn).map((node) => ({
      id: node.dataset.region ? `${node.dataset.region} region` : "header",
      rect: node.getBoundingClientRect()
    }));
    const scrolls = [document.documentElement, document.body].every(
      (node) => !/hidden|clip/u.test(getComputedStyle(node).overflowY)
    );
    for (let i = 0; i < surfaces.length; i++) {
      const a = surfaces[i];
      const past = Math.max(
        -a.rect.left,
        a.rect.right - innerWidth,
        scrolls ? 0 : -a.rect.top,
        scrolls ? 0 : a.rect.bottom - innerHeight
      );
      if (past > TOLERANCE) {
        problems.push(
          `The ${a.id} reaches ${Math.ceil(past)}px past the window's edge, so part of it cannot be seen. Remove the style or fixed size that moves it.`
        );
      }
      for (let j = i + 1; j < surfaces.length; j++) {
        const b = surfaces[j];
        const shared = overlap(a.rect, b.rect);
        if (shared) {
          problems.push(
            `The ${a.id} and the ${b.id} overlap by ${Math.ceil(shared.width)} x ${Math.ceil(shared.height)}px, so one hides the other. Shorten their content, or remove a style that places them.`
          );
        }
      }
    }
    return problems;
  }
  function mountOverflow(block, mount) {
    const edge = block.getBoundingClientRect();
    let excess = 0;
    for (const node of mount.querySelectorAll("*")) {
      const rect = node.getBoundingClientRect();
      const past = rect.width > 0 ? Math.max(edge.left - rect.left, rect.right - edge.right) : 0;
      if (past <= Math.max(excess, TOLERANCE)) continue;
      let contained = false;
      for (let at = node.parentElement; at && at !== block; at = at.parentElement) {
        contained || (contained = at.localName.includes("-") || getComputedStyle(at).overflowX !== "visible");
      }
      if (!contained) excess = past;
    }
    return excess;
  }
  function titleTextHeight(title) {
    if (title.scrollHeight - title.clientHeight <= TOLERANCE) return title.scrollHeight;
    const lineHeight = Number.parseFloat(getComputedStyle(title).lineHeight);
    const range = document.createRange();
    range.selectNodeContents(title);
    const tops = [...range.getClientRects()].map((rect) => rect.top);
    return tops.length > 0 && Number.isFinite(lineHeight) ? Math.round(Math.max(...tops) - Math.min(...tops) + lineHeight) : title.scrollHeight;
  }
  function reviewBlockFit() {
    var _a;
    const problems = [];
    for (const block of document.querySelectorAll(".app-block")) {
      const mount = block.querySelector("[data-app-mount]");
      const id = (_a = block.dataset.blockId) != null ? _a : mount == null ? void 0 : mount.dataset.blockId;
      if (!id || !isDrawn(block)) continue;
      const excess = mount ? mountOverflow(block, mount) : 0;
      if (excess > 0) {
        problems.push(
          `Block "${id}" draws content ${Math.ceil(excess)}px past its edge, so it is cut off or spills over its neighbors. Let the content wrap, or scroll inside its mount.`
        );
      }
      const title = block.querySelector(".app-block-title-text");
      if (title) {
        const [shown, full] = title.scrollWidth - title.clientWidth > TOLERANCE ? [title.clientWidth, title.scrollWidth] : [title.clientHeight, titleTextHeight(title)];
        if (full - shown > TOLERANCE) {
          problems.push(
            `The title of block "${id}" is cut off, with ${shown}px of its ${full}px showing. Unless the user chose these words, shorten it.`
          );
        }
      }
    }
    return problems;
  }
  function reviewAppLayoutGeometry() {
    const problems = [];
    const header = document.getElementById("app-region-header");
    if (header && !header.hidden && header.getBoundingClientRect().height > 0) {
      const excess = header.scrollHeight - header.clientHeight;
      if (header.clientHeight > 0 && excess > TOLERANCE) {
        problems.push(
          `Header content exceeds its ${header.clientHeight}px region by ${Math.ceil(excess)}px. Keep the requested measures and move substantial charts into body panels instead of enlarging the title strip.`
        );
      }
    }
    for (const container of document.querySelectorAll(".app-region-body, .app-page-grid")) {
      const boxes = [...container.children].filter((node) => node instanceof HTMLElement && !node.hidden).map((node) => {
        var _a;
        return {
          id: node.dataset.blockId || ((_a = node.querySelector("[data-block-id]")) == null ? void 0 : _a.dataset.blockId) || node.id || node.tagName.toLowerCase(),
          rect: node.getBoundingClientRect()
        };
      }).filter(({ rect }) => rect.width > 0 && rect.height > 0);
      for (let i = 0; i < boxes.length; i++) {
        const a = boxes[i];
        for (let j = i + 1; j < boxes.length; j++) {
          const b = boxes[j];
          const shared = overlap(a.rect, b.rect);
          if (shared) {
            problems.push(
              `Layout items "${a.id}" and "${b.id}" overlap by ${Math.ceil(shared.width)} x ${Math.ceil(shared.height)}px. Repair their flow or sizing without removing content.`
            );
          }
        }
      }
    }
    return [...problems, ...reviewPageFit(), ...reviewBlockFit()];
  }

  // src/frame/pointer-focus.ts
  function hideFocusRingForPointer(control) {
    control.addEventListener("pointerdown", suppressFocusRing, true);
  }
  function suppressFocusRing() {
    const root = document.documentElement;
    if (root.hasAttribute("data-pointer-focus")) return;
    root.setAttribute("data-pointer-focus", "");
    document.addEventListener("keydown", restoreFocusRing, true);
    window.addEventListener("blur", restoreFocusRing);
  }
  function restoreFocusRing() {
    document.documentElement.removeAttribute("data-pointer-focus");
    document.removeEventListener("keydown", restoreFocusRing, true);
    window.removeEventListener("blur", restoreFocusRing);
  }

  // src/frame/places.ts
  var TOUR_DWELL_MS = 3500;
  var FLIGHT_MS = 1200;
  function savedPlaces(map, limit) {
    var _a, _b, _c, _d, _e, _f, _g;
    const saved = map;
    const slides = ((_d = (_c = (_b = (_a = saved.presentation) == null ? void 0 : _a.slides) == null ? void 0 : _b.toArray) == null ? void 0 : _c.call(_b)) != null ? _d : []).map((slide, index) => {
      var _a2, _b2;
      return {
        key: `slide-${index}`,
        title: ((_b2 = (_a2 = slide.title) == null ? void 0 : _a2.text) == null ? void 0 : _b2.trim()) || `${index + 1}`,
        target: slide.viewpoint
      };
    });
    const bookmarks = ((_g = (_f = (_e = saved.bookmarks) == null ? void 0 : _e.toArray) == null ? void 0 : _f.call(_e)) != null ? _g : []).map((bookmark, index) => {
      var _a2;
      return {
        key: `bookmark-${index}`,
        title: ((_a2 = bookmark.name) == null ? void 0 : _a2.trim()) || `${index + 1}`,
        target: bookmark.viewpoint
      };
    });
    return (slides.length > 0 ? slides : bookmarks).filter((place) => place.target !== void 0 && place.target !== null).slice(0, limit);
  }
  function reducedMotion() {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  var POINT_SCALE = 25e4;
  async function flyTo(view, target, signal) {
    var _a;
    const point = (target == null ? void 0 : target.type) === "point";
    const scale = typeof view.scale === "number" ? Math.min(view.scale, POINT_SCALE) : POINT_SCALE;
    const animate = !reducedMotion();
    await ((_a = view.goTo) == null ? void 0 : _a.call(view, point ? { target, scale } : target, {
      animate,
      ...animate ? { duration: FLIGHT_MS } : {},
      ...signal ? { signal } : {}
    }));
  }
  var INTERRUPTED_FLIGHT = /* @__PURE__ */ new Set([
    "AbortError",
    "view:goto-interrupted",
    "view:animation-stopped"
  ]);
  function interruptedFlight(error) {
    const name = error == null ? void 0 : error.name;
    return typeof name === "string" && INTERRUPTED_FLIGHT.has(name);
  }
  function paintPlaces(slot, label, places, go) {
    const list = document.createElement("calcite-list");
    list.className = "app-places";
    list.setAttribute("label", label);
    list.setAttribute("selection-mode", "single-persist");
    list.setAttribute("selection-appearance", "highlight");
    hideFocusRingForPointer(list);
    const items = /* @__PURE__ */ new Map();
    let touring = false;
    let tourRun = 0;
    const choose = async (place) => {
      items.forEach((item, key) => {
        item.selected = key === place.key;
        item.toggleAttribute("selected", key === place.key);
      });
      await go(place);
    };
    for (const place of places) {
      const item = document.createElement("calcite-list-item");
      item.value = place.key;
      item.setAttribute("value", place.key);
      item.setAttribute("label", place.title);
      if (place.subtitle) item.setAttribute("description", place.subtitle);
      item.addEventListener("calciteListItemSelect", () => {
        stopTour();
        void choose(place);
      });
      items.set(place.key, item);
      list.appendChild(item);
    }
    const tour = document.createElement("calcite-button");
    tour.className = "app-places-tour";
    tour.setAttribute("appearance", "outline-fill");
    tour.setAttribute("kind", "neutral");
    tour.setAttribute("scale", "s");
    tour.setAttribute("width", "full");
    const showTour = () => {
      tour.setAttribute("icon-start", touring ? "pause" : "play");
      tour.textContent = runtimeText(touring ? "stopTour" : "tourPlaces");
    };
    const stopTour = () => {
      touring = false;
      tourRun += 1;
      showTour();
    };
    const runTour = async () => {
      const run = ++tourRun;
      touring = true;
      showTour();
      try {
        for (let index = 0; touring && run === tourRun && list.isConnected; index += 1) {
          await choose(places[index % places.length]);
          await new Promise((resolve) => setTimeout(resolve, TOUR_DWELL_MS));
        }
      } finally {
        if (run === tourRun) stopTour();
      }
    };
    tour.addEventListener("click", () => {
      if (touring) stopTour();
      else
        void runTour().catch((error) => {
          if (!interruptedFlight(error)) reportError("places-tour", error);
        });
    });
    showTour();
    slot.replaceChildren(...places.length > 1 ? [tour] : [], list);
  }

  // src/frame/selectors.ts
  var ALL = "\0all";
  function paintChips(slot, label, options, onChange) {
    const group = document.createElement("calcite-chip-group");
    group.className = "app-selector-chips";
    group.setAttribute("label", label);
    group.setAttribute("selection-mode", "multiple");
    group.setAttribute("scale", "s");
    for (const option of options) {
      const chip = document.createElement("calcite-chip");
      chip.setAttribute("label", option.label);
      chip.setAttribute("kind", "neutral");
      chip.setAttribute("appearance", "outline-fill");
      chip.setAttribute("scale", "s");
      chip.value = option.key;
      chip.setAttribute("data-key", option.key);
      chip.textContent = option.label;
      group.appendChild(chip);
    }
    group.addEventListener("calciteChipGroupSelect", () => {
      var _a;
      onChange(((_a = group.selectedItems) != null ? _a : []).map((chip) => String(chip.value)));
    });
    slot.replaceChildren(group);
  }
  function paintDropdown(slot, label, options, onChange) {
    const select = document.createElement("calcite-select");
    select.className = "app-selector-select";
    select.setAttribute("label", label);
    select.setAttribute("scale", "s");
    const all = document.createElement("calcite-option");
    all.value = ALL;
    all.setAttribute("value", ALL);
    all.textContent = runtimeText("all");
    select.appendChild(all);
    for (const option of options) {
      const node = document.createElement("calcite-option");
      node.value = option.key;
      node.setAttribute("value", option.key);
      node.textContent = option.label;
      select.appendChild(node);
    }
    select.addEventListener("calciteSelectChange", () => {
      var _a;
      const value = (_a = select.value) != null ? _a : ALL;
      onChange(value === ALL ? [] : [value]);
    });
    slot.replaceChildren(select);
  }
  var STEP_INTERVAL_MS = 2500;
  function paintSteps(slot, label, options, onChange) {
    const row = document.createElement("div");
    row.className = "app-selector-steps";
    const control = document.createElement("calcite-segmented-control");
    control.setAttribute("aria-label", label);
    control.setAttribute("scale", "s");
    control.setAttribute("width", "full");
    const items = /* @__PURE__ */ new Map();
    for (const option of [{ key: ALL, label: runtimeText("all") }, ...options]) {
      const item = document.createElement("calcite-segmented-control-item");
      item.value = option.key;
      item.setAttribute("value", option.key);
      item.textContent = option.label;
      if (option.key === ALL) item.setAttribute("checked", "");
      items.set(option.key, item);
      control.appendChild(item);
    }
    const play = document.createElement("calcite-action");
    play.setAttribute("scale", "s");
    let timer;
    let current = ALL;
    const select = (key) => {
      current = key;
      items.forEach((item, itemKey) => {
        item.checked = itemKey === key;
        item.toggleAttribute("checked", itemKey === key);
      });
      onChange(key === ALL ? [] : [key]);
    };
    const setPlaying = (playing) => {
      if (timer) clearInterval(timer);
      timer = void 0;
      play.setAttribute("icon", playing ? "pause" : "play");
      play.setAttribute("text", runtimeText(playing ? "pauseSteps" : "playSteps"));
      play.toggleAttribute("active", playing);
      if (!playing) return;
      const advance = () => {
        if (!row.isConnected) {
          setPlaying(false);
          return;
        }
        const index = options.findIndex((option) => option.key === current);
        select(options[(index + 1) % options.length].key);
      };
      advance();
      timer = setInterval(advance, STEP_INTERVAL_MS);
    };
    control.addEventListener("calciteSegmentedControlChange", () => {
      var _a;
      setPlaying(false);
      select((_a = control.value) != null ? _a : ALL);
    });
    play.addEventListener("click", () => setPlaying(timer === void 0 && options.length > 0));
    setPlaying(false);
    row.append(play, control);
    slot.replaceChildren(row);
  }
  function paintRange(slot, label, range, onChange) {
    const slider = document.createElement("calcite-slider");
    slider.className = "app-selector-range";
    slider.setAttribute("min-label", runtimeText("rangeMinimum", { label }));
    slider.setAttribute("max-label", runtimeText("rangeMaximum", { label }));
    slider.setAttribute("label-handles", "");
    slider.setAttribute("scale", "s");
    const step = niceStep(range.max - range.min);
    slider.min = range.min;
    slider.max = range.max;
    slider.step = step;
    slider.minValue = range.min;
    slider.maxValue = range.max;
    slider.labelFormatter = (value) => formatNumber(value);
    slider.addEventListener("calciteSliderChange", () => {
      const min = Number(slider.minValue);
      const max = Number(slider.maxValue);
      onChange(min <= range.min && max >= range.max ? void 0 : { min, max });
    });
    slot.replaceChildren(slider);
  }
  function niceStep(span) {
    if (!(span > 0)) {
      return 1;
    }
    const raw = span / 100;
    const magnitude = 10 ** Math.floor(Math.log10(raw));
    const normalized = raw / magnitude;
    return (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude;
  }

  // src/frame/live-blocks.ts
  var POLL_INTERVAL_MS = 6e4;
  var CHIP_LIMIT = 6;
  function isBoundBlock(block) {
    return block.type === "kpi" || block.type === "stat" || block.type === "list" || block.type === "table" || block.type === "chart" || block.type === "trend";
  }
  var AppLiveBlockController = class {
    constructor(resources, importModule, reportError2 = () => void 0, reportWatcherError = () => void 0, selectFeature = async () => void 0, selectionGeneration = () => 0) {
      __publicField(this, "resources", resources);
      __publicField(this, "importModule", importModule);
      __publicField(this, "reportError", reportError2);
      __publicField(this, "reportWatcherError", reportWatcherError);
      __publicField(this, "selectFeature", selectFeature);
      __publicField(this, "selectionGeneration", selectionGeneration);
      __publicField(this, "entries", /* @__PURE__ */ new Map());
      __publicField(this, "selectors", /* @__PURE__ */ new Map());
      __publicField(this, "places", /* @__PURE__ */ new Map());
      /** layerId → owner block id → the clause that owner applies. */
      __publicField(this, "filters", /* @__PURE__ */ new Map());
      __publicField(this, "chartSelections", /* @__PURE__ */ new Map());
      /** Selector block id → the values it has chosen on a field, for the charts grouped by that field. */
      __publicField(this, "selectorChoices", /* @__PURE__ */ new Map());
      /** Layers whose view currently carries a filter set here, so teardown can lift it. */
      __publicField(this, "filteredLayerIds", /* @__PURE__ */ new Set());
      /** What the App has selected, whoever selected it; the rows on that layer show it. */
      __publicField(this, "selection", null);
      __publicField(this, "rowFlight", null);
      __publicField(this, "stationaryHandle", null);
      __publicField(this, "pollTimer", null);
      __publicField(this, "bindingGeneration", 0);
      __publicField(this, "viewWatcherState", "not-needed");
      __publicField(this, "viewWatcherError");
    }
    /**
     * Rebinds every bound block currently in the document.
     *
     * Called after the regions are rendered and after a region edit that redraws a
     * whole region, because that replaces its children: the previous entries point
     * at nodes that are no longer in the document. Filters go with them, since the
     * controls that set them were just redrawn unselected. An edit that replaces
     * only some blocks goes through `rebind` instead.
     */
    async bind(blocks) {
      this.teardown();
      const bindingGeneration = this.bindingGeneration;
      for (const block of blocks) {
        this.track(block);
      }
      if (this.entries.size === 0 && this.selectors.size === 0 && this.places.size === 0) {
        return;
      }
      await Promise.all([
        this.refresh(),
        ...[...this.selectors.values()].map(
          async (entry2) => await this.loadSelector(entry2, bindingGeneration)
        ),
        ...[...this.places.values()].map(
          async (entry2) => await this.loadPlaces(entry2, bindingGeneration)
        )
      ]);
      this.startWatching(bindingGeneration);
    }
    /**
     * Rebinds replaced blocks and drops removed bindings. Every other block keeps its entry,
     * and the view watcher, the poll and the filters the reader set all stay. A replaced block that
     * owned a filter drops it, because its control was just redrawn unselected; what reads that
     * layer is redrawn without it.
     */
    async rebind(blocks, removedIds = []) {
      const bindingGeneration = this.bindingGeneration;
      const unfiltered = /* @__PURE__ */ new Set();
      for (const id of [...blocks.map((block) => block.id), ...removedIds]) {
        const entry2 = this.entries.get(id);
        if (entry2) entry2.generation += 1;
        this.entries.delete(id);
        this.selectors.delete(id);
        this.places.delete(id);
        this.chartSelections.delete(id);
        this.selectorChoices.delete(id);
        for (const [layerId, owners] of this.filters) {
          if (owners.delete(id)) {
            unfiltered.add(layerId);
            if (owners.size === 0) {
              this.filters.delete(layerId);
            }
          }
        }
      }
      const tracked = blocks.filter((block) => this.track(block));
      await Promise.all([
        ...tracked.map(async (block) => {
          const entry2 = this.entries.get(block.id);
          const selector = this.selectors.get(block.id);
          const places = this.places.get(block.id);
          if (entry2) {
            await this.recompute(entry2);
          } else if (selector) {
            await this.loadSelector(selector, bindingGeneration);
          } else if (places) {
            await this.loadPlaces(places, bindingGeneration);
          }
        }),
        ...[...unfiltered].map(async (layerId) => await this.applyViewFilter(layerId)),
        ...[...this.entries.values()].filter(
          (entry2) => unfiltered.has(entry2.block.source.layerId) && !tracked.some((block) => block.id === entry2.block.id)
        ).map(async (entry2) => await this.recompute(entry2)),
        ...[...this.places.values()].filter(
          (entry2) => entry2.block.source && unfiltered.has(entry2.block.source.layerId) && !tracked.some((block) => block.id === entry2.block.id)
        ).map(async (entry2) => await this.loadPlaces(entry2, bindingGeneration))
      ]);
      this.startWatching(bindingGeneration);
    }
    /**
     * Starts the view watcher and the poll for the binding that is still current. A binding a newer
     * `bind` replaced while it was querying starts neither: its watcher would mark the newer
     * binding's watcher as loading and then give up, leaving view blocks with none.
     */
    startWatching(bindingGeneration) {
      if (bindingGeneration !== this.bindingGeneration) {
        return;
      }
      this.watchView(bindingGeneration);
      this.startPolling();
    }
    /**
     * Catches up with layers a behavior just added, typically ones it rebuilt under the same id on a
     * reinstall. A new layer has a new view, which carries none of the reader's filters, so they are
     * applied again and what reads those layers is redrawn. Selectors keep their choice, which is
     * what the reapplied filter matches. The ids are top-level layers, and a block can read a layer
     * inside one of them, so a layer counts as added when it or a group holding it was.
     */
    async layersAdded(layerIds) {
      const added = new Set(layerIds);
      const rebuilt = (layerId) => {
        let layer = this.findLayer(layerId);
        while (layer) {
          if (layer.id && added.has(layer.id)) {
            return true;
          }
          layer = layer.parent;
        }
        return false;
      };
      await Promise.all([
        ...[...this.filters.keys()].filter(rebuilt).map(async (layerId) => await this.applyViewFilter(layerId)),
        ...[...this.entries.values()].filter((entry2) => rebuilt(entry2.block.source.layerId)).map(async (entry2) => await this.recompute(entry2)),
        ...[...this.places.values()].filter((entry2) => entry2.block.source && rebuilt(entry2.block.source.layerId)).map(async (entry2) => await this.loadPlaces(entry2, this.bindingGeneration))
      ]);
    }
    /** Starts tracking a bound block or selector that is in the document; says whether it did. */
    track(block) {
      var _a;
      if (!isBoundBlock(block) && block.type !== "selector" && block.type !== "places") {
        return false;
      }
      const slot = document.querySelector(`[data-live-block="${cssEscape2(block.id)}"]`);
      const status = (_a = slot == null ? void 0 : slot.parentElement) == null ? void 0 : _a.querySelector(`.${LIVE_STATUS_CLASS}`);
      if (!slot || !status || !slot.classList.contains(LIVE_SLOT_CLASS)) {
        return false;
      }
      if (block.type === "selector") {
        this.selectors.set(block.id, { block, slot, status, state: "pending" });
      } else if (block.type === "places") {
        this.places.set(block.id, { block, slot, status, state: "pending" });
      } else {
        this.entries.set(block.id, { block, slot, status, generation: 0, painted: false });
      }
      return true;
    }
    teardown() {
      var _a, _b;
      this.bindingGeneration += 1;
      (_b = (_a = this.stationaryHandle) == null ? void 0 : _a.remove) == null ? void 0 : _b.call(_a);
      this.stationaryHandle = null;
      if (this.pollTimer) {
        clearInterval(this.pollTimer);
        this.pollTimer = null;
      }
      this.entries.clear();
      this.selectors.clear();
      this.places.clear();
      this.filters.clear();
      this.chartSelections.clear();
      this.selectorChoices.clear();
      for (const layerId of this.filteredLayerIds) {
        void this.applyViewFilter(layerId);
      }
      this.viewWatcherState = "not-needed";
      this.viewWatcherError = void 0;
    }
    /** The layers a list or table reads, whose features a map click also marks as rows. */
    rowLayerIds() {
      return new Set(
        [...this.entries.values()].filter((entry2) => isRowBlock(entry2.block)).map((entry2) => entry2.block.source.layerId)
      );
    }
    /** Whether a row can be showing the current selection, so a click on nothing should clear it. */
    showsSelection() {
      return this.selection !== null && this.rowLayerIds().has(this.selection.layerId);
    }
    /** Marks the rows of the selected features; a row beyond a list's limit has nothing to mark. */
    showSelection(layerId, ids) {
      var _a;
      this.selection = ids.length > 0 ? { layerId, ids: new Set(ids) } : null;
      for (const entry2 of this.entries.values()) {
        if (!isRowBlock(entry2.block)) continue;
        const row = this.markEntryRows(entry2);
        if (!document.body.classList.contains("app-page-layout")) {
          (_a = row == null ? void 0 : row.scrollIntoView) == null ? void 0 : _a.call(row, { block: "nearest" });
        }
      }
    }
    markEntryRows(entry2) {
      const { selection } = this;
      return markRows(
        entry2.slot,
        (selection == null ? void 0 : selection.layerId) === entry2.block.source.layerId ? selection.ids : /* @__PURE__ */ new Set()
      );
    }
    /**
     * A row with its feature already selected clears it; any other selects its feature and brings it
     * into view. A feature already on screen stays put: moving the view would change every block that
     * reads the view, including the list the reader is picking from.
     */
    async chooseRow(entry2, layer, idField, key) {
      var _a, _b;
      const { layerId } = entry2.block.source;
      const selected = () => {
        var _a2;
        return ((_a2 = this.selection) == null ? void 0 : _a2.layerId) === layerId && this.selection.ids.has(key);
      };
      try {
        if (selected()) {
          await this.selectFeature(layerId);
          return;
        }
        const selecting = this.selectFeature(layerId, key);
        const generation = this.selectionGeneration();
        const latest = () => generation === this.selectionGeneration();
        await selecting;
        if (!latest()) return;
        const query = layer.createQuery();
        query.objectIds = [Number(key)];
        query.outFields = [idField];
        query.returnGeometry = true;
        query.outSpatialReference = this.resources.view.spatialReference;
        const result = await layer.queryFeatures(query);
        const geometry = (_b = (_a = result.features) == null ? void 0 : _a[0]) == null ? void 0 : _b.geometry;
        if (geometry && latest() && !withinView(this.resources.view, geometry)) {
          const flight = new AbortController();
          this.rowFlight = flight;
          await flyTo(this.resources.view, geometry, flight.signal);
        }
      } catch (error) {
        if (!interruptedFlight(error)) this.reportError(entry2.block.id, error);
      }
    }
    /**
     * Stops a row's flight when a later selection or click starts. A later pick already on screen
     * starts no flight of its own, so the earlier one would carry the view away from it.
     */
    cancelRowFlight() {
      var _a;
      (_a = this.rowFlight) == null ? void 0 : _a.abort();
      this.rowFlight = null;
    }
    /** How each painted row names its feature, on a layer whose rows can be picked. */
    rowChoice(entry2, layer, idField, rows2) {
      if (!idField) return void 0;
      return {
        keys: rows2.map((row) => row[idField] === void 0 ? void 0 : String(row[idField])),
        onChoose: (key) => void this.chooseRow(entry2, layer, idField, key)
      };
    }
    /** Ids of the blocks currently bound, so `inspect_app` can report them. */
    diagnostics() {
      const bound = [...this.entries.values()].map((entry2) => {
        var _a;
        return {
          id: entry2.block.id,
          layerId: entry2.block.source.layerId,
          scope: entry2.block.source.scope,
          state: (_a = entry2.slot.getAttribute("data-state")) != null ? _a : "pending",
          ...entry2.lastReadAt ? { lastReadAt: entry2.lastReadAt } : {},
          ...entry2.block.source.scope === "view" ? {
            viewWatcher: this.viewWatcherState,
            ...this.viewWatcherError ? { watcherError: this.viewWatcherError } : {}
          } : {},
          ...entry2.status.getAttribute("data-error") ? { error: entry2.status.getAttribute("data-error") } : {}
        };
      });
      const selectors = [...this.selectors.values()].map((entry2) => ({
        id: entry2.block.id,
        layerId: entry2.block.source.layerId,
        scope: "layer",
        state: entry2.state,
        ...entry2.error ? { error: entry2.error } : {}
      }));
      const places = [...this.places.values()].map((entry2) => {
        var _a, _b;
        return {
          id: entry2.block.id,
          // A places block without a source reads the map's saved views, not a layer.
          layerId: (_b = (_a = entry2.block.source) == null ? void 0 : _a.layerId) != null ? _b : "map",
          scope: "layer",
          state: entry2.state,
          ...entry2.error ? { error: entry2.error } : {}
        };
      });
      return [...bound, ...selectors, ...places];
    }
    /**
     * What the given blocks show that may tell the reader nothing, found from what they actually read:
     * a figure equal to another on the same layer and scope, a chart with one group, a selector with one
     * value. Only what the data says can show this, so it is reported after the first read, and not
     * while a reader's filter is what narrowed them. Two scopes can agree at the opening extent and part
     * later, and figures on different layers measure different things. Equal figures on one layer can
     * still be two measures, so the note asks for a check rather than saying one should go.
     */
    readsNothing(blockIds) {
      var _a;
      const problems = [];
      const figures = /* @__PURE__ */ new Map();
      for (const entry2 of this.entries.values()) {
        const { block, reading } = entry2;
        const quiet = entry2.painted && !this.blockFilterWhere(block);
        if (!quiet || typeof reading !== "number") continue;
        if (block.type === "kpi" || block.type === "stat") {
          if (reading === 0) continue;
          const key = JSON.stringify([block.source.layerId, block.source.scope, reading]);
          figures.set(key, [...(_a = figures.get(key)) != null ? _a : [], block.id]);
        } else if (block.type === "chart" && blockIds.has(block.id) && reading === 1) {
          problems.push(
            `Chart "${block.id}" has one group, so it shows no comparison. Use a field that differs or a figure instead.`
          );
        }
      }
      for (const [key, ids] of figures) {
        const reading = JSON.parse(key)[2];
        if (ids.length > 1 && ids.some((id) => blockIds.has(id))) {
          problems.push(
            `Blocks ${ids.map((id) => `"${id}"`).join(" and ")} on one layer read the same value (${reading}). Check that each measures what its title says; if they are one measure, keep one.`
          );
        }
      }
      for (const entry2 of this.selectors.values()) {
        if (blockIds.has(entry2.block.id) && entry2.optionCount === 1) {
          problems.push(
            `Selector "${entry2.block.id}" has one value, so there is nothing to choose. Use a field that differs or remove it.`
          );
        }
      }
      return problems;
    }
    /** The filters the reader has set, so an inspection can tell a filtered number from a wrong one. */
    activeFilters() {
      return [...this.filters.entries()].flatMap(
        ([layerId, owners]) => [...owners.entries()].map(([ownerId, where]) => ({ layerId, ownerId, where }))
      );
    }
    async refresh(onlyViewScoped = false) {
      const due = [...this.entries.values()].filter(
        (entry2) => !onlyViewScoped || entry2.block.source.scope === "view"
      );
      await Promise.all(due.map(async (entry2) => await this.recompute(entry2)));
    }
    /** Sets or clears one owner's clause on a layer, then redraws what reads that layer. */
    async setFilter(layerId, ownerId, where) {
      var _a;
      const owners = (_a = this.filters.get(layerId)) != null ? _a : /* @__PURE__ */ new Map();
      if (where) {
        owners.set(ownerId, where);
      } else {
        owners.delete(ownerId);
      }
      if (owners.size > 0) {
        this.filters.set(layerId, owners);
      } else {
        this.filters.delete(layerId);
      }
      await Promise.all([
        this.applyViewFilter(layerId),
        ...[...this.entries.values()].filter((entry2) => entry2.block.source.layerId === layerId).map(async (entry2) => await this.recompute(entry2)),
        ...[...this.places.values()].filter((entry2) => {
          var _a2;
          return ((_a2 = entry2.block.source) == null ? void 0 : _a2.layerId) === layerId;
        }).map(async (entry2) => await this.loadPlaces(entry2, this.bindingGeneration))
      ]);
    }
    /** Every clause on the layer: what its view draws. */
    filterWhere(layerId) {
      var _a, _b;
      return combineWhere(...(_b = (_a = this.filters.get(layerId)) == null ? void 0 : _a.values()) != null ? _b : []);
    }
    /** What a block reads: every clause but its own and, for a chart, those on its own groups. */
    blockFilterWhere(block) {
      const owners = this.filters.get(block.source.layerId);
      if (!owners) {
        return void 0;
      }
      const groupBy = block.type === "chart" ? block.groupBy : void 0;
      return combineWhere(
        ...[...owners.entries()].filter(
          ([ownerId]) => {
            var _a;
            return ownerId !== block.id && (!groupBy || ((_a = this.selectorChoices.get(ownerId)) == null ? void 0 : _a.field) !== groupBy);
          }
        ).map(([, where]) => where)
      );
    }
    effectiveSource(entry2) {
      const where = combineWhere(entry2.block.source.where, this.blockFilterWhere(entry2.block));
      return { ...entry2.block.source, ...where ? { where } : {} };
    }
    /**
     * Records what a selector chose. A click on a chart grouped by the same field goes: the two clauses
     * could only both hold for the same value, and the latest choice is the one the reader means. A
     * range holds its field with no value to mark.
     */
    recordSelectorChoice(block, field, choice) {
      var _a;
      const { layerId } = block.source;
      if (choice) {
        this.selectorChoices.set(block.id, { layerId, field, ...choice });
      } else {
        this.selectorChoices.delete(block.id);
      }
      for (const { block: other } of this.entries.values()) {
        if (other.type === "chart" && other.source.layerId === layerId && other.groupBy === field) {
          this.chartSelections.delete(other.id);
          (_a = this.filters.get(layerId)) == null ? void 0 : _a.delete(other.id);
        }
      }
    }
    /**
     * Draws only the matching features of a filtered layer.
     *
     * A layer view filter is display state of this view alone: the layer's definition expression, its
     * saved document and every other reader of the layer are untouched, which is what keeps a
     * reader's click from being written into the map.
     */
    async applyViewFilter(layerId) {
      var _a, _b;
      const where = this.filterWhere(layerId);
      try {
        const layer = this.resolveLayer(layerId);
        const layerView = await ((_b = (_a = this.resources.view).whenLayerView) == null ? void 0 : _b.call(_a, layer));
        if (!layerView) {
          return;
        }
        layerView.filter = where ? { where } : null;
        if (where) {
          this.filteredLayerIds.add(layerId);
        } else {
          this.filteredLayerIds.delete(layerId);
        }
      } catch (error) {
        this.reportError(`filter:${layerId}`, error);
      }
    }
    async recompute(entry2) {
      const generation = entry2.generation + 1;
      entry2.generation = generation;
      try {
        const layer = this.resolveLayer(entry2.block.source.layerId);
        await this.paint(entry2, layer, generation);
        if (entry2.generation !== generation) {
          return;
        }
        entry2.painted = true;
        entry2.lastReadAt = (/* @__PURE__ */ new Date()).toISOString();
        entry2.slot.setAttribute("data-state", "live");
        entry2.slot.toggleAttribute("data-filtered", Boolean(this.blockFilterWhere(entry2.block)));
        entry2.status.removeAttribute("data-error");
        entry2.status.textContent = runtimeText("readAt", { time: (/* @__PURE__ */ new Date()).toLocaleTimeString() });
      } catch (error) {
        if (entry2.generation !== generation) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        entry2.slot.setAttribute("data-state", entry2.painted ? "stale" : "unavailable");
        entry2.status.setAttribute("data-error", message);
        entry2.status.textContent = runtimeText(entry2.painted ? "staleError" : "unavailableError", {
          message
        });
        this.reportError(entry2.block.id, error);
      }
    }
    findLayer(layerId) {
      var _a, _b, _c, _d, _e;
      return (_e = (_b = (_a = this.resources.map).findLayerById) == null ? void 0 : _b.call(_a, layerId)) != null ? _e : (_d = (_c = this.resources.map.layers) == null ? void 0 : _c.toArray) == null ? void 0 : _d.call(_c).find((candidate) => candidate.id === layerId);
    }
    resolveLayer(layerId) {
      const layer = this.findLayer(layerId);
      if (!layer) {
        throw new Error(`The app map has no layer "${layerId}".`);
      }
      if (!isQueryableLayer(layer)) {
        throw new Error(
          `Layer "${layerId}" cannot answer a query. Bind to a feature layer; a tile, imagery, map-image or group layer has no addressable table.`
        );
      }
      return layer;
    }
    async paint(entry2, layer, generation) {
      const { block } = entry2;
      const source = this.effectiveSource(entry2);
      const view = this.resources.view;
      if (block.type === "kpi" || block.type === "stat") {
        const value = await runStatistic(layer, source, block.statistic, block.field, view);
        if (entry2.generation !== generation) {
          return;
        }
        entry2.reading = value;
        paintValue(entry2.slot, value, {
          ...block.unit ? { unit: block.unit } : {},
          ...block.type === "stat" && block.target !== void 0 ? { target: block.target } : {}
        });
        return;
      }
      if (block.type === "chart" && block.fields) {
        const values = await runFieldStatistics(
          layer,
          source,
          block.fields.map((field) => field.name),
          block.statistic === "count" ? "sum" : block.statistic,
          view
        );
        if (entry2.generation !== generation) {
          return;
        }
        entry2.rawByKey = /* @__PURE__ */ new Map();
        paintChart(
          entry2.slot,
          block.fields.flatMap((field, index) => {
            var _a, _b, _c, _d;
            const value = values[index];
            return value === null || value === void 0 ? [] : [
              {
                key: field.name,
                label: (_d = (_c = field.label) != null ? _c : (_b = (_a = layer.fields) == null ? void 0 : _a.find((candidate) => candidate.name === field.name)) == null ? void 0 : _b.alias) != null ? _d : field.name,
                value
              }
            ];
          }),
          { shape: block.shape }
        );
        return;
      }
      if (block.type === "chart") {
        if (!block.groupBy) {
          throw new Error("A chart needs groupBy or fields.");
        }
        const rows3 = await runGroupedStatistic(
          layer,
          source,
          block.groupBy,
          block.statistic,
          block.field,
          view
        );
        if (entry2.generation !== generation) {
          return;
        }
        const series = this.chartSeries(block, rows3);
        entry2.reading = rows3.length;
        entry2.rawByKey = new Map(rows3.map((row) => [groupKey(row.raw), row.raw]));
        const choices = [...this.selectorChoices.values()].filter(
          (choice) => choice.layerId === block.source.layerId && choice.field === block.groupBy
        );
        const selectedKey = this.chartSelections.get(block.id);
        paintChart(entry2.slot, series, {
          shape: block.shape,
          selectedKeys: choices.length > 0 ? rows3.filter(
            ({ raw }) => choices.every(
              (choice) => "keys" in choice ? choice.keys.includes(groupKey(raw)) : typeof raw === "number" && raw >= choice.range.min && raw <= choice.range.max
            )
          ).map(({ raw }) => groupKey(raw)) : selectedKey !== void 0 ? [selectedKey] : [],
          // While a selector holds this field, the selector is where the choice changes.
          ...choices.length > 0 ? {} : { onSelect: (datum) => void this.selectChartGroup(entry2, datum) }
        });
        return;
      }
      if (block.type === "trend") {
        const bins = await runTrend(
          layer,
          source,
          block.dateField,
          block.interval,
          block.bins,
          block.statistic,
          block.field,
          view
        );
        if (entry2.generation !== generation) {
          return;
        }
        paintTrend(
          entry2.slot,
          bins.map((bin) => ({
            start: bin.start,
            label: formatBin(bin.start, block.interval),
            value: bin.value
          }))
        );
        return;
      }
      if (block.type === "list") {
        const idField2 = await rowIdField(layer);
        const fields = [
          block.titleField,
          ...block.subtitleField ? [block.subtitleField] : [],
          ...idField2 ? [idField2] : []
        ];
        const rows3 = await runFeatures(layer, source, fields, block.orderBy, block.limit, view);
        if (entry2.generation !== generation) {
          return;
        }
        paintList(
          entry2.slot,
          rows3.map((row) => ({
            title: formatCell(layer, block.titleField, row[block.titleField]),
            ...block.subtitleField ? { subtitle: formatCell(layer, block.subtitleField, row[block.subtitleField]) } : {}
          })),
          this.rowChoice(entry2, layer, idField2, rows3)
        );
        this.markEntryRows(entry2);
        return;
      }
      const idField = await rowIdField(layer);
      const names = block.fields.map((field) => field.name);
      const rows2 = await runFeatures(
        layer,
        source,
        [...names, ...idField ? [idField] : []],
        block.orderBy,
        block.limit,
        view
      );
      if (entry2.generation !== generation) {
        return;
      }
      paintTable(
        entry2.slot,
        block.fields.map((field) => {
          var _a;
          return (_a = field.label) != null ? _a : field.name;
        }),
        rows2.map((row) => names.map((name) => formatCell(layer, name, row[name]))),
        this.rowChoice(entry2, layer, idField, rows2)
      );
      this.markEntryRows(entry2);
    }
    /**
     * The groups a chart draws. A donut of a count or a sum folds the groups past its limit into one
     * slice, so the ring still adds up to the whole; any other chart, and any other statistic, shows
     * its leading groups, because an average of the remainder is not a share of anything.
     */
    chartSeries(block, rows2) {
      const toDatum = (row) => {
        const colorKey = labelKey(block.colors, row.raw);
        return {
          key: groupKey(row.raw),
          label: labelFor(block.labels, row.raw),
          value: row.value,
          ...colorKey !== void 0 ? { color: block.colors[colorKey] } : {}
        };
      };
      const folds = block.shape === "donut" && (block.statistic === "count" || block.statistic === "sum") && rows2.length > block.limit;
      if (!folds) {
        return rows2.slice(0, block.limit).map(toDatum);
      }
      const head = rows2.slice(0, Math.max(1, block.limit - 1)).map(toDatum);
      const rest = rows2.slice(head.length).reduce((sum, row) => sum + row.value, 0);
      return [...head, { key: "\0other", label: "Other", value: rest, other: true }];
    }
    /** A click on the selected group clears it; a click on any other group filters to that one. */
    async selectChartGroup(entry2, datum) {
      var _a;
      if (entry2.block.type !== "chart" || !entry2.block.groupBy || !((_a = entry2.rawByKey) == null ? void 0 : _a.has(datum.key))) {
        return;
      }
      const { block } = entry2;
      const clear = this.chartSelections.get(block.id) === datum.key;
      if (clear) {
        this.chartSelections.delete(block.id);
      } else {
        this.chartSelections.set(block.id, datum.key);
      }
      await this.setFilter(
        block.source.layerId,
        block.id,
        clear ? void 0 : equalsClause(entry2.block.groupBy, entry2.rawByKey.get(datum.key))
      );
    }
    async loadSelector(entry2, bindingGeneration) {
      var _a, _b, _c, _d, _e;
      const { block } = entry2;
      const stale = () => bindingGeneration !== this.bindingGeneration || this.selectors.get(block.id) !== entry2;
      try {
        const layer = this.resolveLayer(block.source.layerId);
        const field = sqlField(block.field);
        const fieldType = (_c = (_b = (_a = layer.fields) == null ? void 0 : _a.find((candidate) => candidate.name === field)) == null ? void 0 : _b.type) != null ? _c : "";
        if (/date/iu.test(fieldType)) {
          throw new Error(
            `"${field}" is a date field; filter on time with a trend block or a behavior.`
          );
        }
        const numeric = /integer|double|single|long|number/iu.test(fieldType);
        const filter = (where) => this.selectors.get(block.id) === entry2 && void this.setFilter(block.source.layerId, block.id, where);
        if (block.control === "range" || !block.control && numeric) {
          const range = await runRange(layer, block.source.where, field);
          if (stale()) {
            return;
          }
          if (!range) {
            throw new Error(`"${field}" has no numeric values to range over.`);
          }
          entry2.control = "range";
          paintRange(entry2.slot, block.title, range, (value) => {
            if (this.selectors.get(block.id) === entry2) {
              this.recordSelectorChoice(block, field, value ? { range: value } : void 0);
            }
            filter(value ? `${field} >= ${value.min} AND ${field} <= ${value.max}` : void 0);
          });
        } else {
          const values = await runDistinctValues(layer, block.source.where, field, block.limit);
          if (stale()) {
            return;
          }
          const rawByKey = new Map(values.map((value) => [groupKey(value), value]));
          entry2.optionCount = values.length;
          const options = values.map((value) => ({
            key: groupKey(value),
            label: labelFor(block.labels, value)
          }));
          const onChange = (keys) => {
            if (this.selectors.get(block.id) === entry2) {
              this.recordSelectorChoice(block, field, keys.length > 0 ? { keys } : void 0);
            }
            const clauses = keys.filter((key) => rawByKey.has(key)).map((key) => equalsClause(field, rawByKey.get(key)));
            filter(
              clauses.length === 0 ? void 0 : clauses.length === 1 ? clauses[0] : clauses.map((clause) => `(${clause})`).join(" OR ")
            );
          };
          entry2.control = (_d = block.control) != null ? _d : options.length <= CHIP_LIMIT ? "chips" : "dropdown";
          if (entry2.control === "chips") {
            paintChips(entry2.slot, block.title, options, onChange);
          } else if (entry2.control === "steps") {
            const order = Object.keys((_e = block.labels) != null ? _e : {});
            const rank = (option) => {
              const key = labelKey(block.labels, rawByKey.get(option.key));
              const index = key === void 0 ? -1 : order.indexOf(key);
              return index < 0 ? order.length : index;
            };
            paintSteps(
              entry2.slot,
              block.title,
              [...options].sort((a, b) => rank(a) - rank(b)),
              onChange
            );
          } else {
            paintDropdown(entry2.slot, block.title, options, onChange);
          }
        }
        entry2.state = "live";
        entry2.slot.setAttribute("data-state", "live");
        entry2.status.removeAttribute("data-error");
        entry2.status.textContent = runtimeText("readAt", { time: (/* @__PURE__ */ new Date()).toLocaleTimeString() });
      } catch (error) {
        if (stale()) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        entry2.state = "unavailable";
        entry2.error = message;
        entry2.slot.setAttribute("data-state", "unavailable");
        entry2.status.setAttribute("data-error", message);
        entry2.status.textContent = runtimeText("unavailableError", { message });
        this.reportError(block.id, error);
      }
    }
    async loadPlaces(entry2, bindingGeneration) {
      var _a, _b;
      const { block } = entry2;
      const request2 = ((_a = entry2.request) != null ? _a : 0) + 1;
      entry2.request = request2;
      const stale = () => bindingGeneration !== this.bindingGeneration || request2 !== entry2.request || this.places.get(block.id) !== entry2;
      const where = block.source ? (_b = combineWhere(block.source.where, this.filterWhere(block.source.layerId))) != null ? _b : "" : "";
      try {
        const places = block.source ? await this.layerPlaces(block) : savedPlaces(this.resources.map, block.limit);
        if (stale()) {
          return;
        }
        if (places.length === 0) {
          entry2.paintedWhere = void 0;
          throw new Error(runtimeText(block.source ? "noPlaces" : "noSavedPlaces"));
        }
        paintPlaces(entry2.slot, block.title, places, async (place) => {
          await flyTo(this.resources.view, place.target);
        });
        entry2.paintedWhere = where;
        entry2.state = "live";
        entry2.error = void 0;
        entry2.slot.setAttribute("data-state", "live");
        entry2.status.removeAttribute("data-error");
        entry2.status.textContent = runtimeText("readAt", { time: (/* @__PURE__ */ new Date()).toLocaleTimeString() });
      } catch (error) {
        if (stale()) {
          return;
        }
        const kept = entry2.paintedWhere === where;
        if (!kept) {
          entry2.slot.replaceChildren();
          entry2.paintedWhere = void 0;
        }
        const message = error instanceof Error ? error.message : String(error);
        entry2.state = kept ? "stale" : "unavailable";
        entry2.error = message;
        entry2.slot.setAttribute("data-state", entry2.state);
        entry2.status.setAttribute("data-error", message);
        entry2.status.textContent = runtimeText(kept ? "staleError" : "unavailableError", {
          message
        });
        this.reportError(block.id, error);
      }
    }
    /**
     * Each feature is a place; its geometry comes back in the view's spatial reference. The reader's
     * filters on the layer apply, as they do to every other block reading it.
     */
    async layerPlaces(block) {
      var _a, _b;
      const layer = this.resolveLayer(block.source.layerId);
      const titleField = sqlField(block.titleField);
      const subtitleField = block.subtitleField ? sqlField(block.subtitleField) : void 0;
      const query = layer.createQuery();
      narrowQuery(query, combineWhere(block.source.where, this.filterWhere(block.source.layerId)));
      query.outFields = [titleField, ...subtitleField ? [subtitleField] : []];
      query.returnGeometry = true;
      query.orderByFields = [(_a = block.orderBy) != null ? _a : titleField];
      query.num = block.limit;
      query.outSpatialReference = this.resources.view.spatialReference;
      const result = await layer.queryFeatures(query);
      return ((_b = result.features) != null ? _b : []).filter((feature) => feature.geometry).slice(0, block.limit).map((feature, index) => {
        var _a2, _b2;
        return {
          key: `feature-${index}`,
          title: formatCell(layer, titleField, (_a2 = feature.attributes) == null ? void 0 : _a2[titleField]),
          ...subtitleField ? { subtitle: formatCell(layer, subtitleField, (_b2 = feature.attributes) == null ? void 0 : _b2[subtitleField]) } : {},
          target: feature.geometry
        };
      });
    }
    /**
     * Idempotent within a binding: a partial `rebind` can land while the first `bind` is still
     * querying, and both then ask for the watcher. A second one would overwrite the first handle,
     * which teardown could then no longer remove.
     */
    watchView(bindingGeneration) {
      if (this.stationaryHandle || this.viewWatcherState === "loading" || ![...this.entries.values()].some((entry2) => entry2.block.source.scope === "view")) {
        return;
      }
      this.viewWatcherState = "loading";
      void this.importModule("esri/core/reactiveUtils").then((module) => {
        if (bindingGeneration !== this.bindingGeneration) {
          return;
        }
        const when = module.when;
        if (typeof when !== "function") {
          this.reportViewWatcherFailure(new Error("ArcGIS reactiveUtils.when is unavailable."));
          return;
        }
        this.stationaryHandle = when(
          () => this.resources.view.stationary === true,
          () => void this.refresh(true)
        );
        this.viewWatcherState = "active";
      }).catch((error) => {
        if (bindingGeneration === this.bindingGeneration) {
          this.reportViewWatcherFailure(error);
        }
      });
    }
    reportViewWatcherFailure(error) {
      const message = error instanceof Error ? error.message : String(error);
      this.viewWatcherState = "failed";
      this.viewWatcherError = message;
      this.reportWatcherError(error);
    }
    /** Idempotent within a binding, for the same reason as `watchView`. */
    startPolling() {
      if (this.pollTimer || ![...this.entries.values()].some((entry2) => entry2.block.autoPoll)) {
        return;
      }
      this.pollTimer = setInterval(() => {
        void Promise.all(
          [...this.entries.values()].filter((entry2) => entry2.block.autoPoll).map(async (entry2) => await this.recompute(entry2))
        );
      }, POLL_INTERVAL_MS);
    }
  };
  function withinView(view, geometry) {
    var _a, _b, _c, _d;
    const bounds = (_a = geometry.extent) != null ? _a : geometry;
    return (_d = (_c = (_b = view.extent) == null ? void 0 : _b.contains) == null ? void 0 : _c.call(_b, bounds)) != null ? _d : false;
  }
  function isRowBlock(block) {
    return block.type === "list" || block.type === "table";
  }
  async function rowIdField(layer) {
    var _a;
    await ((_a = layer.load) == null ? void 0 : _a.call(layer));
    return layer.geometryType && layer.objectIdField || void 0;
  }
  function labelKey(labels, value) {
    if (!labels) return void 0;
    const raw = String(value);
    if (Object.hasOwn(labels, raw)) return raw;
    const matches = Object.keys(labels).filter((key) => key.toLowerCase() === raw.toLowerCase());
    return matches.length === 1 ? matches[0] : void 0;
  }
  function labelFor(labels, value) {
    const key = labelKey(labels, value);
    return key === void 0 ? formatLabel(value) : labels[key];
  }
  function groupKey(raw) {
    return raw === null || raw === void 0 ? "\0null" : String(raw);
  }
  var BIN_FORMATS = {
    hour: { month: "short", day: "numeric", hour: "numeric" },
    day: { month: "short", day: "numeric" },
    week: { month: "short", day: "numeric" },
    month: { month: "short", year: "numeric" },
    year: { year: "numeric" }
  };
  function formatBin(start2, interval) {
    return new Intl.DateTimeFormat(void 0, { ...BIN_FORMATS[interval], timeZone: "UTC" }).format(
      start2
    );
  }
  function cssEscape2(value) {
    return value.replace(/["\\]/gu, "\\$&");
  }

  // src/frame/map-document-capture.ts
  function immutableJsonSnapshot(value) {
    return deepFreeze(JSON.parse(JSON.stringify(value)));
  }
  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) {
      return value;
    }
    for (const child of Object.values(value)) {
      deepFreeze(child);
    }
    return Object.freeze(value);
  }
  function withoutOperationalLayers(document2, layerIds) {
    if (!isRecord3(document2) || layerIds.size === 0 || !Array.isArray(document2.operationalLayers)) {
      return document2;
    }
    return {
      ...document2,
      operationalLayers: document2.operationalLayers.filter(
        (layer) => !(isRecord3(layer) && typeof layer.id === "string" && layerIds.has(layer.id))
      )
    };
  }
  function writeLayersAsScene(document2, liveLayers) {
    if (!isRecord3(document2) || !Array.isArray(document2.operationalLayers)) {
      return document2;
    }
    return {
      ...document2,
      operationalLayers: writeLayerListAsScene(document2.operationalLayers, liveLayers)
    };
  }
  function writeLayerListAsScene(captured, liveLayers) {
    return captured.flatMap((entry2) => {
      var _a, _b;
      const live = isRecord3(entry2) ? liveLayers.find((layer) => layer.id === entry2.id) : void 0;
      if (!isRecord3(entry2) || !(live == null ? void 0 : live.write) || isClientSideLayer(live)) {
        return [entry2];
      }
      const written = live.write({}, { origin: "web-scene", messages: [] });
      if (!isRecord3(written)) {
        return [];
      }
      const children2 = (_b = (_a = live.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a);
      if (children2 && Array.isArray(entry2.layers)) {
        return [{ ...written, layers: writeLayerListAsScene(entry2.layers, children2) }];
      }
      return [written];
    });
  }
  function collectLayerIds(layers, ids = /* @__PURE__ */ new Set()) {
    layers.forEach((layer) => {
      var _a, _b;
      if (layer.id) {
        ids.add(layer.id);
      }
      const children2 = (_b = (_a = layer.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a);
      if (children2) {
        collectLayerIds(children2, ids);
      }
    });
    return ids;
  }
  function describeUncapturedLiveContent(document2, liveLayers, omittedLayerIds, view) {
    const capturedIds = new Set(
      flattenCapturedOperationalLayers(document2.operationalLayers).map((layer) => layer.id).filter((id) => typeof id === "string")
    );
    const warnings = [];
    const visit = (layers) => {
      var _a, _b, _c, _d;
      for (const layer of layers) {
        if (!layer.id || omittedLayerIds.has(layer.id)) {
          continue;
        }
        if (!capturedIds.has(layer.id)) {
          warnings.push(
            `Layer "${layer.title || layer.id}" (${(_a = layer.type) != null ? _a : "unknown type"}) is on the live map but the saved document cannot hold it, so it is gone when the output is reopened.`
          );
          continue;
        }
        if (!isReadOnlyCollection(layer)) {
          visit((_d = (_c = (_b = layer.layers) == null ? void 0 : _b.toArray) == null ? void 0 : _c.call(_b)) != null ? _d : []);
        }
      }
    };
    visit(liveLayers);
    const graphicCount = collectionSize(view.graphics);
    if (graphicCount > 0) {
      warnings.push(
        `${graphicCount} graphic${graphicCount === 1 ? "" : "s"} in view.graphics are not saved and are gone when the output is reopened.`
      );
    }
    const analysisCount = collectionSize(view.analyses);
    if (analysisCount > 0) {
      warnings.push(
        `${analysisCount} ${analysisCount === 1 ? "analysis" : "analyses"} in view.analyses are not saved. A Web Scene keeps a viewshed, line of sight or dimension only as a ViewshedLayer, LineOfSightLayer or DimensionLayer in map.layers.`
      );
    }
    return warnings;
  }
  function collectionSize(value) {
    const length = isRecord3(value) ? value.length : void 0;
    return typeof length === "number" ? length : 0;
  }
  function flattenCapturedOperationalLayers(value) {
    if (!Array.isArray(value)) {
      return [];
    }
    return value.flatMap(
      (layer) => isRecord3(layer) ? [layer, ...flattenCapturedOperationalLayers(layer.layers)] : []
    );
  }

  // src/frame/media-layers.ts
  var APP_MEDIA_URL_PREFIX = "./resources/media/";
  var EXTENSION_BY_TYPE = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif"
  };
  function readSingleImageElement(layer) {
    var _a, _b, _c;
    if (layer.type !== "media") {
      throw new Error("app.media.save takes a MediaLayer.");
    }
    const source = layer.source;
    const element2 = (source == null ? void 0 : source.elements) ? (_b = (_a = source.elements).at) == null ? void 0 : _b.call(_a, 0) : source;
    const count = (source == null ? void 0 : source.elements) ? (_c = source.elements.length) != null ? _c : 0 : source ? 1 : 0;
    if (count !== 1 || !element2 || element2.type !== "image") {
      throw new Error("app.media.save takes a MediaLayer whose source is exactly one ImageElement.");
    }
    return element2;
  }
  async function prepareMediaSave(layer, options) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const layerId = typeof layer.id === "string" ? layer.id.trim() : "";
    if (!layerId) {
      throw new Error("app.media.save needs a MediaLayer with an id.");
    }
    await ((_a = layer.load) == null ? void 0 : _a.call(layer));
    const element2 = readSingleImageElement(layer);
    await ((_b = element2.load) == null ? void 0 : _b.call(element2));
    const georeference = (_d = (_c = element2.write) == null ? void 0 : _c.call(element2, {}, { origin: options.origin, messages: [] })) == null ? void 0 : _d.georeference;
    if (!hasFourControlPoints(georeference)) {
      throw new Error(
        "app.media.save needs an image that has loaded and is placed with a georeference."
      );
    }
    if (typeof element2.image !== "string") {
      throw new Error("app.media.save needs the ImageElement image as a URL string.");
    }
    const absolute = new URL(element2.image, options.appBaseUrl);
    const mediaBase = new URL(APP_MEDIA_URL_PREFIX, options.appBaseUrl).href;
    let url;
    let image;
    let blob;
    if (absolute.href.startsWith(mediaBase)) {
      url = `${APP_MEDIA_URL_PREFIX}${absolute.href.slice(mediaBase.length)}`;
    } else if (absolute.protocol === "https:" && absolute.origin !== new URL(options.appBaseUrl).origin) {
      url = absolute.href;
    } else {
      const response = await fetch(absolute.href);
      const mimeType = ((_e = response.headers.get("content-type")) != null ? _e : "").split(";")[0].trim().toLowerCase();
      const extension = EXTENSION_BY_TYPE[mimeType];
      if (!response.ok || !extension) {
        throw new Error(
          `app.media.save takes a PNG, JPEG, WebP or GIF image, not ${mimeType || "this file"}.`
        );
      }
      assertMediaSize(Number((_f = response.headers.get("content-length")) != null ? _f : 0));
      const bytes = new Uint8Array(await response.arrayBuffer());
      assertMediaSize(bytes.byteLength);
      blob = new Blob([bytes], { type: mimeType });
      url = `${APP_MEDIA_URL_PREFIX}${await sha256Hex(bytes)}.${extension}`;
      image = { bytes, mimeType };
    }
    const copy = new options.MediaLayer({
      id: layerId,
      title: layer.title,
      opacity: layer.opacity,
      visible: layer.visible,
      blendMode: layer.blendMode,
      effect: layer.effect,
      listMode: layer.listMode,
      minScale: layer.minScale,
      maxScale: layer.maxScale
    });
    (_g = copy.read) == null ? void 0 : _g.call(copy, { url, mediaType: "image", georeference }, { origin: options.origin });
    const messages = [];
    const written = (_h = copy.write) == null ? void 0 : _h.call(copy, {}, { origin: options.origin, messages });
    if (!written || messages.length > 0) {
      throw new Error(
        `The MediaLayer could not be written: ${messages.map((entry2) => entry2.message).join("; ") || "no output"}.`
      );
    }
    const layerJson = { ...written, url };
    return {
      layerId,
      url,
      media: image ? { layer: layerJson, image } : { layer: layerJson },
      element: element2,
      ...blob ? { blob } : {}
    };
  }
  function relativizeAppUrls(document2, appBaseUrl2) {
    const visit = (layers) => {
      if (!Array.isArray(layers)) {
        return;
      }
      for (const layer of layers) {
        if (!isRecord3(layer)) {
          continue;
        }
        if (typeof layer.url === "string" && layer.url.startsWith(appBaseUrl2)) {
          layer.url = `./${layer.url.slice(appBaseUrl2.length)}`;
        }
        visit(layer.layers);
      }
    };
    visit(document2.operationalLayers);
  }
  var BROWSER_MEDIA_DATABASE = "arcgis-nova-app-media";
  var BROWSER_MEDIA_STORE = "layers";
  var BrowserMediaStore = class {
    constructor(appKey) {
      __publicField(this, "appKey", appKey);
    }
    async put(layerId, layer, image) {
      const record = {
        key: `${this.appKey}::${layerId}`,
        appKey: this.appKey,
        layerId,
        layer,
        ...image ? { image } : {}
      };
      await this.transact("readwrite", (store) => store.put(record));
    }
    async markRemoved(layerId) {
      const record = {
        key: `${this.appKey}::${layerId}`,
        appKey: this.appKey,
        layerId,
        layer: null
      };
      await this.transact("readwrite", (store) => store.put(record));
    }
    async list() {
      const all = await this.transact("readonly", (store) => store.getAll());
      return (all != null ? all : []).filter(
        (record) => isRecord3(record) && record.appKey === this.appKey && (record.layer === null || isRecord3(record.layer))
      );
    }
    async transact(mode, run) {
      const database = await openBrowserMediaDatabase();
      try {
        return await new Promise((resolve, reject) => {
          const request2 = run(
            database.transaction(BROWSER_MEDIA_STORE, mode).objectStore(BROWSER_MEDIA_STORE)
          );
          request2.onsuccess = () => resolve(request2.result);
          request2.onerror = () => {
            var _a;
            return reject((_a = request2.error) != null ? _a : new Error("Browser storage failed."));
          };
        });
      } finally {
        database.close();
      }
    }
  };
  function openBrowserMediaDatabase() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("This browser has no storage for saved media."));
        return;
      }
      const request2 = indexedDB.open(BROWSER_MEDIA_DATABASE, 1);
      request2.onupgradeneeded = () => {
        request2.result.createObjectStore(BROWSER_MEDIA_STORE, { keyPath: "key" });
      };
      request2.onsuccess = () => resolve(request2.result);
      request2.onerror = () => {
        var _a;
        return reject((_a = request2.error) != null ? _a : new Error("Browser storage is unavailable."));
      };
    });
  }
  function hasFourControlPoints(value) {
    return isRecord3(value) && Array.isArray(value.controlPoints) && value.controlPoints.length === 4 && typeof value.width === "number" && value.width > 0 && typeof value.height === "number" && value.height > 0;
  }
  async function sha256Hex(bytes) {
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].map((value) => value.toString(16).padStart(2, "0")).join("");
  }
  function assertMediaSize(byteLength) {
    if (byteLength > MAX_APP_MEDIA_IMAGE_BYTES) {
      throw new Error(
        `app.media.save takes an image of at most ${MAX_APP_MEDIA_IMAGE_BYTES / 1024 / 1024} MB; this one is ${(byteLength / 1024 / 1024).toFixed(1)} MB.`
      );
    }
  }

  // src/frame/page-flow.ts
  var GAP_LIMIT = 120;
  var FLOW_ATTRIBUTE = "data-page-compact";
  var STACK_ATTRIBUTE = "data-page-stack";
  var LIST_ATTRIBUTE = "data-page-fill-list";
  var PRESERVE = '[data-app-page-flow="preserve"]';
  function children(node) {
    return [...node.children].filter((child) => child instanceof HTMLElement);
  }
  function largeGap(heights) {
    const maximum = Math.max(...heights);
    const gap = maximum - Math.min(...heights);
    return gap > GAP_LIMIT && gap > maximum / 4;
  }
  function restoreGrid(grid) {
    grid.removeAttribute(FLOW_ATTRIBUTE);
    grid.style.removeProperty("--app-page-flow-columns");
    for (const stack of children(grid)) stack.removeAttribute(STACK_ATTRIBUTE);
  }
  function renderedContent(mount) {
    const visible = (node) => {
      const style = getComputedStyle(node);
      return style.display !== "none" && !["hidden", "collapse"].includes(style.visibility);
    };
    if ([...mount.children].some((node) => visible(node) && node.getBoundingClientRect().height > 0)) {
      return true;
    }
    if (!visible(mount)) return false;
    return [...mount.childNodes].some((node) => {
      var _a, _b, _c;
      if (node.nodeType !== Node.TEXT_NODE || !((_a = node.textContent) == null ? void 0 : _a.trim())) return false;
      const range = document.createRange();
      range.selectNodeContents(node);
      return ((_c = (_b = range.getBoundingClientRect) == null ? void 0 : _b.call(range).height) != null ? _c : 0) > 0;
    });
  }
  function contentPending(owner) {
    return owner.closest('[aria-busy="true"]') !== null || owner.querySelector('[aria-busy="true"]') !== null || owner.querySelector('.app-block-live[data-state="pending"]') !== null || [...owner.querySelectorAll(".app-code-mount")].some(
      (mount) => !renderedContent(mount) || [...mount.querySelectorAll("*")].some(
        (node) => node.localName.startsWith("calcite-") && !node.hasAttribute("calcite-hydrated")
      )
    );
  }
  function rows(root) {
    var _a;
    const result = [];
    for (const grid of root.querySelectorAll(".app-page-grid")) {
      if (grid.classList.contains("app-content-columns") || grid.closest(PRESERVE)) continue;
      const groups = /* @__PURE__ */ new Map();
      for (const node of children(grid)) {
        if (Number(node.style.getPropertyValue("--app-page-row-span") || 1) !== 1) continue;
        const rect = node.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0 && !contentPending(node)) continue;
        const top = Math.round(rect.top);
        const group = (_a = groups.get(top)) != null ? _a : [];
        group.push(node);
        groups.set(top, group);
      }
      result.push(...[...groups.values()].filter((group) => group.length > 1));
    }
    return result;
  }
  var AppPageFlow = class {
    constructor(root) {
      __publicField(this, "root", root);
      __publicField(this, "mutation");
      __publicField(this, "resize");
      __publicField(this, "frame", null);
      __publicField(this, "resetPending", false);
      __publicField(this, "width", 0);
      __publicField(this, "disposed", false);
      __publicField(this, "observed", /* @__PURE__ */ new Set());
      __publicField(this, "readySizes", /* @__PURE__ */ new Map());
      var _a;
      this.mutation = new MutationObserver(() => {
        this.preserveLoadingSizes();
        this.schedule(true);
      });
      this.mutation.observe(root, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["data-state", "calcite-hydrated", "aria-busy"]
      });
      this.resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
        const width = root.getBoundingClientRect().width;
        const changed = Math.abs(width - this.width) > 1;
        this.width = width;
        this.schedule(changed);
      });
      (_a = this.resize) == null ? void 0 : _a.observe(root);
    }
    schedule(reset) {
      if (this.disposed) return;
      this.resetPending || (this.resetPending = reset);
      if (this.frame !== null) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = null;
        const reset2 = this.resetPending;
        this.resetPending = false;
        this.refresh(reset2);
      });
    }
    resetSizes(pending = []) {
      for (const map of this.root.querySelectorAll('[data-page-adaptive="true"]')) {
        if (pending.some((owner) => owner.contains(map))) continue;
        map.style.setProperty("--app-page-map-height", "auto");
      }
      for (const list of this.root.querySelectorAll(`[${LIST_ATTRIBUTE}]`)) {
        if (pending.some((owner) => owner.contains(list))) continue;
        list.removeAttribute(LIST_ATTRIBUTE);
        list.style.removeProperty("--app-page-list-height");
      }
    }
    releaseSize(node, size) {
      if (size.held && node.style.minHeight === size.held && node.style.getPropertyPriority("min-height") === size.priority) {
        node.style.setProperty("min-height", size.minHeight, size.priority);
      }
      size.held = void 0;
    }
    preserveLoadingSizes() {
      const owners = new Set(
        this.root.querySelectorAll(".app-block, .app-code-mount [aria-busy]")
      );
      for (const [node, size] of this.readySizes) {
        const changedWidth = Math.abs(node.getBoundingClientRect().width - size.width) > 1;
        if (!owners.has(node) || changedWidth || !contentPending(node)) this.releaseSize(node, size);
        if (!owners.has(node) || changedWidth) this.readySizes.delete(node);
      }
      for (const node of owners) {
        const size = this.readySizes.get(node);
        if (contentPending(node)) {
          if (size && !size.held) {
            node.style.setProperty("min-height", `${size.height}px`, size.priority);
            size.held = node.style.minHeight;
          }
          continue;
        }
        const rect = node.getBoundingClientRect();
        if (rect.height <= 0 || rect.width <= 0) continue;
        const style = getComputedStyle(node);
        const inset = style.boxSizing === "border-box" ? 0 : [
          style.paddingTop,
          style.paddingBottom,
          style.borderTopWidth,
          style.borderBottomWidth
        ].reduce((sum, value) => sum + (Number.parseFloat(value) || 0), 0);
        this.readySizes.set(node, {
          height: Math.max(0, rect.height - inset),
          width: rect.width,
          minHeight: node.style.minHeight,
          priority: node.style.getPropertyPriority("min-height")
        });
      }
    }
    compactStacks(pending) {
      for (const grid of this.root.querySelectorAll(".app-code-mount div")) {
        if (grid.closest(`${PRESERVE}, form, fieldset, nav`) || grid.hasAttribute("role")) {
          if (grid.hasAttribute(FLOW_ATTRIBUTE)) restoreGrid(grid);
          continue;
        }
        if (pending.some((owner) => owner.contains(grid))) continue;
        const compacted = grid.hasAttribute(FLOW_ATTRIBUTE);
        if (!compacted && getComputedStyle(grid).display !== "grid") continue;
        const stacks = children(grid);
        const independent = stacks.length >= 2 && stacks.length <= 4 && stacks.every(
          (stack) => stack.tagName === "DIV" && !stack.hasAttribute("role") && !stack.hasAttribute("tabindex") && [...stack.attributes].every(
            (attribute) => ["id", "class", "style", STACK_ATTRIBUTE].includes(attribute.name)
          ) && children(stack).length > 1 && children(stack).every((card) => {
            const style = getComputedStyle(card);
            return card.matches("div, article, section, calcite-card") && (card.matches("article, section, calcite-card") || Number.parseFloat(style.borderTopWidth) > 0);
          })
        );
        if (!independent) {
          if (compacted) restoreGrid(grid);
          continue;
        }
        if (!compacted) {
          const rects = stacks.map((stack) => stack.getBoundingClientRect());
          if (rects.some((rect) => rect.width <= 0 || rect.height <= 0) || rects.some((rect) => Math.abs(rect.top - rects[0].top) > 1) || rects.some((rect, index) => index > 0 && rect.left < rects[index - 1].right - 1) || !largeGap(rects.map((rect) => rect.height))) {
            continue;
          }
        }
        if (!compacted) grid.setAttribute(FLOW_ATTRIBUTE, "");
        if (grid.style.getPropertyValue("--app-page-flow-columns") !== String(stacks.length)) {
          grid.style.setProperty("--app-page-flow-columns", String(stacks.length));
        }
        for (const stack of stacks) {
          if (!stack.hasAttribute(STACK_ATTRIBUTE)) stack.setAttribute(STACK_ATTRIBUTE, "");
        }
      }
    }
    resizeContent(owner, delta) {
      let remaining = delta;
      const candidates = [
        ...owner.matches(".app-page-map") ? [owner] : [],
        ...owner.querySelectorAll(".app-page-map, .app-block *, .app-code-mount *")
      ];
      for (const node of candidates) {
        if (Math.abs(remaining) < 1) break;
        if (!(node instanceof HTMLElement)) continue;
        if (node.closest(PRESERVE)) continue;
        const before = node.getBoundingClientRect().height;
        if (node.matches('[data-page-adaptive="true"]') && Number(node.style.getPropertyValue("--app-page-row-span") || 1) === 1) {
          const min = Number.parseFloat(node.style.getPropertyValue("--app-page-map-min-height"));
          const max = Number.parseFloat(node.style.getPropertyValue("--app-page-map-max-height"));
          node.style.setProperty(
            "--app-page-map-height",
            `${Math.min(max, Math.max(min, before + remaining))}px`
          );
        } else if (!node.closest(".app-page-map") && ["auto", "scroll"].includes(getComputedStyle(node).overflowY) && node.clientHeight > 0 && node.scrollHeight > node.clientHeight) {
          const target = Math.min(
            node.scrollHeight,
            Math.max(Math.min(160, node.clientHeight), node.clientHeight + remaining)
          );
          node.setAttribute(LIST_ATTRIBUTE, "");
          node.style.setProperty("--app-page-list-height", `${target}px`);
        } else {
          continue;
        }
        remaining -= node.getBoundingClientRect().height - before;
      }
    }
    refresh(reset = false) {
      if (this.disposed || !this.root.isConnected) return;
      this.preserveLoadingSizes();
      if (this.resize) {
        const mounts = new Set(
          this.root.querySelectorAll(".app-code-mount, .app-page-map")
        );
        for (const node of this.observed) {
          if (!mounts.has(node)) {
            this.resize.unobserve(node);
            this.observed.delete(node);
          }
        }
        for (const node of mounts) {
          if (!this.observed.has(node)) {
            this.resize.observe(node);
            this.observed.add(node);
          }
        }
      }
      const pending = rows(this.root).filter((row) => row.some(contentPending)).flat();
      reset || (reset = this.resetPending);
      this.resetPending = reset && pending.length > 0;
      if (reset) this.resetSizes(pending);
      this.compactStacks(pending);
      for (const row of rows(this.root)) {
        if (row.some(contentPending)) continue;
        const heights = row.map((node) => node.getBoundingClientRect().height);
        if (!largeGap(heights)) continue;
        const tallest = Math.max(...heights);
        for (const node of row) {
          this.resizeContent(node, tallest - node.getBoundingClientRect().height);
        }
        const current = row.map((node) => node.getBoundingClientRect().height);
        if (!largeGap(current)) continue;
        const shortest = Math.min(...current);
        for (const node of row) {
          this.resizeContent(node, shortest - node.getBoundingClientRect().height);
        }
      }
    }
    reviewGaps() {
      this.refresh();
      return rows(this.root).flatMap((row) => {
        var _a, _b, _c;
        if (row.some(contentPending)) return [];
        const heights = row.map((node) => node.getBoundingClientRect().height);
        if (!largeGap(heights)) return [];
        const owner = row[0].parentElement;
        return [
          `Page ${(_c = (_b = owner.dataset.pageGroup) != null ? _b : (_a = owner.closest("[data-page-section]")) == null ? void 0 : _a.dataset.pageSection) != null ? _c : "section"} retains a ${Math.round(Math.max(...heights) - Math.min(...heights))}px vertical gap after bounded resizing; review placements or split opaque content.`
        ];
      });
    }
    dispose() {
      var _a;
      this.disposed = true;
      this.mutation.disconnect();
      (_a = this.resize) == null ? void 0 : _a.disconnect();
      this.observed.clear();
      for (const [node, size] of this.readySizes) this.releaseSize(node, size);
      this.readySizes.clear();
      if (this.frame !== null) cancelAnimationFrame(this.frame);
      this.resetSizes();
      for (const node of this.root.querySelectorAll(`[${FLOW_ATTRIBUTE}], [${STACK_ATTRIBUTE}]`)) {
        node.removeAttribute(FLOW_ATTRIBUTE);
        node.removeAttribute(STACK_ATTRIBUTE);
        if (node instanceof HTMLElement) node.style.removeProperty("--app-page-flow-columns");
      }
    }
  };

  // src/frame/page-layout.ts
  function moveElement(parent, child, before = null) {
    if (parent.isConnected && child.isConnected && "moveBefore" in parent && typeof parent.moveBefore === "function") {
      parent.moveBefore(child, before);
    } else {
      parent.insertBefore(child, before);
    }
  }
  function orderChildren(parent, children2) {
    for (const child of [...parent.children]) {
      if (!children2.includes(child)) child.remove();
    }
    children2.forEach((child, index) => {
      var _a;
      if (parent.children[index] === child) return;
      moveElement(parent, child, (_a = parent.children[index]) != null ? _a : null);
    });
  }
  var AppPageLayout = class {
    constructor(config) {
      __publicField(this, "config", config);
      __publicField(this, "root");
      __publicField(this, "mapCard");
      __publicField(this, "mapSlot");
      __publicField(this, "sections", /* @__PURE__ */ new Map());
      __publicField(this, "groups", /* @__PURE__ */ new Map());
      __publicField(this, "blocks", /* @__PURE__ */ new Map());
      __publicField(this, "mapPlacement");
      __publicField(this, "flow");
      const main = document.querySelector(".app-main");
      const map = document.getElementById("app-view");
      if (!main || !map) throw new Error("Page layout requires the app shell and map container.");
      this.root = document.createElement("div");
      this.root.className = "app-page";
      main.appendChild(this.root);
      this.mapCard = document.createElement("div");
      this.mapCard.className = "app-page-map";
      this.mapCard.appendChild(map);
      this.mapSlot = document.createElement("div");
      this.mapSlot.className = "app-page-map-slot";
      this.flow = new AppPageFlow(this.root);
      document.body.classList.add("app-page-layout");
      for (const name of ["header", "left", "right", "footer"]) {
        const region = document.getElementById(`app-region-${name}`);
        if (region) region.hidden = true;
      }
    }
    setSectionTitle(id, expected, title) {
      var _a, _b, _c;
      const section = (_a = this.config.app.page) == null ? void 0 : _a.sections.find((entry2) => entry2.id === id);
      const label = (_c = (_b = this.sections.get(id)) == null ? void 0 : _b.firstElementChild) == null ? void 0 : _c.firstElementChild;
      if (!section || section.title !== expected || !label) return false;
      section.title = title;
      label.textContent = title;
      this.flow.refresh(true);
      return true;
    }
    render() {
      var _a, _b, _c, _d, _e, _f, _g;
      this.root.style.setProperty(
        "--app-page-max-width",
        `${(_b = (_a = this.config.app.page) == null ? void 0 : _a.maxWidth) != null ? _b : 1200}px`
      );
      document.body.style.setProperty(
        "--app-page-header-width",
        `${(_d = (_c = this.config.app.page) == null ? void 0 : _c.maxWidth) != null ? _d : 1200}px`
      );
      const visible = new Map(
        Object.values(this.config.app.layout).filter((region) => region && !region.hidden).flatMap((region) => region.blocks.map((block) => [block.id, block]))
      );
      const next = /* @__PURE__ */ new Map();
      const replaced = [];
      const keptMounts = [];
      const sectionNodes = [];
      const groupIds = /* @__PURE__ */ new Set();
      const renderPlacement = (item) => {
        var _a2, _b2, _c2, _d2, _e2;
        let node;
        if (item.type === "map") {
          const map = this.mapCard;
          node = item.sticky ? this.mapSlot : map;
          if (item.sticky) {
            if (map.parentElement !== this.mapSlot) this.mapSlot.appendChild(map);
            map.dataset.pageSticky = "true";
            map.style.setProperty("--app-page-row-span", String((_a2 = item.rowSpan) != null ? _a2 : 1));
            map.dataset.pageRowSpan = String((_b2 = item.rowSpan) != null ? _b2 : 1);
          } else {
            delete map.dataset.pageSticky;
            map.style.removeProperty("--app-page-sticky-max-height");
          }
          const height = item.height;
          const fixed = typeof height === "number";
          map.dataset.pageAdaptive = String(!fixed);
          if (!sameValue(this.mapPlacement, item)) {
            map.style.setProperty("--app-page-map-height", fixed ? `${height}px` : "auto");
            this.mapPlacement = structuredClone(item);
          }
          map.style.setProperty("--app-page-map-min-height", fixed ? "240px" : `${height.min}px`);
          map.style.setProperty("--app-page-map-max-height", fixed ? "none" : `${height.max}px`);
          map.style.setProperty("--app-page-map-ratio", fixed ? "auto" : String(height.aspectRatio));
          if (item.sticky) {
            map.style.setProperty(
              "--app-page-sticky-max-height",
              fixed ? `${height}px` : `${height.max}px`
            );
          }
        } else {
          const block = visible.get(item.blockId);
          if (!block) return null;
          const surface = (_c2 = item.surface) != null ? _c2 : "card";
          const previous = this.blocks.get(block.id);
          if (previous && previous.surface === surface && (sameValue(previous.block, block) || patchAssistantBlockTitle(previous.node, previous.block, block))) {
            node = previous.node;
            if (block.type === "customMount") keptMounts.push(block.id);
          } else {
            node = renderBlock(block, surface);
            replaced.push(block.id);
          }
          const title = node.querySelector(":scope > .app-block-title");
          if (title) title.hidden = item.showTitle === false;
          const label = "title" in block ? block.title : void 0;
          const accessibleTitle = label != null ? label : block.type === "assistant" ? runtimeText("aiChat") : void 0;
          if (item.showTitle === false && accessibleTitle) {
            node.setAttribute("role", "group");
            node.setAttribute("aria-label", accessibleTitle);
          } else {
            node.removeAttribute("role");
            node.removeAttribute("aria-label");
          }
          next.set(block.id, { block, node, surface });
        }
        node.style.setProperty("--app-page-span", String(item.span));
        node.style.setProperty("--app-page-row-span", String((_d2 = item.rowSpan) != null ? _d2 : 1));
        node.dataset.pageRowSpan = String((_e2 = item.rowSpan) != null ? _e2 : 1);
        return node;
      };
      for (const section of appPageSections(this.config.app)) {
        let host = this.sections.get(section.id);
        if (!host) {
          host = document.createElement("section");
          host.className = "app-page-section";
          host.dataset.pageSection = section.id;
          const title2 = document.createElement("h2");
          title2.className = "app-page-section-title";
          const label = document.createElement("span");
          label.className = "app-page-section-title-text";
          title2.appendChild(label);
          const grid2 = document.createElement("div");
          grid2.className = "app-page-grid";
          host.append(title2, grid2);
          this.sections.set(section.id, host);
        }
        const title = host.firstElementChild;
        const placements = appPagePlacements(section.items);
        const placement = placements[0];
        const assistantOnly = placements.length === 1 && (placement == null ? void 0 : placement.type) === "block" && ((_e = visible.get(placement.blockId)) == null ? void 0 : _e.type) === "assistant";
        title.firstElementChild.textContent = (_f = section.title) != null ? _f : "";
        title.hidden = !section.title;
        host.classList.toggle("app-ai-chat-region", assistantOnly && !!section.title);
        title.classList.toggle("app-region-title", section.region !== void 0);
        if (section.region) host.dataset.region = section.region;
        else delete host.dataset.region;
        const grid = host.lastElementChild;
        const children2 = [];
        for (const item of section.items) {
          if (item.type === "group") {
            groupIds.add(item.id);
            let group = this.groups.get(item.id);
            if (!group) {
              group = document.createElement("div");
              group.className = "app-page-grid app-page-group";
              group.dataset.pageGroup = item.id;
              this.groups.set(item.id, group);
            }
            group.style.setProperty("--app-page-span", String(item.span));
            group.style.setProperty("--app-page-row-span", String((_g = item.rowSpan) != null ? _g : 1));
            group.classList.toggle("app-content-columns", item.flow === "columns");
            const nodes = item.items.flatMap((placement2) => {
              const node = renderPlacement(placement2);
              return node ? [node] : [];
            });
            orderChildren(group, nodes);
            if (nodes.length > 0) children2.push(group);
          } else {
            const node = renderPlacement(item);
            if (node) children2.push(node);
          }
        }
        orderChildren(grid, children2);
        host.hidden = children2.length === 0;
        sectionNodes.push(host);
      }
      orderChildren(this.root, sectionNodes);
      for (const [id, section] of this.sections) {
        if (!sectionNodes.includes(section)) this.sections.delete(id);
      }
      for (const id of this.groups.keys()) {
        if (!groupIds.has(id)) this.groups.delete(id);
      }
      const removed = [...this.blocks.keys()].filter((id) => !next.has(id));
      this.blocks = next;
      this.flow.refresh(true);
      return { replaced, removed, keptMounts };
    }
    reviewGaps() {
      return this.flow.reviewGaps();
    }
    dispose() {
      this.flow.dispose();
      document.body.style.removeProperty("--app-page-header-width");
      document.body.classList.remove("app-page-layout");
    }
  };

  // src/frame/pointer-input.ts
  function readGraphicLayerInfo(graphic) {
    if (isRecord3(graphic == null ? void 0 : graphic.layer)) {
      return graphic.layer;
    }
    return isRecord3(graphic == null ? void 0 : graphic.sourceLayer) ? graphic.sourceLayer : null;
  }
  function readHitTestGraphicMatch(result) {
    if (!result.graphic) {
      return null;
    }
    const hitLayer = isRecord3(result.layer) ? result.layer : null;
    const layer = typeof (hitLayer == null ? void 0 : hitLayer.id) === "string" && hitLayer.id ? hitLayer : readGraphicLayerInfo(result.graphic);
    return typeof (layer == null ? void 0 : layer.id) === "string" && layer.id ? { graphic: result.graphic, layer } : null;
  }
  function readScreenAnchor(event) {
    if (!isRecord3(event)) {
      return null;
    }
    return typeof event.x === "number" && Number.isFinite(event.x) && typeof event.y === "number" && Number.isFinite(event.y) ? { x: event.x, y: event.y } : null;
  }
  function readPointerInput(event) {
    const point = readScreenAnchor(event);
    if (!point || !isRecord3(event)) {
      return null;
    }
    const nativeEvent = isRecord3(event.native) ? event.native : null;
    const button = typeof event.button === "number" ? event.button : typeof (nativeEvent == null ? void 0 : nativeEvent.button) === "number" ? nativeEvent.button : void 0;
    return button === void 0 ? point : { ...point, button };
  }
  function readRuntimeMapLocation(value) {
    const candidate = isRecord3(value) && typeof value.toJSON === "function" ? value.toJSON() : value;
    if (!isRecord3(candidate) || !Number.isFinite(candidate.x) || !Number.isFinite(candidate.y)) {
      return null;
    }
    const spatialReference = isRecord3(candidate.spatialReference) ? {
      ...Number.isFinite(candidate.spatialReference.wkid) ? { wkid: candidate.spatialReference.wkid } : {},
      ...typeof candidate.spatialReference.wkt === "string" ? { wkt: candidate.spatialReference.wkt } : {}
    } : void 0;
    return {
      x: candidate.x,
      y: candidate.y,
      ...spatialReference && Object.keys(spatialReference).length > 0 ? { spatialReference } : {}
    };
  }
  function readSelectionSuggestionState(payload) {
    if (!Number.isSafeInteger(payload.selectionRevision) || payload.selectionRevision <= 0) {
      throw new Error("set-selection-suggestions requires a positive selectionRevision.");
    }
    const selectionRevision = payload.selectionRevision;
    if (payload.status === "clear" || payload.status === "loading" || payload.status === "error") {
      return { status: payload.status, selectionRevision };
    }
    if (payload.status !== "ready" || !Array.isArray(payload.suggestions)) {
      throw new Error("set-selection-suggestions requires clear, loading, ready, or error state.");
    }
    const suggestions = payload.suggestions.flatMap((value) => {
      if (!isRecord3(value) || Object.keys(value).some((key) => key !== "id" && key !== "title")) {
        return [];
      }
      const id = typeof value.id === "string" ? value.id.trim() : "";
      const title = typeof value.title === "string" ? value.title.trim() : "";
      return id && id.length <= 128 && title && title.length <= 120 ? [{ id, title }] : [];
    });
    if (suggestions.length !== payload.suggestions.length || suggestions.length > 3) {
      throw new Error("set-selection-suggestions contains an invalid suggestion presentation.");
    }
    return { status: "ready", selectionRevision, suggestions };
  }

  // src/frame/program-actions.ts
  function assertProgramScopeActive(scope) {
    if (!scope.active) {
      throw new Error("This app program context is no longer active.");
    }
  }
  async function runCleanupCallbacks(callbacks, returnedCleanup) {
    let failure2;
    while (callbacks.length > 0) {
      const callback = callbacks.pop();
      if (!callback) {
        continue;
      }
      try {
        await callback();
      } catch (error) {
        failure2 != null ? failure2 : failure2 = error;
      }
    }
    if (returnedCleanup) {
      try {
        await returnedCleanup();
      } catch (error) {
        failure2 != null ? failure2 : failure2 = error;
      }
    }
    if (failure2) {
      throw failure2;
    }
  }
  var ProgramActionRegistry = class {
    constructor(behaviors) {
      __publicField(this, "behaviors", behaviors);
    }
    register(scope, actionId, handler) {
      assertProgramScopeActive(scope);
      const id = actionId.trim();
      if (!id) {
        throw new Error("App actions require a non-empty actionId.");
      }
      if (typeof handler !== "function") {
        throw new Error(`App action "${id}" requires a function handler.`);
      }
      if (scope.actions.has(id)) {
        throw new Error(`App action "${id}" is already registered in this module context.`);
      }
      const owner = [...this.behaviors.values()].find(
        (behavior) => behavior.scope !== scope && behavior.status === "active" && behavior.scope.active && behavior.scope.actions.has(id)
      );
      if (owner) {
        throw new Error(`App action "${id}" is already registered by behavior "${owner.record.id}".`);
      }
      scope.actions.set(id, handler);
      return Object.freeze({
        remove: () => {
          assertProgramScopeActive(scope);
          if (scope.actions.get(id) === handler) {
            scope.actions.delete(id);
          }
        }
      });
    }
    /** The handler an active behavior registered for `actionId`, if one did. */
    findActive(actionId) {
      for (const behavior of this.behaviors.values()) {
        if (behavior.status === "active" && behavior.scope.active) {
          const handler = behavior.scope.actions.get(actionId);
          if (handler) {
            return handler;
          }
        }
      }
      return void 0;
    }
    activeActionIds() {
      return [
        ...new Set(
          [...this.behaviors.values()].filter((behavior) => behavior.status === "active" && behavior.scope.active).flatMap((behavior) => [...behavior.scope.actions.keys()])
        )
      ].sort();
    }
    has(localActions, actionId, allowActiveActionInvocation) {
      const id = actionId.trim();
      return !!id && (localActions.has(id) || allowActiveActionInvocation && this.findActive(id) !== void 0);
    }
    list(localActions, allowActiveActionInvocation) {
      return [
        .../* @__PURE__ */ new Set([
          ...localActions.keys(),
          ...allowActiveActionInvocation ? this.activeActionIds() : []
        ])
      ].sort();
    }
    resolve(localActions, actionId, allowActiveActionInvocation) {
      const id = actionId.trim();
      if (!id) {
        throw new Error("App actions require a non-empty actionId.");
      }
      const local = localActions.get(id);
      if (local) {
        return { actionId: id, handler: local };
      }
      if (allowActiveActionInvocation) {
        const active = this.findActive(id);
        if (active) {
          return { actionId: id, handler: active };
        }
      }
      const available = this.list(localActions, allowActiveActionInvocation);
      throw new Error(
        `No app action "${id}" is registered. Registered actions: ${available.join(", ") || "none"}.`
      );
    }
  };

  // src/frame/regions.ts
  function markAssistantHeading(heading, region) {
    const block = region.blocks[0];
    if (!region.title && region.blocks.length === 1 && (block == null ? void 0 : block.type) === "assistant")
      heading.dataset.assistantTitleBlock = block.id;
    else delete heading.dataset.assistantTitleBlock;
  }
  function regionElement(name) {
    return document.getElementById(`app-region-${name}`);
  }
  function regionTitle(region) {
    return appRegionHeading(region, runtimeText("aiChat"));
  }
  function regionWidthProperty(name) {
    if (name === "left") {
      return "--app-left-region-width";
    }
    if (name === "right") {
      return "--app-right-region-width";
    }
    return null;
  }
  function setFloatingPlacement(host, region) {
    if (host.dataset.floatingPosition !== region.floatingPosition) {
      if (region.floatingPosition) host.dataset.floatingPosition = region.floatingPosition;
      else delete host.dataset.floatingPosition;
    }
    if (host.dataset.floatingAlignment !== region.floatingAlignment) {
      if (region.floatingAlignment) host.dataset.floatingAlignment = region.floatingAlignment;
      else delete host.dataset.floatingAlignment;
    }
  }
  function renderRegion(name, region, previous) {
    var _a;
    const host = regionElement(name);
    if (!host) {
      return [];
    }
    const visible = region !== void 0 && !region.hidden && region.blocks.length > 0;
    const kept = visible ? keepableMounts(host, previous, region) : /* @__PURE__ */ new Map();
    const keptBody = kept.size > 0 ? host.querySelector(":scope > .app-region-body") : null;
    const preferredWidthProperty = regionWidthProperty(name);
    const layout = document.querySelector("main.app-main");
    layout == null ? void 0 : layout.style.removeProperty(preferredWidthProperty != null ? preferredWidthProperty : "");
    host.setAttribute("data-region", name);
    if (keptBody) {
      const keptNodes = new Set(kept.values());
      [...host.children].filter((child) => child !== keptBody).forEach((child) => child.remove());
      [...keptBody.children].filter((child) => !keptNodes.has(child)).forEach((child) => child.remove());
    } else {
      host.replaceChildren();
    }
    host.hidden = !visible;
    if (!visible) {
      return [];
    }
    setFloatingPlacement(host, region);
    host.style.removeProperty("width");
    host.style.removeProperty("height");
    if (region.width) {
      if (preferredWidthProperty) {
        layout == null ? void 0 : layout.style.setProperty(preferredWidthProperty, region.width);
      } else {
        host.style.width = region.width;
      }
    }
    if (region.height) {
      host.style.height = region.height;
    }
    host.removeAttribute("data-collapsed");
    const heading = regionTitle(region);
    host.classList.toggle(
      "app-ai-chat-region",
      region.blocks.length === 1 && ((_a = region.blocks[0]) == null ? void 0 : _a.type) === "assistant"
    );
    if (heading) {
      const title = document.createElement("h2");
      title.className = "app-region-title";
      markAssistantHeading(title, region);
      if (region.icon) {
        title.appendChild(createIcon(region.icon));
      }
      const label = document.createElement("span");
      label.className = "app-region-title-text";
      label.textContent = heading;
      title.appendChild(label);
      host.insertBefore(title, keptBody);
      if (preferredWidthProperty && layout) {
        title.appendChild(foldControl(name, host, layout, preferredWidthProperty, region, label));
      }
    }
    const body = keptBody != null ? keptBody : document.createElement("div");
    body.className = "app-region-body";
    let next = body.firstElementChild;
    region.blocks.forEach((block) => {
      const node = kept.get(block.id);
      if (node) {
        next = node.nextElementSibling;
      } else {
        body.insertBefore(renderBlock(block), next);
      }
    });
    if (!keptBody) {
      host.appendChild(body);
    }
    return [...kept.keys()];
  }
  function keepableMounts(host, previous, next) {
    const body = host.querySelector(":scope > .app-region-body");
    const kept = /* @__PURE__ */ new Map();
    if (host.hidden || !body || !previous || body.children.length !== previous.blocks.length) {
      return kept;
    }
    let lastIndex = -1;
    for (const block of next.blocks) {
      const index = block.type === "customMount" ? previous.blocks.findIndex((candidate) => candidate.id === block.id) : -1;
      if (index > lastIndex && sameValue(block, previous.blocks[index])) {
        kept.set(block.id, body.children[index]);
        lastIndex = index;
      }
    }
    return kept;
  }
  function patchRegionBlocks(name, previous, next) {
    var _a, _b;
    const host = regionElement(name);
    const body = host == null ? void 0 : host.querySelector(":scope > .app-region-body");
    const label = host == null ? void 0 : host.querySelector(
      ":scope > .app-region-title > .app-region-title-text"
    );
    const previousTitle = previous ? regionTitle(previous) : void 0;
    const nextTitle = regionTitle(next);
    if (!host || host.hidden || !body || !previous || previous.hidden !== next.hidden || previousTitle !== nextTitle && (!previousTitle || !nextTitle || !label) || previous.icon !== next.icon || previous.width !== next.width || previous.height !== next.height || previous.collapsed !== next.collapsed || previous.blocks.length !== next.blocks.length || body.children.length !== next.blocks.length || previous.blocks.some((block, index) => block.id !== next.blocks[index].id)) {
      return null;
    }
    setFloatingPlacement(host, next);
    if (label == null ? void 0 : label.parentElement) markAssistantHeading(label.parentElement, next);
    host.classList.toggle(
      "app-ai-chat-region",
      next.blocks.length === 1 && ((_a = next.blocks[0]) == null ? void 0 : _a.type) === "assistant"
    );
    if (label && nextTitle && label.textContent !== nextTitle) {
      label.textContent = nextTitle;
      (_b = host.querySelector(":scope > .app-region-title > .app-region-fold")) == null ? void 0 : _b.setAttribute("text", foldText(host.hasAttribute("data-collapsed"), nextTitle));
    }
    const replaced = [];
    next.blocks.forEach((block, index) => {
      const previousBlock = previous.blocks[index];
      const node = body.children[index];
      if (sameValue(block, previousBlock) || patchAssistantBlockTitle(node, previousBlock, block))
        return;
      node.replaceWith(renderBlock(block));
      replaced.push(block.id);
    });
    return replaced;
  }
  function foldText(folded, title) {
    if (!title) {
      return runtimeText(folded ? "expandUntitledPanel" : "collapseUntitledPanel");
    }
    return runtimeText(folded ? "expandPanel" : "collapsePanel", { title });
  }
  var FOLDED_WIDTH = "3rem";
  function foldControl(name, host, layout, widthProperty, region, label) {
    const action = document.createElement("calcite-action");
    action.className = "app-region-fold";
    action.setAttribute("scale", "s");
    const apply = (folded) => {
      host.toggleAttribute("data-collapsed", folded);
      const towardEdge = name === "left" ? "chevrons-left" : "chevrons-right";
      const awayFromEdge = name === "left" ? "chevrons-right" : "chevrons-left";
      action.setAttribute("icon", folded ? awayFromEdge : towardEdge);
      action.setAttribute("text", foldText(folded, label.textContent || void 0));
      if (folded) {
        layout.style.setProperty(widthProperty, FOLDED_WIDTH);
      } else if (region.width) {
        layout.style.setProperty(widthProperty, region.width);
      } else {
        layout.style.removeProperty(widthProperty);
      }
    };
    action.addEventListener("click", () => apply(!host.hasAttribute("data-collapsed")));
    apply(region.collapsed === true);
    return action;
  }
  function renderRegions(config) {
    ["header", "left", "right", "footer"].forEach((name) => {
      renderRegion(name, config.app.layout[name]);
    });
  }
  function installDockedReadingOrder() {
    var _a;
    const main = document.querySelector("main.app-main");
    const left = regionElement("left");
    const map = document.getElementById("app-view");
    const right = regionElement("right");
    if (!main || !left || !map || !right) {
      throw new Error("Docked reading order requires the map and side regions.");
    }
    left.slot = "left";
    map.slot = "map";
    right.slot = "right";
    const shadow = (_a = main.shadowRoot) != null ? _a : main.attachShadow({ mode: "open" });
    if (!shadow.hasChildNodes()) {
      const style = document.createElement("style");
      style.textContent = "slot { display: contents; }";
      const slots = ["left", "map", "right"].map((name) => {
        const slot = document.createElement("slot");
        slot.name = name;
        return slot;
      });
      shadow.append(style, ...slots);
    }
    const leftSlot = shadow.querySelector('slot[name="left"]');
    const mapSlot = shadow.querySelector('slot[name="map"]');
    if (!leftSlot || !mapSlot || !shadow.querySelector('slot[name="right"]')) {
      throw new Error("Docked reading order requires the map and side slots.");
    }
    const update = () => {
      const mapFirst = window.innerWidth <= 640 && (!left.hidden || !right.hidden) || window.innerWidth <= 900 && !left.hidden && !right.hidden;
      if (mapFirst && mapSlot.nextElementSibling !== leftSlot) {
        shadow.insertBefore(mapSlot, leftSlot);
      } else if (!mapFirst && leftSlot.nextElementSibling !== mapSlot) {
        shadow.insertBefore(leftSlot, mapSlot);
      }
    };
    const visibility = new MutationObserver(update);
    visibility.observe(left, { attributes: true, attributeFilter: ["hidden"] });
    visibility.observe(right, { attributes: true, attributeFilter: ["hidden"] });
    window.addEventListener("resize", update);
    update();
    return () => {
      visibility.disconnect();
      window.removeEventListener("resize", update);
    };
  }

  // src/frame/result-layers.ts
  var RESULT_LAYER_GEOMETRY_TYPES = /* @__PURE__ */ new Set(["point", "multipoint", "polyline", "polygon"]);
  function isGraphicLike(value) {
    return typeof (value == null ? void 0 : value.getObjectId) === "function";
  }
  async function createResultLayer(options, assertActive, context) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const id = typeof options.id === "string" ? options.id.trim() : "";
    if (!id) {
      throw new Error("createResultLayer requires a layer id.");
    }
    if (!RESULT_LAYER_GEOMETRY_TYPES.has(options.geometryType)) {
      throw new Error(
        `createResultLayer requires geometryType "point", "multipoint", "polyline" or "polygon"; received ${JSON.stringify(options.geometryType)}.`
      );
    }
    const objectIdField = ((_a = options.objectIdField) == null ? void 0 : _a.trim()) || "OBJECTID";
    const existing = (_c = (_b = context.map).findLayerById) == null ? void 0 : _c.call(_b, id);
    if (existing && !context.isBehaviorOwned(id) && !context.objectIdCounters.has(id)) {
      throw new Error(
        `Layer "${id}" is already in the map document. A result layer needs an id of its own.`
      );
    }
    const [FeatureLayer, Graphic] = await Promise.all([
      context.importModule("esri/layers/FeatureLayer"),
      context.importModule("esri/Graphic")
    ]);
    assertActive();
    let layer = existing;
    if (!layer) {
      const spatialReference = context.view.spatialReference;
      layer = new FeatureLayer({
        id,
        title: (_d = options.title) != null ? _d : id,
        source: [],
        objectIdField,
        fields: [
          { name: objectIdField, type: "oid" },
          ...((_e = options.fields) != null ? _e : []).filter((field) => field.name !== objectIdField)
        ],
        geometryType: options.geometryType,
        ...spatialReference !== void 0 ? { spatialReference } : {},
        ...options.renderer !== void 0 ? { renderer: options.renderer } : {},
        ...options.popupTemplate !== void 0 ? { popupTemplate: options.popupTemplate } : {}
      });
      (_g = (_f = context.map).add) == null ? void 0 : _g.call(_f, layer);
    }
    const resultLayer = layer;
    const counter = (_h = context.objectIdCounters.get(id)) != null ? _h : { next: 1 };
    context.objectIdCounters.set(id, counter);
    const replace = async (features) => {
      var _a2, _b2, _c2, _d2, _e2, _f2, _g2;
      assertActive();
      await ((_a2 = resultLayer.load) == null ? void 0 : _a2.call(resultLayer));
      const objectIds = (_c2 = await ((_b2 = resultLayer.queryObjectIds) == null ? void 0 : _b2.call(resultLayer))) != null ? _c2 : [];
      assertActive();
      const addFeatures = features.map((feature) => {
        var _a3;
        const graphic = isGraphicLike(feature) ? feature : new Graphic(feature);
        graphic.attributes = { ...(_a3 = graphic.attributes) != null ? _a3 : {}, [objectIdField]: counter.next };
        counter.next += 1;
        return graphic;
      });
      const result = await resultLayer.applyEdits({
        deleteFeatures: objectIds.map((objectId) => ({ objectId })),
        addFeatures
      });
      const rejected = [
        ...(_d2 = result == null ? void 0 : result.deleteFeatureResults) != null ? _d2 : [],
        ...(_e2 = result == null ? void 0 : result.addFeatureResults) != null ? _e2 : []
      ].find((entry2) => entry2 == null ? void 0 : entry2.error);
      if (rejected == null ? void 0 : rejected.error) {
        throw new Error(
          `Result layer "${id}" rejected an edit: ${(_g2 = (_f2 = rejected.error.message) != null ? _f2 : rejected.error.name) != null ? _g2 : "unknown error"}.`
        );
      }
      return { added: addFeatures.length, removed: objectIds.length };
    };
    return {
      layer: resultLayer,
      replaceFeatures: replace,
      clear: async () => ({ removed: (await replace([])).removed })
    };
  }

  // src/frame/runtime-selection-controller.ts
  var RUNTIME_SELECTION_MAX_FEATURES = FEATURE_SELECTION_SNAPSHOT_MAX_OBJECT_IDS;
  function selectRuntimeClickFeatures(matches) {
    var _a, _b, _c;
    const first = matches.find((match) => readStableFeatureId(match) !== null);
    if (!first) {
      return null;
    }
    const ids = [];
    const graphics = [];
    const selectedMatches = [];
    const seen = /* @__PURE__ */ new Set();
    const popupTemplate = (_c = first.layer.popupTemplate) != null ? _c : (_b = (_a = first.layer).createPopupTemplate) == null ? void 0 : _b.call(_a);
    for (const match of matches) {
      if (match.layer.id !== first.layer.id) {
        continue;
      }
      const featureId = readStableFeatureId(match);
      if (featureId === null || seen.has(featureId)) {
        continue;
      }
      seen.add(featureId);
      ids.push(featureId);
      graphics.push(withPopupTemplate(match.graphic, popupTemplate));
      selectedMatches.push(match);
      if (ids.length === RUNTIME_SELECTION_MAX_FEATURES) {
        break;
      }
    }
    return ids.length > 0 ? { layerId: first.layer.id, ids, graphics, matches: selectedMatches } : null;
  }
  function readStableFeatureId(match) {
    var _a, _b, _c, _d;
    const direct = (_b = (_a = match.graphic).getObjectId) == null ? void 0 : _b.call(_a);
    if (typeof direct === "string" || typeof direct === "number") {
      const value2 = String(direct).trim();
      return value2 || null;
    }
    const field = (_c = match.layer.objectIdField) == null ? void 0 : _c.trim();
    if (!field) {
      return null;
    }
    const attribute = (_d = match.graphic.attributes) == null ? void 0 : _d[field];
    if (typeof attribute !== "string" && typeof attribute !== "number") {
      return null;
    }
    const value = String(attribute).trim();
    return value || null;
  }
  function withPopupTemplate(graphic, popupTemplate) {
    if (graphic.popupTemplate == null) {
      graphic.popupTemplate = popupTemplate;
    }
    return graphic;
  }

  // src/frame/script-execution.ts
  var MAX_RESULT_JSON_LENGTH = 64 * 1024;
  var MAX_ERROR_LENGTH = 8 * 1024;
  function failure(code, error, startedAt) {
    const source = error instanceof Error ? error : new Error(String(error));
    const location = appSourceLocation(source);
    return {
      status: "failed",
      durationMs: Date.now() - startedAt,
      error: {
        code,
        message: truncate(source.message, MAX_ERROR_LENGTH),
        ...source.stack ? { stack: truncate(source.stack, MAX_ERROR_LENGTH) } : {},
        ...location ? { location } : {}
      }
    };
  }
  async function runWithTimeout(execute, timeoutMs) {
    const startedAt = Date.now();
    let timeout;
    try {
      return await Promise.race([
        execute().then(
          (result) => ({
            status: "succeeded",
            durationMs: Date.now() - startedAt,
            result
          }),
          (error) => timedFailure("SCRIPT_RUNTIME_ERROR", error, startedAt)
        ),
        new Promise((resolve) => {
          timeout = setTimeout(
            () => resolve({
              status: "timed-out",
              durationMs: Date.now() - startedAt,
              error: {
                code: "SCRIPT_TIMEOUT",
                message: `The app script did not settle within ${timeoutMs} ms. It may continue running in the app, but its later changes cannot be persisted by this command.`
              }
            }),
            timeoutMs
          );
        })
      ]);
    } finally {
      if (timeout) {
        clearTimeout(timeout);
      }
    }
  }
  function toCloneSafeResult(value) {
    if (value === void 0) {
      return { kind: "undefined" };
    }
    if (typeof value === "string") {
      return toBoundedStringResult(value);
    }
    try {
      const seen = /* @__PURE__ */ new WeakSet();
      const json = JSON.stringify(value, (_key, candidate) => {
        if (typeof candidate === "bigint") {
          return candidate.toString();
        }
        if (typeof candidate === "function") {
          return "[Function]";
        }
        if (candidate instanceof Error) {
          return {
            name: candidate.name,
            message: candidate.message,
            ...candidate.stack ? { stack: candidate.stack } : {}
          };
        }
        if (candidate && typeof candidate === "object") {
          if (seen.has(candidate)) {
            return "[Circular]";
          }
          seen.add(candidate);
        }
        return candidate;
      });
      if (json === void 0) {
        return toBoundedStringResult(String(value));
      }
      return json.length <= MAX_RESULT_JSON_LENGTH ? { kind: "json", value: json } : {
        kind: "truncated",
        preview: json.slice(0, MAX_RESULT_JSON_LENGTH),
        originalLength: json.length
      };
    } catch {
      return toBoundedStringResult(String(value));
    }
  }
  function toBoundedStringResult(value) {
    return value.length <= MAX_RESULT_JSON_LENGTH ? { kind: "string", value } : {
      kind: "truncated",
      preview: value.slice(0, MAX_RESULT_JSON_LENGTH),
      originalLength: value.length
    };
  }
  function truncate(value, maximum) {
    return value.length <= maximum ? value : `${value.slice(0, maximum)}…`;
  }
  function timedFailure(code, error, startedAt) {
    const result = failure(code, error, startedAt);
    return {
      status: result.status,
      durationMs: result.durationMs,
      error: result.error
    };
  }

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
  var APP_DESIGN_LOGO_CLASS = "app-brand";

  // src/frame/theme.ts
  var ARCGIS_THEME_HREF_PATTERN = /\/esri\/themes\/(?:light|dark)\//u;
  function currentAppMode() {
    const mode = document.documentElement.dataset.theme;
    return isAppThemeMode(mode) ? mode : "light";
  }
  function applyAppTheme(mode) {
    document.documentElement.dataset.theme = mode;
    document.body.classList.toggle("calcite-mode-dark", mode === "dark");
    document.body.classList.toggle("calcite-mode-light", mode === "light");
    swapArcgisThemeStylesheet(mode);
    restampCalciteMode(mode);
  }
  function applyAppDesign(tokens) {
    var _a;
    const style = document.getElementById(APP_DESIGN_STYLE_ID);
    const surface = resolveAppSurface(tokens);
    if (style) style.textContent = renderAppDesignStyles({ ...tokens, ...surface });
    document.documentElement.dataset.design = "";
    document.documentElement.dataset.appMotion = surface.style.motion;
    document.documentElement.dataset.appElevation = (_a = surface.style.elevation) != null ? _a : "glass";
  }
  function currentAccentColor(fallback) {
    const value = getComputedStyle(document.body).getPropertyValue("--calcite-color-brand").trim();
    return /^#[0-9a-f]{6}$/iu.test(value) ? value.toLowerCase() : fallback;
  }
  function swapArcgisThemeStylesheet(mode) {
    const themeLink = document.getElementById(APP_ARCGIS_THEME_LINK_ID);
    if (themeLink && !themeLink.getAttribute("href")) {
      themeLink.setAttribute("href", `${ARCGIS_JS_BASE_URL}esri/themes/${mode}/main.css`);
      return;
    }
    const links = document.head.querySelectorAll('link[rel="stylesheet"]');
    links.forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || !ARCGIS_THEME_HREF_PATTERN.test(href)) {
        return;
      }
      const next = href.replace(ARCGIS_THEME_HREF_PATTERN, `/esri/themes/${mode}/`);
      if (next !== href) {
        link.setAttribute("href", next);
      }
    });
  }
  function restampCalciteMode(mode) {
    const stale = mode === "dark" ? "calcite-mode-light" : "calcite-mode-dark";
    document.querySelectorAll(`.${stale}`).forEach((element2) => {
      element2.classList.remove(stale);
      element2.classList.add(`calcite-mode-${mode}`);
    });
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
  function rememberViewerMode(appId, appMode, mode) {
    try {
      if (mode === appMode) localStorage.removeItem(viewerModeKey(appId));
      else localStorage.setItem(viewerModeKey(appId), JSON.stringify({ mode, appMode }));
    } catch {
    }
  }
  function forgetViewerMode(appId) {
    try {
      localStorage.removeItem(viewerModeKey(appId));
    } catch {
    }
  }
  function applyAppLogo(logo) {
    var _a;
    (_a = document.querySelector(`.${APP_DESIGN_LOGO_CLASS}`)) == null ? void 0 : _a.remove();
    const identity = document.querySelector(".app-identity");
    if (!logo || !identity) {
      logoProblems.clear();
      return;
    }
    const brand = document.createElement("div");
    brand.className = APP_DESIGN_LOGO_CLASS;
    for (const [mode, src] of [
      ["light", logo.light],
      ["dark", logo.dark]
    ]) {
      if (!src) continue;
      const image = document.createElement("img");
      image.className = `app-brand-logo app-brand-logo-${mode}`;
      image.src = src;
      image.alt = logo.alt;
      brand.append(image);
    }
    identity.before(brand);
    guardAppLogo();
  }
  var logoProblems = /* @__PURE__ */ new Set();
  function guardAppLogo() {
    logoProblems.clear();
    document.querySelectorAll(".app-brand-logo").forEach((image) => {
      var _a;
      const mode = image.classList.contains("app-brand-logo-dark") ? "dark" : "light";
      (_a = image.decode) == null ? void 0 : _a.call(image).catch(() => {
        if (!image.isConnected) return;
        image.remove();
        logoProblems.add(`The design's ${mode} logo is not an image the browser can draw.`);
      });
    });
  }
  function brokenLogos() {
    return [...logoProblems];
  }

  // src/frame/theme-boot.ts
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

  // src/frame/view.ts
  var MODULE_IDS = [
    "esri/WebMap",
    "esri/WebScene",
    "esri/Basemap",
    "esri/views/MapView",
    "esri/views/SceneView",
    "esri/layers/FeatureLayer",
    "esri/layers/GraphicsLayer",
    "esri/layers/GroupLayer",
    "esri/Graphic",
    "esri/Viewpoint",
    "esri/identity/IdentityManager",
    "esri/config"
  ];
  function collectionLength(value) {
    const collection = asRecord(value);
    const length = collection == null ? void 0 : collection.length;
    if (typeof length === "number") {
      return length;
    }
    return typeof (collection == null ? void 0 : collection.toArray) === "function" ? collection.toArray().length : 0;
  }
  function declaresBasemapLayers(document2, map) {
    const baseMap = asRecord(document2.baseMap);
    if (Array.isArray(baseMap == null ? void 0 : baseMap.baseMapLayers) && baseMap.baseMapLayers.length > 0) {
      return true;
    }
    const basemap = asRecord(map.basemap);
    return Boolean(basemap) && (collectionLength(basemap == null ? void 0 : basemap.baseLayers) > 0 || collectionLength(basemap == null ? void 0 : basemap.referenceLayers) > 0);
  }
  function observeViewResize(container, view) {
    if (typeof ResizeObserver === "undefined") {
      return () => void 0;
    }
    let scheduled = false;
    const observer = new ResizeObserver(() => {
      if (scheduled) {
        return;
      }
      scheduled = true;
      requestAnimationFrame(() => {
        var _a;
        scheduled = false;
        (_a = view.resize) == null ? void 0 : _a.call(view);
      });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }
  function suppressViewFocusFrame(container) {
    container.style.setProperty("--arcgis-internal-view-outline", "none");
    container.style.setProperty("--esri-view-outline", "none");
  }
  function restoreBuiltInTerrain(map, mapDocument) {
    const ground = asRecord(mapDocument.ground);
    const groundId = typeof (ground == null ? void 0 : ground.groundId) === "string" ? ground.groundId.trim() : "";
    if (!groundId) {
      return void 0;
    }
    const customGroundLayers = readGroundLayers(map.ground);
    map.ground = groundId;
    const restoredGround = asRecord(map.ground);
    const restoredGroundLayers = asRecord(restoredGround == null ? void 0 : restoredGround.layers);
    const addGroundLayer = restoredGroundLayers == null ? void 0 : restoredGroundLayers.add;
    if (typeof addGroundLayer !== "function") {
      return groundId;
    }
    customGroundLayers.forEach((layer) => addGroundLayer.call(restoredGroundLayers, layer));
    return groundId;
  }
  function readGroundLayers(ground) {
    var _a;
    const layers = asRecord((_a = asRecord(ground)) == null ? void 0 : _a.layers);
    if (typeof (layers == null ? void 0 : layers.toArray) !== "function") {
      return [];
    }
    const values = layers.toArray();
    return Array.isArray(values) ? values : [];
  }
  function asRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value) ? value : null;
  }
  function readInitialView(viewpoint, scene) {
    const camera = asRecord(viewpoint == null ? void 0 : viewpoint.camera);
    if (scene && camera) {
      return { camera };
    }
    const target = asRecord(viewpoint == null ? void 0 : viewpoint.targetGeometry);
    const scale = typeof (viewpoint == null ? void 0 : viewpoint.scale) === "number" && viewpoint.scale > 0 ? viewpoint.scale : null;
    const rotation = !scene && typeof (viewpoint == null ? void 0 : viewpoint.rotation) === "number" && viewpoint.rotation !== 0 ? { rotation: viewpoint.rotation } : {};
    if (typeof (target == null ? void 0 : target.xmin) === "number" && typeof target.ymin === "number") {
      return { extent: target, ...rotation };
    }
    if (typeof (target == null ? void 0 : target.x) === "number" && typeof target.y === "number") {
      return { center: target, ...scale ? { scale } : {}, ...rotation };
    }
    return scene ? {
      camera: {
        position: { ...DEFAULT_VIEW_CENTER, z: DEFAULT_VIEW_ALTITUDE },
        heading: 0,
        tilt: 0
      }
    } : { center: { ...DEFAULT_VIEW_CENTER }, scale: DEFAULT_VIEW_SCALE };
  }
  function readInitialViewpoint(mapDocument) {
    var _a;
    return asRecord((_a = asRecord(mapDocument.initialState)) == null ? void 0 : _a.viewpoint);
  }
  function initialViewKey(viewpoint) {
    var _a;
    const target = asRecord(viewpoint == null ? void 0 : viewpoint.targetGeometry);
    const position = asRecord((_a = asRecord(viewpoint == null ? void 0 : viewpoint.camera)) == null ? void 0 : _a.position);
    const place = target != null ? target : position ? {
      x: position.x,
      y: position.y,
      ...position.spatialReference ? { spatialReference: position.spatialReference } : {}
    } : null;
    return place ? sortedJson(place) : "";
  }
  function sortedJson(value) {
    return JSON.stringify(value, (_key, nested) => {
      const record = asRecord(nested);
      return record ? Object.fromEntries(Object.entries(record).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) : nested;
    });
  }
  function readOpeningViewpoint(mapDocument, sessionView) {
    const initialViewpoint = readInitialViewpoint(mapDocument);
    return sessionView && sessionView.initialViewKey === initialViewKey(initialViewpoint) ? sessionView.viewpoint : initialViewpoint;
  }
  function initView(config, mapDocument, sessionView = null) {
    const container = document.getElementById("app-view");
    if (!container) {
      return Promise.reject(new Error("The app map container is missing."));
    }
    return new Promise((resolve, reject) => {
      loadArcgisModules(
        MODULE_IDS,
        async (modules, moduleLoader) => {
          var _a, _b, _c, _d, _e, _f, _g;
          try {
            const portalUrl = (_c = (_b = registerRuntimeAuth(modules["esri/identity/IdentityManager"], modules["esri/config"])) != null ? _b : (_a = modules["esri/config"]) == null ? void 0 : _a.portalUrl) != null ? _c : config.nova.origin.portalUrl;
            const scene = isScene(config);
            const Document = modules[scene ? "esri/WebScene" : "esri/WebMap"];
            const View = modules[scene ? "esri/views/SceneView" : "esri/views/MapView"];
            if (!(Document == null ? void 0 : Document.fromJSON) || !View) {
              throw new Error("The ArcGIS Map or View module is unavailable.");
            }
            const { document: readableDocument, collections } = splitRuntimeFeatureCollections(
              mapDocument,
              scene
            );
            const map = Document.fromJSON(readableDocument);
            if (!scene) {
              (_d = map.when) == null ? void 0 : _d.call(
                map,
                () => rememberFeatureCollectionGroups(
                  map,
                  readableDocument,
                  Document
                )
              );
            }
            if (collections.length > 0) {
              restoreFeatureCollections(
                map,
                collections,
                modules["esri/layers/FeatureLayer"],
                modules["esri/layers/GroupLayer"],
                modules["esri/layers/GraphicsLayer"],
                modules["esri/Graphic"]
              );
            }
            if (!declaresBasemapLayers(mapDocument, map)) {
              const Basemap = modules["esri/Basemap"];
              const fallback = (_e = Basemap == null ? void 0 : Basemap.fromId(
                scene ? DEFAULT_BLANK_SCENE_BASEMAP_ID : DEFAULT_BLANK_MAP_BASEMAP_ID
              )) != null ? _e : null;
              if (fallback) {
                map.basemap = fallback;
                void Promise.resolve((_f = fallback.load) == null ? void 0 : _f.call(fallback)).catch((error) => {
                  reportError("the fallback basemap could not be loaded", error);
                });
              }
            }
            const builtInGroundId = scene ? restoreBuiltInTerrain(map, mapDocument) : void 0;
            const appPresentation = config.nova.presentationMode === "app";
            suppressViewFocusFrame(container);
            const view = new View({
              container,
              map,
              popup: appPresentation ? { defaultPopupTemplateEnabled: true } : null,
              popupEnabled: appPresentation,
              ...readInitialView(readOpeningViewpoint(mapDocument, sessionView), scene)
            });
            if (scene) {
              recoverStalledSceneGoTo(view);
            }
            (_g = view.when) == null ? void 0 : _g.call(
              view,
              () => {
                const stopObservingResize = observeViewResize(container, view);
                window.addEventListener("pagehide", stopObservingResize, { once: true });
                const initialViewpoint = readInitialViewpoint(mapDocument);
                resolve({
                  map,
                  view,
                  modules,
                  moduleLoader,
                  ...initialViewpoint ? { initialViewpoint } : {},
                  ...builtInGroundId ? { builtInGroundId } : {},
                  ...portalUrl ? { portalUrl } : {}
                });
              },
              (error) => reject(error)
            );
          } catch (error) {
            reportError("app view could not be initialized", error);
            reject(error);
          }
        },
        reject
      );
    });
  }
  function restoreFeatureCollections(map, collections, FeatureLayer, GroupLayer, GraphicsLayer, Graphic) {
    var _a;
    const document2 = map;
    (_a = document2.when) == null ? void 0 : _a.call(document2, () => {
      var _a2, _b, _c, _d;
      for (const { index, json, parentId, sourceLayerType } of collections) {
        try {
          const layer = sourceLayerType === "graphics" ? readEmbeddedGraphicsCollectionLayer(GraphicsLayer, Graphic, FeatureLayer, json) : isFeatureCollectionGroup(json) ? readEmbeddedFeatureCollectionGroup(GroupLayer, FeatureLayer, json) : readEmbeddedFeatureCollectionLayer(FeatureLayer, json);
          const target = parentId ? (_b = (_a2 = document2.findLayerById) == null ? void 0 : _a2.call(document2, parentId)) == null ? void 0 : _b.layers : document2;
          (_c = target == null ? void 0 : target.add) == null ? void 0 : _c.call(target, layer, index);
        } catch (error) {
          reportError(`the layer "${String((_d = json.title) != null ? _d : json.id)}" could not be restored`, error);
        }
      }
    });
  }
  function recoverStalledSceneGoTo(view) {
    const goTo = view.goTo;
    if (typeof goTo !== "function") {
      return;
    }
    view.goTo = async (target, options) => {
      try {
        return await goTo.call(view, target, options);
      } catch (error) {
        if ((error == null ? void 0 : error.name) !== "GotoAnimation:missing-animation") {
          throw error;
        }
        return await goTo.call(view, target, { ...options, animate: false });
      }
    };
  }

  // src/frame/visualization.ts
  function isRecord5(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }
  function toJson2(value) {
    const candidate = value;
    if (!candidate || typeof candidate.toJSON !== "function") {
      return isRecord5(value) ? value : void 0;
    }
    const json = candidate.toJSON();
    return isRecord5(json) ? json : void 0;
  }
  function readString2(params, key) {
    const value = params[key];
    return typeof value === "string" && value.trim().length > 0 ? value.trim() : void 0;
  }
  function readNumber(params, key) {
    const value = params[key];
    return typeof value === "number" && Number.isFinite(value) ? value : void 0;
  }
  function readFieldNames(params) {
    const values = params.values;
    if (Array.isArray(values)) {
      return values.map((entry2) => isRecord5(entry2) ? entry2.fieldName : void 0).filter((name) => typeof name === "string" && name.length > 0);
    }
    const single = readString2(params, "fieldName");
    return single ? [single] : [];
  }
  async function loadLayer(context, layerId) {
    var _a;
    const layer = context.findLayerById(layerId);
    if (!layer) {
      throw new Error(`The Project Output has no layer "${layerId}".`);
    }
    await ((_a = layer.load) == null ? void 0 : _a.call(layer));
    return layer;
  }
  function resolveAutoRendererOp(layer, params) {
    if (readString2(params, "preferredRenderer") === "simple") {
      return "renderer_location";
    }
    const fieldName = readFieldNames(params)[0];
    if (!fieldName) {
      return "renderer_location";
    }
    const preferred = readString2(params, "preferredRenderer");
    if (preferred === "unique-values") {
      return "renderer_unique_values";
    }
    if (preferred === "class-breaks") {
      return "renderer_class_breaks";
    }
    const fields = Array.isArray(layer.fields) ? layer.fields : [];
    const field = fields.find(
      (entry2) => isRecord5(entry2) && (entry2.name === fieldName || entry2.alias === fieldName)
    );
    const type = isRecord5(field) && typeof field.type === "string" ? field.type : "";
    const numeric = ["small-integer", "integer", "single", "double", "long", "big-integer"].includes(
      type
    );
    return numeric ? "renderer_class_breaks" : "renderer_unique_values";
  }
  function describeRenderer(renderer) {
    if (!renderer) {
      return {};
    }
    const evidence = {};
    if (typeof renderer.type === "string") {
      evidence.rendererType = renderer.type;
    }
    if (typeof renderer.field === "string") {
      evidence.fields = [renderer.field];
    }
    const classBreakInfos = renderer.classBreakInfos;
    if (Array.isArray(classBreakInfos)) {
      evidence.classCount = classBreakInfos.length;
      evidence.classBreaks = classBreakInfos.filter(isRecord5).map((info) => ({
        min: typeof info.minValue === "number" ? info.minValue : void 0,
        max: typeof info.maxValue === "number" ? info.maxValue : void 0,
        label: typeof info.label === "string" ? info.label : void 0
      }));
    }
    const uniqueValueInfos = renderer.uniqueValueInfos;
    if (Array.isArray(uniqueValueInfos)) {
      evidence.uniqueValueCount = uniqueValueInfos.length;
    }
    return evidence;
  }
  async function createRendererVisualization(context, op, layer, params) {
    const view = context.view;
    const fields = readFieldNames(params);
    const field = fields[0];
    const creatorModule = async (moduleId) => await context.importModule(moduleId);
    const call = async (moduleId, method, creatorParams) => {
      const module = await creatorModule(moduleId);
      const creator = module[method];
      if (typeof creator !== "function") {
        throw new Error(
          `The ArcGIS Smart Mapping creator "${method}" is unavailable in this SDK build.`
        );
      }
      const response = await creator({
        layer,
        view,
        ...creatorParams
      });
      return isRecord5(response) ? toJson2(response.renderer) : void 0;
    };
    let renderer;
    switch (op) {
      case "renderer_location":
        renderer = await call("esri/smartMapping/renderers/location", "createRenderer", {});
        break;
      case "renderer_class_breaks":
        if (!field) {
          throw new Error("A class-breaks renderer needs one numeric field from the live layer.");
        }
        renderer = await call("esri/smartMapping/renderers/color", "createClassBreaksRenderer", {
          field,
          ...readString2(params, "classificationMethod") ? { classificationMethod: readString2(params, "classificationMethod") } : {},
          ...readNumber(params, "classCount") ? { numClasses: readNumber(params, "classCount") } : {}
        });
        break;
      case "renderer_unique_values":
        if (!field) {
          throw new Error(
            "A unique-values renderer needs one categorical field from the live layer."
          );
        }
        renderer = await call("esri/smartMapping/renderers/type", "createRenderer", { field });
        break;
      case "renderer_heatmap":
        renderer = await call("esri/smartMapping/renderers/heatmap", "createRenderer", {
          ...field ? { field } : {}
        });
        break;
      default:
        throw new Error(`Visualization operation "${op}" has no creator on this surface.`);
    }
    if (!renderer) {
      throw new Error(`The creator for "${op}" returned no renderer.`);
    }
    return {
      properties: { renderer },
      evidence: { ...describeRenderer(renderer), ...fields.length > 1 ? { fields } : {} }
    };
  }
  function resolveFieldName(layer, requested) {
    var _a, _b, _c, _d, _e;
    const fields = Array.isArray(layer.fields) ? layer.fields.filter(isRecord5) : [];
    const match = (_c = (_b = (_a = fields.find((field) => field.name === requested)) != null ? _a : fields.find((field) => field.alias === requested)) != null ? _b : fields.find(
      (field) => typeof field.name === "string" && field.name.toLowerCase() === requested.toLowerCase()
    )) != null ? _c : fields.find(
      (field) => typeof field.alias === "string" && field.alias.toLowerCase() === requested.toLowerCase()
    );
    if (!match || typeof match.name !== "string") {
      const present = fields.map((field) => typeof field.name === "string" ? field.name : "").filter((name) => name.length > 0);
      throw new Error(
        `Layer "${String((_e = (_d = layer.title) != null ? _d : layer.id) != null ? _e : "")}" has no field "${requested}". Present: ${present.join(", ")}`
      );
    }
    return {
      name: match.name,
      alias: typeof match.alias === "string" && match.alias.length > 0 ? match.alias : match.name
    };
  }
  var DEFAULT_LABEL_SYMBOL = {
    color: [40, 40, 40, 1],
    haloColor: [255, 255, 255, 1],
    haloSize: 1,
    font: { size: 11, family: "Avenir Next", weight: "normal" }
  };
  async function createLabeling(context, layer, params) {
    const requested = readString2(params, "fieldName");
    if (!requested) {
      throw new Error("Labelling needs one field from the live layer schema.");
    }
    const field = resolveFieldName(layer, requested);
    const placement = readString2(params, "placement");
    const minScale = readNumber(params, "minScale");
    const maxScale = readNumber(params, "maxScale");
    const symbol = isRecord5(params.labelSymbol) ? params.labelSymbol : {};
    const font = isRecord5(symbol.font) ? symbol.font : {};
    const LabelClass = await context.importModule("esri/layers/support/LabelClass");
    const labelClass = new LabelClass({
      labelExpressionInfo: { expression: `$feature["${field.name}"]` },
      symbol: {
        ...DEFAULT_LABEL_SYMBOL,
        ...symbol,
        type: "text",
        font: { ...DEFAULT_LABEL_SYMBOL.font, ...font }
      },
      ...placement ? { labelPlacement: placement } : {},
      ...minScale !== void 0 ? { minScale } : {},
      ...maxScale !== void 0 ? { maxScale } : {}
    }).toJSON();
    if (placement && !labelClass.labelPlacement) {
      throw new Error(`Label placement "${placement}" is not one this SDK build accepts.`);
    }
    return {
      properties: { labelingInfo: [labelClass] },
      evidence: { fields: [field.name], labelPlacement: placement != null ? placement : "sdk-default" }
    };
  }
  function createPopupTemplate(layer, params) {
    var _a;
    const requestedInfos = Array.isArray(params.fieldInfos) ? params.fieldInfos.filter(isRecord5) : [];
    const expression = readString2(params, "expression");
    if (requestedInfos.length === 0 && !expression) {
      throw new Error(
        "A popup needs at least one field from the live layer schema, or an Arcade expression."
      );
    }
    const fieldInfos = requestedInfos.map((info) => {
      const requested = typeof info.fieldName === "string" ? info.fieldName : "";
      const field = resolveFieldName(layer, requested);
      const format = info.formatKind === "number" ? {
        format: {
          places: typeof info.places === "number" ? info.places : 0,
          digitSeparator: info.digitSeparator !== false
        }
      } : info.formatKind === "date" && typeof info.dateFormat === "string" ? { format: { dateFormat: info.dateFormat } } : {};
      return {
        fieldName: field.name,
        label: typeof info.label === "string" && info.label.length > 0 ? info.label : field.alias,
        visible: true,
        ...format
      };
    });
    const rawTitle = (_a = readString2(params, "title")) != null ? _a : "";
    const title = rawTitle.replace(/\{([^}]+)\}/gu, (_match, name) => {
      try {
        return `{${resolveFieldName(layer, name.trim()).name}}`;
      } catch {
        return `{${name}}`;
      }
    });
    const contentStyle = readString2(params, "contentStyle");
    const content = [
      ...fieldInfos.length > 0 ? [{ type: "fields", fieldInfos }] : [],
      ...expression ? [{ type: "expression", expressionInfo: { expression } }] : []
    ];
    return {
      properties: {
        popupTemplate: {
          title,
          // The content elements name the fields; a template's own `fieldInfos` is what formats them
          // and what lets an expression's `$feature` read a field the layer does not otherwise fetch.
          fieldInfos,
          content,
          ...contentStyle === "table" || contentStyle === "list" ? { contentStyle } : {}
        }
      },
      evidence: { fields: fieldInfos.map((info) => info.fieldName) }
    };
  }
  async function createLayerVisualization(context, payload) {
    const op = typeof payload.op === "string" ? payload.op : "";
    const layerId = typeof payload.layerId === "string" ? payload.layerId : "";
    const params = isRecord5(payload.params) ? payload.params : {};
    if (!op || !layerId) {
      throw new Error("create-visualization requires an op and a layerId.");
    }
    const layer = await loadLayer(context, layerId);
    const resolvedOp = op === "renderer" ? resolveAutoRendererOp(layer, params) : op;
    let created;
    if (resolvedOp === "labeling") {
      created = await createLabeling(context, layer, params);
    } else if (resolvedOp === "popup_template") {
      created = createPopupTemplate(layer, params);
    } else {
      created = await createRendererVisualization(context, resolvedOp, layer, params);
    }
    return {
      status: "created",
      layerId,
      op: resolvedOp,
      properties: created.properties,
      evidence: created.evidence
    };
  }

  // src/frame/controller.ts
  var SDK_WIDGET_COMPONENTS = {
    legend: { tagName: "arcgis-legend", expandIcon: "legend", expandTooltip: "Legend" },
    layerList: { tagName: "arcgis-layer-list", expandIcon: "layers", expandTooltip: "Layers" },
    basemapGallery: {
      tagName: "arcgis-basemap-gallery",
      expandIcon: "basemap",
      expandTooltip: "Basemaps"
    },
    search: { tagName: "arcgis-search", expandIcon: "search", expandTooltip: "Search" },
    home: { tagName: "arcgis-home" },
    compass: { tagName: "arcgis-compass" },
    scaleBar: { tagName: "arcgis-scale-bar" },
    print: { tagName: "arcgis-print" }
  };
  var MAP_CONTROL_GROUP = "app-map-controls";
  var PANEL_WIDGET_TYPES = /* @__PURE__ */ new Set(["basemapGallery", "layerList"]);
  var GALLERY_WIDGET_TYPES = /* @__PURE__ */ new Set(["basemapGallery"]);
  var MAP_PRESENTATION_WIDGET_TYPES = /* @__PURE__ */ new Set([
    "compass",
    "home",
    "legend",
    "layerList",
    "basemapGallery"
  ]);
  var BEHAVIOR_INSTALL_TIMEOUT_MS = 3e4;
  var LIVE_PAINT_WAIT_MS = 3e3;
  var LAYOUT_SETTLE_MS = 500;
  var MAX_DEBUG_EVENTS = 200;
  var MAX_RESULT_EVENTS = 20;
  var EMPTY_SCENE_GROUND = { layers: [] };
  var EMPTY_SELECTION = { ids: [], layerId: "", count: 0 };
  var APP_ELEMENT_PICK_ENABLED = true;
  function elementPosition(element2) {
    const position = [];
    let node = element2;
    while (node.parentElement) {
      const parent = node.parentElement;
      position.push({ parent, index: [...parent.children].indexOf(node) });
      node = parent;
    }
    return position;
  }
  var AppRuntimeController = class {
    constructor(config, resources) {
      __publicField(this, "config", config);
      __publicField(this, "resources", resources);
      /**
       * Layers built by `materialize-layer` and not yet added to the map.
       *
       * `materialize-layer` and `add-layer` are two commands because the app document is written
       * between them, and the SDK has no way to rebuild a layer from an operational-layer document:
       * `Layer` carries `fromArcGISServerUrl` and `fromPortalItem`, not `fromJSON`. The instance the
       * first command already loaded is therefore kept here for the second one to add.
       */
      __publicField(this, "materializedLayers", /* @__PURE__ */ new Map());
      __publicField(this, "pendingMaterializations", /* @__PURE__ */ new Set());
      __publicField(this, "discardedMaterializations", /* @__PURE__ */ new Set());
      __publicField(this, "pendingMaterializationAdds", /* @__PURE__ */ new Map());
      __publicField(this, "deferredMaterializationDiscards", /* @__PURE__ */ new Set());
      __publicField(this, "widgets", /* @__PURE__ */ new Map());
      __publicField(this, "assistantWidgets", /* @__PURE__ */ new Map());
      __publicField(this, "assistantEmbeddingUpdatesDeferred", false);
      __publicField(this, "floatingAssistants");
      __publicField(this, "liveBlocks");
      __publicField(this, "pageLayout", null);
      /** Live block paints still querying, so a binding check can read what they returned. */
      __publicField(this, "pendingLivePaints", /* @__PURE__ */ new Set());
      /** The controls in behavior mounts that an event of a user reached on this page. */
      __publicField(this, "controlUse", new ControlUse(document));
      __publicField(this, "sourceLayerIds");
      /** Behaviors in install order. A failed one stays listed so inspection can say why. */
      __publicField(this, "behaviors", /* @__PURE__ */ new Map());
      __publicField(this, "actionRegistry", new ProgramActionRegistry(this.behaviors));
      __publicField(this, "mutationTail", Promise.resolve());
      /**
       * Tasks that outlived their timeout and have not settled. A timeout ends the command, not the
       * module: the task keeps the raw `map` and `view` it was handed, and whatever it changes afterwards
       * is written by the next capture, which a tool or a native control triggers on the task's behalf
       * after its own command already reported a failure. Every capture says so while one is running.
       */
      __publicField(this, "timedOutTasksRunning", 0);
      /**
       * Set by every navigation this runtime performs. A layer added before anything has moved the
       * camera is framed by the runtime itself; once a navigation has chosen a view, no add replaces it.
       */
      __publicField(this, "cameraMovedSinceMount", false);
      /**
       * The initial view, `initialState.viewpoint` in the document. Home goes there. Only
       * `set-initial-view` changes it, after the host has written the document.
       */
      __publicField(this, "initialViewpoint");
      __publicField(this, "viewChangeHandle", null);
      __publicField(this, "startupState", "constructed");
      __publicField(this, "startupFailure");
      __publicField(this, "status", "");
      __publicField(this, "generation", 0);
      /**
       * Differs on every boot. A tool that asked for a fresh realm compares it before and after, since
       * nothing else a realm reports tells a reloaded one from one that was left in place.
       */
      __publicField(this, "realmId", `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`);
      __publicField(this, "debugSequence", 0);
      __publicField(this, "debugEvents", []);
      /** Per result layer, the next object id to assign; never reset, so no batch repeats an id. */
      __publicField(this, "resultLayerObjectIdCounters", /* @__PURE__ */ new Map());
      /**
       * The org's basemap gallery, once fetched.
       *
       * Held so resolving a basemap by id does not refetch the gallery on every call, and so the
       * instance the gallery already loaded is the one assigned to the map. `list-basemaps` with
       * `refresh` clears it.
       */
      __publicField(this, "basemapCatalog", null);
      __publicField(this, "selection", { ...EMPTY_SELECTION });
      __publicField(this, "selectionFeatures", []);
      __publicField(this, "selectionHighlight", null);
      __publicField(this, "selectionHighlightGeneration", 0);
      __publicField(this, "selectionRevision", 0);
      __publicField(this, "activeLocation", null);
      __publicField(this, "activeGraphic", null);
      __publicField(this, "managedGraphicLayerIds", /* @__PURE__ */ new Set());
      __publicField(this, "pendingMediaPersistence", /* @__PURE__ */ new Map());
      /** Media saves and removals in flight; a capture waits for them so it sees the stored result. */
      __publicField(this, "mediaChanges", /* @__PURE__ */ new Set());
      __publicField(this, "pendingGraphicPersistence", /* @__PURE__ */ new Map());
      __publicField(this, "runtimeClickGeneration", 0);
      __publicField(this, "uiEventPublisher", null);
      __publicField(this, "hostActions", { attachSelection: false, spatialSuggestions: false });
      __publicField(this, "sketchSequence", 0);
      __publicField(this, "interactionListener", null);
      __publicField(this, "locationHoldController", null);
      __publicField(this, "pendingLocationResolution", null);
      __publicField(this, "mapContents", null);
      __publicField(this, "mapSelection", null);
      __publicField(this, "selectionPopup", null);
      __publicField(this, "themedTitleTooltip", null);
      __publicField(this, "editTool", null);
      /** Counts edit mode and reference requests. Commands do not wait for each other. */
      __publicField(this, "elementEditModeRequest", 0);
      __publicField(this, "elementReferencesRequest", 0);
      /** Set when the page goes away, so a tool that finishes loading after that is not mounted. */
      __publicField(this, "frameDisposed", false);
      __publicField(this, "elementPick", null);
      __publicField(this, "collectingElementReferences", false);
      __publicField(this, "elementReferenceCollectionAllowed", true);
      __publicField(this, "elementEditLocked", false);
      __publicField(this, "elementEditor", null);
      __publicField(this, "elementReferences", null);
      __publicField(this, "dockedReadingOrderCleanup", null);
      __publicField(this, "frameCleanupBound", false);
      __publicField(this, "modeListeners", /* @__PURE__ */ new Set());
      /**
       * The live view's commands, one handler per entry of {@link MapViewCommands}. A handler takes
       * the command's own input and answers its own result, so the table is the only dispatch.
       */
      __publicField(this, "viewCommands", {
        "go-to-coordinates": async (input) => await this.goToCoordinates(input),
        "go-to-extent": async (input) => await this.goToExtent(input),
        "go-to-layer": async (input) => await this.goToLayer(input),
        "get-layer-schema": async (input) => {
          var _a;
          const layer = this.requireLayer(input.layerId);
          await ((_a = layer.load) == null ? void 0 : _a.call(layer));
          return { schema: this.buildLayerSchema(layer) };
        },
        "query-feature-count": async (input) => ({
          count: await this.queryFeatureCount(input.layerId, input.where)
        }),
        "query-features": async (input) => await this.queryFeatures(input),
        "query-aggregate-statistics": async (input) => await this.queryLayerAggregateStatistics(input),
        "get-selection": async () => ({ selection: this.selection }),
        "select-features": async (input) => ({
          selection: await this.selectFeatures(input.layerId, input.featureIds, input.mode)
        }),
        "clear-selection": async () => {
          const cleared = this.selection.count > 0;
          this.clearSelection();
          return { cleared };
        },
        "read-viewpoint": async () => ({ viewpoint: this.currentInitialViewpoint() }),
        "check-coordinates": async (input) => {
          for (const geometry of input.geometries) {
            assertLatitudes(await this.deserializeGeometry(geometry), readGeometryYs(geometry));
          }
          return { checked: input.geometries.length };
        },
        "set-initial-view": async (input) => {
          if (!isRecord3(input.viewpoint)) {
            throw new Error("set-initial-view requires a viewpoint.");
          }
          return { viewpoint: this.setInitialViewpoint(input.viewpoint) };
        }
      });
      var _a, _b, _c, _d;
      this.sourceLayerIds = collectLayerIds((_c = (_b = (_a = resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []);
      this.initialViewpoint = (_d = resources.initialViewpoint) != null ? _d : null;
      this.applyInitialViewToMap();
      this.config.nova.ownedGraphicsLayerIds.forEach((layerId) => {
        this.managedGraphicLayerIds.add(layerId);
      });
      this.liveBlocks = new AppLiveBlockController(
        resources,
        async (moduleId) => await this.importModule(moduleId),
        (blockId, error) => this.recordDebugEvent("block", blockId, "failed", {
          error: sanitizeErrorMessage(error)
        }),
        (error) => this.recordDebugEvent("block", "view-watcher", "failed", {
          error: sanitizeErrorMessage(error)
        }),
        async (layerId, featureId) => {
          if (featureId === void 0) this.clearSelection();
          else await this.selectFeatures(layerId, [featureId], "replace");
        },
        () => this.runtimeClickGeneration
      );
    }
    async start() {
      this.recordDebugEvent("startup", "start", "started");
      try {
        this.captureFrameErrors();
        this.bindFrameCleanup();
        document.body.classList.toggle("app-map-presentation", this.isMapPresentation());
        this.positionMapPresentationControls();
        await this.mountMapPresentationControls();
        this.bindViewClickDispatcher();
        await this.restoreBrowserMedia();
        if (this.isMapPresentation()) {
          this.hideApplicationChrome();
          await this.mountConfiguredWidgets();
          this.startupState = "ready";
          this.recordDebugEvent("startup", "start", "succeeded");
          return;
        }
        if (appLayoutMode(this.config.app) === "page") {
          this.pageLayout = new AppPageLayout(this.config);
          this.pageLayout.render();
        } else {
          renderRegions(this.config);
          if (appLayoutMode(this.config.app) === "docked") {
            this.dockedReadingOrderCleanup = installDockedReadingOrder();
          }
        }
        this.syncHeaderVisibility();
        if (appLayoutMode(this.config.app) === "floating") {
          document.body.classList.add("app-immersive");
          installImmersiveLayout(this.resources.view);
        } else {
          installMapControlEdges(this.resources.view);
        }
        this.paintLiveBlocks(this.liveBlocks.bind(this.layoutBlocks()));
        await this.mountConfiguredWidgets();
        this.startupState = "replaying";
        await this.installConfiguredBehaviors();
        this.startupState = "ready";
        this.recordDebugEvent("startup", "start", "succeeded");
      } catch (error) {
        this.startupFailure = error;
        this.startupState = "failed";
        this.recordDebugEvent("startup", "start", "failed", {
          error: sanitizeErrorMessage(error)
        });
        throw error;
      }
    }
    inspect() {
      var _a, _b, _c;
      const layers = flattenLayers((_c = (_b = (_a = this.resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []);
      const viewContext = this.inspectViewContext();
      return {
        kind: this.config.kind,
        presentationMode: this.config.nova.presentationMode,
        title: this.config.item.title,
        template: this.config.app.template,
        preset: this.config.app.preset,
        layoutMode: appLayoutMode(this.config.app),
        contentVerification: this.inspectContent(),
        showHeader: this.config.app.showHeader,
        // The design is the host's to report; the page reports the mode it draws in, which a viewer
        // may have switched from the App's own.
        theme: { mode: currentAppMode(), appMode: this.config.app.theme.mode },
        regions: Object.entries(this.config.app.layout).filter(([, region]) => region && !region.hidden).map(([name, region]) => {
          var _a2;
          return {
            name,
            blockIds: (_a2 = region == null ? void 0 : region.blocks.map((block) => block.id)) != null ? _a2 : []
          };
        }),
        widgets: [...this.widgets.keys()],
        ...this.assistantWidgets.size > 0 ? {
          assistantWidgets: [...this.assistantWidgets].map(([widgetId, handle]) => ({
            widgetId,
            ...handle.inspect()
          }))
        } : {},
        layers: layers.map((layer) => {
          var _a2, _b2, _c2, _d, _e;
          return {
            id: layer.id,
            title: layer.title,
            type: layer.type,
            loaded: layer.loaded,
            visible: layer.visible !== false,
            opacity: typeof layer.opacity === "number" ? layer.opacity : 1,
            ...typeof layer.url === "string" ? { url: layer.url } : {},
            // A feature layer's `url` is its service root; `layerId` names the sublayer under it.
            ...typeof layer.layerId === "number" ? { layerId: layer.layerId } : {},
            ...typeof ((_a2 = layer.portalItem) == null ? void 0 : _a2.id) === "string" ? { portalItemId: layer.portalItem.id } : {},
            ...typeof ((_c2 = (_b2 = layer.portalItem) == null ? void 0 : _b2.portal) == null ? void 0 : _c2.url) === "string" ? { portalUrl: layer.portalItem.portal.url } : {},
            graphicCount: (_d = layer.graphics) == null ? void 0 : _d.length,
            visualization: describeLayerStyle(layer),
            fields: (_e = layer.fields) == null ? void 0 : _e.flatMap(
              (field) => field.name ? [
                {
                  name: field.name,
                  ...field.alias ? { alias: field.alias } : {},
                  ...field.type ? { type: field.type } : {}
                }
              ] : []
            )
          };
        }),
        interactions: this.declaredInteractions().map((interaction) => ({
          id: interaction.id,
          trigger: interaction.trigger,
          ...interaction.action.type === "registered-action" ? { actionId: interaction.action.actionId } : { action: interaction.action.type },
          ...interaction.behaviorId ? { behaviorId: interaction.behaviorId } : {}
        })),
        behaviors: this.behaviorStates(),
        actionIds: this.actionRegistry.activeActionIds(),
        liveBlocks: this.liveBlocks.diagnostics(),
        ...brokenLogos().length > 0 ? { logoProblems: brokenLogos() } : {},
        ...this.liveBlocks.activeFilters().length > 0 ? { filters: this.liveBlocks.activeFilters() } : {},
        startup: this.startupState,
        status: this.status || void 0,
        selection: this.selection,
        selectionRevision: this.selectionRevision,
        ...viewContext,
        generation: this.generation,
        realmId: this.realmId
      };
    }
    setUiEventPublisher(publisher, hostActions = {}) {
      var _a, _b, _c, _d;
      this.uiEventPublisher = publisher;
      if (publisher && hostActions.deferAssistantEmbeddings)
        this.setAssistantEmbeddingUpdatesDeferred(true);
      this.hostActions = {
        attachSelection: publisher !== null && hostActions.attachSelection === true,
        spatialSuggestions: publisher !== null && hostActions.spatialSuggestions === true
      };
      (_b = (_a = this.viewChangeHandle) == null ? void 0 : _a.remove) == null ? void 0 : _b.call(_a);
      if (!this.hostActions.attachSelection) {
        (_c = this.elementPick) == null ? void 0 : _c.setEditing(false);
        (_d = this.elementReferences) == null ? void 0 : _d.dispose();
        this.elementReferences = null;
      }
      this.viewChangeHandle = null;
      if (publisher) {
        void this.reportViewChanges();
      }
    }
    /**
     * Tells the Preview host where the view settles after each move, so the next frame for this
     * output opens there. A reload then keeps the reader's place without writing it to the document.
     */
    async reportViewChanges() {
      try {
        const { watch } = await this.importModule("esri/core/reactiveUtils");
        if (typeof watch !== "function" || !this.uiEventPublisher) {
          return;
        }
        this.viewChangeHandle = watch(
          () => this.resources.view.stationary,
          (stationary) => {
            if (stationary === true) {
              this.publishSessionView();
            }
          }
        );
      } catch (error) {
        reportError("watching the view for the Preview host failed", error);
      }
    }
    /** Publishes the current viewpoint tagged with the active initial view key to the Preview host. */
    publishSessionView() {
      if (!this.uiEventPublisher) {
        return;
      }
      this.uiEventPublisher({
        type: "view-changed",
        sessionView: {
          viewpoint: this.sessionViewpoint(),
          initialViewKey: initialViewKey(this.initialViewpoint)
        }
      });
    }
    /**
     * Where the view is, exactly: a 2D view's center, scale and rotation, or a scene's camera. A
     * scene also carries its center and scale, which a 2D view opens at after a conversion.
     */
    sessionViewpoint() {
      const { view } = this.resources;
      const center = serializeValue(view.center);
      const scale = typeof view.scale === "number" && Number.isFinite(view.scale) ? view.scale : null;
      const target = {
        ...isRecord3(center) ? { targetGeometry: center } : {},
        ...scale ? { scale } : {}
      };
      if (this.config.map.type === "webscene") {
        const camera = serializeValue(view.camera);
        return { ...isRecord3(camera) ? { camera } : {}, ...target };
      }
      return { ...target, rotation: typeof view.rotation === "number" ? view.rotation : 0 };
    }
    /**
     * Where the view is, as an initial view: the extent it shows, which the Web Map specification and a
     * Portal publication both expect, with a 2D view's scale and rotation or a scene's camera.
     */
    currentInitialViewpoint() {
      const { view } = this.resources;
      const extent = serializeValue(view.extent);
      const targetGeometry = isRecord3(extent) ? { targetGeometry: extent } : {};
      if (this.config.map.type === "webscene") {
        const camera = serializeValue(view.camera);
        return { ...isRecord3(camera) ? { camera } : {}, ...targetGeometry };
      }
      return {
        ...targetGeometry,
        ...typeof view.scale === "number" && Number.isFinite(view.scale) ? { scale: view.scale } : {},
        rotation: typeof view.rotation === "number" ? view.rotation : 0
      };
    }
    /** Makes a viewpoint the initial view in this frame: Home goes there from now on. */
    setInitialViewpoint(viewpoint) {
      var _a;
      this.initialViewpoint = { ...viewpoint };
      this.applyInitialViewToMap();
      for (const [id, host] of this.widgets) {
        if (((_a = this.config.app.widgets.find((widget) => widget.id === id)) == null ? void 0 : _a.type) === "home") {
          this.applyInitialViewToHome(host);
        }
      }
      this.publishSessionView();
      return viewpoint;
    }
    /**
     * Keeps the map's `initialViewProperties.viewpoint` the same as the initial view. The SDK reads it
     * from `initialState` when the document opens; after `set-initial-view` only this keeps it
     * current. A script reads the initial view there, and a capture writes it back from there.
     */
    applyInitialViewToMap() {
      const viewpoint = this.readInitialViewpoint();
      const properties = this.resources.map.initialViewProperties;
      if (viewpoint && properties) {
        properties.viewpoint = viewpoint;
      }
    }
    /**
     * Points a Home control at the initial view. Without it Home goes to where the view first opened,
     * which after a reload is the reader's last place, not the initial view.
     */
    applyInitialViewToHome(home) {
      const viewpoint = this.readInitialViewpoint();
      if (viewpoint) {
        home.viewpoint = viewpoint;
      }
    }
    /** The initial view as an SDK `Viewpoint`, or null when the map has none. */
    readInitialViewpoint() {
      var _a, _b;
      if (!this.initialViewpoint) {
        return null;
      }
      const Viewpoint = this.resources.modules["esri/Viewpoint"];
      return (_b = (_a = Viewpoint == null ? void 0 : Viewpoint.fromJSON) == null ? void 0 : _a.call(Viewpoint, this.initialViewpoint)) != null ? _b : null;
    }
    /** Where the view settled once a navigation resolved, read back rather than echoed from the request. */
    settledViewState() {
      const { viewState } = this.inspectViewContext();
      return viewState ? { viewState } : {};
    }
    inspectViewContext() {
      if (this.config.map.type === "webscene") {
        const camera = serializeValue(this.resources.view.camera);
        return isRecord3(camera) ? { camera, viewState: { mode: "3d", camera } } : {};
      }
      const center = serializeValue(this.resources.view.center);
      const scale = this.resources.view.scale;
      if (!isRecord3(center) || typeof scale !== "number" || !Number.isFinite(scale)) {
        return {};
      }
      const extent = toExtent(serializeValue(this.resources.view.extent));
      const rotation = typeof this.resources.view.rotation === "number" ? this.resources.view.rotation : 0;
      const viewState = {
        mode: "2d",
        center,
        scale,
        rotation,
        ...extent ? { extent } : {}
      };
      return {
        viewState,
        camera: {
          position: { ...center, z: scale },
          heading: rotation,
          tilt: 0,
          roll: 0,
          fov: 0
        }
      };
    }
    async applyOperation(type, payload) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
      if (type === "refresh-assistant-embeddings") {
        for (const widget of this.assistantWidgets.values()) widget.refresh();
        return {};
      }
      if (type === "set-assistant-embedding-updates-deferred") {
        if (typeof payload.deferred !== "boolean")
          throw new Error("Expected an AI Chat refresh deferral state.");
        this.setAssistantEmbeddingUpdatesDeferred(payload.deferred);
        return { deferred: payload.deferred };
      }
      if (type === "inspect") {
        return this.inspect();
      }
      if (type === "capture-state") {
        return {
          inspection: this.inspect(),
          mapCapture: await this.captureMapDocument()
        };
      }
      if (type === "capture-scene-document") {
        if (this.config.map.type !== "webmap") {
          throw new Error("capture-scene-document converts a Web Map; this app holds a Web Scene.");
        }
        return { mapCapture: await this.captureMapDocument("webscene") };
      }
      if (type === "capture-image") {
        return await this.captureImage(payload);
      }
      if (type === "capture-page") {
        return {
          status: "unavailable",
          error: "An app cannot photograph the frame it runs in; the Preview host captures the page."
        };
      }
      if (type === "inspect-dom") {
        return await this.inspectDom(payload);
      }
      if (type === "debug-runtime") {
        return this.readDebugRuntime(payload);
      }
      if (type === "list-basemaps") {
        return await this.listBasemaps(payload);
      }
      if (type === "set-selection-suggestions") {
        return this.setSelectionSuggestions(payload);
      }
      if (type === "set-app-element-edit-mode") {
        const request2 = ++this.elementEditModeRequest;
        const requested = payload.enabled === true && this.hostActions.attachSelection && APP_ELEMENT_PICK_ENABLED;
        if (requested) {
          if (this.isMapPresentation()) await this.loadEditTool();
          else await this.installElementPick();
        }
        const enabled = requested && this.editTool !== null && !this.frameDisposed;
        if (request2 !== this.elementEditModeRequest || this.frameDisposed) return { enabled };
        this.elementEditLocked = payload.locked === true;
        if (payload.uiTheme === "light" || payload.uiTheme === "dark") {
          document.body.dataset.novaUiTheme = payload.uiTheme;
        }
        if (!enabled || this.elementEditLocked) this.collectingElementReferences = false;
        document.body.classList.toggle("app-element-edit-mode", enabled);
        (_a = this.elementPick) == null ? void 0 : _a.setEditing(enabled);
        (_b = this.elementEditor) == null ? void 0 : _b.setLocked(this.elementEditLocked);
        (_c = this.elementPick) == null ? void 0 : _c.refresh();
        (_d = this.elementReferences) == null ? void 0 : _d.refresh();
        return { enabled };
      }
      if (type === "set-app-element-references" || type === "locate-app-element-reference") {
        const request2 = type === "set-app-element-references" ? ++this.elementReferencesRequest : this.elementReferencesRequest;
        const editTool = this.hostActions.attachSelection ? await this.loadEditTool() : null;
        if (!editTool || !this.hostActions.attachSelection || this.frameDisposed) {
          return { applied: false };
        }
        if (request2 !== this.elementReferencesRequest) return { applied: false };
        (_e = this.elementReferences) != null ? _e : this.elementReferences = editTool.createAppElementReferences({
          remove: (target) => this.publishElementAction(target, "remove-reference"),
          canRemove: () => {
            var _a2, _b2;
            return !this.elementEditLocked && !((_a2 = this.elementEditor) == null ? void 0 : _a2.isEditingText()) && !((_b2 = this.elementEditor) == null ? void 0 : _b2.isSaving());
          }
        });
        if (type === "set-app-element-references") {
          this.elementReferenceCollectionAllowed = payload.collectionAllowed !== false;
          if (this.elementReferences.set(payload.elements) || !this.elementReferenceCollectionAllowed)
            this.collectingElementReferences = false;
          return { applied: true };
        }
        return { applied: this.elementReferences.locate(payload.element) };
      }
      if (type === "set-app-element-editor-state") {
        if (this.hostActions.attachSelection) (_f = this.elementEditor) == null ? void 0 : _f.setState(payload);
        return { applied: this.hostActions.attachSelection };
      }
      if (type === "check-bindings") {
        return await this.checkBindings(this.layoutBlocks());
      }
      if (type === "list-unexercised-controls") {
        return { controls: this.unexercisedControls(payload.behaviorIds) };
      }
      if (type === "persist-graphic-result") {
        return this.resolveGraphicPersistence(payload);
      }
      if (type === "persist-media-result") {
        return this.resolveMediaPersistence(payload);
      }
      if (type === "materialize-layer" && payload.prefetch === true) {
        if (this.startupFailure) throw this.startupFailure;
        const id = typeof payload.materializationId === "string" ? payload.materializationId : "";
        if (!id) throw new Error("A prefetched layer requires a materialization id.");
        this.pendingMaterializations.add(id);
        const startedAt2 = Date.now();
        this.recordDebugEvent("command", type, "started");
        try {
          const result = await this.materializeLayer(payload);
          this.recordDebugEvent("command", type, "succeeded", { durationMs: Date.now() - startedAt2 });
          return result;
        } catch (error) {
          this.recordDebugEvent("command", type, "failed", {
            durationMs: Date.now() - startedAt2,
            error: sanitizeErrorMessage(error)
          });
          throw error;
        } finally {
          this.pendingMaterializations.delete(id);
          this.discardedMaterializations.delete(id);
        }
      }
      if (type === "discard-materialized-layer") {
        const id = typeof payload.materializationId === "string" ? payload.materializationId : "";
        if (this.pendingMaterializationAdds.has(id)) {
          this.deferredMaterializationDiscards.add(id);
          return { discarded: false };
        }
        const layer = this.materializedLayers.get(id);
        this.materializedLayers.delete(id);
        if (this.pendingMaterializations.has(id)) this.discardedMaterializations.add(id);
        (_g = layer == null ? void 0 : layer.destroy) == null ? void 0 : _g.call(layer);
        return { discarded: Boolean(layer) };
      }
      const startedAt = Date.now();
      this.recordDebugEvent("command", type, "started");
      const materializationId = type === "add-layer" && typeof payload.materializationId === "string" ? payload.materializationId : void 0;
      if (materializationId) {
        this.pendingMaterializationAdds.set(
          materializationId,
          ((_h = this.pendingMaterializationAdds.get(materializationId)) != null ? _h : 0) + 1
        );
      }
      try {
        return await this.enqueueMutation(async () => {
          var _a2, _b2, _c2, _d2;
          if (this.startupFailure) {
            throw this.startupFailure;
          }
          try {
            const result = await this.applyMutation(type, payload);
            this.generation += 1;
            (_a2 = this.mapContents) == null ? void 0 : _a2.refresh();
            (_b2 = this.elementPick) == null ? void 0 : _b2.refresh();
            (_c2 = this.elementEditor) == null ? void 0 : _c2.refresh();
            (_d2 = this.elementReferences) == null ? void 0 : _d2.refresh();
            this.recordDebugEvent("command", type, "succeeded", {
              durationMs: Date.now() - startedAt
            });
            return result;
          } catch (error) {
            this.recordDebugEvent("command", type, "failed", {
              durationMs: Date.now() - startedAt,
              error: sanitizeErrorMessage(error)
            });
            throw error;
          }
        });
      } finally {
        if (materializationId) {
          const remaining = ((_i = this.pendingMaterializationAdds.get(materializationId)) != null ? _i : 1) - 1;
          if (remaining > 0) {
            this.pendingMaterializationAdds.set(materializationId, remaining);
          } else {
            this.pendingMaterializationAdds.delete(materializationId);
            if (this.deferredMaterializationDiscards.delete(materializationId)) {
              const layer = this.materializedLayers.get(materializationId);
              this.materializedLayers.delete(materializationId);
              if (this.pendingMaterializations.has(materializationId)) {
                this.discardedMaterializations.add(materializationId);
              }
              (_j = layer == null ? void 0 : layer.destroy) == null ? void 0 : _j.call(layer);
            }
          }
        }
      }
    }
    async applyMutation(type, payload) {
      var _a;
      switch (type) {
        case "set-title":
          return this.setTitle(payload);
        case "set-section-title": {
          const { sectionId, expectedTitle, title } = payload;
          if (typeof sectionId !== "string" || typeof expectedTitle !== "string" || typeof title !== "string" || !title || !((_a = this.pageLayout) == null ? void 0 : _a.setSectionTitle(sectionId, expectedTitle, title))) {
            throw new Error("The open Page is out of step with the saved section title.");
          }
          return { title };
        }
        case "set-theme":
          return await this.setTheme(payload);
        case "set-region":
          if (payload.region === "floatingAssistant")
            return await this.setFloatingAssistantBlocks(payload.regionConfig);
          return await this.setRegion(payload);
        case "clear-region":
          return await this.clearRegion(payload);
        case "add-widget":
        case "update-widget":
          return await this.upsertWidget(payload);
        case "remove-widget":
          return this.removeWidget(payload);
        case "materialize-layer":
          return await this.materializeLayer(payload);
        case "materialize-graphics":
          return await this.materializeGraphics(payload);
        case "set-graphics":
          return await this.setGraphics(payload);
        case "set-ground":
          return await this.setGround(payload);
        case "set-basemap":
        case "add-layer":
        case "remove-layer":
        case "reorder-layer":
        case "set-renderer":
        case "set-popup":
        case "set-labeling":
        case "set-layer-visibility":
        case "set-layer-opacity":
        case "set-layer-filter":
        case "set-feature-reduction":
          return await this.updateMap(type, payload);
        case "install-behavior":
          return await this.installBehavior(payload);
        case "uninstall-behavior":
          return await this.uninstallBehavior(payload);
        case "set-app-stylesheet":
          return await setAppStylesheet(payload.href);
        case "check-app-stylesheet":
          return checkAppStylesheet();
        case "run-task":
          return await this.runTask(payload);
        case "create-visualization":
          this.refuseReadOnlyCollectionChange(type, payload);
          return await createLayerVisualization(this.visualizationContext(), payload);
        default:
          if (isMapViewCommandType(type)) {
            return await this.executeViewCommand(type, payload);
          }
          throw new Error(`The app runtime does not support the "${String(type)}" command.`);
      }
    }
    /** Keeps a live block paint until it settles, so a binding check can wait for it. */
    paintLiveBlocks(paint) {
      this.pendingLivePaints.add(paint);
      const settle = () => {
        this.pendingLivePaints.delete(paint);
      };
      void paint.then(settle, settle);
    }
    inspectContent() {
      var _a, _b, _c, _d;
      const renderedBlockIds = [];
      const hiddenBlockIds = [];
      const missingBlockIds = [];
      const emptyMountIds = [];
      for (const region of Object.values(this.config.app.layout)) {
        for (const block of (_a = region == null ? void 0 : region.blocks) != null ? _a : []) {
          if (region.hidden || this.isMapPresentation()) {
            hiddenBlockIds.push(block.id);
            continue;
          }
          const node = document.querySelector(`[data-block-id="${escapeSelector(block.id)}"]`);
          if (!node) missingBlockIds.push(block.id);
          else {
            renderedBlockIds.push(block.id);
            if (block.type === "customMount" && !((_b = this.findMountElement(block.id)) == null ? void 0 : _b.childNodes.length)) {
              emptyMountIds.push(block.id);
            }
          }
        }
      }
      const suppressedPageBlockIds = !this.isMapPresentation() && appLayoutMode(this.config.app) === "page" ? suppressedPageBlocks(this.config.app).map(({ blockId }) => blockId) : [];
      const failedBehaviorIds = [...this.behaviors.values()].filter((behavior) => behavior.status === "failed").map((behavior) => behavior.record.id);
      const interactions = this.declaredInteractions();
      const interactionMountIds = new Set(
        [...this.behaviors.values()].flatMap(
          (behavior) => behavior.status === "active" && behavior.scope.active && interactions.some(
            ({ action }) => action.type === "registered-action" && behavior.scope.actions.has(action.actionId)
          ) ? behavior.record.mounts : []
        )
      );
      const geometryProblems = this.isMapPresentation() ? [] : [...(_d = (_c = this.pageLayout) == null ? void 0 : _c.reviewGaps()) != null ? _d : [], ...reviewAppLayoutGeometry()];
      return {
        status: missingBlockIds.length || suppressedPageBlockIds.length || failedBehaviorIds.length || emptyMountIds.some((id) => !interactionMountIds.has(id)) || geometryProblems.length ? "needs-attention" : "checked",
        renderedBlockIds,
        hiddenBlockIds,
        suppressedPageBlockIds,
        missingBlockIds,
        emptyMountIds,
        failedBehaviorIds,
        geometryProblems
      };
    }
    /**
     * What a write reports. The page keeps moving for a moment after a write, as components hydrate
     * and fonts swap, so a geometry problem counts only if it is still there once that has passed.
     */
    async settledContent() {
      var _a;
      const content = this.inspectContent();
      if (!((_a = content.geometryProblems) == null ? void 0 : _a.length)) return content;
      await new Promise((resolve) => setTimeout(resolve, LAYOUT_SETTLE_MS));
      return this.inspectContent();
    }
    /**
     * Checks visible blocks against both their layer schema and their own query result. Content
     * without a DOM slot is reported structurally, not as a query that timed out.
     */
    async checkBindings(blocks) {
      const contentVerification = this.inspectContent();
      const absent = /* @__PURE__ */ new Set([
        ...contentVerification.hiddenBlockIds,
        ...contentVerification.missingBlockIds
      ]);
      const bound = blocks.filter(
        (block) => "source" in block && block.source && !absent.has(block.id)
      );
      if (bound.length === 0) {
        return { contentVerification: await this.settledContent() };
      }
      let timer;
      const [found] = await Promise.all([
        checkBlockBindings(bound, this.resources.map),
        Promise.race([
          Promise.all([...this.pendingLivePaints]),
          new Promise((resolve) => {
            timer = setTimeout(resolve, LIVE_PAINT_WAIT_MS);
          })
        ])
      ]);
      clearTimeout(timer);
      const reported = new Set(found.map((problem) => problem.blockId));
      const live = new Map(this.liveBlocks.diagnostics().map((state) => [state.id, state]));
      const bindingProblems = found.map((problem) => problem.message);
      const uncheckedBlockIds = [];
      for (const block of bound) {
        const state = live.get(block.id);
        if (reported.has(block.id) || (state == null ? void 0 : state.state) === "live") {
          continue;
        }
        if ((state == null ? void 0 : state.error) && (state.state === "unavailable" || state.state === "stale")) {
          bindingProblems.push(`Block "${block.id}": its query failed: ${state.error}`);
        } else {
          uncheckedBlockIds.push(block.id);
        }
      }
      bindingProblems.push(...this.liveBlocks.readsNothing(new Set(blocks.map((block) => block.id))));
      const timeScope = await reviewTimeScope(
        bound.filter((block) => !reported.has(block.id)),
        this.resources.map,
        this.resources.view
      );
      return {
        contentVerification: await this.settledContent(),
        ...bindingProblems.length > 0 ? { bindingProblems } : {},
        ...timeScope.length > 0 ? { timeScope } : {},
        ...uncheckedBlockIds.length > 0 ? { uncheckedBlockIds } : {}
      };
    }
    /** The controls that nothing operated in the mounts of these behaviors. */
    unexercisedControls(behaviorIds) {
      const ids = new Set(
        Array.isArray(behaviorIds) ? behaviorIds.filter((id) => typeof id === "string") : []
      );
      const mounts = this.config.app.behaviors.filter((behavior) => ids.has(behavior.id) && !behavior.disabled).flatMap(
        (behavior) => behavior.mounts.flatMap((mountId) => {
          const element2 = document.querySelector(`[data-app-mount="${CSS.escape(mountId)}"]`);
          return element2 ? [{ behaviorId: behavior.id, mountId, element: element2 }] : [];
        })
      );
      return this.controlUse.unexercised(mounts);
    }
    async enqueueMutation(operation) {
      const queued = this.mutationTail.then(operation, operation);
      this.mutationTail = queued.then(
        () => void 0,
        () => void 0
      );
      return await queued;
    }
    setTitle(payload) {
      const title = typeof payload.title === "string" ? payload.title.trim() : "";
      if (!title) {
        throw new Error("set-title requires a title.");
      }
      const subtitle = typeof payload.subtitle === "string" ? payload.subtitle.trim() : void 0;
      if (!document.getElementById("app-title")) {
        throw new Error("set-title found no app title on the page.");
      }
      if (payload.app !== void 0 && !sameValue(payload.app, this.config.app)) {
        throw new Error("set-title found the app on screen out of step with its document.");
      }
      this.config = {
        ...this.config,
        item: { title, ...subtitle ? { subtitle } : {} }
      };
      document.title = title;
      setText("app-title", title);
      setText("app-subtitle", subtitle != null ? subtitle : "");
      return { title, subtitle: subtitle != null ? subtitle : null };
    }
    /**
     * Takes the theme `app.json` now holds, so the page's copy of the app stays the document's, and
     * what the host read from the App's `design/` folder. The page then draws what a reload would
     * draw. A viewer's own mode is dropped, because the App's author just chose one.
     */
    async setTheme(payload) {
      var _a, _b;
      const theme = payload.theme;
      if (!theme || !isAppThemeMode(theme.mode)) {
        throw new Error("set-theme requires a theme with a supported mode.");
      }
      this.config.app.theme = theme;
      const appearance = (_a = payload.appearance) != null ? _a : {};
      applyAppDesign(appearance.tokens);
      applyAppLogo((_b = appearance.logo) != null ? _b : null);
      forgetViewerMode(appThemeKey(this.config));
      this.showMode(theme.mode);
      return { mode: theme.mode };
    }
    /** Draws the page in `mode` and tells the behaviors that follow the mode. */
    showMode(mode) {
      const changed = mode !== currentAppMode();
      applyAppTheme(mode);
      this.syncThemeToggles();
      if (!changed) return;
      for (const listener of [...this.modeListeners]) {
        try {
          listener(mode);
        } catch (error) {
          console.warn(error instanceof Error ? error.message : String(error));
        }
      }
    }
    /** A viewer's switch to `mode`, kept in this browser for this App. */
    switchViewerMode(mode) {
      rememberViewerMode(appThemeKey(this.config), this.config.app.theme.mode, mode);
      this.showMode(mode);
    }
    /** Each theme switch shows the mode it switches to. */
    syncThemeToggles() {
      const next = currentAppMode() === "dark" ? "light" : "dark";
      const label = runtimeText(next === "dark" ? "switchToDarkMode" : "switchToLightMode");
      document.querySelectorAll('[data-widget-type="themeToggle"]').forEach((action) => {
        action.setAttribute("icon", next === "dark" ? "moon" : "brightness");
        action.setAttribute("text", label);
        action.setAttribute("label", label);
        action.title = label;
      });
    }
    async setRegion(payload) {
      var _a, _b, _c, _d;
      const name = readRegionName(payload.region);
      const region = (_a = payload.regionConfig) != null ? _a : payload.value;
      if (name === "header" && typeof payload.showHeader === "boolean") {
        this.config.app.showHeader = payload.showHeader;
      }
      if (name === "header" && region === void 0) {
        this.syncHeaderVisibility();
        return {
          region: name,
          blockCount: 0,
          showHeader: this.config.app.showHeader,
          status: "succeeded",
          layoutApplied: true,
          reinstalledBehaviorIds: [],
          failedBehaviors: []
        };
      }
      if (!isAppRegion(region)) {
        throw new Error("set-region requires a regionConfig with one or more typed blocks.");
      }
      const app = this.config.app;
      const before = { ...app, layout: { ...app.layout } };
      const previous = app.layout[name];
      const assistantPositions = this.captureAssistantPositions();
      app.layout[name] = region;
      if (Array.isArray(payload.blockIdRenames)) {
        const ids = new Set(region.blocks.map(({ id }) => id));
        const renames = /* @__PURE__ */ new Map();
        for (const pair of payload.blockIdRenames) {
          if (Array.isArray(pair) && typeof pair[0] === "string" && typeof pair[1] === "string" && ids.has(pair[1]))
            renames.set(pair[0], pair[1]);
        }
        app.page = remapPageBlockIds(app.page, renames);
      }
      reconcileAssistantBlocks(app, before);
      this.config.app.page = prunePagePlacements(this.config.app);
      const pageUpdate = (_b = this.pageLayout) == null ? void 0 : _b.render();
      const replaced = pageUpdate ? pageUpdate.replaced : patchRegionBlocks(name, previous, region);
      let keptMounts = [];
      if (replaced) {
        this.paintLiveBlocks(
          this.liveBlocks.rebind(
            region.blocks.filter((block) => replaced.includes(block.id)),
            pageUpdate == null ? void 0 : pageUpdate.removed
          )
        );
      } else {
        keptMounts = (_c = pageUpdate == null ? void 0 : pageUpdate.keptMounts) != null ? _c : renderRegion(name, region, previous);
        this.paintLiveBlocks(this.liveBlocks.bind(this.layoutBlocks()));
      }
      this.syncHeaderVisibility();
      await this.positionAssistantWidgets(assistantPositions);
      const reinstall = await this.reinstallMountedBehaviors(
        new Set(
          replaced ? [...replaced, ...(_d = pageUpdate == null ? void 0 : pageUpdate.removed) != null ? _d : []] : [...customMountIds(previous), ...customMountIds(region)].filter(
            (mountId) => !keptMounts.includes(mountId)
          )
        )
      );
      const bindings = await this.checkBindings(
        replaced ? region.blocks.filter((block) => replaced.includes(block.id)) : region.blocks
      );
      return {
        region: name,
        blockCount: region.blocks.length,
        showHeader: this.config.app.showHeader,
        ...reinstall,
        ...bindings
      };
    }
    async clearRegion(payload) {
      var _a;
      const name = readRegionName(payload.region);
      const app = this.config.app;
      const before = { ...app, layout: { ...app.layout } };
      const cleared = app.layout[name];
      const assistantPositions = this.captureAssistantPositions();
      delete app.layout[name];
      reconcileAssistantBlocks(app, before);
      this.config.app.page = prunePagePlacements(this.config.app);
      const pageUpdate = (_a = this.pageLayout) == null ? void 0 : _a.render();
      if (pageUpdate) {
        this.paintLiveBlocks(
          this.liveBlocks.rebind(
            this.layoutBlocks().filter((block) => pageUpdate.replaced.includes(block.id)),
            pageUpdate.removed
          )
        );
      } else {
        renderRegion(name, void 0);
        this.paintLiveBlocks(this.liveBlocks.bind(this.layoutBlocks()));
      }
      if (name === "header" && typeof payload.showHeader === "boolean") {
        this.config.app.showHeader = payload.showHeader;
      }
      this.syncHeaderVisibility();
      await this.positionAssistantWidgets(assistantPositions);
      const reinstall = await this.reinstallMountedBehaviors(new Set(customMountIds(cleared)));
      return {
        region: name,
        cleared: true,
        showHeader: this.config.app.showHeader,
        ...reinstall,
        contentVerification: await this.settledContent()
      };
    }
    async checkAssistantStartup() {
      if (this.isMapPresentation()) return [];
      this.setAssistantEmbeddingUpdatesDeferred(false);
      const handles = new Map(this.assistantWidgets);
      const staging = document.createElement("div");
      staging.hidden = true;
      document.body.append(staging);
      try {
        for (const widget of this.config.app.widgets) {
          if (widget.type !== "assistant" || handles.has(widget.id)) continue;
          const handle = mountAssistantWidget(widget, this.resources, this.config);
          handles.set(widget.id, handle);
          staging.append(handle.element);
        }
        const deadline = AbortSignal.timeout(APP_ASSISTANT_STARTUP_TIMEOUT_MS);
        while (!deadline.aborted && [...handles.values()].some((handle) => handle.status() === "loading")) {
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
        return [...handles].flatMap(
          ([widgetId, handle]) => {
            var _a;
            return handle.status() === "ready" ? [] : [
              {
                widgetId,
                error: (_a = handle.startupFailure()) != null ? _a : deadline.aborted ? "AI Chat did not finish starting in time." : "No AI Chat agent reported readiness."
              }
            ];
          }
        );
      } finally {
        for (const [id, handle] of handles) if (!this.assistantWidgets.has(id)) handle.dispose();
        staging.remove();
      }
    }
    async upsertWidget(payload) {
      var _a, _b, _c, _d;
      if (!isAppWidget(payload.widget)) {
        throw new Error("A widget requires an id and a supported widget type.");
      }
      const widget = payload.widget;
      const configured = this.config.app.widgets;
      const index = configured.findIndex((entry2) => entry2.id === widget.id);
      this.unmountWidget(widget.id);
      if (widget.type !== "assistant") await this.mountWidget(widget);
      if (index === -1) {
        configured.push(widget);
      } else {
        configured[index] = widget;
      }
      if (widget.type === "assistant") {
        reconcileAssistantBlocks(this.config.app);
        await this.mountWidget(widget);
        return { widgetId: widget.id };
      }
      const ordered = this.widgetsInDisplayOrder();
      const slot = this.widgetSlot(widget);
      for (const later of ordered.slice(ordered.indexOf(widget) + 1)) {
        if (later.type === "assistant" || this.widgetSlot(later) !== slot) continue;
        const host = this.widgets.get(later.id);
        if (!host) continue;
        (_b = (_a = this.resources.view.ui) == null ? void 0 : _a.remove) == null ? void 0 : _b.call(_a, host);
        (_d = (_c = this.resources.view.ui) == null ? void 0 : _c.add) == null ? void 0 : _d.call(_c, host, this.widgetSlot(later));
      }
      return { widgetId: widget.id };
    }
    removeWidget(payload) {
      const id = typeof payload.id === "string" ? payload.id : typeof payload.widgetId === "string" ? payload.widgetId : "";
      if (!id) {
        throw new Error("remove-widget requires an id.");
      }
      this.unmountWidget(id);
      this.config.app.widgets = this.config.app.widgets.filter((widget) => widget.id !== id);
      reconcileAssistantBlocks(this.config.app);
      return { widgetId: id, removed: true };
    }
    unmountWidget(id) {
      var _a, _b, _c;
      const assistant = this.assistantWidgets.get(id);
      assistant == null ? void 0 : assistant.dispose();
      this.assistantWidgets.delete(id);
      (_a = this.floatingAssistants) == null ? void 0 : _a.remove(id);
      const instance = this.widgets.get(id);
      if (!instance) return;
      (_c = (_b = this.resources.view.ui) == null ? void 0 : _b.remove) == null ? void 0 : _c.call(_b, instance);
      if (instance instanceof HTMLElement) {
        instance.remove();
      }
      this.widgets.delete(id);
    }
    widgetSlot(widget) {
      var _a;
      return appLayoutMode(this.config.app) === "floating" ? immersiveWidgetSlot(widget) : (_a = widget.slot) != null ? _a : "top-right";
    }
    async mountConfiguredWidgets() {
      for (const widget of this.widgetsInDisplayOrder()) {
        await this.mountWidget(widget);
      }
    }
    widgetsInDisplayOrder() {
      const { app } = this.config;
      if (appLayoutMode(app) !== "floating") return app.widgets;
      const isRailLegend = (widget) => widget.type === "legend" && !(widget.slotPinned && widget.slot);
      return [
        ...app.widgets.filter((widget) => !isRailLegend(widget)),
        ...app.widgets.filter(isRailLegend)
      ];
    }
    captureAssistantPositions() {
      return new Map(
        [...this.assistantWidgets].map(([id, handle]) => [id, elementPosition(handle.element)])
      );
    }
    async positionAssistantWidgets(previous) {
      var _a;
      for (const widget of this.config.app.widgets) {
        if (widget.type !== "assistant") continue;
        const handle = this.assistantWidgets.get(widget.id);
        if (handle) {
          const placement = this.assistantPlacement(widget.id);
          if ((placement == null ? void 0 : placement.kind) === "floating" && ((_a = this.floatingAssistants) == null ? void 0 : _a.update(placement.block)))
            continue;
          const before = previous.get(widget.id);
          const after = elementPosition(handle.element);
          if ((placement == null ? void 0 : placement.kind) === "embedded" && placement.mount && placement.mount === handle.element.parentElement && (before == null ? void 0 : before.length) === after.length && before.every(
            (entry2, index) => {
              var _a2, _b;
              return entry2.parent === ((_a2 = after[index]) == null ? void 0 : _a2.parent) && entry2.index === ((_b = after[index]) == null ? void 0 : _b.index);
            }
          )) {
            continue;
          }
          this.unmountWidget(widget.id);
        }
        await this.mountWidget(widget);
      }
    }
    assistantPlacement(widgetId) {
      var _a;
      const block = this.layoutBlocks().find(
        (entry2) => entry2.type === "assistant" && entry2.widgetId === widgetId
      );
      if (!block) {
        const floating = (_a = this.config.app.floatingAssistantBlocks) == null ? void 0 : _a.find(
          (entry2) => entry2.widgetId === widgetId
        );
        return floating && { kind: "floating", block: floating };
      }
      return {
        kind: "embedded",
        block,
        mount: document.querySelector(
          `[data-block-id="${escapeSelector(block.id)}"] > [data-assistant-widget="${escapeSelector(widgetId)}"]`
        )
      };
    }
    async setFloatingAssistantBlocks(region) {
      if (!isAppRegion(region) || !region.blocks.every((block) => block.type === "assistant"))
        throw new Error("The floating region accepts only AI Chat blocks.");
      const before = this.config.app.floatingAssistantBlocks;
      if (region.blocks.length !== (before == null ? void 0 : before.length) || region.blocks.some(
        (block, index) => {
          var _a, _b;
          return block.id !== ((_a = before[index]) == null ? void 0 : _a.id) || block.widgetId !== ((_b = before[index]) == null ? void 0 : _b.widgetId);
        }
      ))
        throw new Error("The open App is out of step with the saved floating blocks.");
      const positions = this.captureAssistantPositions();
      this.config.app.floatingAssistantBlocks = region.blocks;
      await this.positionAssistantWidgets(positions);
      return { region: "floatingAssistant", blockCount: region.blocks.length, layoutApplied: true };
    }
    /**
     * A Nova Preview tool, or null outside the Nova Preview. A tool that fails to load is reported
     * and left out, and the App runs without it.
     */
    async loadAuthoring(name) {
      var _a;
      try {
        return (_a = await loadAuthoringFeature(name)) != null ? _a : null;
      } catch (error) {
        reportError(`loading the Nova Preview tool ${name}`, error);
        return null;
      }
    }
    async loadEditTool() {
      var _a;
      (_a = this.editTool) != null ? _a : this.editTool = await this.loadAuthoring("edit-tool");
      return this.editTool;
    }
    async installElementPick() {
      const editTool = await this.loadEditTool();
      if (!editTool || this.elementPick || this.frameDisposed) return;
      this.elementPick = editTool.installAppElementPick({
        enabled: () => this.hostActions.attachSelection,
        select: (target) => this.showElementEditor(target),
        editText: () => {
          var _a, _b;
          return (_b = (_a = this.elementEditor) == null ? void 0 : _a.editText()) != null ? _b : false;
        },
        cancelCleanTextEdit: () => {
          var _a, _b;
          return (_b = (_a = this.elementEditor) == null ? void 0 : _a.cancelCleanTextEdit()) != null ? _b : false;
        },
        canSelect: () => {
          var _a, _b;
          return !this.elementEditLocked && !((_a = this.elementEditor) == null ? void 0 : _a.isEditingText()) && !((_b = this.elementEditor) == null ? void 0 : _b.isSaving());
        },
        canDismiss: () => {
          var _a, _b;
          return !((_a = this.elementEditor) == null ? void 0 : _a.isEditingText()) && !((_b = this.elementEditor) == null ? void 0 : _b.isSaving());
        },
        exit: () => {
          var _a;
          return (_a = this.uiEventPublisher) == null ? void 0 : _a.call(this, { type: "app-element-edit-exit" });
        },
        targetMissing: () => {
          var _a;
          return (_a = this.elementEditor) == null ? void 0 : _a.targetMissing();
        },
        targetFound: () => {
          var _a;
          return (_a = this.elementEditor) == null ? void 0 : _a.targetFound();
        }
      });
    }
    async mountMapPresentationControls() {
      if (!this.isMapPresentation()) {
        return;
      }
      const [mapContents, mapSelection] = await Promise.all([
        this.loadAuthoring("map-contents"),
        this.loadAuthoring("map-selection")
      ]);
      if (this.frameDisposed) return;
      this.mapSelection = mapSelection;
      if (mapContents) this.mountMapContents(mapContents);
      if (mapSelection) this.mountMapSelection(mapSelection);
    }
    mountMapContents(mapContents) {
      this.themedTitleTooltip = mapContents.mountThemedTitleTooltip();
      this.mapContents = mapContents.mountMapContents(this.resources, {
        onMapDocumentChange: () => this.publishMapDocumentChanged(),
        loadBasemaps: async () => {
          var _a;
          (_a = this.basemapCatalog) != null ? _a : this.basemapCatalog = await this.fetchBasemapCatalog();
          return this.basemapCatalog.map((entry2) => entry2.descriptor);
        },
        applyBasemap: async (basemapId) => {
          this.resources.map.basemap = await this.resolveBasemapById(basemapId);
        },
        zoomToLayer: async (layer) => {
          var _a, _b;
          const extent = await this.layerExtent(layer);
          if (extent) {
            await ((_b = (_a = this.resources.view).goTo) == null ? void 0 : _b.call(_a, extent, { duration: 500 }));
          }
        },
        ...this.uiEventPublisher ? {
          onAttachLayer: (layer) => {
            var _a;
            return (_a = this.uiEventPublisher) == null ? void 0 : _a.call(this, {
              type: "layer-action",
              action: "attach-to-chat",
              layer
            });
          }
        } : {}
      });
    }
    mountMapSelection(mapSelection) {
      this.selectionPopup = mapSelection.mountMapSelection(this.resources, {
        onSelectionPopupClose: () => this.clearSelection(),
        onMapDocumentChange: () => this.publishMapDocumentChanged(),
        onPersistGraphic: async (graphic) => await this.persistGraphic(graphic),
        ...this.hostActions.attachSelection ? {
          onAttachSelection: () => this.publishSelectionAction("attach-to-chat"),
          onAttachLocation: () => this.publishLocationAction("attach-to-chat"),
          onAttachGraphic: () => this.publishGraphicAction("attach-to-chat")
        } : {},
        ...this.hostActions.spatialSuggestions ? {
          onRequestSpatialSuggestions: () => this.publishSelectionAction("request-spatial-suggestions"),
          onRequestLocationSuggestions: () => this.publishLocationAction("request-spatial-suggestions"),
          onRequestGraphicSuggestions: () => this.publishGraphicAction("request-spatial-suggestions"),
          onSuggestionSelected: (suggestionId) => this.publishSuggestionSelected(suggestionId)
        } : {}
      });
    }
    positionMapPresentationControls() {
      if (!this.isMapPresentation()) {
        return;
      }
      ["zoom", "compass", "navigation-toggle"].forEach((control) => {
        var _a, _b;
        (_b = (_a = this.resources.view.ui) == null ? void 0 : _a.remove) == null ? void 0 : _b.call(_a, control);
      });
      if (this.resources.view.ui) {
        this.resources.view.ui.padding = 0;
      }
    }
    publishMapDocumentChanged() {
      var _a;
      this.generation += 1;
      (_a = this.uiEventPublisher) == null ? void 0 : _a.call(this, {
        type: "map-document-changed",
        generation: this.generation
      });
    }
    async persistGraphic(graphic) {
      if (!this.uiEventPublisher) {
        throw new Error("App Preview Graphic persistence is unavailable.");
      }
      const requestId = createRuntimeSnapshotId();
      const result = new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          this.pendingGraphicPersistence.delete(requestId);
          reject(new Error("App Preview Graphic persistence timed out."));
        }, 3e4);
        this.pendingGraphicPersistence.set(requestId, { resolve, reject, timeout });
      });
      this.uiEventPublisher({
        type: "graphic-persist-request",
        requestId,
        selectionRevision: this.selectionRevision,
        graphic
      });
      await result;
    }
    resolveGraphicPersistence(payload) {
      const result = readGraphicPersistenceResult(payload);
      const pending = this.pendingGraphicPersistence.get(result.requestId);
      if (!pending) {
        return { applied: false, reason: "unknown-request" };
      }
      clearTimeout(pending.timeout);
      this.pendingGraphicPersistence.delete(result.requestId);
      if (result.success) {
        pending.resolve();
      } else {
        pending.reject(new Error(result.error.message));
      }
      return { applied: true, requestId: result.requestId, success: result.success };
    }
    /**
     * Saves one behavior's MediaLayer into the document, or into this browser when no host exists.
     *
     * On success the layer stops being runtime state: it leaves every behavior's owned layers, so a
     * capture writes it and a reinstall or uninstall keeps it. The live image then points at the
     * saved file, so the next capture writes the same URL the host stored.
     */
    async saveMediaLayer(layer) {
      return await this.trackMediaChange(this.saveMediaLayerNow(layer));
    }
    async saveMediaLayerNow(layer) {
      var _a, _b, _c, _d;
      if (!topLevelAncestor(this.resources.map, layer)) {
        throw new Error("app.media.save takes a layer on the map; add it to the map first.");
      }
      const MediaLayer = await this.importModule("esri/layers/MediaLayer");
      const prepared = await prepareMediaSave(layer, {
        MediaLayer,
        origin: this.appDocumentOrigin(),
        appBaseUrl: appBaseUrl()
      });
      let savedTo;
      if (this.uiEventPublisher) {
        await this.requestMediaPersistence(prepared.media);
        if (prepared.element.image !== prepared.url) {
          prepared.element.image = prepared.url;
        }
        savedTo = "output";
      } else {
        await this.browserMediaStore().put(prepared.layerId, prepared.media.layer, prepared.blob);
        savedTo = "browser";
      }
      const ancestor = topLevelAncestor(this.resources.map, layer);
      if (ancestor && ancestor !== layer && !this.sourceLayerIds.has((_a = ancestor.id) != null ? _a : "")) {
        detachLayer(this.resources.map, layer);
        (_c = (_b = this.resources.map).add) == null ? void 0 : _c.call(_b, layer);
      }
      for (const behavior of this.behaviors.values()) {
        behavior.ownedLayerIds.delete(prepared.layerId);
      }
      this.sourceLayerIds.add(prepared.layerId);
      (_d = this.mapContents) == null ? void 0 : _d.refresh();
      return { layerId: prepared.layerId, url: prepared.url, savedTo };
    }
    /**
     * Removes a media layer and the saved copy of it, and resolves once that removal is stored.
     *
     * The layer leaves the live map first, from whichever collection holds it, so no capture taken
     * meanwhile writes it back. In Preview the host then removes it from the document, whose write
     * drops the image file; if the host refuses, the layer returns to its place and the call rejects,
     * so the map still shows what is saved and the user can retry. When the host does not answer in
     * time it may still remove the layer and its file, so the layer stays off the map: a capture that
     * wrote it back would name an image that no longer exists. An exported app records the removal
     * in this browser, which also hides a layer the bundle itself shipped.
     */
    async removeMediaLayer(layerOrId) {
      return await this.trackMediaChange(this.removeMediaLayerNow(layerOrId));
    }
    async removeMediaLayerNow(layerOrId) {
      var _a, _b, _c, _d, _e, _f;
      const layerId = typeof layerOrId === "string" ? layerOrId : typeof (layerOrId == null ? void 0 : layerOrId.id) === "string" ? layerOrId.id : "";
      if (!layerId) {
        throw new Error("app.media.remove takes a MediaLayer or its id.");
      }
      const live = (_b = (_a = this.resources.map).findLayerById) == null ? void 0 : _b.call(_a, layerId);
      if (live && live.type !== "media") {
        throw new Error(`Layer "${layerId}" is not a MediaLayer.`);
      }
      const placement = live ? detachLayer(this.resources.map, live) : null;
      (_c = this.mapContents) == null ? void 0 : _c.refresh();
      let removedFrom;
      try {
        if (this.uiEventPublisher) {
          await this.requestMediaChange({ type: "media-remove-request", layerId });
          removedFrom = "output";
        } else {
          await this.browserMediaStore().markRemoved(layerId);
          removedFrom = "browser";
        }
      } catch (error) {
        if (error instanceof MediaChangeTimeoutError) {
          this.forgetMediaLayer(layerId);
        } else if (live && placement) {
          (_e = (_d = placement.parent).add) == null ? void 0 : _e.call(_d, live, placement.index >= 0 ? placement.index : void 0);
          (_f = this.mapContents) == null ? void 0 : _f.refresh();
        }
        throw error;
      }
      this.forgetMediaLayer(layerId);
      return { layerId, removedFrom };
    }
    forgetMediaLayer(layerId) {
      for (const behavior of this.behaviors.values()) {
        behavior.ownedLayerIds.delete(layerId);
      }
      this.sourceLayerIds.delete(layerId);
    }
    async trackMediaChange(change) {
      this.mediaChanges.add(change);
      try {
        return await change;
      } finally {
        this.mediaChanges.delete(change);
      }
    }
    async requestMediaPersistence(media) {
      return await this.requestMediaChange({ type: "media-persist-request", media });
    }
    /** Sends one save or removal to the host and waits for the stored result. */
    async requestMediaChange(request2) {
      const publisher = this.uiEventPublisher;
      if (!publisher) {
        throw new Error("Changing media in the Output is unavailable.");
      }
      const requestId = createRuntimeSnapshotId();
      const result = new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          this.pendingMediaPersistence.delete(requestId);
          reject(
            new MediaChangeTimeoutError(
              request2.type === "media-remove-request" ? "Removing the media layer timed out. It is off the map; the Output may hold it until the map is saved again." : "Saving the media layer timed out."
            )
          );
        }, 3e4);
        this.pendingMediaPersistence.set(requestId, { resolve, reject, timeout });
      });
      publisher({ ...request2, requestId });
      return await result;
    }
    resolveMediaPersistence(payload) {
      const requestId = typeof payload.requestId === "string" ? payload.requestId : "";
      const pending = this.pendingMediaPersistence.get(requestId);
      if (!pending) {
        return { applied: false, reason: "unknown-request" };
      }
      clearTimeout(pending.timeout);
      this.pendingMediaPersistence.delete(requestId);
      if (payload.success === true && typeof payload.layerId === "string" && (payload.url === void 0 || typeof payload.url === "string")) {
        pending.resolve({
          layerId: payload.layerId,
          ...typeof payload.url === "string" ? { url: payload.url } : {}
        });
        return { applied: true, requestId, success: true };
      }
      const error = isRecord3(payload.error) ? payload.error : null;
      pending.reject(
        new Error(
          typeof (error == null ? void 0 : error.message) === "string" && error.message ? error.message : "The media change was not stored."
        )
      );
      return { applied: true, requestId, success: false };
    }
    browserMediaStore() {
      return new BrowserMediaStore(`${new URL(appBaseUrl()).pathname}::${this.config.nova.basename}`);
    }
    /**
     * Puts back what a viewer saved in this browser, before behaviors replay so they find it by id.
     *
     * Only an exported app does this; a failure leaves the bundle's own document showing.
     */
    async restoreBrowserMedia() {
      var _a, _b, _c, _d;
      if (this.uiEventPublisher || typeof indexedDB === "undefined") {
        return;
      }
      try {
        const records = await this.browserMediaStore().list();
        if (records.length === 0) {
          return;
        }
        const MediaLayer = await this.importModule(
          "esri/layers/MediaLayer"
        );
        const { map } = this.resources;
        for (const record of records) {
          const existing = (_a = map.findLayerById) == null ? void 0 : _a.call(map, record.layerId);
          const placement = existing ? detachLayer(map, existing) : null;
          if (!record.layer) {
            this.sourceLayerIds.delete(record.layerId);
            continue;
          }
          const layer = new MediaLayer();
          (_b = layer.read) == null ? void 0 : _b.call(layer, record.layer, { origin: this.appDocumentOrigin() });
          if (record.image) {
            readSingleImageElement(layer).image = URL.createObjectURL(record.image);
          }
          const parent = (_c = placement == null ? void 0 : placement.parent) != null ? _c : map;
          (_d = parent.add) == null ? void 0 : _d.call(parent, layer, placement && placement.index >= 0 ? placement.index : void 0);
          this.sourceLayerIds.add(record.layerId);
        }
      } catch (error) {
        this.recordDebugEvent("startup", "restore-browser-media", "failed", {
          error: sanitizeErrorMessage(error)
        });
      }
    }
    publishSelectionAction(action) {
      if (!this.uiEventPublisher || this.selection.count <= 0 || this.selectionRevision <= 0) {
        return;
      }
      this.uiEventPublisher({
        type: "selection-action",
        selectionRevision: this.selectionRevision,
        action
      });
    }
    publishSuggestionSelected(suggestionId) {
      if (!this.uiEventPublisher || this.selection.count <= 0 && !this.activeLocation && !this.activeGraphic || this.selectionRevision <= 0) {
        return;
      }
      this.uiEventPublisher({
        type: "suggestion-selected",
        selectionRevision: this.selectionRevision,
        suggestionId
      });
    }
    publishLocationAction(action) {
      if (!this.uiEventPublisher || !this.activeLocation || this.selectionRevision <= 0) {
        return;
      }
      this.uiEventPublisher({
        type: "location-action",
        selectionRevision: this.selectionRevision,
        action
      });
    }
    /**
     * Names the part from the config the runtime holds, not from the DOM it was found in: the DOM
     * only says where the pointer was, and the ids and text the tools take come from `app.json`.
     */
    publishElementAction(target, action) {
      var _a, _b;
      const element2 = this.describeElement(target);
      if (!element2 || !this.uiEventPublisher) return;
      if (action === "remove-reference") {
        this.uiEventPublisher({ type: "app-element-action", action, element: element2 });
        return;
      }
      const node = (_a = this.editTool) == null ? void 0 : _a.appElementTargetNode(target);
      const bounds = node && ((_b = this.editTool) == null ? void 0 : _b.appElementVisibleRect(node));
      const sourceRect = bounds ? { left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height } : void 0;
      this.uiEventPublisher({
        type: "app-element-action",
        action,
        element: element2,
        ...sourceRect ? { sourceRect } : {}
      });
    }
    showElementEditor(target) {
      var _a, _b, _c, _d, _e;
      if (!target) {
        (_a = this.elementEditor) == null ? void 0 : _a.hide();
        return;
      }
      if (!this.hostActions.attachSelection || this.elementEditLocked) return;
      if (this.collectingElementReferences) {
        if (!((_b = this.elementReferences) == null ? void 0 : _b.focusCollected(target)))
          this.publishElementAction(target, "attach-to-chat");
        (_c = this.elementPick) == null ? void 0 : _c.select(null);
        return;
      }
      const element2 = this.describeElement(target);
      if (!element2 || !this.editTool) return;
      (_d = this.elementEditor) != null ? _d : this.elementEditor = this.editTool.createAppElementEditor({
        request: (request2) => {
          var _a2;
          return (_a2 = this.uiEventPublisher) == null ? void 0 : _a2.call(this, { type: "app-element-edit", ...request2 });
        },
        attach: (choice) => {
          var _a2;
          this.publishElementAction(choice, "attach-to-chat");
          if (this.elementReferenceCollectionAllowed) {
            this.collectingElementReferences = true;
            (_a2 = this.elementPick) == null ? void 0 : _a2.select(null);
          }
        },
        dismiss: () => {
          var _a2;
          return (_a2 = this.elementPick) == null ? void 0 : _a2.select(null);
        },
        selectionBounds: (bounds) => {
          var _a2, _b2;
          (_a2 = this.elementPick) == null ? void 0 : _a2.setSelectionBounds(bounds);
          (_b2 = this.elementReferences) == null ? void 0 : _b2.refresh();
        }
      });
      this.elementEditor.show(element2, target);
      (_e = this.elementPick) == null ? void 0 : _e.refresh();
    }
    describeElement(target) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i;
      if (target.part === "dom") {
        const node = (_a = this.editTool) == null ? void 0 : _a.appElementTargetNode(target);
        const selector = target.selector.trim();
        if (!node || !selector || selector.length > 300) return null;
        const tagName = node.tagName.toLowerCase().slice(0, 40);
        const role = ((_b = node.getAttribute("role")) == null ? void 0 : _b.trim().slice(0, 40)) || void 0;
        const rawText = ((_c = node.textContent) != null ? _c : "").replace(/\s+/gu, " ").trim();
        const text = rawText ? rawText.slice(0, 300) : void 0;
        const aria = ((_d = node.getAttribute("aria-label")) == null ? void 0 : _d.trim()) || ((_e = node.getAttribute("title")) == null ? void 0 : _e.trim()) || "";
        const firstClass = [...node.classList].find(
          (cls) => !cls.startsWith("app-element-") && !cls.startsWith("calcite-mode-")
        );
        const label = (aria ? aria : text ? text.length <= 56 ? `${tagName}: ${text}` : `${tagName}: ${text.slice(0, 55)}…` : node.id ? `${tagName}#${node.id}` : firstClass ? `${tagName}.${firstClass}` : tagName).slice(0, 160);
        let region;
        const regionEl = node.closest(
          "#app-region-header, #app-region-left, #app-region-right, #app-region-footer"
        );
        if (regionEl == null ? void 0 : regionEl.id.startsWith("app-region-")) {
          const candidate = regionEl.id.slice("app-region-".length);
          if (candidate === "header" || candidate === "left" || candidate === "right" || candidate === "footer") {
            region = candidate;
          }
        }
        const blockEl = node.closest(".app-block[data-block-id], [data-app-mount]");
        const blockId = ((blockEl == null ? void 0 : blockEl.getAttribute("data-block-id")) || (blockEl == null ? void 0 : blockEl.getAttribute("data-app-mount")) || "").trim().slice(0, 80);
        let blockType;
        let behaviorIds = [];
        if (blockId) {
          for (const [entryRegion, config] of Object.entries(this.config.app.layout)) {
            const found = config == null ? void 0 : config.blocks.find((candidate) => candidate.id === blockId);
            if (found) {
              region != null ? region : region = entryRegion;
              blockType = found.type.slice(0, 40);
              break;
            }
          }
          behaviorIds = this.config.app.behaviors.filter((behavior) => behavior.mounts.includes(blockId)).map((behavior) => behavior.id.slice(0, 80)).slice(0, 20);
        }
        const widgetEl = node.closest('[id^="app-widget-"]');
        const widgetId = (widgetEl == null ? void 0 : widgetEl.id.slice("app-widget-".length).trim().slice(0, 80)) || void 0;
        const computedStyle = {};
        if (typeof getComputedStyle === "function") {
          const style = getComputedStyle(node);
          const props = [
            "color",
            "background-color",
            "font-family",
            "font-size",
            "font-weight",
            "line-height",
            "padding",
            "border-radius",
            "border-color",
            "opacity"
          ];
          for (const prop of props) {
            const val = style.getPropertyValue(prop).trim();
            if (!val || val.length > 120) continue;
            if (prop === "background-color" && (val === "rgba(0, 0, 0, 0)" || val === "transparent"))
              continue;
            if (prop === "opacity" && val === "1") continue;
            if ((prop === "border-radius" || prop === "padding") && val === "0px") continue;
            computedStyle[prop] = val;
          }
        }
        return {
          part: "dom",
          selector,
          tagName,
          ...role ? { role } : {},
          ...target.nodeId ? { nodeId: target.nodeId } : {},
          label,
          ...text ? { text } : {},
          ...region ? { region } : {},
          ...blockId ? { blockId } : {},
          ...blockType ? { blockType } : {},
          ...behaviorIds.length > 0 ? { behaviorIds } : {},
          ...widgetId ? { widgetId } : {},
          ...Object.keys(computedStyle).length > 0 ? { computedStyle } : {}
        };
      }
      if (target.part === "banner") {
        return appBannerVisible(this.config.app, this.config.nova.presentationMode) ? { part: "banner" } : null;
      }
      if (target.part === "section-title") {
        const section = (_f = this.config.app.page) == null ? void 0 : _f.sections.find(({ id }) => id === target.sectionId);
        return (section == null ? void 0 : section.title) ? { part: "section-title", sectionId: section.id, title: section.title } : null;
      }
      if (target.part === "app-title") {
        const title = this.config.item.title.slice(0, 160);
        const subtitle = (_g = this.config.item.subtitle) == null ? void 0 : _g.slice(0, 200);
        return {
          part: "app-title",
          title,
          ...subtitle ? { subtitle } : {},
          ...target.field ? { field: target.field } : {}
        };
      }
      if (target.part === "region") {
        const region = this.config.app.layout[target.region];
        if (!(region == null ? void 0 : region.blocks.length)) return null;
        const title = (_h = region.title) == null ? void 0 : _h.slice(0, 160);
        return { part: "region", region: target.region, ...title ? { title } : {} };
      }
      if (target.part === "region-title") {
        const region = this.config.app.layout[target.region];
        const title = region && (appLayoutMode(this.config.app) === "page" ? region.title : appRegionHeading(region, runtimeText("aiChat")));
        return title ? { part: "region-title", region: target.region, title } : null;
      }
      const located = findAppBlock(this.config.app, target.blockId);
      if (located) {
        const { block, region } = located;
        const behaviorIds = block.type === "customMount" ? this.config.app.behaviors.filter((behavior) => behavior.mounts.includes(block.id)).map((behavior) => behavior.id) : [];
        const field = target.field;
        const text = (_i = field === "description" && "description" in block ? block.description : field === "unit" && "unit" in block ? block.unit : field === "content" && block.type === "text" && block.format === "plain" ? block.content : void 0) == null ? void 0 : _i.slice(0, 300);
        return {
          part: "block",
          region,
          blockId: block.id,
          blockType: block.type,
          ..."title" in block && block.title ? { title: block.title } : {},
          ...behaviorIds.length > 0 ? { behaviorIds } : {},
          ...field ? { field } : {},
          ...text ? { text } : {}
        };
      }
      return null;
    }
    publishGraphicAction(action) {
      if (!this.uiEventPublisher || !this.activeGraphic || this.selectionRevision <= 0) {
        return;
      }
      this.uiEventPublisher({
        type: "graphic-action",
        selectionRevision: this.selectionRevision,
        action
      });
    }
    setSelectionSuggestions(payload) {
      var _a;
      const state = readSelectionSuggestionState(payload);
      if (state.selectionRevision !== this.selectionRevision || this.selection.count <= 0 && !this.activeLocation && !this.activeGraphic) {
        return { applied: false, reason: "stale-selection" };
      }
      (_a = this.selectionPopup) == null ? void 0 : _a.setSuggestions(state);
      return { applied: true, status: state.status, selectionRevision: state.selectionRevision };
    }
    bindFrameCleanup() {
      if (this.frameCleanupBound) {
        return;
      }
      this.frameCleanupBound = true;
      window.addEventListener("pagehide", () => this.disposeFrameRuntime(), { once: true });
    }
    disposeFrameRuntime() {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p;
      this.frameDisposed = true;
      for (const handle of this.assistantWidgets.values()) handle.dispose();
      this.assistantWidgets.clear();
      (_a = this.floatingAssistants) == null ? void 0 : _a.dispose();
      this.floatingAssistants = void 0;
      this.runtimeClickGeneration += 1;
      this.selectionHighlightGeneration += 1;
      for (const pending of this.pendingGraphicPersistence.values()) {
        clearTimeout(pending.timeout);
        pending.reject(
          new Error("The app runtime was disposed before Graphic persistence completed.")
        );
      }
      this.pendingGraphicPersistence.clear();
      (_c = (_b = this.interactionListener) == null ? void 0 : _b.remove) == null ? void 0 : _c.call(_b);
      this.interactionListener = null;
      (_e = (_d = this.viewChangeHandle) == null ? void 0 : _d.remove) == null ? void 0 : _e.call(_d);
      this.viewChangeHandle = null;
      (_f = this.locationHoldController) == null ? void 0 : _f.dispose();
      this.locationHoldController = null;
      this.pendingLocationResolution = null;
      try {
        (_g = this.selectionHighlight) == null ? void 0 : _g.remove();
      } finally {
        this.selectionHighlight = null;
        this.selection = { ...EMPTY_SELECTION };
        this.activeLocation = null;
        this.selectionFeatures = [];
        (_h = this.mapContents) == null ? void 0 : _h.dispose();
        this.mapContents = null;
        (_i = this.selectionPopup) == null ? void 0 : _i.dispose();
        this.selectionPopup = null;
        (_j = this.themedTitleTooltip) == null ? void 0 : _j.dispose();
        this.themedTitleTooltip = null;
        (_k = this.elementPick) == null ? void 0 : _k.dispose();
        this.elementPick = null;
        (_l = this.elementEditor) == null ? void 0 : _l.dispose();
        (_m = this.elementReferences) == null ? void 0 : _m.dispose();
        this.elementEditor = null;
        (_n = this.dockedReadingOrderCleanup) == null ? void 0 : _n.call(this);
        this.dockedReadingOrderCleanup = null;
        (_o = this.pageLayout) == null ? void 0 : _o.dispose();
        this.pageLayout = null;
        for (const layer of this.materializedLayers.values()) {
          (_p = layer.destroy) == null ? void 0 : _p.call(layer);
        }
        this.materializedLayers.clear();
        for (const id of this.pendingMaterializations) this.discardedMaterializations.add(id);
        document.body.classList.remove("app-map-presentation");
        this.uiEventPublisher = null;
      }
    }
    setAssistantEmbeddingUpdatesDeferred(deferred) {
      this.assistantEmbeddingUpdatesDeferred = deferred;
      for (const widget of this.assistantWidgets.values())
        widget.setEmbeddingUpdatesDeferred(deferred);
    }
    async mountWidget(widget) {
      var _a, _b, _c, _d, _e, _f;
      if (widget.type === "assistant") {
        if (this.isMapPresentation()) return;
        const placement = this.assistantPlacement(widget.id);
        if (!placement || placement.kind === "embedded" && !placement.mount) return;
        const handle = mountAssistantWidget(
          widget,
          this.resources,
          this.config,
          (url) => {
            if (!this.uiEventPublisher || !["http:", "https:"].includes(new URL(url).protocol)) {
              return false;
            }
            this.uiEventPublisher({ type: "assistant-download-request", url });
            return true;
          },
          this.assistantEmbeddingUpdatesDeferred
        );
        handle.element.setAttribute("aria-label", (_a = placement.block.title) != null ? _a : runtimeText("aiChat"));
        this.assistantWidgets.set(widget.id, handle);
        if (placement.kind === "floating") {
          (_b = this.floatingAssistants) != null ? _b : this.floatingAssistants = new FloatingAssistantLayer();
          this.floatingAssistants.mount(placement.block, handle.element);
        } else if (placement.mount) {
          placement.mount.append(handle.element);
        }
        return;
      }
      if (this.isMapPresentation() && MAP_PRESENTATION_WIDGET_TYPES.has(widget.type)) {
        return;
      }
      if (widget.type === "themeToggle") {
        this.mountThemeToggle(widget);
        return;
      }
      const component = SDK_WIDGET_COMPONENTS[widget.type];
      if (!component) {
        return;
      }
      const widgetElement = document.createElement(component.tagName);
      widgetElement.id = `app-widget-${widget.id}`;
      widgetElement.setAttribute("data-widget-type", widget.type);
      if (widget.type === "scaleBar" && !widget.slotPinned)
        widgetElement.setAttribute("data-auto-scale", "");
      widgetElement.classList.add("app-sdk-widget");
      if (PANEL_WIDGET_TYPES.has(widget.type)) {
        widgetElement.classList.add("app-sdk-widget-panel");
      }
      if (GALLERY_WIDGET_TYPES.has(widget.type)) {
        widgetElement.classList.add("app-sdk-widget-gallery");
      }
      widgetElement.view = this.resources.view;
      Object.assign(widgetElement, widget.config);
      if (widget.type === "home") {
        this.applyInitialViewToHome(widgetElement);
      }
      let host = widgetElement;
      if (component.expandIcon) {
        const expand = document.createElement("arcgis-expand");
        expand.id = `app-widget-host-${widget.id}`;
        expand.setAttribute("expand-icon", component.expandIcon);
        expand.setAttribute("collapse-icon", component.expandIcon);
        expand.setAttribute("expand-tooltip", (_d = (_c = component.expandTooltip) != null ? _c : widget.title) != null ? _d : widget.type);
        expand.classList.add("app-sdk-widget-host");
        expand.mode = "floating";
        expand.group = MAP_CONTROL_GROUP;
        expand.placement = mapPanelPlacement(this.widgetSlot(widget));
        hideFocusRingForPointer(expand);
        if (appLayoutMode(this.config.app) !== "floating") {
          keepPanelOnPage(expand);
        }
        if (PANEL_WIDGET_TYPES.has(widget.type)) {
          expand.classList.add("app-sdk-widget-host-panel");
        }
        expand.view = this.resources.view;
        expand.appendChild(widgetElement);
        host = expand;
      }
      (_f = (_e = this.resources.view.ui) == null ? void 0 : _e.add) == null ? void 0 : _f.call(_e, host, this.widgetSlot(widget));
      this.widgets.set(widget.id, host);
      if (component.expandIcon) {
        void styleExpandParts(host);
        if (appLayoutMode(this.config.app) === "floating") {
          void roundRailAction(host);
        }
      }
    }
    /**
     * The theme switch: one map control that shows the page in the other mode. The viewer's choice is
     * kept in their browser for this App, and the App's own mode stays what a new viewer sees.
     */
    mountThemeToggle(widget) {
      var _a, _b;
      const action = document.createElement("calcite-action");
      action.id = `app-widget-${widget.id}`;
      action.setAttribute("data-widget-type", widget.type);
      action.setAttribute("scale", "m");
      action.classList.add("app-sdk-widget", "app-theme-toggle", "esri-widget");
      action.addEventListener("click", () => {
        this.switchViewerMode(currentAppMode() === "dark" ? "light" : "dark");
      });
      hideFocusRingForPointer(action);
      (_b = (_a = this.resources.view.ui) == null ? void 0 : _a.add) == null ? void 0 : _b.call(_a, action, this.widgetSlot(widget));
      this.widgets.set(widget.id, action);
      this.syncThemeToggles();
    }
    /** Every block in the current layout, in region order. */
    layoutBlocks() {
      return Object.values(this.config.app.layout).flatMap((region) => {
        var _a;
        return (_a = region == null ? void 0 : region.blocks) != null ? _a : [];
      });
    }
    isMapPresentation() {
      return this.config.nova.presentationMode === "map";
    }
    hideApplicationChrome() {
      ["header", "left", "right", "footer"].forEach((name) => {
        renderRegion(name, void 0);
      });
      const header = document.getElementById("app-header");
      if (header) {
        header.hidden = true;
      }
    }
    syncHeaderVisibility() {
      const header = document.getElementById("app-header");
      if (header) {
        header.hidden = !appBannerVisible(this.config.app, this.config.nova.presentationMode);
      }
    }
    /**
     * The basemaps this org offers, in the shape the workbench map answers `get-basemap-options` in.
     *
     * The app map used to have no catalog at all: the adapter refused the question, so `set_basemap`
     * had nothing to match a name against and passed the raw name to the SDK. That is why "world
     * imagery" cleared the map — `Basemap.fromId` knows 24 ids, none of them that phrase, and it
     * reports an unknown id by returning `null`. A catalog is what lets a name mean the same thing
     * on both surfaces, and it comes from the same place on both: `Portal.fetchBasemaps()` against
     * the portal this Preview registered its credential with. The request carries that credential on
     * its own, so an org's private gallery answers here exactly as it does in the workbench.
     */
    async listBasemaps(payload) {
      var _a;
      if (payload.refresh === true) {
        this.basemapCatalog = null;
      }
      (_a = this.basemapCatalog) != null ? _a : this.basemapCatalog = await this.fetchBasemapCatalog();
      return {
        basemaps: this.basemapCatalog.map((entry2) => entry2.descriptor),
        ...this.resources.portalUrl ? { portalUrl: this.resources.portalUrl } : {}
      };
    }
    /**
     * The gallery, plus whatever the map is wearing now.
     *
     * The active basemap is prepended because it is addressable and frequently is not in the gallery
     * — an app whose document carries a hand-picked basemap would otherwise be unable to name the
     * one it is already showing. A basemap that fails to load stays out: a catalog entry that cannot
     * be assigned is worse than a shorter catalog, because the failure would surface one command later
     * as a blank map rather than here as a missing option. The active basemap is exempt from that,
     * since it is already on the map whether or not it loaded, and hiding it would make the basemap
     * the user is looking at the one id they cannot name.
     */
    async fetchBasemapCatalog() {
      var _a;
      const Portal = await this.importModule("esri/portal/Portal");
      const portal = new Portal(this.resources.portalUrl ? { url: this.resources.portalUrl } : {});
      await ((_a = portal.load) == null ? void 0 : _a.call(portal));
      const gallery = typeof portal.fetchBasemaps === "function" ? await portal.fetchBasemaps(void 0, {
        include3d: this.appDocumentOrigin() === "web-scene"
      }) : [];
      const loaded = await Promise.allSettled(gallery.map(async (basemap) => {
        var _a2;
        return await ((_a2 = basemap.load) == null ? void 0 : _a2.call(basemap));
      }));
      const usable = gallery.filter((_, index) => {
        var _a2;
        return ((_a2 = loaded[index]) == null ? void 0 : _a2.status) === "fulfilled";
      });
      const entries = [];
      const claimed = /* @__PURE__ */ new Set();
      const active = this.resources.map.basemap;
      const candidates = [
        ...active ? [{ basemap: active, gallery: false }] : [],
        ...usable.map((basemap) => ({ basemap, gallery: true }))
      ];
      for (const candidate of candidates) {
        const described = toBasemapCatalogDescriptor(candidate.basemap);
        if (!described || claimed.has(described.id.toLowerCase())) {
          continue;
        }
        const descriptor = candidate.gallery ? {
          ...described,
          source: described.is3D === true ? "portal-3d-gallery" : "portal-gallery",
          ...this.resources.portalUrl ? { portalUrl: this.resources.portalUrl } : {}
        } : described;
        claimed.add(descriptor.id.toLowerCase());
        entries.push({ descriptor, basemap: candidate.basemap });
      }
      return entries;
    }
    /**
     * Turns an id into a basemap, or refuses.
     *
     * Three sources in order, and a refusal rather than a fourth. The gallery instance is preferred
     * because it is already loaded and carries the org's own configuration of that basemap. A
     * built-in name is next: `Basemap.fromId` is the SDK's own membership test, and its `null` is
     * the answer this whole path exists to stop treating as a basemap. A portal item id is last,
     * because an id that looks like one is one — nothing else in this vocabulary is 32 hex
     * characters.
     *
     * Loading before returning is not politeness. An unassignable basemap otherwise reaches the map,
     * clears what was there, and reports success; the caller then learns about it from a blank map
     * on the next reload. A basemap that will not load is a failed command, and this is where that
     * is still true.
     */
    async resolveBasemapById(basemapId) {
      var _a, _b;
      const normalized = basemapId.trim().toLowerCase();
      const known = (_a = this.basemapCatalog) == null ? void 0 : _a.find(
        (entry2) => entry2.descriptor.id.toLowerCase() === normalized
      );
      if (known) {
        return known.basemap;
      }
      const Basemap = await this.importModule("esri/Basemap");
      if (!Basemap.fromId) {
        throw new Error("The ArcGIS Basemap module cannot resolve a basemap id.");
      }
      if (normalized === "osm") {
        if (!Basemap.fromJSON) {
          throw new Error("The ArcGIS Basemap module cannot resolve a basemap document.");
        }
        return await loadResolvedBasemap(
          Basemap.fromJSON(structuredClone(OSM_STYLE_BASEMAP_DOCUMENT), {
            origin: this.appDocumentOrigin()
          }),
          basemapId
        );
      }
      const builtIn = Basemap.fromId(basemapId.trim());
      if (builtIn) {
        return await loadResolvedBasemap(builtIn, basemapId);
      }
      if (isPortalItemId2(basemapId)) {
        return await loadResolvedBasemap(
          new Basemap({ portalItem: { id: basemapId.trim() } }),
          basemapId
        );
      }
      const offered = ((_b = this.basemapCatalog) != null ? _b : []).map((entry2) => `"${entry2.descriptor.title}" (${entry2.descriptor.id})`).slice(0, 12).join(", ");
      throw new Error(
        `"${basemapId}" is not a basemap this app can resolve. ` + (offered ? `This org's basemap gallery offers ${offered}. ` : "") + `The ArcGIS SDK also resolves these ids on its own: ${describeBuiltInBasemapIds()}. A 32-character portal item id works too. Note that the SDK has no "world imagery" id — that basemap is "satellite", and the gallery item is usually titled "Imagery".`
      );
    }
    /**
     * Refuses a command that changes a feature collection with more than one layer, or one of its
     * layers. The capture saves such a collection as it was opened, so the change would show on the
     * map and be gone on reopen. Moving or removing the whole collection is saved.
     */
    refuseReadOnlyCollectionChange(type, payload) {
      var _a, _b;
      const ids = type === "set-layer-visibility" && Array.isArray(payload.layerIds) ? payload.layerIds : [payload.layerId];
      const wholeAllowed = type === "remove-layer" || type === "reorder-layer";
      for (const id of ids) {
        const collection = typeof id === "string" ? readOnlyCollectionOf((_b = (_a = this.resources.map).findLayerById) == null ? void 0 : _b.call(_a, id)) : void 0;
        if (collection && !(collection.whole && wholeAllowed)) {
          const title = collection.group.title || collection.group.id;
          throw new Error(
            `Layer "${id}" is in "${title}", a feature collection with more than one layer. Nova saves it as it was opened, so its style, visibility, filter and layers cannot be changed. It can only be moved or removed as a whole.`
          );
        }
      }
    }
    async updateMap(type, payload) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
      const map = this.resources.map;
      this.refuseReadOnlyCollectionChange(type, payload);
      if (type === "set-layer-visibility") {
        const layerIds = Array.isArray(payload.layerIds) ? payload.layerIds.filter(
          (value) => typeof value === "string" && value.length > 0
        ) : [];
        if (layerIds.length === 0 || typeof payload.visible !== "boolean") {
          throw new Error("set-layer-visibility requires layerIds and a visible flag.");
        }
        const applied = [];
        for (const id of layerIds) {
          const target = (_a = map.findLayerById) == null ? void 0 : _a.call(map, id);
          if (!target) {
            throw new Error(`The app map has no layer "${id}".`);
          }
          target.visible = payload.visible;
          applied.push(id);
        }
        return { applied: true, layerIds: applied, visible: payload.visible };
      }
      if (type === "set-basemap") {
        const basemapId = typeof payload.basemapId === "string" ? payload.basemapId.trim() : "";
        if (basemapId) {
          const basemap = await this.resolveBasemapById(basemapId);
          map.basemap = basemap;
          return { applied: true, basemapId, baseMap: serializeValue(map.basemap) };
        }
        const Basemap = await this.importModule("esri/Basemap");
        if (!Basemap.fromJSON) {
          throw new Error("The ArcGIS Basemap module is unavailable.");
        }
        map.basemap = Basemap.fromJSON(
          requireRecord(payload.basemap, "set-basemap requires native baseMap JSON."),
          { origin: this.appDocumentOrigin() }
        );
        return { applied: true, baseMap: serializeValue(map.basemap) };
      }
      if (type === "add-layer") {
        const layer2 = await this.resolveLayerForAdd(
          payload.layer,
          typeof payload.materializationId === "string" ? payload.materializationId : void 0
        );
        (_b = map.add) == null ? void 0 : _b.call(map, layer2);
        const layerId2 = (_c = layer2.id) != null ? _c : null;
        if (layerId2) {
          this.sourceLayerIds.add(layerId2);
        }
        const extent = payload.frameIfFirst === true || payload.reportInitialView === true ? await this.layerExtent(layer2) : null;
        const framed = payload.frameIfFirst === true && extent !== null && this.frameFirstLayer(extent);
        const initialView = payload.reportInitialView === true && extent !== null ? { targetGeometry: serializeValue(extent) } : null;
        return {
          applied: true,
          layerId: layerId2,
          ...framed ? { framed: true } : {},
          ...initialView ? { initialView } : {}
        };
      }
      if (type === "remove-layer") {
        const layerId2 = typeof payload.layerId === "string" ? payload.layerId : "";
        if (!layerId2) {
          throw new Error("remove-layer requires a layerId.");
        }
        const layer2 = (_d = map.findLayerById) == null ? void 0 : _d.call(map, layerId2);
        if (!layer2) {
          throw new Error(`The app map has no layer "${layerId2}".`);
        }
        if (!removeLayerByIdFromMap(map, layerId2)) {
          throw new Error(
            `The app map could not remove layer "${layerId2}" from its owning collection.`
          );
        }
        this.sourceLayerIds.delete(layerId2);
        return { applied: true, layerId: layerId2 };
      }
      if (type === "reorder-layer") {
        const layerId2 = typeof payload.layerId === "string" ? payload.layerId : "";
        const index = typeof payload.index === "number" ? payload.index : NaN;
        if (!layerId2 || !Number.isInteger(index) || index < 0) {
          throw new Error("reorder-layer requires a layerId and a non-negative index.");
        }
        const layer2 = (_e = map.findLayerById) == null ? void 0 : _e.call(map, layerId2);
        if (!layer2) {
          throw new Error(`The app map has no layer "${layerId2}".`);
        }
        if (!map.reorder) {
          throw new Error("The app map does not expose layer reordering.");
        }
        map.reorder(layer2, index);
        return { applied: true, layerId: layerId2, index };
      }
      const layerId = typeof payload.layerId === "string" ? payload.layerId : "";
      const layer = layerId ? (_f = map.findLayerById) == null ? void 0 : _f.call(map, layerId) : void 0;
      if (!layer) {
        throw new Error("The requested app map layer is unavailable.");
      }
      if (type === "set-layer-opacity") {
        const opacity = typeof payload.opacity === "number" ? payload.opacity : NaN;
        if (!Number.isFinite(opacity) || opacity < 0 || opacity > 1) {
          throw new Error("set-layer-opacity requires an opacity between 0 and 1.");
        }
        layer.opacity = opacity;
        return { applied: true, layerId, opacity };
      }
      if (type === "set-layer-filter") {
        const where = payload.definitionExpression;
        if (where !== null && typeof where !== "string") {
          throw new Error(
            "set-layer-filter requires a definitionExpression string, or null to clear it."
          );
        }
        if (!("definitionExpression" in layer)) {
          throw new Error(`Layer "${layerId}" does not support a feature filter.`);
        }
        layer.definitionExpression = where != null ? where : void 0;
        return { applied: true, layerId, definitionExpression: where };
      }
      if (type === "set-feature-reduction") {
        const featureReduction = payload.featureReduction;
        if (featureReduction !== null && !isRecord3(featureReduction)) {
          throw new Error(
            "set-feature-reduction requires native featureReduction JSON, or null to clear it."
          );
        }
        if (!("featureReduction" in layer)) {
          throw new Error(`Layer "${layerId}" does not support feature reduction.`);
        }
        layer.featureReduction = featureReduction != null ? featureReduction : void 0;
        return { applied: true, layerId, featureReduction: featureReduction != null ? featureReduction : null };
      }
      if (type === "set-renderer") {
        const rendererJsonUtils = await this.importModule("esri/renderers/support/jsonUtils");
        if (!rendererJsonUtils.fromJSON) {
          throw new Error("The ArcGIS renderer JSON utility is unavailable.");
        }
        const rendererJson = requireRecord(
          payload.renderer,
          "set-renderer requires native renderer JSON."
        );
        const applied = rendererJsonUtils.fromJSON(rendererJson);
        const readBack = (_g = applied.toJSON) == null ? void 0 : _g.call(applied);
        if (readBack && droppedSymbolTypes(rendererJson, readBack).length > 0) {
          const previousRenderer = layer.renderer;
          layer.renderer = rendererJson;
          const autocast = (_i = (_h = layer.renderer) == null ? void 0 : _h.toJSON) == null ? void 0 : _i.call(_h);
          if (!autocast || collectSymbolTypes(autocast).length < collectSymbolTypes(rendererJson).length) {
            layer.renderer = previousRenderer;
            throw new Error(
              "The ArcGIS SDK could not read this renderer's symbol and dropped it, which would have left the layer undrawn. Write the symbol in the SDK constructor form: simple-marker { color, size, style, outline }, simple-line { color, width, style } or simple-fill { color, style, outline }, with colours as CSS strings or [r, g, b, a] and alpha 0–1."
            );
          }
        } else {
          layer.renderer = applied;
        }
      } else if (type === "set-popup") {
        const PopupTemplate = await this.importModule("esri/PopupTemplate");
        if (!PopupTemplate.fromJSON) {
          throw new Error("The ArcGIS PopupTemplate module is unavailable.");
        }
        const popup = requireRecord(payload.popup, "set-popup requires a popup template.");
        layer.popupTemplate = "content" in popup ? popup : PopupTemplate.fromJSON(popup, { origin: this.appDocumentOrigin() });
      } else if (type === "set-labeling") {
        const labeling = requireRecords(
          payload.labeling,
          "set-labeling requires native labelingInfo JSON."
        );
        const LabelClass = await this.importModule("esri/layers/support/LabelClass");
        if (!LabelClass.fromJSON) {
          throw new Error("The ArcGIS LabelClass module is unavailable.");
        }
        const labelClasses = labeling.map(
          (entry2) => LabelClass.fromJSON(entry2, { origin: this.appDocumentOrigin() })
        );
        const lostPlacement = labeling.findIndex(
          (entry2, index) => {
            var _a2;
            return entry2.labelPlacement != null && ((_a2 = labelClasses[index]) == null ? void 0 : _a2.labelPlacement) == null;
          }
        );
        if (lostPlacement !== -1) {
          throw new Error(
            `Label class ${lostPlacement} has labelPlacement "${String((_j = labeling[lostPlacement]) == null ? void 0 : _j.labelPlacement)}", which native labelingInfo JSON does not read. Use the Web Map value, such as "esriServerPointLabelPlacementAboveCenter".`
          );
        }
        layer.labelingInfo = labelClasses;
      }
      return { applied: true, layerId: layerId || null };
    }
    /**
     * The three things grounded cartography needs, gathered once.
     *
     * `importModule` rather than a static import: the SDK arrives through the frame's own loader, so
     * a creator module is fetched the same way every other ArcGIS module in this runtime is.
     */
    visualizationContext() {
      return {
        importModule: (moduleId) => this.importModule(moduleId),
        view: this.resources.view,
        findLayerById: (layerId) => {
          var _a, _b, _c, _d;
          return (_d = (_c = (_b = (_a = this.resources.map).findLayerById) == null ? void 0 : _b.call(_a, layerId)) != null ? _c : this.materializedLayers.get(layerId)) != null ? _d : null;
        }
      };
    }
    async materializeLayer(payload) {
      var _a, _b;
      const layer = isRecord3(payload.layer) ? await this.loadLayer(payload.layer) : await this.createLayerFromSource(readLayerSource(payload));
      const title = typeof payload.title === "string" ? payload.title.trim() : "";
      if (title) {
        layer.title = title;
      }
      if (typeof payload.opacity === "number") {
        layer.opacity = payload.opacity;
      }
      await ((_a = layer.load) == null ? void 0 : _a.call(layer));
      const materializedId = typeof layer.id === "string" ? layer.id : null;
      const materializationId = typeof payload.materializationId === "string" ? payload.materializationId : materializedId;
      if (materializationId && this.discardedMaterializations.has(materializationId)) {
        (_b = layer.destroy) == null ? void 0 : _b.call(layer);
        throw new Error("Layer prefetch was discarded before it completed.");
      }
      if (materializationId) {
        this.materializedLayers.set(materializationId, layer);
      }
      const layerTitle = typeof layer.title === "string" ? layer.title : null;
      return {
        layerId: materializedId,
        title: layerTitle,
        // A memory-backed layer's own `toJSON()` carries no features, so the document an embedded
        // collection arrived as is what gets saved.
        layer: isEmbeddedFeatureCollection(payload.layer) ? { ...payload.layer, ...layerTitle ? { title: layerTitle } : {} } : serializeValue(layer)
      };
    }
    async materializeGraphics(payload) {
      const id = typeof payload.layerId === "string" ? payload.layerId.trim() : "";
      const title = typeof payload.title === "string" ? payload.title.trim() : "";
      const graphicsJson = requireRecords(
        payload.graphics,
        "materialize-graphics requires native Graphic JSON entries."
      );
      if (!id || !title) {
        throw new Error("materialize-graphics requires a layerId and title.");
      }
      const Graphic = await this.importModule("esri/Graphic");
      if (!Graphic.fromJSON) {
        throw new Error("The ArcGIS Graphic module is unavailable.");
      }
      const graphics = graphicsJson.map(
        (graphic) => serializeValue(readGraphic((json) => Graphic.fromJSON(json), graphic))
      );
      return { layerId: id, title, graphicCount: graphics.length, graphics };
    }
    async setGraphics(payload) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m;
      const layerId = typeof payload.layerId === "string" ? payload.layerId.trim() : "";
      if (!layerId) {
        throw new Error("set-graphics requires a layerId.");
      }
      const layer = await this.loadLayer(payload.layer);
      const previous = (_b = (_a = this.resources.map).findLayerById) == null ? void 0 : _b.call(_a, layerId);
      const graphicCount = Array.isArray(payload.graphics) ? payload.graphics.length : void 0;
      const content = previous ? readClientFeatureContent(previous) : null;
      if (content !== null && content === readClientFeatureContent(layer)) {
        (_c = layer.destroy) == null ? void 0 : _c.call(layer);
        return { applied: true, layerId, unchanged: true, graphicCount };
      }
      const previousTopLevelIndex = previous ? (_i = (_h = (_e = (_d = this.resources.map.layers) == null ? void 0 : _d.indexOf) == null ? void 0 : _e.call(_d, previous)) != null ? _h : (_g = (_f = this.resources.map.layers) == null ? void 0 : _f.toArray) == null ? void 0 : _g.call(_f).indexOf(previous)) != null ? _i : -1 : -1;
      if (previous) {
        (_k = (_j = this.resources.map).remove) == null ? void 0 : _k.call(_j, previous);
      }
      (_m = (_l = this.resources.map).add) == null ? void 0 : _m.call(_l, layer, previousTopLevelIndex >= 0 ? previousTopLevelIndex : void 0);
      this.sourceLayerIds.add(layerId);
      this.managedGraphicLayerIds.add(layerId);
      return { applied: true, layerId, graphicCount };
    }
    async setGround(payload) {
      if (this.config.map.type !== "webscene") {
        throw new Error("set-ground only supports app-private Web Scenes.");
      }
      const mode = payload.mode === "built-in" || payload.mode === "custom" || payload.mode === "none" ? payload.mode : null;
      if (!mode) {
        throw new Error('set-ground requires mode "built-in", "custom", or "none".');
      }
      if (mode === "none") {
        this.resources.map.ground = EMPTY_SCENE_GROUND;
        this.resources.builtInGroundId = void 0;
        return { applied: true, mode, groundId: null };
      }
      if (mode === "built-in") {
        const groundId = typeof payload.groundId === "string" ? payload.groundId.trim() : "";
        if (!groundId) {
          throw new Error('set-ground mode "built-in" requires a groundId.');
        }
        this.resources.map.ground = groundId;
        this.resources.builtInGroundId = groundId;
        return { applied: true, mode, groundId };
      }
      const ground = requireRecord(
        payload.ground,
        'set-ground mode "custom" requires native ground JSON.'
      );
      const Ground = await this.importModule("esri/Ground");
      if (Ground == null ? void 0 : Ground.fromJSON) {
        this.resources.map.ground = Ground.fromJSON(ground, { origin: "web-scene" });
      } else {
        this.resources.map.ground = ground;
      }
      this.resources.builtInGroundId = void 0;
      return { applied: true, mode, ground: serializeValue(this.resources.map.ground) };
    }
    async installBehavior(payload) {
      const record = readBehaviorRecord(payload.behavior);
      const timeoutMs = readScriptTimeout(payload.timeoutMs);
      const previous = this.behaviors.get(record.id);
      if (payload.sourceChanged === true) this.controlUse.forget(record.mounts);
      const eventsSince = this.debugSequence;
      const outcome = await this.activateBehavior(record, timeoutMs);
      if (outcome.status === "succeeded") {
        const saved = {
          ...record,
          bundlePath: record.bundlePath.replace(/^\.\/__nova-src\/[0-9a-z-]+\//u, "./")
        };
        const index = this.config.app.behaviors.findIndex((behavior) => behavior.id === record.id);
        this.config.app.behaviors = index === -1 ? [...this.config.app.behaviors, saved] : this.config.app.behaviors.map((behavior, at) => at === index ? saved : behavior);
        return {
          execution: outcome.execution,
          behavior: this.behaviorState(record.id),
          unfilledMounts: outcome.unfilledMounts,
          mountStyle: this.reviewMountStyle(record.mounts),
          contentVerification: await this.settledContent(),
          addedLayerIds: outcome.addedLayerIds,
          events: this.debugEventsSince(eventsSince)
        };
      }
      let restoredPrevious = false;
      if ((previous == null ? void 0 : previous.status) === "active") {
        const restored = await this.activateBehavior(previous.record, BEHAVIOR_INSTALL_TIMEOUT_MS);
        restoredPrevious = restored.status === "succeeded";
      } else if (!previous) {
        this.behaviors.delete(record.id);
      }
      return {
        execution: outcome.execution,
        ...previous ? { restoredPrevious } : {},
        events: this.debugEventsSince(eventsSince)
      };
    }
    /**
     * What app code reported while one command ran: `app.reportError`, an uncaught frame error, a
     * failed block. Returned with the command's result so a verification that reads "0 features"
     * also reads why, in the same call, instead of reasoning from the count alone. The command's own
     * lifecycle events are left out; the caller holds that outcome already.
     */
    debugEventsSince(sequence) {
      return this.debugEvents.filter((event) => event.seq > sequence && event.phase !== "command").slice(-MAX_RESULT_EVENTS).map((event) => structuredClone(event));
    }
    async uninstallBehavior(payload) {
      const behaviorId = typeof payload.behaviorId === "string" ? payload.behaviorId.trim() : "";
      if (!behaviorId) {
        throw new Error("uninstall-behavior requires a behaviorId.");
      }
      const existed = this.behaviors.has(behaviorId);
      await this.deactivateBehavior(behaviorId);
      this.behaviors.delete(behaviorId);
      this.config.app.behaviors = this.config.app.behaviors.filter(
        (behavior) => behavior.id !== behaviorId
      );
      return { behaviorId, removed: existed };
    }
    /** A temporary module: it runs once against the live app, and everything it registers is disposed. */
    async runTask(payload) {
      const bundlePath = readWorkspaceModulePath(payload.bundlePath, "run-task");
      const approvedModulePaths = readApprovedScriptModulePaths(payload.modulePaths);
      const timeoutMs = readScriptTimeout(payload.timeoutMs);
      const taskName = typeof payload.taskName === "string" && payload.taskName ? payload.taskName : bundlePath;
      const transientLayerIds = payload.persistMap === true ? null : this.snapshotTopLevelLayerIds();
      const cleanupCallbacks = [];
      const localScope = { active: true, actions: /* @__PURE__ */ new Map() };
      const handedMounts = /* @__PURE__ */ new Map();
      const eventsSince = this.debugSequence;
      const execute = async () => {
        const module = await this.importWorkspaceModule(bundlePath);
        const entry2 = readModuleEntry(module, bundlePath);
        return await entry2(
          this.createBehaviorContext({
            behaviorId: `task:${taskName}`,
            config: {},
            approvedModulePaths,
            cleanupCallbacks,
            scope: localScope,
            allowActiveActionInvocation: true,
            declaredMounts: null,
            handedMounts
          })
        );
      };
      let taskRunning = true;
      let countedAsTimedOut = false;
      const outcome = await runWithTimeout(
        () => execute().finally(() => {
          taskRunning = false;
          if (countedAsTimedOut) {
            this.timedOutTasksRunning -= 1;
          }
        }),
        timeoutMs
      );
      if (outcome.status === "timed-out" && taskRunning) {
        countedAsTimedOut = true;
        this.timedOutTasksRunning += 1;
      }
      let cleanupError;
      try {
        await runCleanupCallbacks(cleanupCallbacks);
      } catch (error) {
        cleanupError = error;
      } finally {
        localScope.active = false;
      }
      this.restoreRemovedMounts(handedMounts);
      this.removeTransientTopLevelLayers(transientLayerIds);
      const execution = cleanupError ? {
        status: "failed",
        durationMs: outcome.durationMs,
        error: {
          code: "SCRIPT_RUNTIME_ERROR",
          message: `Task cleanup failed: ${sanitizeErrorMessage(cleanupError)}`
        }
      } : outcome.status === "succeeded" ? {
        status: "succeeded",
        durationMs: outcome.durationMs,
        result: toCloneSafeResult(outcome.result)
      } : outcome;
      return {
        execution,
        mapCapture: execution.status === "succeeded" && payload.persistMap === true ? await this.captureMapDocument() : {
          status: "not-attempted",
          reason: execution.status === "succeeded" ? "persistMap was false, so no map capture ran." : `Map capture requires a succeeded execution; received ${execution.status}.`
        },
        events: this.debugEventsSince(eventsSince)
      };
    }
    async executeViewCommand(type, payload) {
      const handler = this.viewCommands[type];
      return await handler(payload);
    }
    /**
     * The extent a layer covers, in the view's spatial reference, or null when it has none.
     *
     * Every reader of a layer's extent comes here: the first layer's framing and initial view,
     * `go_to` a layer, and Zoom to layer in the layer list. Each had its own copy, and only one of
     * them knew a group layer, which has no extent of its own even after its layers load (SDK
     * 5.1.3). Its layers' extents are joined instead.
     *
     * Those layers can be in different spatial references. `Extent.union` compares the numbers
     * without projecting, and it changes the extent it is called on, which here was a layer's own
     * `fullExtent`. So every extent is first projected into a new one in the view's spatial
     * reference. An initial view written from it is then in the map's spatial reference, the same as
     * one written from the view.
     *
     * A layer whose extent cannot be read or projected has none here, and the failure is reported.
     * The callers only frame with it, so it must not fail the add that already put the layer on the
     * map.
     */
    async layerExtent(layer) {
      var _a, _b, _c, _d, _e, _f, _g;
      const target = layer;
      try {
        await ((_a = target.load) == null ? void 0 : _a.call(target));
      } catch {
        return null;
      }
      let extents = [];
      if (target.fullExtent) {
        extents = [target.fullExtent];
      } else if (target.allLayers) {
        await ((_b = target.loadAll) == null ? void 0 : _b.call(target).catch((error) => {
          reportError("loading the layers of a group layer failed", error);
        }));
        extents = ((_e = (_d = (_c = target.allLayers).toArray) == null ? void 0 : _d.call(_c)) != null ? _e : []).flatMap(
          (child) => child.fullExtent ? [child.fullExtent] : []
        );
      }
      try {
        if (extents.length === 0 && target.queryExtent) {
          const { extent } = await target.queryExtent((_g = (_f = target.createQuery) == null ? void 0 : _f.call(target)) != null ? _g : {});
          extents = extent ? [extent] : [];
        }
        const projected = await this.projectToView(extents);
        return projected.length > 0 ? projected.slice(1).reduce((joined, next) => {
          var _a2, _b2;
          return (_b2 = (_a2 = joined.union) == null ? void 0 : _a2.call(joined, next)) != null ? _b2 : joined;
        }, projected[0]) : null;
      } catch (error) {
        reportError("reading the extent of a layer failed", error);
        return null;
      }
    }
    /** New extents in the view's spatial reference. The extents passed in are left unchanged. */
    async projectToView(extents) {
      var _a, _b, _c, _d, _e, _f;
      const spatialReference = this.resources.view.spatialReference;
      if (!spatialReference || extents.every((extent) => {
        var _a2, _b2;
        return (_b2 = (_a2 = extent.spatialReference) == null ? void 0 : _a2.equals) == null ? void 0 : _b2.call(_a2, spatialReference);
      })) {
        return extents.map((extent) => {
          var _a2, _b2;
          return (_b2 = (_a2 = extent.clone) == null ? void 0 : _a2.call(extent)) != null ? _b2 : extent;
        });
      }
      const webMercatorUtils = await this.importModule(
        "esri/geometry/support/webMercatorUtils"
      );
      const projected = [];
      for (const extent of extents) {
        const next = ((_b = (_a = extent.spatialReference) == null ? void 0 : _a.equals) == null ? void 0 : _b.call(_a, spatialReference)) ? (_d = (_c = extent.clone) == null ? void 0 : _c.call(extent)) != null ? _d : extent : ((_e = webMercatorUtils.canProject) == null ? void 0 : _e.call(webMercatorUtils, extent.spatialReference, spatialReference)) ? (_f = webMercatorUtils.project) == null ? void 0 : _f.call(webMercatorUtils, extent, spatialReference) : await this.projectWithEngine(extent, spatialReference);
        if (next) {
          projected.push(next);
        }
      }
      return projected;
    }
    /**
     * One extent through the projection engine, for spatial references the view cannot project
     * without it.
     *
     * One at a time: `executeMany` reads every geometry in the first one's spatial reference (SDK
     * 5.1.3), and a group's layers can each have their own.
     */
    async projectWithEngine(extent, spatialReference) {
      var _a, _b;
      const projectOperator = await this.importModule(
        "esri/geometry/operators/projectOperator"
      );
      if (!((_a = projectOperator.isLoaded) == null ? void 0 : _a.call(projectOperator))) {
        await ((_b = projectOperator.load) == null ? void 0 : _b.call(projectOperator));
      }
      if (!projectOperator.execute) {
        throw new Error("The ArcGIS projection operator is unavailable in the open app.");
      }
      return projectOperator.execute(extent, spatialReference);
    }
    /**
     * Frame a layer that arrives on an empty map whose camera nothing has moved yet.
     *
     * Leaving this to the model made framing a coin flip: the add and the navigation were separate
     * decisions in separate calls, and measured runs left the map at its default extent for 6 to 150
     * seconds after the data had loaded. The camera move is started, not awaited, so the add does not
     * wait on an animation. The initial view does not depend on it: it is the extent itself.
     */
    frameFirstLayer(extent) {
      var _a, _b;
      const goTo = this.resources.view.goTo;
      if (this.cameraMovedSinceMount || !goTo || ((_b = (_a = this.resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a).length) !== 1) {
        return false;
      }
      this.cameraMovedSinceMount = true;
      void Promise.resolve(goTo.call(this.resources.view, extent)).catch((error) => {
        reportError("framing the first layer failed", error);
      });
      return true;
    }
    async goToCoordinates(input) {
      this.cameraMovedSinceMount = true;
      const goTo = this.resources.view.goTo;
      if (!goTo) {
        throw new Error("The open app view cannot navigate.");
      }
      const point = await this.deserializeGeometry(
        withGeographicDefault({
          x: input.x,
          y: input.y,
          ...input.spatialReference ? { spatialReference: input.spatialReference } : {}
        })
      );
      assertLatitudes(point, [input.y]);
      const geographic = isGeographic(point);
      await goTo.call(
        this.resources.view,
        input.scale !== void 0 ? { target: point, scale: input.scale } : point,
        {
          ...input.durationMs !== void 0 ? { duration: input.durationMs } : {}
        }
      );
      return {
        message: geographic ? `Flew to longitude ${input.x}, latitude ${input.y}` : `Flew to x ${input.x}, y ${input.y}`,
        ...this.settledViewState()
      };
    }
    async goToExtent(input) {
      this.cameraMovedSinceMount = true;
      const goTo = this.resources.view.goTo;
      const extent = toExtent(input.extent);
      if (!extent) {
        throw new Error("go-to-extent requires an extent.");
      }
      if (!goTo) {
        throw new Error("The open app view cannot navigate.");
      }
      const target = await this.deserializeGeometry(withGeographicDefault(extent));
      assertLatitudes(target, [extent.ymin, extent.ymax]);
      await goTo.call(this.resources.view, target, {
        ...typeof input.durationMs === "number" ? { duration: input.durationMs } : {}
      });
      return { message: "Extent updated", ...this.settledViewState() };
    }
    async goToLayer(input) {
      this.cameraMovedSinceMount = true;
      const target = await this.layerExtent(this.requireLayer(input.layerId));
      if (!target) {
        throw new Error(`Layer has no extent to zoom to: ${input.layerId}`);
      }
      if (typeof this.resources.view.goTo !== "function") {
        throw new Error("The open app view cannot navigate.");
      }
      await this.resources.view.goTo(target, {
        ...input.durationMs !== void 0 ? { duration: input.durationMs } : {}
      });
      return {
        layerId: input.layerId,
        message: `Navigated to layer ${input.layerId}`,
        ...this.settledViewState()
      };
    }
    /**
     * One feature query, narrowed by a spatial filter when it carries one. An extent reaches the
     * service as the query geometry, the same way a geometry filter does.
     */
    async queryFeatures(input) {
      var _a;
      const { spatialFilter, ...query } = input;
      if ((spatialFilter == null ? void 0 : spatialFilter.kind) === "geometry") {
        return await this.queryLayerBySpatialFilter({
          ...query,
          geometry: await this.deserializeGeometry(spatialFilter.geometry),
          spatialRelationship: toServiceSpatialRelationship(spatialFilter.spatialRelationship)
        });
      }
      if ((spatialFilter == null ? void 0 : spatialFilter.kind) === "extent") {
        const extent = await this.deserializeGeometry(withGeographicDefault(spatialFilter.extent));
        assertLatitudes(extent, readGeometryYs(spatialFilter.extent));
        return await this.queryLayerBySpatialFilter({ ...query, geometry: extent });
      }
      return await this.queryLayerBySpatialFilter({ ...query, where: (_a = query.where) != null ? _a : "1=1" });
    }
    requireLayer(layerId) {
      var _a, _b, _c;
      const layer = findLayerById((_c = (_b = (_a = this.resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : [], layerId);
      if (!layer) {
        throw new Error(`Layer not found: ${layerId}`);
      }
      return layer;
    }
    requireQueryableLayer(layerId) {
      const layer = this.requireLayer(layerId);
      if (!isQueryableLayer(layer)) {
        throw new Error(`Layer "${layerId}" does not support queries in the open app.`);
      }
      return layer;
    }
    buildLayerSchema(layer) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i;
      return {
        layerId: (_a = layer.id) != null ? _a : "",
        ...layer.geometryType ? { geometryType: layer.geometryType } : {},
        ...layer.objectIdField ? { objectIdField: layer.objectIdField } : {},
        ...layer.displayField ? { displayField: layer.displayField } : {},
        ...typeof ((_b = layer.spatialReference) == null ? void 0 : _b.wkid) === "number" ? { spatialReferenceWkid: layer.spatialReference.wkid } : {},
        ...toExtent(serializeValue(layer.fullExtent)) ? { extent: toExtent(serializeValue(layer.fullExtent)) } : {},
        ...layer.timeInfo || layer.dateFieldsTimeZone || typeof layer.datesInUnknownTimezone === "boolean" ? {
          timeInfo: {
            ...((_c = layer.timeInfo) == null ? void 0 : _c.startField) ? { startField: layer.timeInfo.startField } : {},
            ...((_d = layer.timeInfo) == null ? void 0 : _d.endField) ? { endField: layer.timeInfo.endField } : {},
            ...((_e = layer.timeInfo) == null ? void 0 : _e.trackIdField) ? { trackIdField: layer.timeInfo.trackIdField } : {},
            ...layer.dateFieldsTimeZone ? { timeZone: layer.dateFieldsTimeZone } : {},
            ...typeof layer.datesInUnknownTimezone === "boolean" ? { datesInUnknownTimezone: layer.datesInUnknownTimezone } : {},
            ...((_f = layer.timeInfo) == null ? void 0 : _f.fullTimeExtent) ? {
              fullTimeExtent: {
                ...layer.timeInfo.fullTimeExtent.start !== void 0 ? { start: toEpochMillis(layer.timeInfo.fullTimeExtent.start) } : {},
                ...layer.timeInfo.fullTimeExtent.end !== void 0 ? { end: toEpochMillis(layer.timeInfo.fullTimeExtent.end) } : {}
              }
            } : {}
          }
        } : {},
        ...((_g = layer.geometryFieldsInfo) == null ? void 0 : _g.shapeAreaField) || ((_h = layer.geometryFieldsInfo) == null ? void 0 : _h.shapeLengthField) ? {
          measureFields: {
            ...layer.geometryFieldsInfo.shapeAreaField ? { area: layer.geometryFieldsInfo.shapeAreaField } : {},
            ...layer.geometryFieldsInfo.shapeLengthField ? { length: layer.geometryFieldsInfo.shapeLengthField } : {},
            ...layer.geometryFieldsInfo.units ? { units: layer.geometryFieldsInfo.units } : {}
          }
        } : {},
        fields: ((_i = layer.fields) != null ? _i : []).flatMap((field) => {
          var _a2, _b2;
          if (typeof field.name !== "string" || !field.name) {
            return [];
          }
          return [
            {
              name: field.name,
              ...field.alias ? { alias: field.alias } : {},
              type: (_a2 = field.type) != null ? _a2 : "unknown",
              ...typeof field.nullable === "boolean" ? { nullable: field.nullable } : {},
              ...((_b2 = field.domain) == null ? void 0 : _b2.type) ? {
                domain: {
                  type: field.domain.type,
                  ...field.domain.name ? { name: field.domain.name } : {},
                  ...field.domain.codedValues ? { codedValues: field.domain.codedValues } : {},
                  ...typeof field.domain.minValue === "number" ? { minValue: field.domain.minValue } : {},
                  ...typeof field.domain.maxValue === "number" ? { maxValue: field.domain.maxValue } : {}
                }
              } : {}
            }
          ];
        })
      };
    }
    createLayerQuery(layer, input) {
      var _a, _b;
      const query = (_b = (_a = layer.createQuery) == null ? void 0 : _a.call(layer)) != null ? _b : {};
      if (input.where) {
        query.where = input.where;
      }
      if (input.geometry) {
        query.geometry = input.geometry;
      }
      if (input.spatialRelationship) {
        query.spatialRelationship = input.spatialRelationship;
      }
      if (input.outFields) {
        query.outFields = input.outFields;
      }
      if (input.orderByFields) {
        query.orderByFields = input.orderByFields;
      }
      if (typeof input.limit === "number") {
        query.num = input.limit;
      }
      if (typeof input.returnGeometry === "boolean") {
        query.returnGeometry = input.returnGeometry;
      }
      return query;
    }
    async queryLayerBySpatialFilter(input) {
      var _a, _b, _c;
      const layer = this.requireQueryableLayer(input.layerId);
      const outputFormat = (_a = input.outputFormat) != null ? _a : "preview";
      const includeGeometry = outputFormat === "feature-collection" ? input.includeGeometry !== false : false;
      const featuresQuery = this.createLayerQuery(layer, {
        where: input.where,
        geometry: input.geometry,
        spatialRelationship: input.spatialRelationship,
        outFields: ((_b = input.outFields) == null ? void 0 : _b.length) ? input.outFields : ["*"],
        orderByFields: input.orderByFields,
        limit: input.limit,
        returnGeometry: includeGeometry
      });
      const countQuery = this.createLayerQuery(layer, {
        where: input.where,
        geometry: input.geometry,
        spatialRelationship: input.spatialRelationship,
        returnGeometry: false
      });
      const [featuresResult, count, extentResult] = await Promise.all([
        layer.queryFeatures(featuresQuery),
        this.executeLayerFeatureCount(layer, countQuery),
        input.includeExtent && layer.queryExtent ? layer.queryExtent(countQuery) : Promise.resolve(void 0)
      ]);
      const features = (_c = featuresResult.features) != null ? _c : [];
      if (outputFormat === "feature-collection") {
        return {
          featureCollection: toGeoprocessingFeatureCollection(
            layer,
            features,
            input.layerId,
            featuresResult.spatialReference
          ),
          count,
          ...toExtent(serializeValue(extentResult == null ? void 0 : extentResult.extent)) ? { matchedExtent: toExtent(serializeValue(extentResult == null ? void 0 : extentResult.extent)) } : {}
        };
      }
      return {
        features: features.map(
          (feature, index) => toQueryPreviewFeatureDescriptor(input.layerId, layer.objectIdField, feature, index)
        ),
        count,
        ...toExtent(serializeValue(extentResult == null ? void 0 : extentResult.extent)) ? { matchedExtent: toExtent(serializeValue(extentResult == null ? void 0 : extentResult.extent)) } : {}
      };
    }
    async queryFeatureCount(layerId, where) {
      const layer = this.requireQueryableLayer(layerId);
      return await this.executeLayerFeatureCount(
        layer,
        this.createLayerQuery(layer, {
          where,
          returnGeometry: false
        })
      );
    }
    async executeLayerFeatureCount(layer, query) {
      var _a, _b;
      if (typeof layer.queryFeatureCount === "function") {
        return await layer.queryFeatureCount(query);
      }
      return (_b = (_a = (await layer.queryFeatures(query)).features) == null ? void 0 : _a.length) != null ? _b : 0;
    }
    async queryLayerAggregateStatistics(input) {
      var _a, _b, _c, _d, _e, _f;
      const layer = this.requireQueryableLayer(input.layerId);
      const fields = /* @__PURE__ */ new Set();
      (_a = input.groupByFields) == null ? void 0 : _a.forEach((field) => fields.add(field));
      input.statistics.forEach((definition) => {
        if (definition.fieldName) {
          fields.add(definition.fieldName);
        }
      });
      const result = await layer.queryFeatures(
        this.createLayerQuery(layer, {
          where: input.where,
          outFields: fields.size > 0 ? [...fields] : ["*"],
          returnGeometry: false
        })
      );
      const grouped = /* @__PURE__ */ new Map();
      for (const feature of (_b = result.features) != null ? _b : []) {
        const attributes = (_c = feature.attributes) != null ? _c : {};
        const groupValues = ((_d = input.groupByFields) == null ? void 0 : _d.length) ? Object.fromEntries(
          input.groupByFields.map((field) => [
            field,
            normalizeAggregateGroupValue(attributes[field])
          ])
        ) : void 0;
        const key = JSON.stringify(groupValues != null ? groupValues : {});
        const existing = grouped.get(key);
        if (existing) {
          existing.records.push(attributes);
          continue;
        }
        grouped.set(key, { groupValues, records: [attributes] });
      }
      let rows2 = [...grouped.values()].map(({ groupValues, records }) => ({
        ...groupValues ? { groupValues } : {},
        statistics: Object.fromEntries(
          input.statistics.map((definition) => [
            definition.outStatisticFieldName,
            aggregateStatisticValue(records, definition)
          ])
        )
      }));
      if ((_e = input.orderByFields) == null ? void 0 : _e.length) {
        rows2 = sortAggregateRows(rows2, input.orderByFields);
      }
      const limit = typeof input.limit === "number" ? Math.max(1, input.limit) : void 0;
      const truncated = limit !== void 0 && rows2.length > limit;
      const limitedRows = limit !== void 0 ? rows2.slice(0, limit) : rows2;
      return {
        rows: limitedRows,
        returned: limitedRows.length,
        truncated,
        ...((_f = input.groupByFields) == null ? void 0 : _f.length) ? { groupByFields: input.groupByFields } : {},
        statisticFieldNames: input.statistics.map((definition) => definition.outStatisticFieldName)
      };
    }
    async selectFeatures(layerId, featureIds, mode) {
      const generation = this.startSelectionChange();
      this.requireLayer(layerId);
      const normalizedIds = [
        ...new Set(featureIds.map((featureId) => featureId.trim()).filter(Boolean))
      ];
      const currentIds = this.selection.layerId === layerId ? this.selection.ids : [];
      const nextIds = applySelectionMode(currentIds, normalizedIds, mode);
      const objectIds = nextIds.map((featureId) => toSelectionObjectId(layerId, featureId));
      const nextSelection = nextIds.length > 0 ? {
        layerId,
        ids: nextIds,
        count: nextIds.length
      } : { ...EMPTY_SELECTION };
      const nextFeatures = nextSelection.count > 0 ? await this.readSelectedFeatures(layerId, nextSelection.ids) : [];
      if (generation !== this.runtimeClickGeneration) {
        return this.selection;
      }
      const stillCurrent = () => generation === this.runtimeClickGeneration;
      if (!await this.syncSelectionHighlight(layerId, objectIds, stillCurrent)) {
        return this.selection;
      }
      this.commitSelection(nextSelection, nextFeatures);
      return this.selection;
    }
    /** Marks the start of a selection, clear or click: whatever an earlier one still has pending yields. */
    startSelectionChange() {
      this.liveBlocks.cancelRowFlight();
      return ++this.runtimeClickGeneration;
    }
    async selectGraphicFeature(feature, hitLayer, clickGeneration) {
      const layerInfo = hitLayer != null ? hitLayer : readGraphicLayerInfo(feature);
      const layerId = typeof (layerInfo == null ? void 0 : layerInfo.id) === "string" ? layerInfo.id : "";
      const objectIdField = typeof (layerInfo == null ? void 0 : layerInfo.objectIdField) === "string" ? layerInfo.objectIdField : void 0;
      if (!layerId) {
        throw new Error("The clicked feature has no selectable layer.");
      }
      this.requireLayer(layerId);
      const descriptor = toQueryFeatureDescriptor(
        layerId,
        objectIdField,
        {
          attributes: feature.attributes,
          geometry: isRecord3(feature.geometry) || typeof feature.geometry === "object" && feature.geometry !== null ? feature.geometry : void 0,
          getObjectId: feature.getObjectId
        },
        0
      );
      const nextSelection = {
        layerId,
        ids: [descriptor.featureId],
        count: 1
      };
      const stillCurrent = () => clickGeneration === void 0 || clickGeneration === this.runtimeClickGeneration;
      if (!await this.syncSelectionHighlight(layerId, feature, stillCurrent)) {
        return void 0;
      }
      this.commitSelection(nextSelection, [descriptor], [feature]);
      return nextSelection;
    }
    clearSelection(options = {}) {
      var _a;
      this.activeGraphic = null;
      if (options.invalidatePendingClick !== false) {
        this.startSelectionChange();
      }
      this.selectionHighlightGeneration += 1;
      this.activeLocation = null;
      try {
        (_a = this.selectionHighlight) == null ? void 0 : _a.remove();
      } finally {
        this.selectionHighlight = null;
        this.commitSelection({ ...EMPTY_SELECTION }, []);
      }
    }
    commitSelection(selection, features, popupGraphics = [], anchor) {
      var _a, _b, _c, _d;
      this.activeLocation = null;
      this.activeGraphic = null;
      this.selection = selection;
      this.selectionFeatures = features;
      this.selectionRevision += 1;
      this.liveBlocks.showSelection((_a = selection.layerId) != null ? _a : "", selection.ids);
      if (selection.count > 0 && popupGraphics.length > 0) {
        (_b = this.selectionPopup) == null ? void 0 : _b.show({
          kind: "selection",
          features: popupGraphics,
          selectionCount: selection.count,
          ...anchor ? { anchor } : {}
        });
      } else {
        (_c = this.selectionPopup) == null ? void 0 : _c.clear();
      }
      (_d = this.uiEventPublisher) == null ? void 0 : _d.call(this, {
        type: "selection-changed",
        selectionRevision: this.selectionRevision,
        selection: structuredClone(selection)
      });
    }
    async commitManagedGraphicSelection(match, event, clickGeneration) {
      var _a, _b;
      const graphicJson = serializeValue(match.graphic);
      if (!isRecord3(graphicJson)) {
        throw new Error("The clicked managed Graphic could not be serialized.");
      }
      const graphicId = readOwnedGraphicId(graphicJson);
      const collectionId = readOwnedGraphicsCollectionId(match.layer.id);
      if (!graphicId || !collectionId) {
        throw new Error("The clicked managed Graphic has no persistent identity.");
      }
      const descriptor = toPersistentGraphicDescriptor(
        graphicJson,
        collectionId,
        typeof match.layer.title === "string" ? match.layer.title : collectionId,
        0
      );
      if (!await this.syncSelectionHighlight(match.layer.id, match.graphic)) {
        return void 0;
      }
      if (clickGeneration !== this.runtimeClickGeneration) {
        return void 0;
      }
      const summary = toPersistentGraphicSummaryDescriptor(descriptor);
      this.activeLocation = null;
      this.activeGraphic = summary;
      this.selection = { ...EMPTY_SELECTION };
      this.selectionFeatures = [];
      this.selectionRevision += 1;
      (_a = this.selectionPopup) == null ? void 0 : _a.show({
        kind: "graphic",
        feature: match.graphic,
        graphic: summary,
        ...readScreenAnchor(event) ? { anchor: readScreenAnchor(event) } : {}
      });
      (_b = this.uiEventPublisher) == null ? void 0 : _b.call(this, {
        type: "graphic-changed",
        selectionRevision: this.selectionRevision,
        graphic: summary
      });
      return this.selection;
    }
    async commitRuntimeClickSelection(clickSelection, event, clickGeneration) {
      const popupGraphics = await this.readRuntimePopupGraphics(clickSelection);
      if (clickGeneration !== this.runtimeClickGeneration) {
        return void 0;
      }
      const layer = this.requireLayer(clickSelection.layerId);
      const descriptors = popupGraphics.map(
        (graphic, index) => toQueryFeatureDescriptor(
          clickSelection.layerId,
          layer.objectIdField,
          {
            attributes: graphic.attributes,
            geometry: isRecord3(graphic.geometry) || typeof graphic.geometry === "object" && graphic.geometry !== null ? graphic.geometry : void 0,
            getObjectId: graphic.getObjectId
          },
          index
        )
      );
      if (!await this.syncSelectionHighlight(clickSelection.layerId, clickSelection.graphics)) {
        return void 0;
      }
      if (clickGeneration !== this.runtimeClickGeneration) {
        return void 0;
      }
      const selection = {
        layerId: clickSelection.layerId,
        ids: clickSelection.ids,
        count: clickSelection.ids.length
      };
      const anchor = readScreenAnchor(event);
      this.commitSelection(selection, descriptors, popupGraphics, anchor != null ? anchor : void 0);
      return selection;
    }
    async readRuntimePopupGraphics(clickSelection) {
      var _a, _b, _c;
      let layer;
      try {
        layer = this.requireQueryableLayer(clickSelection.layerId);
      } catch {
        return clickSelection.graphics;
      }
      try {
        const query = this.createLayerQuery(layer, {
          where: buildFeatureIdWhereClause(layer.objectIdField, clickSelection.ids),
          outFields: ["*"],
          returnGeometry: true
        });
        const result = await layer.queryFeatures(query);
        const queried = (_a = result.features) != null ? _a : [];
        if (queried.length === 0) {
          return clickSelection.graphics;
        }
        const popupTemplate = (_c = layer.popupTemplate) != null ? _c : (_b = layer.createPopupTemplate) == null ? void 0 : _b.call(layer);
        const byId = new Map(
          queried.map((graphic, index) => [
            resolveFeatureId(clickSelection.layerId, layer.objectIdField, graphic, index),
            graphic
          ])
        );
        return clickSelection.ids.map((featureId, index) => {
          var _a2, _b2;
          const graphic = (_a2 = byId.get(featureId)) != null ? _a2 : clickSelection.graphics[index];
          (_b2 = graphic.popupTemplate) != null ? _b2 : graphic.popupTemplate = popupTemplate;
          return graphic;
        });
      } catch (error) {
        this.recordDebugEvent("runtime", "selection-popup-hydration", "info", {
          error: sanitizeErrorMessage(error),
          layerId: clickSelection.layerId
        });
        return clickSelection.graphics;
      }
    }
    async syncSelectionHighlight(layerId, target, stillCurrent = () => true) {
      const generation = ++this.selectionHighlightGeneration;
      const previousHighlight = this.selectionHighlight;
      if (Array.isArray(target) && target.length === 0) {
        try {
          previousHighlight == null ? void 0 : previousHighlight.remove();
        } finally {
          this.selectionHighlight = null;
        }
        return true;
      }
      if (typeof this.resources.view.whenLayerView !== "function") {
        try {
          previousHighlight == null ? void 0 : previousHighlight.remove();
        } finally {
          this.selectionHighlight = null;
        }
        return true;
      }
      const layer = this.requireLayer(layerId);
      const layerView = await this.resources.view.whenLayerView(layer);
      if (generation !== this.selectionHighlightGeneration || !stillCurrent()) {
        return false;
      }
      if (typeof layerView.highlight !== "function") {
        try {
          previousHighlight == null ? void 0 : previousHighlight.remove();
        } finally {
          this.selectionHighlight = null;
        }
        this.recordDebugEvent("runtime", "selection-highlight", "info", {
          layerId,
          reason: "The layer view does not support highlighting; the selection is kept without one."
        });
        return true;
      }
      const handle = layerView.highlight(target);
      if (!handle || typeof handle.remove !== "function") {
        throw new Error(`Layer ${layerId} returned an invalid selection highlight handle.`);
      }
      if (generation !== this.selectionHighlightGeneration) {
        handle.remove();
        return false;
      }
      try {
        previousHighlight == null ? void 0 : previousHighlight.remove();
      } catch (error) {
        handle.remove();
        throw error;
      }
      this.selectionHighlight = handle;
      return true;
    }
    async readSelectedFeatures(layerId, featureIds) {
      var _a;
      const layer = this.requireQueryableLayer(layerId);
      const query = this.createLayerQuery(layer, {
        where: buildFeatureIdWhereClause(layer.objectIdField, featureIds),
        outFields: ["*"],
        returnGeometry: true
      });
      const result = await layer.queryFeatures(query);
      const descriptors = ((_a = result.features) != null ? _a : []).map(
        (feature, index) => toQueryFeatureDescriptor(layerId, layer.objectIdField, feature, index)
      );
      if (descriptors.length > 0) {
        return orderFeaturesByRequestedIds(descriptors, featureIds);
      }
      return descriptors;
    }
    async deserializeGeometry(geometry) {
      const json = requireRecord(geometry, "A valid geometry JSON object is required.");
      const jsonUtils = await this.importModule("esri/geometry/support/jsonUtils");
      if (typeof jsonUtils.fromJSON !== "function") {
        throw new Error("ArcGIS geometry JSON utilities are unavailable in the open app.");
      }
      return jsonUtils.fromJSON(json);
    }
    async unionGeometries(geometries) {
      const unionOperator = await this.importModule("esri/geometry/operators/unionOperator");
      if (typeof unionOperator.executeMany !== "function") {
        throw new Error("ArcGIS union operations are unavailable in the open app.");
      }
      return unionOperator.executeMany(
        await Promise.all(
          geometries.map(async (geometry) => await this.deserializeGeometry(geometry))
        )
      );
    }
    /**
     * Bind the one view listener every declared gesture dispatches through.
     *
     * Bound once and unconditionally, and the list is read on each click. A behavior installed after
     * startup adds interactions to a realm that is already running, and a listener bound only when the
     * boot-time list was non-empty never saw them.
     */
    bindViewClickDispatcher() {
      if (!this.resources.view.on || this.interactionListener) {
        return;
      }
      const handles = [];
      if (this.isMapPresentation() && this.mapSelection) {
        this.locationHoldController = this.mapSelection.createRuntimeLocationHoldController({
          onHold: (point, isCurrent) => {
            const result = (async () => {
              var _a, _b, _c, _d, _e, _f, _g, _h, _i;
              let hit;
              const operationalLayers = ((_c = (_b = (_a = this.resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []).filter(
                (layer) => layer.visible !== false
              );
              if (operationalLayers.length > 0) {
                if (!this.resources.view.hitTest) {
                  return false;
                }
                try {
                  hit = await this.resources.view.hitTest(point, { include: operationalLayers });
                } catch (error) {
                  reportError("resolving an empty-map location failed", error);
                  return false;
                }
              }
              if (!isCurrent()) {
                return false;
              }
              const matches = (_e = (_d = hit == null ? void 0 : hit.results) == null ? void 0 : _d.flatMap((result2) => {
                const match = readHitTestGraphicMatch(result2);
                return match ? [match] : [];
              })) != null ? _e : [];
              if (matches.length > 0) {
                return false;
              }
              const mapPoint = (_g = (_f = this.resources.view).toMap) == null ? void 0 : _g.call(_f, point);
              const location = readRuntimeMapLocation(mapPoint);
              if (!mapPoint || !location || !isCurrent()) {
                return false;
              }
              this.clearSelection();
              this.activeLocation = location;
              (_h = this.selectionPopup) == null ? void 0 : _h.show({ kind: "location", anchor: point, mapPoint });
              (_i = this.uiEventPublisher) == null ? void 0 : _i.call(this, {
                type: "location-changed",
                selectionRevision: this.selectionRevision,
                location
              });
              return true;
            })();
            this.pendingLocationResolution = { point, result };
          }
        });
        handles.push(
          this.resources.view.on("pointer-down", (event) => {
            var _a;
            const input = readPointerInput(event);
            if (input) {
              this.pendingLocationResolution = null;
              (_a = this.locationHoldController) == null ? void 0 : _a.begin(input);
            }
          }),
          this.resources.view.on("pointer-move", (event) => {
            var _a;
            const input = readScreenAnchor(event);
            if (input) {
              (_a = this.locationHoldController) == null ? void 0 : _a.move(input);
            }
          }),
          this.resources.view.on("drag", (event) => {
            var _a;
            const input = readScreenAnchor(event);
            if (input) {
              (_a = this.locationHoldController) == null ? void 0 : _a.move(input);
            }
          }),
          this.resources.view.on("pointer-up", () => {
            var _a;
            return (_a = this.locationHoldController) == null ? void 0 : _a.end();
          })
        );
      }
      handles.push(
        this.resources.view.on("click", (event) => {
          void this.handleRuntimeMapClick(event);
        })
      );
      this.interactionListener = {
        remove: () => handles.forEach((handle) => {
          var _a;
          return (_a = handle.remove) == null ? void 0 : _a.call(handle);
        })
      };
    }
    async handleRuntimeMapClick(event) {
      var _a, _b, _c, _d, _e;
      const clickPoint = readScreenAnchor(event);
      const pendingLocationResolution = this.pendingLocationResolution;
      if (pendingLocationResolution) {
        this.pendingLocationResolution = null;
        const matchesHeldPoint = clickPoint !== null && Math.hypot(
          clickPoint.x - pendingLocationResolution.point.x,
          clickPoint.y - pendingLocationResolution.point.y
        ) <= 5;
        if (matchesHeldPoint && await pendingLocationResolution.result) {
          return;
        }
        if (!matchesHeldPoint) {
          (_a = this.locationHoldController) == null ? void 0 : _a.cancel();
        }
      }
      const interactions = this.isMapPresentation() ? [] : this.declaredInteractions();
      const runtimeSelectionEnabled = this.isMapPresentation();
      const rowLayerIds = this.liveBlocks.rowLayerIds();
      if (!runtimeSelectionEnabled && interactions.length === 0 && rowLayerIds.size === 0) {
        return;
      }
      const featureInteractions = interactions.filter(
        (interaction) => interaction.trigger.type === "feature-click"
      );
      const clickGeneration = this.startSelectionChange();
      let hitMatch;
      let hitError;
      let selection;
      let selectionError;
      let matches = [];
      let interactionHitMatch;
      if (runtimeSelectionEnabled || featureInteractions.length > 0 || rowLayerIds.size > 0) {
        try {
          const hit = await ((_c = (_b = this.resources.view).hitTest) == null ? void 0 : _c.call(_b, event));
          if (clickGeneration !== this.runtimeClickGeneration) {
            return;
          }
          matches = (_e = (_d = hit == null ? void 0 : hit.results) == null ? void 0 : _d.flatMap((result) => {
            const match = readHitTestGraphicMatch(result);
            return match ? [match] : [];
          })) != null ? _e : [];
        } catch (error) {
          hitError = error;
        }
      }
      if (!hitError) {
        interactionHitMatch = matches.find(
          (candidate) => featureInteractions.some(
            (interaction) => interaction.trigger.type === "feature-click" && interaction.trigger.layerId === candidate.layer.id
          )
        );
      }
      if (runtimeSelectionEnabled && !hitError) {
        const managedGraphicMatch = matches.find(
          (candidate) => this.managedGraphicLayerIds.has(candidate.layer.id) && readOwnedGraphicId(serializeValue(candidate.graphic))
        );
        if (managedGraphicMatch) {
          hitMatch = managedGraphicMatch;
          try {
            selection = await this.commitManagedGraphicSelection(
              managedGraphicMatch,
              event,
              clickGeneration
            );
          } catch (error) {
            selectionError = error;
          }
        } else {
          const clickSelection = selectRuntimeClickFeatures(matches);
          if (clickSelection) {
            hitMatch = clickSelection.matches[0];
            try {
              selection = await this.commitRuntimeClickSelection(
                clickSelection,
                event,
                clickGeneration
              );
            } catch (error) {
              selectionError = error;
            }
          } else {
            this.clearSelection({ invalidatePendingClick: false });
          }
        }
      } else if (!runtimeSelectionEnabled) {
        hitMatch = interactionHitMatch;
        if (hitMatch && !hitError) {
          try {
            selection = await this.selectGraphicFeature(
              hitMatch.graphic,
              hitMatch.layer,
              clickGeneration
            );
          } catch (error) {
            selectionError = error;
          }
        }
        if (!hitError && !hitMatch) {
          await this.selectClickedRow(matches, rowLayerIds, clickGeneration);
        }
        if (clickGeneration !== this.runtimeClickGeneration) {
          return;
        }
      }
      for (const interaction of interactions) {
        const resolvedHitMatch = interaction.trigger.type === "feature-click" ? interactionHitMatch : hitMatch;
        const resolvedSelection = (resolvedHitMatch == null ? void 0 : resolvedHitMatch.layer.id) === (hitMatch == null ? void 0 : hitMatch.layer.id) ? selection : void 0;
        if (interaction.trigger.type === "feature-click") {
          if (hitError) {
            this.recordInteractionFailure(interaction, hitError);
            continue;
          }
          if (!resolvedHitMatch || resolvedHitMatch.layer.id !== interaction.trigger.layerId) {
            continue;
          }
          if (resolvedHitMatch.layer.id === (hitMatch == null ? void 0 : hitMatch.layer.id) && !resolvedSelection && !selectionError) {
            continue;
          }
          if (resolvedHitMatch.layer.id === (hitMatch == null ? void 0 : hitMatch.layer.id) && selectionError) {
            this.recordInteractionFailure(interaction, selectionError);
            continue;
          }
        }
        try {
          await this.handleMapClickInteraction(
            interaction,
            event,
            resolvedHitMatch,
            resolvedSelection
          );
        } catch (error) {
          this.recordInteractionFailure(interaction, error);
        }
      }
    }
    /** A click on a feature a list or table shows selects it, which marks its row; off them, clears. */
    async selectClickedRow(matches, rowLayerIds, clickGeneration) {
      var _a;
      const clicked = (_a = selectRuntimeClickFeatures(
        matches.filter((candidate) => rowLayerIds.has(candidate.layer.id))
      )) == null ? void 0 : _a.matches[0];
      if (!clicked) {
        if (this.liveBlocks.showsSelection()) {
          this.clearSelection({ invalidatePendingClick: false });
        }
        return;
      }
      try {
        await this.selectGraphicFeature(clicked.graphic, clicked.layer, clickGeneration);
      } catch (error) {
        this.recordDebugEvent("runtime", "row-selection", "failed", {
          error: sanitizeErrorMessage(error)
        });
      }
    }
    async handleMapClickInteraction(interaction, event, resolvedHit, resolvedSelection) {
      const hitMatch = resolvedHit;
      const graphic = hitMatch == null ? void 0 : hitMatch.graphic;
      let selection = resolvedSelection;
      if (interaction.trigger.type === "feature-click") {
        if (!graphic) {
          return null;
        }
        if (!selection) {
          selection = await this.selectGraphicFeature(graphic, hitMatch == null ? void 0 : hitMatch.layer);
          if (!selection) {
            return null;
          }
        }
      }
      this.recordDebugEvent("interaction", interaction.id, "info", {
        action: interaction.action.type,
        trigger: interaction.trigger.type,
        ...interaction.trigger.type === "feature-click" ? { layerId: interaction.trigger.layerId } : {}
      });
      if (interaction.action.type === "registered-action") {
        const actionResult = await this.invokeActiveProgramAction(
          interaction.action.actionId,
          {
            interactionId: interaction.id,
            trigger: interaction.trigger,
            event,
            ...graphic ? { graphic } : {},
            ...selection ? { selection } : {}
          },
          interaction.id
        );
        this.status = `Ran ${interaction.action.actionId} from ${interaction.id}.`;
        window.dispatchEvent(
          new CustomEvent("nova-app-interaction", {
            detail: {
              id: interaction.id,
              action: interaction.action,
              trigger: interaction.trigger,
              ...graphic ? { graphic } : {},
              ...selection ? { selection } : {}
            }
          })
        );
        return { interactionId: interaction.id, actionId: interaction.action.actionId, actionResult };
      } else {
        if (!graphic) {
          throw new Error(`Interaction "${interaction.id}" requires a clicked feature.`);
        }
        if (!selection) {
          selection = await this.selectGraphicFeature(graphic, hitMatch == null ? void 0 : hitMatch.layer);
          if (!selection) {
            return null;
          }
        }
        this.status = `Selected ${selection.count} feature from ${interaction.id}.`;
        window.dispatchEvent(
          new CustomEvent("nova-app-interaction", {
            detail: {
              id: interaction.id,
              action: interaction.action,
              trigger: interaction.trigger,
              graphic,
              selection: this.selection
            }
          })
        );
        return { interactionId: interaction.id, selection };
      }
    }
    recordInteractionFailure(interaction, error) {
      const message = sanitizeErrorMessage(error);
      if (interaction.action.type === "select-feature") {
        this.status = `Interaction "${interaction.id}" failed: ${message}`;
      }
      this.recordDebugEvent("interaction", interaction.id, "failed", {
        action: interaction.action.type,
        trigger: interaction.trigger.type,
        ...interaction.trigger.type === "feature-click" ? { layerId: interaction.trigger.layerId } : {},
        error: message
      });
    }
    /**
     * Builds one live layer from its operational-layer JSON through a temporary map document.
     *
     * `fromJSON` only stores the JSON: a Web Map or Web Scene does not read `layers` from it, and
     * creates them when the document loads. Reading `layers` before `load()` resolves always finds an
     * empty collection.
     */
    async loadLayer(value) {
      var _a, _b, _c, _d;
      if (this.config.map.type === "webscene" && isEmbeddedFeatureCollection(value)) {
        const layer2 = readEmbeddedFeatureCollectionLayer(
          await this.importModule("esri/layers/FeatureLayer"),
          value
        );
        await ((_a = layer2.load) == null ? void 0 : _a.call(layer2));
        return layer2;
      }
      const Document = await this.importModule(
        this.config.map.type === "webscene" ? "esri/WebScene" : "esri/WebMap"
      );
      if (!(Document == null ? void 0 : Document.fromJSON)) {
        throw new Error("The ArcGIS map document module is unavailable.");
      }
      const document2 = Document.fromJSON({
        version: this.config.map.type === "webscene" ? "1.39" : "2.36",
        operationalLayers: [value]
      });
      await ((_b = document2.load) == null ? void 0 : _b.call(document2));
      const layer = (_d = (_c = document2.layers) == null ? void 0 : _c.toArray) == null ? void 0 : _d.call(_c)[0];
      if (!layer) {
        throw new Error("The ArcGIS map document could not materialize the operational layer.");
      }
      return layer;
    }
    /**
     * Resolves the live layer an `add-layer` command should put on the map.
     *
     * A standalone `Layer` factory cannot hydrate every operational-layer shape. The first
     * `materialize-layer` command therefore builds the layer through its source or a temporary
     * WebMap/WebScene document and keeps that exact loaded instance for the subsequent add. A replay
     * without that instance can still rebuild URL- or portal-backed layers from their locator.
     */
    async resolveLayerForAdd(value, materializationId) {
      var _a;
      const document2 = value && typeof value === "object" && !Array.isArray(value) ? value : null;
      if (!document2) {
        throw new Error("add-layer requires a native operational-layer document.");
      }
      const id = typeof document2.id === "string" ? document2.id : "";
      const key = materializationId != null ? materializationId : id;
      const materialized = key ? this.materializedLayers.get(key) : void 0;
      if (materialized) {
        this.materializedLayers.delete(key);
        return materialized;
      }
      const source = readOptionalLayerSource(document2);
      if (!source) {
        throw new Error(
          "This layer carries no service URL or portal item, so it cannot be rebuilt here. Reload the output with open_output to load it from the stored document."
        );
      }
      const layer = await this.createLayerFromSource(source);
      if (id) {
        layer.id = id;
      }
      if (typeof document2.title === "string") {
        layer.title = document2.title;
      }
      await ((_a = layer.load) == null ? void 0 : _a.call(layer));
      return layer;
    }
    appDocumentOrigin() {
      return this.config.map.type === "webscene" ? "web-scene" : "web-map";
    }
    async createLayerFromSource(source) {
      if ("url" in source) {
        const Layer2 = await this.importModule("esri/layers/Layer");
        if (!Layer2.fromArcGISServerUrl) {
          throw new Error("The ArcGIS Layer URL loader is unavailable.");
        }
        return await Layer2.fromArcGISServerUrl({ url: source.url });
      }
      if (source.layerId !== void 0) {
        const FeatureLayer = await this.importModule("esri/layers/FeatureLayer");
        return new FeatureLayer({ portalItem: { id: source.portalItemId }, layerId: source.layerId });
      }
      const Layer = await this.importModule("esri/layers/Layer");
      if (!Layer.fromPortalItem) {
        throw new Error("The ArcGIS portal item layer loader is unavailable.");
      }
      return await Layer.fromPortalItem({ portalItem: { id: source.portalItemId } });
    }
    /**
     * The one module gate for everything authored inside an app.
     *
     * Every app workspace module shares this loader and one answer about what an
     * app may import. Two modules are denied, `config` and
     * `identity/`, because the Preview holds the user's live credential and those
     * are where it is readable rather than merely spendable. `request` and
     * `portal/` were denied too and should not have been: they expose no token,
     * they are the SDK's own authenticated read paths, and denying them left raw
     * anonymous `fetch` as the only route.
     *
     * The gate lives in the runtime as well as preflight so a checked module id
     * cannot gain different authority when the committed program replays.
     */
    async importModule(moduleId) {
      if (!isSupportedArcgisModuleId(moduleId)) {
        throw new Error(
          "app.import accepts an ArcGIS SDK module id in esri/... or @arcgis/core/... .js form."
        );
      }
      if (isSensitiveArcgisModuleId(moduleId)) {
        throw new Error(
          `App code cannot import SDK identity or configuration authority: ${moduleId}. Those hold the token itself; esri/request, esri/portal/* and the service APIs already spend it for you.`
        );
      }
      const esmModuleId = toEsmModuleId(moduleId);
      const cached = this.resources.modules[esmModuleId];
      if (cached) {
        return cached;
      }
      if (!this.resources.moduleLoader) {
        throw new Error(`The private ArcGIS module loader is unavailable for "${moduleId}".`);
      }
      const loaded = await withModuleImportTimeout(this.resources.moduleLoader(moduleId), moduleId);
      this.resources.modules[esmModuleId] = loaded;
      return loaded;
    }
    /** A screenshot of the map view, which the Nova Preview's capture tool takes. */
    async captureImage(payload) {
      const capture = await this.loadAuthoring("capture");
      if (!capture) {
        return { status: "unavailable", error: "The map capture tool did not load." };
      }
      try {
        return await capture.captureViewImage(this.resources.view, payload);
      } catch (error) {
        return { status: "failed", error: sanitizeErrorMessage(error) };
      }
    }
    /**
     * The live map as a document. `mapType` is the type to write it as. It differs from the app's
     * own type only for a 2D to 3D conversion, and that document is not saved as this app's map.
     */
    async captureMapDocument(mapType = this.config.map.type) {
      var _a, _b, _c;
      const { map, view } = this.resources;
      if (!map.updateFrom || !map.toJSON) {
        return {
          status: "failed",
          error: "The Preview map does not support native Web Map/Web Scene capture."
        };
      }
      await Promise.allSettled([...this.mediaChanges]);
      try {
        await map.updateFrom(view, { viewpointExcluded: true });
        const behaviorOwnedLayerIds = this.activeBehaviorOwnedLayerIds();
        const liveLayers = (_c = (_b = (_a = map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : [];
        const writeMessages = [];
        const serialized = withoutOperationalLayers(
          map.toJSON({ messages: writeMessages }),
          behaviorOwnedLayerIds
        );
        const FeatureLayer = await this.importModule(
          "esri/layers/FeatureLayer"
        );
        const readOnlyCollectionChanges = await describeReadOnlyCollectionChanges(liveLayers);
        const document2 = sanitizeCapturedAppMapDocument(
          writeClientSideLayers(
            mapType === this.config.map.type ? serialized : writeLayersAsScene(serialized, liveLayers),
            liveLayers,
            { FeatureLayer, mapType, omittedLayerIds: behaviorOwnedLayerIds }
          )
        );
        const publicationWarnings = [];
        relativizeAppUrls(document2, appBaseUrl());
        if (this.timedOutTasksRunning > 0) {
          publicationWarnings.push(
            "A map script that timed out is still running in the app, so this capture may include changes it made after its command reported the timeout. Check the map before relying on it."
          );
        }
        publicationWarnings.push(
          ...describeUnwrittenValues(writeMessages, collectLayerIds(liveLayers))
        );
        publicationWarnings.push(...readOnlyCollectionChanges);
        publicationWarnings.push(
          ...describeUncapturedLiveContent(
            document2,
            liveLayers,
            behaviorOwnedLayerIds,
            view
          )
        );
        if (this.config.map.type === "webscene" && this.resources.builtInGroundId) {
          const ground = isRecord3(document2.ground) ? document2.ground : { layers: [] };
          document2.ground = { ...ground, groundId: this.resources.builtInGroundId };
        }
        return {
          status: "captured",
          capture: {
            mapType,
            document: document2,
            ...publicationWarnings.length > 0 ? { publicationWarnings } : {}
          }
        };
      } catch (error) {
        return {
          status: "failed",
          error: error instanceof Error ? error.message : String(error)
        };
      }
    }
    /** Replays every recorded behavior in order. One that fails is reported and does not stop the rest. */
    async installConfiguredBehaviors() {
      var _a;
      for (const record of this.config.app.behaviors) {
        if (record.disabled) {
          continue;
        }
        const outcome = await this.activateBehavior(record, BEHAVIOR_INSTALL_TIMEOUT_MS);
        this.recordDebugEvent(
          "runtime",
          "install-behavior",
          outcome.status === "succeeded" ? "succeeded" : "failed",
          {
            behaviorId: record.id,
            durationMs: outcome.execution.durationMs,
            ...outcome.status === "succeeded" ? {} : { error: (_a = outcome.execution.error) == null ? void 0 : _a.message }
          }
        );
      }
    }
    /**
     * Re-runs the behaviors that render into mounts after the layout was re-rendered.
     *
     * Rendering a mount anew gives an empty element, and reinstalling is the only way to fill it
     * without asking each behavior for a redraw API. `mountIds` are the mounts drawn anew: the ones an
     * edit in place replaced, or those a region render added, changed or removed. A mount whose node
     * the render kept is not among them.
     *
     * The behaviors that fill one of them reinstall, each as one unit however many mounts it has.
     * When one of those owns a layer, every active behavior reinstalls: a reinstall rebuilds the
     * layers it owns, and any other behavior may hold one of them through `app.map`. Nothing tells
     * which, and one left holding the removed instance would read and watch a layer no longer on the
     * map. Otherwise only those behaviors reinstall. Rerunning another one would rerun its install
     * work, its queries included, and could fail it for no reason. All go in install order, so a
     * behavior that reads another's layer finds the new one.
     */
    async reinstallMountedBehaviors(mountIds) {
      var _a, _b, _c, _d;
      const reinstalledBehaviorIds = [];
      const failedBehaviors = [];
      const active = [...this.behaviors.values()].filter((behavior) => behavior.status === "active");
      const mounted = active.filter(
        (behavior) => behavior.record.mounts.some((mountId) => mountIds.has(mountId))
      );
      const due = mounted.some((behavior) => behavior.ownedLayerIds.size > 0) ? active : mounted;
      for (const behavior of due) {
        const outcome = await this.activateBehavior(behavior.record, BEHAVIOR_INSTALL_TIMEOUT_MS);
        if (outcome.status === "succeeded") {
          reinstalledBehaviorIds.push(behavior.record.id);
        } else {
          failedBehaviors.push({
            id: behavior.record.id,
            code: (_b = (_a = outcome.execution.error) == null ? void 0 : _a.code) != null ? _b : "SCRIPT_RUNTIME_ERROR",
            message: (_d = (_c = outcome.execution.error) == null ? void 0 : _c.message) != null ? _d : "The behavior failed to reinstall."
          });
        }
      }
      return {
        status: failedBehaviors.length > 0 ? "partial" : "succeeded",
        layoutApplied: true,
        reinstalledBehaviorIds,
        failedBehaviors
      };
    }
    async activateBehavior(record, timeoutMs) {
      var _a, _b, _c, _d;
      const approvedModulePaths = readApprovedScriptModulePaths(record.modulePaths);
      await this.deactivateBehavior(record.id);
      const cleanupCallbacks = [];
      const scope = { active: true, actions: /* @__PURE__ */ new Map() };
      const layerIdsBefore = this.snapshotTopLevelLayerIds();
      const runtime = {
        record,
        scope,
        ownedLayerIds: /* @__PURE__ */ new Set(),
        handedMounts: /* @__PURE__ */ new Map(),
        cleanup: null,
        status: "failed"
      };
      this.behaviors.set(record.id, runtime);
      const install = async () => {
        const module = await this.importWorkspaceModule(record.bundlePath);
        const entry2 = readModuleEntry(module, record.bundlePath);
        return await entry2(
          this.createBehaviorContext({
            behaviorId: record.id,
            config: record.config,
            approvedModulePaths,
            cleanupCallbacks,
            scope,
            allowActiveActionInvocation: false,
            declaredMounts: new Set(record.mounts),
            handedMounts: runtime.handedMounts
          })
        );
      };
      const outcome = await runWithTimeout(install, timeoutMs);
      const addedLayerIds = this.layersAddedSince(layerIdsBefore);
      let failure2 = outcome.status === "succeeded" ? null : (_b = (_a = outcome.error) == null ? void 0 : _a.message) != null ? _b : "The behavior failed to install.";
      if (!failure2) {
        const missingActions = record.interactions.map((interaction) => interaction.actionId).filter((actionId) => !scope.actions.has(actionId));
        if (missingActions.length > 0) {
          failure2 = `The behavior declares interactions for ${missingActions.map((id) => `"${id}"`).join(", ")} but registered ${[...scope.actions.keys()].map((id) => `"${id}"`).join(", ") || "no actions"}. Register each interaction action with app.actions.register during install.`;
        }
      }
      if (failure2) {
        const returned = readReturnedCleanup(
          outcome.status === "succeeded" ? outcome.result : void 0
        );
        if (returned) cleanupCallbacks.push(returned);
        try {
          await runCleanupCallbacks(cleanupCallbacks);
        } catch (cleanupError) {
          this.recordDebugEvent("runtime", "cleanup-behavior", "failed", {
            behaviorId: record.id,
            error: sanitizeErrorMessage(cleanupError)
          });
        } finally {
          scope.active = false;
        }
        this.restoreRemovedMounts(runtime.handedMounts);
        this.removeLayersById(addedLayerIds);
        for (const mountId of record.mounts) {
          (_c = this.findMountElement(mountId)) == null ? void 0 : _c.replaceChildren();
        }
        runtime.status = "failed";
        runtime.error = failure2;
        this.status = `Behavior "${record.id}" failed: ${failure2}`;
        return {
          status: "failed",
          execution: {
            status: outcome.status === "timed-out" ? "timed-out" : "failed",
            durationMs: outcome.durationMs,
            error: outcome.status === "succeeded" ? { code: "SCRIPT_RUNTIME_ERROR", message: failure2 } : (_d = outcome.error) != null ? _d : { code: "SCRIPT_RUNTIME_ERROR", message: failure2 }
          },
          unfilledMounts: [],
          addedLayerIds: []
        };
      }
      const returnedCleanup = readReturnedCleanup(
        outcome.status === "succeeded" ? outcome.result : void 0
      );
      runtime.cleanup = async () => {
        try {
          await runCleanupCallbacks(cleanupCallbacks, returnedCleanup);
        } finally {
          scope.active = false;
        }
      };
      addedLayerIds.forEach((id) => runtime.ownedLayerIds.add(id));
      record.ownedLayerIds.filter((id) => !this.sourceLayerIds.has(id)).forEach((id) => runtime.ownedLayerIds.add(id));
      runtime.status = "active";
      delete runtime.error;
      this.paintLiveBlocks(this.liveBlocks.layersAdded(addedLayerIds));
      return {
        status: "succeeded",
        execution: {
          status: "succeeded",
          durationMs: outcome.durationMs,
          result: toCloneSafeResult(outcome.status === "succeeded" ? outcome.result : void 0)
        },
        unfilledMounts: record.mounts.filter((mountId) => {
          const mount = this.findMountElement(mountId);
          return !mount || mount.childNodes.length === 0;
        }),
        addedLayerIds
      };
    }
    async deactivateBehavior(behaviorId) {
      var _a;
      const behavior = this.behaviors.get(behaviorId);
      if (!behavior) {
        return;
      }
      const cleanup = behavior.cleanup;
      behavior.cleanup = null;
      if (!cleanup) {
        behavior.scope.active = false;
      } else {
        try {
          await cleanup();
        } catch (error) {
          this.recordDebugEvent("runtime", "cleanup-behavior", "failed", {
            behaviorId,
            error: sanitizeErrorMessage(error)
          });
        }
      }
      this.restoreRemovedMounts(behavior.handedMounts);
      this.removeLayersById([...behavior.ownedLayerIds]);
      for (const mountId of behavior.record.mounts) {
        (_a = this.findMountElement(mountId)) == null ? void 0 : _a.replaceChildren();
      }
    }
    /**
     * Puts back each mount that a behavior's cleanup removed from the page. An SDK widget whose
     * container is the mount removes that element when it is destroyed, and without this the next
     * install of any behavior would find no element for the block. The empty copy is used because the
     * removed element still has the widget's classes. A mount whose region was drawn again in the
     * meantime is not put back: the new drawing has its own element.
     */
    restoreRemovedMounts(handedMounts) {
      var _a;
      for (const [mountId, handed] of handedMounts) {
        if (handed.element.isConnected || !handed.parent.isConnected || this.findMountElement(mountId)) {
          continue;
        }
        const before = ((_a = handed.nextSibling) == null ? void 0 : _a.parentNode) === handed.parent ? handed.nextSibling : null;
        handed.parent.insertBefore(handed.emptyCopy, before);
      }
      handedMounts.clear();
    }
    behaviorState(behaviorId) {
      const behavior = this.behaviors.get(behaviorId);
      if (!behavior) {
        return null;
      }
      return {
        id: behavior.record.id,
        status: behavior.status,
        bundlePath: behavior.record.bundlePath,
        actionIds: [...behavior.scope.actions.keys()].sort(),
        ...behavior.error ? { error: behavior.error } : {}
      };
    }
    /** Each recorded behavior and whether its install succeeded, for the start status. */
    behaviorStartReport() {
      return [...this.behaviors.values()].map((behavior) => ({
        id: behavior.record.id,
        status: behavior.status,
        ...behavior.error ? { error: behavior.error } : {}
      }));
    }
    behaviorStates() {
      return [...this.behaviors.keys()].flatMap((id) => {
        const state = this.behaviorState(id);
        return state ? [state] : [];
      });
    }
    /** Interactions from app.json and from every recorded behavior, in one dispatch list. */
    declaredInteractions() {
      return [
        ...this.config.app.interactions,
        ...this.config.app.behaviors.flatMap(
          (behavior) => behavior.interactions.map((interaction) => ({
            id: interaction.id,
            trigger: interaction.trigger,
            action: { type: "registered-action", actionId: interaction.actionId },
            behaviorId: behavior.id
          }))
        )
      ];
    }
    removeLayersById(layerIds) {
      var _a, _b, _c, _d;
      for (const layerId of layerIds) {
        const layer = (_b = (_a = this.resources.map).findLayerById) == null ? void 0 : _b.call(_a, layerId);
        if (layer) {
          (_d = (_c = this.resources.map).remove) == null ? void 0 : _d.call(_c, layer);
        }
      }
    }
    /**
     * Top-level layers a behavior's install or action added, which it then owns.
     *
     * A layer the document holds is never one of them: `app.media.save` promotes a layer the same
     * action created, and owning it again would drop it from the next capture, whose write then
     * deletes its image file.
     */
    layersAddedSince(previousLayerIds) {
      return [...this.snapshotTopLevelLayerIds()].filter(
        (id) => !previousLayerIds.has(id) && !this.sourceLayerIds.has(id)
      );
    }
    snapshotTopLevelLayerIds() {
      var _a, _b, _c;
      return new Set(
        ((_c = (_b = (_a = this.resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []).map((layer) => layer.id).filter((id) => typeof id === "string" && id.length > 0)
      );
    }
    /**
     * Runtime-owned result layers are omitted from map capture because behavior replay rebuilds them.
     * Ownership stays on each active behavior so replacement and uninstall can remove the same layers.
     */
    activeBehaviorOwnedLayerIds() {
      return new Set(
        [...this.behaviors.values()].filter((behavior) => behavior.status === "active").flatMap((behavior) => [...behavior.ownedLayerIds])
      );
    }
    removeTransientTopLevelLayers(previousLayerIds) {
      var _a, _b, _c, _d, _e;
      if (!previousLayerIds) {
        return;
      }
      for (const layer of (_c = (_b = (_a = this.resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []) {
        if (typeof layer.id === "string" && !previousLayerIds.has(layer.id) && !this.sourceLayerIds.has(layer.id)) {
          (_e = (_d = this.resources.map).remove) == null ? void 0 : _e.call(_d, layer);
        }
      }
    }
    /**
     * What in a behavior's mounts ignores the app theme: native form controls, which the browser
     * draws in its own grey, and inline styles with a fixed text, background or border color. A file
     * or hidden input is left out: no Calcite component picks a file, and a behavior usually hides it
     * behind a calcite-button. Read once after an install, so a control the behavior adds later is not
     * seen. Background-painted elements with width but no height also reveal collapsed visual marks.
     * A `calcite-select` reads only `calcite-option` children, so a plain `option` leaves it blank and
     * inert while it still looks rendered and hydrated. The inside of an SDK widget is drawn by the
     * SDK, not by the behavior, so only its outer element is read. What a behavior puts in the slots
     * of an `arcgis-*` component is read.
     */
    reviewMountStyle(mountIds) {
      var _a;
      const nativeControls = /* @__PURE__ */ new Set();
      let fixedColorCount = 0;
      let collapsedPaintCount = 0;
      let plainSelectOptions = false;
      for (const mountId of mountIds) {
        const mount = this.findMountElement(mountId);
        for (const element2 of mount ? authoredElements(mount) : []) {
          if (element2.matches('button, input:not([type="file"], [type="hidden"]), select, textarea')) {
            nativeControls.add(element2.tagName.toLowerCase());
          }
          plainSelectOptions || (plainSelectOptions = element2.matches("calcite-select option"));
          if (setsFixedChromeColor((_a = element2.getAttribute("style")) != null ? _a : "")) {
            fixedColorCount += 1;
          }
          const rect = element2.getBoundingClientRect();
          if (rect.width <= 0 || rect.height !== 0) continue;
          const style = getComputedStyle(element2);
          const painted = style.backgroundImage !== "" && style.backgroundImage !== "none" || style.backgroundColor !== "" && style.backgroundColor !== "transparent" && style.backgroundColor !== "rgba(0, 0, 0, 0)";
          if (painted && style.display !== "none" && style.visibility !== "hidden" && style.visibility !== "collapse") {
            collapsedPaintCount += 1;
          }
        }
      }
      return {
        nativeControls: [...nativeControls].sort(),
        fixedColorCount,
        collapsedPaintCount,
        plainSelectOptions
      };
    }
    findMountElement(blockId) {
      const escapedId = escapeSelector(blockId);
      return document.querySelector(
        `#app-mount-${cssIdentifier(blockId)}, [data-app-mount="${escapedId}"]`
      );
    }
    async requireObjectLayer(layerId) {
      var _a, _b, _c, _d;
      const layers = flattenLayers((_c = (_b = (_a = this.resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []);
      const matches = layers.filter((layer2) => layer2.id === layerId);
      if (matches.length === 0) {
        const availableLayerIds = layers.filter(
          (layer2) => {
            var _a2;
            return isQueryableLayer(layer2) && !this.managedGraphicLayerIds.has((_a2 = layer2.id) != null ? _a2 : "");
          }
        ).flatMap((layer2) => typeof layer2.id === "string" ? [layer2.id] : []);
        throw new Error(
          `Layer "${layerId}" is not in this output. ${describeAvailableIds("queryable layer", availableLayerIds)}`
        );
      }
      if (matches.length > 1) {
        throw new Error(
          `Layer id "${layerId}" matches more than one live layer, so its object identity is ambiguous.`
        );
      }
      const layer = matches[0];
      await ((_d = layer.load) == null ? void 0 : _d.call(layer));
      if (!isQueryableLayer(layer)) {
        throw new Error(`Layer "${layerId}" does not support feature queries.`);
      }
      return layer;
    }
    async readAvailableFeatureIds(layer) {
      var _a, _b;
      try {
        const query = layer.createQuery();
        query.outFields = [(_a = layer.objectIdField) != null ? _a : "*"];
        query.returnGeometry = false;
        query.num = MAX_OBJECT_ID_SUGGESTIONS + 1;
        const result = await layer.queryFeatures(query);
        return ((_b = result.features) != null ? _b : []).flatMap((feature) => {
          const objectId = readExactFeatureObjectId(layer.objectIdField, feature);
          return objectId === null ? [] : [objectId];
        });
      } catch {
        return null;
      }
    }
    async getFeatureObjects(layerIdValue, featureIdsValue) {
      var _a, _b, _c;
      const layerId = readObjectIdentity(layerIdValue, "layerId");
      const requestedIds = readFeatureIdentities(featureIdsValue);
      const featureIds = requestedIds.map(String);
      const layer = await this.requireObjectLayer(layerId);
      const query = layer.createQuery();
      const objectIdType = (_b = (_a = layer.fields) == null ? void 0 : _a.find((field) => field.name === layer.objectIdField)) == null ? void 0 : _b.type;
      const numericObjectIds = ["oid", "integer", "small-integer", "big-integer"].includes(
        objectIdType != null ? objectIdType : ""
      );
      query.objectIds = requestedIds.map((id) => {
        if (numericObjectIds && typeof id === "string") {
          const numericId = Number(id);
          if (Number.isSafeInteger(numericId) && String(numericId) === id) {
            return numericId;
          }
        }
        return id;
      });
      query.where = "1=1";
      query.outFields = ["*"];
      query.returnGeometry = true;
      const result = await layer.queryFeatures(query);
      const byObjectId = /* @__PURE__ */ new Map();
      for (const graphic of (_c = result.features) != null ? _c : []) {
        const objectId = readExactFeatureObjectId(layer.objectIdField, graphic);
        if (objectId === null || !featureIds.includes(objectId)) {
          continue;
        }
        if (byObjectId.has(objectId)) {
          throw new Error(`Feature id "${objectId}" is ambiguous in layer "${layerId}".`);
        }
        byObjectId.set(objectId, graphic);
      }
      const missingFeatureIds = featureIds.filter((featureId) => !byObjectId.has(featureId));
      if (missingFeatureIds.length > 0) {
        const availableFeatureIds = await this.readAvailableFeatureIds(layer);
        const missingDescription = missingFeatureIds.length === 1 ? `Feature id ${quoteValue(missingFeatureIds[0])}` : `Feature ids ${quoteValues(missingFeatureIds)}`;
        throw new Error(
          `${missingDescription} ${missingFeatureIds.length === 1 ? "was" : "were"} not found in layer "${layerId}". ${availableFeatureIds === null ? "Available feature IDs could not be read." : describeAvailableIds("feature", availableFeatureIds)}`
        );
      }
      return featureIds.map((featureId) => byObjectId.get(featureId));
    }
    async getPersistentGraphics(graphicIdsValue) {
      var _a, _b, _c, _d, _e, _f;
      if (!Array.isArray(graphicIdsValue)) {
        throw new Error("graphicIds must be an array.");
      }
      const graphicIds = graphicIdsValue.map(
        (graphicId) => readObjectIdentity(graphicId, "graphicId")
      );
      if (new Set(graphicIds).size !== graphicIds.length) {
        throw new Error("Persistent Graphic lookup requires unique graphic ids.");
      }
      const byGraphicId = /* @__PURE__ */ new Map();
      const graphicIdCounts = /* @__PURE__ */ new Map();
      const layers = flattenLayers((_c = (_b = (_a = this.resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []).filter(
        (layer) => typeof layer.id === "string" && this.managedGraphicLayerIds.has(layer.id)
      );
      for (const layer of layers) {
        await ((_d = layer.load) == null ? void 0 : _d.call(layer));
        if (!isQueryableLayer(layer)) {
          continue;
        }
        const query = layer.createQuery();
        query.outFields = ["*"];
        query.returnGeometry = true;
        const result = await layer.queryFeatures(query);
        for (const graphic of (_e = result.features) != null ? _e : []) {
          const graphicJson = serializeValue(graphic);
          const graphicId = isRecord3(graphicJson) ? readOwnedGraphicId(graphicJson) : null;
          if (!graphicId) {
            continue;
          }
          graphicIdCounts.set(graphicId, ((_f = graphicIdCounts.get(graphicId)) != null ? _f : 0) + 1);
          if (graphicIds.includes(graphicId) && !byGraphicId.has(graphicId)) {
            byGraphicId.set(graphicId, graphic);
          }
        }
      }
      const ambiguousGraphicId = graphicIds.find(
        (graphicId) => {
          var _a2;
          return ((_a2 = graphicIdCounts.get(graphicId)) != null ? _a2 : 0) > 1;
        }
      );
      if (ambiguousGraphicId) {
        throw new Error(
          `Graphic ID "${ambiguousGraphicId}" matches ${graphicIdCounts.get(ambiguousGraphicId)} managed Graphics, so it cannot be resolved uniquely.`
        );
      }
      const missingGraphicIds = graphicIds.filter((graphicId) => !byGraphicId.has(graphicId));
      if (missingGraphicIds.length > 0) {
        const availableGraphicIds = [...graphicIdCounts].flatMap(
          ([graphicId, count]) => count === 1 ? [graphicId] : []
        );
        const missingDescription = missingGraphicIds.length === 1 ? `Graphic ${quoteValue(missingGraphicIds[0])}` : `Graphics ${quoteValues(missingGraphicIds)}`;
        throw new Error(
          `${missingDescription} ${missingGraphicIds.length === 1 ? "was" : "were"} not found. ${describeAvailableIds("graphic", availableGraphicIds)}`
        );
      }
      return graphicIds.map((graphicId) => byGraphicId.get(graphicId));
    }
    createBehaviorContext(options) {
      const { approvedModulePaths, cleanupCallbacks, scope, declaredMounts, handedMounts } = options;
      const assertActive = () => assertProgramScopeActive(scope);
      const readLayers = () => this.layerMap();
      const readTheme = () => currentAppMode();
      const readAccentColor = () => currentAccentColor(CALCITE_BRAND_COLOR[currentAppMode()]);
      const switchMode = (mode) => {
        assertActive();
        if (!isAppThemeMode(mode)) throw new Error('app.theme.set takes "light" or "dark".');
        this.switchViewerMode(mode);
      };
      const followMode = (listener) => {
        assertActive();
        if (typeof listener !== "function") {
          throw new Error("app.theme.onChange takes a function.");
        }
        const entry2 = (mode) => listener(mode);
        this.modeListeners.add(entry2);
        const stop = () => {
          this.modeListeners.delete(entry2);
        };
        cleanupCallbacks.push(stop);
        return stop;
      };
      const objects = {
        getFeatures: async (layerId, featureIds) => {
          assertActive();
          const features = await this.getFeatureObjects(layerId, featureIds);
          assertActive();
          return features;
        },
        getGraphics: async (graphicIds) => {
          assertActive();
          const graphics = await this.getPersistentGraphics(graphicIds);
          assertActive();
          return graphics;
        }
      };
      return {
        metadata: {
          version: this.config.version,
          kind: this.config.kind,
          appId: this.config.nova.basename,
          title: this.config.item.title,
          ...this.config.item.subtitle ? { subtitle: this.config.item.subtitle } : {},
          template: this.config.app.template,
          preset: this.config.app.preset
        },
        behaviorId: options.behaviorId,
        config: immutableJsonSnapshot(options.config),
        document: immutableJsonSnapshot(this.config),
        portalUrl: this.resources.portalUrl,
        map: this.resources.map,
        view: this.resources.view,
        get layers() {
          return readLayers();
        },
        inspect: () => this.inspect(),
        import: async (moduleId) => {
          assertActive();
          if (!approvedModulePaths.has(moduleId)) {
            throw new Error(
              `ArcGIS module "${moduleId}" was not statically approved for this behavior.`
            );
          }
          return await this.importModule(moduleId);
        },
        theme: Object.freeze({
          get current() {
            return readTheme();
          },
          get accentColor() {
            return readAccentColor();
          },
          set: switchMode,
          onChange: followMode
        }),
        actions: this.createProgramActionsApi(scope, options.allowActiveActionInvocation),
        objects: Object.freeze(objects),
        getMount: (blockId) => {
          var _a;
          assertActive();
          if (declaredMounts && !declaredMounts.has(blockId)) {
            throw new Error(
              `Behavior "${options.behaviorId}" did not declare mount "${blockId}". List every customMount block it fills in the mounts of its export const behavior.`
            );
          }
          const mount = this.findMountElement(blockId);
          if (!mount) {
            throw new Error(
              Object.values(this.config.app.layout).some(
                (region) => customMountIds(region).includes(blockId)
              ) ? `The customMount block "${blockId}" is in the app layout, but the page has no element for it. Its region may be hidden, or code may have removed the element. A widget whose container is the mount removes the mount when the widget is destroyed, so give such a widget its own element inside the mount.` : `No customMount block "${blockId}" is in the app layout. Add it with update_app_region first.`
            );
          }
          if (handedMounts && ((_a = handedMounts.get(blockId)) == null ? void 0 : _a.element) !== mount && mount.parentNode) {
            handedMounts.set(blockId, {
              element: mount,
              parent: mount.parentNode,
              nextSibling: mount.nextSibling,
              emptyCopy: mount.cloneNode(false)
            });
          }
          return mount;
        },
        createResultLayer: async (layerOptions) => {
          assertActive();
          return await createResultLayer(layerOptions, assertActive, {
            map: this.resources.map,
            view: this.resources.view,
            importModule: async (moduleId) => await this.importModule(moduleId),
            isBehaviorOwned: (layerId) => this.activeBehaviorOwnedLayerIds().has(layerId),
            objectIdCounters: this.resultLayerObjectIdCounters
          });
        },
        media: Object.freeze({
          save: async (layer) => {
            assertActive();
            return await this.saveMediaLayer(layer);
          },
          remove: async (layer) => {
            assertActive();
            return await this.removeMediaLayer(layer);
          }
        }),
        setStatus: (message) => {
          assertActive();
          this.status = message;
        },
        reportError: (error) => {
          assertActive();
          const message = error instanceof Error ? error.message : String(error);
          const behavior = this.behaviors.get(options.behaviorId);
          if (behavior) {
            behavior.error = message;
          }
          this.status = `Behavior "${options.behaviorId}" reported: ${message}`;
          const location = appSourceLocation(error);
          this.recordDebugEvent("runtime", "behavior-error", "failed", {
            behaviorId: options.behaviorId,
            error: sanitizeErrorMessage(error),
            ...location ? { location } : {}
          });
        },
        onCleanup: (callback) => {
          assertActive();
          cleanupCallbacks.push(callback);
        },
        assert: (condition, message) => {
          if (!condition) {
            throw new Error(message);
          }
        }
      };
    }
    createProgramActionsApi(scope, allowActiveActionInvocation) {
      return Object.freeze({
        register: (actionId, handler) => this.actionRegistry.register(scope, actionId, handler),
        invoke: async (actionId, input) => {
          assertProgramScopeActive(scope);
          const resolved = this.actionRegistry.resolve(
            scope.actions,
            actionId,
            allowActiveActionInvocation
          );
          return await this.invokeProgramAction(
            resolved.actionId,
            resolved.handler,
            input
          );
        },
        has: (actionId) => {
          assertProgramScopeActive(scope);
          return this.actionRegistry.has(scope.actions, actionId, allowActiveActionInvocation);
        },
        list: () => {
          assertProgramScopeActive(scope);
          return this.actionRegistry.list(scope.actions, allowActiveActionInvocation);
        }
      });
    }
    async invokeActiveProgramAction(actionId, input, sourceInteractionId) {
      const handler = this.actionRegistry.findActive(actionId);
      if (!handler) {
        throw new Error(
          `No active behavior registered app action "${actionId}". Registered actions: ${this.actionRegistry.activeActionIds().join(", ") || "none"}.`
        );
      }
      return await this.invokeProgramAction(actionId, handler, input, sourceInteractionId);
    }
    async invokeProgramAction(actionId, handler, input, sourceInteractionId) {
      const startedAt = Date.now();
      const layerIdsBefore = this.snapshotTopLevelLayerIds();
      const owner = [...this.behaviors.values()].find(
        (behavior) => behavior.status === "active" && behavior.scope.active && behavior.scope.actions.get(actionId) === handler
      );
      this.recordDebugEvent("runtime", "app-action", "started", {
        actionId,
        ...sourceInteractionId ? { interactionId: sourceInteractionId } : {}
      });
      try {
        const result = await handler(input);
        this.recordDebugEvent("runtime", "app-action", "succeeded", {
          actionId,
          durationMs: Date.now() - startedAt,
          ...sourceInteractionId ? { interactionId: sourceInteractionId } : {}
        });
        return result;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        const location = appSourceLocation(error);
        this.status = `App action "${actionId}" failed: ${message}${location ? ` (at ${location})` : ""}`;
        this.recordDebugEvent("runtime", "app-action", "failed", {
          actionId,
          durationMs: Date.now() - startedAt,
          ...sourceInteractionId ? { interactionId: sourceInteractionId } : {},
          error: sanitizeErrorMessage(error),
          ...location ? { location } : {}
        });
        throw error;
      } finally {
        const addedLayerIds = this.layersAddedSince(layerIdsBefore);
        if (owner && this.behaviors.get(owner.record.id) === owner && owner.status === "active") {
          addedLayerIds.forEach((layerId) => owner.ownedLayerIds.add(layerId));
        } else if (owner) {
          this.removeLayersById(addedLayerIds);
        }
      }
    }
    async importWorkspaceModule(modulePath) {
      return await import(new URL(modulePath, window.location.href).toString());
    }
    async inspectDom(payload) {
      const capture = await this.loadAuthoring("capture");
      if (!capture) {
        throw new Error("The DOM snapshot tool did not load.");
      }
      const root = capture.readDomRoot(payload.root);
      const maxDepth = readBoundedInt(payload.maxDepth, 4, 0, 8);
      const maxNodes = readBoundedInt(payload.maxNodes, 120, 1, 300);
      const maxTextLength = readBoundedInt(payload.maxTextLength, 80, 0, 200);
      const rootElement = this.resolveDomRoot(root);
      if (!rootElement) {
        throw new Error(`The app DOM root "${root}" is unavailable.`);
      }
      const counter = { count: 0, truncated: false };
      const snapshotId = createRuntimeSnapshotId();
      const tree = capture.buildDomNodeSnapshot(rootElement, {
        root,
        snapshotId,
        maxDepth,
        maxNodes,
        maxTextLength,
        counter,
        path: "0"
      });
      return {
        generation: this.generation,
        snapshotId,
        root,
        nodeCount: counter.count,
        truncated: counter.truncated,
        maxDepth,
        maxNodes,
        maxTextLength,
        tree
      };
    }
    readDebugRuntime(payload) {
      const maxEvents = readBoundedInt(payload.maxEvents, 50, 1, 200);
      const includeState = payload.includeState !== false;
      const events = this.debugEvents.slice(-maxEvents).map((event) => structuredClone(event));
      return {
        generation: this.generation,
        truncated: this.debugEvents.length > events.length,
        eventCount: this.debugEvents.length,
        events,
        ...includeState ? { state: this.readDebugState() } : {}
      };
    }
    readDebugState() {
      var _a, _b, _c;
      return {
        appId: this.config.nova.basename,
        title: this.config.item.title,
        mapType: this.config.map.type,
        startup: this.startupState,
        generation: this.generation,
        ...this.status ? { status: this.status } : {},
        behaviors: this.behaviorStates(),
        actionIds: this.actionRegistry.activeActionIds(),
        widgetIds: [...this.widgets.keys()],
        layerIds: ((_c = (_b = (_a = this.resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []).flatMap(
          (layer) => typeof layer.id === "string" && layer.id ? [layer.id] : []
        )
      };
    }
    resolveDomRoot(root) {
      switch (root) {
        case "page":
          return document.body;
        case "header":
          return document.getElementById("app-header");
        case "main":
          return document.querySelector("main.app-main");
        case "view":
          return document.getElementById("app-view");
        case "left":
          return document.getElementById("app-region-left");
        case "right":
          return document.getElementById("app-region-right");
        case "footer":
          return document.getElementById("app-region-footer");
      }
    }
    recordDebugEvent(phase, action, status, details) {
      this.debugSequence += 1;
      this.debugEvents.push({
        seq: this.debugSequence,
        phase,
        action,
        status,
        at: (/* @__PURE__ */ new Date()).toISOString(),
        ...(details == null ? void 0 : details.durationMs) !== void 0 ? { durationMs: details.durationMs } : {},
        ...details ? { details: redactDebugDetails(details) } : {}
      });
      if (this.debugEvents.length > MAX_DEBUG_EVENTS) {
        this.debugEvents.splice(0, this.debugEvents.length - MAX_DEBUG_EVENTS);
      }
    }
    layerMap() {
      var _a, _b, _c;
      return Object.fromEntries(
        flattenLayers((_c = (_b = (_a = this.resources.map.layers) == null ? void 0 : _a.toArray) == null ? void 0 : _b.call(_a)) != null ? _c : []).flatMap(
          (layer) => layer.id ? [[layer.id, layer]] : []
        )
      );
    }
    /** Routes uncaught frame errors into the bounded app-code diagnostics. */
    captureFrameErrors() {
      window.addEventListener("error", (event) => {
        var _a;
        this.recordFrameError((_a = event.error) != null ? _a : event.message, event.filename);
      });
      window.addEventListener("unhandledrejection", (event) => {
        this.recordFrameError(event.reason, void 0);
      });
    }
    recordFrameError(error, filename) {
      var _a;
      const programPath = (_a = programPathFromFrame(filename)) != null ? _a : programPathFromFrame(error == null ? void 0 : error.stack);
      if (programPath) {
        const message = sanitizeErrorMessage(error);
        const behavior = [...this.behaviors.values()].find(
          (candidate) => {
            var _a2;
            return [candidate.record.bundlePath, ...(_a2 = candidate.record.sourceFiles) != null ? _a2 : []].some(
              (path) => programPath.endsWith(path.replace(/^\.\//u, "").replace(/^__nova-src\/[^/]+\//u, ""))
            );
          }
        );
        if (behavior) {
          behavior.error = message;
        }
        this.status = behavior ? `Behavior "${behavior.record.id}" failed: ${message}` : `App code failed: ${message}`;
      }
      const location = appSourceLocation(error);
      this.recordDebugEvent("runtime", "uncaught", "failed", {
        error: sanitizeErrorMessage(error),
        ...programPath ? { programPath } : {},
        ...location ? { location } : {}
      });
    }
  };

  // src/frame/main.ts
  var currentStep = "loading the page";
  function publishStatus(status) {
    window.__novaRuntimeStatus = Object.freeze({ ...status });
  }
  function fail(error) {
    const message = error instanceof Error ? error.message : String(error);
    publishStatus({ state: "failed", step: currentStep, error: message });
    const node = document.getElementById("app-error");
    if (node) {
      node.hidden = false;
      node.textContent = runtimeText("appLoadError", { message });
    }
  }
  async function boot() {
    Error.stackTraceLimit = 50;
    const bootWatch = createBootWatch();
    const watch = {
      enter(step) {
        currentStep = step;
        bootWatch.enter(step);
        publishStatus({ state: "starting", step });
      }
    };
    publishStatus({ state: "starting", step: currentStep });
    try {
      await start(watch);
    } finally {
      bootWatch.finish();
    }
  }
  async function readBoot() {
    var _a, _b;
    const boot2 = await ((_a = window.__novaBoot) == null ? void 0 : _a.catch(() => void 0));
    if (boot2 == null ? void 0 : boot2.app) return boot2;
    const response = await fetch("./app.json", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`app.json returned HTTP ${response.status}.`);
    }
    const app = await response.json();
    const appMode = appDefaultMode(app);
    return {
      appearance: {},
      ...boot2,
      mode: (_b = readViewerMode(appThemeKey(app), appMode)) != null ? _b : appMode,
      app
    };
  }
  async function start(watch) {
    var _a, _b;
    watch.enter("reading the app document");
    const boot2 = await readBoot();
    const config = boot2.app;
    if (!isAppArtifact(config)) {
      throw new Error("app.json is missing the Nova app document fields.");
    }
    document.body.classList.toggle("app-map-presentation", config.nova.presentationMode === "map");
    if (config.nova.appStylesheet) {
      await setAppStylesheet(`./${config.nova.appStylesheet}`).catch((error) => {
        console.warn(error instanceof Error ? error.message : String(error));
      });
    }
    watch.enter("reading the map document");
    const mapResponse = await fetch(config.map.path, { cache: "no-store" });
    if (!mapResponse.ok) {
      throw new Error(`${config.map.path} returned HTTP ${mapResponse.status}.`);
    }
    const mapDocument = await mapResponse.json();
    applyAppDesign(boot2.appearance.tokens);
    applyAppTheme(boot2.mode);
    applyAppLogo((_a = boot2.appearance.logo) != null ? _a : null);
    document.title = config.item.title;
    document.getElementById("app-title").textContent = config.item.title;
    const subtitle = document.getElementById("app-subtitle");
    subtitle.textContent = (_b = config.item.subtitle) != null ? _b : "";
    subtitle.hidden = !config.item.subtitle;
    watch.enter("initializing the map view");
    const controller = new AppRuntimeController(
      config,
      await initView(config, mapDocument, readPreviewSessionView())
    );
    const checkAssistant = window.parent === window && window.location.protocol === "arcgis-nova:" && window.location.host === "preview" && new URLSearchParams(window.location.search).get("nova-check-ai-chat") === "1";
    if (checkAssistant) controller.setAssistantEmbeddingUpdatesDeferred(true);
    const announceRuntimeReady = installAppRuntimeBridge(controller);
    watch.enter("starting the app runtime");
    await controller.start();
    announceRuntimeReady();
    const behaviors = controller.behaviorStartReport();
    if (checkAssistant && behaviors.every(({ status }) => status !== "failed")) {
      publishStatus({ state: "ready", behaviors, assistantStarting: true });
      try {
        publishStatus({
          state: "ready",
          behaviors,
          assistantFailures: await controller.checkAssistantStartup()
        });
      } catch (error) {
        console.error("AI Chat startup check failed.", error);
        publishStatus({
          state: "ready",
          behaviors,
          assistantCheckError: "ArcGIS Nova could not check AI Chat startup."
        });
      }
    } else {
      publishStatus({
        state: "ready",
        behaviors,
        ...checkAssistant ? { assistantFailures: [] } : {}
      });
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void boot().catch(fail), { once: true });
  } else {
    void boot().catch(fail);
  }
})();
