import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';

const DIST = new URL('../dist/', import.meta.url);
const DIST_DIR = fileURLToPath(DIST);
const SITE = 'https://sureforgetech.com';
const errors = [];

function fail(msg) {
  errors.push(msg);
}

function walkNodes(node, visit) {
  visit(node);
  for (const child of node.childNodes ?? []) {
    walkNodes(child, visit);
  }
}

function getAttr(node, name) {
  return node.attrs?.find((a) => a.name === name)?.value;
}

function textContent(node) {
  return (node.childNodes ?? [])
    .filter((c) => c.nodeName === '#text')
    .map((c) => c.value)
    .join('');
}

function allText(node) {
  return (node.childNodes ?? [])
    .map((c) => (c.nodeName === '#text' ? c.value : allText(c)))
    .join('');
}

function expectedCanonical(relPath) {
  if (relPath === 'index.html') return `${SITE}/`;
  if (relPath.endsWith('/index.html')) {
    return `${SITE}/${relPath.slice(0, -'index.html'.length)}`;
  }
  return `${SITE}/${relPath}`;
}

function parseRobotsGroups(text) {
  const agentRules = new Map();
  let currentAgents = [];
  let seenRule = false;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) {
      currentAgents = [];
      seenRule = false;
      continue;
    }
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const field = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (field === 'user-agent') {
      if (seenRule) {
        currentAgents = [];
        seenRule = false;
      }
      currentAgents.push(value);
      if (!agentRules.has(value)) agentRules.set(value, []);
    } else if (field === 'allow' || field === 'disallow') {
      seenRule = true;
      for (const agent of currentAgents) {
        agentRules.get(agent).push(`${field}:${value}`);
      }
    }
  }
  return agentRules;
}

// A `.js` inside :not(...) is the opposite of a scripting condition: it matches the page
// that has no scripting. Only a `.js` outside a negation gates a rule on scripting.
function isScriptedSelector(selector) {
  return /\.js\b/.test(selector.replace(/:not\([^()]*\)/g, ' '));
}

// The classes the corporate header is built from; a rule that mentions one of them
// describes the header and not the documentation theme.
const NAVIGATION_CLASSES = new Set(['js', 'shell', 'navigation', 'expanded-navigation', 'navigation-links', 'open']);

function cssClassTokens(selector) {
  return (selector.match(/\.[A-Za-z0-9_-]+/g) ?? []).map((token) => token.slice(1));
}

function cssHasClass(selector, name) {
  return new RegExp(`\\.${name}(?![\\w-])`).test(selector);
}

// The build writes both `max-width:1100px` and the range form `width<=1100px`.
function cssMediaCondition(condition) {
  const max = condition.match(/max-width:\s*(\d+)px/) ?? condition.match(/width\s*<=\s*(\d+)px/);
  const min = condition.match(/min-width:\s*(\d+)px/) ?? condition.match(/width\s*>=\s*(\d+)px/);
  return {
    maxWidth: max ? Number(max[1]) : null,
    minWidth: min ? Number(min[1]) : null,
  };
}

function cssRules(text) {
  return [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body,
  }));
}

// Split the built CSS into its media blocks so every rule keeps the width it applies to.
function cssBlocks(css) {
  const blocks = [];
  let index = 0;
  while (index < css.length) {
    const at = css.indexOf('@media', index);
    if (at === -1) {
      blocks.push({ maxWidth: null, rules: cssRules(css.slice(index)) });
      break;
    }
    if (at > index) {
      blocks.push({ maxWidth: null, rules: cssRules(css.slice(index, at)) });
    }
    const open = css.indexOf('{', at);
    const condition = css.slice(at, open);
    let depth = 0;
    let cursor = open;
    for (; cursor < css.length; cursor += 1) {
      if (css[cursor] === '{') depth += 1;
      else if (css[cursor] === '}') {
        depth -= 1;
        if (depth === 0) break;
      }
    }
    blocks.push({
      ...cssMediaCondition(condition),
      rules: cssRules(css.slice(open + 1, cursor)),
    });
    index = cursor + 1;
  }
  return blocks;
}

