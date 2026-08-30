// 極簡 frontmatter 解析器：只支援 `key: value` 純量欄位，足夠應付本專案的
// title / category / order / updated / tags 這類簡單需求，故意不引入 js-yaml。
export function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error('缺少 frontmatter（檔案需以 --- 開頭包住 title/category/order/updated/tags）');
  }
  const [, rawFrontmatter, body] = match;
  const data = {};
  for (const line of rawFrontmatter.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (key === 'tags') {
      data[key] = value.split(',').map((t) => t.trim()).filter(Boolean);
    } else if (key === 'order') {
      data[key] = Number(value);
    } else {
      data[key] = value;
    }
  }
  return { data, body: body.trim() };
}
