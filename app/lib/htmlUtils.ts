// app/lib/htmlUtils.ts
// Safe HTML sanitization, conversion and export utilities.
// All functions are SSR-safe (guard typeof document).

// ─── Bug fix #9: htmlToPlainText used div.innerText which collapses
//     multiple newlines and fails in SSR. Now uses textContent + manual
//     block-boundary newline insertion for correct line counting.

/**
 * Strips all HTML tags returning plain text, preserving line breaks.
 * Block elements (<p>, <div>, <br>) become newlines.
 * SSR-safe.
 */
export function htmlToPlainText(html: string): string {
  if (!html) return ''

  if (typeof document === 'undefined') {
    // SSR: naive but correct for our controlled HTML structure
    return html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<\/div>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/\n{3,}/g, '\n\n')  // collapse excessive blank lines
      .trim()
  }

  // Client: use a temporary element to walk the DOM properly
  const div = document.createElement('div')
  div.innerHTML = html

  function walk(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || ''
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return ''
    const el = node as HTMLElement
    const tag = el.tagName.toLowerCase()
    const children = Array.from(el.childNodes).map(walk).join('')
    if (tag === 'br') return '\n'
    if (['p', 'div', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) {
      return children + '\n'
    }
    return children
  }

  return Array.from(div.childNodes)
    .map(walk)
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * Converts plain text to safe HTML paragraphs.
 * Each newline → separate <p>. Empty lines → <p><br></p>.
 */
export function plainTextToHtml(text: string): string {
  if (!text) return '<p><br></p>'
  return text
    .split('\n')
    .map(line => `<p>${escapeHtml(line) || '<br>'}</p>`)
    .join('')
}

/**
 * Sanitizes arbitrary pasted HTML, allowing only:
 *   - Block wrappers: <p> (with optional color style)
 *   - Inline color: <span style="color:#hex">
 *   - Line breaks: <br>
 * Strips all scripts, event handlers, class/id, external resources.
 * SSR-safe (returns escaped plain text on server).
 */
export function sanitizePastedHtml(html: string): string {
  if (typeof document === 'undefined') return escapeHtml(html)

  const parser = new DOMParser()
  const doc    = parser.parseFromString(html, 'text/html')

  function processNode(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeHtml(node.textContent || '')
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return ''

    const el       = node as Element
    const tag      = el.tagName.toLowerCase()
    const children = Array.from(el.childNodes).map(processNode).join('')

    if (['p', 'div', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'pre'].includes(tag)) {
      const color = extractColor(el)
      const style = color ? ` style="color:${color}"` : ''
      return `<p${style}>${children || '<br>'}</p>`
    }

    if (tag === 'br') return '<br>'

    if (['span', 'b', 'strong', 'em', 'i', 'u', 's', 'mark', 'font', 'a'].includes(tag)) {
      const color = extractColor(el)
      if (color) return `<span style="color:${color}">${children}</span>`
      return children
    }

    return children
  }

  const result = Array.from(doc.body.childNodes).map(processNode).join('')
  return result.includes('<p') ? result : `<p>${result || '<br>'}</p>`
}

/**
 * Extracts a valid color from an element's style or color attribute.
 * Returns null if no valid color is found.
 */
export function extractColor(el: Element): string | null {
  const styleColor = (el as HTMLElement).style?.color
  if (styleColor) {
    const n = normalizeColor(styleColor)
    if (n) return n
  }
  const attrColor = el.getAttribute('color')
  if (attrColor) {
    const n = normalizeColor(attrColor)
    if (n) return n
  }
  return null
}

/**
 * Validates and normalizes a CSS color string.
 * Accepts: #rgb, #rrggbb, rgb(...), rgba(...)
 * Returns normalized hex string or null if invalid.
 */
export function normalizeColor(color: string): string | null {
  if (!color) return null
  const t = color.trim().toLowerCase()
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(t)) return t
  if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(\s*,\s*[\d.]+)?\s*\)$/.test(t)) {
    return rgbToHex(t) || t
  }
  return null
}

/**
 * Converts an rgb(r,g,b) string to #rrggbb hex.
 */
export function rgbToHex(rgb: string): string | null {
  const m = rgb.match(/\d+/g)
  if (!m || m.length < 3) return null
  const [r, g, b] = m.map(Number)
  if ([r, g, b].some(v => v < 0 || v > 255)) return null
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

/**
 * Escapes HTML special characters (XSS prevention).
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Wraps editor innerHTML in a complete standalone HTML document.
 * Embeds current theme CSS variables so colors render correctly
 * outside the app (export HTML, share, archive).
 *
 * Bug fix #10: print @media previously reset color to #000, hiding all
 * colored text. Now preserves inline colors in print via print-color-adjust.
 */
export function wrapInHtmlDocument(innerHtml: string, title: string): string {
  let cssVars = ''
  if (typeof document !== 'undefined') {
    const root     = getComputedStyle(document.documentElement)
    const varNames = [
      '--nx-bg', '--nx-panel', '--nx-panel2', '--nx-text', '--nx-muted',
      '--nx-line', '--nx-glow', '--nx-accent', '--nx-selection',
      '--nx-c1', '--nx-c2', '--nx-c3', '--nx-c4', '--nx-c5',
    ]
    cssVars = varNames
      .map(v => `  ${v}: ${root.getPropertyValue(v).trim()};`)
      .join('\n')
  }

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <style>
    :root {
${cssVars}
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--nx-bg, #07101d);
      color: var(--nx-text, #e8f1ff);
      font-family: 'JetBrains Mono', Consolas, 'Courier New', monospace;
      font-size: 13px;
      line-height: 1.65;
      padding: 32px;
    }
    .nx-content p {
      min-height: 1.65em;
      margin: 0;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .nx-content span[style*="color"] {
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    @media print {
      /* Bug fix #10: do NOT reset color globally — preserve inline colors */
      body { background: #fff; }
      .nx-content { color: #000; }
      /* Inline color spans override the above */
      .nx-content [style*="color"] {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  </style>
</head>
<body>
  <div class="nx-content">${innerHtml}</div>
</body>
</html>`
}

/**
 * Counts lines, words, and characters from HTML or plain content.
 * Bug fix #11 (from fileUtils): stats previously showed HTML tag
 * characters in the count. Now strips tags first.
 */
export function computeStatsFromHtml(htmlOrPlain: string): {
  lines: number
  words: number
  chars: number
} {
  const plain = htmlOrPlain.includes('<') ? htmlToPlainText(htmlOrPlain) : htmlOrPlain
  const lines = Math.max(1, plain.split('\n').length)
  const words = (plain.trim().match(/\S+/g) || []).length
  const chars = plain.length
  return { lines, words, chars }
}