function cssDeclaration(body, property) {
  const match = body.match(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`));
  return match ? match[1].trim() : null;
}

// The declaration that wins at a width: the most specific one, then the last one written.
function effectiveDeclaration(declarations, width) {
  let best = null;
  for (const declaration of declarations) {
    if (declaration.maxWidth != null && width > declaration.maxWidth) continue;
    if (declaration.minWidth != null && width < declaration.minWidth) continue;
    if (!best
      || declaration.specificity > best.specificity
      || (declaration.specificity === best.specificity && declaration.order > best.order)) {
      best = declaration;
    }
  }
  return best;
}

function sameLength(a, b) {
  const pixels = /^(-?\d+(?:\.\d+)?)px$/;
  const left = a.match(pixels);
  const right = b.match(pixels);
  if (left && right) return Number(left[1]) === Number(right[1]);
  return a.replace(/\s+/g, '') === b.replace(/\s+/g, '');
}

async function main() {
  // 1. Check robots.txt
  const robots = await readFile(new URL('robots.txt', DIST), 'utf8');
  const robotsGroups = parseRobotsGroups(robots);
  for (const allowed of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Claude-SearchBot', 'Claude-User']) {
    const rules = robotsGroups.get(allowed) ?? [];
    if (!rules.includes('allow:/') || rules.includes('disallow:/')) {
      fail(`robots.txt must allow ${allowed} (got ${JSON.stringify(rules)})`);
    }
  }
  for (const blocked of ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended', 'Bytespider', 'meta-externalagent']) {
    const rules = robotsGroups.get(blocked) ?? [];
    if (!rules.includes('disallow:/') || rules.includes('allow:/')) {
      fail(`robots.txt must disallow training crawler ${blocked} (got ${JSON.stringify(rules)})`);
    }
  }
  if (!robots.includes(`Sitemap: ${SITE}/sitemap-index.xml`)) {
    fail('robots.txt missing sitemap-index.xml reference');
  }

  // 2. Check llms.txt
  const llms = await readFile(new URL('llms.txt', DIST), 'utf8');
  for (const requiredUrl of [
    `${SITE}/docs/guides/governed-ai/`,
    `${SITE}/docs/guides/evidence-automation/`,
    `${SITE}/docs/guides/product-comparison/`,
    `${SITE}/products/policyforge/`,
    `${SITE}/open-source/`,
  ]) {
    if (!llms.includes(requiredUrl)) {
      fail(`llms.txt missing expected canonical URL: ${requiredUrl}`);
    }
  }

  // 3. Check sitemap-index.xml and sitemap-0.xml
  const sitemapIndex = await readFile(new URL('sitemap-index.xml', DIST), 'utf8');
  if (!sitemapIndex.includes(`${SITE}/sitemap-0.xml`)) {
    fail('sitemap-index.xml missing sitemap-0.xml entry');
  }
  const sitemap0 = await readFile(new URL('sitemap-0.xml', DIST), 'utf8');
  for (const url of [
    `${SITE}/`,
    `${SITE}/products/policyforge/`,
    `${SITE}/docs/policyforge/`,
    `${SITE}/docs/guides/governed-ai/`,
    `${SITE}/docs/guides/evidence-automation/`,
    `${SITE}/docs/guides/product-comparison/`,
    `${SITE}/open-source/`,
    `${SITE}/sureforge/`,
  ]) {
    if (!sitemap0.includes(`<loc>${url}</loc>`)) {
      fail(`sitemap-0.xml missing URL: ${url}`);
    }
  }

  // 4. Check security headers & plain-text rules in _headers and _worker.js
  const headers = await readFile(new URL('_headers', DIST), 'utf8');
  for (const token of [
    'Content-Security-Policy:',
    'Strict-Transport-Security: max-age=31536000',
    'X-Frame-Options: DENY',
    'X-Content-Type-Options: nosniff',
    'Referrer-Policy: strict-origin-when-cross-origin',
    '/.well-known/security.txt',
    '/robots.txt',
    '/llms.txt',
  ]) {
    if (!headers.includes(token)) {
      fail(`_headers missing expected directive or rule: ${token}`);
    }
  }
  const worker = await readFile(new URL('_worker.js', DIST), 'utf8');
  if (!worker.includes('Strict-Transport-Security') || !worker.includes("script-src 'nonce-")) {
    fail('_worker.js missing expected security headers or CSP nonce injection');
  }

  // 5. Check all built HTML pages
  const entries = await readdir(DIST, { recursive: true, withFileTypes: true });
  const htmlFiles = entries
    .filter((e) => e.isFile() && e.name.endsWith('.html'))
    .map((e) => join(e.parentPath, e.name));

  let checkedPages = 0;
  let checkedJsonLd = 0;

  for (const filePath of htmlFiles) {
    const rel = relative(DIST_DIR, filePath);
    if (rel === '404.html') continue;
    checkedPages += 1;

    const html = await readFile(filePath, 'utf8');
    const doc = parse(html);
    const canonicals = [];
    const metas = new Map();
    const jsonLdBlocks = [];

    walkNodes(doc, (node) => {
      if (node.tagName === 'link' && getAttr(node, 'rel') === 'canonical') {
        canonicals.push(getAttr(node, 'href'));
      }
      if (node.tagName === 'meta') {
        const key = getAttr(node, 'property') || getAttr(node, 'name');
        const val = getAttr(node, 'content');
        if (key && val) metas.set(key, val);
      }
      if (node.tagName === 'script' && getAttr(node, 'type') === 'application/ld+json') {
        jsonLdBlocks.push(textContent(node));
      }
    });

    const wantCanonical = expectedCanonical(rel);
    if (canonicals.length !== 1 || canonicals[0] !== wantCanonical) {
      fail(`${rel}: expected single canonical ${wantCanonical}, got ${JSON.stringify(canonicals)}`);
    }

    // Corporate SiteLayout pages (non-docs) must carry sharing metadata & JSON-LD graph
    if (!rel.startsWith('docs/')) {
      for (const metaKey of ['og:title', 'og:description', 'og:url', 'og:image', 'og:site_name', 'twitter:card', 'twitter:title']) {
        if (!metas.has(metaKey)) {
          fail(`${rel}: missing meta ${metaKey}`);
        }
      }
      if (jsonLdBlocks.length === 0) {
        fail(`${rel}: missing application/ld+json structured data`);
      }
    }

    for (const raw of jsonLdBlocks) {
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (err) {
        fail(`${rel}: invalid JSON-LD (${err.message})`);
        continue;
      }
      checkedJsonLd += 1;
      const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
      const types = new Set(graph.map((n) => n['@type']));
      if (rel.startsWith('products/')) {
        for (const requiredType of ['Organization', 'WebSite', 'WebPage', 'BreadcrumbList', 'SoftwareApplication', 'FAQPage']) {
          if (!types.has(requiredType)) {
            fail(`${rel}: JSON-LD missing ${requiredType}`);
          }
        }
      } else if (rel === 'index.html' || rel === 'sureforge/index.html') {
        if (!types.has('FAQPage')) {
          fail(`${rel}: JSON-LD missing FAQPage`);
        }
      }
    }
  }


  // 6. The primary navigation must stay reachable without JavaScript.
  let siteCss = '';
  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith('.css') && entry.parentPath.endsWith('_astro')) {
      siteCss += await readFile(join(entry.parentPath, entry.name), 'utf8');
    }
  }
  if (!siteCss) {
    fail('no built CSS found in dist/_astro');
  }
  const navRules = [...siteCss.matchAll(/([^{}]*navigation-links)\{([^}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body,
  }));
  const hiddenNavRules = navRules.filter((rule) => /display:none/.test(rule.body));
  if (hiddenNavRules.length === 0) {
    fail('built CSS has no rule that hides .navigation-links at narrow widths');
  }
  for (const rule of hiddenNavRules) {
    if (!isScriptedSelector(rule.selector)) {
      fail(`built CSS hides the navigation without a scripting condition: ${rule.selector}`);
    }
  }
  const toggleRules = [...siteCss.matchAll(/([^{}]*menu-toggle)\{([^}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body,
  }));
  for (const rule of toggleRules) {
    if (/display:flex/.test(rule.body) && !isScriptedSelector(rule.selector)) {
      fail(`built CSS shows the menu button without a scripting condition: ${rule.selector}`);
    }
  }
  if (!/[^{}]*\.js[^{}]*navigation-links\{/.test(siteCss)) {
    fail('built CSS has no .js-gated rule for .navigation-links');
  }

  const blocks = cssBlocks(siteCss);
  for (const block of blocks) {
    for (const rule of block.rules) {
      // The rule that applies when scripting is off has to leave the links visible.
      if (/:not\(\.js\)/.test(rule.selector) && /navigation/.test(rule.selector) && /display:none/.test(rule.body)) {
        fail(`built CSS hides the navigation when scripting is off: ${rule.selector}`);
      }
    }
  }

  // The open menu panel must sit flush under the header: the offset that positions the
  // panel has to win over the offset of the wider breakpoint, so the rule that sets it
  // needs at least the specificity of the rule that positions the panel.
  const navHeightDeclarations = [];
  const panelTopDeclarations = [];
  let declarationOrder = 0;
  for (const block of blocks) {
    for (const rule of block.rules) {
      const tokens = cssClassTokens(rule.selector);
      if (tokens.some((token) => !NAVIGATION_CLASSES.has(token))) continue;
      if (/:not\(/.test(rule.selector)) continue;
      const specificity = tokens.length;
      const height = cssDeclaration(rule.body, 'height');
      const top = cssDeclaration(rule.body, 'top');
      if (height !== null && cssHasClass(rule.selector, 'navigation') && !cssHasClass(rule.selector, 'navigation-links')) {
        navHeightDeclarations.push({
          maxWidth: block.maxWidth,
          minWidth: block.minWidth,
          specificity,
          value: height,
          order: declarationOrder++,
        });
      }
      if (top !== null && cssHasClass(rule.selector, 'navigation-links')) {
        panelTopDeclarations.push({
          maxWidth: block.maxWidth,
          minWidth: block.minWidth,
          specificity,
          value: top,
          order: declarationOrder++,
        });
      }
    }
  }
  const widths = new Set([1440]);
  for (const declaration of [...navHeightDeclarations, ...panelTopDeclarations]) {
    if (declaration.maxWidth != null) {
      widths.add(declaration.maxWidth);
      widths.add(declaration.maxWidth + 1);
    }
    if (declaration.minWidth != null) {
      widths.add(declaration.minWidth);
      widths.add(declaration.minWidth - 1);
    }
  }
  for (const width of [...widths].sort((a, b) => a - b)) {
    const panel = effectiveDeclaration(panelTopDeclarations, width);
    if (!panel) continue;
    const header = effectiveDeclaration(navHeightDeclarations, width);
    if (!header) {
      fail(`built CSS has no header height to compare the menu panel offset with at ${width}px`);
      continue;
    }
    if (!sameLength(panel.value, header.value)) {
      fail(`the open menu panel starts ${panel.value} from the top of the viewport at ${width}px, but the header is ${header.value} tall`);
    }
  }

  let navPages = 0;
  for (const filePath of htmlFiles) {
    const rel = relative(DIST_DIR, filePath);
    const html = await readFile(filePath, 'utf8');
    if (!html.includes('class="shell navigation expanded-navigation"')) continue;
    navPages += 1;
    if (!/document\.documentElement\.classList\.add\(\s*['"]js['"]\s*\)/.test(html)) {
      fail(`${rel}: missing the inline script that marks the page as scripted`);
    }
  }
  if (navPages === 0) {
    fail('no built page uses the corporate navigation');
  }

  // 7. Every homepage product card must reach its product page without scripting.
  const homeDoc = parse(await readFile(new URL('index.html', DIST), 'utf8'));
  let productGrid = null;
  walkNodes(homeDoc, (node) => {
    if (node.tagName === 'div' && getAttr(node, 'id') === 'product-grid') productGrid = node;
  });
  if (!productGrid) {
    fail('index.html has no #product-grid');
  } else {
    const gridControls = [];
    walkNodes(productGrid, (node) => {
      if (node.tagName === 'a' || node.tagName === 'button') gridControls.push(node);
    });
    const exploreControls = gridControls.filter((node) =>
      (getAttr(node, 'class') ?? '').split(/\s+/).includes('explore-product')
    );
    if (exploreControls.length === 0) {
      fail('index.html has no .explore-product controls');
    }
    for (const control of exploreControls) {
      const href = getAttr(control, 'href');
      if (control.tagName !== 'a' || !href) {
        fail(`index.html: .explore-product is a <${control.tagName}> without href and cannot reach the product page without scripting`);
        continue;
      }
      if (!/^\/products\/[^/]+\/$/.test(href)) {
        fail(`index.html: .explore-product href ${href} is not a product page path`);
        continue;
      }
      if (!existsSync(join(DIST_DIR, href, 'index.html'))) {
        fail(`index.html: .explore-product href ${href} has no built page`);
      }
    }
  }

  // 8. The 404 page must not publish a canonical URL that answers with a 404.
  const notFoundDoc = parse(await readFile(new URL('404.html', DIST), 'utf8'));
  const notFoundCanonicals = [];
  const notFoundOgUrls = [];
  let notFoundNoIndex = false;
  walkNodes(notFoundDoc, (node) => {
    if (node.tagName === 'link' && getAttr(node, 'rel') === 'canonical') {
      notFoundCanonicals.push(getAttr(node, 'href'));
    }
    if (node.tagName === 'meta' && getAttr(node, 'property') === 'og:url') {
      notFoundOgUrls.push(getAttr(node, 'content'));
    }
    if (node.tagName === 'meta' && getAttr(node, 'name') === 'robots') {
      notFoundNoIndex = (getAttr(node, 'content') ?? '').includes('noindex');
    }
  });
  if (notFoundCanonicals.length > 0) {
    fail(`404.html publishes a canonical URL that does not resolve: ${JSON.stringify(notFoundCanonicals)}`);
  }
  if (notFoundOgUrls.length > 0) {
    fail(`404.html publishes an og:url that does not resolve: ${JSON.stringify(notFoundOgUrls)}`);
  }
  if (!notFoundNoIndex) {
    fail('404.html is not marked noindex');
  }

  // A page that answers with 200 keeps its sharing URL, so the 404 is the only page
  // that gives one up.
  const docsOgUrls = [];
  walkNodes(parse(await readFile(new URL('docs/index.html', DIST), 'utf8')), (node) => {
    if (node.tagName === 'meta' && getAttr(node, 'property') === 'og:url') {
      docsOgUrls.push(getAttr(node, 'content'));
    }
  });
  if (docsOgUrls.length === 0) {
    fail('docs/index.html no longer publishes an og:url');
  }

  // 9. The Terminal guide must describe the sidebar of the current release.
  const terminalText = allText(parse(await readFile(new URL('docs/terminal-workspace/index.html', DIST), 'utf8')));
  if (terminalText.includes('Local Vault')) {
    fail('docs/terminal-workspace/index.html still describes a Local Vault sidebar, which release 0.6.1 removed');
  }
  if (!terminalText.includes('hosts you pinned')) {
    fail('docs/terminal-workspace/index.html does not describe the current left bar');
  }

  // 10. The content security policy must allow the inline scripts every page relies on.
  let inlineScripts = 0;
  for (const filePath of htmlFiles) {
    const rel = relative(DIST_DIR, filePath);
    const pageDoc = parse(await readFile(filePath, 'utf8'));
    const pageScripts = [];
    walkNodes(pageDoc, (node) => {
      const type = getAttr(node, 'type');
      if (node.tagName === 'script' && !getAttr(node, 'src') && type !== 'application/ld+json' && type !== 'application/json') {
        pageScripts.push(allText(node));
      }
    });
    for (const script of pageScripts) {
      if (!script) continue;
      const hash = createHash('sha256').update(script, 'utf8').digest('base64');
      inlineScripts += 1;
      if (!headers.includes(`'sha256-${hash}'`)) {
        fail(`${rel}: the content security policy does not allow an inline script: ${script.slice(0, 60)}`);
      }
      if (!worker.includes(`'sha256-${hash}'`)) {
        fail(`${rel}: the Pages worker does not allow an inline script: ${script.slice(0, 60)}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`Discovery check failed with ${errors.length} issue(s):`);
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(`Discovery check passed: ${checkedPages} HTML pages verified, ${checkedJsonLd} JSON-LD blocks valid, robots.txt/llms.txt/sitemap/security headers intact.`);
}

await main();
