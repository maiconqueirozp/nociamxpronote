// app/components/Editor.tsx
'use client'
import { useRef, useEffect, useCallback, useMemo } from 'react'
import { useAppStore } from '@/app/store/useAppStore'
import { sanitizePastedHtml, plainTextToHtml } from '@/app/lib/htmlUtils'

// ── Rainbow palette — 8 cores distintas, balanceadas visualmente ─────────────
const RAINBOW_COLORS = [
  '#2ed8ff', // ciano
  '#a78bfa', // violeta
  '#34d399', // verde
  '#f87171', // vermelho
  '#fbbf24', // amarelo
  '#fb923c', // laranja
  '#f472b6', // rosa
  '#60a5fa', // azul
]

export function Editor() {
  const activeTabId   = useAppStore(s => s.activeTabId)
  const tabs          = useAppStore(s => s.tabs)
  const settings      = useAppStore(s => s.settings)
  const rainbowMode   = useAppStore(s => s.rainbowMode)
  const updateContent = useAppStore(s => s.updateTabContent)
  const updateFormat  = useAppStore(s => s.updateTabFormat)

  const activeTab = useMemo(
    () => tabs.find(t => t.id === activeTabId),
    [tabs, activeTabId]
  )

  const editorRef         = useRef<HTMLDivElement>(null)
  const numsRef           = useRef<HTMLDivElement>(null)
  const activeTabRef      = useRef(activeTabId)
  const settingsRef       = useRef(settings)
  const rainbowRef        = useRef(rainbowMode)
  const lastHtmlRef       = useRef('')
  // ★ KEY FIX: guarda a Range exata antes do foco sair do editor
  const savedRangeRef     = useRef<Range | null>(null)
  // contador de cor atual no ciclo rainbow (por aba)
  const rainbowCounterRef = useRef(0)

  useEffect(() => { activeTabRef.current = activeTabId }, [activeTabId])
  useEffect(() => { settingsRef.current  = settings    }, [settings])
  useEffect(() => { rainbowRef.current   = rainbowMode }, [rainbowMode])

  // ── Grava a seleção a cada mudança (antes do foco sair pro toolbar) ───────
  useEffect(() => {
    function saveSelection() {
      const editor = editorRef.current
      if (!editor) return
      const sel = window.getSelection()
      if (!sel || sel.rangeCount === 0) return
      const range = sel.getRangeAt(0)
      if (editor.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange()
      }
    }
    document.addEventListener('selectionchange', saveSelection)
    return () => document.removeEventListener('selectionchange', saveSelection)
  }, [])

  // ── Restaura seleção salva no editor (antes de qualquer execCommand) ──────
  function restoreSelection(): boolean {
    const editor = editorRef.current
    const range  = savedRangeRef.current
    if (!editor || !range) return false
    editor.focus()
    const sel = window.getSelection()
    if (!sel) return false
    sel.removeAllRanges()
    sel.addRange(range)
    return true
  }

  // ── Números de linha ───────────────────────────────────────────────────────
  const syncNums = useCallback(() => {
    const el  = editorRef.current
    const num = numsRef.current
    if (!el || !num) return
    const blocks    = el.querySelectorAll(':scope > p, :scope > div')
    const lineCount = Math.max(1, blocks.length)
    const lh        = settingsRef.current.fontSize * 1.65
    if (num.childElementCount === lineCount) return
    num.innerHTML = Array.from({ length: lineCount }, (_, i) =>
      `<div style="height:${lh}px;display:flex;align-items:center;justify-content:flex-end;padding-right:12px">${i + 1}</div>`
    ).join('')
  }, [])

  // ── Carrega conteúdo ao trocar de aba ─────────────────────────────────────
  useEffect(() => {
    const el = editorRef.current
    if (!el || !activeTab) return

    let html: string
    if (activeTab.contentFormat === 'html') {
      html = activeTab.content || '<p><br></p>'
    } else {
      html = plainTextToHtml(activeTab.content)
      updateFormat(activeTab.id, 'html')
    }

    if (lastHtmlRef.current === html) { syncNums(); return }

    el.innerHTML = html
    lastHtmlRef.current = html
    rainbowCounterRef.current = 0
    syncNums()

    requestAnimationFrame(() => {
      if (!editorRef.current) return
      editorRef.current.focus()
      const range = document.createRange()
      range.selectNodeContents(editorRef.current)
      range.collapse(false)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(range)
    })
  }, [activeTabId]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Input handler ─────────────────────────────────────────────────────────
  const handleInputRef = useRef<() => void>(() => {})
  handleInputRef.current = () => {
    const el = editorRef.current
    if (!el || !activeTabRef.current) return
    const html = el.innerHTML
    lastHtmlRef.current = html
    updateContent(activeTabRef.current, html)
    syncNums()
  }
  const handleInput = useCallback(() => handleInputRef.current(), [])

  // ── Aplica cor rainbow ao parágrafo atual ─────────────────────────────────
  // Chamado quando o usuário digita '.' (ponto final) com rainbow ON
  function applyRainbowToParagraph() {
    const el = editorRef.current
    if (!el) return

    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0) return

    // Sobe até o filho direto do editor (o bloco <p>)
    let node: Node | null = sel.getRangeAt(0).startContainer
    while (node && node.parentNode !== el) node = node.parentNode
    if (!node) return

    // Salva posição exata do cursor
    const savedRange = sel.getRangeAt(0).cloneRange()

    // Seleciona todo o parágrafo
    const paraRange = document.createRange()
    paraRange.selectNodeContents(node)
    sel.removeAllRanges()
    sel.addRange(paraRange)

    // Aplica a cor do ciclo atual
    const color = RAINBOW_COLORS[rainbowCounterRef.current % RAINBOW_COLORS.length]
    document.execCommand('foreColor', false, color)

    // Restaura cursor para onde estava (após o ponto)
    sel.removeAllRanges()
    sel.addRange(savedRange)
  }

  // ── Paste ─────────────────────────────────────────────────────────────────
  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault()
    const data = e.nativeEvent.clipboardData
    if (!data) return
    const htmlData = data.getData('text/html')
    let content: string
    if (htmlData) {
      content = sanitizePastedHtml(htmlData)
    } else {
      const text = data.getData('text/plain')
      content = text
        .split('\n')
        .map(line =>
          `<p>${line.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') || '<br>'}</p>`
        )
        .join('')
    }
    document.execCommand('insertHTML', false, content)
    handleInput()
  }, [handleInput])

  // ── Keyboard ───────────────────────────────────────────────────────────────
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    // Tab → 2 espaços
    if (e.key === 'Tab') {
      e.preventDefault()
      const sel = window.getSelection()
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0)
        range.deleteContents()
        const txt = document.createTextNode('\u00a0\u00a0')
        range.insertNode(txt)
        range.setStartAfter(txt)
        range.setEndAfter(txt)
        sel.removeAllRanges()
        sel.addRange(range)
      }
      handleInput()
      return
    }

    // Enter com rainbow ON → avança o contador de cor para o próximo parágrafo
    // (a cor do parágrafo já foi aplicada quando o ponto foi digitado)
    if (e.key === 'Enter' && rainbowRef.current) {
      rainbowCounterRef.current++
      // Deixa o browser criar o <p> normalmente; onInput cuida do resto
    }
  }, [handleInput])

  // ── handleKeyUp — detecta ponto final '.' com rainbow ON ──────────────────
  // Usamos keyUp (não keyDown) para que o caractere já tenha sido inserido no DOM
  const handleKeyUp = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === '.' && rainbowRef.current) {
      applyRainbowToParagraph()
      handleInput()
    }
  }, [handleInput]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Aplicação de cor via eventos customizados (toolbar) ───────────────────
  const applyColorRef = useRef<(color: string, paraMode: boolean) => void>(() => {})
  applyColorRef.current = (color: string, paraMode: boolean) => {
    const el = editorRef.current
    if (!el) return

    // ★ Restaura a seleção salva antes de perder o foco pro toolbar
    const restored = restoreSelection()
    if (!restored) {
      // Sem seleção prévia: aplica ao final do conteúdo
      el.focus()
      const range = document.createRange()
      range.selectNodeContents(el)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(range)
    }

    const themeColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--nx-text').trim() || '#e8f1ff'
    const targetColor = color === 'reset' ? themeColor : color

    if (paraMode) {
      const sel = window.getSelection()
      if (!sel || sel.rangeCount === 0) return
      let node: Node | null = sel.getRangeAt(0).startContainer
      while (node && node.parentNode !== el) node = node.parentNode
      if (!node) return
      const paraRange = document.createRange()
      paraRange.selectNodeContents(node)
      sel.removeAllRanges()
      sel.addRange(paraRange)
    }

    document.execCommand('foreColor', false, targetColor)
    handleInput()
  }

  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    const onInline = (e: Event) =>
      applyColorRef.current((e as CustomEvent<string>).detail, false)
    const onPara   = (e: Event) =>
      applyColorRef.current((e as CustomEvent<string>).detail, true)
    el.addEventListener('nx-apply-color',      onInline)
    el.addEventListener('nx-apply-para-color', onPara)
    return () => {
      el.removeEventListener('nx-apply-color',      onInline)
      el.removeEventListener('nx-apply-para-color', onPara)
    }
  }, [])

  const handleScroll = useCallback(() => {
    if (numsRef.current && editorRef.current)
      numsRef.current.scrollTop = editorRef.current.scrollTop
  }, [])

  const fontStyle: React.CSSProperties = useMemo(() => ({
    fontSize:   settings.fontSize,
    lineHeight: 1.65,
    fontFamily: "'JetBrains Mono', Consolas, monospace",
  }), [settings.fontSize])

  return (
    <div className="relative flex flex-1 overflow-hidden">
      {settings.showLineNumbers && (
        <div
          ref={numsRef}
          className="nx-line-nums flex-shrink-0 overflow-hidden"
          style={{
            width: 52, paddingTop: 14,
            background: 'var(--nx-panel2)',
            borderRight: '1px solid var(--nx-line)',
            color: 'var(--nx-muted)',
            userSelect: 'none',
            ...fontStyle,
          }}
        />
      )}

      <div
        ref={editorRef}
        id="nx-rich-editor"
        className="nx-editor-area flex-1"
        contentEditable
        suppressContentEditableWarning
        style={{
          ...fontStyle,
          overflowY:  'auto',
          overflowX:  'hidden',
          outline:    'none',
          caretColor: 'var(--nx-glow)',
          whiteSpace: settings.wordWrap ? 'pre-wrap' : 'pre',
          wordBreak:  settings.wordWrap ? 'break-word' : 'normal',
        }}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onScroll={handleScroll}
        onPaste={handlePaste}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        data-gramm="false"
        data-placeholder="Comece a digitar...&#10;&#10;Dica: Ctrl+N nova aba · Ctrl+S salvar · duplo clique na aba para renomear"
      />
    </div>
  )
}
