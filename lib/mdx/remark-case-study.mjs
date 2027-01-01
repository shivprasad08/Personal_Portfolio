// Turns GitHub-style markdown into the components of the case study pages, while the site is built:
//
//   ```py file=src/a.py#L10-L20 mark=3,5-6    highlighted code whose header links to those lines
//   ```mermaid alt="What it shows"            an SVG drawing
//   > [!NOTE]                                 a callout
//   [text](src:path#L1), (pr:12), (commit:sha), (issue:3)    links into the page's repository
//
// Every page starts with `export const source = { repo: "...", commit: "..." }`. This adds the exports `outline`
// (its headings) and `minutes` (its reading time).

import { renderMermaidSVG } from "beautiful-mermaid";
import { codeToHtml } from "shiki";

const OWNER = "shivprasad08";
const WORDS_PER_MINUTE = 200;
const MAX_CODE_LINES = 15;
const THEME = "github-dark-default";

/** @param {any} node @param {(node: any, parent: any, index: number) => void} visit */
function walk(node, visit, parent = null, index = 0) {
  visit(node, parent, index);
  node.children?.forEach((child, i) => walk(child, visit, node, i));
}

const textOf = (node) => node.value ?? node.children?.map(textOf).join("") ?? "";

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

/** A component with plain values as props. They are expressions, as JSX would change line breaks in strings. */
const element = (name, props, children = []) => ({
  type: "mdxJsxFlowElement",
  name,
  attributes: Object.entries(props)
    .filter(([, value]) => value !== undefined)
    .map(([prop, value]) => ({
      type: "mdxJsxAttribute",
      name: prop,
      value: {
        type: "mdxJsxAttributeValueExpression",
        value: JSON.stringify(value),
        data: { estree: program([{ type: "ExpressionStatement", expression: { type: "Literal", value } }]) },
      },
    })),
  children,
});

const program = (body) => ({ type: "Program", sourceType: "module", comments: [], body });

const exportConst = (name, value) => ({
  type: "mdxjsEsm",
  value: "",
  data: {
    estree: program([
      {
        type: "ExportNamedDeclaration",
        specifiers: [],
        attributes: [],
        source: null,
        declaration: {
          type: "VariableDeclaration",
          kind: "const",
          declarations: [
            { type: "VariableDeclarator", id: { type: "Identifier", name }, init: { type: "Literal", value } },
          ],
        },
      },
    ]),
  },
});

/** Reads `file=a.py#L1-L2 mark=3,5-6 alt="Some text"`. */
const parseMeta = (meta) =>
  Object.fromEntries([...(meta ?? "").matchAll(/(\w+)=(?:"([^"]*)"|(\S+))/g)].map((m) => [m[1], m[2] ?? m[3]]));

const parseLines = (lines) =>
  new Set(
    (lines ?? "").split(",").flatMap((part) => {
      const [from, to = from] = part.split("-").map(Number);
      return part ? Array.from({ length: to - from + 1 }, (_, i) => from + i) : [];
    })
  );

async function codeBlock({ lang, meta, value }, sourceUrl) {
  const { file, mark } = parseMeta(meta);
  if (value.split("\n").length > MAX_CODE_LINES) throw new Error(`Code over ${MAX_CODE_LINES} lines: ${meta}`);
  const marked = parseLines(mark);
  const html = await codeToHtml(value, {
    lang: lang ?? "text",
    theme: THEME,
    transformers: [
      {
        line(node, line) {
          if (marked.has(line)) this.addClassToHast(node, "marked");
        },
      },
    ],
  });
  return element("CodeBlock", { html, file: file?.split("#")[0], href: file && sourceUrl(file) });
}

let diagrams = 0;

/** Mermaid as SVG, with the colours and shapes of the illustration style in DESIGN.md. */
function diagram({ meta, value }) {
  const { alt } = parseMeta(meta);
  if (!alt) throw new Error("A mermaid block needs alt text");
  const id = `diagram-${++diagrams}`;
  const svg = renderMermaidSVG(value, { padding: 2, nodeSpacing: 24, layerSpacing: 40 })
    .replace(/<style>[\s\S]*?<\/style>/, "") // imports a web font; components/case-study/Diagram.tsx styles it
    .replace(/ style="[^"]*"/, ` role="img" aria-label="${alt.replaceAll("&", "&amp;").replaceAll('"', "&quot;")}"`)
    .replaceAll("arrowhead", `${id}-arrow`)
    .replaceAll('rx="0" ry="0"', 'rx="6" ry="6"')
    .replace(/(\d+\.\d\d)\d+/g, "$1");
  const width = Math.ceil(Number(svg.match(/width="([\d.]+)"/)[1]));
  return element("Diagram", { svg, width });
}

const CALLOUT = /^\[!(NOTE|IMPORTANT)\]\s*/;

function callout(quote) {
  const first = quote.children[0]?.children?.[0];
  const kind = first?.type === "text" && first.value.match(CALLOUT)?.[1];
  if (!kind) return null;
  first.value = first.value.replace(CALLOUT, "");
  return element("Callout", { kind: kind.toLowerCase() }, quote.children);
}

export default function remarkCaseStudy() {
  return async (tree) => {
    const source = tree.children.find((node) => node.type === "mdxjsEsm" && node.value.includes("const source"))?.value;
    const [, repo, commit] = source?.match(/repo: "([^"]+)", commit: "([0-9a-f]{40})"/) ?? [];
    if (!repo) throw new Error("Missing `export const source = { repo, commit }`");
    const repoUrl = `https://github.com/${OWNER}/${repo}`;
    const sourceUrl = (path) => `${repoUrl}/blob/${commit}/${path}`;
    const links = {
      src: sourceUrl,
      pr: (number) => `${repoUrl}/pull/${number}`,
      commit: (sha) => `${repoUrl}/commit/${sha}`,
    };

    const outline = [];
    const replacements = [];
    let words = 0;

    walk(tree, (node, parent, index) => {
      if (node.type === "text" || node.type === "inlineCode") words += node.value.split(/\s+/).filter(Boolean).length;
      if (node.type === "link") {
        const [, kind, target] = node.url.match(/^(src|pr|commit):(.+)$/) ?? [];
        if (kind) node.url = links[kind](target);
      }
      if (node.type === "heading" && node.depth <= 3) {
        const text = textOf(node);
        const id = slugify(text);
        node.data = { hProperties: { id } };
        outline.push({ id, text, depth: node.depth });
      }
      if (node.type === "code") {
        const build = node.lang === "mermaid" ? diagram(node) : codeBlock(node, sourceUrl);
        replacements.push(Promise.resolve(build).then((next) => (parent.children[index] = next)));
      }
      if (node.type === "blockquote") {
        const next = callout(node);
        if (next) parent.children[index] = next;
      }
    });
    await Promise.all(replacements);

    const ids = outline.map(({ id }) => id);
    if (new Set(ids).size !== ids.length) throw new Error(`Two headings with the same id: ${ids.join(", ")}`);
    tree.children.unshift(
      exportConst("outline", JSON.stringify(outline)),
      exportConst("minutes", Math.max(1, Math.round(words / WORDS_PER_MINUTE)))
    );
  };
}
