export function installMermaidFence(md) {
  const defaultFence = md.renderer.rules.fence

  md.renderer.rules.fence = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    const language = String(token.info || '').trim().split(/\s+/, 1)[0].toLowerCase()
    if (language !== 'mermaid') {
      return defaultFence
        ? defaultFence(tokens, idx, options, env, self)
        : self.renderToken(tokens, idx, options)
    }

    const source = md.utils.escapeHtml(token.content.trim())
    return `<div class="mermaid-diagram" data-mermaid-diagram><pre class="mermaid">${source}</pre></div>\n`
  }
}
