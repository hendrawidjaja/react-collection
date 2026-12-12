/**
 * Allowlist HTML sanitizer for user-authored rich text (contentEditable
 * editors, CMS fields) that is later rendered with `dangerouslySetInnerHTML`.
 *
 * Unknown tags are unwrapped (their text is kept), unknown attributes are
 * dropped, `script`/`style`/`iframe`… are removed with their content, and only
 * http(s), mailto, tel, relative and anchor links survive. Plain text (no
 * markup) is escaped and turned into paragraphs instead.
 *
 * Regex-based and dependency-free: good for a known, small tag set. For
 * arbitrary third-party HTML prefer DOMPurify.
 */
const DEFAULT_ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "a",
  "mark",
  "code",
  "span",
  "h1",
  "h2",
  "h3",
  "h4",
] as const;

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(["href", "target", "rel"]),
};

const VOID_TAGS = new Set(["br"]);

/** Escape text so it can be embedded in HTML safely. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Only http(s), mailto, tel, relative (`/x`) and anchor (`#x`) links are safe. */
export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return true;
  return /^(#|\/(?!\/))/i.test(trimmed);
}

/** True when the string contains no HTML markup at all. */
export function isPlainText(value: string): boolean {
  return !/<\/?[a-z][\s\S]*?>/i.test(value);
}

/** Turn plain text into `<p>` paragraphs (blank line) and `<br>` (single newline), escaped. */
export function plainTextToHtml(value: string): string {
  if (!value) return "";
  return value
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/** Strip an HTML string down to the allowlist. Tolerant of malformed markup. */
export function sanitizeRichText(
  input: unknown,
  allowedTags: readonly string[] = DEFAULT_ALLOWED_TAGS,
): string {
  if (typeof input !== "string") return "";
  let html = input;
  if (!html.trim()) return "";
  if (isPlainText(html)) return plainTextToHtml(html);

  const allowed = new Set(allowedTags);

  html = html.replace(
    /<(script|style|iframe|object|embed|svg|math|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
    "",
  );
  html = html.replace(
    /<\/?(script|style|iframe|object|embed|svg|math|template|noscript|link|meta|base)\b[^>]*>/gi,
    "",
  );
  html = html.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  html = html.replace(/\sstyle\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  const stack: string[] = [];
  const output: string[] = [];
  const tagRe = /<\/?([a-z][a-z0-9]*)((?:\s[^>]*)?)\/?\s*>/gi;
  let cursor = 0;

  for (let match = tagRe.exec(html); match !== null; match = tagRe.exec(html)) {
    output.push(html.slice(cursor, match.index));
    cursor = tagRe.lastIndex;

    const raw = match[0];
    const tag = (match[1] ?? "").toLowerCase();
    const isClosing = raw.startsWith("</");
    const selfClosing = /\/>$/.test(raw) || VOID_TAGS.has(tag);

    if (!allowed.has(tag)) continue;

    if (isClosing) {
      const open = stack.lastIndexOf(tag);
      if (open !== -1) {
        for (let i = stack.length - 1; i >= open; i -= 1) output.push(`</${stack[i]}>`);
        stack.length = open;
      }
      continue;
    }

    const allowedAttrs = ALLOWED_ATTRS[tag];
    let attrs = "";
    if (allowedAttrs && match[2]) {
      const attrRe = /([a-z-]+)\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+)/gi;
      for (let attr = attrRe.exec(match[2]); attr !== null; attr = attrRe.exec(match[2])) {
        const name = (attr[1] ?? "").toLowerCase();
        if (!allowedAttrs.has(name)) continue;
        const value = (attr[2] ?? "").replace(/^["']|["']$/g, "");
        if (name === "href") {
          if (isSafeUrl(value)) attrs += ` href="${escapeHtml(value)}"`;
        } else if (name === "rel") {
          attrs += ` rel="${escapeHtml(value)}"`;
        } else if (name === "target" && /^_(blank|self|parent|top)$/i.test(value)) {
          attrs += ` target="${escapeHtml(value)}"`;
        }
      }
      if (attrs.includes('target="_blank"') && !attrs.includes("rel=")) {
        attrs += ' rel="noopener noreferrer"';
      }
    }

    output.push(`<${tag}${attrs}>`);
    if (!selfClosing) stack.push(tag);
  }

  output.push(html.slice(cursor));
  for (let i = stack.length - 1; i >= 0; i -= 1) output.push(`</${stack[i]}>`);

  return output
    .join("")
    .replace(/<(p|li|ul|ol)>\s*<\/\1>/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Safe HTML for rendering: plain text becomes paragraphs, markup is sanitized. */
export function toRenderableHtml(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) return "";
  return isPlainText(value) ? plainTextToHtml(value) : sanitizeRichText(value);
}

/** True when the value carries actual markup worth rendering as rich text. */
export function hasRichText(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0 && !isPlainText(value);
}
