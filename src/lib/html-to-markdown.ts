/**
 * Converts rich HTML (e.g. copied from ChatGPT, docs, or web pages)
 * into clean Markdown suitable for MarkdownReader.
 */
export function htmlToMarkdown(html: string): string {
  if (typeof window === 'undefined' || !html.trim()) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')

  const isImageUrl = (url: string) =>
    /images\.openai\.com|\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(url)

  const inlineChildren = (el: Node): string => {
    let out = ''
    el.childNodes.forEach((child) => {
      out += convertInline(child)
    })
    return out
  }

  const convertInline = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return (node.textContent ?? '').replace(/\u00a0/g, ' ')
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return ''
    const el = node as HTMLElement
    const tag = el.tagName.toLowerCase()

    if (tag === 'br') return '\n'
    if (tag === 'img') {
      const src = el.getAttribute('src')?.trim() ?? ''
      if (!src) return ''
      const alt = (el.getAttribute('alt') ?? 'image').replace(/[\[\]]/g, '').trim()
      return `\n\n![${alt}](${src})\n\n`
    }
    if (tag === 'code') {
      if (el.parentElement?.tagName.toLowerCase() === 'pre') {
        return el.textContent ?? ''
      }
      const txt = (el.textContent ?? '').replace(/`/g, '')
      return txt ? `\`${txt}\`` : ''
    }
    if (tag === 'strong' || tag === 'b') {
      const inner = inlineChildren(el).trim()
      return inner ? `**${inner}**` : ''
    }
    if (tag === 'em' || tag === 'i') {
      const inner = inlineChildren(el).trim()
      return inner ? `*${inner}*` : ''
    }
    if (tag === 'a') {
      const imgs = el.querySelectorAll('img')
      if (imgs.length > 0) {
        let imgMd = ''
        imgs.forEach((im) => {
          imgMd += convertInline(im)
        })
        const caption = el.textContent?.replace(/\s+/g, ' ').trim() ?? ''
        const href = el.getAttribute('href')?.trim() ?? ''
        if (caption && href) {
          return `${imgMd}[${caption}](${href})\n\n`
        }
        return imgMd
      }
      const href = el.getAttribute('href')?.trim() ?? ''
      const text = inlineChildren(el).replace(/\s+/g, ' ').trim()
      if (!href) return text
      if (isImageUrl(href)) {
        return `\n\n![${text || 'image'}](${href})\n\n`
      }
      return `[${text || href}](${href})`
    }
    if (tag === 'button') {
      const imgs = el.querySelectorAll('img')
      if (imgs.length === 0) return ''
      let imgMd = ''
      imgs.forEach((im) => {
        imgMd += convertInline(im)
      })
      return imgMd
    }
    return inlineChildren(el)
  }

  const convertTable = (table: HTMLElement): string => {
    const rows: string[][] = []
    table.querySelectorAll('tr').forEach((tr) => {
      const cells: string[] = []
      tr.querySelectorAll('th, td').forEach((cell) => {
        cells.push(inlineChildren(cell).replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|'))
      })
      if (cells.length > 0) rows.push(cells)
    })
    if (rows.length === 0) return ''
    const colCount = Math.max(...rows.map((r) => r.length))
    const norm = rows.map((r) => {
      const copy = [...r]
      while (copy.length < colCount) copy.push('')
      return copy
    })
    const header = `| ${norm[0].join(' | ')} |`
    const divider = `| ${Array(colCount).fill(':---').join(' | ')} |`
    const body = norm.slice(1).map((r) => `| ${r.join(' | ')} |`)
    return `\n\n${[header, divider, ...body].join('\n')}\n\n`
  }

  const convertList = (listEl: HTMLElement, ordered: boolean, depth = 0): string => {
    const lines: string[] = []
    const indent = '  '.repeat(depth)
    let idx = 1
    Array.from(listEl.children).forEach((li) => {
      if (li.tagName.toLowerCase() !== 'li') return
      const parts: string[] = []
      const nested: string[] = []
      li.childNodes.forEach((child) => {
        if (child.nodeType === Node.ELEMENT_NODE) {
          const cTag = (child as HTMLElement).tagName.toLowerCase()
          if (cTag === 'ul') {
            nested.push(convertList(child as HTMLElement, false, depth + 1))
            return
          }
          if (cTag === 'ol') {
            nested.push(convertList(child as HTMLElement, true, depth + 1))
            return
          }
        }
        parts.push(convertInline(child))
      })
      const lineText = parts.join('').replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim()
      if (lineText) {
        lines.push(`${indent}${ordered ? `${idx++}.` : '-'} ${lineText}`)
      }
      nested.forEach((n) => {
        if (n.trim()) lines.push(n.trimEnd())
      })
    })
    return depth === 0 ? `\n\n${lines.join('\n')}\n\n` : `${lines.join('\n')}\n`
  }

  const convertBlock = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return (node.textContent ?? '').replace(/\u00a0/g, ' ')
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return ''
    const el = node as HTMLElement
    const tag = el.tagName.toLowerCase()

    if (tag === 'script' || tag === 'style' || tag === 'svg') return ''
    if (tag === 'button') {
      const imgs = el.querySelectorAll('img')
      if (imgs.length === 0) return ''
      let imgMd = ''
      imgs.forEach((im) => {
        imgMd += convertInline(im)
      })
      return imgMd
    }
    if (tag === 'figure') {
      const im = el.querySelector('img')
      if (im) {
        const src = im.getAttribute('src')?.trim() ?? ''
        if (src) {
          const cap =
            el.querySelector('figcaption')?.textContent?.replace(/\s+/g, ' ').trim() ||
            im.getAttribute('alt')?.replace(/[\[\]]/g, '').trim() ||
            'image'
          return `\n\n![${cap}](${src})\n\n`
        }
      }
    }
    if (tag === 'hr') return '\n\n---\n\n'
    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
      const level = '#'.repeat(Number(tag[1]))
      const text = inlineChildren(el).replace(/\s+/g, ' ').trim()
      return text ? `\n\n${level} ${text}\n\n` : ''
    }
    if (tag === 'pre') {
      const codeEl = el.querySelector('code')
      const cls = codeEl?.className ?? el.className ?? ''
      const langMatch = cls.match(/language-([a-z0-9_-]+)/i)
      const lang = langMatch ? langMatch[1].toLowerCase() : 'text'
      const raw = (codeEl ? codeEl.textContent : el.textContent) ?? ''
      return `\n\n\`\`\`${lang}\n${raw.replace(/\n$/, '')}\n\`\`\`\n\n`
    }
    if (tag === 'blockquote') {
      const inner = Array.from(el.childNodes)
        .map(convertBlock)
        .join('')
        .trim()
        .split('\n')
        .map((l) => `> ${l}`)
        .join('\n')
      return inner ? `\n\n${inner}\n\n` : ''
    }
    if (tag === 'table') return convertTable(el)
    if (tag === 'ul') return convertList(el, false, 0)
    if (tag === 'ol') return convertList(el, true, 0)
    if (tag === 'p') {
      const text = inlineChildren(el).trim()
      return text ? `\n\n${text}\n\n` : ''
    }
    if (tag === 'img') {
      return convertInline(el)
    }

    // Generic container (div, section, article, etc.)
    let out = ''
    el.childNodes.forEach((child) => {
      out += convertBlock(child)
    })
    return out
  }

  let md = ''
  doc.body.childNodes.forEach((child) => {
    md += convertBlock(child)
  })

  return md
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
