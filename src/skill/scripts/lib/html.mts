// Tiny forgiving HTML tree builder for lint rules. Not a spec parser: good enough for prototypes.
// Node: { tag, attrs, children, parent, start, end, openEnd, text? }
// Generated from src/skill/scripts/lib/html.mts in the do-design repo. Do not edit the .mjs.

export interface HtmlNode {
  /** Lower-case tag name, or "#root" for the document. */
  tag: string;
  /** Raw attribute source text, as written in the tag. */
  attrs: string;
  children: HtmlNode[];
  parent: HtmlNode | null;
  /** Offsets into the source: start of the open tag, end of the close tag (or open tag if unclosed). */
  start: number;
  end: number;
  /** Offset just after the open tag: where the contents begin. */
  openEnd: number;
  /** Raw contents of script/style/textarea. */
  text?: string;
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'template']);
const TAG_RE = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>/g;

export function parseHtml(src: string): HtmlNode {
  const root: HtmlNode = { tag: '#root', attrs: '', children: [], parent: null, start: 0, end: src.length, openEnd: 0 };
  let cur = root;
  const lower = src.toLowerCase();
  TAG_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TAG_RE.exec(src))) {
    if (m[0].startsWith('<!--')) continue;
    const [, close, tagRaw = '', attrs = '', selfClose] = m;
    const tag = tagRaw.toLowerCase();
    if (close) {
      let n: HtmlNode | null = cur;
      while (n && n.tag !== tag) n = n.parent;
      if (n && n.parent) { n.end = m.index + m[0].length; cur = n.parent; }
      continue;
    }
    const el: HtmlNode = { tag, attrs, children: [], parent: cur, start: m.index, end: m.index + m[0].length, openEnd: m.index + m[0].length };
    cur.children.push(el);
    if (RAW.has(tag) && tag !== 'template') {
      const stop = lower.indexOf(`</${tag}`, TAG_RE.lastIndex);
      const endIdx = stop < 0 ? src.length : stop;
      el.text = src.slice(TAG_RE.lastIndex, endIdx);
      TAG_RE.lastIndex = endIdx;
      cur = el;
      continue;
    }
    if (!VOID.has(tag) && !selfClose) cur = el;
  }
  return root;
}

export function attr(el: HtmlNode, name: string): string | null {
  const m = el.attrs.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3] ?? null) : null;
}
export const hasAttr = (el: HtmlNode, name: string): boolean => new RegExp(`(?:^|\\s)${name}(?:\\s*=|\\s|$)`, 'i').test(el.attrs);
export const classes = (el: HtmlNode): string[] => (attr(el, 'class') ?? attr(el, 'className') ?? '').split(/\s+/).filter(Boolean);

export function* walk(node: HtmlNode): Generator<HtmlNode> {
  for (const c of node.children) { yield c; yield* walk(c); }
}
export const countDescendants = (node: HtmlNode): number => { let n = 0; for (const _ of walk(node)) n++; return n; };
export const ancestors = function* (node: HtmlNode): Generator<HtmlNode> { for (let p = node.parent; p; p = p.parent) yield p; };
