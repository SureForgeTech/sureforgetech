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

  if (errors.length > 0) {
    console.error(`Discovery check failed with ${errors.length} issue(s):`);
    for (const err of errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(`Discovery check passed: ${checkedPages} HTML pages verified, ${checkedJsonLd} JSON-LD blocks valid, robots.txt/llms.txt/sitemap/security headers intact.`);
}

await main();
