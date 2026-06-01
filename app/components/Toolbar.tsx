// app/components/Toolbar.tsx
'use client'
import { useState, useCallback, useEffect, useRef, useMemo } from 'react'
import { useAppStore } from '@/app/store/useAppStore'
import { THEMES } from '@/app/lib/themes'
import { downloadFile, getTabPlainText } from '@/app/lib/fileUtils'
import { wrapInHtmlDocument, plainTextToHtml } from '@/app/lib/htmlUtils'
import type { ThemeId } from '@/app/types'

// ── Paleta rápida ─────────────────────────────────────────────────────────────
const QUICK_COLORS = [
  { hex: '#e8f1ff', label: 'Branco'   },
  { hex: '#2ed8ff', label: 'Ciano'    },
  { hex: '#a78bfa', label: 'Violeta'  },
  { hex: '#34d399', label: 'Verde'    },
  { hex: '#f59e0b', label: 'Âmbar'    },
  { hex: '#f87171', label: 'Vermelho' },
  { hex: '#fb923c', label: 'Laranja'  },
  { hex: '#60a5fa', label: 'Azul'     },
  { hex: '#f472b6', label: 'Rosa'     },
  { hex: '#a3e635', label: 'Lima'     },
  { hex: '#e879f9', label: 'Fucsia'   },
  { hex: '#fbbf24', label: 'Amarelo'  },
]

// cores do ciclo rainbow (preview visual no botão)
const RAINBOW_STRIP = ['#2ed8ff','#a78bfa','#34d399','#f87171','#fbbf24','#fb923c','#f472b6','#60a5fa']

// ── Botão genérico da toolbar ─────────────────────────────────────────────────
function ToolBtn({ label, onClick, title }: { label: string; onClick: () => void; title?: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: 'transparent', border: '1px solid var(--nx-line)',
        color: 'var(--nx-muted)', flexShrink: 0, cursor: 'pointer',
        borderRadius: 7, padding: '5px 11px', fontSize: 12,
        transition: 'all 0.15s', whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'var(--nx-glow)'
        e.currentTarget.style.color       = 'var(--nx-glow)'
        e.currentTarget.style.background  = 'rgba(46,216,255,0.06)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--nx-line)'
        e.currentTarget.style.color       = 'var(--nx-muted)'
        e.currentTarget.style.background  = 'transparent'
      }}
    >{label}</button>
  )
}

// ── Separador vertical ────────────────────────────────────────────────────────
function Sep() {
  return <div style={{ width: 1, height: 22, background: 'var(--nx-line)', flexShrink: 0 }} />
}

