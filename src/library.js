import MarkdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';

const md = new MarkdownIt({ html: true }).use(anchor);
const fence = md.renderer.rules.fence;
md.renderer.rules.fence = (tokens, i, ...args) => tokens[i].info.trim() === 'mermaid'
  ? '<figure class="flow"><div class="mermaid">' + md.utils.escapeHtml(tokens[i].content) + '</div></figure>'
  : fence(tokens, i, ...args);

const standards = {
  GB_9706_1: 'GB 9706.1 · 医用电气设备基本安全与基本性能',
  YYT_0664: 'YY/T 0664 · 医疗器械软件生存周期过程',
  YYT_1833: 'YY/T 1833 · 人工智能医疗器械通用要求',
};
export const groups = [
  ['Machine learning', '机器学习'],
  ['Software engineering', '软件工程'],
  ['Medical standards', '医疗标准'],
  ['About George', '关于我'],
];
const sources = import.meta.glob(['../docs/index.md','../docs/about/**/*.md','../docs/mk/results/docs/*.md','../docs/mk/study_records/**/*.md'],
  { eager: true, query: '?raw', import: 'default' });

// A vocabulary chapter can contain several subtables, e.g. the AI standard.
function chapterBlocks(tokens) {
  const blocks = [];
  const render = slice => blocks.push({ html: md.renderer.render(slice, md.options, {}) });
  let start = 0;
  for (let i = 0; i < tokens.length; i++) {
    const heading = tokens[i];
    if (heading.type !== 'heading_open' || heading.tag !== 'h2') continue;
    const title = tokens[i+1].content;
    if (!['术语', '简称'].includes(title)) continue;
    render(tokens.slice(start, i));
    const entries = [];
    let category = '';
    let cells = [];
    let j = i + 3;
    for (; j < tokens.length; j++) {
      const token = tokens[j];
      if (token.type === 'heading_open') {
        if (token.tag === 'h2') break;
        category = tokens[j+1].content;
      }
      if (token.type === 'tr_open') cells = [];
      if (token.type === 'td_open') cells.push(tokens[j+1].content.replaceAll('**', ''));
      if (token.type === 'tr_close' && cells.length) {
        const [abbr, zh, en, explanation] = cells.length === 2 ? ['', ...cells] : cells;
        entries.push({ abbr, zh, en, explanation, category });
      }
    }
    blocks.push({ book: { entries, title, id: heading.attrGet('id') } });
    start = j;
    i = j - 1;
  }
  render(tokens.slice(start));
  return blocks;
}

export const articles = Object.entries(sources).map(([path, source]) => {
  const file = path.slice('../docs/'.length);
  const slug = file === 'index.md' ? 'about/profile' : file.replace(/(\/index)?\.md$/, '');
  const standard = standards[slug.split('/').pop()];
  const group = standard ? 2 : slug.startsWith('about') ? 3 : slug.startsWith('mk/results') ? 0 : 1;
  const title = standard ?? source.match(/^# (.+)/m)?.[1] ?? slug.split('/').pop();
  const body = standard ? source : source.replace(/^# .+\r?\n/, '');
  const tokens = md.parse(body, {});
  const toc = [];
  for (const [i, token] of tokens.entries()) {
    if (token.type === 'heading_open' && token.tag === (standard ? 'h1' : 'h2')) {
      toc.push({ id: token.attrGet('id'), title: tokens[i+1].content.replaceAll('*','') });
    }
    if (standard && token.type.startsWith('heading_')) token.tag = 'h' + Math.min(6, Number(token.tag[1])+1);
    for (const child of token.children ?? []) {
      const attr = child.type === 'image' ? 'src' : 'href';
      const link = child.attrGet(attr);
      if (!link || /^(?:[a-z]+:|#|\/)/i.test(link)) continue;
      const url = new URL(link, 'https://chizhiga.github.io/' + file);
      child.attrSet(attr, url.pathname.replace(/(\/index)?\.md$/, '/') + url.search + url.hash);
    }
  }
  return { slug, href: '/' + slug + '/', group, title, toc, source,
    blocks: standard ? chapterBlocks(tokens) : [{ html: md.renderer.render(tokens, md.options, {}) }] };
}).sort((a,b) => a.group - b.group || a.slug.localeCompare(b.slug));
