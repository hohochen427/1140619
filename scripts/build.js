#!/usr/bin/env node
// 讀取 content/ + design/tokens.json + templates/，產生 dist/ 靜態頁面。
// 零依賴，純 Node.js 內建模組。用法：node scripts/build.js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from './lib/frontmatter.js';
import { markdownToHtml } from './lib/markdown.js';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CONTENT_DIR = path.join(ROOT, 'content');
const DESIGN_DIR = path.join(ROOT, 'design');
const TEMPLATES_DIR = path.join(ROOT, 'templates');
const DIST_DIR = path.join(ROOT, 'dist');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function slugFromFilename(filename) {
  return filename.replace(/^\d+-/, '').replace(/\.md$/, '');
}

function loadContent() {
  const categories = readJson(path.join(CONTENT_DIR, 'categories.json'))
    .sort((a, b) => a.order - b.order);

  for (const category of categories) {
    const dir = path.join(CONTENT_DIR, category.slug);
    const articles = [];
    if (fs.existsSync(dir)) {
      for (const filename of fs.readdirSync(dir).sort()) {
        if (!filename.endsWith('.md')) continue;
        const raw = fs.readFileSync(path.join(dir, filename), 'utf8');
        let parsed;
        try {
          parsed = parseFrontmatter(raw);
        } catch (err) {
          throw new Error(`${category.slug}/${filename}: ${err.message}`);
        }
        const { data, body } = parsed;
        for (const field of ['title', 'category', 'order', 'updated']) {
          if (data[field] === undefined || data[field] === '') {
            throw new Error(`${category.slug}/${filename}: frontmatter 缺少必要欄位「${field}」`);
          }
        }
        articles.push({
          slug: slugFromFilename(filename),
          title: data.title,
          order: data.order,
          updated: data.updated,
          tags: data.tags || [],
          html: markdownToHtml(body),
        });
      }
      articles.sort((a, b) => a.order - b.order);
    }
    category.articles = articles;
  }
  return categories;
}

function buildStylesheet(tokens) {
  const template = fs.readFileSync(path.join(TEMPLATES_DIR, 'style.css.template'), 'utf8');
  const map = {
    TOKEN_COLOR_PRIMARY: tokens.color.primary,
    TOKEN_COLOR_PRIMARY_DARK: tokens.color.primaryDark,
    TOKEN_COLOR_TEXT: tokens.color.text,
    TOKEN_COLOR_TEXT_MUTED: tokens.color.textMuted,
    TOKEN_COLOR_BG: tokens.color.bg,
    TOKEN_COLOR_BG_ALT: tokens.color.bgAlt,
    TOKEN_COLOR_BORDER: tokens.color.border,
    TOKEN_COLOR_ACCENT: tokens.color.accent,
    TOKEN_FONT_FAMILY: tokens.font.family,
    TOKEN_FONT_SIZE_BASE: tokens.font.sizeBase,
    TOKEN_FONT_SIZE_H1: tokens.font.sizeH1,
    TOKEN_FONT_SIZE_H2: tokens.font.sizeH2,
    TOKEN_FONT_SIZE_H3: tokens.font.sizeH3,
    TOKEN_FONT_SIZE_SMALL: tokens.font.sizeSmall,
    TOKEN_LINE_HEIGHT: tokens.font.lineHeight,
    TOKEN_MAX_WIDTH: tokens.layout.maxWidth,
    TOKEN_SIDEBAR_WIDTH: tokens.layout.sidebarWidth,
    TOKEN_SPACING_UNIT: tokens.layout.spacingUnit,
    TOKEN_RADIUS: tokens.layout.radius,
    TOKEN_BREAKPOINT_MOBILE: tokens.layout.breakpointMobile,
  };
  return applyTemplate(template, map);
}

function applyTemplate(template, map) {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    if (!(key in map)) return match;
    return map[key];
  });
}