// ═════════════════════════════════════════════════════════════════════════════
// ★ RAINBOW TOGGLE — botão ON/OFF para cores alternadas por ponto final
// ═════════════════════════════════════════════════════════════════════════════
function RainbowToggle() {
  const rainbowMode   = useAppStore(s => s.rainbowMode)
  const toggleRainbow = useAppStore(s => s.toggleRainbowMode)
  const on = rainbowMode

  return (
    <button
      onClick={toggleRainbow}
      title={on
        ? 'Cores alternadas ATIVAS — cada "." muda a cor do parágrafo. Clique para desativar.'
        : 'Ativar cores alternadas por parágrafo — a cor muda ao digitar "."'}
      style={{
        display: 'flex', alignItems: 'center', gap: 7,
        flexShrink: 0, cursor: 'pointer',
        borderRadius: 8, padding: '5px 12px',
        fontSize: 12, fontWeight: on ? 600 : 400,
        transition: 'all 0.2s',
        // Visual bem distinto entre ON e OFF
        background:  on ? 'rgba(46,216,255,0.13)' : 'rgba(255,255,255,0.03)',
        border:      on ? '1px solid var(--nx-glow)' : '1px solid var(--nx-line)',
        color:       on ? 'var(--nx-glow)'           : 'var(--nx-muted)',
        boxShadow:   on ? '0 0 10px rgba(46,216,255,0.18)' : 'none',
      }}
      onMouseEnter={e => {
        if (!on) {
          e.currentTarget.style.borderColor = 'var(--nx-glow)'
          e.currentTarget.style.color       = 'var(--nx-glow)'
          e.currentTarget.style.background  = 'rgba(46,216,255,0.06)'
        }
      }}
      onMouseLeave={e => {
        if (!on) {
          e.currentTarget.style.borderColor = 'var(--nx-line)'
          e.currentTarget.style.color       = 'var(--nx-muted)'
          e.currentTarget.style.background  = 'rgba(255,255,255,0.03)'
        }
      }}
    >
      {/* Faixas coloridas do ciclo */}
      <span style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        {RAINBOW_STRIP.map((c, i) => (
          <span key={i} style={{
            width: 4, height: 16, borderRadius: 2, background: c,
            opacity: on ? 1 : 0.3,
            transition: 'opacity 0.2s',
            transform: on ? 'scaleY(1)' : 'scaleY(0.7)',
          }} />
        ))}
      </span>

      {/* Texto + badge de estado */}
      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <span>Cores Auto</span>
        {/* Badge ON / OFF */}
        <span style={{
          fontSize: 9, fontWeight: 700, letterSpacing: '0.05em',
          padding: '1px 5px', borderRadius: 4,
          background: on ? 'var(--nx-glow)' : 'rgba(255,255,255,0.08)',
          color:      on ? '#000'            : 'var(--nx-muted)',
          transition: 'all 0.2s',
        }}>
          {on ? 'ON' : 'OFF'}
        </span>
      </span>
    </button>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// ★ COLOR PICKER PANEL
// ═════════════════════════════════════════════════════════════════════════════
function ColorPickerPanel({ onClose }: { onClose: () => void }) {
  const [customHex, setCustomHex] = useState('#2ed8ff')
  const [mode, setMode]           = useState<'inline' | 'paragraph'>('inline')
  const panelRef                  = useRef<HTMLDivElement>(null)

  // Fecha ao clicar fora (delay 60ms para não fechar na abertura)
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose()
    }
    const t = setTimeout(() => document.addEventListener('mousedown', handle), 60)
    return () => { clearTimeout(t); document.removeEventListener('mousedown', handle) }
  }, [onClose])

  // Fecha no Escape
  useEffect(() => {
    function handle(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handle)
    return () => document.removeEventListener('keydown', handle)
  }, [onClose])

  function dispatch(color: string) {
    const editor = document.getElementById('nx-rich-editor')
    if (!editor) return
    const evt = mode === 'paragraph' ? 'nx-apply-para-color' : 'nx-apply-color'
    editor.dispatchEvent(new CustomEvent(evt, { detail: color, bubbles: false }))
  }

  function apply(color: string) { dispatch(color); onClose() }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Seletor de cor da fonte"
      style={{
        position: 'absolute', bottom: 'calc(100% + 10px)', left: 0,
        zIndex: 9999,
        background:   'var(--nx-panel)',
        border:       '1px solid var(--nx-line)',
        borderRadius: 12,
        padding:      '16px',
        minWidth:     280,
        boxShadow:    '0 16px 48px rgba(0,0,0,0.65), 0 0 0 1px rgba(46,216,255,0.1)',
        animation:    'nx-panel-in 0.15s ease-out both',
      }}
    >
      {/* Título */}
      <div style={{
        fontSize: 11, fontWeight: 700, color: 'var(--nx-glow)',
        marginBottom: 12, letterSpacing: '0.08em', textTransform: 'uppercase',
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <span>🎨</span> Cor da Fonte
      </div>

      {/* Toggle modo */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
        {(['inline', 'paragraph'] as const).map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              flex: 1, padding: '7px 0', borderRadius: 7,
              border: '1px solid',
              borderColor: mode === m ? 'var(--nx-glow)' : 'var(--nx-line)',
              background:  mode === m ? 'rgba(46,216,255,0.14)' : 'rgba(255,255,255,0.03)',
              color:       mode === m ? 'var(--nx-glow)' : 'var(--nx-muted)',
              cursor: 'pointer', fontSize: 11, fontWeight: mode === m ? 700 : 400,
              transition: 'all 0.15s',
            }}
          >
            {m === 'inline' ? '≈ Seleção' : '¶ Parágrafo'}
          </button>
        ))}
      </div>

      {/* Dica contextual */}
      <div style={{
        fontSize: 10, color: 'var(--nx-muted)', marginBottom: 14,
        padding: '6px 10px', background: 'rgba(46,216,255,0.04)',
        borderRadius: 6, lineHeight: 1.6,
        border: '1px solid rgba(46,216,255,0.08)',
      }}>
        {mode === 'inline'
          ? '💡 Selecione o texto no editor e clique na cor desejada'
          : '💡 Posicione o cursor no parágrafo e clique na cor desejada'}
      </div>

      {/* Paleta rápida */}
      <div style={{
        fontSize: 10, fontWeight: 700, color: 'var(--nx-muted)',
        marginBottom: 8, letterSpacing: '0.06em',
      }}>CORES RÁPIDAS</div>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)',
        gap: 7, marginBottom: 16,
      }}>
        {QUICK_COLORS.map(({ hex, label }) => (
          <button
            key={hex}
            title={label}
            onClick={() => apply(hex)}
            aria-label={`Aplicar cor ${label}`}
            style={{
              width: 32, height: 32, borderRadius: 7,
              background: hex,
              border: '2px solid transparent',
              cursor: 'pointer',
              transition: 'transform 0.12s, border-color 0.12s, box-shadow 0.12s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform   = 'scale(1.22)'
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.55)'
              e.currentTarget.style.boxShadow   = `0 0 10px ${hex}88`
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform   = 'scale(1)'
              e.currentTarget.style.borderColor = 'transparent'
              e.currentTarget.style.boxShadow   = 'none'
            }}
          />
        ))}
      </div>

      {/* Cor personalizada */}
      <div style={{
        fontSize: 10, fontWeight: 700, color: 'var(--nx-muted)',
        marginBottom: 8, letterSpacing: '0.06em',
      }}>COR PERSONALIZADA</div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 14 }}>
        <input
          type="color"
          value={customHex}
          onChange={e => setCustomHex(e.target.value)}
          style={{
            width: 40, height: 40, borderRadius: 8, flexShrink: 0,
            border: '1px solid var(--nx-line)',
            background: 'transparent', cursor: 'pointer', padding: 2,
          }}
        />
        <input
          type="text"
          value={customHex}
          maxLength={7}
          placeholder="#2ed8ff"
          onChange={e => { const v = e.target.value; if (/^#[0-9a-fA-F]{0,6}$/.test(v)) setCustomHex(v) }}
          onKeyDown={e => { if (e.key === 'Enter' && /^#[0-9a-fA-F]{6}$/.test(customHex)) apply(customHex) }}
          style={{
            flex: 1, background: 'var(--nx-panel2)',
            border: '1px solid var(--nx-line)', borderRadius: 7,
            color: 'var(--nx-text)', fontFamily: 'monospace',
            fontSize: 13, padding: '7px 10px', outline: 'none',
          }}
        />
        <button
          onClick={() => { if (/^#[0-9a-fA-F]{6}$/.test(customHex)) apply(customHex) }}
          style={{
            padding: '7px 14px', borderRadius: 7, flexShrink: 0,
            border: '1px solid var(--nx-glow)',
            background: 'rgba(46,216,255,0.14)',
            color: 'var(--nx-glow)', fontSize: 14, cursor: 'pointer', fontWeight: 700,
          }}
        >✓</button>
      </div>

      {/* Reset */}
      <div style={{ paddingTop: 10, borderTop: '1px solid var(--nx-line)', display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={() => { dispatch('reset'); onClose() }}
          style={{
            fontSize: 11, color: 'var(--nx-muted)', background: 'transparent',
            border: 'none', cursor: 'pointer', opacity: 0.65, transition: 'opacity 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '0.65')}
        >↺ Resetar cor da seleção</button>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// ★ COLOR BUTTON — abre o picker, mostra preview da cor atual
// ═════════════════════════════════════════════════════════════════════════════
function ColorButton() {
  const [open, setOpen]       = useState(false)
  const [preview, setPreview] = useState('#e8f1ff')
  const closePanel            = useCallback(() => setOpen(false), [])

  // Atualiza preview conforme o cursor se move no editor
  useEffect(() => {
    function onSel() {
      const sel = window.getSelection()
      if (!sel || sel.rangeCount === 0) return
      const container = sel.getRangeAt(0).startContainer
      const el = container.nodeType === Node.TEXT_NODE
        ? container.parentElement : container as HTMLElement
      if (!el) return
      const rgb = getComputedStyle(el).color
      const m   = rgb.match(/\d+/g)
      if (m && m.length >= 3) {
        setPreview('#' + m.slice(0,3).map(v => parseInt(v).toString(16).padStart(2,'0')).join(''))
      }
    }
    document.addEventListener('selectionchange', onSel)
    return () => document.removeEventListener('selectionchange', onSel)
  }, [])

  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <button
        onClick={() => setOpen(o => !o)}
        title="Cor da fonte (Alt+C)"
        style={{
          display: 'flex', alignItems: 'center', gap: 7,
          background:   open ? 'rgba(46,216,255,0.1)' : 'transparent',
          border:       `1px solid ${open ? 'var(--nx-glow)' : 'var(--nx-line)'}`,
          color:        open ? 'var(--nx-glow)' : 'var(--nx-muted)',
          borderRadius: 8, padding: '5px 11px',
          cursor: 'pointer', fontSize: 12, transition: 'all 0.15s',
        }}
        onMouseEnter={e => {
          if (open) return
          e.currentTarget.style.borderColor = 'var(--nx-glow)'
          e.currentTarget.style.color       = 'var(--nx-glow)'
          e.currentTarget.style.background  = 'rgba(46,216,255,0.06)'
        }}
        onMouseLeave={e => {
          if (open) return
          e.currentTarget.style.borderColor = 'var(--nx-line)'
          e.currentTarget.style.color       = 'var(--nx-muted)'
          e.currentTarget.style.background  = 'transparent'
        }}
      >
        {/* Letra A com barra de cor embaixo */}
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 800, lineHeight: 1 }}>A</span>
          <span style={{
            display: 'block', width: 16, height: 3, borderRadius: 2,
            background: preview, transition: 'background 0.25s',
          }} />
        </span>
        <span>Cor</span>
        <span style={{ fontSize: 9, opacity: 0.5 }}>{open ? '▲' : '▼'}</span>
      </button>

      {open && <ColorPickerPanel onClose={closePanel} />}
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// ★ TOOLBAR PRINCIPAL
// ═════════════════════════════════════════════════════════════════════════════
export function Toolbar() {
  const activeTabId    = useAppStore(s => s.activeTabId)
  const tabs           = useAppStore(s => s.tabs)
  const settings       = useAppStore(s => s.settings)
  const updateSettings = useAppStore(s => s.updateSettings)
  const markSaved      = useAppStore(s => s.markSaved)
  const saveStatus     = useAppStore(s => s.saveStatus)

  const activeTab = useMemo(() => tabs.find(t => t.id === activeTabId), [tabs, activeTabId])

  const saveTxt = useCallback(() => {
    if (!activeTab) return
    downloadFile(activeTab.name + '.txt', getTabPlainText(activeTab), 'text/plain')
    markSaved(activeTab.id)
  }, [activeTab, markSaved])

  const saveHtml = useCallback(() => {
    if (!activeTab) return
    const inner = activeTab.contentFormat === 'html'
      ? activeTab.content : plainTextToHtml(activeTab.content)
    downloadFile(activeTab.name + '.html', wrapInHtmlDocument(inner, activeTab.name), 'text/html')
  }, [activeTab])

  return (
    <div
      style={{
        display: 'flex', alignItems: 'center',
        gap: 6, padding: '0 12px',
        background: 'var(--nx-panel2)',
        borderTop: '1px solid var(--nx-line)',
        height: 52, flexShrink: 0,
        overflowX: 'auto', scrollbarWidth: 'none',
      }}
    >
      {/* Exportação */}
      <ToolBtn label="Salvar TXT" onClick={saveTxt}              title="Ctrl+S" />
      <ToolBtn label="HTML"       onClick={saveHtml}             />
      <ToolBtn label="PDF"        onClick={() => window.print()} title="Ctrl+P" />

      <Sep />

      {/* ★ Cor da fonte */}
      <ColorButton />

      <Sep />

      {/* ★ Cores automáticas ON/OFF */}
      <RainbowToggle />

      <Sep />

      {/* Tema */}
      <select
        value={settings.theme}
        onChange={e => updateSettings({ theme: e.target.value as ThemeId })}
        style={{
          background: 'var(--nx-panel)', border: '1px solid var(--nx-line)',
          color: 'var(--nx-muted)', flexShrink: 0, cursor: 'pointer',
          borderRadius: 7, padding: '5px 8px', fontSize: 12, outline: 'none',
        }}
      >
        {Object.values(THEMES).map(t => (
          <option key={t.id} value={t.id}>{t.label}</option>
        ))}
      </select>

      {/* Espaçador */}
      <div style={{ flex: 1 }} />

      {/* Status de salvamento */}
      <div style={{ flexShrink: 0, fontFamily: 'monospace', fontSize: 11, color: 'var(--nx-muted)' }}>
        {saveStatus === 'saving' && <span style={{ color: 'var(--nx-c3)' }}>Salvando...</span>}
        {saveStatus === 'saved'  && <span style={{ color: 'var(--nx-c2)' }}>✓ Salvo</span>}
        {saveStatus === 'error'  && <span style={{ color: 'var(--nx-c5)' }}>✕ Erro</span>}
      </div>
    </div>
  )
}