function renderSidebar(categories, activeCategorySlug, activeArticleSlug, assetPrefix) {
  let html = '';
  for (const category of categories) {
    html += `<h2>${category.name}</h2><ul>`;
    for (const article of category.articles) {
      const isActive = category.slug === activeCategorySlug && article.slug === activeArticleSlug;
      const href = `${assetPrefix}${category.slug}/${article.slug}.html`;
      html += `<li><a href="${href}"${isActive ? ' class="active"' : ''}>${article.title}</a></li>`;
    }
    html += '</ul>';
  }
  return html;
}

function renderBreadcrumb(parts) {
  return parts
    .map((part, idx) =>
      idx === parts.length - 1 || !part.href
        ? `<span>${part.label}</span>`
        : `<a href="${part.href}">${part.label}</a>`
    )
    .join(' / ');
}

function writeFile(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function main() {
  const tokens = readJson(path.join(DESIGN_DIR, 'tokens.json'));
  const categories = loadContent();
  const pageTemplate = fs.readFileSync(path.join(TEMPLATES_DIR, 'page.html'), 'utf8');
  const year = new Date().getFullYear();
  const siteName = tokens.site.name;

  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  writeFile(path.join(DIST_DIR, 'style.css'), buildStylesheet(tokens));

  // 首頁：分類總覽
  {
    const cards = categories
      .map(
        (c) =>
          `<a class="card" href="${c.slug}/index.html"><h3>${c.name}</h3><p class="muted">${c.articles.length} 篇文章</p></a>`
      )
      .join('');
    const main = `<h1>常見問題分類</h1><ul class="card-list">${cards}</ul>`;
    const html = applyTemplate(pageTemplate, {
      PAGE_TITLE: '首頁',
      SITE_NAME: siteName,
      ASSET_PREFIX: '',
      BREADCRUMB: renderBreadcrumb([{ label: '首頁' }]),
      SIDEBAR: renderSidebar(categories, null, null, ''),
      MAIN: main,
      YEAR: year,
    });
    writeFile(path.join(DIST_DIR, 'index.html'), html);
  }

  // 分類頁 + 文章頁
  for (const category of categories) {
    const cards = category.articles
      .map((a) => `<a class="card" href="${a.slug}.html"><h3>${a.title}</h3></a>`)
      .join('');
    const main = `<h1>${category.name}</h1><ul class="card-list">${cards}</ul>`;
    const html = applyTemplate(pageTemplate, {
      PAGE_TITLE: category.name,
      SITE_NAME: siteName,
      ASSET_PREFIX: '../',
      BREADCRUMB: renderBreadcrumb([
        { label: '首頁', href: '../index.html' },
        { label: category.name },
      ]),
      SIDEBAR: renderSidebar(categories, category.slug, null, '../'),
      MAIN: main,
      YEAR: year,
    });
    writeFile(path.join(DIST_DIR, category.slug, 'index.html'), html);

    for (const article of category.articles) {
      const related = category.articles.filter((a) => a.slug !== article.slug);
      const relatedHtml = related.length
        ? `<div class="related"><h2>同分類其他文章</h2><ul>${related
            .map((a) => `<li><a href="${a.slug}.html">${a.title}</a></li>`)
            .join('')}</ul></div>`
        : '';
      const main = `<h1>${article.title}</h1><p class="updated">最後更新：${article.updated}</p>${article.html}${relatedHtml}`;
      const articleHtml = applyTemplate(pageTemplate, {
        PAGE_TITLE: article.title,
        SITE_NAME: siteName,
        ASSET_PREFIX: '../',
        BREADCRUMB: renderBreadcrumb([
          { label: '首頁', href: '../index.html' },
          { label: category.name, href: 'index.html' },
          { label: article.title },
        ]),
        SIDEBAR: renderSidebar(categories, category.slug, article.slug, '../'),
        MAIN: main,
        YEAR: year,
      });
      writeFile(path.join(DIST_DIR, category.slug, `${article.slug}.html`), articleHtml);
    }
  }

  const totalArticles = categories.reduce((sum, c) => sum + c.articles.length, 0);
  console.log(`已產生 ${categories.length} 個分類、共 ${totalArticles} 篇文章 -> dist/`);
}

main();
